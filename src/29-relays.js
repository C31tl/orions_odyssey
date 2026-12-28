/* =====================================================================
   SPIRIT RELAYS  -  in the last three levels of every kingdom, stage two
   ends in a run where each animal beats one thing and hands you the next.
   ===================================================================== */

/* each leg starts with its animal at x = 2 and a couple of steps to get going */
const LEGS = {
  sky(v) {                                            // flap through the gaps, like threading needles
    const lows = [[2, 5, 3], [4, 1, 5, 2], [5, 2, 6, 1], [4], [3, 6], [6, 2, 4], [1, 5, 1], [3, 3, 6, 4]][v % 8], quick = lows.length < 2, gap = isHard() ? 5 : 6, n = lows.length, len = quick ? 11 : 6 + n * 8;
    return [5 + len + (quick ? 3 : 4), g => {
      g.pit(5, len);
      lows.forEach((low, i) => {
        const x = 10 + i * 8;
        for (let h = -3; h <= low; h++) g.run(x, h, 2, '#');
        for (let h = low + gap + 1; h <= 14; h++) g.run(x, h, 2, '#');
        g.put(x - 1, low + 3, '9');
        g.coins(x + 1, low + 3, 1);
      });
    }];
  },
  burrow(v) {                                         // under the wall, or under the wall and the thorns
    return [[17, g => { tallWall(g, 7, 5); g.coins(13, 2, 2); }],
      [21, g => { tallWall(g, 7, 2); g.run(9, 1, 2, '^'); tallWall(g, 11, 3); g.coins(16, 2, 3); }],
      [20, g => { tallWall(g, 7, 6); g.run(13, 1, 1, '^'); g.coins(16, 2, 2); }],
      [14, g => { tallWall(g, 6, 5); }],
      [27, g => { tallWall(g, 7, 4); g.coins(12, 1, 5); tallWall(g, 18, 4); g.coins(23, 2, 2); }],
      [22, g => { g.run(7, 1, 2, '^'); tallWall(g, 9, 3); g.run(12, 1, 2, '^'); g.coins(9, -9, 0); g.coins(17, 2, 3); }],
      [24, g => { tallWall(g, 7, 3); g.hill(10, 2, 1); tallWall(g, 12, 2); g.coins(17, 3, 4); }],
      [19, g => { tallWall(g, 7, 7); g.coins(16, 1, 2); }]][v % 8];
  },
  dash(v) { const n = [12, 13, 13][v]; return [8 + n + 5, g => { g.pit(8, n); for (let h = 7; h <= 14; h++) g.run(9, h, n - 1, '#'); g.coins(11, 3, n - 6); }]; },
  leap(v) { const n = [8, 9, 9][v]; return [10 + n + 5, g => { g.pit(10, n); for (let h = 8; h <= 14; h++) g.run(11, h, n - 1, '#'); g.coins(12, 4, n - 4); }]; },
  ledge(v) { const h = [6, 7, 7][v]; return [20, g => { g.hill(9, 4, h); g.coins(10, h + 2, 3); }]; },
  spring(v) { return v === 2 ? [14, g => { g.hill(8, 2, 9); g.coins(8, 11, 2); }] : [18, g => { g.hill(9, 2, 9); if (v) g.run(11, 1, 2, '^'); g.coins(9, 11, 2); }]; },      // nine high: only the lynx can clear it
  smash(v) { return [v ? 23 : 16, g => { for (const x of v ? [8, 14] : [8]) { tallWall(g, x, 3, 4); for (let h = 1; h <= 3; h++) g.run(x, h, 3, 'B'); } g.coins(v ? 18 : 12, 2, 3); }]; },
  squeeze(v) { const n = [6, 9, 11][v]; return [8 + n + 5, g => { tallWall(g, 8, n, 2); g.coins(9, 1, Math.min(5, n - 2)); }]; },
  target(v) { return [27, g => { g.plat(6, 3, 3); if (v) g.run(10, 1, 3, '^'); g.plat(13, 4, 3); g.put(14, 5, 'S'); switchDoor(g, 21, 3); g.coins(6, 5, 3); g.coins(24, 2, 2); }]; },
  grab(v) {                                           // leap at the far wall, hold on, climb over
    const n = [5, 6, 6][v], top = [8, 9, 11][v];
    return [8 + n + 9, g => { g.pit(8, n); for (let h = -3; h <= top; h++) g.run(8 + n, h, 3, '#'); g.coins(8 + n, top + 2, 3); g.coins(6 + n, 4, 1); }];
  },
  sand(v) { const n = [13, 16, 18][v]; return [6 + n + 5, g => { g.pool(6, n, 'q'); for (let h = 5; h <= 14; h++) g.run(8, h, n - 4, '#'); g.coins(9, 2, 4, 2); }]; }
};

