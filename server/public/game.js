/* ============================================================
   BARAKAH — game.js
   Logique de jeu extraite de barakah-prototype_6.html, INCHANGÉE.
   Ajout unique : un bus d'événements window.BK pour que le rendu
   Three.js (scene/characters/effects) réagisse sans toucher la logique.
   ============================================================ */
window.BK = window.BK || {
  _l: {},
  on(ev, fn){ (this._l[ev] = this._l[ev] || []).push(fn); },
  emit(ev, data){ (this._l[ev] || []).forEach(fn => { try { fn(data); } catch(e){ console.error(e); } }); },
  mode3D: true   // ui.js/scene.js activent le rendu canvas ; le plateau SVG est court-circuité
};

/* =========================================================
   BARAKAH — prototype v4 : village isométrique, icônes vectorielles
   ========================================================= */
const NISAB = 5000, SALAIRE = 3500, FITR = 10;
const PCOLORS = ['#F5B942','#33C2A0','#F07B6B','#9B5DE5','#4EA8DE','#7FC96B'];
const HIJRI = ['Mouharram','Safar',"Rabi' al-awwal","Rabi' ath-thani",'Joumada al-oula','Joumada ath-thania','Rajab',"Cha'ban",'Ramadan','Chawwal',"Dhou al-qi'da",'Dhou al-hijja'];
function monthName(k){ return HIJRI[(S.startMonth - 1 + k - 1) % 12]; }

/* ---------- Icônes vectorielles UI ---------- */
const I = {
  gear:'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0"/><circle cx="16" cy="7" r="2.2" fill="currentColor" stroke="none"/><circle cx="9.5" cy="12" r="2.2" fill="currentColor" stroke="none"/><circle cx="18" cy="17" r="2.2" fill="currentColor" stroke="none"/></svg>',
  sndOn:'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M18.5 6a8 8 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  sndOff:'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  home:'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11.5L12 4l9 7.5"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 20v-5h4v5"/></svg>',
  back:'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  play:'<svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
  star:'<svg class="i" width="15" height="15" viewBox="0 0 24 24" fill="#F5B942"><path d="M12 1l2.6 6.8L22 9l-5.4 4.8L18.2 22 12 17.8 5.8 22l1.6-8.2L2 9l7.4-1.2z"/></svg>',
  starInk:'<svg class="i" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2.6 6.8L22 9l-5.4 4.8L18.2 22 12 17.8 5.8 22l1.6-8.2L2 9l7.4-1.2z"/></svg>',
  coin:'<svg class="i" width="17" height="17" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F5B942" stroke="#C98A12" stroke-width="2"/><text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="700" fill="#8A5E00">€</text></svg>',
  lantern:'<svg class="i" width="15" height="17" viewBox="0 0 20 26" fill="#D99A1E"><rect x="8" y="0" width="4" height="3" rx="1"/><path d="M4 6h12l-2 14H6z"/><rect x="3" y="4" width="14" height="3" rx="1.5"/><rect x="5" y="20" width="10" height="3" rx="1.5"/><rect x="9" y="9" width="2" height="8" fill="#FFE9B8"/></svg>',
  trophy:'<svg class="i" width="17" height="17" viewBox="0 0 24 24" fill="#D99A1E"><path d="M6 3h12v5a6 6 0 01-12 0V3z"/><path d="M6 4H3a4 4 0 004 5M18 4h3a4 4 0 01-4 5" fill="none" stroke="#D99A1E" stroke-width="2"/><rect x="10.5" y="13" width="3" height="4"/><rect x="7" y="17" width="10" height="3" rx="1.2"/></svg>',
  heart:'<svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="#F07B6B"><path d="M12 21S3 14.5 3 8.6A4.9 4.9 0 0112 6a4.9 4.9 0 019 2.6C21 14.5 12 21 12 21z"/></svg>',
  book:'<svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9B5DE5" stroke-width="2" stroke-linejoin="round"><path d="M12 6c-2-1.6-5-2-9-1.5V19c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V4.5C17 4 14 4.4 12 6z" fill="#EFE6FC"/><path d="M12 6v14.5"/></svg>',
  gem:'<svg class="i" width="16" height="16" viewBox="0 0 24 24" fill="#4EA8DE"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 6 3-6M12 9l0 12" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/></svg>',
  dice:'<svg class="i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.6" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.6" fill="currentColor" stroke="none"/></svg>'
};
function dieSVG(n){
  const pip = (x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#4A4E8F"/>`;
  const P = {1:[[27,27]],2:[[16,16],[38,38]],3:[[16,16],[27,27],[38,38]],
    4:[[16,16],[38,16],[16,38],[38,38]],5:[[16,16],[38,16],[27,27],[16,38],[38,38]],
    6:[[16,14],[38,14],[16,27],[38,27],[16,40],[38,40]]};
  const pts = (P[n]||[]).map(p=>pip(p[0],p[1])).join('');
  return `<svg viewBox="0 0 54 54" width="54" height="54"><rect x="2" y="2" width="50" height="50" rx="12" fill="#fff" stroke="#D6D9F0" stroke-width="3"/><rect x="2" y="2" width="50" height="50" rx="12" fill="none" stroke="rgba(74,78,143,.18)" stroke-width="3" transform="translate(0,3)"/>${pts || '<text x="27" y="35" text-anchor="middle" font-size="24" fill="#B9BCE0" font-weight="700">?</text>'}</svg>`;
}

/* ---------- FX : sons, popups, confettis ---------- */
let AC = null, muted = false, vib = true;
function beep(f, d, type, g, when){
  if(muted) return;
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), v = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    o.connect(v); v.connect(AC.destination);
    const t = AC.currentTime + (when || 0);
    v.gain.setValueAtTime(g || .12, t);
    v.gain.exponentialRampToValueAtTime(.001, t + d);
    o.start(t); o.stop(t + d);
  }catch(e){}
}
function buzz(ms){ if(vib && navigator.vibrate) try{ navigator.vibrate(ms); }catch(e){} }
const snd = {
  tick: () => beep(720, .05, 'square', .05),
  move: () => beep(520, .05, 'square', .05),
  coin: () => { beep(880, .1, 'square', .11); beep(1318, .2, 'square', .11, .085); buzz(25); },
  win:  () => { [523,659,784,1046].forEach((f,i)=>beep(f, .2, 'triangle', .13, i*.09)); buzz([40,40,40]); },
  bad:  () => { beep(196, .25, 'sawtooth', .1); beep(147, .32, 'sawtooth', .1, .13); buzz(80); }
};
window.toggleMute = () => { muted = !muted; render(); if(modalData && modalData.settings) openSettings(); };
window.toggleVib = () => { vib = !vib; render(); if(modalData && modalData.settings) openSettings(); };
function popFx(txt, color, x){
  const el = document.createElement('div');
  el.className = 'pop'; el.textContent = txt;
  el.style.left = (x + Math.random()*12) + '%';
  el.style.top = (38 + Math.random()*14) + '%';
  el.style.color = color;
  document.getElementById('fx').appendChild(el);
  setTimeout(()=>el.remove(), 1450);
}
function popMoney(m){ if(!m) return; popFx((m>0?'+':'') + m.toLocaleString('fr-FR') + ' €', m>=0?'#B6FFC3':'#FFC4B8', 36); }
function popBarakah(n){ if(!n) return; popFx('✦ +' + n + ' barakah', '#FFE9A8', 54); }
function burst(n){
  const fx = document.getElementById('fx');
  const colors = ['#F5B942','#33C2A0','#F07B6B','#9B5DE5','#4EA8DE','#FFE9A8','#fff'];
  for(let i=0; i<(n||24); i++){
    const c = document.createElement('div');
    c.className = 'confetto' + (Math.random()<.4?' round':'');
    c.style.background = colors[Math.floor(Math.random()*colors.length)];
    c.style.left = Math.random()*100 + '%';
    c.style.animationDuration = (1.4 + Math.random()*1.7) + 's';
    c.style.animationDelay = (Math.random()*.45) + 's';
    fx.appendChild(c);
    setTimeout(()=>c.remove(), 3800);
  }
}

function toast(txt, color){
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = txt;
  if(color) el.style.borderColor = color;
  document.getElementById('fx').appendChild(el);
  setTimeout(()=>el.remove(), 1650);
}

const CASE_INFO = {
  paye:['Jour de Paye', "À chaque tour complet du village, un mois s'écoule : tu touches ton salaire, moins les charges de ton foyer."],
  courrier:['Courrier', 'Factures et petites surprises de la vie quotidienne arrivent dans ta boîte aux lettres.'],
  rentree:["Rentrée d'argent", 'Un gain licite : une prime, une vente, un cadeau de famille...'],
  sadaqa:['Sadaqa', "Une occasion de donner. « La sadaqa ne diminue pas la richesse » — et elle rapporte de la barakah, surtout pendant Ramadan !"],
  ilm:['Ilm — le savoir', 'Une question sur la zakat ou la finance islamique. Bonne réponse = récompense et barakah.'],
  qard:['Qard Hassan', "Quelqu'un du village a besoin d'un prêt sans intérêt. Le prêter rapporte beaucoup de barakah — et il te sera remboursé."],
  oppo:['Opportunité', 'Un investissement à évaluer : halal ou haram ? À toi de juger avant d\'accepter. Refuser un piège rapporte de la barakah.'],
  event:['Événement', 'Mariages, naissances, imprévus... la vie du village suit son cours.'],
  boutique:['La boutique du village', "Deux façons d'investir : un commerce halal (moucharaka) qui rapporte de l'argent chaque mois, ou une sadaqa jariya (puits, arbres, mosquée) qui rapporte de la barakah chaque mois."],
  epreuve:['Épreuve', "Une dépense imprévue. Qu'Allah te facilite !"]
};
window.caseInfo = t => {
  if((S && S.rolling) || modalData) return;
  const inf = CASE_INFO[t]; if(!inf) return;
  modal({head:'CASE DU VILLAGE', titre:inf[0], html:`<p>${inf[1]}</p>`, acts:[{lbl:'Fermer', fn:closeModal}]});
};

/* ---------- Plateau : types & cases ---------- */
const BOARD = ['paye','courrier','ilm','event','rentree','sadaqa','oppo','courrier','epreuve','qard',
  'ilm','event','boutique','oppo','sadaqa','rentree','epreuve','courrier','ilm','event',
  'qard','oppo','courrier','sadaqa','ilm','boutique','rentree','epreuve','courrier','oppo'];

