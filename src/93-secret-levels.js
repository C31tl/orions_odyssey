/* =====================================================================
   SECRET LEVELS  -  five doors under the ground, one to a kingdom. Each
   opens on a short level with a rule of its own, and a skin at the end.
   Falling out of one costs no life: you are back at the door.
   ===================================================================== */
OUTFITS.push(
  { id: 'cloud', name: 'Cloud Hopper', price: null, prize: true, vault: true, how: 'Somewhere under the Grasslands there is a door.', colors: { r: '#ffffff', t: '#7cc4f4', g: '#ffe45c', p: '#4f8fd0', k: '#e9f6ff', o: '#ffffff', 1: '#ffffff', 2: '#d5e8f8' },
    rows: { 0: '....111..11.....', 1: '..1111111111....', 2: '.11111111111111.', 3: '..122112211221..' } },
  { id: 'zebra', name: 'Zebra Stripes', price: null, prize: true, vault: true, how: 'Somewhere under the Savanna there is a door.', colors: { r: '#22222e', t: '#f4f1ea', g: '#22222e', p: '#2a2a38', k: '#14141c', o: '#22222e', 1: '#f4f1ea', 2: '#22222e' },
    rows: { 0: '...11..22..11...', 1: '...12.2121.21...', 2: '....21212121....', 3: '...1212121212...' } },
  { id: 'firefly', name: 'Firefly', price: null, prize: true, vault: true, how: 'Somewhere under the Forest there is a door.', colors: { r: '#8fdc3c', t: '#2c3a24', g: '#f4ff7a', p: '#1d2818', k: '#121a10', o: '#f4ff7a', 1: '#2c3a24', 2: '#f4ff7a' },
    rows: { 0: '...22......22...', 1: '....1......1....', 2: '.....111111.....', 3: '....11111111....' } },
  { id: 'aurora', name: 'Aurora', price: null, prize: true, vault: true, how: 'Somewhere under Antarctica there is a door.', colors: { r: '#7a5cff', t: '#2fd0b0', g: '#eafff8', p: '#23508a', k: '#183a68', o: '#c0a8ff', 1: '#a8fff0', 2: '#7a5cff' },
    rows: { 0: '....1...1...1...', 1: '....11.111.11...', 2: '....1211211211..', 3: '....11111111....' } },
  { id: 'pharaoh', name: 'Little Pharaoh', price: null, prize: true, vault: true, how: 'Somewhere under the Desert there is a door.', colors: { r: '#1f5fb8', t: '#f6ecd2', g: '#ffc93a', p: '#e6d3a4', k: '#ffc93a', o: '#ffc93a', 1: '#ffc93a', 2: '#1f5fb8', 3: '#e0364f' },
    rows: { 0: '.......33.......', 1: '....11211211....', 2: '...1211211211...', 3: '..121111111121..', 4: '..12........21..', 5: '..12........21..', 6: '..11........11..', 7: '..12........21..', 8: '..12........21..', 9: '..11........11..' } },
  { id: 'keeper', name: 'Secret Keeper', price: null, prize: true, keeper: true, how: 'Find all 20 secret rooms.', colors: { r: '#5a3f8a', t: '#c98a3a', g: '#ffe45c', p: '#4a3a2a', k: '#2a1e16', o: '#8a6ac0', 1: '#ffb52e', 2: '#e08a1c', 3: '#fffbe0', 4: '#8a5210' },
    rows: { 0: '......1111......', 1: '....11113311....', 2: '...1111133112...', 3: '..444444444444..' } }
);

