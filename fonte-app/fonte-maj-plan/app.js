/* Fonte — cœur de l'appli : stockage, son, navigation, écrans */
(function () {
  var F = window.F;
  var $app = document.getElementById('app');

  /* ---------- stockage ---------- */
  var KEY = 'fonte.v1';
  var DEFAULTS = { name: 'Maximilien', inv: { 14: 1 }, weekly: 4, sound: true, vol: 80, vib: true, wake: true, history: [], hintClosed: false, weights: {}, plan: null, prog: {} };
  F.state = (function () {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    var o = {};
    for (var k in DEFAULTS) o[k] = s[k] !== undefined ? s[k] : JSON.parse(JSON.stringify(DEFAULTS[k]));
    return o;
  })();
  F.save = function () { try { localStorage.setItem(KEY, JSON.stringify(F.state)); } catch (e) {} };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  /* ---------- utilitaires ---------- */
  F.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  F.ses = function (id) { return F.SESSIONS.filter(function (s) { return s.id === id; })[0]; };
  F.fmt = function (sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; };
  F.dayKey = function (d) { d = new Date(d); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  F.monday = function (d) { d = new Date(d); d.setHours(0, 0, 0, 0); var wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d; };
  F.wkg = function (exId) { var w = F.state.weights[exId]; var o = F.owned(F.state.inv); return (w && o.indexOf(w) >= 0) ? w : F.pickWeight(exId, F.state.inv); };
  F.sideLabel = function (s) { return s === 'R' ? 'Main droite' : s === 'L' ? 'Main gauche' : ''; };
  F.vibrate = function (p) { try { if (F.state.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  F.standalone = function () { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; };
  /* exercice choisi par la progression (goblet → front squat) */
  F.vars = function () { return { squat: (F.state.prog && F.state.prog.squat) || 'goblet' }; };
  /* « abc~H » → séance + niveau */
  F.parseArg = function (arg) { var p = String(arg || '').split('~'); var s = F.ses(p[0]); return { s: s, lv: s ? F.levelOf(s, p[1]) : null }; };
  F.lvHash = function (id, lv) { return id + (lv ? '~' + lv : ''); };
  F.lastMax = function (key) {
    var H = F.state.history;
    for (var i = H.length - 1; i >= 0; i--) if (H[i].max && H[i].max[key] != null) return H[i].max[key];
    return null;
  };
  F.days = function (n) { return n * 86400000; };

  var ICON = {
    home: '<path d="M4 11l8-6.5 8 6.5v8.5h-5.5v-5h-5v5H4z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.5M4.5 12h.5M4.5 18h.5"/>',
    kb: '<path d="M8 10V7.5a4 4 0 0 1 8 0V10"/><circle cx="12" cy="15" r="6"/>',
    chart: '<path d="M5 19v-7M10 19V6M15 19v-9M20 19V9"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  F.icon = function (n, extra) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '>' + ICON[n] + '</svg>'; };

  /* ---------- son ---------- */
  var SND = {
    c321: ['mix_321', 3.0, '3 · 2 · 1'], go1: ['mix_go_01', 0.355, 'Départ'], go2: ['mix_go_02', 0.475, 'Départ'],
    cote1: ['mix_cote_01', 0, 'Change de côté'], cote2: ['mix_cote_02', 0, 'Change de côté'],
    serie1: ['mix_fin-serie_01', 0.95, 'Fin de série'], serie2: ['mix_fin-serie_02', 0.95, 'Fin de série'],
    exo: ['mix_fin-exercice', 0, 'Exercice terminé'], seance: ['mix_fin-seance', 0, 'Séance terminée'],
    pause: ['mix_pause', 0, 'Pause'], reprise: ['mix_reprise', 0.175, 'Reprise'], record: ['mix_record', 0, 'Nouveau record']
  };
  F.SND = SND;
  F.audio = {
    ctx: null, buf: {}, load: {}, live: [], timers: [],
    init: function () {
      var self = this;
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.out = this.ctx.createGain();
        this.out.connect(this.ctx.destination);
        Object.keys(SND).forEach(function (k) {
          self.load[k] = fetch('sounds/' + SND[k][0] + '.webm').then(function (r) { return r.arrayBuffer(); })
            .then(function (b) { return new Promise(function (res, rej) { self.ctx.decodeAudioData(b, res, rej); }); })
            .then(function (ab) { self.buf[k] = ab; return ab; }).catch(function () { return null; });
        });
      }
      this.out.gain.value = (F.state.vol || 0) / 100;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    /* joue le son pour que son attaque tombe dans inSec secondes */
    cue: function (k, inSec, onShow) {
      var self = this, d = inSec || 0, S = SND[k];
      if (!S) return;
      if (F.state.sound) {
        var ctx = this.init();
        if (ctx) {
          var target = ctx.currentTime + d;
          var start = function (ab) {
            if (!ab) return;
            var src = ctx.createBufferSource(); src.buffer = ab; src.connect(self.out);
            var when = target - S[1], now = ctx.currentTime;
            src.start(Math.max(now, when), Math.max(0, now - when));
            self.live.push(src);
            src.onended = function () { var i = self.live.indexOf(src); if (i >= 0) self.live.splice(i, 1); };
          };
          if (this.buf[k]) start(this.buf[k]); else if (this.load[k]) this.load[k].then(start);
        }
      }
      var show = Math.max(0, d - (S[1] >= 1 ? S[1] : 0));
      this.timers.push(setTimeout(function () {
        F.vibrate(k === 'seance' ? [120, 80, 120, 80, 240] : k === 'c321' ? [40] : 90);
        if (onShow) onShow(S[2], k);
      }, show * 1000));
    },
    audition: function (k) {
      var self = this, ctx = this.init(); if (!ctx) return;
      this.stopAll();
      var go = function (ab) { if (!ab) return; var s = ctx.createBufferSource(); s.buffer = ab; s.connect(self.out); s.start(); self.live.push(s); };
      if (this.buf[k]) go(this.buf[k]); else this.load[k].then(go);
    },
    stopAll: function () {
      this.live.forEach(function (s) { try { s.stop(); } catch (e) {} });
      this.live = [];
      this.timers.forEach(function (t) { clearTimeout(t); });
      this.timers = [];
    }
  };

  /* ---------- écran allumé ---------- */
  F.wake = {
    lock: null, want: false,
    on: function () { this.want = true; this.req(); },
    req: function () { var self = this; if (!F.state.wake || !navigator.wakeLock || !this.want) return; navigator.wakeLock.request('screen').then(function (l) { self.lock = l; }).catch(function () {}); },
    off: function () { this.want = false; if (this.lock) { try { this.lock.release(); } catch (e) {} this.lock = null; } }
  };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && F.wake.want) F.wake.req(); });

  /* ---------- mannequin ---------- */
  F.mq = null;
  F.mountMq = function (id, opts) {
    var el = document.getElementById(id);
    if (!el || !window.MANNEQUIN) return null;
    var c = document.createElement('canvas');
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'Mannequin 3D animé : couleur du bleu (repos) au corail (muscles les plus sollicités). Glisse pour tourner.');
    el.appendChild(c);
    var ctl = MANNEQUIN.mount(c, opts);
    if (!ctl) { el.innerHTML = '<div class="empty">Affichage 3D indisponible sur cet appareil.</div>'; return null; }
    c.addEventListener('pointerdown', function (e) { ctl.down(e); try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener('pointermove', function (e) { ctl.move(e); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { c.addEventListener(n, function () { ctl.up(); }); });
    F.mq = ctl;
    return ctl;
  };

  /* ---------- navigation ---------- */
  F.views = {};
  F.act = {};
  F.ui = { zone: 'all', exZone: 'all', view: '3/4', confirmDel: null, deferred: null };
  var cleanup = null;
  F.go = function (h) { location.hash = h; };
  F.render = function () {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    if (F.mq) { F.mq.destroy(); F.mq = null; }
    var h = (location.hash || '').replace(/^#\/?/, '');
    var cut = h.indexOf('-');
    var name = (cut < 0 ? h : h.slice(0, cut)) || 'home', arg = cut < 0 ? undefined : h.slice(cut + 1);
    if (name === 'accueil') name = 'home';
    var v = F.views[name] || F.views.home;
    var out = v(arg);
    $app.innerHTML = '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>' + out.html;
    if (!out.keepScroll) window.scrollTo(0, 0);
    if (out.mount) cleanup = out.mount() || null;
  };
  window.addEventListener('hashchange', F.render);
  $app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act],[data-go]');
    if (!el || !$app.contains(el)) return;
    if (el.dataset.go) { e.preventDefault(); F.go(el.dataset.go); return; }
    var fn = F.act[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  $app.addEventListener('input', function (e) { var fn = F.act[e.target.dataset.input]; if (fn) fn(e.target, e); });
  $app.addEventListener('change', function (e) { var fn = F.act[e.target.dataset.change]; if (fn) fn(e.target, e); });

  F.tabbar = function (cur) {
    var t = [['home', '#accueil', 'Accueil'], ['list', '#seances', 'Séances'], ['kb', '#exercices', 'Exercices'], ['chart', '#progres', 'Progrès']];
    return '<nav class="tabbar g" aria-label="Navigation principale">' + t.map(function (x) {
      return '<a href="' + x[1] + '" aria-label="' + x[2] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + F.icon(x[0]) + '</a>';
    }).join('') + '</nav>';
  };
  F.backBtn = function (to, label) { return '<a href="' + to + '" class="ib g" aria-label="' + (label || 'Retour') + '">' + F.icon('back') + '</a>'; };

  /* ---------- historique / stats ---------- */
  F.weekDone = function () {
    var mon = F.monday(new Date()), days = [0, 0, 0, 0, 0, 0, 0];
    F.state.history.forEach(function (h) { var d = new Date(h.date); var diff = Math.floor((d - mon) / 86400000); if (diff >= 0 && diff < 7) days[diff] = 1; });
    return days;
  };
  F.sessionCount = function (from) { return F.state.history.filter(function (h) { return new Date(h.date) >= from; }).length; };
  /* ---------- plan 12 semaines ---------- */
  F.planInfo = function () {
    var p = F.state.plan; if (!p || !p.start) return null;
    var mon = F.monday(new Date()), start = F.monday(new Date(p.start));
    var week = Math.floor(Math.round((mon - start) / F.days(1)) / 7) + 1;
    if (week > F.PLAN.length) return { over: true, week: week };
    week = Math.max(1, week);
    var slots = F.planSlots(week), wEnd = new Date(mon.getTime() + F.days(7)), used = {}, H = F.state.history;
    slots.forEach(function (sl) {
      for (var i = 0; i < H.length; i++) {
        var h = H[i]; if (used[h.id] || h.completed === false) continue;
        var d = new Date(h.date); if (d < mon || d >= wEnd) continue;
        if (sl.easy ? (h.sid === 'walk' || h.sid === 'mobility') : h.sid === sl.sid) { sl.done = h; used[h.id] = 1; break; }
      }
    });
    var todo = slots.filter(function (s) { return !s.done; });
    return { week: week, ph: F.PLAN[week - 1].ph, slots: slots, next: todo[0] || null, done: slots.length - todo.length };
  };
  F.slotName = function (sl) { return sl.easy ? 'Jour facile' : (F.ses(sl.sid) || {}).name; };
  F.slotShort = function (sl) {
    if (sl.easy) return 'Marche ou mobilité';
    var s = F.ses(sl.sid);
    if (sl.sid.indexOf('rop-') === 0) return 'Rite of Passage';
    return s.name.replace(' · série max', '');
  };
  F.slotLv = function (sl) {
    if (sl.easy) return 'Facile';
    if (sl.sid.indexOf('rop-') === 0) return { 'rop-light': 'Léger', 'rop-medium': 'Moyen', 'rop-heavy': 'Lourd' }[sl.sid];
    return F.LEVELS[sl.lv] || '';
  };
  F.trainedToday = function () { return F.state.history.some(function (h) { return h.sid !== 'walk' && h.sid !== 'mobility' && F.dayKey(h.date) === F.dayKey(new Date()); }); };
  F.act.planStart = function () { F.state.plan = { start: F.monday(new Date()).toISOString() }; F.save(); F.toast('Plan lancé : semaine 1'); F.render(); };
  F.act.planShift = function (el) {
    var p = F.state.plan, info = F.planInfo(); if (!p || !info) return;
    var w = Math.max(1, Math.min(F.PLAN.length, (info.over ? F.PLAN.length : info.week) + (+el.dataset.d)));
    p.start = new Date(F.monday(new Date()).getTime() - F.days(7 * (w - 1))).toISOString();
    F.save(); F.render();
  };
  F.act.planStop = function () {
    if (!F.ui.confirmStop) { F.ui.confirmStop = true; F.render(); return; }
    F.ui.confirmStop = false; F.state.plan = null; F.save(); F.render();
  };

  /* ---------- jour facile : marche ---------- */
  F.overlay = function (inner) {
    F.closeOverlay();
    var o = document.createElement('div'); o.className = 'overlay'; o.id = 'aOverlay';
    o.innerHTML = '<div class="card g" role="dialog" aria-modal="true">' + inner + '</div>';
    o.addEventListener('click', function (e) { if (e.target === o) F.closeOverlay(); });
    $app.appendChild(o);
  };
  F.closeOverlay = function () { var o = document.getElementById('aOverlay'); if (o) o.remove(); };
  F.act.walk = function () {
    F.overlay('<span class="mono muted">Jour facile</span><h2>Noter une marche</h2><p class="muted" style="font-size:14px;line-height:1.45">Marche, vélo tranquille, cardio léger : ça compte comme jour facile. Combien de temps ?</p>' +
      '<div class="grid4">' + [20, 30, 45, 60].map(function (m) { return '<button class="wt dm" style="font-size:22px" data-act="walkSave" data-m="' + m + '">' + m + '<em style="background:transparent;color:var(--ink2);right:6px">min</em></button>'; }).join('') + '</div>' +
      '<button class="btn ghost" data-act="closeOv">Annuler</button>');
  };
  F.act.walkSave = function (el) {
    var m = +el.dataset.m;
    F.state.history.push({ id: 'h' + Date.now().toString(36), sid: 'walk', name: 'Marche / cardio léger', date: new Date().toISOString(), dur: m * 60, sets: 0, reps: {}, weights: {}, volume: 0, completed: true });
    F.save(); F.closeOverlay(); F.toast('Jour facile noté : ' + m + ' min'); F.render();
  };
  F.act.closeOv = function () { F.closeOverlay(); };

  F.suggest = function () {
    var fav = ['pressquat', 'abc', 'gs-swing', 'upper', 'lower', 'core', 'pm-swing'];
    var last = {};
    F.state.history.forEach(function (h) { var t = new Date(h.date).getTime(); if (!last[h.sid] || last[h.sid] < t) last[h.sid] = t; });
    var best = fav[0], bt = Infinity;
    fav.forEach(function (id) { var t = last[id] || 0; if (t < bt) { bt = t; best = id; } });
    var today = F.state.history.some(function (h) { return F.dayKey(h.date) === F.dayKey(new Date()); });
    return { s: F.ses(today ? 'mobility' : best), doneToday: today };
  };
  F.mainEx = function (s, lv) {
    var all = F.blocksFor(s, F.state.inv, { level: lv });
    var blocks = all.filter(function (b) { return b.t !== 'rest' && b.title !== 'Échauffement'; });
    var b = blocks[0] || all[0];
    return b.ex || (b.list && b.list[0][0].ex) || (b.items && b.items[0].ex) || 'swing';
  };
  F.blockText = function (b) {
    var exn = function (id) { return F.EX[id] ? F.EX[id].name.toLowerCase() : id; };
    var items = function (arr) { return arr.map(function (it) { return (it.reps === 'n' ? 'n' : it.reps) + ' ' + exn(it.ex) + (it.perSide ? ' par côté' : '') + (it.note ? ' (' + it.note + ')' : ''); }).join(' · '); };
    switch (b.t) {
      case 'every': return b.sets + ' × ' + b.reps + ' ' + exn(b.ex) + ', une série toutes les ' + b.every + ' s';
      case 'interval': return b.sets + ' × ' + b.work + ' s d’effort / ' + b.rest + ' s de repos';
      case 'emom': return b.minutes + ' min · ' + b.list.map(items).join(' | ') + (b.alt === 'side' ? ' · côté alterné chaque minute' : '');
      case 'timed': return (b.sets && b.sets > 1 ? b.sets + ' × ' : '') + b.dur + ' s' + (b.perSide ? ' par côté' : '') + (b.note ? ' · ' + b.note : '');
      case 'reps': return (b.rounds > 1 ? b.rounds + ' tours : ' : '') + items(b.items);
      case 'ladder': return b.ladders + ' échelles de ' + b.rungs.join('-') + ' · clean & press par bras' + (b.pull ? ', puis rowing' : '');
      case 'amrap':
        var ps = F.EX[b.ex] && F.EX[b.ex].side ? ' par bras' : '';
        return exn(b.ex).charAt(0).toUpperCase() + exn(b.ex).slice(1) + ' : 1 série max' + ps + (b.backoff ? ', puis ' + b.backoff + ' séries de retour aux 2/3 · repos ' + b.rest + ' s' : ' (test)');
      case 'rest': return 'Repos ' + b.dur + ' s';
    }
    return '';
  };
  F.musclesOf = function (s, lv) {
    var prim = {}, sec = {};
    F.blocksFor(s, F.state.inv, { level: lv }).forEach(function (b) {
      if (b.title === 'Échauffement') return;
      var ids = [];
      if (b.ex) ids.push(b.ex);
      (b.items || []).forEach(function (it) { ids.push(it.ex); });
      (b.list || []).forEach(function (l) { l.forEach(function (it) { ids.push(it.ex); }); });
      if (b.pull) ids.push(b.pull);
      ids.forEach(function (id) { var e = F.EX[id]; if (!e) return; e.prim.forEach(function (m) { prim[m] = 1; }); e.sec.forEach(function (m) { sec[m] = 1; }); });
    });
    Object.keys(prim).forEach(function (m) { delete sec[m]; });
    return { prim: Object.keys(prim), sec: Object.keys(sec) };
  };
  F.musHtml = function (m) {
    return '<div class="mus">' + m.prim.map(function (x) { return '<span class="p"><i></i>' + F.esc(x) + '</span>'; }).join('') + m.sec.map(function (x) { return '<span><i></i>' + F.esc(x) + '</span>'; }).join('') + '</div>';
  };
  F.compatTag = function (s) {
    var a = F.adaptation(s, F.state.inv);
    if (s.needsPair && !F.hasPair(F.state.inv)) return '<span class="tag warn"><i></i>Adaptée : une seule kettlebell</span>';
    if (a) return '<span class="tag"><i></i>Version à deux kettlebells</span>';
    return '<span class="tag"><i></i>' + (s.kind === 'origine' ? 'Programme d’origine' : 'Séance composée') + '</span>';
  };

  /* ---------- ACCUEIL ---------- */
  F.views.home = function () {
    var st = F.state, pi = F.planInfo(), o = F.owned(st.inv);
    var date = new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    var install = (!F.standalone() && !st.hintClosed) ? '<div class="card g"><div class="between"><span class="mono muted">Installer Fonte</span><button class="ib" style="width:32px;height:32px;background:transparent" data-act="closeHint" aria-label="Masquer">' + F.icon('x') + '</button></div>' +
      '<p style="font-size:14px;line-height:1.45">' + (F.ui.deferred ? 'Ajoute l’appli à ton écran d’accueil : plein écran, hors connexion.' : 'Dans Chrome : menu ⋮ puis « Installer l’application » (ou « Ajouter à l’écran d’accueil »).') + '</p>' +
      (F.ui.deferred ? '<button class="btn small" data-act="install">Installer</button>' : '') + '</div>' : '';
    var last = st.history[st.history.length - 1];
    var s, lv = null, label, note = '', easy = false, allDone = false;
    if (pi && !pi.over) {
      var nx = pi.next;
      label = 'Plan · semaine ' + pi.week + '/' + F.PLAN.length + ' · ' + F.PHASES[pi.ph];
      if (!nx) { allDone = true; s = F.ses('mobility'); note = 'Semaine bouclée. Repos, marche ou mobilité jusqu’à lundi.'; }
      else if (nx.easy) { easy = true; s = F.ses('mobility'); note = 'Jour facile : une marche ou cette séance de mobilité.'; }
      else { s = F.ses(nx.sid); lv = F.levelOf(s, nx.lv); if (F.trainedToday()) note = 'Tu t’es déjà entraîné aujourd’hui : garde celle-ci pour demain.'; }
    } else {
      var sg = F.suggest(); s = sg.s; label = sg.doneToday ? 'Récupération du jour' : 'Séance du jour';
    }
    var est = F.estimate(s, st.inv, { level: lv });
    var lvTag = lv ? '<span class="tag"><i class="lv-' + lv + '"></i>' + F.LEVELS[lv] + '</span>' : '';
    var main = '<div class="card g" style="border-radius:32px;padding:16px;gap:6px">' +
        '<div class="between"><span class="mono muted">' + F.esc(label) + '</span><span class="mono g" style="border-radius:999px;padding:7px 12px;flex-shrink:0">~' + est + ' min</span></div>' +
        '<div id="mqHome" class="mq" style="height:250px;margin:0 -16px"></div>' +
        '<div class="between" style="align-items:flex-end"><div class="col" style="gap:6px;min-width:0"><h2 style="font-size:24px">' + F.esc(s.name) + '</h2><span class="muted" style="font-size:13px;line-height:1.4">' + F.esc(s.author) + '</span>' + lvTag + '</div>' +
        '<a href="#play-' + F.lvHash(s.id, lv) + '" class="btn" style="flex-shrink:0;height:50px">' + F.icon('play') + 'Commencer</a></div>' +
        (note ? '<p class="muted" style="font-size:13px;line-height:1.45;padding-top:4px">' + F.esc(note) + '</p>' : '') +
        ((easy || allDone) ? '<button class="btn small ghost" data-act="walk" style="margin-top:6px">J’ai marché : noter</button>' : '') +
        '<a href="#seance-' + F.lvHash(s.id, lv) + '" class="mono muted" style="padding-top:4px">Voir le détail →</a>' +
      '</div>';
    var week = '';
    if (pi && !pi.over) {
      week = '<a href="#plan" class="card g" style="gap:8px"><div class="between"><span class="mono muted">Cette semaine</span><span class="mono muted">' + pi.done + '/' + pi.slots.length + '</span></div>' +
        '<div class="slots">' + pi.slots.map(function (sl) {
          return '<div class="slot ' + (sl.done ? 'done' : '') + (sl === pi.next ? ' next' : '') + '"><i></i><span class="n">' + F.esc(F.slotShort(sl)) + '</span><span class="lv">' + F.esc(F.slotLv(sl)) + '</span></div>';
        }).join('') + '</div><span class="mono muted" style="padding-top:2px">Voir le plan →</span></a>';
    } else if (pi && pi.over) {
      week = '<div class="card g"><span class="mono" style="color:var(--coral-ink)">Cycle de 12 semaines terminé</span><p style="font-size:14px;line-height:1.45">Bravo. Regarde tes séries max dans Progrès : si tu dépasses 15 reps au press, c’est le moment de passer à la cloche suivante. Puis relance un cycle.</p><button class="btn small" data-act="planStart">Nouveau cycle</button></div>';
    } else {
      week = '<div class="card g"><span class="mono" style="color:var(--coral-ink)">Plan 12 semaines</span><p style="font-size:14px;line-height:1.45">Une base de 5 semaines, une décharge, une pointe de 5 semaines, puis des tests. Chaque semaine : 4 séances qui alternent léger, moyen et lourd, plus un jour facile.</p><div class="row" style="gap:10px"><button class="btn small" data-act="planStart">Commencer le plan</button><a href="#plan" class="btn small ghost">Voir</a></div></div>';
    }
    var tile1;
    if (pi && !pi.over) {
      var pR = F.lastMax('press_R'), pL = F.lastMax('press_L');
      tile1 = '<a href="#progres" class="card g" style="border-radius:28px;padding:16px;gap:10px"><span class="mono muted">Série max press</span><span class="dm" style="font-size:40px;line-height:1">' + (pR != null || pL != null ? (pR != null ? pR : '–') + '·' + (pL != null ? pL : '–') : '—') + '</span><span class="muted" style="font-size:12px">reps · droite · gauche</span></a>';
    } else {
      var days = F.weekDone(), todayIdx = (new Date().getDay() + 6) % 7, done = days.reduce(function (a, b) { return a + b; }, 0);
      tile1 = '<a href="#progres" class="card g" style="border-radius:28px;padding:16px;gap:10px"><span class="mono muted">Semaine</span><span class="dm" style="font-size:40px;line-height:1">' + done + '/' + st.weekly + '</span><div class="wdots">' + days.map(function (d, i) { return '<span class="' + (d ? 'on ' : '') + (i === todayIdx ? 'today' : '') + '"></span>'; }).join('') + '</div></a>';
    }
    var html = '<div class="screen">' +
      '<div class="between"><span class="dm logo">FONTE<span class="dot"></span></span><div class="row" style="gap:8px"><a href="#materiel" class="ib g" aria-label="Mon matériel">' + F.icon('kb') + '</a><a href="#reglages" class="ib g" aria-label="Réglages">' + F.icon('gear') + '</a></div></div>' +
      '<div class="col" style="gap:6px"><span class="mono muted">' + F.esc(date) + '</span><h1>Bonjour, ' + F.esc(st.name || '') + '</h1></div>' + install +
      main + week +
      '<div class="grid2">' + tile1 +
        '<a href="#materiel" class="card g" style="border-radius:28px;padding:16px;gap:10px"><span class="mono muted">Matériel</span><span class="row" style="gap:6px;align-items:baseline"><span class="dm" style="font-size:40px;line-height:1">' + (o.length ? o.join('·') : '—') + '</span><span class="mono">kg</span></span><span class="muted" style="font-size:12px">' + (F.hasPair(st.inv) ? 'Paire disponible' : o.length > 1 ? o.length + ' poids' : '1 kettlebell') + ' · séances adaptées</span></a>' +
      '</div>' +
      '<div class="chips">' + Object.keys(F.ZONES).map(function (z) { return '<a href="#seances" data-act="zoneGo" data-z="' + z + '" class="chip g">' + F.ZONES[z] + '</a>'; }).join('') + '</div>' +
      (last ? '<a href="#progres" class="item g"><span class="col" style="gap:4px"><span class="mono muted" style="font-size:10px">Dernière séance</span><span class="t">' + F.esc(last.name) + '</span></span><span class="muted" style="font-size:13px">' + new Date(last.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + '</span></a>' : '') +
      '</div>' + F.tabbar('home');
    return { html: html, mount: function () { F.mountMq('mqHome', { move: F.EX[F.mainEx(s, lv)].move, yaw: 30, autorotate: true, speed: 0.8 }); } };
  };
  F.act.closeHint = function () { F.state.hintClosed = true; F.save(); F.render(); };
  F.act.install = function () { var d = F.ui.deferred; if (!d) return; d.prompt(); d.userChoice.finally(function () { F.ui.deferred = null; F.render(); }); };
  F.act.zoneGo = function (el) { F.ui.zone = el.dataset.z; F.go('#seances'); };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); F.ui.deferred = e; if (!location.hash || location.hash === '#accueil') F.render(); });

  /* ---------- SÉANCES ---------- */
  F.views.seances = function () {
    var z = F.ui.zone, inv = F.state.inv, o = F.owned(inv);
    var list = F.SESSIONS.filter(function (s) { return z === 'all' || s.zone === z; });
    var chips = [['all', 'Tout']].concat(Object.keys(F.ZONES).map(function (k) { return [k, F.ZONES[k]]; }));
    var html = '<div class="screen">' +
      '<div class="between"><h1>Séances</h1><a href="#materiel" class="g row" style="height:40px;padding:0 14px;border-radius:999px;gap:8px;font-size:13px;font-weight:500"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#1F1C18" stroke-width="1.7" aria-hidden="true">' + ICON.kb + '</svg>' + (o.length ? (F.hasPair(inv) ? '2 × ' : '') + o.join(' / ') + ' kg' : 'Matériel') + '</a></div>' +
      '<div class="chips">' + chips.map(function (c) { return '<button class="chip ' + (z === c[0] ? 'on' : '') + '" data-act="zone" data-z="' + c[0] + '" aria-pressed="' + (z === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (z === 'all' ? (function () { var pi = F.planInfo(); return '<a href="#plan" class="item g" style="background:var(--ink);color:var(--cream);border-color:var(--ink)"><span class="col" style="gap:6px"><span class="mono" style="font-size:10px;opacity:.7">Programme</span><span class="t">Plan 12 semaines</span><span style="font-size:12px;opacity:.75">' + (pi && !pi.over ? 'Semaine ' + pi.week + ' · ' + F.PHASES[pi.ph] + ' · ' + pi.done + '/5 faites' : 'Base, décharge, pointe, tests') + '</span></span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#F6F1E7" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' + ICON.chev + '</svg></a>'; })() : '') +
      '<div class="list">' + list.map(function (s) {
        return '<a href="#seance-' + s.id + '" class="item g"><span class="col" style="gap:6px;min-width:0"><span class="t">' + F.esc(s.name) + '</span><span class="mono s">' + F.ZONES[s.zone] + ' · ' + F.esc(s.author) + '</span>' + F.compatTag(s) + '</span>' +
          '<span class="col" style="align-items:flex-end;flex-shrink:0"><span class="dm big">' + F.estimate(s, inv) + '</span><span class="mono unit">min</span></span></a>';
      }).join('') + '</div></div>' + F.tabbar('list');
    return { html: html };
  };
  F.act.zone = function (el) { F.ui.zone = el.dataset.z; F.render(); };

  /* ---------- DÉTAIL SÉANCE ---------- */
  F.views.seance = function (arg) {
    var pa = F.parseArg(arg), s = pa.s || F.SESSIONS[0], lv = pa.s ? pa.lv : F.levelOf(s), inv = F.state.inv;
    var adapt = F.adaptation(s, inv);
    var blocks = F.blocksFor(s, inv, { level: lv });
    var exIds = {};
    blocks.forEach(function (b) { if (b.ex) exIds[b.ex] = 1; (b.items || []).forEach(function (it) { exIds[it.ex] = 1; }); (b.list || []).forEach(function (l) { l.forEach(function (it) { exIds[it.ex] = 1; }); }); if (b.pull) exIds[b.pull] = 1; });
    var o = F.owned(inv);
    var wrows = Object.keys(exIds).filter(function (e) { return F.EX[e].load !== 'none'; }).map(function (e) {
      var w = F.wkg(e);
      return '<div class="rule" style="align-items:center"><a href="#exercice-' + e + '" style="font-size:14px">' + F.esc(F.EX[e].name) + '</a>' +
        (o.length > 1 ? '<span class="stepper"><button data-act="wdown" data-e="' + e + '" aria-label="Plus léger">−</button><span class="dm" style="font-size:18px;min-width:44px;text-align:center;color:var(--ink)">' + w + '</span><button data-act="wup" data-e="' + e + '" aria-label="Plus lourd">+</button></span>' : '<span class="dm" style="font-size:18px;color:var(--ink)">' + w + ' kg</span>') + '</div>';
    }).join('');
    var lvSeg = s.levels ? '<div class="col" style="gap:8px"><span class="mono muted">Niveau</span><div class="seg" role="group" aria-label="Niveau de la séance">' + s.levels.map(function (l) { return '<button data-act="lvl" data-id="' + s.id + '" data-lv="' + l + '" class="' + (l === lv ? 'on' : '') + '" aria-pressed="' + (l === lv) + '" style="flex:1">' + F.LEVELS[l] + '</button>'; }).join('') + '</div></div>' : '';
    var maxCard = '';
    if (s.id === 'pressquat') {
      var sq = F.vars().squat, rows = [];
      var pR = F.lastMax('press_R'), pL = F.lastMax('press_L');
      var two = function (n) { return n == null ? '–' : Math.max(2, Math.round(n * 2 / 3)); };
      if (pR != null || pL != null) rows.push(['Press', 'série max ' + (pR != null ? pR : '–') + ' / ' + (pL != null ? pL : '–') + ' · retour ' + two(pR) + ' / ' + two(pL)]);
      if (sq === 'frontsquat') { var fR = F.lastMax('squat_R'), fL = F.lastMax('squat_L'); if (fR != null || fL != null) rows.push(['Front squat', 'série max ' + (fR != null ? fR : '–') + ' / ' + (fL != null ? fL : '–') + ' · retour ' + two(fR) + ' / ' + two(fL)]); }
      else { var g = F.lastMax('squat'); if (g != null) rows.push(['Goblet squat', 'série max ' + g + ' · retour ' + two(g)]); }
      maxCard = '<div class="card g" style="gap:4px"><span class="mono muted" style="padding-bottom:6px">Tes dernières séries max</span>' + (rows.length ? rows.map(function (r) { return '<div class="rule"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join('') : '<p class="muted" style="font-size:13px;line-height:1.45">Première fois : à la fin de chaque série max, tu indiques tes reps. Les séries de retour se calculent toutes seules.</p>') +
        (sq === 'frontsquat' ? '<p class="muted" style="font-size:12px;line-height:1.45;padding-top:8px">Squat : tu as dépassé 15 reps au goblet, tu es passé au front squat à un bras.</p>' : '') + '</div>';
    }
    var html = '<div class="screen">' +
      '<div class="between">' + F.backBtn('#seances', 'Retour aux séances') + '<span class="mono muted">' + F.ZONES[s.zone] + '</span></div>' +
      '<div class="col" style="gap:8px"><span class="mono muted">' + F.esc(s.author) + '</span><h1 style="font-size:34px">' + F.esc(s.name) + '</h1><p class="muted" style="font-size:14px;line-height:1.5">' + F.esc(s.desc) + '</p></div>' +
      lvSeg +
      (adapt ? '<div class="card g"><span class="mono row" style="gap:8px;color:var(--coral-ink)"><span class="dot"></span>Adaptée à ton matériel</span><p style="font-size:14px;line-height:1.5">' + F.esc(adapt) + '</p><a href="#materiel" style="font-size:13px;font-weight:500">Modifier mon matériel →</a></div>' : '') +
      '<div class="grid3"><div class="tile g"><span class="dm big">~' + F.estimate(s, inv, { level: lv }) + '</span><span class="mono unit">minutes</span></div><div class="tile g"><span class="dm big">' + blocks.filter(function (b) { return b.t !== 'rest'; }).length + '</span><span class="mono unit">blocs</span></div><div class="tile g"><span class="dm big">' + (o.length ? o[o.length - 1] : '—') + '</span><span class="mono unit">kg max</span></div></div>' +
      maxCard +
      '<div class="col" style="gap:10px"><span class="mono muted">Déroulé</span><div class="steps">' + blocks.map(function (b, i) {
        return '<div class="step g"><span class="dm">' + (i + 1) + '</span><span class="col" style="gap:3px"><span style="font-weight:500">' + F.esc(b.title || 'Repos') + (b.comp ? ' <span class="comp">complément</span>' : '') + '</span><span class="muted" style="font-size:13px">' + F.esc(F.blockText(b)) + '</span></span></div>';
      }).join('') + '</div></div>' +
      '<div class="card g"><span class="mono muted">Muscles sollicités</span>' + F.musHtml(F.musclesOf(s, lv)) + '</div>' +
      (wrows ? '<div class="card g" style="gap:4px"><span class="mono muted" style="padding-bottom:6px">Poids par exercice</span>' + wrows + '</div>' : '') +
      ((s.goal || s.evidence) ? '<div class="card g">' + (s.goal ? '<span class="mono muted">' + (s.id === 'pressquat' ? 'Règle de progression' : 'Objectif') + '</span><p style="font-size:14px;line-height:1.5">' + F.esc(s.goal) + '</p>' : '') + (s.evidence ? '<span class="mono muted">Ce que dit la science</span><p style="font-size:14px;line-height:1.5">' + F.esc(s.evidence) + '</p>' : '') + '</div>' : '') +
      '<p class="muted" style="font-size:12px;line-height:1.5">' + (s.kind === 'origine' ? 'Programme d’origine' : 'Séance composée') + ' · ' + F.esc(s.author) + '</p>' +
      '<a href="#play-' + F.lvHash(s.id, lv) + '" class="btn">' + F.icon('play') + 'Commencer' + (lv ? ' · ' + F.LEVELS[lv].toLowerCase() : '') + '</a>' +
      '</div>';
    return { html: html, keepScroll: !!F.ui.keepScroll };
  };
  F.act.lvl = function (el) {
    try { history.replaceState(null, '', '#seance-' + el.dataset.id + '~' + el.dataset.lv); } catch (e) { location.hash = '#seance-' + el.dataset.id + '~' + el.dataset.lv; return; }
    F.ui.keepScroll = true; F.render(); F.ui.keepScroll = false;
  };
  F.act.wup = function (el) { var e = el.dataset.e, o = F.owned(F.state.inv), i = o.indexOf(F.wkg(e)); F.state.weights[e] = o[Math.min(o.length - 1, i + 1)]; F.save(); F.render(); };
  F.act.wdown = function (el) { var e = el.dataset.e, o = F.owned(F.state.inv), i = o.indexOf(F.wkg(e)); F.state.weights[e] = o[Math.max(0, i - 1)]; F.save(); F.render(); };

  /* ---------- EXERCICES ---------- */
  F.views.exercices = function () {
    var z = F.ui.exZone;
    var chips = [['all', 'Tout']].concat(Object.keys(F.ZONES).map(function (k) { return [k, F.ZONES[k]]; }));
    var ids = Object.keys(F.EX).filter(function (id) { return z === 'all' || F.EX[id].zone === z; });
    var html = '<div class="screen"><h1>Exercices</h1>' +
      '<div class="chips">' + chips.map(function (c) { return '<button class="chip ' + (z === c[0] ? 'on' : '') + '" data-act="exzone" data-z="' + c[0] + '" aria-pressed="' + (z === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="list">' + ids.map(function (id) {
        var e = F.EX[id];
        return '<a href="#exercice-' + id + '" class="item g"><span class="col" style="gap:5px"><span class="t">' + F.esc(e.name) + '</span><span class="mono s">' + F.ZONES[e.zone] + ' · ' + F.esc(e.prim.join(', ')) + '</span></span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="rgba(31,28,24,.6)" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' + ICON.chev + '</svg></a>';
      }).join('') + '</div></div>' + F.tabbar('kb');
    return { html: html };
  };
  F.act.exzone = function (el) { F.ui.exZone = el.dataset.z; F.render(); };

  F.views.exercice = function (id) {
    var e = F.EX[id] || F.EX.swing;
    var used = F.SESSIONS.filter(function (s) { return JSON.stringify(s.blocks).indexOf('"' + id + '"') >= 0; });
    var views = [['Face', 90], ['3/4', 40], ['Profil', 0], ['Dos', -90]];
    var html = '<div class="screen">' +
      '<div class="row">' + F.backBtn('#exercices') + '<span class="mono muted">Fiche exercice</span></div>' +
      '<div class="card g" style="border-radius:34px;padding:14px 0;align-items:center;gap:10px">' +
        '<div class="between" style="align-self:stretch;padding:0 18px"><span class="mono muted">Vue 3D</span><div class="legend"><span>Repos</span><b style="width:48px"></b><span>Effort</span></div></div>' +
        '<div id="mqEx" class="mq" style="height:330px"></div>' +
        '<div class="seg" role="group" aria-label="Angle de vue">' + views.map(function (v) { return '<button data-act="view" data-y="' + v[1] + '" data-v="' + v[0] + '" class="' + (F.ui.view === v[0] ? 'on' : '') + '" aria-pressed="' + (F.ui.view === v[0]) + '">' + v[0] + '</button>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="col" style="gap:8px"><h1 style="font-size:34px">' + F.esc(e.name) + '</h1><span class="mono muted">' + F.ZONES[e.zone] + (e.side ? ' · un côté à la fois' : '') + '</span></div>' +
      '<div class="card g"><span class="mono muted">Muscles</span>' + F.musHtml({ prim: e.prim, sec: e.sec }) + '</div>' +
      '<div class="col" style="gap:8px"><span class="mono muted">Exécution</span><div class="steps">' + e.steps.map(function (t, i) { return '<div class="step g"><span class="dm">' + (i + 1) + '</span><span>' + F.esc(t) + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="card g"><span class="mono" style="color:var(--coral-ink)">Erreurs fréquentes</span>' + e.errors.map(function (t) { return '<span style="font-size:14px;display:flex;gap:10px"><span style="color:var(--coral)">—</span>' + F.esc(t) + '</span>'; }).join('') + '</div>' +
      (used.length ? '<div class="col" style="gap:8px"><span class="mono muted">Dans les séances</span><div class="list">' + used.map(function (s) { return '<a href="#seance-' + s.id + '" class="item g" style="padding:12px 16px"><span class="t" style="font-size:15px">' + F.esc(s.name) + '</span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="rgba(31,28,24,.6)" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' + ICON.chev + '</svg></a>'; }).join('') + '</div></div>' : '') +
      '</div>';
    var yaw = views.filter(function (v) { return v[0] === F.ui.view; })[0][1];
    return { html: html, mount: function () { F.mountMq('mqEx', { move: e.move, yaw: yaw }); } };
  };
  F.act.view = function (el) {
    F.ui.view = el.dataset.v;
    if (F.mq) F.mq.set({ yaw: parseFloat(el.dataset.y) });
    Array.prototype.forEach.call(el.parentNode.children, function (b) { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); });
  };

  /* ---------- PROGRÈS ---------- */
  F.views.progres = function () {
    var H = F.state.history, now = new Date();
    var m0 = new Date(now.getFullYear(), now.getMonth(), 1);
    var month = H.filter(function (h) { return new Date(h.date) >= m0; });
    var monthTrain = month.filter(function (h) { return h.sid !== 'walk'; });
    var time = month.reduce(function (a, h) { return a + (h.dur || 0); }, 0);
    var swings = month.reduce(function (a, h) { return a + ((h.reps || {}).swing || 0) + ((h.reps || {}).swing2 || 0); }, 0);
    // semaines d'affilée avec au moins une séance
    var streak = 0, mon = F.monday(now);
    for (var w = 0; w < 52; w++) {
      var a = new Date(mon); a.setDate(a.getDate() - 7 * w); var b = new Date(a); b.setDate(b.getDate() + 7);
      var has = H.some(function (h) { var d = new Date(h.date); return d >= a && d < b; });
      if (has) streak++; else if (w > 0 || streak > 0) break;
    }
    // calendrier
    var first = (m0.getDay() + 6) % 7, nd = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var doneDays = {}; month.forEach(function (h) { var dd = new Date(h.date).getDate(); doneDays[dd] = (h.sid === 'walk' || h.sid === 'mobility') ? (doneDays[dd] || 'soft') : 'on'; });
    var cal = '<span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>';
    for (var i = 0; i < first; i++) cal += '<span class="d empty"></span>';
    for (var d = 1; d <= nd; d++) cal += '<span class="d ' + (doneDays[d] || '') + (d === now.getDate() ? ' today' : '') + '">' + d + '</span>';
    // volume par semaine (8 semaines)
    var weeks = [];
    for (var k = 7; k >= 0; k--) {
      var ws = new Date(mon); ws.setDate(ws.getDate() - 7 * k); var we = new Date(ws); we.setDate(we.getDate() + 7);
      var v = H.filter(function (h) { var dd = new Date(h.date); return dd >= ws && dd < we; }).reduce(function (a, h) { return a + (h.volume || 0); }, 0);
      weeks.push({ v: v, lab: ws.getDate() + '/' + (ws.getMonth() + 1), cur: k === 0 });
    }
    var vmax = Math.max.apply(null, weeks.map(function (x) { return x.v; }).concat([1]));
    // équilibre des mouvements (28 jours, en séries)
    var since = new Date(now.getTime() - F.days(28)), pat = {};
    Object.keys(F.PAT).forEach(function (p) { pat[p] = 0; });
    H.forEach(function (h) {
      if (new Date(h.date) < since) return;
      if (h.pat) Object.keys(h.pat).forEach(function (p) { if (pat[p] != null) pat[p] += h.pat[p]; });
      else Object.keys(h.reps || {}).forEach(function (ex) { var e = F.EX[ex]; if (e && e.pat && h.reps[ex] > 0) pat[e.pat] += 1; });
    });
    var pmax = Math.max.apply(null, Object.keys(pat).map(function (p) { return pat[p]; }).concat([1]));
    var FIX = { charniere: 'Swings 30/30', squat: 'Goblet squat & swings', pousser: 'Press & squat', tirer: 'Press, row & floor press', porter: 'Gainage chargé', gainage: 'Mobilité & récupération' };
    var weak = Object.keys(pat).filter(function (p) { return p !== 'gainage' && pmax >= 6 && pat[p] < pmax * 0.35; });
    var balance = '<div class="card g"><div class="between"><span class="mono muted">Équilibre des mouvements</span><span class="muted" style="font-size:12px">séries · 4 semaines</span></div>' +
      '<div class="hbars">' + Object.keys(F.PAT).map(function (p) { return '<div><span>' + F.PAT[p] + '</span><b><i style="width:' + Math.round(pat[p] / pmax * 100) + '%"' + (weak.indexOf(p) >= 0 ? ' class="weak"' : '') + '></i></b><em class="dm">' + pat[p] + '</em></div>'; }).join('') + '</div>' +
      '<p class="muted" style="font-size:12px;line-height:1.45">' + (weak.length ? 'À renforcer : ' + weak.map(function (p) { return F.PAT[p].toLowerCase() + ' (' + FIX[p] + ')'; }).join(', ') + '.' : 'Dan John : pousser, tirer, charnière, squat, porter. Vise un équilibre entre les cinq.') + '</p></div>';
    // séries max
    var mx = H.filter(function (h) { return h.max && h.completed !== false; }).slice(-6).reverse();
    var maxCard = mx.length ? '<div class="card g" style="gap:4px"><span class="mono muted" style="padding-bottom:6px">Séries max · press & squat</span>' + mx.map(function (h) {
      var m = h.max, parts = [];
      if (m.press_R != null || m.press_L != null) parts.push('press ' + (m.press_R != null ? m.press_R : '–') + '/' + (m.press_L != null ? m.press_L : '–'));
      if (m.squat != null) parts.push('goblet ' + m.squat);
      if (m.squat_R != null || m.squat_L != null) parts.push('front ' + (m.squat_R != null ? m.squat_R : '–') + '/' + (m.squat_L != null ? m.squat_L : '–'));
      return '<div class="rule"><span>' + new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + (h.level ? ' · ' + F.LEVELS[h.level].toLowerCase() : '') + '</span><span>' + parts.join(' · ') + '</span></div>';
    }).join('') + '<p class="muted" style="font-size:12px;line-height:1.45;padding-top:8px">Reps droite / gauche. 8 à 12 : bonne zone ; 15 et plus : niveau suivant.</p></div>' : '';
    var monthName = now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    var hist = H.slice().reverse().slice(0, 30);
    var html = '<div class="screen"><div class="between"><h1>Progrès</h1><button class="btn small ghost" data-act="walk">+ Marche</button></div>' +
      '<div class="grid2">' +
        '<div class="tile g"><span class="muted" style="font-size:12px">Séances ce mois</span><span class="dm big">' + monthTrain.length + '</span></div>' +
        '<div class="tile g"><span class="muted" style="font-size:12px">Temps ce mois</span><span class="dm big">' + Math.round(time / 60) + '<span class="mono" style="font-size:11px"> min</span></span></div>' +
        '<div class="tile g"><span class="muted" style="font-size:12px">Swings ce mois</span><span class="dm big">' + swings + '</span></div>' +
        '<div class="tile g"><span class="muted" style="font-size:12px">Semaines d’affilée</span><span class="dm big">' + streak + '</span></div>' +
      '</div>' +
      maxCard + balance +
      '<div class="card g"><div class="between"><span class="mono muted">Volume par semaine</span><span class="muted" style="font-size:12px">kg soulevés</span></div><div class="bars">' + weeks.map(function (x) { return '<div class="' + (x.cur ? 'cur' : '') + '"><i style="height:' + Math.round(x.v / vmax * 86) + 'px"></i><small>' + x.lab + '</small></div>'; }).join('') + '</div></div>' +
      '<div class="card g"><div class="between"><span class="mono muted" style="text-transform:capitalize">' + F.esc(monthName) + '</span><span class="muted" style="font-size:12px">' + monthTrain.length + ' séance' + (monthTrain.length > 1 ? 's' : '') + '</span></div><div class="cal">' + cal + '</div><div class="legend" style="gap:14px"><span class="row" style="gap:6px"><i class="lg on"></i>Séance</span><span class="row" style="gap:6px"><i class="lg soft"></i>Jour facile</span></div></div>' +
      '<div class="col" style="gap:10px"><span class="mono muted">Historique</span>' + (hist.length ? '<div class="list">' + hist.map(function (h) {
        var conf = F.ui.confirmDel === h.id;
        var meta = new Date(h.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + Math.round((h.dur || 0) / 60) + ' min' + (h.sid === 'walk' ? '' : ' · ' + (h.volume || 0) + ' kg') + (h.level ? ' · ' + F.LEVELS[h.level].toLowerCase() : '');
        return '<div class="item g"><span class="col" style="gap:4px;min-width:0"><span class="t" style="font-size:15px">' + F.esc(h.name) + (h.completed === false ? ' <span class="muted" style="font-size:12px">(partielle)</span>' : '') + '</span><span class="muted" style="font-size:12px">' + meta + '</span></span>' +
          '<button class="ib" style="width:40px;height:40px;background:' + (conf ? 'var(--coral)' : 'transparent') + '" data-act="del" data-id="' + h.id + '" aria-label="' + (conf ? 'Confirmer la suppression' : 'Supprimer') + '"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="' + (conf ? '#F6F1E7' : 'rgba(31,28,24,.6)') + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON.trash + '</svg></button></div>';
      }).join('') + '</div>' : '<div class="empty g">Ta première séance apparaîtra ici.</div>') + '</div>' +
      '</div>' + F.tabbar('chart');
    return { html: html, keepScroll: !!F.ui.confirmDel };
  };

  /* ---------- PLAN ---------- */
  F.views.plan = function () {
    var pi = F.planInfo(), cur = pi ? (pi.over ? F.PLAN.length + 1 : pi.week) : 0;
    var abbr = function (sl) { return F.slotLv(sl); };
    var strip = '<div class="phases">' + F.PLAN.map(function (w, i) { return '<span class="ph-' + w.ph + (i + 1 === cur ? ' cur' : '') + (i + 1 < cur ? ' past' : '') + '" title="Semaine ' + (i + 1) + '"></span>'; }).join('') + '</div>' +
      '<div class="legend" style="gap:12px;flex-wrap:wrap">' + Object.keys(F.PHASES).map(function (p) { return '<span class="row" style="gap:6px"><i class="lg ph-' + p + '"></i>' + F.PHASES[p] + '</span>'; }).join('') + '</div>';
    var weekCard = '';
    if (pi && !pi.over) {
      weekCard = '<div class="card g" style="gap:10px"><div class="between"><span class="mono muted">Semaine ' + pi.week + ' · ' + F.PHASES[pi.ph] + '</span><span class="stepper"><button data-act="planShift" data-d="-1" aria-label="Semaine précédente">−</button><span class="dm" style="font-size:20px;min-width:28px;text-align:center">' + pi.week + '</span><button data-act="planShift" data-d="1" aria-label="Semaine suivante">+</button></span></div>' +
        '<div class="list">' + pi.slots.map(function (sl) {
          var href = sl.easy ? '#seance-mobility' : '#seance-' + F.lvHash(sl.sid, sl.lv);
          return '<a href="' + href + '" class="item ' + (sl.done ? '' : 'g') + ' slotrow' + (sl.done ? ' done' : '') + '"><span class="row" style="gap:12px;min-width:0"><span class="ck">' + (sl.done ? '✓' : '') + '</span><span class="col" style="gap:3px;min-width:0"><span class="t" style="font-size:15px">' + F.esc(F.slotShort(sl)) + '</span><span class="mono s">idéalement ' + sl.day + (sl.done ? ' · fait le ' + new Date(sl.done.date).toLocaleDateString('fr-FR', { weekday: 'short' }) : '') + '</span></span></span><span class="lvpill lv-' + (sl.easy ? 'E' : (sl.lv || ({ 'rop-light': 'L', 'rop-medium': 'M', 'rop-heavy': 'H' })[sl.sid])) + '">' + F.esc(F.slotLv(sl)) + '</span></a>';
        }).join('') + '</div>' +
        '<button class="btn small ghost" data-act="walk">J’ai marché : noter le jour facile</button>' +
        '<p class="muted" style="font-size:12px;line-height:1.45">Le plan avance avec le calendrier. Après une pause, recule d’une semaine avec le −.</p></div>';
    } else if (pi && pi.over) {
      weekCard = '<div class="card g"><span class="mono" style="color:var(--coral-ink)">Cycle terminé</span><p style="font-size:14px;line-height:1.45">Relance un cycle : avec tes nouvelles séries max, les séries de retour seront plus longues.</p><button class="btn small" data-act="planStart">Nouveau cycle</button></div>';
    } else {
      weekCard = '<button class="btn" data-act="planStart">Commencer le plan cette semaine</button>';
    }
    var table = '<div class="card g" style="gap:2px"><span class="mono muted" style="padding-bottom:8px">Les 12 semaines</span>' +
      '<div class="ptable"><div class="ph"><span></span><span>Press &amp; squat</span><span>ABC</span><span>RoP</span><span>Cardio</span></div>' +
      F.PLAN.map(function (w, i) {
        var sl = F.planSlots(i + 1);
        return '<div class="' + (i + 1 === cur ? 'cur' : '') + '"><span class="mono">S' + (i + 1) + '</span>' + [sl[0], sl[2], sl[3], sl[4]].map(function (x, j) { return '<span>' + (j === 3 ? (x.sid === 'snatch1515' ? 'Snatch ' : 'Swing ') : '') + abbr(x).toLowerCase() + '</span>'; }).join('') + '</div>';
      }).join('') + '</div></div>';
    var html = '<div class="screen">' +
      '<div class="row">' + F.backBtn('#accueil') + '<span class="mono muted">Programme</span></div>' +
      '<div class="col" style="gap:8px"><h1 style="font-size:34px">Plan 12 semaines</h1><p class="muted" style="font-size:14px;line-height:1.5">Une base de volume, une décharge, une pointe plus intense, puis des tests. Chaque semaine : press & squat, ABC, Rite of Passage, une séance cardio (swings, puis snatchs) et un jour facile.</p></div>' +
      strip + weekCard +
      '<div class="card g"><span class="mono muted">Comment ça progresse</span>' +
        ['Les séances alternent léger, moyen et lourd : on ne force pas tous les jours.', 'La durée des grosses séances monte petit à petit, jamais plus de 50 % d’une semaine à l’autre.', 'Semaines 6 et 12 : décharge, environ moitié moins de volume.', 'Semaines 7 à 11 : les snatchs remplacent les swings, même travail mais différemment.', 'Press & squat : ta série max décide de la suite. Moins de 6 reps, c’est lourd ; 8 à 12, garde ce poids ; 15 et plus, niveau suivant.', 'Le jour facile compte : marche, vélo tranquille ou mobilité.'].map(function (t) { return '<span style="font-size:14px;line-height:1.45;display:flex;gap:10px"><span style="color:var(--coral)">—</span>' + t + '</span>'; }).join('') + '</div>' +
      table +
      '<p class="muted" style="font-size:12px;line-height:1.5">D’après Dan John (régularité, vagues de charge, variété ciblée), Alex Bromley, Base Strength (base puis pointe), et la règle de DeLorme & Watkins.</p>' +
      (pi ? '<button class="btn ghost" data-act="planStop" style="color:var(--coral-ink)">' + (F.ui.confirmStop ? 'Confirmer : arrêter le plan' : 'Arrêter le plan') + '</button>' : '') +
      '</div>';
    return { html: html, keepScroll: true };
  };

  F.act.del = function (el) {
    var id = el.dataset.id;
    if (F.ui.confirmDel === id) { F.state.history = F.state.history.filter(function (h) { return h.id !== id; }); F.ui.confirmDel = null; F.save(); }
    else F.ui.confirmDel = id;
    F.render();
  };

  /* ---------- MATÉRIEL ---------- */
  F.views.materiel = function () {
    var inv = F.state.inv, o = F.owned(inv), total = o.reduce(function (a, w) { return a + inv[w]; }, 0), pairs = o.filter(function (w) { return inv[w] > 1; });
    var setLabel = o.length ? o.map(function (w) { return (inv[w] > 1 ? '2×' : '') + w; }).join(' + ') + ' KG' : '—';
    var title, rules;
    if (!total) { title = 'Aucune kettlebell'; rules = [['Ajoute au moins un poids', 'pour générer tes séances']]; }
    else if (o.length > 1) {
      title = 'Poids choisi par exercice';
      rules = [['Swing, goblet squat', o[o.length - 1] + ' kg'], ['Clean, front squat, rowing', F.pickWeight('clean', inv) + ' kg'], ['Military press, halo', o[0] + ' kg']];
      if (pairs.length) rules.push(['Complexes en double', 'Débloqués (2×' + pairs[pairs.length - 1] + ' kg)']);
    } else if (pairs.length) { title = 'Programmes en double débloqués'; rules = [['Armor Building Complex', 'Version originale, 2×' + o[0] + ' kg'], ['Front squat double', 'Version originale']]; }
    else { title = 'Adaptations à une kettlebell'; rules = [['Armor Building Complex', 'Un bras, en chaîne'], ['Complexes à deux cloches', 'Version un bras, côté alterné']]; }
    var max = o.length ? o[o.length - 1] : 0, nextW = max ? max + 4 : 12;
    var nextText = max >= 32 ? 'Tu as une cloche lourde : vise la régularité et les séries max de press.' : max ? 'Monte par paliers de 2 à 4 kg. Le bon moment : 15 reps ou plus à ta série max de press (séance Press & squat).' : 'Repères de Pavel pour débuter : 16 kg pour un homme, 8 à 12 kg pour une femme.';
    var html = '<div class="screen">' +
      '<div class="row">' + F.backBtn('#accueil') + '</div>' +
      '<div class="col" style="gap:8px"><span class="mono muted">Mon matériel</span><h1>Tes kettlebells</h1><p class="muted" style="font-size:14px;line-height:1.45">Les séances et les poids conseillés s’adaptent à ce que tu as sous la main.</p></div>' +
      '<div class="between"><span class="mono muted">Poids (kg)</span><span class="muted" style="font-size:12px">1 touche = 1 · 2 touches = une paire</span></div>' +
      '<div class="grid4">' + F.WEIGHTS.map(function (w) { var n = inv[w] || 0; return '<button class="wt dm ' + (n ? 'on' : '') + '" data-act="wt" data-w="' + w + '" aria-pressed="' + (n > 0) + '" aria-label="' + w + ' kg, ' + (n === 0 ? 'non possédée' : n === 1 ? '1 kettlebell' : '2 kettlebells') + '">' + w + (n > 1 ? '<em>×2</em>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="card g"><div class="between"><span class="mono muted">Ton set</span><span class="mono muted">' + total + ' kettlebell' + (total > 1 ? 's' : '') + '</span></div><span class="dm" style="font-size:30px;line-height:1.1">' + setLabel + '</span><span class="mono" style="color:var(--coral-ink)">' + title + '</span><div>' + rules.map(function (r) { return '<div class="rule"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="card g" style="flex-direction:row;align-items:center;gap:16px"><div style="width:74px;height:74px;flex-shrink:0;border-radius:22px;border:1px dashed rgba(31,28,24,.35);display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="dm" style="font-size:26px">' + (max >= 32 ? '✓' : nextW) + '</span><span class="mono" style="font-size:9px">kg</span></div><div class="col" style="gap:6px"><span class="mono muted">Prochaine étape</span><span style="font-size:13px;line-height:1.45">' + nextText + '</span></div></div>' +
      '</div>';
    return { html: html, keepScroll: true };
  };
  F.act.wt = function (el) {
    var w = +el.dataset.w, inv = F.state.inv, c = ((inv[w] || 0) + 1) % 3;
    if (c === 0) delete inv[w]; else inv[w] = c;
    F.state.weights = {};
    F.save(); F.render();
  };

  /* ---------- RÉGLAGES ---------- */
  F.views.reglages = function () {
    var st = F.state;
    var sw = function (key, l1, l2) { return '<button class="switch ' + (st[key] ? 'on' : '') + '" data-act="tog" data-k="' + key + '" aria-pressed="' + !!st[key] + '"><span><span class="l1">' + l1 + '</span><span class="l2">' + l2 + '</span></span><span class="k"></span></button>'; };
    var groups = [['Rythme', ['c321', 'go1', 'go2']], ['Pendant la séance', ['cote1', 'cote2', 'serie1', 'serie2']], ['Fins', ['exo', 'seance', 'record']], ['Contrôle', ['pause', 'reprise']]];
    var html = '<div class="screen">' +
      '<div class="row">' + F.backBtn('#accueil') + '</div>' +
      '<div class="col" style="gap:8px"><span class="mono muted">Réglages</span><h1>Réglages</h1></div>' +
      '<div class="card g"><label class="col" style="gap:8px"><span class="mono muted">Prénom</span><input type="text" value="' + F.esc(st.name) + '" data-change="name" maxlength="30" autocomplete="given-name"></label>' +
        '<div class="between" style="padding-top:6px"><span style="font-size:15px;font-weight:500">Objectif par semaine</span><span class="stepper"><button data-act="goal" data-d="-1" aria-label="Moins">−</button><span class="dm" style="font-size:20px;min-width:28px;text-align:center">' + st.weekly + '</span><button data-act="goal" data-d="1" aria-label="Plus">+</button></span></div></div>' +
      '<div class="card g" style="gap:14px"><span class="mono muted">Son & vibration</span>' +
        '<label class="col" style="gap:8px"><span class="between"><span style="font-size:15px;font-weight:500">Volume</span><span class="dm" style="font-size:20px" id="volv">' + st.vol + '</span></span><input type="range" min="0" max="100" value="' + st.vol + '" data-input="vol" aria-label="Volume"></label>' +
        sw('sound', 'Son pendant la séance', 'Signaux et voix') + sw('vib', 'Vibration', 'À chaque signal') + sw('wake', 'Garder l’écran allumé', 'Pendant la séance') + '</div>' +
      groups.map(function (g) { return '<div class="col" style="gap:8px"><span class="mono muted">' + g[0] + '</span>' + g[1].map(function (k) { return '<div class="item g" style="padding:10px 16px 10px 10px"><button class="ib" style="background:var(--ink)" data-act="hear" data-k="' + k + '" aria-label="Écouter : ' + SND[k][2] + '"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#F6F1E7"/></svg></button><span class="col" style="flex:1;gap:3px"><span class="t" style="font-size:15px">' + SND[k][2] + '</span><span class="mono s" style="letter-spacing:.06em;text-transform:none">' + SND[k][0] + '</span></span></div>'; }).join('') + '</div>'; }).join('') +
      '<div class="card g"><span class="mono muted">Sauvegarde</span><p class="muted" style="font-size:13px;line-height:1.45">Tes données restent sur ce téléphone. Exporte-les de temps en temps pour ne rien perdre.</p><div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn small" data-act="export">Exporter</button><button class="btn small ghost" data-act="copyData">Copier</button><label class="btn small ghost" style="cursor:pointer">Importer<input type="file" accept="application/json" data-change="import" style="display:none"></label></div></div>' +
      '<div class="card g"><span class="mono muted">Sources</span><p class="muted" style="font-size:13px;line-height:1.55">Pavel Tsatsouline : Enter the Kettlebell (Program Minimum, Rite of Passage). Dan John : Armor Building Complex, goblet squat, principes de programmation (régularité, vagues de charge, variété ciblée). Alex Bromley : Base Strength (base puis pointe). DeLorme & Watkins (série max). Falatic et al. 2015 (snatch 15:15). Lake & Lauder 2012 (swings). McGill & Marshall 2012 (portés, swing).</p><p class="muted" style="font-size:12px;line-height:1.5">Fonte ne remplace pas un coach : apprends la technique du swing et du clean avant de charger lourd, et arrête une série dès que la forme se dégrade.</p></div>' +
      '<button class="btn ghost" data-act="reset" style="color:var(--coral-ink)">' + (F.ui.confirmReset ? 'Confirmer : tout effacer' : 'Réinitialiser l’appli') + '</button>' +
      '</div>';
    return { html: html, keepScroll: true };
  };
  F.act.tog = function (el) { var k = el.dataset.k; F.state[k] = !F.state[k]; F.save(); F.render(); };
  F.act.vol = function (el) { F.state.vol = +el.value; var v = document.getElementById('volv'); if (v) v.textContent = el.value; if (F.audio.out) F.audio.out.gain.value = F.state.vol / 100; F.save(); };
  F.act.name = function (el) { F.state.name = el.value.trim(); F.save(); };
  F.act.goal = function (el) { F.state.weekly = Math.max(1, Math.min(7, F.state.weekly + (+el.dataset.d))); F.save(); F.render(); };
  F.act.hear = function (el) { F.audio.audition(el.dataset.k); };
  F.act.export = function () {
    var blob = new Blob([JSON.stringify(F.state, null, 1)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fonte-sauvegarde-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  F.act.copyData = function () {
    var txt = JSON.stringify(F.state);
    try { navigator.clipboard.writeText(txt).then(function () { F.toast('Données copiées'); }, function () { F.toast('Copie impossible ici'); }); } catch (e) { F.toast('Copie impossible ici'); }
  };
  F.act.import = function (el) {
    var f = el.files && el.files[0]; if (!f) return;
    f.text().then(function (t) { var d = JSON.parse(t); if (d && typeof d === 'object' && d.inv) { for (var k in DEFAULTS) if (d[k] !== undefined) F.state[k] = d[k]; F.save(); F.render(); F.toast('Sauvegarde importée'); } else F.toast('Fichier non reconnu'); }).catch(function () { F.toast('Fichier non reconnu'); });
  };
  F.act.reset = function () {
    if (!F.ui.confirmReset) { F.ui.confirmReset = true; F.render(); return; }
    F.ui.confirmReset = false; try { localStorage.removeItem(KEY); } catch (e) {} location.reload();
  };
  F.toast = function (t) {
    var el = document.createElement('div'); el.className = 'toast g'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  };
})();
