// Scene helpers: renderer + loop, camera framing, DOM projection, easing.
import * as THREE from 'three';
import { ORDER, addJob } from './ticker.js';

export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (a, b, x) => { const t = ramp(a, b, x); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One renderer in `host`, resized to it. The loop runs until the frame callback returns false, then sleeps until wake().
export function stage(host, { maxRatio = 2, onLost } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const size = { w: 1, h: 1 };
  const resizers = [];
  const fit = () => {
    const r = host.getBoundingClientRect();
    size.w = Math.max(1, Math.round(r.width));
    size.h = Math.max(1, Math.round(r.height));
    renderer.setSize(size.w, size.h, false);
    resizers.forEach((f) => f(size));
  };

  const pointer = { x: 0, y: 0, inside: false };
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    pointer.inside = true;
  };
  const onLeave = () => { pointer.inside = false; };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  let last = 0, t = 0, cb = null, slow = 0, dead = false;
  const job = addJob((now) => {
    const raw = now - last;
    const dt = Math.max(0, Math.min(0.05, raw / 1000));   // the first frame's timestamp can precede wake()
    last = now;
    t += dt;
    // a device that cannot keep up gets fewer pixels rather than fewer frames
    slow = raw > 26 && raw < 200 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && ratio > 1) {
      slow = 0;
      ratio = Math.max(1, ratio * 0.75);
      renderer.setPixelRatio(ratio);
      fit();
    }
    return cb(t, dt);
  }, ORDER.scene);
  const wake = () => { if (cb && !dead && job.wake()) last = performance.now(); };
  const ro = new ResizeObserver(() => { if (cb) { fit(); wake(); } });

  const lost = (e) => { e.preventDefault(); if (!dead) onLost?.(); };
  renderer.domElement.addEventListener('webglcontextlost', lost);

  return {
    renderer, size, pointer, fit, wake,
    onResize(f) { resizers.push(f); },
    start(f) {
      cb = f;
      ro.observe(host);
      fit();
      wake();
    },
    dispose() {
      dead = true;
      job.remove();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

// Perspective framing: fit a halfW x halfH subject at `target` inside `safe`, seen from `dir`.
export function framePerspective(camera, size, safe, halfW, halfH, target, dir) {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.aspect = size.w / size.h;
  const dH = halfH / (t * (safe.h / size.h));
  const dW = halfW / (t * camera.aspect * (safe.w / size.w));
  const d = Math.max(dH, dW);
  camera.position.copy(target).addScaledVector(dir, d);
  camera.lookAt(target);
  shiftView(camera, size, safe);
  return d;
}


function shiftView(camera, size, safe) {
  const cx = safe.x + safe.w / 2, cy = safe.y + safe.h / 2;
  camera.setViewOffset(size.w, size.h, size.w / 2 - cx, size.h / 2 - cy, size.w, size.h);
  camera.updateProjectionMatrix();
}

// World position -> host pixels. Returns false when behind the camera.
const _v = new THREE.Vector3();
export function toScreen(p, camera, size, out) {
  _v.copy(p).project(camera);
  out.x = (_v.x * 0.5 + 0.5) * size.w;
  out.y = (-_v.y * 0.5 + 0.5) * size.h;
  return _v.z < 1;
}

export function place(el, x, y) {
  el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
}

// Soft round dot, used for sprites and points.
export function dotTexture(inner = 0.0, px = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(px / 2, px / 2, px * inner, px / 2, px / 2, px / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, px, px);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}


export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const m = o.material;
    if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); });
  });
}