const VAULTS = [
  { name: 'Cloud Road', say: 'Don\u2019t stand still up here.', skin: 'cloud', look: 3, build(g) {
    g.put(3, 1, 'P'); g.run(0, 0, 9, '='); [[12, 1, 3], [18, 2, 3], [24, 4, 3], [30, 3, 3]].forEach(([x, h, n]) => { g.run(x, h, n, '%'); g.run(x, h + 2, n, 'c'); });
    g.run(36, 3, 5, '='); g.put(39, 4, 'j'); g.run(43, 10, 4, '%'); g.run(43, 12, 4, 'c'); [[50, 8, 3], [56, 6, 3], [62, 7, 2], [67, 8, 2]].forEach(([x, h, n]) => { g.run(x, h, n, '%'); g.run(x, h + 2, n, 'c'); });
    g.run(72, 6, 5, '='); g.put(75, 7, 'j'); g.run(79, 13, 3, '%'); [[85, 11, 3], [91, 9, 3], [97, 7, 3], [103, 5, 2]].forEach(([x, h, n]) => { g.run(x, h, n, '%'); g.run(x, h + 2, n, 'c'); }); g.run(108, 3, 14, '='); g.put(116, 4, 'O'); return 122; } },
  { name: 'The Dust Behind', say: 'Run.', skin: 'zebra', look: 4, build(g) {
    g.land(0, 150); let x = 16; for (const [kind, n, h] of [['hill', 3, 1], ['pit', 3], ['hill', 3, 2], ['thorn', 2], ['pit', 3], ['steps', 9, 3], ['pit', 4], ['thorn', 2], ['hill', 2, 2], ['pit', 3], ['hill', 4, 1], ['thorn', 3], ['steps', 9, 3], ['pit', 4]]) {
      if (kind === 'hill') g.hill(x, n, h); if (kind === 'pit') g.pit(x, n); if (kind === 'thorn') g.run(x, 1, n, '^'); if (kind === 'steps') { g.hill(x, 3, 1); g.hill(x + 3, 3, 2); g.hill(x + 6, 3, 3); }
      g.run(x, kind === 'steps' ? 6 : (h || 0) + 4, Math.min(n, 4), 'c'); x += n + 5; } g.put(x + 8, 1, 'O'); return x + 16; } },
  { name: 'Lights Out', say: 'The fireflies know the way.', skin: 'firefly', look: 5, dark: true, build(g) {
    g.land(0, 8); let x = 11; for (const [h, n] of [[1, 3], [3, 3], [2, 2], [4, 3], [6, 3], [5, 2], [3, 2], [5, 3], [7, 2], [6, 2], [4, 3], [2, 2], [4, 2], [6, 3], [3, 3], [1, 3]]) { g.hill(x, n, h); g.put(x + Math.floor(n / 2), h + 2, 'c'); x += n + 3; } for (let i = 8; i < x; i++) g.spike(i); g.land(x, 14); g.put(x + 8, 1, 'O'); return x + 14; } },
  { name: 'Next to Nothing', say: 'You hardly weigh a thing in here.', skin: 'aurora', look: 3, light: .5, build(g) {
    g.land(0, 8); let x = 15; for (const [h, n, gap] of [[4, 3, 7], [8, 3, 6], [5, 3, 8], [8, 3, 6], [11, 3, 7], [7, 3, 7], [3, 3, 6], [7, 3, 7], [11, 3, 7], [8, 3, 7], [4, 3, 7]]) { g.hill(x, n, h); g.put(x + 1, h + 3, 'c'); g.run(x + n + 2, h + 5, 3, 'c'); x += n + gap; } for (let i = 8; i < x; i++) g.spike(i); g.land(x, 14); g.put(x + 8, 1, 'O'); return x + 14; } },
  { name: 'The Blinking Floor', say: 'It comes and goes.', skin: 'pharaoh', look: 4, place: 'tomb', build(g) {
    g.land(0, 8); let x = 8; const go = (list, h) => { for (const [ch, dh, n] of list) { h += dh; g.run(x + 1, h, n, ch); g.put(x + 1 + Math.floor(n / 2), h + 2, 'c'); x += n + 2; } return h; };
    const rest = h => { g.hill(x + 1, 4, h); x += 6; }; go([['1', 1, 4], ['2', 1, 4], ['1', 1, 4]], 0); rest(3); go([['2', 1, 3], ['1', 1, 3], ['2', 1, 3], ['1', 1, 3]], 3); rest(6); go([['1', -1, 3], ['2', -1, 3], ['1', 1, 3], ['2', 2, 3]], 6); rest(7); go([['2', -2, 3], ['1', -2, 3], ['2', -1, 3]], 7);
    for (let i = 8; i < x + 1; i++) g.spike(i); g.land(x + 1, 14); g.put(x + 9, 1, 'O'); return x + 15; } }
];

