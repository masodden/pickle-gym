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
  };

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
    j.shoulder = add(hip, pose.torso, L.torso);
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
  function legIK(hip, target, bend, out) {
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
    const r = ik2(hip, target, a, b, [bend >= 0 ? 1 : -1, 0]);
    return { knee: r.mid, ankle: r.end };
  }

  function solve(pose, anchor, ex) {
    const p = full(pose);
    const front = !!(ex && ex.front);
    const raw = joints(p, [0, 0], front);
    const a = raw[anchor.joint];
    const j = joints(p, [anchor.at[0] - a[0], anchor.at[1] - a[1]], front);
    const ik = (ex && ex.ik) || {};
    ['N', 'F'].forEach((s) => {
      const w = p['ik' + s];
      if (!ik[s] || w <= 0) return;
      const r = legIK(j['hip' + s], ik[s].at, ik[s].bend == null ? 1 : ik[s].bend, ik[s].out);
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
      const r = ik2(j['shoulder' + s], ika[s].at, L.ua, L.fa, ika[s].pref || [0, 1]);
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
      Object.keys(j).forEach((k) => grow(j[k], k === 'headC' ? L.head + 2 : 8));
    }
    const ground = ex.ground == null ? 290 : ex.ground;
    grow([x0, ground + 4], 0);
    if (ex.tool && ex.tool.cable) grow(ex.tool.cable.from, 8);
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
      const hi = new Set(this.ex.focus || []);
      const mk = (layer, cls) => el('path', { class: 'fx-part ' + cls }, layer);
      const fr = !!this.ex.front;
      const skin = (k, far) => (far && !fr ? 'far ' : '') + (hi.has(k) ? 'focus' : 'skin');
      const P = (this.parts = {});
      // дальняя сторона
      P.thF = mk(this.layerFar, skin('legs', true));
      P.shF = mk(this.layerFar, skin('legs', true));
      P.shortsF = mk(this.layerFar, fr ? 'shorts' : 'far shorts');
      P.shoeF = mk(this.layerFar, fr ? 'shoe' : 'far shoe');
      const armLayer = fr || this.ex.farArmFront ? this.layerFront : this.layerFar;
      P.uaF = mk(armLayer, skin('arms', true));
      P.faF = mk(armLayer, skin('arms', true));
      P.hdF = mk(armLayer, fr ? 'skin' : 'far skin');
      // тело
      P.neck = mk(this.layerBody, 'skin');
      P.torso = mk(this.layerBody, hi.has('torso') ? 'focus' : 'shirt');
      P.pelvis = mk(this.layerBody, 'shorts');
      P.thN = mk(this.layerBody, skin('legs'));
      P.shN = mk(this.layerBody, skin('legs'));
      P.shortsN = mk(this.layerBody, 'shorts');
      P.shoeN = mk(this.layerBody, 'shoe');
      if (fr) this.layerBody.appendChild(P.pelvis); // вид спереди: шорты единым блоком поверх штанин
      this.hair = el('circle', { r: 11.6, class: 'fx-hair' }, this.layerBody);
      this.tail = el('ellipse', { rx: 4.6, ry: 7, class: 'fx-hair' }, this.layerBody);
      this.tail.style.display = this.opts.female ? '' : 'none';
      this.head = el('circle', { r: L.head, class: 'fx-part skin' }, this.layerBody);
      this.nose = el('circle', { r: 2.4, class: 'fx-skin-flat' }, this.layerBody);
      this.eye = el('circle', { r: 1.3, class: 'fx-eye' }, this.layerBody);
      this.eye2 = el('circle', { r: 1.3, class: 'fx-eye' }, this.layerBody);
      this.eye2.style.display = fr ? '' : 'none';
      // ближняя рука поверх тела
      P.uaN = mk(this.layerFront, skin('arms'));
      P.faN = mk(this.layerFront, skin('arms'));
      P.hdN = mk(this.layerFront, 'skin');
      // помогающая рука поверх рабочей (растяжки, где вторая рука прижимает кисть)
      if (this.ex.farArmFront) ['uaF', 'faF', 'hdF'].forEach((k) => this.layerFront.appendChild(P[k]));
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

    makeDumbbell(layer, far) {
      const g = el('g', { class: 'fx-db' + (far ? ' far' : '') }, layer);
      el('circle', { r: 8, class: 'fx-db-plate' }, g);
      el('circle', { r: 3, class: 'fx-db-hub' }, g);
      return g;
    }

    poseAt(t) {
      const fr = this.ex.frames;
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
      const P = this.parts;
      const D = (k, d) => P[k].setAttribute('d', d);
      const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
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
      const td = norm(sub(j.shoulder, j.hip));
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
        D('torso', seg(along(j.hip, j.shoulder, 0.2), j.shoulder, 10.8, 9.6, 13.6, 11.6, 0.58, -1));
        D('pelvis', seg(low, along(j.hip, j.shoulder, 0.3), 9.8, 10.4, 10.4, 10.4, 0.5, -1));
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
      } else {
        setC(this.hair, at(-2.6, 2.4));
        setC(this.tail, at(-11, -2));
        setC(this.nose, at(10.2, -0.5));
        setC(this.eye, at(5.6, 1.8));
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
        show(this.dbN, !!tool.dbN, j.handN);
        show(this.dbF, !!tool.dbF, j.handF);
      }
      if (tool.paddle) {
        const v = sub(j.handN, j.wristN), ang = (Math.atan2(v[1], v[0]) * 180) / Math.PI;
        this.paddle.style.display = '';
        this.paddle.setAttribute('transform', `translate(${j.handN[0].toFixed(1)} ${j.handN[1].toFixed(1)}) rotate(${ang.toFixed(1)})`);
      } else this.paddle.style.display = 'none';
      if (tool.cable) {
        const from = tool.cable.from;
        const to = tool.cable.hand === 'mid' ? mid : j['hand' + (tool.cable.hand || 'N')];
        this.cable.style.display = '';
        this.cable.setAttribute('x1', from[0]); this.cable.setAttribute('y1', from[1]);
        this.cable.setAttribute('x2', to[0]); this.cable.setAttribute('y2', to[1]);
      } else this.cable.style.display = 'none';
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

  window.PG = window.PG || {};
  window.PG.Figure = Figure;
  window.PG.solvePose = (ex, t) => solve(Figure.prototype.poseAt.call({ ex }, t), ex.anchor, ex);
})();
