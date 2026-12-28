/* =====================================================================
   PROPS  -  the things each level is built around, drawn with the same care:
   bark, stone, feathers and glass, lit from above and standing on the ground
   ===================================================================== */

/* the first solid ground below a point: nothing may run on down through it */
function groundUnder(x, y) { const tx = Math.floor(x / T); for (let ty = Math.max(0, Math.floor(y / T)); ty < ROWS; ty++) if (isSolidTile(tileAt(tx, ty)) || 'q~'.includes(tileAt(tx, ty))) return ty * T; return GY + 5 * T; }

const WOODS = { oak: ['#6b4a2c', '#8d6640', '#472f1c'], pale: ['#d9c09a', '#f3e2c4', '#a98c64'], dark: ['#4a3630', '#69504a', '#2e2020'], stone: ['#8a6a5c', '#b08d7a', '#5e453c'] };
function drawPost(x, top, w, kind) {
  const [m, l, d] = WOODS[kind] || WOODS.oak, by = groundUnder(x, top + 8), h = by - top;
  ctx.fillStyle = m; ctx.fillRect(x - w / 2, top, w, h); ctx.fillStyle = l; ctx.fillRect(x - w / 2, top, Math.max(1.3, w * .22), h); ctx.fillStyle = d; ctx.fillRect(x + w / 2 - w * .26, top, w * .26, h);
  for (let y = top + 9, i = 0; y < by - 5; y += 11, i++) { const r = hash2(Math.floor(x), i); if (kind === 'stone') { ctx.fillStyle = d; ctx.fillRect(x - w / 2, y, w, 1.3); } else { ctx.fillStyle = r > .7 ? l : d; ctx.fillRect(x - w * .2 + r * w * .25, y, 1.3, 5); if (r < .16) { disc(ctx, x, y + 2, w * .2, 2.4, d); disc(ctx, x, y + 2, w * .1, 1.2, '#24150e'); } } }
  poly(ctx, [[x - w / 2 - 4, by], [x - w / 2, by - 7], [x + w / 2, by - 7], [x + w / 2 + 4, by]], m); ctx.fillStyle = d; ctx.fillRect(x - w / 2 - 3, by - 2, w + 6, 2);
}

function drawHive(x, y, angry, t) {
  const sw = Math.sin(t * (angry ? 14 : 1.6) + x) * (angry ? 1.6 : .8);
  ctx.fillStyle = '#5c3f22'; ctx.fillRect(x - 1, y - 22, 2, 14);
  ctx.save(); ctx.translate(x + sw, y);
  [[5, -10], [8, -6], [10, -1], [10, 4], [8, 9], [5, 13]].forEach(([r, dy], i) => { disc(ctx, 0, dy, r + .8, 3.6, '#7a4a10'); disc(ctx, 0, dy - .4, r, 3, i % 2 ? '#d9962a' : '#f0b840'); disc(ctx, -r * .35, dy - 1.2, r * .45, 1.1, '#ffe08a'); });
  disc(ctx, 0, 5, 3.6, 3.6, '#5c3208'); disc(ctx, 0, 5.4, 2.4, 2.6, '#1d0e04'); ctx.restore();
}

