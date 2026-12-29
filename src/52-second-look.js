/* =====================================================================
   A SECOND LOOK  -  the last plain things in the levels, drawn properly:
   serpent statues, dust devils, bone see-saws, rising air, the howler,
   the far whale, the undersides of rock, and what people left in each land.
   ===================================================================== */
const footOf = (x, y) => { const tx = clamp(Math.floor(x / T), 0, G.level.w - 1); let ty = Math.max(0, Math.floor(y / T)); while (ty < ROWS && !isSolidTile(tileAt(tx, ty))) ty++; return ty * T; };

/* ---------- a cobra carved in stone, reared up on its own coils ---------- */
function drawSerpentStatue(o, t) {
  const [d, m, l] = (KINGDOM_STUFF[G.biome.key] || KINGDOM_STUFF.desert).rock, x = o.x + 3, y = o.y + 5, g = footOf(o.x, o.y + 8), u = Math.min(...[0, 1].map(i => (G.time + i * 2.4 + o.x * .013) % 4.8)), wake = u > 1.75 && u < 2.4 ? (u - 1.75) / .65 : u < .25 ? 1 - u / .25 : 0;
  inkBox(x - 9, g - 5, 22, 5, d); inkBox(x - 9, g - 5, 22, 1.6, l); inkBox(x - 7, g - 8, 18, 3, m);
  for (let q = g - 9, i = 0; q > y + 12; q -= 6, i++) { const w = Math.max(6, 11 - i * 1.4), s = Math.sin(i * 1.3) * 1.4; disc(ctx, x + 2 + s, q, w, 4.4, d); disc(ctx, x + 1.4 + s, q - 1, w - 1, 3.3, m); disc(ctx, x - .5 + s, q - 2, w * .6, 1.3, l); }
  poly(ctx, [[x - 3, y + 14], [x - 8, y + 5], [x - 7, y - 6], [x, y - 11], [x + 9, y - 6], [x + 11, y + 4], [x + 7, y + 14]], d);                  // the hood
  poly(ctx, [[x - 2, y + 12], [x - 5.6, y + 4], [x - 5, y - 4.4], [x, y - 8.6], [x + 6, y - 5], [x + 7.6, y + 3], [x + 5, y + 12]], m); for (let i = 0; i < 4; i++) inkBox(x - 2 + i * .3, y - 2 + i * 3.6, 7 - i * .6, 1.2, d);
  poly(ctx, [[x - 15, y + 1], [x - 12, y - 4], [x - 2, y - 7], [x + 3, y - 2], [x, y + 3], [x - 8, y + 3]], d); poly(ctx, [[x - 14, y], [x - 11.4, y - 3], [x - 2, y - 5.8], [x + 1.6, y - 2], [x - 6, y]], l);                          // the head
  poly(ctx, [[x - 13, y + 5.6], [x - 2, y + 3], [x + 1, y + 5], [x - 5, y + 8]], d); poly(ctx, [[x - 13, y + 1.6], [x - 4, y + 2], [x - 4, y + 4], [x - 12, y + 5.4]], '#2a1410'); poly(ctx, [[x - 12, y + 1.4], [x - 10.4, y + 1.4], [x - 11.4, y + 4.6]], '#fff4da');
  if (wake > 0) { softGlow(x - 9, y + 3, 9 + wake * 7, '#9dff5a', .6 * wake); disc(ctx, x - 9, y + 3.4, 2 + wake, 1.4 + wake * .5, '#d9ffb0'); }      // it glows before it spits
  disc(ctx, x - 5.5, y - 2.6, 1.8, 1.6, '#2a1410'); disc(ctx, x - 5.7, y - 2.7, 1.1, 1.1, wake > 0 ? '#d9ff7a' : '#e8a33c');
}
function drawSerpentDart(d) {
  for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(157,255,90,' + (.34 - i * .07) + ')'; ctx.fillRect(d.x + 5 + i * 5, d.y - 1.5 + Math.sin(G.time * 20 + i) * .8, 4, 2.4 - i * .4); }
  inkLine([[d.x - 5, d.y], [d.x + 6, d.y]], 1.8, '#4a3418'); poly(ctx, [[d.x + 4, d.y], [d.x + 9, d.y - 2.6], [d.x + 7, d.y], [d.x + 9, d.y + 2.6]], '#cfe8a0'); poly(ctx, [[d.x - 11, d.y], [d.x - 4, d.y - 3], [d.x - 5, d.y], [d.x - 4, d.y + 3]], '#7ddc3c'); poly(ctx, [[d.x - 11, d.y], [d.x - 4, d.y - 3], [d.x - 5, d.y]], '#c6ff8a');
}

