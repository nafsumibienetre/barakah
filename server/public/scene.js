/* ============================================================
   BARAKAH — scene.js
   Rendu Three.js : plateau isométrique, sol, lumières, caméra,
   cycle jour/nuit. Lit la logique via les globales de game.js
   (BOARD, PCOLORS, HIJRI, S, monthName) et le bus window.BK.
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

const CANVAS = document.getElementById('three-canvas');

/* ---------- Constantes de plateau 3D ---------- */
const GRID_COLS = 6, GRID_ROWS = 5, SP = 4.2;   // pas entre les cases
const TILE = 3.4;                                 // côté du dessus de case
const H_NORM = 1.4, H_SPE = H_NORM * 1.2;         // hauteur des cubes (spéciales +20 %)

const COLORS = {
  normal: '#D4A853', paye: '#F5B942', ilm: '#4ECDC4',
  sadaqa: '#2ECC71', qard: '#2ECC71', boutique: '#F7931E', epreuve: '#C0392B'
};
const SPECIAL = new Set(['paye', 'ilm', 'sadaqa', 'qard', 'boutique', 'epreuve']);

/* Mapping index de case (0..29) → cellule logique (col,row) du serpentin,
   identique à casePos() de game.js mais en coordonnées 3D. */
function cellOf(i) {
  const row = Math.floor(i / GRID_COLS), col = i % GRID_COLS;
  const c = row % 2 ? (GRID_COLS - 1 - col) : col;
  return { c, row };
}
function tilePos(i) {
  const { c, row } = cellOf(i);
  return { x: (c - (GRID_COLS - 1) / 2) * SP, z: (row - (GRID_ROWS - 1) / 2) * SP };
}

/* ---------- Renderer / scène / caméra ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: CANVAS, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x87ceeb, 40, 90);

let orthoZoom = 26;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
const ISO_POS = new THREE.Vector3(24, 24 * Math.tan(Math.PI / 180 * 35.264) * Math.SQRT2, 24);
camera.position.copy(ISO_POS);
camera.lookAt(0, 0, 0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false;                 // mode fixe par défaut
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minZoom = 0.6; controls.maxZoom = 2.4;
controls.maxPolarAngle = Math.PI * 0.49;  // pas d'inversion sous l'horizon
controls.target.set(0, 0, 0);

function resize() {
  const w = CANVAS.clientWidth || window.innerWidth;
  const h = CANVAS.clientHeight || window.innerHeight;
  const aspect = w / h;
  camera.left = -orthoZoom * aspect; camera.right = orthoZoom * aspect;
  camera.top = orthoZoom; camera.bottom = -orthoZoom;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);

/* ---------- Lumières ---------- */
const ambient = new THREE.AmbientLight(0xffffff, 0.9);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xfff2d0, 1.15);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 120;
sun.shadow.bias = -0.0004;
scene.add(sun);
scene.add(sun.target);
const moon = new THREE.PointLight(0x9fc0ff, 0.0, 120);
scene.add(moon);

/* ---------- Disques visibles de soleil et de lune dans le ciel ---------- */
function haloTexture(inner, outer) {
  const S2 = 128, cv = document.createElement('canvas'); cv.width = cv.height = S2;
  const c = cv.getContext('2d');
  const gr = c.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.35, inner); gr.addColorStop(1, outer);
  c.fillStyle = gr; c.fillRect(0, 0, S2, S2);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// fog:false → les astres ne sont pas lavés par le brouillard quand ils sont loin dans le ciel
const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture('rgba(255,241,190,.95)', 'rgba(255,193,105,0)'), transparent: true, opacity: .4, depthWrite: false, depthTest: false, fog: false }));
sunHalo.scale.setScalar(9); sunHalo.renderOrder = -2; scene.add(sunHalo);
const sunCore = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff2c8, fog: false }));
sunCore.renderOrder = -1; scene.add(sunCore);
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture('rgba(240,238,220,.85)', 'rgba(180,200,240,0)'), transparent: true, opacity: .38, depthWrite: false, depthTest: false, fog: false }));
moonHalo.scale.setScalar(7); moonHalo.renderOrder = -2; scene.add(moonHalo);
const moonCore = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16),
  new THREE.MeshStandardMaterial({ color: 0xf6f1df, emissive: 0xdcd7c0, emissiveIntensity: 0.7, roughness: 1, fog: false }));
moonCore.renderOrder = -1;
// cratères de la lune
[[0.7, 0.5, 0.5], [-0.6, -0.4, 0.7], [0.2, -0.8, 0.5], [-0.5, 0.6, 0.6]].forEach(([x, y, s]) => {
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 8, 8), new THREE.MeshStandardMaterial({ color: 0xcfc8ad, roughness: 1, fog: false }));
  cr.position.set(x * 0.9, y * 0.9, 0.62); moonCore.add(cr);
});
scene.add(moonCore);

