/* =====================================================================
   CRAFTED PROPS  -  the everyday things: platforms and what holds them up,
   ice, cracked walls, crystals, vines, lanterns, and the marks people left.
   Each is made of what its kingdom has to hand.
   ===================================================================== */
const inkBox = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const inkLine = (pts, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };

/* ---------- what holds a platform up ---------- */
const PROP_WOOD = { grass: ['#4d3520', '#71502f'], savanna: ['#7c5a2e', '#b08a50'], forest: ['#2b2419', '#4a3d28'], ice: ['#7fb2d6', '#c4e6f7'], desert: ['#a27a46', '#cda468'] };

function drawStilt(key, x, y0, y1, seed) {               // slim, and darker than anything you can stand on
  const [d, m] = PROP_WOOD[key] || PROP_WOOD.grass, h = y1 - y0; if (h < 3) return;
  if (key === 'desert') { for (let y = y1; y > y0; y -= 7) { const q = Math.min(7, y - y0), o = hash2(seed, y >> 3) > .5 ? .6 : -.6; inkBox(x - 2.5 + o, y - q, 5, q, d); inkBox(x - 2.5 + o, y - q, 2, q - 1, m); } inkBox(x - 4, y1 - 3, 8, 3, d); inkBox(x - 4, y0, 8, 2.5, m); }
  else if (key === 'ice') { poly(ctx, [[x - 3.6, y0], [x + 3.6, y0], [x + 1.6, y0 + h * .55], [x + 3, y1], [x - 3, y1], [x - 1.6, y0 + h * .55]], d); poly(ctx, [[x - 2.6, y0], [x - .6, y0], [x - .8, y1], [x - 2, y1], [x - 1, y0 + h * .55]], m); }
  else if (key === 'forest') { ctx.lineCap = 'round'; for (const [w, c, o] of [[4.4, d, 0], [1.6, m, -1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + o, y0); ctx.bezierCurveTo(x + 5 + o, y0 + h * .3, x - 5 + o, y0 + h * .7, x + o, y1); ctx.stroke(); } inkLine([[x, y1 - 1], [x - 5, y1 + .5]], 2, d); inkLine([[x, y1 - 1], [x + 5, y1 + .5]], 2, d); ctx.lineCap = 'butt'; }
  else { inkBox(x - 1.8, y0, 3.6, h, d); inkBox(x - 1.8, y0, 1.4, h, m); if (key === 'savanna') for (let y = y0 + 9; y < y1 - 3; y += 13) { inkBox(x - 2.3, y, 4.6, 2, '#e2cb95'); } else { inkBox(x - 3, y1 - 2.5, 6, 2.5, '#5c5a52'); inkBox(x - 3, y1 - 2.5, 6, 1, '#84826f'); } }
}

const placeOf = tx => (G.level.places || []).find(q => tx >= q.a && tx < q.b);
const openSky = tx => { const q = placeOf(tx); return !!q && !!PLACES[q.kind].sky; }, indoorsAt = tx => { const q = placeOf(tx); return !!q && !PLACES[q.kind].sky; };
function drawSupports(t) {                               // behind the ground: every platform and floating roof stands on something
  const L = G.level, g = L.grid, key = G.biome.key, c0 = Math.max(0, Math.floor(G.cam.x / T) - 24), c1 = Math.min(L.w - 1, Math.floor((G.cam.x + W) / T) + 24);
  if (!PROP_WOOD[key]) return;
  const foot = (x, y) => { let k = y + 1; while (k < ROWS && !isSolidTile(g[k][x]) && g[k][x] !== '=') k++; return k < ROWS ? k : -1; };
  for (let y = 1; y < SURFACE; y++) for (let x = c0; x <= c1; x++) {
    const ch = g[y][x]; if (ch !== '=' && ch !== '#' && ch !== '%' && ch !== 'i') continue;
    let n = 1; while (x + n < L.w && g[y][x + n] === ch) n++;
    if (ch === 'i') { let k = y + 1; while (k < ROWS && !isSolidTile(g[k][x]) && g[k][x] !== '~') k++; if (k >= ROWS || k === y + 1 || g[k][x] === '~') { x += n - 1; continue; } }      // ice floats on water; over a dry pit it needs legs
    if (ch === '#') {                                      // only rock with nothing under it and nothing beside it; blossom crates simply hang there
      if (isCrate(x, y)) { x += n - 1; continue; }
      let free = n < 41 && !isSolidTile(g[y][x - 1] || '#') && !isSolidTile(g[y][x + n] || '#'); for (let i = 0; free && i < n; i++) if (g[y + 1][x + i] !== ' ' && g[y + 1][x + i] !== 'c') free = false;
      let up = y; while (free && up > 0 && g[up - 1][x] === '#') up--; if (!free || up < 3 && (G.biome.cave && !openSky(x) || indoorsAt(x) || L.backs && L.backs.has(x + ',' + (y + 1)))) { x += n - 1; continue; }      // a cave has a roof to hang from; the open sky has not
    }
    if (g[y][x - 1] === ch) { x += n - 1; continue; }
    const at = n < 3 ? [x + n / 2] : [x + .45, x + n - .45], mids = Math.floor((n - 1) / 6); for (let i = 1; i <= mids; i++) at.push(x + n * i / (mids + 1));
    const feet = at.map(a => foot(clamp(Math.floor(a), 0, L.w - 1), y)), top = y * T + (ch === '#' || ch === 'i' ? T - 2 : 6);
    at.forEach((a, i) => { if (feet[i] > 0 && feet[i] - y < 13) drawStilt(key, a * T, top, feet[i] * T + 1, x * 3 + i); });
    if (ch === '%' && feet.some(f => f > 0 && f - y < 13)) {      // a slab that crumbles lies on a frame, and the frame stays standing until the slab is back
      const [d, m] = PROP_WOOD[key], bx = x * T + 3, bw = n * T - 6; inkBox(bx, top - 1, bw, 3.4, d); inkBox(bx, top - 1, bw, 1.2, m); if (key === 'grass' || key === 'savanna') for (const e of [bx + 2, bx + bw - 3.4]) inkBox(e, top - .2, 1.4, 1.4, '#c9b48a');
    }
    if (n > 2 && n < 7 && (key === 'grass' || key === 'savanna') && feet[0] === feet[1] && feet[0] - y > 2) {      // a cross-brace keeps two posts true
      const c = PROP_WOOD[key][0], a = at[0] * T, b = at[1] * T, h = Math.min((feet[0] - y) * T - 14, b - a); inkLine([[a, top + 4], [b, top + 4 + h]], 1.6, c); inkLine([[b, top + 4], [a, top + 4 + h]], 1.6, c);
    }
    x += n - 1;
  }
}

/* ---------- the platform itself ---------- */
function drawDeck(x, y, tx, ty, b) {
  const L = tileAt(tx - 1, ty) !== '=', R = tileAt(tx + 1, ty) !== '=', r = hash2(tx, ty + 3), k = b.key;
  if (k === 'ice') {
    inkBox(x, y + 2, T, 6, '#8fc6e6'); inkBox(x, y + 2, T, 2, '#d5effb'); inkBox(x + r * 9, y + 5, 5, 1, '#b8e0f3');
    for (let i = 0; i < 3; i++) { const h = 2 + hash2(tx * 3 + i, ty) * 6; poly(ctx, [[x + 1 + i * 5.3, y + 8], [x + 5 + i * 5.3, y + 8], [x + 3 + i * 5.3, y + 8 + h]], i % 2 ? '#c9ebf9' : '#a5d5ee'); }
    for (let i = 0; i < 4; i++) disc(ctx, x + 2 + i * 4, y + 1.5, 2.8, 1.8 + hash2(i, tx) * .8, '#f6fbff'); inkBox(x, y - .2, T, 1.4, '#ffffff');
    if (L) disc(ctx, x, y + 3, 2, 3, '#f6fbff'); if (R) disc(ctx, x + T, y + 3, 2, 3, '#e3f2fb');
  } else if (k === 'desert') {
    inkBox(x, y, T, 8, '#c9995c'); inkBox(x, y, T, 1.8, '#f3d9a0'); inkBox(x, y + 6.4, T, 1.6, '#94683a'); inkBox(x + 3, y + 3, 4, 2, '#a87840'); inkBox(x + 10, y + 3, 3, 2, '#a87840');
    let a = tx; while (tileAt(a - 1, ty) === '=') a--; const c = ['#b8463c', '#2f8f86', '#d08a2c'][Math.floor(hash2(a, ty) * 3)];
    if (hash2(a, ty + 5) > .45) for (let i = 0; i < 4; i++) { poly(ctx, [[x + i * 4, y + 8], [x + i * 4 + 4, y + 8], [x + i * 4 + 2, y + 12]], i % 2 ? c : shadeHex(c, 34)); }
    if (L) inkBox(x - 1, y - .5, 3, 9, '#e0b878'); if (R) inkBox(x + T - 2, y - .5, 3, 9, '#a87840');
  } else if (k === 'savanna') {                          // poles lashed side by side, with thatch hanging under
    for (let i = 0; i < 5; i++) { const h = 3 + hash2(tx * 5 + i, ty) * 4; inkBox(x + i * 3.3, y + 6, 2, h, i % 2 ? '#c49b48' : '#dcb660'); }
    for (const [d, c] of [[0, '#e7c27c'], [2.4, '#c4934e'], [4.8, '#96683a']]) inkBox(x - (L ? 2 - d * .3 : 0), y + d, T + (L ? 2 : 0) + (R ? 2 - d * .3 : 0), 2.4, c);
    if (tx % 2 || L || R) { const c = x + (L ? 3 : R ? 11 : 7); inkBox(c, y - .4, 2.4, 8, '#f0dfb0'); inkBox(c + 1.8, y - .4, .8, 8, '#a88f58'); }
  } else if (k === 'grass' || k === 'forest') {          // a split log, with whatever has taken root on it
    const f = k === 'forest', [d, m, l] = f ? ['#35291b', '#594530', '#7c6244'] : ['#5b3c21', '#8a6038', '#b88752'], turf = b.bare ? null : [b.top, b.topDark];
    inkBox(x, y, T, 7.5, m); inkBox(x, y + 5.5, T, 2, d); inkBox(x, y + 1, T, 1.4, l); inkBox(x + r * 8, y + 3.5, 6, .9, d); inkBox(x + (1 - r) * 9, y + 4.7, 4, .8, l);
    if (r > .72) { disc(ctx, x + 8, y + 4, 1.8, 1.3, d); disc(ctx, x + 8, y + 4, .8, .6, l); }
    if (L) { disc(ctx, x, y + 3.8, 2, 3.8, l); disc(ctx, x, y + 3.8, 1.1, 2.2, m); } if (R) { disc(ctx, x + T, y + 3.8, 2, 3.8, d); disc(ctx, x + T, y + 3.8, 1.1, 2.2, m); }
    if (turf) {
      inkBox(x, y - .5, T, 2.4, turf[0]); for (let i = 0; i < 4; i++) { const h = 1 + hash2(tx * 7 + i, ty) * 3; inkBox(x + i * 4 + .5, y + 1.5, 2.6, h, i % 2 ? turf[0] : turf[1]); }
      if (r < .34) for (let i = 0, n = 2 + Math.floor(r * 9); i < n; i++) { const s = Math.sin(G.time * 1.4 + tx + i * .6) * i * .35; inkBox(x + 9 + s, y + 7 + i * 4, 1, 4, turf[1]); disc(ctx, x + 9.5 + s + (i % 2 ? 1.8 : -1.8), y + 9 + i * 4, 1.7, 1.2, turf[0], i % 2 ? .5 : -.5); }
    }
  } else { inkBox(x, y, T, 6, '#6e4a22'); inkBox(x, y, T, 3, b.top); inkBox(x + 7, y + 6, 2, 3, '#4b3015'); }
}

/* ---------- ice you can stand on ---------- */
function drawIceBlock(x, y, tx, ty) {
  const same = (a, c) => { const q = tileAt(a, c); return q === 'i' || q === '#'; }, up = !same(tx, ty - 1), L = !same(tx - 1, ty), R = !same(tx + 1, ty), D = !same(tx, ty + 1), r = hash2(tx, ty);
  for (let i = 0; i < 4; i++) inkBox(x, y + i * 4, T, 4.2, mixHex('#b4e3f8', '#5b9ac8', clamp((ty * T + i * 4 - (SURFACE - 7) * T) / (9 * T), 0, 1)));      // one body of ice, darker toward its foot
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, T, T); ctx.clip();                                    // long gleams run through the whole block, not tile by tile
  for (const [o, w, a] of [[0, 9, .22], [17, 3, .3], [41, 14, .12]]) { const s = (((x + y + o) % 58) + 58) % 58; for (const q of [-s, 58 - s]) poly(ctx, [[x + q + T, y], [x + q + w + T, y], [x + q + w, y + T], [x + q, y + T]], 'rgba(255,255,255,' + a + ')'); }
  ctx.restore();
  if (r > .7) { disc(ctx, x + 4 + r * 6, y + 9, 1.5, 1.5, 'rgba(255,255,255,.55)'); disc(ctx, x + 11 - r * 4, y + 12.5, .9, .9, 'rgba(255,255,255,.5)'); }
  else if (r < .22) inkLine([[x + 3, y + 13], [x + 7, y + 9], [x + 6, y + 6], [x + 11, y + 3]], .9, 'rgba(255,255,255,.6)');
  if (L) { inkBox(x, y, 1.6, T, '#e2f6ff'); inkBox(x + 1.6, y, 1.4, T, 'rgba(255,255,255,.3)'); } if (R) { inkBox(x + T - 2.4, y, 2.4, T, '#5796c2'); } if (D) inkBox(x, y + T - 2, T, 2, '#4d8ab6');
  if (up) { inkBox(x, y, T, 2, '#ffffff'); inkBox(x, y + 2, T, 1.2, '#d9f2fd'); const g = (G.time * 26 + 400 - tx * 16) % 220; if (g > 0 && g < 16) inkBox(x + g, y, 5, 2, '#fffbe0'); if (r > .55) disc(ctx, x + r * 11, y + .6, 4, 1.6, '#ffffff'); }
}

