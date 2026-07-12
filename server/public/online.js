/* ============================================================
   BARAKAH — client EN LIGNE 3D
   Rendu 3D (scene/characters/effects) piloté par l'état du serveur
   autoritaire. Aucune logique de jeu ici : on affiche la vue reçue,
   on synthétise window.S pour le rendu 3D, et on envoie des intentions.
   ============================================================ */

/* ---------- 1) Shim des globales attendues par le rendu 3D ---------- */
window.BK = window.BK || {
  _l: {}, on(e, f) { (this._l[e] = this._l[e] || []).push(f); },
  emit(e, d) { (this._l[e] || []).forEach(f => { try { f(d); } catch (err) { console.error(err); } }); },
  mode3D: true
};
const PCOLORS = ['#F5B942', '#33C2A0', '#F07B6B', '#9B5DE5', '#4EA8DE', '#7FC96B'];
window.PCOLORS = PCOLORS;
window.BOARD = ['paye', 'courrier', 'ilm', 'event', 'rentree', 'sadaqa', 'oppo', 'courrier', 'epreuve', 'qard',
  'ilm', 'event', 'boutique', 'oppo', 'sadaqa', 'rentree', 'epreuve', 'courrier', 'ilm', 'event',
  'qard', 'oppo', 'courrier', 'sadaqa', 'ilm', 'boutique', 'rentree', 'epreuve', 'courrier', 'oppo'];
window.HIJRI = ['Mouharram', 'Safar', "Rabi' al-awwal", "Rabi' ath-thani", 'Joumada al-oula', 'Joumada ath-thania', 'Rajab', "Cha'ban", 'Ramadan', 'Chawwal', "Dhou al-qi'da", 'Dhou al-hijja'];
window.SKY0 = Date.now();
window.monthName = (start, k) => window.HIJRI[(((start || 1) - 1) + ((k || 1) - 1)) % 12];
window.S = null;

window.gameScreen = 'home';
function setScreen(s) {
  window.gameScreen = s;
  document.body.dataset.screen = s;
  const c = document.getElementById('camBtn'); if (c) c.style.display = (s === 'game') ? 'flex' : 'none';
  window.BK.emit('render', s);
}

/* ---------- 2) FX texte (enveloppés par effects.js pour ajouter les particules 3D) ---------- */
function popFx(txt, color, x) {
  const fx = document.getElementById('fx'); if (!fx) return;
  const el = document.createElement('div'); el.className = 'pop'; el.textContent = txt;
  el.style.cssText = `position:fixed;left:${x + Math.random() * 10}%;top:${40 + Math.random() * 12}%;color:${color};font-weight:700;font-size:1.3rem;text-shadow:0 2px 8px rgba(0,0,0,.3);animation:floatUp 1.35s ease-out forwards;z-index:100`;
  fx.appendChild(el); setTimeout(() => el.remove(), 1400);
}
window.popMoney = m => { if (!m) return; popFx((m > 0 ? '+' : '') + (m).toLocaleString('fr-FR') + ' €', m >= 0 ? '#B6FFC3' : '#FFC4B8', 36); };
window.popBarakah = n => { if (!n) return; popFx('✦ +' + n, '#FFE9A8', 54); };
window.burst = () => { };
window.toast = (txt, color) => {
  const fx = document.getElementById('fx'); if (!fx) return;
  const el = document.createElement('div'); el.textContent = txt;
  el.style.cssText = `position:fixed;top:12%;left:50%;transform:translateX(-50%);background:#fff;color:var(--ink);font-weight:700;padding:12px 26px;border-radius:999px;border:4px solid ${color || 'var(--gold)'};box-shadow:0 12px 34px rgba(20,20,60,.4);z-index:120;white-space:nowrap`;
  fx.appendChild(el); setTimeout(() => el.remove(), 1600);
}
/* petit son de retour */
let _ac = null;
function beep(f, d, g) { try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const o = _ac.createOscillator(), v = _ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(v); v.connect(_ac.destination); const t = _ac.currentTime; v.gain.setValueAtTime(g || .1, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d); } catch (e) { } }
window.snd = { move() { }, tick() { }, coin() { beep(880, .12); }, win() { [523, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .18), i * 80)); }, bad() { beep(180, .25); } };
window.caseInfo = t => { const n = { paye: 'Paye', courrier: 'Courrier', ilm: 'Savoir', event: 'Événement', rentree: "Rentrée d'argent", sadaqa: 'Sadaqa', oppo: 'Opportunité', epreuve: 'Épreuve', qard: 'Qard hassan', boutique: 'Boutique' }[t]; if (n) window.toast(n); };

