// 3D eyewear: builds a to-scale model (1 unit = 1 mm) from the same outlines as the drawings,
// or loads product.glb when a scanned model exists. Nothing here runs until a page asks for 3D.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { lensOutline, frontContour, lensCx, SHAPES } from './outline.js';
export { THREE };

const R = 215, bend = x => -(x * x) / (2 * R); // the front wraps around the face
const ACETATE = 4.4;

let tort;
function tortoise() {
  if (tort) return tort;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  g.fillStyle = '#b4601c'; g.fillRect(0, 0, 512, 512);
  const blob = (col, n, a, b) => { for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, w = a + r() * b, h = w * (.35 + r() * .5), t = r() * 3; g.fillStyle = col; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + ox, y + oy, w, h, t, 0, 7); g.fill(); } } };
  g.filter = 'blur(9px)'; blob('#d98a34', 34, 14, 34); blob('#3a1607', 62, 16, 44); g.filter = 'blur(4px)'; blob('#150703', 46, 8, 28); blob('#e2a04a', 14, 3, 10);
  tort = new THREE.CanvasTexture(c); tort.colorSpace = THREE.SRGBColorSpace; tort.wrapS = tort.wrapT = THREE.RepeatWrapping; tort.repeat.set(1 / 62, 1 / 62); tort.anisotropy = 4;
  return tort;
}
const brass = () => new THREE.MeshStandardMaterial({ color: '#d8a748', metalness: 1, roughness: .2 });
function frameMat(c) {
  if (c.kind === 'metal') return new THREE.MeshStandardMaterial({ color: c.c, metalness: 1, roughness: .17 });
  const m = new THREE.MeshPhysicalMaterial({ color: c.kind === 'tortoise' ? '#ffffff' : c.c, roughness: .28, clearcoat: 1, clearcoatRoughness: .05, specularIntensity: .6 });
  if (c.kind === 'tortoise') m.map = tortoise();
  if (c.kind === 'crystal') { m.transparent = true; m.opacity = .58; m.roughness = .08; m.side = THREE.DoubleSide; }
  return m;
}

// closed tube / temple: sweeps a superellipse section along stations {p:[x,y,z], a:angle, w, h}
function sweep(st, M = 22, n = 3.4) {
  const pos = [], uv = [], idx = [], e = 2 / n, sg = (v) => Math.sign(v) * Math.abs(v) ** e;
  st.forEach((s, i) => { for (let j = 0; j <= M; j++) { const t = j / M * Math.PI * 2, X = sg(Math.cos(t)) * s.w / 2, Y = sg(Math.sin(t)) * s.h / 2; pos.push(s.p[0] + X, s.p[1] + Y * Math.cos(s.a), s.p[2] - Y * Math.sin(s.a)); uv.push(s.p[2] + j / M * 14, Y + s.p[1]); } });
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // weld the seam's normals
  const N = g.attributes.normal; for (let i = 0; i < st.length; i++) { const a = i * (M + 1), b = a + M, v = [0, 1, 2].map(k => N.array[a * 3 + k] + N.array[b * 3 + k]), l = Math.hypot(...v) || 1; v.forEach((x, k) => { N.array[a * 3 + k] = N.array[b * 3 + k] = x / l; }); }
  return g;
}
function temple(x0, y0, z0, L, sec) {
  const st = [], K = 56; let y = y0, z = z0, a = 0, prev = 0; const straight = L - 46;
  for (let i = 0; i <= K; i++) {
    const s = i / K * L, u = s / L; a = s < straight ? 0 : Math.min(1, (s - straight) / 24) ** 1.4 * .74;
    const d = s - prev; prev = s; y -= Math.sin(a) * d; z -= Math.cos(a) * d;
    const [w, h] = sec(u), end = Math.min(1, Math.sqrt(Math.max(0, 1 - ((u - .975) / .025) ** 2 * (u > .975)))), start = 1;
    st.push({ p: [x0 + 2.2 * Math.sin(u * 3.1) - 5 * u * u, y, z], a, w: w * end * start + .001, h: h * end + .001 });
  }
  st.unshift({ ...st[0], w: .001, h: .001 });
  return st;
}
class Loop extends THREE.Curve { constructor(P) { super(); this.P = P; } getPoint(t, v = new THREE.Vector3()) { const n = this.P.length, f = (t % 1) * n, i = Math.floor(f), k = f - i, A = this.P[i % n], B = this.P[(i + 1) % n]; return v.set(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); } }