/* ---------- cracked stone: a heap of boulders wedged under the rock ---------- */
const BROKEN = { grass: ['#4b463e', '#8f897a', '#bdb6a2', '#6a6458'], savanna: ['#5a3522', '#b27a52', '#dba67a', '#875536'], forest: ['#262d29', '#66756b', '#93a496', '#46524a'], ice: ['#3f719c', '#8dc4e6', '#dbf3ff', '#5f9cc6'], desert: ['#6b4825', '#c39a62', '#ebcb95', '#957042'] };
function drawCracked(x, y, tx, ty, b) {
  const [gap, m, l, d] = BROKEN[b.key] || BROKEN.grass, r = hash2(tx * 3, ty * 5), q = hash2(ty, tx + 9), same = (a, c) => tileAt(a, c) === 'B';
  inkBox(x, y, T, T, gap);
  const stone = (cx, cy, rx, ry, s) => { const p = [], n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + s, e = .86 + hash2(tx + i, ty + s * 9) * .22; p.push([cx + Math.cos(a) * rx * e, cy + Math.sin(a) * ry * e]); } poly(ctx, p, d); poly(ctx, p.map(([a, c]) => [cx + (a - cx) * .9 - .4, cy + (c - cy) * .86 - .8]), m); poly(ctx, p.filter(([, c]) => c < cy + 1).map(([a, c]) => [cx + (a - cx) * .72 - .6, cy + (c - cy) * .8 - .8]), l); };
  if (r > .45) stone(x + 8, y + 8, 8.4, 8.2, r * 3); else if (r > .2) { stone(x + 5.2, y + 5.6, 6, 6, q * 3); stone(x + 11.4, y + 11, 5.6, 5.4, r * 5); } else { stone(x + 10.4, y + 5.4, 6, 5.8, q * 4); stone(x + 5, y + 11.4, 6, 5, r * 5); }
  ctx.lineCap = 'round';                                 // the crack climbs from stone to stone, which is what marks it as breakable
  const j = c => 8 + (hash2(tx + 31, c) - .5) * 9; const pts = [[x + j(ty), y], [x + 5 + q * 7, y + 5], [x + 11 - q * 6, y + 10], [x + j(ty + 1), y + T]];
  inkLine(pts, 1.8, gap); inkLine([pts[1], [x + (r > .5 ? 15 : 1), y + 3 + r * 4]], 1.2, gap); inkLine([pts[2], [x + (r > .5 ? 2 : 14), y + 13]], 1.1, gap); ctx.lineCap = 'butt';
  if (!same(tx, ty + 1)) { for (let i = 0; i < 3; i++) disc(ctx, x + 2 + i * 6 + r * 2, y + T - .5, 1.8, 1.3, i % 2 ? m : d); }
  if (b.key === 'ice' && r > .6) inkBox(x + 4, y + 3, 4, 1, '#ffffff'); else if (!b.bare && (b.key === 'grass' || b.key === 'forest') && q > .7) disc(ctx, x + 12, y + 3, 3, 1.3, b.top);
}