/* ---------- Textures procédurales (zellige) ---------- */
const texCache = {};
function zelligeTexture(hex, special) {
  const key = hex + special;
  if (texCache[key]) return texCache[key];
  const S2 = 128, cv = document.createElement('canvas'); cv.width = cv.height = S2;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = hex; ctx.fillRect(0, 0, S2, S2);
  ctx.strokeStyle = special ? 'rgba(255,255,255,.32)' : 'rgba(122,82,48,.32)';
  ctx.lineWidth = 2;
  const step = 32;
  for (let x = -S2; x < S2 * 2; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + S2, S2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + S2, 0); ctx.lineTo(x, S2); ctx.stroke();
  }
  if (special) {                                   // étoile à 8 branches au centre
    ctx.save(); ctx.translate(S2 / 2, S2 / 2);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2.5;
    for (let k = 0; k < 8; k++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
    }
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache[key] = t; return t;
}

/* ---------- Sol / terrain ---------- */
function groundTexture(day) {
  const S2 = 256, cv = document.createElement('canvas'); cv.width = cv.height = S2;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = day ? '#7FBF5E' : '#3d5a3a'; ctx.fillRect(0, 0, S2, S2);
  ctx.strokeStyle = day ? 'rgba(60,120,50,.5)' : 'rgba(20,40,20,.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * S2, y = Math.random() * S2, h = 3 + Math.random() * 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - .5) * 3, y - h); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
  return t;
}
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(140, 140),
  new THREE.MeshStandardMaterial({ map: groundTexture(true), roughness: 1, metalness: 0 })
);
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true;
scene.add(ground);

/* Texture de sable : dégradé chaud + rides de dunes + grain fin */
function sandTexture(rep) {
  const S2 = 256, cv = document.createElement('canvas'); cv.width = cv.height = S2;
  const c = cv.getContext('2d');
  const grd = c.createLinearGradient(0, 0, S2, S2);
  grd.addColorStop(0, '#e7d29a'); grd.addColorStop(0.5, '#dcc286'); grd.addColorStop(1, '#c9a866');
  c.fillStyle = grd; c.fillRect(0, 0, S2, S2);
  c.lineWidth = 2.4; c.strokeStyle = 'rgba(150,110,55,.22)';
  for (let y = 8; y < S2 + 16; y += 18) {
    c.beginPath();
    for (let x = 0; x <= S2; x += 8) c.lineTo(x, y + Math.sin(x / 24 + y * 0.3) * 5);
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,246,210,.28)';
  for (let y = 16; y < S2 + 16; y += 18) {
    c.beginPath();
    for (let x = 0; x <= S2; x += 8) c.lineTo(x, y + Math.sin(x / 24 + y * 0.3) * 5 - 2);
    c.stroke();
  }
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = Math.random() < 0.5 ? 'rgba(255,244,205,.28)' : 'rgba(120,88,40,.16)';
    c.fillRect(Math.random() * S2, Math.random() * S2, 1.5, 1.5);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep || 3, rep || 3);
  return t;
}
const SAND = sandTexture(3);
// esplanade de sable sous le plateau
const esplanade = new THREE.Mesh(
  new THREE.CircleGeometry(20, 48),
  new THREE.MeshStandardMaterial({ map: SAND, color: 0xf2e4c2, roughness: 1, metalness: 0, transparent: true, opacity: 0.95 })
);
esplanade.rotation.x = -Math.PI / 2; esplanade.position.y = 0; esplanade.receiveShadow = true;
scene.add(esplanade);

/* ---------- Bâtiments sur cases spéciales ----------
   Construits en primitives. Les matériaux « glow » s'illuminent la nuit
   (emissiveIntensity) au lieu d'ajouter de vraies lumières coûteuses. */
const nightGlow = [];   // { mat, dayI, nightI }
const animated = [];    // { obj, fn(t) }
function glowMat(color, dayI, nightI, base) {
  const m = new THREE.MeshStandardMaterial({ color: base || color, emissive: color, emissiveIntensity: dayI, roughness: 0.5, metalness: 0.1 });
  nightGlow.push({ mat: m, dayI, nightI }); return m;
}
const MAT = {
  white: () => new THREE.MeshStandardMaterial({ color: 0xf3ecda, roughness: 0.75 }),
  stone: () => new THREE.MeshStandardMaterial({ color: 0xbfae8e, roughness: 0.9 }),
  darkStone: () => new THREE.MeshStandardMaterial({ color: 0x5b5568, roughness: 0.95 }),
  wood: () => new THREE.MeshStandardMaterial({ color: 0x6e5210, roughness: 0.7 }),
  woodDark: () => new THREE.MeshStandardMaterial({ color: 0x3e2c18, roughness: 0.7 }),
  gold: () => new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.6, roughness: 0.35 }),
  turq: () => new THREE.MeshStandardMaterial({ color: 0x4ecdc4, metalness: 0.3, roughness: 0.4 })
};