/* Pictogrammes des cases (tracés à la main, teinte encre brune) */
function glyph(t, x, y){
  const k = '#7A5230', k2 = '#A5764B';
  if(t==='paye') return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="3" rx="9" ry="4" fill="#C98A12"/><ellipse cx="0" cy="0" rx="9" ry="4.5" fill="#FFD97A" stroke="#C98A12" stroke-width="1.4"/><text x="0" y="2.6" text-anchor="middle" font-size="7.5" font-weight="700" fill="#8A5E00">€</text></g>`;
  if(t==='courrier') return `<g transform="translate(${x},${y})" stroke="${k}" stroke-width="1.6" fill="#FDF7E8"><rect x="-8" y="-5.5" width="16" height="11" rx="1.6"/><path d="M-8 -4.5L0 2l8-6.5" fill="none"/></g>`;
  if(t==='rentree') return `<g transform="translate(${x},${y})"><rect x="-9" y="-5" width="18" height="10" rx="1.6" fill="#BDE6C6" stroke="${k}" stroke-width="1.5"/><circle cx="0" cy="0" r="3" fill="none" stroke="${k}" stroke-width="1.4"/></g>`;
  if(t==='sadaqa') return `<g transform="translate(${x},${y})"><path d="M0 6.5S-8 1.5-8-3a4.3 4.3 0 018-2 4.3 4.3 0 018 2C8 1.5 0 6.5 0 6.5z" fill="#F07B6B" stroke="#C4523F" stroke-width="1.2"/></g>`;
  if(t==='ilm') return `<g transform="translate(${x},${y})"><path d="M0-4C-1.8-5.6-4.8-6-8-5.5v10c3.2-.5 6.2 0 8 1.5 1.8-1.5 4.8-2 8-1.5v-10C4.8-6 1.8-5.6 0-4z" fill="#EFE6FC" stroke="${k}" stroke-width="1.4"/><path d="M0-4v10" stroke="${k}" stroke-width="1.3"/></g>`;
  if(t==='qard') return `<g transform="translate(${x},${y})" fill="none" stroke="${k}" stroke-width="1.8" stroke-linecap="round"><path d="M-7 2a7 7 0 0110-6"/><path d="M3-6l1.6 2.4L1.8-3"/><path d="M7-2a7 7 0 01-10 6"/><path d="M-3 6l-1.6-2.4L1.2 3"/></g>`;
  if(t==='oppo') return `<g transform="translate(${x},${y})" fill="none" stroke="${k}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M-8 5L-2 -1l3 3 7-7"/><path d="M3-5h5v5"/></g>`;
  if(t==='event') return `<g transform="translate(${x},${y})"><rect x="-7" y="-2" width="14" height="9" rx="1.4" fill="#F5C8EE" stroke="${k}" stroke-width="1.4"/><rect x="-8.4" y="-5" width="16.8" height="3.6" rx="1.4" fill="#F5C8EE" stroke="${k}" stroke-width="1.4"/><path d="M0-5v12M-4-5C-4-8 0-8 0-5c0-3 4-3 4 0" fill="none" stroke="${k}" stroke-width="1.4"/></g>`;
  if(t==='boutique') return `<g transform="translate(${x},${y})"><rect x="-8" y="-1" width="16" height="8" rx="1.4" fill="#FDF7E8" stroke="${k}" stroke-width="1.5"/><rect x="-9.5" y="-4.4" width="19" height="3.4" rx="1.2" fill="#F07B6B" stroke="${k}" stroke-width="1.2"/><path d="M-9.5 -1a2.4 1.9 0 004.75 0 2.4 1.9 0 004.75 0 2.4 1.9 0 004.75 0 2.4 1.9 0 004.75 0z" fill="#F07B6B" stroke="${k}" stroke-width="1.1"/><rect x="-1.8" y="2.4" width="3.6" height="4.6" fill="${k2}"/></g>`;
  if(t==='epreuve') return `<g transform="translate(${x},${y})"><path d="M0-7l8 13H-8z" fill="#FFD1C7" stroke="#C4523F" stroke-width="1.5" stroke-linejoin="round"/><rect x="-1.1" y="-2.6" width="2.2" height="5" rx="1" fill="#C4523F"/><circle cx="0" cy="4" r="1.2" fill="#C4523F"/></g>`;
  return '';
}

/* ---------- Portraits des personnages (vus de dos, sans visage) ---------- */
function svgP(inner, halo){
  return `<svg width="112" height="134" viewBox="0 0 120 152" aria-hidden="true">
  <defs>
    <pattern id="shem" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45 4 4)">
      <rect width="8" height="8" fill="#FBF5EC"/>
      <path d="M0 4h8M4 0v8" stroke="#C8524A" stroke-width="1.5" opacity=".9"/>
    </pattern>
    <linearGradient id="robeW" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E7E1D1"/>
    </linearGradient>
  </defs>
  <circle cx="60" cy="70" r="52" fill="${halo||'rgba(108,116,216,.10)'}"/>
  <ellipse cx="60" cy="143" rx="30" ry="5.5" fill="rgba(74,78,143,.16)"/>
  ${inner}</svg>`;
}
/* Qamis blanc vu de dos, avec plis et chaussures */
function robeDosH(){
  return `<path d="M39 141 C36 98 40 68 47 54 L73 54 C80 68 84 98 81 141 C72 144 48 144 39 141 Z" fill="url(#robeW)" stroke="#D8D2C2" stroke-width="1.4"/>
  <path d="M53 74 C52 96 52 118 53 135" stroke="#E6DFCE" stroke-width="1.5" fill="none"/>
  <path d="M67 74 C68 96 68 118 67 135" stroke="#E6DFCE" stroke-width="1.5" fill="none"/>
  <ellipse cx="51" cy="142" rx="6.5" ry="2.8" fill="#5A4632"/><ellipse cx="69" cy="142" rx="6.5" ry="2.8" fill="#5A4632"/>`;
}
/* Shemagh à carreaux + agal, retombant dans le dos */
function shemaghDos(){
  return `<path d="M60 13 C46 13 40 23 41 35 C41 48 44 60 46 71 C51 77 69 77 74 71 C76 60 79 48 79 35 C80 23 74 13 60 13 Z" fill="url(#shem)" stroke="#C8524A" stroke-width=".9"/>
  <path d="M46.5 63 C52 68.5 68 68.5 73.5 63" stroke="#E8938C" stroke-width="2.2" fill="none"/>
  <path d="M46 68 C51.5 74 68.5 74 74 68 L73.5 72.5 C68 77.5 52 77.5 46.5 72.5 Z" fill="#E8938C"/>
  <ellipse cx="60" cy="22" rx="13" ry="5" fill="none" stroke="#2B2B2B" stroke-width="4.4"/>
  <ellipse cx="60" cy="26" rx="12" ry="4.3" fill="none" stroke="#3A3A3A" stroke-width="3"/>`;
}
/* Ghutra blanche + agal */
function ghutraDos(){
  return `<path d="M60 13 C46 13 40 23 41 35 C41 48 44 60 46 71 C51 77 69 77 74 71 C76 60 79 48 79 35 C80 23 74 13 60 13 Z" fill="#FDFBF6" stroke="#DED8C8" stroke-width="1.2"/>
  <ellipse cx="60" cy="22" rx="13" ry="5" fill="none" stroke="#2B2B2B" stroke-width="4.4"/>
  <ellipse cx="60" cy="26" rx="12" ry="4.3" fill="none" stroke="#3A3A3A" stroke-width="3"/>`;
}
/* Abaya + hijab vus de dos, avec nœud et plis */
function femmeDos(color, dark){
  return `<path d="M34 141 C33 94 42 64 60 52 C78 64 87 94 86 141 C75 144.5 45 144.5 34 141 Z" fill="${color}"/>
  <path d="M52 64 C46 84 44 108 45 134" stroke="${dark}" stroke-width="1.4" fill="none" opacity=".55"/>
  <path d="M68 64 C74 84 76 108 75 134" stroke="${dark}" stroke-width="1.4" fill="none" opacity=".55"/>
  <path d="M60 11 C47 11 41 21 42 34 C42 46 47 55 60 58 C73 55 78 46 78 34 C79 21 73 11 60 11 Z" fill="${color}"/>
  <path d="M44 29 C47 44 54 52 60 54" stroke="${dark}" stroke-width="1.3" fill="none" opacity=".55"/>
  <path d="M55 16 l5 4.5 5-4.5 -5 -3.5 Z" fill="${dark}" opacity=".7"/>`;
}
const PORTRAITS = {
  shemagh: ()=> svgP(robeDosH() + shemaghDos()),
  ghutra:  ()=> svgP(robeDosH() + ghutraDos()),
  soeur:   ()=> svgP(femmeDos('#6E5AA8','#54428C'), 'rgba(122,87,184,.12)'),
  grandmere: ()=> svgP(
    femmeDos('#9AA0B8','#7C82A0')
    + `<path d="M60 11 C47 11 41 21 42 34 C42 46 47 55 60 58 C73 55 78 46 78 34 C79 21 73 11 60 11 Z" fill="#DCCFB6"/><path d="M44 29 C47 44 54 52 60 54" stroke="#C2B294" stroke-width="1.3" fill="none"/><path d="M55 16 l5 4.5 5-4.5 -5 -3.5 Z" fill="#C2B294"/>`
    + `<path d="M82 86 C88 90 93 98 95 106" stroke="#9AA0B8" stroke-width="8.5" fill="none" stroke-linecap="round"/><circle cx="96" cy="108" r="4.6" fill="#E9BC8C"/>
       <path d="M98 82 v32" stroke="#8A6E4B" stroke-width="4.5" stroke-linecap="round"/><path d="M98 82 a7.5 7.5 0 0 0 -7.5 -7.5" stroke="#8A6E4B" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M38 86 C31 92 27 100 26 108" stroke="#9AA0B8" stroke-width="8.5" fill="none" stroke-linecap="round"/><circle cx="25" cy="110" r="4.6" fill="#E9BC8C"/>
       <g transform="rotate(-10 22 122)"><rect x="11" y="115" width="22" height="14" rx="2" fill="#FDF7E8" stroke="#C9A96A" stroke-width="1.4"/><path d="M11 117 l11 6.5 11-6.5" stroke="#C9A96A" stroke-width="1.2" fill="none"/></g>`,
    'rgba(139,143,168,.14)'),
  walima: ()=> svgP(robeDosH()
    + `<path d="M76 62 C86 56 92 48 94 39" stroke="#F3EEE0" stroke-width="9.5" fill="none" stroke-linecap="round"/>`
    + shemaghDos()
    + `<circle cx="95" cy="37" r="4.8" fill="#E9BC8C"/>
       <g transform="rotate(12 96 26)"><rect x="84" y="18" width="24" height="15" rx="2" fill="#F5C8EE" stroke="#B4652F" stroke-width="1.3"/><path d="M84 20 l12 7 12-7" stroke="#B4652F" stroke-width="1.2" fill="none"/></g>`),
  collecteur: ()=> svgP(robeDosH() + ghutraDos()
    + `<path d="M43 72 C36 80 32 90 31 99" stroke="#F3EEE0" stroke-width="9.5" fill="none" stroke-linecap="round"/><circle cx="30" cy="102" r="4.8" fill="#E9BC8C"/>
       <rect x="12" y="102" width="34" height="23" rx="4" fill="#33C2A0" stroke="#1FA184" stroke-width="1.6"/><rect x="23" y="107" width="12" height="3" rx="1.5" fill="#0E5F4C"/><path d="M29 120 s-5-3-5-5.8a2.6 2.6 0 015-1.5 2.6 2.6 0 015 1.5 c0 2.8-5 5.8-5 5.8z" fill="#FDFBF6"/>`),
  marchand: ()=> svgP(robeDosH()
    + `<path d="M60 18 C49 18 43 26 43 36 C43 46 48 53 60 55 C72 53 77 46 77 36 C77 26 71 18 60 18 Z" fill="#B85C4C"/><path d="M46 33 C49 44 55 51 60 52" stroke="#96453A" stroke-width="1.3" fill="none"/>`
    + `<path d="M77 58 C84 52 88 44 89 34" stroke="#F3EEE0" stroke-width="9.5" fill="none" stroke-linecap="round"/><circle cx="89" cy="31" r="4.8" fill="#E9BC8C"/>`
    + `<ellipse cx="60" cy="16" rx="26" ry="5.5" fill="#C9A96A"/><ellipse cx="60" cy="14" rx="26" ry="5" fill="#E3C893"/>
       <rect x="42" y="3" width="9" height="11" rx="2" fill="#F5B942"/><rect x="55" y="1" width="9" height="13" rx="2" fill="#C8524A"/><rect x="68" y="4" width="9" height="10" rx="2" fill="#33C2A0"/>`,
    'rgba(201,169,106,.16)'),
  ouvrier: ()=> svgP(
    `<path d="M39 141 C36 98 40 68 47 54 L73 54 C80 68 84 98 81 141 C72 144 48 144 39 141 Z" fill="#4E7ED8" stroke="#3B62B4" stroke-width="1.4"/>
     <path d="M50 56 L54 102 M70 56 L66 102" stroke="#3B62B4" stroke-width="3.5"/>
     <rect x="50" y="98" width="20" height="14" rx="3" fill="#3B62B4"/>
     <ellipse cx="51" cy="142" rx="6.5" ry="2.8" fill="#3A3A3A"/><ellipse cx="69" cy="142" rx="6.5" ry="2.8" fill="#3A3A3A"/>`
    + `<path d="M60 16 C48 16 42 24 42 34 C42 43 47 50 60 52 C73 50 78 43 78 34 C78 24 72 16 60 16 Z" fill="#35589E"/><path d="M42 36 h36" stroke="#2C4A86" stroke-width="2.5"/>`
    + `<path d="M77 60 C86 54 91 46 93 37" stroke="#4E7ED8" stroke-width="9.5" fill="none" stroke-linecap="round"/><circle cx="94" cy="35" r="4.8" fill="#E9BC8C"/>
       <path d="M96 30 l8 -11" stroke="#8B8FA8" stroke-width="5" stroke-linecap="round"/><path d="M104 19 a6.5 6.5 0 1 0 6 6" fill="none" stroke="#8B8FA8" stroke-width="5" stroke-linecap="round"/>`,
    'rgba(78,126,216,.12)'),
  costume: ()=> svgP(
    `<path d="M39 141 C36 98 40 66 47 54 L73 54 C80 66 84 98 81 141 C72 144 48 144 39 141 Z" fill="#6B7280" stroke="#4B5563" stroke-width="1.4"/>
     <path d="M60 60 V134" stroke="#4B5563" stroke-width="1.6"/>
     <path d="M47 54 L54 62 M73 54 L66 62" stroke="#4B5563" stroke-width="2"/>
     <ellipse cx="51" cy="142" rx="6.5" ry="2.8" fill="#2B2B2B"/><ellipse cx="69" cy="142" rx="6.5" ry="2.8" fill="#2B2B2B"/>`
    + `<path d="M60 17 C49 17 44 25 44 34 C44 43 49 50 60 52 C71 50 76 43 76 34 C76 25 71 17 60 17 Z" fill="#3B3B3B"/><path d="M46 32 C49 42 55 48 60 49" stroke="#2B2B2B" stroke-width="1.4" fill="none"/>`
    + `<path d="M43 68 C36 78 33 88 32 98" stroke="#6B7280" stroke-width="9.5" fill="none" stroke-linecap="round"/><circle cx="31" cy="101" r="4.8" fill="#E9BC8C"/>
       <rect x="14" y="103" width="26" height="18" rx="3" fill="#8A6E4B" stroke="#6E5538" stroke-width="1.4"/><path d="M23 103 v-3.5 a4 4 0 0 1 8 0 v3.5" fill="none" stroke="#6E5538" stroke-width="2.2"/>`,
    'rgba(75,85,99,.12)'),
  maman: ()=> svgP(femmeDos('#B85C4C','#96453A')
    + `<path d="M74 60 C80 54 84 48 85 42" stroke="#B85C4C" stroke-width="9" fill="none" stroke-linecap="round"/>
       <g transform="rotate(14 84 38)"><ellipse cx="84" cy="38" rx="12" ry="9" fill="#FDFBF6" stroke="#E3D9C4" stroke-width="1.4"/><path d="M76 34 a9 9 0 0 1 16 0" fill="#F5C8EE"/></g>`,
    'rgba(184,92,76,.12)'),
  panier: ()=> svgP(femmeDos('#2E9E85','#217A66')
    + `<path d="M42 68 C35 78 31 88 30 98" stroke="#2E9E85" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="29" cy="101" r="4.8" fill="#E9BC8C"/>
       <circle cx="22" cy="105" r="3.8" fill="#C8524A"/><circle cx="30" cy="103" r="3.8" fill="#F5B942"/><circle cx="38" cy="105" r="3.8" fill="#7DBA8A"/>
       <path d="M14 108 h32 l-5 16 h-22 z" fill="#C9A96A" stroke="#A5764B" stroke-width="1.4"/><path d="M18 108 a12 11 0 0 1 24 0" fill="none" stroke="#A5764B" stroke-width="2.6"/>`,
    'rgba(46,158,133,.10)'),
  playerFig: (color, hijab)=> hijab
    ? svgP(femmeDos(color, 'rgba(0,0,0,.28)'))
    : svgP(`<path d="M39 141 C36 98 40 68 47 54 L73 54 C80 68 84 98 81 141 C72 144 48 144 39 141 Z" fill="${color}" stroke="rgba(0,0,0,.15)" stroke-width="1.4"/>
      <path d="M53 74 C52 96 52 118 53 135" stroke="rgba(0,0,0,.12)" stroke-width="1.5" fill="none"/>
      <path d="M67 74 C68 96 68 118 67 135" stroke="rgba(0,0,0,.12)" stroke-width="1.5" fill="none"/>
      <ellipse cx="51" cy="142" rx="6.5" ry="2.8" fill="#5A4632"/><ellipse cx="69" cy="142" rx="6.5" ry="2.8" fill="#5A4632"/>
      <path d="M60 16 C48 16 42 24 42 34 C42 43 47 50 60 52 C73 50 78 43 78 34 C78 24 72 16 60 16 Z" fill="#FDF7E8" stroke="#E3D9C4" stroke-width="1.2"/>`)
};

/* ---------- Bâtiments isométriques (faux 3D) ---------- */
function shadow(x,y,rx,ry){ return `<ellipse cx="${x + rx*.35}" cy="${y+1}" rx="${rx*1.15}" ry="${ry}" fill="rgba(33,62,30,.34)"/>`; }
function mosque(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(4,42,52,10)}
  <rect x="34" y="6" width="9" height="36" fill="#D8CDB4"/><rect x="43" y="6" width="4" height="36" fill="#BFB295"/>
  <ellipse cx="40.5" cy="6" rx="6.5" ry="3" fill="#EFE8D6"/>
  <rect x="33" y="14" width="15" height="4" rx="2" fill="#2E9E85"/>
  <path d="M34 6a6.5 5.5 0 0113 0z" fill="#33C2A0"/><path d="M40.5 .5a1.6 1.6 0 100 .01z" fill="#F5B942"/><rect x="39.7" y="-3" width="1.6" height="4" fill="#F5B942"/>
  <rect x="-38" y="18" width="58" height="24" fill="#F3ECDA"/>
  <path d="M20 18h12v24H20z" fill="#D9CFB6"/>
  <path d="M-38 18l6-5h58l6 5z" fill="#E4DBC3"/>
  <path d="M-9 42v-14a8 8 0 0116 0v14z" fill="#8A6E4B"/><path d="M-7 42v-13a6 6 0 0112 0v13z" fill="#B08D5F"/>
  <path d="M-30 34v-7a4.5 4.5 0 019 0v7z" fill="#2E9E85" opacity=".85"/>
  <path d="M9 34v-7a4.5 4.5 0 019 0z" fill="#2E9E85" opacity=".85" transform="translate(3,0)"/>
  <path d="M-9 13a17 12 0 0134 0z" transform="translate(-16,5)" fill="#33C2A0"/>
  <path d="M-9 13a17 12 0 0134 0z" transform="translate(-16,5)" fill="rgba(255,255,255,.25)" clip-path="inset(0 55% 0 0)"/>
  <circle cx="-8" cy="1" r="2.4" fill="#F5B942"/><rect x="-8.8" y="-4" width="1.7" height="5" fill="#F5B942"/>
  <path d="M-38,18 l4,-2.6 4,2.6 4,-2.6 4,2.6 4,-2.6 4,2.6 4,-2.6 4,2.6 4,-2.6 4,2.6 4,-2.6 4,2.6 4,-2.6 4,2.6" fill="none" stroke="#C9A96A" stroke-width="1.1" opacity=".8"/>
  <ellipse cx="-8" cy="8" rx="24" ry="15" fill="rgba(78,205,196,.5)" opacity="0">
    <animate attributeName="opacity" values="0;0;.65;0;0" keyTimes="0;.84;.9;.96;1" dur="8s" repeatCount="indefinite"/>
  </ellipse>
  <g class="mnight" opacity="0"><ellipse cx="-8" cy="8" rx="28" ry="17" fill="rgba(78,205,196,.5)">
    <animate attributeName="opacity" values=".6;1;.6" dur="3s" repeatCount="indefinite"/>
  </ellipse></g>
  <g transform="translate(12,24)">
    <animateTransform attributeName="transform" type="rotate" additive="sum" values="-6 0 0;6 0 0;-6 0 0" dur="3.4s" repeatCount="indefinite"/>
    <line x1="0" y1="0" x2="0" y2="5" stroke="#5A4632" stroke-width="1"/>
    <rect x="-2.4" y="5" width="4.8" height="6" rx="1.4" fill="#F5B942" stroke="#A87413" stroke-width=".8"/>
    <rect x="-1" y="6.6" width="2" height="3" fill="#FFF3C4"/>
  </g>
  </g>`;
}
function house(x,y,s,roof){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(2,26,30,7)}
  <rect x="-22" y="4" width="32" height="22" fill="#F6EFDC"/>
  <path d="M10 4h14v22H10z" fill="#DCD2B8"/>
  <path d="M-25 6L-6 -10l19 16z" fill="${roof}"/>
  <path d="M13 6L-6 -10l16-1 17 15z" fill="${roof}" opacity=".72"/>
  <rect class="fen" x="-16" y="12" width="8" height="8" rx="1.5" fill="#8FCBEF" stroke="#8A6E4B" stroke-width="1.4"/>
  <path d="M-15.4 12.6 l2.6,-.4 3.6,7 -2.6,.4 z" fill="rgba(255,255,255,.45)"/>
  <path d="M-2 26v-11a5 5 0 0110 0v11z" fill="#8A6E4B"/>
  <g opacity=".5">
    <circle cx="-6" cy="-13" r="2" fill="#EDE7DA">
      <animate attributeName="opacity" values=".55;0" dur="3.6s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;3 -13" dur="3.6s" repeatCount="indefinite"/>
    </circle>
    <circle cx="-6" cy="-13" r="1.4" fill="#EDE7DA">
      <animate attributeName="opacity" values=".55;0" dur="3.6s" begin="-1.8s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;2 -10" dur="3.6s" begin="-1.8s" repeatCount="indefinite"/>
    </circle>
  </g>
  </g>`;
}
function tree(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(1,26,16,5)}
  <rect x="-2.5" y="12" width="5" height="14" rx="2" fill="#8A6E4B"/><rect x="0" y="12" width="2.5" height="14" fill="#6E5538"/>
  <g>
  <animateTransform attributeName="transform" type="rotate" values="-2 0 12;2 0 12;-2 0 12" dur="5.2s" repeatCount="indefinite"/>
  <circle cx="0" cy="2" r="14" fill="#4EA35C"/>
  <circle cx="-5" cy="-4" r="9" fill="#63B96F"/>
  <circle cx="7" cy="-1" r="8" fill="#63B96F"/>
  <circle cx="-4" cy="-6" r="4" fill="#8AD68F" opacity=".8"/>
  </g>
  </g>`;
}
function palm(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(3,28,15,5)}
  <path d="M-2 28C-1 16 1 8 5 0l3 1c-3 8-4 16-4 27z" fill="#A5764B"/>
  <g fill="#3E9E52">
    <animateTransform attributeName="transform" type="rotate" values="-2 5 0;2 5 0;-2 5 0" dur="4.4s" repeatCount="indefinite"/>
    <path d="M6 0C-2 -6 -10 -6 -14 -2c6 0 12 2 20 4z"/>
    <path d="M6 0c8-6 16-6 20-2-6 0-12 2-20 4z" fill="#4EB264"/>
    <path d="M6 0C2 -9 -4 -13 -9 -13c3 4 6 8 15 15z" fill="#4EB264"/>
    <path d="M6 0c4-9 10-13 15-13-3 4-6 8-15 15z"/>
    <path d="M6 0c0-8-3-14-8-17 1 6 3 11 8 19z" fill="#5BC272"/>
  </g>
  <circle cx="4" cy="2" r="2.2" fill="#C98A12"/><circle cx="9" cy="3" r="2.2" fill="#C98A12"/>
  </g>`;
}
function fountain(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(0,16,22,6)}
  <ellipse cx="0" cy="12" rx="20" ry="8" fill="#C9C2D8"/>
  <ellipse cx="0" cy="9" rx="20" ry="8" fill="#E4DFF0"/>
  <ellipse cx="0" cy="9" rx="15" ry="5.6" fill="#8FCBEF">
    <animate attributeName="ry" values="5.6;6.3;5.6" dur="2.2s" repeatCount="indefinite"/>
  </ellipse>
  <ellipse cx="0" cy="9" rx="15" ry="5.6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6">
    <animate attributeName="ry" values="5.6;6.3;5.6" dur="2.2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values=".6;.3;.6" dur="2.2s" repeatCount="indefinite"/>
  </ellipse>
  <rect x="-2.5" y="-6" width="5" height="14" rx="2" fill="#E4DFF0"/>
  <ellipse cx="0" cy="-6" rx="7" ry="2.8" fill="#8FCBEF">
    <animate attributeName="ry" values="2.8;3.3;2.8" dur="1.8s" repeatCount="indefinite"/>
  </ellipse>
  <path d="M-5 -7q5 -6 10 0" fill="none" stroke="#BEE3FA" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

/* ---------- Habitants du village ---------- */
function villager(x, y, s, robe, hijab, dur){
  return `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="15" rx="9" ry="3.4" fill="rgba(45,80,40,.25)"/>
  <g>
    <animateTransform attributeName="transform" type="translate" additive="sum"
      values="0 0;0 -1.8;0 0" dur="${dur||2.6}s" repeatCount="indefinite"/>
    <path d="M-7 14 C-7 3 -4 -3 0 -3 C4 -3 7 3 7 14 Z" fill="${robe}"/>
    <path d="M2 14 C5 12 6 6 5 -1 C6 3 7 7 7 14 Z" fill="rgba(0,0,0,.14)"/>
    ${hijab
      ? `<circle cx="0" cy="-8" r="6.2" fill="${robe}"/><path d="M-4 -12 a5 5 0 0 1 8 0" stroke="rgba(255,255,255,.35)" stroke-width="1.6" fill="none"/>`
      : `<circle cx="0" cy="-8" r="5.2" fill="#FDF7E8" stroke="#E3D9C4" stroke-width="1.1"/>`}
  </g>
  </g>`;
}
function walker(pathD, robe, hijab, dur, sc){
  return `<g>
    <animateMotion dur="${dur}s" repeatCount="indefinite" path="${pathD}"/>
    ${villager(0, 0, sc||.78, robe, hijab, 1.1)}
  </g>`;
}
function cat(pathD, dur){
  return `<g>
    <animateMotion dur="${dur}s" repeatCount="indefinite" path="${pathD}"/>
    <g transform="scale(.9)">
      <ellipse cx="0" cy="4.6" rx="8" ry="1.8" fill="rgba(45,80,40,.2)"/>
      <ellipse cx="0" cy="0" rx="8" ry="4.4" fill="#5A4632"/>
      <circle cx="8" cy="-3" r="3.6" fill="#5A4632"/>
      <path d="M5.6 -5.6l1.4-3.2 1.8 2.6z M8.6 -6.2l1.2-3.2 2 2.4z" fill="#5A4632"/>
      <path d="M-8 -1 q-5 -4 -3.4 -8.4" stroke="#5A4632" stroke-width="2.2" fill="none" stroke-linecap="round">
        <animate attributeName="d" values="M-8 -1 q-5 -4 -3.4 -8.4;M-8 -1 q-6.5 -2.5 -6 -7.5;M-8 -1 q-5 -4 -3.4 -8.4" dur="1.6s" repeatCount="indefinite"/>
      </path>
    </g>
  </g>`;
}

/* ---------- Plateau village (isométrique 2:1) ----------
   Grille logique 6×5 inchangée (serpentin), seule la PROJECTION change :
   x = OX + (col − row)·SX   ·   y = OY + (col + row)·SY   (SX = 2·SY)
   Chaque case = un cube : losange supérieur 100×50, face gauche −25 %,
   face droite −15 %, ombre portée. */
const ISO = { SX:64, SY:32, TW2:50, TH2:25, D:26, OX:310, OY:150 };
function casePos(i){
  const row = Math.floor(i/6), col = i%6;
  const c = row%2 ? 5-col : col;
  return {x: ISO.OX + (c - row)*ISO.SX, y: ISO.OY + (c + row)*ISO.SY};
}
function pawnXY(pos, pi){
  const q = casePos(pos);
  const ang = (pi/S.players.length)*2*Math.PI;
  return {x: q.x + 24*Math.cos(ang), y: q.y - 18 + 9*Math.sin(ang)};
}
/* Assombrit une couleur hex (faces latérales des cubes) */
function darken(hex, f){
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round(((n>>16)&255)*f)},${Math.round(((n>>8)&255)*f)},${Math.round((n&255)*f)})`;
}
/* Face supérieure par type de case ; latérales dérivées (−25 % / −15 %) */
const TILE_COLORS = { paye:'#F5B942', boutique:'#F7931E', ilm:'#4ECDC4', sadaqa:'#2ECC71', qard:'#2ECC71' };
function isoTile(x, y, type){
  const {TW2, TH2} = ISO;
  const D = type==='paye' ? 34 : ISO.D;
  const top = TILE_COLORS[type] || '#D4A853';
  const gauche = darken(top, .75), droite = darken(top, .85), lisere = darken(top, .62);
  const motif = TILE_COLORS[type] ? 'url(#zelSp)' : 'url(#zel)'; // micro-texture zellige
  return `
  <ellipse cx="${x+8}" cy="${y+TH2+D+4}" rx="${TW2*1.3}" ry="${TH2*.8}" fill="url(#tileSh)"/>
  <path d="M${x-TW2},${y} L${x},${y+TH2} L${x},${y+TH2+D} L${x-TW2},${y+D} Z" fill="${gauche}"/>
  <path d="M${x},${y+TH2} L${x+TW2},${y} L${x+TW2},${y+D} L${x},${y+TH2+D} Z" fill="${droite}"/>
  <path d="M${x},${y-TH2} L${x+TW2},${y} L${x},${y+TH2} L${x-TW2},${y} Z" fill="${top}" stroke="${lisere}" stroke-width="1.6"/>
  <path d="M${x},${y-TH2} L${x+TW2},${y} L${x},${y+TH2} L${x-TW2},${y} Z" fill="${motif}"/>
  <path d="M${x-TW2},${y} L${x},${y-TH2} L${x+TW2},${y}" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${x},${y-TH2+4} L${x+TW2-8},${y} L${x},${y+TH2-4} L${x-TW2+8},${y} Z" fill="rgba(255,255,255,.12)"/>`;
}
/* Mini-bâtiments isométriques posés sur les cases spéciales */
function batCoffre(x, y){
  return `<g transform="translate(${x},${y-30})">
  <path d="M-14,10 L0,17 L14,10 L14,-2 L0,5 L-14,-2 Z" fill="#8B6914"/>
  <path d="M-14,-2 L0,5 L0,17 L-14,10 Z" fill="#6E5210"/>
  <path d="M-14,-2 L0,-9 L14,-2 L0,5 Z" fill="#A67C35"/>
  <path d="M-14,-4 L0,-11 L14,-4 L14,-2 L0,5 L-14,-2 Z" fill="#C49040"/>
  <rect x="-2.4" y="-1" width="4.8" height="7" rx="1.4" fill="#F5B942" stroke="#A87413" stroke-width="1"/>
  </g>`;
}
function batSouk(x, y){
  return `<g transform="translate(${x},${y-34})">
  <path d="M-16,20 L-16,4 M16,20 L16,4" stroke="#8B6914" stroke-width="3" stroke-linecap="round"/>
  <path d="M-20,4 L0,-8 L20,4 Z" fill="#F7931E" stroke="#B4652F" stroke-width="1.2"/>
  <path d="M-20,4 L-12,4 L-6,-4 L-14,-3 Z M-4,-5 L4,-5 L10,3 L2,3 Z" fill="#FDF7E8" opacity=".85"/>
  <rect x="-12" y="16" width="10" height="8" rx="1.5" fill="#C49040"/>
  <rect x="1" y="15" width="11" height="9" rx="1.5" fill="#A67C35"/>
  <circle cx="-7" cy="14" r="2.6" fill="#C8524A"/><circle cx="-2" cy="15" r="2.6" fill="#F5B942"/><circle cx="7" cy="13" r="2.6" fill="#7DBA8A"/>
  </g>`;
}
function batMadrassa(x, y){
  return `<g transform="translate(${x},${y-26})">
  <path d="M-13,14 L0,20 L13,14 L13,2 L0,8 L-13,2 Z" fill="#F3ECDA"/>
  <path d="M-13,2 L0,8 L0,20 L-13,14 Z" fill="#D9CFB6"/>
  <path d="M0,8 a13 8 0 0 1 0,-16 a13 8 0 0 1 0,16" fill="#4ECDC4" stroke="#2E9E85" stroke-width="1"/>
  <path d="M0,-8 a8.5 8.5 0 0 1 0,17" fill="rgba(255,255,255,.28)"/>
  <rect x="15" y="-14" width="4.5" height="28" fill="#F3ECDA"/><rect x="17.2" y="-14" width="2.3" height="28" fill="#D9CFB6"/>
  <path d="M15,-14 a2.3 2 0 0 1 4.5,0 z" fill="#4ECDC4"/>
  <rect x="16.6" y="-19" width="1.3" height="4" fill="#F5B942"/>
  </g>`;
}
/* Bibliothèque basse : étagères de livres visibles, lanterne dorée suspendue */
function batBiblio(x, y){
  return `<g transform="translate(${x},${y-24})">
  <path d="M-16,12 L0,19 L16,12 L16,0 L0,7 L-16,0 Z" fill="#EFE4CC"/>
  <path d="M-16,0 L0,7 L0,19 L-16,12 Z" fill="#DACBA8"/>
  <path d="M-16,-3 L0,-10 L16,-3 L16,0 L0,7 L-16,0 Z" fill="#8B6914"/>
  <path d="M-16,-3 L0,-10 L16,-3 L0,4 Z" fill="#A67C35"/>
  <path d="M-13,3.2 L-6,6.2 L-6,13 L-13,10 Z" fill="#3E2C18"/>
  <path d="M-12.2,4.6 L-10.6,5.3 L-10.6,10.6 L-12.2,9.9 Z" fill="#C0392B"/>
  <path d="M-10,5.6 L-8.4,6.3 L-8.4,11.6 L-10,10.9 Z" fill="#2E9E85"/>
  <path d="M-7.8,6.5 L-6.6,7 L-6.6,12.1 L-7.8,11.6 Z" fill="#F5B942"/>
  <path d="M6,6.2 L13,3.2 L13,10 L6,13 Z" fill="#3E2C18"/>
  <path d="M6.8,6.7 L8.4,6 L8.4,11.3 L6.8,12 Z" fill="#4E7ED8"/>
  <path d="M9,5.8 L10.6,5.1 L10.6,10.4 L9,11.1 Z" fill="#C0392B"/>
  <path d="M11.2,4.9 L12.4,4.4 L12.4,9.5 L11.2,10 Z" fill="#7DBA8A"/>
  <g transform="translate(0,5)">
    <animateTransform attributeName="transform" type="rotate" additive="sum" values="-7 0 0;7 0 0;-7 0 0" dur="3s" repeatCount="indefinite"/>
    <line x1="0" y1="0" x2="0" y2="4" stroke="#5A4632" stroke-width=".9"/>
    <rect x="-2.2" y="4" width="4.4" height="5.5" rx="1.3" fill="#F5B942" stroke="#A87413" stroke-width=".7"/>
    <rect x="-.9" y="5.4" width="1.8" height="2.8" fill="#FFF3C4"/>
  </g>
  </g>`;
}
/* Tente de fête : pyramide rayée, fanion, guirlande clignotante */
function batTente(x, y){
  return `<g transform="translate(${x},${y-20})">
  <path d="M-14,10 L0,17 L0,-10 Z" fill="#C0392B"/>
  <path d="M0,17 L14,10 L0,-10 Z" fill="#E74C3C"/>
  <path d="M-7,13.5 L0,-10 L-4.7,12.4 Z" fill="#FDF7E8" opacity=".85"/>
  <path d="M7,13.5 L0,-10 L4.7,12.4 Z" fill="#FDF7E8" opacity=".7"/>
  <path d="M-2.5,15.8 L0,17 L2.5,15.8 L0,7 Z" fill="#7E241E"/>
  <circle cx="0" cy="-11.5" r="1.6" fill="#F5B942"/>
  <path d="M-13,6 Q0,14 13,6" fill="none" stroke="#8B6914" stroke-width=".8"/>
  <circle cx="-8" cy="8.6" r="1.5" fill="#F5D76E"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" repeatCount="indefinite"/></circle>
  <circle cx="0" cy="10.4" r="1.5" fill="#4ECDC4"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" begin="-.55s" repeatCount="indefinite"/></circle>
  <circle cx="8" cy="8.6" r="1.5" fill="#F07B6B"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" begin="-1.1s" repeatCount="indefinite"/></circle>
  </g>`;
}
/* Nuage sombre flottant + éclair intermittent */
function batNuage(x, y){
  return `<g transform="translate(${x},${y-32})">
  <g>
    <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 3;0 0" dur="4.2s" repeatCount="indefinite"/>
    <ellipse cx="0" cy="0" rx="15" ry="7" fill="#5B5566"/>
    <ellipse cx="-8" cy="-3" rx="9" ry="6" fill="#6A6375"/>
    <ellipse cx="7" cy="-3" rx="8" ry="5.5" fill="#6A6375"/>
    <path d="M-2,6 L3,6 L0,12 L4,12 L-3,20 L-1,13 L-5,13 Z" fill="#F5D76E" opacity="0">
      <animate attributeName="opacity" values="0;0;.95;0;.7;0;0" keyTimes="0;.52;.56;.6;.63;.67;1" dur="7s" repeatCount="indefinite"/>
    </path>
  </g>
  </g>`;
}
/* Boîte aux lettres isométrique, drapeau rouge animé */
function batBoite(x, y){
  return `<g transform="translate(${x},${y-16})">
  <rect x="-1.2" y="2" width="2.4" height="13" fill="#8B6914"/>
  <path d="M-8,-4 L0,0 L0,6 L-8,2 Z" fill="#96281B"/>
  <path d="M0,0 L8,-4 L8,2 L0,6 Z" fill="#C0392B"/>
  <path d="M-8,-4 L0,-8 L8,-4 L0,0 Z" fill="#D95445"/>
  <path d="M-5.4,-4.6 L0,-1.9 L5.4,-4.6" fill="none" stroke="#FDF7E8" stroke-width="1.1" opacity=".8"/>
  <g transform="translate(6.5,-6)">
    <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;0;-70;-70;0" keyTimes="0;.55;.62;.85;1" dur="7s" repeatCount="indefinite"/>
    <rect x="-.5" y="-6" width="1.1" height="6" fill="#8B6914"/>
    <path d="M.6,-6 l4.6,1.4 -4.6,1.4 z" fill="#E74C3C"/>
  </g>
  </g>`;
}
const TILE_BATS = { paye: batCoffre, boutique: batSouk, ilm: batBiblio, event: batTente, epreuve: batNuage, courrier: batBoite };
function pawn(x,y,color,id){
  return `<g id="${id}" transform="translate(${x},${y}) scale(1.15)">
  <ellipse cx="3" cy="10" rx="11" ry="4" fill="rgba(35,50,30,.32)"/>
  <path d="M-8 9c0-8 3-12 3-16h10c0 4 3 8 3 16z" fill="${color}" stroke="#fff" stroke-width="2"/>
  <path d="M2 9c1.5-7 3-11 3-16h3c0 5 2.5 9 2.5 16z" fill="rgba(0,0,0,.16)"/>
  <circle cx="0" cy="-11" r="7" fill="${color}" stroke="#fff" stroke-width="2"/>
  <path d="M2 -16.5 a7 7 0 0 1 3 10" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="3.4" stroke-linecap="round"/>
  <circle cx="-2.6" cy="-13.3" r="2.1" fill="rgba(255,255,255,.6)"/>
  </g>`;
}
function boardSVG(){
  let pts = [];
  for(let i=0;i<30;i++){ const q=casePos(i); pts.push(q.x+','+q.y); }
  let s = `<svg class="board" viewBox="0 0 760 660" role="img" aria-label="Plateau du village">`;
  s += `<defs>
    <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#A9D97E"/><stop offset="1" stop-color="#7FBF5E"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#9AD3F2"/><stop offset="1" stop-color="#7FC0E8"/></linearGradient>
    <radialGradient id="vig" cx=".5" cy=".42" r=".72">
      <stop offset="0" stop-color="rgba(255,246,214,.14)"/><stop offset=".6" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(44,24,16,.26)"/>
    </radialGradient>
    <radialGradient id="gGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,215,122,.75)"/><stop offset="1" stop-color="rgba(255,215,122,0)"/>
    </radialGradient>
    <radialGradient id="tileSh" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(30,18,4,.38)"/><stop offset=".65" stop-color="rgba(30,18,4,.16)"/><stop offset="1" stop-color="rgba(30,18,4,0)"/>
    </radialGradient>
    <radialGradient id="terrain" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#DCC68D"/><stop offset=".55" stop-color="#CDB577"/><stop offset="1" stop-color="rgba(205,181,119,0)"/>
    </radialGradient>
    <pattern id="zel" width="16" height="8" patternUnits="userSpaceOnUse">
      <path d="M0,4 L8,0 L16,4 L8,8 Z" fill="none" stroke="rgba(122,82,48,.3)" stroke-width=".8"/>
    </pattern>
    <pattern id="zelSp" width="16" height="8" patternUnits="userSpaceOnUse">
      <path d="M0,4 L8,0 L16,4 L8,8 Z" fill="none" stroke="rgba(255,255,255,.3)" stroke-width=".8"/>
      <circle cx="8" cy="4" r="1" fill="rgba(255,255,255,.25)"/>
    </pattern>
  </defs>`;
  s += `<rect x="0" y="0" width="760" height="660" rx="16" fill="url(#grass)"/>`;
  s += `<rect x="0" y="0" width="760" height="660" rx="16" fill="url(#vig)"/>`;
  [[120,150],[640,220],[560,545],[95,580],[690,470]].forEach(([x,y])=>{
    s += `<ellipse cx="${x}" cy="${y}" rx="55" ry="20" fill="rgba(255,255,255,.13)"/>`;
  });
  // rivière (bord supérieur)
  s += `<path d="M0,74 Q190,50 380,70 T760,66 L760,110 Q570,92 380,104 T0,110 Z" transform="translate(0,-40)" fill="url(#water)"/>`;
  s += `<path d="M40,44 q30,-6 60,0 M300,50 q30,-6 60,0 M580,42 q30,-6 60,0" stroke="rgba(255,255,255,.55)" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  // terrain : le plateau repose sur une esplanade de sable qui fond dans l'herbe
  s += `<ellipse cx="342" cy="318" rx="368" ry="208" fill="url(#terrain)"/>`;
  // ruban de chemin discret sous les cubes (lisibilité du serpentin)
  s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#C9A96A" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" opacity=".4" transform="translate(0,14)"/>`;
  // halos dorés des mosquées (visibles la nuit via CSS body.nuit)
  s += `<ellipse class="mglow" cx="130" cy="80" rx="95" ry="60" fill="url(#gGlow)" opacity="0"/>`;
  s += `<ellipse class="mglow" cx="595" cy="82" rx="80" ry="52" fill="url(#gGlow)" opacity="0"/>`;
  s += `<ellipse class="mglow" cx="395" cy="622" rx="80" ry="50" fill="url(#gGlow)" opacity="0"/>`;
  // village isométrique — bande haute (derrière le plateau)
  s += mosque(140, 60, .95);
  s += mosque(600, 66, .8);
  s += house(340, 66, .85, '#D8695A');
  s += house(455, 74, .7, '#5A7ED8');
  s += tree(268, 62, .8) + tree(710, 68, .75) + tree(35, 66, .7) + tree(50, 130, .75);
  s += fountain(722, 132, .8) + house(722, 352, .62, '#C98A12');
  // habitants : deux voisins discutent devant la grande mosquée
  s += villager(96, 104, .8, '#2E9E85', false, 2.4) + villager(120, 106, .75, '#7A57B8', true, 3.1);
  s += villager(700, 152, .75, '#C86450', true, 2.8);
  // promeneur derrière le plateau, allée verticale à l'ouest
  s += walker('M30,235 a13,95 0 1,0 0.1,0', '#8E6BC8', true, 26, .76);
  // cases : cubes isométriques triés par profondeur (occlusion correcte)
  const ordre = [...Array(30).keys()].sort((a,b)=>casePos(a).y-casePos(b).y);
  for(const i of ordre){
    const t = BOARD[i], q = casePos(i);
    s += `<g class="cs" onclick="caseInfo('${t}')">`;
    s += isoTile(q.x, q.y, t);
    if(TILE_BATS[t]) s += TILE_BATS[t](q.x, q.y);
    else s += glyph(t, q.x, q.y - 4);
    s += `</g>`;
  }
  // village — bande basse (devant le plateau)
  s += tree(700, 472, .8) + palm(724, 560, .85) + tree(150, 622, .7) + tree(62, 520, .8);
  s += mosque(400, 610, .78) + house(620, 626, .62, '#D8695A') + palm(80, 620, .7);
  s += villager(448, 622, .7, '#4E7ED8', false, 2.2);
  s += walker('M300,512 a150,9 0 1,0 0.1,0', '#2E9E85', false, 30, .8);
  s += cat('M540,470 a70,6 0 1,0 0.1,0', 18);
  // anneau pulsant du joueur courant (losange lumineux)
  const pc = cur();
  if(!pc.fini){
    const q = casePos(pc.pos);
    s += `<ellipse cx="${q.x}" cy="${q.y}" rx="52" ry="26" fill="none" stroke="#fff" stroke-width="3.5"><animate attributeName="rx" values="48;60;48" dur="1.5s" repeatCount="indefinite"/><animate attributeName="ry" values="24;30;24" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;0;.95" dur="1.5s" repeatCount="indefinite"/></ellipse>`;
  }
  // pions
  S.players.forEach((p,pi)=>{
    if(p.fini) return;
    const c = pawnXY(p.pos, pi);
    s += pawn(c.x, c.y, p.color, 'pawn-'+pi);
  });
  s += `</svg>`;
  return s;
}