/* ---------- a dust devil: a real funnel, with a skirt of sand and things caught up in it ---------- */
function drawDustDevil(x, gy, t, seed) {
  const H0 = 70, at = k => x + Math.sin(t * 3.2 + k * 3 + seed) * (2 + k * 8), rad = k => 4 + Math.pow(k, 1.3) * 21, Y = k => gy - 1 - k * H0;
  disc(ctx, x, gy, 24, 4, 'rgba(70,36,10,.3)'); for (let i = 0; i < 8; i++) { const u = (t * .9 + i / 8) % 1, s = i % 2 ? 1 : -1; disc(ctx, x + s * (5 + u * 22), gy - 2 - u * 4, 7 - u * 3.4, 4 - u * 1.8, 'rgba(120,72,30,' + (1 - u) * .6 + ')'); disc(ctx, x + s * (5 + u * 22), gy - 3 - u * 4, 5.6 - u * 3, 3 - u * 1.4, 'rgba(244,212,154,' + (1 - u) * .85 + ')'); }
  const shape = grow => { const L = [], R = []; for (let i = 0; i <= 14; i++) { const k = i / 14; L.push([at(k) - rad(k) - grow, Y(k)]); R.push([at(k) + rad(k) + grow, Y(k)]); } return [...L, ...R.reverse()]; };
  poly(ctx, shape(1.6), 'rgba(104,60,24,.72)'); const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#b97e40'); g.addColorStop(.32, '#f7d99c'); g.addColorStop(.6, '#dba35a'); g.addColorStop(1, '#94592a'); ctx.save(); ctx.globalAlpha *= .86; poly(ctx, shape(0), g); ctx.restore();
  for (let i = 0; i < 12; i++) { const k = ((i / 12) + t * .2) % 1, r = rad(k), a = t * (12 - k * 4) + i * 2.1, fade = Math.min(1, (1 - k) * 5); ctx.lineCap = 'round'; for (const [c, w, o] of [['rgba(94,50,18,' + .75 * fade + ')', 3, 1.3], [i % 3 ? 'rgba(255,240,204,' + .95 * fade + ')' : 'rgba(168,106,48,' + .9 * fade + ')', 1.8, 0]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(at(k), Y(k) + o, r + 1.6, 2.4 + k * 3.4, 0, a, a + 2.5); ctx.stroke(); } }
  disc(ctx, at(1), Y(1), rad(1) + 1, 5.6, '#8a5226'); disc(ctx, at(1), Y(1) - .4, rad(1) - 2.6, 3.8, '#5c3416'); ctx.strokeStyle = '#ffeec4'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(at(1), Y(1), rad(1), 5, 0, t * 9, t * 9 + 3.6); ctx.stroke();
  for (let i = 0; i < 8; i++) { const k = (i / 8 + t * .24) % 1, a = t * 8 + i * 2, px = at(k) + Math.cos(a) * (rad(k) + 6), py = Y(k) + Math.sin(a) * 4; if (i % 2) leaf(px, py, 3.6, a, i % 4 === 1 ? '#7f9a3a' : '#c4782c'); else { inkBox(px - .6, py - .6, 3.6, 3.6, '#4a2a12'); inkBox(px, py, 2.4, 2.4, '#b07a44'); } }
}

/* ---------- a bone balanced on a cairn that stands on the ground ---------- */
function drawTeeterBone(m) {
  const [d, k, l] = (KINGDOM_STUFF[G.biome.key] || KINGDOM_STUFF.savanna).rock, y0 = m.cy + 6, g = footOf(m.cx, m.cy + 8);
  for (let y = g, i = 0; y > y0 + 3; i++) { const h = Math.min(8, y - y0), w = Math.min(15, 6.5 + (y - y0) * .2) + hash2(i, m.cx) * 2, s = (hash2(m.cx, i) - .5) * 3; disc(ctx, m.cx + s, y - h / 2, w, h / 2 + .8, d); disc(ctx, m.cx + s - .8, y - h / 2 - .8, w - 1.4, h / 2 - .4, k); disc(ctx, m.cx + s - 2, y - h / 2 - 1.8, w * .55, 1.1, l); y -= h - .6; }
  poly(ctx, [[m.cx - 6, y0 + 5], [m.cx - 1.4, y0 - 1], [m.cx + 1.4, y0 - 1], [m.cx + 6, y0 + 5]], k);
  ctx.save(); ctx.translate(m.cx, m.cy + 4); ctx.rotate(m.ang);
  for (const [o, c] of [[1.4, '#b7a47e'], [0, '#f2e7cd']]) { for (const s of [-1, 1]) { disc(ctx, s * 34, -4 + o, 4.6, 4.2, c); disc(ctx, s * 34, 3 + o * .6, 4.6, 4, c); } ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-33, -4 + o); ctx.lineTo(33, -4 + o); ctx.lineTo(33, 3 + o); ctx.quadraticCurveTo(0, 1.6 + o * 2, -33, 3 + o); ctx.fill(); }
  inkBox(-30, -4, 60, 1.6, '#fffaf0'); for (const [a, b] of [[-19, 5], [6, 7], [20, 4]]) inkBox(a, .2, b, .9, '#c9b58c'); inkLine([[-8, -3], [-6, -.6], [-7, 2]], .9, '#a8946c'); ctx.restore();
}

