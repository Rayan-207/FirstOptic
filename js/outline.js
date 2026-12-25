// Eyewear geometry in 2D (millimetres), shared by the SVG drawings and the 3D models.
export const SHAPES = {
  square:  { n: 3.6, taper: .07, lift: 1.5, drop: 0 },
  rect:    { n: 4.2, taper: .05, lift: 1, drop: 0 },
  panto:   { n: 2.35, taper: .10, lift: .5, drop: 0, flat: .10 },
  round:   { n: 2, taper: 0, lift: 0, drop: 0 },
  oval:    { n: 2.15, taper: 0, lift: 0, drop: 0 },
  aviator: { n: 2.25, taper: .15, lift: 0, drop: 9, flat: .16 },
  cat:     { n: 2.7, taper: .13, lift: 7, drop: 0, flat: .05 },
  hex:     { sides: 6, n: 2, taper: 0, lift: 0, drop: 0 },
};
const sp = (c, e) => Math.sign(c) * Math.abs(c) ** e;

// right-hand lens (outer side = +x), centred on 0,0
export function lensOutline(p, N = 128, grow = 0) {
  const s = SHAPES[p.shape], a = p.w / 2, b = p.h / 2, pts = [];
  for (let i = 0; i < N; i++) {
    const t = i / N * Math.PI * 2; let x, y;
    if (s.sides) {
      const k = Math.PI / s.sides, m = ((t % (2 * k)) + 2 * k) % (2 * k) - k, r = Math.cos(k) / Math.cos(m) * 1.1;
      x = a * r * Math.cos(t); y = b * r * Math.sin(t);
    } else { x = a * sp(Math.cos(t), 2 / s.n); y = b * sp(Math.sin(t), 2 / s.n); }
    const v = y / b, u = x / a;
    x *= 1 + s.taper * v;
    if (s.flat && v > 0) y -= s.flat * b * v ** 3;
    y += s.lift * Math.max(0, u) ** 2 * (v > 0 ? 1 : .35) * (.4 + .6 * Math.abs(v));
    if (s.drop && v < 0) { x += s.drop * .45 * -v; y -= s.drop * Math.max(0, u) * -v * .5; }
    pts.push([x, y]);
  }
  let out = pts;
  for (let k = 0; k < (s.sides ? 26 : 2); k++) out = out.map((q, i) => { const A = out.at(i - 1), B = out[(i + 1) % N]; return [(A[0] + 2 * q[0] + B[0]) / 4, (A[1] + 2 * q[1] + B[1]) / 4]; });
  if (grow) out = out.map((q, i) => { const A = out.at(i - 1), B = out[(i + 1) % N], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; return [q[0] + dy / l * grow, q[1] - dx / l * grow]; });
  return out;
}
export const lensCx = p => p.bridge / 2 + p.w / 2;

function sdPoly(px, py, P) {
  let d = 1e9, s = 1;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = px - P[i][0], wy = py - P[i][1];
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1))), bx = wx - ex * t, by = wy - ey * t;
    d = Math.min(d, bx * bx + by * by);
    const c1 = py >= P[i][1], c2 = py < P[j][1], c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