/* ---------- 3) Réseau (protocole identique au client 2D) ---------- */
const socket = io();
const app = document.getElementById('app');
const eur = n => (n || 0).toLocaleString('fr-FR') + ' €';
const save = o => localStorage.setItem('bk', JSON.stringify(o));
const load = () => { try { return JSON.parse(localStorage.getItem('bk')); } catch (e) { return null; } };
let me = 0, lastView = null, prevView = null, myColor = PCOLORS[0], chatLog = [], dur = 6;

/* ---------- Accueil ---------- */
function homeScreen(err) {
  setScreen('home');
  const pre = load();
  app.innerHTML = `
  <div style="max-width:480px;margin:0 auto;padding-top:6vh">
    <div class="bigtitle">Barakah — en ligne</div>
    <p class="subtitle">Joue à plusieurs avec un code de salle.</p>
    ${err ? `<div class="waitbar" style="background:#FDECE8;color:#C4523F">${err}</div>` : ''}
    ${pre ? `<button class="btn green" style="width:100%;margin-bottom:14px" onclick="resume()">Reprendre ma partie (${pre.code})</button>` : ''}
    <div class="wcard"><div class="head">TON PROFIL</div>
      <input type="text" id="nm" placeholder="Ton nom" maxlength="14" value="">
      <div class="colorpick" id="colors">${PCOLORS.map((c, i) => `<span class="swatch ${i === 0 ? 'on' : ''}" style="background:${c}" onclick="pickColor(${i})"></span>`).join('')}</div>
    </div>
    <div class="wcard"><div class="head">CRÉER UNE SALLE</div>
      <div class="pillrow" style="margin-bottom:12px">
        <button class="pill" id="d3" onclick="setDur(3)">Éclair · 3 mois</button>
        <button class="pill on" id="d6" onclick="setDur(6)">6 mois</button>
        <button class="pill" id="d12" onclick="setDur(12)">Année · 12 mois</button>
      </div>
      <button class="btn green" style="width:100%" onclick="create()">Créer et inviter</button>
    </div>
    <div class="wcard"><div class="head">REJOINDRE</div>
      <input type="text" id="code" placeholder="CODE À 6 LETTRES" maxlength="6" style="text-transform:uppercase;text-align:center;letter-spacing:.2em">
      <button class="btn" style="width:100%;margin-top:12px" onclick="join()">Rejoindre</button>
    </div>
    <div class="wcard"><div class="head">MODE LOCAL</div>
      <p style="text-align:center;color:var(--ink-soft);font-weight:500;margin-bottom:10px">Tous les joueurs sur cet écran, sans connexion.</p>
      <button class="btn gold" style="width:100%" onclick="location.href='/local.html'">Jouer en local</button>
    </div>
  </div>`;
}
window.setDur = d => { dur = d; [3,6,12].forEach(x => document.getElementById('d'+x).classList.toggle('on', d === x)); };
window.pickColor = i => { myColor = PCOLORS[i]; document.querySelectorAll('.swatch').forEach((s, k) => s.classList.toggle('on', k === i)); };
const myName = () => (document.getElementById('nm')?.value || '').trim();
window.create = () => socket.emit('create', { name: myName(), color: myColor, duree: dur }, res => { if (!res.ok) return homeScreen(res.error); me = res.you; save({ code: res.code, token: res.token }); });
window.join = () => { const code = (document.getElementById('code')?.value || '').toUpperCase().trim(); socket.emit('join', { code, name: myName(), color: myColor }, res => { if (!res.ok) return homeScreen(res.error); me = res.you; save({ code: res.code, token: res.token }); }); };
window.resume = () => { const pre = load(); if (!pre) return; socket.emit('resume', pre, res => { if (!res.ok) { localStorage.removeItem('bk'); homeScreen(res.error); } else me = res.you; }); };
window.quitOnline = () => { if (confirm('Quitter la partie ?')) { localStorage.removeItem('bk'); location.reload(); } };

