/* =====================================================================
   SET PIECES  -  the travelling mechanisms, built out of whatever the
   kingdom is made of, so they look found there and not brought along.
   ===================================================================== */
const KINGDOM_STUFF = {
  grass:   { rock: ['#5f6156', '#8b8d7c', '#b5b79f'], turf: ['#3f9a3c', '#7fd45c'], cap: ['#8e2f2a', '#d8503f', '#ffe9cf'], stem: '#efe0c0' },
  savanna: { rock: ['#7d4a30', '#b0714a', '#dba070'], turf: ['#a98230', '#e0be5c'], cap: ['#8a5418', '#d98f34', '#fff0c4'], stem: '#ecd6aa' },
  forest:  { rock: ['#3f4a44', '#64746a', '#8fa092'], turf: ['#2f7040', '#5cab58'], cap: ['#4b2a72', '#8a56c0', '#f0dcff'], stem: '#d8cdb0' },
  ice:     { rock: ['#4a78a8', '#8cbde2', '#d8f1ff'], turf: ['#b4d8ee', '#ffffff'], cap: ['#2c6a9c', '#62b4e0', '#effbff'], stem: '#dcecf6' },
  desert:  { rock: ['#8d6636', '#c4965a', '#ecc88c'], turf: ['#c79c50', '#f0d38c'], cap: ['#8c4a2c', '#cf7c48', '#ffe6b4'], stem: '#f0dcb0' }
};
/* the turf at a place: what grows on an object is what grows around it */
const turfAt = x => { const b = G.level && G.biome ? groundLook(Math.floor(x / T)) : null; return b && b.top ? [b.topDark, b.top] : stuff().turf; };
const stuff = () => KINGDOM_STUFF[G.biome && G.biome.key] || KINGDOM_STUFF.grass;

/* a slab of living rock: level on top, broken underneath, with facets, a lit lip and whatever grows on it */
function drawSlab(x, y, w, tone, seed, grow) {
  const n = Math.max(4, Math.round(w / 8)), low = []; for (let i = 0; i <= n; i++) { const k = i / n, d = 5 + Math.sin(k * Math.PI) * 7 + hash2(seed, i) * 5; low.push([x + k * w, y + (i === 0 || i === n ? 4 : d)]); }
  poly(ctx, [[x - 1, y], [x + w + 1, y], ...low.slice().reverse().map(([a, b]) => [a, b + 1])], shadeHex(tone[0], -26));
  poly(ctx, [[x, y], [x + w, y], ...low.slice().reverse()], tone[0]);
  for (let i = 0; i < n; i++) { const [ax, ay] = low[i], [bx] = low[i + 1], h = (ay - y) * (.45 + hash2(i, seed) * .3); poly(ctx, [[ax + 1, y + 2], [bx - 1, y + 2], [bx - 2.5, y + h], [ax + 2, y + h + 1]], i % 2 ? tone[1] : shadeHex(tone[1], -12)); }
  ctx.fillStyle = tone[2]; ctx.fillRect(x, y, w, 2); ctx.fillStyle = shadeHex(tone[1], 8); ctx.fillRect(x + 1, y + 2, w - 2, 1);
  if (grow) for (let i = 0; i < w / 6; i++) { const h = hash2(seed + i, 7); if (h > .62) continue; ctx.fillStyle = h > .3 ? grow[0] : grow[1]; ctx.fillRect(x + 2 + i * 6, y - 1 - h * 4, 1.6, 2 + h * 4); }
}

