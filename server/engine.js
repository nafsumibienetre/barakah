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
/* Annonce publique : affichée en toast chez TOUS les joueurs (achats, prêts, loyers…). */
function annoncer(g, txt, color) { g.annonce = { txt, color: color || '#F5B942', n: ((g.annonce && g.annonce.n) || 0) + 1 }; }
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
  g.loanAsked = false;
  g.pending = rollPending(g, g.tour);
  return { ok: true };
}

/* ---------- Enchaînement des tours ---------- */
function rollPending(g, i) {
  const p = g.players[i];
  // « Demander un prêt » proposé seulement si vraiment dans le besoin (une fois par tour)
  const canLoan = !g.loanAsked && p.solde < R.SEUIL_BESOIN;
  return { kind: 'roll', player: i, canLoan, seuil: R.SEUIL_BESOIN };
}
function nextTurn(g) {
  if (g.players.every(p => p.fini)) return startPurification(g);
  do { g.tour = (g.tour + 1) % g.players.length; } while (g.players[g.tour].fini);
  g.loanAsked = false;
  g.pending = rollPending(g, g.tour);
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
  // détail transparent : on voit d'où vient et où va l'argent
  const det = [`paye +${eur(R.SALAIRE)}`, `charges du foyer −${eur(r.charges)}`];
  if (r.revCommerces) det.push(`commerces +${eur(r.revCommerces)}`);
  if (r.revAnimaux) det.push(`animaux +${eur(r.revAnimaux)}`);
  if (r.jbJariya) det.push(`sadaqa jariya +${r.jbJariya} ✦`);
  if (r.jbAnimaux) det.push(`compagnons +${r.jbAnimaux} ✦`);
  addLog(g, `<b>${p.name}</b> termine ${R.monthName(g.startMonth, finished)} : ${det.join(' · ')} (net ${r.net >= 0 ? '+' : ''}${eur(r.net)}).`);
  if (r.revCommerces + r.revAnimaux > 0) annoncer(g, `${p.name} reçoit ${eur(r.revCommerces + r.revAnimaux)} de ses commerces et animaux`, p.color);
  r.remboursements.forEach(rb => {
    if (rb.type === 'banque') { addLog(g, `<b>${p.name}</b> rembourse ${eur(rb.m)} à la Banque Al-Qard Al-Hassan — exactement le montant prêté, sans intérêt.`); }
    else addLog(g, `Qard de <b>${p.name}</b> remboursé : +${eur(rb.m)}.`);
  });
  // dettes envers des joueurs échues : le joueur choisit « payer / reporter »
  g.repayQueue = r.dettesDues.slice();
  g.postMonth = { pIdx: idx(g, p), finished };
  processRepay(g);
}

/** File des remboursements dus à des joueurs (choix payer/reporter), puis suite du mois. */
function processRepay(g) {
  const ctx = g.postMonth;
  const p = g.players[ctx.pIdx];
  if (g.repayQueue && g.repayQueue.length) {
    const d = g.repayQueue[0];
    g.pending = { kind: 'repay', player: ctx.pIdx, montant: d.m, creancier: g.players[d.to].name };
    return;
  }
  if (ctx.finished === g.ramadan) { g.pending = { kind: 'fitr', player: ctx.pIdx, montant: R.fitrDu(p) }; return; }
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
    case 'sadaqa': {
      const cause = R.melanger(['un puits en Afrique', 'les orphelins du village', 'la mosquée du quartier',
        'des repas aux sans-abri', "l'impression de mushafs", 'une famille éprouvée du village'], g.rng)[0];
      g.pending = { kind: 'sadaqa', player: idx(g, p), ramadan: R.moisGlobal(g.players, g.duree) === g.ramadan, cause };
      return;
    }
    case 'ilm': { const q = draw(g, 'q', C.QUIZ); g.pendingQuiz = q; g.pending = { kind: 'ilm', player: idx(g, p), niveau: q.n, question: q.q, options: q.o }; return; }
    case 'boutique': g.pending = boutiquePrompt(g, p); return;
    case 'qard': return qardPrompt(g, p);
    case 'oppo': { const o = draw(g, 'o', C.OPPOS); g.pendingOppo = o; g.pending = { kind: 'oppo', player: idx(g, p), t: o.t, d: o.d, gain: o.gain, mise: o.mise }; return; }
    default: return nextTurn(g);
  }
}
function simpleCard(g, p, c, cat) {
  if (c.don) {   // cadeau (walima, naissance…) : le joueur CHOISIT combien offrir
    g.pendingDon = c;
    g.pending = { kind: 'don', player: idx(g, p), t: c.t, d: c.d, options: [0, 50, 100, 200, 300] };
    return;
  }
  p.solde += c.m; if (c.b) p.barakah += c.b;
  addLog(g, `<b>${p.name}</b> — ${cat} : ${c.t} (${c.m >= 0 ? '+' : ''}${eur(c.m)}${c.b ? `, +${c.b} ✦` : ''}).`);
  nextTurn(g);
}
function boutiquePrompt(g, p) {
  return {
    kind: 'boutique', player: idx(g, p),
    actifs: R.ACTIFS.map(a => ({ ...a, owned: p.actifs.includes(a.id) })),
    jariya: R.JARIYA.map(a => ({ ...a, owned: p.jariya.includes(a.id) })),
    animaux: R.ANIMAUX.map(a => ({ ...a, owned: (p.animaux || []).includes(a.id) }))
  };
}
function qardPrompt(g, p) {
  // un joueur ne « demande » que s'il est VRAIMENT dans le besoin (solde < seuil)
  const besoin = g.players.filter(q => q !== p && !q.fini && q.solde < R.SEUIL_BESOIN);
  if (besoin.length && g.rng() < 0.7) {
    const needy = besoin.reduce((m, q) => q.solde < m.solde ? q : m, besoin[0]);
    const m = R.melanger([300, 500, 800], g.rng)[0];
    g.pending = { kind: 'qard', player: idx(g, p), isPlayer: true, needyIdx: idx(g, needy), needyName: needy.name, needySolde: needy.solde, montant: m };
  } else {
    const m = R.melanger([400, 600, 800], g.rng)[0];
    const who = R.melanger(['Ton cousin', 'Une sœur de la mosquée', 'Ton voisin', "Un ami d'enfance"], g.rng)[0];
    g.pending = { kind: 'qard', player: idx(g, p), isPlayer: false, who, montant: m };
  }
}
/** Demande de prêt volontaire : interroge les joueurs (du plus riche au moins riche),
    et si personne ne peut/veut, la Banque Al-Qard Al-Hassan prête (sans intérêt). */
