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

  function joints(pose, hip) {
    const j = {};
    j.hip = hip;
    j.shoulder = add(hip, pose.torso, L.torso);
    j.neck = add(j.shoulder, pose.head, L.neck);
    j.headC = add(j.shoulder, pose.head, L.neck + L.head);
    ['N', 'F'].forEach((s) => {
      const off = s === 'F' ? FAR : [0, 0];
      const sh = [j.shoulder[0] + off[0], j.shoulder[1] + off[1]];
      const hp = [hip[0] + off[0], hip[1] + off[1]];
      j['shoulder' + s] = sh;
      j['hip' + s] = hp;
      j['elbow' + s] = add(sh, pose['ua' + s], L.ua);
      j['wrist' + s] = add(j['elbow' + s], pose['fa' + s], L.fa);
      j['hand' + s] = add(j['wrist' + s], pose['hd' + s], L.hd);
      j['knee' + s] = add(hp, pose['th' + s], L.th);
      j['ankle' + s] = add(j['knee' + s], pose['sh' + s], L.sh);
      j['toe' + s] = add(j['ankle' + s], pose['ft' + s], L.ft);
    });
    return j;
  }

  function solve(pose, anchor) {
    const p = full(pose);
    const raw = joints(p, [0, 0]);
    const a = raw[anchor.joint];
    return joints(p, [anchor.at[0] - a[0], anchor.at[1] - a[1]]);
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
      const j = solve(pose, ex.anchor);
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
        } else if (p.type === 'step') {
          el('rect', { x: p.x, y: p.y, width: p.w, height: groundY - p.y, rx: 3, class: 'fx-prop' }, g);
        }
      });
    }

    makeBody() {
      const hi = new Set(this.ex.focus || []);
      const mk = (layer, cls) => el('path', { class: 'fx-part ' + cls }, layer);
      const skin = (k, far) => (far ? 'far ' : '') + (hi.has(k) ? 'focus' : 'skin');
      const P = (this.parts = {});
      // дальняя сторона
      P.thF = mk(this.layerFar, skin('legs', true));
      P.shF = mk(this.layerFar, skin('legs', true));
      P.shortsF = mk(this.layerFar, 'far shorts');
      P.shoeF = mk(this.layerFar, 'far shoe');
      P.uaF = mk(this.layerFar, skin('arms', true));
      P.faF = mk(this.layerFar, skin('arms', true));
      P.hdF = mk(this.layerFar, 'far skin');
      // тело
      P.neck = mk(this.layerBody, 'skin');
      P.torso = mk(this.layerBody, hi.has('torso') ? 'focus' : 'shirt');
      P.pelvis = mk(this.layerBody, 'shorts');
      P.thN = mk(this.layerBody, skin('legs'));
      P.shN = mk(this.layerBody, skin('legs'));
      P.shortsN = mk(this.layerBody, 'shorts');
      P.shoeN = mk(this.layerBody, 'shoe');
      this.hair = el('circle', { r: 11.6, class: 'fx-hair' }, this.layerBody);
      this.tail = el('ellipse', { rx: 4.6, ry: 7, class: 'fx-hair' }, this.layerBody);
      this.tail.style.display = this.opts.female ? '' : 'none';
      this.head = el('circle', { r: L.head, class: 'fx-part skin' }, this.layerBody);
      this.nose = el('circle', { r: 2.4, class: 'fx-skin-flat' }, this.layerBody);
      this.eye = el('circle', { r: 1.3, class: 'fx-eye' }, this.layerBody);
      // ближняя рука поверх тела
      P.uaN = mk(this.layerFront, skin('arms'));
      P.faN = mk(this.layerFront, skin('arms'));
      P.hdN = mk(this.layerFront, 'skin');
      this.cable = el('line', { class: 'fx-cable' }, this.layerBack);
      this.dbN = this.makeDumbbell(this.layerFront);
      this.dbF = this.makeDumbbell(this.layerFar, true);
      this.bar = el('line', { class: 'fx-bar' }, this.layerFront);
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
      const j = solve(pose, this.ex.anchor);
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
      D('torso', seg(along(j.hip, j.shoulder, 0.2), j.shoulder, 10.8, 9.6, 13.6, 11.6, 0.58, -1));
      D('pelvis', seg(low, along(j.hip, j.shoulder, 0.3), 9.8, 10.4, 10.4, 10.4, 0.5, -1));
      D('neck', seg(j.shoulder, j.neck, 4.4, 4, 4.2, 4.2, 0.5, -1));
      const hd = dir(pose.head), front = [-hd[1], hd[0]];
      const c = j.headC;
      const at = (f, u) => [c[0] + front[0] * f + hd[0] * u, c[1] + front[1] * f + hd[1] * u];
      const setC = (e, p) => { e.setAttribute('cx', p[0].toFixed(1)); e.setAttribute('cy', p[1].toFixed(1)); };
      setC(this.head, c);
      setC(this.hair, at(-2.6, 2.4));
      setC(this.tail, at(-11, -2));
      setC(this.nose, at(10.2, -0.5));
      setC(this.eye, at(5.6, 1.8));
      const tool = this.ex.tool || {};
      const show = (g, on, p) => {
        g.style.display = on ? '' : 'none';
        if (on) g.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
      };
      const mid = [(j.handN[0] + j.handF[0]) / 2, (j.handN[1] + j.handF[1]) / 2];
      if (tool.goblet) {
        show(this.goblet, true, [j.handN[0] + 1, j.handN[1] - 1]);
        show(this.dbN, false); show(this.dbF, false);
      } else {
        show(this.goblet, false);
        show(this.dbN, !!tool.dbN, j.handN);
        show(this.dbF, !!tool.dbF, j.handF);
      }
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
})();