/* ---------- rising air: wisps that curl as they climb, out of a vent in the rock ---------- */
function drawUpdrafts(t) {
  const L = G.level, c0 = Math.max(0, Math.floor(G.cam.x / T) - 8), c1 = Math.min(L.w - 1, Math.floor((G.cam.x + W) / T) + 2), u = (x, y) => L.grid[y] && L.grid[y][x] === 'u';
  const windy = (x, y) => u(x, y) || L.grid[y] && L.grid[y][x] !== undefined && !isSolidTile(L.grid[y][x]) && u(x, y + 1) && u(x, y - 1);      // a coin in the stream does not stop it
  for (let x = c0; x <= c1; x++) {
    let bot = -1; for (let y = ROWS - 1; y > 0; y--) if (u(x, y)) { bot = y; break; } if (bot < 0 || u(x - 1, bot)) continue;
    let n = 1; while (u(x + n, bot)) n++; let top = bot; while (top > 0 && windy(x, top - 1)) top--;
    const X = x * T, w = n * T, y1 = (bot + 1) * T, y0 = top * T, h = y1 - y0, tint = { desert: '255,236,196', savanna: '255,238,200' }[G.biome.key] || '232,250,255';
    const g = ctx.createLinearGradient(X - 6, 0, X + w + 6, 0); g.addColorStop(0, 'rgba(' + tint + ',0)'); g.addColorStop(.3, 'rgba(' + tint + ',.2)'); g.addColorStop(.7, 'rgba(' + tint + ',.2)'); g.addColorStop(1, 'rgba(' + tint + ',0)'); ctx.fillStyle = g; for (let i = 0; i < 6; i++) { ctx.globalAlpha = 1 - i / 6.5; ctx.fillRect(X - 6, y1 - h * (i + 1) / 6, w + 12, h / 6 + .5); } ctx.globalAlpha = 1;
    ctx.lineCap = 'round'; for (let i = 0; i < n * 4; i++) { const k = (t * (.5 + hash2(i, x) * .35) + hash2(x, i)) % 1, px = X + 5 + hash2(i, x + 3) * (w - 10), py = y1 - k * h, s = i % 2 ? 1 : -1, len = 13 + hash2(i, 9) * 12; ctx.strokeStyle = 'rgba(255,255,255,' + Math.sin(k * Math.PI) * .75 + ')'; ctx.lineWidth = 1 + hash2(i, 4) * .8; ctx.beginPath(); ctx.moveTo(px, py + len); ctx.bezierCurveTo(px + s * 5, py + len * .6, px - s * 5, py + len * .3, px, py); if (i % 3 === 0) ctx.bezierCurveTo(px + s * 2, py - 5, px + s * 8, py - 5, px + s * 6.5, py); ctx.stroke(); } ctx.lineCap = 'butt';
    for (let i = 0; i < n; i++) { const k = (t * .42 + hash2(i, x + 7)) % 1; leaf(X + 8 + hash2(x, i + 5) * (w - 16) + Math.sin(t * 5 + i) * 5, y1 - k * h, 2.8, t * 5 + i, { ice: '#ffffff', desert: '#e8c888', savanna: '#d8b04c' }[G.biome.key] || '#8fce5c'); }
    const [d, m, l] = (KINGDOM_STUFF[G.biome.key] || KINGDOM_STUFF.grass).rock, fy = footOf(X + 8, y1 - 2); for (let i = 0; i < n * 2; i++) { const a = X + 4 + i * 8, r = 5 + hash2(i, x) * 2.4, top1 = fy - 3 - hash2(x, i) * 4; disc(ctx, a, top1 + 2, r, 4.6, d); disc(ctx, a - .6, top1 + 1, r - 1, 3.4, m); disc(ctx, a - 1.4, top1 - .6, r * .5, 1, l); if (i % 2) inkBox(a + 3, top1, 2, 5, '#1c1416'); }
  }
}