/* Textures de la mosquée « Jannet » (dôme bleu à résille, tambour vert strié, toits rouges nervurés) */
let _mtx = null;
function mosqueTex() {
  if (_mtx) return _mtx;
  const mk = (draw, rx, ry) => { const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; draw(cv.getContext('2d'), S); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const dome = mk((c, S) => {
    const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#4ea3e2'); g.addColorStop(1, '#2a6ea8'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.6; const st = 24;
    for (let i = -S; i < 2 * S; i += st) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + S, S); c.stroke(); c.beginPath(); c.moveTo(i + S, 0); c.lineTo(i, S); c.stroke(); }
    c.fillStyle = 'rgba(18,58,105,.55)'; for (let x = 0; x <= S; x += st) for (let y = 0; y <= S; y += st) { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); }
  }, 5, 2);
  const drum = mk((c, S) => { const n = 20, w = S / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#1f8b4c' : '#166b3a'; c.fillRect(i * w, 0, w + 1, S); } c.strokeStyle = 'rgba(214,160,70,.85)'; c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * w, 0); c.lineTo(i * w, S); c.stroke(); } }, 1, 1);
  const roof = mk((c, S) => { const n = 14, w = S / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#b0331f' : '#cd4632'; c.fillRect(i * w, 0, w + 1, S); } c.strokeStyle = 'rgba(80,18,10,.5)'; c.lineWidth = 1.5; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * w, 0); c.lineTo(i * w, S); c.stroke(); } }, 1, 1);
  return _mtx = { dome, drum, roof };
}

function bMosque() {
  const g = new THREE.Group();
  const T = mosqueTex();
  const cream = new THREE.MeshStandardMaterial({ color: 0xf3ecda, roughness: 0.72 });
  const creamD = new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.8 });
  const green = new THREE.MeshStandardMaterial({ color: 0x1f8b4c, roughness: 0.6 });
  const copper = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.6, metalness: 0.2 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xe08a2c, roughness: 0.75 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3d20, roughness: 0.7 });
  const gold = MAT.gold();
  const domeMat = new THREE.MeshStandardMaterial({ map: T.dome, roughness: 0.45, metalness: 0.25 });
  const drumMat = new THREE.MeshStandardMaterial({ map: T.drum, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ map: T.roof, roughness: 0.7 });

  // ---- corps central ----
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 1.8), creamD); plinth.position.y = 0.11; plinth.receiveShadow = true; g.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 1.6), cream); body.position.y = 0.85; body.castShadow = true; body.receiveShadow = true; g.add(body);
  // grande arche de façade (bandeau) + cadre doré
  const archBand = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.22, 0.05), creamD); archBand.position.set(0, 1.42, 0.81); g.add(archBand);
  const bigArch = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.05, 6, 20, Math.PI), gold); bigArch.position.set(0, 1.15, 0.82); g.add(bigArch);
  // 3 fenêtres en ogive avec rideaux (rouge / bleu / rouge), verre qui s'illumine
  const curtains = [0xb0331f, 0x2e6da8, 0xb0331f];
  [-0.5, 0, 0.5].forEach((x, i) => {
    const cur = glowMat(curtains[i], 0.25, 1.0);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.78), cur); w.position.set(x, 0.78, 0.815); g.add(w);
    const wt = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14, 0, Math.PI), cur); wt.position.set(x, 1.17, 0.815); g.add(wt);
    const fr = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 6, 14, Math.PI), gold); fr.position.set(x, 1.17, 0.82); g.add(fr);
    const fr2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.03), gold); fr2.position.set(x, 0.38, 0.82); g.add(fr2);
  });

  // ---- tambour vert + dôme bleu à résille ----
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.16, 24), copper); cBase.position.y = 1.68; g.add(cBase);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.5, 24), drumMat); drum.position.y = 1.98; drum.castShadow = true; g.add(drum);
  const cTop = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.12, 24), copper); cTop.position.y = 2.28; g.add(cTop);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), domeMat); dome.position.y = 2.32; dome.scale.y = 1.12; dome.castShadow = true; g.add(dome);
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.04, 8, 26), gold); domeRing.position.y = 2.34; domeRing.rotation.x = Math.PI / 2; g.add(domeRing);
  // épi doré SANS croissant
  const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.4, 8), gold); spike.position.y = 3.28; g.add(spike);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), gold); ball.position.y = 3.52; g.add(ball);

  // ---- deux minarets blancs à coupole verte (sans croissant) ----
  function minaret(x, z) {
    const m = new THREE.Group(); m.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.34), creamD); base.position.y = 0.25; m.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.7, 16), cream); shaft.position.y = 1.7; shaft.castShadow = true; m.add(shaft);
    const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 16), gold); balc.position.y = 2.9; m.add(balc);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), green); bulb.scale.set(1, 1.35, 1); bulb.position.y = 3.2; m.add(bulb);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 10), green); tip.position.y = 3.55; m.add(tip);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), gold); fin.position.y = 3.72; m.add(fin);
    return m;
  }
  g.add(minaret(1.15, 0.4), minaret(-1.15, 0.4));

  // ---- deux pavillons latéraux : mur orange, pilastres verts, toit rouge, porte en bois ----
  function wing(sx) {
    const w = new THREE.Group(); w.position.set(sx * 1.55, 0, 0.1);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.05, 1.2), orange); wall.position.y = 0.53; wall.castShadow = true; w.add(wall);
    // pilastres verts (avant)
    [-0.42, 0.42].forEach(px => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.1), green); p.position.set(px, 0.53, 0.61); w.add(p); });
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.1, 1.22), green); band.position.y = 1.05; w.add(band);
    // toit rouge nervuré (bulbe + cône) + épi doré
    const rb = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), roofMat); rb.scale.set(1.05, 0.7, 1.05); rb.position.y = 1.1; w.add(rb);
    const rc = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 16), roofMat); rc.position.y = 1.5; rc.castShadow = true; w.add(rc);
    const rf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), gold); rf.position.y = 1.92; w.add(rf);
    // porte en bois cintrée
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.6), wood); door.position.set(0, 0.42, 0.615); w.add(door);
    const dTop = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12, 0, Math.PI), wood); dTop.position.set(0, 0.72, 0.615); w.add(dTop);
    return w;
  }
  g.add(wing(1), wing(-1));
  return g;
}
function bSouk() {
  const g = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.9), MAT.stone()); b1.position.set(-0.3, 0.45, -0.3); b1.castShadow = true; g.add(b1);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 1.4), MAT.stone()); b2.position.set(0.5, 0.4, 0.3); b2.castShadow = true; g.add(b2);
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1), new THREE.MeshStandardMaterial({ color: 0xf7931e, side: THREE.DoubleSide, roughness: 0.8 }));
  awn.position.set(-0.1, 1.15, 0.35); awn.rotation.x = -Math.PI / 2.6; g.add(awn);
  [-0.6, 0, 0.6].forEach((x, i) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), MAT.woodDark()); st.position.set(x, 0.9, 0.75); g.add(st);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: [0xc0392b, 0xf5b942, 0x7dba8a][i], roughness: 0.6 }));
    f.position.set(x, 1.12, 0.75); g.add(f);
  });
  return g;
}
function bLibrary() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 1.5), MAT.stone()); body.position.y = 0.55; body.castShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 1.65), MAT.woodDark()); roof.position.y = 1.2; g.add(roof);
  [-0.45, 0.45].forEach(x => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.55), glowMat(0xffe08a, 0.05, 1.0));
    w.position.set(x, 0.6, 0.76); g.add(w);
  });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), MAT.woodDark()); cord.position.set(0, 1.5, 0.5); g.add(cord);
  const lant = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), glowMat(0xf5b942, 0.4, 1.4));
  lant.position.set(0, 1.2, 0.5); g.add(lant);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xc9c2d8, roughness: 0.6 }));
  basin.position.set(0, 0.09, 1.0); g.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 16), new THREE.MeshStandardMaterial({ color: 0x8fcbef, roughness: 0.2, metalness: 0.3 }));
  water.position.set(0, 0.11, 1.0); g.add(water);
  return g;
}
function bChest() {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 0.9), MAT.woodDark()); box.position.y = 0.4; box.castShadow = true; g.add(box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.28, 0.94), MAT.wood());
  lid.position.set(0, 0.82, -0.35); lid.rotation.x = -0.4; lid.castShadow = true; g.add(lid);
  [-0.4, 0.4].forEach(x => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 20), MAT.gold()); t.position.set(x, 0.4, 0); t.rotation.y = Math.PI / 2; t.scale.set(1, 1, 0.35); g.add(t); });
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), MAT.gold()); c.position.set((Math.random() - 0.5) * 0.7, 0.85 + Math.random() * 0.1, 0.1 + Math.random() * 0.15); c.rotation.x = Math.random(); g.add(c); }
  // particules dorées au-dessus du coffre
  const N = 20, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 0.9; pos[i * 3 + 1] = 0.9 + Math.random() * 0.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.6; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffe9a8, size: 0.09, transparent: true, opacity: 0.9 }));
  g.add(pts);
  animated.push({ obj: pts, fn: t => { const a = pts.geometry.attributes.position; for (let i = 0; i < N; i++) { a.array[i * 3 + 1] += 0.004; if (a.array[i * 3 + 1] > 1.6) a.array[i * 3 + 1] = 0.9; } a.needsUpdate = true; } });
  return g;
}
function bHouse() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.3), new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.85 }));
  body.position.y = 0.55; body.castShadow = true; g.add(body);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.2, 1.42), MAT.stone()); parapet.position.y = 1.2; g.add(parapet);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), glowMat(0xffd98a, 0.05, 1.0)); win.position.set(0, 0.6, 0.66); g.add(win);
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6, 4, 4), new THREE.MeshStandardMaterial({ color: 0x6e5538, wireframe: true })); grid.position.set(0, 0.6, 0.67); g.add(grid);
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.5, 10), MAT.stone()); chim.position.set(0.5, 1.5, -0.3); g.add(chim);
  return g;
}
function bTower() {
  const g = new THREE.Group();
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.7, 16), MAT.darkStone()); tw.position.y = 0.85; tw.castShadow = true; g.add(tw);
  for (let k = 0; k < 8; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.2), MAT.darkStone()); const a = k / 8 * Math.PI * 2; c.position.set(Math.cos(a) * 0.55, 1.75, Math.sin(a) * 0.55); g.add(c); }
  const cloud = new THREE.Group();
  [[0, 0, 0, 0.6], [-0.5, -0.1, 0, 0.4], [0.5, -0.1, 0.1, 0.42], [0, -0.05, 0.4, 0.35]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshStandardMaterial({ color: 0x6a6375, roughness: 1 })); s.position.set(x, y, z); cloud.add(s);
  });
  cloud.position.y = 2.6; g.add(cloud);
  const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2.4, 0), new THREE.Vector3(0.18, 2.0, 0), new THREE.Vector3(-0.1, 1.7, 0), new THREE.Vector3(0.12, 1.35, 0)]);
  const bolt = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xf5d76e, transparent: true, opacity: 0 })); g.add(bolt);
  animated.push({ obj: cloud, fn: t => { cloud.rotation.y = t * 0.4; const f = (t % 4) < 0.12 ? 0.95 : ((t % 4) > 0.16 && (t % 4) < 0.24 ? 0.6 : 0); bolt.material.opacity = f; } });
  return g;
}
const BUILDINGS = { paye: bMosque, boutique: bSouk, ilm: bLibrary, sadaqa: bChest, qard: bChest, courrier: bHouse, event: bHouse, epreuve: bTower };

