/* =========================================================
   BARAKAH — /shared/cartes.js
   Données des paquets de cartes et du quiz.
   Côté serveur : seule source de vérité pour les tirages.
   (Le quiz passera plus tard dans un JSON éditable par le client,
   avec champs `source` et `divergence` — objectif 2.)
   ========================================================= */

export const COURRIER = [
  { t: 'Régularisation de charges', d: 'Le syndic réclame un complément annuel.', m: -310 },
  { t: "Facture d'électricité", d: 'Le chauffage de cet hiver a coûté cher.', m: -140 },
  { t: 'Forfait téléphone', d: 'Petit prélèvement mensuel.', m: -45 },
  { t: 'Courses du mois', d: 'Le frigo était vide.', m: -220 },
  { t: 'Assurance auto', d: "L'échéance annuelle est arrivée.", m: -320 },
  { t: 'Invitation à un walima', don: true, d: 'Un ami se marie ! Tu offres un cadeau. (+1 barakah)', m: -120, b: 1, pic: 'walima' },
  { t: 'Abonnement internet', d: 'Indispensable pour ton travail.', m: -40 },
  { t: "Facture d'eau", d: "Rien d'anormal ce trimestre.", m: -85 }
];

export const RENTREE = [
  { t: 'Prime au travail', d: 'Ton sérieux a été récompensé.', m: 300 },
  { t: "Vente d'un meuble", d: 'Ta vieille armoire a trouvé preneur.', m: 150 },
  { t: 'Cadeau de ta grand-mère', d: '"Prends, mon enfant, ne dis rien."', m: 200, pic: 'grandmere' },
  { t: 'Remboursement des impôts', d: 'Un trop-perçu te revient.', m: 220 },
  { t: 'Mission freelance', d: 'Un petit contrat bien payé.', m: 350 }
];

export const EVENTS = [
  { t: 'Naissance dans la famille', don: true, d: 'Mabrouk ! Tu offres un cadeau au nouveau-né. (+1 barakah)', m: -100, b: 1, pic: 'maman' },
  { t: "Le lave-linge rend l'âme", d: 'Il faut le remplacer.', m: -280 },
  { t: "Repas de l'Aïd", don: true, d: 'Tu invites toute la famille. (+1 barakah)', m: -180, b: 1, pic: 'shemagh' },
  { t: 'Visite à un malade', don: true, d: 'Tu apportes des fruits et du réconfort. (+2 barakah)', m: -30, b: 2, pic: 'panier' },
  { t: 'Voisin dans le besoin', don: true, d: 'Tu lui déposes un repas discrètement. (+2 barakah)', m: -40, b: 2, pic: 'ghutra' }
];

export const EPREUVES = [
  { t: 'Panne de voiture', d: 'Le garagiste est formel : embrayage.', m: -400, pic: 'ouvrier' },
  { t: 'Rage de dents', d: 'Le dentiste ne fait pas de cadeau.', m: -260 },
  { t: 'Amende de stationnement', d: 'Cinq minutes de trop...', m: -90 },
  { t: 'Téléphone cassé', d: "L'écran n'a pas survécu à la chute.", m: -350 },
  { t: "Fuite d'eau", d: 'Le plombier est venu en urgence.', m: -210, pic: 'ouvrier' }
];

export const OPPOS = [
  { t: 'Placement bancaire à 8% garanti', d: '"Zéro risque, intérêts garantis chaque mois !"',
    haram: true, gain: 800, exp: "C'est du RIBA : un gain garanti sans risque ni effort est de l'intérêt, formellement interdit. Le profit licite se mérite par un vrai partage du risque." },
  { t: 'Ticket de loterie', d: '"Jackpot de 10 000 € cette semaine !"',
    haram: true, gain: 1000, exp: "C'est du MAYSIR (jeu de hasard) : gagner ou perdre par pur hasard est interdit." },
  { t: 'Parts dans un bar-tabac', d: 'Un contact te propose 15% des bénéfices.',
    haram: true, gain: 600, exp: "S'associer à un commerce dont l'activité principale est haram (alcool, jeux) est interdit, même si les bénéfices sont bons." },
  { t: 'Vente d\'un produit "à venir"', d: '"Paye maintenant, on ne sait pas encore ce que tu recevras ni quand !"',
    haram: true, gain: 500, exp: "C'est du GHARAR : une incertitude excessive sur l'objet de la vente rend la transaction illicite." },
  { t: 'Association dans une épicerie halal', d: 'Ton ami ouvre une épicerie et cherche un associé. Partage des profits ET des pertes.',
    haram: false, mise: 500, exp: "Investissement licite : partage réel du risque (moucharaka). Le profit n'est jamais garanti — c'est justement ce qui le rend halal." },
  { t: 'Achat-revente de livres', d: 'Un lot de livres islamiques à petit prix, à revendre en ligne.',
    haram: false, mise: 300, exp: 'Commerce licite : tu achètes, tu possèdes, tu revends. Le risque commercial normal est légitime.' },
  { t: 'Financement participatif halal', d: 'Une startup de mode pudique cherche des investisseurs, contrat de moudaraba.',
    haram: false, mise: 400, exp: "La moudaraba est un contrat licite : l'un apporte le capital, l'autre le travail, et les profits sont partagés selon un ratio convenu." }
];

