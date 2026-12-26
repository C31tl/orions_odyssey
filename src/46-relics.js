/* =====================================================================
   RELICS  -  where the star relics hide, and the blue one a challenge pays.
   Two of a level's three lie off the road, a small detour away. The third is
   in a hollow that looks like solid ground until you step inside.
   ===================================================================== */

/* [width, builder, hollow]. hollow = [first x, last x, lowest h, highest h, the x where you get in] */
const NOOKS = {
  seen: [
    /* up a zigzag of ledges, higher than the road ever goes */
    [24, g => { g.plat(5, 3, 3); g.plat(10, 6, 3); g.plat(5, 9, 3); g.plat(11, 11, 3); g.put(12, 12, '*'); g.coins(5, 4, 3); g.coins(10, 7, 2); }],
    /* over the hill, then turn round and jump back */
    [24, g => { g.hill(11, 2, 2); g.hill(13, 5, 4); g.plat(6, 7, 3); g.put(7, 8, '*'); g.coins(14, 6, 3); }],
    /* on the roof: get up at the far end and come back across the thorns */
    [28, g => { g.run(8, 5, 11, '#'); g.put(12, 6, '^'); g.put(15, 6, '^'); g.put(9, 6, '*'); g.hill(21, 2, 2); g.coins(10, 2, 4); }],
    /* down a shaft in the middle of a crag */
    [28, g => { g.plat(5, 3, 3); g.hill(9, 11, 6); for (const x of [13, 14, 15]) for (let h = 1; h <= 6; h++) g.put(x, h, ' '); g.put(15, 3, '='); g.put(13, 1, '*'); g.coins(10, 7, 2); g.coins(17, 7, 2); }]
  ],
  hidden: [
    /* halfway up the far side of a crag, level with a small ledge */
    [27, g => { g.plat(4, 3, 3); g.hill(9, 9, 6); for (let x = 11; x <= 17; x++) for (const h of [3, 4]) g.put(x, h, ' '); g.plat(19, 2, 3); g.put(12, 3, '*'); g.coins(14, 3, 3); g.coins(11, 8, 5); }, [11, 17, 3, 4, 17]],
    /* inside a hill, from the side you have already passed */
    [26, g => { g.hill(7, 2, 2); g.hill(9, 9, 4); for (let x = 11; x <= 17; x++) for (const h of [1, 2]) g.put(x, h, ' '); g.put(12, 1, '*'); g.coins(14, 1, 3); g.coins(11, 6, 4); }, [11, 17, 1, 2, 17]],
    /* the cellar runs back the way you came */
    [24, g => { for (const x of [15, 16]) for (let h = 0; h >= -2; h--) g.put(x, h, ' '); for (let x = 7; x <= 14; x++) for (const h of [-1, -2]) g.put(x, h, ' '); g.put(8, -2, '*'); g.coins(10, -2, 3); }, [7, 14, -2, -1, 14]],
    /* a notch in a hilltop, with more to it than there seems */
    [27, g => { g.plat(4, 3, 3); g.hill(8, 11, 6); for (const x of [15, 16]) for (const h of [4, 5, 6]) g.put(x, h, ' '); for (let x = 10; x <= 14; x++) for (const h of [4, 5]) g.put(x, h, ' '); g.put(11, 4, '*'); g.coins(13, 4, 2); g.coins(9, 7, 3); }, [10, 14, 4, 5, 14]]
  ]
};
const hiddenStage = (b, l) => (b + l + 1) % 3;
function nookFor(b, l, s) { return s === hiddenStage(b, l) ? NOOKS.hidden[(b * 3 + l) % 4] : NOOKS.seen[b + l + s === 0 ? 0 : (b * 7 + l * 2 + s) % 4]; }
function addNook(st, b, l, s) {
  const [w, make, hollow] = nookFor(b, l, s), from = st.w; appendChunk(st, piece(w, make));
  if (hollow) (st.hollows = st.hollows || []).push({ x0: from + hollow[0], x1: from + hollow[1], y0: SURFACE - hollow[3], y1: SURFACE - hollow[2], door: from + hollow[4], in: hollow[4] === hollow[0] ? 1 : -1 });
}

/* ---------- a hollow: drawn as solid ground until he is in it ---------- */
const hollows = () => G.level && G.level.hollows || [];
const hollowCovers = (q, tx, ty) => tx >= q.x0 && tx <= q.x1 && ty >= q.y0 && ty <= q.y1 && (!q.found || (G.time - q.found) / .5 < Math.abs(tx - q.door) / (q.x1 - q.x0 + 1) + hash2(tx, ty) * .25);
const underCover = it => hollows().some(q => hollowCovers(q, Math.floor(it.x / T), Math.floor(it.y / T)));

