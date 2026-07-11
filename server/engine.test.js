/* Tests du moteur autoritaire — node --test server/engine.test.js
   On joue des parties COMPLÈTES en pilotant uniquement des intentions,
   comme le ferait le serveur avec de vrais clients. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, startGame, intent, view } from './engine.js';
import * as R from '../shared/regles.js';

function rngFixe(seed = 1) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

/* Auto-joueur : répond à n'importe quel prompt de façon plausible */
function autoIntent(g) {
  const P = g.pending, p = g.players[P.player];
  switch (P.kind) {
    case 'roll': return intent(g, P.player, {});
    case 'sadaqa': return intent(g, P.player, { montant: p.solde >= 300 ? 300 : 0 });
    case 'ilm': return intent(g, P.player, { choice: 1 });
    case 'qard': return intent(g, P.player, { accept: p.solde >= P.montant });
    case 'oppo': return intent(g, P.player, { accept: P.mise !== undefined && p.solde >= P.mise });
    case 'boutique': return intent(g, P.player, { buy: p.solde >= 1600 ? { type: 'actif', id: 'librairie' } : { type: 'leave' } });
    case 'fitr': return intent(g, P.player, { payNow: true });
    case 'purify': return intent(g, P.player, { give: true });
    case 'zakat': return intent(g, P.player, { montant: R.zakatAttendue(p.solde) });
    case 'don': return intent(g, P.player, { montant: p.solde >= 100 ? 100 : 0 });
    case 'repay': return intent(g, P.player, { pay: true });
    case 'pretReponse': return intent(g, P.player, { accept: p.solde >= P.montant });
    default: throw new Error('prompt inconnu: ' + P.kind);
  }
}

function playFull(names, duree, seed) {
  const g = createGame({ names, duree, rng: rngFixe(seed) });
  startGame(g);
  let steps = 0;
  while (g.phase !== 'results') {
    assert.ok(g.pending, 'un prompt doit toujours exister hors résultats');
    const r = autoIntent(g);
    assert.ok(r.ok, 'intention rejetée: ' + JSON.stringify(r) + ' pending=' + JSON.stringify(g.pending));
    if (++steps > 20000) throw new Error('boucle infinie — le jeu ne se termine pas');
  }
  return g;
}

test('une partie 2 joueurs / 6 mois se joue de bout en bout jusqu\'au classement', () => {
  const g = playFull(['Amine', 'Sara'], 6, 7);
  assert.equal(g.phase, 'results');
  const res = g.players.map(p => R.score(p));
  assert.equal(res.length, 2);
  for (const p of g.players) {
    assert.ok(Number.isFinite(p.solde), 'solde fini');
    assert.ok(p.mois > 6, 'chaque joueur a fini ses 6 mois');
    assert.equal(p.illicite, 0, 'plus d\'argent illicite en fin de partie');
    assert.equal(p.purifie, true);
  }
});

test('robustesse : parties complètes sur 2→4 joueurs et plusieurs graines', () => {
  for (const n of [2, 3, 4]) {
    for (let seed = 1; seed <= 6; seed++) {
      const g = playFull(Array.from({ length: n }, (_, i) => 'J' + (i + 1)), 6, seed * 13);
      assert.equal(g.phase, 'results', `n=${n} seed=${seed}`);
      assert.equal(new Set(g.players.map(p => p.mission)).size <= n, true);
    }
  }
});

test('parties 12 mois complètes aussi', () => {
  const g = playFull(['A', 'B', 'C'], 12, 99);
  assert.equal(g.phase, 'results');
  g.players.forEach(p => assert.ok(p.mois > 12));
});

test('la vue cache les secrets : mission d\'autrui et réponse de quiz', () => {
  const g = createGame({ names: ['Amine', 'Sara'], duree: 6, rng: rngFixe(3) });
  startGame(g);
  const v0 = view(g, 0);
  assert.ok(v0.players[0].mission, 'je vois MA mission');
  assert.equal(v0.players[1].mission, undefined, 'je ne vois PAS la mission de l\'autre');
  // avancer jusqu'à un prompt de quiz et vérifier que la bonne réponse n'est pas exposée
  let guard = 0;
  while (!(g.pending && g.pending.kind === 'ilm') && g.phase === 'playing' && guard++ < 5000) autoIntent(g);
  if (g.pending && g.pending.kind === 'ilm') {
    const v = view(g, g.pending.player);
    assert.ok(Array.isArray(v.pending.options), 'les options sont envoyées');
    assert.equal(v.pending.a, undefined, 'la bonne réponse (a) n\'est jamais envoyée');
    assert.equal('answer' in v.pending, false);
  }
});

test('l\'opportunité ne révèle ni haram ni explication avant le choix', () => {
  const g = createGame({ names: ['Amine', 'Sara'], duree: 6, rng: rngFixe(5) });
  startGame(g);
  let guard = 0;
  while (!(g.pending && g.pending.kind === 'oppo') && g.phase === 'playing' && guard++ < 5000) autoIntent(g);
  if (g.pending && g.pending.kind === 'oppo') {
    const v = view(g, g.pending.player);
    assert.equal(v.pending.haram, undefined, 'le caractère haram est caché avant le choix');
    assert.equal(v.pending.exp, undefined, 'l\'explication est cachée avant le choix');
    assert.ok(v.pending.t && v.pending.d, 'mais le titre et la description sont visibles');
  }
});

test('une intention hors-tour est rejetée', () => {
  const g = createGame({ names: ['Amine', 'Sara'], duree: 6, rng: rngFixe(2) });
  startGame(g);
  const wrong = (g.pending.player + 1) % 2;
  const r = intent(g, wrong, {});
  assert.equal(r.ok, false);
  assert.match(r.error, /tour/);
});
