/* =====================================================================
   FRONT DOOR  -  the title scene, and the shared look of panels,
   buttons and headings that every other screen inherits
   ===================================================================== */

const isHex = c => typeof c === 'string' && c[0] === '#' && c.length === 7;

/* a framed box: shadow under it, a lit edge, a soft sheen, studs on the big ones */
function framedPanel(x, y, w, h, fill, border) {
  const edge = border || '#f5d67b', big = w > 150 && h > 80, lit = isHex(edge) ? shadeHex(edge, 38) : edge, low = isHex(edge) ? shadeHex(edge, -62) : edge;
  if (big) { ctx.fillStyle = 'rgba(8,3,22,.34)'; ctx.fillRect(x + 3, y + 4, w, h); }
  ctx.fillStyle = edge; ctx.fillRect(x + 2, y, w - 4, 2); ctx.fillRect(x + 2, y + h - 2, w - 4, 2); ctx.fillRect(x, y + 2, 2, h - 4); ctx.fillRect(x + w - 2, y + 2, 2, h - 4);
  ctx.fillStyle = lit; ctx.fillRect(x + 2, y, w - 4, 1); ctx.fillRect(x, y + 2, 1, h - 4);
  ctx.fillStyle = low; ctx.fillRect(x + 2, y + h - 1, w - 4, 1); ctx.fillRect(x + w - 1, y + 2, 1, h - 4);
  ctx.fillStyle = fill || 'rgba(26,18,48,.95)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  if (h > 26) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(180,160,255,.13)'); g.addColorStop(.45, 'rgba(180,160,255,.02)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); ctx.fillStyle = g; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); }
  if (!big) return;
  ctx.strokeStyle = isHex(edge) ? hexA(edge, .28) : 'rgba(245,214,123,.28)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 2, y + 2], [x + 2, y + h - 2], [x + w - 2, y + h - 2]]) { poly(ctx, [[cx, cy - 5], [cx + 5, cy], [cx, cy + 5], [cx - 5, cy]], low); poly(ctx, [[cx, cy - 4], [cx + 4, cy], [cx, cy + 4], [cx - 4, cy]], edge); poly(ctx, [[cx, cy - 3], [cx, cy], [cx - 3, cy]], '#fff'); }
}

/* a key you could press: rounded light on top, a lip below, and it rises when chosen */
function buttonFace(x, y, w, h, base, hot, off) {
  const hex = isHex(base) ? base : '#5b3fa0', up = hot && !off ? 1 : 0; y -= up;
  ctx.fillStyle = 'rgba(8,3,22,.4)'; ctx.fillRect(x + 1, y + 3 + up, w - 1, h);
  ctx.fillStyle = off ? '#2e2b3a' : hot ? '#fff' : '#f5d67b'; ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x, y + 2, w, h - 4);
  if (!off && !hot) { ctx.fillStyle = '#b98a2f'; ctx.fillRect(x + 2, y + h - 1, w - 4, 1); }
  const g = ctx.createLinearGradient(0, y + 2, 0, y + h - 2); g.addColorStop(0, shadeHex(hex, off ? 6 : hot ? 58 : 34)); g.addColorStop(.5, shadeHex(hex, hot && !off ? 22 : 0)); g.addColorStop(1, shadeHex(hex, off ? -6 : -26));
  ctx.fillStyle = g; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  if (off) return;
  ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(x + 3, y + 2, w - 6, 1);
  ctx.fillStyle = 'rgba(10,2,30,.28)'; ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
  if (hot) { const k = (G.time * .7) % 1.6, sx = x + 2 + k * (w + 24) - 24; ctx.save(); ctx.beginPath(); ctx.rect(x + 2, y + 2, w - 4, h - 4); ctx.clip(); poly(ctx, [[sx, y + h], [sx + 10, y], [sx + 18, y], [sx + 8, y + h]], 'rgba(255,255,255,.22)'); ctx.restore(); }
}

/* gold headings: outlined, with the light falling from above */
function heading(str, x, y, size) {
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2.4, size * .2); ctx.strokeStyle = '#2a0f45'; ctx.strokeText(str, x, y + 1.2); ctx.strokeText(str, x, y);
  const g = ctx.createLinearGradient(0, y, 0, y + size); g.addColorStop(0, '#fff6bd'); g.addColorStop(.5, '#ffd34f'); g.addColorStop(.52, '#ffb52e'); g.addColorStop(1, '#ff9a2a');
  ctx.fillStyle = g; ctx.fillText(str, x, y);
}

