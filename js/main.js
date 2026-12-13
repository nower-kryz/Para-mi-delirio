(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.getElementById('garden');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE_Y = 690;

  const TYPE = ['gerbera', 'lily', 'tulip'].includes(document.body.dataset.flower)
    ? document.body.dataset.flower : 'gerbera';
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

  function flower(parent, f, i) {
    const g = el('g', null, parent);
    const p0 = { x: f.bx, y: BASE_Y };
    const c = { x: f.bx + (f.x - f.bx) * 0.2, y: f.y + (BASE_Y - f.y) * 0.45 };
    const cfg = TYPES[TYPE];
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
    ({ gerbera, lily, tulip })[TYPE](h, bloomAt);

    sway(g, f.bx, BASE_Y, R(1, 1.8), R(5000, 7500));
    return bloomAt;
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

  grass(el('g', null, svg));
  const fernsBack = el('g', null, svg);
  const flowersG = el('g', null, svg);
  motes(el('g', null, svg));

  FERNS.forEach((f, i) => fern(fernsBack, f, 200 + i * 120));
  let last = 0;
  FLOWERS.forEach((f, i) => { last = Math.max(last, flower(flowersG, f, i)); });

  setTimeout(() => phrase.classList.add('show'), reduce ? 0 : last + 1200);
})();
