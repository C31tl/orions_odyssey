/* =====================================================================
   THE SIDE STAGE  -  the same land as in the levels, for every place that has no level under it: the side games and the
   title page.  A strip of earth is painted once for each land and laid end to end without a join.
   ===================================================================== */
const BAND_W = 1024, BAND_UP = 10, BAND_H = 112, bands = {};
function earthBand(b) {
  const id = b.key + b.ground + b.top; if (bands[id]) return bands[id]; const keep = [G.level, G.biome, SIG.parts], over = 48, cols = Math.ceil((BAND_W + over) / T) + PIECE, top = 12, strip = newCanvas(BAND_W + over, BAND_H), g = strip.getContext('2d');
  try {
    G.level = { w: cols, grid: Array.from({ length: ROWS }, (_, y) => Array(cols).fill(y >= top ? '#' : ' ')), places: null }; G.biome = b; SIG.parts = [];
    for (let n = 0; n * PIECE * T < BAND_W + over; n++) { const q = earthNow(n); if (q.c) g.drawImage(q.c, 0, top * T - BAND_UP, PIECE * T, BAND_H, n * PIECE * T, 0, PIECE * T, BAND_H); }
  } finally { [G.level, G.biome, SIG.parts] = keep; }
  const c = newCanvas(BAND_W, BAND_H), q = c.getContext('2d'); q.drawImage(strip, 0, 0); const A = q.getImageData(0, 0, over, BAND_H), B = g.getImageData(BAND_W, 0, over, BAND_H);      // the end runs on into the beginning
  for (let y = 0; y < BAND_H; y++) for (let x = 0; x < over; x++) if (x / over < BAYER[(x & 3) + (y & 3) * 4] + .5) { const i = (y * over + x) * 4; for (let k = 0; k < 4; k++) A.data[i + k] = B.data[i + k]; }
  q.putImageData(A, 0, 0); return (bands[id] = c);
}
function layBand(b, camX, x0, x1, y, bottom) {              // from x0 to x1 on the screen, its surface at y
  const c = earthBand(b), was = ctx.imageSmoothingEnabled, h = Math.min(BAND_H, Math.ceil(bottom - y) + BAND_UP); ctx.imageSmoothingEnabled = false; if (x1 <= x0) return;
  for (let x = x0; x < x1;) { const s = (((x + camX) % BAND_W) + BAND_W) % BAND_W, n = Math.min(BAND_W - s, x1 - x); ctx.drawImage(c, s, 0, n, h, x, y - BAND_UP, n, h); x += n; }
  if (bottom > y + BAND_H - BAND_UP) { ctx.fillStyle = mixHex(b.groundDark, '#170a24', .5); ctx.fillRect(x0, y + BAND_H - BAND_UP - 1, x1 - x0, bottom - y - BAND_H + BAND_UP + 1); } ctx.imageSmoothingEnabled = was;
}
function miniGround(b, camX, y, w, bottom, gaps) {
  let at = -4; const cuts = (gaps || []).map(q => [q.x - camX, q.x + q.w - camX]).filter(q => q[1] > -4 && q[0] < w + 4).sort((p, q) => p[0] - q[0]);
  for (const [a, z] of cuts) { layBand(b, camX, at, a, y, bottom); ravine(b, a, z, y, bottom); at = z; } layBand(b, camX, at, w + 4, y, bottom);
  if (b.key === 'grass' || b.key === 'forest') for (let tx = Math.floor(camX / T); tx < (camX + w) / T + 1; tx++) { const x = tx * T - camX, r = hash2(tx, 21), sw = Math.sin(G.time * 2 + tx) * 1.2; if (cuts.some(q => x + 14 > q[0] && x < q[1])) continue; ctx.fillStyle = b.top; ctx.fillRect(x + 3 + sw, y - 4, 1.6, 4); ctx.fillRect(x + 10 + sw, y - 6, 1.6, 6); if (r > .84) smallFlower(x + 7, y, sw, r); }
}
function smallFlower(x, y, sw, r) { ctx.fillStyle = '#2f7a28'; ctx.fillRect(x, y - 7, 1.5, 7); ctx.fillStyle = r > .95 ? '#ff7d9c' : r > .9 ? '#ffe45c' : '#f6f2ff'; ctx.fillRect(x - 3 + sw, y - 11, 8, 3); ctx.fillRect(x - .5 + sw, y - 13.5, 3, 8); ctx.fillStyle = '#ffb43a'; ctx.fillRect(x - .5 + sw, y - 11, 3, 3); }
function ravine(b, a, z, y, bottom) {                       // steep walls going down into the dark, stakes at the foot
  const w = z - a, g = ctx.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, mixHex(b.groundDark, '#1a0a22', .5)); g.addColorStop(1, '#0d0614'); ctx.fillStyle = g; ctx.fillRect(a, y, w, bottom - y);
  for (let i = 0; y + i * 5 < bottom; i++) { const k = i * 5, l = 3 + hash2(i, Math.floor(a)) * 3 + k * .1, r = 3 + hash2(Math.floor(a), i) * 3 + k * .1; ctx.fillStyle = mixHex(b.groundDark, '#1a0a22', Math.min(.8, .1 + k * .016)); ctx.fillRect(a, y + k, l, 5); ctx.fillRect(z - r, y + k, r, 5); ctx.fillStyle = mixHex(b.ground, '#1a0a22', Math.min(.85, .12 + k * .018)); ctx.fillRect(z - r, y + k, 1, 4); }
}
/* a ledge stands on something: two pillars down to the ground */
function miniLedge(b, x, y, w) {
  const gy = miniView().gy, px = (dx, dy, a, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx), Math.round(y + dy), a, h); };
  for (const dx of [9, w - 17]) { for (let k = 8, i = 0; y + k < gy; k += 8, i++) { const s = hash2(i, dx + Math.round(x)) > .5 ? 1 : 0; px(dx + s, k, 8, 8, '#7a4f26'); px(dx + s, k, 7, 7, '#b98246'); px(dx + s, k, 2, 7, '#dcae6c'); } px(dx - 2, 6, 12, 3, '#8d6030'); px(dx - 2, gy - y - 3, 12, 3, '#8d6030'); }
  px(-1, -1, w + 2, 9, '#5e3a18'); px(0, 0, w, 7, '#c9965a'); px(0, 0, w, 2, '#f4dca0'); px(0, 5, w, 2, '#9c6c38'); for (let i = 5; i < w - 6; i += 12) { px(i, 2, 5, 1, '#a87840'); px(i + 2, 3, 1, 2, '#a87840'); } for (let i = 3; i < w; i += 7) px(i, 8, 3, 2, i % 2 ? '#d8543e' : '#e8a53a');
}
/* the big shapes of a land, standing a little way back */
function standing(name, camX, share, gap, gy, w, s, tint, a = 1) {
  const off = camX * share; for (let i = Math.floor(off / gap) - 1; i < (off + w) / gap + 1; i++) { const c = markSprite(name, gap, Math.abs(i), tint || '#ffffff'), W1 = c.width / 3 * s, H1 = c.height / 3 * s; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, i * gap - off + hash2(i, 8) * gap * .3 - W1 / 2, gy - H1 + 14 * s, W1, H1); ctx.restore(); }
}
/* running water: a lit surface, darker below, with the light broken up on it */
function river(x0, x1, y, bottom, t, night, pace) {
  const g = ctx.createLinearGradient(0, y, 0, bottom); g.addColorStop(0, night ? '#3f78b8' : '#5cc4dc'); g.addColorStop(.45, night ? '#1f4a86' : '#2f8fb4'); g.addColorStop(1, night ? '#0d2550' : '#15587e'); ctx.save(); ctx.globalAlpha *= .86; ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, bottom - y); ctx.restore();
  for (let x = Math.floor(x0 / 3) * 3; x < x1; x += 3) { const h = Math.round(Math.sin(x * .07 - t * 3) * 1.3 + Math.sin(x * .19 - t * 5) * .8); ctx.fillStyle = night ? '#bcdcff' : '#f0fdff'; ctx.fillRect(x, y + h - 1, 3, 1.6); ctx.fillStyle = night ? 'rgba(130,180,240,.6)' : 'rgba(170,236,246,.75)'; ctx.fillRect(x, y + h + .6, 3, 2); }
  for (let i = 0; i < 34; i++) { const z = hash2(i, 91), l = 4 + z * 13, x = ((hash2(i, 92) * (x1 - x0) + t * pace * (.6 + z)) % (x1 - x0 + 24)) - 12 + x0, d = 5 + (i % 6) * 5; ctx.fillStyle = 'rgba(' + (night ? '170,205,255,' : '226,250,252,') + (.55 - d * .012) + ')'; ctx.fillRect(x, y + d, l, 1); if (i % 3 === 0) ctx.fillRect(x + 3, y + d + 1, l * .4, 1); }
}