/* ---------- Cartes ---------- */
const COURRIER = [
  {t:'Régularisation de charges', d:'Le syndic réclame un complément annuel.', m:-310},
  {t:"Facture d'électricité", d:'Le chauffage de cet hiver a coûté cher.', m:-140},
  {t:'Forfait téléphone', d:'Petit prélèvement mensuel.', m:-45},
  {t:'Courses du mois', d:'Le frigo était vide.', m:-220},
  {t:'Assurance auto', d:"L'échéance annuelle est arrivée.", m:-320},
  {t:'Invitation à un walima', don:true, d:'Un ami se marie ! Tu offres un cadeau. (+1 barakah)', m:-120, b:1, pic:'walima'},
  {t:'Abonnement internet', d:'Indispensable pour ton travail.', m:-40},
  {t:"Facture d'eau", d:"Rien d'anormal ce trimestre.", m:-85}
];
const RENTREE = [
  {t:'Prime au travail', d:'Ton sérieux a été récompensé.', m:300},
  {t:"Vente d'un meuble", d:'Ta vieille armoire a trouvé preneur.', m:150},
  {t:'Cadeau de ta grand-mère', d:'"Prends, mon enfant, ne dis rien."', m:200, pic:'grandmere'},
  {t:'Remboursement des impôts', d:'Un trop-perçu te revient.', m:220},
  {t:'Mission freelance', d:'Un petit contrat bien payé.', m:350}
];
const EVENTS = [
  {t:'Naissance dans la famille', don:true, d:'Mabrouk ! Tu offres un cadeau au nouveau-né. (+1 barakah)', m:-100, b:1, pic:'maman'},
  {t:"Le lave-linge rend l'âme", d:'Il faut le remplacer.', m:-280},
  {t:"Repas de l'Aïd", don:true, d:'Tu invites toute la famille. (+1 barakah)', m:-180, b:1, pic:'shemagh'},
  {t:'Visite à un malade', don:true, d:'Tu apportes des fruits et du réconfort. (+2 barakah)', m:-30, b:2, pic:'panier'},
  {t:'Voisin dans le besoin', don:true, d:'Tu lui déposes un repas discrètement. (+2 barakah)', m:-40, b:2, pic:'ghutra'}
];
const EPREUVES = [
  {t:'Panne de voiture', d:'Le garagiste est formel : embrayage.', m:-400, pic:'ouvrier'},
  {t:'Rage de dents', d:'Le dentiste ne fait pas de cadeau.', m:-260},
  {t:'Amende de stationnement', d:'Cinq minutes de trop...', m:-90},
  {t:'Téléphone cassé', d:"L'écran n'a pas survécu à la chute.", m:-350},
  {t:"Fuite d'eau", d:'Le plombier est venu en urgence.', m:-210, pic:'ouvrier'}
];
const OPPOS = [
  {t:'Placement bancaire à 8% garanti', d:'"Zéro risque, intérêts garantis chaque mois !"',
   haram:true, gain:800, exp:"C'est du RIBA : un gain garanti sans risque ni effort est de l'intérêt, formellement interdit. Le profit licite se mérite par un vrai partage du risque."},
  {t:'Ticket de loterie', d:'"Jackpot de 10 000 € cette semaine !"',
   haram:true, gain:1000, exp:"C'est du MAYSIR (jeu de hasard) : gagner ou perdre par pur hasard est interdit."},
  {t:'Parts dans un bar-tabac', d:'Un contact te propose 15% des bénéfices.',
   haram:true, gain:600, exp:"S'associer à un commerce dont l'activité principale est haram (alcool, jeux) est interdit, même si les bénéfices sont bons."},
  {t:'Vente d\'un produit "à venir"', d:'"Paye maintenant, on ne sait pas encore ce que tu recevras ni quand !"',
   haram:true, gain:500, exp:"C'est du GHARAR : une incertitude excessive sur l'objet de la vente rend la transaction illicite."},
  {t:'Association dans une épicerie halal', d:'Ton ami ouvre une épicerie et cherche un associé. Partage des profits ET des pertes.',
   haram:false, mise:500, exp:"Investissement licite : partage réel du risque (moucharaka). Le profit n'est jamais garanti — c'est justement ce qui le rend halal."},
  {t:'Achat-revente de livres', d:'Un lot de livres islamiques à petit prix, à revendre en ligne.',
   haram:false, mise:300, exp:'Commerce licite : tu achètes, tu possèdes, tu revends. Le risque commercial normal est légitime.'},
  {t:'Financement participatif halal', d:'Une startup de mode pudique cherche des investisseurs, contrat de moudaraba.',
   haram:false, mise:400, exp:"La moudaraba est un contrat licite : l'un apporte le capital, l'autre le travail, et les profits sont partagés selon un ratio convenu."}
];
const QUIZ = [
 {n:1,q:"La zakat est le combientième pilier de l'islam ?",o:['Le 2e','Le 3e','Le 5e'],a:1,e:"Les cinq piliers : l'attestation de foi, la prière, la zakat, le jeûne du Ramadan et le pèlerinage."},
 {n:1,q:"Quel est le taux de la zakat sur l'argent épargné ?",o:['2,5 %','5 %','10 %'],a:0,e:"La zakat sur l'or, l'argent et les liquidités est de 2,5 % (1/40e)."},
 {n:1,q:"Qu'est-ce que le nisab ?",o:['La date de paiement','Le seuil de richesse rendant la zakat obligatoire','Le collecteur de la zakat'],a:1,e:"En dessous du nisab (85 g d'or ou 595 g d'argent), la zakat n'est pas due."},
 {n:1,q:"Qu'est-ce que le hawl ?",o:['Une année lunaire complète de possession','Le mois de Ramadan',"Le jour de l'Aïd"],a:0,e:"La zakat sur l'épargne n'est due qu'après une année lunaire complète de possession du nisab."},
 {n:1,q:'Différence entre zakat et sadaqa ?',o:['Aucune','La zakat est obligatoire, la sadaqa volontaire',"L'inverse"],a:1,e:'La zakat est un pilier avec des règles précises ; la sadaqa est une aumône volontaire.'},
 {n:1,q:'Quand payer la zakat al-fitr au plus tard ?',o:["Avant la prière de l'Aïd",'Pendant Chawwal',"N'importe quand"],a:0,e:"Payée après la prière de l'Aïd, elle devient une simple sadaqa : l'obligation n'est pas correctement remplie."},
 {n:1,q:'Que signifie "zakat" en arabe ?',o:['Purification et croissance','Obligation','Partage'],a:0,e:"La zakat purifie les biens et l'âme, et fait croître ce qui reste par la bénédiction."},
 {n:2,q:'Combien de catégories de bénéficiaires de la zakat ?',o:['5','8','12'],a:1,e:'Huit catégories, énumérées dans la sourate At-Tawba (9:60).'},
 {n:2,q:'Peut-on donner sa zakat à ses parents ou enfants ?',o:['Oui, prioritaires','Non, on a déjà leur charge','Seulement au Ramadan'],a:1,e:'On ne donne pas sa zakat aux personnes dont on a déjà la charge. La sadaqa volontaire, elle, reste méritoire.'},
 {n:2,q:'Ta résidence principale est-elle soumise à la zakat ?',o:['Oui, 2,5 %/an',"Non, bien d'usage personnel",'Si elle est grande'],a:1,e:"Les biens d'usage (maison, voiture, meubles) ne sont pas zakatables. Seuls les biens de croissance le sont."},
 {n:2,q:"L'argent prêté à un ami fiable compte-t-il dans ta zakat ?",o:['Oui, une bonne créance reste zakatable','Non',"C'est l'emprunteur qui paye"],a:0,e:'Une créance dont on espère le remboursement reste dans le calcul du prêteur, selon la majorité des savants.'},
 {n:2,q:'Zakat sur les récoltes agricoles ?',o:['2,5 %','10 % (pluie) / 5 % (irrigation à frais)','20 %'],a:1,e:"Taux différent de l'argent, et payable dès la moisson, sans hawl."},
 {n:2,q:'Que faire des intérêts bancaires (riba) reçus ?',o:['Les garder',"S'en purifier en les donnant, sans compter de sadaqa",'Les compter dans la zakat'],a:1,e:"L'argent du riba est illicite : on s'en débarrasse sans en attendre de récompense, car Allah n'accepte que ce qui est pur."},
 {n:2,q:"Le stock d'un commerçant est-il zakatable ?",o:['Non','Oui, valeur marchande à 2,5 %','Oui, à 10 %'],a:1,e:'Les marchandises destinées à la vente sont évaluées à leur valeur marchande et soumises à 2,5 %.'},
 {n:3,q:'Les bijoux en or portés par une femme sont-ils zakatables ?',o:['Oui, partout','Non, jamais','Les écoles divergent'],a:2,e:"Zakatables selon l'école hanafite ; exemptés (usage personnel) selon la majorité. Un point de divergence classique."},
 {n:3,q:'Peut-on déduire ses dettes du calcul de la zakat ?',o:['Toujours','Jamais','Les écoles divergent'],a:2,e:"Beaucoup de savants contemporains déduisent les échéances de l'année en cours, mais pas la totalité d'un crédit long."},
 {n:3,q:'Ton épargne passe sous le nisab en milieu de hawl puis remonte...',o:['Rien ne change',"Les écoles divergent sur l'interruption du hawl",'La zakat double'],a:1,e:"Pour la majorité, le hawl est interrompu et repart de zéro ; l'école hanafite ne regarde que le début et la fin de l'année."},
 {n:3,q:'Lequel de ces cas relève du maysir ?',o:['Un ticket de loterie','Un commerce halal risqué','Un prêt sans intérêt'],a:0,e:'Le maysir = gagner ou perdre par pur hasard. Le risque commercial normal, lui, est légitime.'},
 {n:3,q:"Qu'est-ce que le gharar ?",o:['Un impôt','Une incertitude excessive dans une vente','Une réduction'],a:1,e:"Vendre ce qu'on ne possède pas ou un objet indéfini relève du gharar : l'islam exige la clarté des contrats."},
 {n:3,q:'Quantité de la zakat al-fitr par personne ?',o:["Un sa' de nourriture (~2,5-3 kg)",'2,5 % du salaire',"85 g d'or"],a:0,e:"Un sa' de l'aliment de base du pays. L'école hanafite permet d'en donner la valeur en argent (souvent 7-10 € en France)."}
];
const QREWARD = {1:100,2:250,3:450};

