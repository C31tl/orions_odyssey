/* =====================================================================
   THE SECOND PASS  -  Umbra's hollow, the islands on the world map, the little picture windows and the Kings' stage
   ===================================================================== */

/* ---------- Umbra's hollow: broken towers, dead trees, and nothing that hangs in the air ---------- */
function deadTree(g, x, y, len, w, lean, col, lit, seed) {
  const grow = (x0, y0, a, l, wd, d) => {
    const bend = (hash2(seed + d, Math.round(x0 * 3 + y0)) - .5) * .7, x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l, cx = x0 + Math.cos(a + bend) * l * .55, cy = y0 + Math.sin(a + bend) * l * .55;
    for (const [c, k, o] of [[col, 1, 0], [lit, .3, -wd * .28]]) { if (o && wd < 2) continue; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, X = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, Y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1; g[i ? 'lineTo' : 'moveTo'](X - wd * k * (1 - u * .42) / 2 + o, Y); } for (let i = 8; i >= 0; i--) { const u = i / 8, X = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, Y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1; g.lineTo(X + wd * k * (1 - u * .42) / 2 + o, Y); } g.closePath(); g.fill(); }
    if (d < 5 && wd > .9) for (const s of d ? [-1, 1] : [-1, .15, 1]) { const r = hash2(seed + d * 7, Math.round(s * 9 + x1)); if (d > 1 && r < .16) continue; grow(x1, y1, a + s * (.34 + r * .42), l * (.6 + r * .2), wd * .58, d + 1); }
  };
  poly(g, [[x - w * 1.5, y + 4], [x - w * .5, y - len * .3], [x + w * .5, y - len * .3], [x + w * 1.7, y + 4]], col); grow(x, y, -Math.PI / 2 + lean, len, w, 0);
}
function ruin(g, x, y, s, seed, col, lit) {                 // what is left of a tower or an archway
  const px = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * s, y + b * s, w * s, h * s); };
  if (seed % 2) { px(-9, -64, 18, 70, col); px(-9, -64, 2, 70, lit); px(-12, -60, 24, 5, col); for (const [a, h] of [[-12, 9], [-4, 5], [5, 11]]) px(a, -60 - h, 6, h + 1, col); px(-12, -69, 1.4, 9, lit); px(5, -71, 1.4, 11, lit); px(-2, -44, 4, 9, '#d07aff'); px(-2, -25, 4, 8, '#a24bd8'); }
  else { px(-26, -50, 9, 56, col); px(16, -36, 9, 42, col); px(-26, -50, 1.6, 56, lit); px(16, -36, 1.6, 42, lit); g.strokeStyle = col; g.lineWidth = 8 * s; g.beginPath(); g.arc(x - 1 * s, y - 40 * s, 21 * s, Math.PI, Math.PI * 1.72); g.stroke(); px(-30, -54, 17, 5, col); }
}
PAINTERS.void.layers = [
  [.05, g => {
    const h = x => 196 + Math.sin(x * TAU / BG_P * 2) * 10; for (let i = 0; i < 26; i++) wrapped(i * 38 + 10, x => { const t = 40 + hash2(i, 51) * 74, w = 15 + hash2(i, 52) * 20, y = h(x); poly(g, [[x - w, y + 20], [x - w * .34, y - t * .5], [x - w * .1, y - t], [x + w * .16, y - t * .68], [x + w * .42, y - t * .42], [x + w, y + 20]], '#4a1c66'); poly(g, [[x - w, y + 20], [x - w * .34, y - t * .5], [x - w * .1, y - t], [x - w * .16, y - t * .4]], '#6b2f8c'); });
    for (let i = 0; i < 5; i++) wrapped(i * BG_P / 5 + 70, x => ruin(g, x, h(x) - 2, .9 + hash2(i, 54) * .4, i, '#3b1455', '#8a45b0')); ridge(g, h, '#451a5e', '#230a38', 190);
    const fog = g.createLinearGradient(0, 150, 0, 226); fog.addColorStop(0, 'rgba(196,90,220,0)'); fog.addColorStop(1, 'rgba(196,90,220,.42)'); g.fillStyle = fog; g.fillRect(0, 150, BG_P, 140);
  }],
  [.15, g => {
    const h = x => wave(x, 216, [[8, 4], [4, 13]]); ridge(g, h, '#2f0f47', '#14041f', 208); for (let i = 0; i < 5; i++) wrapped(i * BG_P / 5 + 40, x => deadTree(g, x, h(x) + 6, 46 + hash2(i, 55) * 26, 13 + hash2(i, 56) * 6, (hash2(i, 57) - .5) * .34, '#270b3c', '#5d2a80', i * 13 + 3));
  }],
  [.34, g => {
    const h = x => wave(x, 243, [[6, 5], [2, 17]]); ridge(g, h, '#1b072b', '#08010f', 236);
    for (let i = 0; i < 40; i++) wrapped(i * BG_P / 40 + 9, x => { const y = h(x) + 6, k = hash2(i, 53), dir = hash2(i, 58) > .5 ? 1 : -1; if (i % 5 === 2) { for (const [o, t] of [[-6, 11], [0, 19], [6, 9]]) { poly(g, [[x + o - 3.4, y], [x + o - 2, y - t], [x + o + .6, y - t - 4], [x + o + 3.4, y]], '#7a35b4'); poly(g, [[x + o - 3.4, y], [x + o - 2, y - t], [x + o + .6, y - t - 4], [x + o - .4, y]], '#c98aff'); } } else { g.strokeStyle = '#1b072b'; g.lineCap = 'round'; for (let b = 0; b < 3; b++) { g.lineWidth = 3 - b * .7; const r = 13 + k * 20 + b * 7; g.beginPath(); g.moveTo(x + b * 3, y); g.quadraticCurveTo(x + dir * r * .1, y - r * 1.5, x + dir * (r + b * 4), y - r * .7); g.stroke(); for (let q = 1; q < 5; q++) { const u = q / 5, X = lerp(x, x + dir * r, u * u), Y = y - Math.sin(u * 2.1) * r * .98; poly(g, [[X - 1.4, Y], [X + dir * 1.5, Y - 5], [X + 1.6, Y]], '#1b072b'); } } } });
  }]
];
PROP_WOOD.void = ['#2a1440', '#6d3f96'];
function drawStilt__void(previous, key, x, y0, y1, seed) {
  if (key !== 'void') return previous(key, x, y0, y1, seed); const h = y1 - y0; if (h < 3) return;
  for (let y = y1; y > y0; y -= 9) { const q = Math.min(9, y - y0), o = (hash2(seed, y >> 3) - .5) * 1.6; inkBox(x - 3.6 + o, y - q, 7.2, q, '#2a1440'); inkBox(x - 3.6 + o, y - q, 1.6, q - 1.2, '#6d3f96'); inkBox(x - 2 + o, y - q, 5, 1, '#432262'); } inkBox(x - 6, y1 - 3.5, 12, 3.5, '#3a1d56'); inkBox(x - 6, y1 - 3.5, 12, 1, '#7d4cab'); inkBox(x - 5.6, y0, 11, 3, '#3a1d56');
}
function drawDeck__void(previous, x, y, tx, ty, b) {
  if (b.key !== 'void') return previous(x, y, tx, ty, b); const L = tileAt(tx - 1, ty) !== '=', R = tileAt(tx + 1, ty) !== '=', r = hash2(tx, ty + 3);
  inkBox(x, y, T, 8, '#4a2a6e'); inkBox(x, y, T, 1.8, '#b98ae6'); inkBox(x, y + 1.8, T, 1, '#6d44a0'); inkBox(x, y + 6.4, T, 1.6, '#25113a'); inkBox(x + (tx % 2 ? 5 : 11), y + 2.6, 1, 4, '#25113a'); if (r > .6) inkBox(x + r * 9, y + 4, 3, 1, '#7d4cab'); for (let i = 0; i < 3; i++) if (hash2(tx * 3 + i, ty) > .45) inkBox(x + 2 + i * 5, y + 8, 2, 1 + hash2(i, tx) * 5, '#5a2384');
  if (L) inkBox(x - 1, y - .5, 3, 9, '#7d4cab'); if (R) inkBox(x + T - 2, y - .5, 3, 9, '#331a50');
}