/* ---------- the crystal: a cluster grown out of a rock, not a button on a box ---------- */
function drawSwitch(x, y, t, b, life = 1) {              // life runs out when it is struck: it flares, comes apart and is gone
  const g = .6 + Math.sin(t * 4) * .4, [d, m, l] = (KINGDOM_STUFF[b.key] || KINGDOM_STUFF.grass).rock;
  if (life > 0) softGlow(x + 8, y + 6, 17 + (1 - life) * 22, '#ff4a5e', (.32 + g * .2) * (life < 1 ? life * 1.6 : 1));
  poly(ctx, [[x, y + T], [x + 1, y + 11], [x + 4, y + 9], [x + 8, y + 11], [x + 12, y + 9], [x + 15, y + 11], [x + T, y + T]], d); poly(ctx, [[x + 1.5, y + T], [x + 2, y + 12], [x + 4.5, y + 10], [x + 7, y + 12], [x + 6, y + T]], m); inkBox(x + 9, y + 13, 5, 1.5, m); inkBox(x + 3, y + 10.5, 2, 1, l);
  [[3.6, 7.5, 2.2, -.35], [12.6, 7, 2.2, .4], [8, 13, 3.6, 0]].forEach(([cx, h, w, a], i) => {
    const u = clamp(life * 1.5 - i * .25, 0, 1); ctx.save(); ctx.translate(x + cx, y + 12); ctx.rotate(a);
    if (u <= 0) { poly(ctx, [[-w * .8, 0], [-w * .5, -2.4], [0, -1.2], [w * .5, -3], [w * .8, 0]], '#6d2438'); inkBox(-w * .5, -2, 1, 1, '#a8596b'); ctx.restore(); return; }        // a dull stub is all that stays
    h *= .35 + u * .65; poly(ctx, [[0, -h], [w, -h * .66], [w * .8, 0], [-w * .8, 0], [-w, -h * .66]], '#a81f3c'); poly(ctx, [[0, -h], [w * .15, -h * .55], [0, 0], [-w * .8, 0], [-w, -h * .66]], '#ee4b63'); poly(ctx, [[0, -h], [-w * .2, -h * .6], [-w, -h * .66]], '#ffc0ca');
    if (life < 1) { ctx.globalAlpha *= clamp((life - .45) * 2.2, 0, 1); poly(ctx, [[0, -h], [w, -h * .66], [w * .8, 0], [-w * .8, 0], [-w, -h * .66]], '#fff4f0'); }
    ctx.restore();
  });
  if (life >= 1) fourPoint(x + 6.5, y + 3.5, 1.6 + g * 1.6, '#fff1f3');
}

