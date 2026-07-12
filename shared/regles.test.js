/* Tests de la logique pure — lancer avec : node --test shared/ */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NISAB, SALAIRE, FITR, QARD_DELAI_MOIS,
  monthName, tirerStartMonth, moisRamadan, HIJRI, RAMADAN_HIJRI,
  BOARD, NB_CASES, ACTIFS, JARIYA, rente, jariyaBar, MISSIONS,
  creerJoueur, nouvellePartie, melanger, tenterDepart, moisGlobal,
  chargesDe, finDeMois, verifierFin, fitrDu, payerFitr,
  barakahSadaqa, donnerSadaqa, preterQardJoueur, preterQardPNJ,
  accepterHaram, accepterHalal, refuserOppo,
  acheterActif, acheterJariya, acheterAnimal, ANIMAUX, renteAnimaux, barAnimaux,
  rembourserDette, reporterDette, emprunterBanque, BANQUE, SEUIL_BESOIN,
  reglerComptes, purifier, evaluerMissions,
  zakatAttendue, soumettreZakat, score, classement
} from './regles.js';

/* Générateur déterministe (suite pseudo-aléatoire reproductible) */
function rngFixe(seed = 42) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const rngConst = v => () => v;

function joueurTest(over = {}) {
  return Object.assign(creerJoueur('Test', 0, rngConst(0)), over);
}

/* ---------- Plateau ---------- */
test('le plateau a exactement 30 cases, toutes d\'un type connu', () => {
  assert.equal(BOARD.length, NB_CASES);
  const types = new Set(['paye', 'courrier', 'ilm', 'event', 'rentree', 'sadaqa', 'oppo', 'epreuve', 'qard', 'boutique']);
  for (const t of BOARD) assert.ok(types.has(t), `type inconnu : ${t}`);
  assert.equal(BOARD[0], 'paye');
  assert.equal(BOARD.filter(t => t === 'boutique').length, 2);
});

/* ---------- Calendrier hijri ---------- */
test('Ramadan est toujours dans la fenêtre de jeu, sur 6 et 12 mois', () => {
  const rng = rngFixe(7);
  for (let i = 0; i < 200; i++) {
    for (const duree of [3, 6, 12]) {
      const start = tirerStartMonth(duree, rng);
      const ram = moisRamadan(start);
      assert.ok(ram >= 1 && ram <= duree, `Ramadan mois ${ram} hors partie de ${duree} mois (départ ${start})`);
      // le mois de jeu "ram" doit bien s'appeler Ramadan
      assert.equal(monthName(start, ram), 'Ramadan');
    }
  }
});

test('partie de 12 mois : année complète depuis Mouharram, Ramadan = 9e mois', () => {
  const start = tirerStartMonth(12, rngConst(0.99));
  assert.equal(start, 1);
  assert.equal(monthName(start, 1), 'Mouharram');
  assert.equal(moisRamadan(start), RAMADAN_HIJRI);
  assert.equal(monthName(start, 12), HIJRI[11]);
});

/* ---------- Règle du 6 au départ ---------- */
test('il faut un 6 pour démarrer, pitié au 3e essai raté', () => {
  const p = joueurTest();
  assert.deepEqual(tenterDepart(p, 3), { started: false, pitie: false });
  assert.deepEqual(tenterDepart(p, 5), { started: false, pitie: false });
  assert.deepEqual(tenterDepart(p, 2), { started: true, pitie: true });
  const q = joueurTest();
  assert.deepEqual(tenterDepart(q, 6), { started: true, pitie: false });
  assert.equal(q.tries, 0);
});

/* ---------- Économie mensuelle ---------- */
test('économie de fin de mois : net = salaire − charges + rentes (~1 000 €/mois pour famille moyenne)', () => {
  const players = [joueurTest({ famille: 2, solde: 1000 })];
  const r = finDeMois(players[0], players);
  assert.equal(r.charges, 2000 + 250 * 2);
  assert.equal(r.net, SALAIRE - 2500);          // 1 000 €
  assert.equal(players[0].solde, 1000 + 1000);
  assert.equal(players[0].mois, 2);
});

test('les commerces rapportent leur rente chaque mois, la jariya sa barakah', () => {
  const players = [joueurTest({ famille: 1, solde: 0, actifs: ['miel', 'boulangerie'], jariya: ['puits'] })];
  const p = players[0];
  assert.equal(rente(p), 100 + 300);
  assert.equal(jariyaBar(p), 2);
  const r = finDeMois(p, players);
  assert.equal(r.rev, 400);
  assert.equal(r.jb, 2);
  assert.equal(p.barakah, 2);
  assert.equal(p.solde, SALAIRE - 2250 + 400);
});

