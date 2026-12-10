'use strict';
const path = require('path');
const http = require('http');
const os = require('os');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const BANK = require('./questions'); // [{ d, h, cat, q, ok, w1, w2, fun }]
const DORDER = { easy: 0, medium: 1, hard: 2 };
function poolFor(d, h) { return BANK.filter((x) => (d === 'mix' || x.d === d) && (h === 'mix' || x.h === h)); }
const META = {};
for (const d of ['mix', 'easy', 'medium', 'hard']) for (const h of ['mix', 'low', 'mid', 'high']) META[d + '.' + h] = poolFor(d, h).length;

const PORT = process.env.PORT || 3000;
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const HOST_KEY = process.env.HOST_KEY || ''; // ha be van állítva, a /host oldal csak ?key=... paraméterrel működik
const PREVIEW_MS = 3000;   // kérdés felolvasása a válaszok előtt
const GRACE_MS = 400;      // hálózati késés tűrése
const ANON_GAP_MS = 2500;  // anonim módban ennyi szünet után jön a következő kérdés
const MAX_PLAYERS = 300;

const TEAM_NAMES = ['Sasok', 'Medvék', 'Rókák', 'Farkasok', 'Hiúzok', 'Baglyok', 'Delfinek', 'Bölények',
  'Szarvasok', 'Sólymok', 'Vidrák', 'Hódok', 'Mókusok', 'Darvak', 'Gólyák', 'Pumik', 'Kuvaszok', 'Vizslák',
  'Fecskék', 'Csukák', 'Harcsák', 'Tigrisek', 'Pandák', 'Pingvinek', 'Teknősök'];

const app = express();
app.disable('x-powered-by');
// A weboldal fájljai a public mappában vagy (ha szétszórva töltötték fel) a főmappában is lehetnek
const PUB = require('fs').existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;
const ALLOWED = /^\/(index\.html|host\.html|host|style\.css|common\.js|player\.js|host\.js|logo\.png)?$/;
app.use((req, res, next) => (PUB === __dirname && req.path !== '/healthz' && !ALLOWED.test(req.path) ? res.status(404).send('Nem található') : next()));
app.use(express.static(PUB, { maxAge: '1h', extensions: ['html'] }));
app.get('/healthz', (req, res) => res.send('ok'));
const server = http.createServer(app);
const io = new Server(server, {
  pingInterval: 10000, pingTimeout: 20000,
  cors: { origin: false },
  maxHttpBufferSize: 1e5,
});

/** @type {Map<string, any>} */
const games = new Map();
const rnd = (n) => crypto.randomInt(n);
const token = () => crypto.randomBytes(16).toString('hex');
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newPin() { let p; do { p = String(100000 + rnd(900000)); } while (games.has(p)); return p; }
const clamp = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d; };
const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);

function lanUrl() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) return `http://${i.address}:${PORT}`;
  }
  return null;
}

// ---------- csapatok ----------
function teamSize(mode) { return mode === 'pair' ? 2 : mode === 'trio' ? 3 : 0; }
function initTeams(g) {
  g.teams = [];
  if (g.settings.mode === 'two') {
    g.teams.push({ id: 'A', name: 'Kék csapat', color: 'blue' }, { id: 'B', name: 'Fehér csapat', color: 'white' });
  }
}
function membersOf(g, teamId) { return [...g.players.values()].filter((p) => p.team === teamId && !p.kicked); }
function addSmallTeam(g) {
  const used = new Set(g.teams.map((t) => t.name));
  const name = TEAM_NAMES.find((n) => !used.has(n)) || `${g.teams.length + 1}. csapat`;
  const t = { id: 'T' + (g.teamSeq = (g.teamSeq || 0) + 1), name, color: 'blue' };
  g.teams.push(t);
  return t;
}
function pruneTeams(g) {
  if (g.settings.mode === 'pair' || g.settings.mode === 'trio') g.teams = g.teams.filter((t) => membersOf(g, t.id).length > 0);
}
function autoAssign(g) {
  const mode = g.settings.mode;
  if (mode === 'solo') return;
  for (const p of g.players.values()) {
    if (p.kicked || (p.team && g.teams.some((t) => t.id === p.team))) continue;
    if (mode === 'two') {
      const [a, b] = g.teams; p.team = membersOf(g, a.id).length <= membersOf(g, b.id).length ? a.id : b.id;
    } else {
      const size = teamSize(mode);
      let t = g.teams.find((t) => membersOf(g, t.id).length < size);
      if (!t) t = addSmallTeam(g);
      p.team = t.id;
    }
  }
  pruneTeams(g);
}