function drawStormCloud(x, y, w, on, t) {
  if (!on) { ctx.strokeStyle = 'rgba(214,224,250,.5)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.ellipse(x + w / 2, y + 7, w / 2, 7, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); return; }
  const puffs = [[.12, 9, 7], [.3, 5, 10], [.52, 3, 12], [.74, 5, 10], [.9, 9, 7]], b = Math.sin(t * 2 + x) * .8;
  for (const [c, dy, dr] of [['#56628e', 3, 1], ['#a9b8e2', 0, 0], ['#eef3ff', -2.4, -3]]) for (const [u, py, r] of puffs) disc(ctx, x + u * w, y + py + dy + b + 2, r + dr, (r + dr) * .74, c);
  ctx.fillStyle = '#56628e'; ctx.fillRect(x + 4, y + 11 + b, w - 8, 4); if (Math.sin(t * 7 + x) > .72) { const lx = x + w * (.3 + hash2(Math.floor(t * 2), 4) * .4); poly(ctx, [[lx, y + 14], [lx + 4, y + 14], [lx + 1, y + 20], [lx + 4, y + 20], [lx - 2, y + 28], [lx, y + 21], [lx - 3, y + 21]], '#ffe45c'); }
}

function drawJaw(x, y, top, falling, t) {                  // a carved lion's head on a chain
  for (let cy = top; cy < y - 2; cy += 6) { ctx.fillStyle = '#3a3340'; ctx.fillRect(x - 2.4, cy, 4.8, 5); ctx.fillStyle = '#7b7488'; ctx.fillRect(x - 1.6, cy + .6, 1.4, 3.6); }
  const sh = falling > 0 && falling < 1 ? 0 : (G.time + x * .009) % 3 > 1.35 && !falling ? Math.sin(t * 60) * 1.1 : 0; ctx.save(); ctx.translate(x + sh, y);
  poly(ctx, [[-14, 2], [-11, -2], [11, -2], [14, 2], [14, 13], [10, 17], [-10, 17], [-14, 13]], '#5c382e'); poly(ctx, [[-13, 2], [-10, -1], [10, -1], [13, 2], [12, 12], [9, 15], [-9, 15], [-12, 12]], '#a2664f'); ctx.fillStyle = '#cf9478'; ctx.fillRect(-10, -1, 20, 2.4); ctx.fillStyle = '#7d4a3a'; ctx.fillRect(-12, 9, 24, 3);
  for (const d of [-1, 1]) { poly(ctx, [[d * 3, 5], [d * 9, 3], [d * 9, 7], [d * 4, 8]], '#2a120e'); ctx.fillStyle = falling ? '#ffb03a' : '#e0602a'; ctx.fillRect(d * 6 - 1.3, 5, 2.6, 2); ctx.fillStyle = '#7d4a3a'; ctx.fillRect(d * 11 - 1, 1, 2, 5); }
  ctx.fillStyle = '#7d4a3a'; ctx.fillRect(-2, 6, 4, 4); for (let i = -11; i < 11; i += 5.5) { poly(ctx, [[i, 15], [i + 5.5, 15], [i + 2.75, 23]], '#b9a58a'); poly(ctx, [[i + .8, 15], [i + 3.4, 15], [i + 2.4, 21]], '#fff4dc'); }
  ctx.restore();
}

function drawGreatOwl(x, y, st, t) {
  const sway = Math.sin(t * 1.1) * 1.2, puff = 1 + Math.sin(t * 1.7) * .015, base = '#4c3a63', dark = '#33254a', lite = '#6f5a8a', cream = '#d9c3a8';
  ctx.save(); ctx.translate(x, y); ctx.scale(puff, 1);
  poly(ctx, [[-10, 22], [10, 22], [7, 46], [0, 50], [-7, 46]], dark); for (const d of [-4, 0, 4]) { ctx.fillStyle = lite; ctx.fillRect(d - .7, 30, 1.4, 15); }      // tail
  disc(ctx, 0, 6, 29, 27, '#241836'); disc(ctx, 0, 5, 27, 25, base); disc(ctx, 0, 10, 17, 18, '#8d759f');
  for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) { const px = i * 6 + (r % 2) * 3, py = 1 + r * 5.4; if (Math.hypot(px / 16, (py - 10) / 17) < 1) poly(ctx, [[px - 2.6, py], [px + 2.6, py], [px, py + 4]], r % 2 ? cream : '#b59bb0'); }
  for (const d of [-1, 1]) { ctx.save(); ctx.scale(d, 1); poly(ctx, [[15, -8], [28, 0], [29, 18], [22, 32], [17, 18]], dark); for (let i = 0; i < 4; i++) poly(ctx, [[18, 0 + i * 7], [27, 3 + i * 7], [25, 10 + i * 6], [18, 6 + i * 7]], i % 2 ? base : lite); poly(ctx, [[3, 27], [13, 27], [12, 32], [9, 30], [7, 33], [5, 30], [3, 32]], '#e8a33d'); ctx.restore(); }
  ctx.translate(sway, -12);
  for (const d of [-1, 1]) { poly(ctx, [[d * 26, 0], [d * 25, -26], [d * 6, -13]], '#241836'); poly(ctx, [[d * 23, -3], [d * 23, -21], [d * 9, -12]], lite); }
  disc(ctx, 0, 0, 27, 18, '#241836'); disc(ctx, 0, 0, 25, 16.5, base);
  for (const d of [-1, 1]) { disc(ctx, d * 11, 2, 12.5, 12, cream); disc(ctx, d * 11, 2, 10.5, 10, '#a98aa0'); for (let k = 0; k < 9; k++) { const a = k * TAU / 9; ctx.fillStyle = cream; ctx.fillRect(d * 11 + Math.cos(a) * 9 - .7, 2 + Math.sin(a) * 8.6 - .7, 1.5, 1.5); } }
  for (const d of [-1, 1]) {
    if (!st) { ctx.fillStyle = '#4a3048'; ctx.fillRect(d * 11 - 6, 2, 12, 2); for (const k of [-4, 0, 4]) ctx.fillRect(d * 11 + k - .6, 4, 1.3, 2); continue; }
    const wide = st === 2 ? 1 : .4; if (st === 2) softGlow(x * 0 + d * 11, 2, 22, '#ffd830', .5); disc(ctx, d * 11, 2, 8, 8 * wide, '#7a4a08'); disc(ctx, d * 11, 2, 7, 7 * wide, '#ffd830'); disc(ctx, d * 11, 2, 3.4, 4 * wide, '#14101c'); if (st === 2) { ctx.fillStyle = '#fff'; ctx.fillRect(d * 11 - 2.6, -1, 2, 2); }
  }
  for (const d of [-1, 1]) poly(ctx, [[d * 2, -3], [d * 22, -13], [d * 21, -8], [d * 4, 1]], '#33254a');         // stern brows
  poly(ctx, [[-4, 5], [4, 5], [0, 15]], '#8a5410'); poly(ctx, [[-3, 5], [2, 5], [-.4, 13]], '#f0b040');
  ctx.restore();
}

