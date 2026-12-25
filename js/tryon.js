// Live try-on. Two real face trackers behind one interface:
//   1. MediaPipe Face Landmarker (478 points + head matrix): the main engine on First Optic's own domain.
//   2. clmtrackr (71 points, self-contained): used where the page is not allowed to download MediaPipe's model.
// Every frame is processed on the visitor's device. Nothing is uploaded or stored.
import { Stage, THREE, disposeModel } from './frames3d.js';

// To self-host MediaPipe, copy these files next to the site and change the two paths.
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const CLM = 'https://cdn.jsdelivr.net/npm/clmtrackr@1.1.2/build/clmtrackr.js';

const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

async function mediapipe() {
  const V = await import(MP + '/vision_bundle.mjs'), files = await V.FilesetResolver.forVisionTasks(MP + '/wasm');
  const make = delegate => V.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, outputFacialTransformationMatrixes: true, runningMode: 'VIDEO', numFaces: 1 });
  const fl = await make('GPU').catch(() => make('CPU')); let last = 0;
  return {
    name: 'MediaPipe', settle: 4,
    detect(src, W, H) {
      last = Math.max(last + 1, performance.now()); const r = fl.detectForVideo(src, last), L = r.faceLandmarks?.[0]; if (!L) return null;
      const P = i => [L[i].x * W, L[i].y * H, L[i].z * W], m = new THREE.Matrix4().fromArray(r.facialTransformationMatrixes[0].data), q = new THREE.Quaternion().setFromRotationMatrix(m);
      return { at: mid(mid(P(33), P(133)), mid(P(362), P(263))), pxmm: d3(P(33), P(263)) / 89, q, face: { len: d3(P(10), P(152)), cheek: d3(P(234), P(454)), jaw: d3(P(172), P(397)), fore: d3(P(54), P(284)) } };
    },
    close() { fl.close(); },
  };
}
async function clmtrackr() {
  if (!window.clm) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = CLM; s.onload = ok; s.onerror = no; document.head.append(s); });
  let t; const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); let low = 0;
  return {
    name: 'clmtrackr', settle: 70,
    detect(src, W, H) {
      const k = Math.min(1, 360 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; t?.stop(); g.drawImage(src, 0, 0, w, h); t = new clm.tracker(); t.init(); t.start(c); t.stop(); } // start() only primes the face finder; we step it ourselves
      g.drawImage(src, 0, 0, w, h); let p = null; for (let i = 0, n = t.getScore() ? 3 : 8; i < n; i++) { p = t.track(c); if (!p) return null; }
      const sc = t.getScore(); if (!sc) return null; if (sc < .38) { if (++low > 12) { low = 0; t.reset(); } return null; } low = 0;
      const P = i => [p[i][0] / k, p[i][1] / k], l = P(27), r = P(32), e = mid(l, r), J = [P(1), P(13)], jm = mid(...J), hw = d3(...J) / 2, nose = P(62);
      const roll = -Math.atan2(r[1] - l[1], r[0] - l[0]), cs = Math.cos(roll), sn = -Math.sin(roll), rel = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1]; return [x * cs + y * sn, -x * sn + y * cs]; };
      const yaw = Math.max(-.75, Math.min(.75, Math.atan2(rel(nose, jm)[0], hw * 1.25))), ipd = d3(l, r) / Math.cos(yaw), pitch = Math.max(-.45, Math.min(.5, (rel(nose, e)[1] / ipd - .51) * 1.7));
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'ZYX'));
      return { at: e, pxmm: ipd / 63, q, face: { len: d3(P(7), P(33)) * 1.39, cheek: d3(P(0), P(14)), jaw: d3(P(3), P(11)) * .93, fore: d3(P(0), P(14)) * .9 } };
    },
    close() { t?.stop(); },
  };
}

export function faceShape(f) { // rough category from four proportions; an aid to choosing, not a measurement
  const r = f.len / f.cheek, j = f.jaw / f.cheek, h = f.fore / f.cheek;
  if (r > 1.42) return 'long'; if (j < .72 && h > .82) return 'heart'; if (j > .85) return r < 1.32 ? 'square' : 'oval'; return r < 1.2 ? 'round' : 'oval';
}
export const SUITS = { round: ['square', 'rect', 'cat', 'hex'], square: ['round', 'panto', 'oval', 'aviator'], oval: ['square', 'aviator', 'panto', 'cat'], heart: ['panto', 'round', 'aviator', 'oval'], long: ['square', 'panto', 'aviator', 'round'] };