// ---------- játék létrehozása ----------
function createGame(settings, origin) {
  const pin = newPin();
  const difficulty = ['mix', 'easy', 'medium', 'hard'].includes(settings.difficulty) ? settings.difficulty : 'mix';
  const humor = ['mix', 'low', 'mid', 'high'].includes(settings.humor) ? settings.humor : 'mix';
  const pool = poolFor(difficulty, humor);
  const s = {
    hostPlays: !!settings.hostPlays,
    timeLimit: clamp(settings.timeLimit, 10, 30, 20),
    count: clamp(settings.count, 5, pool.length, 15),
    difficulty, humor,
    mode: ['solo', 'pair', 'trio', 'two'].includes(settings.mode) ? settings.mode : 'solo',
    anonymous: !!settings.anonymous,
  };
  let chosen = shuffle(pool.slice()).slice(0, s.count);
  if (difficulty === 'mix') chosen.sort((a, b) => DORDER[a.d] - DORDER[b.d]); // vegyes: könnyűtől a nehéz felé
  const picked = chosen.map((x) => {
    const opts = shuffle([{ t: x.ok, k: 'ok' }, { t: x.w1, k: 'no' }, { t: x.w2, k: 'no' }, { t: x.fun, k: 'fun' }]);
    return { cat: x.cat, d: x.d, text: x.q, answers: opts.map((o) => o.t), correct: opts.findIndex((o) => o.k === 'ok'), funny: opts.findIndex((o) => o.k === 'fun') };
  });
  let base = PUBLIC_URL || origin || '';
  let lan = null;
  if (!PUBLIC_URL && /\/\/(localhost|127\.|\[::1\])/.test(base)) lan = lanUrl();
  const g = {
    pin, hostToken: token(), settings: s, questions: picked, players: new Map(), teams: [],
    phase: 'lobby', qIndex: -1, startsAt: 0, endsAt: 0, timer: null, sockets: new Set(),
    joinUrl: `${lan || base}/?pin=${pin}`, lanWarning: !!(lan || /\/\/(localhost|127\.)/.test(base)),
    lastActive: Date.now(), bcastTimer: null, prevRanks: new Map(), hostPlayerId: null,
  };
  initTeams(g);
  games.set(pin, g);
  return g;
}

function addPlayer(g, name, isHost) {
  const id = 'P' + token().slice(0, 10);
  const p = { id, secret: token(), name, team: null, score: 0, streak: 0, answers: [], socketId: null, connected: false, isHost: !!isHost, joinedAt: Date.now() };
  g.players.set(id, p);
  return p;
}
function nameTaken(g, name, exceptId) {
  const n = name.toLocaleLowerCase('hu');
  for (const p of g.players.values()) if (!p.kicked && p.id !== exceptId && p.name.toLocaleLowerCase('hu') === n) return true;
  return false;
}
const activePlayers = (g) => [...g.players.values()].filter((p) => !p.kicked);