function drawBulb(x, y, awake, t) {
  const p = Math.sin(t * 3 + x) * .6; softGlow(x, y + 7, awake ? 30 : 20, '#9dff8a', awake ? .6 : .34);
  for (const d of [-1, 1]) { poly(ctx, [[x, y + 16], [x + d * 13, y + 7], [x + d * 12, y + 13], [x + d * 3, y + 16]], '#2f6a34'); poly(ctx, [[x, y + 15], [x + d * 12, y + 8], [x + d * 6, y + 14]], '#5aa84a'); }
  if (awake) { for (let i = 0; i < 6; i++) { const a = Math.PI + (i + .5) / 6 * Math.PI; poly(ctx, [[x - 2, y + 11], [x + Math.cos(a) * 13, y + 8 + Math.sin(a) * 13], [x + 2, y + 11]], i % 2 ? '#d6ff9c' : '#8fe06a'); } disc(ctx, x, y + 7, 4.4, 4.4, '#fffbd0'); disc(ctx, x, y + 7, 2.4, 2.4, '#ffd84a'); for (let i = 0; i < 4; i++) { const u = (t * .8 + i / 4) % 1; ctx.fillStyle = 'rgba(224,255,170,' + (1 - u) + ')'; ctx.fillRect(x + Math.sin(i * 2 + t * 2) * 7, y + 2 - u * 20, 2, 2); } return; }
  disc(ctx, x, y + 9, 7.4 + p, 8.4, '#2f6a34'); disc(ctx, x, y + 8.6, 6.2 + p, 7.2, '#6cc455'); poly(ctx, [[x - 1.4, y + 1], [x + 1.4, y + 1], [x + 2.4, y + 15], [x - 2.4, y + 15]], '#3f8a3c'); disc(ctx, x - 3, y + 5.6, 1.8, 2.6, '#d6ff9c'); ctx.fillStyle = '#d6ff9c'; ctx.fillRect(x - .7, y - 1, 1.4, 3);
}