function vaultStage(v) {
  const W0 = 200, rows = Array.from({ length: ROWS }, () => Array(W0).fill(' ')), set = (x, y, ch) => { if (x >= 0 && x < W0 && y >= 0 && y < ROWS) rows[y][x] = ch; };      // h counts tiles up from the ground line; 0 is the ground itself
  const g = { put: (x, h, ch) => set(x, SURFACE - h, ch), run: (x, h, n, ch) => { for (let i = 0; i < n; i++) g.put(x + i, h, ch); }, land: (x, n) => { for (let i = 0; i < n; i++) for (let y = SURFACE; y < ROWS; y++) set(x + i, y, '#'); }, hill: (x, n, top) => { for (let i = 0; i < n; i++) for (let y = SURFACE - top; y < ROWS; y++) set(x + i, y, '#'); },
    pit: (x, n) => { for (let i = 0; i < n; i++) { set(x + i, SURFACE, ' '); set(x + i, SURFACE + 1, ' '); set(x + i, SURFACE + 2, '^'); } }, spike: x => { if (rows[SURFACE + 2][x] === ' ') { set(x, SURFACE + 2, '^'); for (let y = SURFACE + 3; y < ROWS; y++) set(x, y, '#'); } } };
  const w = v.build(g), st = { w, grid: rows.map(r => r.slice(0, w)), hints: [], shrines: [], switchRequirements: {}, gateBarriers: [], spans: [] }; if (v.place) st.places = [{ a: 0, b: w, kind: v.place }]; return st;
}
function buildStage__vault(previous, b, l, s) { return G.vault ? vaultStage(VAULTS[G.vault.i]) : previous(b, l, s); }

/* ---------- in and out ---------- */
function enterVault(i, q) {
  const p = G.player, v = VAULTS[i]; Sound.play('portal'); if (Fly.on) flyEnd();
  G.vault = { i, going: true, t: 0, back: { stage: G.stageIndex, x: (q.x0 + 7) * T, form: p.form, hp: p.hp, taken: G.taken, at: G.respawnAt, biome: G.biome, sky: TW, lit: G.checkpoints.map(k => k.lit), task: G.task } };
  G.biome = levelLook(G.biomeIndex, v.look); G.taken = new Set(); G.respawnAt = null; G.task = null; loadStage(G.stageIndex, null, maxHealth()); G.vault.going = false;
  TW = { kind: v.dark ? 'dark' : null, sky: v.dark ? 'none' : null, clock: 1e9, list: [], x0: G.player.x }; G.bannerText = v.name; G.bannerSub = v.say; G.banner = 3; G.vault.chase = -190; G.portal && (G.portal.vault = true);
}
function leaveVault(won) {
  const V = G.vault, b = V.back, v = VAULTS[V.i], fresh = won && !Save.skins[v.skin]; G.vault = null; G.biome = b.biome; G.taken = b.taken; loadStage(b.stage, b.form, Math.max(1, b.hp)); G.respawnAt = b.at; G.task = b.task; TW = b.sky; const p = G.player, q = roomNow();
  G.checkpoints.forEach((k, i) => { k.lit = !!b.lit[i]; }); if (q) q.found = -9; p.x = p.safeX = b.x; p.y = p.safeY = ROOM_FLOOR * T - p.h - .01; p.inv = 1; G.cam.x = clamp(p.x - VW / ZOOM / 2, 0, Math.max(0, G.level.w * T - VW / ZOOM)); G.cam.low = ROWS * T; G.cam.y = ROWS * T - VH / ZOOM; G.banner = 0;
  if (!won) { Sound.play('deny'); return; } Sound.play('win');
  if (fresh) { Save.skins[v.skin] = true; G.bannerText = OUTFITS.find(o => o.id === v.skin).name; G.bannerSub = 'A new outfit. It is waiting in your wardrobe.'; G.banner = 4; } else { Save.coins += 40; G.coinsEarned += 40; floatText(mid(p), p.y - 14, '+40', '#ffe45c'); } writeSave();
}
function usePortal__vault(previous) { if (G.vault) leaveVault(true); else previous(); }
function loseLife__vault(previous, ...a) { if (!G.vault) return previous(...a); G.vault.out = true; G.player.hp = 1; G.player.inv = 3; }
/* any other way into a stage (restart, quit, the dev menu) forgets the door */
function loadStage__vault(previous, ...a) { if (G.vault && !G.vault.going) { G.biome = G.vault.back.biome; G.vault = null; } previous(...a); }
function startLevel__vault(previous, ...a) { G.vault = null; previous(...a); }
function startUmbra__vault(previous) { G.vault = null; previous(); }
function startTutorial__vault(previous) { G.vault = null; previous(); }