/* one in a hollow of the rock leaves the hollow; one standing in the open leaves nothing in the way */
const CRYSTAL_GOES = .8;
function crystalBreaks(L, tx, ty) {
  const niche = ty > 0 && isSolidTile(L.grid[ty - 1][tx]); (L.spent = L.spent || []).push({ tx, ty, niche, at: G.time });
  L.grid[ty][tx] = niche ? '#' : ' ';
  const x = tx * T + 8, y = ty * T + 6; for (let i = 0; i < 14; i++) burst(x + (hash2(i, tx) - .5) * 9, y + (hash2(tx, i) - .5) * 9, ['#ee4b63', '#ffc0ca', '#a81f3c'][i % 3], 1, 60 + i * 6);
}
function drawSpentCrystals(t) {
  for (const s of G.level.spent || []) {
    const x = s.tx * T, y = s.ty * T, k = (G.time - s.at) / CRYSTAL_GOES, b = groundLook(s.tx); if (k < 0 || x < G.cam.x - 40 || x > G.cam.x + W + 40) continue;
    if (!s.niche && k > 1) continue;
    ctx.save();
    if (s.niche) { inkBox(x, y, T, T, shadeHex(b.ground, -58)); inkBox(x, y, T, 4, 'rgba(10,4,14,.35)'); inkBox(x + 3, y + 5, 4, 2, shadeHex(b.ground, -44)); inkBox(x + 10, y + 8, 3, 2, shadeHex(b.ground, -70)); } else ctx.globalAlpha = clamp((1 - k) * 2.2, 0, 1);
    drawSwitch(x, y, t, b, clamp(1 - k, 0, .999));
    ctx.restore();
    if (k < 1.3) for (let i = 0; i < 9; i++) { const u = clamp(k * 1.1 - i * .05, 0, 1); if (u <= 0 || u >= 1) continue; const sx = x + 8 + (hash2(i, s.tx) - .5) * (10 + u * 26), sy = y + 7 - u * (14 + hash2(s.ty, i) * 26); ctx.save(); ctx.globalAlpha = 1 - u; shard(sx, sy, 3.2 * (1 - u * .6), i + u * 5, i % 2 ? '#ff8da0' : '#ffe3e8'); ctx.restore(); }      // splinters of light drift up and go out
  }
}