const RELAYS = [
  [[['bird', 'sky', 0], ['rabbit', 'burrow', 0]],
   [['rabbit', 'burrow', 1], ['lynx', 'spring', 0], ['bird', 'sky', 1]],
   [['bird', 'sky', 3], ['rabbit', 'burrow', 3], ['lynx', 'spring', 2], ['rabbit', 'burrow', 7], ['bird', 'sky', 4], ['lynx', 'spring', 2], ['rabbit', 'burrow', 3], ['bird', 'sky', 3]]],
  [[['cheetah', 'dash', 0], ['giraffe', 'ledge', 0]],
   [['elephant', 'smash', 0], ['cheetah', 'dash', 1], ['giraffe', 'ledge', 1]],
   [['giraffe', 'ledge', 1], ['cheetah', 'dash', 2], ['elephant', 'smash', 1], ['cheetah', 'dash', 0]]],
  [[['hawk', 'sky', 0], ['monkey', 'grab', 0]],
   [['monkey', 'grab', 1], ['gorilla', 'smash', 1], ['wolf', 'leap', 0]],
   [['hawk', 'sky', 2], ['monkey', 'grab', 2], ['wolf', 'leap', 1], ['gorilla', 'smash', 0]]],
  [[['penguin', 'squeeze', 0], ['polarbear', 'smash', 0]],
   [['polarbear', 'smash', 1], ['penguin', 'squeeze', 1], ['seal', 'swim', 2]],
   [['seal', 'swim', 0], ['polarbear', 'smash', 0], ['penguin', 'squeeze', 2], ['seal', 'swim', 5]]],
  [[['camel', 'sand', 0], ['snake', 'squeeze', 0]],
   [['snake', 'squeeze', 1], ['scorpion', 'target', 0], ['camel', 'sand', 1]],
   /* the last kingdom: a friend from every land */
   [['bird', 'sky', 1], ['rabbit', 'burrow', 0], ['monkey', 'grab', 1], ['cheetah', 'dash', 1], ['camel', 'sand', 2], ['snake', 'squeeze', 0]]]
];

const relayFor = (b, l, s) => s === 1 && l >= 4 ? RELAYS[b][l - 4] : null;

function addRelay(st, legs, hard, only) {             // only: a single leg, used as an ordinary gate with a hint of its own
  st.skies = st.skies || []; if (!only) st.swift = [st.w, 0];
  legs.forEach(([animal, kind, v], i) => {
    const from = st.w, hint = only || (i ? null : 'Spirit relay! The animals are ready and waiting. Swap fast for extra coins.');
    if (kind === 'swim') { const c = gateChunk('swim', 700 + legs.length * 10 + v, animal, hard); appendChunk(st, c.rows, hint, c.ceiling, c.depth); }
    else {
      const [w, make] = LEGS[kind](v);
      appendChunk(st, piece(w, g => { make(g); g.put(2, 1, 'R'); if (G.biome.key === 'ice') g.put(4, 1, 'f'); }), hint, true);
    }
    st.shrines.push(animal);
    st.spans.push([from, st.w]);
    if (kind === 'sky') st.skies.push([from + 4, st.w - 3]);
    if (kind === 'target') for (let y = 0; y < ROWS; y++) for (let x = from; x < st.w; x++) if (st.grid[y][x] === 'S') st.switchRequirements[x + ',' + y] = animal;
  });
  if (!only) st.swift[1] = st.w;
}

/* open sky: a warm ring hangs before every gap, and flying through it rests tired wings */
const inOpenSky = p => !!(G.level && G.level.skies && G.level.skies.some(([a, b]) => p.x > a * T && p.x < b * T));

const SKY_FLAPS = 6;
const wingBeats = p => inOpenSky(p) ? Math.max(SKY_FLAPS, ANIMALS[p.form].flaps) : ANIMALS[p.form].flaps;

function skyRings() {                                      // read out of the map once, on arrival
  const L = G.level; if (L.rings) return L.rings;
  L.rings = [];
  for (const [a, b] of L.skies || []) for (let x = a - 4; x < b + 3; x++) for (let y = 0; y < ROWS; y++) if (L.grid[y] && L.grid[y][x] === '9') { L.grid[y][x] = ' '; L.rings.push({ x: x * T + 8, y: y * T + 8, lit: -9 }); }
  return L.rings;
}

function tickRings(p) {
  if (!G.level || !G.level.skies) return;
  for (const r of skyRings()) {
    if (Math.abs(mid(p) - r.x) > 11 || Math.abs(p.y + p.h / 2 - r.y) > 34 || G.time - r.lit < 1.5) continue;
    r.lit = G.time; p.flaps = 0; Sound.play('coin'); burst(r.x, r.y, '#ffe9a0', 10, 70);
  }
}

