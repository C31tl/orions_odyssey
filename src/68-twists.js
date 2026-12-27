/* =====================================================================
   68  TWISTS OF THE DAY  -  each one bends a rule of the game. They come
   out of a bag, so none returns until every other has had its day.
   ===================================================================== */
TWISTS.push(
  { id: 'moon', name: 'Moon Boots', say: 'Everybody weighs next to nothing. Jump high, come down slowly.', icon: () => 'rabbit' },
  { id: 'wind', name: 'Gusty Day', say: 'Great gusts roll through, first one way, then the other. Watch the leaves and lean into it.', icon: () => 'bird' },
  { id: 'mirror', name: 'Mirror World', say: 'The whole kingdom is back to front. Home is on the right and adventure is on the left.', icon: () => null },
  { id: 'twin', name: 'Shadow Twin', say: 'Something walks in your footsteps. Don\u2019t turn back into it.', icon: () => null },
  { id: 'hot', name: 'Hot Feet', say: 'The ground heats up under anyone who stands still. Keep moving, or keep hopping.', icon: () => 'scorpion' },
  { id: 'dark', name: 'Lantern Light', say: 'Somebody put out the sun. All you have is a lantern.', icon: () => null },
  { id: 'tide', name: 'The Rising Shadow', say: 'A wall of shadow follows from behind. It never hurries, and it never stops.', icon: () => null },
  { id: 'rain', name: 'Raining Coins', say: 'Coins are falling from the sky. Catch them before they roll away.', icon: () => 'squirrel' },
  { id: 'pal', name: 'Juniper Comes Too', say: 'For one day, Juniper runs beside you and fetches every coin she sees.', icon: () => null },
  { id: 'snow', name: 'Snow Day', say: 'It snowed everywhere last night, even in the desert. Every path is slippery.', icon: () => 'penguin' },
  { id: 'stars', name: 'Starfall', say: 'Stars are falling. Step out of the rings, then go back for what they leave behind.', icon: () => null },
  { id: 'statues', name: 'Statues', say: 'When you stand still, everything stands still. The clock too.', icon: b => ['lynx', 'lion', 'wolf', 'polarbear', 'camel'][b] },
  { id: 'umbrella', name: 'Umbrella Day', say: 'Orion brought an umbrella. Hold jump on the way down to float.', icon: () => null },
  { id: 'double', name: 'Seeing Double', say: 'Every animal has brought a friend.', icon: b => ['rabbit', 'cheetah', 'monkey', 'penguin', 'snake'][b] },
  { id: 'close', name: 'Nose to the Ground', say: 'You can only see what is right in front of you. Listen, look and go gently.', icon: () => 'armadillo' }
);
const twistById = id => TWISTS.findIndex(q => q.id === id);
/* the bag: everything once, in an order of its own, before anything comes round again */
function drawTwist(h) {
  const all = TWISTS.map(q => q.id); let bag = (Save.twistBag || []).filter(id => all.includes(id)); const last = Save.twistLast || [];
  if (!bag.length) bag = all; const rested = bag.filter(id => !last.includes(id)), pick = rested.length ? rested : bag, id = pick[h % pick.length];
  Save.twistBag = bag.filter(q => q !== id); Save.twistLast = [...last, id].slice(-10); return twistById(id);
}
const TWIST_PACE = { tide: .95, dark: 1.2, close: 1.2, wind: 1.1, twin: 1.1, snow: 1.1, stars: 1.1, moon: 1.05, double: 1.1 };
const mirrored = () => twistNow('mirror') && G.screen === 'play' && !G.cine;
const twistState = () => G.level.tw || (G.level.tw = { t: 0, coins: [], marks: [], path: [], next: 1.5, dir: 1 });
const twistIdle = () => !!(G.cine || G.paused || G.confirmLeave || G.warp || G.dying || G.finishTimer > 0 || arenaShot());

function floorUnder(x, y) { const tx = Math.floor(x / T); for (let ty = Math.max(0, Math.floor(y / T)); ty < ROWS; ty++) { const c = tileAt(tx, ty); if (isSolidTile(c)) return ty * T; } return null; }