/* ---------- vines ---------- */
function drawVine(x, y, tx, ty, t, b) {
  const s = k => Math.sin(t * 1.5 + k * .6) * 2, a = s(ty), c = s(ty + 1), top = tileAt(tx, ty - 1) !== 'v', foot = tileAt(tx, ty + 1) !== 'v', ice = b.key === 'ice', dry = b.key === 'savanna' || b.key === 'desert', [d, m, l] = ice ? ['#5f8fb0', '#9cc9e2', '#e2f6ff'] : dry ? ['#7a6a2c', '#a99a48', '#d6c878'] : ['#23602a', '#3f9440', '#83cf5e'];
  for (const [o, w, col] of [[0, 3.4, d], [-.7, 1.2, m]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + 8 + a + o, y - .5); ctx.bezierCurveTo(x + 11 + a + o, y + 5, x + 5 + c + o, y + 11, x + 8 + c + o, y + T + .5); ctx.stroke(); }
  for (const [dy, side] of [[4, ty % 2 ? 1 : -1], [11, ty % 2 ? -1 : 1]]) { const k = lerp(a, c, dy / T), lx = x + 8 + k + side * 4.6, ly = y + dy; disc(ctx, lx, ly, 4, 2.4, d, side * .45); disc(ctx, lx - .3, ly - .6, 3.4, 1.8, m, side * .45); inkLine([[x + 8 + k + side * 1.5, ly + .4], [lx + side * 2.4, ly - .8 + side * .2]], .7, l); }
  if (top) { disc(ctx, x + 8 + a, y, 5, 2.6, d); disc(ctx, x + 7 + a, y - .6, 3.6, 1.7, m); } if (foot) disc(ctx, x + 9 + c, y + T - 1, 2, 2, m);
}