/* ---------- Cases ---------- */
const boardGroup = new THREE.Group();
scene.add(boardGroup);
const tiles = [];         // { group, baseY, hovered }
const lods = [];          // THREE.LOD des bâtiments (mis à jour dans la boucle)

/* Proxys basse résolution des bâtiments (affichés quand la caméra dézoome) */
function proxyBox(w, h, d, color) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  m.position.y = h / 2; m.castShadow = true; g.add(m); return g;
}
const PROXIES = {
  paye: () => { const g = proxyBox(2.0, 1.5, 1.6, 0xf3ecda);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x1f8b4c })); drum.position.y = 1.9; g.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3f86c4 })); dome.position.y = 2.2; g.add(dome);
    [[1.15, 0.4], [-1.15, 0.4]].forEach(([x, z]) => { const mn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 0.24), new THREE.MeshStandardMaterial({ color: 0xf3ecda })); mn.position.set(x, 1.5, z); g.add(mn); }); return g; },
  boutique: () => proxyBox(1.6, 1.0, 1.4, 0xc98a4f),
  ilm: () => proxyBox(1.7, 1.1, 1.5, 0xbfae8e),
  sadaqa: () => proxyBox(1.3, 0.9, 0.95, 0x6e5210),
  qard: () => proxyBox(1.3, 0.9, 0.95, 0x6e5210),
  courrier: () => proxyBox(1.5, 1.2, 1.3, 0xe9dcc0),
  event: () => proxyBox(1.5, 1.2, 1.3, 0xe9dcc0),
  epreuve: () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 1.7, 10), MAT.darkStone()); m.position.y = 0.85; m.castShadow = true; g.add(m); return g; }
};