function drawRings(t) {
  for (const r of skyRings()) {
    const k = clamp((G.time - r.lit) / .5, 0, 1), s = 1 + (1 - k) * .3, pale = G.time - r.lit < 1.5 ? .35 : 1;
    ctx.globalAlpha = pale; softGlow(r.x, r.y, 26, '#ffe08a', .35);
    for (const [w, c] of [[3.4, '#b9791e'], [1.8, '#ffe08a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 * s, 25 * s + Math.sin(t * 3 + r.x), 0, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; ctx.fillStyle = 'rgba(255,240,190,' + (1 - u) + ')'; ctx.fillRect(r.x - 5 + i * 4, r.y + 22 - u * 44, 2, 3); }
    ctx.globalAlpha = 1;
  }
}

function drawOpenSky(t) {
  if (!G.level || !G.level.skies) return;
  drawFeathers(); drawRings(t); drawSkySigns();
  for (const [a, b] of G.level.skies) for (let i = 0; i < 16; i++) {
    const w = (b - a) * T, k = (t * (.10 + hash2(i, 3) * .08) + hash2(i, 1)) % 1, x = a * T + k * w, y = (SURFACE - 13 + hash2(i, 2) * 13) * T + Math.sin(t * 2 + i) * 5;
    if (isSolidTile(tileAt(Math.floor(x / T), Math.floor(y / T)))) continue;
    ctx.globalAlpha = Math.sin(k * Math.PI) * .7;
    ctx.fillStyle = '#eafcff'; ctx.fillRect(x, y, 14 + hash2(i, 5) * 12, 1.5); ctx.fillRect(x + 5, y + 3, 8, 1);
  }
  ctx.globalAlpha = 1;
}

/* ---------- in a relay nobody has to be caught: each animal stands dazed and waiting, and quick swaps pay ---------- */
const inRelay = x => { const r = G.level && G.level.swift; return !!r && x > r[0] * T && x < r[1] * T; };
function Shrine_update__relay(previous, dt) {
  previous.call(this, dt); const e = this.enemy; if (!e || e.dead || !inRelay(this.x)) return;
  if (Math.abs(e.x - G.player.x) < 240) { if (e.state === 'active') { e.state = 'dazed'; e.paid = true; e.vx = 0; } e.daze = Math.max(e.daze, 3); } this.timer = Math.min(this.timer, .8);
}
const SWIFT = 7;
function Player_tryPossess__relay(previous) {
  const was = this.form; previous.call(this); if (this !== G.player || this.form === was || !this.form || !inRelay(this.x)) return;
  const L = G.level, quick = L.swapAt !== undefined && G.time - L.swapAt < SWIFT; L.swaps = quick ? (L.swaps || 1) + 1 : 1; L.swapAt = G.time; if (L.swaps < 2) return;
  const pay = Math.min(L.swaps, 8); Save.coins += pay; G.coinsEarned += pay; Sound.play('coin'); floatText(mid(this), this.y - 30, 'Quick swap x' + L.swaps + '  +' + pay, '#ffe45c');
}

/* ---------- six flaps, and you can see every one of them ---------- */
const FEATHER = ['...ww', '..wwb', '.wwbb', 'wwbb.', 'wbb..', 'b....']; let featherArt = null;
function drawFeathers() { if (!featherArt) featherArt = [rasterize(FEATHER, { w: '#ffffff', b: '#6fc3ff' }), rasterize(FEATHER, { w: '#5d6a88', b: '#44506c' }), rasterize(['.........ww...', '........ww....', 'w...w..ww.....', '.w.w..wwwww...', '..w...ww..ww..', '.w.w..ww..ww..', 'w...w.ww..ww..', '.......wwww...', '..............'], { w: '#fff6d8' })]; }
function drawFlapsLeft(p) {
  const sky = inOpenSky(p), n = p.form && ANIMALS[p.form].flaps ? wingBeats(p) : 0; if (!sky || !n || p.oops) return; drawFeathers();
  const left = Math.max(0, n - (p.flaps || 0)), x = Math.round(mid(p) - n * 3.5), y = Math.round(p.y - 20); ctx.fillStyle = 'rgba(16,18,44,.72)'; ctx.fillRect(x - 3, y - 2, n * 7 + 5, 10); ctx.fillStyle = left < 2 ? '#ff7a6a' : '#8fd6ff'; ctx.fillRect(x - 3, y + 8, n * 7 + 5, 1); ctx.save(); ctx.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) ctx.drawImage(featherArt[i < left ? 0 : 1], x + i * 7, y, 5, 6); ctx.restore();
}
function drawSkySigns() {                                  // a wooden sign with wings on it, where the steady wind begins
  for (const [a] of G.level.skies || []) { const x = (a - 2) * T, y = SURFACE * T; if (Math.abs(x - G.cam.x - W / 2) > W) continue; if (!featherArt) continue;
    inPixels(x, y, -4, -40, 50, 42, 1, () => { ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x + 18, y - 22, 4, 22); ctx.fillStyle = '#8a6238'; ctx.fillRect(x, y - 38, 40, 18); ctx.fillStyle = '#c89a62'; ctx.fillRect(x, y - 38, 40, 4); ctx.fillStyle = '#a57a4c'; ctx.fillRect(x + 1, y - 34, 38, 12); });
    ctx.save(); ctx.imageSmoothingEnabled = false; for (const d of [0, 1]) { ctx.save(); ctx.translate(x + 9, y - 27); if (d) ctx.scale(-1, 1); ctx.drawImage(featherArt[0], 0, -4, 7, 8); ctx.restore(); } ctx.imageSmoothingEnabled = false; ctx.drawImage(featherArt[2], x + 21, y - 33, 14, 9); ctx.restore(); }
}