/* ---------- Missions secrètes ---------- */
const MISSIONS = [
  {id:'sadaqa800',  txt:'Donner au moins 800 € en sadaqa pendant la partie', check:p=>p.sadaqaTot>=800},
  {id:'haram2',     txt:'Refuser au moins 2 opportunités haram', check:p=>(p.refusHaram||0)>=2},
  {id:'commerce2',  txt:'Posséder au moins 2 commerces du village', check:p=>p.actifs.length>=2},
  {id:'quiz3',      txt:'Répondre juste à 3 questions de savoir', check:p=>p.quizOk>=3},
  {id:'qard1',      txt:'Accorder au moins un qard hassan', check:p=>(p.qardsDonnes||0)>=1},
  {id:'riche8',     txt:'Finir la partie avec plus de 8 000 € (avant zakat)', check:p=>p.solde>=8000}
];
window.showMission = ()=>{
  if((S && S.rolling) || modalData) return;
  const p = cur();
  const m = MISSIONS.find(x=>x.id===p.mission);
  if(!m) return;
  modal({head:'MISSION SECRÈTE', titre:'Chut... c\'est entre nous',
    html:`<p style="text-align:center;font-size:1.05rem"><b>${m.txt}</b></p>
    <p class="note">Récompense : <b>+5 barakah</b> révélés en fin de partie. Ne la montre pas aux autres joueurs !</p>`,
    acts:[{lbl:'Compris', fn:closeModal}]});
};

