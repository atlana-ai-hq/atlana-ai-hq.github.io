// Draws the hero orb as SVG with rings of small orbs that circle it.
// The PNG stays in the page as the fallback (no JS, or reduced motion).
(() => {
  const host = document.getElementById('orb');
  if (!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs = {}, parent) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };

  const C = { x: 440, y: 450 };
  const R = 245;
  // a, b: ellipse radii; tilt in degrees; speed in radians per second.
  const rings = [
    { a: 410, b: 120, tilt: 15, count: 22, size: 19, speed: 0.16 },
    { a: 325, b: 92, tilt: 15, count: 18, size: 13.5, speed: 0.22 },
  ];

  const svg = el('svg', {
    viewBox: '0 0 880 880', width: 880, height: 880, role: 'img',
    'aria-label': 'The Atlana logo: a glass orb circled by rings of smaller orbs',
  });
  const defs = el('defs', {}, svg);

  const orbFill = el('radialGradient', { id: 'o-fill', cx: '38%', cy: '30%', r: '75%' }, defs);
  [['0', '#7d7cff'], ['.45', '#3326e0'], ['.8', '#2416b8'], ['1', '#3d34d6']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, orbFill));
  const orbGlow = el('radialGradient', { id: 'o-glow', cx: '50%', cy: '88%', r: '60%' }, defs);
  [['0', 'rgba(150,150,255,.55)'], ['1', 'rgba(150,150,255,0)']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, orbGlow));
  const bead = el('radialGradient', { id: 'o-bead', cx: '35%', cy: '30%', r: '70%' }, defs);
  [['0', '#fdf3ff'], ['.35', '#e2b8ff'], ['1', '#9a58e6']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, bead));
  const soft = el('filter', { id: 'o-soft', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  el('feGaussianBlur', { stdDeviation: 3 }, soft);

  const back = el('g', {}, svg);
  const orb = el('g', {}, svg);
  const front = el('g', {}, svg);

  // Shading: base color lit from the top left, a core shadow toward the bottom right,
  // light passing through the glass at the bottom, and a soft rim light (no outline).
  const shade = el('radialGradient', { id: 'o-shade', cx: '30%', cy: '25%', r: '95%' }, defs);
  [['0', 'rgba(10,0,60,0)'], ['.55', 'rgba(10,0,60,0)'], ['.85', 'rgba(10,0,60,.45)'], ['1', 'rgba(5,0,40,.7)']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, shade));
  const rim = el('radialGradient', { id: 'o-rim', cx: '50%', cy: '50%', r: '50%' }, defs);
  [['0', 'rgba(200,200,255,0)'], ['.86', 'rgba(200,200,255,0)'], ['.97', 'rgba(205,205,255,.28)'], ['1', 'rgba(205,205,255,0)']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, rim));
  const ground = el('radialGradient', { id: 'o-ground', cx: '50%', cy: '50%', r: '50%' }, defs);
  [['0', 'rgba(8,0,45,.55)'], ['1', 'rgba(8,0,45,0)']]
    .forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, ground));

  el('ellipse', { cx: C.x + 20, cy: C.y + R + 40, rx: R * 0.85, ry: 34, fill: 'url(#o-ground)' }, back);
  el('circle', { cx: C.x, cy: C.y, r: R, fill: 'url(#o-fill)' }, orb);
  el('circle', { cx: C.x, cy: C.y, r: R, fill: 'url(#o-glow)' }, orb);
  el('circle', { cx: C.x, cy: C.y, r: R, fill: 'url(#o-shade)' }, orb);
  el('circle', { cx: C.x, cy: C.y, r: R, fill: 'url(#o-rim)' }, orb);
  const hl = el('g', { fill: '#fff', filter: 'url(#o-soft)' }, orb);
  el('ellipse', { cx: 500, cy: 228, rx: 42, ry: 12, transform: 'rotate(12 500 228)', opacity: .85 }, hl);
  el('ellipse', { cx: 305, cy: 290, rx: 30, ry: 11, transform: 'rotate(-40 305 290)', opacity: .7 }, hl);
  el('rect', { x: 412, y: 352, width: 46, height: 46, rx: 12, opacity: .9 }, hl);
  el('ellipse', { cx: 440, cy: 262, rx: 22, ry: 10, opacity: .8 }, hl);
  el('ellipse', { cx: 595, cy: 320, rx: 22, ry: 30, transform: 'rotate(-30 595 320)', opacity: .55 }, hl);
  el('circle', { cx: 571, cy: 265, r: 8, opacity: .95 }, hl);

  // Each ring: one rotated group behind the orb and one in front, with half the ellipse in each.
  for (const ring of rings) {
    const t = `rotate(${ring.tilt} ${C.x} ${C.y})`;
    ring.back = el('g', { transform: t }, back);
    ring.front = el('g', { transform: t }, front);
    const arc = (sweep) => `M ${C.x - ring.a} ${C.y} A ${ring.a} ${ring.b} 0 0 ${sweep} ${C.x + ring.a} ${C.y}`;
    const line = { fill: 'none', stroke: 'rgba(235,230,255,.35)', 'stroke-width': 2.5 };
    el('path', { d: arc(1), ...line }, ring.back);   // upper half: behind
    el('path', { d: arc(0), ...line }, ring.front);  // lower half: in front
    ring.beads = Array.from({ length: ring.count }, () => el('circle', { fill: 'url(#o-bead)' }));
  }

  const img = host.querySelector('img');
  host.replaceChild(svg, img);

  let start;
  const frame = (now) => {
    start ??= now;
    const s = (now - start) / 1000;
    for (const ring of rings) {
      ring.beads.forEach((b, i) => {
        const a = s * ring.speed + (i / ring.count) * Math.PI * 2;
        const depth = Math.sin(a); // -1 far (top), 1 near (bottom)
        b.setAttribute('cx', (C.x + ring.a * Math.cos(a)).toFixed(1));
        b.setAttribute('cy', (C.y + ring.b * depth).toFixed(1));
        b.setAttribute('r', (ring.size * (0.82 + 0.22 * depth)).toFixed(2));
        const layer = depth > 0 ? ring.front : ring.back;
        if (b.parentNode !== layer) layer.appendChild(b);
      });
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
