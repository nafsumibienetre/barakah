/* =========================================================
   BARAKAH — /shared/regles.js
   Logique de jeu PURE : aucune dépendance DOM, aucun aléatoire direct.
   Chaque fonction qui a besoin de hasard reçoit un générateur `rng`
   (fonction () => nombre dans [0,1)) : injecté par le serveur en prod,
   par un générateur déterministe dans les tests.
   Utilisable côté serveur (Node) ET côté client (module ES).
   ========================================================= */

/* ---------- Constantes d'équilibrage (validées par le client — NE PAS MODIFIER sans le signaler) ---------- */
export const NISAB = 5000;
export const SALAIRE = 3500;
export const FITR = 10;                    // zakat al-fitr, €/personne
export const CHARGES_BASE = 2000;          // charges fixes du foyer
export const CHARGES_PAR_PERSONNE = 250;
export const CAPITAL_DEPART = 1500;
/* Décision client (2026-07) : capital identique pour tous = 1500 + 1500 = 3000 €
   (l'épargne aléatoire [0,1500,3500] est abandonnée pour l'équité). */
export const EPARGNE_DEPART = 1500;
export const EPARGNES_DEPART = [0, 1500, 3500]; // conservé pour référence historique
export const TAUX_ZAKAT = 0.025;
export const TOLERANCE_ZAKAT = 1;          // ±1 € accepté
export const BARAKAH_VALEUR = 500;         // 1 barakah = 500 € au score
export const QARD_DELAI_MOIS = 1;          // remboursement à la FIN DU MOIS (décision client 2026-07, ex-2 mois)
export const SEUIL_BESOIN = 800;            // sous ce solde, un joueur est « vraiment dans le besoin » (prêts)
export const BANQUE = -1;                   // créancier « Banque Al-Qard Al-Hassan » : prêt sans intérêt
export const NB_CASES = 30;

export const PCOLORS = ['#F5B942', '#33C2A0', '#F07B6B', '#9B5DE5', '#4EA8DE', '#7FC96B'];

/* ---------- Calendrier hijri ---------- */
export const HIJRI = ['Mouharram', 'Safar', "Rabi' al-awwal", "Rabi' ath-thani",
  'Joumada al-oula', 'Joumada ath-thania', 'Rajab', "Cha'ban",
  'Ramadan', 'Chawwal', "Dhou al-qi'da", 'Dhou al-hijja'];

export const RAMADAN_HIJRI = 9; // Ramadan = 9e mois du calendrier

/** Nom du k-ième mois de la partie (k commence à 1), selon le mois hijri de départ. */
export function monthName(startMonth, k) {
  return HIJRI[(startMonth - 1 + k - 1) % 12];
}

/** Mois hijri de départ d'une partie.
 *  12 mois : année complète depuis Mouharram. Sinon : fenêtre tirée pour toujours
 *  contenir Ramadan (9e mois), quelle que soit la durée (3, 6…). */
export function tirerStartMonth(duree, rng) {
  if (duree >= 12) return 1;
  // startMonth tel que Ramadan (9) tombe dans [1..duree] : startMonth ∈ [10-duree .. 9]
  const bas = RAMADAN_HIJRI - duree + 1;           // ex. 6 mois → 4 ; 3 mois → 7
  return ((bas - 1 + Math.floor(rng() * duree)) % 12 + 12) % 12 + 1;
}

/** Position de Ramadan dans la partie (numéro de mois de jeu, 1-indexé). */
export function moisRamadan(startMonth) {
  return ((RAMADAN_HIJRI - startMonth + 12) % 12) + 1;
}

/* ---------- Plateau ---------- */
export const BOARD = ['paye', 'courrier', 'ilm', 'event', 'rentree', 'sadaqa', 'oppo', 'courrier', 'epreuve', 'qard',
  'ilm', 'event', 'boutique', 'oppo', 'sadaqa', 'rentree', 'epreuve', 'courrier', 'ilm', 'event',
  'qard', 'oppo', 'courrier', 'sadaqa', 'ilm', 'boutique', 'rentree', 'epreuve', 'courrier', 'oppo'];

/* ---------- Boutique ---------- */
export const ACTIFS = [
  { id: 'miel', nom: 'Ruches de miel', d: 'Du miel du village, vendu au marché.', prix: 400, rev: 100 },
  { id: 'epices', nom: "Étal d'épices", d: 'Safran, cumin, ras-el-hanout...', prix: 600, rev: 150 },
  { id: 'boulangerie', nom: 'Part dans la boulangerie', d: 'Le pain chaud ne connaît pas la crise.', prix: 1200, rev: 300 },
  { id: 'librairie', nom: 'Librairie islamique', d: 'Mushafs, livres de fiqh et de sira.', prix: 1600, rev: 400 }
];
export const JARIYA = [
  { id: 'arbres', nom: 'Planter des arbres fruitiers', d: 'Tout être qui en mangera te vaudra une aumône.', prix: 400, bar: 1 },
  { id: 'puits', nom: 'Creuser un puits', d: "De l'eau pure pour tout le village.", prix: 900, bar: 2 },
  { id: 'mosquee', nom: 'Agrandir la mosquée', d: 'Une rangée de plus pour les prières.', prix: 1500, bar: 3 }
];

