/* ============================================================
   BARAKAH — effects.js
   Particules 3D branchées sur les effets texte existants
   (popBarakah, popMoney, burst) sans toucher la logique :
   on enveloppe ces fonctions globales (appel de l'original + effet 3D).
   ============================================================ */
import * as THREE from 'three';

function ready(cb) {
  if (window.BKScene && window.BKScene.scene && window.BK.activeTileWorld) cb();
  else setTimeout(() => ready(cb), 30);
}

ready(() => {
  const { scene } = window.BKScene;
  const active = () => window.BK.activeTileWorld();
  const live = [];   // { mesh, update(dt)->bool (false=fin) }

  function add(mesh, update) { scene.add(mesh); live.push({ mesh, update }); }

  /* ---------- Étoiles dorées de barakah (éventail montant) ---------- */
  function starTexture() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'); c.translate(32, 32); c.fillStyle = '#FFE9A8';
    c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 26, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fill();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const STAR = starTexture();
  function barakahBurst(n) {
    const o = active(); const count = Math.min(8, Math.max(6, n * 2));
    for (let i = 0; i < count; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, transparent: true, depthWrite: false }));
      m.position.copy(o); m.position.y += 1;
      m.scale.setScalar(0.6);
      const ang = (i / count) * Math.PI * 2, spd = 1.6 + Math.random();
      const vx = Math.cos(ang) * 1.4, vz = Math.sin(ang) * 1.4, vy = 3 + Math.random() * 1.5;
      let life = 0;
      add(m, dt => {
        life += dt;
        m.position.x += vx * dt; m.position.z += vz * dt;
        m.position.y += (vy - life * 3) * dt;
        m.material.opacity = Math.max(0, 1 - life / 1.1);
        m.material.rotation += dt * 4;
        return life < 1.1;
      });
    }
  }

  /* ---------- Pièces dorées qui tombent (dépense / sadaqa) ---------- */
  const coinGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 14);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.6, roughness: 0.35 });
  function coinRain() {
    const o = active();
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(coinGeo, coinMat); m.castShadow = true;
      m.position.set(o.x + (Math.random() - 0.5) * 1.2, o.y + 3.5 + Math.random(), o.z + (Math.random() - 0.5) * 1.2);
      let vy = 0; const rot = Math.random() * 6;
      add(m, dt => {
        vy -= 9 * dt; m.position.y += vy * dt; m.rotation.x += rot * dt; m.rotation.z += rot * dt;
        if (m.position.y <= o.y + 0.1) { m.position.y = o.y + 0.1; return false; }
        return true;
      });
    }
  }

  /* ---------- Flash vert de victoire (bonne réponse / gains) ---------- */
  const flash = new THREE.PointLight(0x2ecc71, 0, 20);
  scene.add(flash);
  let flashT = 0;
  function greenFlash() { const o = active(); flash.position.copy(o); flash.position.y += 3; flash.intensity = 6; flashT = 0.5; }

  /* ---------- Enveloppe des effets texte existants ---------- */
  const _pb = window.popBarakah, _pm = window.popMoney, _bu = window.burst;
  window.popBarakah = function (n) { if (_pb) _pb(n); if (window.gameScreen === 'game' && n) barakahBurst(n); };
  window.popMoney = function (m) { if (_pm) _pm(m); if (window.gameScreen === 'game' && m < 0) coinRain(); };
  window.burst = function (n) { if (_bu) _bu(n); if (window.gameScreen === 'game') greenFlash(); };

  /* ---------- Croissants dorés du Ramadan (nuit) ---------- */
  const crescents = [];
  const cresGeo = new THREE.TorusGeometry(0.5, 0.14, 8, 20, Math.PI * 1.35);
  const cresMat = new THREE.MeshStandardMaterial({ color: 0xf5d76e, emissive: 0x6e5210, roughness: 0.4, metalness: 0.4, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(cresGeo, cresMat);
    m.position.set((Math.random() - 0.5) * 22, 3 + Math.random() * 6, (Math.random() - 0.5) * 18);
    m.userData = { ph: Math.random() * 6, sp: 0.2 + Math.random() * 0.3 };
    m.visible = false; scene.add(m); crescents.push(m);
  }
  function isRamadanNight() {
    const S = window.S; if (!S) return false;
    const p = S.players[S.tour]; if (!p) return false;
    const t = (((Date.now() - (S.t0 || 0)) / 48000) % 1 + 1) % 1;
    return p.mois === S.ramadan && t >= 0.5;
  }

  /* ---------- Boucle des effets ---------- */
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    for (let i = live.length - 1; i >= 0; i--) {
      if (!live[i].update(dt)) { scene.remove(live[i].mesh); live.splice(i, 1); }
    }
    if (flashT > 0) { flashT -= dt; flash.intensity = Math.max(0, flash.intensity - dt * 12); }
    const ram = isRamadanNight(), now = performance.now() / 1000;
    crescents.forEach(m => {
      m.visible = ram;
      if (ram) { m.position.y += Math.sin(now * m.userData.sp + m.userData.ph) * dt * 0.4; m.rotation.z = now * 0.3 + m.userData.ph; }
    });
  })();

  console.log('[Barakah] effects.js prêt');
});