/* ---------- the howler: a lone wolf on a crag, and a call you can see coming ---------- */
function drawHowler(o, t, phase) {
  const [d, m, l] = (KINGDOM_STUFF.forest).rock, g = footOf(o.x, o.y), x = o.x, up = phase === 2 ? 1 : phase === 1 ? .5 : 0;
  poly(ctx, [[x - 22, g], [x - 16, g - 9], [x - 6, g - 14], [x + 9, g - 13], [x + 16, g - 6], [x + 21, g]], d); poly(ctx, [[x - 18, g], [x - 13, g - 8], [x - 5, g - 12.4], [x + 5, g - 12], [x + 1, g]], m); poly(ctx, [[x - 13, g - 8], [x - 5, g - 12.8], [x + 8, g - 12.2], [x - 3, g - 10]], l);
  ctx.save(); ctx.translate(x, g - 12); ctx.rotate(up * .32); if (up > 0) softGlow(-8, -14, 22, '#cfd8ff', .4 * up); drawAnimal('wolf', 0, 0, 1.35, true, t, 'shadow', false); ctx.restore();
}
function drawHowlWaves(s, t) {
  for (let i = 0; i < 9; i++) { const u = (t * 260 + i * 70) % (s.x1 - s.x0), x = s.x1 - u, y = GY - 30 - (i % 3) * 22, k = Math.min(1, u / 60); for (let j = 0; j < 3; j++) { ctx.strokeStyle = 'rgba(' + (j ? '176,190,255' : '255,255,255') + ',' + (.75 - j * .22) * k + ')'; ctx.lineWidth = 2.4 - j * .6; ctx.beginPath(); ctx.arc(x + 9 + j * 6, y, 12 + j * 3, Math.PI - .85, Math.PI + .85); ctx.stroke(); } }
}

/* ---------- a humpback leaping clear of the sea a long way off ---------- */
function drawFarWhale(i) {
  const SEA = -40, u = (G.time * .075 + i * .41) % 1, k = u / .42, s = .5;
  disc(ctx, 0, SEA + 4, 124, 13, '#eaf8ff'); disc(ctx, 0, SEA + 6, 118, 11, '#8fc4e2'); disc(ctx, 0, SEA + 7, 115, 9.4, '#1f5688'); disc(ctx, -10, SEA + 9, 92, 5.6, '#2f76ac');      // open water, with ice all round it
  ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let q = 0; q < 5; q++) ctx.fillRect(-84 + q * 36 + Math.sin(G.time + q) * 6, SEA + 5 + (q % 2) * 5, 20, 1.2);
  if (k < 1) {
    const x = -70 + k * 140, y = SEA + 26 - Math.sin(k * Math.PI) * 92, a = lerp(-1.05, 1.05, k), f = Math.sin(G.time * 2) * 4;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -400, 600, 400 + SEA + 7); ctx.clip(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    poly(ctx, [[-78, f * .4], [-108, f - 18], [-97, f], [-106, f + 15]], '#23436e'); const body = () => { ctx.beginPath(); ctx.moveTo(66, 4); ctx.bezierCurveTo(60, -24, 10, -32, -30, -14); ctx.quadraticCurveTo(-58, -4, -84, f * .4); ctx.quadraticCurveTo(-56, 10, -30, 14); ctx.bezierCurveTo(10, 30, 62, 26, 66, 4); ctx.closePath(); };
    body(); ctx.fillStyle = '#2f5688'; ctx.fill(); ctx.save(); ctx.clip(); disc(ctx, 30, 26, 62, 20, '#b9d5ea'); ctx.strokeStyle = 'rgba(60,100,150,.45)'; ctx.lineWidth = 1.4; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.moveTo(64, 10 + q * 3); ctx.quadraticCurveTo(26, 13 + q * 4, -12, 10 + q * 4); ctx.stroke(); } disc(ctx, 0, -24, 56, 9, 'rgba(160,205,240,.4)'); ctx.restore();
    poly(ctx, [[16, 12], [-10, 40 + f], [-18, 36 + f], [2, 10]], '#23436e'); poly(ctx, [[-22, -15], [-34, -25], [-38, -11]], '#23436e'); disc(ctx, 46, 1, 2.8, 2.8, '#0d1c33'); ctx.restore();
  }
  for (const [c, x] of [[.12, -62], [.9, 66]]) { const a = k - c; if (a < 0 || a > .42) continue; const v = a / .42; for (let q = 0; q < 11; q++) { const o = (q - 5) / 5; disc(ctx, x + o * (12 + v * 34), SEA - Math.sin(v * Math.PI) * (30 - Math.abs(o) * 18), 3.6 * (1 - v * .7), 3 * (1 - v * .7), 'rgba(244,252,255,' + (1 - v) * .9 + ')'); } }
}