/* red rock and blue rock. The one asleep is only an outline of dust, with crumbs drifting where it will stand. */
const SWAP_ROCK = { 3: ['#8a3b2c', '#c0604a', '#eb9a7c'], 4: ['#33557c', '#5582b0', '#97c2e6'] };
function drawSwapStone(m) {
  const tone = SWAP_ROCK[m.c], x = m.x, w = m.w, y = m.y, cx = x + w / 2, seed = Math.round(x);
  m.show = approach(m.show === undefined ? +m.on : m.show, +m.on, .09);
  if (m.show < 1) { const a = 1 - m.show; ctx.globalAlpha = a * .30; drawSlab(x, y, w, tone, seed); ctx.globalAlpha = a * .8; ctx.fillStyle = tone[1]; for (let i = 0; i < 9; i++) ctx.fillRect(x + hash2(i, seed) * w, y + 4 + ((hash2(seed, i) * 14 + G.time * 5) % 15), 2, 2); ctx.globalAlpha = 1; }
  if (m.show <= 0) return;
  ctx.globalAlpha = m.show; drawSlab(x, y, w, tone, seed, turfAt(x + w / 2));
  if (m.c === '3') { disc(ctx, cx, y + 6.5, 2.6, 2.6, '#ffd9a0'); ctx.fillStyle = '#ffd9a0'; for (const [a, b] of [[-5, 0], [4, 0], [-.6, -4.4], [-.6, 3.6]]) ctx.fillRect(cx + a, y + 6 + b, 1.4, 1.4); }
  else { disc(ctx, cx, y + 6.5, 3.2, 3.2, '#dcefff'); disc(ctx, cx + 1.6, y + 5.8, 2.7, 2.7, tone[1]); }
  ctx.globalAlpha = 1;
}

/* ruins in the kingdom's stone */
function drawRuin(x, y, tx, ty) {
  const r = stuff().rock, k = hash2(tx, ty), off = ty % 2 ? 0 : 8, top = tileAt(tx, ty - 1) !== tileAt(tx, ty);
  ctx.fillStyle = r[0]; ctx.fillRect(x, y, 16, 16);
  for (const [bx, bw] of off ? [[0, 7], [8, 8]] : [[0, 11], [12, 4]]) { ctx.fillStyle = k > .5 ? r[1] : shadeHex(r[1], -9); ctx.fillRect(x + bx, y + 1, bw, 13.5); ctx.fillStyle = r[2]; ctx.fillRect(x + bx, y + 1, bw, 1.4); ctx.fillStyle = shadeHex(r[1], -20); ctx.fillRect(x + bx, y + 12.5, bw, 2); }
  if (k < .3) { ctx.strokeStyle = r[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + 7, y + 7); ctx.lineTo(x + 5, y + 12); ctx.stroke(); }
  if (k > .8) { ctx.strokeStyle = shadeHex(r[1], 22); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x + 8, y + 8, 3.6, .4, 5.4); ctx.stroke(); }
  if (top) { const g = turfAt(x + 8); ctx.fillStyle = g[0]; ctx.fillRect(x, y - 1, 16, 3); ctx.fillStyle = g[1]; ctx.fillRect(x, y - 1, 16, 1.2); ctx.fillStyle = g[0]; for (let i = 0; i < 3; i++) ctx.fillRect(x + 2 + i * 5, y + 2, 2, 1 + hash2(tx, i) * 4); }
}

