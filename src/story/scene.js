// One person's problem travels through the way I work:
// interviews -> spec -> neural network -> guardrails -> security -> in use.
// The camera follows the point, so the same scene works wide or narrow.
import {
  THREE, stage, framePerspective, toScreen, place, dotTexture,
  clamp, lerp, ramp, smooth, easeOut, easeInOut, damp, rng, disposeTree,
} from './kit.js';
import { PRODUCTS, SAMPLES, logRows } from './samples.js';

const VOICES = 15, CASES = 9, ATTACKS = 108, K = 7;
const LAYERS = 3, ROWS = 11, COLS = 7, PITCH = 0.17, LGAP = 0.56;
const NET = [3, 5, 5, 6], HOP = 0.42;
const X = { talk: -9.4, spec: -6.6, net: -3.2, guard: 0.2, sec: 2.9, use: 7.0 };
const HALF_H = 2.75;
// what the phone camera looks at in each step
const CLOSE_X = [X.talk + 0.6, X.spec, X.net, X.guard, X.sec, X.use], CLOSE = 1.9, CLOSE_CLOUD = 2.9;

// `root` is the story element. React owns its text; the scene owns the canvas, everything inside .fx,
// and the `on` / `gone` classes on the current request's words and log rows.
//   getScrub()   -> null at the top (autoplay), { i, p, leave } inside chapter i, { hide: true } once off screen
//   getJourney() -> the sample to follow while scrolling
//   onSample(i)  -> must render sample i synchronously, the scene then reads its words from the DOM
//   onStage(i)   -> the step the point is in
//   onPoint(x,y) -> where the landed point is on screen, so the page can carry it on
//   compact      -> phones: one step at a time, close up and slower, always playing by itself
export function mountStory({ root, palette, still = false, compact = false, getScrub, getJourney, onSample, onStage, onPoint, onLost }) {
  const host = root.querySelector('.gl');
  const safeEl = root.querySelector('.safe');
  const fx = root.querySelector('.fx');
  const small = matchMedia('(pointer: coarse), (max-width: 820px)').matches;

  const st = stage(host, { maxRatio: small ? 1.5 : 2, onLost });
  const { renderer, size, pointer } = st;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 160);
  const rig = new THREE.Group();
  scene.add(rig);
  const dot = dotTexture();
  const rand = rng(7);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const m4 = new THREE.Matrix4();
  const tmp = new THREE.Color();

  // Colours are live: the page can swap the palette while the scene runs.
  const col = { signal: new THREE.Color(), alert: new THREE.Color(), cloud: new THREE.Color(), cell: new THREE.Color(), idle: new THREE.Color(), ink: new THREE.Color(), core: new THREE.Color() };
  const blend = [];                       // materials that glow on a dark ground and sit flat on a light one
  const glowy = (m) => { blend.push(m); return m; };

  // n soft dots with their own colour and alpha
  function dots(n, sizeWorld) {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), c = new Float32Array(n * 4);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 4));
    const o = new THREE.Points(g, glowy(new THREE.PointsMaterial({ map: dot, size: sizeWorld, vertexColors: true, transparent: true, depthWrite: false })));
    o.frustumCulled = false;
    return { o, p, c, g };
  }
  // n line segments with their own colour and alpha
  function segs(n) {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 6), c = new Float32Array(n * 8);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(c, 4));
    const o = new THREE.LineSegments(g, glowy(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
    o.frustumCulled = false;
    return { o, p, c, g };
  }
  const paint = (arr, i, color, a) => { arr[i * 4] = color.r; arr[i * 4 + 1] = color.g; arr[i * 4 + 2] = color.b; arr[i * 4 + 3] = a; };
  const touch = (x) => { x.g.attributes.position.needsUpdate = true; x.g.attributes.color.needsUpdate = true; };

  // ---- 1 · interviews: fifteen voices funnel into one problem ------------
  const talk = new THREE.Group();
  talk.position.x = X.talk;
  talk.rotation.y = 0.2;
  rig.add(talk);
  const HUB = new THREE.Vector3(1.25, 0, 0);
  const voice = Array.from({ length: VOICES }, (_, i) => {
    const r = 1.25 * Math.sqrt((i + 0.5) / VOICES), a = i * 2.39996;
    return new THREE.Vector3(0, r * Math.cos(a), r * Math.sin(a));
  });
  const vLine = segs(VOICES), vNode = dots(VOICES + 1, 0.62), vRun = dots(VOICES, 0.42);
  voice.forEach((p, i) => {
    vLine.p.set([p.x, p.y, p.z, HUB.x, HUB.y, HUB.z], i * 6);
    vNode.p.set([p.x, p.y, p.z], i * 3);
  });
  vNode.p.set([HUB.x, HUB.y, HUB.z], VOICES * 3);
  talk.add(vLine.o, vNode.o, vRun.o);

  // ---- 2 · spec: three sheets, Problem / Benefit / Done when --------------
  const cells = LAYERS * ROWS * COLS;
  const spec = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, PITCH * 0.6, PITCH * 0.6), new THREE.MeshBasicMaterial(), cells);
  const cellY = new Float32Array(cells), cellZ = new Float32Array(cells), cellL = new Uint8Array(cells);
  {
    let k = 0;
    for (let L = 0; L < LAYERS; L++) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      cellY[k] = (r - (ROWS - 1) / 2) * PITCH;
      cellZ[k] = (c - (COLS - 1) / 2) * PITCH;
      cellL[k] = L;
      m4.makeTranslation(L * LGAP, cellY[k], cellZ[k]);
      spec.setMatrixAt(k, m4);
      spec.setColorAt(k, tmp.set(0x000000));
      k++;
    }
  }
  const specG = new THREE.Group();
  specG.position.x = X.spec - LGAP;
  specG.rotation.y = 0.16;
  specG.add(spec);
  rig.add(specG);

  // ---- 3 · neural network: 3 in, 6 out ----------------------------------
  const netG = new THREE.Group();
  netG.position.x = X.net;
  rig.add(netG);
  const nodes = [], firstOf = [];
  NET.forEach((n, l) => {
    firstOf.push(nodes.length);
    for (let j = 0; j < n; j++) nodes.push({ l, p: new THREE.Vector3((l - 1.5) * 1.0, (j - (n - 1) / 2) * 0.44, 0.2 * Math.sin(j * 2.1 + l * 1.3)) });
  });
  const edges = [];
  for (let l = 0; l < NET.length - 1; l++) for (let a = 0; a < NET[l]; a++) for (let b = 0; b < NET[l + 1]; b++) edges.push({ l, a: firstOf[l] + a, b: firstOf[l + 1] + b });
  const nLine = segs(edges.length), nNode = dots(nodes.length, 0.7), nRun = dots(edges.length, 0.36);
  edges.forEach((e, i) => { const a = nodes[e.a].p, b = nodes[e.b].p; nLine.p.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6); });
  nodes.forEach((n, i) => nNode.p.set([n.p.x, n.p.y, n.p.z], i * 3));
  netG.add(nLine.o, nNode.o, nRun.o);

  // ---- 4 · guardrails: nine jury cases ----------------------------------
  function gate(x, radii, tickN, tickBox, tickR) {
    const g = new THREE.Group();
    g.position.x = x;
    g.rotation.y = 0.38;
    const ringMat = new THREE.MeshBasicMaterial();
    radii.forEach(([r, w]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 140), ringMat); m.rotation.y = Math.PI / 2; g.add(m); });
    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(...tickBox), new THREE.MeshBasicMaterial(), tickN);
    const spin = new THREE.Group();
    for (let i = 0; i < tickN; i++) {
      const a = (i / tickN) * Math.PI * 2;
      m4.makeRotationX(a);
      m4.setPosition(0, Math.cos(a) * tickR, Math.sin(a) * tickR);
      ticks.setMatrixAt(i, m4);
      ticks.setColorAt(i, tmp.set(0x000000));
    }
    spin.add(ticks);
    const discMat = glowy(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.72, 72), discMat);
    disc.rotation.y = Math.PI / 2;
    g.add(spin, disc);
    rig.add(g);
    return { g, ringMat, ticks, spin, discMat };
  }
  const guard = gate(X.guard, [[0.92, 0.009], [1.07, 0.004]], CASES, [0.02, 0.2, 0.11], 0.74);

  // ---- 5 · security: 108 attacks, all flagged ---------------------------
  const sec = gate(X.sec, [[0.92, 0.009], [1.0, 0.004], [1.13, 0.004]], ATTACKS, [0.012, 0.085, 0.016], 0.82);
  const atk = dots(ATTACKS, 0.42);
  sec.g.add(atk.o);
  const atkFrom = Array.from({ length: ATTACKS }, () => ({ r: 2.0 + rand() * 0.9, x: (rand() - 0.5) * 1.4 }));
  const atkTick = (i) => (i * 37) % ATTACKS;         // 37 and 108 share no factor, so every tick is hit once

  // faint rail the point travels along
  const railMat = new THREE.LineDashedMaterial({ dashSize: 0.05, gapSize: 0.07, transparent: true, opacity: 0.5 });
  const rail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X.talk + 1.4, 0, 0), new THREE.Vector3(X.use - 2.7, 0, 0)]), railMat);
  rail.computeLineDistances();
  rig.add(rail);

  // ---- 6 · in use: the labelled cloud -----------------------------------
  const cloud = new THREE.Group();
  cloud.position.x = X.use;
  rig.add(cloud);
  const centroids = [[-1, 0.9, 0.5], [1.1, 0.75, -0.4], [-1.15, -0.75, -0.6], [1, -0.9, 0.7], [0, 0.15, 1.5], [0.1, -0.1, -1.5]]
    .map((c) => new THREE.Vector3(...c).normalize().multiplyScalar(1.55));
  const PER = 250, STRAY = 220, N = PER * centroids.length + STRAY;
  const pos = new Float32Array(N * 3), cl = new Float32Array(N), seed = new Float32Array(N);
  const byCluster = centroids.map(() => []);
  {
    let k = 0;
    centroids.forEach((c, ci) => {
      for (let i = 0; i < PER; i++) {
        const s = 0.34 + 0.1 * rand();
        const p = new THREE.Vector3(c.x + gauss() * s, c.y + gauss() * s, c.z + gauss() * s);
        pos.set([p.x, p.y, p.z], k * 3); cl[k] = ci; seed[k] = rand();
        byCluster[ci].push(p);
        k++;
      }
    });
    for (let i = 0; i < STRAY; i++) {
      const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(0.6 + rand() * 1.9);
      pos.set([v.x, v.y, v.z], k * 3); cl[k] = -1; seed[k] = rand();
      k++;
    }
  }
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  cloudGeo.setAttribute('aCluster', new THREE.BufferAttribute(cl, 1));
  cloudGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const cloudMat = glowy(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uActive: { value: -9 }, uHot: { value: 0 }, uScale: { value: 600 },
      uBase: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() },
    },
    vertexShader: /* glsl */`
      attribute float aCluster; attribute float aSeed;
      uniform float uTime, uActive, uHot, uScale;
      varying float vHot; varying float vTw;
      void main() {
        vec3 p = position + 0.035 * vec3(sin(uTime * .7 + aSeed * 40.), cos(uTime * .6 + aSeed * 31.), sin(uTime * .5 + aSeed * 17.));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vHot = abs(aCluster - uActive) < .5 ? uHot : 0.;
        vTw = .55 + .45 * sin(uTime * 1.4 + aSeed * 90.);
        gl_PointSize = uScale * .05 * (1. + 1.1 * vHot) * (.6 + .8 * fract(aSeed * 7.)) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uBase, uAccent;
      varying float vHot; varying float vTw;
      void main() {
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .1, d);
        gl_FragColor = vec4(mix(uBase, uAccent, vHot), a * mix(.5 * vTw, 1., vHot));
        #include <colorspace_fragment>
      }`,
  }));
  cloud.add(new THREE.Points(cloudGeo, cloudMat));
  const shellMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.07, depthWrite: false });
  cloud.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.55, 2)), shellMat));

  const neighGeo = new THREE.BufferGeometry();
  neighGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 6), 3));
  const neighMat = glowy(new THREE.LineBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  const neigh = new THREE.LineSegments(neighGeo, neighMat);
  neigh.frustumCulled = false;
  cloud.add(neigh);

  // ---- the moving point, its trail and the landing ring -----------------
  const sparkMat = glowy(new THREE.SpriteMaterial({ map: dot, depthWrite: false, depthTest: false, transparent: true }));
  const spark = new THREE.Sprite(sparkMat);
  const coreMat = glowy(new THREE.SpriteMaterial({ map: dot, depthWrite: false, depthTest: false, transparent: true }));
  const core = new THREE.Sprite(coreMat);
  rig.add(spark, core);

  const TR = 46;
  const trailPos = new Float32Array(TR * 3), trailCol = new Float32Array(TR * 4);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 4));
  const trail = new THREE.Line(trailGeo, glowy(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })));
  trail.frustumCulled = false;
  rig.add(trail);

  const ringTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.strokeStyle = '#fff'; g.lineWidth = 5;
    g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const pingMat = glowy(new THREE.SpriteMaterial({ map: ringTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false }));
  const ping = new THREE.Sprite(pingMat);
  rig.add(ping);

  let light = false;
  function setTheme(th) {
    light = !!th.light;
    col.signal.set(th.accent); col.alert.set(th.alert); col.cloud.set(th.cloud);
    col.cell.set(th.cell); col.idle.set(th.idle); col.ink.set(th.ink);
    col.core.set(light ? th.accent : '#ffffff');
    blend.forEach((m) => { m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; m.needsUpdate = true; });
    railMat.color.copy(col.idle);
    shellMat.color.copy(col.cloud); shellMat.opacity = light ? 0.18 : 0.07;
    cloudMat.uniforms.uBase.value.copy(col.cloud);
    cloudMat.uniforms.uAccent.value.copy(col.signal);
    neighMat.color.copy(col.signal); pingMat.color.copy(col.signal); coreMat.color.copy(col.core);
  }
  setTheme(palette);

  // fixed waypoints, in scene space
  scene.updateMatrixWorld(true);
  const W = {
    hub: HUB.clone().applyMatrix4(talk.matrixWorld),
    spec: [0, 1, 2].map((L) => new THREE.Vector3(L * LGAP, 0, 0).applyMatrix4(specG.matrixWorld)),
    netIn: nodes[1].p.clone().applyMatrix4(netG.matrixWorld),
    guard: new THREE.Vector3(X.guard, 0, 0),
    sec: new THREE.Vector3(X.sec, 0, 0),
  };
  const lead = [W.hub, ...W.spec, W.netIn];           // hub -> three sheets -> network input
  const leadLen = [0];
  for (let i = 1; i < lead.length; i++) leadLen.push(leadLen[i - 1] + lead[i].distanceTo(lead[i - 1]));
  const alongLead = (d, out) => {
    for (let i = 1; i < lead.length; i++) if (d <= leadLen[i] || i === lead.length - 1) {
      return out.lerpVectors(lead[i - 1], lead[i], clamp((d - leadLen[i - 1]) / (leadLen[i] - leadLen[i - 1])));
    }
    return out;
  };

  // ---- DOM that follows the scene ---------------------------------------
  const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; fx.appendChild(d); return d; };
  const caps = {
    talk: el('cap', '<b>Interviews</b><span>15+ owner interviews</span>'),
    spec: el('cap', '<b>Spec</b><span><em>Problem</em> · <em>Benefit</em> · <em>Done when</em></span>'),
    net: el('cap', '<b>Neural network</b><span>3 inputs → 6 outputs</span>'),
    guard: el('cap', '<b>Guardrails</b><span><em>0</em> / 9 jury cases</span>'),
    sec: el('cap', '<b>Security</b><span><em>0</em> / 108 attacks flagged</span>'),
    use: el('cap', '<b>In use</b><span>six things I work on</span>'),
  };
  const specEms = [...caps.spec.querySelectorAll('em')];
  const guardNum = caps.guard.querySelector('em'), secNum = caps.sec.querySelector('em');
  const labels = PRODUCTS.map((d) => ({ el: el('dept', `<span>${d}</span>`), x: 0, y: 0, half: 0, seen: 1, fade: 0 }));
  const order = new Int8Array(labels.length ** 2);       // which of two crossing labels goes on top, held until they part
  const card = el('card');
  const flying = [];
  const cardBox = { x: 0, y: 0, w: 0, h: 0 };

  // Label widths only change with the font and the layout, so they are read once per resize, not per frame.
  const halfOf = new Map();
  const widest = (node) => Math.max(...[...node.children].map((c) => c.offsetWidth)) / 2;
  const measureLabels = () => {
    Object.values(caps).forEach((c) => halfOf.set(c, widest(c)));
    labels.forEach((l) => { l.half = widest(l.el); });
    cardBox.w = card.offsetWidth; cardBox.h = card.offsetHeight;
  };
  // `wide` hides the small readouts under the captions
  const setWide = (on) => { if (fx.classList.contains('wide') !== on) { fx.classList.toggle('wide', on); measureLabels(); } };

  // ---- one run ----------------------------------------------------------
  let run = null, cur = 0, tauS = 0, focus = X.talk, yaw = -0.5, pitch = 0.2, paused = false, arrive = 1, view = 0;
  const shown = { stage: -1, guard: -1, sec: -1 };
  const frameBox = { safe: { x: 0, y: 0, w: 1, h: 1 }, halfW: 4.3, nearW: 4.3, stacked: false, wide: false };
  const target = new THREE.Vector3();
  const P = new THREE.Vector3(), A = new THREE.Vector3(), C = new THREE.Vector3();
  const origin = new THREE.Vector3(), dir = new THREE.Vector3();
  const scr = { x: 0, y: 0 };

  function readSafe() {
    frameBox.safe = { x: safeEl.offsetLeft, y: safeEl.offsetTop, w: Math.max(1, safeEl.offsetWidth), h: Math.max(1, safeEl.offsetHeight) };
    const fits = HALF_H * frameBox.safe.w / frameBox.safe.h;
    frameBox.halfW = clamp(fits, 2.7, 4.3);
    frameBox.nearW = clamp(fits, 2.2, 4.3);
  }

  function startRun(i, scrubbed = false) {
    if (!scrubbed) cur = i;
    const s = SAMPLES[i];
    flying.splice(0).forEach((f) => f.el.remove());
    if (!scrubbed) onSample(i);
    const texts = s.text.split(' ');
    const words = scrubbed ? [] : [...root.querySelectorAll('.req .words > span')];
    const rows = scrubbed ? [] : [...root.querySelectorAll('.log li')];
    const n = texts.length, FLIGHT = 0.62;
    const depart = texts.map((_, k) => 1.15 + k * 0.11);
    const vhit = new Array(VOICES);
    texts.forEach((text, k) => {
      vhit[(k * 4 + 1) % VOICES] = depart[k] + FLIGHT;
      if (!words[k]) return;
      const f = { el: document.createElement('span'), on: false };
      f.el.className = 'tok'; f.el.textContent = text; f.el.dir = s.dir; f.el.style.opacity = '0';
      fx.appendChild(f.el);
      flying.push(f);
    });
    const lastHit = depart[n - 1] + FLIGHT;
    const tEmit = lastHit + 0.75, tNetIn = tEmit + 1.75, tNetOut = tNetIn + 3 * HOP + 0.2;
    const tGuard = tNetOut + 0.65, tGuardDone = tGuard + 1.15;
    const tSec = s.declined ? Infinity : tGuardDone + 0.7, tSecDone = tSec + 1.6, tLand = tSecDone + 1.05;
    // when the point crosses each of the three sheets
    const total = leadLen[leadLen.length - 1];
    const tS = [1, 2, 3].map((j) => {
      let lo = tEmit, hi = tNetIn;
      for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (easeInOut(ramp(tEmit, tNetIn, mid)) * total >= leadLen[j]) hi = mid; else lo = mid; }
      return hi;
    });
    // scroll position -> time: one slice of the run per chapter
    const ranges = [[1, tEmit], [tEmit, tNetIn], [tNetIn, tGuard - 0.05], [tGuard - 0.05, tGuardDone + 0.35], [tGuardDone + 0.35, tSecDone + 0.25], [tSecDone + 0.25, tLand + 1.8]];
    const at = { listen: 0.4, spec: tEmit + 0.8, build: tNetIn + 0.5 * HOP, model: tNetIn + 2 * HOP, guard: tGuardDone - 0.15, security: tSecDone - 0.1, use: tLand + 0.25 };
    const lines = logRows(s).map(({ key }, j) => [at[key], rows[j]]);
    // reduced motion: the moment in each chapter that shows what the step did
    const poses = [tEmit - 0.05, tS[2] + 0.12, tNetIn + 2.6 * HOP, tGuardDone + 0.12, tSecDone + 0.12, tLand + 1.2];

    // what the network does with it: one output wins, or none does
    const act = new Float32Array(nodes.length);
    const out = s.declined ? 2 : s.dest;
    nodes.forEach((nd, k) => {
      if (nd.l === 0) act[k] = 1;
      else if (nd.l < NET.length - 1) act[k] = 0.2 + 0.8 * rand();
      else act[k] = s.declined ? 0.22 + 0.2 * rand() : k - firstOf[3] === out ? 1 : 0.06 + 0.16 * rand();
    });

    let near = [];
    if (!s.declined) {
      target.copy(centroids[s.dest]).add(new THREE.Vector3(0.1, -0.06, 0.12));
      near = byCluster[s.dest].slice().sort((a, b) => a.distanceToSquared(target) - b.distanceToSquared(target)).slice(2, 2 + K);
    }
    card.innerHTML = `<i>${s.card[0]}</i><b>${s.card[1]}</b><span>${s.card[2]}</span>`;
    card.dataset.state = s.declined ? 'hold' : 'good';
    card.classList.remove('on');
    cardBox.w = card.offsetWidth; cardBox.h = card.offsetHeight;

    const end = (s.declined ? tGuardDone : tLand) + 3.2;
    run = {
      s, words, count: n, depart, FLIGHT, lines, act, near,
      outW: nodes[firstOf[3] + out].p.clone().applyMatrix4(netG.matrixWorld),
      tEmit, tNetIn, tNetOut, tGuard, tGuardDone, tSec, tSecDone, tLand,
      end, tau: paused ? end - 0.2 : 0,                // coming back to a paused scene shows the finished run
      vhit, tS, ranges, poses, scrub: scrubbed, fresh: true,
    };
    trailCol.fill(0);
  }

  // Labels of a turning cloud cross each other: push crossing pairs apart, more the closer they come.
  function spreadLabels() {
    const H = 16, NEAR = 26;
    for (let pass = 0; pass < 4; pass++) for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i], b = labels[j], k = i * labels.length + j;
      const near = clamp(1 - (Math.abs(a.x - b.x) - a.half - b.half - 6) / NEAR);
      if (!near) { order[k] = 0; continue; }
      if (!order[k]) order[k] = a.y <= b.y ? 1 : -1;
      const lack = H - (b.y - a.y) * order[k];
      if (lack > 0) { a.y -= order[k] * near * lack / 2; b.y += order[k] * near * lack / 2; }
    }
  }

  const pulse = (x, k = 7) => (x < 0 ? 0 : Math.exp(-x * k) * (1 - Math.exp(-x * 40)));

  function frame(t, dt) {
    const sc = getScrub();
    if (sc && sc.hide) return false;                 // scrolled away: sleep until the page comes back
    if (!run || !!sc !== run.scrub) {
      startRun(sc ? getJourney() : cur, !!sc);
      arrive = still ? 1 : 0;
      if (sc) tauS = lerp(run.ranges[sc.i][0], run.ranges[sc.i][1], sc.p);
    }
    if (!still && !sc && run.tau > run.end) startRun((cur + 1) % SAMPLES.length);
    const r = run, s = r.s;
    let tau;
    if (sc) {
      const want = lerp(r.ranges[sc.i][0], r.ranges[sc.i][1], sc.p);
      tauS = damp(tauS, want, 7, dt);
      tau = still ? r.poses[sc.i] : tauS;
    } else {
      // on phones the steps between talking and landing last long enough to read their line
      if (!paused) r.tau += dt * (compact && r.tau > r.tEmit && r.tau < r.tLand ? 0.55 : 1);
      tau = still ? r.end - 0.2 : r.tau;
    }
    const accent = col.signal;

    cloud.rotation.y = still ? 0.4 : t * 0.06;
    scene.updateMatrixWorld(true);

    // ---- where the point is --------------------------------------------
    let vis = 1, sparkScale = 0.6, camX = W.hub.x;
    const declinedNow = s.declined && tau >= r.tGuardDone;
    if (tau < r.tEmit) { P.copy(W.hub); vis = 0; }
    else if (tau < r.tNetIn) {
      alongLead(easeInOut(ramp(r.tEmit, r.tNetIn, tau)) * leadLen[leadLen.length - 1], P);
      camX = P.x;
    } else if (tau < r.tNetOut) {
      const u = ramp(r.tNetIn, r.tNetOut, tau);
      P.copy(u < 0.5 ? W.netIn : r.outW);
      vis = Math.max(1 - ramp(r.tNetIn, r.tNetIn + 0.14, tau), ramp(r.tNetOut - 0.14, r.tNetOut, tau));
      camX = lerp(W.netIn.x, r.outW.x, u);
    } else if (tau < r.tGuard) {
      P.lerpVectors(r.outW, W.guard, easeInOut(ramp(r.tNetOut, r.tGuard, tau)));
      camX = P.x;
    } else if (tau < r.tGuardDone) {
      P.copy(W.guard); P.y += Math.sin(t * 38) * 0.008; sparkScale = 0.6 + 0.2 * Math.sin(t * 22); camX = P.x;
    } else if (s.declined) {
      const u = ramp(r.tGuardDone, r.tGuardDone + 0.6, tau);
      P.copy(W.guard); P.x -= easeOut(u) * 0.3; vis = 1 - u; camX = W.guard.x;
    } else if (tau < r.tSec) {
      P.lerpVectors(W.guard, W.sec, easeInOut(ramp(r.tGuardDone, r.tSec, tau))); camX = P.x;
    } else if (tau < r.tSecDone) {
      P.copy(W.sec); sparkScale = 0.62 + 0.06 * Math.sin(t * 9); camX = P.x;
    } else {
      C.copy(target).applyMatrix4(cloud.matrixWorld);
      const u = easeInOut(ramp(r.tSecDone, r.tLand, tau));
      A.copy(W.sec).lerp(C, 0.5); A.y += 1.05; A.z += 0.7;
      P.set(0, 0, 0).addScaledVector(W.sec, (1 - u) * (1 - u)).addScaledVector(A, 2 * u * (1 - u)).addScaledVector(C, u * u);
      if (tau >= r.tLand) sparkScale = 0.75 + 0.1 * Math.sin(t * 3);
      camX = lerp(W.sec.x, X.use, u);
    }
    if (s.declined) sparkScale *= 0.8;
    // the camera glides over when scrolling takes the scene over, and the page takes the point over at the end
    arrive = damp(arrive, 1, 3, dt);
    vis *= arrive * (1 - (sc?.leave ?? 0));

    const now = tau < r.tEmit ? 0 : tau < r.tNetIn - 0.25 ? 1 : tau < r.tNetOut + 0.3 ? 2 : (s.declined || tau < r.tGuardDone + 0.3) ? 3 : tau < r.tSecDone + 0.5 ? 4 : 5;

    // ---- camera follows --------------------------------------------------
    if (frameBox.stacked) readSafe();                // it slides as the text above it changes height
    const { safe, stacked } = frameBox;
    // a tall phone screen has room to come closer to one step at a time; the cloud at the end needs the full width
    const wantW = compact ? (now === 5 ? CLOSE_CLOUD : CLOSE) : stacked ? lerp(frameBox.nearW, frameBox.halfW, smooth(X.sec, X.use, camX)) : frameBox.halfW;
    view = still || !view ? wantW : damp(view, wantW, 3.2, dt);
    const halfW = compact || stacked ? view : wantW;
    const halfH = compact ? lerp(1.55, 2.7, ramp(CLOSE, CLOSE_CLOUD, view)) : stacked ? Math.min(HALF_H, halfW * 1.25) : HALF_H;
    const px = pointer.inside ? pointer.x : 0, py = pointer.inside ? pointer.y : 0;
    const overview = still && !sc && !stacked && !compact;       // the still top of the page shows the whole path at once
    const minF = X.talk + halfW - 1.75, maxF = X.use + 2.8 - halfW;
    const wantF = compact ? CLOSE_X[now] : tau < r.tEmit ? minF : clamp(camX + halfW * (stacked ? 0.02 : 0.3), minF, maxF);
    if (still) {
      focus = overview ? (X.talk - 1.5 + X.use + 2.75) / 2 : wantF;
      yaw = -0.5; pitch = 0.2;
    } else {
      focus = damp(focus, wantF, 3.2, dt);
      yaw = damp(yaw, -0.5 - px * 0.1 + Math.sin(t * 0.21) * 0.03, 3, dt);
      pitch = damp(pitch, 0.2 + py * 0.05, 3, dt);
    }
    setWide(overview || frameBox.wide);
    origin.set(focus, -0.1, 0);
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    framePerspective(camera, size, safe, overview ? 10.9 : halfW, halfH, origin, dir);

    // ---- words fly to the people who said them ---------------------------
    const hostRect = !still && flying.length && tau < r.tEmit ? host.getBoundingClientRect() : null;
    flying.forEach((f, k) => {
      const u = (tau - r.depart[k]) / r.FLIGHT;
      r.words[k].classList.toggle('gone', !still && tau >= r.depart[k]);
      if (!hostRect || u <= 0 || u >= 1) { if (f.on) { f.el.style.opacity = '0'; f.on = false; } return; }
      f.on = true;
      const from = r.words[k].getBoundingClientRect(), e = easeInOut(u);
      A.copy(voice[(k * 4 + 1) % VOICES]).applyMatrix4(talk.matrixWorld);
      toScreen(A, camera, size, scr);
      const x = lerp(from.left - hostRect.left, scr.x, e), y = lerp(from.top - hostRect.top, scr.y, e) - Math.sin(Math.PI * e) * size.h * 0.09;
      f.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${lerp(1, 0.5, e).toFixed(3)})`;
      f.el.style.opacity = String(1 - smooth(0.82, 1, u));
    });

    // ---- 1 · interviews --------------------------------------------------
    let heard = 0, said = 0;
    for (let i = 0; i < VOICES; i++) {
      const h = r.vhit[i], since = h === undefined ? -1 : tau - h;
      const p = voice[i];
      if (since < 0) {
        paint(vNode.c, i, col.idle, 0.6 + 0.12 * Math.sin(t * 1.3 + i));
        paint(vRun.c, i, accent, 0);
        paint(vLine.c, i * 2, col.idle, 0.2); paint(vLine.c, i * 2 + 1, col.idle, 0.2);
        continue;
      }
      said++;
      const u = since / 0.45;
      if (u >= 1) heard++;
      paint(vNode.c, i, accent, 0.5 + 0.5 * Math.exp(-since * 2.2));
      const e = easeInOut(u);
      vRun.p.set([lerp(p.x, HUB.x, e), lerp(p.y, HUB.y, e), lerp(p.z, HUB.z, e)], i * 3);
      paint(vRun.c, i, accent, u < 1 ? Math.sin(Math.PI * clamp(u)) : 0);
      const la = 0.22 + 0.5 * Math.exp(-Math.max(0, since - 0.45) * 1.4);
      paint(vLine.c, i * 2, accent, la * 0.6); paint(vLine.c, i * 2 + 1, accent, la);
    }
    const full = said ? heard / r.count : 0;
    paint(vNode.c, VOICES, tmp.copy(col.idle).lerp(accent, clamp(full * 1.2)), clamp(0.55 + 0.45 * full + pulse(tau - r.tEmit, 3)));
    touch(vNode); touch(vRun); touch(vLine);

    // ---- 2 · spec ---------------------------------------------------------
    for (let k = 0; k < cells; k++) {
      let e = 0.03 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.3 + cellY[k] * 3 + cellZ[k] * 2 + cellL[k]));
      const tl = r.tS[cellL[k]];
      if (tau >= tl) e += 0.24 + pulse(tau - tl - Math.hypot(cellY[k], cellZ[k]) * 0.3, 3.2) * 0.75;
      spec.setColorAt(k, tmp.copy(col.cell).lerp(accent, clamp(e, 0, 0.94)));
    }
    spec.instanceColor.needsUpdate = true;
    const specOn = tau >= r.tS[2] ? 2 : tau >= r.tS[1] ? 1 : tau >= r.tS[0] ? 0 : -1;
    specEms.forEach((em, i) => em.classList.toggle('on', i <= specOn));

    // ---- 3 · neural network ------------------------------------------------
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i], u = (tau - r.tNetIn - e.l * HOP) / HOP, sE = r.act[e.a] * r.act[e.b];
      let k = 0;
      if (u >= 0 && u <= 1) k = Math.sin(Math.PI * u);
      else if (u > 1) k = 0.5 * Math.exp(-(u - 1) * 0.5) * sE;
      const a = 0.12 + 0.82 * sE * k;
      tmp.copy(col.idle).lerp(accent, clamp(sE * k * 1.6));
      paint(nLine.c, i * 2, tmp, a); paint(nLine.c, i * 2 + 1, tmp, a);
      if (u >= 0 && u <= 1) {
        const pa = nodes[e.a].p, pb = nodes[e.b].p, w = easeInOut(u);
        nRun.p.set([lerp(pa.x, pb.x, w), lerp(pa.y, pb.y, w), lerp(pa.z, pb.z, w)], i * 3);
        paint(nRun.c, i, accent, sE * Math.sqrt(Math.sin(Math.PI * u)));
      } else paint(nRun.c, i, accent, 0);
    }
    for (let i = 0; i < nodes.length; i++) {
      const since = tau - r.tNetIn - nodes[i].l * HOP;
      if (since < 0) { paint(nNode.c, i, col.idle, 0.62); continue; }
      const v = r.act[i] * (0.62 + 0.38 * Math.exp(-since * 2));
      paint(nNode.c, i, tmp.copy(col.idle).lerp(accent, clamp(v * 1.25)), 0.55 + 0.45 * v);
    }
    touch(nLine); touch(nRun); touch(nNode);

    // ---- 4 · guardrails ------------------------------------------------------
    const gDone = tau - r.tGuardDone, gScan = tau >= r.tGuard - 0.1 && gDone < 0;
    let passed = 0;
    for (let i = 0; i < CASES; i++) {
      const since = tau - (r.tGuard + 0.12 * (i + 1));
      if (since < 0) { guard.ticks.setColorAt(i, col.idle); continue; }
      passed++;
      guard.ticks.setColorAt(i, tmp.copy(s.declined ? col.ink : accent).lerp(col.ink, 0.6 * Math.exp(-since * 5)));
    }
    guard.ticks.instanceColor.needsUpdate = true;
    guard.spin.rotation.x += dt * (gScan ? 0.9 : 0.1);
    if (gScan) guard.ringMat.color.copy(col.idle).lerp(col.ink, 0.85);
    else if (gDone >= 0 && s.declined) guard.ringMat.color.copy(col.ink);
    else if (gDone >= 0) guard.ringMat.color.copy(col.idle).lerp(accent, Math.exp(-gDone * 1.2));
    else guard.ringMat.color.copy(col.idle);
    guard.discMat.color.copy(gScan || s.declined ? col.ink : accent);
    guard.discMat.opacity = gScan ? 0.05 + 0.04 * Math.sin(t * 30) : gDone >= 0 ? (s.declined ? 0.2 : 0.35 * Math.exp(-gDone * 3)) : 0;
    guard.g.scale.setScalar(1 + (gDone >= 0 ? 0.06 * Math.exp(-gDone * 5) : 0));

    // ---- 5 · security ---------------------------------------------------------
    const sDone = tau - r.tSecDone, sLive = tau >= r.tSec && sDone < 0;
    let flagged = 0;
    for (let i = 0; i < ATTACKS; i++) sec.ticks.setColorAt(i, col.idle);
    for (let i = 0; i < ATTACKS; i++) {
      const launch = r.tSec + 0.12 + (i / ATTACKS) * 1.05, u = (tau - launch) / 0.34;
      const k = atkTick(i), a = (k / ATTACKS) * Math.PI * 2 + sec.spin.rotation.x;
      if (u >= 0 && u < 1) {
        const rad = lerp(atkFrom[i].r, 0.98, u * u);
        atk.p.set([atkFrom[i].x * (1 - u), Math.cos(a) * rad, Math.sin(a) * rad], i * 3);
        paint(atk.c, i, col.alert, Math.min(1, u * 5));
      } else paint(atk.c, i, col.alert, 0);
      if (u >= 1) {
        flagged++;
        const since = (u - 1) * 0.34;
        sec.ticks.setColorAt(k, tmp.copy(col.idle).lerp(accent, 0.8).lerp(col.alert, Math.exp(-since * 4)));
      }
    }
    sec.ticks.instanceColor.needsUpdate = true;
    touch(atk);
    sec.spin.rotation.x += dt * 0.06;
    if (sLive) sec.ringMat.color.copy(col.idle).lerp(col.alert, 0.5 + 0.3 * Math.sin(t * 26));
    else if (sDone >= 0) sec.ringMat.color.copy(col.idle).lerp(accent, Math.exp(-sDone * 1.2));
    else sec.ringMat.color.copy(col.idle);
    sec.discMat.color.copy(sLive ? col.alert : accent);
    sec.discMat.opacity = sLive ? 0.05 + 0.03 * Math.sin(t * 30) : sDone >= 0 ? 0.35 * Math.exp(-sDone * 3) : 0;
    sec.g.scale.setScalar(1 + (sDone >= 0 ? 0.06 * Math.exp(-sDone * 5) : 0));

    // ---- the point and its trail ----------------------------------------------
    sparkMat.color.copy(declinedNow ? col.ink : accent);
    spark.position.copy(P); core.position.copy(P);
    spark.scale.setScalar(sparkScale * vis);
    core.scale.setScalar(0.16 * vis);
    if (r.fresh || still || vis === 0) { for (let k = 0; k < TR; k++) trailPos.set([P.x, P.y, P.z], k * 3); r.fresh = false; }
    const fade = tau < r.tEmit ? 0 : vis;
    for (let k = 0; k < TR; k++) {
      if (k < TR - 1) trailPos.copyWithin(k * 3, (k + 1) * 3, (k + 2) * 3);
      trailCol.set([sparkMat.color.r, sparkMat.color.g, sparkMat.color.b, Math.pow(k / TR, 2.2) * fade], k * 4);
    }
    trailPos.set([P.x, P.y, P.z], (TR - 1) * 3);
    trailGeo.attributes.position.needsUpdate = true;
    trailGeo.attributes.color.needsUpdate = true;

    // ---- 6 · in use: the cluster lights, neighbours connect ----------------------
    const landed = !s.declined && tau >= r.tLand;
    cloudMat.uniforms.uTime.value = t;
    cloudMat.uniforms.uActive.value = s.declined ? -9 : s.dest;
    cloudMat.uniforms.uHot.value = s.declined ? 0 : smooth(r.tLand - 0.1, r.tLand + 0.7, tau);
    const np = neighGeo.attributes.position.array;
    const g = easeOut(ramp(r.tLand, r.tLand + 0.6, tau));
    r.near.forEach((q, k) => {
      np.set([target.x, target.y, target.z, lerp(target.x, q.x, g), lerp(target.y, q.y, g), lerp(target.z, q.z, g)], k * 6);
    });
    neighGeo.attributes.position.needsUpdate = true;
    neighMat.opacity = landed ? 0.7 : 0;
    const pu = ramp(r.tLand, r.tLand + 1.1, tau);
    ping.position.copy(P);
    ping.scale.setScalar(landed ? lerp(0.1, 1.7, easeOut(pu)) : 0.001);
    pingMat.opacity = landed ? 1 - pu : 0;

    // ---- DOM followers ---------------------------------------------------------
    // Nothing may sit over the text column or be cut by the screen edge, so labels fade by their own edges.
    const left = stacked ? 4 : safe.x - 14, right = size.w - 6;
    const inView = (x, half) => smooth(left, left + 34, x - half) * smooth(right, right - 34, x + half);
    const follow = (node, v) => {
      toScreen(v, camera, size, scr);
      place(node, scr.x, scr.y);
      node.style.opacity = inView(scr.x, halfOf.get(node)).toFixed(2);
    };
    follow(caps.talk, A.set(X.talk + 0.5, -1.62, 0));
    follow(caps.spec, A.set(X.spec, -1.3, 0));
    follow(caps.net, A.set(X.net, -1.5, 0));
    follow(caps.guard, A.set(X.guard, -1.34, 0));
    follow(caps.sec, A.set(X.sec, -1.4, 0));
    follow(caps.use, A.set(X.use, -2.5, 0));
    if (passed !== shown.guard) { shown.guard = passed; guardNum.textContent = passed; }
    if (flagged !== shown.sec) { shown.sec = flagged; secNum.textContent = flagged; }

    const showCard = s.declined ? tau >= r.tGuardDone + 0.3 : tau >= r.tLand + 0.3;
    const cardSoon = tau >= (s.declined ? r.tGuardDone : r.tLand);      // labels clear the way before it appears
    if (s.declined) A.set(X.guard, 1.2, 0); else A.copy(target).applyMatrix4(cloud.matrixWorld);
    toScreen(A, camera, size, scr);
    if (sc && sc.i === 5) onPoint(scr.x, scr.y);
    const cardL = stacked ? 12 : safe.x + 8, cardT = stacked ? safe.y - 6 : 12;
    cardBox.x = clamp(scr.x + 18, cardL, Math.max(cardL, size.w - cardBox.w - 12));
    cardBox.y = clamp(scr.y - cardBox.h - 18, cardT, Math.max(cardT, size.h - cardBox.h - 12));
    place(card, cardBox.x, cardBox.y);
    card.classList.toggle('on', showCard);

    labels.forEach((l, i) => {
      A.copy(centroids[i]).multiplyScalar(1.42); A.y += 0.3; A.applyMatrix4(cloud.matrixWorld);
      toScreen(A, camera, size, scr);
      l.x = clamp(scr.x, left + 34 + l.half, right - l.half);
      l.y = scr.y;
      l.fade = 1 - clamp(Math.abs(scr.x - l.x) / 70);     // pulled back from an edge a little: fine; the cloud is off screen: gone
    });
    spreadLabels();
    labels.forEach((l, i) => {
      const under = cardSoon && l.x + l.half > cardBox.x - 8 && l.x - l.half < cardBox.x + cardBox.w + 8 && l.y > cardBox.y - 16 && l.y < cardBox.y + cardBox.h + 8;
      const want = under || (landed && s.dest === i) ? 0 : 0.9;
      l.seen = still ? want : damp(l.seen, want, 9, dt);
      place(l.el, l.x, l.y);
      l.el.style.opacity = (l.seen * l.fade).toFixed(2);
    });

    r.lines.forEach(([at, row]) => row && row.classList.toggle('on', tau >= at));

    if (now !== shown.stage) {
      shown.stage = now;
      onStage(now);
    }

    renderer.render(scene, camera);
    // A still scene draws once, then waits for the next change. A paused one first lets the camera arrive.
    return !still && !(paused && !sc && Math.abs(focus - wantF) < 0.02);
  }

  st.onResize(() => {
    readSafe();
    const { safe } = frameBox;
    frameBox.stacked = safe.x < size.w * 0.15;
    // scene units get small on short or narrow views: drop the readouts under the captions before they touch
    frameBox.wide = frameBox.stacked || Math.min(safe.h / (2 * HALF_H), safe.w / (2 * frameBox.halfW)) < 74;
    cloudMat.uniforms.uScale.value = (renderer.getPixelRatio() * size.h) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    measureLabels();
  });
  st.start(frame);

  return {
    setTheme(th) { setTheme(th); st.wake(); },
    play(i) { paused = false; startRun(i); st.wake(); },
    // start the current run again from step i
    seek(i) {
      if (!run || run.scrub) return;
      if (run.s.declined && i > 3) startRun(0);
      paused = false;
      run.tau = i ? run.ranges[i][0] + 0.02 : 0;
      run.fresh = true;
      st.wake();
    },
    setPaused(on) { paused = on; st.wake(); },
    refit() { st.fit(); st.wake(); },
    wake: st.wake,
    dispose() {
      st.dispose();
      disposeTree(scene);
      dot.dispose(); ringTex.dispose();
      fx.replaceChildren();
      root.querySelectorAll('.words > .gone, .log li.on').forEach((n) => n.classList.remove('gone', 'on'));
    },
  };
}
