/* BARAKAH — plateau du village : cases, bâtiments isométriques, habitants, pions */
import { BOARD } from '../shared/regles.js';
export { BOARD };

/* Pictogrammes des cases (tracés à la main, teinte encre brune) */
export function glyph(t, x, y){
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
  </g>`;
}
function house(x,y,s,roof){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(2,26,30,7)}
  <rect x="-22" y="4" width="32" height="22" fill="#F6EFDC"/>
  <path d="M10 4h14v22H10z" fill="#DCD2B8"/>
  <path d="M-25 6L-6 -10l19 16z" fill="${roof}"/>
  <path d="M13 6L-6 -10l16-1 17 15z" fill="${roof}" opacity=".72"/>
  <rect x="-16" y="12" width="8" height="8" rx="1.5" fill="#8FCBEF" stroke="#8A6E4B" stroke-width="1.4"/>
  <path d="M-2 26v-11a5 5 0 0110 0v11z" fill="#8A6E4B"/>
  </g>`;
}
function tree(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(1,26,16,5)}
  <rect x="-2.5" y="12" width="5" height="14" rx="2" fill="#8A6E4B"/><rect x="0" y="12" width="2.5" height="14" fill="#6E5538"/>
  <circle cx="0" cy="2" r="14" fill="#4EA35C"/>
  <circle cx="-5" cy="-4" r="9" fill="#63B96F"/>
  <circle cx="7" cy="-1" r="8" fill="#63B96F"/>
  <circle cx="-4" cy="-6" r="4" fill="#8AD68F" opacity=".8"/>
  </g>`;
}
function palm(x,y,s){
  return `<g transform="translate(${x},${y}) scale(${s})">
  ${shadow(3,28,15,5)}
  <path d="M-2 28C-1 16 1 8 5 0l3 1c-3 8-4 16-4 27z" fill="#A5764B"/>
  <g fill="#3E9E52">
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
  <ellipse cx="0" cy="9" rx="15" ry="5.6" fill="#8FCBEF"/>
  <ellipse cx="0" cy="9" rx="15" ry="5.6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>
  <rect x="-2.5" y="-6" width="5" height="14" rx="2" fill="#E4DFF0"/>
  <ellipse cx="0" cy="-6" rx="7" ry="2.8" fill="#8FCBEF"/>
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

