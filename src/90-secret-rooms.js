/* =====================================================================
   SECRET ROOMS  -  twenty of them, four to a kingdom, under ground that
   looks like any other ground, whether or not you have been down before.
   Hold Down on the right spot and you drop in; the mushroom at the far
   end sends you back up. The only clue is a rock that glints now and
   then, an arrow scratched in the earth, or a breath of dust. One has
   nothing at all.
   ===================================================================== */
const ROOMS = [                                             // [kingdom, level, stage, first column, who is home, what gives it away]
  [0, 1, 0, 243, 'studio', 'arrow'], [0, 5, 1, 317, 'cards', 'shine'], [1, 3, 1, 137, 'paintings', 'arrow'], [1, 5, 0, 224, 'lamp', ''], [2, 2, 0, 223, 'arcade', 'shine'],
  [2, 6, 1, 121, 'choir', 'puff'], [3, 2, 0, 180, 'lost', 'shine'], [3, 4, 1, 130, 'theatre', 'arrow'], [4, 1, 1, 200, 'vending', 'puff'], [4, 5, 0, 90, 'holiday', 'shine'],
  [0, 3, 1, 90, 'blooms', 'shine'], [1, 1, 0, 261, 'drums', 'shine'], [2, 5, 0, 101, 'cups', 'arrow'], [3, 1, 2, 101, 'mirrors', 'puff'], [4, 3, 0, 256, 'dials', 'arrow'],                     // a puzzle in each: 92-puzzle-rooms.js
  [0, 2, 2, 236, 'door0', 'puff'], [1, 2, 2, 193, 'door1', 'shine'], [2, 3, 2, 95, 'door2', 'shine'], [3, 5, 2, 78, 'door3', 'arrow'], [4, 4, 1, 290, 'door4', 'puff']      // a door in each: 93-secret-levels.js
];
const ROOM_W = 14, ROOM_TOP = 23, ROOM_FLOOR = 28;
const ROOM_SKIN = 'keeper';
/* everything the rooms give for being found, also to somebody who found them before there was anything to give */
function roomPrizes() { if (roomsFound() < ROOMS.length || Save.skins[ROOM_SKIN]) return false; Save.skins[ROOM_SKIN] = true; writeSave(); return true; }
const roomNow = () => G.level && G.level.secret || null, roomsFound = () => Object.keys(Save.secrets || {}).length;
function digRoom() {
  const L = G.level, def = !G.tutorial && !G.umbraFight && !G.trial && !G.vault && ROOMS.find(q => q[0] === G.biomeIndex && q[1] === G.levelIndex && q[2] === G.stageIndex); if (!L || !def || L.secret) return;
  const x0 = def[3], g = L.grid; for (let x = x0 - 1; x <= x0 + ROOM_W; x++) for (let y = SURFACE; y < ROWS; y++) if (!isSolidTile(g[y][x])) return;      // somebody has built here since
  for (let y = ROOM_TOP; y < ROOM_FLOOR; y++) for (let x = x0; x < x0 + ROOM_W; x++) g[y][x] = ' ';
  for (const a of [1, ROOM_W - 3]) for (let x = x0 + a; x < x0 + a + 2; x++) { g[SURFACE][x] = '='; g[SURFACE + 1][x] = g[SURFACE + 2][x] = ' '; }
  g[ROOM_FLOOR - 1][x0 + ROOM_W - 3] = 'j'; g[ROOM_FLOOR - 1][x0 + ROOM_W - 2] = 'j';
  L.secret = { x0, kind: def[4], clue: def[5], found: 0, shut: -9, door: x0 + 1, id: def[0] + ':' + def[1], t: 0, in: false, s: {} };
  for (let i = 0; i < 6; i++) { const id = 'room' + i; if (!G.taken.has(id)) G.items.push({ kind: 'coin', x: (x0 + (i < 3 ? 2 : ROOM_W - 2)) * T, y: (SURFACE + 1.25 + i % 3 * .78) * T, t: i * .3, id }); }
}
function loadStage__secretRoom(previous, ...a) { previous(...a); digRoom(); roomPrizes(); }
const inSecretRoom = p => { const q = roomNow(); return !!q && p.x + p.w > q.x0 * T && p.x < (q.x0 + ROOM_W) * T; };
const roomHides = (q, x, y) => x >= q.x0 && x < q.x0 + ROOM_W && y > SURFACE && y < ROOM_FLOOR && (!q.found || q.found > 0 && (G.time - q.found) / .8 < (Math.abs(x - q.door) + (y - SURFACE) * .5) / 18 + hash2(x, y) * .1);