function askNextLender(g) {
  const L = g.loanReq;
  while (L.queue.length) {
    const i = L.queue.shift();
    if (g.players[i].solde >= L.montant) {
      g.pending = { kind: 'pretReponse', player: i, demandeur: g.players[L.demandeur].name, demandeurSolde: g.players[L.demandeur].solde, montant: L.montant };
      return;
    }
  }
  banquePrete(g, L.demandeur, L.montant, 'aucun joueur ne pouvait prêter — ');
}
function banquePrete(g, demandeurIdx, montant, prefixe) {
  const p = g.players[demandeurIdx];
  R.emprunterBanque(p, montant);
  addLog(g, `${prefixe || ''}la <b>Banque Al-Qard Al-Hassan</b> prête ${eur(montant)} à <b>${p.name}</b> — sans intérêt, remboursé à la prochaine paye.`);
  annoncer(g, `La banque prête ${eur(montant)} à ${p.name} (qard hassan, 0 % d'intérêt)`, '#2ECC71');
  g.loanReq = null;
  g.pending = rollPending(g, demandeurIdx);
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
      // demande de prêt volontaire (avant de lancer le dé), si vraiment dans le besoin
      if (action.demanderPret) {
        const { montant, source } = action.demanderPret;
        if (g.loanAsked) return { ok: false, error: 'prêt déjà demandé ce tour' };
        if (p.solde >= R.SEUIL_BESOIN) return { ok: false, error: `tu n'es pas dans le besoin (solde ≥ ${eur(R.SEUIL_BESOIN)})` };
        if (![300, 500, 800, 1000].includes(montant)) return { ok: false, error: 'montant invalide' };
        g.loanAsked = true;
        addLog(g, `<b>${p.name}</b> demande un qard hassan de ${eur(montant)} (solde : ${eur(p.solde)}).`);
        if (source === 'banque') { banquePrete(g, playerIdx, montant, ''); return { ok: true }; }
        g.loanReq = {
          demandeur: playerIdx, montant,
          queue: g.players.map((q, i) => i).filter(i => i !== playerIdx && !g.players[i].fini)
            .sort((a, b) => g.players[b].solde - g.players[a].solde)
        };
        askNextLender(g);
        return { ok: true };
      }
      const val = d6(g); g.dieVal = val;
      if (!p.started) {
        const { started, pitie } = R.tenterDepart(p, val);
        if (!started) { addLog(g, `<b>${p.name}</b> fait ${val} — il faut un 6 (essai ${p.tries}/3).`); nextTurn(g); return { ok: true }; }
        addLog(g, pitie ? `Les portes s'ouvrent pour <b>${p.name}</b> (essai 3).` : `<b>${p.name}</b> fait 6 et démarre !`);
      }
      movePawn(g, p, val);
      return { ok: true };
    }
    case 'pretReponse': {   // un joueur répond à la demande de prêt d'un autre
      const L = g.loanReq;
      if (!L) return { ok: false, error: 'demande expirée' };
      if (action.accept && R.preterQardJoueur(p, g.players[L.demandeur], L.montant, g.players)) {
        addLog(g, `<b>${p.name}</b> prête ${eur(L.montant)} à <b>${g.players[L.demandeur].name}</b> — remboursement à la fin du mois (+3 ✦).`);
        annoncer(g, `${p.name} prête ${eur(L.montant)} à ${g.players[L.demandeur].name} — qu'Allah le récompense`, p.color);
        const d = L.demandeur; g.loanReq = null;
        g.pending = rollPending(g, d);
      } else {
        addLog(g, `<b>${p.name}</b> ne peut pas prêter cette fois.`);
        askNextLender(g);
      }
      return { ok: true };
    }
    case 'repay': {   // dette envers un joueur : payer maintenant ou reporter (−1 ✦)
      const d0 = g.repayQueue.shift();
      const d = p.dettes.find(x => x.to === d0.to && x.m === d0.m) || d0;
      const creancier = g.players[d.to];
      if (action.pay) {
        R.rembourserDette(p, g.players, d);
        addLog(g, `<b>${p.name}</b> rembourse ${eur(d.m)} à <b>${creancier.name}</b> — exactement le montant prêté.`);
        annoncer(g, `${creancier.name} récupère son prêt : +${eur(d.m)} (remboursé par ${p.name})`, creancier.color);
      } else {
        R.reporterDette(p, d);
        addLog(g, `<b>${p.name}</b> reporte son remboursement à <b>${creancier.name}</b> d'un mois (−1 ✦).`);
        annoncer(g, `${p.name} reporte le remboursement de ${creancier.name} (−1 ✦)`, '#F07B6B');
      }
      processRepay(g);
      return { ok: true };
    }
    case 'don': {   // cadeau à montant choisi (walima, naissance, malade, voisin…)
      const c = g.pendingDon;
      const m = action.montant | 0;
      if (!P.options.includes(m) || (m > 0 && p.solde < m)) return { ok: false, error: 'montant invalide' };
      if (m > 0) {
        const b = Math.max(1, Math.floor(m / 100));
        p.solde -= m; p.barakah += b;
        addLog(g, `<b>${p.name}</b> offre ${eur(m)} — ${c.t} (+${b} ✦).`);
        annoncer(g, `${p.name} offre ${eur(m)} (${c.t})`, p.color);
      } else {
        addLog(g, `<b>${p.name}</b> présente ses vœux, sans cadeau cette fois — ${c.t}.`);
      }
      g.pendingDon = null;
      nextTurn(g); return { ok: true };
    }
    case 'sadaqa': {
      const m = action.montant | 0;
      if ([100, 300, 500].includes(m) && p.solde >= m) {
        const b = R.donnerSadaqa(p, m, P.ramadan);
        addLog(g, `<b>${p.name}</b> donne ${eur(m)} pour <b>${P.cause}</b> (+${b} ✦${P.ramadan ? ' — Ramadan ×2' : ''}).`);
        annoncer(g, `${p.name} donne ${eur(m)} pour ${P.cause}`, p.color);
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
      if (b && b.type === 'actif') {
        const a = R.acheterActif(p, b.id);
        if (a) { addLog(g, `<b>${p.name}</b> achète ${a.nom} : +${eur(a.rev)}/mois versés à chaque paye.`); annoncer(g, `${p.name} a acheté « ${a.nom} » !`, p.color); }
        else addLog(g, `<b>${p.name}</b> : fonds insuffisants.`);
      }
      else if (b && b.type === 'jariya') {
        const a = R.acheterJariya(p, b.id);
        if (a) { addLog(g, `<b>${p.name}</b> finance « ${a.nom} » (+${a.bar} ✦/mois).`); annoncer(g, `${p.name} finance « ${a.nom} » — sadaqa jariya !`, p.color); }
        else addLog(g, `<b>${p.name}</b> : fonds insuffisants.`);
      }
      else if (b && b.type === 'animal') {
        const a = R.acheterAnimal(p, b.id);
        if (a) {
          addLog(g, `<b>${p.name}</b> achète ${a.nom}${a.rev ? ` : +${eur(a.rev)}/mois à chaque paye` : ` : +${a.bar} ✦/mois`}.`);
          annoncer(g, `${p.name} a acheté ${a.nom} !`, p.color);
        }
        else addLog(g, `<b>${p.name}</b> : fonds insuffisants.`);
      }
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
    commerces: p.actifs.length, jariya: p.jariya.length, animaux: (p.animaux || []).length,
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
    annonce: g.annonce || null,
    results: g.phase === 'results' ? R.classement(g.players).map(p => ({ name: p.name, color: p.color, solde: p.solde, barakah: p.barakah, score: p.score, mission: R.MISSIONS.find(x => x.id === p.mission)?.txt, missionOk: p.missionOk })) : null
  };
}