function drawTiles__hollows(previous, t) {
  const swapped = []; for (const q of hollows()) if (!q.found || G.time - q.found < .7) for (let y = q.y0; y <= q.y1; y++) for (let x = q.x0; x <= q.x1; x++) if (hollowCovers(q, x, y)) { swapped.push([x, y, G.level.grid[y][x]]); G.level.grid[y][x] = '#'; }
  for (const q of hollows()) if (q.found) {                 // earth behind him too: it is a hole in a hill, not a window
    const c = groundLook(q.door), back = shadeHex(c.ground, -40); ctx.fillStyle = back; ctx.fillRect(q.x0 * T, q.y0 * T, (q.x1 - q.x0 + 1) * T, (q.y1 - q.y0 + 1) * T);
    for (let y = q.y0; y <= q.y1; y++) for (let x = q.x0; x <= q.x1; x++) { const r = hash2(x, y + 9); ctx.fillStyle = shadeHex(c.ground, r > .5 ? -52 : -30); ctx.fillRect(x * T + r * 10, y * T + 3 + r * 8, 4, 3); ctx.fillRect(x * T + (1 - r) * 11, y * T + 11 - r * 6, 3, 2); }
  }
  previous(t);
  for (const [x, y, ch] of swapped) G.level.grid[y][x] = ch;
  for (const q of hollows()) {
    if (q.found) {                                         // inside: the light stays at the door
      const g = ctx.createLinearGradient(q.door * T, 0, (q.door + q.in * (q.x1 - q.x0 + 1)) * T, 0); g.addColorStop(0, 'rgba(10,5,16,.10)'); g.addColorStop(1, 'rgba(10,5,16,.42)'); if (G.time - q.found > .5) { ctx.fillStyle = g; ctx.fillRect(q.x0 * T, q.y0 * T, (q.x1 - q.x0 + 1) * T, (q.y1 - q.y0 + 1) * T); } continue;
    }
    const x = (q.door + (q.in > 0 ? 0 : 1)) * T, y = (q.y1 + 1) * T, dark = shadeHex(groundLook(q.door).groundDark, -26);      // a crack in it, and now and then a glint
    ctx.fillStyle = dark; for (const [a, b, h] of [[1, 22, 5], [3, 17, 4], [2, 13, 4], [4, 8, 5]]) ctx.fillRect(x + q.in * a - (q.in < 0 ? 1.4 : 0), y - b, 1.4, h);
    for (let i = 0; i < 3; i++) { const k = (t * .55 + i * .37 + q.door) % 1.6; if (k < .7) fourPoint(x + q.in * (3 - k * 9), y - 9 - i * 5 - k * 7, 2.6 * Math.sin(k / .7 * Math.PI), '#ffe9a0'); }
  }
}
function tickHollows(p) {
  for (const q of hollows()) if (!q.found && p.x + p.w > q.x0 * T + 3 && p.x < (q.x1 + 1) * T - 3 && p.y + p.h > q.y0 * T + 2 && p.y < (q.y1 + 1) * T) {
    q.found = G.time; Sound.play('magic'); const c = groundLook(q.door); for (let i = 0; i < 10; i++) burst(q.door * T + 8, (q.y0 + hash2(i, 2) * 2) * T, i % 2 ? c.ground : c.groundDark, 1, 70);
  }
}
function updatePlay__hollows(previous, dt) { previous(dt); if (G.screen === 'play' && G.player) tickHollows(G.player); }

/* ---------- the blue star: one in every level, for its challenge ---------- */
const GOLD_STAR = '#ffe45c', BLUE_STAR = '#4db8ff', NO_STAR = '#4d4762';
/* three gold relics and, set apart, the blue one. Once it is won the gold ones a level has given shine blue too. */
function relicRow(x, y, size, gap, mask, blue, plain) {
  for (let i = 0; i < 3; i++) drawStar(x + i * gap, y, size, 0, mask >> i & 1 ? blue && !plain ? BLUE_STAR : GOLD_STAR : NO_STAR);
  const bx = x + gap * 2 + gap * 1.35, r = size * 1.22; drawStar(bx, y, r, 0, blue ? BLUE_STAR : '#2c4668');
  if (blue) fourPoint(bx + r * .1, y + r * .1, r * .42, '#e9f8ff');
}
function blueStarRises(p) { G.blueStar = { at: G.time, x: p.x + p.w / 2, y: p.y - 6 }; Sound.play('relic'); }
function drawEffects__blueStar(previous) {
  previous(); const q = G.blueStar; if (!q) return; const k = (G.time - q.at) / 1.9; if (k > 1 || k < 0) { G.blueStar = null; return; }
  const p = G.player, x = p ? p.x + p.w / 2 : q.x, y = (p ? p.y : q.y) - 24 - easeOut(Math.min(1, k * 2)) * 20, s = 11 * easeOut(Math.min(1, k * 4)) * (k > .85 ? (1 - k) / .15 : 1);
  softGlow(x, y, 30, '#4db8ff', .55 * (1 - k)); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + k * 3, r = 12 + easeOut(k) * 24; fourPoint(x + Math.cos(a) * r, y + Math.sin(a) * r, 3.4 * (1 - k), i % 2 ? '#bfe9ff' : '#4db8ff'); }
  if (s > .5) { drawStar(x, y, s, 0, BLUE_STAR); fourPoint(x + 1, y + 1, s * .42, '#e9f8ff'); }
}
const RELICS_IN_LAND = 28, RELICS_IN_ALL = 140;