/* ---------- Lobby ---------- */
function lobbyScreen(l) {
  setScreen('home');
  const isHost = load()?.token === l.host;
  app.innerHTML = `
  <div style="max-width:480px;margin:0 auto;padding-top:6vh">
    <div class="bigtitle">Salle d'attente</div>
    <p class="subtitle">Partage ce code avec tes amis.</p>
    <div class="codebox">${l.code}</div>
    <div class="wcard"><div class="head">JOUEURS (${l.players.length}/6)</div>
      ${l.players.map(p => `<div class="lobrow ${p.connected ? '' : 'off'}"><span class="dot" style="background:${p.color}"></span><span style="flex:1">${p.name}</span>${p.connected ? '' : '<span style="font-size:.8rem">hors ligne</span>'}</div>`).join('')}
    </div>
    ${isHost
      ? `<button class="btn green" style="width:100%" ${l.players.length < 2 ? 'disabled' : ''} onclick="startGame()">${l.players.length < 2 ? 'En attente de joueurs…' : 'Lancer la partie'}</button>`
      : `<div class="waitbar">En attente que l'hôte lance la partie…</div>`}
  </div>`;
}
window.startGame = () => socket.emit('start', {}, res => { if (!res.ok) alert(res.error); });

/* ---------- Jeu : le plateau est en 3D (canvas), on ne rend que le HUD ---------- */
function syncS(v) {
  if (!window.S) window.S = { t0: Date.now(), rolling: false };
  const s = window.S;
  const first = !s.players || s.players.length !== v.players.length;
  s.tour = v.tour; s.duree = v.duree; s.ramadan = (v.ramadan != null ? v.ramadan : -1);
  s.players = v.players.map(p => ({ name: p.name, color: p.color, pos: p.pos, mois: p.mois, solde: p.solde, barakah: p.barakah, famille: p.famille, fini: p.fini, started: true }));
  if (first) window.BK.emit('newGame', window.S);
}
function gainsFx(v) {
  if (!prevView || !prevView.pending) return;
  const ap = prevView.pending.player; if (ap == null || !v.players[ap] || !prevView.players[ap]) return;
  const dB = v.players[ap].barakah - prevView.players[ap].barakah;
  const dM = v.players[ap].solde - prevView.players[ap].solde;
  const real = window.S.tour; window.S.tour = ap;      // particules au-dessus de la case de l'acteur
  if (dB > 0) { window.popBarakah(dB); window.snd.win(); }
  if (dM > 0) { window.popMoney(dM); window.snd.coin(); } else if (dM < 0) window.popMoney(dM);
  window.S.tour = real;
}

function renderGame(v) {
  lastView = v;
  if (v.phase === 'results') { setScreen('results'); return resultsScreen(v); }
  if (v.phase === 'zakat') { setScreen('zakat'); return zakatScreen(v); }
  syncS(v);
  setScreen('game');
  gainsFx(v);
  prevView = v;
  const meP = v.players[v.you], pend = v.pending, yourTurn = pend && pend.player === v.you;
  app.innerHTML = `
  <div class="hud">
    <button class="iconbtn" onclick="quitOnline()" aria-label="Quitter">⌂</button>
    <span class="chip">${v.monthName || ''} · ${v.moisGlobal || Math.min(meP.mois, v.duree)}/${v.duree}</span>
    <span class="chip">✦ ${meP.barakah}</span>
    <span class="chip">${eur(meP.solde)}</span>
  </div>
  <div class="game">
    <div class="boardbox"></div>
    <div class="panel">
      <div class="turncard">
        <div style="display:flex;align-items:center;gap:8px"><span class="dot" style="background:${v.players[v.tour].color}"></span>
          <b style="font-size:1.1rem">${yourTurn ? 'À toi de jouer' : 'Tour de ' + v.players[v.tour].name}</b></div>
        <div id="prompt">${yourTurn ? promptHTML(pend, meP) : `<div class="waitbar">${pend ? 'En attente de ' + (v.players[v.tour].name) + '…' : ''}</div>`}</div>
        <div class="statrow">
          <div class="stat">Solde<b>${eur(meP.solde)}</b></div>
          <div class="stat">Barakah<b>✦ ${meP.barakah}</b></div>
          <div class="stat">Foyer<b>${meP.famille} pers.</b></div>
          ${meP.mission ? `<div class="stat" style="min-width:100%">Ta mission<b style="white-space:normal;font-size:.8rem">${meP.mission}</b></div>` : ''}
        </div>
      </div>
      <div class="plist">
        ${v.players.map((p, i) => `<div class="prow"><span class="dot" style="background:${p.color}"></span><span class="nm">${p.name}${i === v.tour ? ' ◂' : ''}</span><span>${eur(p.solde)}</span><span>✦${p.barakah}</span></div>`).join('')}
      </div>
      <div class="wcard" style="margin:0"><div class="head">CHAT</div>
        <div id="chat">${chatLog.map(c => `<p><b style="color:${c.color}">${c.name}:</b> ${c.text}</p>`).join('')}</div>
        <div style="display:flex;gap:6px;margin-top:6px"><input type="text" id="chatin" placeholder="Message…" maxlength="200" onkeydown="if(event.key==='Enter')sendChat()"><button class="btn" style="padding:8px 14px" onclick="sendChat()">↵</button></div>
      </div>
    </div>
  </div>
  <div id="modalslot"></div>`;
}

function promptHTML(p, meP) {
  switch (p.kind) {
    case 'roll': {
      const de = `<button class="btn green" style="width:100%;margin:10px 0" onclick="send({})">Lancer le dé</button>`;
      if (!p.canLoan) return de;
      const btns = src => [300, 500, 800].map(m =>
        `<button class="opt" onclick="send({demanderPret:{montant:${m},source:'${src}'}})">${eur(m)}</button>`).join('');
      return de + `<details style="margin-top:4px"><summary class="note" style="cursor:pointer">Besoin d'argent ? Demander un qard hassan (solde < ${eur(p.seuil)})</summary>
        <p class="note" style="margin:6px 0 2px">Aux joueurs (remboursé fin du mois) :</p>${btns('joueurs')}
        <p class="note" style="margin:6px 0 2px">À la Banque Al-Qard Al-Hassan (sans intérêt, prélevé à la paye) :</p>${btns('banque')}
      </details>`;
    }
    case 'don': return `<p><b>${p.t}</b></p><p>${p.d}</p><p class="note">Combien veux-tu offrir ? (1 ✦ par 100 €)</p>` +
      p.options.filter(m => m > 0).map(m => `<button class="opt" ${meP.solde < m ? 'disabled' : ''} onclick="send({montant:${m}})">Offrir ${eur(m)} (+${Math.max(1, Math.floor(m / 100))} ✦)</button>`).join('') +
      `<button class="opt" onclick="send({montant:0})">Présenter ses vœux sans cadeau</button>`;
    case 'repay': return `<p>Fin du mois : tu dois <b>${eur(p.montant)}</b> à <b>${p.creancier}</b>.</p><p class="note">Rendre l'argent prêté est un devoir — exactement le montant, pas un centime de plus.</p>` +
      `<button class="opt" onclick="send({pay:true})">Payer ${p.creancier} (${eur(p.montant)})</button>` +
      `<button class="opt" onclick="send({pay:false})">Reporter d'un mois (−1 ✦)</button>`;
    case 'pretReponse': return `<p><b>${p.demandeur}</b> est dans le besoin (solde : ${eur(p.demandeurSolde)}) et demande un qard hassan de <b>${eur(p.montant)}</b>.</p><p class="note">Prêt sans intérêt, remboursé à la fin du mois.</p>` +
      `<button class="opt" ${meP.solde < p.montant ? 'disabled' : ''} onclick="send({accept:true})">Prêter ${eur(p.montant)} (+3 ✦)</button>` +
      `<button class="opt" onclick="send({accept:false})">Je ne peux pas cette fois</button>`;
    case 'sadaqa': return `<p class="note">Collecte pour <b>${p.cause || 'une bonne œuvre'}</b>.${p.ramadan ? ' Ramadan : récompense ×2 !' : ''}</p>` +
      [100, 300, 500].map(m => `<button class="opt" ${meP.solde < m ? 'disabled' : ''} onclick="send({montant:${m}})">Donner ${eur(m)} (+${(m / 100) * (p.ramadan ? 2 : 1)} ✦)</button>`).join('') +
      `<button class="opt" onclick="send({montant:0})">Pas cette fois</button>`;
    case 'ilm': return `<p><b>Niveau ${['facile', 'moyen', 'difficile'][p.niveau - 1]}</b></p><p>${p.question}</p>` +
      p.options.map((o, i) => `<button class="opt" onclick="send({choice:${i}})">${o}</button>`).join('');
    case 'qard': return `<p>${p.isPlayer ? `<b>${p.needyName}</b> demande` : `${p.who} demande`} un prêt sans intérêt de <b>${eur(p.montant)}</b> (remboursé dans 2 mois).</p>` +
      `<button class="opt" ${meP.solde < p.montant ? 'disabled' : ''} onclick="send({accept:true})">Prêter ${eur(p.montant)} (+${p.isPlayer ? 3 : 2} ✦)</button>` +
      `<button class="opt" onclick="send({accept:false})">Refuser</button>`;
    case 'oppo': return `<p><b>${p.t}</b></p><p>${p.d}</p><p class="note">${p.gain ? `Gain annoncé : +${eur(p.gain)}` : `Mise : ${eur(p.mise)} — résultat incertain`}. Licite ou pas ? À toi de juger.</p>` +
      `<button class="opt" onclick="send({accept:true})">Accepter</button><button class="opt" onclick="send({accept:false})">Refuser</button>`;
    case 'boutique': return `<p class="note">Commerces (moucharaka), sadaqa jariya et animaux.</p>` +
      p.actifs.map(a => `<button class="opt" ${a.owned || meP.solde < a.prix ? 'disabled' : ''} onclick="send({buy:{type:'actif',id:'${a.id}'}})">${a.nom} — −${eur(a.prix)} puis +${eur(a.rev)}/mois</button>`).join('') +
      p.jariya.map(a => `<button class="opt" ${a.owned || meP.solde < a.prix ? 'disabled' : ''} onclick="send({buy:{type:'jariya',id:'${a.id}'}})">${a.nom} — −${eur(a.prix)} puis +${a.bar} ✦/mois</button>`).join('') +
      (p.animaux || []).map(a => `<button class="opt" ${a.owned || meP.solde < a.prix ? 'disabled' : ''} onclick="send({buy:{type:'animal',id:'${a.id}'}})">${a.nom} — −${eur(a.prix)} puis ${a.rev ? '+' + eur(a.rev) + '/mois' : '+' + a.bar + ' ✦/mois'}</button>`).join('') +
      `<button class="opt" onclick="send({buy:{type:'leave'}})">Pas cette fois</button>`;
    case 'fitr': return `<p>Aïd al-Fitr : paye ta zakat al-fitr (<b>${eur(p.montant)}</b>) avant la prière.</p>` +
      `<button class="opt" onclick="send({payNow:true})">Payer ${eur(p.montant)} (+1 ✦)</button><button class="opt" onclick="send({payNow:false})">Plus tard (-1 ✦)</button>`;
    case 'purify': return `<p>Tu détiens <b>${eur(p.montant)}</b> d'argent illicite. Purifie-le avant la zakat.</p>` +
      `<button class="opt" onclick="send({give:true})">Purifier (donner ${eur(p.montant)})</button><button class="opt" onclick="send({give:false})">Le garder (-2 ✦)</button>`;
    default: return '';
  }
}