/* Boutique des animaux (décision client 2026-07) : élevage halal.
   `rev` = revenu €/mois (lait, œufs, laine, élevage) · `bar` = barakah/mois (compagnons). */
export const ANIMAUX = [
  { id: 'poules', nom: 'Poules pondeuses', d: 'Des œufs frais chaque matin, vendus au marché.', prix: 150, rev: 40 },
  { id: 'mouton', nom: 'Mouton', d: 'Sa laine se vend à la filature du village.', prix: 300, rev: 60 },
  { id: 'chienBerger', nom: 'Chien de berger', d: 'Il garde les troupeaux du village contre salaire.', prix: 250, rev: 50 },
  { id: 'vache', nom: 'Vache laitière', d: 'Son lait ne manque jamais de preneurs.', prix: 800, rev: 180 },
  { id: 'dromadaire', nom: 'Dromadaire', d: 'Caravanes et transport de marchandises.', prix: 1100, rev: 220 },
  { id: 'chameau', nom: 'Chameau', d: 'Robuste compagnon des longues routes.', prix: 1300, rev: 260 },
  { id: 'chevalArabe', nom: 'Pur-sang arabe', d: 'Élevage prestigieux, très recherché.', prix: 2000, rev: 400 },
  { id: 'chat', nom: 'Chat', d: 'Compagnon aimé du foyer, il chasse les souris du grenier.', prix: 100, bar: 1 },
  { id: 'oiseaux', nom: 'Oiseaux chanteurs', d: 'Leur chant apaise toute la maisonnée.', prix: 80, bar: 1 }
];

export function rente(p) { return p.actifs.reduce((a, id) => a + ACTIFS.find(x => x.id === id).rev, 0); }
export function jariyaBar(p) { return p.jariya.reduce((a, id) => a + JARIYA.find(x => x.id === id).bar, 0); }
export function renteAnimaux(p) { return (p.animaux || []).reduce((a, id) => a + (ANIMAUX.find(x => x.id === id).rev || 0), 0); }
export function barAnimaux(p) { return (p.animaux || []).reduce((a, id) => a + (ANIMAUX.find(x => x.id === id).bar || 0), 0); }

/* ---------- Missions secrètes ---------- */
export const MISSIONS = [
  { id: 'sadaqa800', txt: 'Donner au moins 800 € en sadaqa pendant la partie', check: p => p.sadaqaTot >= 800 },
  { id: 'haram2', txt: 'Refuser au moins 2 opportunités haram', check: p => (p.refusHaram || 0) >= 2 },
  { id: 'commerce2', txt: 'Posséder au moins 2 commerces du village', check: p => p.actifs.length >= 2 },
  { id: 'quiz3', txt: 'Répondre juste à 3 questions de savoir', check: p => p.quizOk >= 3 },
  { id: 'qard1', txt: 'Accorder au moins un qard hassan', check: p => (p.qardsDonnes || 0) >= 1 },
  { id: 'riche8', txt: 'Finir la partie avec plus de 8 000 € (avant zakat)', check: p => p.solde >= 8000 }
];

/* ---------- Création de partie ---------- */
export function creerJoueur(name, index, rng) {
  return {
    name, color: PCOLORS[index], pos: 0, mois: 1,
    famille: 1 + Math.floor(rng() * 4),
    solde: CAPITAL_DEPART + EPARGNE_DEPART,   // capital identique pour tous (3000 €)
    illicite: 0, barakah: 0, sadaqaTot: 0, quizOk: 0,
    fini: false, started: false, tries: 0,
    prets: [], dettes: [], actifs: [], jariya: [], animaux: [],
    fitrOk: true, zakatExacte: false, purifie: true,
    refusHaram: 0, qardsDonnes: 0, mission: null, missionOk: false
  };
}

export function nouvellePartie(names, duree, rng) {
  const startMonth = tirerStartMonth(duree, rng);
  const players = names.map((n, i) => creerJoueur(n, i, rng));
  const mpool = melanger([...MISSIONS], rng);
  players.forEach((p, i) => { p.mission = mpool[i % mpool.length].id; });
  return {
    duree, startMonth, ramadan: moisRamadan(startMonth),
    tour: 0, players, settled: false, missionsDone: false
  };
}

