var MANNEQUIN = (function () {
  var D = Math.PI / 180;
  var L1 = 0.43, L2 = 0.42, ANK = 0.075;
  function I() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  function T(x, y, z) { var m = I(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function RZ(a) { var c = Math.cos(a), s = Math.sin(a), m = I(); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
  function RX(a) { var c = Math.cos(a), s = Math.sin(a), m = I(); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
  function S(x, y, z) { var m = I(); m[0] = x; m[5] = y; m[10] = z; return m; }
  function pt(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
  function chain() { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = mul(m, arguments[i]); return m; }

  function ik(hx, hy, ax, ay) {
    var dx = ax - hx, dy = ay - hy, d = Math.sqrt(dx * dx + dy * dy);
    d = Math.min(d, L1 + L2 - 0.0005);
    var beta = Math.atan2(dx, -dy);
    var cg = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    cg = Math.max(-1, Math.min(1, cg));
    var a1 = beta + Math.acos(cg);
    var kx = hx + L1 * Math.sin(a1), ky = hy - L1 * Math.cos(a1);
    var a2 = Math.atan2(ax - kx, -(ay - ky));
    return [a1, a2];
  }

  var DEF = { px: 0, py: 0.972, pelvis: 0, spine: 0, chest: 0, neck: 0, armR: 6, armL: 6, elbowR: 6, elbowL: 6, addR: 4, addL: 4, axR: 0, ayR: ANK, axL: 0, ayL: ANK, rk: 0 };
  function P(o) { var r = {}; for (var k in DEF) r[k] = DEF[k]; for (var q in o) r[q] = o[q]; return r; }
  function both(o) { var r = {}; for (var k in o) r[k] = o[k]; if (o.arm !== undefined) { r.armR = o.arm; r.armL = o.arm; delete r.arm; } if (o.elbow !== undefined) { r.elbowR = o.elbow; r.elbowL = o.elbow; delete r.elbow; } if (o.add !== undefined) { r.addR = o.add; r.addL = o.add; delete r.add; } return P(r); }
  // ---- swing family
  var SWA = { px: -0.17, py: 0.80, pelvis: -45, spine: -52, chest: -55, neck: -38 };
  var SWB = { px: -0.05, py: 0.95, pelvis: -12, spine: -12, chest: -14, neck: -6 };
  var SWC = { px: 0.0, py: 0.972, pelvis: 3, spine: 4, chest: 4, neck: 0 };
  var SWD = { px: -0.02, py: 0.965, pelvis: -4, spine: -4, chest: -5, neck: -2 };
  function ext(base, o) { var r = {}; for (var k in base) r[k] = base[k]; for (var q in o) r[q] = o[q]; return r; }
  var STAND = { px: 0, py: 0.972 };
  var LIE = { px: 0, py: 0.105, pelvis: 90, spine: 91, chest: 92, neck: 92, axR: 0.47, ayR: ANK, axL: 0.47, ayL: ANK };
  var G_UP = { px: 0, py: 0.97, pelvis: 0, spine: 0, chest: 0, neck: 0 };
  var G_DN = { px: -0.17, py: 0.47, pelvis: -28, spine: -20, chest: -16, neck: -6 };
  var RACK = { armR: -14, elbowR: 150, addR: 32, rk: 1 };
  var WALK = [
    { axR: 0.13, ayR: ANK, axL: -0.13, ayL: ANK, py: 0.955 },
    { axR: 0.0, ayR: ANK, axL: 0.0, ayL: ANK + 0.09, py: 0.968 },
    { axR: -0.13, ayR: ANK, axL: 0.13, ayL: ANK, py: 0.955 },
    { axR: 0.0, ayR: ANK + 0.09, axL: 0.0, ayL: ANK, py: 0.968 }
  ];
  function walk(arm) {
    return [0, 0.25, 0.5, 0.75, 1].map(function (t, i) {
      var w = WALK[i % 4], sw = (i % 4 === 0 ? 1 : i % 4 === 2 ? -1 : 0);
      return [t, P(ext(ext(w, arm), { armL: 4 + 16 * sw, elbowL: 10 }))];
    });
  }
  var CAM_STAND = { tx: 0.12, ty: 0.87, h: 1.0, w: 0.66, pitch: 7 };
  var CAM_HIGH = { tx: 0.08, ty: 1.02, h: 1.16, w: 0.7, pitch: 6 };
  var CAM_LIE = { tx: 0.0, ty: 0.42, h: 0.62, w: 1.08, pitch: 20 };
  var CAM_GU = { tx: 0.12, ty: 0.98, h: 1.2, w: 1.0, pitch: 10 };
  var MOVES = {
    swing: { period: 1.7, bell: 'R', cam: CAM_STAND, muscles: { glutes: 2, hams: 2, erectors: 1, abs: 1, lats: 1, forearms: 1 },
      keys: [[0, P(ext(SWA, { armR: -25, armL: -18, elbowR: 0, elbowL: 0, addR: 14, addL: 6 }))], [0.28, P(ext(SWB, { armR: 30, armL: 26, elbowR: 0, elbowL: 4, addR: 10, addL: 5 }))],
        [0.5, P(ext(SWC, { armR: 86, armL: 70, elbowR: 0, elbowL: 8, addR: 8, addL: 4 }))], [0.7, P(ext(SWD, { armR: 40, armL: 34, elbowR: 0, elbowL: 6, addR: 10, addL: 5 }))],
        [1, P(ext(SWA, { armR: -25, armL: -18, elbowR: 0, elbowL: 0, addR: 14, addL: 6 }))]] },
    swing2: { period: 1.7, bell: 'both', cam: CAM_STAND, muscles: { glutes: 2, hams: 2, erectors: 1, abs: 1, lats: 1, forearms: 1 },
      keys: [[0, both(ext(SWA, { arm: -25, elbow: 0, add: 15 }))], [0.28, both(ext(SWB, { arm: 30, elbow: 0, add: 13 }))], [0.5, both(ext(SWC, { arm: 86, elbow: 0, add: 12 }))],
        [0.7, both(ext(SWD, { arm: 40, elbow: 0, add: 13 }))], [1, both(ext(SWA, { arm: -25, elbow: 0, add: 15 }))]] },
    goblet: { period: 3.4, bell: 'chest', cam: CAM_STAND, muscles: { quads: 2, glutes: 2, adductors: 1, abs: 1, erectors: 1, traps: 1, biceps: 1 },
      keys: [[0, both(ext(G_UP, { arm: 24, elbow: 102, add: 21 }))], [0.12, both(ext(G_UP, { arm: 24, elbow: 102, add: 21 }))], [0.55, both(ext(G_DN, { arm: 8, elbow: 102, add: 21 }))],
        [0.68, both(ext(G_DN, { arm: 8, elbow: 102, add: 21 }))], [1, both(ext(G_UP, { arm: 24, elbow: 102, add: 21 }))]] },
    deadlift: { period: 3.0, bell: 'both', cam: CAM_STAND, muscles: { glutes: 2, hams: 2, erectors: 2, quads: 1, forearms: 1, traps: 1 },
      keys: [[0, both(ext(STAND, { arm: 0, elbow: 0, add: 13 }))], [0.4, both({ px: -0.2, py: 0.70, pelvis: -50, spine: -52, chest: -50, neck: -32, arm: 0, elbow: 0, add: 13 })],
        [0.55, both({ px: -0.2, py: 0.70, pelvis: -50, spine: -52, chest: -50, neck: -32, arm: 0, elbow: 0, add: 13 })], [1, both(ext(STAND, { arm: 0, elbow: 0, add: 13 }))]] },
    clean: { period: 2.6, bell: 'R', cam: CAM_STAND, muscles: { glutes: 2, hams: 2, erectors: 1, traps: 1, biceps: 1, forearms: 1, abs: 1 },
      keys: [[0, P(ext(SWA, { armR: -25, elbowR: 0, addR: 14, armL: -10, elbowL: 6 }))], [0.24, P({ px: -0.03, py: 0.955, pelvis: -6, spine: -4, chest: -3, neck: -2, armR: 2, elbowR: 75, addR: 20, rk: 0.45, armL: 8 })],
        [0.4, P(ext(STAND, ext(RACK, { pelvis: 2, spine: 2, chest: 2, armL: 12, elbowL: 10 })))], [0.68, P(ext(STAND, ext(RACK, { pelvis: 2, spine: 2, chest: 2, armL: 12, elbowL: 10 })))],
        [0.84, P({ px: -0.03, py: 0.96, pelvis: -6, spine: -6, chest: -7, neck: -3, armR: 32, elbowR: 18, addR: 12, rk: 0.15, armL: 6 })], [1, P(ext(SWA, { armR: -25, elbowR: 0, addR: 14, armL: -10, elbowL: 6 }))]] },
    press: { period: 2.8, bell: 'R', cam: CAM_HIGH, muscles: { delts: 2, triceps: 2, traps: 1, abs: 1, glutes: 1, pecs: 1 },
      keys: [[0, P(ext(STAND, ext(RACK, { armL: 14, elbowL: 10 })))], [0.12, P(ext(STAND, ext(RACK, { armL: 14, elbowL: 10 })))], [0.42, P(ext(STAND, { chest: 3, armR: 178, elbowR: 2, addR: 6, rk: 1, armL: 16, elbowL: 10 }))],
        [0.56, P(ext(STAND, { chest: 3, armR: 178, elbowR: 2, addR: 6, rk: 1, armL: 16, elbowL: 10 }))], [0.92, P(ext(STAND, ext(RACK, { armL: 14, elbowL: 10 })))], [1, P(ext(STAND, ext(RACK, { armL: 14, elbowL: 10 })))]] },
    frontsquat: { period: 3.4, bell: 'R', cam: CAM_STAND, muscles: { quads: 2, glutes: 2, abs: 1, erectors: 1, delts: 1, adductors: 1 },
      keys: [[0, P(ext(G_UP, ext(RACK, { armL: 45, elbowL: 10, addL: -8 })))], [0.12, P(ext(G_UP, ext(RACK, { armL: 45, elbowL: 10, addL: -8 })))],
        [0.55, P(ext(G_DN, { armR: -30, elbowR: 150, addR: 32, rk: 1, armL: 50, elbowL: 10, addL: -8 }))], [0.68, P(ext(G_DN, { armR: -30, elbowR: 150, addR: 32, rk: 1, armL: 50, elbowL: 10, addL: -8 }))],
        [1, P(ext(G_UP, ext(RACK, { armL: 45, elbowL: 10, addL: -8 })))]] },
    snatch: { period: 2.4, bell: 'R', cam: CAM_HIGH, muscles: { glutes: 2, hams: 2, delts: 1, traps: 1, erectors: 1, forearms: 1, abs: 1 },
      keys: [[0, P(ext(SWA, { armR: -25, elbowR: 0, addR: 14, armL: -14 }))], [0.22, P(ext(SWB, { armR: 45, elbowR: 10, addR: 10, armL: 20 }))], [0.42, P(ext(STAND, { chest: 2, armR: 178, elbowR: 2, addR: 6, rk: 1, armL: 12, elbowL: 10 }))],
        [0.6, P(ext(STAND, { chest: 2, armR: 178, elbowR: 2, addR: 6, rk: 1, armL: 12, elbowL: 10 }))], [0.78, P(ext(SWD, { armR: 85, elbowR: 18, addR: 8, rk: 0.25, armL: 20 }))], [1, P(ext(SWA, { armR: -25, elbowR: 0, addR: 14, armL: -14 }))]] },
    row: { period: 2.4, bell: 'R', cam: CAM_STAND, muscles: { lats: 2, traps: 2, biceps: 1, erectors: 1, delts: 1, forearms: 1 },
      keys: [[0, P({ px: -0.16, py: 0.84, pelvis: -42, spine: -46, chest: -48, neck: -30, armR: 0, elbowR: 0, addR: 8, armL: 32, elbowL: 25, addL: 6 })],
        [0.4, P({ px: -0.16, py: 0.84, pelvis: -42, spine: -46, chest: -50, neck: -30, armR: -58, elbowR: 96, addR: 14, armL: 32, elbowL: 25, addL: 6 })],
        [0.55, P({ px: -0.16, py: 0.84, pelvis: -42, spine: -46, chest: -50, neck: -30, armR: -58, elbowR: 96, addR: 14, armL: 32, elbowL: 25, addL: 6 })],
        [1, P({ px: -0.16, py: 0.84, pelvis: -42, spine: -46, chest: -48, neck: -30, armR: 0, elbowR: 0, addR: 8, armL: 32, elbowL: 25, addL: 6 })]] },
    halo: { period: 3.2, bell: 'both', cam: CAM_HIGH, muscles: { delts: 2, traps: 1, triceps: 1, abs: 1 },
      keys: [[0, both(ext(STAND, { arm: 55, elbow: 112, add: 30 }))], [0.25, P(ext(STAND, { armR: 115, elbowR: 125, addR: -18, armL: 140, elbowL: 118, addL: 52 }))],
        [0.5, both(ext(STAND, { arm: 168, elbow: 138, add: 26 }))], [0.75, P(ext(STAND, { armL: 115, elbowL: 125, addL: -18, armR: 140, elbowR: 118, addR: 52 }))], [1, both(ext(STAND, { arm: 55, elbow: 112, add: 30 }))]] },
    bridge: { period: 3.0, bell: 'none', cam: CAM_LIE, muscles: { glutes: 2, hams: 1, erectors: 1 },
      keys: [[0, both(ext(LIE, { arm: 90, elbow: 0, add: -14 }))], [0.4, both(ext(LIE, { py: 0.29, pelvis: 118, spine: 112, chest: 105, neck: 96, arm: 90, elbow: 0, add: -14 }))],
        [0.6, both(ext(LIE, { py: 0.29, pelvis: 118, spine: 112, chest: 105, neck: 96, arm: 90, elbow: 0, add: -14 }))], [1, both(ext(LIE, { arm: 90, elbow: 0, add: -14 }))]] },
    deadbug: { period: 4.0, bell: 'none', cam: CAM_LIE, muscles: { abs: 2, quads: 1, delts: 1 },
      keys: (function () {
        var tb = { arm: 180, elbow: 0, add: 4, axR: 0.47, ayR: 0.54, axL: 0.47, ayL: 0.54 };
        var A = ext(tb, { armR: 262, axL: 0.92, ayL: 0.2 }), B = ext(tb, { armL: 262, axR: 0.92, ayR: 0.2 });
        return [[0, both(ext(LIE, tb))], [0.22, both(ext(LIE, A))], [0.36, both(ext(LIE, A))], [0.5, both(ext(LIE, tb))], [0.72, both(ext(LIE, B))], [0.86, both(ext(LIE, B))], [1, both(ext(LIE, tb))]];
      })() },
    floorpress: { period: 2.8, bell: 'R', cam: CAM_LIE, muscles: { pecs: 2, triceps: 2, delts: 1 },
      keys: [[0, P(ext(LIE, { armR: 90, elbowR: 92, addR: -48, rk: 1, armL: 90, addL: -40 }))], [0.4, P(ext(LIE, { armR: 180, elbowR: 2, addR: 2, rk: 1, armL: 90, addL: -40 }))],
        [0.55, P(ext(LIE, { armR: 180, elbowR: 2, addR: 2, rk: 1, armL: 90, addL: -40 }))], [1, P(ext(LIE, { armR: 90, elbowR: 92, addR: -48, rk: 1, armL: 90, addL: -40 }))]] },
    getup: { period: 11, bell: 'R', cam: CAM_GU, muscles: { delts: 2, abs: 2, glutes: 1, quads: 1, triceps: 1, traps: 1 },
      keys: (function () {
        var up = { armR: 180, elbowR: 0, addR: 0, rk: 1 };
        var P0 = P(ext(LIE, ext(up, { axR: 0.45, axL: 0.86, ayL: ANK, armL: 90, addL: -42, neck: 80 })));
        var P1 = P(ext(LIE, ext(up, { spine: 74, chest: 62, neck: 48, axR: 0.45, axL: 0.86, armL: 40, elbowL: 95, addL: -35 })));
        var P2 = P(ext(LIE, ext(up, { spine: 55, chest: 44, neck: 30, axR: 0.45, axL: 0.86, armL: -18, elbowL: 0, addL: -30 })));
        var P3 = P(ext(up, { px: 0.04, py: 0.44, pelvis: 40, spine: 38, chest: 34, neck: 22, axR: 0.45, ayR: ANK, axL: 0.86, ayL: ANK, armL: -28, elbowL: 0, addL: -24 }));
        var P4 = P(ext(up, { px: 0.12, py: 0.53, pelvis: 2, spine: 4, chest: 6, neck: 6, axR: 0.5, ayR: ANK, axL: -0.3, ayL: 0.06, armL: 14, elbowL: 10, addL: -10 }));
        var P5 = P(ext(up, { px: 0.32, py: 0.972, pelvis: 0, spine: 0, chest: 0, neck: 4, axR: 0.32, axL: 0.32, armL: 8, elbowL: 8 }));
        return [[0, P0], [0.08, P0], [0.16, P1], [0.24, P2], [0.33, P3], [0.43, P4], [0.52, P5], [0.6, P5], [0.69, P4], [0.78, P3], [0.86, P2], [0.93, P1], [1, P0]];
      })() },
    carry: { period: 1.15, bell: 'R', cam: CAM_STAND, muscles: { abs: 2, forearms: 2, traps: 1, glutes: 1, erectors: 1 }, keys: walk({ armR: 0, elbowR: 2, addR: -8 }) },
    carryrack: { period: 1.15, bell: 'R', cam: CAM_STAND, muscles: { abs: 2, delts: 1, erectors: 1, glutes: 1 }, keys: walk(RACK) },
    carrybu: { period: 1.15, bell: 'R', cam: CAM_HIGH, muscles: { forearms: 2, delts: 2, abs: 1, triceps: 1 }, keys: walk({ armR: 62, elbowR: 108, addR: 10 }) },
    idle: { period: 4.5, bell: 'floor', cam: CAM_STAND, muscles: {},
      keys: [[0, both(ext(STAND, { arm: 5, elbow: 8, add: 2 }))], [0.5, both(ext(STAND, { chest: 2, neck: 2, arm: 7, elbow: 10, add: 2, py: 0.974 }))], [1, both(ext(STAND, { arm: 5, elbow: 8, add: 2 }))]] }
  };
  var RACK_A = 2.5, RACK_X = -0.07, RACK_Y = 0.02;

  function lerpPose(keys, ph) {
    var i = 0;
    while (i < keys.length - 2 && ph > keys[i + 1][0]) i++;
    var a = keys[i], b = keys[i + 1];
    var u = (ph - a[0]) / Math.max(1e-6, b[0] - a[0]);
    u = Math.max(0, Math.min(1, u));
    u = u * u * (3 - 2 * u);
    var o = {};
    for (var k in a[1]) o[k] = a[1][k] + (b[1][k] - a[1][k]) * u;
    return o;
  }

  function solve(move, ph) {
    var mv = MOVES[move] || MOVES.swing;
    var p = lerpPose(mv.keys, ph);
    var J = {};
    J.P = chain(T(p.px, p.py, 0), RZ(p.pelvis * D));
    J.S = chain(J.P, T(0, 0.10, 0), RZ((p.spine - p.pelvis) * D));
    J.C = chain(J.S, T(0, 0.22, 0), RZ((p.chest - p.spine) * D));
    J.N = chain(J.C, T(0, 0.245, 0), RZ((p.neck - p.chest) * D));
    J.H = chain(J.N, T(0, 0.09, 0));
    [['L', 1], ['R', -1]].forEach(function (sd) {
      var s = sd[0], g = sd[1];
      var add = p['add' + s] * D;
      J['Sh' + s] = chain(J.C, T(0, 0.20, 0.185 * g), RZ((p['arm' + s] - p.chest) * D), RX(add * g));
      J['El' + s] = chain(J['Sh' + s], T(0, -0.29, 0), RZ(p['elbow' + s] * D));
      J['Ha' + s] = chain(J['El' + s], T(0, -0.255, 0));
      var hip = pt(J.P, [0, -0.05, 0.095 * g]);
      var a = ik(hip[0], hip[1], p['ax' + s], p['ay' + s]);
      J['Th' + s] = chain(J.P, T(0, -0.05, 0.095 * g), RZ(a[0] - p.pelvis * D));
      J['Kn' + s] = chain(J['Th' + s], T(0, -L1, 0), RZ(a[1] - a[0]));
      J['An' + s] = chain(J['Kn' + s], T(0, -L2, 0), RZ(-a[1]));
    });
    var bell = null;
    if (mv.bell === 'R') bell = chain(J.HaR, T(0, -0.045, 0), T(RACK_X * p.rk, RACK_Y * p.rk, 0), RZ(RACK_A * p.rk), T(0, -0.062, 0));
    else if (mv.bell === 'both') {
      var hr = pt(J.HaR, [0, 0, 0]), hl = pt(J.HaL, [0, 0, 0]);
      bell = chain(J.HaR, T(0, -0.107, 0)); bell[12] = (hr[0] + hl[0]) / 2 + (bell[12] - hr[0]); bell[13] = (hr[1] + hl[1]) / 2 + (bell[13] - hr[1]); bell[14] = 0;
    }
    else if (mv.bell === 'chest') bell = chain(J.C, T(0.30, 0.10, 0), RZ(-p.chest * D));
    else if (mv.bell === 'floor') bell = T(0.34, 0.205, -0.16);
    return { J: J, bell: bell, pose: p };
  }

  // body shape: e = ellipsoid [joint,'e',center,radii,side], c = tapered capsule [joint,'c',r1,r2,len,side]
  // side: 0 none, 1 bilateral on torso joint (mirror z), 2 limb joint L/R
  var SHAPE = [
    ['P', 'e', [0, 0, 0], [0.12, 0.11, 0.165], 0],
    ['P', 'e', [-0.052, -0.03, 0.068], [0.075, 0.085, 0.075], 1],
    ['S', 'e', [0, 0.10, 0], [0.108, 0.14, 0.15], 0],
    ['C', 'e', [0, 0.12, 0], [0.125, 0.17, 0.185], 0],
    ['N', 'e', [0, 0.05, 0], [0.05, 0.075, 0.05], 0],
    ['H', 'e', [0.012, 0.085, 0], [0.084, 0.104, 0.077], 0],
    ['Sh', 'e', [0, -0.01, 0], [0.062, 0.07, 0.062], 2],
    ['Sh', 'c', 0.052, 0.041, 0.29, 2],
    ['El', 'c', 0.042, 0.031, 0.255, 2],
    ['Ha', 'e', [0, -0.045, 0], [0.028, 0.055, 0.042], 2],
    ['Th', 'c', 0.092, 0.056, 0.43, 2],
    ['Kn', 'c', 0.058, 0.039, 0.42, 2],
    ['Kn', 'e', [-0.022, -0.13, 0], [0.042, 0.105, 0.045], 2],
    ['An', 'e', [0.055, -0.04, 0], [0.105, 0.035, 0.045], 2]
  ];
  // muscle heat centres: [muscle, joint, centre, sigma, side]
  var HEAT = [
    ['glutes', 'P', [-0.065, -0.035, 0.072], 0.10, 1],
    ['abs', 'S', [0.07, 0.10, 0], 0.12, 0],
    ['erectors', 'S', [-0.08, 0.11, 0.04], 0.085, 1],
    ['pecs', 'C', [0.09, 0.16, 0.07], 0.09, 1],
    ['lats', 'C', [-0.05, 0.08, 0.125], 0.11, 1],
    ['traps', 'C', [-0.07, 0.235, 0], 0.10, 0],
    ['delts', 'Sh', [0, -0.01, 0], 0.08, 2],
    ['biceps', 'Sh', [0.025, -0.16, 0], 0.08, 2],
    ['triceps', 'Sh', [-0.026, -0.15, 0], 0.08, 2],
    ['forearms', 'El', [0, -0.08, 0], 0.08, 2],
    ['quads', 'Th', [0.04, -0.22, 0], 0.13, 2],
    ['hams', 'Th', [-0.04, -0.22, 0], 0.13, 2],
    ['adductors', 'Th', [0, -0.16, -0.045], 0.09, 2],
    ['calves', 'Kn', [-0.03, -0.12, 0], 0.09, 2]
  ];
  var ITEMS = [];
  SHAPE.forEach(function (q) {
    var sd = q[q[1] === 'e' ? 4 : 5];
    var mk = function (j, g) {
      if (q[1] === 'e') ITEMS.push({ t: 'e', j: j, c: [q[2][0], q[2][1], q[2][2] * g], r: q[3] });
      else ITEMS.push({ t: 'c', j: j, r1: q[2], r2: q[3], len: q[4] });
    };
    if (!sd) mk(q[0], 1);
    else { mk(sd === 2 ? q[0] + 'L' : q[0], 1); mk(sd === 2 ? q[0] + 'R' : q[0], -1); }
  });
  var HEATS = [];
  HEAT.forEach(function (q) {
    var sd = q[4];
    if (!sd) HEATS.push({ m: q[0], j: q[1], c: q[2], s: q[3] });
    else {
      HEATS.push({ m: q[0], j: sd === 2 ? q[1] + 'L' : q[1], c: q[2], s: q[3] });
      HEATS.push({ m: q[0], j: sd === 2 ? q[1] + 'R' : q[1], c: [q[2][0], q[2][1], -q[2][2]], s: q[3] });
    }
  });

  function sphereMesh(la, lo) {
    var v = [], idx = [];
    for (var i = 0; i <= la; i++) {
      var th = i * Math.PI / la;
      for (var j = 0; j <= lo; j++) {
        var ph = j * 2 * Math.PI / lo;
        v.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
      }
    }
    for (i = 0; i < la; i++) for (j = 0; j < lo; j++) {
      var a = i * (lo + 1) + j, b = a + lo + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return { p: v, n: v, i: idx };
  }
  function torusMesh(R, r, U, V) {
    var p = [], n = [], idx = [];
    for (var i = 0; i <= U; i++) {
      var u = i * 2 * Math.PI / U;
      var e1 = [0, Math.cos(u), Math.sin(u)];
      for (var j = 0; j <= V; j++) {
        var w = j * 2 * Math.PI / V;
        var nx = Math.sin(w), ny = Math.cos(w) * e1[1], nz = Math.cos(w) * e1[2];
        n.push(nx, ny, nz);
        p.push(r * nx, R * e1[1] + r * ny, R * e1[2] + r * nz);
      }
    }
    for (i = 0; i < U; i++) for (j = 0; j < V; j++) {
      var a = i * (V + 1) + j, b = a + V + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    return { p: p, n: n, i: idx };
  }

  function capsuleMesh(r1, r2, L, seg) {
    var prof = [], i;
    for (i = 0; i <= 6; i++) { var a = i / 6 * Math.PI / 2; prof.push([r1 * Math.cos(a), r1 * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    for (i = 0; i <= 6; i++) { var b = Math.PI / 2 + i / 6 * Math.PI / 2; prof.push([-L + r2 * Math.cos(b), r2 * Math.sin(b), Math.cos(b), Math.sin(b)]); }
    var p = [], n = [], idx = [];
    for (i = 0; i < prof.length; i++) {
      for (var j = 0; j <= seg; j++) {
        var ph = j / seg * 2 * Math.PI, cs = Math.cos(ph), sn = Math.sin(ph);
        p.push(prof[i][1] * cs, prof[i][0], prof[i][1] * sn);
        n.push(prof[i][3] * cs, prof[i][2], prof[i][3] * sn);
      }
    }
    for (i = 0; i < prof.length - 1; i++) for (var k = 0; k < seg; k++) {
      var q0 = i * (seg + 1) + k, q1 = q0 + seg + 1;
      idx.push(q0, q1, q0 + 1, q1, q1 + 1, q0 + 1);
    }
    return { p: p, n: n, i: idx };
  }

  var VS = 'attribute vec3 ap;attribute vec3 an;uniform mat4 M,V,Pj;uniform mat3 Nm;uniform float dof;varying vec3 vn,vw;varying float vd;void main(){vec4 w=M*vec4(ap,1.0);vw=w.xyz;vn=Nm*an;vec4 e=V*w;vd=-e.z-dof;gl_Position=Pj*e;}';
  function fsSrc(deriv) {
    return (deriv ? '#extension GL_OES_standard_derivatives : enable\n' : '') +
      '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
      'uniform vec3 cam,cool,warm,hot,fillc,ink;uniform float mode,rad,gap;uniform vec4 mu[24];uniform float ms[24];varying vec3 vn,vw;varying float vd;' +
      'float iso(float f){float w=' + (deriv ? 'max(fwidth(f),0.0001)' : '0.06') + ';float d=abs(fract(f-0.5)-0.5);return 1.0-smoothstep(0.55*w,1.6*w,d);}' +
      'void main(){' +
      'if(mode>0.5){float r=length(vw.xz-vec2(0.03,0.0));float fade=1.0-smoothstep(0.0,rad,r);' +
      'if(mode>1.5){gl_FragColor=vec4(ink,fade*fade*0.14);return;}' +
      'gl_FragColor=vec4(ink,iso(r/0.055)*fade*0.28);return;}' +
      'vec3 N=normalize(vn);vec3 v=normalize(cam-vw);float nv=abs(dot(N,v));' +
      'float h=0.0;for(int i=0;i<24;i++){vec3 d=vw-mu[i].xyz;h+=mu[i].w*exp(-dot(d,d)/(ms[i]*ms[i]));}h=clamp(h,0.0,1.0);' +
      'vec3 lc=h<0.5?mix(cool,warm,h*2.0):mix(warm,hot,h*2.0-1.0);if(mode<-0.5){lc=ink;h=0.0;}' +
      'float ln=iso(vd/gap);float rim=smoothstep(0.30,0.05,nv);' +
      'vec3 fill=mix(fillc,lc,0.05+0.13*h);' +
      'gl_FragColor=vec4(mix(fill,lc,clamp(max(ln*0.92,rim),0.0,1.0)),1.0);}';
  }

  var COL = { cool: [0.40, 0.53, 0.77], warm: [0.86, 0.55, 0.13], hot: [0.88, 0.27, 0.18], fill: [0.975, 0.958, 0.925], ink: [0.17, 0.153, 0.133] };

  function mount(canvas, opts) {
    var o = { move: 'swing', yaw: 28, pitch: 7, tx: 0.12, mirror: false, autorotate: false, paused: false, speed: 1, phase: null, zoom: 1 };
    for (var k in opts) if (opts[k] !== undefined && opts[k] !== null) o[k] = opts[k];
    var gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!o.preserve });
    if (!gl) return null;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.log('shader', gl.getShaderInfoLog(s)); return s; }
    var pr = gl.createProgram();
    var ext = gl.getExtension('OES_standard_derivatives');
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fsSrc(!!ext)));
    gl.linkProgram(pr); gl.useProgram(pr);
    var loc = {};
    ['M', 'V', 'Pj', 'Nm', 'cam', 'mode', 'rad', 'gap', 'dof', 'cool', 'warm', 'hot', 'fillc', 'ink', 'mu', 'ms'].forEach(function (n) { loc[n] = gl.getUniformLocation(pr, n); });
    gl.uniform3fv(loc.cool, COL.cool); gl.uniform3fv(loc.warm, COL.warm); gl.uniform3fv(loc.hot, COL.hot); gl.uniform3fv(loc.fillc, COL.fill); gl.uniform3fv(loc.ink, COL.ink);
    var MU = new Float32Array(96), MS = new Float32Array(24);
    var aP = gl.getAttribLocation(pr, 'ap'), aN = gl.getAttribLocation(pr, 'an');
    function upload(mesh) {
      var b1 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.p), gl.STATIC_DRAW);
      var b2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.n), gl.STATIC_DRAW);
      var b3 = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b3); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh.i), gl.STATIC_DRAW);
      return { p: b1, n: b2, i: b3, c: mesh.i.length };
    }
    var SPH = upload(sphereMesh(24, 36)), TOR = upload(torusMesh(0.062, 0.014, 32, 12));
    var CAPS = ITEMS.map(function (it) { return it.t === 'c' ? upload(capsuleMesh(it.r1, it.r2, it.len, 28)) : null; });
    function bind(m) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    }
    var MIR = S(1, 1, -1);
    function draw(mesh, jm, c, r, kind) {
      if (o.mirror && kind <= 0) jm = mul(MIR, jm);
      var M = chain(jm, T(c[0], c[1], c[2]), S(r[0], r[1], r[2]));
      var nm = new Float32Array([
        jm[0] / r[0], jm[1] / r[0], jm[2] / r[0],
        jm[4] / r[1], jm[5] / r[1], jm[6] / r[1],
        jm[8] / r[2], jm[9] / r[2], jm[10] / r[2]]);
      gl.uniformMatrix4fv(loc.M, false, M); gl.uniformMatrix3fv(loc.Nm, false, nm);
      gl.uniform1f(loc.mode, kind);
      gl.drawElements(gl.TRIANGLES, mesh.c, gl.UNSIGNED_SHORT, 0);
    }
    var t = 0, last = 0, raf = 0, drag = null, dead = false;
    function frame(now) {
      if (dead) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      var mv = MOVES[o.move] || MOVES.swing;
      if (!o.paused) t += dt * o.speed;
      if (o.autorotate && !drag) o.yaw += dt * 14;
      var ph = o.phase !== null ? o.phase : (t / mv.period) % 1;
      var dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      var asp = w / h, fov = 28 * D, tn = Math.tan(fov / 2), cm = mv.cam || {};
      var dist = Math.max((cm.h || 1.0) / tn, (cm.w || 0.66) / (tn * asp)) / o.zoom;
      var yw = o.yaw * D, pc = (cm.pitch !== undefined ? cm.pitch : o.pitch) * D, tgt = [cm.tx !== undefined ? cm.tx : o.tx, cm.ty || 0.87, 0];
      var e = [tgt[0] + dist * Math.sin(yw) * Math.cos(pc), tgt[1] + dist * Math.sin(pc), tgt[2] + dist * Math.cos(yw) * Math.cos(pc)];
      var zx = e[0] - tgt[0], zy = e[1] - tgt[1], zz = e[2] - tgt[2], zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl;
      var xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xz); xx /= xl; xz /= xl;
      var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      var V = new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
      var n = 0.1, f = 30, Pj = new Float32Array(16);
      Pj[0] = 1 / (tn * asp); Pj[5] = 1 / tn; Pj[10] = (f + n) / (n - f); Pj[11] = -1; Pj[14] = 2 * f * n / (n - f);
      gl.uniformMatrix4fv(loc.V, false, V); gl.uniformMatrix4fv(loc.Pj, false, Pj); gl.uniform3fv(loc.cam, e);
      var sol = solve(o.move, ph), mus = mv.muscles;
      gl.uniform1f(loc.dof, dist); gl.uniform1f(loc.gap, o.gap || 0.022);
      var k = 0;
      MU.fill(0); MS.fill(1);
      HEATS.forEach(function (it) {
        var lvl = mus[it.m] || 0;
        if (!lvl || k >= 24) return;
        var p = pt(sol.J[it.j], it.c);
        MU[k * 4] = p[0]; MU[k * 4 + 1] = p[1]; MU[k * 4 + 2] = o.mirror ? -p[2] : p[2]; MU[k * 4 + 3] = lvl === 2 ? 1.0 : 0.55;
        MS[k] = it.s;
        k++;
      });
      gl.uniform4fv(loc.mu, MU); gl.uniform1fv(loc.ms, MS);
      bind(SPH);
      ITEMS.forEach(function (it) { if (it.t === 'e') draw(SPH, sol.J[it.j], it.c, it.r, 0); });
      ITEMS.forEach(function (it, i) { if (CAPS[i]) { bind(CAPS[i]); draw(CAPS[i], sol.J[it.j], [0, 0, 0], [1, 1, 1], 0); } });
      bind(SPH);
      if (sol.bell) {
        draw(SPH, sol.bell, [0, -0.115, 0], [0.098, 0.092, 0.098], -1);
        draw(SPH, sol.bell, [0, -0.04, 0], [0.06, 0.03, 0.06], -1);
        bind(TOR);
        draw(TOR, sol.bell, [0, 0, 0], [1, 1, 1.15], -1);
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      bind(SPH);
      gl.uniform1f(loc.rad, 0.36);
      draw(SPH, I(), [0.03, 0.0, 0], [0.4, 0.001, 0.4], 2);
      gl.uniform1f(loc.rad, 0.7);
      draw(SPH, I(), [0.03, -0.002, 0], [0.7, 0.001, 0.7], 1);
      if (!o.once) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      set: function (p) { for (var k in p) if (p[k] !== undefined && p[k] !== null) o[k] = p[k]; },
      down: function (ev) { drag = { x: ev.clientX, yaw: o.yaw }; },
      move: function (ev) { if (drag) o.yaw = drag.yaw + (ev.clientX - drag.x) * 0.6; },
      up: function () { drag = null; },
      destroy: function () { dead = true; cancelAnimationFrame(raf); }
    };
  }
  return { mount: mount, solve: solve, pt: pt, MOVES: MOVES };
})();
if (typeof module !== 'undefined') module.exports = MANNEQUIN;
