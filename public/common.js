/* Közös kliensoldali segédek – szándékosan régebbi böngészőkkel is kompatibilis JS (nincs ?. és ??) */
(function () {
  'use strict';
  var K = window.K = {};

  // ---------- téma ----------
  var root = document.documentElement;
  function sysDark() { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function getSaved() { try { return localStorage.getItem('kviz-theme'); } catch (e) { return null; } }
  function applyTheme() { var t = getSaved() || (sysDark() ? 'dark' : 'light'); root.setAttribute('data-theme', t); var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'dark' ? '#1d2024' : '#ffffff'); }
  applyTheme();
  if (window.matchMedia) { var mq = window.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', applyTheme); else if (mq.addListener) mq.addListener(applyTheme); }
  K.toggleTheme = function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('kviz-theme', next); } catch (e) {}
    applyTheme();
  };
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  K.mountThemeButton = function (btn) {
    function paint() { var d = root.getAttribute('data-theme') === 'dark'; btn.innerHTML = d ? SUN : MOON; btn.setAttribute('aria-label', d ? 'Világos mód' : 'Sötét mód'); btn.title = btn.getAttribute('aria-label'); }
    btn.addEventListener('click', function () { K.toggleTheme(); paint(); });
    paint();
  };

  // ---------- apróságok ----------
  K.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  K.$ = function (sel, el) { return (el || document).querySelector(sel); };
  K.store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var toastT;
  K.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  };
  K.vibrate = function (p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  K.copy = function (text) {
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); K.toast('Link másolva'); } catch (e) { K.toast(text); } document.body.removeChild(ta); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { K.toast('Link másolva'); }, fallback); else fallback();
  };
  K.fmt = function (n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };

  // képernyő ébren tartása játék közben
  var lock = null;
  K.keepAwake = function () {
    try { if ('wakeLock' in navigator && !lock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }, function () {}); } catch (e) {}
  };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') K.keepAwake(); });

  // ---------- kapcsolat + óraszinkron ----------
  K.offset = 0; // szerveridő - helyi idő
  K.now = function () { return Date.now() + K.offset; };
  K.connect = function (onConnect) {
    var socket = io({ reconnectionDelay: 500, reconnectionDelayMax: 3000, timeout: 10000 });
    K.socket = socket;
    var banner = document.createElement('div'); banner.className = 'conn'; banner.hidden = true; banner.textContent = 'Kapcsolódás a szerverhez…'; document.body.appendChild(banner);
    var dcTimer;
    function sync() {
      var best = null, n = 0;
      (function one() {
        var t0 = Date.now();
        socket.emit('time', function (srv) {
          var t1 = Date.now(), rtt = t1 - t0;
          if (!best || rtt < best.rtt) best = { rtt: rtt, off: srv - (t0 + rtt / 2) };
          K.offset = best.off;
          if (++n < 5) setTimeout(one, 120);
        });
      })();
    }
    socket.on('connect', function () { clearTimeout(dcTimer); banner.hidden = true; sync(); onConnect(); });
    socket.on('disconnect', function () { clearTimeout(dcTimer); dcTimer = setTimeout(function () { banner.hidden = false; }, 1500); });
    // iOS / Android: háttérből visszatérve azonnal újracsatlakozunk
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !socket.connected) socket.connect(); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && !socket.connected) socket.connect(); });
    window.addEventListener('online', function () { if (!socket.connected) socket.connect(); });
    setInterval(sync, 30000);
    return socket;
  };

  // ---------- válaszformák ----------
  var SHAPES = [
    '<svg class="sh" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4 30 28H2z" fill="currentColor"/></svg>',
    '<svg class="sh" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 30 16 16 30 2 16z" fill="currentColor"/></svg>',
    '<svg class="sh" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="currentColor"/></svg>',
    '<svg class="sh" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="3" fill="currentColor"/></svg>'
  ];
  K.SHAPES = SHAPES;
  K.icon = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>',
    no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    fun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 14c1.2 2 2.7 3 4.5 3s3.3-1 4.5-3"/><path d="M8.5 9.5h.01M15.5 9.5h.01" stroke-width="3.4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/></svg>'
  };

  K.modeName = function (m) { return { solo: 'Egyéni', pair: 'Páros', trio: 'Hármas', two: 'Két nagy csapat' }[m] || m; };
  K.diffName = function (d) { return { easy: 'Könnyű', medium: 'Közepes', hard: 'Nehéz', mix: 'Vegyes' }[d] || ''; };
  K.humorName = function (h) { return { low: 'Visszafogott', mid: 'Közepes', high: 'Magas', mix: 'Vegyes' }[h] || ''; };
  K.teamName = function (st, id) { for (var i = 0; i < st.teams.length; i++) if (st.teams[i].id === id) return st.teams[i].name; return ''; };

  // ---------- kérdés nézet ----------
  // opts: { host: bool, canAnswer: bool }
  K.questionHTML = function (st, opts) {
    var q = st.question, y = st.you, rv = st.reveal;
    var pre = K.now() < q.startsAt && st.phase === 'question';
    var h = '<div class="qhead"><span class="qno">' + (st.qIndex + 1) + ' / ' + st.qTotal + '</span><span class="cat">' + K.esc(q.cat) + (q.d ? ' · ' + K.diffName(q.d) : '') + '</span>';
    if (st.phase === 'question' && !pre) h += '<span class="secs" data-secs>' + Math.max(0, Math.ceil((q.endsAt - K.now()) / 1000)) + '</span>';
    else h += '<span></span>';
    h += '</div>';
    if (st.phase === 'question' && !pre) h += '<div class="timer" data-timer><i></i></div>';
    h += '<div class="qtext">' + K.esc(q.text) + '</div>';
    if (pre) {
      h += '<div class="ready"><div class="muted">Készülj!</div><div class="big" data-pre>' + Math.max(1, Math.ceil((q.startsAt - K.now()) / 1000)) + '</div></div>';
      return h;
    }
    var picked = y && y.choice != null && y.choice >= 0 ? y.choice : -1;
    var max = 1; if (rv) for (var j = 0; j < 4; j++) max = Math.max(max, rv.counts[j]);
    h += '<div class="answers">';
    for (var i = 0; i < 4; i++) {
      var cls = 'ans a' + i, extra = '';
      if (rv) {
        cls += ' rv';
        if (i !== rv.correct) cls += ' dim';
        if (i === rv.correct) extra += '<span class="badge">Helyes</span>';
        else if (i === rv.funny) extra += '<span class="badge">Vicces</span>';
        if (opts.host) extra += '<span class="cnt">' + rv.counts[i] + '</span><span class="bar" style="width:' + Math.round(100 * rv.counts[i] / max) + '%"></span>';
      } else if (picked >= 0 && i !== picked) cls += ' dim';
      if (i === picked) cls += ' picked';
      var dis = !(opts.canAnswer && st.phase === 'question' && picked < 0);
      h += '<button class="' + cls + '" data-ans="' + i + '"' + (dis ? ' disabled' : '') + '>' + SHAPES[i] + '<span>' + K.esc(q.answers[i]) + '</span>' + extra + '</button>';
    }
    h += '</div>';
    return h;
  };

  // saját eredmény (játékos)
  K.resultHTML = function (st) {
    var y = st.you;
    if (!y) return '';
    if (st.phase === 'locked' || (st.phase === 'question' && y.answered)) {
      var anon = st.settings.anonymous;
      return '<div class="result wait"><div class="spinner"></div><div class="big">' + (y.answered ? 'Válasz rögzítve' : 'Lejárt az idő') + '</div><div class="pts small">' +
        (anon ? 'Anonim mód: az eredményt a játék végén látod.' : 'Várjuk a többieket…') + '</div></div>';
    }
    if (!y.last && (st.phase === 'reveal')) return '<div class="result no">' + K.icon.clock + '<div class="big">Lejárt az idő</div><div class="pts">+0</div></div>';
    if (!y.last) return '';
    var L = y.last, rv = st.reveal;
    if (L.choice < 0) return '<div class="result no">' + K.icon.clock + '<div class="big">Nem válaszoltál</div><div class="pts">+0</div></div>';
    if (L.correct) return '<div class="result ok">' + K.icon.ok + '<div class="big">Helyes!</div><div class="pts">+' + K.fmt(L.points) + (y.streak > 1 ? ' · ' + y.streak + ' jó egymás után' : '') + '</div></div>';
    if (rv && L.choice === rv.funny) return '<div class="result fun">' + K.icon.fun + '<div class="big">Vicces, de nem nyerő</div><div class="pts">+0</div></div>';
    return '<div class="result no">' + K.icon.no + '<div class="big">Nem talált</div><div class="pts">+0</div></div>';
  };

  // ---------- ranglista ----------
  function rowHTML(r, st, meId, i) {
    var mv = '';
    if (r.prevRank && r.prevRank !== r.rank && st.phase === 'board') mv = r.prevRank > r.rank ? '<span class="mv up">▲' + (r.prevRank - r.rank) + '</span>' : '<span class="mv down">▼' + (r.rank - r.prevRank) + '</span>';
    var sub = st.settings.mode !== 'solo' && r.team ? '<small>' + K.esc(K.teamName(st, r.team)) + '</small>' : '';
    if (st.phase === 'final') sub = '<small>' + r.correct + ' / ' + st.qTotal + ' helyes' + (st.settings.mode !== 'solo' && r.team ? ' · ' + K.esc(K.teamName(st, r.team)) : '') + '</small>';
    return '<li class="' + (r.id === meId ? 'me' : '') + '" style="animation-delay:' + Math.min(i, 12) * 40 + 'ms"><span class="rk">' + r.rank + '.</span><span class="nm">' + K.esc(r.name) + sub + '</span><span class="sc">' + K.fmt(r.score) + mv + '</span></li>';
  }
  K.boardHTML = function (st, limit) {
    var meId = st.you ? st.you.id : null, b = st.board || [], h = '<ol class="board">';
    var top = b.slice(0, limit);
    for (var i = 0; i < top.length; i++) h += rowHTML(top[i], st, meId, i);
    var me = null; for (var j = limit; j < b.length; j++) if (b[j].id === meId) me = b[j];
    if (me) h += '<li class="gap">…</li>' + rowHTML(me, st, meId, limit);
    return h + '</ol>';
  };
  K.teamBoardHTML = function (st) {
    var t = st.teamBoard || [], myTeam = st.you ? st.you.team : null, h = '<ol class="board">';
    for (var i = 0; i < t.length; i++) {
      h += '<li class="' + (t[i].id === myTeam ? 'me' : '') + '" style="animation-delay:' + i * 50 + 'ms"><span class="rk">' + (i + 1) + '.</span><span class="nm">' +
        (st.settings.mode === 'two' ? '<span class="dot ' + t[i].color + '"></span>' : '') + K.esc(t[i].name) + '<small>' + K.esc(t[i].members.join(', ')) + '</small></span><span class="sc">' + K.fmt(t[i].score) + '</span></li>';
    }
    return h + '</ol>';
  };
  K.boardBlock = function (st, limit) {
    if (st.settings.mode === 'solo') return '<h2>Állás</h2>' + K.boardHTML(st, limit);
    return '<div class="cols"><div><h2>Csapatok</h2><p class="muted small">A csapat pontszáma a tagok pontjainak átlaga.</p>' + K.teamBoardHTML(st) + '</div><div><h2>Játékosok</h2>' + K.boardHTML(st, limit) + '</div></div>';
  };

  // ---------- végeredmény ----------
  K.finalHTML = function (st) {
    var team = st.settings.mode !== 'solo';
    var list = team ? (st.teamBoard || []).map(function (t) { return { name: t.name, score: t.score }; }) : (st.board || []);
    var h = '<h1 class="center">Végeredmény</h1>';
    if (st.settings.anonymous) h += '<p class="center muted">Anonim mód volt – most derül ki minden!</p>';
    var order = [1, 0, 2];
    h += '<div class="podium">';
    for (var k = 0; k < 3; k++) {
      var e = list[order[k]];
      h += e ? '<div class="pod p' + (order[k] + 1) + '"><div class="n">' + K.esc(e.name) + '</div><div class="s">' + K.fmt(e.score) + ' pont</div><div class="blk">' + (order[k] + 1) + '</div></div>' : '<div></div>';
    }
    h += '</div>';
    var y = st.you;
    if (y && y.rank) h += '<p class="center"><b>' + K.esc(y.name) + '</b>, a ' + y.rank + '. helyen végeztél ' + K.fmt(y.score) + ' ponttal.</p>';
    h += K.boardBlock(st, 500);
    h += '<div class="review"><h2 style="margin-top:22px">Kérdések és helyes válaszok</h2>';
    var rv = st.review || [];
    for (var i = 0; i < rv.length; i++) {
      var q = rv[i], mine = y && y.answers ? y.answers[i] : null;
      h += '<details><summary>' + (i + 1) + '. ' + K.esc(q.text) + (mine != null ? (mine === q.correct ? ' <span class="tick">✓</span>' : ' <span class="cross">✗</span>') : '') + '</summary><ol type="A">';
      for (var a = 0; a < 4; a++) {
        var c = a === q.correct ? 'tick' : a === q.funny ? 'fun' : '';
        h += '<li class="' + c + '">' + K.esc(q.answers[a]) + (a === q.correct ? ' – helyes' : a === q.funny ? ' – vicces' : '') + (mine === a ? ' (a te válaszod)' : '') + '</li>';
      }
      h += '</ol></details>';
    }
    return h + '</div>';
  };

  // ---------- időzítő frissítése ----------
  K.tickers = [];
  setInterval(function () {
    for (var i = 0; i < K.tickers.length; i++) try { K.tickers[i](); } catch (e) {}
  }, 100);
  K.tickQuestion = function (st, rerender) {
    if (!st || st.phase !== 'question' || !st.question) return;
    var q = st.question, now = K.now();
    var pre = document.querySelector('[data-pre]');
    if (pre) { if (now >= q.startsAt) rerender(); else pre.textContent = Math.max(1, Math.ceil((q.startsAt - now) / 1000)); return; }
    var left = Math.max(0, q.endsAt - now), total = q.endsAt - q.startsAt;
    var s = document.querySelector('[data-secs]'); if (s) s.textContent = Math.ceil(left / 1000);
    var t = document.querySelector('[data-timer]');
    if (t) { t.firstChild.style.width = (100 * left / total).toFixed(1) + '%'; t.className = 'timer' + (left < 5000 ? ' low' : ''); }
    if (left <= 0) { var b = document.querySelectorAll('.ans'); for (var i = 0; i < b.length; i++) b[i].disabled = true; }
  };
})();