/* ---------- État ---------- */
let S = null, screen = 'home';
window._np = 3; window._dur = 6; window._names = [];
const rnd = a => a[Math.floor(Math.random()*a.length)];
const eur = n => n.toLocaleString('fr-FR') + ' €';

function newGame(names, duree){
  // Sur 12 mois : année complète depuis Mouharram, Ramadan = 9e mois.
  // Sur 6 mois : la fenêtre est tirée pour toujours contenir Ramadan.
  const startMonth = duree >= 12 ? 1 : ((9 - duree + 1) - 1 + Math.floor(Math.random()*duree) + 12) % 12 + 1;
  const ram = ((9 - startMonth + 12) % 12) + 1;
  S = {
    duree, ramadan:ram, startMonth, t0:Date.now(), tour:0, dieVal:0, rolling:false,
    log:[], decks:{}, zIndex:0, celebrated:false,
    players: names.map((n,i)=>({
      name:n, color:PCOLORS[i], pos:0, mois:1, famille:1+Math.floor(Math.random()*4),
      solde:3000 /* capital identique pour tous (décision client 2026-07) */, illicite:0, barakah:0,
      sadaqaTot:0, quizOk:0, fini:false, started:false, prets:[], dettes:[], actifs:[], jariya:[], animaux:[], fitrOk:true, zakatExacte:false, purifie:true
    }))
  };
  const mpool = [...MISSIONS].sort(()=>Math.random()-.5);
  S.players.forEach((p,i)=>{ p.mission = mpool[i % mpool.length].id; });
  screen = 'game';
  addLog(`La partie commence en ${monthName(1)} ! Ramadan sera le mois ${ram} de la partie. Nisab fixé à ${eur(NISAB)}.`);
  S.players.forEach(p=>addLog(`<b>${p.name}</b> démarre avec ${eur(p.solde)} (famille de ${p.famille} personne${p.famille>1?'s':''}).`));
  render();
}
function addLog(html){ S.log.unshift(html); if(S.log.length>60) S.log.pop(); }
function draw(deckName, arr){
  if(!S.decks[deckName] || !S.decks[deckName].length) S.decks[deckName] = [...arr].sort(()=>Math.random()-.5);
  return S.decks[deckName].pop();
}
const cur = () => S.players[S.tour];
/* Calendrier commun : mois global = celui du joueur le moins avancé */
function moisGlobal(){
  const a = S.players.filter(p => !p.fini);
  return a.length ? Math.min(S.duree, Math.min(...a.map(p => p.mois))) : S.duree;
}

/* ---------- Tour de jeu ---------- */
function roll(){
  if(S.rolling) return;
  S.rolling = true;
  const p = cur();
  const val = 1 + Math.floor(Math.random()*6);
  let ticks = 0;
  const iv = setInterval(()=>{
    S.dieVal = 1 + Math.floor(Math.random()*6);
    snd.tick(); render();
    if(++ticks > 3){
      clearInterval(iv);
      S.dieVal = val;
      render();
      // Règle de départ : il faut un 6 pour quitter le village (3 essais max)
      if(!p.started){
        if(val === 6){
          p.started = true;
          snd.win(); burst(10);
          toast(p.name + ' fait 6 et démarre !', p.color);
          addLog(`<b>${p.name}</b> fait 6 : le voyage commence !`);
        } else {
          p.tries = (p.tries||0) + 1;
          if(p.tries >= 3){
            p.started = true;
            snd.coin(); burst(8);
            toast('Les portes s\'ouvrent pour ' + p.name + ' !', p.color);
            addLog(`Après 3 essais, les portes du village s'ouvrent pour <b>${p.name}</b> : il part avec un ${val}.`);
          } else {
            beep(240, .22, 'sine', .09);
            toast('Il faut un 6 pour démarrer... (essai ' + p.tries + '/3)', '#D6D9F0');
            addLog(`<b>${p.name}</b> fait ${val} — il faut un 6 pour démarrer (essai ${p.tries}/3).`);
            setTimeout(()=>{ nextTurn(); }, 500);
            return;
          }
        }
      }
      const bb = document.querySelector('.boardbox');
      if(bb) bb.scrollIntoView({behavior:'smooth', block:'nearest'});
      setTimeout(()=> animateSteps(p, val, lap => {
        render();
        lap ? endOfMonth(p, val) : landOn(p);
      }), 220);
    }
  }, 55);
}

/* Le pion saute de case en case avec un arc */
function animateSteps(p, steps, done){
  const pi = S.players.indexOf(p);
  let lap = false;
  const doStep = ()=>{
    if(steps <= 0){ setTimeout(()=>done(lap), 130); return; }
    const from = p.pos, to = (p.pos + 1) % 30;
    if(to === 0) lap = true;
    const a = pawnXY(from, pi), b = pawnXY(to, pi);
    const el = document.getElementById('pawn-' + pi);
    const t0 = performance.now(), dur = 150;
    const frame = now => {
      const t = Math.min(1, (now - t0) / dur);
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 26;
      const sc = 1.15 + Math.sin(t * Math.PI) * .12;
      if(el) el.setAttribute('transform', `translate(${x},${y}) scale(${sc})`);
      if(t < 1) requestAnimationFrame(frame);
      else { p.pos = to; snd.move(); steps--; setTimeout(doStep, 40); }
    };
    requestAnimationFrame(frame);
  };
  doStep();
}

function endOfMonth(p, val){
  const finished = p.mois;
  const charges = 2000 + 250*p.famille;
  const revC = rente(p), revA = renteAnimaux(p), rev = revC + revA;
  const jbJ = jariyaBar(p), jbA = barAnimaux(p), jb = jbJ + jbA;
  if(jb) p.barakah += jb;
  p.solde += SALAIRE - charges + rev; snd.coin(); popMoney(SALAIRE - charges + rev); burst(8);
  if(jb) popBarakah(jb);
  const det = [`paye +${eur(SALAIRE)}`, `charges du foyer −${eur(charges)}`];
  if(revC) det.push(`commerces +${eur(revC)}`);
  if(revA) det.push(`animaux +${eur(revA)}`);
  if(jbJ) det.push(`sadaqa jariya +${jbJ} ✦`);
  if(jbA) det.push(`compagnons +${jbA} ✦`);
  addLog(`<b>${p.name}</b> termine ${monthName(finished)} : ${det.join(' · ')} (net +${eur(SALAIRE-charges+rev)}).`);
  if(rev) toast(`${p.name} reçoit ${eur(rev)} de ses commerces et animaux`, p.color);
  // banque : prélèvement automatique (sans intérêt) ; joueurs : choix payer/reporter
  const dues = [];
  p.dettes = p.dettes.filter(d=>{
    if(d.due <= finished+1){
      if(d.to === -1){ p.solde -= d.m; addLog(`<b>${p.name}</b> rembourse ${eur(d.m)} à la Banque Al-Qard Al-Hassan — exactement le montant prêté, sans intérêt.`); return false; }
      dues.push(d); return true;
    }
    return true;
  });
  p.prets = p.prets.filter(pr=>{
    if(pr.due <= finished+1){ p.solde += pr.m; addLog(`Le qard hassan de <b>${p.name}</b> lui est remboursé : +${eur(pr.m)}.`); return false; }
    return true;
  });
  p.mois++;
  if(p.mois > S.duree){ p.fini = true; }
  traiterDettes(p, dues, ()=>finMoisSuite(p, finished));
}
/* « Payer le frère / la sœur ? » : chaîne de choix pour chaque dette due */
function traiterDettes(p, dues, suite){
  if(!dues.length){ suite(); return; }
  const d = dues.shift();
  const creancier = S.players[d.to];
  modal({head:'REMBOURSEMENT', pic:PORTRAITS.playerFig(creancier.color, S.players.indexOf(creancier)%2===1), titre:`Payer ${creancier.name} ?`,
    html:`<p>Fin du mois : tu dois <b class="goldtx">${eur(d.m)}</b> à <b>${creancier.name}</b>.</p>
    <p class="note">Rendre l'argent prêté est un devoir — exactement le montant, pas un centime de plus.</p>`,
    acts:[
      {lbl:`Payer ${eur(d.m)}`, fn:()=>{ p.solde-=d.m; creancier.solde+=d.m; const i=p.dettes.indexOf(d); if(i>=0)p.dettes.splice(i,1);
        popMoney(-d.m); snd.coin(); toast(`${creancier.name} récupère ses ${eur(d.m)} prêtés`, creancier.color);
        addLog(`<b>${p.name}</b> rembourse ${eur(d.m)} à <b>${creancier.name}</b>.`); closeModal(); traiterDettes(p, dues, suite); }},
      {lbl:'Reporter d\'un mois (−1 ✦)', ghost:true, fn:()=>{ d.due+=1; p.barakah-=1; snd.bad();
        toast(`${p.name} n'a pas remboursé ${creancier.name} ce mois-ci`, '#F07B6B');
        addLog(`<b>${p.name}</b> reporte son remboursement à <b>${creancier.name}</b> (−1 ✦).`); closeModal(); traiterDettes(p, dues, suite); }}
    ], noClose:true});
}
function finMoisSuite(p, finished){
  if(finished === S.ramadan){
    const du = FITR * p.famille;
    modal({head:'AÏD AL-FITR', titre:"C'est l'Aïd !",
      html:`<p>Le Ramadan s'achève. Avant la prière de l'Aïd, tu dois payer la <b>zakat al-fitr</b> pour ton foyer de <b>${p.famille} personne${p.famille>1?'s':''}</b> : <b class="goldtx">${eur(du)}</b>.</p>
      <p class="note">La zakat al-fitr purifie le jeûne et permet aux pauvres de fêter l'Aïd. Payée après la prière, elle n'est plus valable comme telle.</p>`,
      acts:[
        {lbl:`Payer ${eur(du)} maintenant`, fn:()=>{ p.solde-=du; p.barakah+=1; popBarakah(1); snd.coin(); addLog(`<b>${p.name}</b> paye sa zakat al-fitr à temps (+1 barakah).`); closeModal(); afterMove(p);}},
        {lbl:"Plus tard, inch'Allah...", ghost:true, fn:()=>{ p.solde-=du; p.barakah-=1; p.fitrOk=false; snd.bad(); addLog(`<b>${p.name}</b> a payé sa zakat al-fitr en retard (-1 barakah).`); closeModal(); afterMove(p);}}
      ]});
    return;
  }
  afterMove(p);
}
function afterMove(p){
  if(p.fini){
    addLog(`<b>${p.name}</b> a terminé ses ${S.duree} mois !`);
    render(); nextTurn(); return;
  }
  landOn(p);
}

function landOn(p){
  const type = BOARD[p.pos];
  if(type==='paye'){ render(); nextTurn(); return; }
  if(type==='courrier') return cardSimple(p, draw('c',COURRIER), 'COURRIER');
  if(type==='rentree')  return cardSimple(p, draw('r',RENTREE), "RENTRÉE D'ARGENT");
  if(type==='event')    return cardSimple(p, draw('e',EVENTS), 'ÉVÉNEMENT');
  if(type==='epreuve')  return cardSimple(p, draw('p',EPREUVES), 'ÉPREUVE');
  if(type==='boutique') return caseBoutique(p);
  if(type==='sadaqa')   return caseSadaqa(p);
  if(type==='ilm')      return caseIlm(p);
  if(type==='qard')     return caseQard(p);
  if(type==='oppo')     return caseOppo(p);
}

function cardDon(p, c, cat){
  const opts = [50,100,200,300].map(m=>({
    lbl:`Offrir ${eur(m)} (+${Math.max(1,Math.floor(m/100))} ✦)`,
    fn:()=>{ if(p.solde<m){ toast('Fonds insuffisants'); return; }
      const b=Math.max(1,Math.floor(m/100)); p.solde-=m; p.barakah+=b; popMoney(-m); popBarakah(b); snd.coin();
      toast(`${p.name} offre ${eur(m)} — ${c.t}`, p.color);
      addLog(`<b>${p.name}</b> offre ${eur(m)} — ${c.t} (+${b} ✦).`); closeModal(); nextTurn(); }
  }));
  opts.push({lbl:'Présenter ses vœux sans cadeau', ghost:true, fn:()=>{ addLog(`<b>${p.name}</b> présente ses vœux — ${c.t}.`); closeModal(); nextTurn(); }});
  modal({head:cat, pic:(c.pic&&PORTRAITS[c.pic])?PORTRAITS[c.pic]():'', titre:c.t,
    html:`<p>${c.d}</p><p class="note">Choisis combien offrir (1 ✦ par tranche de 100 €).</p>`, acts:opts});
}
function cardSimple(p, c, cat){
  if(c.don) return cardDon(p, c, cat);
  modal({head:cat, pic:(c.pic&&PORTRAITS[c.pic])?PORTRAITS[c.pic]():'', titre:c.t, html:`<p>${c.d}</p><p style="text-align:center"><b class="${c.m>=0?'good':'bad'}" style="font-size:1.3rem">${c.m>=0?'+':''}${eur(c.m)}</b></p>`,
    acts:[{lbl:'Continuer', fn:()=>{ p.solde+=c.m; if(c.b) p.barakah+=c.b; popMoney(c.m); if(c.b) popBarakah(c.b); (c.m>=0?snd.coin:snd.bad)();
      addLog(`<b>${p.name}</b> — ${c.t} (${c.m>=0?'+':''}${eur(c.m)}${c.b?`, +${c.b} barakah`:''}).`);
      closeModal(); nextTurn(); }}]});
}

function caseSadaqa(p){
  const ram = moisGlobal() === S.ramadan;
  const cause = rnd(['un puits en Afrique','les orphelins du village','la mosquée du quartier','des repas aux sans-abri',"l'impression de mushafs",'une famille éprouvée du village']);
  const opts = [100,300,500].map(m=>({
    lbl:`Donner ${eur(m)} (+${(m/100)*(ram?2:1)} ✦)`,
    fn:()=>{ p.solde-=m; p.sadaqaTot+=m; const b=(m/100)*(ram?2:1); p.barakah+=b; popMoney(-m); popBarakah(b); snd.coin();
      toast(`${p.name} donne ${eur(m)} pour ${cause}`, p.color);
      addLog(`<b>${p.name}</b> donne ${eur(m)} pour <b>${cause}</b> (+${b} barakah${ram?' — Ramadan ×2 !':''}).`);
      closeModal(); nextTurn(); }
  }));
  opts.push({lbl:'Pas cette fois', ghost:true, fn:()=>{ closeModal(); nextTurn(); }});
  modal({head:'SADAQA', pic:PORTRAITS.collecteur(), titre:'Occasion de donner',
    html:`<p>Une collecte est organisée pour <b>${cause}</b>.</p>
    ${ram?'<p class="note">C\'est Ramadan : les récompenses sont multipliées par deux !</p>':'<p class="note">« La sadaqa ne diminue pas la richesse. » (hadith rapporté par Muslim)</p>'}`,
    acts:opts});
}

function caseIlm(p){
  const q = draw('q', QUIZ);
  const rew = QREWARD[q.n];
  modal({head:'QUESTION DE SAVOIR', titre:`Niveau ${['facile','moyen','difficile'][q.n-1]}`,
    html:`<p>${q.q}</p>` + q.o.map((o,i)=>`<button class="opt" onclick="answerQ(${i})">${o}</button>`).join(''),
    acts:[], noClose:true});
  window.answerQ = (i)=>{
    const ok = i===q.a;
    if(ok){ p.solde+=rew; p.barakah+=1; p.quizOk++; snd.win(); burst(14); popMoney(rew); popBarakah(1); } else { snd.bad(); }
    modal({head:'RÉPONSE', titre: ok?`Bonne réponse ! +${eur(rew)}`:"Ce n'est pas ça...",
      html:`<p style="text-align:center"><b>${q.o[q.a]}</b></p><p class="note">${q.e}</p>`,
      acts:[{lbl:'Continuer', fn:()=>{ addLog(`<b>${p.name}</b> ${ok?'répond juste au quiz (+'+eur(rew)+', +1 barakah)':'se trompe au quiz — mais apprend !'}.`); closeModal(); nextTurn(); }}]});
  };
}