function updatePlay__twists(previous, dt) {
  const id = G.daily && G.daily.twist, p = G.player; if (!id || !p || !G.level || twistIdle()) return previous(dt);
  const S = twistState(), still = p.onGround && !p.inWater && Math.abs(p.vx) < 12;
  if (id === 'statues') { const quiet = !Object.values(Keys.down).some(Boolean) && !Object.keys(Keys.hit).length && !Mouse.click; S.frozen = approach(S.frozen || 0, still && quiet ? 1 : 0, dt * 6); if (still && quiet && S.frozen > .3) { p.vx = 0; updateEffects(dt * .1); return; } }
  const vx0 = p.vx, level = G.level; previous(dt); if (G.level !== level || G.screen !== 'play' || G.player !== p || p.oops) return; S.t += dt;
  const loose = !p.onGround && !p.inWater && !p.climbing && !(p.dashTime > 0) && !p.diving, dir = (Keys.is('right') ? 1 : 0) - (Keys.is('left') ? 1 : 0), cx = p.x + p.w / 2, foot = p.y + p.h;
  if (id === 'moon' && loose) p.vy -= GRAV * .38 * dt;
  if (id === 'umbrella') { S.up = !p.form && loose && p.vy > 0 && (Keys.is('jump') || Keys.is('jumpAlt')); if (S.up && p.vy > 62) p.vy = approach(p.vy, 62, 1500 * dt); }
  if (id === 'snow' && p.onGround && !p.inWater && !p.climbing && !(p.dashTime > 0)) { if (!dir && Math.abs(vx0) > 8) p.vx = approach(vx0, 0, 105 * dt); else if (dir && vx0 * dir < -8) p.vx = approach(vx0, 0, 300 * dt); }
  if (id === 'wind') { const k = S.t % 6.5; if (k < dt) S.dir = -S.dir; S.gust = clamp((k - 3.2) / .8, 0, 1) * clamp((6.4 - k) / .5, 0, 1); if (S.gust > 0 && !p.climbing && !p.inWater) p.vx += S.dir * S.gust * (p.onGround ? 120 : 210) * dt; }
  if (id === 'hot') { S.heat = still && !p.climbing ? (S.heat || 0) + dt : Math.max(0, (S.heat || 0) - dt * 4); if (S.heat > 2.6) { S.heat = 0; p.hurt(p.x - 1); p.vy = -240; burst(cx, foot, '#ff8a3a', 16, 120); } }
  if (id === 'twin') twistTwin(S, p, dt); if (id === 'tide' && !G.boss) twistTide(S, p, dt); if (id === 'pal') twistPal(S, p, dt);
  if (id === 'rain' || id === 'stars') twistSky(id, S, p, dt);
}
function twistTwin(S, p, dt) {                            // it keeps a hundred and fifty steps behind, on the very path you took
  const q = S.path, l = q[q.length - 1]; S.gone = Math.max(0, (S.gone || 0) - dt); if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 5) q.push({ x: p.x, y: p.y, dir: p.dir, air: !p.onGround }); if (q.length > 34) q.shift();
  if (S.gone > 0 || q.length < 34) return; const g = q[0]; if (Math.abs(g.x - p.x) < 11 && Math.abs(g.y - p.y) < 18 && !(p.inv > 0)) { p.hurt(g.x); S.path = []; S.gone = 1; burst(g.x + 6, g.y + 10, '#a04be0', 24, 140); }
}
function twistTide(S, p, dt) { if (S.x === undefined) S.x = p.x - 330; S.x = Math.max(S.x + 36 * dt, p.x - 400); if (p.x + p.w < S.x + 6) { p.hurt(S.x - 20); S.x = p.x - 190; } }
function twistPal(S, p, dt) {
  const j = S.pal || (S.pal = { x: p.x - 30, y: p.y + p.h, dir: 1, run: 0, trail: [] }); j.trail.push([p.x - p.dir * 20, p.y + p.h]); if (j.trail.length > 16) j.trail.shift();
  let c = null, best = 150; for (const it of G.items) if (it.kind === 'coin') { const d = Math.hypot(it.x - p.x, it.y - p.y); if (d < best) { best = d; c = it; } }
  const [gx, gy] = c ? [c.x, c.y + 7] : j.trail[0], dx = gx - j.x, dy = gy - j.y, d = Math.hypot(dx, dy), sp = Math.min(d, (c ? 330 : 90 + d * 5) * dt); if (d > 1) { j.x += dx / d * sp; j.y += dy / d * sp; } j.run = approach(j.run, sp / dt > 30 ? 1 : 0, dt * 8); if (Math.abs(dx) > 3) j.dir = Math.sign(dx);
  if (c && d < 9) { c.x = p.x + p.w / 2; c.y = p.y + p.h / 2; } if (d > 420) { j.x = p.x; j.y = p.y + p.h; }
}
function twistSky(id, S, p, dt) {
  const cx = p.x + p.w / 2; S.next -= dt;
  const open = x => { const tx = Math.floor(x / T); for (let ty = 0; ty < Math.floor(p.y / T); ty++) if (isSolidTile(tileAt(tx, ty))) return false; return true; };
  if (S.next <= 0) {
    if (id === 'rain') { S.next = .42; const x = cx + rand(-150, 190); if (open(x) && (S.got || 0) < 150) S.coins.push({ x, y: Math.max(8, p.y - 170), vy: 60, t: rand(0, 2), down: 0 }); }
    else { S.next = 1.7; const x = cx + p.vx * .7 + rand(-46, 46), y = floorUnder(x, p.y); if (y && open(x)) { S.marks.push({ x, y, t: 0 }); Sound.play('warn'); } }
  }
  for (const m of S.marks) { m.t += dt; if (m.t >= 1.15 && !m.hit) { m.hit = true; Sound.play('slam'); shake(5); burst(m.x, m.y - 4, '#ffe9a0', 26, 180); if (Math.abs(cx - m.x) < 19 && Math.abs(p.y + p.h - m.y) < 34) p.hurt(m.x); for (const d of [-9, 0, 9]) S.coins.push({ x: m.x + d, y: m.y - 14, vy: -120 - Math.abs(d) * 3, t: 0, down: 0 }); } } S.marks = S.marks.filter(m => m.t < 1.6);
  for (const c of S.coins) { c.t += dt; if (!c.down) { c.vy = Math.min(c.vy + 160 * dt, id === 'rain' ? 125 : 260); c.y += c.vy * dt; if (c.vy > 0 && isSolidTile(tileAt(Math.floor(c.x / T), Math.floor((c.y + 6) / T)))) { c.down = .01; c.y = Math.floor((c.y + 6) / T) * T - 7; } } else c.down += dt;
    if (Math.abs(c.x - cx) < p.w / 2 + 9 && Math.abs(c.y - p.y - p.h / 2) < p.h / 2 + 9) { c.gone = true; S.got = (S.got || 0) + 1; Save.coins++; G.coinsEarned++; Sound.play('coin'); burst(c.x, c.y, '#ffe45c', 7); } } S.coins = S.coins.filter(c => !c.gone && c.down < 4 && c.y < ROWS * T);
}
function loadStage__twists(previous, s, ...args) {
  previous(s, ...args); if (!twistNow('double') || !G.level) return;
  for (const e of G.enemies.slice()) { if (e.shrine || e.dead || G.enemies.length > 60) continue; const at = [26, -26, 40].find(d => { const tx = Math.floor((e.x + d + 7) / T), ty = Math.floor((e.y + e.h / 2) / T); return tx > 2 && tx < G.level.w - 3 && !isSolidTile(tileAt(tx, ty)) && (e.a.ai === 'flyer' || isSolidTile(tileAt(tx, Math.floor((e.y + e.h + 3) / T)))); }); if (at) G.enemies.push(new Enemy(e.kind, e.x + at, e.y + e.h)); }
}