export const QUIZ = [
  { n: 1, q: "La zakat est le combientième pilier de l'islam ?", o: ['Le 2e', 'Le 3e', 'Le 5e'], a: 1, e: "Les cinq piliers : l'attestation de foi, la prière, la zakat, le jeûne du Ramadan et le pèlerinage." },
  { n: 1, q: "Quel est le taux de la zakat sur l'argent épargné ?", o: ['2,5 %', '5 %', '10 %'], a: 0, e: "La zakat sur l'or, l'argent et les liquidités est de 2,5 % (1/40e)." },
  { n: 1, q: "Qu'est-ce que le nisab ?", o: ['La date de paiement', 'Le seuil de richesse rendant la zakat obligatoire', 'Le collecteur de la zakat'], a: 1, e: "En dessous du nisab (85 g d'or ou 595 g d'argent), la zakat n'est pas due." },
  { n: 1, q: "Qu'est-ce que le hawl ?", o: ['Une année lunaire complète de possession', 'Le mois de Ramadan', "Le jour de l'Aïd"], a: 0, e: "La zakat sur l'épargne n'est due qu'après une année lunaire complète de possession du nisab." },
  { n: 1, q: 'Différence entre zakat et sadaqa ?', o: ['Aucune', 'La zakat est obligatoire, la sadaqa volontaire', "L'inverse"], a: 1, e: 'La zakat est un pilier avec des règles précises ; la sadaqa est une aumône volontaire.' },
  { n: 1, q: 'Quand payer la zakat al-fitr au plus tard ?', o: ["Avant la prière de l'Aïd", 'Pendant Chawwal', "N'importe quand"], a: 0, e: "Payée après la prière de l'Aïd, elle devient une simple sadaqa : l'obligation n'est pas correctement remplie." },
  { n: 1, q: 'Que signifie "zakat" en arabe ?', o: ['Purification et croissance', 'Obligation', 'Partage'], a: 0, e: "La zakat purifie les biens et l'âme, et fait croître ce qui reste par la bénédiction." },
  { n: 2, q: 'Combien de catégories de bénéficiaires de la zakat ?', o: ['5', '8', '12'], a: 1, e: 'Huit catégories, énumérées dans la sourate At-Tawba (9:60).' },
  { n: 2, q: 'Peut-on donner sa zakat à ses parents ou enfants ?', o: ['Oui, prioritaires', 'Non, on a déjà leur charge', 'Seulement au Ramadan'], a: 1, e: 'On ne donne pas sa zakat aux personnes dont on a déjà la charge. La sadaqa volontaire, elle, reste méritoire.' },
  { n: 2, q: 'Ta résidence principale est-elle soumise à la zakat ?', o: ['Oui, 2,5 %/an', "Non, bien d'usage personnel", 'Si elle est grande'], a: 1, e: "Les biens d'usage (maison, voiture, meubles) ne sont pas zakatables. Seuls les biens de croissance le sont." },
  { n: 2, q: "L'argent prêté à un ami fiable compte-t-il dans ta zakat ?", o: ['Oui, une bonne créance reste zakatable', 'Non', "C'est l'emprunteur qui paye"], a: 0, e: 'Une créance dont on espère le remboursement reste dans le calcul du prêteur, selon la majorité des savants.' },
  { n: 2, q: 'Zakat sur les récoltes agricoles ?', o: ['2,5 %', '10 % (pluie) / 5 % (irrigation à frais)', '20 %'], a: 1, e: "Taux différent de l'argent, et payable dès la moisson, sans hawl." },
  { n: 2, q: 'Que faire des intérêts bancaires (riba) reçus ?', o: ['Les garder', "S'en purifier en les donnant, sans compter de sadaqa", 'Les compter dans la zakat'], a: 1, e: "L'argent du riba est illicite : on s'en débarrasse sans en attendre de récompense, car Allah n'accepte que ce qui est pur." },
  { n: 2, q: "Le stock d'un commerçant est-il zakatable ?", o: ['Non', 'Oui, valeur marchande à 2,5 %', 'Oui, à 10 %'], a: 1, e: 'Les marchandises destinées à la vente sont évaluées à leur valeur marchande et soumises à 2,5 %.' },
  { n: 3, q: 'Les bijoux en or portés par une femme sont-ils zakatables ?', o: ['Oui, partout', 'Non, jamais', 'Les écoles divergent'], a: 2, e: "Zakatables selon l'école hanafite ; exemptés (usage personnel) selon la majorité. Un point de divergence classique." },
  { n: 3, q: 'Peut-on déduire ses dettes du calcul de la zakat ?', o: ['Toujours', 'Jamais', 'Les écoles divergent'], a: 2, e: "Beaucoup de savants contemporains déduisent les échéances de l'année en cours, mais pas la totalité d'un crédit long." },
  { n: 3, q: 'Ton épargne passe sous le nisab en milieu de hawl puis remonte...', o: ['Rien ne change', "Les écoles divergent sur l'interruption du hawl", 'La zakat double'], a: 1, e: "Pour la majorité, le hawl est interrompu et repart de zéro ; l'école hanafite ne regarde que le début et la fin de l'année." },
  { n: 3, q: 'Lequel de ces cas relève du maysir ?', o: ['Un ticket de loterie', 'Un commerce halal risqué', 'Un prêt sans intérêt'], a: 0, e: 'Le maysir = gagner ou perdre par pur hasard. Le risque commercial normal, lui, est légitime.' },
  { n: 3, q: "Qu'est-ce que le gharar ?", o: ['Un impôt', 'Une incertitude excessive dans une vente', 'Une réduction'], a: 1, e: "Vendre ce qu'on ne possède pas ou un objet indéfini relève du gharar : l'islam exige la clarté des contrats." },
  { n: 3, q: 'Quantité de la zakat al-fitr par personne ?', o: ["Un sa' de nourriture (~2,5-3 kg)", '2,5 % du salaire', "85 g d'or"], a: 0, e: "Un sa' de l'aliment de base du pays. L'école hanafite permet d'en donner la valeur en argent (souvent 7-10 € en France)." }
];