/* ---------- rock that hangs has a rough underside ---------- */
function drawUndersides() {
  const L = G.level, key = G.biome.key, c0 = Math.max(0, Math.floor(G.cam.x / T) - 1), c1 = Math.min(L.w - 1, c0 + Math.ceil(W / T) + 3); if (!PROP_WOOD[key]) return;
  for (let y = 2; y < ROWS - 1; y++) for (let x = c0; x <= c1; x++) {
    if (L.grid[y][x] !== '#' || L.grid[y - 1][x] !== '#' || isSolidTile(L.grid[y + 1][x]) || L.grid[y + 1][x] === '~') continue;
    const b = groundLook(x), X = x * T, Y = (y + 1) * T, r = hash2(x, y), dark = shadeHex(b.ground, -26), mid1 = shadeHex(b.ground, -8);
    for (let i = 0; i < 3; i++) { const h = 1.5 + hash2(x * 3 + i, y) * 3.4, w = 4 + hash2(i, x) * 2.5, a = X + 1 + i * 5.2; poly(ctx, [[a - 1, Y - 1], [a + w, Y - 1], [a + w * .62, Y + h], [a + w * .3, Y + h * .8]], dark); poly(ctx, [[a - 1, Y - 1], [a + w * .45, Y - 1], [a + w * .3, Y + h * .7]], mid1); }
    if ((key === 'grass' || key === 'forest') && r > .62) { const n = 5 + hash2(y, x) * 7, s = Math.sin(G.time * 1.1 + x) * 1.6; ctx.strokeStyle = key === 'forest' ? '#3c5a3a' : '#5a3c22'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(X + 8, Y); ctx.quadraticCurveTo(X + 6 + r * 4, Y + n * .5, X + 8 + s, Y + n); ctx.stroke(); }
  }
}

/* ---------- what people left, land by land ---------- */
const CLUES_OF = [[0, 1, 2, 3], [2, 0, 1, 3], [0, 1, 3, 2], [4, 1, 3, 4], [5, 3, 2, 5]];      // stumps where there are trees, harpoons on the ice, diggings in the sand
function drawHarpoons(x, y) {
  for (const [a, dx, h] of [[-.42, 0, 30], [.2, 15, 25]]) { ctx.save(); ctx.translate(x + dx, y); ctx.rotate(a); inkBox(-1.3, -h, 2.6, h, '#6b4a2c'); inkBox(-1.3, -h, 1, h, '#a1763f'); inkBox(-2, -h * .4, 4, 2, '#d8c69a'); poly(ctx, [[-3, -h], [0, -h - 9], [3, -h]], '#8b93a6'); poly(ctx, [[-3, -h], [0, -h - 9], [0, -h]], '#d5dbe8'); ctx.restore(); }
  ctx.strokeStyle = '#c9b27e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 6, y - 12); ctx.quadraticCurveTo(x + 18, y + 1, x + 30, y - 3); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + 33, y - 3 - i * 1.6, 6, 2.4, 0, 0, TAU); ctx.stroke(); } disc(ctx, x, y, 7, 2, '#ffffff'); disc(ctx, x + 15, y, 6, 1.8, '#ffffff');
}
function drawDiggings(x, y) {
  poly(ctx, [[x - 14, y + 1], [x - 6, y - 8], [x + 2, y - 11], [x + 9, y - 6], [x + 18, y + 1]], '#a87840'); poly(ctx, [[x - 12, y + 1], [x - 5, y - 7], [x + 1, y - 10], [x + 2, y - 2], [x - 2, y + 1]], '#d9b070');
  ctx.save(); ctx.translate(x + 5, y - 7); ctx.rotate(.3); inkBox(-1.2, -20, 2.4, 20, '#7d5528'); inkBox(-1.2, -20, .9, 20, '#b58548'); inkBox(-4, -22, 8, 2.4, '#7d5528'); poly(ctx, [[-4, -1], [4, -1], [3.4, 6], [0, 9], [-3.4, 6]], '#7f8798'); ctx.restore();
  inkBox(x + 21, y - 11, 17, 11, '#6b4a2c'); inkBox(x + 21, y - 11, 17, 2, '#a1763f'); inkBox(x + 21, y - 6, 17, 1.4, '#4d3320'); inkBox(x + 28, y - 7, 3.4, 4, '#d9a530'); for (const [a, b] of [[17, -1], [40, -1.4], [43, -.6]]) disc(ctx, x + a, y + b, 2, 1.4, '#e8b84a');
}