/* ---------- lanterns: every kingdom keeps a light for travellers in its own way ---------- */
function drawLantern(k, t) {
  const x = k.x, y = k.y, lit = k.lit, key = G.biome.key, fl = Math.sin(t * 9 + x) * .8, sway = lit ? Math.sin(t * 2) * .1 : 0;
  const flame = (fx, fy, s) => { if (!lit) return; poly(ctx, [[fx - 2.6 * s, fy], [fx - 1.8 * s, fy - 4 * s], [fx + fl, fy - 9 * s], [fx + 2 * s, fy - 4 * s], [fx + 2.6 * s, fy]], '#ff9a32'); poly(ctx, [[fx - 1.4 * s, fy], [fx + fl * .5, fy - 5.6 * s], [fx + 1.4 * s, fy]], '#fff0a0'); };
  const glow = (gx, gy) => { if (lit) softGlow(gx, gy, 34, '#ffdc82', .55 + Math.sin(t * 5) * .06); };
  if (key === 'savanna') {                                 // a carved post with a fire bowl
    glow(x + 1, y - 36); inkBox(x - 4, y - 28, 10, 28, '#7d4a26'); inkBox(x - 4, y - 28, 3, 28, '#a9683a'); for (const [q, c] of [[-26, '#e0b04a'], [-17, '#b8463c'], [-8, '#e8dcc0']]) { inkBox(x - 5, y + q, 12, 3, c); inkBox(x - 5, y + q + 2, 12, 1, 'rgba(40,15,10,.35)'); }
    inkBox(x - 1.5, y - 22, 1.6, 2.4, '#2c170c'); inkBox(x + 2, y - 22, 1.6, 2.4, '#2c170c'); inkBox(x - 1, y - 12.5, 4, 1.4, '#2c170c'); poly(ctx, [[x - 8, y - 34], [x + 10, y - 34], [x + 6, y - 28], [x - 4, y - 28]], '#5b3a2a'); inkBox(x - 8, y - 35, 18, 2, '#c08a4e'); if (!lit) disc(ctx, x + 1, y - 35, 5, 1.6, '#3a2c2a'); flame(x + 1, y - 34, 1.2);
  } else if (key === 'forest') {                           // a bent sapling with a jar of fireflies
    ctx.lineCap = 'round'; for (const [w, c, o] of [[4, '#33261a', 0], [1.4, '#6b5236', -1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 2 + o, y); ctx.bezierCurveTo(x - 7 + o, y - 20, x - 4 + o, y - 40, x + 9 + o, y - 34); ctx.stroke(); } ctx.lineCap = 'butt';
    for (const [a, c, s] of [[-5, -24, -1], [-3, -33, 1], [3, -37, -1]]) disc(ctx, x + a, y + c, 3.6, 2, s > 0 ? '#5cab58' : '#3a7d48', s * .5);
    glow(x + 9, y - 22); inkLine([[x + 9, y - 34], [x + 9, y - 28]], 1, '#cdb98a'); ctx.save(); ctx.translate(x + 9, y - 28); ctx.rotate(sway); inkBox(-4, 0, 8, 2, '#8a6a42'); inkBox(-5, 2, 10, 11, lit ? 'rgba(255,240,170,.75)' : 'rgba(180,214,220,.55)'); inkBox(-5, 2, 2, 11, 'rgba(255,255,255,.6)'); inkBox(-5, 12, 10, 1.4, 'rgba(60,80,80,.6)'); for (let i = 0; i < 4; i++) { const a = t * (1.2 + i * .3) + i * 2; inkBox(Math.cos(a) * 3 - .7, 7 + Math.sin(a * 1.3) * 3.4, 1.6, 1.6, lit ? '#fffbd0' : '#6f8f6a'); } ctx.restore();
  } else if (key === 'ice') {                              // a lamp frozen into a block, on a post of driftwood
    inkBox(x - 1.5, y - 20, 4, 20, '#6a6076'); inkBox(x - 1.5, y - 20, 1.4, 20, '#9a92a8'); for (let i = 0; i < 4; i++) disc(ctx, x - 5 + i * 4, y - 1, 3.4, 2.2, '#ffffff'); glow(x + .5, y - 27);
    poly(ctx, [[x - 7, y - 20], [x - 8, y - 32], [x - 3, y - 37], [x + 5, y - 36], [x + 9, y - 31], [x + 8, y - 20]], lit ? '#d8ecd8' : '#9ed0ea'); poly(ctx, [[x - 7, y - 20], [x - 8, y - 32], [x - 3, y - 37], [x - 3, y - 20]], lit ? '#fff6cf' : '#d9f3ff'); disc(ctx, x + .5, y - 26, 3.4, 4.6, lit ? '#ffd873' : '#5d87a8'); flame(x + .5, y - 23, .7); disc(ctx, x, y - 36.5, 7, 2.4, '#ffffff'); poly(ctx, [[x + 5, y - 20], [x + 8, y - 20], [x + 6.4, y - 14]], '#c9ebf9');
  } else if (key === 'desert') {                           // an oil lamp on a plinth
    inkBox(x - 5, y - 20, 11, 20, '#b98a50'); inkBox(x - 5, y - 20, 3.4, 20, '#e0b878'); inkBox(x - 7, y - 23, 15, 3.4, '#ecca90'); inkBox(x - 7, y - 3, 15, 3, '#a27440'); disc(ctx, x + .5, y - 11, 3.2, 3.2, '#8d6030'); disc(ctx, x + .5, y - 11, 1.3, 1.3, '#f2d8a0');
    glow(x + 9, y - 30); disc(ctx, x, y - 26, 7, 3.4, '#b9791e'); disc(ctx, x - 1, y - 27, 5.4, 2, '#f0c04c'); poly(ctx, [[x + 4, y - 28], [x + 11, y - 31], [x + 10, y - 27], [x + 5, y - 24]], '#d29a30'); ctx.strokeStyle = '#d29a30'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x - 7.5, y - 27, 2.6, 0, TAU); ctx.stroke(); disc(ctx, x, y - 30, 1.7, 1.4, '#f0c04c'); flame(x + 10.5, y - 30, .85);
  } else {                                                 // a shepherd's crook with a storm lantern and a sprig of clover
    ctx.lineCap = 'round'; for (const [w, c, o] of [[3.6, '#5b3c21', 0], [1.3, '#a87a4a', -.8]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 3 + o, y); ctx.lineTo(x - 3 + o, y - 30); ctx.bezierCurveTo(x - 3 + o, y - 43, x + 12 + o, y - 43, x + 10 + o, y - 33); ctx.stroke(); } ctx.lineCap = 'butt';
    for (const [a, c] of [[-6, -2], [0, -2], [-3, -4]]) disc(ctx, x + a, y + c, 2.6, 2, a ? '#3f9a3c' : '#7fd45c'); glow(x + 10, y - 23); ctx.save(); ctx.translate(x + 10, y - 33); ctx.rotate(sway); inkLine([[0, 0], [0, 4]], 1, '#3b2a22'); poly(ctx, [[-4.5, 6], [0, 3], [4.5, 6]], '#54425a'); inkBox(-4, 6, 8, 10, lit ? '#ffe08a' : '#8d97b8'); inkBox(-4, 6, 2, 10, lit ? '#fff6cf' : '#c2cbe4'); inkBox(-5, 6, 1.4, 10, '#3f3247'); inkBox(3.6, 6, 1.4, 10, '#3f3247'); inkBox(-5.5, 15.5, 11, 2.4, '#54425a'); if (lit) { disc(ctx, 0, 12, 1.8, 3.2 + fl * .3, '#ff9a32'); disc(ctx, 0, 13, 1, 1.8, '#fffbd8'); } ctx.restore();
  }
}
function drawCheckpoints(t) { for (const k of G.checkpoints) drawLantern(k, t); }