function buildBoard() {
  while (boardGroup.children.length) boardGroup.remove(boardGroup.children[0]);
  tiles.length = 0; lods.length = 0;
  const BOARD = window.BOARD || [];
  for (let i = 0; i < BOARD.length; i++) {
    const type = BOARD[i], special = SPECIAL.has(type);
    const col = COLORS[type] || COLORS.normal;
    const hgt = special ? H_SPE : H_NORM;
    const p = tilePos(i);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, hgt, TILE),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: 0.1 })
    );
    cube.position.y = hgt / 2; cube.castShadow = true; cube.receiveShadow = true;
    g.add(cube);

    const top = new THREE.Mesh(
      new THREE.PlaneGeometry(TILE, TILE),
      new THREE.MeshStandardMaterial({ map: zelligeTexture(col, special), roughness: 0.7, metalness: 0.1 })
    );
    top.rotation.x = -Math.PI / 2; top.position.y = hgt + 0.01; g.add(top);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(TILE, TILE)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })
    );
    edges.rotation.x = -Math.PI / 2; edges.position.y = hgt + 0.02; g.add(edges);

    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(TILE * 1.5, TILE * 1.5),
      new THREE.MeshBasicMaterial({ color: 0x1e1204, transparent: true, opacity: 0.22 })
    );
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);

    if (BUILDINGS[type]) {
      // LOD : version détaillée de près/par défaut, proxy simplifié quand on dézoome fort
      const lod = new THREE.LOD();
      lod.addLevel(BUILDINGS[type](), 0);
      lod.addLevel((PROXIES[type] || (() => proxyBox(1, 1, 1, 0xcccccc)))(), 68);
      lod.position.y = hgt; lod.scale.setScalar(0.62);
      g.add(lod); lods.push(lod);
    }

    g.userData = { i, type };
    boardGroup.add(g);
    tiles.push({ group: g, baseY: 0, hovered: false });
  }
}

