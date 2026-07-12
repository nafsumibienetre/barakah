# Barakah — mémoire projet

Jeu de plateau numérique FR inspiré de « La Bonne Paye », pédagogie de la gestion d'argent selon les principes islamiques (zakat, riba, sadaqa, qard hassan). Client : ton chaleureux, tutoiement, tout en français.

## Emplacement
- **TOUT le projet est désormais consolidé dans `~/Desktop/barakah/`** (déplacé hors de l'ancien `~/Nur Al 3lm appli/` le 2026-07, qui ne garde que `.claude/`). Structure : `shared/` (logique pure + tests), `server/` (Node : `server.js`, `engine.js`, `public/` = tous les clients), `client/` (ancien essai modulaire 2D, legacy), `node_modules/`, `package.json`, `CLAUDE.md`, `barakah-prototype.html`.
- **Lancer :** `cd ~/Desktop/barakah && npm run serve` → http://localhost:3000. Tests : `npm test` (31). Le serveur Node lit le Bureau sans souci (le blocage TCC macOS ne touchait que le serveur python de l'aperçu intégré, plus utilisé).

## Fichiers
- `barakah-prototype.html` — prototype complet single-file (HTML/CSS/JS vanilla, ~1550 lignes), **version de référence SVG 2D** (plateau iso dessiné main, jour/nuit, phases de lune). Copie miroir : `~/Downloads/barakah-prototype_6.html`.
- `server/public/` = **tous les clients** (Three.js r160 vendoré dans `server/public/vendor/`, hors-ligne) :
  - `index.html` + `online.js` — **client EN LIGNE 3D** : online.js = shim des globales (`window.BK/S/BOARD/PCOLORS/gameScreen/popBarakah…`) + socket + lobby/prompts ; pilote le rendu 3D par l'état serveur, AUCUNE logique de jeu.
  - `local.html` + `game.js` + `ui.js` — **mode LOCAL 3D** (hot-seat) : game.js = extraction INTÉGRALE et inchangée du prototype + bus `window.BK` + expositions ; ui.js blanchit `boardSVG`, wrap `render/newGame`. Lien « Jouer en ligne » visible seulement sur l'accueil (`body[data-screen="home"]`).
  - `classic.html` + `app.js` — **client 2D de secours** en ligne (plateau SVG).
  - Rendu 3D partagé par index/local : `scene.js` (plateau cubes iso + mosquée « Jannet » + 7 autres bâtiments + sol/sable + lumières + lampadaires nuit + soleil/lune discrets + caméra ortho iso/OrbitControls + jour-nuit + LOD), `characters.js` (pions cône+sphère anneau/badge/saut, villageois, chat ; override 3D de `animateSteps`), `effects.js` (particules barakah/sadaqa/quiz/Ramadan en enveloppant `popBarakah/popMoney/burst`), `style.css`.
  - ⚠️ NE JAMAIS charger `game.js` (local) et `online.js` dans la même page → collision de globales.
- Bump `?v=N` sur les `<script>` de `index.html`/`local.html` à chaque édition de module (le serveur n'envoie pas de `Cache-Control`).

## Objectifs (dans l'ordre)
1. **Mise en ligne** — ✅ **socle fait** : `/shared` (logique pure, 24 tests), serveur autoritaire `/server` (Node + Express + Socket.io, moteur `engine.js` piloté par intentions, 6 tests + test d'intégration `net.test.mjs`), salles privées code 6 caractères (alphabet sans 0/O/1/I), lobby, reconnexion par jeton, qard interactif entre vrais joueurs, missions/réponses-quiz/haram cachés dans la vue, chat filtré. `npm run serve` → http://localhost:3000. **Client 3D en ligne fait** : `server/public/index.html` (shell 3D) + `online.js` (shim des globales + socket + lobby/prompts, pilote le rendu 3D par l'état serveur — AUCUNE logique de jeu) + `scene/characters/effects.js` (copie de la branche 3D). Client 2D de secours : `/classic.html`. **Choix de mode au démarrage** : `/` = en ligne (cartes Créer/Rejoindre/**Mode local**) ; `/local.html` = hot-seat 3D complet (copie de game.js+ui.js de la branche Desktop) avec lien retour « Jouer en ligne » (visible seulement sur l'accueil via `body[data-screen]`). Les deux pages partagent scene/characters/effects/style/vendor ; ne JAMAIS charger game.js et online.js dans la même page (collision de globales). Test navigateur : bot `node server/bot.mjs` (crée+auto-démarre, sort `CODE=…`) puis rejoindre. Deps : `npm install` + `npm i -D socket.io-client`. **⚠️ Piège corrigé** : `window.gameScreen` (chaîne d'écran lue par scene/characters/effects) entrait en collision avec la fonction de rendu `gameScreen()` → renommée `renderGame()`. **Reste** : déploiement public (Fly.io/Railway).
2. **Pousser le jeu** : duel du savoir, 60+ questions en JSON (champs `source` et `divergence`), stats de fin enrichies, PWA, i18n (fr → ar RTL, en), tutoriel interactif.

## Contraintes NON NÉGOCIABLES
- **Aucun visage** (pas d'yeux/bouche/traits) : personnages vus de dos — hommes en qamis + shemagh/ghutra + agal, femmes en abaya + hijab à nœud. Choix religieux du client, aucune exception.
- **Aucun emoji** dans l'UI (seul ✦ toléré pour la barakah). Tout en SVG vectoriel dessiné main.
- Pas de riba/maysir/gharar présentés positivement ; pédagogie = consensus des 4 écoles, divergences signalées comme telles.
- Équilibrage validé par le client (~1 000 €/mois net, fin ~9 500 €) : ne modifier AUCUN montant sans le signaler.
- Le jeu doit rester jouable à chaque étape ; vérifier que les 30 cases sont branchées dans `landOn` (un oubli a déjà gelé le jeu).

## Constantes de gameplay (ne pas changer silencieusement)
**Décisions client 2026-07 (2e vague)** : qard remboursé à la FIN DU MOIS (`QARD_DELAI_MOIS=1`) avec CHOIX payer/reporter (−1 ✦ si report) · demandeur de prêt « vraiment dans le besoin » = solde < `SEUIL_BESOIN` (800 €) · bouton « Demander un prêt » (joueurs du plus riche au moins riche, puis banque) · **Banque Al-Qard Al-Hassan** (`BANQUE=-1`) : prêt 0 %, prélevé auto à la paye · cadeaux (walima/naissance/… cartes `don:true`) à MONTANT CHOISI 0/50/100/200/300 (1 ✦ par 100 €) · **ANIMAUX** (9 : poules→pur-sang, chat/oiseaux en ✦/mois) dans la boutique, revenus à la paye · transparence : logs détaillés (destination sadaqa, détail paye) + annonces publiques (`annoncer()` moteur → toast tous joueurs ; mode local = `toast()`).

**Rapidité (2026-07)** : durées 3/6/12 mois (« Éclair · 3 mois » ajouté) — tirage de startMonth généralisé pour toujours contenir Ramadan quelle que soit la durée · rythme accéléré (dé 3 ticks/55ms, saut de pion 150ms, pauses réduites) en local ET 3D en ligne.

NISAB 5000 · SALAIRE 3500 · charges 2000+250/pers (famille 1-4) · **capital départ 3000 € identique pour tous** (décision client 2026-07 ; ex-1500+{0,1500,3500}) · FITR 10 €/pers · score = solde + barakah×500 · zakat 2,5 % si ≥ nisab (tolérance ±1 €) · qard joueur→joueur remboursé à mois+2 · Ramadan = 9e mois hijri (partie 6 mois : fenêtre tirée pour le contenir) · **calendrier COMMUN** (décision client 2026-07) : mois affiché + bonus Ramadan ×2 = `moisGlobal()` (mois du joueur le moins avancé) ; la paye reste individuelle à chaque tour de plateau, la zakat al-fitr reste due quand CHACUN termine son mois de Ramadan.

## Détails techniques
- État global `S`, rendu par `render()` (innerHTML). Animations ciel synchronisées par `S.t0` pour survivre aux re-rendus. Journée village = 48 s, lever du soleil 6 h. Cycle jour/nuit en fond de page (`#sky`, `body.nuit`), PAS sur le plateau (bug corrigé).
- **Plateau isométrique 2:1** (refonte visuelle validée) : grille logique 6×5 serpentin inchangée, projection `x = OX + (col−row)·SX ; y = OY + (col+row)·SY` (constantes `ISO`), cases = cubes (face sup. + gauche −25 % + droite −15 % + ombre, `isoTile`), tri par profondeur avant dessin. Mini-bâtiments `TILE_BATS` : coffre (paye), souk (boutique), madrassa (ilm). Couleurs cases `TILE_COLORS`. Plus de `rotateX` CSS. Nuit : voile `rgba(15,20,60,.4)` via `.boardbox::after` + halos `.mglow` des mosquées. Palette chaude sable/parchemin/bois (`--parchemin`, `--bois`), boutons dorés, titre accueil 3D doré.
- SMIL pour SVG, rAF pour le saut des pions, WebAudio synthétisé (+ muet, vibration).
- Décalage connu : `S.rolling` reste à true pendant les modals (les clics plateau sont bloqués par `modalData`).