function zakatScreen(v) {
  const p = v.pending, mine = p && p.player === v.you;
  app.innerHTML = `<div class="center"><div class="bigtitle">L'heure de la zakat</div>
    <p class="subtitle">Chacun calcule sa zakat.</p>
    <div class="wcard"><div class="head">${mine ? 'À TOI' : 'AU TOUR DE ' + (v.players[p?.player]?.name || '').toUpperCase()}</div>
    ${mine ? `<p>Ta richesse : <b class="goldtx">${eur(p.solde)}</b> · Nisab : <b>${eur(p.nisab)}</b> · Taux 2,5 %</p>
      <p style="font-weight:700;margin-top:10px">Combien dois-tu payer ?</p>
      <div style="display:flex;gap:10px;align-items:center"><input type="number" id="zk" class="zk-in" placeholder="0"> €
      <button class="btn" onclick="send({montant:parseInt(document.getElementById('zk').value||'0',10)})">Valider</button></div>
      <p class="note">Astuce : sous le nisab, la réponse est peut-être 0 €.</p>`
      : `<div class="waitbar">En attente de ${v.players[p?.player]?.name || '…'}</div>`}
    </div>
    <div class="log">${v.log.slice(0, 10).map(l => `<p>${l}</p>`).join('')}</div></div>`;
}