// ---------- pontozás, ranglista ----------
function teamTable(g) {
  return g.teams.map((t) => {
    const m = membersOf(g, t.id);
    const score = m.length ? Math.round(m.reduce((s, p) => s + p.score, 0) / m.length) : 0;
    return { id: t.id, name: t.name, color: t.color, score, members: m.map((p) => p.name) };
  }).filter((t) => t.members.length).sort((a, b) => b.score - a.score);
}
function playerTable(g) {
  return activePlayers(g).sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt).map((p, i) => ({
    id: p.id, name: p.name, score: p.score, rank: i + 1, team: p.team, streak: p.streak,
    correct: p.answers.filter((a) => a && a.correct).length,
    prevRank: g.prevRanks.get(p.id) || null,
  }));
}
function snapshotRanks(g) { g.prevRanks = new Map(playerTable(g).map((r) => [r.id, r.rank])); }

// ---------- állapotgép ----------
function clearTimer(g) { if (g.timer) { clearTimeout(g.timer); g.timer = null; } }
function at(g, ms, fn) { clearTimer(g); g.timer = setTimeout(() => { g.timer = null; fn(); }, Math.max(0, ms)); }

function startGame(g) {
  if (g.phase !== 'lobby') return;
  autoAssign(g);
  snapshotRanks(g);
  nextQuestion(g);
}
function nextQuestion(g) {
  g.qIndex++;
  if (g.qIndex >= g.questions.length) return finish(g);
  const now = Date.now();
  g.phase = 'question';
  g.startsAt = now + PREVIEW_MS;
  g.endsAt = g.startsAt + g.settings.timeLimit * 1000;
  at(g, g.endsAt - now + GRACE_MS, () => endQuestion(g));
  broadcast(g, true);
}
function endQuestion(g) {
  if (g.phase !== 'question') return;
  clearTimer(g);
  const qi = g.qIndex;
  for (const p of activePlayers(g)) {
    if (!p.answers[qi]) { p.answers[qi] = { choice: -1, correct: false, points: 0, ms: null }; p.streak = 0; }
  }
  if (g.settings.anonymous) {
    g.phase = 'locked';
    at(g, ANON_GAP_MS, () => nextQuestion(g));
  } else {
    g.phase = 'reveal';
  }
  broadcast(g, true);
}
function showBoard(g) {
  if (g.phase !== 'reveal') return;
  g.phase = 'board';
  broadcast(g, true);
  snapshotRanks(g);
}
function finish(g) {
  clearTimer(g);
  g.phase = 'final';
  g.qIndex = g.questions.length - 1;
  broadcast(g, true);
}
function hostNext(g) {
  if (g.phase === 'lobby') return startGame(g);
  if (g.phase === 'question') return endQuestion(g);
  if (g.phase === 'reveal') return showBoard(g);
  if (g.phase === 'board' || g.phase === 'locked') return nextQuestion(g);
}

function answer(g, p, choice) {
  if (g.phase !== 'question' || p.kicked) return false;
  const now = Date.now();
  const qi = g.qIndex;
  if (now < g.startsAt - 150 || now > g.endsAt + GRACE_MS || p.answers[qi]) return false;
  choice = Number(choice);
  if (!(choice >= 0 && choice <= 3) || Math.floor(choice) !== choice) return false;
  const q = g.questions[qi];
  const ms = Math.max(0, Math.min(now, g.endsAt) - g.startsAt);
  const correct = choice === q.correct;
  let points = 0;
  if (correct) {
    p.streak++;
    points = Math.round(1000 * (1 - 0.5 * (ms / (g.settings.timeLimit * 1000))));
    points += Math.min(250, 50 * (p.streak - 1)); // sorozatbónusz
  } else p.streak = 0;
  p.score += points;
  p.answers[qi] = { choice, correct, points, ms };
  const waiting = activePlayers(g).filter((x) => x.connected && !x.answers[qi]).length;
  if (waiting === 0) endQuestion(g); else broadcast(g);
  return true;
}

