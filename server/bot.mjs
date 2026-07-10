/* Bot : crée une salle, auto-démarre dès qu'un 2e joueur arrive, et joue son tour.
   Le code est écrit sur stdout. Usage : node server/bot.mjs  (serveur sur :3000) */
import { io } from 'socket.io-client';
import * as R from '../shared/regles.js';
const URL = process.env.URL || 'http://localhost:3000';
const sock = io(URL, { forceNew: true });
let started = false;

function auto(state) {
  const P = state.pending;
  if (!P || P.player !== state.you) return;
  const me = state.players[state.you];
  const emit = a => setTimeout(() => sock.emit('intent', a), 700);
  switch (P.kind) {
    case 'roll': return emit({});
    case 'sadaqa': return emit({ montant: me.solde >= 300 ? 300 : 0 });
    case 'ilm': return emit({ choice: 1 });
    case 'qard': return emit({ accept: me.solde >= P.montant });
    case 'oppo': return emit({ accept: false });
    case 'boutique': return emit({ buy: { type: 'leave' } });
    case 'fitr': return emit({ payNow: true });
    case 'purify': return emit({ give: true });
    case 'zakat': return emit({ montant: R.zakatAttendue(P.solde) });
  }
}
sock.on('lobby', l => { if (!started && l.players.length >= 2) { started = true; setTimeout(() => sock.emit('start', {}, () => { }), 400); } });
sock.on('state', v => auto(v));
sock.emit('create', { name: 'Bot', color: '#33C2A0', duree: 6 }, res => {
  if (!res.ok) { console.error('ERR', res.error); process.exit(1); }
  console.log('CODE=' + res.code);
});