export const QREWARD = { 1: 100, 2: 250, 3: 450 };

export const CASE_INFO = {
  paye: ['Jour de Paye', "À chaque tour complet du village, un mois s'écoule : tu touches ton salaire, moins les charges de ton foyer."],
  courrier: ['Courrier', 'Factures et petites surprises de la vie quotidienne arrivent dans ta boîte aux lettres.'],
  rentree: ["Rentrée d'argent", 'Un gain licite : une prime, une vente, un cadeau de famille...'],
  sadaqa: ['Sadaqa', "Une occasion de donner. « La sadaqa ne diminue pas la richesse » — et elle rapporte de la barakah, surtout pendant Ramadan !"],
  ilm: ['Ilm — le savoir', 'Une question sur la zakat ou la finance islamique. Bonne réponse = récompense et barakah.'],
  qard: ['Qard Hassan', "Quelqu'un du village a besoin d'un prêt sans intérêt. Le prêter rapporte beaucoup de barakah — et il te sera remboursé."],
  oppo: ['Opportunité', "Un investissement à évaluer : halal ou haram ? À toi de juger avant d'accepter. Refuser un piège rapporte de la barakah."],
  event: ['Événement', 'Mariages, naissances, imprévus... la vie du village suit son cours.'],
  boutique: ['La boutique du village', "Deux façons d'investir : un commerce halal (moucharaka) qui rapporte de l'argent chaque mois, ou une sadaqa jariya (puits, arbres, mosquée) qui rapporte de la barakah chaque mois."],
  epreuve: ['Épreuve', "Une dépense imprévue. Qu'Allah te facilite !"]
};