/* ---------- sap: one thick pool with a skin, slow bubbles and strings that stretch ---------- */
function drawSap(o, t, hard) {
  const x = o.x - 8, y = o.y + 11, k = c => G.level && sigObjs('3').some(q => q.tx === o.tx + c && q.ty === o.ty), l = k(-1), r = k(1), wave = i => Math.sin(t * 1.4 + (o.tx * 16 + i) * .22) * (hard ? 0 : 1);
  const [d, m, h] = hard ? ['#a8661c', '#f0b444', '#fff2c0'] : ['#8a5210', '#d6941e', '#ffdb70'], top = i => y + wave(i) + (!l && i < 5 ? (5 - i) * .8 : 0) + (!r && i > 11 ? (i - 11) * .8 : 0);
  ctx.fillStyle = d; for (let i = 0; i < 16; i++) ctx.fillRect(x + i, top(i), 1.05, o.y + 17 - top(i)); ctx.fillStyle = m; for (let i = 0; i < 16; i++) ctx.fillRect(x + i, top(i), 1.05, 3.4); ctx.fillStyle = h; for (let i = 0; i < 16; i++) if ((o.tx * 16 + i) % 11 < 7) ctx.fillRect(x + i, top(i), 1.05, 1);
  if (hard) { poly(ctx, [[x + 3, y + 1], [x + 7, y + 1], [x + 5, y + 5]], 'rgba(255,250,220,.7)'); return; }
  const u = (t * .55 + o.tx * .37) % 1, a = x + 4 + (o.tx * 7) % 9; if (u < .8) { disc(ctx, a, y + 1 - u * 2, 1.2 + u * 2.2, 1 + u * 2, m); disc(ctx, a - .7, y - u * 2, .8, .7, h); }
}

/* ---------- a painted clay jar, brimming with water ---------- */
function drawWaterJar(o, t) {
  const x = o.x, y = o.y + 16, dry = o.wait; ctx.save(); if (dry) ctx.globalAlpha = .55;
  ctx.strokeStyle = '#7a3c18'; ctx.lineWidth = 1.8; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * 5.4, y - 13, 3.2, 0, TAU); ctx.stroke(); }
  poly(ctx, [[x - 3.6, y], [x - 8, y - 6], [x - 7.4, y - 11], [x - 3.4, y - 15], [x - 4.6, y - 18.5], [x + 4.6, y - 18.5], [x + 3.4, y - 15], [x + 7.4, y - 11], [x + 8, y - 6], [x + 3.6, y]], '#7a3c18'); poly(ctx, [[x - 3, y - 1], [x - 6.8, y - 6], [x - 6.2, y - 10.6], [x - 2.4, y - 14.6], [x + 2.4, y - 14.6], [x + 6, y - 10.6], [x + 6.6, y - 6], [x + 3, y - 1]], '#c4703a');
  poly(ctx, [[x - 5.4, y - 6], [x - 5, y - 10], [x - 2, y - 13.4], [x - 2.8, y - 7]], '#e89a5e'); ctx.fillStyle = '#f4d9a4'; ctx.fillRect(x - 6.4, y - 9.6, 12.8, 1.2); for (let i = 0; i < 4; i++) poly(ctx, [[x - 5.4 + i * 2.9, y - 5.4], [x - 4 + i * 2.9, y - 7.8], [x - 2.6 + i * 2.9, y - 5.4]], '#2f8f9a');
  disc(ctx, x, y - 18.5, 5, 1.8, '#7a3c18'); disc(ctx, x, y - 18.6, 3.8, 1.2, dry ? '#4a2410' : '#5ac8ff');
  if (!dry) { disc(ctx, x - 1 + Math.sin(t * 2 + x), y - 18.9, 1.4, .5, '#e6f8ff'); const u = (t * .7 + x * .1) % 1; if (u < .5) disc(ctx, x + 6.4, y - 16 + u * 24, .9, 1.4, '#8fdcff'); }
  ctx.restore();
}