/* ---------- what people left behind ---------- */
function drawNet(x, y, w, h) {                           // rope mesh sagging between two stakes, weighted along the hem
  const N = Math.max(4, Math.round(w / 5)), at = (u, v) => [x + u * w, y - (h * (1 - v) * (.72 + .28 * Math.pow(Math.abs(u * 2 - 1), 1.6))) - (v > .99 ? 0 : 0) + Math.sin(u * 9) * .5 * (1 - v)];
  for (const s of [0, 1]) { const px = x + s * w; inkLine([[px, y + 1], [px + (s ? 1.6 : -1.6), y - h * 1.12]], 2.4, '#5b3c21'); inkLine([[px - .5, y], [px + (s ? 1.1 : -2.1), y - h * 1.1]], .9, '#a87a4a'); }
  ctx.lineWidth = .9; ctx.strokeStyle = '#a08a5c'; ctx.beginPath(); const rows = Math.max(3, Math.round(h / 4));
  for (let i = -rows; i <= N; i++) for (const d of [1, -1]) { let first = true; for (let r = 0; r <= rows; r++) { const u = (d > 0 ? i + r : i + rows - r) / N; if (u < 0 || u > 1) { first = true; continue; } const [a, b] = at(u, r / rows); first ? ctx.moveTo(a, b) : ctx.lineTo(a, b); first = false; } } ctx.stroke();
  ctx.strokeStyle = '#e2cf9c'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = at(i / N, 0); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke();
  for (let i = 0; i <= N; i += 2) { disc(ctx, x + i / N * w, y - .6, 1.7, 1.5, '#5d5862'); disc(ctx, x + i / N * w - .4, y - 1.1, .7, .6, '#a9a4b0'); }
}

function drawStump(x, y) {                               // cut clean, with the wedge and chips still lying there
  poly(ctx, [[x - 12, y + 1], [x - 7, y - 4], [x - 6.5, y - 10], [x + 6.5, y - 10], [x + 7, y - 4], [x + 12, y + 1]], '#4d3320'); poly(ctx, [[x - 10, y + 1], [x - 5.4, y - 4], [x - 5, y - 10], [x + 1.4, y - 10], [x + .6, y + 1]], '#7d5733');
  for (const a of [-3.4, -.4, 3.4]) inkBox(x + a, y - 7, .9, 5, '#3a2616'); disc(ctx, x, y - 10, 7, 2.7, '#5f4127'); disc(ctx, x, y - 10.3, 6.2, 2.2, '#e0b87c'); disc(ctx, x + .3, y - 10.3, 4.2, 1.4, '#c4955a'); disc(ctx, x + .5, y - 10.3, 3, .95, '#e0b87c'); disc(ctx, x + .7, y - 10.3, 1.2, .5, '#a87a45');
  poly(ctx, [[x + 3, y - 11.6], [x + 7, y - 13], [x + 6.6, y - 9.6]], '#7d5733'); for (const [a, b] of [[-13, -.6], [10, -.9], [14, -.3]]) poly(ctx, [[x + a, y + b], [x + a + 3, y + b - 1.4], [x + a + 3.6, y + b + .4]], '#e8c690');
}

function drawFence(x, y, n) {                            // rough posts and two strands of wire; one post has been knocked over
  const w = n * 9 - 5; for (let i = 0; i < n; i++) { const px = x + i * 9 + 2, low = i === 2; ctx.save(); ctx.translate(px, y + 1); ctx.rotate(low ? .55 : (hash2(i, 5) - .5) * .12); const h = low ? 13 : 16 + hash2(i, 3) * 3; inkBox(-2, -h, 4.2, h, '#5b4029'); inkBox(-2, -h, 1.6, h, '#96714a'); poly(ctx, [[-2, -h], [2.2, -h], [.6, -h - 2.6]], '#b58c5e'); inkBox(-.6, -h * .5, 1, 3, '#3a2818'); ctx.restore(); }
  for (const h of [13, 7]) { ctx.strokeStyle = '#6f6b76'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= n - 1; i++) { const px = x + i * 9 + 2, drop = i === 2 ? 4 : 0; i ? ctx.quadraticCurveTo(px - 4.5, y - h + 2.4 + drop * .6, px, y - h + drop) : ctx.moveTo(px, y - h); } ctx.stroke(); for (let q = 6; q < w; q += 9) { inkLine([[x + q - 1.4, y - h + .2], [x + q + 1.4, y - h + 3]], .8, '#b9b5c2'); inkLine([[x + q + 1.4, y - h + .2], [x + q - 1.4, y - h + 3]], .8, '#b9b5c2'); } }
}