/* ---------- what it looks like ---------- */
const shadeCopies = new WeakMap(); function shadeCopy(spr) { if (shadeCopies.has(spr)) return shadeCopies.get(spr); const c = newCanvas(spr.width, spr.height), g = c.getContext('2d'); g.drawImage(spr, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38,8,64,.86)'; g.fillRect(0, 0, c.width, c.height); for (const [x, y] of eyesOf(spr)) { g.fillStyle = '#ff5cf0'; g.fillRect(x, y, 1, 2); } shadeCopies.set(spr, c); return c; }
function drawUmbrella(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2.4) * .06); inkBox(-.8, -10, 1.6, 17, '#6b4a2c'); for (let i = 0; i < 6; i++) { const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6; ctx.fillStyle = i % 2 ? '#fff2d8' : '#e0364f'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(Math.cos(a0) * 12, -23, Math.cos(a0) * 17, -9); ctx.quadraticCurveTo((Math.cos(a0) + Math.cos(a1)) * 8.5, -12, Math.cos(a1) * 17, -9); ctx.quadraticCurveTo(Math.cos(a1) * 12, -23, 0, -22); ctx.fill(); } inkBox(-1, -25, 2, 4, '#6b4a2c'); ctx.restore(); }
let lampCanvas = null;
function drawEffects__twists(previous) {
  previous(); const id = G.daily && G.daily.twist, p = G.player; if (!id || !p || !G.level) return; const S = twistState(), t = G.time, cam = G.cam, w = VW / camZoom, h = VH / camZoom, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (id === 'umbrella' && S.up) drawUmbrella(cx + p.dir * 2, p.y + 2, 1, t);
  if (id === 'hot' && S.heat > .5) { const k = clamp((S.heat - .5) / 2.1, 0, 1), f = p.y + p.h; ctx.globalCompositeOperation = 'lighter'; softGlow(cx, f, 14 + k * 22, '#ff6a1a', .25 + k * .6); ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 3 + k * 5; i++) { const u = (t * 2 + i * .37) % 1; disc(ctx, cx + (hash2(i, 4) - .5) * 26, f - u * 16 * k, 2.4 * (1 - u), 4 * (1 - u) + 1, i % 2 ? '#ffb347' : '#ff5a1f'); } }
  if (id === 'twin' && !(S.gone > 0) && S.path.length > 33) { const g = S.path[0], moving = Math.hypot(p.vx, p.vy) > 20; softGlow(g.x + p.w / 2, g.y + 12, 26, '#8a2be0', .4); drawSprite(shadeCopy(orionSprites[g.air ? 'jump' : moving ? walkPose(t * 12) : 'idle']), g.x + p.w / 2, g.y + p.h, 1, g.dir < 0); for (let i = 0; i < 5; i++) { const u = (t * 1.2 + i / 5) % 1; ctx.fillStyle = 'rgba(190,90,255,' + (1 - u) + ')'; ctx.fillRect(g.x + hash2(i, 2) * 14, g.y + 12 - u * 22, 2, 2); } }
  if (id === 'pal' && S.pal) { const j = S.pal; drawJuniper(j.x, j.y, 1.1, j.dir < 0, t, 'free', j.run > .3); }
  if (id === 'rain' || id === 'stars') {
    for (const c of S.coins) if (c.down < 3 || Math.floor(c.down * 9) % 2) drawCoin(c.x, c.y, c.t * 1.4);
    for (const m of S.marks) { const k = clamp(m.t / 1.15, 0, 1); if (m.hit) { softGlow(m.x, m.y - 6, 60 * (1.6 - m.t) * 2, '#ffe9a0', .8); continue; } ctx.strokeStyle = Math.floor(t * 12) % 2 ? '#ff5c74' : '#fff59a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(m.x, m.y - 1, 22 - k * 5, 6 - k, 0, 0, TAU); ctx.stroke(); disc(ctx, m.x, m.y - 1, 16 * k, 4 * k, 'rgba(255,92,116,.35)'); const y = m.y - (1 - k * k) * 300; ctx.globalCompositeOperation = 'lighter'; softGlow(m.x + (1 - k) * 70, y, 20, '#ffd98a', .8); ctx.strokeStyle = 'rgba(255,226,150,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.x + (1 - k) * 70, y); ctx.lineTo(m.x + (1 - k) * 70 + 16, y - 60); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; drawStar(m.x + (1 - k) * 70, y, 7, t * 6); }
  }
  if (id === 'tide' && S.x !== undefined && S.x > cam.x - 60) {
    const x0 = cam.x - 40; ctx.fillStyle = '#12041f'; ctx.fillRect(x0, cam.y - 10, Math.max(0, S.x - 26 - x0), h + 20);
    for (let i = 0; i < 15; i++) { const y = cam.y - 10 + i * (h + 30) / 14, r = 26 + Math.sin(t * 1.7 + i * 1.3) * 9; disc(ctx, S.x - 26 + Math.sin(t * 1.2 + i) * 5, y, r, r * .9, 'rgba(18,4,31,.92)'); disc(ctx, S.x - 20 + Math.sin(t * 1.2 + i) * 6, y + 3, r * .9, r * .7, 'rgba(88,26,140,.34)'); }
    for (let i = 0; i < 16; i++) { const u = (t * .6 + hash2(i, 3)) % 1; ctx.fillStyle = 'rgba(190,96,255,' + (1 - u) + ')'; ctx.fillRect(S.x - 8 + u * 34, cam.y + hash2(i, 5) * h, 2.4, 2.4); }
  }
  if (id === 'snow') { for (let i = 0; i < 70; i++) { const d = .5 + hash2(i, 3) * .9, x = cam.x + ((hash2(i, 1) * w - cam.x * d * .6 + Math.sin(t + i) * 9 + t * 9) % w + w) % w, y = cam.y + (hash2(i, 2) * h + t * (26 + d * 26)) % h; ctx.fillStyle = 'rgba(255,255,255,' + (.4 + d * .35) + ')'; ctx.fillRect(x, y, d * 2.1, d * 2.1); }
    const x0 = Math.floor(cam.x / T), y0 = Math.max(1, Math.floor(cam.y / T)); for (let tx = x0; tx < x0 + w / T + 2; tx++) for (let ty = y0; ty < y0 + h / T + 2 && ty < ROWS; ty++) if (isSolidTile(tileAt(tx, ty)) && tileAt(tx, ty - 1) === ' ') { const X = tx * T, Y = ty * T; ctx.fillStyle = '#f4faff'; ctx.fillRect(X, Y - 2, T, 5 + (hash2(tx, 7) * 3 | 0)); ctx.fillStyle = '#c4dcf2'; ctx.fillRect(X, Y + 3 + (hash2(tx, 7) * 3 | 0), T, 1); } }
  if (id === 'wind') { const g = S.gust || 0, soon = S.t % 6.5 > 2.4, a = Math.max(g, soon ? .3 : .08); for (let i = 0; i < 34; i++) { const v = 90 + g * 520 + hash2(i, 4) * 90, x = cam.x + ((hash2(i, 1) * w + S.dir * t * v) % w + w) % w, y = cam.y + hash2(i, 2) * h + Math.sin(t * 2 + i) * 6; if (i % 4 === 0) { ctx.save(); ctx.globalAlpha *= clamp(a * 1.6, 0, 1); ctx.translate(x, y); ctx.rotate(t * 5 + i); poly(ctx, [[-4, 0], [0, -2.2], [4, 0], [0, 2.2]], ['#d98a3a', '#8fbf4a', '#e8c85a'][i % 3]); ctx.restore(); } else { ctx.fillStyle = 'rgba(255,255,255,' + a * .6 + ')'; ctx.fillRect(x, y, 8 + g * 34, 1); } } }
  if (id === 'statues' && S.frozen > 0) { ctx.fillStyle = 'rgba(130,160,210,' + .2 * S.frozen + ')'; ctx.fillRect(cam.x - 10, cam.y - 10, w + 20, h + 20); }
  if (id === 'dark') {
    const q = 3, W1 = Math.ceil(w / q) + 8, H1 = Math.ceil(h / q) + 8; if (!lampCanvas || lampCanvas.width !== W1 || lampCanvas.height !== H1) lampCanvas = newCanvas(W1, H1); const g = lampCanvas.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W1, H1); g.fillStyle = 'rgba(7,5,20,.955)'; g.fillRect(0, 0, W1, H1); g.globalCompositeOperation = 'destination-out';
    const lamp = (x, y, r, a) => { const X = (x - cam.x) / q + 4, Y = (y - cam.y) / q + 4, R = r / q; if (X < -R || X > W1 + R) return; const m = g.createRadialGradient(X, Y, 0, X, Y, R); m.addColorStop(0, 'rgba(0,0,0,' + a + ')'); m.addColorStop(.55, 'rgba(0,0,0,' + a * .8 + ')'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(X - R, Y - R, R * 2, R * 2); };
    lamp(cx, cy, 118 + Math.sin(t * 7) * 2, 1); for (const it of G.items) lamp(it.x, it.y, 20, .8); for (const c of G.checkpoints) lamp(c.x + 6, SURFACE * T - 26, 58, .9); if (G.portal) lamp(G.portal.x + 16, G.portal.y + 20, 70, 1); if (G.boss && !G.boss.gone) lamp(G.boss.x + G.boss.w / 2, G.boss.y + G.boss.h / 2, 110, 1); for (const s of G.shrines) lamp(s.x + 8, SURFACE * T - 16, 44, .8); for (const s of G.shots) lamp(s.x, s.y, 24, .9);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(lampCanvas, cam.x - 4 * q, cam.y - 4 * q, W1 * q, H1 * q); ctx.restore();
  }
}