/* ---------- Plateau village ---------- */
export function pawnXY(S, pos, pi){
  const q = casePos(pos);
  const ang = (pi/S.players.length)*2*Math.PI;
  return {x: q.x + 26*Math.cos(ang), y: q.y - 26 + 6*Math.sin(ang)};
}
export function casePos(i){
  const row = Math.floor(i/6), col = i%6;
  const c = row%2 ? 5-col : col;
  return {x: 78 + c*121, y: 138 + row*110};
}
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
export function boardSVG(S){
  let pts = [];
  for(let i=0;i<30;i++){ const q=casePos(i); pts.push(q.x+','+q.y); }
  let s = `<svg class="board" viewBox="0 0 760 660" role="img" aria-label="Plateau du village">`;
  s += `<defs>
    <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9CDD86"/><stop offset="1" stop-color="#79C266"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#9AD3F2"/><stop offset="1" stop-color="#7FC0E8"/></linearGradient>
    <radialGradient id="vig" cx=".5" cy=".42" r=".72">
      <stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset=".6" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(22,52,20,.22)"/>
    </radialGradient>
  </defs>`;
  s += `<rect x="0" y="0" width="760" height="660" rx="16" fill="url(#grass)"/>`;
  s += `<rect x="0" y="0" width="760" height="660" rx="16" fill="url(#vig)"/>`;
  [[130,250],[430,320],[640,210],[240,490],[560,545],[95,580],[680,470]].forEach(([x,y])=>{
    s += `<ellipse cx="${x}" cy="${y}" rx="55" ry="20" fill="rgba(255,255,255,.13)"/>`;
  });
  // rivière
  s += `<path d="M0,74 Q190,50 380,70 T760,66 L760,110 Q570,92 380,104 T0,110 Z" transform="translate(0,-40)" fill="url(#water)"/>`;
  s += `<path d="M40,44 q30,-6 60,0 M300,50 q30,-6 60,0 M580,42 q30,-6 60,0" stroke="rgba(255,255,255,.55)" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  // chemin (bord ombré puis surface)
  s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#A9873F" stroke-width="52" stroke-linejoin="round" stroke-linecap="round" transform="translate(0,7)" opacity=".7"/>`;
  s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#C9A96A" stroke-width="52" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#EFDCAC" stroke-width="42" stroke-linejoin="round" stroke-linecap="round"/>`;
  // village 3D
  s += mosque(140, 60, .95);
  s += mosque(600, 66, .8);
  s += house(340, 66, .85, '#D8695A');
  s += house(455, 74, .7, '#5A7ED8');
  s += tree(268, 62, .8) + tree(710, 68, .75) + tree(35, 66, .7);
  s += tree(34, 252, .8) + house(722, 352, .62, '#C98A12') + tree(34, 472, .85) + fountain(722, 132, .8);
  s += palm(724, 560, .85) + tree(150, 622, .7);
  s += mosque(400, 610, .78) + house(620, 626, .62, '#D8695A') + palm(80, 620, .7);
  // habitants : deux voisins discutent devant la grande mosquée
  s += villager(96, 104, .8, '#2E9E85', false, 2.4) + villager(120, 106, .75, '#7A57B8', true, 3.1);
  // une villageoise près de la fontaine, un villageois près de la mosquée du sud
  s += villager(700, 152, .75, '#C86450', true, 2.8);
  s += villager(448, 622, .7, '#4E7ED8', false, 2.2);
  // promeneurs : une allée verticale à l'ouest, une allée horizontale au sud
  s += walker('M38,235 a15,95 0 1,0 0.1,0', '#8E6BC8', true, 26, .76);
  s += walker('M300,512 a150,9 0 1,0 0.1,0', '#2E9E85', false, 30, .8);
  // le chat du village patrouille
  s += cat('M560,406 a70,6 0 1,0 0.1,0', 18);
  // cases 3D (jetons)
  BOARD.forEach((t,i)=>{
    const q = casePos(i), big = t==='paye';
    const r = big?27:21;
    s += `<g class="cs" onclick="caseInfo('${t}')">`;
    s += `<ellipse cx="${q.x+4}" cy="${q.y+9}" rx="${r*1.08}" ry="${r*.58}" fill="rgba(58,44,14,.24)"/>`;
    s += `<ellipse cx="${q.x}" cy="${q.y+7}" rx="${r}" ry="${r*.62}" fill="${big?'#A87413':'#A98A4F'}"/>`;
    s += `<rect x="${q.x-r}" y="${q.y}" width="${r*2}" height="7" fill="${big?'#D89B22':'#D6BC85'}"/>`;
    s += `<ellipse cx="${q.x}" cy="${q.y}" rx="${r}" ry="${r*.62}" fill="${big?'#F5B942':'#FBF3DC'}" stroke="${big?'#C98A12':'#C9A96A'}" stroke-width="2.5"/>`;
    s += glyph(t, q.x, q.y - 2);
    s += `</g>`;
  });
  // anneau pulsant du joueur courant
  const pc = S.players[S.tour];
  if(!pc.fini){
    const q = casePos(pc.pos);
    s += `<ellipse cx="${q.x}" cy="${q.y}" rx="26" ry="16" fill="none" stroke="#fff" stroke-width="3.5"><animate attributeName="rx" values="24;34;24" dur="1.5s" repeatCount="indefinite"/><animate attributeName="ry" values="15;22;15" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values=".95;0;.95" dur="1.5s" repeatCount="indefinite"/></ellipse>`;
  }
  // pions
  S.players.forEach((p,pi)=>{
    if(p.fini) return;
    const c = pawnXY(S, p.pos, pi);
    s += pawn(c.x, c.y, p.color, 'pawn-'+pi);
  });
  s += `</svg>`;
  return s;
}