function lensMesh(p, side, inset, zoff) {
  const cx = lensCx(p), O = lensOutline(p, 96, inset), K = 9, pos = [], col = [], idx = [];
  const top = Math.max(...O.map(q => q[1])), bot = Math.min(...O.map(q => q[1]));
  for (let k = 0; k <= K; k++) for (const q of O) { const r = k / K, x = q[0] * r, y = q[1] * r; pos.push(side * (x + cx), y, bend(x + cx) + zoff + 1.6 * (1 - r * r)); const g = (y - bot) / (top - bot); col.push(1, 1, 1, .8 + .2 * Math.min(1, g * 1.25)); }
  for (let k = 0; k < K; k++) for (let i = 0; i < 96; i++) { const a = k * 96 + i, b = k * 96 + (i + 1) % 96, c = a + 96, d = b + 96; side > 0 ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function buildFrame(p, c, tint) {
  const G = new THREE.Group(), mat = frameMat(c), gold = brass(), cx = lensCx(p), add = (g, m, o = 0) => { const h = new THREE.Mesh(g, m); h.renderOrder = o; G.add(h); return h; };
  let hx, hy, zh;
  if (p.mat === 'acetate') {
    const F = frontContour(p), b = 1.1, sh = new THREE.Shape(F.outer.map(q => new THREE.Vector2(...q)));
    for (const s of [1, -1]) { const P = lensOutline(p, 110).map(q => new THREE.Vector2(s * (q[0] + cx), q[1])); if (s > 0) P.reverse(); sh.holes.push(new THREE.Path(P)); }
    let g = new THREE.ExtrudeGeometry(sh, { depth: ACETATE - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 1 });
    const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - ACETATE / 2 + b + bend(q.getX(i)));
    const flat = g.groups[0].count, front = []; for (let i = 0; i < flat; i++) front.push(q.getZ(i) - bend(q.getX(i)) > 0);
    g = toCreasedNormals(g, .7); // then give the two flat faces the exact curve's normals, so reflections glide across them without facets
    const N = g.attributes.normal; for (let i = 0; i < flat; i++) { const k = g.attributes.position.getX(i) / R, l = Math.hypot(k, 1), d = front[i] ? 1 : -1; N.setXYZ(i, d * k / l, 0, d / l); }
    add(g, mat, 1);
    [hx, hy] = F.hinge; zh = bend(hx) - ACETATE / 2 + .6;
    const r0 = 8.2 * Math.min(1.1, .72 + p.rim * .09);
    for (const s of [1, -1]) {
      const st = temple(0, 0, 0, p.temple, u => [3.3 - u * .5, r0 - 3.2 * Math.min(1, u * 1.7) + 2.6 * Math.max(0, (u - .62) / .38)]).map(t => ({ ...t, p: [s * (hx - 1.6 + t.p[0]), hy + t.p[1], zh + t.p[2]] }));
      add(sweep(st), mat, 1).userData.temple = true;
      const pin = new THREE.Mesh(new THREE.CapsuleGeometry(.62, 3, 4, 10), gold); pin.rotation.z = Math.PI / 2; pin.position.set(s * (hx - 3.2), hy, bend(hx - 3) + ACETATE / 2 + .02); pin.scale.z = .5; pin.rotation.y = s * .27; G.add(pin);
      const hg = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4, 7), gold); hg.position.set(s * (hx - 4), hy, zh - 2.6); hg.userData.temple = true; G.add(hg);
    }
  } else {
    const wire = .95;
    for (const s of [1, -1]) {
      const P = lensOutline(p, 120, .3).map(q => [s * (q[0] + cx), q[1], bend(q[0] + cx)]);
      add(new THREE.TubeGeometry(new Loop(P), 180, wire, 10, true), mat, 1);
      hx = cx + p.w / 2 + 4.6; hy = p.h * (SHAPES[p.shape].n > 2.2 ? .27 : .2); zh = bend(hx) - 3;
      const e = P.filter(q => Math.abs(q[0]) > cx).reduce((a, q) => Math.abs(q[1] - hy) < Math.abs(a[1] - hy) ? q : a);
      const ep = new THREE.CatmullRomCurve3([e, [s * (Math.abs(e[0]) + 2.6), hy, e[2] + .5], [s * (hx - .4), hy, zh + 2], [s * hx, hy, zh - 3]].map(v => new THREE.Vector3(...v)));
      add(new THREE.TubeGeometry(ep, 24, 1.25, 10), mat, 1);
      const full = temple(0, 0, 0, p.temple, u => [1.5, 2.1]).map(t => ({ ...t, p: [s * (hx + t.p[0]), hy + t.p[1], zh - 1 + t.p[2]] }));
      add(sweep(full.slice(0, 44), 14, 2.4), mat, 1).userData.temple = true;
      const tip = full.slice(38).map((t, i, A) => { const u = i / (A.length - 1), k = Math.min(1, Math.sqrt(u * 9)) * Math.min(1, Math.sqrt((1 - u) * 9)); return { ...t, w: 3.1 * k + .01, h: (3.6 + u * 2.2) * k + .01 }; });
      add(sweep(tip, 18, 2.6), frameMat({ kind: 'solid', c: '#17120f' }), 1).userData.temple = true;
      // nose pads on their arms
      const nb = p.bridge / 2, pad = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#efe9e0', roughness: .15, transparent: true, opacity: .6, clearcoat: 1 }));
      pad.scale.set(1.3, 6.2, 3.3); pad.position.set(s * (nb - 2.2), -p.h * .12, -7.5); pad.rotation.set(.18, s * .5, s * .28); G.add(pad);
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * (nb + .3), -p.h * .02, -.5], [s * (nb - .4), -p.h * .01, -4.5], [s * (nb - 1.4), -p.h * .1, -7]].map(v => new THREE.Vector3(...v))), 16, .5, 8), mat, 1);
    }
    const y = p.h * .2, near = yy => { let m = 1e9; for (const q of lensOutline(p, 160)) if (Math.abs(q[1] - yy) < 1.2) m = Math.min(m, q[0] + cx); return m; };
    const arch = (yy, up) => { const x = near(yy); return new THREE.CatmullRomCurve3([[-x, yy, bend(x)], [-x * .5, yy + up * .8, 1.4], [0, yy + up, 1.8], [x * .5, yy + up * .8, 1.4], [x, yy, bend(x)]].map(v => new THREE.Vector3(...v))); };
    add(new THREE.TubeGeometry(arch(y, p.shape === 'aviator' ? 1.5 : 4), 40, 1.25, 12), mat, 1);
    if (p.shape === 'aviator') add(new THREE.TubeGeometry(arch(p.h * .4, 0), 40, 1.1, 12), mat, 1);
  }
  const lm = new THREE.MeshBasicMaterial({ color: tint.c, transparent: true, opacity: tint.o, vertexColors: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  // reflections are a separate additive layer, so clear lenses still catch the light
  const gl = new THREE.MeshPhysicalMaterial({ color: '#000', roughness: .04, metalness: 0, specularIntensity: 1, ior: 1.7, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  for (const s of [1, -1]) { const g = lensMesh(p, s, .25, p.mat === 'acetate' ? -.5 : 0); add(g, lm, 2); add(g, gl, 3); }
  G.userData = { p, lens: lm, hinge: [hx, hy, zh], cx };
  return G;
}
export function disposeModel(G) { G.traverse(o => { o.geometry?.dispose(); if (o.material && !o.material.map) o.material.dispose(); }); }

let gltf;
export async function loadModel(p, c, tint) { // a scanned GLB wins; the built model is the fallback
  if (p.glb) try {
    gltf ??= new (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader();
    const s = (await gltf.loadAsync(p.glb)).scene; s.userData = { p, hinge: [70, 8, -10], cx: lensCx(p) };
    s.traverse(o => { if (/lens/i.test(o.name) && o.material) { o.material.color?.set(tint.c); s.userData.lens = o.material; } else if (/frame/i.test(o.name) && o.material && c.kind !== 'tortoise') o.material.color?.set(c.c); });
    return s;
  } catch (e) { console.warn('GLB unavailable, using built model', e); }
  return buildFrame(p, c, tint);
}

// photo-studio lighting: long soft boxes in a dim room
export function studioEnv(renderer) {
  const s = new THREE.Scene(), box = (w, h, x, y, z, i, col = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ color: '#4b4a48', side: THREE.BackSide })));
  box(26, 7, 0, 22, 8, 9); box(5, 26, -24, 4, 10, 7); box(3, 24, 25, 6, 6, 6, '#fff3e2'); box(30, 4, 0, -20, 12, 1.4); box(14, 14, 10, 14, -24, 3.5); box(2, 16, -9, 9, 26, 3.2);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .012).texture; g.dispose(); return t;
}