function updatePlay__vault(previous, dt) {
  const V = G.vault, p0 = G.player; previous(dt); if (!V || G.vault !== V || G.screen !== 'play' || G.player !== p0 || G.paused || G.cine || G.confirmLeave) return; const v = VAULTS[V.i], p = p0;
  if (V.out) { leaveVault(false); return; } if (G.hitStop > 0 || p.oops) return; V.t += dt;
  if (V.i === 0) for (const key in G.tileState) { const st = G.tileState[key]; if (st.whole || st.ch !== '%') continue; for (const d of [-1, 1]) for (let x = st.tx; tileAt(x, st.ty) === '%'; x += d) G.tileState[tileKey(x, st.ty)] = Object.assign(G.tileState[tileKey(x, st.ty)] || {}, { t: st.t, ch: '%', tx: x, ty: st.ty, whole: true }); }      // a cloud goes all at once
  if (v.light && !p.onGround && !p.climbing) p.vy -= GRAV * v.light * dt;
  if (V.i === 1 && V.t > 1.6) {                               // the herd is quicker the further it is behind
    const run = Math.max(88, Math.min(170, (p.x - V.chase) * .55)); V.chase += run * dt; V.beat = (V.beat || 0) - dt; if (V.beat <= 0) { V.beat = .3; if (p.x - V.chase < 260) { Sound.play('thump'); shake(1.6); } }
    if (p.x < V.chase + 6 && !(p.inv > 0)) { p.hurt(V.chase - 20); V.chase = p.x - 150; }
  }
}