/* ---------- Qard hassan ---------- */
test('qard entre joueurs : dû à la FIN DU MOIS, remboursement au choix (payer / reporter −1 ✦)', () => {
  const preteur = joueurTest({ solde: 2000 });
  const needy = Object.assign(creerJoueur('Needy', 1, rngConst(0)), { solde: 100, mois: 3 });
  const players = [preteur, needy];

  assert.equal(QARD_DELAI_MOIS, 1);             // décision client : fin du mois
  assert.ok(preterQardJoueur(preteur, needy, 500, players));
  assert.equal(preteur.solde, 1500);
  assert.equal(needy.solde, 600);
  assert.equal(preteur.barakah, 3);
  assert.deepEqual(needy.dettes, [{ to: 0, m: 500, due: 4 }]);

  // fin du mois 3 : la dette est DUE mais pas payée automatiquement → choix du joueur
  const r = finDeMois(needy, players);
  assert.equal(r.dettesDues.length, 1);
  assert.equal(needy.dettes.length, 1);         // en attente du choix
  assert.equal(preteur.solde, 1500);            // pas encore remboursé

  // choix « reporter » : −1 barakah, échéance +1 mois
  reporterDette(needy, needy.dettes[0]);
  assert.equal(needy.barakah, -1);
  assert.equal(needy.dettes[0].due, 5);

  // choix « payer » : transfert exact, dette soldée
  rembourserDette(needy, players, needy.dettes[0]);
  assert.equal(preteur.solde, 2000);            // remboursé exactement, pas un centime de plus
  assert.equal(needy.dettes.length, 0);
});

test('qard PNJ : le prêteur récupère exactement sa mise à la fin du mois', () => {
  const players = [joueurTest({ solde: 1000, mois: 1 })];
  const p = players[0];
  assert.ok(preterQardPNJ(p, 600));
  assert.equal(p.solde, 400);
  assert.equal(p.barakah, 2);
  finDeMois(p, players);                        // due=2 <= 1+1 → remboursé à la fin du mois
  assert.equal(p.prets.length, 0);
});

test('banque halal : prêt sans intérêt, prélevé automatiquement à la paye suivante', () => {
  const players = [joueurTest({ solde: 200, mois: 2, famille: 2 })];
  const p = players[0];
  emprunterBanque(p, 500);
  assert.equal(p.solde, 700);
  assert.deepEqual(p.dettes, [{ to: BANQUE, m: 500, due: 3 }]);
  const r = finDeMois(p, players);              // fin du mois 2 → banque prélevée sans choix
  assert.equal(p.dettes.length, 0);
  assert.deepEqual(r.remboursements, [{ type: 'banque', m: 500 }]);
  assert.equal(p.solde, 700 + r.net - 500);     // exactement 500 rendus, zéro intérêt
  // règlement de fin de partie : la banque ne crédite personne
  emprunterBanque(p, 300);
  const avant = p.solde;
  reglerComptes(players);
  assert.equal(p.solde, avant - 300);
});

test('animaux : revenus et barakah mensuels, achat unique, fonds vérifiés', () => {
  const players = [joueurTest({ solde: 1000, famille: 1, animaux: [] })];
  const p = players[0];
  assert.ok(acheterAnimal(p, 'vache'));                  // 1000 → 200
  assert.ok(acheterAnimal(p, 'chat'));                   // 200 → 100
  assert.equal(acheterAnimal(p, 'vache'), false);        // déjà possédée
  assert.equal(acheterAnimal(p, 'chevalArabe'), false);  // trop cher (2000 > 100)
  assert.equal(renteAnimaux(p), 180);
  assert.equal(barAnimaux(p), 1);
  const r = finDeMois(p, players);
  assert.equal(r.revAnimaux, 180);
  assert.equal(r.jbAnimaux, 1);
  assert.equal(p.barakah, 1);
});

test('qard refusé si fonds insuffisants', () => {
  const p = joueurTest({ solde: 100 });
  assert.equal(preterQardPNJ(p, 600), false);
  assert.equal(p.solde, 100);
});

