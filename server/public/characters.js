/* ============================================================
   BARAKAH — characters.js
   Pions 3D des joueurs, villageois low-poly, chat.
   S'appuie sur window.BKScene (scene, tileWorld) et window.BK.
   Aucune modification de la logique : on remplace seulement la
   fonction de déplacement (animateSteps) par une version 3D.
   ============================================================ */
import * as THREE from 'three';

function ready(cb) {
  if (window.BKScene && window.BKScene.scene) cb();
  else setTimeout(() => ready(cb), 30);
}

ready(() => {
  const { scene, tileWorld } = window.BKScene;
  const PC = window.PCOLORS || ['#F5B942', '#33C2A0', '#F07B6B', '#9B5DE5', '#4EA8DE', '#7FC96B'];

  /* ---------- Badge numéro (Sprite + CanvasTexture) ---------- */
  function badge(num) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d');
    c.fillStyle = '#F5B942'; c.beginPath(); c.arc(32, 32, 28, 0, 7); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#A87413'; c.stroke();
    c.fillStyle = '#5C3D00'; c.font = 'bold 38px Fredoka, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 32, 34);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    sp.scale.set(0.9, 0.9, 0.9);
    return sp;
  }

  /* ---------- Un pion : socle cône + tête sphère + anneau + badge ---------- */
  const pawns = [];           // { group, ring, baseY }
  const pawnGroup = new THREE.Group(); scene.add(pawnGroup);

  function makePawn(colorHex, idx) {
    const g = new THREE.Group();
    const col = new THREE.Color(colorHex);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.5, 1.1, 20),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, metalness: 0.1 })
    );
    body.position.y = 0.55; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 20, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.1 })
    );
    head.position.y = 1.32; head.castShadow = true; g.add(head);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    const bg = badge(idx + 1); bg.position.y = 2.05; g.add(bg);
    g.userData = { ring, body, head };
    return g;
  }

  function buildPawns() {
    pawns.forEach(p => pawnGroup.remove(p.group));
    pawns.length = 0;
    const S = window.S; if (!S) return;
    S.players.forEach((pl, i) => {
      const g = makePawn(pl.color || PC[i], i);
      const w = tileWorld(pl.pos);
      // léger décalage circulaire pour ne pas superposer les pions sur une même case
      const ang = (i / S.players.length) * Math.PI * 2;
      g.position.set(w.x + Math.cos(ang) * 0.7, w.y, w.z + Math.sin(ang) * 0.7);
      g.userData.ang = ang;
      pawnGroup.add(g);
      pawns.push({ group: g, ring: g.userData.ring });
    });
  }
  window.BK.on('newGame', buildPawns);

  /* Position monde d'un pion i sur la case `pos` (avec décalage circulaire) */
  function pawnWorld(i, pos) {
    const S = window.S; const w = tileWorld(pos);
    const ang = (i / S.players.length) * Math.PI * 2;
    return new THREE.Vector3(w.x + Math.cos(ang) * 0.7, w.y, w.z + Math.sin(ang) * 0.7);
  }
  window.BK.activeTileWorld = () => {
    const S = window.S; if (!S) return new THREE.Vector3();
    return tileWorld(S.players[S.tour].pos);
  };

  /* ---------- Remplacement 3D de animateSteps (déplacement en arc) ----------
     Réplique EXACTE de la logique d'origine (lap, p.pos, snd.move, done),
     mais anime le pion 3D au lieu de l'élément SVG. */
  window.animateSteps = function (p, steps, done) {
    const S = window.S;
    const pi = S.players.indexOf(p);
    const pawn = pawns[pi];
    let lap = false;
    const doStep = () => {
      if (steps <= 0) { setTimeout(() => done(lap), 240); return; }
      const from = p.pos, to = (p.pos + 1) % (window.BOARD.length || 30);
      if (to === 0) lap = true;
      const a = pawnWorld(pi, from), b = pawnWorld(pi, to);
      const t0 = performance.now(), dur = 300;
      const frame = now => {
        const t = Math.min(1, (now - t0) / dur);
        if (pawn) {
          pawn.group.position.x = a.x + (b.x - a.x) * t;
          pawn.group.position.z = a.z + (b.z - a.z) * t;
          pawn.group.position.y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 1.1; // arc
        }
        if (t < 1) requestAnimationFrame(frame);
        else { p.pos = to; if (window.snd) window.snd.move(); steps--; setTimeout(doStep, 80); }
      };
      requestAnimationFrame(frame);
    };
    doStep();
  };

  /* ---------- Villageois low-poly (cône + sphère) qui marchent ---------- */
  function makeVillager(hex) {
    const g = new THREE.Group();
    const c = new THREE.Color(hex);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.8, 12),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    body.position.y = 0.4; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfdf7e8, roughness: 0.7 }));
    head.position.y = 0.95; g.add(head);
    return g;
  }
  const villagers = [
    { mesh: makeVillager('#2E9E85'), r: 13, spd: 0.09, ph: 0 },
    { mesh: makeVillager('#7A57B8'), r: 13, spd: -0.07, ph: 2 },
    { mesh: makeVillager('#C86450'), r: 15, spd: 0.06, ph: 4 }
  ];
  villagers.forEach(v => scene.add(v.mesh));

  /* ---------- Chat (corps aplati + tête + queue) ---------- */
  const cat = new THREE.Group();
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.8 }));
  catBody.scale.set(1.6, 0.7, 1); catBody.castShadow = true; cat.add(catBody);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.8 }));
  catHead.position.set(0.42, 0.1, 0); cat.add(catHead);
  const catTail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: 0x5a4632 }));
  catTail.position.set(-0.5, 0.2, 0); catTail.rotation.z = 1; cat.add(catTail);
  cat.position.y = 0.25; scene.add(cat);

  /* ---------- Boucle d'animation des personnages ---------- */
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    const S = window.S;
    const now = performance.now() / 1000;
    const dt = clock.getDelta();
    const inGame = window.gameScreen === 'game';
    pawnGroup.visible = inGame;

    if (inGame && S) {
      pawns.forEach((pw, i) => {
        const pl = S.players[i]; if (!pl) return;
        // anneau : pulsation
        const s = 0.9 + 0.25 * (0.5 + 0.5 * Math.sin(now * 3 + i));
        pw.ring.scale.set(s, s, s);
        pw.ring.material.opacity = pl.fini ? 0.15 : 0.45 + 0.25 * Math.sin(now * 3 + i);
        // rebond du joueur actif
        const active = i === S.tour && !pl.fini && !S.rolling;
        const target = active ? 0.35 * (0.5 + 0.5 * Math.sin(now * 5)) : 0;
        // ne pas écraser l'animation de déplacement (gérée par animateSteps sur .position.y)
        if (!S.rolling) {
          const w = pawnWorld(i, pl.pos);
          pw.group.position.x += (w.x - pw.group.position.x) * Math.min(1, dt * 8);
          pw.group.position.z += (w.z - pw.group.position.z) * Math.min(1, dt * 8);
          pw.group.position.y = w.y + target;
        }
        pw.group.visible = !pl.fini;
      });
    }

    // villageois et chat : masqués sur l'écran d'accueil (décor 3D dédié)
    const onHome = window.gameScreen === 'home';
    // villageois en cercle autour du plateau
    villagers.forEach(v => {
      v.mesh.visible = !onHome;
      const a = now * v.spd + v.ph;
      v.mesh.position.set(Math.cos(a) * v.r, 0, Math.sin(a) * v.r);
      v.mesh.rotation.y = -a + Math.PI / 2;
      v.mesh.children[0].position.y = 0.4 + Math.abs(Math.sin(now * 4 + v.ph)) * 0.06; // pas
    });
    // chat qui patrouille
    cat.visible = !onHome;
    const ca = -now * 0.13;
    cat.position.set(Math.cos(ca) * 9, 0.25, Math.sin(ca) * 6 + 3);
    cat.rotation.y = -ca;
  })();

  if (window.S) buildPawns();
  console.log('[Barakah] characters.js prêt');
});
