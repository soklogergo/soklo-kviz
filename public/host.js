(function () {
  'use strict';
  var app = K.$('#app'), topL = K.$('#topL');
  K.mountThemeButton(K.$('#themeBtn'));
  var HKEY = 'kviz-host', SETKEY = 'kviz-host-settings';
  var st = null, lastKey = '', creating = false, started = false;
  var key = ''; try { var m = /[?&]key=([^&]+)/.exec(location.search); if (m) key = decodeURIComponent(m[1]); } catch (e) {}
  var cfg = K.store.get(SETKEY) || {};
  cfg = {
    hostPlays: !!cfg.hostPlays, hostName: cfg.hostName || '', timeLimit: cfg.timeLimit || 20, count: cfg.count || 15,
    mode: cfg.mode || 'solo', anonymous: !!cfg.anonymous, difficulty: cfg.difficulty || 'mix', humor: cfg.humor || 'mix'
  };
  var META = null; // elérhető kérdések száma nehézség és humor szerint

  var socket = K.connect(function () {
    var s = K.store.get(HKEY);
    if (s && s.pin) {
      socket.emit('host:resume', s, function (r) { if (!r || !r.ok) { K.store.del(HKEY); if (!st) renderSettings(); } });
    } else if (!started) renderSettings();
    started = true;
  });
  socket.on('state', function (s) { st = s; render(); });
  socket.on('connect', function () { socket.emit('meta', function (m) { META = m; if (!st && K.$('#qc')) updatePool(); }); });

  // logó: vissza a beállításokhoz
  K.$('#home').addEventListener('click', function (e) {
    e.preventDefault();
    if (!st) { renderSettings(); window.scrollTo(0, 0); return; }
    if (st.phase !== 'final' && !window.confirm('Bezárod ezt a játékot? A játékosok visszakerülnek a kezdőképernyőre.')) return;
    if (st.phase !== 'final') socket.emit('host:close');
    K.store.del(HKEY); renderSettings();
  });
  function poolSize() { return META ? (META[cfg.difficulty + '.' + cfg.humor] || 100) : 100; }
  function updatePool() {
    var qc = K.$('#qc'); if (!qc) return;
    var max = Math.max(5, poolSize());
    qc.max = max; if (cfg.count > max) cfg.count = max; qc.value = cfg.count;
    K.$('#qcv').textContent = cfg.count;
    K.$('#poolHelp').textContent = max + ' kérdésből véletlenszerűen válogatva.';
  }

  // ---------- beállítások ----------
  function renderSettings(err) {
    st = null; lastKey = ''; topL.textContent = 'Házigazda';
    var modes = [['solo', 'Egyéni'], ['pair', 'Páros'], ['trio', 'Hármas'], ['two', 'Két nagy csapat']];
    var diffs = [['mix', 'Vegyes'], ['easy', 'Könnyű'], ['medium', 'Közepes'], ['hard', 'Nehéz']];
    var humors = [['mix', 'Vegyes'], ['low', 'Visszafogott'], ['mid', 'Közepes'], ['high', 'Magas']];
    function seg(attr, list, cur, label) { return '<div class="seg" role="group" aria-label="' + label + '">' + list.map(function (mm) { return '<button type="button" data-' + attr + '="' + mm[0] + '" aria-pressed="' + (cur === mm[0]) + '">' + mm[1] + '</button>'; }).join('') + '</div>'; }
    var h = '<form class="narrow stack" id="f" autocomplete="off"><h1>Új kvíz beállítása</h1>' +
      '<p class="muted">Indítás előtt állítsd be a menetet. A következő lépésben megjelenik a QR-kód, amivel a többiek csatlakoznak.</p>' +
      '<div class="card">' +
      '<div class="set-row"><div><div class="t">Én is játszom</div><div class="d">Ezen az eszközön te is válaszolhatsz.</div></div><label class="switch"><input type="checkbox" id="hp"' + (cfg.hostPlays ? ' checked' : '') + ' aria-label="Én is játszom"><span></span></label></div>' +
      '<div class="set-col" id="hnWrap"' + (cfg.hostPlays ? '' : ' hidden') + '><label class="f" for="hn">A neved</label><input type="text" id="hn" maxlength="20" placeholder="Becenév" value="' + K.esc(cfg.hostName) + '"></div>' +
      '<div class="set-col"><div class="range-head"><label class="t" for="tl">Időkorlát kérdésenként</label><b id="tlv">' + cfg.timeLimit + ' mp</b></div><input type="range" id="tl" min="10" max="30" step="1" value="' + cfg.timeLimit + '"></div>' +
      '<div class="set-col"><div class="range-head"><label class="t" for="qc">Kérdések száma</label><b id="qcv">' + cfg.count + '</b></div><input type="range" id="qc" min="5" max="' + Math.max(5, poolSize()) + '" step="1" value="' + cfg.count + '"><div class="d small muted" id="poolHelp"></div></div>' +
      '<div class="set-col"><div class="t">Nehézség</div>' + seg('diff', diffs, cfg.difficulty, 'Nehézség') + '<div class="d small muted" style="margin-top:8px">Vegyesnél a kérdések a könnyűtől a nehéz felé haladnak.</div></div>' +
      '<div class="set-col"><div class="t">Humor</div>' + seg('humor', humors, cfg.humor, 'Humor') + '<div class="d small muted" style="margin-top:8px">Mennyire legyenek bolondosak a kérdések és a vicces válaszok.</div></div>' +
      '<div class="set-col"><div class="t">Játékmód</div><div class="seg" role="group" aria-label="Játékmód">' +
      modes.map(function (mm) { return '<button type="button" data-mode="' + mm[0] + '" aria-pressed="' + (cfg.mode === mm[0]) + '">' + mm[1] + '</button>'; }).join('') +
      '</div><div class="d small muted" id="modeHelp" style="margin-top:8px"></div></div>' +
      '<div class="set-row"><div><div class="t">Anonim mód</div><div class="d">Menet közben nincs ranglista és visszajelzés; a sorrend csak a legvégén derül ki.</div></div><label class="switch"><input type="checkbox" id="an"' + (cfg.anonymous ? ' checked' : '') + ' aria-label="Anonim mód"><span></span></label></div>' +
      '</div><button class="btn block" type="submit" id="go">Játék létrehozása és QR-kód megjelenítése</button><div class="err center" id="err">' + K.esc(err || '') + '</div></form>';
    app.innerHTML = h;
    var help = {
      solo: 'Mindenki magáért játszik.',
      pair: 'A játékosok 2 fős csapatokat alkotnak, a csatlakozás után maguk választanak.',
      trio: 'A játékosok 3 fős csapatokat alkotnak, a csatlakozás után maguk választanak.',
      two: 'Két nagy csapat (Kék és Fehér); a játékosok maguk választanak.'
    };
    function paintMode() { K.$('#modeHelp').textContent = help[cfg.mode] + (cfg.mode !== 'solo' ? ' A csapat pontszáma a tagok átlaga.' : ''); }
    paintMode(); updatePool();
    function bindSeg(attr, key) {
      var bs = app.querySelectorAll('[data-' + attr + ']');
      for (var i = 0; i < bs.length; i++) bs[i].onclick = function (e) {
        cfg[key] = e.currentTarget.getAttribute('data-' + attr);
        for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-pressed', String(bs[j] === e.currentTarget));
        updatePool();
      };
    }
    bindSeg('diff', 'difficulty'); bindSeg('humor', 'humor');
    K.$('#hp').onchange = function (e) { cfg.hostPlays = e.target.checked; K.$('#hnWrap').hidden = !cfg.hostPlays; if (cfg.hostPlays) K.$('#hn').focus(); };
    K.$('#tl').oninput = function (e) { cfg.timeLimit = +e.target.value; K.$('#tlv').textContent = cfg.timeLimit + ' mp'; };
    K.$('#qc').oninput = function (e) { cfg.count = +e.target.value; K.$('#qcv').textContent = cfg.count; };
    K.$('#an').onchange = function (e) { cfg.anonymous = e.target.checked; };
    var segs = app.querySelectorAll('[data-mode]');
    for (var i = 0; i < segs.length; i++) segs[i].onclick = function (e) {
      cfg.mode = e.currentTarget.getAttribute('data-mode');
      for (var j = 0; j < segs.length; j++) segs[j].setAttribute('aria-pressed', String(segs[j] === e.currentTarget));
      paintMode(); updatePool();
    function bindSeg(attr, key) {
      var bs = app.querySelectorAll('[data-' + attr + ']');
      for (var i = 0; i < bs.length; i++) bs[i].onclick = function (e) {
        cfg[key] = e.currentTarget.getAttribute('data-' + attr);
        for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-pressed', String(bs[j] === e.currentTarget));
        updatePool();
      };
    }
    bindSeg('diff', 'difficulty'); bindSeg('humor', 'humor');
    };
    K.$('#f').onsubmit = function (e) {
      e.preventDefault();
      cfg.hostName = K.$('#hn').value.replace(/\s+/g, ' ').trim();
      if (cfg.hostPlays && !cfg.hostName) { K.$('#err').textContent = 'Ha játszol, add meg a neved!'; K.$('#hn').focus(); return; }
      K.store.set(SETKEY, cfg);
      if (creating) return; creating = true; K.$('#go').disabled = true;
      socket.emit('host:create', { settings: cfg, hostName: cfg.hostName, origin: location.origin, key: key }, function (r) {
        creating = false;
        if (r && r.pin) { K.store.set(HKEY, { pin: r.pin, hostToken: r.hostToken }); K.keepAwake(); }
        else { var g = K.$('#go'); if (g) g.disabled = false; K.$('#err').textContent = (r && r.error) || 'Nem sikerült létrehozni a játékot.'; }
      });
    };
  }

  // ---------- játék ----------
  function keyOf(s) {
    var pre = s.question && s.phase === 'question' && K.now() < s.question.startsAt;
    return [s.phase, s.qIndex, s.you && s.you.answered, pre].join('|');
  }
  function render() {
    if (!st) return;
    topL.textContent = 'PIN ' + st.pin + (st.phase !== 'lobby' && st.phase !== 'final' ? ' · ' + (st.qIndex + 1) + '/' + st.qTotal : '');
    if (st.phase === 'lobby') { renderLobby(); lastKey = 'lobby'; return; }
    var k = keyOf(st);
    if (k === lastKey) { patch(); return; }
    lastKey = k;
    var h = '', you = st.you, plays = st.settings.hostPlays && you;
    var last = st.qIndex + 1 >= st.qTotal;
    if (st.phase === 'question') {
      h = '<div class="host-q">' + K.questionHTML(st, { host: true, canAnswer: !!plays }) + '</div>' +
        '<div class="bar-actions"><span class="chip" style="margin-right:auto" data-answered>' + answeredText() + '</span><button class="btn ghost small" id="endGame">Játék befejezése</button><button class="btn small" id="next">Lezárás most</button></div>';
    } else if (st.phase === 'locked') {
      h = '<div class="result wait"><div class="spinner"></div><div class="big">Kérdés lezárva</div><div class="pts small">Anonim mód – ' + (last ? 'mindjárt jön a végeredmény' : 'jön a következő kérdés') + '</div></div>' +
        (plays ? '' : '') + '<div class="bar-actions"><button class="btn small" id="next">' + (last ? 'Végeredmény' : 'Következő kérdés') + '</button></div>';
    } else if (st.phase === 'reveal') {
      h = (plays ? K.resultHTML(st) : '') + '<div class="host-q">' + K.questionHTML(st, { host: true, canAnswer: false }) + '</div>' +
        '<div class="bar-actions"><span class="chip" style="margin-right:auto">' + funnyText() + '</span><button class="btn" id="next">Ranglista</button></div>';
    } else if (st.phase === 'board') {
      h = K.boardBlock(st, 10) + '<div class="bar-actions"><button class="btn ghost small" id="endGame">Játék befejezése</button><button class="btn" id="next">' + (last ? 'Végeredmény' : 'Következő kérdés') + '</button></div>';
    } else if (st.phase === 'final') {
      h = K.finalHTML(st) + '<div class="bar-actions" style="justify-content:center"><button class="btn" id="newGame">Új játék indítása</button></div>';
    }
    app.innerHTML = h; window.scrollTo(0, 0);
    bindCommon();
  }
  function answeredText() { return (st.answered || 0) + ' / ' + (st.total || 0) + ' válaszolt'; }
  function funnyText() {
    var rv = st.reveal; if (!rv) return '';
    var n = rv.counts[rv.funny], ok = rv.counts[rv.correct];
    return ok + ' helyes válasz' + (n ? ' · ' + n + ' fő a vicces választ jelölte' : '');
  }
  function patch() { var a = K.$('[data-answered]'); if (a) a.textContent = answeredText(); }
  function bindCommon() {
    var n = K.$('#next'); if (n) n.onclick = function () { n.disabled = true; socket.emit('host:next'); };
    var e = K.$('#endGame'); if (e) e.onclick = function () { if (window.confirm('Biztosan befejezed a játékot? Azonnal megjelenik a végeredmény.')) socket.emit('host:end'); };
    var ng = K.$('#newGame'); if (ng) ng.onclick = function () { K.store.del(HKEY); renderSettings(); };
    var btns = app.querySelectorAll('[data-ans]');
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function (ev) {
      var c = Number(ev.currentTarget.getAttribute('data-ans'));
      if (!st || st.phase !== 'question' || !st.you || st.you.answered) return;
      st.you.answered = true; st.you.choice = c; lastKey = ''; render();
      socket.emit('player:answer', { q: st.qIndex, choice: c }, function (r) { if (!r || !r.ok) K.toast('A válasz már nem ért be időben.'); });
    });
  }

  function renderLobby() {
    var s = st.settings, mode = s.mode, me = st.you;
    var h = '<div class="lobby"><div class="stack"><div class="qr" id="qrBox" title="Nagyítás">' + (st.qr || '') + '</div>' +
      '<div class="center"><div class="muted small">Játék PIN</div><div class="pinbig">' + K.esc(st.pin) + '</div></div>' +
      '<div class="link center">' + K.esc(st.joinUrl || '') + '</div>' +
      (st.lanWarning ? '<p class="small" style="color:var(--bad)">Figyelem: a szerver helyi címen fut. A telefonoknak ugyanazon a Wi-Fi hálózaton kell lenniük, vagy telepítsd a játékot nyilvános címre.</p>' : '') +
      '<div class="bar-actions" style="justify-content:center;margin-top:0"><button class="btn ghost small" id="copy">Link másolása</button><button class="btn ghost small" id="big">QR teljes képernyőn</button></div></div>';
    h += '<div class="stack"><div class="chips"><span class="chip">' + K.modeName(mode) + '</span><span class="chip">' + s.count + ' kérdés</span><span class="chip">' + s.timeLimit + ' mp / kérdés</span>' +
      '<span class="chip">' + K.diffName(s.difficulty) + ' nehézség</span><span class="chip">Humor: ' + K.humorName(s.humor).toLowerCase() + '</span>' +
      '<span class="chip' + (s.anonymous ? '' : ' off') + '">Anonim: ' + (s.anonymous ? 'be' : 'ki') + '</span><span class="chip' + (s.hostPlays ? '' : ' off') + '">Házigazda ' + (s.hostPlays ? 'játszik' : 'nem játszik') + '</span></div>';
    h += '<div class="range-head"><h2 style="margin:0">Játékosok</h2><b>' + st.players.length + '</b></div>';
    if (!st.players.length) h += '<p class="muted">Várjuk az első játékost… Olvassátok be a QR-kódot a telefonotokkal!</p>';
    if (mode === 'solo') {
      h += '<div class="plist">' + st.players.map(pChip).join('') + '</div>';
    } else {
      var un = st.players.filter(function (p) { return !p.team; });
      h += '<div class="teams">';
      for (var i = 0; i < st.teams.length; i++) {
        var t = st.teams[i], mine = me && me.team === t.id, full = st.teamSize && t.size >= st.teamSize;
        var mem = st.players.filter(function (p) { return p.team === t.id; });
        h += '<div class="team' + (mine ? ' mine' : '') + '"><h3><span>' + (mode === 'two' ? '<span class="dot ' + t.color + '"></span>' : '') + K.esc(t.name) + '</span><span class="cnt">' + t.size + (st.teamSize ? '/' + st.teamSize : ' fő') + '</span></h3>' +
          '<div class="plist">' + (mem.map(pChip).join('') || '<span class="muted">Még üres</span>') + '</div>' +
          (me && !mine ? '<button class="btn small ghost block" style="margin-top:10px" data-team="' + K.esc(t.id) + '"' + (full ? ' disabled' : '') + '>Ide állok</button>' : '') + '</div>';
      }
      if (me && mode !== 'two') h += '<div class="team" style="display:grid;place-items:center;border-style:dashed"><button class="btn ghost small" data-team="new">+ Új csapatot nyitok</button></div>';
      h += '</div>';
      if (un.length) h += '<div><h3>Még nem választott (' + un.length + ')</h3><div class="plist">' + un.map(pChip).join('') + '</div><p class="small muted">Indításkor automatikusan beosztjuk őket.</p></div>';
    }
    h += '<div class="bar-actions"><button class="btn ghost small" id="cancel">Mégse, új beállítás</button><button class="btn" id="next"' + (st.players.length ? '' : ' disabled') + '>Játék indítása</button></div></div></div>';
    app.innerHTML = h;
    bindCommon();
    var kb = app.querySelectorAll('[data-kick]');
    for (var j = 0; j < kb.length; j++) kb[j].onclick = function (e) { socket.emit('host:kick', e.currentTarget.getAttribute('data-kick')); };
    var tb = app.querySelectorAll('[data-team]');
    for (var k = 0; k < tb.length; k++) tb[k].onclick = function (e) { socket.emit('player:team', { team: e.currentTarget.getAttribute('data-team') }, function (r) { if (r && r.error) K.toast(r.error); }); };
    K.$('#copy').onclick = function () { K.copy(st.joinUrl); };
    K.$('#big').onclick = K.$('#qrBox').onclick = showQR;
    K.$('#cancel').onclick = function () { socket.emit('host:close'); K.store.del(HKEY); renderSettings(); };
  }
  function pChip(p) {
    var me = st.you && st.you.id === p.id;
    return '<span class="pl' + (me ? ' me' : '') + (p.connected ? '' : ' dc') + '">' + K.esc(p.name) + (p.isHost ? ' <span class="tag">te</span>' : '') +
      (p.isHost ? '' : '<button class="x" data-kick="' + K.esc(p.id) + '" aria-label="' + K.esc(p.name) + ' eltávolítása" title="Eltávolítás">×</button>') + '</span>';
  }
  function showQR() {
    var d = document.createElement('div'); d.className = 'qr-full'; d.setAttribute('role', 'dialog');
    d.innerHTML = (st.qr || '') + '<div class="pinbig">' + K.esc(st.pin) + '</div><div style="font-weight:700">Koppints a bezáráshoz</div>';
    d.onclick = function () { document.body.removeChild(d); };
    document.body.appendChild(d);
  }

  K.tickers.push(function () { K.tickQuestion(st, function () { lastKey = ''; render(); }); });
})();
