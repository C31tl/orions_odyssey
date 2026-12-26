/* =====================================================================
   SPIRIT RELAYS  -  in the last three levels of every kingdom, stage two
   ends in a run where each animal beats one thing and hands you the next.
   ===================================================================== */

/* each leg starts with its animal at x = 2 and a couple of steps to get going */
const LEGS = {
  sky(v) {                                            // flap through the gaps, like threading needles
    const lows = [[2, 5, 3], [4, 1, 5, 2], [5, 2, 6, 1]][v], gap = isHard() ? 5 : 6, n = lows.length, len = 6 + n * 8;
    return [5 + len + 4, g => {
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
      [20, g => { tallWall(g, 7, 6); g.run(13, 1, 1, '^'); g.coins(16, 2, 2); }]][v];
  },
  dash(v) { const n = [12, 13, 13][v]; return [8 + n + 5, g => { g.pit(8, n); for (let h = 7; h <= 14; h++) g.run(9, h, n - 1, '#'); g.coins(11, 3, n - 6); }]; },
  leap(v) { const n = [8, 9, 9][v]; return [10 + n + 5, g => { g.pit(10, n); for (let h = 8; h <= 14; h++) g.run(11, h, n - 1, '#'); g.coins(12, 4, n - 4); }]; },
  ledge(v) { const h = [6, 7, 7][v]; return [20, g => { g.hill(9, 4, h); g.coins(10, h + 2, 3); }]; },
  spring(v) { return [18, g => { g.hill(9, 2, 7); if (v) g.run(11, 1, 2, '^'); g.coins(9, 9, 2); }]; },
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
   [['rabbit', 'burrow', 1], ['squirrel', 'target', 1], ['bird', 'sky', 1]],
   [['bird', 'sky', 2], ['rabbit', 'burrow', 2], ['lynx', 'spring', 1], ['squirrel', 'target', 0]]],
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

function addRelay(st, legs, hard) {
  st.skies = st.skies || [];
  legs.forEach(([animal, kind, v], i) => {
    const from = st.w, hint = i ? null : 'Spirit relay! Each animal gets you past one thing. Daze the next one and swap.';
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
  drawRings(t);
  for (const [a, b] of G.level.skies) for (let i = 0; i < 16; i++) {
    const w = (b - a) * T, k = (t * (.10 + hash2(i, 3) * .08) + hash2(i, 1)) % 1, x = a * T + k * w, y = (SURFACE - 13 + hash2(i, 2) * 13) * T + Math.sin(t * 2 + i) * 5;
    if (isSolidTile(tileAt(Math.floor(x / T), Math.floor(y / T)))) continue;
    ctx.globalAlpha = Math.sin(k * Math.PI) * .7;
    ctx.fillStyle = '#eafcff'; ctx.fillRect(x, y, 14 + hash2(i, 5) * 12, 1.5); ctx.fillRect(x + 5, y + 3, 8, 1);
  }
  ctx.globalAlpha = 1;
}
