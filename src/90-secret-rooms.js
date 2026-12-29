/* =====================================================================
   SECRET ROOMS  -  twenty of them, four to a kingdom, under ground that only
   looks like ground. Hold Down on the right spot and you drop in; the
   mushroom at the far end sends you back up. Nobody tells you they exist.
   Three have a sign saying Shortcut. The rest breathe out a little dust.
   ===================================================================== */
const ROOMS = [                                             // [kingdom, level, stage, first column, who is home, a sign?]
  [0, 1, 0, 243, 'studio', true], [0, 5, 1, 317, 'cards'], [1, 3, 1, 137, 'paintings'], [1, 5, 0, 224, 'lamp'], [2, 2, 0, 223, 'arcade', true],
  [2, 6, 1, 121, 'choir'], [3, 2, 0, 180, 'lost'], [3, 4, 1, 130, 'theatre'], [4, 1, 1, 200, 'vending'], [4, 5, 0, 90, 'holiday', true],
  [0, 3, 1, 90, 'blooms'], [1, 1, 0, 261, 'drums'], [2, 5, 0, 101, 'cups'], [3, 1, 2, 101, 'mirrors'], [4, 3, 0, 256, 'dials'],                     // a puzzle in each: 92-puzzle-rooms.js
  [0, 2, 2, 236, 'door0'], [1, 2, 2, 193, 'door1'], [2, 3, 2, 95, 'door2'], [3, 5, 2, 78, 'door3'], [4, 4, 1, 290, 'door4']      // a door in each: 93-secret-levels.js
];
const ROOM_W = 14, ROOM_TOP = 23, ROOM_FLOOR = 28;
const roomNow = () => G.level && G.level.secret || null, roomsFound = () => Object.keys(Save.secrets || {}).length;
function digRoom() {
  const L = G.level, def = !G.tutorial && !G.umbraFight && !G.trial && !G.vault && ROOMS.find(q => q[0] === G.biomeIndex && q[1] === G.levelIndex && q[2] === G.stageIndex); if (!L || !def || L.secret) return;
  const x0 = def[3], g = L.grid; for (let x = x0 - 1; x <= x0 + ROOM_W; x++) for (let y = SURFACE; y < ROWS; y++) if (!isSolidTile(g[y][x])) return;      // somebody has built here since
  for (let y = ROOM_TOP; y < ROOM_FLOOR; y++) for (let x = x0; x < x0 + ROOM_W; x++) g[y][x] = ' ';
  for (const a of [1, ROOM_W - 3]) for (let x = x0 + a; x < x0 + a + 2; x++) { g[SURFACE][x] = '='; g[SURFACE + 1][x] = g[SURFACE + 2][x] = ' '; }
  g[ROOM_FLOOR - 1][x0 + ROOM_W - 3] = 'j'; g[ROOM_FLOOR - 1][x0 + ROOM_W - 2] = 'j';
  L.secret = { x0, kind: def[4], sign: def[5], found: (Save.secrets || {})[def[0] + ':' + def[1]] ? -9 : 0, door: x0 + 1, id: def[0] + ':' + def[1], t: 0, in: false, s: {} };
  for (let i = 0; i < 6; i++) { const id = 'room' + i; if (!G.taken.has(id)) G.items.push({ kind: 'coin', x: (x0 + (i < 3 ? 2 : ROOM_W - 2)) * T, y: (SURFACE + 1.7 + i % 3 * 1.15) * T, t: i * .3, id }); }
}
function loadStage__secretRoom(previous, ...a) { previous(...a); digRoom(); }
const inSecretRoom = p => { const q = roomNow(); return !!q && p.x + p.w > q.x0 * T && p.x < (q.x0 + ROOM_W) * T; };
const roomHides = (q, x, y) => x >= q.x0 && x < q.x0 + ROOM_W && y > SURFACE && y < ROOM_FLOOR && (!q.found || q.found > 0 && (G.time - q.found) / .8 < (Math.abs(x - q.door) + (y - SURFACE) * .5) / 18 + hash2(x, y) * .1);

