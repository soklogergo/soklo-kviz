(function () {
  'use strict';
  var app = K.$('#app'), topL = K.$('#topL');
  K.mountThemeButton(K.$('#themeBtn'));
  var SKEY = 'kviz-player';
  var started = false, view = 'pin', pin = '', st = null, lastKey = '', joining = false, nameDraft = '';
  try { var m = /[?&]pin=(\d{6})/.exec(location.search); if (m) pin = m[1]; } catch (e) {}
  try { nameDraft = localStorage.getItem('kviz-name') || ''; } catch (e) {}

  var socket = K.connect(function () {
    var s = K.store.get(SKEY);
    if (s && s.pin && (!pin || pin === s.pin)) {
      socket.emit('player:resume', s, function (r) {
        if (r && r.ok) { view = 'game'; return; }
        K.store.del(SKEY); startFlow();
      });
    } else if (!started) startFlow();
    started = true;
  });

  function startFlow() {
    if (pin) {
      socket.emit('player:check', pin, function (r) {
        if (r && r.ok) { view = 'name'; renderName(); }
        else { view = 'pin'; renderPin(r && r.error); }
      });
    } else { view = 'pin'; renderPin(); }
  }

  socket.on('state', function (s) { if (!K.store.get(SKEY) && !joining) return; st = s; view = 'game'; render(); });
  socket.on('closed', function () {
    K.store.del(SKEY); st = null; lastKey = ''; pin = '';
    try { history.replaceState(null, '', location.pathname); } catch (x) {}
    renderPin('A játékmester bezárta a játékot.');
  });
  // logó: vissza a PIN-képernyőre
  K.$('#home').addEventListener('click', function (e) {
    e.preventDefault();
    if (st && st.phase !== 'final' && !window.confirm('Kilépsz a játékból?')) return;
    if (st) socket.emit('player:leave');
    K.store.del(SKEY); st = null; lastKey = ''; pin = ''; view = 'pin';
    try { history.replaceState(null, '', location.pathname); } catch (x) {}
    renderPin(); window.scrollTo(0, 0);
  });
  socket.on('kicked', function () {
    K.store.del(SKEY); st = null; view = 'pin'; pin = '';
    app.innerHTML = '<div class="narrow center" style="margin-top:40px"><h2>A házigazda eltávolított a játékból.</h2><button class="btn" id="again">Újracsatlakozás</button></div>';
    K.$('#again').onclick = function () { renderPin(); };
  });

  // ---------- PIN ----------
  function renderPin(err) {
    topL.textContent = '';
    app.innerHTML = '<form class="narrow stack" id="f" style="margin-top:6vh" autocomplete="off">' +
      '<h1 class="center">Csatlakozás a kvízhez</h1><p class="center muted">Olvasd be a QR-kódot, vagy írd be a játék PIN-kódját.</p>' +
      '<input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="6" class="pin" id="pin" placeholder="PIN" aria-label="Játék PIN-kódja" value="' + K.esc(pin) + '">' +
      '<button class="btn block" type="submit">Tovább</button><div class="err center" id="err">' + K.esc(err || '') + '</div></form>';
    var f = K.$('#f'), inp = K.$('#pin');
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = inp.value.replace(/\D/g, '');
      if (v.length !== 6) { K.$('#err').textContent = 'A PIN 6 számjegyű.'; return; }
      socket.emit('player:check', v, function (r) {
        if (r && r.ok) { pin = v; view = 'name'; renderName(); } else K.$('#err').textContent = (r && r.error) || 'Hiba történt.';
      });
    };
  }

  // ---------- Név ----------
  function renderName(err) {
    topL.textContent = 'PIN ' + pin;
    app.innerHTML = '<form class="narrow stack" id="f" style="margin-top:6vh" autocomplete="off">' +
      '<h1 class="center">Mi a neved?</h1><p class="center muted">Ezzel a névvel jelensz meg a ranglistán.</p>' +
      '<input type="text" id="nm" maxlength="20" placeholder="Becenév" aria-label="Neved" autocapitalize="words" enterkeyhint="go" value="' + K.esc(nameDraft) + '">' +
      '<button class="btn block" type="submit" id="go">Belépek</button><div class="err center" id="err">' + K.esc(err || '') + '</div>' +
      '<p class="center small muted"><a href="#" id="chg" style="color:inherit">Másik PIN-kód</a></p></form>';
    var inp = K.$('#nm');
    K.$('#chg').onclick = function (e) { e.preventDefault(); pin = ''; try { history.replaceState(null, '', location.pathname); } catch (x) {} renderPin(); };
    K.$('#f').onsubmit = function (e) {
      e.preventDefault();
      var name = inp.value.replace(/\s+/g, ' ').trim();
      if (!name) { K.$('#err').textContent = 'Add meg a neved!'; inp.focus(); return; }
      if (joining) return; joining = true; K.$('#go').disabled = true;
      nameDraft = name; try { localStorage.setItem('kviz-name', name); } catch (x) {}
      socket.emit('player:join', { pin: pin, name: name }, function (r) {
        joining = false;
        if (r && r.ok) { K.store.set(SKEY, { pin: r.pin, id: r.id, secret: r.secret }); view = 'game'; K.keepAwake(); }
        else { var b = K.$('#go'); if (b) b.disabled = false; K.$('#err').textContent = (r && r.error) || 'Nem sikerült csatlakozni.'; }
      });
    };
  }

  // ---------- Játék ----------
  function keyOf(s) {
    var pre = s.question && s.phase === 'question' && K.now() < s.question.startsAt;
    return [s.phase, s.qIndex, s.you && s.you.answered, pre].join('|');
  }
  function render() {
    if (!st || view !== 'game') return;
    if (!st.you) { // nincs (már) játékosunk
      K.store.del(SKEY); view = 'pin'; renderPin('A játék már nem elérhető.'); return;
    }
    topL.textContent = st.you.name + (st.you.score != null && st.phase !== 'lobby' ? ' · ' + K.fmt(st.you.score) + ' p' : '');
    var key = keyOf(st);
    if (st.phase === 'lobby') { renderLobby(); lastKey = key; return; }
    if (key === lastKey) return; // csak számlálók változtak
    lastKey = key;
    var h = '';
    if (st.phase === 'question') {
      if (st.you.answered) h = K.resultHTML(st) + '<p class="center muted">' + K.esc(st.question.text) + '</p>';
      else h = K.questionHTML(st, { canAnswer: true });
    } else if (st.phase === 'locked') {
      h = K.resultHTML(st);
    } else if (st.phase === 'reveal') {
      h = K.resultHTML(st) + rankLine() + '<div class="host-q">' + K.questionHTML(st, { canAnswer: false }) + '</div>';
    } else if (st.phase === 'board') {
      h = rankLine() + K.boardBlock(st, 10);
    } else if (st.phase === 'final') {
      h = K.finalHTML(st) + '<div class="bar-actions" style="justify-content:center"><button class="btn ghost" id="leave">Kilépés</button></div>';
    }
    app.innerHTML = h;
    window.scrollTo(0, 0);
    var btns = app.querySelectorAll('[data-ans]');
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', onAnswer);
    var lv = K.$('#leave'); if (lv) lv.onclick = function () { K.store.del(SKEY); location.href = location.pathname; };
    if (st.phase === 'reveal' && st.you.last) K.vibrate(st.you.last.correct ? 60 : [80, 60, 80]);
  }
  function rankLine() {
    var y = st.you; if (!y || y.rank == null) return '';
    return '<p class="center"><b>' + y.rank + '. hely</b> · ' + K.fmt(y.score) + ' pont</p>';
  }
  function onAnswer(e) {
    var i = Number(e.currentTarget.getAttribute('data-ans'));
    if (!st || st.phase !== 'question' || st.you.answered) return;
    if (K.now() > st.question.endsAt + 300) { K.toast('Lejárt az idő'); return; }
    K.vibrate(25);
    st.you.answered = true; st.you.choice = i; lastKey = '';
    render();
    socket.emit('player:answer', { q: st.qIndex, choice: i }, function (r) {
      if (!r || !r.ok) K.toast('Ez a válasz már nem ért be időben.');
    });
  }

  function renderLobby() {
    var mode = st.settings.mode, me = st.you;
    var h = '<div class="narrow stack"><div class="card center"><h2>Bent vagy, ' + K.esc(me.name) + '!</h2>' +
      '<p class="muted">Várjuk, hogy a házigazda elindítsa a játékot.</p><div class="chips" style="justify-content:center">' +
      '<span class="chip">' + K.modeName(mode) + '</span><span class="chip">' + st.settings.count + ' kérdés</span><span class="chip">' + st.settings.timeLimit + ' mp</span>' +
      (st.settings.anonymous ? '<span class="chip">Anonim</span>' : '') + '</div></div>';
    if (mode !== 'solo') {
      h += '<div><h3>Válassz csapatot' + (st.teamSize ? ' (max. ' + st.teamSize + ' fő)' : '') + '</h3><div class="teams">';
      for (var i = 0; i < st.teams.length; i++) {
        var t = st.teams[i], mine = me.team === t.id, full = st.teamSize && t.size >= st.teamSize;
        var names = st.players.filter(function (p) { return p.team === t.id; }).map(function (p) { return '<li>' + K.esc(p.name) + '</li>'; }).join('');
        h += '<div class="team' + (mine ? ' mine' : '') + '"><h3><span>' + (mode === 'two' ? '<span class="dot ' + t.color + '"></span>' : '') + K.esc(t.name) + '</span><span class="cnt">' + t.size + (st.teamSize ? '/' + st.teamSize : ' fő') + '</span></h3><ul>' + (names || '<li class="muted">Még üres</li>') + '</ul>' +
          (mine ? '<span class="chip">Ebben vagy</span>' : '<button class="btn small block" data-team="' + K.esc(t.id) + '"' + (full ? ' disabled' : '') + '>' + (full ? 'Megtelt' : 'Ide állok') + '</button>') + '</div>';
      }
      if (mode !== 'two') h += '<div class="team" style="display:grid;place-items:center;border-style:dashed"><button class="btn ghost small" data-team="new">+ Új csapat</button></div>';
      h += '</div>' + (!me.team ? '<p class="small muted">Ha nem választasz, induláskor automatikusan beosztunk.</p>' : '') + '</div>';
    }
    h += '<div><h3>Játékosok (' + st.players.length + ')</h3><div class="plist">';
    for (var j = 0; j < st.players.length; j++) { var p = st.players[j]; h += '<span class="pl' + (p.id === me.id ? ' me' : '') + (p.connected ? '' : ' dc') + '">' + K.esc(p.name) + (p.isHost ? ' <span class="tag">házigazda</span>' : '') + '</span>'; }
    h += '</div></div><div class="center"><button class="btn ghost small" id="leave">Kilépés a játékból</button></div></div>';
    var y = window.scrollY;
    app.innerHTML = h; window.scrollTo(0, y);
    var tb = app.querySelectorAll('[data-team]');
    for (var k = 0; k < tb.length; k++) tb[k].onclick = function (e) {
      socket.emit('player:team', { team: e.currentTarget.getAttribute('data-team') }, function (r) { if (r && r.error) K.toast(r.error); });
    };
    K.$('#leave').onclick = function () { socket.emit('player:leave'); K.store.del(SKEY); st = null; view = 'name'; renderName(); };
  }

  K.tickers.push(function () { K.tickQuestion(st, function () { lastKey = ''; render(); }); });
  if (!pin) renderPin();
})();