/* ---------- Survol des cases (raise) ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let hoverIdx = -1;
CANVAS.addEventListener('pointermove', e => {
  const r = CANVAS.getBoundingClientRect();
  ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects(boardGroup.children, true);
  hoverIdx = hits.length ? hits[0].object.parent.userData.i : -1;
});
CANVAS.addEventListener('click', () => {
  if (hoverIdx >= 0 && window.caseInfo && window.BOARD) window.caseInfo(window.BOARD[hoverIdx]);
});

/* ---------- Bascule caméra fixe / libre (double-clic) ---------- */
let free = false, camTween = null;
function setFree(v) {
  if (v === free && !camTween) return;
  free = v;
  if (v) {
    // entrée en mode libre : OrbitControls reprend depuis la position actuelle (aucun saut)
    camTween = null; controls.enabled = true; controls.target.set(0, 0, 0);
  } else {
    // retour en mode fixe : interpolation douce (600 ms) vers l'iso
    controls.enabled = false;
    camTween = {
      t: 0, fromPos: camera.position.clone(), toPos: ISO_POS.clone(),
      fromTgt: controls.target.clone(), toTgt: new THREE.Vector3(0, 0, 0),
      fromZoom: camera.zoom, toZoom: 1
    };
  }
  const btn = document.getElementById('camBtn'); if (btn) btn.classList.toggle('on', v);
}
CANVAS.addEventListener('dblclick', () => setFree(!free));

/* Hauteur du dessus d'une case + position monde de son centre (pour pions & particules) */
function tileTopY(i) {
  const type = (window.BOARD || [])[i];
  return SPECIAL.has(type) ? H_SPE : H_NORM;
}
function tileWorld(i) {
  const p = tilePos(i);
  const t = tiles[i];
  const y = tileTopY(i) + (t ? t.group.position.y : 0);
  return new THREE.Vector3(p.x, y, p.z);
}
window.BKScene = {
  toggleCamera: () => setFree(!free), rebuild: buildBoard,
  tilePos, tileTopY, tileWorld, THREE, scene, camera
};