function drawRootBridge(x, y, w, t) {
  for (const [c, dy, lw] of [['#3f2614', 3, 7], ['#7a5230', 2, 5], ['#a8764a', .6, 1.4]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= w; i += 4) ctx.lineTo(x + i, y + dy + 1 + Math.sin(i * .22) * 1.2); ctx.stroke(); }
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 2; for (let i = 8; i < w - 4; i += 17) { ctx.beginPath(); ctx.moveTo(x + i, y + 5); ctx.quadraticCurveTo(x + i + 5, y + 11, x + i + 1 + Math.sin(t + i) * 1.5, y + 16); ctx.stroke(); }
  for (let i = 5; i < w; i += 15) { disc(ctx, x + i, y - .4, 4, 2.2, '#2f6a34'); disc(ctx, x + i - 1, y - 1, 2.6, 1.3, '#6cc455'); }
}

const DOOR_TONES = [['#5cf0e0', '#157f86'], ['#ffc65c', '#a85a14'], ['#ff8fd0', '#8f2a78'], ['#a8ff7a', '#3b8a34'], ['#c4a0ff', '#5a34a8']];
function drawHollowTree(x, y, i, t) {
  const [lite, deep] = DOOR_TONES[(i >> 1) % DOOR_TONES.length], by = y + 16;
  for (const [r, c] of [[0, '#2c1b12'], [1.4, '#6a4630']]) poly(ctx, [[x - 27 + r * 2, by], [x - 18 + r, by - 9], [x - 16 + r, y - 24], [x - 20 + r, y - 40 + r], [x + 20 - r, y - 40 + r], [x + 16 - r, y - 24], [x + 18 - r, by - 9], [x + 27 - r * 2, by]], c);
  for (const [dx, h] of [[-13, 30], [-9.5, 14], [11, 34], [14, 18]]) { ctx.fillStyle = dx < 0 ? '#8d6243' : '#452c1e'; ctx.fillRect(x + dx, y - 34, 1.6, h); }
  for (const [dx, dy, rx, ry, c] of [[-13, -40, 15, 10, '#1f4a32'], [12, -41, 16, 11, '#1f4a32'], [0, -47, 18, 12, '#2b6440'], [-9, -46, 11, 7, '#3f8a50'], [9, -49, 9, 5, '#5cab62']]) disc(ctx, x + dx, y + dy, rx, ry, c);
  disc(ctx, x, y + 2, 12, 15, '#2c1b12'); ctx.fillStyle = '#2c1b12'; ctx.fillRect(x - 12, y + 2, 24, 14); disc(ctx, x, y + 2, 9.6, 12.6, deep); ctx.fillStyle = deep; ctx.fillRect(x - 9.6, y + 2, 19.2, 14);
  softGlow(x, y + 4, 20, lite, .5); for (let k = 0; k < 14; k++) { const a = t * 2.2 + k * .62, r = 1 + k * .62; ctx.fillStyle = k % 3 ? lite : '#fff'; ctx.fillRect(x + Math.cos(a) * r - 1, y + 4 + Math.sin(a) * r * 1.2 - 1, 2, 2); }
  ctx.fillStyle = '#8d6640'; ctx.fillRect(x - 6, y - 25, 12, 10); ctx.fillStyle = '#c99a62'; ctx.fillRect(x - 6, y - 25, 12, 1.5); text(String.fromCharCode(65 + (i >> 1)), x, y - 24.4, 8, '#fff3d6', 'center');
}