/* ---------- Sadaqa ---------- */
test('sadaqa : 1 barakah par 100 €, doublée pendant Ramadan', () => {
  assert.equal(barakahSadaqa(300, false), 3);
  assert.equal(barakahSadaqa(300, true), 6);
  const p = joueurTest({ solde: 1000 });
  donnerSadaqa(p, 500, true);
  assert.equal(p.solde, 500);
  assert.equal(p.sadaqaTot, 500);
  assert.equal(p.barakah, 10);
});

/* ---------- Zakat al-fitr ---------- */
test('zakat al-fitr : 10 €/personne, +1 barakah à temps, −1 en retard', () => {
  const p = joueurTest({ famille: 4, solde: 100 });
  assert.equal(fitrDu(p), 40);
  payerFitr(p, true);
  assert.equal(p.solde, 60);
  assert.equal(p.barakah, 1);
  const q = joueurTest({ famille: 2, solde: 100 });
  payerFitr(q, false);
  assert.equal(q.barakah, -1);
  assert.equal(q.fitrOk, false);
});

/* ---------- Opportunités ---------- */
test('accepter du haram crédite le pot illicite, pas le solde', () => {
  const p = joueurTest({ solde: 1000 });
  accepterHaram(p, 800);
  assert.equal(p.solde, 1000);
  assert.equal(p.illicite, 800);
  assert.equal(p.purifie, false);
});

test('investissement halal : +60 % de la mise si réussite, −50 % sinon', () => {
  const p = joueurTest({ solde: 1000 });
  const g = accepterHalal(p, 500, rngConst(0.1));   // < .6 → gagne
  assert.deepEqual(g, { gagne: true, res: 300 });
  assert.equal(p.solde, 1300);
  const q = joueurTest({ solde: 1000 });
  const l = accepterHalal(q, 500, rngConst(0.9));   // ≥ .6 → perd
  assert.deepEqual(l, { gagne: false, res: -250 });
  assert.equal(q.solde, 750);
  assert.equal(accepterHalal(joueurTest({ solde: 100 }), 500, rngConst(0)), false);
});

test('refuser un piège haram : +2 barakah et compteur de vigilance', () => {
  const p = joueurTest();
  assert.equal(refuserOppo(p, true), 2);
  assert.equal(p.barakah, 2);
  assert.equal(p.refusHaram, 1);
  assert.equal(refuserOppo(p, false), 0);
  assert.equal(p.refusHaram, 1);
});

/* ---------- Boutique ---------- */
test('achat de commerce : une seule fois, fonds vérifiés', () => {
  const p = joueurTest({ solde: 500 });
  const a = acheterActif(p, 'miel');
  assert.equal(a.rev, 100);
  assert.equal(p.solde, 100);
  assert.equal(acheterActif(p, 'miel'), false);       // déjà possédé
  assert.equal(acheterActif(p, 'librairie'), false);  // trop cher
});

test('sadaqa jariya : achat compté dans le total sadaqa', () => {
  const p = joueurTest({ solde: 1000 });
  const a = acheterJariya(p, 'puits');
  assert.equal(a.bar, 2);
  assert.equal(p.solde, 100);
  assert.equal(p.sadaqaTot, 900);
});

/* ---------- Fin de partie ---------- */
test('règlement des comptes : tous les prêts/dettes soldés avant la zakat', () => {
  const a = joueurTest({ solde: 1000 });
  const b = Object.assign(creerJoueur('B', 1, rngConst(0)), { solde: 500 });
  const players = [a, b];
  a.prets.push({ m: 200, due: 99 });                 // prêt PNJ jamais échu
  b.dettes.push({ to: 0, m: 300, due: 99 });         // dette envers a jamais échue
  reglerComptes(players);
  assert.equal(a.solde, 1000 + 200 + 300);
  assert.equal(b.solde, 200);
  assert.equal(a.prets.length + b.dettes.length, 0);
});

test('purification : volontaire sans malus, confisquée −2 barakah', () => {
  const p = joueurTest({ illicite: 800, purifie: false });
  purifier(p, true);
  assert.equal(p.illicite, 0);
  assert.equal(p.barakah, 0);
  const q = joueurTest({ illicite: 800, purifie: false });
  purifier(q, false);
  assert.equal(q.barakah, -2);
});