const sdSeg = (x, y, ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(wx - ex * t, wy - ey * t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

const cache = new Map();
// Acetate front: both rims, bridge and end pieces fused into one contour by a smooth distance-field union.
export function frontContour(p) {
  const key = [p.shape, p.w, p.h, p.bridge, p.rim].join();
  if (cache.has(key)) return cache.get(key);
  const cx = lensCx(p), L = lensOutline(p, 96).map(q => [q[0] + cx, q[1]]);
  const top = Math.max(...L.map(q => q[1])), out = Math.max(...L.map(q => q[0]));
  const hy = p.h * .29 + SHAPES[p.shape].lift * .75, by = p.h * .2;
  const f = (x, y) => {
    x = Math.abs(x);
    let d = sdPoly(x, y, L) - p.rim * (1 + .22 * Math.max(-1, Math.min(1, y / (p.h / 2))));
    d = smin(d, sdSeg(x, y, 0, by + 1.4, p.bridge / 2 + 1, by) - (1.7 + p.rim * .42), 7);
    return smin(d, sdSeg(x, y, out - 7, hy, out + p.rim + .2, hy) - (1.7 + p.rim * .36), 9);
  };
  const step = 1, X = Math.ceil(out + p.rim + 14), Y = Math.ceil(p.h / 2 + p.rim + 14), nx = 2 * X + 1, ny = 2 * Y + 1, g = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i <= X; i++) { const v = f(i - X, j - Y); g[j * nx + i] = v; g[j * nx + nx - 1 - i] = v; }
  // marching squares → directed segments (inside on the left), then chain into loops
  const next = new Map(), pt = new Map();
  const edge = (i, j, k) => { // k 0:bottom 1:right 2:top 3:left of cell i,j
    const [i0, j0, i1, j1] = k === 0 ? [i, j, i + 1, j] : k === 1 ? [i + 1, j, i + 1, j + 1] : k === 2 ? [i, j + 1, i + 1, j + 1] : [i, j, i, j + 1];
    const id = i0 + '_' + j0 + '_' + (i1 > i0 ? 'h' : 'v');
    if (!pt.has(id)) { const a = g[j0 * nx + i0], b = g[j1 * nx + i1], t = a / (a - b); pt.set(id, [(i0 + (i1 - i0) * t) * step - X, (j0 + (j1 - j0) * t) * step - Y]); }
    return id;
  };
  const T = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]], 11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]] };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (g[j * nx + i] < 0) | (g[j * nx + i + 1] < 0) << 1 | (g[(j + 1) * nx + i + 1] < 0) << 2 | (g[(j + 1) * nx + i] < 0) << 3;
    for (const [a, b] of T[c] || []) next.set(edge(i, j, a), edge(i, j, b));
  }
  let best = [];
  while (next.size) { const start = next.keys().next().value, loop = []; let k = start; while (next.has(k)) { loop.push(pt.get(k)); const n = next.get(k); next.delete(k); k = n; } if (loop.length > best.length) best = loop; }
  for (let k = 0; k < 3; k++) best = best.map((q, i) => { const A = best.at(i - 1), B = best[(i + 1) % best.length]; return [(A[0] + 2 * q[0] + B[0]) / 4, (A[1] + 2 * q[1] + B[1]) / 4]; });
  const r = { outer: resample(best, 220), hinge: [out + p.rim - .4, hy], top, out, bridgeY: by };
  cache.set(key, r); return r;
}
function resample(P, N) {
  const d = [0]; for (let i = 0; i < P.length; i++) { const B = P[(i + 1) % P.length]; d.push(d[i] + Math.hypot(B[0] - P[i][0], B[1] - P[i][1])); }
  const L = d.at(-1), out = []; let k = 0;
  for (let i = 0; i < N; i++) { const t = i / N * L; while (d[k + 1] < t) k++; const A = P[k], B = P[(k + 1) % P.length], u = (t - d[k]) / (d[k + 1] - d[k] || 1); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]); }
  return out;
}
export const halfWidth = p => p.mat === 'acetate' ? Math.max(...frontContour(p).outer.map(q => q[0])) : lensCx(p) + p.w / 2 + 6;

const path = P => 'M' + P.map(q => q[0].toFixed(1) + ' ' + (-q[1]).toFixed(1)).join('L') + 'Z';
// Flat front drawing: shown at once, and kept whenever 3D is unavailable.
export function frameSVG(p, c, tint, label = '') {
  const cx = lensCx(p), R = lensOutline(p).map(q => [q[0] + cx, q[1]]), L = R.map(q => [-q[0], q[1]]), id = 'g' + Math.random().toString(36).slice(2, 8);
  const W = halfWidth(p) + 4, H = p.h / 2 + 12;
  const lens = [R, L].map(q => `<path d="${path(q)}" fill="${tint.c}" fill-opacity="${Math.max(.1, tint.o)}"/><path d="${path(q)}" fill="url(#${id})"/>`).join('');
  let fr;
  if (p.mat === 'acetate') { const o = frontContour(p); fr = `<path fill-rule="evenodd" fill="${c.c}" fill-opacity="${c.kind === 'crystal' ? .6 : 1}" ${c.kind === 'crystal' ? 'stroke="#0003" stroke-width=".5"' : ''} d="${path(o.outer)}${path(R)}${path(L)}"/>`; }
  else { const y = -p.h * .2, b = p.bridge / 2 + 1, e = cx + p.w / 2, s = `fill="none" stroke="${c.sw}" stroke-width="2.2" stroke-linecap="round"`; fr = `<path ${s} d="${path(R)}${path(L)}M${-b} ${y}Q0 ${y - 5} ${b} ${y}M${e - 1} ${y}h6M${1 - e} ${y}h-6${p.shape === 'aviator' ? `M${-b - 5} ${y - 9}H${b + 5}` : ''}"/>`; }
  return `<svg viewBox="${-W} ${-H} ${2 * W} ${2 * H}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${lens}${fr}</svg>`;
}