function drawCage(x, y) {                                // left open and empty: straw on the floor, the lock hanging
  inkBox(x - 11, y - 19, 22, 19, 'rgba(24,18,34,.35)'); inkBox(x - 12, y - 3, 24, 3.4, '#6b4a2c'); inkBox(x - 12, y - 3, 24, 1.2, '#a1763f'); for (let i = 0; i < 9; i++) inkLine([[x - 10 + i * 2.3, y - 3], [x - 9 + i * 2.3 + hash2(i, 4) * 3, y - 5 - hash2(i, 2) * 2]], .8, i % 2 ? '#e4c668' : '#b9953e');
  for (let i = 0; i < 6; i++) { inkBox(x - 11 + i * 4.2, y - 19, 1.7, 16.5, '#4f4b5a'); inkBox(x - 11 + i * 4.2, y - 19, .7, 16.5, '#a9a5b6'); }
  inkBox(x - 12.5, y - 21, 25, 3, '#4f4b5a'); inkBox(x - 12.5, y - 21, 25, 1, '#b3afc0'); inkBox(x - 12, y - 11.5, 24, 1.5, '#5d5968'); ctx.strokeStyle = '#6f6b7c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y - 22, 2.6, 0, TAU); ctx.stroke();
  poly(ctx, [[x + 12, y - 18], [x + 21, y - 13.5], [x + 21, y + 1], [x + 12, y - 1]], 'rgba(24,18,34,.22)'); for (let i = 0; i < 4; i++) { const k = i / 3; inkLine([[x + 12 + k * 9, y - 18 + k * 4.5], [x + 12 + k * 9, y - 1 + k * 2]], 1.4, i % 2 ? '#7b778a' : '#a9a5b6'); } inkLine([[x + 12, y - 18], [x + 21, y - 13.5]], 1.6, '#8d899c'); inkLine([[x + 12, y - 1], [x + 21, y + 1]], 1.6, '#5d5968');
  inkBox(x + 19.4, y - 7, 3.6, 3.6, '#b9791e'); inkBox(x + 19.4, y - 7, 3.6, 1.2, '#f0c04c');
}

/* ---------- burrows, shafts and passages have earth behind them, not sky ---------- */
function earthBacks() { if (G.vault && G.vault.i === 0) return;
  const L = G.level; if (!PROP_WOOD[G.biome.key] || G.tutorial) return;
  if (!L.backs) {
    const g = L.grid, S = (x, y) => y < 0 || y >= ROWS || x < 0 || x >= L.w || g[y][x] === '#' || g[y][x] === 'i'; L.backs = new Map();
    for (let x = 0; x < L.w; x++) for (let y = 2; y < ROWS; y++) {
      if (S(x, y) || 'B~quD'.includes(g[y][x])) continue;
      const deep = y - SURFACE; let roof = 0; for (let k = 1; k <= 3 && !roof; k++) if (S(x, y - k)) roof = S(x, y - k - 1) ? k : -1;
      let floor = 0; for (let k = 1; k <= 3 && !floor; k++) if (S(x, y + k)) floor = k;
      const thorny = y + 1 < ROWS && g[y + 1][x] === '^' || g[y][x] === '^';
      if (roof > 0 && floor && roof + floor < 5 || deep >= 1 && !thorny && g[y][x] !== '^' && (roof > 0 || !S(x, SURFACE + 1) && !S(x, SURFACE + 2))) L.backs.set(x + ',' + y, deep >= 1 && roof <= 0 ? .55 : 1);
    }
    for (let y = 0; y < SURFACE + 1; y++) for (let x = 0; x < L.w; x++) {         // an overhang is not a burrow: it needs a wall at one end, or some length
      if (!L.backs.has(x + ',' + y)) continue; let n = 1; while (L.backs.has((x + n) + ',' + y)) n++;
      if (n < 5 && !S(x - 1, y) && !S(x + n, y)) for (let q = 0; q < n; q++) L.backs.delete((x + q) + ',' + y); x += n;
    }
  }
  const c0 = Math.floor(G.cam.x / T) - 1, c1 = c0 + Math.ceil(W / T) + 3;
  for (let x = c0; x <= c1; x++) for (let y = 0; y < ROWS; y++) { const k = L.backs.get(x + ',' + y); if (!k) continue; const c = groundLook(x), r = hash2(x, y + 9); inkBox(x * T, y * T, T, T, shadeHex(c.ground, -46)); inkBox(x * T + r * 10, y * T + 3 + r * 8, 4, 3, shadeHex(c.ground, r > .5 ? -58 : -36)); inkBox(x * T + (1 - r) * 11, y * T + 11 - r * 6, 3, 2, shadeHex(c.ground, -36)); if (!L.backs.get(x + ',' + (y - 1))) { inkBox(x * T, y * T, T, 5, 'rgba(10,4,14,.28)'); } if (!L.backs.get((x - 1) + ',' + y) && isSolidTile(tileAt(x - 1, y))) inkBox(x * T, y * T, 4, T, 'rgba(10,4,14,.22)'); }
}
function drawTiles__props(previous, t) { earthBacks(); drawKingHall(t); drawSupports(t); drawUpdrafts(t); drawUndersides(); previous(t); drawSpentCrystals(t); }