/* ---------- how they look ---------- */
function vaultCloud(x, y, w, t, shake2, sink, a) {
  ctx.save(); ctx.globalAlpha *= a; const X = x + shake2, n = Math.max(3, Math.round(w / 13)), y0 = y + sink; inPixels(X + w / 2, y0, -w / 2 - 12, -10, w + 24, 32, 1, () => {
    for (const [dy, c, k] of [[7, '#9cc4e6', 1], [4.4, '#cfe5f7', 1], [1.6, '#ffffff', .94]]) { for (let i = 0; i < n; i++) { const r = 8.6 + hash2(Math.round(x / 16) + i, 4) * 3; disc(ctx, X + (i + .5) * w / n, y0 + 5 + dy * .7, (w / n * .72 + 3) * k, r * k * .82, c); } } ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 1, y0, w + 2, 4); }, '#86aed4'); ctx.restore();
}
function drawTiles__vault(previous, t) {
  const V = G.vault; if (!V || V.i !== 0) return previous(t); const g = G.level.grid, back = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < G.level.w; x++) if (g[y][x] === '%' || g[y][x] === '=') { back.push([x, y, g[y][x]]); g[y][x] = ' '; } previous(t); for (const [x, y, c] of back) g[y][x] = c;
  for (const [x, y, c] of back) { if (g[y][x - 1] === c) continue; let n = 1; while (g[y][x + n] === c) n++; if ((x + n + 2) * T < G.cam.x || (x - 2) * T > G.cam.x + W) continue; const st = c === '%' ? G.tileState[tileKey(x, y)] : null, k = st ? st.t : 0, gone = k >= .55, again = clamp((k - 2.9) / .5, 0, 1);
    vaultCloud(x * T, y * T, n * T, t, gone ? 0 : Math.sin(t * 50) * k * 1.8, gone && !again ? (k - .55) * 26 : gone ? 0 : k * 3, gone ? Math.max(clamp(1 - (k - .55) * 2.6, 0, 1), again) : 1); }
}
/* so high up that there is nothing below but more of the same */
function drawBackground__vault(previous, b, camX, camY, t) {
  if (!G.vault || G.vault.i !== 0 || G.screen !== 'play') return previous(b, camX, camY, t); ctx.save(); const x0 = -OX, y0 = -OY, g = ctx.createLinearGradient(0, y0, 0, y0 + VH); g.addColorStop(0, '#2f86d8'); g.addColorStop(.55, '#8fd0f4'); g.addColorStop(1, '#e9f7ff'); ctx.fillStyle = g; ctx.fillRect(x0, y0, VW, VH);
  softGlow(x0 + VW * .76, y0 + 52, 130, '#fff6d0', .8); disc(ctx, x0 + VW * .76, y0 + 52, 19, 19, '#fffbe8'); const lift = (camY - 100) * -.12;
  for (const [n, sp, y, s, hi, lo] of [[5, .05, 92, .5, '#dff1fd', '#b9ddf5'], [5, .11, 150, .72, '#eff8ff', '#c5e2f6'], [6, .2, 205, 1.05, '#ffffff', '#cfe7f8']]) for (let i = 0; i < n; i++) { const gap = (VW + 220) / n, x = x0 - 110 + (((i * gap - camX * sp + t * sp * 26) % (VW + 220)) + VW + 220) % (VW + 220); littleCloud(x, y0 + VH - 270 + y + lift * sp * 5 + hash2(i, n) * 22, s, 1, hi, lo, i); }
  for (const [y, c, sp] of [[232, '#d3e9f8', .3], [248, '#f4fbff', .42]]) { ctx.fillStyle = c; ctx.fillRect(x0, y0 + VH - 270 + y, VW, 80); for (let i = -1; i < VW / 34 + 2; i++) { const o = (camX * sp) % 34, k = i + Math.floor(camX * sp / 34); ctx.beginPath(); ctx.ellipse(x0 + i * 34 - o, y0 + VH - 270 + y + 3, 21, 9 + hash2(k, y) * 8, 0, 0, TAU); ctx.fill(); } } ctx.restore();
}
function drawEffects__vault(previous) {
  previous(); const V = G.vault; if (!V || V.i !== 1 || V.t < .4) return; const x = V.chase, t = G.time, y0 = SURFACE * T; if (x < G.cam.x - 160) return;
  /* far dust first, then the herd in two ranks, then what their feet throw up */
  const puff = (i, a, spread, high, c, big = 1) => { const k = (t * (1.1 + hash2(i, 2) * .5) + hash2(i, 1)) % 1, r = 6 + k * 22 + hash2(i, 3) * 7; ctx.fillStyle = 'rgba(' + c + ',' + Math.sin(k * Math.PI) * a + ')'; ctx.beginPath(); ctx.arc(x - 6 - hash2(i, 4) * spread - k * 26, y0 - 4 * big - k * (12 + hash2(i, 5) * high) * big, r * big, 0, TAU); ctx.fill(); };
  const g = ctx.createLinearGradient(x - 230, 0, x - 60, 0); g.addColorStop(0, 'rgba(196,148,92,.96)'); g.addColorStop(1, 'rgba(196,148,92,0)'); ctx.fillStyle = g; ctx.fillRect(G.cam.x - 40, G.cam.y - 20, Math.max(0, x - 60 - G.cam.x + 40), H + 40); for (let i = 0; i < 22; i++) puff(i, .5, 150, 80, i % 3 ? '214,170,112' : '184,136,84');
  const run = (kind, back, s, ph, dim) => { const zx = x - back + Math.sin(t * 3 + ph) * 4, hop = Math.abs(Math.sin(t * 10 + ph)); if (zx < G.cam.x - 60) return; ctx.save(); ctx.globalAlpha *= dim; ctx.fillStyle = 'rgba(70,40,20,.35)'; ctx.beginPath(); ctx.ellipse(zx, y0, 15 * s, 2.4, 0, 0, TAU); ctx.fill(); leaning(zx, y0, .05 + Math.sin(t * 10 + ph) * .07, () => drawAnimal(kind, zx, y0 - hop * 7, s, false, t * 2.2 + ph, 'free', true)); ctx.restore(); };
  run('giraffe', 112, 1.75, 2, .75); run('elephant', 66, 1.9, 4, .8); run('cheetah', 90, 1.5, 1, .75); run('rhino', 24, 1.75, 0, 1); run('lion', 54, 1.55, 3, 1); run('elephant', 96, 2.1, 5, 1);
  for (let i = 30; i < 46; i++) puff(i, .6, 118, 14, '226,190,136', .42); for (let i = 0; i < 6; i++) { const k = (t * 1.7 + i / 6) % 1; ctx.fillStyle = 'rgba(120,74,36,' + (1 - k) + ')'; ctx.fillRect(Math.round(x + 4 + k * 26 + i * 2), Math.round(y0 - Math.sin(k * Math.PI) * (12 + i * 3)), 3, 3); }      // clods flung ahead of them
}
function drawDarkness__vault(previous, alpha) {
  if (!G.vault || !VAULTS[G.vault.i].dark) return previous(alpha); const c = darkCanvas = darkCanvas || document.createElement('canvas'), w = Math.ceil(VW), h = Math.ceil(VH); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const d = c.getContext('2d'), z = zoomNow(), p = G.player;
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h); d.fillStyle = 'rgba(3,2,12,.965)'; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out'; const flies = G.items.filter(it => it.kind === 'coin' && Math.abs(it.x - p.x) < W);
  const hole = (x, y, r) => { x = (x - G.cam.x) * z + OX; y = (y - G.cam.y) * z + OY; r *= z; const g = d.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); };
  hole(mid(p), p.y + p.h / 2, 58 + Math.sin(G.time * 5) * 2); for (const it of flies) hole(it.x, it.y + 14, 40 + Math.sin(G.time * 2.4 + it.x) * 5); if (G.portal) hole(G.portal.x + 16, G.portal.y + 24, 70); ctx.drawImage(c, -OX, -OY);
  ctx.save(); ctx.scale(z, z); ctx.translate(-G.cam.x, -G.cam.y); for (const it of flies) for (let i = 0; i < 3; i++) { const a = G.time * (1.1 + i * .3) + it.x + i * 2.1, x = it.x + Math.cos(a) * (9 + i * 4), y = it.y + 4 + Math.sin(a * 1.3) * (6 + i * 3), on = .5 + .5 * Math.sin(G.time * 3 + i * 2 + it.x); softGlow(x, y, 7, '#d8ff6a', on * .8); ctx.fillStyle = '#f4ffb0'; ctx.globalAlpha = .4 + on * .6; ctx.fillRect(x - .8, y - .8, 1.6, 1.6); ctx.globalAlpha = 1; } ctx.restore();
}
/* the firefly suit gives a little light of its own */
function Player_draw__firefly(previous, ...a) { if (this === G.player && !this.form && Save.outfit === 'firefly') softGlow(mid(this), this.y + 8, 26 + Math.sin(this.t * 3) * 2, '#d8ff6a', .5); else if (this === G.player && !this.form && Save.outfit === 'keeper') softGlow(mid(this) + this.dir * 5, this.y + 2, 17, '#fff0b0', .5); previous.apply(this, a); }