export class Stage {
  constructor(canvas, { fov = 26, alpha = true, dpr = 2 } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, alpha, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.08; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, dpr));
    this.scene = new THREE.Scene(); this.scene.environment = studioEnv(this.r); this.cam = new THREE.PerspectiveCamera(fov, 1, 2, 3000); this.cam.position.z = 420;
    this.root = new THREE.Group(); this.scene.add(this.root);
    const k = new THREE.DirectionalLight('#fff', 1.6); k.position.set(-120, 260, 220); this.scene.add(k);
    this.canvas = canvas;
  }
  size(w, h) { if (w && h && (w !== this.w || h !== this.h)) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); return true; } }
  async set(p, c, tint) { const id = p.id + c.id + tint.c; if (this.id === id) return; this.id = id; const m = await loadModel(p, c, tint); if (this.id !== id) return disposeModel(m); if (this.model) { this.root.remove(this.model); disposeModel(this.model); } this.model = m; this.root.add(m); }
  render() { this.r.render(this.scene, this.cam); }
  dispose() { if (this.model) disposeModel(this.model); this.scene.environment?.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
}

// catalogue stills: one small off-screen studio renders each frame once, then the browser keeps the picture
let studio; const stills = new Map(); let queue = Promise.resolve();
export const VIEWS = { three: [.12, -.62], face: [0, 0], worn: [0, 0], // worn: front only, arms hidden
  side: [.05, -1.42], back: [.32, 2.55] };
export function still(p, c, tint, view = 'three') {
  const k = p.id + c.id + view; if (stills.has(k)) return stills.get(k);
  const job = queue.then(async () => {
    await new Promise(r => (self.requestIdleCallback || setTimeout)(r, { timeout: 400 }));
    studio ??= new Stage(document.createElement('canvas'), { fov: 20, dpr: 1 }); studio.size(880, 560);
    await studio.set(p, c, tint); const [x, y] = VIEWS[view];
    studio.root.rotation.set(x, y, 0); studio.model.position.z = /face|worn/.test(view) ? 0 : 66; studio.cam.position.set(0, 0, /face|worn/.test(view) ? 470 : view === 'three' ? 640 : 680);
    studio.model.traverse(o => { if (o.userData.temple) o.visible = view !== 'worn'; });
    studio.render();
    return new Promise(r => studio.canvas.toBlob(b => r(URL.createObjectURL(b)), 'image/webp', .9));
  });
  queue = job.catch(() => {}); stills.set(k, job); return job;
}
