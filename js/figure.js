/* Pickle Gym — анимированная фигурка (вид сбоку).
 * Углы сегментов в градусах: 0 = вниз, 90 = вперёд (вправо), 180 = вверх, -90 = назад.
 */
(function () {
  'use strict';

  const L = { torso: 50, neck: 7, head: 11, ua: 30, fa: 27, hd: 9, th: 44, sh: 42, ft: 14 };
  const FAR = [-5, -3]; // смещение дальних конечностей для глубины

  const BASE = {
    torso: 180, head: 180,
    uaN: 4, faN: 2, uaF: -4, faF: -2,
    thN: 0, shN: 0, ftN: 90, thF: 0, shF: 0, ftF: 90,
    // масштаб сегментов (ракурс «к зрителю») и вес IK для ног
    suaN: 1, suaF: 1, sfaN: 1, sfaF: 1, shdN: 1, shdF: 1, sftN: 1, sftF: 1, ikN: 0, ikF: 0, ikaN: 0, ikaF: 0,
    // spine — сгиб позвоночника (грудной отдел относительно таза), dx/dy — сдвиг точки опоры
    spine: 0, dx: 0, dy: 0,
  };

  const TOP = 74; // размер схемы «вид сверху»
  const rad = (a) => (a * Math.PI) / 180;
  const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
  const add = (p, a, len) => { const d = dir(a); return [p[0] + d[0] * len, p[1] + d[1] * len]; };

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  /* Сегмент тела: сужающаяся капсула с рельефом мышцы спереди (bf) и сзади (bb). */
  function seg(a, b, ra, rb, bf, bb, t, sign) {
    const d = norm(sub(b, a));
    const n = sign > 0 ? [d[1], -d[0]] : [-d[1], d[0]];
    const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const off = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
    const r0 = ra + (rb - ra) * t;
    const p1 = off(a, n, ra), p2 = off(b, n, rb), p3 = off(b, n, -rb), p4 = off(a, n, -ra);
    const c1 = off(m, n, 2 * bf - r0), c2 = off(m, n, -(2 * bb - r0));
    const k = 1.33;
    const e1 = off(p2, d, rb * k), e2 = off(p3, d, rb * k), s1 = off(p4, d, -ra * k), s2 = off(p1, d, -ra * k);
    const f = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
    return 'M' + f(p1) + 'Q' + f(c1) + ' ' + f(p2) + 'C' + f(e1) + ' ' + f(e2) + ' ' + f(p3) +
      'Q' + f(c2) + ' ' + f(p4) + 'C' + f(s1) + ' ' + f(s2) + ' ' + f(p1) + 'Z';
  }

  /* ---------- мышцы ----------
   * Мышца — веретено на сегменте тела. t0..t1 — участок вдоль сегмента (0 — начало, 1 — конец),
   * c — смещение центра от оси в радиусах сегмента (+ спереди в профиль, + снаружи в анфас),
   * w — полуширина в радиусах. r — лёгкий рельеф на открытой коже, даже когда мышца не работает.
   * Работающие мышцы закрашены как на табличках тренажёров: основные красным, помогающие оранжевым.
   */
  const M = (k, t0, t1, c, w, r) => ({ k, t0, t1, c, w, relief: !!r });
  const SIDE = {
    ua: [M('delts', -0.16, 0.42, 0.06, 1.0, 1), M('cuff', -0.14, 0.26, -0.56, 0.44), M('biceps', 0.3, 0.9, 0.42, 0.52, 1), M('triceps', 0.1, 0.86, -0.42, 0.55, 1)],
    fa: [M('forearm', 0.03, 0.72, 0.05, 0.9, 1)],
    th: [M('hipflex', -0.06, 0.3, 0.52, 0.45), M('quads', 0.1, 0.93, 0.36, 0.62, 1), M('hams', 0.14, 0.88, -0.4, 0.56, 1)],
    sh: [M('calves', 0.05, 0.6, -0.36, 0.66, 1)],
    torso: [M('abs', 0.04, 0.6, 0.6, 0.38), M('obliques', 0.06, 0.6, 0.08, 0.42), M('chest', 0.6, 0.95, 0.48, 0.5),
      M('lowback', -0.04, 0.45, -0.62, 0.34), M('lats', 0.36, 0.88, -0.34, 0.56), M('traps', 0.8, 1.12, -0.3, 0.6)],
    pelvis: [M('glutes', -0.2, 0.85, -0.5, 0.56)],
  };
  const FRONT = {
    ua: [M('delts', -0.16, 0.4, 0.3, 0.9, 1), M('cuff', -0.12, 0.3, 0.8, 0.3), M('biceps', 0.3, 0.88, -0.05, 0.56, 1), M('triceps', 0.2, 0.85, -0.68, 0.3)],
    fa: [M('forearm', 0.03, 0.7, 0, 0.85, 1)],
    th: [M('glutes', -0.34, 0.26, 0.74, 0.42), M('hipflex', -0.06, 0.28, -0.05, 0.5), M('quads', 0.08, 0.9, 0.1, 0.68, 1), M('adductors', 0.02, 0.55, -0.6, 0.4)],
    sh: [M('calves', 0.06, 0.55, 0.55, 0.42, 1), M('calves', 0.06, 0.5, -0.58, 0.38, 1)],
    torso: [M('chest', 0.6, 0.93, 0.45, 0.45), M('chest', 0.6, 0.93, -0.45, 0.45), M('abs', 0.02, 0.58, 0, 0.36),
      M('obliques', 0.04, 0.55, 0.68, 0.28), M('obliques', 0.04, 0.55, -0.68, 0.28),
      M('lats', 0.42, 0.78, 0.9, 0.14), M('lats', 0.42, 0.78, -0.9, 0.14),
      M('traps', 0.94, 1.14, 0.5, 0.34), M('traps', 0.94, 1.14, -0.5, 0.34)],
  };
  /* Вид со спины — только для схемы мышц. */
  const BACK = {
    ua: [M('delts', -0.16, 0.4, 0.3, 0.9, 1), M('triceps', 0.14, 0.86, 0, 0.6, 1)],
    fa: [M('forearm', 0.03, 0.7, 0, 0.85, 1)],
    th: [M('glutes', -0.34, 0.2, -0.1, 0.95, 1), M('hams', 0.18, 0.9, 0, 0.7, 1), M('adductors', 0.04, 0.5, -0.66, 0.3)],
    sh: [M('calves', 0.04, 0.6, 0, 0.92, 1)],
    torso: [M('traps', 0.5, 1.12, 0, 0.55), M('cuff', 0.62, 0.88, 0.6, 0.3), M('cuff', 0.62, 0.88, -0.6, 0.3),
      M('lats', 0.28, 0.78, 0.62, 0.38), M('lats', 0.28, 0.78, -0.62, 0.38),
      M('lowback', -0.08, 0.4, 0.28, 0.22), M('lowback', -0.08, 0.4, -0.28, 0.22)],
  };
  const MUSCLES = {
    delts: 'Дельты', chest: 'Грудные', biceps: 'Бицепс', triceps: 'Трицепс', forearm: 'Предплечья',
    abs: 'Пресс', obliques: 'Косые мышцы живота', lats: 'Широчайшие', traps: 'Трапеции и лопатки',
    cuff: 'Вращательная манжета', lowback: 'Разгибатели спины', glutes: 'Ягодицы', quads: 'Квадрицепс',
    hams: 'Задняя поверхность бедра', adductors: 'Приводящие бедра', calves: 'Икры', hipflex: 'Сгибатели бедра',
  };

  const fmt = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  /* Контур веретена: плавная замкнутая кривая через точки обоих краёв. */
  function spindle(g, m, lat) {
    const a = g[0], b = g[1], ra = g[2], rb = g[3], n = g[4];
    const S = 6, L = [], R = [];
    for (let i = 0; i <= S; i++) {
      const u = i / S, t = m.t0 + (m.t1 - m.t0) * u;
      const r = ra + (rb - ra) * Math.max(0, Math.min(1, t));
      const h = m.w * r * Math.pow(Math.sin(Math.PI * u), 0.65);
      const off = m.c * r * lat;
      // g[5] — изогнутая ось (позвоночник): точка и нормаль в доле t
      const cv = g[5] ? g[5](t) : null, nn = cv ? cv[1] : n;
      const ox = cv ? cv[0][0] : a[0] + (b[0] - a[0]) * t, oy = cv ? cv[0][1] : a[1] + (b[1] - a[1]) * t;
      const cx = ox + nn[0] * off, cy = oy + nn[1] * off;
      L.push([cx + nn[0] * h, cy + nn[1] * h]);
      R.push([cx - nn[0] * h, cy - nn[1] * h]);
    }
    const P = L.concat(R.slice(1, -1).reverse()), k = P.length;
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = 'M' + fmt(mid(P[k - 1], P[0]));
    for (let i = 0; i < k; i++) d += 'Q' + fmt(P[i]) + ' ' + fmt(mid(P[i], P[(i + 1) % k]));
    return d + 'Z';
  }

  /* Изогнутый позвоночник: квадратичная кривая таз — поясница — плечи.
   * u: 0 — таз, 1 — плечи; возвращает точку и нормаль «вперёд». */
  function spineAt(j, u) {
    const a = j.hip, c = j.spine, b = j.shoulder, v = Math.max(0, Math.min(1, u)), w = 1 - v;
    const d = norm([2 * w * (c[0] - a[0]) + 2 * v * (b[0] - c[0]), 2 * w * (c[1] - a[1]) + 2 * v * (b[1] - c[1])]);
    const over = (u - v) * L.torso;
    return [[w * w * a[0] + 2 * w * v * c[0] + v * v * b[0] + d[0] * over, w * w * a[1] + 2 * w * v * c[1] + v * v * b[1] + d[1] * over], [-d[1], d[0]]];
  }
  /* Контур согнутого корпуса: рёбра по нормали к кривой, скруглённые торцы. */
  function bentTorso(j) {
    const F = [], B = [], S = 10;
    for (let i = 0; i <= S; i++) {
      const u = 0.2 + (0.8 * i) / S, t = i / S, q = spineAt(j, u), k = Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.05));
      const f = 10.8 - 1.2 * t + 1.9 * k, b = 10.8 - 1.2 * t + 0.6 * k;
      F.push([q[0][0] + q[1][0] * f, q[0][1] + q[1][1] * f]);
      B.push([q[0][0] - q[1][0] * b, q[0][1] - q[1][1] * b]);
    }
    const end = spineAt(j, 1), st = spineAt(j, 0.2);
    const dE = [end[1][1], -end[1][0]], dS = [st[1][1], -st[1][0]], k = 12;
    const mv = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
    let d = 'M' + fmt(F[0]);
    for (let i = 1; i <= S; i++) d += 'L' + fmt(F[i]);
    d += 'C' + fmt(mv(F[S], dE, k)) + ' ' + fmt(mv(B[S], dE, k)) + ' ' + fmt(B[S]);
    for (let i = S - 1; i >= 0; i--) d += 'L' + fmt(B[i]);
    return d + 'C' + fmt(mv(B[0], dS, -k)) + ' ' + fmt(mv(F[0], dS, -k)) + ' ' + fmt(F[0]) + 'Z';
  }

  /* Геометрия сегментов: [начало, конец, радиус в начале, в конце, нормаль «спереди/снаружи»]. */
  function geometry(j, front) {
    const G = {};
    const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const limb = (a, b, ra, rb) => { const d = norm(sub(b, a)); return [a, b, ra, rb, [d[1], -d[0]]]; };
    const body = (a, b, ra, rb) => { const d = norm(sub(b, a)); return [a, b, ra, rb, [-d[1], d[0]]]; };
    ['N', 'F'].forEach((s) => {
      G['ua' + s] = limb(j['shoulder' + s], j['elbow' + s], 5.8, 4.4);
      G['fa' + s] = limb(j['elbow' + s], j['wrist' + s], 4.5, 3.1);
      G['th' + s] = limb(j['hip' + s], j['knee' + s], 8.5, 6);
      G['sh' + s] = limb(j['knee' + s], j['ankle' + s], 6, 3.8);
    });
    const td = norm(sub(j.bent ? j.spine : j.shoulder, j.hip));
    G.torso = front ? body(along(j.hip, j.shoulder, 0.2), j.shoulder, 12.5, 15) : body(along(j.hip, j.shoulder, 0.2), j.shoulder, 10.8, 9.6);
    if (j.bent) G.torso[5] = (t) => spineAt(j, 0.2 + 0.8 * t);
    G.pelvis = body([j.hip[0] - td[0] * 3, j.hip[1] - td[1] * 3], along(j.hip, j.bent ? j.spine : j.shoulder, j.bent ? 0.6 : 0.3), 9.8, 10.4);
    return G;
  }

  function full(p) {
    const o = Object.assign({}, BASE, p);
    if (o.hdN === undefined) o.hdN = o.faN;
    if (o.hdF === undefined) o.hdF = o.faF;
    return o;
  }

  /* front: вид спереди — плечи и таз разнесены в стороны, без смещения глубины. */
  function joints(pose, hip, front) {
    const j = {};
    j.hip = hip;
    j.bent = Math.abs(pose.spine) > 0.5;
    j.spine = add(hip, pose.torso, L.torso / 2);
    j.shoulder = add(j.spine, pose.torso + pose.spine, L.torso / 2);
    j.neck = add(j.shoulder, pose.head, L.neck);
    j.headC = add(j.shoulder, pose.head, L.neck + L.head);
    const td = dir(pose.torso), side = [-td[1], td[0]];
    ['N', 'F'].forEach((s) => {
      const k = s === 'N' ? 1 : -1;
      const offS = front ? [side[0] * 12 * k, side[1] * 12 * k] : s === 'F' ? FAR : [0, 0];
      const offH = front ? [side[0] * 7 * k, side[1] * 7 * k] : s === 'F' ? FAR : [0, 0];
      const sh = [j.shoulder[0] + offS[0], j.shoulder[1] + offS[1]];
      const hp = [hip[0] + offH[0], hip[1] + offH[1]];
      j['shoulder' + s] = sh;
      j['hip' + s] = hp;
      j['elbow' + s] = add(sh, pose['ua' + s], L.ua * pose['sua' + s]);
      j['wrist' + s] = add(j['elbow' + s], pose['fa' + s], L.fa * pose['sfa' + s]);
      j['hand' + s] = add(j['wrist' + s], pose['hd' + s], L.hd * pose['shd' + s]);
      j['knee' + s] = add(hp, pose['th' + s], L.th);
      j['ankle' + s] = add(j['knee' + s], pose['sh' + s], L.sh);
      j['toe' + s] = add(j['ankle' + s], pose['ft' + s], L.ft * pose['sft' + s]);
    });
    return j;
  }

  /* Двухзвенная IK: конец цепи в точке target, сгиб (колено/локоть) выбирается
   * в сторону pref — вектора [x, y], куда должен смотреть сустав. */
  function ik2(root, target, a, b, pref) {
    const v = sub(target, root);
    const d = Math.min(a + b - 0.5, Math.max(Math.abs(a - b) + 0.5, Math.hypot(v[0], v[1])));
    const base = Math.atan2(v[1], v[0]);
    const alpha = Math.acos((a * a + d * d - b * b) / (2 * a * d));
    const c1 = [root[0] + Math.cos(base + alpha) * a, root[1] + Math.sin(base + alpha) * a];
    const c2 = [root[0] + Math.cos(base - alpha) * a, root[1] + Math.sin(base - alpha) * a];
    const dot = (c) => (c[0] - root[0]) * pref[0] + (c[1] - root[1]) * pref[1];
    const mid = dot(c1) >= dot(c2) ? c1 : c2;
    const kd = norm(sub(target, mid));
    return { mid, end: [mid[0] + kd[0] * b, mid[1] + kd[1] * b] };
  }

  /* IK ноги. bend: +1 колено вперёд/вправо, -1 назад/влево.
   * bend 0 — колено смотрит на зрителя (вид спереди): нога видна укороченной,
   * колено чуть наружу (out: +1 вправо, -1 влево). */
  function legIK(hip, target, bend, out, pref) {
    const a = L.th, b = L.sh;
    if (bend === 0) {
      const v = sub(target, hip), d = Math.hypot(v[0], v[1]);
      if (d < a + b - 1) {
        const k = a / (a + b), bendAmt = 1 - d / (a + b);
        const knee = [hip[0] + v[0] * k + (out || 0) * 30 * bendAmt, hip[1] + v[1] * k];
        return { knee, ankle: target.slice() };
      }
      bend = out || 1;
    }
    const r = ik2(hip, target, a, b, pref || [bend >= 0 ? 1 : -1, 0]);
    return { knee: r.mid, ankle: r.end };
  }

  function solve(pose, anchor, ex) {
    const p = full(pose);
    const front = !!(ex && ex.front);
    const raw = joints(p, [0, 0], front);
    const a = raw[anchor.joint];
    const j = joints(p, [anchor.at[0] + p.dx - a[0], anchor.at[1] + p.dy - a[1]], front);
    const ik = (ex && ex.ik) || {};
    ['N', 'F'].forEach((s) => {
      const w = p['ik' + s];
      if (!ik[s] || w <= 0) return;
      const r = legIK(j['hip' + s], p['at' + s] || ik[s].at, ik[s].bend == null ? 1 : ik[s].bend, ik[s].out, ik[s].pref);
      const mix = (u, v) => [u[0] + (v[0] - u[0]) * w, u[1] + (v[1] - u[1]) * w];
      j['knee' + s] = mix(j['knee' + s], r.knee);
      j['ankle' + s] = mix(j['ankle' + s], r.ankle);
      j['toe' + s] = add(j['ankle' + s], p['ft' + s], L.ft * p['sft' + s]);
    });
    // IK рук: кисть упирается в точку (пол, стена, скамья); вес ikaN / ikaF
    const ika = (ex && ex.ikArm) || {};
    ['N', 'F'].forEach((s) => {
      const w = p['ika' + s];
      if (!ika[s] || w <= 0) return;
      const r = ik2(j['shoulder' + s], p['ha' + s] || ika[s].at, L.ua, L.fa, ika[s].pref || [0, 1]);
      const mix = (u, v) => [u[0] + (v[0] - u[0]) * w, u[1] + (v[1] - u[1]) * w];
      j['elbow' + s] = mix(j['elbow' + s], r.mid);
      j['wrist' + s] = mix(j['wrist' + s], r.end);
      j['hand' + s] = add(j['wrist' + s], p['hd' + s], L.hd * p['shd' + s]);
    });
    // хват двумя руками: дальняя рука тянется к ближней кисти
    const g = ex && ex.grip;
    if (g) {
      const hd = dir(p.hdN);
      const target = [j.handN[0] + (g.off ? g.off[0] : 0), j.handN[1] + (g.off ? g.off[1] : 0)];
      const wt = [target[0] - hd[0] * L.hd, target[1] - hd[1] * L.hd];
      const r = ik2(j.shoulderF, wt, L.ua, L.fa, g.pref || [0, 1]);
      j.elbowF = r.mid; j.wristF = r.end;
      j.handF = [r.end[0] + hd[0] * L.hd, r.end[1] + hd[1] * L.hd];
    }
    return j;
  }

  function lerpPose(a, b, t) {
    const A = full(a), B = full(b), o = {};
    Object.keys(A).forEach((k) => { o[k] = A[k] + (B[k] - A[k]) * t; });
    return o;
  }

  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

  /* Автоматическая рамка: охватывает все позы цикла, соотношение 5:4. */
  function autoView(ex, ratio) {
    const total = ex.frames.reduce((s, f) => s + f.d, 0);
    const tmp = { ex };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const grow = (p, r) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
    for (let i = 0; i <= 16; i++) {
      const pose = Figure.prototype.poseAt.call(tmp, (total * i) / 16);
      const j = solve(pose, ex.anchor, ex);
      Object.keys(j).forEach((k) => Array.isArray(j[k]) && grow(j[k], k === 'headC' ? L.head + 2 : 8));
    }
    const ground = ex.ground == null ? 290 : ex.ground;
    grow([x0, ground + 4], 0);
    if (ex.bounds) { grow([ex.bounds[0], ex.bounds[1]], 0); grow([ex.bounds[2], ex.bounds[3]], 0); }
    if (ex.tool && ex.tool.cable) grow(ex.tool.cable.from, 8);
    (ex.props || []).forEach((p) => { if (p.type === 'top') { grow([p.x, p.y], 2); grow([p.x + TOP, p.y + TOP], 2); } });
    const pad = 22;
    ratio = ratio || 1.25;
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad * 0.6;
    let w = x1 - x0, h = y1 - y0;
    if (h < 160) { y0 -= (160 - h) / 2; h = 160; }
    if (w / h < ratio) { const nw = h * ratio; x0 -= (nw - w) / 2; w = nw; }
    else { const nh = w / ratio; y0 -= nh - h; h = nh; }
    return [x0, y0, w, h].map((v) => +v.toFixed(1));
  }

  function fitRatio(box) {
    const w = box.clientWidth, h = box.clientHeight;
    return w && h ? Math.max(0.75, Math.min(1.9, w / h)) : 1.25;
  }

  /* ---------- рисование ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const pts = (...p) => p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');

  /* ---------- кардиотренажёры ----------
   * Каждый рисует раму один раз и возвращает функцию обновления подвижных частей.
   * Точки педалей и поручней приходят из позы (ex.cycle), поэтому стопы и руки не «плывут». */
  const LN = (g, a, b, w, cls) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'stroke-width': w, class: cls || 'fx-mach' }, g);
  const setLine = (e, a, b) => { e.setAttribute('x1', a[0].toFixed(1)); e.setAttribute('y1', a[1].toFixed(1)); e.setAttribute('x2', b[0].toFixed(1)); e.setAttribute('y2', b[1].toFixed(1)); };
  const MACHINES = {
    treadmill(f) {
      const g = f.layerBack, D = f.ex.deck, top = (x) => D.y + (D.x - x) * D.k;
      LN(g, [292, top(292) + 8], [306, 150], 9, 'fx-mach');
      LN(g, [303, 168], [262, 172], 6, 'fx-mach');
      LN(g, [298, 146], [314, 130], 12, 'fx-mach');
      LN(g, [300, 141], [309, 132], 5, 'fx-mach-lit');
      LN(g, [112, 286], [128, 286], 8, 'fx-mach-dim');
      LN(g, [288, top(288) + 10], [292, 286], 8, 'fx-mach-dim');
      LN(g, [104, top(104) + 7], [296, top(296) + 7], 13, 'fx-mach');
      const belt = LN(g, [106, top(106) + 1.5], [286, top(286) + 1.5], 3, 'fx-belt');
      return (j, p) => belt.setAttribute('stroke-dashoffset', (p.belt || 0).toFixed(1));
    },
    bike(f) {
      const g = f.layerBack, C = f.ex.crank;
      LN(g, [136, 287], [176, 287], 6, 'fx-mach-dim'); LN(g, [240, 287], [284, 287], 6, 'fx-mach-dim');
      LN(g, [158, 285], C, 8, 'fx-mach'); LN(g, C, [258, 284], 8, 'fx-mach');
      LN(g, [172, 194], [192, 262], 8, 'fx-mach'); LN(g, [186, 236], [246, 206], 9, 'fx-mach');
      LN(g, [262, 252], [240, 166], 8, 'fx-mach');
      el('circle', { cx: 262, cy: 252, r: 27, class: 'fx-wheel' }, g);
      const spokes = [0, 1, 2].map(() => LN(g, [0, 0], [0, 0], 2, 'fx-spoke'));
      el('circle', { cx: 262, cy: 252, r: 5, class: 'fx-mach-hub' }, g);
      LN(g, [240, 166], [250, 158], 6, 'fx-mach'); LN(g, [228, 163], [246, 161], 5, 'fx-mach');
      LN(g, [246, 154], [254, 142], 8, 'fx-mach-lit');
      LN(g, [156, 189], [184, 191], 8, 'fx-mach-seat');
      const cF = LN(g, C, C, 4, 'fx-crank far'), pF = LN(g, C, C, 4, 'fx-pedal far');
      const gN = el('g', {}, f.layerBody);
      el('circle', { cx: C[0], cy: C[1], r: 9, class: 'fx-mach-hub' }, gN);
      const cN = LN(gN, C, C, 4.5, 'fx-crank'), pN = LN(gN, C, C, 4.5, 'fx-pedal');
      return (j, p) => {
        setLine(cF, C, p.pedF); setLine(pF, [p.pedF[0] - 7, p.pedF[1] + 1], [p.pedF[0] + 7, p.pedF[1] + 1]);
        setLine(cN, C, p.pedN); setLine(pN, [p.pedN[0] - 7, p.pedN[1] + 1], [p.pedN[0] + 7, p.pedN[1] + 1]);
        spokes.forEach((e, i) => { const d = dir(-p.crank * 2 + i * 60); setLine(e, [262 - d[0] * 23, 252 - d[1] * 23], [262 + d[0] * 23, 252 + d[1] * 23]); });
      };
    },
    elliptical(f) {
      const g = f.layerBack, V = f.ex.pivot, W = [284, 258];
      LN(g, [128, 288], [304, 288], 6, 'fx-mach-dim');
      const far = { arm: LN(g, V, V, 5, 'fx-crank far'), rail: LN(g, V, V, 5, 'fx-crank far'), ped: LN(g, V, V, 6, 'fx-pedal far') };
      LN(g, [276, 284], [262, 150], 9, 'fx-mach');
      el('circle', { cx: W[0], cy: W[1], r: 25, class: 'fx-wheel' }, g);
      const spokes = [0, 1, 2].map(() => LN(g, [0, 0], [0, 0], 2, 'fx-spoke'));
      LN(g, [256, 146], [266, 132], 9, 'fx-mach-lit');
      const n = el('g', {}, f.layerBody);
      const near = { rail: LN(n, V, V, 5.5, 'fx-crank'), ped: LN(n, V, V, 7, 'fx-pedal') };
      const a = el('g', {}, f.layerFront);
      near.arm = LN(a, V, V, 5.5, 'fx-crank');
      el('circle', { cx: V[0], cy: V[1], r: 5, class: 'fx-mach-hub' }, a);
      return (j, p) => {
        [['N', near], ['F', far]].forEach(([s, m]) => {
          const h = p['ha' + s], q = p['ped' + s], u = norm(sub(h, V));
          setLine(m.arm, [V[0] - u[0] * 26, V[1] - u[1] * 26], [h[0] + u[0] * 16, h[1] + u[1] * 16]);
          setLine(m.rail, [q[0] + 4, q[1] + 3], [W[0] + (q[0] - 200) * 0.35, W[1] + (q[1] - 268) * 1.2]);
          setLine(m.ped, [q[0] - 13, q[1] + 1], [q[0] + 13, q[1] + 1]);
        });
        spokes.forEach((e, i) => { const d = dir(-p.crank + i * 60); setLine(e, [W[0] - d[0] * 21, W[1] - d[1] * 21], [W[0] + d[0] * 21, W[1] + d[1] * 21]); });
      };
    },
  };

  class Figure {
    constructor(container, ex, opts) {
      this.ex = ex;
      this.opts = Object.assign({ speed: 1, mini: false }, opts || {});
      this.container = container;
      this.svg = el('svg', {
        viewBox: (ex.view || autoView(ex, fitRatio(container))).join(' '),
        class: 'figure-svg', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid meet',
      });
      container.appendChild(this.svg);
      this.layerBack = el('g', { class: 'fx-back' }, this.svg);
      this.layerFar = el('g', { class: 'fx-far' }, this.svg);
      this.layerBody = el('g', { class: 'fx-body' }, this.svg);
      this.layerFront = el('g', { class: 'fx-front' }, this.svg);
      this.drawStatic();
      this.machine = ex.machine && MACHINES[ex.machine] ? MACHINES[ex.machine](this) : null;
      this.makeBody();
      this.total = ex.frames.reduce((s, f) => s + f.d, 0);
      this.t = 0; this.cycle = 0; this.playing = false; this.last = null;
      this.onCycle = null;
      this.render(0);
    }

    drawStatic() {
      const g = this.layerBack;
      const groundY = this.ex.ground == null ? 290 : this.ex.ground;
      el('ellipse', { cx: this.ex.shadowX || 200, cy: groundY + 2, rx: 70, ry: 6, class: 'fx-shadow' }, g);
      el('line', { x1: -50, y1: groundY, x2: 450, y2: groundY, class: 'fx-ground' }, g);
      (this.ex.props || []).forEach((p) => {
        if (p.type === 'bench') {
          el('rect', { x: p.x, y: p.y, width: p.w, height: 9, rx: 4, class: 'fx-prop' }, g);
          el('rect', { x: p.x + 10, y: p.y + 9, width: 6, height: groundY - p.y - 9, class: 'fx-prop-dim' }, g);
          el('rect', { x: p.x + p.w - 16, y: p.y + 9, width: 6, height: groundY - p.y - 9, class: 'fx-prop-dim' }, g);
        } else if (p.type === 'box') {
          el('rect', { x: p.x, y: p.y, width: p.w, height: groundY - p.y, rx: 5, class: 'fx-prop' }, g);
        } else if (p.type === 'mat') {
          el('rect', { x: p.x, y: groundY - 4, width: p.w, height: 5, rx: 2.5, class: 'fx-mat' }, g);
        } else if (p.type === 'post' && p.depth) {
          // стойка блока сбоку от человека: в профиль она «в глубине», за корпусом
          el('rect', { x: p.x - 14, y: groundY - 7, width: 38, height: 7, rx: 3, class: 'fx-prop-far' }, g);
          el('rect', { x: p.x, y: p.y, width: 10, height: groundY - p.y, rx: 3, class: 'fx-prop-far' }, g);
          el('circle', { cx: p.px, cy: p.py, r: 5, class: 'fx-pulley' }, g);
        } else if (p.type === 'top') {
          this.makeTop(p, g);
        } else if (p.type === 'post') {
          el('rect', { x: p.x, y: p.y, width: 10, height: groundY - p.y, rx: 3, class: 'fx-prop-dim' }, g);
          if (Math.abs(p.px - p.x) > 15) {
            el('line', { x1: p.x + 5, y1: p.py, x2: p.px, y2: p.py, class: 'fx-beam' }, g);
          }
          el('circle', { cx: p.px, cy: p.py, r: 6, class: 'fx-pulley' }, g);
        } else if (p.type === 'pad') {
          el('rect', { x: p.x, y: p.y, width: p.w, height: 10, rx: 5, class: 'fx-prop' }, g);
        } else if (p.type === 'line') {
          el('line', { x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, class: 'fx-prop-line', 'stroke-width': p.w || 10 }, g);
        } else if (p.type === 'step') {
          el('rect', { x: p.x, y: p.y, width: p.w, height: groundY - p.y, rx: 3, class: 'fx-prop' }, g);
        }
      });
    }

    makeBody() {
      const mk = (layer, cls) => el('path', { class: 'fx-part ' + cls }, layer);
      const fr = !!this.ex.front;
      const skin = (far) => (far && !fr ? 'far skin' : 'skin');
      const P = (this.parts = {});
      // дальняя сторона
      P.thF = mk(this.layerFar, skin(true));
      P.shF = mk(this.layerFar, skin(true));
      P.shortsF = mk(this.layerFar, fr ? 'shorts' : 'far shorts');
      P.shoeF = mk(this.layerFar, fr ? 'shoe' : 'far shoe');
      const hiF = el('g', {}, this.layerFar);
      const armLayer = fr || this.ex.farArmFront ? this.layerFront : this.layerFar;
      P.uaF = mk(armLayer, skin(true));
      P.faF = mk(armLayer, skin(true));
      P.hdF = mk(armLayer, skin(true));
      // тело
      P.neck = mk(this.layerBody, 'skin');
      P.torso = mk(this.layerBody, 'shirt');
      P.pelvis = mk(this.layerBody, 'shorts');
      P.thN = mk(this.layerBody, 'skin');
      P.shN = mk(this.layerBody, 'skin');
      P.shortsN = mk(this.layerBody, 'shorts');
      P.shoeN = mk(this.layerBody, 'shoe');
      if (fr) this.layerBody.appendChild(P.pelvis); // вид спереди: шорты единым блоком поверх штанин
      const hiN = el('g', {}, this.layerBody);
      this.hair = el('circle', { r: 11.6, class: 'fx-hair' }, this.layerBody);
      this.tail = el('ellipse', { rx: 4.6, ry: 7, class: 'fx-hair' }, this.layerBody);
      this.tail.style.display = this.opts.female ? '' : 'none';
      this.ears = [0, 1].map(() => el('ellipse', { rx: 2.3, ry: 3.3, class: fr ? 'fx-part skin' : 'fx-ear' }, this.layerBody));
      this.head = el('circle', { r: L.head, class: 'fx-part skin' }, this.layerBody);
      if (!fr) this.layerBody.appendChild(this.ears[0]); // в профиль ухо видно на голове
      this.ears[1].style.display = fr ? '' : 'none';
      this.nose = el('circle', { r: 2.4, class: 'fx-skin-flat' }, this.layerBody);
      this.eye = el('circle', { r: 1.3, class: 'fx-eye' }, this.layerBody);
      this.eye2 = el('circle', { r: 1.3, class: 'fx-eye' }, this.layerBody);
      this.eye2.style.display = fr ? '' : 'none';
      this.brow = el('path', { class: 'fx-brow' }, this.layerBody);
      // ближняя рука поверх тела
      P.uaN = mk(this.layerFront, 'skin');
      P.faN = mk(this.layerFront, 'skin');
      P.hdN = mk(this.layerFront, 'skin');
      // помогающая рука поверх рабочей (растяжки, где вторая рука прижимает кисть)
      if (this.ex.farArmFront) ['uaF', 'faF', 'hdF'].forEach((k) => this.layerFront.appendChild(P[k]));
      this.makeMuscles(hiN, hiF);
      this.cable = el('line', { class: 'fx-cable' }, this.layerBack);
      this.dbN = this.makeDumbbell(this.layerFront);
      this.dbF = this.makeDumbbell(this.layerFar, true);
      this.bar = el('line', { class: 'fx-bar' }, this.layerFront);
      this.paddle = el('g', { class: 'fx-paddle' }, this.layerFront);
      el('rect', { x: -2, y: -2.6, width: 12, height: 5.2, rx: 2, class: 'fx-paddle-grip' }, this.paddle);
      el('rect', { x: 9, y: -9, width: 22, height: 18, rx: 7, class: 'fx-paddle-face' }, this.paddle);
      this.goblet = el('g', { class: 'fx-db' }, this.layerFront);
      el('rect', { x: -8, y: -15, width: 16, height: 8, rx: 3, class: 'fx-db-plate' }, this.goblet);
      el('rect', { x: -2.5, y: -7, width: 5, height: 14, class: 'fx-db-hub' }, this.goblet);
      el('rect', { x: -8, y: 7, width: 16, height: 8, rx: 3, class: 'fx-db-plate' }, this.goblet);
    }

    /* Рельеф на руках и ногах и подсветка работающих мышц.
     * Рельеф лежит прямо на коже (одежда его закрывает), подсветка — поверх одежды. */
    makeMuscles(hiN, hiF) {
      const ex = this.ex, fr = !!ex.front, P = this.parts;
      const main = new Set(ex.muscles || []), help = new Set(ex.help || []);
      const defs = fr ? FRONT : SIDE;
      this.mus = [];
      const after = new Map();
      const insertAfter = (ref, e) => {
        const at = after.get(ref) || ref;
        at.parentNode.insertBefore(e, at.nextSibling);
        after.set(ref, e);
      };
      const add = (part, s) => {
        (defs[part] || []).forEach((m) => {
          const work = !s || !ex.side || ex.side === s; // упражнение на одну руку/ногу: подсвечиваем только её
          const far = s === 'F' && !fr;
          const lvl = work && main.has(m.k) ? 'm-main' : work && help.has(m.k) ? 'm-help' : m.relief && !far ? 'm-relief' : '';
          if (!lvl) return;
          const e = document.createElementNS(NS, 'path');
          e.setAttribute('class', 'fx-m ' + lvl + (far ? ' far' : ''));
          const arm = part === 'ua' || part === 'fa';
          // вторая рука поверх рабочей (растяжки): подсветку рабочей руки всё равно показываем сверху
          if (arm && s === 'N' && ex.farArmFront && lvl !== 'm-relief') this.layerFront.appendChild(e);
          else if (lvl === 'm-relief' || arm) insertAfter(P[part + s], e);
          else (s === 'F' ? hiF : hiN).appendChild(e);
          this.mus.push({ e, g: part + s, m, lat: fr && s === 'F' ? -1 : 1 });
        });
      };
      ['N', 'F'].forEach((s) => ['ua', 'fa', 'th', 'sh'].forEach((part) => add(part, s)));
      add('torso', '');
      if (!fr) add('pelvis', '');
      // пульс подсветки в такт повтору: ярче в рабочей точке движения
      const f = ex.frames;
      this.pulse = ex.pulse != null ? ex.pulse : !ex.stretch && f.length === 4 && f[0].hold && f[2].hold;
      this.svg.style.setProperty('--fx', 1);
      this.fx = 1;
    }

    /* Нагрузка в момент t: 0 в исходной позе, 1 в рабочей (кадры 2–3 цикла). */
    effortAt(t) {
      const fr = this.ex.frames;
      let acc = 0;
      for (let i = 0; i < fr.length; i++) {
        const f = fr[i];
        if (t <= acc + f.d || i === fr.length - 1) {
          const local = f.d ? Math.min(1, (t - acc) / f.d) : 1;
          const a = i >= 2 ? 1 : 0, b = (i + 1) % fr.length >= 2 ? 1 : 0;
          return a + (b - a) * (f.hold ? 0 : ease(local));
        }
        acc += f.d;
      }
      return 1;
    }

    /* Схема «вид сверху»: человек лицом вправо, блок сбоку (сверху на схеме), руки уходят вперёд. */
    makeTop(p, g) {
      const x = p.x, y = p.y, c = [x + TOP / 2 - 8, y + TOP / 2 + 6];
      const t = el('g', { class: 'fx-top' }, g);
      el('rect', { x, y, width: TOP, height: TOP, rx: 10, class: 'fx-top-card' }, t);
      const lbl = el('text', { x: x + 7, y: y + TOP - 6, class: 'fx-top-label' }, t);
      lbl.textContent = 'вид сверху';
      el('rect', { x: c[0] - 5, y: y + 6, width: 10, height: 8, rx: 2, class: 'fx-top-post' }, t);
      el('path', { d: `M${c[0] + 12} ${c[1] + 18}H${c[0] + 36}l-4 -3.5M${c[0] + 36} ${c[1] + 18}l-4 3.5`, class: 'fx-top-arrow' }, t);
      this.topCable = el('line', { x1: c[0], y1: y + 14, class: 'fx-top-cable' }, t);
      el('ellipse', { cx: c[0], cy: c[1], rx: 6, ry: 15, class: 'fx-top-body' }, t);
      el('circle', { cx: c[0] + 1, cy: c[1], r: 5.5, class: 'fx-top-head' }, t);
      el('circle', { cx: c[0] + 7, cy: c[1], r: 1.6, class: 'fx-top-head' }, t);
      this.topArmN = el('line', { x1: c[0] + 2, y1: c[1] + 10, class: 'fx-top-arm' }, t);
      this.topArmF = el('line', { x1: c[0] + 2, y1: c[1] - 10, class: 'fx-top-arm' }, t);
      this.topHand = el('circle', { r: 3, class: 'fx-top-hand' }, t);
      this.topC = c;
    }

    makeDumbbell(layer, far) {
      const g = el('g', { class: 'fx-db' + (far ? ' far' : '') }, layer);
      el('circle', { r: 8, class: 'fx-db-plate' }, g);
      el('circle', { r: 3, class: 'fx-db-hub' }, g);
      return g;
    }

    poseAt(t) {
      const fr = this.ex.frames;
      // непрерывное циклическое движение (кардио, «велосипед»): поза — функция фазы 0..1
      if (this.ex.cycle) return full(this.ex.cycle((t / fr.reduce((s, f) => s + f.d, 0)) % 1));
      let acc = 0;
      for (let i = 0; i < fr.length; i++) {
        const f = fr[i];
        if (t <= acc + f.d || i === fr.length - 1) {
          const local = f.d ? Math.min(1, (t - acc) / f.d) : 1;
          const next = fr[(i + 1) % fr.length];
          return lerpPose(f.p, next.p, f.hold ? 0 : ease(local));
        }
        acc += f.d;
      }
      return full(fr[0].p);
    }

    render(t) {
      const pose = this.poseAt(t);
      const j = solve(pose, this.ex.anchor, this.ex);
      if (this.machine) this.machine(j, pose);
      const P = this.parts;
      const D = (k, d) => P[k].setAttribute('d', d);
      const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      if (this.mus.length) {
        const G = geometry(j, this.ex.front);
        this.mus.forEach((x) => x.e.setAttribute('d', spindle(G[x.g], x.m, x.lat)));
        if (this.pulse) {
          const fx = Math.round(this.effortAt(t) * 20) / 20;
          if (fx !== this.fx) { this.fx = fx; this.svg.style.setProperty('--fx', fx); }
        }
      }
      ['N', 'F'].forEach((s) => {
        D('th' + s, seg(j['hip' + s], j['knee' + s], 8.5, 6, 9.2, 8.6, 0.45, 1));
        D('sh' + s, seg(j['knee' + s], j['ankle' + s], 6, 3.8, 5.6, 7.6, 0.36, 1));
        D('shorts' + s, seg(j['hip' + s], along(j['hip' + s], j['knee' + s], 0.42), 9.3, 8.0, 9.4, 9.0, 0.5, 1));
        const fd = norm(sub(j['toe' + s], j['ankle' + s]));
        const heel = [j['ankle' + s][0] - fd[0] * 4.5, j['ankle' + s][1] - fd[1] * 4.5];
        const tip = [j['toe' + s][0] + fd[0] * 1.5, j['toe' + s][1] + fd[1] * 1.5];
        D('shoe' + s, seg(heel, tip, 4.8, 3.6, 5, 4.4, 0.4, 1));
        D('ua' + s, seg(j['shoulder' + s], j['elbow' + s], 5.8, 4.4, 6.3, 5.8, 0.45, 1));
        D('fa' + s, seg(j['elbow' + s], j['wrist' + s], 4.5, 3.1, 5.1, 4.7, 0.32, 1));
        D('hd' + s, seg(j['wrist' + s], j['hand' + s], 3.1, 3.9, 3.9, 3.7, 0.55, 1));
      });
      const td = norm(sub(j.bent ? j.spine : j.shoulder, j.hip));
      const low = [j.hip[0] - td[0] * 3, j.hip[1] - td[1] * 3];
      if (this.ex.front) {
        D('torso', seg(along(j.hip, j.shoulder, 0.2), j.shoulder, 12.5, 15, 15.5, 15.5, 0.6, -1));
        // шорты спереди: пояс, бёдра и шаг одним контуром
        const sd = [-td[1], td[0]];
        const at = (p, u, v) => [p[0] + td[0] * u + sd[0] * v, p[1] + td[1] * u + sd[1] * v];
        const f = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
        const wF = at(j.hip, 13, -13), wN = at(j.hip, 13, 13);
        const oN = at(j.hipN, -3, 9.5), oF = at(j.hipF, -3, -9.5), cr = at(j.hip, -9, 0);
        D('pelvis', 'M' + f(wF) + 'L' + f(wN) + 'Q' + f(at(j.hip, 4, 16.5)) + ' ' + f(oN) +
          'L' + f(at(j.hipN, -8, 0)) + 'Q' + f(at(j.hip, -10, 3)) + ' ' + f(cr) + 'Q' + f(at(j.hip, -10, -3)) + ' ' +
          f(at(j.hipF, -8, 0)) + 'L' + f(oF) + 'Q' + f(at(j.hip, 4, -16.5)) + ' ' + f(wF) + 'Z');
      } else {
        D('torso', j.bent ? bentTorso(j) : seg(along(j.hip, j.shoulder, 0.2), j.shoulder, 10.8, 9.6, 13.6, 11.6, 0.58, -1));
        D('pelvis', seg(low, along(j.hip, j.bent ? j.spine : j.shoulder, j.bent ? 0.6 : 0.3), 9.8, 10.4, 10.4, 10.4, 0.5, -1));
      }
      D('neck', seg(j.shoulder, j.neck, 4.4, 4, 4.2, 4.2, 0.5, -1));
      const hd = dir(pose.head), front = [-hd[1], hd[0]];
      const c = j.headC;
      const at = (f, u) => [c[0] + front[0] * f + hd[0] * u, c[1] + front[1] * f + hd[1] * u];
      const setC = (e, p) => { e.setAttribute('cx', p[0].toFixed(1)); e.setAttribute('cy', p[1].toFixed(1)); };
      setC(this.head, c);
      if (this.ex.front) {
        setC(this.hair, at(0, 2.8));
        setC(this.tail, at(0, 9));
        setC(this.nose, at(0, -2.5));
        this.nose.setAttribute('r', 1.4);
        setC(this.eye, at(-4, 1));
        setC(this.eye2, at(4, 1));
        setC(this.ears[0], at(-10.4, -0.5));
        setC(this.ears[1], at(10.4, -0.5));
        this.brow.setAttribute('d', 'M' + fmt(at(-6, 3.6)) + 'Q' + fmt(at(-4, 4.8)) + ' ' + fmt(at(-2, 3.8)) +
          'M' + fmt(at(2, 3.8)) + 'Q' + fmt(at(4, 4.8)) + ' ' + fmt(at(6, 3.6)));
      } else {
        setC(this.hair, at(-2.6, 2.4));
        setC(this.tail, at(-11, -2));
        setC(this.nose, at(10.2, -0.5));
        setC(this.eye, at(5.6, 1.8));
        setC(this.ears[0], at(-2.8, -0.4));
        this.brow.setAttribute('d', 'M' + fmt(at(3.8, 4.4)) + 'Q' + fmt(at(5.8, 5.3)) + ' ' + fmt(at(7.8, 4.4)));
      }
      const tool = this.ex.tool || {};
      const show = (g, on, p) => {
        g.style.display = on ? '' : 'none';
        if (on) g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
      };
      const mid = [(j.handN[0] + j.handF[0]) / 2, (j.handN[1] + j.handF[1]) / 2];
      if (tool.goblet) {
        show(this.goblet, true, [j.handN[0] + 1, j.handN[1] + 11]);
        show(this.dbN, false); show(this.dbF, false);
      } else {
        show(this.goblet, false);
        // lap — гантель лежит на тазу (мост со скамьи)
        const lap = tool.lap ? spineAt(j, 0.06) : null;
        show(this.dbN, !!(tool.dbN || lap), lap ? [lap[0][0] + lap[1][0] * 14.5, lap[0][1] + lap[1][1] * 14.5] : j.handN);
        show(this.dbF, !!tool.dbF, j.handF);
      }
      if (tool.paddle) {
        const v = sub(j.handN, j.wristN), ang = (Math.atan2(v[1], v[0]) * 180) / Math.PI;
        this.paddle.style.display = '';
        this.paddle.setAttribute('transform', `translate(${j.handN[0].toFixed(1)} ${j.handN[1].toFixed(1)}) rotate(${ang.toFixed(1)})`);
      } else this.paddle.style.display = 'none';
      if (tool.cable) {
        const from = tool.cable.from;
        const to = tool.cable.to ? j[tool.cable.to] : tool.cable.hand === 'mid' ? mid : j['hand' + (tool.cable.hand || 'N')];
        this.cable.style.display = '';
        this.cable.setAttribute('x1', from[0]); this.cable.setAttribute('y1', from[1]);
        this.cable.setAttribute('x2', to[0]); this.cable.setAttribute('y2', to[1]);
      } else this.cable.style.display = 'none';
      if (this.topHand) {
        // вылет рук вперёд: от груди (0) до прямых рук (1)
        const ext = Math.max(0, Math.min(1, (mid[0] - j.shoulder[0] - 14) / 42));
        const c = this.topC, hx = c[0] + 10 + ext * 24;
        this.topHand.setAttribute('cx', hx.toFixed(1)); this.topHand.setAttribute('cy', c[1]);
        [this.topArmN, this.topArmF].forEach((a) => { a.setAttribute('x2', hx.toFixed(1)); a.setAttribute('y2', c[1]); });
        this.topCable.setAttribute('x2', hx.toFixed(1)); this.topCable.setAttribute('y2', c[1]);
      }
      if (tool.bar) {
        this.bar.style.display = '';
        this.bar.setAttribute('x1', mid[0] - 3); this.bar.setAttribute('y1', mid[1]);
        this.bar.setAttribute('x2', mid[0] + 3); this.bar.setAttribute('y2', mid[1]);
      } else this.bar.style.display = 'none';
    }

    tick(now) {
      if (!this.playing) return;
      if (this.last == null) this.last = now;
      const dt = Math.min(0.1, (now - this.last) / 1000) * this.opts.speed;
      this.last = now;
      this.t += dt;
      if (this.t >= this.total) {
        this.t -= this.total;
        this.cycle++;
        if (this.onCycle) this.onCycle(this.cycle);
      }
      this.render(this.t);
      this.raf = requestAnimationFrame((n) => this.tick(n));
    }

    play() {
      if (this.playing) return;
      this.playing = true; this.last = null;
      this.raf = requestAnimationFrame((n) => this.tick(n));
    }
    pause() { this.playing = false; cancelAnimationFrame(this.raf); }
    restart() { this.t = 0; this.cycle = 0; this.render(0); }
    setSpeed(s) { this.opts.speed = s; }
    destroy() { this.pause(); this.svg.remove(); }
  }

  /* Схема мышц спереди и со спины, как на табличке тренажёра. Статичная SVG-строка. */
  function bodyMap(ex) {
    const main = new Set(ex.muscles || []), help = new Set(ex.help || []);
    const pose = full({ uaN: 14, faN: 8, hdN: 8, uaF: -14, faF: -8, hdF: -8, thN: 5, shN: 2, thF: -5, shF: -2, ftN: 60, ftF: -60, sftN: 0.5, sftF: 0.5 });
    const out = [];
    const one = (dx, defs, back) => {
      const j = joints(pose, [dx, 0], true);
      const G = geometry(j, true);
      const sil = [];
      ['N', 'F'].forEach((s) => {
        const g = (k, bf, bb, t) => { const q = G[k + s]; sil.push(seg(q[0], q[1], q[2], q[3], bf, bb, t, 1)); };
        g('ua', 6.3, 5.8, 0.45); g('fa', 5.1, 4.7, 0.32); g('th', 9.6, 9.6, 0.4); g('sh', 6, 6.4, 0.36);
        sil.push(seg(j['wrist' + s], j['hand' + s], 3.1, 3.9, 3.9, 3.7, 0.55, 1));
        sil.push(seg(j['ankle' + s], j['toe' + s], 3.6, 3, 3.6, 3.6, 0.5, 1));
      });
      const T = G.torso;
      sil.push(seg([j.hip[0], j.hip[1] + 8], T[1], 12, 15, 15.5, 15.5, 0.6, -1));
      sil.push(seg(j.shoulder, j.neck, 4.6, 4.2, 4.4, 4.4, 0.5, -1));
      let s = '<path class="bm-body" d="' + sil.join('') + '"/>';
      s += `<circle class="bm-body" cx="${j.headC[0].toFixed(1)}" cy="${j.headC[1].toFixed(1)}" r="${L.head}"/>`;
      const lvl = (k) => (main.has(k) ? 'bm-main' : help.has(k) ? 'bm-help' : 'bm-m');
      ['N', 'F'].forEach((side) => ['ua', 'fa', 'th', 'sh'].forEach((part) => (defs[part] || []).forEach((m) => {
        s += `<path class="${lvl(m.k)}" d="${spindle(G[part + side], m, side === 'F' ? -1 : 1)}"/>`;
      })));
      (defs.torso || []).forEach((m) => { s += `<path class="${lvl(m.k)}" d="${spindle(T, m, 1)}"/>`; });
      if (back) s += `<path class="bm-hair" d="M${fmt([j.headC[0] - 10.5, j.headC[1] + 1])}A10.5 10.5 0 0 1 ${fmt([j.headC[0] + 10.5, j.headC[1] + 1])}Z"/>`;
      out.push(s);
    };
    one(0, FRONT, false);
    one(78, BACK, true);
    return `<svg class="bodymap" viewBox="-42 -88 162 186" aria-hidden="true">${out.join('')}</svg>`;
  }
  /* Подписи: основные и помогающие мышцы. */
  function muscleNames(ex) {
    const n = (l) => (l || []).map((k) => MUSCLES[k]).filter(Boolean);
    return { main: n(ex.muscles), help: n(ex.help) };
  }

  window.PG = window.PG || {};
  window.PG.Figure = Figure;
  window.PG.bodyMap = bodyMap;
  window.PG.muscleNames = muscleNames;
  window.PG.MUSCLES = MUSCLES;
  window.PG.solvePose = (ex, t) => solve(Figure.prototype.poseAt.call({ ex }, t), ex.anchor, ex);
})();