function resultsScreen(v) {
  app.innerHTML = `<div class="center"><div class="bigtitle">Fin de l'année</div>
    <p class="subtitle">Score = fortune + barakah × 500 €</p>
    <div class="wcard"><div class="head">CLASSEMENT</div>
    ${v.results.map((p, i) => `<div class="rank"><span class="pos">${i + 1}</span><span class="dot" style="background:${p.color}"></span>
      <div class="det"><b>${p.name}</b><small>${eur(p.solde)} + ${p.barakah} ✦</small></div><span class="sc">${eur(p.score)}</span></div>`).join('')}
    <div class="titles" style="margin-top:14px">
      ${v.results.map(p => p.mission ? `<div class="title-line" style="background:${p.missionOk ? '#E4F8F2' : '#FDECE8'}"><span><b>${p.name}</b> — ${p.mission} : <b class="${p.missionOk ? 'good' : 'bad'}">${p.missionOk ? 'réussie ! +5 ✦' : 'manquée'}</b></span></div>` : '').join('')}
    </div></div>
    <button class="btn green" style="width:100%" onclick="localStorage.removeItem('bk');location.reload()">Nouvelle partie</button></div>`;
}

window.send = action => socket.emit('intent', action, res => { if (res && !res.ok) console.warn(res.error); });
window.sendChat = () => { const el = document.getElementById('chatin'); if (el && el.value.trim()) { socket.emit('chat', { text: el.value.trim() }); el.value = ''; } };

/* ---------- Événements serveur ---------- */
socket.on('lobby', l => { if (!lastView || l.started === false) lobbyScreen(l); });
socket.on('started', () => { chatLog = []; prevView = null; });
socket.on('state', v => { try { renderGame(v); } catch (e) { console.error('renderGame', e); } });
socket.on('chat', c => { chatLog.push(c); if (chatLog.length > 40) chatLog.shift(); const box = document.getElementById('chat'); if (box) { box.innerHTML = chatLog.map(x => `<p><b style="color:${x.color}">${x.name}:</b> ${x.text}</p>`).join(''); box.scrollTop = box.scrollHeight; } });
socket.on('connect', () => { const pre = load(); if (pre && !lastView) socket.emit('resume', pre, res => { if (!res.ok) { localStorage.removeItem('bk'); homeScreen(); } else me = res.you; }); });

if (!load()) homeScreen();
