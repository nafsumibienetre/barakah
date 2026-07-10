/* ============================================================
   BARAKAH — server/engine.js
   Moteur de jeu AUTORITAIRE. Toute la logique tourne ici, via la
   logique pure /shared. Le client n'envoie que des intentions et
   ne reçoit qu'une vue personnalisée de l'état (missions secrètes,
   réponses de quiz cachées, opportunités non révélées avant choix).
   Aucune dépendance réseau : testable seul.
   ============================================================ */
import * as R from '../shared/regles.js';
import * as C from '../shared/cartes.js';

const eur = n => n.toLocaleString('fr-FR') + ' €';

/* ---------- Création ---------- */
export function createGame({ names, duree = 6, rng = Math.random }) {
  const base = R.nouvellePartie(names, duree, rng);
  return {
    ...base,
    rng, phase: 'lobby', dieVal: 0, decks: {}, pending: null,
    zIndex: 0, settled: false, missionsDone: false, log: []
  };
}

const cur = g => g.players[g.tour];
const active = g => g.players.filter(p => !p.fini);
function addLog(g, msg) { g.log.unshift(msg); if (g.log.length > 80) g.log.pop(); }
function draw(g, name, arr) {
  if (!g.decks[name] || !g.decks[name].length) g.decks[name] = R.melanger(arr, g.rng);
  return g.decks[name].pop();
}
function d6(g) { return 1 + Math.floor(g.rng() * 6); }

/* ---------- Démarrage ---------- */
export function startGame(g) {
  if (g.phase !== 'lobby') return { ok: false, error: 'déjà démarrée' };
  g.phase = 'playing';
  g.tour = 0;
  addLog(g, `La partie commence en ${R.monthName(g.startMonth, 1)} ! Ramadan = mois ${g.ramadan}. Nisab ${eur(R.NISAB)}.`);
  g.players.forEach(p => addLog(g, `<b>${p.name}</b> démarre avec ${eur(p.solde)} (foyer de ${p.famille}).`));
  g.pending = { kind: 'roll', player: g.tour };
  return { ok: true };
}

/* ---------- Enchaînement des tours ---------- */
function nextTurn(g) {
  if (g.players.every(p => p.fini)) return startPurification(g);
  do { g.tour = (g.tour + 1) % g.players.length; } while (g.players[g.tour].fini);
  g.pending = { kind: 'roll', player: g.tour };
}

/* ---------- Déplacement ---------- */
function movePawn(g, p, steps) {
  let lap = false;
  for (let i = 0; i < steps; i++) { p.pos = (p.pos + 1) % R.NB_CASES; if (p.pos === 0) lap = true; }
  if (lap) endOfMonth(g, p); else landOn(g, p);
}

function endOfMonth(g, p) {
  const finished = p.mois;
  const r = R.finDeMois(p, g.players);
  R.verifierFin(p, g.duree);
  addLog(g, `<b>${p.name}</b> termine ${R.monthName(g.startMonth, finished)} : net ${r.net >= 0 ? '+' : ''}${eur(r.net)}${r.jb ? `, +${r.jb} ✦ jariya` : ''}.`);
  r.remboursements.forEach(rb => {
    if (rb.type === 'dette') addLog(g, `<b>${p.name}</b> rembourse ${eur(rb.m)} à <b>${rb.a}</b>.`);
    else addLog(g, `Qard de <b>${p.name}</b> remboursé : +${eur(rb.m)}.`);
  });
  if (finished === g.ramadan) { g.pending = { kind: 'fitr', player: idx(g, p), montant: R.fitrDu(p) }; return; }
  afterMove(g, p);
}
function afterMove(g, p) {
  if (p.fini) { addLog(g, `<b>${p.name}</b> a terminé ses ${g.duree} mois !`); return nextTurn(g); }
  landOn(g, p);
}
const idx = (g, p) => g.players.indexOf(p);