/* ---------- the islands of the world map: cliffs of the land's own earth, and small copies of its real trees ---------- */
const isleArt = {};
const ISLE_PLANTS = [
  [['blossoms', -31, -3, .2, 1], ['oaks', -18, -10, .2, 0], ['oaks', 40, -2, .15, 2], ['blossoms', 4, -13, .16, 3]],
  [['acacias', -30, -3, .23, 0], ['baobabs', 30, -6, .2, 1], ['acacias', 6, -13, .16, 2], ['boulders', 42, 3, .12, 1]],
  [['pines', -38, 0, .2, 0], ['pines', -27, -8, .25, 1], ['pines', -12, -12, .22, 2], ['pines', 16, -13, .22, 3], ['pines', 28, -9, .26, 4], ['pines', 39, -1, .2, 5]],
  [['peaks', -20, -6, .26, 1], ['peaks', 24, -7, .3, 2], ['snowpines', -38, 1, .17, 0], ['snowpines', 41, 1, .17, 2]],
  [['pyramids', 24, -6, .26, 0], ['pyramids', -4, -12, .17, 1], ['oases', -32, -1, .2, 0]]
];
function isleOf(i, open) {
  const id = i + (open ? 'o' : 's'); if (isleArt[id]) return isleArt[id]; const R = 4, w = 150, h = 120, c = newCanvas(w * R, h * R), g = c.getContext('2d'), b = BIOMES[i], seed = i + 5, X = 75, Y = 72, edge = (rx, ry) => { g.beginPath(); for (let k = 0; k <= 56; k++) { const a = k / 56 * TAU, q = 1 + Math.sin(a * 3 + seed) * .05 + Math.sin(a * 5 + seed * 2) * .04 + Math.sin(a * 9 + seed) * .015; g[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * rx * q, Y + Math.sin(a) * ry * q); } g.closePath(); }, up = (dy, f) => { g.save(); g.translate(0, dy); f(); g.restore(); };
  g.scale(R, R); const sand = ['#e8d49a', '#e6c27c', '#b8a878', '#dff2fb', '#f0d79c'][i];
  up(9, () => { edge(55, 25); g.fillStyle = shadeHex(sand, -26); g.fill(); }); up(7.4, () => { edge(55, 25); g.fillStyle = sand; g.fill(); });      // the beach
  for (let k = 7; k >= 0; k--) up(k, () => { edge(49, 21.5); g.fillStyle = k > 5 ? b.groundDark : k > 2 ? mixHex(b.ground, b.groundDark, (k - 2) / 4) : b.ground; g.fill(); });                     // the cliff, darker as it goes down
  g.save(); g.beginPath(); g.rect(0, Y, w, 40); g.clip(); up(7, () => { edge(49, 21.5); g.clip(); }); for (let k = 0; k < 90; k++) { const x = X - 50 + hash2(k, 31 + i) * 100, y = Y + 4 + hash2(k, 32) * 28; g.fillStyle = hexA(k % 2 ? mixHex(b.ground, '#fff0d0', .35) : '#1c0a1c', .3); g.fillRect(x, y, 2 + hash2(k, 33) * 4, 1); } g.restore();
  edge(49, 21.5); g.fillStyle = b.topDark; g.fill(); up(-1.4, () => { edge(48.4, 21); g.fillStyle = b.top; g.fill(); g.clip(); const L = mixHex(b.top, '#ffffff', .24), D = b.topDark;
    for (let k = 0; k < 14; k++) disc(g, X - 46 + hash2(k, 41 + i) * 92, Y - 18 + hash2(k, 42) * 36, 9 + hash2(k, 43) * 11, 3 + hash2(k, 44) * 3, hexA(k % 2 ? L : D, .3)); for (let k = 0; k < 170; k++) { const x = X - 48 + hash2(k, 45 + i) * 96, y = Y - 20 + hash2(k, 46) * 40, q = hash2(k, 47); g.fillStyle = hexA(q > .5 ? L : D, .8); if (i === 3 || i === 4) g.fillRect(x, y, 3 + q * 4, .8); else { g.fillRect(x, y - 2, .8, 2); g.fillRect(x + 1.4, y - 1.4, .8, 1.4); } } });
  for (const [n, dx, dy, s, k] of ISLE_PLANTS[i]) { const m = markSprite(n, 230, k, '#ffffff'), W1 = m.width / 3 * s, H1 = m.height / 3 * s; disc(g, X + dx, Y + dy + .6, 34 * s, 5 * s + 1, 'rgba(12,14,40,.26)'); g.drawImage(m, X + dx - W1 / 2, Y + dy - H1 + 14 * s, W1, H1); }
  if (i === 0) { poly(g, [[X + 18, Y - 3], [X + 21, Y - 22], [X + 28, Y - 22], [X + 31, Y - 3]], '#ead9b4'); poly(g, [[X + 26, Y - 22], [X + 28, Y - 22], [X + 31, Y - 3], [X + 27, Y - 3]], '#c9b086'); poly(g, [[X + 19, Y - 21], [X + 24.5, Y - 30], [X + 30, Y - 21]], '#b4534a'); g.fillStyle = '#6b4226'; g.fillRect(X + 23, Y - 9, 3.4, 6); }
  if (i === 3) { disc(g, X + 2, Y - 4, 9, 7.4, '#8fbfe0'); disc(g, X + 1.4, Y - 4.8, 8.4, 6.8, '#f4fbff'); g.fillStyle = '#f4fbff'; g.fillRect(X - 7, Y - 4, 17, 2); g.fillStyle = '#3d5a78'; g.fillRect(X - .6, Y - 6, 5, 5); }
  if (!open) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(22,40,88,.72)'; g.fillRect(0, 0, c.width, c.height); g.restore(); }
  return (isleArt[id] = c);
}
/* the same trees and hills, for the far shores on each kingdom's own map */
function mapScenery(i, x, y, t) {
  const id = 'far' + i; if (!isleArt[id]) { const R = 4, c = newCanvas(150 * R, 90 * R), g = c.getContext('2d'); g.scale(R, R); for (const [n, dx, dy, s, k] of ISLE_PLANTS[i]) { const m = markSprite(n, 230, k, '#ffffff'), W1 = m.width / 3 * s, H1 = m.height / 3 * s; disc(g, 75 + dx, 72 + dy + .6, 34 * s, 5 * s + 1, 'rgba(12,14,40,.22)'); g.drawImage(m, 75 + dx - W1 / 2, 72 + dy - H1 + 14 * s, W1, H1); } isleArt[id] = c; }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(isleArt[id], x - 75, y - 72, 150, 90); if (i === 0) { ctx.translate(x + 26, y - 5); ctx.scale(.42, .42); drawWindmill(0, 0, t); } ctx.restore();
}
function drawIsle(i, x, y, t, open) {
  ctx.globalAlpha = .4 + Math.sin(t * 2 + i) * .16; ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 1.4; for (const o of [0, 1]) { const k = 1 + ((t * .22 + i * .3 + o * .5) % 1) * .1; ctx.globalAlpha = .55 * (1 - (k - 1) * 10); ctx.beginPath(); for (let q = 0; q <= 40; q++) { const a = q / 40 * TAU, s = i + 5, w = 1 + Math.sin(a * 3 + s) * .05 + Math.sin(a * 5 + s * 2) * .04; ctx[q ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 55 * w * k, y + 9 + Math.sin(a) * 25 * w * k); } ctx.stroke(); } ctx.globalAlpha = 1;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(isleOf(i, open), x - 75, y - 72, 150, 120); ctx.restore();
  if (i === 0) { ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 1.6; for (let k = 0; k < 4; k++) { const a = t * .9 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x + 24.5, y - 21); ctx.lineTo(x + 24.5 + Math.cos(a) * 11, y - 21 + Math.sin(a) * 11); ctx.stroke(); } disc(ctx, x + 24.5, y - 21, 1.6, 1.6, '#7a4a2a'); }
}