export class TryOn {
  constructor(box, on) {
    this.box = box; this.on = on; this.canvas = box.querySelector('canvas'); this.video = box.querySelector('video'); this.img = box.querySelector('img');
    this.st = new Stage(this.canvas, { dpr: 1.5 }); this.pivot = this.st.root;
    // invisible head: hides the temples behind the wearer's own face
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ colorWrite: false })); head.scale.set(69, 112, 92); head.position.set(0, -18, -92); head.renderOrder = -1; this.pivot.add(head);
    this.pivot.visible = false; this.faces = [];
  }
  async load() {
    if (this.eng) return; this.on('load');
    this.eng = await mediapipe().catch(e => { console.info('MediaPipe not available here, using the built-in tracker', String(e).slice(0, 80)); return clmtrackr(); });
    if (this.dead) this.eng.close(); this.on('engine', this.eng.name);
  }
  async camera() {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NotSupported' });
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
    if (this.dead) return s.getTracks().forEach(t => t.stop());
    this.stopSource(); this.stream = s; this.video.srcObject = s; await this.video.play(); this.src = this.video; this.live = true; this.box.dataset.src = 'video'; await this.begin();
  }
  async photo(file) {
    this.stopSource(); const u = URL.createObjectURL(file); this.img.src = u; await this.img.decode(); this.url = u; this.src = this.img; this.live = false; this.box.dataset.src = 'img'; await this.begin();
  }
  async begin() { await this.load(); if (this.dead) return; this.smooth = null; this.faces = []; this.n = 0; this.miss = 0; this.on('search'); cancelAnimationFrame(this.raf); this.tick(); }
  setFrame(p, c, t) { return this.st.set(p, c, t).then(() => { if (this.st.model) this.st.model.position.set(0, -3.5, 15); this.dirty = true; if (!this.live) this.st.render(); }); }
  layout() {
    const W = this.live ? this.video.videoWidth : this.img.naturalWidth, H = this.live ? this.video.videoHeight : this.img.naturalHeight; if (!W) return;
    const b = this.box.parentElement, k = (this.live ? Math.max : Math.min)(b.clientWidth / W, b.clientHeight / H), w = Math.round(W * k), h = Math.round(H * k);
    if (this.lw !== w || this.lh !== h) { this.lw = w; this.lh = h; this.box.style.width = w + 'px'; this.box.style.height = h + 'px'; this.st.size(w, h); }
    this.W = W; this.H = H; this.k = k; const f = 1.15 * Math.max(w, h); this.f = f; this.st.cam.fov = 2 * Math.atan(h / 2 / f) * 180 / Math.PI; this.st.cam.near = 20; this.st.cam.far = 4000; this.st.cam.position.set(0, 0, 0); this.st.cam.updateProjectionMatrix();
  }
  place(o) {
    const S = this.smooth ??= { at: [...o.at], pxmm: o.pxmm, q: o.q.clone() }, mv = Math.hypot(o.at[0] - S.at[0], o.at[1] - S.at[1]) / (o.pxmm * 6), a = this.live ? Math.min(.92, .32 + mv) : .5;
    S.at = S.at.map((v, i) => v + (o.at[i] - v) * a); S.pxmm += (o.pxmm - S.pxmm) * a * .6; S.q.slerp(o.q, a * .8);
    const z = this.f / (S.pxmm * this.k); this.pivot.position.set((S.at[0] * this.k - this.lw / 2) / this.f * z, -(S.at[1] * this.k - this.lh / 2) / this.f * z, -z); this.pivot.quaternion.copy(S.q); this.pivot.visible = true;
  }
  tick = () => {
    if (this.dead || !this.src) return; if (document.hidden) { this.raf = requestAnimationFrame(this.tick); return; }
    this.layout(); if (!this.W) { this.raf = requestAnimationFrame(this.tick); return; }
    const fresh = !this.live || this.video.currentTime !== this.vt; this.vt = this.video.currentTime;
    if (fresh) {
      let o = null; try { o = this.eng.detect(this.src, this.W, this.H); } catch (e) { console.warn(e); }
      if (o) { this.place(o); this.miss = 0; if (!this.ok && ++this.n > 2) { this.ok = true; this.on('found'); } this.faces.push(o.face); if (this.faces.length > 40) this.faces.shift(); }
      else if (++this.miss > 14) { this.pivot.visible = false; this.smooth = null; if (this.ok || this.miss === 90) { this.ok = false; this.n = 0; this.on(this.live ? 'search' : 'noface'); } }
      this.st.render();
    }
    this.count = this.live ? 0 : (this.count || 0) + 1;
    if (this.live || this.count < Math.max(24, this.eng.settle) + 100 * !this.ok) this.raf = requestAnimationFrame(this.tick); else { this.count = 0; if (!this.ok) this.on('noface'); }
  };
  shape() { const F = this.faces.slice(-25); if (F.length < 3) return null; const m = {}; for (const k in F[0]) m[k] = F.map(f => f[k]).sort((a, b) => a - b)[F.length >> 1]; return faceShape(m); }
  stopSource() { cancelAnimationFrame(this.raf); this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.src = null; this.ok = false; this.count = 0; if (this.url) URL.revokeObjectURL(this.url); this.url = null; this.pivot.visible = false; }
  dispose() { this.dead = true; this.stopSource(); this.video.srcObject = null; this.eng?.close(); this.st.dispose(); }
}
