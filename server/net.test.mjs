/* Test d'intégration réseau : 2 clients Socket.io jouent une partie
   COMPLÈTE via le serveur autoritaire, + test de reconnexion.
   Usage : le serveur doit tourner (npm run serve) puis `node server/net.test.mjs`. */
import { io } from 'socket.io-client';
import * as R from '../shared/regles.js';
import assert from 'node:assert/strict';

const URL = process.env.URL || 'http://localhost:3000';
const wait = ms => new Promise(r => setTimeout(r, ms));

function autoRespond(sock, state) {
  const P = state.pending;
  if (!P || P.player !== state.you) return;       // pas mon tour
  const meP = state.players[state.you];
  const emit = a => sock.emit('intent', a);
  switch (P.kind) {
    case 'roll': return emit({});
    case 'sadaqa': return emit({ montant: meP.solde >= 300 ? 300 : 0 });
    case 'ilm': return emit({ choice: 1 });
    case 'qard': return emit({ accept: meP.solde >= P.montant });
    case 'oppo': return emit({ accept: false });
    case 'boutique': return emit({ buy: { type: 'leave' } });
    case 'fitr': return emit({ payNow: true });
    case 'purify': return emit({ give: true });
    case 'zakat': return emit({ montant: R.zakatAttendue(P.solde) });
    case 'don': return emit({ montant: meP.solde >= 100 ? 100 : 0 });
    case 'repay': return emit({ pay: true });
    case 'pretReponse': return emit({ accept: meP.solde >= P.montant });
  }
}

const A = io(URL, { forceNew: true }), B = io(URL, { forceNew: true });
let code = null, tokenB = null, done = false;
let finalA = null, finalB = null;

A.on('state', v => { finalA = v; if (v.phase === 'results') checkDone(); else autoRespond(A, v); });
B.on('state', v => { finalB = v; if (v.phase === 'results') checkDone(); else autoRespond(B, v); });

function checkDone() {
  if (done || !finalA || !finalB || finalA.phase !== 'results' || finalB.phase !== 'results') return;
  done = true;
  const rankA = finalA.results.map(r => r.name + ':' + r.score).join('|');
  const rankB = finalB.results.map(r => r.name + ':' + r.score).join('|');
  assert.equal(rankA, rankB, 'classement identique des deux côtés');
  assert.equal(finalA.results.length, 2);
  console.log('✔ partie complète en ligne — classement identique :', rankA);
  A.close(); B.close();
  process.exit(0);
}

async function run() {
  await new Promise(r => A.on('connect', r));
  // A crée la salle
  await new Promise(res => A.emit('create', { name: 'Amine', color: '#F5B942', duree: 6 }, r => { assert.ok(r.ok); code = r.code; res(); }));
  console.log('salle créée :', code);
  // B rejoint
  await new Promise((res, rej) => B.emit('join', { code, name: 'Sara', color: '#33C2A0' }, r => { if (!r.ok) return rej(new Error(r.error)); tokenB = r.token; res(); }));
  console.log('Sara a rejoint');
  // test reconnexion : B se déconnecte puis revient avec son jeton (avant le start)
  B.disconnect();
  await wait(200);
  B.connect();
  await new Promise(r => B.on('connect', r));
  await new Promise((res, rej) => B.emit('resume', { code, token: tokenB }, r => { if (!r.ok) return rej(new Error('resume: ' + r.error)); res(); }));
  console.log('✔ reconnexion OK');
  // A lance
  await new Promise((res, rej) => A.emit('start', {}, r => { if (!r.ok) return rej(new Error(r.error)); res(); }));
  console.log('partie lancée — jeu automatique en cours…');
  // garde-fou
  setTimeout(() => { if (!done) { console.error('✗ timeout : la partie ne s\'est pas terminée'); process.exit(1); } }, 15000);
}
run().catch(e => { console.error('✗', e.message); process.exit(1); });