const ACTIFS = [
  {id:'miel', nom:'Ruches de miel', d:'Du miel du village, vendu au marché.', prix:400, rev:100},
  {id:'epices', nom:"Étal d'épices", d:'Safran, cumin, ras-el-hanout...', prix:600, rev:150},
  {id:'boulangerie', nom:'Part dans la boulangerie', d:'Le pain chaud ne connaît pas la crise.', prix:1200, rev:300},
  {id:'librairie', nom:'Librairie islamique', d:'Mushafs, livres de fiqh et de sira.', prix:1600, rev:400}
];
const JARIYA = [
  {id:'arbres',  nom:'Planter des arbres fruitiers', d:'Tout être qui en mangera te vaudra une aumône.', prix:400, bar:1},
  {id:'puits',   nom:'Creuser un puits', d:"De l'eau pure pour tout le village.", prix:900, bar:2},
  {id:'mosquee', nom:'Agrandir la mosquée', d:'Une rangée de plus pour les prières.', prix:1500, bar:3}
];
const ANIMAUX = [
  {id:'poules', nom:'Poules pondeuses', d:'Des œufs frais chaque matin, vendus au marché.', prix:150, rev:40},
  {id:'mouton', nom:'Mouton', d:'Sa laine se vend à la filature du village.', prix:300, rev:60},
  {id:'chienBerger', nom:'Chien de berger', d:'Il garde les troupeaux du village contre salaire.', prix:250, rev:50},
  {id:'vache', nom:'Vache laitière', d:'Son lait ne manque jamais de preneurs.', prix:800, rev:180},
  {id:'dromadaire', nom:'Dromadaire', d:'Caravanes et transport de marchandises.', prix:1100, rev:220},
  {id:'chameau', nom:'Chameau', d:'Robuste compagnon des longues routes.', prix:1300, rev:260},
  {id:'chevalArabe', nom:'Pur-sang arabe', d:'Élevage prestigieux, très recherché.', prix:2000, rev:400},
  {id:'chat', nom:'Chat', d:'Compagnon aimé du foyer, il chasse les souris du grenier.', prix:100, bar:1},
  {id:'oiseaux', nom:'Oiseaux chanteurs', d:'Leur chant apaise toute la maisonnée.', prix:80, bar:1}
];
function renteAnimaux(p){ return (p.animaux||[]).reduce((a,id)=>a + (ANIMAUX.find(x=>x.id===id).rev||0), 0); }
function barAnimaux(p){ return (p.animaux||[]).reduce((a,id)=>a + (ANIMAUX.find(x=>x.id===id).bar||0), 0); }
function rente(p){ return p.actifs.reduce((a,id)=>a + ACTIFS.find(x=>x.id===id).rev, 0); }
function jariyaBar(p){ return p.jariya.reduce((a,id)=>a + JARIYA.find(x=>x.id===id).bar, 0); }

function caseBoutique(p){
  const shop = ACTIFS.map((a,i)=>{
    const owned = p.actifs.includes(a.id);
    return `<button class="opt" ${owned?'disabled style="opacity:.45"':''} onclick="buyActif(${i})">
      <b>${a.nom}</b> ${owned?'— déjà à toi':''}<br>
      <span style="font-size:.85rem;color:var(--ink-soft)">${a.d}</span><br>
      <span style="font-size:.88rem"><b class="bad">−${eur(a.prix)}</b> puis <b class="good">+${eur(a.rev)} / mois</b></span>
    </button>`;
  }).join('');
  const waqf = JARIYA.map((a,i)=>{
    const owned = p.jariya.includes(a.id);
    return `<button class="opt" ${owned?'disabled style="opacity:.45"':''} onclick="buyJariya(${i})">
      <b>${a.nom}</b> ${owned?'— déjà fait, qu\'Allah l\'accepte':''}<br>
      <span style="font-size:.85rem;color:var(--ink-soft)">${a.d}</span><br>
      <span style="font-size:.88rem"><b class="bad">−${eur(a.prix)}</b> puis <b class="good">+${a.bar} ✦ / mois</b></span>
    </button>`;
  }).join('');
  const zoo = ANIMAUX.map((a,i)=>{
    const owned = (p.animaux||[]).includes(a.id);
    return `<button class="opt" ${owned?'disabled style="opacity:.45"':''} onclick="buyAnimal(${i})">
      <b>${a.nom}</b> ${owned?'— déjà à toi':''}<br>
      <span style="font-size:.85rem;color:var(--ink-soft)">${a.d}</span><br>
      <span style="font-size:.88rem"><b class="bad">−${eur(a.prix)}</b> puis <b class="good">${a.rev?'+'+eur(a.rev)+' / mois':'+'+a.bar+' ✦ / mois'}</b></span>
    </button>`;
  }).join('');
  modal({head:'BOUTIQUE DU VILLAGE', pic:PORTRAITS.marchand(), titre:'Le marchand te propose...',
    html:`<p style="font-weight:700;color:var(--title);font-size:.8rem;letter-spacing:.06em;text-align:center">COMMERCES — MOUCHARAKA</p>${shop}
    <p style="font-weight:700;color:var(--title);font-size:.8rem;letter-spacing:.06em;text-align:center;margin-top:10px">LES ANIMAUX DU VILLAGE</p>${zoo}
    <p style="font-weight:700;color:var(--title);font-size:.8rem;letter-spacing:.06em;text-align:center;margin-top:10px">SADAQA JARIYA — AUMÔNE CONTINUE</p>${waqf}
    <p class="note">La sadaqa jariya te récompense tant qu'elle profite aux gens : ici, en barakah chaque mois. Les commerces, eux, rapportent de l'argent... zakatable !</p>`,
    acts:[{lbl:'Pas cette fois', ghost:true, fn:()=>{ closeModal(); nextTurn(); }}], noClose:true});
  window.buyActif = (i)=>{
    const a = ACTIFS[i];
    if(p.actifs.includes(a.id)) return;
    if(p.solde < a.prix){
      modal({head:'OUPS', titre:'Fonds insuffisants', html:`<p>Il te faut ${eur(a.prix)} pour acheter ${a.nom}.</p>`,
        acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]});
      return;
    }
    p.solde -= a.prix; p.actifs.push(a.id);
    popMoney(-a.prix); snd.coin(); burst(10);
    toast(`${p.name} a acheté « ${a.nom} » !`, p.color);
    addLog(`<b>${p.name}</b> investit dans ${a.nom} : +${eur(a.rev)}/mois versés à chaque paye.`);
    modal({head:'MABROUK', titre:`${a.nom} : c'est à toi !`,
      html:`<p>Ton commerce te rapportera <b class="good">+${eur(a.rev)}</b> à chaque fin de mois, ajoutés à ta paye.</p>`,
      acts:[{lbl:'Continuer', fn:()=>{ closeModal(); nextTurn(); }}]});
  };
  window.buyJariya = (i)=>{
    const a = JARIYA[i];
    if(p.jariya.includes(a.id)) return;
    if(p.solde < a.prix){
      modal({head:'OUPS', titre:'Fonds insuffisants', html:`<p>Il te faut ${eur(a.prix)} pour financer ${a.nom.toLowerCase()}.</p>`,
        acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]});
      return;
    }
    p.solde -= a.prix; p.jariya.push(a.id); p.sadaqaTot += a.prix;
    popMoney(-a.prix); popBarakah(a.bar); snd.win(); burst(14);
    toast(`${p.name} finance « ${a.nom} » — sadaqa jariya !`, p.color);
    addLog(`<b>${p.name}</b> finance « ${a.nom} » : +${a.bar} barakah chaque mois, in cha Allah pour toujours.`);
    modal({head:'SADAQA JARIYA', titre:`Qu'Allah l'accepte !`,
      html:`<p>« ${a.nom} » profitera au village bien après la partie : tu gagnes <b class="good">+${a.bar} barakah</b> à chaque fin de mois.</p>
      <p class="note">« Quand le fils d'Adam meurt, ses œuvres cessent, sauf trois : une sadaqa jariya, une science utile, ou un enfant pieux qui invoque pour lui. » (hadith rapporté par Muslim)</p>`,
      acts:[{lbl:'Continuer', fn:()=>{ closeModal(); nextTurn(); }}]});
  };
  window.buyAnimal = (i)=>{
    const a = ANIMAUX[i];
    if((p.animaux||[]).includes(a.id)) return;
    if(p.solde < a.prix){
      modal({head:'OUPS', titre:'Fonds insuffisants', html:`<p>Il te faut ${eur(a.prix)} pour acheter ${a.nom.toLowerCase()}.</p>`,
        acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]});
      return;
    }
    p.solde -= a.prix; (p.animaux = p.animaux||[]).push(a.id);
    popMoney(-a.prix); snd.coin(); burst(10);
    toast(`${p.name} a acheté ${a.nom} !`, p.color);
    addLog(`<b>${p.name}</b> achète ${a.nom}${a.rev?` : +${eur(a.rev)}/mois à chaque paye`:` : +${a.bar} ✦/mois`}.`);
    modal({head:'MABROUK', titre:`${a.nom} : à toi !`,
      html:`<p>${a.d}</p><p>${a.rev?`Il te rapportera <b class="good">+${eur(a.rev)}</b> à chaque fin de mois.`:`Il t'apportera <b class="good">+${a.bar} barakah</b> chaque mois.`}</p>`,
      acts:[{lbl:'Continuer', fn:()=>{ closeModal(); nextTurn(); }}]});
  };
}

/* Demande de prêt volontaire : aux joueurs (le plus riche d'abord) ou à la banque halal */
window.demanderPret = ()=>{
  if(S.rolling || modalData || S.loanAsked) return;
  const p = cur();
  if(p.solde >= 800){ toast("Tu n'es pas dans le besoin"); return; }
  const opts = [300,500,800].map(m=>({
    lbl:`Demander ${eur(m)} aux joueurs`,
    fn:()=>{ closeModal(); S.loanAsked = true; demanderAuxJoueurs(p, m); }
  }));
  [300,500,800].forEach(m=>opts.push({
    lbl:`Banque Al-Qard Al-Hassan : ${eur(m)}`, ghost:true,
    fn:()=>{ closeModal(); S.loanAsked = true; banquePrete(p, m); }
  }));
  opts.push({lbl:'Annuler', ghost:true, fn:closeModal});
  modal({head:'QARD HASSAN', titre:'Demander un prêt sans intérêt',
    html:`<p>Ton solde : <b class="bad">${eur(p.solde)}</b>. Tu peux demander de l'aide aux joueurs, ou à la <b>Banque Al-Qard Al-Hassan</b> (remboursée automatiquement à ta prochaine paye, sans un centime d'intérêt).</p>`,
    acts:opts});
};
function demanderAuxJoueurs(p, m, file){
  if(!file) file = S.players.map((q,i)=>i).filter(i=>S.players[i]!==p && !S.players[i].fini)
    .sort((a,b)=>S.players[b].solde - S.players[a].solde);
  const next = file.find(i => S.players[i].solde >= m);
  if(next === undefined){ banquePrete(p, m, 'Aucun joueur ne pouvait prêter — '); return; }
  file = file.filter(i => i !== next);
  const preteur = S.players[next];
  modal({head:'QARD HASSAN', pic:PORTRAITS.playerFig(preteur.color, next%2===1), titre:`${preteur.name}, veux-tu prêter ?`,
    html:`<p><b>${p.name}</b> est dans le besoin (solde : ${eur(p.solde)}) et demande <b class="goldtx">${eur(m)}</b>. Remboursement à la fin du mois — pas un centime de plus.</p>`,
    acts:[
      {lbl:`Prêter ${eur(m)} (+3 ✦)`, fn:()=>{
        preteur.solde -= m; p.solde += m; preteur.barakah += 3; preteur.qardsDonnes = (preteur.qardsDonnes||0)+1;
        p.dettes.push({to: next, m, due: p.mois + 1});
        popBarakah(3); snd.coin();
        toast(`${preteur.name} prête ${eur(m)} à ${p.name} — qu'Allah le récompense`, preteur.color);
        addLog(`<b>${preteur.name}</b> prête ${eur(m)} à <b>${p.name}</b> en qard hassan (+3 ✦), remboursement fin du mois.`);
        closeModal(); render(); }},
      {lbl:'Je ne peux pas cette fois', ghost:true, fn:()=>{ closeModal(); demanderAuxJoueurs(p, m, file); }}
    ], noClose:true});
}
function banquePrete(p, m, prefixe){
  p.solde += m;
  p.dettes.push({to: -1, m, due: p.mois + 1});
  snd.coin(); popMoney(m);
  toast(`La banque prête ${eur(m)} à ${p.name} (qard hassan, 0 % d'intérêt)`, '#2ECC71');
  addLog(`${prefixe||''}La <b>Banque Al-Qard Al-Hassan</b> prête ${eur(m)} à <b>${p.name}</b> — sans intérêt, prélevé à la prochaine paye.`);
  render();
}

function caseQard(p){
  const others = S.players.filter(q => q !== p && !q.fini);
  const besoin = others.filter(q => q.solde < 800);   // vraiment dans le besoin
  if(besoin.length && Math.random() < .7){
    const needy = besoin.reduce((m,q)=> q.solde < m.solde ? q : m, besoin[0]);
    const m = rnd([300,500,800]);
    modal({head:'QARD HASSAN', pic:PORTRAITS.playerFig(needy.color, S.players.indexOf(needy)%2===1), titre:`${needy.name} a besoin d'aide`,
      html:`<p><b>${needy.name}</b> traverse un mois difficile et demande au village un prêt sans intérêt de <b class="goldtx">${eur(m)}</b>. Remboursement dans 2 mois — pas un centime de plus.</p>
      <p class="note">Le riba est interdit entre joueurs comme partout : on rend exactement ce qu'on a emprunté. Le prêteur gagne de la barakah, pas des intérêts.</p>`,
      acts:[
        {lbl:`Prêter ${eur(m)} (+3 ✦)`, fn:()=>{
          if(p.solde < m){ modal({head:'OUPS', titre:'Fonds insuffisants', html:"<p>Tu n'as pas assez pour aider cette fois.</p>", acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]}); return; }
          p.solde -= m; needy.solde += m; p.barakah += 3; p.qardsDonnes=(p.qardsDonnes||0)+1;
          needy.dettes.push({to: S.players.indexOf(p), m, due: needy.mois + 1});
          popMoney(-m); popBarakah(3); snd.coin();
          toast(p.name + ' aide ' + needy.name + ' !', p.color);
          addLog(`<b>${p.name}</b> prête ${eur(m)} à <b>${needy.name}</b> en qard hassan (+3 barakah).`);
          closeModal(); nextTurn(); }},
        {lbl:'Refuser', ghost:true, fn:()=>{ closeModal(); nextTurn(); }}
      ]});
    return;
  }
  const m = rnd([400,600,800]);
  const gens = [['Ton cousin','shemagh'],['Une sœur de la mosquée','soeur'],['Ton voisin','ghutra'],["Un ami d'enfance",'ghutra']];
  const g = rnd(gens), qui = g[0];
  modal({head:'QARD HASSAN', pic:PORTRAITS[g[1]](), titre:'Demande de prêt',
    html:`<p>${qui} traverse une période difficile et te demande un prêt sans intérêt de <b class="goldtx">${eur(m)}</b>. Remboursement dans 2 mois.</p>
    <p class="note">Le qard hassan (prêt bienveillant) est fortement recommandé. Point de fiqh : l'argent prêté reste zakatable pour le prêteur si le remboursement est attendu.</p>`,
    acts:[
      {lbl:`Prêter ${eur(m)} (+2 ✦)`, fn:()=>{
        if(p.solde < m){ modal({head:'OUPS', titre:'Fonds insuffisants', html:"<p>Tu n'as pas assez pour prêter cette somme cette fois.</p>", acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]}); return; }
        p.solde-=m; p.barakah+=2; p.qardsDonnes=(p.qardsDonnes||0)+1; p.prets.push({m, due:p.mois+1}); popMoney(-m); popBarakah(2); snd.coin();
        addLog(`<b>${p.name}</b> accorde un qard hassan de ${eur(m)} (+2 barakah).`);
        closeModal(); nextTurn(); }},
      {lbl:'Refuser poliment', ghost:true, fn:()=>{ closeModal(); nextTurn(); }}
    ]});
}

