/* ============================================================
   BARAKAH — ui.js
   Overlay HTML par-dessus le canvas. On réutilise TOUT le rendu
   d'écrans du jeu (home/setup/game/zakat/results, modals) ; on
   neutralise seulement le plateau SVG (le canvas 3D le remplace)
   et on émet les évènements dont scene/characters/effects ont besoin.
   ============================================================ */

/* 1) Le plateau SVG devient vide en mode 3D → la div .boardbox est
      transparente et laisse voir le canvas derrière (cf. CSS). */
window.boardSVG = function () { return ''; };

/* 1bis) Accueil en 3D : on retire le décor SVG de fond de homeHTML
        (le 1er <svg>…</svg>, = homeSVG) pour laisser voir la scène 3D ;
        on garde le logo et les boutons. */
(function wrapHome() {
  const _h = window.homeHTML;
  if (typeof _h === 'function') {
    window.homeHTML = function () {
      return _h.apply(this, arguments).replace(/<svg[\s\S]*?<\/svg>/, '');
    };
  }
})();

/* 2) newGame → prévenir le rendu 3D pour (re)construire les pions. */
(function wrapNewGame() {
  const _ng = window.newGame;
  if (typeof _ng === 'function') {
    window.newGame = function (...a) { const r = _ng.apply(this, a); window.BK.emit('newGame', window.S); return r; };
  }
})();

/* 3) render → refléter l'écran courant sur <body data-screen> pour le CSS
      (scrim de lisibilité hors jeu, affichage du bouton caméra en jeu). */
(function wrapRender() {
  const _r = window.render;
  if (typeof _r === 'function') {
    window.render = function () {
      const out = _r.apply(this, arguments);
      document.body.dataset.screen = window.gameScreen || '';
      window.BK.emit('render', window.gameScreen);
      return out;
    };
    // premier appel pour poser l'état initial
    window.render();
  }
})();

/* 4) Bouton caméra visible seulement en jeu. */
window.BK.on('render', (scr) => {
  const cam = document.getElementById('camBtn');
  if (cam) cam.style.display = scr === 'game' ? 'flex' : 'none';
});

console.log('[Barakah] ui.js prêt');