// ---------- állapot kiküldése ----------
function publicState(g) {
  const s = g.settings;
  const q = g.questions[g.qIndex];
  const qi = g.qIndex;
  const st = {
    pin: g.pin, phase: g.phase, serverNow: Date.now(),
    settings: { mode: s.mode, timeLimit: s.timeLimit, count: s.count, anonymous: s.anonymous, hostPlays: s.hostPlays, difficulty: s.difficulty, humor: s.humor },
    qIndex: qi, qTotal: g.questions.length,
    players: activePlayers(g).map((p) => ({ id: p.id, name: p.name, team: p.team, connected: p.connected, isHost: p.isHost })),
    teams: g.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, size: membersOf(g, t.id).length })),
    teamSize: teamSize(s.mode),
  };
  if (q && (g.phase === 'question' || g.phase === 'reveal' || g.phase === 'board' || g.phase === 'locked')) {
    st.question = { cat: q.cat, d: q.d, text: q.text, answers: q.answers, startsAt: g.startsAt, endsAt: g.endsAt };
    st.answered = activePlayers(g).filter((p) => p.answers[qi]).length;
    st.total = activePlayers(g).length;
  }
  if (!s.anonymous && (g.phase === 'reveal' || g.phase === 'board')) {
    const counts = [0, 0, 0, 0];
    for (const p of activePlayers(g)) { const a = p.answers[qi]; if (a && a.choice >= 0) counts[a.choice]++; }
    st.reveal = { correct: q.correct, funny: q.funny, counts };
  }
  if (!s.anonymous && g.phase === 'board') {
    st.board = playerTable(g).slice(0, 50);
    if (s.mode !== 'solo') st.teamBoard = teamTable(g);
  }
  if (g.phase === 'final') {
    st.board = playerTable(g);
    if (s.mode !== 'solo') st.teamBoard = teamTable(g);
    st.review = g.questions.map((x) => ({ cat: x.cat, text: x.text, answers: x.answers, correct: x.correct, funny: x.funny }));
  }
  return st;
}
function youState(g, p, ranks) {
  if (!p) return null;
  const qi = g.qIndex;
  const a = p.answers[qi];
  const y = { id: p.id, name: p.name, team: p.team, isHost: p.isHost, answered: !!a, choice: a ? a.choice : null };
  if (!g.settings.anonymous || g.phase === 'final') {
    y.score = p.score; y.rank = ranks.get(p.id) || null; y.streak = p.streak;
    if (a && (g.phase === 'reveal' || g.phase === 'board')) { y.last = { correct: a.correct, points: a.points, choice: a.choice }; }
  }
  if (g.phase === 'final') y.answers = p.answers.map((x) => (x ? x.choice : -1));
  return y;
}
function broadcast(g, now) {
  g.lastActive = Date.now();
  if (g.bcastTimer) { if (!now) return; clearTimeout(g.bcastTimer); }
  const send = () => {
    g.bcastTimer = null;
    const base = publicState(g);
    const ranks = new Map(playerTable(g).map((r) => [r.id, r.rank]));
    for (const sid of g.sockets) {
      const sock = io.sockets.sockets.get(sid);
      if (!sock) { g.sockets.delete(sid); continue; }
      const d = sock.data;
      const out = Object.assign({}, base, { you: youState(g, d.playerId ? g.players.get(d.playerId) : null, ranks), isHost: !!d.isHost });
      if (d.isHost) { out.joinUrl = g.joinUrl; out.qr = g.qrSvg; out.lanWarning = g.lanWarning; }
      sock.emit('state', out);
    }
  };
  if (now) send(); else g.bcastTimer = setTimeout(send, 60);
}