/* the mine cart: planks and iron, on timber trestles */
function drawTrestle(s, rail) {
  const ok = x => !s.gaps.some(g => Math.abs(x - g) < 17);
  for (let x = s.x0c - 8, i = 0; x < s.end + 8; x += 22, i++) if (ok(x)) { const by = groundUnder(x, rail + 10); if (by - rail > 14) { ctx.fillStyle = '#472f1c'; ctx.fillRect(x - 2.5, rail + 6, 5, by - rail - 6); ctx.fillStyle = '#7a5636'; ctx.fillRect(x - 2.5, rail + 6, 2, by - rail - 6); if (ok(x + 22)) { ctx.strokeStyle = '#5a3c24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, rail + 8); ctx.lineTo(x + 22, by - 2); ctx.stroke(); } } }
  for (let x = s.x0c - 8; x < s.end + 8; x += 4) if (ok(x)) { if (Math.round((x - s.x0c) / 4) % 3 === 0) { ctx.fillStyle = '#5a3c24'; ctx.fillRect(x - 1, rail + 5, 6, 4); ctx.fillStyle = '#8d6640'; ctx.fillRect(x - 1, rail + 5, 6, 1.2); } ctx.fillStyle = '#6a6470'; ctx.fillRect(x, rail + 3, 4.2, 2.4); ctx.fillStyle = '#b6b0ba'; ctx.fillRect(x, rail + 3, 4.2, 1); }
  for (const x of s.rocks) cobble(ctx, x, rail - 3, 8, stuff().rock, Math.round(x));
}
function drawCart(x, y) {
  poly(ctx, [[x - 17, y - 14], [x + 17, y - 14], [x + 13, y + 1], [x - 13, y + 1]], '#3d2716'); poly(ctx, [[x - 15.5, y - 13], [x + 15.5, y - 13], [x + 12, y], [x - 12, y]], '#8a5c34');
  ctx.fillStyle = '#6b4526'; for (let i = -1; i < 2; i++) ctx.fillRect(x + i * 8 - .6, y - 12, 1.2, 12); ctx.fillStyle = '#b07c48'; ctx.fillRect(x - 15, y - 11, 30, 1.4);
  ctx.fillStyle = '#5b5662'; ctx.fillRect(x - 17, y - 15.5, 34, 3); ctx.fillStyle = '#9a94a2'; ctx.fillRect(x - 17, y - 15.5, 34, 1); ctx.fillStyle = '#4a4552'; ctx.fillRect(x - 12, y - 13, 2.4, 13); ctx.fillRect(x + 9.6, y - 13, 2.4, 13);
  for (const d of [-8, 8]) { disc(ctx, x + d, y + 2, 4.6, 4.6, '#2a2430'); disc(ctx, x + d, y + 2, 3.2, 3.2, '#6f6878'); disc(ctx, x + d, y + 2, 1.2, 1.2, '#2a2430'); }
}

/* a little cousin of the balloons in the sky */
function drawRideBalloon(x, y, t) {
  const c = stuff().cap; ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 1; for (const d of [-6, 6]) { ctx.beginPath(); ctx.moveTo(x + d, y + 11); ctx.lineTo(x + d * .8, y + 25); ctx.stroke(); }
  disc(ctx, x, y, 15.5, 16.5, shadeHex(c[0], -18)); disc(ctx, x, y, 14.5, 15.5, c[1]); ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 14.5, 15.5, 0, 0, TAU); ctx.clip(); disc(ctx, x, y, 8.6, 16, c[2]); disc(ctx, x, y, 3.2, 16, c[1]); ctx.fillStyle = 'rgba(30,10,30,.16)'; ctx.fillRect(x + 5, y - 16, 12, 34); disc(ctx, x - 6, y - 7, 3, 4.4, 'rgba(255,255,255,.4)'); ctx.restore();
  poly(ctx, [[x - 7, y + 11], [x + 7, y + 11], [x + 4, y + 16], [x - 4, y + 16]], c[0]); softGlow(x, y + 17, 7, '#ffb04a', .6 + Math.sin(t * 13) * .2);
}
function drawBasket(x, y) { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 9, y - 6, 18, 9); ctx.fillStyle = '#a8743c'; ctx.fillRect(x - 8, y - 5, 16, 7); ctx.fillStyle = '#7a5228'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 6 + i * 4, y - 5, 1.2, 7); ctx.fillRect(x - 8, y - 2, 16, 1); ctx.fillStyle = '#d0a060'; ctx.fillRect(x - 10, y - 7, 20, 2.4); }