function tickRoom(dt) {
  const q = roomNow(), p = G.player; if (!q) return; q.t += dt; const cx = mid(p), foot = p.y + p.h, inside = cx > q.x0 * T && cx < (q.x0 + ROOM_W) * T && p.y > (SURFACE + 1) * T;
  if (inside && !q.found) {
    q.found = G.time; Sound.play('magic'); burst(cx, (SURFACE + 1) * T, groundLook(q.door).ground, 12, 80); const all = Save.secrets = Save.secrets || {}, fresh = !all[q.id];
    if (fresh) { all[q.id] = 1; Save.coins += 25; G.coinsEarned += 25; writeSave(); Sound.play('relic'); const n = roomsFound(); QUIP = null; floatText((q.x0 + ROOM_W / 2) * T, (ROOM_TOP + .9) * T, 'Secret room! ' + n + ' / ' + ROOMS.length, '#ffe45c'); if (n === ROOMS.length) { Save.coins += 500; G.coinsEarned += 500; floatText((q.x0 + ROOM_W / 2) * T, (ROOM_TOP + 2) * T, 'You found them all! +500', '#9dff8a'); } }
  }
  q.in = inside;
  /* near enough is good enough: Down draws him over the soft spot and lets him through */
  if (p.onGround && Keys.is('downk') && Math.abs(foot - SURFACE * T) < 2) for (const d of [q.door, q.x0 + ROOM_W - 3]) { const to = (d + 1) * T - cx; if (Math.abs(to) < 40 && Math.abs(to) > Math.max(0, T - p.w / 2 - 1)) { p.vx = 0; p.x += clamp(to, -170 * dt, 170 * dt); } }
  /* on a phone there is no Down: stand still on the spot for a moment and it gives way */
  const on = p.onGround && Math.abs(foot - SURFACE * T) < 2 && [q.door, q.x0 + ROOM_W - 3].some(d => cx > d * T && cx < (d + 2) * T); q.wait = on && Math.abs(p.vx) < 6 && !Keys.is('downk') ? (q.wait || 0) + dt : 0; if (DeviceInfo.mobile && q.wait > .9 && !p.oops) { p.y += 4; p.onGround = false; q.wait = 0; }
  const R = ROOM_ART[q.kind]; if (R && R.tick && inside) R.tick(q, p, dt);
}
function drawTiles__secretRoom(previous, t) {
  const q = roomNow(); if (!q || (q.x0 + ROOM_W + 2) * T < G.cam.x || q.x0 * T > G.cam.x + W) return previous(t); const g = G.level.grid, back = [];
  for (let x = q.x0; x < q.x0 + ROOM_W; x++) for (let y = SURFACE; y < ROOM_FLOOR; y++) if (g[y][x] !== '#' && (y === SURFACE || roomHides(q, x, y))) { back.push([x, y, g[y][x]]); g[y][x] = '#'; }
  previous(t); for (const [x, y, c] of back) g[y][x] = c; drawRoomClue(q, t); if (q.found) drawRoom(q, t);
}
function drawRoomClue(q, t) {
  const x = (q.door + 1) * T, y = SURFACE * T, c = groundLook(q.door); ctx.fillStyle = c.groundDark; ctx.fillRect(x - 15, y + 3, 1, 5); ctx.fillRect(x + 14, y + 3, 1, 5); ctx.fillRect(x - 14, y + 6, 3, 1); ctx.fillRect(x + 11, y + 6, 3, 1);
  for (let i = 0; i < 6; i++) { const k = (t * .4 + i * .37) % 1.3; if (k > 1) continue; ctx.fillStyle = 'rgba(255,240,190,' + Math.sin(k * Math.PI) * .95 + ')'; ctx.fillRect(Math.round(x - 13 + i * 5 + Math.sin(t * 2 + i) * 2), Math.round(y - 4 - k * 24), 2, 2); }
  for (const [dx, r] of [[-21, 4.6], [-28, 2.8], [21, 4], [27, 3]]) { disc(ctx, x + dx, y - r * .6, r, r * .8, '#6f6a78'); disc(ctx, x + dx - .6, y - r * .9, r * .6, r * .4, '#a7a2b2'); }
  if (q.sign) drawShortcutSign(x - 30, y);
}
function drawShortcutSign(x, y) {
  inPixels(x, y, -26, -42, 54, 44, 1, () => { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 2, y - 24, 4, 25); ctx.save(); ctx.translate(x, y - 27); ctx.rotate(-.035); ctx.fillStyle = '#8a6238'; ctx.fillRect(-23, -11, 46, 21); ctx.fillStyle = '#c89a62'; ctx.fillRect(-23, -11, 46, 3); ctx.fillStyle = '#b98b58'; ctx.fillRect(-22, -8, 44, 17); ctx.fillStyle = '#3a2412'; ctx.fillRect(-1.5, 1, 3, 4); poly(ctx, [[-4.5, 4], [4.5, 4], [0, 9]], '#3a2412'); ctx.fillStyle = '#5f4122'; ctx.fillRect(-21, -9, 1.5, 1.5); ctx.fillRect(19, 6, 1.5, 1.5); ctx.restore(); });
  text('Shortcut', x, y - 36.5, 7, '#2f1c0d', 'center', false);
}
const slabOf = (x, y, w, h, c, hi) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); if (hi) { ctx.fillStyle = hi; ctx.fillRect(x, y, w, Math.min(2, h)); } };
const ROOM_WALL = [['#4a3226', '#5c4030', '#3a261d'], ['#5a3a26', '#6e4a30', '#472c1c'], ['#28332c', '#354339', '#1d2621'], ['#3b5270', '#4b6688', '#2d4058'], ['#6a4c2c', '#80603a', '#523a20']];
function drawRoom(q, t) {
  const X = q.x0 * T, Y = ROOM_TOP * T, w = ROOM_W * T, F = ROOM_FLOOR * T, h = F - Y, [wall, lit, low] = ROOM_WALL[G.biomeIndex], a = q.found > 0 ? clamp((G.time - q.found - .15) / .6, 0, 1) : 1; if (!a) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.rect(X, Y, w, h); for (const d of [1, ROOM_W - 3]) ctx.rect((q.x0 + d) * T, (SURFACE + 1) * T, T * 2, T * 2); ctx.clip();
  ctx.fillStyle = low; ctx.fillRect(X, (SURFACE + 1) * T, w, F); ctx.fillStyle = wall; ctx.fillRect(X, Y, w, h);
  for (let i = 0; i < 46; i++) { const px = X + hash2(i, 81) * w, py = Y + hash2(i, 82) * h; ctx.fillStyle = i % 3 ? lit : low; ctx.fillRect(Math.round(px), Math.round(py), 3 + hash2(i, 83) * 7, 2); }
  ctx.fillStyle = low; ctx.fillRect(X, Y, w, 3); ctx.fillRect(X, F - 4, w, 4); for (const lx of [X + w * .3, X + w * .62]) softGlow(lx, Y + 24, 64, '#ffca7a', .26);
  ROOM_ART[q.kind].draw(q, X, F, t, w, h); ctx.restore();
}
function useRoom(p) { const q = roomNow(), R = q && ROOM_ART[q.kind]; if (q && q.in && R.spots) { const i = nearSpot(q, p); if (i >= 0) R.press(q, p, i); return i >= 0; } if (!q || !q.in || !R.use || Math.abs(mid(p) - (q.x0 * T + R.at)) > 26) return false; R.use(q, p); return true; }
function Player_tryPossess__room(previous) { if (this === G.player && useRoom(this)) return; previous.call(this); }
function usePrompt(q, x, y) { if (Math.abs(mid(G.player) - x) > 26 || !q.in) return; panel(x - 8, y - 15, 17, 15, '#2b1b4a'); if (DeviceInfo.mobile) drawStar(x + .5, y - 8, 5, 0, '#fff59a'); else text('E', x + .5, y - 13, 10, '#fff59a', 'center'); }
const lampAt = (x, y, t, c) => { softGlow(x, y + 5, 30, c || '#ffd98a', .5 + Math.sin(t * 7 + x) * .04); inkLine([[x, y - 14], [x, y]], 1, '#1c140f'); poly(ctx, [[x - 6, y + 4], [x + 6, y + 4], [x + 3, y - 1], [x - 3, y - 1]], '#3a2f2a'); disc(ctx, x, y + 4, 3, 2, '#fff3c4'); };