/* ---------- Résolution de la case ---------- */
function landOn(g, p) {
  const type = R.BOARD[p.pos];
  switch (type) {
    case 'paye': return nextTurn(g);
    case 'courrier': return simpleCard(g, p, draw(g, 'c', C.COURRIER), 'Courrier');
    case 'rentree': return simpleCard(g, p, draw(g, 'r', C.RENTREE), "Rentrée");
    case 'event': return simpleCard(g, p, draw(g, 'e', C.EVENTS), 'Événement');
    case 'epreuve': return simpleCard(g, p, draw(g, 'p', C.EPREUVES), 'Épreuve');
    case 'sadaqa': g.pending = { kind: 'sadaqa', player: idx(g, p), ramadan: R.moisGlobal(g.players, g.duree) === g.ramadan }; return;
    case 'ilm': { const q = draw(g, 'q', C.QUIZ); g.pendingQuiz = q; g.pending = { kind: 'ilm', player: idx(g, p), niveau: q.n, question: q.q, options: q.o }; return; }
    case 'boutique': g.pending = boutiquePrompt(g, p); return;
    case 'qard': return qardPrompt(g, p);
    case 'oppo': { const o = draw(g, 'o', C.OPPOS); g.pendingOppo = o; g.pending = { kind: 'oppo', player: idx(g, p), t: o.t, d: o.d, gain: o.gain, mise: o.mise }; return; }
    default: return nextTurn(g);
  }
}
function simpleCard(g, p, c, cat) {
  p.solde += c.m; if (c.b) p.barakah += c.b;
  addLog(g, `<b>${p.name}</b> — ${cat} : ${c.t} (${c.m >= 0 ? '+' : ''}${eur(c.m)}${c.b ? `, +${c.b} ✦` : ''}).`);
  nextTurn(g);
}
function boutiquePrompt(g, p) {
  return {
    kind: 'boutique', player: idx(g, p),
    actifs: R.ACTIFS.map(a => ({ ...a, owned: p.actifs.includes(a.id) })),
    jariya: R.JARIYA.map(a => ({ ...a, owned: p.jariya.includes(a.id) }))
  };
}
function qardPrompt(g, p) {
  const others = g.players.filter(q => q !== p && !q.fini);
  if (others.length && g.rng() < 0.55) {
    const needy = others.reduce((m, q) => q.solde < m.solde ? q : m, others[0]);
    const m = R.melanger([300, 500, 800], g.rng)[0];
    g.pending = { kind: 'qard', player: idx(g, p), isPlayer: true, needyIdx: idx(g, needy), needyName: needy.name, montant: m };
  } else {
    const m = R.melanger([400, 600, 800], g.rng)[0];
    const who = R.melanger(['Ton cousin', 'Une sœur de la mosquée', 'Ton voisin', "Un ami d'enfance"], g.rng)[0];
    g.pending = { kind: 'qard', player: idx(g, p), isPlayer: false, who, montant: m };
  }
}

/* ---------- Fin de partie ---------- */
function startPurification(g) {
  if (!g.settled) { R.reglerComptes(g.players); g.settled = true; addLog(g, 'Règlement des prêts et dettes avant la zakat.'); }
  const next = g.players.findIndex(p => p.illicite > 0 && !p.purifie);
  if (next >= 0) { g.pending = { kind: 'purify', player: next, montant: g.players[next].illicite }; return; }
  if (!g.missionsDone) { R.evaluerMissions(g.players); g.missionsDone = true; addLog(g, 'Missions secrètes évaluées.'); }
  g.phase = 'zakat'; g.zIndex = 0; g.pending = { kind: 'zakat', player: 0, solde: g.players[0].solde, nisab: R.NISAB };
}
function nextZakat(g) {
  g.zIndex++;
  if (g.zIndex >= g.players.length) { g.phase = 'results'; g.pending = null; addLog(g, 'Fin de la partie — classement !'); return; }
  const p = g.players[g.zIndex];
  g.pending = { kind: 'zakat', player: g.zIndex, solde: p.solde, nisab: R.NISAB };
}