/* thorn balls are burrs grown on a stalk, or hung with frost in the cold */
function drawBurr(x, y, t) {
  const key = G.biome.key, c = key === 'ice' ? ['#3f7db4', '#8fcdf0', '#f0fbff'] : key === 'desert' ? ['#4f6a2c', '#86a848', '#ffe9a8'] : key === 'savanna' ? ['#7a4a20', '#b07838', '#ffe6b0'] : ['#3f3020', '#7a5a34', '#f0dcb0'];
  const by = groundUnder(x, y + 12), sway = Math.sin(t * 1.4 + x) * 3; ctx.lineCap = 'round'; for (const [col, w] of [[shadeHex(c[0], -12), 3], [c[1], 1.2]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 2, (y + by) / 2, x, by); ctx.stroke(); }
  for (let i = 1; i < 4; i++) { const yy = y + (by - y) * i / 4, d = i % 2 ? 1 : -1; disc(ctx, x + sway * .8 + d * 5, yy, 5, 2.2, key === 'ice' ? '#bfe6fa' : '#5f8f3c', d * -.5); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + Math.sin(t + x) * .1, u = Math.cos(a), v = Math.sin(a); poly(ctx, [[x + u * 7 - v * 2, y + v * 7 + u * 2], [x + u * 12.5, y + v * 12.5], [x + u * 7 + v * 2, y + v * 7 - u * 2]], i % 2 ? c[2] : shadeHex(c[2], -26)); }
  disc(ctx, x, y, 8.4, 8.4, c[0]); disc(ctx, x - .8, y - 1, 7, 7, c[1]); for (let i = 0; i < 7; i++) ctx.fillStyle = c[0], ctx.fillRect(x - 5 + hash2(i, 3) * 9, y - 5 + hash2(3, i) * 9, 1.6, 1.6);
}

/* where the pull turns over: pale crystals and drifting grit, no tinted window */
function drawFlipField(a, roof, t) {
  for (let i = 0; i < 46; i++) { const up = i % 2, k = ((hash2(i, 43) + t * (up ? -.3 : .3)) % 1 + 1) % 1, x = a + hash2(i, 41) * 30 * T; ctx.globalAlpha = Math.sin(k * Math.PI) * .75; ctx.fillStyle = up ? '#e2d0ff' : stuff().rock[2]; ctx.fillRect(x + Math.sin(t + i) * 3, roof + k * 6 * T, 1.6, 1.6 + hash2(i, 9) * 2.6); } ctx.globalAlpha = 1;
  for (let i = 0; i < 8; i++) { const x = a + 20 + i * 60; softGlow(x, i % 2 ? roof + 3 : GY - 3, 17, '#c9a6ff', .32 + Math.sin(t * 2 + i) * .1); }
}
function drawFlipCrystal(x, y, d) { for (const [dx, w, h] of [[-5, 3, 7], [4, 3, 8], [0, 4, 12]]) { poly(ctx, [[x + dx - w, y], [x + dx - w * .5, y + d * h * .8], [x + dx, y + d * h], [x + dx + w, y]], '#7a62b0'); poly(ctx, [[x + dx - w, y], [x + dx - w * .5, y + d * h * .8], [x + dx, y + d * h], [x + dx, y]], '#dccbff'); } }

