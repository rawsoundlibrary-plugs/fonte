/* Fonte — moteur de séance et écran « séance en cours » */
(function () {
  var F = window.F;
  var now = function () { return performance.now() * (F.speed || 1); };
  var EST = { swing: 0.5, swing2: 0.5, snatch: 0.45, getup: 1 / 60, goblet: 0.25, halo: 0.25, bridge: 0.3, deadbug: 0.25, deadlift: 0.3, press: 0.25, row: 0.3, floorpress: 0.3, clean: 0.3, frontsquat: 0.25 };

  F.views.play = function (id) {
    var s = F.ses(id) || F.SESSIONS[0];
    var steps = F.compile(s, F.state.inv);
    var R = { s: s, steps: steps, i: 0, phase: 'ready', t0: 0, preT0: 0, pauseAt: 0, prevPhase: 'run', sched: -1, endCued: false,
      log: { reps: {}, weights: {}, volume: 0, sets: 0 }, startedAt: 0, alt: { go: 0, cote: 0, serie: 0 }, cycleT: 0, cycleI: 0, saved: false };
    F.run = R;

    var html = '<div class="play">' +
      '<div class="top"><button class="ib g" data-act="pQuit" aria-label="Quitter la séance">' + F.icon('x') + '</button>' +
      '<span class="pill g mono" id="pPill"></span>' +
      '<a href="#reglages" class="ib g" aria-label="Réglages son">' + F.icon('sound') + '</a></div>' +
      '<div class="stage"><div class="halo"></div><div id="mqPlay" class="mq" style="height:100%"></div></div>' +
      '<div class="cue"><span class="g" id="pCue" role="status"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#E5483A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg><b id="pCueT" style="font-weight:500"></b></span></div>' +
      '<div class="sheet g">' +
        '<div class="between" style="align-items:flex-start"><div class="col" style="gap:5px;min-width:0"><h1 id="pTitle" style="font-weight:500;font-size:24px;letter-spacing:-.01em"></h1><span class="mono muted" id="pMeta"></span></div>' +
        '<a id="pInfo" class="ib g" style="width:40px;height:40px" aria-label="Voir la fiche de l’exercice"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg></a></div>' +
        '<div class="between" style="align-items:flex-end"><span class="dm clock" id="pClock" aria-live="off">00:00</span><span class="col" style="align-items:flex-end;gap:2px;padding-bottom:4px"><span class="mono muted" style="font-size:10px" id="pSetL">Série</span><span class="dm" style="font-size:26px" id="pSet"></span></span></div>' +
        '<div class="prog" id="pProg"></div>' +
        '<p class="muted" id="pHint" style="font-size:13px;line-height:1.45;min-height:19px"></p>' +
        '<button class="btn" id="pDone" data-act="pDone" style="display:none">Série faite</button>' +
        '<div class="ctrl"><button class="ib g" data-act="pPrev" aria-label="Étape précédente"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#1F1C18;stroke:#1F1C18"><path d="M18 5L9 12l9 7zM6 5v14"/></svg></button>' +
        '<button class="main" id="pMain" data-act="pMain" aria-label="Démarrer"></button>' +
        '<button class="ib g" data-act="pNext" aria-label="Étape suivante"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#1F1C18;stroke:#1F1C18"><path d="M6 5l9 7-9 7zM18 5v14"/></svg></button></div>' +
      '</div></div>';

    return {
      html: html,
      mount: function () {
        F.mountMq('mqPlay', { move: moveOf(steps[0]), yaw: 28, paused: true });
        paintStatic();
        paintMain();
        R.loop = setInterval(tick, 100);
        return function () {
          clearInterval(R.loop); F.audio.stopAll(); F.wake.off();
          if (!R.saved && R.log.sets > 0 && R.phase !== 'done') save(false);
          F.run = null;
        };
      }
    };
  };

  /* ---------- helpers ---------- */
  function R() { return F.run; }
  function el(id) { return document.getElementById(id); }
  function moveOf(st, k) {
    if (!st || st.kind !== 'work') return 'idle';
    var it = st.items[(k || 0) % st.items.length];
    return (F.EX[it.ex] || F.EX.swing).move;
  }
  function exName(id) { return (F.EX[id] || {}).name || id; }
  function lastWork(i) { var r = R(); for (var j = i; j >= 0; j--) if (r.steps[j].kind === 'work') return r.steps[j]; return null; }
  function blockEnds(i) { var r = R(); var n = r.steps[i + 1]; return !n || n.block !== r.steps[i].block; }
  function alt(name) { var r = R(); r.alt[name] = (r.alt[name] + 1) % 2; return name + (r.alt[name] ? '1' : '2'); }
  function cue(k, inSec) { F.audio.cue(k, inSec, showCue); }
  function showCue(t) {
    var c = el('pCue'), tt = el('pCueT'); if (!c) return;
    tt.textContent = t; c.classList.add('show');
    clearTimeout(F._cueT); F._cueT = setTimeout(function () { c.classList.remove('show'); }, 2300);
  }
  function startCue(prev, next) {
    if (prev && next && prev.items && next.items && prev.items[0].ex === next.items[0].ex && prev.side && next.side && prev.side !== next.side) return alt('cote');
    return alt('go');
  }

  /* ---------- transitions ---------- */
  function scheduleTransition(i, inSec) {
    var r = R(), cur = r.steps[i], next = r.steps[i + 1];
    if (!next) { cue('seance', inSec); r.endCued = true; return; }
    if (next.kind === 'rest') { cue(blockEnds(i) && cur.kind === 'work' ? 'exo' : alt('serie'), inSec); return; }
    if (cur.kind === 'work' && blockEnds(i)) { cue('exo', inSec); return; }
    cue('c321', inSec);
    cue(startCue(lastWork(i), next), inSec);
  }
  function complete(i) {
    var r = R(), st = r.steps[i];
    if (!st || st.kind !== 'work' || st.doneMark) return;
    st.doneMark = true;
    r.log.sets++;
    st.items.forEach(function (it) {
      var reps = typeof it.reps === 'number' ? it.reps : Math.round((st.dur || 0) * (EST[it.ex] || 0));
      var w = F.wkg(it.ex) * (st.double ? 2 : 1);
      r.log.reps[it.ex] = (r.log.reps[it.ex] || 0) + reps;
      if (w) r.log.weights[it.ex] = Math.max(r.log.weights[it.ex] || 0, w);
      r.log.volume += reps * w;
    });
  }
  function startStep(i, withPre) {
    var r = R(); r.i = i; r.sched = -1; r.cycleI = 0; r.cycleT = now();
    var st = r.steps[i];
    if (withPre && st.kind === 'work') {
      r.phase = 'pre'; r.preT0 = now();
      cue('c321', 3); cue(startCue(lastWork(i - 1), st), 3);
    } else { r.phase = 'run'; r.t0 = now(); }
    paintStatic(); paintMain();
  }
  function advance(j, tStart) {
    var r = R();
    if (j >= r.steps.length) { finish(); return; }
    r.i = j; r.sched = -1; r.cycleI = 0; r.cycleT = now();
    r.t0 = r.steps[j].timed ? tStart : now();
    r.phase = 'run';
    paintStatic(); paintMain();
  }
  function tick() {
    var r = R(); if (!r) return;
    var st = r.steps[r.i], t = now();
    if (r.phase === 'pre') {
      var rem0 = 3 - (t - r.preT0) / 1000;
      setClock('00:0' + Math.max(1, Math.ceil(rem0)));
      if (rem0 <= 0) { r.phase = 'run'; r.t0 = r.preT0 + 3000; paintMain(); }
      return;
    }
    if (r.phase !== 'run') return;
    if (st.kind === 'work' && st.items.length > 1 && t - r.cycleT > 3500) { r.cycleT = t; r.cycleI++; if (F.mq) F.mq.set({ move: moveOf(st, r.cycleI) }); }
    if (st.timed) {
      var rem = st.dur - (t - r.t0) / 1000;
      setClock(F.fmt(Math.ceil(Math.max(0, rem))));
      if (rem <= 3.05 && r.sched !== r.i) { r.sched = r.i; scheduleTransition(r.i, Math.max(0, rem) / (F.speed || 1)); }
      if (rem <= 0) { complete(r.i); advance(r.i + 1, r.t0 + st.dur * 1000); }
    } else {
      setClock(F.fmt((t - r.t0) / 1000));
    }
  }
  function setClock(txt) { var c = el('pClock'); if (c && c.textContent !== txt) c.textContent = txt; }

  /* ---------- actions ---------- */
  F.act.pMain = function () {
    var r = R(); if (!r) return;
    if (r.phase === 'ready') {
      F.audio.init(); F.wake.on(); r.startedAt = Date.now();
      startStep(0, true);
    } else if (r.phase === 'run' || r.phase === 'pre') {
      r.prevPhase = r.phase; r.phase = 'paused'; r.pauseAt = now();
      F.audio.stopAll(); cue('pause', 0); r.sched = -1;
      paintMain();
    } else if (r.phase === 'paused') {
      var d = now() - r.pauseAt;
      F.audio.init();
      if (r.prevPhase === 'pre') { r.phase = 'pre'; r.preT0 = now(); cue('c321', 3); cue(startCue(lastWork(r.i - 1), r.steps[r.i]), 3); }
      else { r.phase = 'run'; r.t0 += d; cue('reprise', 0); }
      paintMain();
    }
  };
  F.act.pDone = function () {
    var r = R(); if (!r || r.phase !== 'run') return;
    var i = r.i, next = r.steps[i + 1];
    complete(i);
    if (!next) { finish(); return; }
    var nextTimedWork = next.kind === 'work' && next.timed;
    if (!nextTimedWork) cue(blockEnds(i) ? 'exo' : alt('serie'), 0);
    startStep(i + 1, nextTimedWork);
  };
  F.act.pNext = function () {
    var r = R(); if (!r || r.phase === 'done') return;
    if (r.phase === 'ready') { F.audio.init(); F.wake.on(); r.startedAt = Date.now(); }
    F.audio.stopAll();
    if (r.phase !== 'ready') complete(r.i);
    var j = r.i + 1;
    if (j >= r.steps.length) { finish(); return; }
    var n = r.steps[j];
    startStep(j, n.kind === 'work' && n.timed && r.phase !== 'ready');
    if (r.phase === 'ready') { r.phase = 'run'; r.t0 = now(); paintMain(); }
  };
  F.act.pPrev = function () {
    var r = R(); if (!r || r.phase === 'done' || r.i === 0) return;
    F.audio.stopAll();
    var j = r.i - 1, n = r.steps[j];
    n.doneMark = false;
    if (r.phase === 'ready' || r.phase === 'paused') { r.i = j; r.phase = r.phase === 'paused' ? 'paused' : 'ready'; r.t0 = now(); r.pauseAt = now(); paintStatic(); paintMain(); setClock(n.timed ? F.fmt(n.dur) : '00:00'); return; }
    startStep(j, n.kind === 'work' && n.timed);
  };
  F.act.pQuit = function () {
    var r = R(); if (!r) return;
    if (r.phase === 'ready' || r.phase === 'done') { F.go('#accueil'); return; }
    var wasRunning = r.phase === 'run' || r.phase === 'pre';
    if (wasRunning) F.act.pMain();
    overlay('<span class="mono muted">Quitter la séance ?</span><p style="font-size:15px;line-height:1.45">' + (r.log.sets ? r.log.sets + ' série' + (r.log.sets > 1 ? 's' : '') + ' faite' + (r.log.sets > 1 ? 's' : '') + '. Tu peux l’enregistrer comme séance partielle.' : 'Rien n’a encore été enregistré.') + '</p>' +
      (r.log.sets ? '<button class="btn" data-act="pSaveQuit">Enregistrer et quitter</button>' : '') +
      '<button class="btn ghost" data-act="pDrop">Quitter sans enregistrer</button><button class="btn ghost" data-act="pStay">Continuer la séance</button>');
  };
  F.act.pSaveQuit = function () { save(false); closeOverlay(); F.go('#progres'); };
  F.act.pDrop = function () { var r = R(); if (r) r.saved = true; closeOverlay(); F.go('#accueil'); };
  F.act.pStay = function () { closeOverlay(); };
  F.act.pHome = function () { closeOverlay(); F.go('#accueil'); };
  F.act.pStats = function () { closeOverlay(); F.go('#progres'); };

  function overlay(inner) {
    closeOverlay();
    var o = document.createElement('div'); o.className = 'overlay'; o.id = 'pOverlay';
    o.innerHTML = '<div class="card g" role="dialog" aria-modal="true">' + inner + '</div>';
    document.getElementById('app').appendChild(o);
  }
  function closeOverlay() { var o = document.getElementById('pOverlay'); if (o) o.remove(); }

  /* ---------- fin & sauvegarde ---------- */
  function save(completed) {
    var r = R(); if (!r || r.saved) return null;
    r.saved = true;
    var dur = Math.round((Date.now() - (r.startedAt || Date.now())) / 1000 * (F.speed || 1));
    var entry = { id: 'h' + Date.now().toString(36), sid: r.s.id, name: r.s.name, date: new Date().toISOString(), dur: dur, sets: r.log.sets, reps: r.log.reps, weights: r.log.weights, volume: Math.round(r.log.volume), completed: completed };
    F.state.history.push(entry); F.save();
    return entry;
  }
  function finish() {
    var r = R(); if (!r || r.phase === 'done') return;
    var prev = F.state.history.filter(function (h) { return h.sid === r.s.id && h.completed !== false; });
    var best = prev.reduce(function (a, h) { return Math.max(a, h.volume || 0); }, 0);
    r.phase = 'done';
    var e = save(true);
    var record = prev.length > 0 && e && e.volume > best;
    if (!r.endCued) cue('seance', 0);
    if (record) F.audio.timers.push(setTimeout(function () { cue('record', 0); }, 4300));
    F.wake.off();
    paintMain();
    if (F.mq) F.mq.set({ move: 'idle', paused: false, mirror: false });
    var reps = Object.keys(r.log.reps).filter(function (k) { return r.log.reps[k] > 0; });
    setTimeout(function () {
      if (F.run !== r) return;
      overlay('<span class="mono" style="color:var(--coral-ink)">' + (record ? 'Nouveau record' : 'Séance terminée') + '</span><h1 style="font-size:28px">' + F.esc(r.s.name) + '</h1>' +
        '<div class="sumrow"><div class="tile g"><span class="dm big">' + F.fmt(e ? e.dur : 0) + '</span><span class="mono unit">durée</span></div><div class="tile g"><span class="dm big">' + r.log.sets + '</span><span class="mono unit">séries</span></div><div class="tile g"><span class="dm big">' + Math.round(r.log.volume) + '</span><span class="mono unit">kg soulevés</span></div></div>' +
        (reps.length ? '<div>' + reps.map(function (k) { return '<div class="rule"><span>' + F.esc(exName(k)) + '</span><span>' + r.log.reps[k] + ' reps' + (r.log.weights[k] ? ' · ' + r.log.weights[k] + ' kg' : '') + '</span></div>'; }).join('') + '</div>' : '') +
        '<button class="btn" data-act="pHome">Retour à l’accueil</button><button class="btn ghost" data-act="pStats">Voir mes progrès</button>');
    }, 600);
  }

  /* ---------- affichage ---------- */
  function paintStatic() {
    var r = R(); if (!r) return;
    var st = r.steps[r.i];
    var pill = el('pPill'); if (!pill) return;
    pill.textContent = r.s.name + ' · ' + (r.i + 1) + '/' + r.steps.length;
    var title, meta = [], hint = st.hint || '';
    if (st.kind === 'work') {
      title = st.items.length > 1 ? st.items.map(function (it) { var t = exName(it.ex).replace('Military ', '').replace(' en rack', ''); return t.charAt(0).toUpperCase() + t.slice(1); }).join(' · ') : exName(st.items[0].ex);
      if (st.side) meta.push(F.sideLabel(st.side));
      var w = F.wkg(st.items[0].ex); if (w) meta.push((st.double ? '2 × ' : '') + w + ' kg');
      if (st.items.length > 1) meta.push(st.items.map(function (it) { return it.reps; }).join('-') + ' reps');
      else if (typeof st.items[0].reps === 'number') meta.push(st.items[0].reps + (st.items[0].reps > 1 ? ' reps' : ' rep'));
      else meta.push(F.fmt(st.dur) + ' d’effort');
      var ex = F.EX[st.items[0].ex];
      if (!hint && ex) hint = ex.cue;
      else if (ex && st.timed) hint = hint + (hint ? ' · ' : '') + ex.cue;
      el('pInfo').setAttribute('href', '#exercice-' + st.items[0].ex);
      el('pInfo').style.visibility = 'visible';
    } else {
      title = 'Repos';
      var nx = r.steps[r.i + 1];
      meta.push('Respire par le nez');
      hint = nx && nx.kind === 'work' ? 'Ensuite : ' + exName(nx.items[0].ex) + (nx.side ? ' · ' + F.sideLabel(nx.side).toLowerCase() : '') : '';
      el('pInfo').style.visibility = 'hidden';
    }
    el('pTitle').textContent = title;
    el('pMeta').textContent = meta.join(' · ');
    el('pHint').textContent = hint;
    el('pSetL').textContent = st.rung ? 'Échelle' : (st.blockTitle || 'Série');
    el('pSet').textContent = (st.set || 1) + '/' + (st.sets || 1);
    // progression : séries de travail du bloc
    var blockWork = r.steps.filter(function (x) { return x.block === st.block && x.kind === 'work'; });
    var idx = blockWork.indexOf(st.kind === 'work' ? st : lastWork(r.i));
    var n = blockWork.length, html = '';
    if (n <= 24) for (var k = 0; k < n; k++) html += '<i class="' + (k < idx || (k === idx && st.kind === 'rest') ? 'on' : k === idx ? 'cur' : '') + '"></i>';
    else html = '<i class="on" style="flex:' + Math.max(0.001, idx) + '"></i><i class="cur" style="flex:1"></i><i style="flex:' + Math.max(0.001, n - idx - 1) + '"></i>';
    el('pProg').innerHTML = html;
    el('pDone').style.display = (st.kind === 'work' && !st.timed) ? 'flex' : 'none';
    el('pDone').textContent = st.rung ? 'Barreau fait' : 'Série faite';
    if (!st.timed) setClock(r.phase === 'ready' ? '00:00' : F.fmt((now() - r.t0) / 1000));
    else if (r.phase === 'ready') setClock(F.fmt(st.dur));
    if (F.mq) F.mq.set({ move: moveOf(st, r.cycleI), mirror: st.side === 'L' });
  }
  function paintMain() {
    var r = R(); if (!r) return;
    var b = el('pMain'); if (!b) return;
    var running = r.phase === 'run' || r.phase === 'pre';
    b.classList.toggle('done', r.phase === 'done');
    if (r.phase === 'done') { b.innerHTML = 'Terminé'; b.setAttribute('aria-label', 'Séance terminée'); }
    else if (running) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>'; b.setAttribute('aria-label', 'Pause'); }
    else { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l11.5 7.5L8 19.5z"/></svg>'; b.setAttribute('aria-label', r.phase === 'ready' ? 'Démarrer' : 'Reprendre'); }
    if (F.mq) F.mq.set({ paused: !running && r.phase !== 'done' });
    var d = el('pDone'); if (d) d.disabled = r.phase !== 'run';
    if (r.phase === 'ready') el('pHint').textContent = 'Appuie sur lecture : décompte, puis c’est parti.';
  }
})();