function drawBubble(x, y, t) {                             // x, y: its middle
  const w = 18 + Math.sin(t * 4 + x) * .8, h = 13 - Math.sin(t * 4 + x) * .6; disc(ctx, x, y, w, h, 'rgba(120,205,245,.28)');
  for (const [r, c, lw] of [[0, '#e8fbff', 1.8], [1.8, 'rgba(255,170,230,.75)', 1.2], [3, 'rgba(150,255,220,.6)', 1]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(x, y, w - r, h - r, 0, r ? 2.3 : 0, r ? 5.1 : TAU); ctx.stroke(); }
  disc(ctx, x - w * .48, y - h * .42, 4, 2.4, '#ffffff'); disc(ctx, x - w * .2, y - h * .66, 1.5, 1, '#ffffff'); disc(ctx, x + w * .45, y + h * .5, 3, 1.4, 'rgba(255,255,255,.55)');
}

function drawSunMoonStone(x, y, sun) {
  const [m, l, d, g] = sun ? ['#d08a24', '#ffcf6a', '#8a5410', '#fff3b0'] : ['#5866b8', '#a2b0f4', '#333e80', '#eef1ff'];
  ctx.fillStyle = d; ctx.fillRect(x, y, T, T); ctx.fillStyle = m; ctx.fillRect(x + 1, y + 1, T - 2, T - 2); ctx.fillStyle = l; ctx.fillRect(x + 1, y + 1, T - 2, 1.6); ctx.fillRect(x + 1, y + 1, 1.4, T - 3); ctx.fillStyle = d; ctx.fillRect(x + 3, y + T - 3, T - 5, 1);
  if (sun) { disc(ctx, x + 8, y + 8, 3.2, 3.2, g); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.fillStyle = g; ctx.fillRect(x + 7.4 + Math.cos(a) * 5.2, y + 7.4 + Math.sin(a) * 5.2, 1.3, 1.3); } } else { disc(ctx, x + 8, y + 8, 4.2, 4.2, g); disc(ctx, x + 9.8, y + 6.8, 3.7, 3.7, m); }
}
function drawSunMoonPlate(x, y, moon) {
  const [m, l] = moon ? ['#5866b8', '#c2ccff'] : ['#e0982a', '#ffe08a']; softGlow(x, y + 12, 15, m, .45); ctx.fillStyle = '#3a2a3a'; ctx.fillRect(x - 11, y + 13, 22, 4); ctx.fillStyle = '#6a5668'; ctx.fillRect(x - 11, y + 13, 22, 1); ctx.fillStyle = m; ctx.fillRect(x - 8, y + 10, 16, 4); ctx.fillStyle = l; ctx.fillRect(x - 8, y + 10, 16, 1.5); ctx.fillRect(x - 1.5, y + 11.5, 3, 1.5);
}