function tickRoom(dt) {
  const q = roomNow(), p = G.player; if (!q) return; q.t += dt; const cx = mid(p), foot = p.y + p.h, inside = cx > q.x0 * T && cx < (q.x0 + ROOM_W) * T && p.y > (SURFACE + 1) * T;
  if (q.found && foot <= SURFACE * T + 2) { q.found = 0; q.shut = G.time; }                 // the earth closes over it again behind you
  if (inside && !q.found) {
    q.found = G.time; burst(cx, (SURFACE + 1) * T, groundLook(q.door).ground, 12, 80); const all = Save.secrets = Save.secrets || {}, fresh = !all[q.id]; Sound.play(fresh ? 'magic' : 'thump');
    if (fresh) { all[q.id] = 1; Save.coins += 25; G.coinsEarned += 25; writeSave(); Sound.play('relic'); const n = roomsFound(); QUIP = null; floatText((q.x0 + ROOM_W / 2) * T, (ROOM_TOP + .9) * T, 'Secret room! ' + n + ' / ' + ROOMS.length, '#ffe45c'); if (n === ROOMS.length) { Save.coins += 500; G.coinsEarned += 500; roomPrizes(); G.bannerText = 'Secret Keeper'; G.bannerSub = 'You found every room! A new outfit is in your wardrobe.'; G.banner = 5; } }
  }
  q.in = inside;
  /* only from on top of the soft spot, and no pulling: if a shoulder would catch on the edge he is eased past it as he goes */
  if (p.onGround && Keys.is('downk') && Math.abs(foot - SURFACE * T) < 2) for (const d of [q.door, q.x0 + ROOM_W - 3]) { const to = (d + 1) * T - cx, room = Math.max(0, T - p.w / 2 - .5); if (Math.abs(to) <= T && Math.abs(to) > room) p.x += to - Math.sign(to) * room; }
  /* on a phone there is no Down: stand still on the spot for a moment and it gives way */
  const on = p.onGround && Math.abs(foot - SURFACE * T) < 2 && [q.door, q.x0 + ROOM_W - 3].some(d => cx > d * T && cx < (d + 2) * T); q.wait = on && Math.abs(p.vx) < 6 && !Keys.is('downk') ? (q.wait || 0) + dt : 0; if (DeviceInfo.mobile && q.wait > .9 && !p.oops) { p.y += 4; p.onGround = false; q.wait = 0; }
  const R = ROOM_ART[q.kind]; if (R && R.tick && inside) R.tick(q, p, dt);
}
function drawTiles__secretRoom(previous, t) {
  const q = roomNow(); if (!q || (q.x0 + ROOM_W + 2) * T < G.cam.x || q.x0 * T > G.cam.x + W) return previous(t); const g = G.level.grid, back = [];
  for (let x = q.x0; x < q.x0 + ROOM_W; x++) for (let y = SURFACE; y < ROOM_FLOOR; y++) if (g[y][x] !== '#' && (y === SURFACE || roomHides(q, x, y))) { back.push([x, y, g[y][x]]); g[y][x] = '#'; }
  previous(t); for (const [x, y, c] of back) g[y][x] = c; drawRoomClue(q, t); if (q.found || G.time - q.shut < .35) drawRoom(q, t);
}
function drawRoomClue(q, t) {
  const x = (q.door + 1) * T, y = SURFACE * T, c = groundLook(q.door);
  if (q.clue === 'shine') {                                  // one plain rock; every few seconds the light catches it
    const rx = x + 21, k = (t + q.x0) % 4.6 / .7; disc(ctx, rx, y - 1.6, 4.4, 3.4, '#5f5a68'); disc(ctx, rx - .6, y - 2.4, 3.2, 2.2, '#8d8898'); disc(ctx, rx - 1.4, y - 3.2, 1.4, .9, '#b9b4c4'); if (k < 1) fourPoint(rx - 1.2, y - 4, Math.sin(k * Math.PI) * 4.6, '#fffbe0');
  } else if (q.clue === 'arrow') {                           // scratched into the face of the earth, the colour of the earth
    ctx.fillStyle = 'rgba(20,8,10,.42)'; ctx.fillRect(x - 1, y + 7, 2, 8); for (let i = 0; i < 4; i++) { ctx.fillRect(x - 5 + i, y + 11 + i, 1, 2); ctx.fillRect(x + 4 - i, y + 11 + i, 1, 2); } ctx.fillStyle = 'rgba(255,240,210,.22)'; ctx.fillRect(x + 1, y + 7, 1, 6);
  } else if (q.clue === 'puff') {                            // the room breathes out
    const k = (t + q.x0) % 5.2 / 1.5; if (k < 1) for (let i = 0; i < 7; i++) { const u = clamp(k * 1.3 - i * .04, 0, 1); ctx.fillStyle = 'rgba(255,240,205,' + Math.sin(u * Math.PI) * .75 + ')'; ctx.fillRect(Math.round(x - 12 + i * 4 + Math.sin(u * 5 + i) * 2), Math.round(y - 2 - u * (12 + hash2(i, 3) * 12)), 2, 2); }
  }
}
function drawShortcutSign(x, y) {
  inPixels(x, y, -26, -42, 54, 44, 1, () => { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 2, y - 24, 4, 25); ctx.save(); ctx.translate(x, y - 27); ctx.rotate(-.035); ctx.fillStyle = '#8a6238'; ctx.fillRect(-23, -11, 46, 21); ctx.fillStyle = '#c89a62'; ctx.fillRect(-23, -11, 46, 3); ctx.fillStyle = '#b98b58'; ctx.fillRect(-22, -8, 44, 17); ctx.fillStyle = '#3a2412'; ctx.fillRect(-1.5, 1, 3, 4); poly(ctx, [[-4.5, 4], [4.5, 4], [0, 9]], '#3a2412'); ctx.fillStyle = '#5f4122'; ctx.fillRect(-21, -9, 1.5, 1.5); ctx.fillRect(19, 6, 1.5, 1.5); ctx.restore(); });
  text('Shortcut', x, y - 36.5, 7, '#2f1c0d', 'center', false);
}
const slabOf = (x, y, w, h, c, hi) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); if (hi) { ctx.fillStyle = hi; ctx.fillRect(x, y, w, Math.min(2, h)); } };
function useRoom(p) { const q = roomNow(), R = q && ROOM_ART[q.kind]; if (q && q.in && R.spots) { const i = nearSpot(q, p); if (i >= 0) R.press(q, p, i); return i >= 0; } if (!q || !q.in || !R.use || Math.abs(mid(p) - (q.x0 * T + R.at)) > 26) return false; R.use(q, p); return true; }
function Player_tryPossess__room(previous) { if (this === G.player && useRoom(this)) return; previous.call(this); }
function usePrompt(q, x, y) { if (Math.abs(mid(G.player) - x) > 26 || !q.in) return; panel(x - 8, y - 15, 17, 15, '#2b1b4a'); if (DeviceInfo.mobile) drawStar(x + .5, y - 8, 5, 0, '#fff59a'); else text('E', x + .5, y - 13, 10, '#fff59a', 'center'); }
const lampAt = (x, y, t, c) => { softGlow(x, y + 5, 30, c || '#ffd98a', .5 + Math.sin(t * 7 + x) * .04); inkLine([[x, y - 14], [x, y]], 1, '#1c140f'); poly(ctx, [[x - 6, y + 4], [x + 6, y + 4], [x + 3, y - 1], [x - 3, y - 1]], '#3a2f2a'); disc(ctx, x, y + 4, 3, 2, '#fff3c4'); };

