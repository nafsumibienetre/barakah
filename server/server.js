/* ============================================================
   BARAKAH — server/server.js
   Serveur autoritaire : Express (fichiers statiques) + Socket.io.
   Salles privées à code 6 caractères, lobby, reconnexion par jeton,
   diffusion d'une VUE personnalisée à chaque joueur.
   ============================================================ */
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { createGame, startGame, intent, view } from './engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const PCOLORS = ['#F5B942', '#33C2A0', '#F07B6B', '#9B5DE5', '#4EA8DE', '#7FC96B'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans 0/O/1/I

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
const server = http.createServer(app);
const io = new Server(server);

/* ---------- Salles ---------- */
const rooms = new Map(); // code → room
function newCode() { let c; do { c = Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join(''); } while (rooms.has(c)); return c; }
const token = () => crypto.randomBytes(12).toString('hex');

function lobbyPayload(room) {
  return { code: room.code, host: room.hostToken, started: !!room.game,
    players: room.seats.map(s => ({ name: s.name, color: s.color, connected: s.connected })) };
}
function seatIndex(room, tok) { return room.seats.findIndex(s => s.token === tok); }

/* Diffuse à chaque joueur sa vue personnalisée + le lobby aux non-démarrés */
function broadcast(room) {
  if (room.game) {
    room.seats.forEach((s, i) => { if (s.connected && s.socketId) io.to(s.socketId).emit('state', view(room.game, i)); });
  } else {
    io.to(room.code).emit('lobby', lobbyPayload(room));
  }
}

io.on('connection', (socket) => {
  let joined = null; // { code, token }

  socket.on('create', ({ name, color, duree }, cb) => {
    const code = newCode();
    const tok = token();
    const room = { code, hostToken: tok, duree: [3, 6, 12].includes(duree) ? duree : 6, game: null,
      seats: [{ token: tok, name: (name || 'Joueur 1').slice(0, 14), color: color || PCOLORS[0], connected: true, socketId: socket.id }] };
    rooms.set(code, room);
    socket.join(code); joined = { code, token: tok };
    cb && cb({ ok: true, code, token: tok, you: 0 });
    broadcast(room);
  });

  socket.on('join', ({ code, name, color }, cb) => {
    code = (code || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return cb && cb({ ok: false, error: 'Salle introuvable' });
    if (room.game) return cb && cb({ ok: false, error: 'Partie déjà commencée' });
    if (room.seats.length >= 6) return cb && cb({ ok: false, error: 'Salle pleine (6 max)' });
    const tok = token();
    const idx = room.seats.length;
    room.seats.push({ token: tok, name: (name || `Joueur ${idx + 1}`).slice(0, 14), color: color || PCOLORS[idx], connected: true, socketId: socket.id });
    socket.join(code); joined = { code, token: tok };
    cb && cb({ ok: true, code, token: tok, you: idx });
    broadcast(room);
  });

  // reconnexion : le client présente son jeton, on rebranche son siège
  socket.on('resume', ({ code, token: tok }, cb) => {
    const room = rooms.get((code || '').toUpperCase());
    if (!room) return cb && cb({ ok: false, error: 'Salle expirée' });
    const i = seatIndex(room, tok);
    if (i < 0) return cb && cb({ ok: false, error: 'Place introuvable' });
    room.seats[i].connected = true; room.seats[i].socketId = socket.id;
    socket.join(room.code); joined = { code: room.code, token: tok };
    cb && cb({ ok: true, code: room.code, you: i, started: !!room.game });
    if (room.game) io.to(socket.id).emit('state', view(room.game, i));
    broadcast(room);
  });

  socket.on('start', (_, cb) => {
    if (!joined) return;
    const room = rooms.get(joined.code); if (!room) return;
    if (room.hostToken !== joined.token) return cb && cb({ ok: false, error: 'Seul l\'hôte peut lancer' });
    if (room.seats.length < 2) return cb && cb({ ok: false, error: 'Il faut au moins 2 joueurs' });
    room.game = createGame({ names: room.seats.map(s => s.name), duree: room.duree });
    startGame(room.game);
    cb && cb({ ok: true });
    io.to(room.code).emit('started');
    broadcast(room);
  });

  socket.on('intent', (action, cb) => {
    if (!joined) return;
    const room = rooms.get(joined.code); if (!room || !room.game) return;
    const i = seatIndex(room, joined.token); if (i < 0) return;
    const r = intent(room.game, i, action || {});
    cb && cb(r);
    broadcast(room);
  });

  socket.on('chat', ({ text }) => {
    if (!joined || !text) return;
    const room = rooms.get(joined.code); if (!room) return;
    const i = seatIndex(room, joined.token); if (i < 0) return;
    const clean = String(text).slice(0, 200).replace(/[<>]/g, '');
    io.to(room.code).emit('chat', { name: room.seats[i].name, color: room.seats[i].color, text: clean });
  });

  socket.on('disconnect', () => {
    if (!joined) return;
    const room = rooms.get(joined.code); if (!room) return;
    const i = seatIndex(room, joined.token); if (i < 0) return;
    room.seats[i].connected = false; room.seats[i].socketId = null;
    // salle vide → nettoyage
    if (room.seats.every(s => !s.connected)) { setTimeout(() => { if (rooms.get(room.code) && rooms.get(room.code).seats.every(s => !s.connected)) rooms.delete(room.code); }, 5 * 60 * 1000); }
    broadcast(room);
  });
});

server.listen(PORT, '0.0.0.0', () => console.log(`[Barakah] serveur en ligne sur http://localhost:${PORT}`));