function drawToadstool(x, y, q) {
  const s = stuff(), c = s.cap, by = groundUnder(x, y + 8), h = by - y; ctx.fillStyle = shadeHex(s.stem, -40); poly(ctx, [[x - 5, y], [x + 5, y], [x + 8, by], [x - 8, by]], shadeHex(s.stem, -34)); poly(ctx, [[x - 4, y], [x + 1.5, y], [x + 3, by], [x - 6.5, by]], s.stem); for (let i = 1; i < h / 13; i++) { ctx.fillStyle = shadeHex(s.stem, -24); ctx.fillRect(x - 4 - i * .3, y + i * 13, 6, 1.2); }
  disc(ctx, x, y + 3, 13 + q, 4, shadeHex(s.stem, -18)); ctx.fillStyle = c[0]; ctx.beginPath(); ctx.ellipse(x, y + 3, 17 + q, 14 - q * .8, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = c[1]; ctx.beginPath(); ctx.ellipse(x - .6, y + 2, 15 + q, 12 - q * .8, 0, Math.PI, TAU); ctx.fill(); disc(ctx, x - 6, y - 5 + q * .5, 5, 2.4, shadeHex(c[1], 24), -.3);
  for (const [dx, dy, r] of [[-9, -2, 1.8], [-2, -6, 2.4], [6, -4, 2.2], [11, 0, 1.4]]) disc(ctx, x + dx, y + dy + q * .4, r, r * .8, c[2]);
}

/* steps of the northern lights: panes of ice with the light still caught in them */
function drawLightPane(x, y, tx, ty, ch, on, t) {          // a step of frozen light: whole while its turn lasts, only an outline when it does not
  const c = ch === '1' ? ['#8a2f86', '#f07ad4', '#ffd6f4'] : ['#176f80', '#3fd8cc', '#d4fff6'], L = tileAt(tx - 1, ty) !== ch, R = tileAt(tx + 1, ty) !== ch, k = hash2(tx, 5), a = x + (L ? 1 : 0), w = 16 - (L ? 1 : 0) - (R ? 1 : 0);
  if (!on) { ctx.save(); ctx.globalAlpha *= .5 + Math.sin(t * 2.4 + tx) * .12; ctx.fillStyle = c[1]; ctx.fillRect(a, y, w, 1.2); if (tx % 2) ctx.fillRect(a + 2, y + 6.4, w - 5, 1); if (L) ctx.fillRect(a, y, 1.2, 6); if (R) ctx.fillRect(a + w - 1.2, y, 1.2, 6); ctx.globalAlpha *= .5; ctx.fillRect(a, y + 1.2, w, 5.4); ctx.restore(); return; }
  const h = 26 + Math.sin(t * 1.6 + tx * .9) * 7, g = ctx.createLinearGradient(0, y + 6, 0, y + 6 + h); g.addColorStop(0, ch === '1' ? 'rgba(240,122,212,.55)' : 'rgba(63,216,204,.55)'); g.addColorStop(1, 'rgba(120,160,255,0)'); ctx.fillStyle = g; for (let i = 0; i < w; i += 2) ctx.fillRect(a + i, y + 6, 2.05, h * (.55 + .45 * Math.sin((x + i) * .19 + t * 1.9)));      // a curtain of aurora hangs under it
  if (tx % 2) softGlow(x + 8, y + 3, 24, c[1], .34); ctx.fillStyle = c[0]; ctx.fillRect(a, y - .6, w, 8.6); poly(ctx, [[x + 2, y + 7.6], [x + 14, y + 7.6], [x + 9 + k * 3, y + 11 + k * 5], [x + 6, y + 10]], c[0]); ctx.fillStyle = c[1]; ctx.fillRect(a + (L ? 1 : 0), y, w - (L ? 1 : 0) - (R ? 1 : 0), 6.8); poly(ctx, [[x + 1 + k * 4, y + 6.8], [x + 5 + k * 5, y], [x + 9 + k * 5, y], [x + 5 + k * 4, y + 6.8]], c[2]); ctx.fillStyle = '#ffffff'; ctx.fillRect(a, y - .4, w, 1.9);
  const u = (t * .8 + k) % 1; if (tx % 2) disc(ctx, x + 3 + k * 10, y - u * 16, 1.1, 1.1, 'rgba(255,255,255,' + (1 - u) + ')');
}

/* ground that will not hold for long: cracked stone, loose underneath */
function drawCrumble(x, y, tx, ty) {
  const r = stuff().rock, k = hash2(tx, ty), L = tileAt(tx - 1, ty) !== '%', R = tileAt(tx + 1, ty) !== '%';
  poly(ctx, [[x, y], [x + 16, y], [x + 16 - (R ? 3 : 0), y + 5 + k * 2], [x + 11, y + 6 + k * 4], [x + 6, y + 8 - k * 3], [x + (L ? 3 : 0), y + 5]], r[0]); poly(ctx, [[x + (L ? 1 : 0), y + 1], [x + 16 - (R ? 1 : 0), y + 1], [x + 13, y + 5], [x + 3, y + 5]], r[1]);
  ctx.fillStyle = r[2]; ctx.fillRect(x, y, 16, 1.6); ctx.strokeStyle = shadeHex(r[0], -22); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 4 + k * 5, y + .5); ctx.lineTo(x + 7 + k * 4, y + 3); ctx.lineTo(x + 5 + k * 6, y + 6); ctx.stroke();
}
