/* ============================================================
   BARAKAH — client en ligne (pilote la vue reçue du serveur autoritaire)
   Le client n'a AUCUNE logique de jeu : il affiche l'état et envoie
   des intentions. Reconnexion via {code, token} en localStorage.
   ============================================================ */
const socket = io();
const app = document.getElementById('app');
const PCOLORS = ['#F5B942', '#33C2A0', '#F07B6B', '#9B5DE5', '#4EA8DE', '#7FC96B'];
const BOARD = ['paye', 'courrier', 'ilm', 'event', 'rentree', 'sadaqa', 'oppo', 'courrier', 'epreuve', 'qard',
  'ilm', 'event', 'boutique', 'oppo', 'sadaqa', 'rentree', 'epreuve', 'courrier', 'ilm', 'event',
  'qard', 'oppo', 'courrier', 'sadaqa', 'ilm', 'boutique', 'rentree', 'epreuve', 'courrier', 'oppo'];
const TCOL = { paye: '#F5B942', boutique: '#F7931E', ilm: '#4ECDC4', sadaqa: '#2ECC71', qard: '#2ECC71', epreuve: '#F07B6B' };
const eur = n => (n || 0).toLocaleString('fr-FR') + ' €';
const save = (o) => localStorage.setItem('bk', JSON.stringify(o));
const load = () => { try { return JSON.parse(localStorage.getItem('bk')); } catch (e) { return null; } };

let me = 0, lastView = null, lobby = null, myColor = PCOLORS[0], chatLog = [];