/* ---------- today's twist, pictured on the Daily page ---------- */
function twistPicture(id, x, g, t, who) {
  const o = (dx, dy, s, f) => orion(x + dx, g + dy, s || 1.6, f);
  switch (id) {
    case 'moon': o(48, -20 - Math.abs(Math.sin(t * 1.3)) * 22, 1.6); drawAnimal('rabbit', x + 112, g - Math.abs(Math.sin(t * 1.1 + 1)) * 34, 2.2, true, t, 'free', false); return;
    case 'wind': for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + (hash2(i, 1) * 160 + t * 150) % 160, g - 10 - hash2(i, 2) * 64, 18, 1.4); } ctx.save(); ctx.translate(x + 40, g); ctx.rotate(.16); orion(0, 0, 1.6); ctx.restore(); drawAnimal('bird', x + 112, g - 34 + Math.sin(t * 3) * 6, 2, true, t, 'free', true); return;
    case 'mirror': o(48, 0); ctx.save(); ctx.globalAlpha *= .75; o(112, 0, 1.6, true); ctx.restore(); ctx.fillStyle = 'rgba(210,240,255,.7)'; ctx.fillRect(x + 79, g - 74, 2.5, 76); return;
    case 'twin': o(100, 0); softGlow(x + 48, g - 20, 34, '#8a2be0', .5); drawSprite(shadeCopy(orionSprites.idle), x + 48, g, 1.6, false); return;
    case 'hot': o(80, -Math.abs(Math.sin(t * 5)) * 16); softGlow(x + 80, g, 34, '#ff6a1a', .8); for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i * .21) % 1; disc(ctx, x + 58 + i * 5.5, g - u * 14, 3 * (1 - u), 6 * (1 - u), i % 2 ? '#ffb347' : '#ff5a1f'); } return;
    case 'dark': { ctx.save(); ctx.beginPath(); ctx.rect(x - 20, g - 110, 210, 140); ctx.arc(x + 60, g - 18, 40, 0, TAU, true); ctx.fillStyle = 'rgba(7,5,20,.9)'; ctx.fill('evenodd'); ctx.restore(); o(56, 0); for (const i of [0, 1, 2]) { softGlow(x + 108 + i * 15, g - 26, 10, '#ffd23f', .7); drawCoin(x + 108 + i * 15, g - 26, t + i * .3); } return; }
    case 'tide': for (let i = 0; i < 7; i++) disc(ctx, x + 6 + Math.sin(t + i) * 5, g - i * 14, 30, 16, '#1a0630'); for (let i = 0; i < 8; i++) { const u = (t * .7 + i / 8) % 1; ctx.fillStyle = 'rgba(190,96,255,' + (1 - u) + ')'; ctx.fillRect(x + 30 + u * 30, g - 6 - hash2(i, 3) * 80, 3, 3); } drawSprite(orionSprites[walkPose(t * 12)], x + 104, g, 1.6, false); return;
    case 'rain': o(48, 0); drawAnimal('squirrel', x + 112, g, 2.2, true, t, 'free', false); for (let i = 0; i < 9; i++) drawCoin(x + 12 + i * 17, g - 84 + (t * 46 + i * 37) % 84, t + i * .2); return;
    case 'pal': drawSprite(orionSprites[walkPose(t * 11)], x + 98, g, 1.6, false); drawJuniper(x + 50, g, 1.9, false, t, 'free', true); return;
    case 'snow': o(48, 0); drawAnimal('penguin', x + 112, g, 2.2, true, t, 'free', false); ctx.fillStyle = '#f4faff'; ctx.fillRect(x - 10, g, 190, 5); for (let i = 0; i < 26; i++) ctx.fillRect(x + (hash2(i, 1) * 160 + Math.sin(t + i) * 6 + 160) % 160, g - 88 + (t * 24 + hash2(i, 2) * 90) % 90, 2, 2); return;
    case 'stars': o(46, 0); for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3) % 1, X = x + 84 + i * 26; ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(X, g, 11, 3, 0, 0, TAU); ctx.stroke(); drawStar(X + (1 - u) * 26, g - 6 - (1 - u) * 78, 6, t * 5); } return;
    case 'umbrella': { const y = -9 + Math.sin(t * 1.6) * 6; drawUmbrella(x + 82, g + y - 36, 1.5, t); drawSprite(orionSprites.jump, x + 78, g + y, 1.6, false); return; }
    case 'double': o(36, 0); drawAnimal(who, x + 88, g, 2.1, true, t, 'free', false); drawAnimal(who, x + 126, g, 2.1, true, t + .4, 'free', false); return;
    case 'close': orion(x + 62, g + 26, 4.4); drawAnimal('armadillo', x + 134, g + 8, 2.6, true, t, 'free', false); return;
    case 'statues': o(48, 0); ctx.save(); ctx.filter = 'grayscale(1) brightness(1.1)'; drawAnimal(who, x + 112, g, 2.4, true, 0, 'free', false); ctx.restore(); return;
  }
}
const OLD_TWISTS = ['rare', 'night', 'coins', 'heart', 'fast', 'golden'];