test('les 6 missions secrètes s\'évaluent correctement', () => {
  const cas = [
    ['sadaqa800', { sadaqaTot: 800 }, { sadaqaTot: 799 }],
    ['haram2', { refusHaram: 2 }, { refusHaram: 1 }],
    ['commerce2', { actifs: ['miel', 'epices'] }, { actifs: ['miel'] }],
    ['quiz3', { quizOk: 3 }, { quizOk: 2 }],
    ['qard1', { qardsDonnes: 1 }, { qardsDonnes: 0 }],
    ['riche8', { solde: 8000 }, { solde: 7999 }]
  ];
  for (const [id, okOver, koOver] of cas) {
    const ok = joueurTest({ mission: id, ...okOver });
    const ko = joueurTest({ mission: id, ...koOver });
    evaluerMissions([ok, ko]);
    assert.equal(ok.missionOk, true, `${id} devrait réussir`);
    assert.equal(ok.barakah >= 5, true);
    assert.equal(ko.missionOk, false, `${id} devrait échouer`);
  }
});

/* ---------- Zakat ---------- */
test('zakat : 2,5 % si ≥ nisab, 0 sinon', () => {
  assert.equal(zakatAttendue(NISAB), 125);
  assert.equal(zakatAttendue(NISAB - 1), 0);
  assert.equal(zakatAttendue(10000), 250);
  assert.equal(zakatAttendue(9500), 238);           // arrondi
});

test('saisie zakat : tolérance ±1 €, +3 barakah si exacte, −1 sinon, toujours le bon montant prélevé', () => {
  const p = joueurTest({ solde: 10000 });
  const r = soumettreZakat(p, 251);                  // 250 attendu, ±1 → ok
  assert.deepEqual(r, { ok: true, attendu: 250 });
  assert.equal(p.solde, 9750);
  assert.equal(p.barakah, 3);

  const q = joueurTest({ solde: 10000 });
  const r2 = soumettreZakat(q, 100);
  assert.equal(r2.ok, false);
  assert.equal(q.solde, 9750);                       // le bon montant est prélevé quand même
  assert.equal(q.barakah, -1);

  const sous = joueurTest({ solde: 3000 });
  const r3 = soumettreZakat(sous, 0);                // sous nisab : 0 est la bonne réponse
  assert.deepEqual(r3, { ok: true, attendu: 0 });
  assert.equal(sous.solde, 3000);
});

/* ---------- Score ---------- */
test('score = fortune nette + barakah × 500, classement décroissant', () => {
  const a = joueurTest({ solde: 5000, barakah: 10 }); // 10 000
  const b = Object.assign(creerJoueur('B', 1, rngConst(0)), { solde: 9000, barakah: 1 }); // 9 500
  assert.equal(score(a), 10000);
  const cl = classement([b, a]);
  assert.equal(cl[0].name, 'Test');
  assert.equal(cl[1].score, 9500);
});

/* ---------- Création de partie ---------- */
test('nouvelle partie : missions distribuées, capital de départ IDENTIQUE pour tous (3000 €)', () => {
  const g = nouvellePartie(['A', 'B', 'C', 'D', 'E', 'F'], 6, rngFixe(3));
  assert.equal(g.players.length, 6);
  // 6 joueurs, 6 missions dans le pool → toutes distinctes
  assert.equal(new Set(g.players.map(p => p.mission)).size, 6);
  for (const p of g.players) {
    assert.equal(p.solde, 3000, `capital inattendu : ${p.solde}`);
    assert.ok(p.famille >= 1 && p.famille <= 4);
  }
  assert.ok(g.ramadan >= 1 && g.ramadan <= 6);
});

test('calendrier commun : le mois global est celui du joueur le moins avancé', () => {
  const a = joueurTest({ mois: 3 });
  const b = Object.assign(creerJoueur('B', 1, rngConst(0)), { mois: 5 });
  assert.equal(moisGlobal([a, b], 6), 3);
  a.fini = true; a.mois = 7;
  assert.equal(moisGlobal([a, b], 6), 5);           // les finis ne comptent plus
  b.fini = true;
  assert.equal(moisGlobal([a, b], 6), 6);           // tous finis → mois = durée
  assert.equal(moisGlobal([joueurTest({ mois: 9 })], 6), 6); // plafonné à la durée
});

test('melanger : permutation complète, déterministe à seed égale', () => {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8];
  const m1 = melanger(arr, rngFixe(5));
  const m2 = melanger(arr, rngFixe(5));
  assert.deepEqual([...m1].sort((a, b) => a - b), arr);
  assert.deepEqual(m1, m2);
  assert.deepEqual(arr, [1, 2, 3, 4, 5, 6, 7, 8]); // original intact
});