/** Mélange de Fisher-Yates (le tri par comparateur aléatoire du prototype est biaisé). */
export function melanger(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Règle de départ (un 6 pour sortir, pitié au 3e essai) ---------- */
/** Retourne {started, pitie} et met à jour p.started / p.tries. */
export function tenterDepart(p, de) {
  if (p.started) return { started: true, pitie: false };
  if (de === 6) { p.started = true; return { started: true, pitie: false }; }
  p.tries = (p.tries || 0) + 1;
  if (p.tries >= 3) { p.started = true; return { started: true, pitie: true }; }
  return { started: false, pitie: false };
}

/* ---------- Fin de mois ---------- */
export function chargesDe(p) { return CHARGES_BASE + CHARGES_PAR_PERSONNE * p.famille; }

/** Applique la paye + charges + rentes (commerces ET animaux) + barakah (jariya ET animaux)
 *  + échéances de prêts. La banque est prélevée automatiquement (sans intérêt) ;
 *  les dettes envers des JOUEURS échues sont retournées dans `dettesDues` : le moteur
 *  demande au joueur « payer oui/non » (décision client 2026-07). */
export function finDeMois(p, players) {
  const finished = p.mois;
  const charges = chargesDe(p);
  const revCommerces = rente(p), revAnimaux = renteAnimaux(p);
  const jbJariya = jariyaBar(p), jbAnimaux = barAnimaux(p);
  const rev = revCommerces + revAnimaux;
  const jb = jbJariya + jbAnimaux;
  if (jb) p.barakah += jb;
  const net = SALAIRE - charges + rev;
  p.solde += net;

  const remboursements = [];
  const dettesDues = [];
  p.dettes = p.dettes.filter(d => {
    if (d.due <= finished + 1) {
      if (d.to === BANQUE) {                       // banque : remboursement automatique, exact
        p.solde -= d.m;
        remboursements.push({ type: 'banque', m: d.m });
        return false;
      }
      dettesDues.push(d);                          // joueur : le moteur demandera « payer ? »
      return true;
    }
    return true;
  });
  p.prets = p.prets.filter(pr => {
    if (pr.due <= finished + 1) {
      p.solde += pr.m;
      remboursements.push({ type: 'pret', m: pr.m });
      return false;
    }
    return true;
  });

  p.mois++;
  if (p.mois > 0 && p.moisMax !== undefined && p.mois > p.moisMax) p.fini = true;
  return { finished, charges, rev, revCommerces, revAnimaux, jb, jbJariya, jbAnimaux, net, remboursements, dettesDues };
}

/** Rembourse une dette (envers un joueur) : transfert exact, dette retirée. */
export function rembourserDette(p, players, d) {
  p.solde -= d.m;
  if (d.to >= 0) players[d.to].solde += d.m;
  const i = p.dettes.indexOf(d);
  if (i >= 0) p.dettes.splice(i, 1);
}

/** Reporte une dette d'un mois : autorisé mais mal vu (−1 barakah). */
export function reporterDette(p, d) {
  d.due += 1;
  p.barakah -= 1;
}

/** Emprunt à la Banque Al-Qard Al-Hassan : sans intérêt, prélevé à la prochaine paye. */
export function emprunterBanque(p, m) {
  p.solde += m;
  p.dettes.push({ to: BANQUE, m, due: p.mois + QARD_DELAI_MOIS });
}

/** Marque le joueur fini si son mois dépasse la durée de partie. */
export function verifierFin(p, duree) {
  if (p.mois > duree) p.fini = true;
  return p.fini;
}

/** Mois GLOBAL de la partie (calendrier commun) : celui du joueur le moins avancé.
    La paye reste individuelle (à chaque tour de plateau), mais l'affichage du
    calendrier et le bonus Ramadan ×2 suivent ce mois partagé. */
export function moisGlobal(players, duree) {
  const actifs = players.filter(p => !p.fini);
  if (!actifs.length) return duree;
  return Math.min(duree, Math.min(...actifs.map(p => p.mois)));
}

/* ---------- Zakat al-fitr ---------- */
export function fitrDu(p) { return FITR * p.famille; }

export function payerFitr(p, aTemps) {
  p.solde -= fitrDu(p);
  if (aTemps) { p.barakah += 1; }
  else { p.barakah -= 1; p.fitrOk = false; }
}

/* ---------- Sadaqa ---------- */
/** Barakah gagnée pour un don de `montant` (multiples de 100), ×2 pendant Ramadan. */
export function barakahSadaqa(montant, ramadan) {
  return (montant / 100) * (ramadan ? 2 : 1);
}

export function donnerSadaqa(p, montant, ramadan) {
  const b = barakahSadaqa(montant, ramadan);
  p.solde -= montant; p.sadaqaTot += montant; p.barakah += b;
  return b;
}

/* ---------- Qard hassan ---------- */
/** Prêt entre joueurs : le prêteur `p` aide `needy`. Retourne false si fonds insuffisants. */
export function preterQardJoueur(p, needy, m, players) {
  if (p.solde < m) return false;
  p.solde -= m; needy.solde += m;
  p.barakah += 3; p.qardsDonnes = (p.qardsDonnes || 0) + 1;
  needy.dettes.push({ to: players.indexOf(p), m, due: needy.mois + QARD_DELAI_MOIS });
  return true;
}

/** Prêt à un PNJ. Retourne false si fonds insuffisants. */
export function preterQardPNJ(p, m) {
  if (p.solde < m) return false;
  p.solde -= m; p.barakah += 2; p.qardsDonnes = (p.qardsDonnes || 0) + 1;
  p.prets.push({ m, due: p.mois + QARD_DELAI_MOIS });
  return true;
}

/* ---------- Opportunités ---------- */
/** Accepter une opportunité haram : le gain part dans le pot illicite. */
export function accepterHaram(p, gain) {
  p.illicite += gain; p.purifie = false;
}

/** Accepter une opportunité halal : résultat aléatoire (60 % de réussite).
 *  Retourne {gagne, res} ou false si fonds insuffisants. */
export function accepterHalal(p, mise, rng) {
  if (p.solde < mise) return false;
  const gagne = rng() < 0.6;
  const res = gagne ? Math.round(mise * 0.6) : -Math.round(mise * 0.5);
  p.solde += res;
  return { gagne, res };
}

/** Refuser une opportunité. +2 barakah si c'était haram. */
export function refuserOppo(p, haram) {
  if (haram) { p.barakah += 2; p.refusHaram = (p.refusHaram || 0) + 1; return 2; }
  return 0;
}

/* ---------- Boutique ---------- */
export function acheterActif(p, id) {
  const a = ACTIFS.find(x => x.id === id);
  if (!a || p.actifs.includes(id) || p.solde < a.prix) return false;
  p.solde -= a.prix; p.actifs.push(id);
  return a;
}

export function acheterJariya(p, id) {
  const a = JARIYA.find(x => x.id === id);
  if (!a || p.jariya.includes(id) || p.solde < a.prix) return false;
  p.solde -= a.prix; p.jariya.push(id); p.sadaqaTot += a.prix;
  return a;
}

export function acheterAnimal(p, id) {
  const a = ANIMAUX.find(x => x.id === id);
  if (!a || !p.animaux || p.animaux.includes(id) || p.solde < a.prix) return false;
  p.solde -= a.prix; p.animaux.push(id);
  return a;
}

/* ---------- Fin de partie ---------- */
/** Règlement automatique des prêts/dettes en cours avant la zakat.
    Les dettes envers la banque (to = BANQUE) sont prélevées sans créditer personne. */
export function reglerComptes(players) {
  players.forEach(p => {
    p.prets.forEach(pr => { p.solde += pr.m; });
    p.prets = [];
    p.dettes.forEach(d => { p.solde -= d.m; if (d.to >= 0) players[d.to].solde += d.m; });
    p.dettes = [];
  });
}

/** Purification de l'argent illicite. `donner` true = purification volontaire, false = confiscation + malus. */
export function purifier(p, donner) {
  p.illicite = 0; p.purifie = true;
  if (!donner) p.barakah -= 2;
}

/** Évalue les missions secrètes (+5 barakah si réussie). */
export function evaluerMissions(players) {
  players.forEach(p => {
    const m = MISSIONS.find(x => x.id === p.mission);
    p.missionOk = m ? m.check(p) : false;
    if (p.missionOk) p.barakah += 5;
  });
}

/* ---------- Zakat ---------- */
/** Montant de zakat attendu pour une richesse donnée. */
export function zakatAttendue(solde) {
  return solde >= NISAB ? Math.round(solde * TAUX_ZAKAT) : 0;
}

/** Le joueur saisit `val` ; vérifie ±1 €, prélève le bon montant, applique bonus/malus.
 *  Retourne {ok, attendu}. */
export function soumettreZakat(p, val) {
  const attendu = zakatAttendue(p.solde);
  const ok = Math.abs(val - attendu) <= TOLERANCE_ZAKAT;
  if (ok) { p.zakatExacte = true; p.barakah += 3; }
  else { p.barakah -= 1; }
  p.solde -= attendu;
  return { ok, attendu };
}

/* ---------- Score & classement ---------- */
export function score(p) { return p.solde + p.barakah * BARAKAH_VALEUR; }

export function classement(players) {
  return players.map(p => ({ ...p, score: score(p) })).sort((a, b) => b.score - a.score);
}