// ---------- socket események ----------
io.on('connection', (socket) => {
  socket.data = {};
  const ack = (cb, v) => { if (typeof cb === 'function') cb(v); };
  const game = () => games.get(socket.data.pin);
  const bind = (g) => { socket.data.pin = g.pin; g.sockets.add(socket.id); };

  socket.on('time', (cb) => ack(cb, Date.now()));
  socket.on('meta', (cb) => ack(cb, META));

  socket.on('host:create', async (data, cb) => {
    data = data || {};
    if (HOST_KEY && data.key !== HOST_KEY) return ack(cb, { error: 'Hibás vagy hiányzó házigazda-kulcs.' });
    const origin = typeof data.origin === 'string' && /^https?:\/\/[^\s/]+$/.test(data.origin) ? data.origin : '';
    const g = createGame(data.settings || {}, origin);
    try { g.qrSvg = await QRCode.toString(g.joinUrl, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0B3B65', light: '#ffffff' } }); } catch (e) { g.qrSvg = ''; }
    socket.data.isHost = true; bind(g);
    if (g.settings.hostPlays) {
      const name = cleanName(data.hostName) || 'Házigazda';
      const p = addPlayer(g, name, true); p.connected = true; p.socketId = socket.id;
      socket.data.playerId = p.id; g.hostPlayerId = p.id;
    }
    ack(cb, { pin: g.pin, hostToken: g.hostToken });
    broadcast(g, true);
  });

  socket.on('host:resume', (data, cb) => {
    const g = games.get(String((data || {}).pin));
    if (!g || g.hostToken !== (data || {}).hostToken) return ack(cb, { error: 'gone' });
    socket.data.isHost = true; bind(g);
    if (g.hostPlayerId) { const p = g.players.get(g.hostPlayerId); if (p) { p.connected = true; p.socketId = socket.id; socket.data.playerId = p.id; } }
    ack(cb, { ok: true });
    broadcast(g, true);
  });

  socket.on('host:next', () => { const g = game(); if (g && socket.data.isHost) hostNext(g); });
  socket.on('host:kick', (id) => {
    const g = game(); if (!g || !socket.data.isHost) return;
    const p = g.players.get(String(id)); if (!p || p.isHost) return;
    if (g.phase === 'lobby') g.players.delete(p.id); else p.kicked = true;
    const s = p.socketId && io.sockets.sockets.get(p.socketId);
    if (s) { s.emit('kicked'); s.data.playerId = null; }
    pruneTeams(g); broadcast(g, true);
  });
  socket.on('host:end', () => { const g = game(); if (g && socket.data.isHost) finish(g); });
  // a játékmester bezárja a játékot (logó / Mégse): a játékosok visszakerülnek a PIN-képernyőre
  socket.on('host:close', () => {
    const g = game(); if (!g || !socket.data.isHost) return;
    clearTimer(g);
    for (const sid of g.sockets) { const so = io.sockets.sockets.get(sid); if (so && so.id !== socket.id) so.emit('closed'); if (so) { so.data.pin = null; so.data.playerId = null; so.data.isHost = false; } }
    games.delete(g.pin);
  });

  socket.on('player:check', (pin, cb) => {
    const g = games.get(String(pin || '').trim());
    if (!g) return ack(cb, { error: 'Nincs ilyen játék. Ellenőrizd a PIN-kódot!' });
    ack(cb, { ok: true, phase: g.phase, mode: g.settings.mode });
  });

  socket.on('player:join', (data, cb) => {
    data = data || {};
    const g = games.get(String(data.pin || '').trim());
    if (!g) return ack(cb, { error: 'Nincs ilyen játék. Ellenőrizd a PIN-kódot!' });
    if (g.phase !== 'lobby') return ack(cb, { error: 'A játék már elindult, most nem lehet csatlakozni.' });
    const name = cleanName(data.name);
    if (!name) return ack(cb, { error: 'Add meg a neved!' });
    if (nameTaken(g, name)) return ack(cb, { error: 'Ez a név már foglalt ebben a játékban, válassz másikat!' });
    if (activePlayers(g).length >= MAX_PLAYERS) return ack(cb, { error: 'A játék megtelt.' });
    const p = addPlayer(g, name, false);
    p.connected = true; p.socketId = socket.id; socket.data.playerId = p.id; bind(g);
    ack(cb, { ok: true, pin: g.pin, id: p.id, secret: p.secret });
    broadcast(g, true);
  });

  socket.on('player:resume', (data, cb) => {
    data = data || {};
    const g = games.get(String(data.pin || ''));
    const p = g && g.players.get(String(data.id || ''));
    if (!g || !p || p.secret !== data.secret || p.kicked) return ack(cb, { error: 'gone' });
    const old = p.socketId && p.socketId !== socket.id && io.sockets.sockets.get(p.socketId);
    if (old && !old.data.isHost) old.data.playerId = null;
    p.connected = true; p.socketId = socket.id; socket.data.playerId = p.id; bind(g);
    ack(cb, { ok: true });
    broadcast(g, true);
  });

  socket.on('player:team', (data, cb) => {
    const g = game(); if (!g || g.phase !== 'lobby') return ack(cb, { error: 'Most nem lehet csapatot váltani.' });
    const p = g.players.get(socket.data.playerId); if (!p) return ack(cb, { error: 'Nem vagy a játékban.' });
    const mode = g.settings.mode; if (mode === 'solo') return ack(cb, { error: 'Egyéni mód.' });
    const want = String((data || {}).team || '');
    if (want === 'new') {
      if (mode === 'two') return ack(cb, { error: 'Itt csak két csapat van.' });
      const t = addSmallTeam(g); p.team = t.id;
    } else {
      const t = g.teams.find((x) => x.id === want); if (!t) return ack(cb, { error: 'Nincs ilyen csapat.' });
      const size = teamSize(mode);
      if (size && p.team !== t.id && membersOf(g, t.id).length >= size) return ack(cb, { error: 'Ez a csapat már megtelt.' });
      p.team = t.id;
    }
    pruneTeams(g); ack(cb, { ok: true }); broadcast(g, true);
  });

  socket.on('player:answer', (data, cb) => {
    const g = game(); if (!g) return ack(cb, { error: 'no game' });
    const p = g.players.get(socket.data.playerId); if (!p) return ack(cb, { error: 'no player' });
    if (Number((data || {}).q) !== g.qIndex) return ack(cb, { error: 'late' });
    const ok = answer(g, p, (data || {}).choice);
    ack(cb, ok ? { ok: true } : { error: 'late' });
  });

  socket.on('player:leave', () => {
    const g = game(); const p = g && g.players.get(socket.data.playerId);
    if (!g) return;
    if (p && !p.isHost) {
      if (g.phase === 'lobby') { g.players.delete(p.id); pruneTeams(g); } else { p.connected = false; p.socketId = null; }
    }
    g.sockets.delete(socket.id); socket.data.playerId = null; socket.data.pin = null;
    broadcast(g, true);
  });

  socket.on('disconnect', () => {
    const g = game(); if (!g) return;
    g.sockets.delete(socket.id);
    const p = g.players.get(socket.data.playerId);
    if (p && p.socketId === socket.id) {
      p.connected = false;
      if (g.phase === 'question') {
        const waiting = activePlayers(g).filter((x) => x.connected && !x.answers[g.qIndex]).length;
        if (waiting === 0 && activePlayers(g).some((x) => x.answers[g.qIndex])) endQuestion(g);
      }
    }
    broadcast(g);
  });
});

// régi játékok takarítása
setInterval(() => {
  const now = Date.now();
  for (const [pin, g] of games) if (now - g.lastActive > 4 * 3600e3) { clearTimer(g); games.delete(pin); }
}, 600e3).unref();

server.listen(PORT, () => {
  console.log(`Kvíz fut: http://localhost:${PORT}  (házigazda: /host${HOST_KEY ? '?key=…' : ''})`);
  const lan = lanUrl(); if (lan) console.log(`Helyi hálózaton: ${lan}/host`);
});