/* ---------- Écran d'accueil (créer / rejoindre) ---------- */
function homeScreen(err) {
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
        <button class="pill on" id="d6" onclick="setDur(6)">6 mois</button>
        <button class="pill" id="d12" onclick="setDur(12)">12 mois</button>
      </div>
      <button class="btn green" style="width:100%" onclick="create()">Créer et inviter</button>
    </div>
    <div class="wcard"><div class="head">REJOINDRE</div>
      <input type="text" id="code" placeholder="CODE À 6 LETTRES" maxlength="6" style="text-transform:uppercase;text-align:center;letter-spacing:.2em">
      <button class="btn" style="width:100%;margin-top:12px" onclick="join()">Rejoindre</button>
    </div>
  </div>`;
}
let dur = 6;
window.setDur = d => { dur = d; document.getElementById('d6').classList.toggle('on', d === 6); document.getElementById('d12').classList.toggle('on', d === 12); };
window.pickColor = i => { myColor = PCOLORS[i]; document.querySelectorAll('.swatch').forEach((s, k) => s.classList.toggle('on', k === i)); };
const myName = () => (document.getElementById('nm')?.value || '').trim();

window.create = () => socket.emit('create', { name: myName(), color: myColor, duree: dur }, res => {
  if (!res.ok) return homeScreen(res.error);
  me = res.you; save({ code: res.code, token: res.token });
});
window.join = () => {
  const code = (document.getElementById('code')?.value || '').toUpperCase().trim();
  socket.emit('join', { code, name: myName(), color: myColor }, res => {
    if (!res.ok) return homeScreen(res.error);
    me = res.you; save({ code: res.code, token: res.token });
  });
};
window.resume = () => { const pre = load(); if (!pre) return; socket.emit('resume', pre, res => { if (!res.ok) { localStorage.removeItem('bk'); homeScreen(res.error); } else me = res.you; }); };

/* ---------- Lobby ---------- */
function lobbyScreen(l) {
  lobby = l;
  const isHost = load()?.token === l.host;
  app.innerHTML = `
  <div style="max-width:480px;margin:0 auto;padding-top:6vh">
    <div class="bigtitle">Salle d'attente</div>
    <p class="subtitle">Partage ce code (ou le lien) avec tes amis.</p>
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

/* ---------- Plateau (SVG serpentin compact) ---------- */
function casePos(i) { const row = Math.floor(i / 6), col = i % 6, c = row % 2 ? 5 - col : col; return { x: 40 + c * 70, y: 34 + row * 62 }; }
function boardSVG(v) {
  let s = `<svg class="board" viewBox="0 0 460 340">`;
  const pts = [...Array(30).keys()].map(i => { const q = casePos(i); return q.x + ',' + q.y; }).join(' ');
  s += `<polyline points="${pts}" fill="none" stroke="#C9A96A" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/>`;
  BOARD.forEach((t, i) => { const q = casePos(i); s += `<rect x="${q.x - 15}" y="${q.y - 13}" width="30" height="26" rx="6" fill="${TCOL[t] || '#FBF3DC'}" stroke="#C9A96A" stroke-width="1.5"/>`; });
  v.players.forEach((p, pi) => { if (p.fini) return; const q = casePos(p.pos); const a = (pi / v.players.length) * 6.28; s += `<circle cx="${q.x + Math.cos(a) * 9}" cy="${q.y + Math.sin(a) * 7}" r="7" fill="${p.color}" stroke="#fff" stroke-width="2"/>`; });
  return s + `</svg>`;
}

/* ---------- Rendu du jeu selon la vue serveur ---------- */
function gameScreen(v) {
  lastView = v;
  if (v.phase === 'results') return resultsScreen(v);
  if (v.phase === 'zakat') return zakatScreen(v);
  const meP = v.players[v.you];
  const pend = v.pending;
  const yourTurn = pend && pend.player === v.you;
  app.innerHTML = `
  <div class="hud">
    <span class="chip">${v.monthName || ''} · ${Math.min(meP.mois, v.duree)}/${v.duree}</span>
    <span class="chip">✦ ${meP.barakah}</span>
    <span class="chip">${eur(meP.solde)}</span>
  </div>
  <div class="game">
    <div><div class="boardbox" style="transform:none">${boardSVG(v)}</div>
      <div class="log" style="margin-top:12px">${v.log.slice(0, 12).map(l => `<p>${l}</p>`).join('')}</div>
    </div>
    <div class="panel">
      <div class="turncard">
        <div style="display:flex;align-items:center;gap:8px"><span class="dot" style="background:${v.players[v.tour].color}"></span>
          <b style="font-size:1.1rem">${yourTurn ? 'À toi de jouer' : 'Tour de ' + v.players[v.tour].name}</b></div>
        <div id="prompt">${yourTurn ? promptHTML(pend, meP) : `<div class="waitbar">${pend ? 'En attente de ' + (pend.name || v.players[v.tour].name) + '…' : ''}</div>`}</div>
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
  </div>`;
}

function promptHTML(p, meP) {
  switch (p.kind) {
    case 'roll': return `<button class="btn green" style="width:100%;margin:10px 0" onclick="send({})">🎲 Lancer le dé</button>`;
    case 'sadaqa': return `<p class="note">Une collecte est organisée.${p.ramadan ? ' Ramadan : récompense ×2 !' : ''}</p>` +
      [100, 300, 500].map(m => `<button class="opt" ${meP.solde < m ? 'disabled' : ''} onclick="send({montant:${m}})">Donner ${eur(m)} (+${(m / 100) * (p.ramadan ? 2 : 1)} ✦)</button>`).join('') +
      `<button class="opt" onclick="send({montant:0})">Pas cette fois</button>`;
    case 'ilm': return `<p><b>Niveau ${['facile', 'moyen', 'difficile'][p.niveau - 1]}</b></p><p>${p.question}</p>` +
      p.options.map((o, i) => `<button class="opt" onclick="send({choice:${i}})">${o}</button>`).join('');
    case 'qard': return `<p>${p.isPlayer ? `<b>${p.needyName}</b> demande` : `${p.who} demande`} un prêt sans intérêt de <b>${eur(p.montant)}</b> (remboursé dans 2 mois).</p>` +
      `<button class="opt" ${meP.solde < p.montant ? 'disabled' : ''} onclick="send({accept:true})">Prêter ${eur(p.montant)} (+${p.isPlayer ? 3 : 2} ✦)</button>` +
      `<button class="opt" onclick="send({accept:false})">Refuser</button>`;
    case 'oppo': return `<p><b>${p.t}</b></p><p>${p.d}</p><p class="note">${p.haram !== undefined ? '' : (p.gain ? `Gain annoncé : +${eur(p.gain)}` : `Mise : ${eur(p.mise)} — résultat incertain`)}. Licite ou pas ? À toi de juger.</p>` +
      `<button class="opt" onclick="send({accept:true})">Accepter</button><button class="opt" onclick="send({accept:false})">Refuser</button>`;
    case 'boutique': return `<p class="note">Commerces (moucharaka) et sadaqa jariya.</p>` +
      p.actifs.map(a => `<button class="opt" ${a.owned || meP.solde < a.prix ? 'disabled' : ''} onclick="send({buy:{type:'actif',id:'${a.id}'}})">${a.nom} — −${eur(a.prix)} puis +${eur(a.rev)}/mois</button>`).join('') +
      p.jariya.map(a => `<button class="opt" ${a.owned || meP.solde < a.prix ? 'disabled' : ''} onclick="send({buy:{type:'jariya',id:'${a.id}'}})">${a.nom} — −${eur(a.prix)} puis +${a.bar} ✦/mois</button>`).join('') +
      `<button class="opt" onclick="send({buy:{type:'leave'}})">Pas cette fois</button>`;
    case 'fitr': return `<p>Aïd al-Fitr : paye ta zakat al-fitr (<b>${eur(p.montant)}</b>) avant la prière.</p>` +
      `<button class="opt" onclick="send({payNow:true})">Payer ${eur(p.montant)} (+1 ✦)</button><button class="opt" onclick="send({payNow:false})">Plus tard (-1 ✦)</button>`;
    case 'purify': return `<p>Tu détiens <b>${eur(p.montant)}</b> d'argent illicite. Purifie-le avant la zakat.</p>` +
      `<button class="opt" onclick="send({give:true})">Purifier (donner ${eur(p.montant)})</button><button class="opt" onclick="send({give:false})">Le garder (-2 ✦)</button>`;
    default: return '';
  }
}

function zakatScreen(v) {
  const p = v.pending;
  const mine = p && p.player === v.you;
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

window.send = (action) => socket.emit('intent', action, res => { if (res && !res.ok) console.warn(res.error); });
window.sendChat = () => { const el = document.getElementById('chatin'); if (el && el.value.trim()) { socket.emit('chat', { text: el.value.trim() }); el.value = ''; } };

/* ---------- Événements serveur ---------- */
socket.on('lobby', l => { if (!lastView || l.started === false) lobbyScreen(l); });
socket.on('started', () => { chatLog = []; });
socket.on('state', v => gameScreen(v));
socket.on('chat', c => { chatLog.push(c); if (chatLog.length > 40) chatLog.shift(); const box = document.getElementById('chat'); if (box) { box.innerHTML = chatLog.map(x => `<p><b style="color:${x.color}">${x.name}:</b> ${x.text}</p>`).join(''); box.scrollTop = box.scrollHeight; } });
socket.on('connect', () => { const pre = load(); if (pre && !lastView) socket.emit('resume', pre, res => { if (!res.ok) { localStorage.removeItem('bk'); homeScreen(); } else me = res.you; }); });

/* Démarrage : tenter une reprise, sinon accueil */
if (load()) { /* la reconnexion se fait dans socket 'connect' */ } else homeScreen();