/* what each one does; how each one looks is in 94-room-art.js */
const ROOM_ART = {
  studio: {},                                                // where this game gets made
  cards: { tick(q, p, dt) { const s = q.s, still = Math.abs(p.vx) < 8 && p.onGround; s.calm = still ? (s.calm || 0) + dt : 0; s.go = s.calm > 2.4; if (s.go) s.k = (s.k || 0) + dt; if (s.was && !s.go) Sound.play('tick'); s.was = s.go; } },      // they stop the moment you drop in, and go on when they think you have forgotten
  paintings: {}, lamp: {}, theatre: {},
  arcade: { at: 96, use(q) { if (Save.coins < 1) { Sound.play('deny'); return; } if (!SecretAccess.infinite) Save.coins--; startArcade(q); } },      // the game itself is 95-arcade.js
  choir: { tick(q, p, dt) {                                  // seven caps, seven notes
    const s = q.s, X = q.x0 * T; s.hit = s.hit || []; for (let i = 0; i < 7; i++) {
      s.hit[i] = Math.max(0, (s.hit[i] || 0) - dt * 2.2); const cx = X + 44 + i * 19, on = p.onGround && Math.abs(mid(p) - cx) < 9 && p.y + p.h > ROOM_FLOOR * T - 4; if (!on || s.at === i) continue; s.at = i; s.hit[i] = 1; Sound.choirNote(262 * Math.pow(2, [0, 2, 4, 5, 7, 9, 12][i] / 12)); burst(cx, ROOM_FLOOR * T - 8, ['#ff8fb4', '#ffb45c', '#ffe45c', '#9dff8a', '#6ee7ff', '#8fb0ff', '#d59bff'][i], 5, 50); s.run = i === (s.run === undefined ? 0 : s.run) ? i + 1 : i === 0 ? 1 : 0;
      if (s.run === 7 && !s.won) { s.won = true; Sound.play('win'); for (let k = 0; k < 10; k++) G.items.push({ kind: 'coin', x: X + 50 + k * 13, y: (ROOM_TOP + 1.6) * T + (k % 2) * 8, t: k * .2, id: 'choir' + k + '.' + G.time }); floatText(X + 112, (ROOM_TOP + 1) * T, 'Encore!', '#ffe45c'); }
    } if (!p.onGround) s.at = -1; } },
  lost: { at: 116, use(q, p) { const s = q.s; s.n = ((s.n === undefined ? -1 : s.n) + 1) % 4; s.shown = 3.2; Sound.play('tick'); quip(['Is this yours?', 'Then is this yours?', 'Nobody ever claims the acorn.', 'Next.'][s.n], () => [q.x0 * T + 134, ROOM_FLOOR * T - 40], 2.4); }, tick(q, p, dt) { const s = q.s; s.shown = Math.max(0, (s.shown || 0) - dt); } },
  vending: { at: 112, use(q, p) { const s = q.s; if (s.busy > 0) return; if (Save.coins < 1) { Sound.play('deny'); return; } if (!SecretAccess.infinite) Save.coins--; s.busy = 1.5; Sound.play('coin'); }, tick(q, p, dt) {
    const s = q.s; if (s.drop) { s.drop.t += dt; if (s.drop.t > 3) s.drop = null; } if (!(s.busy > 0)) return; s.busy -= dt; if (s.busy > 0) { if (Math.random() < dt * 8) Sound.play('tick'); return; } s.n = (s.n || 0) + 1; const pick = s.n % 5 === 0 ? 'heart' : s.n === 3 && !quipsSeen().vend ? 'berry' : choice(['rock', 'rock', 'coins', 'sand']); Sound.play('thump'); s.drop = { what: pick, t: 0 };
    if (pick === 'heart') { if (p.hp < maxHealth()) p.hp++; Sound.play('heart'); } if (pick === 'berry') { quipsSeen().vend = 1; Save.items.speed++; Sound.play('star'); } if (pick === 'coins') { Save.coins += 3; G.coinsEarned += 3; } } },
  holiday: { tick(q, p, dt) { const s = q.s, near = Math.abs(mid(p) - (q.x0 * T + 116)) < 30; if (near && !s.said) { s.said = true; quip('Occupied.', () => [q.x0 * T + 122, ROOM_FLOOR * T - 30], 1.8); } } }
};
Sound.choirNote = function (f) { if (!this.ac || this.ac.state !== 'running') return; const t = this.ac.currentTime + .01, h = this.hallOf('world', 2.6, this.sfxGain, 1); this.voice(f, t, .5, VOICES.choir, .10, this.sfxGain); this.voice(f * 2, t, .4, VOICES.musicbox, .12, h); };
function updatePlay__secretRoom(previous, dt) { previous(dt); if (G.screen === 'play' && !G.paused && !G.cine && G.player && !(G.hitStop > 0) && !G.dying) tickRoom(dt); }