function caseOppo(p){
  const o = draw('o', OPPOS);
  const gainTxt = o.haram ? `Gain annoncé : <b>+${eur(o.gain)}</b>` : `Mise : <b>${eur(o.mise)}</b> — résultat incertain`;
  modal({head:'OPPORTUNITÉ', pic:PORTRAITS.costume(), titre:o.t,
    html:`<p>${o.d}</p><p>${gainTxt}</p><p class="note">À toi de juger : cette opportunité est-elle licite ?</p>`,
    acts:[
      {lbl:'Accepter', fn:()=>{
        if(o.haram){
          p.illicite += o.gain; p.purifie = false; snd.bad(); popFx('Argent illicite !', '#FFC4B8', 42);
          modal({head:'ATTENTION', titre:"C'était illicite !", html:`<p>${o.exp}</p><p>Les <b class="bad">${eur(o.gain)}</b> gagnés sont marqués comme <b class="bad">argent illicite</b> : il ne t'appartient pas vraiment et devra être purifié avant la fin de la partie.</p>`,
            acts:[{lbl:'Compris', fn:()=>{ addLog(`<b>${p.name}</b> accepte une transaction haram : ${eur(o.gain)} d'argent illicite.`); closeModal(); nextTurn(); }}]});
        } else {
          if(p.solde < o.mise){ modal({head:'OUPS',titre:'Fonds insuffisants',html:'<p>Tu ne peux pas miser cette somme.</p>',acts:[{lbl:'Continuer',fn:()=>{closeModal();nextTurn();}}]}); return; }
          const gagne = Math.random() < .6;
          const res = gagne ? Math.round(o.mise*0.6) : -Math.round(o.mise*0.5);
          p.solde += res; popMoney(res); (gagne?snd.coin:snd.bad)();
          modal({head:'RÉSULTAT', titre: gagne?'Investissement réussi !':"L'investissement a périclité...",
            html:`<p>${o.exp}</p><p style="text-align:center"><b class="${gagne?'good':'bad'}" style="font-size:1.3rem">${gagne?'+':''}${eur(res)}</b></p><p class="note">${gagne?'Le profit licite se mérite par une vraie prise de risque.':'Perdre fait partie du commerce licite : le risque est justement ce qui rend le profit halal.'}</p>`,
            acts:[{lbl:'Continuer', fn:()=>{ addLog(`<b>${p.name}</b> investit (halal) : ${res>=0?'+':''}${eur(res)}.`); closeModal(); nextTurn(); }}]});
        }
      }},
      {lbl:'Refuser', ghost:true, fn:()=>{
        const b = o.haram ? 2 : 0; if(b){ snd.win(); popBarakah(b); }
        modal({head:'VERDICT', titre: o.haram?"Bien vu, c'était haram !":"C'était pourtant licite...",
          html:`<p>${o.exp}</p>${o.haram?`<p class="good" style="text-align:center;font-weight:700">+${b} barakah pour ta vigilance</p>`:'<p class="note">Refuser une opportunité halal n\'est pas un péché — mais tu passes à côté d\'un profit licite possible.</p>'}`,
          acts:[{lbl:'Continuer', fn:()=>{ if(b){ p.barakah+=b; p.refusHaram=(p.refusHaram||0)+1; } addLog(`<b>${p.name}</b> refuse "${o.t}"${b?' (+2 barakah)':''}.`); closeModal(); nextTurn(); }}]});
      }}
    ], noClose:true});
}

function nextTurn(){
  S.rolling = false;
  S.loanAsked = false;
  if(S.players.every(p=>p.fini)){ startPurification(); return; }
  do { S.tour = (S.tour+1) % S.players.length; } while(S.players[S.tour].fini);
  render();
  if(S.players.filter(q=>!q.fini).length > 1) toast('Au tour de ' + cur().name + ' !', cur().color);
}

/* ---------- Fin de partie ---------- */
function startPurification(){
  if(!S.settled){
    S.settled = true;
    S.players.forEach(p=>{
      if(p.prets.length){ p.prets.forEach(pr=>{ p.solde += pr.m; }); addLog(`Les prêts en cours de <b>${p.name}</b> lui sont remboursés.`); p.prets = []; }
      if(p.dettes.length){ p.dettes.forEach(d=>{ p.solde -= d.m; if(d.to >= 0) S.players[d.to].solde += d.m; }); addLog(`<b>${p.name}</b> règle ses dettes (joueurs et banque) avant la zakat.`); p.dettes = []; }
    });
  }
  const sale = S.players.filter(p=>p.illicite>0 && !p.purifie);
  const next = sale[0];
  if(!next){
    if(!S.missionsDone){
      S.missionsDone = true;
      S.players.forEach(p=>{
        const m = MISSIONS.find(x=>x.id===p.mission);
        p.missionOk = m ? m.check(p) : false;
        if(p.missionOk) p.barakah += 5;
      });
      addLog('Les missions secrètes ont été évaluées : révélation au classement final !');
    }
    screen='zakat'; S.zIndex=0; render(); return;
  }
  modal({head:'PURIFICATION', titre:`${next.name}, purifie ton argent`,
    html:`<p>Tu détiens <b class="bad">${eur(next.illicite)}</b> d'argent illicite (riba, maysir...). Avant de calculer ta zakat, il faut t'en séparer.</p>
    <p class="note">L'argent illicite se donne intégralement (œuvres d'intérêt général), sans intention de sadaqa ni récompense attendue.</p>`,
    acts:[
      {lbl:`Purifier : donner ${eur(next.illicite)}`, fn:()=>{ addLog(`<b>${next.name}</b> se purifie de ${eur(next.illicite)}.`); next.illicite=0; next.purifie=true; snd.coin(); closeModal(); startPurification(); }},
      {lbl:'Le garder discrètement...', ghost:true, fn:()=>{ addLog(`L'argent illicite de <b>${next.name}</b> est confisqué (-2 barakah).`); next.illicite=0; next.purifie=true; next.barakah-=2; snd.bad(); closeModal(); startPurification(); }}
    ], noClose:true});
}

function submitZakat(){
  const p = S.players[S.zIndex];
  const val = parseInt(document.getElementById('zk').value || '0', 10);
  const attendu = p.solde >= NISAB ? Math.round(p.solde * 0.025) : 0;
  const ok = Math.abs(val - attendu) <= 1;
  if(ok){ p.zakatExacte = true; p.barakah += 3; snd.win(); burst(22); }
  else { p.barakah -= 1; snd.bad(); }
  p.solde -= attendu;
  const msg = ok
    ? `<p class="good">Calcul exact ! Tu payes ${eur(attendu)} de zakat. (+3 barakah)</p>`
    : (attendu===0
      ? `<p class="bad">Ta fortune (${eur(p.solde)}) est <b>sous le nisab</b> (${eur(NISAB)}) : tu ne devais rien payer cette année. (-1 barakah)</p>`
      : `<p class="bad">Le bon montant était <b>${eur(attendu)}</b> (2,5 % de ${eur(p.solde+attendu)}). La zakat est prélevée au bon montant. (-1 barakah)</p>`);
  modal({head:'ZAKAT', titre: ok?'Zakat parfaite !':'On apprend de ses erreurs',
    html: msg + `<p class="note">Zakat = 2,5 % de la richesse zakatable, si elle atteint le nisab après un an lunaire de possession.</p>`,
    acts:[{lbl:'Continuer', fn:()=>{ addLog(`<b>${p.name}</b> ${ok?'calcule sa zakat parfaitement':'se trompe dans son calcul de zakat'} (${eur(attendu)} payés).`); closeModal(); S.zIndex++; render(); }}], noClose:true});
}

/* ---------- Écrans ---------- */
function homeSVG(){
  const moonBody = `
    <circle cx="285" cy="225" r="82" fill="url(#mglow)"/>
    <circle cx="285" cy="225" r="40" fill="#F6F1DF"/>
    <g fill="#DCD4B8" opacity=".55">
      <circle cx="272" cy="212" r="7"/><circle cx="298" cy="232" r="5"/>
      <circle cx="282" cy="242" r="3.6"/><circle cx="300" cy="208" r="3"/>
    </g>
    <circle cx="285" cy="225" r="40" fill="none" stroke="#FFFDF2" stroke-width="1.6" opacity=".7"/>`;
  const moonMove = `<animateTransform attributeName="transform" type="translate" dur="30s" repeatCount="indefinite"
      values="0 430;0 430;0 0;0 0;0 430;0 430" keyTimes="0;.18;.4;.65;.88;1"/>`;
  return `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFDFA3"/><stop offset=".38" stop-color="#FFA97C"/>
      <stop offset=".62" stop-color="#D97BB4"/><stop offset="1" stop-color="#7C79DE"/>
    </linearGradient>
    <radialGradient id="sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFF4CE"/><stop offset=".6" stop-color="#FFD98A"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mglow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FDF8E3" stop-opacity=".9"/><stop offset=".55" stop-color="#E8E2C4" stop-opacity=".35"/><stop offset="1" stop-color="#E8E2C4" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="400" height="800" fill="url(#sky)"/>

  <!-- Soleil : se couche puis se relève (cycle 30 s) -->
  <g>
    <animateTransform attributeName="transform" type="translate" dur="30s" repeatCount="indefinite"
      values="0 0;0 0;0 330;0 330;0 0" keyTimes="0;.12;.35;.72;1"/>
    <circle cx="200" cy="330" r="150" fill="url(#sun)"/>
    <circle cx="200" cy="330" r="52" fill="#FFEFC0"/>
  </g>

  <!-- Lune (couche arrière : se lève et se couche DERRIÈRE les collines) -->
  <g>${moonMove}${moonBody}</g>

  <!-- Oiseaux en vol -->
  <g stroke="#6E4A28" stroke-width="3" fill="none" stroke-linecap="round">
    <animate attributeName="opacity" dur="30s" repeatCount="indefinite"
      values="1;1;.1;.1;1;1" keyTimes="0;.15;.35;.7;.9;1"/>
    <g>
      <path d="M-14,0 q7,-8 14,0 q7,-8 14,0"/>
      <animateMotion dur="26s" repeatCount="indefinite"
        path="M-40,190 C80,150 180,215 300,170 C370,145 450,195 480,165"/>
      <animateTransform attributeName="transform" type="scale" additive="sum"
        values="1 1;1 .5;1 1" dur=".7s" repeatCount="indefinite"/>
    </g>
    <g stroke-width="2.4">
      <path d="M-11,0 q5.5,-6.5 11,0 q5.5,-6.5 11,0"/>
      <animateMotion dur="19s" begin="-7s" repeatCount="indefinite"
        path="M440,140 C330,180 220,120 100,175 C30,200 -30,150 -60,180"/>
      <animateTransform attributeName="transform" type="scale" additive="sum"
        values="1 1;1 .5;1 1" dur=".55s" begin="-.2s" repeatCount="indefinite"/>
    </g>
  </g>

  <!-- Collines, mosquée, village (devant la lune) -->
  <ellipse cx="200" cy="470" rx="320" ry="90" fill="#F2DCA9" opacity=".85"/>
  <ellipse cx="60" cy="520" rx="260" ry="110" fill="#E7C583" opacity=".92"/>
  <ellipse cx="360" cy="545" rx="280" ry="120" fill="#D9AE66"/>
  <path d="M240 505 Q330 468 425 522" stroke="rgba(255,242,204,.45)" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g fill="#8A5A32">
    <rect x="252" y="428" width="96" height="60" rx="6"/>
    <path d="M256,430 Q300,368 344,430 Z"/>
    <circle cx="300" cy="398" r="20"/>
    <rect x="234" y="380" width="12" height="108" rx="5"/>
    <circle cx="240" cy="376" r="8"/>
    <rect x="354" y="392" width="12" height="96" rx="5"/>
    <circle cx="360" cy="388" r="8"/>
  </g>
  <g fill="#FFE9B8">
    <rect x="272" y="452" width="12" height="24" rx="6"/>
    <rect x="294" y="452" width="12" height="24" rx="6"/>
    <rect x="316" y="452" width="12" height="24" rx="6"/>
  </g>
  <ellipse cx="120" cy="640" rx="340" ry="180" fill="#C6934C"/>
  <path d="M-20 588 Q140 522 330 592" stroke="rgba(255,240,200,.4)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g fill="#9A6A3C">
    <rect x="60" y="560" width="46" height="36" rx="5"/>
    <path d="M58,562 L83,538 L108,562 Z"/>
    <rect x="130" y="572" width="40" height="30" rx="5"/>
    <path d="M128,574 L150,554 L172,574 Z"/>
  </g>
  <g fill="#FFE9B8"><rect x="74" y="572" width="8" height="10" rx="3"/><rect x="90" y="572" width="8" height="10" rx="3"/><rect x="142" y="580" width="8" height="9" rx="3"/></g>

  <!-- Voile de nuit -->
  <rect width="400" height="800" fill="#10143A">
    <animate attributeName="opacity" dur="30s" repeatCount="indefinite"
      values="0;0;.55;.55;0;0" keyTimes="0;.15;.35;.7;.9;1"/>
  </rect>

  <!-- Étoiles -->
  <g fill="#FFF6DE">
    <animate attributeName="opacity" dur="30s" repeatCount="indefinite"
      values="0;0;.95;.95;0;0" keyTimes="0;.2;.38;.68;.85;1"/>
    <circle cx="46" cy="96" r="2.4"/><circle cx="120" cy="150" r="1.7"/><circle cx="88" cy="230" r="2"/>
    <circle cx="205" cy="120" r="1.6"/><circle cx="255" cy="200" r="2.2"/><circle cx="330" cy="120" r="1.8"/>
    <circle cx="360" cy="230" r="2.3"/><circle cx="160" cy="70" r="1.5"/><circle cx="300" cy="60" r="2"/>
    <circle cx="30" cy="330" r="1.8"/><circle cx="370" cy="330" r="1.6"/><circle cx="140" cy="300" r="1.5"/>
    <path d="M228 268l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    <path d="M66 168l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/>
  </g>

  <!-- Fenêtres qui s'illuminent la nuit -->
  <g fill="#FFD98A">
    <animate attributeName="opacity" dur="30s" repeatCount="indefinite"
      values="0;0;1;1;0;0" keyTimes="0;.2;.38;.68;.85;1"/>
    <rect x="272" y="452" width="12" height="24" rx="6"/>
    <rect x="294" y="452" width="12" height="24" rx="6"/>
    <rect x="316" y="452" width="12" height="24" rx="6"/>
    <rect x="74" y="572" width="8" height="10" rx="3"/><rect x="90" y="572" width="8" height="10" rx="3"/><rect x="142" y="580" width="8" height="9" rx="3"/>
  </g>

  <!-- Lune (couche avant : pleine luminosité seulement quand elle est haute dans le ciel) -->
  <g>
    <animate attributeName="opacity" dur="30s" repeatCount="indefinite"
      values="0;0;1;1;0;0" keyTimes="0;.38;.45;.6;.67;1"/>
    ${moonMove}${moonBody}
  </g>
  </svg>`;
}

function homeHTML(){
  return `<div class="home">${homeSVG()}
    <div class="ui">
      <div class="top">
        <button class="iconbtn" onclick="openSettings()" aria-label="Réglages">${I.gear}</button>
        <span class="chip">${I.star} Barakah</span>
      </div>
      <div class="logo">Barakah<small>GÈRE TON RIZQ, APPRENDS TA ZAKAT</small></div>
      <div class="foot">
        <button class="btn green" onclick="go('setup')">${I.play} Jouer</button>
        <button class="btn gold" onclick="openRules()">Comment jouer ?</button>
      </div>
    </div>
  </div><div id="modalslot"></div>`;
}

window.openSettings = ()=>{
  modal({head:'RÉGLAGES', titre:'', settings:true,
    html:`<div class="setrow"><span>Son</span><button class="toggle ${muted?'':'on'}" onclick="toggleMute()" aria-label="Son"></button></div>
    <div class="setrow"><span>Vibration</span><button class="toggle ${vib?'on':''}" onclick="toggleVib()" aria-label="Vibration"></button></div>
    <div class="setrow"><span>Langue</span><span class="chip">Français</span></div>`,
    acts:[{lbl:'Fermer', fn:closeModal}]});
};
window.openRules = ()=>{
  modal({head:'COMMENT JOUER', titre:'Une année dans le village',
    html:`<p>Avance sur le chemin du village au fil des mois. Reçois ta paye, gère tes factures, donne en sadaqa, prête sans intérêt, et méfie-toi des opportunités haram !</p>
    <p>À la fin de l'année, chacun calcule sa <b>zakat</b> lui-même. Le gagnant est celui qui combine le mieux <b>fortune</b> et <b>barakah</b> ✦ — pas simplement le plus riche.</p>
    <p class="note">Score final = fortune nette + barakah × 500 €</p>`,
    acts:[{lbl:"C'est parti !", fn:closeModal}]});
};
window.go = s => { screen = s; render(); };

