/* BARAKAH — icônes vectorielles UI (aucun emoji, tout SVG) */
/* ---------- Icônes vectorielles UI ---------- */
export const I = {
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
export function dieSVG(n){
  const pip = (x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#4A4E8F"/>`;
  const P = {1:[[27,27]],2:[[16,16],[38,38]],3:[[16,16],[27,27],[38,38]],
    4:[[16,16],[38,16],[16,38],[38,38]],5:[[16,16],[38,16],[27,27],[16,38],[38,38]],
    6:[[16,14],[38,14],[16,27],[38,27],[16,40],[38,40]]};
  const pts = (P[n]||[]).map(p=>pip(p[0],p[1])).join('');
  return `<svg viewBox="0 0 54 54" width="54" height="54"><rect x="2" y="2" width="50" height="50" rx="12" fill="#fff" stroke="#D6D9F0" stroke-width="3"/><rect x="2" y="2" width="50" height="50" rx="12" fill="none" stroke="rgba(74,78,143,.18)" stroke-width="3" transform="translate(0,3)"/>${pts || '<text x="27" y="35" text-anchor="middle" font-size="24" fill="#B9BCE0" font-weight="700">?</text>'}</svg>`;
}