/* quicksand: ripples sliding on top, darker and slower the deeper it goes */
function drawQuicksand(tx, ty, x, y, t) {
  let top = ty; while (top > 0 && (tileAt(tx, top - 1) === 'q' || isBottomlessSandShaft(tx, top - 1))) top--; const deep = ty - top, r = hash2(tx, ty), dy = deep * T;
  for (let i = 0; i < 4; i++) { ctx.fillStyle = mixHex('#dcae62', '#4e3115', clamp((dy + i * 4) / 190, 0, 1)); ctx.fillRect(x, y + i * 4, T, 4); }      // it darkens evenly, all the way down
  const flow = t * Math.max(1.5, 7 - deep * .6); for (let i = 0; i < 2; i++) { const u = ((flow + hash2(ty, i) * 60 + tx * T) % 46 + 46) % 46; ctx.fillStyle = 'rgba(70,40,14,' + .3 / (1 + deep * .12) + ')'; if (u < T) ctx.fillRect(x + u, y + 3 + i * 8 + Math.round(Math.sin((x + u) * .06 + i) * 2), Math.min(9, T - u), 1); }
  ctx.fillStyle = 'rgba(255,226,164,' + .42 / (1 + deep * .4) + ')'; const v = (t * 5 + r * 90) % 40; if (v < 13) ctx.fillRect(x + v, y + 9 - r * 5, 3, 1);
  if (deep) { if (r > .9) { const k = (t * .35 + r * 9) % 1; ctx.fillStyle = 'rgba(255,232,180,.35)'; ctx.fillRect(x + 6, y + T - k * T, 2, 2); } return; }
  for (let i = 0; i < T; i += 2) { const h = Math.sin((x + i) * .16 + t * 1.6) * 1.3 + Math.sin((x + i) * .05 - t) * 1; ctx.fillStyle = '#f6d99a'; ctx.fillRect(x + i, y + h + 1, 2, 2); ctx.fillStyle = '#c4934a'; ctx.fillRect(x + i, y + h + 3, 2, 1.2); }
  if (tx % 6 === 2) { const k = (t * .5 + r * 5) % 1; ctx.strokeStyle = 'rgba(128,84,32,' + (1 - k) * .8 + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x + 8, y + 7, 2 + k * 10, .8 + k * 3, 0, 0, TAU); ctx.stroke(); }
}

/* rising water: a lit surface, shafts of light, and what the flood carries with it */
function drawFlood(x0, x1, y, t) {
  const bottom = GY + 80, bank = Math.min(60, Math.max(8, (GY - y) * .9)); ctx.save(); ctx.beginPath(); ctx.moveTo(x0, bottom); ctx.lineTo(x0, GY + 2); ctx.quadraticCurveTo(x0 + bank * .3, y - 6, x0 + bank, y - 6); ctx.lineTo(x1 - bank, y - 6); ctx.quadraticCurveTo(x1 - bank * .3, y - 6, x1, GY + 2); ctx.lineTo(x1, bottom); ctx.closePath(); ctx.clip();      // the water piles up between two sloping banks
  const g = ctx.createLinearGradient(0, y, 0, y + 110); g.addColorStop(0, 'rgba(96,186,222,.62)'); g.addColorStop(1, 'rgba(22,66,120,.82)'); ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, GY + 80 - y);
  for (let x = x0; x < x1; x += 4) { const h = Math.sin(t * 2.6 + x * .07) * 2 + Math.sin(t * 1.7 - x * .031) * 1.6; ctx.fillStyle = '#e8fbff'; ctx.fillRect(x, y + h - 1, 4, 2); ctx.fillStyle = 'rgba(150,226,244,.75)'; ctx.fillRect(x, y + h + 1, 4, 3); }
  for (let i = 0; i * 74 < x1 - x0 - 20; i++) { const x = x0 + 14 + i * 74 + Math.sin(t * .8 + i) * 8, b = Math.sin(t * 2.2 + i * 2) * 2; if (i % 2) { ctx.fillStyle = '#4a2f1c'; ctx.fillRect(x, y + b - 3, 22, 6); ctx.fillStyle = '#8d6640'; ctx.fillRect(x, y + b - 3, 22, 2); disc(ctx, x + 22, y + b, 2.4, 3, '#c99a62'); } else { disc(ctx, x + 6, y + b, 6, 2, '#3f8a50'); disc(ctx, x + 4, y + b - .6, 3, 1, '#8fd07a'); } }
  for (let i = 0; i < 16; i++) { const u = (t * .3 + hash2(i, 5)) % 1; ctx.fillStyle = 'rgba(232,251,255,.55)'; ctx.fillRect(x0 + hash2(i, 6) * (x1 - x0), y + 60 - u * 56, 2, 2); }
  ctx.restore();
}