/* ---------- Cycle jour/nuit (t = fraction du cycle de 48 s, comme game.js) ---------- */
const dayGround = groundTexture(true);
function updateSky(t) {
  const night = t >= 0.5;
  // couleur du ciel : aube → jour → crépuscule → nuit
  let sky;
  if (t < 0.12) sky = new THREE.Color(0xff7043).lerp(new THREE.Color(0xffb74d), t / 0.12);
  else if (t < 0.45) sky = new THREE.Color(0x87ceeb);
  else if (t < 0.5) sky = new THREE.Color(0xff6b6b).lerp(new THREE.Color(0x9b5de5), (t - 0.45) / 0.05);
  else sky = new THREE.Color(0x0e1235);
  scene.background = sky; scene.fog.color.copy(sky);

  // soleil sur un arc ; lune la nuit
  const u = night ? (t - 0.5) * 2 : t * 2;
  const ang = Math.PI * u;
  sun.position.set(Math.cos(ang) * 40, Math.sin(ang) * 40 + 2, 18);
  sun.intensity = night ? 0 : 1.15;
  moon.position.set(-Math.cos(ang) * 40, Math.sin(ang) * 40 + 6, -18);
  moon.intensity = night ? 0.7 : 0;
  // disques d'astres placés en repère ÉCRAN (arc haut dans le ciel, très loin en
  // profondeur) : ils restent dans le ciel, jamais collés au plateau
  const nx = -0.72 + u * 1.44;                 // gauche → droite au fil du cycle
  const ny = 0.88 + Math.sin(Math.PI * u) * 0.06; // arc culminant vers le haut de l'écran
  function skyPlace(core, halo) {
    const p = new THREE.Vector3(nx, ny, 0.985).unproject(camera); // profondeur ~ plan lointain
    core.position.copy(p); halo.position.copy(p);
  }
  if (!night) { skyPlace(sunCore, sunHalo); sunCore.visible = sunHalo.visible = true; moonCore.visible = moonHalo.visible = false; }
  else { skyPlace(moonCore, moonHalo); moonCore.visible = moonHalo.visible = true; sunCore.visible = sunHalo.visible = false; }
  ambient.intensity = night ? 0.46 : 0.9;      // nuit un peu moins sombre
  ambient.color.set(night ? 0x4a5f96 : 0xffffff);
  document.body.classList.toggle('nuit', night);
  // fenêtres/lanternes/dômes : s'illuminent la nuit
  for (const ng of nightGlow) ng.mat.emissiveIntensity = night ? ng.nightI : ng.dayI;
  // lampadaires : allumés la nuit (et au crépuscule/aube)
  const lampOn = t >= 0.44 || t <= 0.06;
  for (const L of lampLights) L.intensity = lampOn ? 1.5 : 0;
  // étoiles : visibles la nuit
  if (stars) stars.material.opacity = night ? 0.9 : 0;
}

/* ---------- Lampadaires (éclairage nocturne du plateau) ---------- */
const lampLights = [];
const lampGroup = new THREE.Group(); scene.add(lampGroup);
function makeLamppost(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x3e2c18, roughness: 0.85 }));
  pole.position.y = 1.6; pole.castShadow = true; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.09), new THREE.MeshStandardMaterial({ color: 0x3e2c18, roughness: 0.85 }));
  arm.position.set(0.22, 3.15, 0); g.add(arm);
  // lanterne : cage + verre qui s'illumine la nuit
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), glowMat(0xffcc66, 0.08, 1.7));
  glass.position.set(0.45, 2.95, 0); g.add(glass);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 8), MAT.gold()); cap.position.set(0.45, 3.24, 0); g.add(cap);
  // vraie lumière ponctuelle (éteinte le jour)
  const light = new THREE.PointLight(0xffcc66, 0, 15, 2);
  light.position.set(x + 0.45, 2.95, z); scene.add(light); lampLights.push(light);
  lampGroup.add(g);
}
// six lampadaires autour du plateau
[[-11, -8.5], [11, -8.5], [-11, 8.5], [11, 8.5], [-12.5, 0], [12.5, 0]].forEach(([x, z]) => makeLamppost(x, z));

/* ---------- Étoiles (nuit) ---------- */
let stars;
{
  const N = 400, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 70, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) + 6;   // au-dessus de l'horizon
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  stars = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xfff6de, size: 0.5, sizeAttenuation: true, transparent: true, opacity: 0 }));
  scene.add(stars);
}

/* ---------- Écran d'accueil en 3D : dunes, mosquée, palmiers ---------- */
const homeGroup = new THREE.Group(); scene.add(homeGroup);
// géométries partagées des frondes (base + pointe), base au pivot, orientées +Y
const _frondBase = new THREE.ConeGeometry(0.15, 1.15, 5); _frondBase.translate(0, 0.575, 0);
const _frondTip = new THREE.ConeGeometry(0.09, 1.25, 5); _frondTip.translate(0, 0.625, 0);
const _frondGreen = [new THREE.MeshStandardMaterial({ color: 0x3e9e52, roughness: 0.8, side: THREE.DoubleSide }),
                     new THREE.MeshStandardMaterial({ color: 0x4eb264, roughness: 0.8, side: THREE.DoubleSide })];
