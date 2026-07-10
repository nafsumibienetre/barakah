/* BARAKAH — effets : sons synthétisés, popups, confettis, toasts */
/* ---------- FX : sons, popups, confettis ---------- */
let AC = null, muted = false, vib = true;
export function beep(f, d, type, g, when){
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
export function buzz(ms){ if(vib && navigator.vibrate) try{ navigator.vibrate(ms); }catch(e){} }
export const snd = {
  tick: () => beep(720, .05, 'square', .05),
  move: () => beep(520, .05, 'square', .05),
  coin: () => { beep(880, .1, 'square', .11); beep(1318, .2, 'square', .11, .085); buzz(25); },
  win:  () => { [523,659,784,1046].forEach((f,i)=>beep(f, .2, 'triangle', .13, i*.09)); buzz([40,40,40]); },
  bad:  () => { beep(196, .25, 'sawtooth', .1); beep(147, .32, 'sawtooth', .1, .13); buzz(80); }
};
export function popFx(txt, color, x){
  const el = document.createElement('div');
  el.className = 'pop'; el.textContent = txt;
  el.style.left = (x + Math.random()*12) + '%';
  el.style.top = (38 + Math.random()*14) + '%';
  el.style.color = color;
  document.getElementById('fx').appendChild(el);
  setTimeout(()=>el.remove(), 1450);
}
export function popMoney(m){ if(!m) return; popFx((m>0?'+':'') + m.toLocaleString('fr-FR') + ' €', m>=0?'#B6FFC3':'#FFC4B8', 36); }
export function popBarakah(n){ if(!n) return; popFx('✦ +' + n + ' barakah', '#FFE9A8', 54); }
export function burst(n){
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

export function toast(txt, color){
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = txt;
  if(color) el.style.borderColor = color;
  document.getElementById('fx').appendChild(el);
  setTimeout(()=>el.remove(), 1650);
}

/* Réglages son/vibration (état local au module) */
export const isMuted = () => muted;
export const isVib = () => vib;
export function toggleMute(){ muted = !muted; return muted; }
export function toggleVib(){ vib = !vib; return vib; }