/* ---------- under each guardian's name: who they were, and what to watch for ---------- */
const GUARD_CARDS = [
  ['She used to open this gate. Jump the seeds she rolls.', 'The song has stopped. Mind the seeds she drops.', 'Every acorn hoarded, and now thrown. Jump them.', 'Alone on the ridge, and quick. Watch for the pounce.', 'He won\u2019t back down. Tire him out.', 'The wind itself has stopped. Stay on your feet.'],
  ['She can\u2019t stop running. Jump as she passes.', 'All roar, no rest. Hit him when he tires.', 'She never forgets. Leap clear of her charge.', 'She sees storms coming. Now she brings them.', 'He held this canyon alone. He is quicker than he thinks.', 'She has stopped feeling the storm. Dodge the dust.'],
  ['One voice missing from the pack. Keep moving.', 'Not hungry, not anything. Mind the roots.', 'The joke is over. Never stand still.', 'Nothing grows for him now but thorns.', 'Those eyes miss nothing. Be quick.', 'Lost under the roots. Don\u2019t let them hold you.'],
  ['Formal to the last. Look up for falling ice.', 'The song that shook the ice. Look up.', 'Winter in a bad mood. Mind his weight.', 'Left, right, left. Break the rhythm.', 'Cold, quiet and quick. Watch the clouds.', 'The Emperor\u2019s last guard. He will not step aside.'],
  ['He would argue with the wind. Outrun the sand.', 'The poems have turned to stings.', 'She strikes from below. Watch the ground.', 'Sinking, and pulling you down. Keep leaping.', 'The old traps have a new master. Keep moving.', 'Guarding a dry well. Jump the sand spouts.']
];

