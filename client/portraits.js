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
export const PORTRAITS = {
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