/* ---------- Point d'entrée : une intention d'un joueur ---------- */
export function intent(g, playerIdx, action) {
  const P = g.pending;
  if (!P) return { ok: false, error: 'aucune action attendue' };
  if (P.player !== playerIdx) return { ok: false, error: "ce n'est pas ton tour" };
  const p = g.players[playerIdx];

  switch (P.kind) {
    case 'roll': {
      const val = d6(g); g.dieVal = val;
      if (!p.started) {
        const { started, pitie } = R.tenterDepart(p, val);
        if (!started) { addLog(g, `<b>${p.name}</b> fait ${val} — il faut un 6 (essai ${p.tries}/3).`); nextTurn(g); return { ok: true }; }
        addLog(g, pitie ? `Les portes s'ouvrent pour <b>${p.name}</b> (essai 3).` : `<b>${p.name}</b> fait 6 et démarre !`);
      }
      movePawn(g, p, val);
      return { ok: true };
    }
    case 'sadaqa': {
      const m = action.montant | 0;
      if ([100, 300, 500].includes(m) && p.solde >= m) {
        const b = R.donnerSadaqa(p, m, P.ramadan);
        addLog(g, `<b>${p.name}</b> donne ${eur(m)} en sadaqa (+${b} ✦${P.ramadan ? ' — Ramadan ×2' : ''}).`);
      } else addLog(g, `<b>${p.name}</b> ne donne pas cette fois.`);
      nextTurn(g); return { ok: true };
    }
    case 'ilm': {
      const q = g.pendingQuiz; const ok = action.choice === q.a;
      if (ok) { p.solde += C.QREWARD[q.n]; p.barakah += 1; p.quizOk++; }
      addLog(g, `<b>${p.name}</b> ${ok ? `répond juste (+${eur(C.QREWARD[q.n])}, +1 ✦)` : 'se trompe'} — ${q.e}`);
      g.lastReveal = { bonneReponse: q.o[q.a], explication: q.e, ok };
      g.pendingQuiz = null; nextTurn(g); return { ok: true };
    }
    case 'qard': {
      if (action.accept) {
        if (P.isPlayer) {
          const needy = g.players[P.needyIdx];
          if (R.preterQardJoueur(p, needy, P.montant, g.players)) addLog(g, `<b>${p.name}</b> prête ${eur(P.montant)} à <b>${needy.name}</b> (+3 ✦).`);
          else addLog(g, `<b>${p.name}</b> n'a pas assez pour aider.`);
        } else {
          if (R.preterQardPNJ(p, P.montant)) addLog(g, `<b>${p.name}</b> accorde un qard hassan de ${eur(P.montant)} (+2 ✦).`);
          else addLog(g, `<b>${p.name}</b> n'a pas assez pour prêter.`);
        }
      } else addLog(g, `<b>${p.name}</b> refuse le prêt.`);
      nextTurn(g); return { ok: true };
    }
    case 'oppo': {
      const o = g.pendingOppo;
      if (action.accept) {
        if (o.haram) { R.accepterHaram(p, o.gain); addLog(g, `<b>${p.name}</b> accepte du haram : ${eur(o.gain)} d'argent illicite. ${o.exp}`); }
        else { const res = R.accepterHalal(p, o.mise, g.rng); addLog(g, res ? `<b>${p.name}</b> investit (halal) : ${res.res >= 0 ? '+' : ''}${eur(res.res)}. ${o.exp}` : `<b>${p.name}</b> ne peut pas miser.`); }
      } else {
        const b = R.refuserOppo(p, o.haram);
        addLog(g, `<b>${p.name}</b> refuse "${o.t}"${b ? ` (+${b} ✦ — bien vu, c'était haram)` : ''}. ${o.exp}`);
      }
      g.lastReveal = { explication: o.exp, haram: o.haram };
      g.pendingOppo = null; nextTurn(g); return { ok: true };
    }
    case 'boutique': {
      const b = action.buy;
      if (b && b.type === 'actif') { const a = R.acheterActif(p, b.id); addLog(g, a ? `<b>${p.name}</b> investit dans ${a.nom} (+${eur(a.rev)}/mois).` : `<b>${p.name}</b> : fonds insuffisants.`); }
      else if (b && b.type === 'jariya') { const a = R.acheterJariya(p, b.id); addLog(g, a ? `<b>${p.name}</b> finance « ${a.nom} » (+${a.bar} ✦/mois).` : `<b>${p.name}</b> : fonds insuffisants.`); }
      else addLog(g, `<b>${p.name}</b> quitte la boutique.`);
      nextTurn(g); return { ok: true };
    }
    case 'fitr': {
      R.payerFitr(p, !!action.payNow);
      addLog(g, action.payNow ? `<b>${p.name}</b> paye sa zakat al-fitr à temps (+1 ✦).` : `<b>${p.name}</b> paye sa fitr en retard (-1 ✦).`);
      afterMove(g, p); return { ok: true };
    }
    case 'purify': {
      R.purifier(p, !!action.give);
      addLog(g, action.give ? `<b>${p.name}</b> purifie ${eur(P.montant)}.` : `Argent illicite de <b>${p.name}</b> confisqué (-2 ✦).`);
      startPurification(g); return { ok: true };
    }
    case 'zakat': {
      const r = R.soumettreZakat(p, action.montant | 0);
      addLog(g, `<b>${p.name}</b> ${r.ok ? 'calcule sa zakat parfaitement' : 'se trompe'} (${eur(r.attendu)} payés).`);
      nextZakat(g); return { ok: true };
    }
    default: return { ok: false, error: 'action inconnue' };
  }
}

/* ---------- Vue personnalisée pour un joueur ---------- */
export function view(g, me) {
  const pub = g.players.map((p, i) => ({
    i, name: p.name, color: p.color, pos: p.pos, mois: p.mois, solde: p.solde,
    barakah: p.barakah, famille: p.famille, fini: p.fini, started: p.started,
    illicite: (i === me || g.phase !== 'playing') ? p.illicite : undefined,
    commerces: p.actifs.length, jariya: p.jariya.length,
    mission: (i === me || g.phase === 'results') ? R.MISSIONS.find(x => x.id === p.mission)?.txt : undefined,
    missionOk: g.phase === 'results' ? p.missionOk : undefined
  }));
  let pending = null;
  if (g.pending) {
    if (g.pending.player === me) pending = g.pending;      // le prompt complet (secrets déjà retirés à la construction)
    else pending = { kind: 'wait', player: g.pending.player, name: g.players[g.pending.player].name, what: g.pending.kind };
  }
  return {
    phase: g.phase, duree: g.duree, startMonth: g.startMonth, ramadan: g.ramadan,
    moisGlobal: R.moisGlobal(g.players, g.duree),
    monthName: g.phase === 'playing' ? R.monthName(g.startMonth, R.moisGlobal(g.players, g.duree)) : null,
    tour: g.tour, dieVal: g.dieVal, you: me, players: pub, pending, log: g.log,
    results: g.phase === 'results' ? R.classement(g.players).map(p => ({ name: p.name, color: p.color, solde: p.solde, barakah: p.barakah, score: p.score, mission: R.MISSIONS.find(x => x.id === p.mission)?.txt, missionOk: p.missionOk })) : null
  };
}