/* ---------- the doors ---------- */
const DOOR_LOOK = [['#8a93a8', '#b9c2d6', '#7cc4f4', '#ffffff'], ['#8a5a34', '#b07c4c', '#f0c26a', '#fff0c8'], ['#3f4a44', '#5f6e64', '#16241c', '#d8ff6a'], ['#4a78a8', '#86b4dc', '#2a3f88', '#a8fff0'], ['#a3834f', '#d0b078', '#3a2a5a', '#ffc93a']];
VAULTS.forEach((v, i) => {
  ROOM_ART['door' + i] = { spots: [112], press(q) { enterVault(i, q); }, draw(q, X, F, t) {
    const [stone, hi, deep, glow] = DOOR_LOOK[i], x = X + 112, got = !!Save.skins[v.skin]; softGlow(x, F - 30, 62, glow, .45 + Math.sin(t * 2) * .06); 
    inPixels(x, F, -34, -76, 68, 78, 1, () => { const arch = (w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, F); ctx.lineTo(x - w, F - h); ctx.arc(x, F - h, w, Math.PI, 0); ctx.lineTo(x + w, F); ctx.closePath(); ctx.fill(); }; arch(29, 41, stone); arch(26, 41, hi); arch(24, 41, stone); arch(19, 41, deep); for (let k = 0; k < 4; k++) for (const d of [-1, 1]) slabOf(x + d * 24.5 - 4.5, F - 9 - k * 10, 9, 1.2, shadeHex(stone, -34)); slabOf(x - 31, F - 4, 62, 4, hi, '#ffffff'); poly(ctx, [[x - 6, F - 72], [x + 6, F - 72], [x + 4, F - 59], [x - 4, F - 59]], hi); });
    ctx.save(); ctx.beginPath(); ctx.rect(x - 19, F - 42, 38, 38); ctx.arc(x, F - 41, 19, Math.PI, 0); ctx.clip();
    if (i === 0) for (let k = 0; k < 4; k++) { const cx = x - 34 + (t * (7 + k * 2) + k * 21) % 68; for (const [a, b, r] of [[-6, 1, 5], [0, -2, 7], [7, 1, 5]]) disc(ctx, cx + a, F - 12 - k * 12 + b, r, r * .7, '#ffffff'); }
    if (i === 1) for (let k = 0; k < 9; k++) { const p = (t * .7 + k / 9) % 1; disc(ctx, x + 24 - p * 52, F - 8 - hash2(k, 1) * 34, 4 + p * 7, 3 + p * 5, 'rgba(150,100,54,' + Math.sin(p * Math.PI) * .7 + ')'); }
    if (i === 2) for (let k = 0; k < 7; k++) { const a = .5 + .5 * Math.sin(t * 2.2 + k * 2); softGlow(x + Math.sin(t * .8 + k * 2.1) * 14, F - 24 + Math.cos(t * .7 + k * 1.7) * 18, 6, glow, a); disc(ctx, x + Math.sin(t * .8 + k * 2.1) * 14, F - 24 + Math.cos(t * .7 + k * 1.7) * 18, 1, 1, glow); }
    if (i === 3) for (let k = 0; k < 3; k++) { ctx.fillStyle = ['rgba(90,255,200,.4)', 'rgba(150,120,255,.4)', 'rgba(110,220,255,.35)'][k]; ctx.beginPath(); ctx.moveTo(x - 20, F - 4); for (let a = -20; a <= 20; a += 4) ctx.lineTo(x + a, F - 26 - k * 8 + Math.sin(a * .16 + t * 1.3 + k) * 7); ctx.lineTo(x + 20, F - 4); ctx.fill(); }
    if (i === 4) for (let k = 0; k < 6; k++) { const on = Math.floor(t * 1.1 + k) % 2; slabOf(x - 15 + k % 2 * 16, F - 14 - Math.floor(k / 2) * 13, 13, 4, on ? '#ffc93a' : '#5a4878'); }
    ctx.restore(); if (got) { softGlow(x, F - 66, 16, '#ffe45c', .6); drawStar(x, F - 66, 6, 0, GOLD_STAR); } spotPrompt(q, X, F - 60);
  } };
});