/* ---------- the title scene: first light over the lands ---------- */
const DAWN = {
  grass:   { id: 91, sky: ['#3d55b8', '#9d8be0', '#ffc0b4', '#ffe9b4'], orb: [.5, 150, 30], wash: ['#e6a6c0', .12] },
  savanna: { id: 92, sky: ['#48409c', '#c9709c', '#ffa36c', '#ffdc8a'], orb: [.5, 150, 40] },
  forest:  { id: 93, sky: ['#23507a', '#5aa39c', '#cfe2a0', '#fff0b8'], day: 1, orb: [.5, 130, 26], wash: ['#6aa890', .3] },
  ice:     { id: 94, sky: ['#2a3a9a', '#7f8fe0', '#f0b8dc', '#fff0e0'], orb: [.5, 140, 24], wash: ['#c0a8e8', .14], aurora: 1 },
  desert:  { id: 95, sky: ['#3f3a94', '#b8689c', '#ff9a78', '#ffd894'], orb: [.5, 146, 36] }
};
const ORION_STARS = [[-150, 26], [-96, 8], [96, 6], [156, 30], [-26, 2], [0, 6], [26, 1], [-122, 60], [128, 62]], ORION_LINES = [[7, 0], [0, 1], [1, 4], [4, 5], [5, 6], [6, 2], [2, 3], [3, 8]];

const HERO_BACK = ['................', '.....yyyyyy.....', '....yyyyyyyy....', '...yyyyyyyyyy...', '...yyyyyyyyyy...', '...yyyyyyyyyy...', '...yyyyyyyyyy...', '....yyyyyyyy....', '....yyyyyyyy....', '.....yssssy.....', '...rrrrrrrrrr...', '..trrdrrrrdrrt..', '..trrdrrrrdrrt..', '..trrdrrrrdrrt..', '..srrdrrrrdrrs..'];
const HERO_CAPE = [
  ['...rrdrrrrdrr...', '...rrdrrrrdrrr..', '...rrdrrrrrdrr..', '...rrrdrrrrdrrr.', '....rrdrrrrdrr..', '...ppprrrr......', '...ppp..ppp.....', '...kkk..kkk.....', '...kkk..kkk.....'],
  ['...rrdrrrrdrrr..', '...rrdrrrrrdrrr.', '...rrrdrrrrdrrrr', '....rrdrrrrrdrr.', '....rrrdrrrr....', '...ppp..ppp.....', '...ppp..ppp.....', '...kkk..kkk.....', '...kkk..kkk.....']
];
const LYNX_BACK = ['..d......d....', '..da....ad....', '..aa....aa....', '..aaaaaaaa....', '..abaaaaba....', '..aaaaaaaa....', '...aaaaaa.....', '...rrrrrr.....', '..rraaaarr....', '..aabaabaa....', '.aaaaaaaaaa...', '.abaabaabaa...', '.aaaaaaaaaa.dd', '.aabaaaabaa.aa', '.aaaaaaaaaaaa.', '..ccc..ccc....'];
const sceneCache = {};

function heroBack(frame) {
  const o = OUTFITS.find(q => q.id === Save.outfit) || OUTFITS[0], key = 'hero' + o.id + frame;
  if (!sceneCache[key]) { const c = Object.assign({}, ORION_COLORS, o.colors); sceneCache[key] = rasterize(HERO_BACK.concat(HERO_CAPE[frame]), Object.assign(c, { d: shadeHex(c.r, -30) })); }
  return sceneCache[key];
}