const ROOM_ART = {
  /* where this game gets made: one desk, one mug, and a list of things to fix */
  studio: { at: 112, draw(q, X, F, t) {
    lampAt(X + 112, F - 66, t); inPixels(X, F, 60, -78, 116, 80, 1, () => {
      slabOf(X + 74, F - 26, 78, 4, '#a8743c', '#c99455'); slabOf(X + 78, F - 22, 5, 22, '#7a5028'); slabOf(X + 143, F - 22, 5, 22, '#7a5028'); slabOf(X + 92, F - 54, 40, 26, '#3b3a48', '#5a5970'); slabOf(X + 95, F - 51, 34, 20, '#6fb4e6'); slabOf(X + 95, F - 37, 34, 6, '#5fae48'); slabOf(X + 108, F - 28, 8, 3, '#2b2a36');
      const k = (t * 14) % 44; slabOf(X + 95 + clamp(k - 5, 0, 30), F - 41 - Math.abs(Math.sin(t * 5)) * 5, 3, 4, '#e0364f'); slabOf(X + 95 + clamp(k - 5, 0, 30), F - 43 - Math.abs(Math.sin(t * 5)) * 5, 3, 2, '#ffd86b'); slabOf(X + 137, F - 33, 7, 7, '#e8e4dc', '#ffffff'); slabOf(X + 144, F - 31, 2, 3, '#e8e4dc'); slabOf(X + 80, F - 29, 10, 3, '#f2ead6'); slabOf(X + 81, F - 31, 9, 2, '#d8cdb4');
    });
    for (let i = 0; i < 2; i++) { const k = (t * .4 + i * .5) % 1; ctx.fillStyle = 'rgba(255,255,255,' + Math.sin(k * Math.PI) * .35 + ')'; ctx.fillRect(X + 139 + Math.sin(t * 2 + i * 3) * 2, F - 36 - k * 12, 2, 2); }
    slabOf(X + 24, F - 66, 40, 36, '#fff3a8'); slabOf(X + 24, F - 66, 40, 4, '#f2dc6a'); text('TO DO', X + 44, F - 65, 6, '#5a4320', 'center', false); ['Clouds', 'Clouds', 'Clouds', 'Nap'].forEach((s, i) => { text(s, X + 37, F - 56 + i * 6.4, 5, '#5a4320', 'left', false); slabOf(X + 28, F - 55 + i * 6.4, 4, 4, '#c9b45a'); if (i < 3) inkLine([[X + 28, F - 53 + i * 6.4], [X + 30, F - 51 + i * 6.4], [X + 34, F - 57 + i * 6.4]], 1, '#3a8a3a'); });
    text('TL Studios', X + 112, F - 76, 6.5, '#ffe3a0', 'center');
  } },
  /* they stop the moment you drop in, and go on with the game when they think you have forgotten */
  cards: { tick(q, p, dt) { const s = q.s, still = Math.abs(p.vx) < 8 && p.onGround; s.calm = still ? (s.calm || 0) + dt : 0; s.go = s.calm > 2.4; if (s.go) s.k = (s.k || 0) + dt; if (s.was && !s.go) Sound.play('tick'); s.was = s.go; }, draw(q, X, F, t) {
    const s = q.s, p = G.player, play = !q.in || s.go, k = play ? (q.in ? s.k || 0 : t) : s.k || 0; lampAt(X + 108, F - 62, t);
    inPixels(X, F, 74, -30, 68, 32, 1, () => { slabOf(X + 80, F - 18, 56, 4, '#4f8a4a', '#6fb060'); slabOf(X + 84, F - 14, 4, 14, '#7a5028'); slabOf(X + 128, F - 14, 4, 14, '#7a5028'); });
    const look = play ? null : mid(p); [['squirrel', X + 70, false], ['rabbit', X + 146, true], ['bird', X + 108, false]].forEach(([kind, x, f], i) => { const flip = look === null ? f : look < x, hop = play ? Math.max(0, Math.sin(k * 2.2 + i * 2.1)) * 1.5 : 0, y = kind === 'bird' ? F - 18 : F; drawAnimal(kind, x, y - hop, kind === 'bird' ? .8 : 1.05, flip, play ? k : 0, 'free', false); });
    for (const [x, y, n] of [[X + 82, F - 24, 3], [X + 124, F - 24, 3]]) for (let i = 0; i < n; i++) { slabOf(x + i * 3.4, y - i % 2, 4, 6, '#2a2433'); slabOf(x + .6 + i * 3.4, y + .6 - i % 2, 2.8, 4.8, '#c9483f'); } const d = Math.floor(k / 1.6) % 4; for (let i = 0; i <= d; i++) { slabOf(X + 95 + i * 7, F - 20, 6, 2.4, '#fffdf4'); slabOf(X + 97 + i * 7, F - 19.6, 1.6, 1.2, i % 2 ? '#c9483f' : '#2a2433'); }
    if (play && k % 3.2 < 1.6) { slabOf(X + 104, F - 25, 0, 0, '#fff'); } } },
  /* somebody has been painting the whole story down here, and keeping it up to date */
  paintings: { draw(q, X, F, t) {
    const ink = '#e8b878', dim = 'rgba(232,184,120,.28)', red = '#c8553a'; lampAt(X + 30, F - 62, t); lampAt(X + 172, F - 74, t);
    const man = (x, y, c) => { disc(ctx, x, y - 13, 2.6, 2.6, c); for (const l of [[[0, -10], [0, -4]], [[0, -4], [-3, 0]], [[0, -4], [3, 0]], [[0, -9], [-4, -6]], [[0, -9], [4, -11]]]) inkLine(l.map(([a, b]) => [x + a, y + b]), 1.4, c); inkLine([[x, y - 9], [x - 5, y - 4]], 1.8, red); }, cat = (x, y, c) => { slabOf(x - 4, y - 5, 8, 3, c); for (const d of [-4, -1, 2, 4]) slabOf(x + d - .5, y - 2, 1.2, 3, c); disc(ctx, x + 5, y - 6, 2.2, 2, c); poly(ctx, [[x + 3.6, y - 8], [x + 4.4, y - 11], [x + 5.4, y - 8]], c); poly(ctx, [[x + 5.4, y - 8], [x + 6.6, y - 11], [x + 7, y - 7.6]], c); inkLine([[x - 4, y - 5], [x - 8, y - 9]], 1.4, c); };
    man(X + 46, F - 26, ink); cat(X + 62, F - 26, ink); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; inkLine([[X + 46 + Math.cos(a) * 6, F - 58 + Math.sin(a) * 6], [X + 46 + Math.cos(a) * 9, F - 58 + Math.sin(a) * 9]], 1.2, ink); } disc(ctx, X + 46, F - 58, 4, 4, ink);
    BIOMES.forEach((b, i) => { const x = X + 88 + i * 21, on = levelDone(i, 6), c = on ? ink : dim; ctx.save(); ctx.globalAlpha *= on ? .95 : .4; const s = animalSprite(b.king, 0, 'spirit'); ctx.imageSmoothingEnabled = false; ctx.drawImage(s, x - 9, F - 44, s.width * 1.12, s.height * 1.12); ctx.restore(); poly(ctx, [[x - 5, F - 46], [x - 5, F - 50], [x - 2, F - 48], [x, F - 52], [x + 2, F - 48], [x + 5, F - 50], [x + 5, F - 46]], c); if (on) { disc(ctx, x, F - 17, 3, 3.4, red); for (let j = 0; j < 5; j++) { const a = -2.5 + j * .47; inkLine([[x + Math.cos(a) * 3, F - 17 + Math.sin(a) * 3], [x + Math.cos(a) * 6.4, F - 17 + Math.sin(a) * 6.4]], 1.5, red); } } });
  } },
  /* he has found a better hiding place */
  lamp: { draw(q, X, F, t) {
    const p = G.player, ex = X + 128, near = q.in && Math.abs(mid(p) - ex) < 44, s = q.s; s.on = approach(s.on || 0, near ? 1 : 0, 1 / 24); if (near && !s.near) Sound.play('tick'); s.near = near;
    for (const [x, on] of [[X + 48, 1], [ex, s.on]]) if (on > .02) softGlow(x, F - 40, 54, '#ffd98a', .6 * on);
    inPixels(X, F, 30, -50, 36, 52, 1, () => { slabOf(X + 46, F - 34, 4, 32, '#8a6a3a', '#b98f52'); slabOf(X + 38, F - 3, 20, 3, '#6b4f2a'); poly(ctx, [[X + 34, F - 30], [X + 62, F - 30], [X + 55, F - 46], [X + 41, F - 46]], '#f0d9a0'); poly(ctx, [[X + 34, F - 30], [X + 44, F - 30], [X + 46, F - 46], [X + 41, F - 46]], '#fff0c8'); });
    const body = () => drawAnimal('elephant', ex, F, 1.6, mid(p) < ex, 0, 'free', false, 1 - s.on * .04, 1 + s.on * .02); if (near) withMood(['elephant', 'free', 'shut:free'], body); else body(); const d = mid(p) < ex ? -1 : 1, hx = ex + d * 6, hy = F - 25;
    inPixels(hx, hy, -17, -18, 34, 22, 1, () => { poly(ctx, [[hx - 14, hy + 1], [hx + 14, hy + 1], [hx + 7, hy - 14], [hx - 7, hy - 14]], s.on > .5 ? '#ffe9b4' : '#d9c08a'); poly(ctx, [[hx - 14, hy + 1], [hx - 4, hy + 1], [hx - 2, hy - 14], [hx - 7, hy - 14]], s.on > .5 ? '#fffbe0' : '#ecd8a8'); for (let i = 0; i < 6; i++) slabOf(hx - 13 + i * 5, hy + 1, 1, 2, '#a88a52'); }); inkLine([[hx + d * 9, hy + 2], [hx + d * 9, hy + 9]], 1, '#a88a52'); disc(ctx, hx + d * 9, hy + 10, 1.4, 1.4, '#a88a52');
  } },
  /* an old machine, still plugged in to nothing */
  arcade: { at: 112, use(q) { const s = q.s; if (s.play > 0) return; if (Save.coins < 1) { Sound.play('deny'); return; } if (!SecretAccess.infinite) Save.coins--; s.play = 6.5; s.n = (s.n || 0) + 1; Sound.play('coin'); }, tick(q, p, dt) { const s = q.s; if (s.play > 0) { const was = s.play; s.play -= dt; if (Math.floor(was * 3) !== Math.floor(s.play * 3) && s.play > 2) Sound.play('tick'); if (was > 2 && s.play <= 2) Sound.play('lose'); } }, draw(q, X, F, t) {
    const s = q.s, x = X + 112, on = s.play > 2, over = s.play > 0 && !on; softGlow(x, F - 40, 46, '#6ee7ff', .4 + Math.sin(t * 9) * .03); lampAt(X + 46, F - 64, t);
    inPixels(x, F, -24, -72, 48, 74, 1, () => { slabOf(x - 20, F - 68, 40, 68, '#4a2f7a', '#6f4cb0'); slabOf(x - 20, F - 68, 40, 11, '#ffcf4d', '#fff0b0'); slabOf(x - 16, F - 54, 32, 25, '#14101f'); slabOf(x - 14, F - 52, 28, 21, '#1f6fae'); slabOf(x - 14, F - 36, 28, 5, '#4f9a44'); slabOf(x - 20, F - 26, 40, 6, '#2f1f52'); disc(ctx, x - 9, F - 27, 2.4, 2.4, '#e0364f'); slabOf(x - 9.5, F - 26, 1.4, 3, '#cfcbe0'); disc(ctx, x + 6, F - 24, 2, 1.6, '#ffcf4d'); disc(ctx, x + 12, F - 24, 2, 1.6, '#6fd46a'); slabOf(x - 6, F - 15, 12, 9, '#1c1430'); slabOf(x - 1, F - 13, 2, 4, '#ffcf4d'); });
    const sx = x - 14, sy = F - 52; ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, 28, 21); ctx.clip(); if (over) { slabOf(sx, sy, 28, 21, '#14101f'); text('GAME', x, sy + 3, 6, '#ff6a7a', 'center', false); text('OVER', x, sy + 11, 6, '#ff6a7a', 'center', false); } else { const v = t * (on ? 26 : 12), jump = on ? Math.max(0, Math.sin(t * 6.2)) * 8 : Math.max(0, Math.sin(t * 2.4)) * 5; for (let i = 0; i < 3; i++) { const bx = sx + 34 - (v + i * 17) % 50; poly(ctx, [[bx, sy + 16], [bx + 2, sy + 12], [bx + 4, sy + 16]], '#e8d6b4'); } slabOf(sx + 6, sy + 11 - jump, 3, 3, '#e0364f'); slabOf(sx + 6, sy + 8 - jump, 3, 3, '#ffd86b'); slabOf(sx + 6, sy + 14 - jump, 3, 2, '#2c3560'); } ctx.restore();
    text('ORION', x, F - 66, 7, '#4a2f1a', 'center', false); text('HI 999999 TL', x, F - 77, 5.5, '#9fdcff', 'center'); if (!(s.play > 0)) usePrompt(q, x + 32, F - 34);
  } },
  /* seven caps, seven notes: run along them and see */
  choir: { tick(q, p, dt) { const s = q.s, X = q.x0 * T; s.hit = s.hit || []; for (let i = 0; i < 7; i++) { s.hit[i] = Math.max(0, (s.hit[i] || 0) - dt * 2.2); const cx = X + 44 + i * 19, on = p.onGround && Math.abs(mid(p) - cx) < 9 && p.y + p.h > ROOM_FLOOR * T - 4; if (on && s.at !== i) { s.at = i; s.hit[i] = 1; const f = 262 * Math.pow(2, [0, 2, 4, 5, 7, 9, 12][i] / 12); Sound.choirNote(f); burst(cx, ROOM_FLOOR * T - 8, ['#ff8fb4', '#ffb45c', '#ffe45c', '#9dff8a', '#6ee7ff', '#8fb0ff', '#d59bff'][i], 5, 50); s.run = i === (s.run === undefined ? 0 : s.run) ? i + 1 : i === 0 ? 1 : 0; if (s.run === 7 && !s.won) { s.won = true; Sound.play('win'); for (let k = 0; k < 10; k++) G.items.push({ kind: 'coin', x: X + 50 + k * 13, y: (ROOM_TOP + 1.6) * T + (k % 2) * 8, t: k * .2, id: 'choir' + k + '.' + G.time }); floatText(X + 112, (ROOM_TOP + 1) * T, 'Encore!', '#ffe45c'); } } }
      if (!p.onGround) s.at = -1; }, draw(q, X, F, t) {
    const s = q.s, C = ['#e8628c', '#e88a3a', '#e6c23a', '#6cc452', '#4ab8d8', '#6a86e0', '#a86ad8']; lampAt(X + 24, F - 62, t); lampAt(X + 168, F - 62, t); for (let i = 0; i < 7; i++) { const x = X + 44 + i * 19, h = (s.hit || [])[i] || 0, sing = h > 0 ? h : 0, bob = Math.sin(t * 2 + i) * .5, y = F - 1, sq = 1 - sing * .25; if (sing) softGlow(x, y - 8, 22, C[i], sing * .7);
      inPixels(x, y, -10, -16, 20, 18, 1, () => { slabOf(x - 3, y - 6, 6, 7, '#f0e4cc'); ctx.fillStyle = shadeHex(C[i], -40); ctx.beginPath(); ctx.ellipse(x, y - 5, 9, 9 * sq + bob, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = C[i]; ctx.beginPath(); ctx.ellipse(x - .6, y - 5.6, 7.6, 7.6 * sq + bob, 0, Math.PI, TAU); ctx.fill(); disc(ctx, x - 3, y - 9 * sq, 1.4, 1, '#fff6e0'); disc(ctx, x + 3, y - 8 * sq, 1.2, .9, '#fff6e0'); slabOf(x - 2, y - 4, 1, 1.4, '#3a2a20'); slabOf(x + 1, y - 4, 1, 1.4, '#3a2a20'); if (sing > .3) disc(ctx, x, y - 1.2, 1.5, 1.8, '#5a2a30'); else slabOf(x - .8, y - 1.6, 1.8, .8, '#5a2a30'); }); }
  } },
  /* everything that has gone missing this year, and one very bored penguin */
  lost: { at: 116, use(q, p) { const s = q.s; s.n = ((s.n === undefined ? -1 : s.n) + 1) % 4; s.shown = 3.2; Sound.play('tick'); quip(['Is this yours?', 'Then is this yours?', 'Nobody ever claims the acorn.', 'Next.'][s.n], () => [q.x0 * T + 132, ROOM_FLOOR * T - 34], 2.4); }, tick(q, p, dt) { const s = q.s; s.shown = Math.max(0, (s.shown || 0) - dt); }, draw(q, X, F, t) {
    const s = q.s; lampAt(X + 132, F - 64, t, '#d8ecff');
    inPixels(X, F, 20, -72, 84, 74, 1, () => { slabOf(X + 24, F - 66, 74, 66, '#6b5038', '#8a6a4a'); for (const y of [46, 25, 3]) slabOf(X + 27, F - y - 1, 68, 3, '#a8834f', '#c9a368'); slabOf(X + 27, F - 63, 68, 16, '#3f2f22'); slabOf(X + 27, F - 43, 68, 17, '#3f2f22'); slabOf(X + 27, F - 22, 68, 18, '#3f2f22');
      slabOf(X + 31, F - 57, 5, 8, '#e0564a'); slabOf(X + 31, F - 50, 9, 3, '#e0564a'); slabOf(X + 31, F - 58, 5, 2, '#ffffff'); poly(ctx, [[X + 46, F - 48], [X + 50, F - 57], [X + 53, F - 56], [X + 51, F - 47]], '#ffe135'); disc(ctx, X + 66, F - 52, 5, 5, '#5a8ad0'); slabOf(X + 65, F - 57, 2, 10, '#ffffff'); slabOf(X + 78, F - 60, 3, 13, '#7a5028'); slabOf(X + 81, F - 60, 8, 6, '#ffffff');
      disc(ctx, X + 36, F - 32, 5, 5, '#ffcf4d'); disc(ctx, X + 36, F - 32, 2.6, 2.6, '#3f2f22'); slabOf(X + 48, F - 34, 12, 8, '#8a5a34', '#b98052'); slabOf(X + 53, F - 37, 2, 3, '#8a5a34'); poly(ctx, [[X + 68, F - 26], [X + 72, F - 38], [X + 76, F - 26]], '#5fae5a'); poly(ctx, [[X + 80, F - 26], [X + 83, F - 40], [X + 92, F - 26]], '#c9483f'); ctx.save(); ctx.translate(X + 44, F - 12); ctx.scale(.62, .62); drawAcorn(0, 0, .3); ctx.restore(); slabOf(X + 60, F - 10, 14, 6, '#e8e4dc', '#ffffff'); disc(ctx, X + 85, F - 9, 5, 5, '#b05cff'); slabOf(X + 83, F - 11, 1.5, 2, '#fff'); slabOf(X + 86, F - 11, 1.5, 2, '#fff'); });
    drawAnimal('penguin', X + 132, F - 13, 1.3, mid(G.player) < X + 132, 0, 'free', false); 
    inPixels(X, F, 108, -24, 52, 26, 1, () => { slabOf(X + 112, F - 15, 44, 15, '#8a6238', '#b98a55'); slabOf(X + 110, F - 18, 48, 4, '#c99a62', '#e0b880'); slabOf(X + 146, F - 21, 5, 3, '#ffcf4d'); }); text('Lost & Found', X + 134, F - 11, 5.5, '#3a2412', 'center', false);
    if (s.shown > 0 && s.n < 3) { const y = F - 24 - Math.sin(clamp((3.2 - s.shown) / .3, 0, 1) * Math.PI / 2) * 6; if (s.n === 0) { slabOf(X + 116, y, 4, 7, '#e0564a'); slabOf(X + 116, y + 5, 8, 3, '#e0564a'); slabOf(X + 116, y - 1, 4, 2, '#fff'); } else if (s.n === 1) poly(ctx, [[X + 115, y + 8], [X + 118, y - 1], [X + 122, y], [X + 120, y + 8]], '#ffe135'); else { ctx.save(); ctx.translate(X + 119, y + 2); ctx.scale(.55, .55); drawAcorn(0, 0, 0); ctx.restore(); } }
    if (!(s.shown > 0)) usePrompt(q, X + 104, F - 30);
  } },
  /* a full house, all watching the show. Until you turn your back */
  theatre: { draw(q, X, F, t) {
    const p = G.player, s = q.s; s.turn = s.turn || []; softGlow(X + 176, F - 34, 44, '#fff0c8', .5);
    inPixels(X, F, 140, -78, 74, 80, 1, () => { slabOf(X + 146, F - 8, 62, 8, '#7a5028', '#a87848'); for (const [x, d] of [[X + 146, 1], [X + 208, -1]]) for (let i = 0; i < 4; i++) poly(ctx, [[x + d * i * 4, F - 74], [x + d * (i * 4 + 5), F - 74], [x + d * (i * 2 + 3), F - 8], [x + d * i * 1.4, F - 8]], i % 2 ? '#a82f3f' : '#c94a55'); slabOf(X + 144, F - 78, 66, 8, '#8a2436', '#c94a55'); });
    const snowman = (x, y, k, face, star) => { inPixels(x, y, -12, -30, 24, 32, 1, () => { disc(ctx, x, y - 6 * k, 8 * k, 7 * k, '#b9d6ee'); disc(ctx, x - 1, y - 6.6 * k, 7 * k, 6 * k, '#f4fbff'); if (star) poly(ctx, [[x - 6 * k, y - 13 * k], [x + 4 * k, y - 13 * k], [x - 1, y - 2], [x - 11 * k, y - 1]], '#e0364f'); disc(ctx, x, y - 16 * k, 5.6 * k, 5.4 * k, '#b9d6ee'); disc(ctx, x - .6, y - 16.6 * k, 4.8 * k, 4.6 * k, '#f4fbff'); if (star) slabOf(x - 5 * k, y - 23 * k, 10 * k, 4 * k, '#ffd86b'); if (face) { slabOf(x + face * 1.2 - 2.4, y - 18 * k, 1.4, 1.6, '#1c2030'); slabOf(x + face * 1.2 + 1.2, y - 18 * k, 1.4, 1.6, '#1c2030'); poly(ctx, [[x + face * 1.5, y - 16.4 * k], [x + face * 1.5, y - 14.8 * k], [x + face * 6.5, y - 15.4 * k]], '#ff9a3a'); } }); };
    snowman(X + 178, F - 8 - Math.abs(Math.sin(t * 3)) * 2, 1.1, Math.sin(t * .9) > 0 ? -1 : 1, true); for (let i = 0; i < 4; i++) { const x = X + 50 + i * 24, away = q.in && (p.dir > 0 ? x < mid(p) - 6 : x > mid(p) + 6); s.turn[i] = clamp((s.turn[i] || 0) + (away ? .06 : -.5), 0, 1); const face = s.turn[i] > .9 && q.in ? Math.sign(mid(p) - x) || 1 : 1, bob = q.in && s.turn[i] > .1 ? 0 : Math.max(0, Math.sin(t * 6 + i * 1.7)) * 1; snowman(x, F - bob, .82, face); }
  } },
  /* in the middle of nowhere, fully stocked */
  vending: { at: 112, use(q, p) { const s = q.s; if (s.busy > 0) return; if (Save.coins < 1) { Sound.play('deny'); return; } if (!SecretAccess.infinite) Save.coins--; s.busy = 1.5; Sound.play('coin'); }, tick(q, p, dt) { const s = q.s; if (s.drop) { s.drop.t += dt; if (s.drop.t > 3) s.drop = null; } if (!(s.busy > 0)) return; s.busy -= dt; if (s.busy > 0) { if (Math.random() < dt * 8) Sound.play('tick'); return; } s.n = (s.n || 0) + 1; const pick = s.n % 5 === 0 ? 'heart' : s.n === 3 && !quipsSeen().vend ? 'berry' : choice(['rock', 'rock', 'coins', 'sand']); Sound.play('thump'); s.drop = { what: pick, t: 0 };
      if (pick === 'heart') { if (p.hp < maxHealth()) p.hp++; Sound.play('heart'); } if (pick === 'berry') { quipsSeen().vend = 1; Save.items.speed++; Sound.play('star'); } if (pick === 'coins') { Save.coins += 3; G.coinsEarned += 3; } }, draw(q, X, F, t) {
    const s = q.s, x = X + 112, shake2 = s.busy > 0 ? Math.sin(t * 60) * .8 : 0; softGlow(x, F - 38, 50, '#ffe9b0', .45); lampAt(X + 44, F - 64, t);
    inPixels(x, F, -26, -70, 52, 72, 1, () => { const o = x + shake2; slabOf(o - 21, F - 66, 42, 66, '#c9483f', '#ee7a6a'); slabOf(o - 17, F - 60, 25, 38, '#1c2a3a'); slabOf(o - 16, F - 59, 23, 36, '#38546e'); for (let r = 0; r < 4; r++) { slabOf(o - 16, F - 51 + r * 9, 23, 1.4, '#cfd8e2'); for (let i = 0; i < 4; i++) slabOf(o - 15 + i * 5.6, F - 57 + r * 9, 4, 6, ['#ffcf4d', '#6fd46a', '#ff8fb4', '#8a8480', '#6ee7ff'][(i + r * 2) % 5]); } slabOf(o + 11, F - 56, 7, 9, '#2b2330'); slabOf(o + 12, F - 55, 5, 3, '#9dff8a'); slabOf(o + 12, F - 44, 5, 2, '#ffcf4d'); slabOf(o - 15, F - 17, 22, 9, '#1c1420'); });
    text(s.busy > 0 ? '. . .' : 'THANK YOU', x, F - 75, 5.5, '#ffe3a0', 'center'); const d = s.drop; if (d) { const y = F - 9 - Math.max(0, .18 - d.t) * 60, dx = x - 4 + Math.min(1, Math.max(0, d.t - .3) * 3) * -22, a = clamp((3 - d.t) / .4, 0, 1); ctx.save(); ctx.globalAlpha *= a; if (d.what === 'heart') drawHeart(dx - 4, y - 4, true); else if (d.what === 'coins') for (let i = 0; i < 3; i++) drawCoin(dx + i * 6, y, t + i); else if (d.what === 'berry') { disc(ctx, dx, y, 4, 4, '#ff9f1c'); disc(ctx, dx - 1, y - 1, 1.4, 1.2, '#ffe0a0'); slabOf(dx - .5, y - 6, 1.4, 3, '#4f9a44'); } else if (d.what === 'rock') { disc(ctx, dx, y + 1, 5, 4, '#6d6678'); disc(ctx, dx - 1, y, 3.4, 2.4, '#a29cae'); } else for (let i = 0; i < 9; i++) slabOf(dx - 6 + i * 1.6, y + 4 - (4 - Math.abs(i - 4)) * .9, 2, 2 + (4 - Math.abs(i - 4)) * .6, '#e6c27a'); if (d.t > .4 && d.t < 2.4) text({ rock: 'A rock', sand: 'Sand', coins: '+3', heart: '+1', berry: 'Speed Berry' }[d.what], dx, y - 17, 6.5, '#fff', 'center'); ctx.restore(); }
    if (!(s.busy > 0)) usePrompt(q, x + 34, F - 34);
  } },
  /* everybody needs somewhere to go */
  holiday: { tick(q, p, dt) { const s = q.s, near = Math.abs(mid(p) - (q.x0 * T + 116)) < 30; if (near && !s.said) { s.said = true; quip('Occupied.', () => [q.x0 * T + 122, ROOM_FLOOR * T - 26], 1.8); } }, draw(q, X, F, t) {
    const p = G.player, s = q.s, peek = q.in && Math.abs(mid(p) - X - 116) < 46; ctx.fillStyle = '#7fd4ea'; ctx.fillRect(X, F - 80, 224, 58); ctx.fillStyle = '#4fb4d8'; ctx.fillRect(X, F - 36, 224, 16); for (let i = 0; i < 14; i++) slabOf(X + (i * 23 + t * 5) % 224, F - 34 + (i % 3) * 4, 9, 1.4, '#c9f0fa'); disc(ctx, X + 40, F - 58, 10, 10, '#fff0b0'); ctx.fillStyle = '#f2dca0'; ctx.fillRect(X, F - 20, 224, 20); for (let i = 0; i < 30; i++) slabOf(X + hash2(i, 5) * 224, F - 18 + hash2(i, 6) * 15, 2, 1, '#dcbf7c'); text('(painted by hand)', X + 188, F - 9, 4.6, '#a88a52', 'center', false);
    inPixels(X, F, 84, -74, 70, 76, 1, () => { slabOf(X + 118, F - 62, 3, 60, '#e8e4dc'); for (let i = 0; i < 6; i++) poly(ctx, [[X + 119.5, F - 70], [X + 90 + i * 10, F - 50], [X + 100 + i * 10, F - 50]], i % 2 ? '#ffffff' : '#e0564a'); slabOf(X + 92, F - 7, 56, 3, '#c99455', '#e8c08a'); poly(ctx, [[X + 92, F - 7], [X + 96, F - 7], [X + 84, F - 22], [X + 81, F - 20]], '#c99455'); slabOf(X + 97, F - 4, 3, 5, '#8a6238'); slabOf(X + 142, F - 4, 3, 5, '#8a6238'); });
const by = Math.sin(t * 1.6) * .4, dip = peek ? 1.6 : 0, hx = X + 104.4, hy = F - 20 + by + dip; ctx.save(); ctx.beginPath(); ctx.rect(X + 80, F - 60, 90, 53); ctx.clip(); leaning(X + 118, F - 6, -.12, () => drawAnimal('camel', X + 118, F - 3 + by, 1.35, true, 0, 'free', false)); slabOf(hx, hy, 5, 3, '#1c1826'); slabOf(hx + 5, hy, 4, 1, '#1c1826'); slabOf(hx - 1, hy, 1, 2, '#1c1826'); slabOf(hx + 1, hy + .6, 1.4, 1, '#7a86b0'); ctx.restore();
    slabOf(X + 152, F - 13, 10, 11, '#8a6238', '#b98a55'); slabOf(X + 154, F - 22, 6, 9, '#ff9ac4'); slabOf(X + 154, F - 22, 6, 2, '#ffe0ee'); inkLine([[X + 158, F - 22], [X + 161, F - 29]], 1, '#ffffff'); slabOf(X + 66, F - 11, 15, 9, '#5a4a78', '#8a78b0'); disc(ctx, X + 70, F - 6, 2.4, 2.4, '#2a2238'); disc(ctx, X + 77, F - 6, 2.4, 2.4, '#2a2238'); for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; text(i % 2 ? '\u266a' : '\u266b', X + 74 + Math.sin(k * 6 + i) * 5, F - 18 - k * 22, 7, 'rgba(255,255,255,' + Math.sin(k * Math.PI) * .9 + ')', 'center', false); }
  } }
};
Sound.choirNote = function (f) { if (!this.ac || this.ac.state !== 'running') return; const t = this.ac.currentTime + .01, h = this.hallOf('world', 2.6, this.sfxGain, 1); this.voice(f, t, .5, VOICES.choir, .10, this.sfxGain); this.voice(f * 2, t, .4, VOICES.musicbox, .12, h); };
function updatePlay__secretRoom(previous, dt) { previous(dt); if (G.screen === 'play' && !G.paused && !G.cine && G.player && !(G.hitStop > 0) && !G.dying) tickRoom(dt); }