/* ---------- the picture windows of the tutorial and the daily challenge show the real country ---------- */
const WINDOW_LAND = ['oaks', 'acacias', 'pines', 'peaks', 'pyramids'], windowArt = {};
function windowScene(b, w, h, ground, night) {
  const id = [b, w, h, ground, night ? 1 : 0].join('.'); if (windowArt[id]) return windowArt[id]; const R = 4, c = newCanvas(w * R, h * R), g = c.getContext('2d'), B = BIOMES[b], sky = night ? ['#0a1034', '#1c2a62', '#4a5a98'] : [['#4a9ae8', '#9fd2fa', '#eaf8ff'], ['#7a4a86', '#f08a5a', '#ffd88a'], ['#12404c', '#2f7868', '#a8dca8'], ['#22408c', '#6a9ad8', '#dff4ff'], ['#6a4a9a', '#ea8a96', '#ffd8a8']][b], gy = h - ground;
  g.scale(R, R); const s = g.createLinearGradient(0, 0, 0, gy); sky.forEach((q, i) => s.addColorStop(i / 2, q)); g.fillStyle = s; g.fillRect(0, 0, w, h);
  if (night) { for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(240,244,255,' + (.35 + hash2(i, 3) * .6) + ')'; const q = hash2(i, 4) > .85 ? 1 : .6; g.fillRect(hash2(i, 1) * w, hash2(i, 2) * gy * .8, q, q); } const q = g.createRadialGradient(w * .82, h * .22, 4, w * .82, h * .22, 26); q.addColorStop(0, 'rgba(220,230,255,.5)'); q.addColorStop(1, 'rgba(220,230,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); disc(g, w * .82, h * .22, 7.4, 7.4, '#f4f6ff'); disc(g, w * .82 - 2.4, h * .22 - 1, 1.6, 1.3, '#d0d8ee'); disc(g, w * .82 + 2, h * .22 + 2, 1.9, 1.5, '#d0d8ee'); }
  else for (let i = 0; i < 4; i++) { const x = hash2(i, 5 + b) * w, y = h * (.14 + hash2(i, 6) * .26), k = .6 + hash2(i, 7) * .5; for (const [dx, dy, r] of [[-9, 1.4, 5], [0, -1, 7], [9, 1.6, 5]]) disc(g, x + dx * k, y + dy * k, r * 1.5 * k, r * .8 * k, 'rgba(255,255,255,' + (b === 2 ? .16 : .62) + ')'); }
  const tint = q => night ? mixHex(q, '#16224e', .72) : q, far = night ? '#2a3a70' : mixHex(sky[1], sky[2], .4), mid = night ? '#1c2c58' : mixHex(B.top, sky[1], .5);
  g.fillStyle = far; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, gy - h * .26 - Math.abs(Math.sin(x * .045 + b)) * h * .15 - Math.sin(x * .13) * 2); g.lineTo(w, h); g.fill(); g.fillStyle = mid; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, gy - h * .1 - Math.sin(x * .035 + 2 + b) * h * .06); g.lineTo(w, h); g.fill();
  for (let i = 0; i < Math.ceil(w / 46); i++) { const m = markSprite(WINDOW_LAND[b], 230, i + 1, night ? '#5a6cb0' : '#ffffff'), k = h / 270 * (.62 + hash2(i, 8 + b) * .22), W1 = m.width / 3 * k, H1 = m.height / 3 * k; g.globalAlpha = .82; g.drawImage(m, 14 + i * 46 + hash2(i, 9) * 18 - W1 / 2, gy - H1 + 14 * k + 1, W1, H1); } g.globalAlpha = 1;
  g.imageSmoothingEnabled = false; g.drawImage(earthBand(B), 40, 0, w * 1.5, (ground + 7) * 1.5, 0, gy - 6.6, w, ground + 7); if (night) { g.fillStyle = 'rgba(14,20,70,.5)'; g.fillRect(0, gy - 3, w, ground + 4); }
  return (windowArt[id] = c);
}
let windowNight = false;
function view(x, y, w, h, b, paint, ground = 14) {
  const gy = y + h - ground; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingEnabled = true; ctx.drawImage(windowScene(b, w, h, ground, windowNight), x, y, w, h); paint(x, gy, BIOMES[b]); ctx.restore();
  for (const [o, c, l] of [[0, '#5c3a1c', 3.4], [0, '#b9824a', 1.8], [-.6, '#e2b478', .6]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.strokeRect(x + o, y + o, w - o * 2, h - o * 2); }
}

/* ---------- the Kings' stage: five carved steps, each cut from that King's own country ---------- */
function drawPodium(b, x, y, w, h, lit) {
  const top = b.key === 'ice' ? '#f4fbff' : b.top; ctx.fillStyle = 'rgba(16,6,20,.45)'; ctx.fillRect(x - w / 2 - 2, y + 2, w + 4, h); const c = earthBand(b); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 60 + b.name.length * 40, 12, w, h, x - w / 2, y + 2, w, h); ctx.restore();
  ctx.fillStyle = 'rgba(255,240,210,.22)'; ctx.fillRect(x - w / 2, y + 4, 1.4, h - 2); ctx.fillStyle = 'rgba(16,4,24,.36)'; ctx.fillRect(x + w / 2 - 3, y + 4, 3, h - 2); ctx.fillStyle = '#5c3a1c'; ctx.fillRect(x - w / 2 - 3, y - 1, w + 6, 6); ctx.fillStyle = lit ? '#ffd75a' : '#d8a24e'; ctx.fillRect(x - w / 2 - 2, y, w + 4, 4); ctx.fillStyle = '#fff0b8'; ctx.fillRect(x - w / 2 - 2, y, w + 4, 1); ctx.fillStyle = top; ctx.fillRect(x - w / 2 + 1, y - 1.4, w - 2, 1.8);
}
function crownSpot(kind, s, flip) {                             // where the top of the head is, from the drawing itself
  if (kind === 'scorpion') return [(flip ? -1 : 1) * 5 * s, -5.4 * s];      // its tail stands higher than its head
  const q = ART[kind].body, first = q.findIndex(r => /[^. ]/.test(r)); let lo = 99, hi = 0; for (let k = first; k < first + 3; k++) for (let i = 0; i < q[k].length; i++) if (!'. '.includes(q[k][i])) { lo = Math.min(lo, i); hi = Math.max(hi, i); }
  return [((lo + hi + 1) / 2 - q[0].length / 2) * s * (flip ? -1 : 1), -(q.length - first) * s];
}