function branchSprite(key) {                              // leaves leaning in at the edge of the view
  if (sceneCache['br' + key]) return sceneCache['br' + key];
  const R = 4, c = document.createElement('canvas'); c.width = 190 * R; c.height = 120 * R; const g = c.getContext('2d'); g.scale(R, R);
  const p = { grass: ['#17452f', '#23663a', '#3a8a45', '#86bf5c'], forest: ['#0e332d', '#17503f', '#2a7250', '#63ab6a'], savanna: ['#3c3a18', '#5d5a22', '#8a8430', '#c4b64e'], desert: ['#1b5234', '#2b7a48', '#4ca05a', '#a4d27a'], ice: ['#7fb6de', '#b4dcf4', '#e4f5ff', '#ffffff'] }[key];
  if (key === 'ice') { for (let i = 0; i < 17; i++) { const x = i * 10, h = 14 + hash2(i, 5) * 40 * (1 - i / 20); poly(g, [[x, 0], [x + 10, 0], [x + 5, h]], p[1]); poly(g, [[x, 0], [x + 4, 0], [x + 5, h]], p[3]); } g.fillStyle = '#fff'; g.fillRect(0, 0, 176, 5); }
  else if (key === 'desert') { for (let k = 0; k < 7; k++) for (const [w, col, o] of [[9, p[0], 0], [5, p[1], -1], [1.4, p[3], -2]]) { const a = .05 + k * .2; g.strokeStyle = col; g.lineWidth = w * (1 - k * .06); g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(Math.cos(a) * 80, Math.sin(a) * 34 - 6 + o, Math.cos(a) * 150, Math.sin(a) * 96 + 14 + o); g.stroke(); } }
  else { g.strokeStyle = '#3a2418'; g.lineCap = 'round'; for (const [w, x, y] of [[7, 80, 20], [4, 130, 26], [3, 60, 54]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(x * .5, 2, x, y); g.stroke(); } for (const [x, y, rx, ry, s] of [[10, 12, 44, 30, 3], [62, 18, 36, 22, 9], [108, 22, 30, 17, 5], [36, 48, 30, 18, 12], [146, 28, 20, 11, 7]]) foliage(g, x, y, rx, ry, p, s); }
  return (sceneCache['br' + key] = c);
}

function drawCrag(b, x, y, t) {                           // the lookout where Orion and Juniper wait for morning
  const soil = shadeHex(b.groundDark, -8), face = b.ground, rim = b.top, L = -OX - 4;
  poly(ctx, [[L, H + OY], [L, y], [x + 34, y], [x + 46, y + 5], [x + 38, y + 14], [x + 42, y + 26], [x + 28, y + 40], [x + 30, y + 60], [x + 14, H + OY]], soil);
  poly(ctx, [[L, H + OY], [L, y], [x + 26, y], [x + 30, y + 8], [x + 20, y + 20], [x + 22, y + 34], [x + 8, y + 50], [x + 4, H + OY]], face);
  for (let i = 0; i < 9; i++) disc(ctx, L + 12 + hash2(i, 3) * (x - L), y + 14 + hash2(i, 4) * 44, 4 + hash2(i, 5) * 5, 2.4, i % 2 ? hexA('#ffffff', .14) : 'rgba(20,8,24,.16)');
  ctx.fillStyle = b.topDark; ctx.beginPath(); ctx.moveTo(L, y + 7); for (let q = L; q <= x + 42; q += 5) ctx.lineTo(q, y + 5 + Math.abs(Math.sin(q * .5)) * 4); ctx.lineTo(x + 45, y - 1); ctx.lineTo(L, y - 1); ctx.fill();
  ctx.fillStyle = rim; ctx.fillRect(L, y - 2, x + 46 - L, 5); ctx.fillStyle = 'rgba(255,250,215,.55)'; ctx.fillRect(L, y - 2, x + 46 - L, 1.2);
  for (let q = L + 3; q < x + 42; q += 6) { const s = Math.sin(t * 1.8 + q) * 1.4, h = 4 + hash2(Math.round(q + 900), 2) * 5; poly(ctx, [[q - 1.3, y], [q + s, y - h], [q + 1.3, y]], rim); }
}

function drawTitleScene(b, t) {
  const light = DAWN[b.key] || DAWN.grass, scene = Object.assign({}, b, { light });
  drawBackground(scene, t * 10, 0, t);
  /* his own stars, still up at first light */
  for (let i = 0; i < 46; i++) { ctx.globalAlpha = (.2 + .5 * Math.abs(Math.sin(t * (.4 + hash2(i, 73)) + i))) * (1 - hash2(i, 72)); ctx.fillStyle = '#fff'; ctx.fillRect(-OX + hash2(i, 71) * VW, -OY + hash2(i, 72) * 84, 1, 1); }
  ctx.globalAlpha = 1;
  const at = ([x, y]) => [W / 2 + x * 1.06, 12 + y];
  ORION_LINES.forEach(([a, c], i) => { const k = clamp(G.screenTime * 1.4 - i * .16, 0, 1), [x, y] = at(ORION_STARS[a]), [x2, y2] = at(ORION_STARS[c]); ctx.strokeStyle = 'rgba(255,248,214,.42)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, x2, k), lerp(y, y2, k)); ctx.stroke(); });
  ORION_STARS.forEach((s, i) => { const [x, y] = at(s), p = 1 + Math.sin(t * 2.2 + i * 1.9) * .22; softGlow(x, y, 9, '#fff3c4', .55 * p); fourPoint(x, y, 4.4 * p, '#fffbe4'); });
  /* sun shafts over the hills */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (.14 + i * .12) + Math.sin(t * .12 + i) * .03, r = 330; ctx.fillStyle = 'rgba(255,214,150,' + (.045 + Math.sin(t * .5 + i * 2) * .015) + ')'; ctx.beginPath(); ctx.moveTo(W / 2, 168); ctx.lineTo(W / 2 + Math.cos(a) * r, 168 + Math.sin(a) * r); ctx.lineTo(W / 2 + Math.cos(a - .1) * r, 168 + Math.sin(a - .1) * r); ctx.fill(); }
  ctx.restore();

  /* the road home, with everyone on it */
  const gy = 244, soil = ctx.createLinearGradient(0, gy, 0, H + OY); soil.addColorStop(0, b.ground); soil.addColorStop(1, b.groundDark);
  ctx.fillStyle = soil; ctx.fillRect(-OX, gy, VW, H + OY - gy);
  for (let i = 0; i < 34; i++) { const x = -OX + hash2(i, 11) * VW, y = gy + 11 + hash2(i, 12) * (H + OY - gy - 12); disc(ctx, x, y, 2 + hash2(i, 13) * 3, 1.5, i % 2 ? 'rgba(255,240,210,.18)' : 'rgba(30,12,20,.2)'); }
  ctx.fillStyle = b.topDark; for (let x = -OX; x < W + OX; x += 7) ctx.fillRect(x, gy + 4, 7, 2 + (Math.abs(Math.round(x)) * 7 % 4));
  ctx.fillStyle = b.top; ctx.fillRect(-OX, gy, VW, 5); ctx.fillStyle = 'rgba(255,250,215,.5)'; ctx.fillRect(-OX, gy, VW, 1.2);
  const tufts = front => { for (let i = 0; i < 64; i++) { if (i % 2 === (front ? 0 : 1)) continue; const x = -OX + (i + hash2(i, 21)) / 64 * VW, h = (front ? 7 : 5) + hash2(i, 22) * 6, s = Math.sin(t * 1.7 + x * .05) * 1.6, y = front ? gy + 5 : gy + 1; for (const d of [-2, 0, 2]) poly(ctx, [[x + d - 1, y], [x + d * 1.6 + s, y - h + Math.abs(d)], [x + d + 1, y]], front ? b.topDark : b.top); if (!front && i % 7 === 1 && b.key !== 'ice' && b.key !== 'desert') { ctx.fillStyle = b.topDark; ctx.fillRect(x + s * .6, y - h - 2, 1, h); for (let k = 0; k < 5; k++) disc(ctx, x + s + Math.cos(k * 1.257) * 2, y - h - 3 + Math.sin(k * 1.257) * 2, 1.5, 1.5, ['#ff8fb4', '#ffe45c', '#fff'][i % 3]); disc(ctx, x + s, y - h - 3, 1.2, 1.2, '#ffb52e'); } } };
  tufts(false);
  ['rabbit', 'squirrel', 'cheetah', 'elephant', 'bear', 'penguin', 'camel', 'lion', 'wolf', 'giraffe'].forEach((k, i) => {
    const x = ((t * 34 + i * 98) % PARADE_LOOP) - 260, hop = Math.abs(Math.sin(t * 7 + i * 1.3)) * 1.6;
    disc(ctx, x, 247.5, 13, 2.4, 'rgba(24,8,40,.32)'); drawAnimal(k, x, 247 - hop, 1.6, false, t + i, 'free', true);
  });
  tufts(true);

  /* Orion and Juniper, looking out over it all */
  const cx = 23 - OX * .55, cy = 194;
  drawCrag(b, cx, cy, t);
  disc(ctx, cx, cy, 15, 2.6, 'rgba(24,8,40,.3)'); disc(ctx, cx + 25, cy, 10, 2.2, 'rgba(24,8,40,.3)');
  drawSprite(heroBack(Math.floor(t * 2.6) % 2), cx, cy + .5, 1.6, false, 1, 1 + Math.sin(t * 1.7) * .012);
  if (!sceneCache.lynx) { const p = ART.lynx.pal; sceneCache.lynx = rasterize(LYNX_BACK, { a: p[0], b: p[1], c: p[2], d: '#2a1a16', r: '#e0364f' }); }
  drawSprite(sceneCache.lynx, cx + 26, cy + .5, 1.4, false, 1, 1 + Math.sin(t * 2.1 + 1) * .02);
  const br = branchSprite(b.key), sway = Math.sin(t * .7) * .018;
  for (const d of [1, -1]) { ctx.save(); ctx.translate(d > 0 ? -OX : -OX + VW, -OY); ctx.scale(d * .74, .74); ctx.rotate(sway * d - .05); ctx.globalAlpha = .96; ctx.drawImage(br, -10, -8, 190, 120); ctx.restore(); }
  drawAmbient(b, t);
  const v = ctx.createRadialGradient(W / 2, 140, 170, W / 2, 140, 340); v.addColorStop(0, 'rgba(30,6,50,0)'); v.addColorStop(1, 'rgba(30,6,50,.36)'); ctx.fillStyle = v; fillScreen();
}

function drawLogotype(t) {
  const y = 24 + Math.sin(t * 1.3) * 1.6, str = 'Orion\u2019s Odyssey', k = easeOut(clamp(G.screenTime * 1.5, 0, 1));
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(.92 + k * .08, .92 + k * .08); ctx.globalAlpha = k;
  softGlow(0, 24, 190, '#ffd98a', .3);
  ctx.font = 'bold 46px "Trebuchet MS", Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
  ctx.lineWidth = 11; ctx.strokeStyle = '#1c0838'; for (let d = 6; d >= 0; d -= 2) ctx.strokeText(str, 0, d);       // deep edge
  ctx.lineWidth = 6.5; ctx.strokeStyle = '#6b2f8f'; ctx.strokeText(str, 0, 1.5);
  ctx.lineWidth = 3; ctx.strokeStyle = '#8a4a12'; ctx.strokeText(str, 0, 1.6);
  const g = ctx.createLinearGradient(0, 4, 0, 46); g.addColorStop(0, '#fffbd8'); g.addColorStop(.42, '#ffe06a'); g.addColorStop(.5, '#ffc02e'); g.addColorStop(.55, '#ff9d1e'); g.addColorStop(1, '#ffcf5a');
  ctx.fillStyle = g; ctx.fillText(str, 0, 0);
  const s = ((t * .22) % 1) * 620 - 310, sh = ctx.createLinearGradient(s - 26, 0, s + 26, 14); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.85)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; ctx.fillText(str, 0, 0);
  /* a ribbon for the name of the house */
  const w = 82, ry = 55;
  for (const d of [-1, 1]) { poly(ctx, [[d * (w - 6), ry + 3], [d * (w + 16), ry + 3], [d * (w + 10), ry + 9.5], [d * (w + 16), ry + 16], [d * (w - 6), ry + 16]], '#7a1f3c'); poly(ctx, [[d * (w - 6), ry + 13], [d * w, ry + 13], [d * (w - 6), ry + 16]], '#4a0f24'); }
  ctx.fillStyle = '#c4324f'; ctx.fillRect(-w, ry, w * 2, 13); ctx.fillStyle = '#ff7f8c'; ctx.fillRect(-w, ry, w * 2, 1.2); ctx.fillStyle = '#ffd35c'; ctx.fillRect(-w + 3, ry + 10.6, w * 2 - 6, .9);
  ctx.restore();
  text('A TL STUDIOS ADVENTURE', W / 2, y + ry + 2.6, 8, '#fff6dc', 'center');
}