function setupHTML(){
  return `<div class="setup">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:28px">
      <button class="iconbtn" onclick="go('home')" aria-label="Retour">${I.back}</button>
      <span class="chip">Profils des joueurs</span>
      <button class="iconbtn" onclick="openSettings()" aria-label="Réglages">${I.gear}</button>
    </div>
    <div class="wcard"><div class="head">JOUEURS (2 À 6)</div>
      <div class="pillrow" style="margin-bottom:14px">${[2,3,4,5,6].map(n=>`<button class="pill ${n===window._np?'on':''}" onclick="setNP(${n})">${n}</button>`).join('')}</div>
      <div class="namegrid" id="names">${nameRows()}</div>
    </div>
    <div class="wcard"><div class="head">DURÉE DE LA PARTIE</div>
      <div class="pillrow">
        <button class="pill ${window._dur===3?'on':''}" onclick="setDur(3)">Éclair · 3 mois</button>
        <button class="pill ${window._dur===6?'on':''}" onclick="setDur(6)">Rapide · 6 mois</button>
        <button class="pill ${window._dur===12?'on':''}" onclick="setDur(12)">Année · 12 mois</button>
      </div>
      <p style="color:var(--ink-soft);font-size:.85rem;margin-top:12px;text-align:center;font-weight:500">${window._dur===12?'La partie couvre un hawl complet.':'Le hawl est considéré comme déjà entamé — partie plus courte.'}</p>
    </div>
    <button class="btn green" style="width:100%;font-size:1.15rem" onclick="launch()">Bismillah, on commence</button>
  </div><div id="modalslot"></div>`;
}
function nameRows(){
  let h='';
  for(let i=0;i<window._np;i++){
    const v = (window._names && window._names[i]) || '';
    h += `<div class="namerow"><span class="dot" style="background:${PCOLORS[i]}"></span>
      <input type="text" id="nm${i}" placeholder="Joueur ${i+1}" value="${v}" maxlength="14"></div>`;
  }
  return h;
}
window.setNP = n => { saveNames(); window._np=n; render(); };
window.setDur = d => { saveNames(); window._dur=d; render(); };
function saveNames(){ for(let i=0;i<window._np;i++){ const el=document.getElementById('nm'+i); if(el) window._names[i]=el.value; } }
window.launch = ()=>{ saveNames(); const names=[]; for(let i=0;i<window._np;i++) names.push((window._names[i]||'').trim()||`Joueur ${i+1}`); newGame(names, window._dur); };

function gameHTML(){
  const p = cur();
  const isRam = moisGlobal()===S.ramadan && !p.fini;
  return `<div class="hud">
    <button class="iconbtn" onclick="if(confirm('Quitter la partie ?')){S=null;go('home')}" aria-label="Accueil">${I.home}</button>
    <span class="chip">${monthName(moisGlobal())} · ${moisGlobal()}/${S.duree}</span>
    <span class="chip" title="${moonName(p.pos+1)}">${moonSVG(p.pos+1, 17)} Jour ${p.pos+1} · <span id="clock">12 h</span></span>
    ${isRam?`<span class="chip warm">${I.lantern} Ramadan ×2</span>`:''}
    <span class="chip">${I.coin} ${eur(p.solde)}</span>
    <button class="iconbtn" onclick="toggleMute()" aria-label="Son">${muted?I.sndOff:I.sndOn}</button>
  </div>
  <div class="game">
    <div class="boardbox">${boardSVG()}</div>
    <div class="panel">
      <div class="turncard ${isRam?'ram':''}">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <span class="dot" style="background:${p.color};width:18px;height:18px"></span>
          <span class="who">${p.name}</span>
          <button class="chip warm" style="margin-left:auto;border:none;cursor:pointer" onclick="showMission()">Ma mission</button>
        </div>
        <div class="statrow">
          <div class="stat">Solde<b class="${p.solde<0?'neg':''}">${eur(p.solde)}</b></div>
          <div class="stat">Barakah<b>${I.starInk} ${p.barakah}</b></div>
          ${p.illicite>0?`<div class="stat">Illicite<b class="neg">${eur(p.illicite)}</b></div>`:''}
          <div class="stat">Foyer<b>${p.famille} pers.</b></div>
          ${p.prets.length?`<div class="stat">Prêté<b>${eur(p.prets.reduce((a,x)=>a+x.m,0))}</b></div>`:''}
          ${p.actifs.length?`<div class="stat">Commerces<b>+${eur(rente(p))}/mois</b></div>`:''}
          ${p.jariya.length?`<div class="stat">Jariya<b>+${jariyaBar(p)} ✦/mois</b></div>`:''}
          ${p.dettes.length?`<div class="stat">Dette<b class="neg">${eur(p.dettes.reduce((a,x)=>a+x.m,0))}</b></div>`:''}
        </div>
        ${!p.started?`<p style="background:#FFF1D6;color:#A56E06;border-radius:12px;padding:8px 12px;font-size:.85rem;font-weight:600;margin-bottom:10px">Fais un 6 pour quitter le village ! Essai ${(p.tries||0)+1}/3 — au 3e, les portes s'ouvrent.</p>`:''}
        ${(!p.fini && p.started && p.solde < 800 && !S.loanAsked && !S.rolling) ? `<button class="chip warm" style="border:none;cursor:pointer;margin-bottom:8px" onclick="demanderPret()">Besoin d'argent ? Demander un qard hassan</button>` : ''}
        <div class="rollrow">
          <button class="btn green" onclick="roll()" ${S.rolling?'disabled':''}>${I.dice} Lancer le dé</button>
          <span class="dieBox ${S.rolling?'shake':'idle'}" onclick="roll()" role="button" aria-label="Lancer le dé" title="Touche le dé !">${dieSVG(S.dieVal)}</span>
        </div>
      </div>
      <div class="plist">
        ${S.players.map((q,i)=>`<div class="prow">
          <span class="dot" style="background:${q.color}"></span>
          <span class="nm">${q.name}${i===S.tour&&!q.fini?' ◂':''}</span>
          <span>${eur(q.solde)}</span><span>${I.starInk}${q.barakah}</span>
          <span class="fini">${q.fini?'Fini':(q.started?'M'+q.mois:'Départ')}</span>
        </div>`).join('')}
        <p style="font-size:.78rem;color:var(--ink-soft);margin-top:8px;font-weight:500">Nisab : ${eur(NISAB)} · Paye ${eur(SALAIRE)} − charges du foyer · Ramadan : mois ${S.ramadan}</p>
      </div>
      <div class="log">${S.log.map(l=>`<p>${l}</p>`).join('')}</div>
    </div>
  </div>
  <div id="modalslot"></div>`;
}

function zakatHTML(){
  if(S.zIndex >= S.players.length) return resultsHTML();
  const p = S.players[S.zIndex];
  return `<div class="center">
    <div class="bigtitle">L'heure de la zakat</div>
    <p class="subtitle">Le hawl est complet : chacun calcule sa zakat lui-même.</p>
    <div class="wcard"><div class="head">AU TOUR DE ${p.name.toUpperCase()}</div>
      <p style="line-height:1.8;font-weight:500">Ta richesse zakatable : <b class="goldtx">${eur(p.solde)}</b><br>
      Le nisab cette année : <b>${eur(NISAB)}</b><br>
      Taux de la zakat sur l'épargne : <b>2,5 %</b></p>
      <p style="margin:16px 0 10px;font-weight:700">Combien dois-tu payer ?</p>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <input type="number" id="zk" min="0" placeholder="0" aria-label="Montant de la zakat en euros"> €
        <button class="btn" onclick="submitZakat()">Valider</button>
      </div>
      <p style="color:var(--ink-soft);font-size:.83rem;margin-top:12px;font-weight:500">Astuce : si ta richesse est sous le nisab, la bonne réponse est peut-être… 0 €.</p>
    </div>
  </div><div id="modalslot"></div>`;
}

function resultsHTML(){
  const scored = S.players.map(p=>({...p, score: p.solde + p.barakah*500}))
    .sort((a,b)=>b.score-a.score);
  const tMax = (arr,k)=>arr.reduce((m,p)=>p[k]>m[k]?p:m, arr[0]);
  const gen = tMax(scored,'sadaqaTot'), ilm = tMax(scored,'quizOk');
  const parfaits = scored.filter(p=>p.zakatExacte).map(p=>p.name);
  return `<div class="center">
    <div class="bigtitle">Fin de l'année</div>
    <p class="subtitle">Score = fortune nette + barakah × 500 €</p>
    <div class="wcard"><div class="head">CLASSEMENT</div>
    ${scored.map((p,i)=>`<div class="rank">
      <span class="pos">${i+1}</span>
      <span class="dot" style="background:${p.color}"></span>
      <div class="det"><b>${p.name}</b><small>${eur(p.solde)} + ${p.barakah} barakah</small></div>
      <span class="sc">${eur(p.score)}</span>
    </div>`).join('')}
    <div class="titles">
      <div class="title-line">${I.trophy} <span><b>Al-Muhsin</b> (meilleur score) : ${scored[0].name}</span></div>
      <div class="title-line">${I.heart} <span><b>Main généreuse</b> (${eur(gen.sadaqaTot)} de sadaqa) : ${gen.name}</span></div>
      <div class="title-line">${I.book} <span><b>Talib al-Ilm</b> (${ilm.quizOk} bonnes réponses) : ${ilm.name}</span></div>
      <div class="title-line">${I.gem} <span><b>Zakat parfaite</b> : ${parfaits.length?parfaits.join(', '):'personne cette année !'}</span></div>
    </div>
    <p style="text-align:center;font-weight:700;margin-top:18px;color:var(--title)">Révélation des missions secrètes</p>
    <div class="titles" style="margin-top:8px">
      ${scored.map(p=>{const m=MISSIONS.find(x=>x.id===p.mission);return m?`<div class="title-line" style="background:${p.missionOk?'#E4F8F2':'#FDECE8'}"><span><b>${p.name}</b> — ${m.txt} : <b class="${p.missionOk?'good':'bad'}">${p.missionOk?'réussie ! +5 barakah':'manquée'}</b></span></div>`:''}).join('')}
    </div>
    </div>
    <button class="btn green" style="width:100%" onclick="S=null;go('home')">Rejouer</button>
  </div>`;
}

/* ---------- Rendu & modal ---------- */
function render(){
  const app = document.getElementById('app');
  if(screen==='home'){ app.innerHTML = homeHTML(); return; }
  if(screen==='setup'){ app.innerHTML = setupHTML(); return; }
  if(screen==='game'){ app.innerHTML = gameHTML(); return; }
  if(screen==='zakat'){
    app.innerHTML = zakatHTML();
    if(S.zIndex>=S.players.length && !S.celebrated){ S.celebrated=true; burst(42); snd.win(); }
  }
}
let modalData = null;
function modal(d){ modalData = d; renderModal(); }
function closeModal(){ modalData = null; renderModal(); render(); }
function renderModal(){
  let slot = document.getElementById('modalslot');
  if(!slot){ slot = document.createElement('div'); slot.id='modalslot'; document.body.appendChild(slot); }
  if(!modalData){ slot.innerHTML=''; return; }
  const d = modalData;
  slot.innerHTML = `<div class="overlay"><div class="mwrap">
    ${d.head?`<div class="head">${d.head}</div>`:''}
    <div class="modal" role="dialog" aria-modal="true">
    ${d.pic?`<div style="text-align:center;margin-top:2px">${d.pic}</div>`:''}
    ${d.titre?`<h2>${d.titre}</h2>`:''}${d.html}
    <div class="acts">${(d.acts||[]).map((a,i)=>`<button class="${a.ghost?'btn btn-ghost':'btn'}" onclick="modalAct(${i})">${a.lbl}</button>`).join('')}</div>
  </div></div></div>`;
}
window.modalAct = i => { const fn = modalData.acts[i].fn; fn(); };
window.roll = roll; window.submitZakat = submitZakat; window.closeModal = closeModal;

/* ---------- Phases de lune (mois lunaire de 30 jours) ----------
   Jour 1 = fin croissant (hilal), jours 13-15 = pleine lune (jours blancs),
   jour 30 = lune presque invisible avant le nouveau croissant. */
function moonPhasePath(r, day, boost){
  const phase = Math.min(Math.max(day, 1), 30) / 30;
  const lit = phase <= .5;                                  // 1re quinzaine : éclairée à droite
  let t = Math.max(.07, (lit ? phase : 1 - phase) * 2);     // fraction éclairée (minimum visible)
  if(boost) t = .16 + .84 * t;                              // phase accentuée pour les petites tailles
  const a = r * Math.cos(Math.PI * t);                      // demi-axe du terminateur
  const outer = lit ? 1 : 0;
  const term = a >= 0 ? (lit ? 0 : 1) : (lit ? 1 : 0);
  const rx = Math.max(.6, Math.abs(a));
  return `M0,${-r} A${r},${r} 0 0,${outer} 0,${r} A${rx.toFixed(1)},${r} 0 0,${term} 0,${-r} Z`;
}
function moonName(day){
  if(day <= 3) return 'hilal — nouveau croissant';
  if(day <= 11) return 'lune croissante';
  if(day <= 16) return 'pleine lune (jours blancs)';
  if(day <= 26) return 'lune décroissante';
  return 'fin du mois — la lune disparaît';
}
function moonSVG(day, size, craters){
  const r = size/2 - 1;
  const chemin = moonPhasePath(r, day, size <= 24);
  const c = craters ? `<defs><clipPath id="mclip"><path d="${chemin}"/></clipPath></defs>
    <g clip-path="url(#mclip)" fill="#DCD4B8" opacity=".55">
      <circle cx="${(-r*.28).toFixed(1)}" cy="${(-r*.3).toFixed(1)}" r="${(r*.16).toFixed(1)}"/>
      <circle cx="${(r*.12).toFixed(1)}" cy="${(r*.2).toFixed(1)}" r="${(r*.12).toFixed(1)}"/>
      <circle cx="${(-r*.05).toFixed(1)}" cy="${(r*.48).toFixed(1)}" r="${(r*.09).toFixed(1)}"/></g>` : '';
  return `<svg class="i" width="${size}" height="${size}" viewBox="${-size/2} ${-size/2} ${size} ${size}" aria-hidden="true">
  <circle cx="0" cy="0" r="${r}" fill="rgba(14,18,53,.5)" stroke="rgba(246,241,223,.35)" stroke-width="1"/>
  <path d="${chemin}" fill="#F6F1DF"/>${c}</svg>`;
}

/* ---------- Horloge + ciel d'arrière-plan (journée = 48 s) ---------- */
const SKY0 = Date.now();
setInterval(()=>{
  const base = (S && S.t0) ? S.t0 : SKY0;
  const t = ((Date.now() - base) / 48000) % 1;
  const sky = document.getElementById('sky');
  if(sky) sky.style.display = (screen === 'home') ? 'none' : 'block';
  const sun = document.getElementById('sunOrb');
  const moon = document.getElementById('moonOrb');
  const veil = document.getElementById('nightVeil');
  const place = (el, u)=>{
    el.style.left = (-6 + u*112) + 'vw';
    el.style.top  = (16 - 13*Math.sin(Math.PI*u)) + 'vh';
  };
  if(t < .5){
    if(sun){ sun.style.display = 'block'; place(sun, t*2); }
    if(moon) moon.style.display = 'none';
    if(veil) veil.style.opacity = '0';
  } else {
    if(moon){
      moon.style.display = 'block'; place(moon, (t-.5)*2);
      // phase selon le jour du mois du joueur courant (Jour 1..30)
      const day = (S && S.players) ? Math.min(cur().pos + 1, 30) : 15;
      if(window.__moonDay !== day){
        window.__moonDay = day;
        moon.innerHTML = moonSVG(day, 52, true);
        const f = Math.max(.07, (day <= 15 ? day : 30 - day) / 15); // luminosité selon la phase
        moon.style.boxShadow = `0 0 36px 14px rgba(246,241,223,${(.08 + .3 * f).toFixed(2)})`;
      }
    }
    if(sun) sun.style.display = 'none';
    if(veil) veil.style.opacity = '.5';
  }
  const sp = document.getElementById('sparkles');
  if(sp) sp.style.opacity = (screen === 'home') ? '0' : (t < .5 ? '0' : '1');
  document.body.classList.toggle('nuit', t >= .5 && screen !== 'home');
  const el = document.getElementById('clock');
  if(el && S && S.t0){
    const h = Math.floor((6 + t*24) % 24);
    el.textContent = h + ' h';
  }
}, 500);

/* ---------- Étincelles de fond ---------- */
(function(){
  const st = document.getElementById('sparkles');
  for(let i=0;i<36;i++){
    const d = document.createElement('div');
    d.className = 'spark';
    d.style.left = Math.random()*100 + '%';
    d.style.top = Math.random()*100 + '%';
    d.style.animationDelay = (Math.random()*3) + 's';
    d.style.animationDuration = (2.2 + Math.random()*3.2) + 's';
    st.appendChild(d);
  }
})();

render();
/* ---------- Exposition pour le rendu Three.js (scene/characters/effects) ----------
   game.js utilise des globales lexicales (const/let) invisibles via window.*.
   On expose ici, sans toucher à la logique, des accès en lecture. */
Object.defineProperty(window, 'S', { get: () => S, configurable: true });
window.BOARD = BOARD;
window.PCOLORS = PCOLORS;
window.HIJRI = HIJRI;
window.SKY0 = SKY0;
window.monthName = monthName;
window.casePos2D = casePos;      // projection 2D d'origine (référence)
Object.defineProperty(window, 'gameScreen', { get: () => screen, configurable: true });
window.snd = snd;
window.pawnXY3D = null; // réservé au module characters.js
window.I = I; window.cur = cur; window.eur = eur;
