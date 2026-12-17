(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('garden');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TYPE = ['gerbera', 'lily', 'tulip', 'mix', 'wrap'].includes(document.body.dataset.flower)
    ? document.body.dataset.flower : 'gerbera';
  const WRAPPED = TYPE === 'wrap';
  const BASE_Y = WRAPPED ? 560 : 690;
  const TYPES = {
    gerbera: { size: 1,    lift: 0,  squash: 0.92 },
    lily:    { size: 1.1,  lift: 0,  squash: 0.94 },
    tulip:   { size: 1.45, lift: 34, squash: 1 },
  };

  const FLOWERS = [
    { bx: 292, x: 226, y: 196, s: 1.1 },
    { bx: 308, x: 378, y: 170, s: 1.1 },
    { bx: 300, x: 304, y: 280, s: 1.2 },
    { bx: 288, x: 196, y: 362, s: 1.05 },
    { bx: 312, x: 402, y: 352, s: 1.05 },
  ];

  const MIX = [
    { t: 'tulip',   bx: 305, x: 294, y: 150, s: 0.95 },
    { t: 'lily',    bx: 292, x: 204, y: 212, s: 0.95 },
    { t: 'gerbera', bx: 308, x: 396, y: 206, s: 1.02 },
    { t: 'tulip',   bx: 301, x: 302, y: 290, s: 1.02 },
    { t: 'gerbera', bx: 288, x: 188, y: 350, s: 1.02 },
    { t: 'lily',    bx: 312, x: 412, y: 346, s: 0.95 },
  ];

  const WRAP = [
    { t: 'gerbera', bx: 294, x: 222, y: 192, s: 0.95 },
    { t: 'tulip',   bx: 303, x: 308, y: 172, s: 0.88 },
    { t: 'lily',    bx: 306, x: 388, y: 198, s: 0.88 },
    { t: 'lily',    bx: 290, x: 180, y: 290, s: 0.86 },
    { t: 'tulip',   bx: 310, x: 418, y: 292, s: 0.88 },
    { t: 'gerbera', bx: 298, x: 302, y: 282, s: 1.08 },
    { t: 'tulip',   bx: 296, x: 238, y: 374, s: 0.88 },
    { t: 'lily',    bx: 304, x: 356, y: 372, s: 0.88 },
  ];

  const WRAP_SPRIGS = [
    { bx: 297, x: 264, y: 120 }, { bx: 303, x: 352, y: 118 },
    { bx: 290, x: 150, y: 212 }, { bx: 310, x: 452, y: 218 },
    { bx: 296, x: 250, y: 238 }, { bx: 304, x: 358, y: 262 },
  ];

  const WRAP_LEAVES = [
    [190, 170, -135, 52], [262, 160, -105, 48], [345, 160, -70, 50], [425, 190, -35, 50],
    [160, 250, -165, 46], [448, 262, -15, 46], [250, 250, -120, 44], [360, 290, -50, 46],
    [225, 330, 170, 46], [385, 335, 10, 46], [292, 350, 100, 48], [305, 360, 70, 48],
  ];

  const SPRIGS = [
    { bx: 296, x: 246, y: 138 }, { bx: 304, x: 354, y: 134 },
    { bx: 298, x: 254, y: 268 }, { bx: 303, x: 352, y: 262 },
    { bx: 288, x: 138, y: 278 }, { bx: 312, x: 462, y: 274 },
    { bx: 294, x: 246, y: 396 }, { bx: 306, x: 358, y: 398 },
    { bx: 286, x: 142, y: 436 }, { bx: 314, x: 458, y: 430 },
  ];

  const FERNS = [
    { x: 288, a: -150, len: 175 }, { x: 282, a: -122, len: 140 }, { x: 294, a: -170, len: 125 },
    { x: 312, a: -30,  len: 175 }, { x: 318, a: -58,  len: 140 }, { x: 306, a: -10,  len: 125 },
  ];

  const R = (a, b) => a + Math.random() * (b - a);
  const f1 = (n) => Math.round(n * 10) / 10;
  const toRad = (d) => (d * Math.PI) / 180;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function origin(node, x, y) { node.style.transformOrigin = `${x}px ${y}px`; }

  function anim(node, keyframes, opts) {
    const o = Object.assign({ fill: 'both', easing: 'cubic-bezier(.22,1,.36,1)' }, opts);
    if (reduce) {
      if (o.iterations === Infinity) return;
      o.duration = 1; o.delay = 0;
    }
    node.animate(keyframes, o);
  }

  function sway(node, ox, oy, amp, dur) {
    origin(node, ox, oy);
    anim(node, [
      { transform: 'rotate(0deg)' }, { transform: `rotate(${-amp}deg)` },
      { transform: 'rotate(0deg)' }, { transform: `rotate(${amp}deg)` },
      { transform: 'rotate(0deg)' },
    ], { duration: dur, delay: -R(0, dur), iterations: Infinity, easing: 'ease-in-out', fill: 'none' });
  }

  function quad(p0, c, p1, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
      y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
      a: Math.atan2(2 * u * (c.y - p0.y) + 2 * t * (p1.y - c.y), 2 * u * (c.x - p0.x) + 2 * t * (p1.x - c.x)),
    };
  }

  function leafPath(len) {
    const w = len * 0.24;
    return `M0,0 C${f1(len * 0.25)},${f1(-w)} ${f1(len * 0.7)},${f1(-w * 0.9)} ${len},0 ` +
           `C${f1(len * 0.7)},${f1(w * 0.9)} ${f1(len * 0.25)},${f1(w)} 0,0Z`;
  }

  function defs() {
    const d = el('defs', null, svg);
    const lin = (id, stops, x2 = 0, y2 = 0) => {
      const g = el('linearGradient', { id, x1: 0, y1: 1, x2, y2 }, d);
      stops.forEach(([o, c, op = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, g));
    };
    const rad = (id, stops) => {
      const g = el('radialGradient', { id }, d);
      stops.forEach(([o, c, op = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, g));
    };
    lin('petalOut', [[0, '#c2185b'], [0.45, '#ff4f97'], [1, '#ffb6d5']]);
    lin('petalIn', [[0, '#e91e63'], [0.5, '#ff6fae'], [1, '#ffd3e6']]);
    lin('stem', [[0, '#1d5e36'], [1, '#5fbf6a']]);
    lin('lilyFront', [[0, '#b0124f'], [0.4, '#ff4f97'], [1, '#ffd6e8']]);
    lin('lilyBack', [[0, '#9c0f45'], [0.5, '#ff5c9d'], [1, '#ffc2dc']]);
    lin('tulipFront', [[0, '#a3104a'], [0.5, '#ff4f97'], [1, '#ffc9de']]);
    lin('tulipBack', [[0, '#7d0b38'], [1, '#ff5c9d']]);
    lin('paperBack', [[0, '#4a1a2e'], [0.6, '#8a3c54'], [1, '#c4707f']]);
    lin('paperMid', [[0, '#4a1a2e'], [1, '#b0606f']]);
    lin('paperL', [[0, '#d27a88'], [0.5, '#f4adb3'], [1, '#ffd3d4']]);
    lin('paperR', [[0, '#ffc6c9'], [0.5, '#f1a3ab'], [1, '#e18a97']], 1, 0);
    lin('paperFold', [[0, '#f7b9be'], [1, '#fff0ee']]);
    lin('paperRoll', [[0, '#b45c6f'], [1, '#e8959f']], 1, 0);
    lin('skirt', [[0, '#f7b4ba'], [1, '#c56c7c']]);
    lin('tissue', [[0, '#c9ae9c'], [1, '#fff3e6']]);
    lin('satin', [[0, '#b9c3ee'], [0.5, '#f4f6ff'], [1, '#ffffff']]);
    lin('leaf', [[0, '#1f8a70'], [1, '#7fe3c4']], 1, 0);
    lin('fern', [[0, '#0b3f4a'], [1, '#4fc3cf']], 1, 0);
    lin('grass', [[0, '#062a24'], [1, '#2fa58a']]);
    rad('center', [[0, '#ffffff'], [0.6, '#fff1f7'], [1, '#ffa3c9']]);
    rad('halo', [[0, '#ff4f97', 0.45], [1, '#ff4f97', 0]]);
    rad('mote', [[0, '#fff', 1], [0.35, '#ff9cc7', 0.9], [1, '#ff4f97', 0]]);

    const glow = (id, std) => {
      const f = el('filter', { id, x: '-60%', y: '-60%', width: '220%', height: '220%' }, d);
      el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: std, result: 'b' }, f);
      const m = el('feMerge', null, f);
      el('feMergeNode', { in: 'b' }, m);
      el('feMergeNode', { in: 'SourceGraphic' }, m);
    };
    glow('glow', 4);
    glow('softGlow', 2.5);
  }

  function grass(parent) {
    for (let i = 0; i < 14; i++) {
      const x = R(150, 450), h = R(110, 240), lean = R(-45, 45), w = R(3, 6);
      const g = el('g', null, parent);
      el('path', {
        d: `M${f1(x - w)},${BASE_Y} Q${f1(x + lean * 0.3)},${f1(BASE_Y - h * 0.6)} ${f1(x + lean)},${f1(BASE_Y - h)} ` +
           `Q${f1(x + lean * 0.3 + w)},${f1(BASE_Y - h * 0.55)} ${f1(x + w)},${BASE_Y}Z`,
        fill: 'url(#grass)', opacity: 0.75,
      }, g);
      anim(g, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 1600, delay: R(0, 600) });
      origin(g, x, BASE_Y);
      const s = el('g', null, parent);
      s.appendChild(g);
      sway(s, x, BASE_Y, R(1.5, 3), R(4000, 7000));
    }
  }

  function fern(parent, f, delay) {
    const left = Math.cos(toRad(f.a)) < 0;
    const bend = left ? -28 : 28;
    const p0 = { x: f.x, y: BASE_Y };
    const c = { x: f.x + Math.cos(toRad(f.a)) * f.len * 0.6, y: BASE_Y + Math.sin(toRad(f.a)) * f.len * 0.6 };
    const p1 = { x: f.x + Math.cos(toRad(f.a + bend)) * f.len, y: BASE_Y + Math.sin(toRad(f.a + bend)) * f.len };

    const outer = el('g', null, parent);
    const g = el('g', { filter: 'url(#softGlow)' }, outer);
    el('path', {
      d: `M${p0.x},${p0.y} Q${f1(c.x)},${f1(c.y)} ${f1(p1.x)},${f1(p1.y)}`,
      fill: 'none', stroke: '#1f6f78', 'stroke-width': 2,
    }, g);
    const n = 13;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      const p = quad(p0, c, p1, t);
      const len = 26 * (1 - t * 0.75);
      [-1, 1].forEach((side) => {
        const ang = (p.a * 180) / Math.PI + side * 62;
        el('path', {
          d: leafPath(f1(len)), fill: 'url(#fern)',
          transform: `translate(${f1(p.x)},${f1(p.y)}) rotate(${f1(ang)})`,
        }, g);
      });
    }
    origin(g, p0.x, p0.y);
    anim(g, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 1800, delay });
    sway(outer, p0.x, p0.y, R(1.5, 2.5), R(5000, 8000));
  }

  function petal(L, w) {
    return `M0,-8 C${f1(w)},${f1(-L * 0.3)} ${f1(w)},${f1(-L * 0.8)} ${f1(w * 0.55)},${f1(-L)} ` +
           `L0,${f1(-L + 3.5)} L${f1(-w * 0.55)},${f1(-L)} ` +
           `C${f1(-w)},${f1(-L * 0.8)} ${f1(-w)},${f1(-L * 0.3)} 0,-8Z`;
  }

  function halo(parent, cy, delay) {
    if (WRAPPED) return;
    const h = el('circle', { cy, r: 78, fill: 'url(#halo)' }, parent);
    anim(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500, delay: delay + 400 });
  }

  function gerbera(parent, delay) {
    halo(parent, 0, delay);
    const bloom = el('g', { filter: 'url(#glow)' }, parent);
    origin(bloom, 0, 0);
    anim(bloom, [{ transform: 'rotate(-60deg) scale(.4)' }, { transform: 'rotate(0deg) scale(1)' }],
      { duration: 2200, delay });

    const layers = [
      { n: 20, L: 54, w: 9.5, off: 0, fill: 'url(#petalOut)' },
      { n: 20, L: 42, w: 8, off: 9, fill: 'url(#petalIn)' },
    ];
    layers.forEach((ly, li) => {
      for (let i = 0; i < ly.n; i++) {
        const rot = el('g', { transform: `rotate(${ly.off + (i * 360) / ly.n})` }, bloom);
        const p = el('g', null, rot);
        el('path', { d: petal(ly.L, ly.w), fill: ly.fill, stroke: '#a3104a', 'stroke-opacity': 0.45, 'stroke-width': 0.8 }, p);
        el('ellipse', { cx: -1.5, cy: f1(-ly.L * 0.55), rx: f1(ly.w * 0.22), ry: f1(ly.L * 0.28), fill: '#fff', opacity: 0.5 }, p);
        origin(p, 0, 0);
        anim(p, [{ transform: 'scale(0.2, 0)' }, { transform: 'scale(1, 1)' }], {
          duration: 900, delay: delay + 200 + li * 250 + i * 30, easing: 'cubic-bezier(.34,1.5,.64,1)',
        });
      }
    });

    const ctr = el('g', null, bloom);
    el('circle', { r: 17, fill: 'none', stroke: '#ff8fc0', 'stroke-width': 2.5 }, ctr);
    el('circle', { r: 15, fill: 'url(#center)' }, ctr);
    el('ellipse', { cx: -5, cy: -6, rx: 5, ry: 3, fill: '#fff', transform: 'rotate(-30 -5 -6)' }, ctr);
    origin(ctr, 0, 0);
    anim(ctr, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
      { duration: 900, delay: delay + 700, easing: 'cubic-bezier(.34,1.5,.64,1)' });
  }

  function lilyPetal(L, w) {
    return `M0,0 C${f1(w * 0.6)},-6 ${f1(w)},${f1(-L * 0.35)} ${f1(w * 0.72)},${f1(-L * 0.6)} ` +
           `C${f1(w * 0.45)},${f1(-L * 0.8)} ${f1(w * 0.15)},${f1(-L * 0.93)} 0,${f1(-L)} ` +
           `C${f1(-w * 0.15)},${f1(-L * 0.93)} ${f1(-w * 0.45)},${f1(-L * 0.8)} ${f1(-w * 0.72)},${f1(-L * 0.6)} ` +
           `C${f1(-w)},${f1(-L * 0.35)} ${f1(-w * 0.6)},-6 0,0Z`;
  }

  function lily(parent, delay) {
    halo(parent, 0, delay);
    const bloom = el('g', { filter: 'url(#glow)' }, parent);
    origin(bloom, 0, 0);
    anim(bloom, [{ transform: 'rotate(-40deg) scale(.5)' }, { transform: 'rotate(0deg) scale(1)' }],
      { duration: 2200, delay });

    const backL = el('g', null, bloom);
    const frontL = el('g', null, bloom);
    for (let i = 0; i < 6; i++) {
      const back = i % 2 === 0;
      const L = back ? 66 : 62;
      const w = back ? 19 : 15;
      const rot = el('g', { transform: `rotate(${i * 60})` }, back ? backL : frontL);
      const p = el('g', null, rot);
      el('path', {
        d: lilyPetal(L, w), fill: back ? 'url(#lilyBack)' : 'url(#lilyFront)',
        stroke: '#a3104a', 'stroke-opacity': 0.4, 'stroke-width': 0.8,
      }, p);
      el('path', { d: `M0,-4 Q1.5,${f1(-L * 0.45)} 0,${f1(-L * 0.86)}`, fill: 'none', stroke: '#c2185b', 'stroke-width': 1.3, opacity: 0.5 }, p);
      el('ellipse', { cx: f1(w * 0.3), cy: f1(-L * 0.52), rx: f1(w * 0.13), ry: f1(L * 0.24), fill: '#fff', opacity: 0.5 }, p);
      [[-0.25, 0.18], [0.2, 0.24], [-0.1, 0.32], [0.28, 0.36], [-0.3, 0.4], [0.05, 0.44]].forEach(([fx, fy]) =>
        el('circle', { cx: f1(w * fx), cy: f1(-L * fy), r: 1.1, fill: '#8e0b3e', opacity: 0.8 }, p));
      origin(p, 0, 0);
      anim(p, [{ transform: 'scale(.12) rotate(-25deg)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }],
        { duration: 1800, delay: delay + (back ? 0 : 280) + i * 45 });
    }

    const st = el('g', null, bloom);
    for (let i = 0; i < 6; i++) {
      const a = toRad(i * 60 + 30);
      const ex = Math.sin(a) * 32, ey = -Math.cos(a) * 32;
      const cx = Math.sin(a + 0.25) * 16, cy = -Math.cos(a + 0.25) * 16;
      el('path', { d: `M0,0 Q${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}`, fill: 'none', stroke: '#ffe3ef', 'stroke-width': 1.2 }, st);
      el('ellipse', { cx: f1(ex), cy: f1(ey), rx: 4.4, ry: 1.7, fill: '#9c2a14', transform: `rotate(${i * 60 + 120} ${f1(ex)} ${f1(ey)})` }, st);
    }
    el('path', { d: 'M0,0 Q4,-18 2,-38', fill: 'none', stroke: '#fff0f6', 'stroke-width': 1.8 }, st);
    el('circle', { cx: 2, cy: -39, r: 3, fill: '#fff' }, st);
    el('circle', { r: 5, fill: '#fff', opacity: 0.85 }, st);
    origin(st, 0, 0);
    anim(st, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 1200, delay: delay + 1000, easing: 'cubic-bezier(.34,1.5,.64,1)' });
  }

  function tulip(parent, delay) {
    halo(parent, -32, delay);
    const bloom = el('g', { filter: 'url(#glow)' }, parent);
    origin(bloom, 0, 0);
    anim(bloom, [{ transform: 'scale(0.05)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 1600, delay, easing: 'cubic-bezier(.34,1.5,.64,1)' });

    const cup = el('g', { transform: 'translate(0,-10)' }, bloom);
    const edge = { stroke: '#7d0b38', 'stroke-opacity': 0.35, 'stroke-width': 0.6 };
    el('path', Object.assign({ d: 'M0,6 C-24,2 -30,-30 -20,-52 C-12,-44 -6,-60 0,-64 C6,-60 12,-44 20,-52 C30,-30 24,2 0,6Z', fill: 'url(#tulipBack)' }, edge), cup);
    const left = el('path', Object.assign({ d: 'M4,9 C-18,9 -29,-14 -25,-49 C-14,-45 -4,-34 2,-18 C4,-8 5,0 4,9Z', fill: 'url(#tulipFront)' }, edge), cup);
    const right = el('path', Object.assign({ d: 'M-4,9 C18,9 29,-14 25,-49 C14,-45 4,-34 -2,-18 C-4,-8 -5,0 -4,9Z', fill: 'url(#tulipFront)' }, edge), cup);
    const mid = el('path', Object.assign({ d: 'M0,11 C-17,10 -21,-14 -13,-40 C-8,-50 -3,-57 0,-60 C3,-57 8,-50 13,-40 C21,-14 17,10 0,11Z', fill: 'url(#tulipFront)' }, edge), cup);
    el('path', { d: 'M-6,-6 C-9,-20 -7,-34 -3,-47', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.6, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, cup);
    el('path', { d: 'M7,-4 C9,-16 8,-27 5,-37', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.3, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, cup);
    el('path', { d: 'M-19,-14 C-21,-26 -20,-36 -17,-44', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, cup);
    el('path', { d: 'M19,-14 C21,-26 20,-36 17,-44', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, cup);

    origin(left, 0, 9); origin(right, 0, 9); origin(mid, 0, 11);
    anim(left, [{ transform: 'rotate(9deg)' }, { transform: 'rotate(-10deg)' }], { duration: 2600, delay: delay + 500 });
    anim(right, [{ transform: 'rotate(-9deg)' }, { transform: 'rotate(10deg)' }], { duration: 2600, delay: delay + 500 });
    anim(mid, [{ transform: 'scale(.85,1)' }, { transform: 'scale(1.05,1)' }], { duration: 2600, delay: delay + 500 });
  }

  function sprig(parent, f, i) {
    const g = el('g', { opacity: 0.85 }, parent);
    const p0 = { x: f.bx, y: BASE_Y };
    const c = { x: f.bx + (f.x - f.bx) * 0.25, y: f.y + (BASE_Y - f.y) * 0.45 };
    const p1 = { x: f.x, y: f.y + 20 };
    const delay = 600 + i * 110;

    const stem = el('path', {
      d: `M${p0.x},${p0.y} Q${f1(c.x)},${f1(c.y)} ${p1.x},${p1.y}`,
      fill: 'none', stroke: '#2f7d68', 'stroke-width': 1.6, 'stroke-linecap': 'round',
    }, g);
    const len = stem.getTotalLength();
    stem.style.strokeDasharray = `${len}px`;
    anim(stem, [{ strokeDashoffset: `${len}px` }, { strokeDashoffset: '0px' }],
      { duration: 2000, delay, easing: 'cubic-bezier(.45,0,.2,1)' });

    [[0, -24], [-17, -13], [17, -15], [-9, -33], [11, -35], [-24, -27], [25, -28]].forEach(([dx, dy], k) => {
      const x = p1.x + dx, y = p1.y + dy;
      const tw = el('path', {
        d: `M${p1.x},${p1.y} Q${f1(p1.x + dx * 0.25)},${f1(p1.y + dy * 0.6)} ${x},${y}`,
        fill: 'none', stroke: '#2f7d68', 'stroke-width': 1,
      }, g);
      anim(tw, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: delay + 1800 + k * 70 });

      const pos = el('g', { transform: `translate(${x},${y}) rotate(${k * 25})` }, g);
      const b = el('g', null, pos);
      for (let j = 0; j < 5; j++) {
        el('ellipse', {
          cy: -3.6, rx: 2.3, ry: 3.4, fill: k % 2 ? '#8fd6c4' : '#b4e8da',
          transform: `rotate(${j * 72})`,
        }, b);
      }
      el('circle', { r: 1.5, fill: '#f2fffa' }, b);
      origin(b, 0, 0);
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
        { duration: 900, delay: delay + 2000 + k * 90, easing: 'cubic-bezier(.34,1.5,.64,1)' });
    });

    sway(g, f.bx, BASE_Y, R(1.2, 2.2), R(5000, 8000));
  }

  function flower(parent, f, i) {
    const type = f.t || TYPE;
    const g = el('g', null, parent);
    const p0 = { x: f.bx, y: BASE_Y };
    const c = { x: f.bx + (f.x - f.bx) * 0.2, y: f.y + (BASE_Y - f.y) * 0.45 };
    const cfg = TYPES[type];
    const sc = f.s * cfg.size;
    const p1 = { x: f.x, y: f1(f.y + cfg.lift * sc) };
    const stemDelay = 300 + i * 150;
    const stemDur = 2000;

    const stem = el('path', {
      d: `M${p0.x},${p0.y} Q${f1(c.x)},${f1(c.y)} ${p1.x},${p1.y}`,
      fill: 'none', stroke: 'url(#stem)', 'stroke-width': 4, 'stroke-linecap': 'round',
    }, g);
    const len = stem.getTotalLength();
    stem.style.strokeDasharray = `${len}px`;
    anim(stem, [{ strokeDashoffset: `${len}px` }, { strokeDashoffset: '0px' }],
      { duration: stemDur, delay: stemDelay, easing: 'cubic-bezier(.45,0,.2,1)' });

    [0.28, 0.42, 0.56, 0.7].forEach((t, k) => {
      const p = quad(p0, c, p1, t);
      const side = (k + i) % 2 ? 1 : -1;
      const ang = (p.a * 180) / Math.PI + side * 55;
      const lg = el('g', { transform: `translate(${f1(p.x)},${f1(p.y)}) rotate(${f1(ang)})`, filter: 'url(#softGlow)' }, g);
      const inner = el('g', null, lg);
      el('path', { d: leafPath(f1(54 - t * 24)), fill: 'url(#leaf)' }, inner);
      el('path', { d: `M3,0 L${f1((54 - t * 24) * 0.85)},0`, stroke: '#d9fff2', 'stroke-opacity': 0.5, 'stroke-width': 1 }, inner);
      origin(inner, 0, 0);
      anim(inner, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
        { duration: 1000, delay: stemDelay + t * stemDur, easing: 'cubic-bezier(.34,1.5,.64,1)' });
    });

    const h = el('g', { transform: `translate(${p1.x},${p1.y}) scale(${f1(sc * 100) / 100},${f1(sc * cfg.squash * 100) / 100})` }, g);
    const bloomAt = stemDelay + stemDur - 200 + i * 250;
    anim(h, [{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: bloomAt, easing: 'linear' });
    ({ gerbera, lily, tulip })[type](h, bloomAt);

    sway(g, f.bx, BASE_Y, R(1, 1.8), R(5000, 7500));
    return bloomAt;
  }

  function shape(parent, d, fill, extra) {
    return el('path', Object.assign({ d, fill }, extra), parent);
  }

  function unfold(node, from, delay, dur = 1600) {
    origin(node, 300, 566);
    anim(node, [{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'rotate(0deg) scale(1)', opacity: 1 }],
      { duration: dur, delay });
  }

  function paperBack(parent) {
    const edge = { stroke: '#ffe1e1', 'stroke-opacity': 0.55, 'stroke-width': 1 };
    const mid = el('g', null, parent);
    shape(mid, 'M300,566 L196,168 Q194,158 203,152 L262,110 Q270,104 280,104 L372,98 Q384,98 388,108 L410,170 Z', 'url(#paperMid)', edge);
    unfold(mid, 'rotate(0deg) scale(.1)', 100);

    const left = el('g', null, parent);
    shape(left, 'M300,566 C226,482 146,386 106,262 Q103,250 112,242 L206,134 Q215,125 222,136 C248,190 280,320 300,566 Z', 'url(#paperBack)', edge);
    shape(left, 'M112,242 L206,134 Q215,125 222,136 L228,148 C190,178 156,212 124,256 C114,262 106,252 112,242Z', 'url(#paperFold)', { opacity: 0.75 });
    unfold(left, 'rotate(40deg) scale(.2)', 250);

    const right = el('g', null, parent);
    shape(right, 'M300,566 C374,482 454,380 496,248 Q499,236 490,229 L404,122 Q395,113 388,124 C358,186 322,320 300,566 Z', 'url(#paperBack)', edge);
    shape(right, 'M490,229 L404,122 Q395,113 388,124 L382,136 C420,166 448,200 478,244 C488,250 496,240 490,229Z', 'url(#paperFold)', { opacity: 0.75 });
    unfold(right, 'rotate(-40deg) scale(.2)', 250);
  }

  function paperFront(parent) {
    const line = { fill: 'none', stroke: '#9c4a5d', 'stroke-opacity': 0.35, 'stroke-width': 1.2, 'stroke-linecap': 'round' };
    const edge = { stroke: '#fff0ee', 'stroke-opacity': 0.6, 'stroke-width': 1 };

    const tissue = el('g', null, parent);
    shape(tissue, 'M300,562 L196,408 C214,406 226,430 246,424 C262,418 274,444 296,434 C316,424 330,446 350,430 C368,418 384,428 404,404 Z', 'url(#tissue)');
    shape(tissue, 'M300,562 L262,446 M300,562 L328,442 M300,562 L368,432', 'none', { stroke: '#a88a78', 'stroke-opacity': 0.4, 'stroke-width': 1.2 });
    unfold(tissue, 'rotate(0deg) scale(.1)', 500);

    const skirt = el('g', null, parent);
    shape(skirt, 'M284,562 C272,608 238,652 208,684 Q232,700 258,688 Q280,702 302,690 Q326,704 348,688 Q372,698 394,680 C362,650 328,608 316,562 Z', 'url(#skirt)', edge);
    shape(skirt, 'M292,580 C284,620 270,656 258,686 M300,580 L302,688 M308,580 C318,622 334,656 348,686', 'none', line);
    unfold(skirt, 'rotate(0deg) scale(.1)', 350);

    const left = el('g', null, parent);
    shape(left, 'M304,574 C228,530 134,440 98,312 C95,298 108,290 117,301 C164,366 236,442 334,530 Z', 'url(#paperL)', edge);
    shape(left, 'M98,312 C95,298 108,290 117,301 C164,366 236,442 334,530 L322,540 C226,462 152,392 110,322 C106,316 101,318 98,312Z', 'url(#paperFold)');
    shape(left, 'M290,562 C238,520 180,460 142,396 M296,560 C262,524 226,490 196,452', 'none', line);
    unfold(left, 'rotate(-35deg) scale(.5)', 600, 1900);

    const right = el('g', null, parent);
    shape(right, 'M296,574 C372,530 468,436 502,300 C505,286 492,278 483,289 C436,362 366,442 266,534 Z', 'url(#paperR)', edge);
    shape(right, 'M502,300 C505,286 492,278 483,289 C436,362 366,442 266,534 L278,544 C376,460 450,386 490,312 C494,306 500,308 502,300Z', 'url(#paperFold)');
    shape(right, 'M310,562 C364,518 424,458 462,388 M304,560 C342,524 382,486 412,446', 'none', line);
    unfold(right, 'rotate(35deg) scale(.5)', 750, 1900);

    const roll = el('g', null, parent);
    shape(roll, 'M302,576 C356,566 436,540 482,478 C496,458 494,438 480,432 C462,446 440,456 418,462 C384,496 342,534 296,560 Z', 'url(#paperL)', edge);
    shape(roll, 'M480,432 C462,446 440,456 418,462 C428,478 448,486 466,478 C482,470 492,446 480,432Z', 'url(#paperRoll)');
    shape(roll, 'M316,568 C364,548 410,522 444,490', 'none', line);
    unfold(roll, 'rotate(30deg) scale(.4)', 950, 1900);
  }

  function bow(parent) {
    const edge = { stroke: '#9aa6da', 'stroke-opacity': 0.6, 'stroke-width': 0.8 };
    const pos = el('g', { transform: 'translate(300,566)' }, parent);
    const b = el('g', null, pos);
    shape(b, 'M-4,4 C-18,36 -44,66 -58,112 L-45,106 L-38,118 C-28,74 -6,42 6,8Z', 'url(#satin)', edge);
    shape(b, 'M4,4 C20,34 38,64 44,118 L54,108 L66,112 C60,66 36,34 10,2Z', 'url(#satin)', edge);
    shape(b, 'M0,0 C-20,-30 -66,-34 -70,-10 C-72,14 -26,16 0,2Z', 'url(#satin)', edge);
    shape(b, 'M0,0 C20,-30 66,-34 70,-10 C72,14 26,16 0,2Z', 'url(#satin)', edge);
    shape(b, 'M-10,-3 C-26,-18 -54,-20 -57,-9 C-56,4 -28,6 -10,-3Z', '#8f9bd0', { opacity: 0.55 });
    shape(b, 'M10,-3 C26,-18 54,-20 57,-9 C56,4 28,6 10,-3Z', '#8f9bd0', { opacity: 0.55 });
    el('rect', { x: -10, y: -10, width: 20, height: 19, rx: 7, fill: 'url(#satin)', stroke: '#9aa6da', 'stroke-opacity': 0.7, 'stroke-width': 0.8 }, b);
    origin(b, 0, 0);
    anim(b, [{ transform: 'scale(0) rotate(-15deg)' }, { transform: 'scale(1) rotate(0deg)' }],
      { duration: 1200, delay: 2000, easing: 'cubic-bezier(.34,1.5,.64,1)' });
  }

  function wrapLeaves(parent) {
    WRAP_LEAVES.forEach(([x, y, a, len], i) => {
      const pos = el('g', { transform: `translate(${x},${y}) rotate(${a})` }, parent);
      const b = el('g', null, pos);
      shape(b, leafPath(len), 'url(#leaf)');
      shape(b, `M3,0 L${f1(len * 0.85)},0`, 'none', { stroke: '#d9fff2', 'stroke-opacity': 0.5 });
      origin(b, 0, 0);
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }],
        { duration: 1000, delay: 1900 + i * 90, easing: 'cubic-bezier(.34,1.5,.64,1)' });
    });
  }

  function motes(parent) {
    for (let i = 0; i < 26; i++) {
      const c = el('circle', { cx: f1(R(150, 450)), cy: f1(R(150, 480)), r: f1(R(1.5, 3.5)), fill: 'url(#mote)' }, parent);
      const dur = R(4000, 8000);
      anim(c, [
        { transform: 'translate(0,0)', opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: `translate(${f1(R(-25, 25))}px,-70px)`, opacity: 0 },
      ], { duration: dur, delay: R(2000, 6000), iterations: Infinity, easing: 'ease-out', fill: 'none' });
    }
  }

  const phrase = document.getElementById('phrase');
  function buildPhrase() {
    const lines = phrase.dataset.lines.split('|');
    phrase.setAttribute('aria-label', lines.join(' '));
    phrase.textContent = '';
    let n = 0;
    lines.forEach((line) => {
      const ld = document.createElement('span');
      ld.className = 'line';
      ld.setAttribute('aria-hidden', 'true');
      line.split(' ').forEach((word, wi, arr) => {
        const w = document.createElement('span');
        w.className = 'word';
        [...word].forEach((ch) => {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = ch;
          s.style.transitionDelay = `${n++ * 0.045}s`;
          w.appendChild(s);
        });
        ld.appendChild(w);
        if (wi < arr.length - 1) ld.appendChild(document.createTextNode(' '));
      });
      phrase.appendChild(ld);
    });
  }

  const sky = document.getElementById('sky');
  function stars() {
    const count = Math.round(Math.min(160, (innerWidth * innerHeight) / 9000));
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = Math.random() < 0.1 ? 2.5 : Math.random() < 0.5 ? 1.6 : 1;
      s.style.cssText = `left:${R(0, 100)}%;top:${R(0, 100)}%;width:${size}px;height:${size}px;` +
        `--d:${R(2, 5).toFixed(1)}s;--delay:${-R(0, 5).toFixed(1)}s`;
      sky.appendChild(s);
    }
  }
  function shootingStar() {
    const s = document.createElement('span');
    s.className = 'shooting';
    s.style.left = `${R(0, 60)}%`;
    s.style.top = `${R(0, 35)}%`;
    s.style.setProperty('--angle', `${R(20, 40).toFixed(0)}deg`);
    sky.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
    setTimeout(shootingStar, R(2500, 6500));
  }

  window.addEventListener('pointerdown', (e) => {
    for (let i = 0; i < 5; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = '♥';
      h.style.left = `${e.clientX + R(-15, 15)}px`;
      h.style.top = `${e.clientY + R(-10, 10)}px`;
      h.style.fontSize = `${R(14, 26)}px`;
      h.style.setProperty('--dx', `${R(-40, 40)}px`);
      h.style.animationDelay = `${i * 0.06}s`;
      document.body.appendChild(h);
      h.addEventListener('animationend', () => h.remove());
    }
  });

  defs();
  buildPhrase();
  stars();
  if (!reduce) setTimeout(shootingStar, 1500);

  let last = 0;
  const plant = (list, parent) => list.forEach((f, i) => { last = Math.max(last, flower(parent, f, i)); });

  if (WRAPPED) {
    const bouquet = el('g', null, svg);
    sway(bouquet, 300, 690, 0.9, 8000);
    paperBack(el('g', null, bouquet));
    const sprigsG = el('g', null, bouquet);
    WRAP_SPRIGS.forEach((f, i) => sprig(sprigsG, f, i));
    wrapLeaves(el('g', null, bouquet));
    plant(WRAP, el('g', null, bouquet));
    paperFront(el('g', null, bouquet));
    bow(el('g', null, bouquet));
  } else {
    grass(el('g', null, svg));
    const fernsBack = el('g', null, svg);
    FERNS.forEach((f, i) => fern(fernsBack, f, 200 + i * 120));
    const sprigsG = el('g', null, svg);
    if (TYPE === 'mix') SPRIGS.forEach((f, i) => sprig(sprigsG, f, i));
    plant(TYPE === 'mix' ? MIX : FLOWERS, el('g', null, svg));
  }
  motes(el('g', null, svg));

  setTimeout(() => phrase.classList.add('show'), reduce ? 0 : last + 1200);
})();