/* ---------- what the kingdoms throw at you, drawn like the rest of the land ---------- */
function drawRollingSeed(h, t) {
  ctx.save(); ctx.translate(h.x, h.y); ctx.fillStyle = 'rgba(214,170,106,.35)'; for (let i = 1; i < 4; i++) ctx.fillRect(-Math.sign(h.vx) * (6 + i * 5), 4 - i, 4, 2); ctx.rotate(h.x * .14);
  disc(ctx, 0, 0, 7.6, 7.6, '#4a2a12'); disc(ctx, 0, .4, 6.4, 6.2, '#a86a30'); disc(ctx, -1.6, 1, 3, 3.4, '#d6994e'); ctx.beginPath(); ctx.arc(0, 0, 7.4, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#5f3a1a'; ctx.fill(); for (let i = -2; i < 3; i++) inkBox(i * 2.6 - .6, -5 + Math.abs(i) * 1.2, 1.2, 3.6 - Math.abs(i) * .6, '#8a5a2c'); inkBox(-1, -10, 2, 3.4, '#4a2a12'); ctx.restore();
}
function drawSnareRoot(x, floor, life) {
  const k = clamp((.55 - life) / .1, 0, 1) * clamp(life / .12, 0, 1), top = 46 * k;
  for (const [d, h, lean] of [[-6, .72, -5], [7, .64, 6], [0, 1, 2]]) {
    const H1 = top * h, tip = x + d + lean; for (const [w, c] of [[5.4, '#2e1c10'], [4, '#6b4a2c'], [1.4, '#a07446']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + d - w, floor); ctx.quadraticCurveTo(x + d - w - 2, floor - H1 * .5, tip, floor - H1); ctx.quadraticCurveTo(x + d + w - 2, floor - H1 * .5, x + d + w * (w < 2 ? 0 : 1), floor); ctx.fill(); }
    for (let i = 1; i < 4; i++) { const y = floor - H1 * i * .22, s = i % 2 ? 1 : -1, a = x + d + s * (4 - i * .7); poly(ctx, [[a, y + 2], [a + s * 4, y - 2], [a, y - 1.6]], '#d8c08a'); }
  }
  for (let i = 0; i < 6; i++) disc(ctx, x - 13 + i * 5.2, floor - 1 - hash2(i, 3) * 3 * k, 3.4, 2.4, i % 2 ? '#4a3018' : '#6b4a2c');
}
function drawFallingSpear(x, y) {
  ctx.fillStyle = 'rgba(223,244,255,.35)'; ctx.fillRect(x - 1, y - 22, 2, 20); poly(ctx, [[x - 6, y - 1], [x + 6, y - 1], [x + 1, y + 17], [x - 1, y + 17]], '#4f8fc0'); poly(ctx, [[x - 4.6, y], [x + 4.6, y], [x, y + 15]], '#a8dcf4'); poly(ctx, [[x - 4.6, y], [x - .4, y], [x - .8, y + 12]], '#f4fcff'); inkBox(x - 6, y - 3, 12, 2.6, '#e6f8ff');
}
function drawSandSpout(x, floor, life, t) {
  const k = clamp((.45 - life) / .1, 0, 1) * clamp(life / .1, 0, 1), h = 56 * k; if (h < 1) return;
  for (const [w, c] of [[9, '#a8702c'], [7, '#dba050'], [3, '#ffe0a0']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w * 1.25, floor); for (let i = 0; i <= 8; i++) { const q = i / 8; ctx.lineTo(x - w * (1.2 - q * .5) + Math.sin(t * 22 + i * 1.4) * 1.4, floor - h * q); } for (let i = 8; i >= 0; i--) { const q = i / 8; ctx.lineTo(x + w * (1.2 - q * .5) + Math.sin(t * 22 + i * 1.4 + 1) * 1.4, floor - h * q); } ctx.fill(); }
  for (let i = 0; i < 9; i++) { const u = (t * 2.2 + i / 9) % 1, s = i % 2 ? 1 : -1, r = 3.4 * (1 - u * .7); disc(ctx, x + s * (2 + u * 15), floor - h - Math.sin(u * 2.6) * 11 + u * 14, r, r * .8, i % 3 ? '#e8b464' : '#ffe6b0'); }
  disc(ctx, x, floor - 1, 15, 3.4, '#c98a3e'); disc(ctx, x - 1, floor - 2, 10, 2, '#efc47a');
}

/* ---------- an animal you let go of does not vanish: it waits by you, and catches up if you are parted.
   So whatever a place needed to get into, you still have it to get out. ---------- */
function stayClose(p, kind) {
  if (G.umbraFight || G.tutorial || G.boss && !G.boss.gone && p.x > arenaStart() - 40) return;
  if (G.friend) G.friend.dead = true;
  const e = G.friend = new Enemy(kind, p.x + p.w / 2 - 7, p.y + p.h - 16, null);
  const s = Math.max(e.h || 14, 14); e.y = p.y + p.h - s - .02; e.state = 'dazed'; e.daze = 5; e.paid = true; e.friend = G.level; e.vx = 0; outOfWalls(e, 28); G.enemies.push(e);
}
function friendTick(dt) {
  const f = G.friend, p = G.player; if (!f) return;
  if (f.friend !== G.level || !p) { G.friend = null; return; }
  f.state = 'dazed'; f.daze = 5;                           // it will not turn on you again
  const dx = p.x + p.w / 2 - f.x - f.w / 2, far = Math.hypot(dx, p.y - f.y), free = !p.form && !p.riding && !p.oops;
  if (p.form && (f.dead || far > W * 1.5)) { f.dead = true; G.friend = null; return; }           // you have moved on with another
  /* left behind, it comes after you on its own feet: it runs, hops up steps and over gaps, and stops beside you */
  if (!f.coming && free && p.onGround && far > 150) { f.coming = true; f.best = far; f.lost = 0; } if (f.coming && (far < 42 || !free)) f.coming = false;
  if (f.coming && !f.dead) {
    const d = Math.sign(dx) || 1, front = f.x + f.w / 2 + d * (f.w / 2 + 7), wall = boxHitsSolid(f.x + d * 6, f.y - 1, f.w, f.h), gap = !boxHitsSolid(front - 3, f.y + f.h + 2, 6, 30), up = p.y + p.h < f.y - 20 && Math.abs(dx) < 70;
    f.dir = d; if (Math.abs(dx) > 14) f.vx = d * clamp(far * .9, 120, 210); if (f.onGround && (wall || gap || up)) f.vy = -345;
    if (far < f.best - 6) { f.best = far; f.lost = 0; } else f.lost += dt;
  }
  /* and only when there is no way through at all does it slip out of sight and turn up again at your side */
  f.apart = free && p.onGround && (f.dead || f.coming && f.lost > 2.2) ? (f.apart || 0) + dt : 0;
  if (f.apart > .5) { const kind = f.kind; if (!f.dead) burst(f.x + f.w / 2, f.y + f.h / 2, '#bfe9ff', 14, 80); G.friend = null; f.dead = true; stayClose(p, kind); if (G.friend) { burst(p.x + p.w / 2, p.y + p.h / 2, '#bfe9ff', 14, 80); Sound.play('possess'); } }
}