function makePalm(x, z, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s || 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xa5764b, roughness: 0.9 });
  // tronc plus haut et effilé, légèrement courbé (deux segments)
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 2.0, 8), trunkMat);
  t1.position.set(0, 1.0, 0); t1.rotation.z = 0.04; t1.castShadow = true; g.add(t1);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.5, 8), trunkMat);
  t2.position.set(0.14, 2.6, 0); t2.rotation.z = 0.17; t2.castShadow = true; g.add(t2);
  const cx = 0.35, cy = 3.3;
  // frondes : deux segments enchaînés (montée puis retombée = arc de palmier)
  for (let k = 0; k < 9; k++) {
    const mat = _frondGreen[k % 2];
    const arm = new THREE.Group(); arm.position.set(cx, cy, 0);
    arm.rotation.y = (k / 9) * Math.PI * 2 + (k % 2) * 0.16;
    const p1 = new THREE.Group(); p1.rotation.z = -0.78; arm.add(p1);   // segment 1 : monte et s'écarte
    const s1 = new THREE.Mesh(_frondBase, mat); s1.scale.set(1, 1, 0.28); p1.add(s1);
    const p2 = new THREE.Group(); p2.position.y = 1.15; p2.rotation.z = -0.82; p1.add(p2); // segment 2 : retombe
    const s2 = new THREE.Mesh(_frondTip, mat); s2.scale.set(1, 1, 0.24); p2.add(s2);
    g.add(arm);
  }
  // couronne brune (base des frondes) + noix de coco
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: 0x6e5220, roughness: 0.9 }));
  boss.position.set(cx, cy - 0.05, 0); g.add(boss);
  const coco = new THREE.MeshStandardMaterial({ color: 0xc98a12, roughness: 0.7 });
  [[0.14, 0.15], [-0.14, -0.1], [0.17, -0.16]].forEach(([dx, dz]) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), coco); c.position.set(cx + dx, cy - 0.2, dz); g.add(c);
  });
  return g;
}
(function buildHome() {
  // dunes : grands dômes de sable, texture de sable partagée + teinte
  [[-6, -6, 12, 0xf0e0b8], [8, -10, 16, 0xe3c98d], [-14, -14, 20, 0xecd7a2], [14, -4, 14, 0xf0e0b8]].forEach(([x, z, r, col]) => {
    const dTex = SAND.clone(); dTex.needsUpdate = true; dTex.repeat.set(r / 5, r / 5);
    const d = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: dTex, color: col, roughness: 1 }));
    d.scale.y = 0.16; d.position.set(x, -0.2, z); d.receiveShadow = true; homeGroup.add(d);
  });
  // grande mosquée sur la dune centrale
  const m = bMosque(); m.scale.setScalar(2.8); m.position.set(0, 0.4, -6); homeGroup.add(m);
  // maison + palmiers
  const h = bHouse(); h.scale.setScalar(1.6); h.position.set(-7, 0.1, -2); homeGroup.add(h);
  homeGroup.add(makePalm(6, -1, 1.3), makePalm(9, -3, 1.0), makePalm(-10, -5, 1.1));
  homeGroup.visible = false;
})();

/* Bascule des décors selon l'écran : accueil 3D vs plateau */
function applyScreen(scr) {
  const home = scr === 'home';
  homeGroup.visible = home;
  boardGroup.visible = !home;
  lampGroup.visible = !home;
  for (const L of lampLights) L.visible = !home;
}
window.BK.on('render', applyScreen);
applyScreen(window.gameScreen || 'home');
// le canvas change de taille selon l'écran (barre latérale HUD en jeu sur PC) → recaler le rendu
window.BK.on('render', () => requestAnimationFrame(resize));

/* ---------- Boucle ---------- */
buildBoard();
resize();
window.BK.on('newGame', buildBoard);   // reconstruit si le plateau change

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta();
  const base = (window.S && window.S.t0) ? window.S.t0 : (window.SKY0 || Date.now());
  const t = (((Date.now() - base) / 48000) % 1 + 1) % 1;
  updateSky(t);
  const now = performance.now() / 1000;
  for (const a of animated) a.fn(now);
  // survol : la case pointée monte doucement
  tiles.forEach((tl, idx) => {
    const target = idx === hoverIdx ? 0.6 : 0;
    tl.group.position.y += (target - tl.group.position.y) * Math.min(1, dt * 10);
  });
  // transition caméra libre → fixe (easeInOutQuad sur 600 ms)
  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt / 0.6);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
    camera.lookAt(camTween.fromTgt.clone().lerp(camTween.toTgt, e));
    camera.zoom = camTween.fromZoom + (camTween.toZoom - camTween.fromZoom) * e;
    camera.updateProjectionMatrix();
    if (camTween.t >= 1) { camera.lookAt(0, 0, 0); controls.target.set(0, 0, 0); camTween = null; }
  } else if (free) controls.update();
  // LOD : niveau de détail des bâtiments selon la distance/zoom caméra
  for (const l of lods) l.update(camera);
  renderer.render(scene, camera);
});

console.log('[Barakah] scene.js prêt —', (window.BOARD || []).length, 'cases');
