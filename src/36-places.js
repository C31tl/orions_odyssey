/* =====================================================================
   PLACES  -  the road leads indoors now and then: a barn, a painted cave,
   a wreck in the ice. Each has edges fixed in the world, so you walk in
   one side and out of the other. Underground levels open to the sky instead.
   ===================================================================== */

/* wall: top and bottom of the back wall. rim: the doorway. floor: ground, its shadow, top edge, its shadow. shade: the light in there */
const PLACES = {
  barn:   { wall: ['#3b2417', '#7a5030'], rim: '#4a2e1c', floor: ['#7d5a3a', '#5c3f27', '#d9b45c', '#a98236'], shade: 'rgba(44,20,10,.20)' },
  burrow: { cave: 'burrow', rim: '#2c1810', floor: ['#6a4630', '#4c2f1f', '#8d6a45', '#6a4c2e'], shade: 'rgba(26,10,6,.24)' },
  paint:  { wall: ['#5a2f1c', '#b0683a'], rim: '#6b3a22', floor: ['#8f5a34', '#6d4024', '#d39a5c', '#a87242'], shade: 'rgba(60,22,8,.16)' },
  hall:   { wall: ['#3a2230', '#7a4640'], rim: '#54302f', floor: ['#7c5148', '#5a3833', '#c08a70', '#946352'], shade: 'rgba(36,10,22,.18)' },
  grotto: { wall: ['#0e2c33', '#2a6a68'], rim: '#173c40', floor: ['#3f5a56', '#2b413f', '#6fae86', '#4d8468'], shade: 'rgba(4,28,36,.20)' },
  hollow: { cave: 'hollow', rim: '#141f20', floor: ['#4a4038', '#322a26', '#6a8a5c', '#4a6644'], shade: 'rgba(6,14,18,.24)' },
  icecave: { wall: ['#123a70', '#6fb6e4'], rim: '#2c62a0', floor: ['#5f8fc0', '#426f9e', '#e4f6ff', '#a4cce6'], shade: 'rgba(16,50,120,.14)' },
  wreck:  { wall: ['#1e1a2a', '#4e4048'], rim: '#33262a', floor: ['#6a5448', '#4a3a34', '#a98c70', '#7e6650'], shade: 'rgba(14,14,40,.20)' },
  serpent: { cave: 'serpent', rim: '#4a3014', floor: ['#a3743e', '#7e5628', '#cfa766', '#a78244'], shade: 'rgba(48,24,4,.18)' },
  tomb:   { cave: 'tomb', rim: '#26222e', floor: ['#8c7a62', '#685844', '#b8a582', '#938060'], shade: 'rgba(20,12,34,.20)' },
  sky:    { sky: true, shade: null }
};
const PLACE_PAIRS = [['barn', 'burrow'], ['paint', 'hall'], ['grotto', 'hollow'], ['icecave', 'wreck'], ['tomb', 'serpent']];

/* where a stage goes indoors: its longest run of ordinary ground, never a stretch that needs the open sky */
function placeFor(b, l, s, runs) {
  if (b === 0 && l === 0 && s === 0) return [];           // the very first walk stays out in the sun
  const best = runs.filter(r => r[1] - r[0] >= 28).sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
  if (!best) return [];
  const kind = LOOKS[b][l][7] ? 'sky' : PLACE_PAIRS[b][(l + s) % 2];
  return [{ a: best[0] + 1, b: Math.min(best[1] - 1, best[0] + 74), kind }];
}

const placeAt = x => G.level && G.level.places ? G.level.places.find(p => x >= p.a * T && x < p.b * T) : null;
const indoors = () => { const p = G.player && placeAt(mid(G.player)); return !!p && !PLACES[p.kind].sky; };

/* the ground takes on the colours of the place it runs through */
const floorCache = {};
function groundLook(tx) {
  const p = G.level.places && G.level.places.find(q => tx >= q.a && tx < q.b);
  if (!p) return G.biome;
  const look = PLACES[p.kind], key = p.kind + G.biomeIndex + '.' + G.levelIndex;
  if (floorCache[key]) return floorCache[key];
  const f = look.floor || LOOKS[G.biomeIndex][0].slice(2, 6);
  return (floorCache[key] = Object.assign({}, G.biome, { ground: f[0], groundDark: f[1], top: f[2], topDark: f[3], bare: !look.sky }));
}

/* ---------- the back walls ---------- */
const INSIDE = {
  barn(each, t) {
    each(18, .3, (x, i) => { ctx.fillStyle = i % 2 ? '#6e472a' : '#664126'; ctx.fillRect(x, 0, 17, VH); ctx.fillStyle = 'rgba(20,8,4,.4)'; ctx.fillRect(x + 17, 0, 1.4, VH); if (i % 3 === 0) disc(ctx, x + 8, 40 + hash2(i, 3) * 150, 1.8, 3, '#4a2c18'); });
    each(210, .3, (x, i) => {
      const y = 62; ctx.fillStyle = '#ffe9b0'; ctx.fillRect(x + 60, y, 46, 40); ctx.fillStyle = '#bfe4f4'; ctx.fillRect(x + 62, y + 2, 42, 22); ctx.save(); ctx.beginPath(); ctx.rect(x + 60, y, 46, 40); ctx.clip(); disc(ctx, x + 83, y + 38, 34, 16, '#8cc06a'); ctx.restore();
      ctx.fillStyle = '#3f2616'; ctx.fillRect(x + 56, y - 4, 54, 5); ctx.fillRect(x + 56, y + 38, 54, 6); ctx.fillRect(x + 56, y, 5, 40); ctx.fillRect(x + 105, y, 5, 40); ctx.fillRect(x + 81, y, 3, 40); ctx.fillRect(x + 60, y + 18, 46, 3);
      poly(ctx, [[x + 60, y + 40], [x + 106, y + 40], [x + 190, VH], [x + 90, VH]], 'rgba(255,232,170,.13)');
    });
    each(170, .42, (x, i) => {
      ctx.fillStyle = '#4a2d1a'; ctx.fillRect(x, 0, 13, VH); ctx.fillStyle = '#6a4427'; ctx.fillRect(x, 0, 4, VH); ctx.fillStyle = '#4a2d1a'; ctx.fillRect(x - 170, 26, 170 + 13, 9); poly(ctx, [[x + 13, 72], [x + 58, 34], [x + 70, 34], [x + 13, 86]], '#4a2d1a'); poly(ctx, [[x, 72], [x - 45, 34], [x - 57, 34], [x, 86]], '#4a2d1a');
      const lx = x + 62, sw = Math.sin(t * 1.1 + i) * 2; ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, 34); ctx.lineTo(lx + sw, 58); ctx.stroke(); softGlow(lx + sw, 64, 34, '#ffc768', .55); ctx.fillStyle = '#ffdf96'; ctx.fillRect(lx + sw - 3.5, 59, 7, 10); ctx.fillStyle = '#3a2214'; ctx.fillRect(lx + sw - 5, 57, 10, 2.5); ctx.fillRect(lx + sw - 5, 69, 10, 2.5);
      for (const [dx, dy, w] of [[86, 34, 40], [94, 58, 28]]) { ctx.fillStyle = '#c99c3e'; ctx.fillRect(x + dx, VH - 22 - dy, w, 24); ctx.fillStyle = '#e4bf62'; ctx.fillRect(x + dx, VH - 22 - dy, w, 4); ctx.fillStyle = '#8a6420'; ctx.fillRect(x + dx + w * .28, VH - 22 - dy, 2, 24); ctx.fillRect(x + dx + w * .68, VH - 22 - dy, 2, 24); }
    });
  },
  paint(each, t) {
    each(90, .2, (x, i) => { for (let k = 0; k < 5; k++) disc(ctx, x + hash2(i, k) * 90, hash2(k, i + 3) * VH, 20 + hash2(i + k, 5) * 30, 12 + hash2(i + k, 6) * 18, k % 2 ? 'rgba(255,190,120,.10)' : 'rgba(60,20,8,.14)'); });
    each(150, .3, (x, i) => {                              // hunters, herds, hands and a sun, in red ochre and white
      const y = 88 + hash2(i, 2) * 40, red = '#7a2414', pale = 'rgba(250,226,190,.8)', beast = (bx, by, s, horn) => { disc(ctx, bx, by, 13 * s, 6 * s, red); disc(ctx, bx + 13 * s, by - 5 * s, 4.5 * s, 3.4 * s, red); ctx.fillStyle = red; for (const d of [-10, -5, 5, 9]) ctx.fillRect(bx + d * s, by + 3 * s, 1.8 * s, 11 * s); ctx.strokeStyle = red; ctx.lineWidth = 1.5 * s; ctx.beginPath(); if (horn) { ctx.moveTo(bx + 13 * s, by - 8 * s); ctx.quadraticCurveTo(bx + 12 * s, by - 18 * s, bx + 4 * s, by - 17 * s); } ctx.moveTo(bx - 13 * s, by - 2 * s); ctx.lineTo(bx - 18 * s, by + 5 * s); ctx.stroke(); };
      if (i % 3 === 0) { beast(x + 40, y, 1.5, 1); beast(x + 86, y + 18, 1, 1); beast(x + 14, y + 30, .9, 1); }
      else if (i % 3 === 1) { for (let k = 0; k < 4; k++) { const hx = x + 20 + k * 24, hy = y + (k % 2) * 16; disc(ctx, hx, hy, 6, 6.5, pale); for (let f = 0; f < 4; f++) { ctx.fillStyle = pale; ctx.fillRect(hx - 5.4 + f * 3.1, hy - 15 + Math.abs(f - 1.5) * 2, 2, 11); } } }
      else { disc(ctx, x + 60, y - 6, 12, 12, red); disc(ctx, x + 60, y - 6, 8, 8, '#d98a3c'); ctx.strokeStyle = red; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; ctx.beginPath(); ctx.moveTo(x + 60 + Math.cos(a) * 15, y - 6 + Math.sin(a) * 15); ctx.lineTo(x + 60 + Math.cos(a) * 22, y - 6 + Math.sin(a) * 22); ctx.stroke(); } beast(x + 100, y + 34, .9, 0); }
    });
    each(230, .42, (x, i) => { poly(ctx, [[x + 40, 0], [x + 92, 0], [x + 150, VH], [x + 40, VH]], 'rgba(255,224,150,.15)'); rockTeeth(x, i, '#7a4326', '#92542f'); });
  },
  hall(each, t) {
    for (let row = 0, y = 0; y < VH; row++, y += 17) each(34, .22, (x, i) => { ctx.fillStyle = hash2(i, row) > .5 ? 'rgba(255,190,150,.07)' : 'rgba(20,4,14,.13)'; ctx.fillRect(x + row % 2 * 17, y, 33, 16); });
    each(140, .34, (x, i) => {
      const c = '#8d5a4c'; ctx.fillStyle = '#241426'; ctx.fillRect(x + 34, 84, 72, VH); disc(ctx, x + 70, 84, 36, 34, '#241426');
      const g = ctx.createLinearGradient(0, 60, 0, VH); g.addColorStop(0, '#ff9a5c'); g.addColorStop(1, '#ffd694'); ctx.save(); ctx.beginPath(); ctx.arc(x + 70, 84, 30, Math.PI, 0); ctx.lineTo(x + 100, VH); ctx.lineTo(x + 40, VH); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x + 38, 50, 64, VH); disc(ctx, x + 84, 128, 11, 11, '#fff0c0'); disc(ctx, x + 66, VH - 24, 60, 40, '#a8583a'); ctx.restore();
      ctx.fillStyle = c; ctx.fillRect(x, 0, 24, VH); ctx.fillStyle = 'rgba(255,220,190,.2)'; ctx.fillRect(x + 3, 0, 5, VH); ctx.fillStyle = '#6c4038'; ctx.fillRect(x - 5, 46, 34, 9); ctx.fillRect(x - 5, VH - 44, 34, 10);
      if (i % 2) { const w = Math.sin(t * 1.3 + i) * 2; poly(ctx, [[x + 3, 58], [x + 21, 58], [x + 21 + w, 116], [x + 12 + w, 106], [x + 3 + w, 116]], '#b8323e'); disc(ctx, x + 12 + w * .4, 78, 4.5, 4.5, '#ffcf6a'); }
      else { ctx.fillStyle = '#3a2018'; ctx.fillRect(x + 10, 92, 4, 16); softGlow(x + 12, 86, 24, '#ff9a3c', .6 + Math.sin(t * 9 + i) * .15); poly(ctx, [[x + 8, 92], [x + 12, 78 + Math.sin(t * 11 + i) * 2], [x + 16, 92]], '#ffd05c'); }
    });
  },
  grotto(each, t) {
    each(80, .2, (x, i) => { for (let k = 0; k < 5; k++) disc(ctx, x + hash2(i, k) * 80, hash2(k, i + 3) * VH, 18 + hash2(i + k, 5) * 26, 12 + hash2(i + k, 6) * 18, k % 2 ? 'rgba(130,230,210,.07)' : 'rgba(0,16,24,.18)'); });
    each(240, .3, (x, i) => {
      const w = 34 + i % 2 * 12, fx = x + 80; softGlow(fx + w / 2, VH - 40, 60, '#9ff0e6', .3); ctx.fillStyle = 'rgba(150,232,236,.42)'; ctx.fillRect(fx, 0, w, VH);
      for (let k = 0; k < 7; k++) { const u = (t * (.5 + hash2(i, k) * .3) + hash2(k, i)) % 1; ctx.fillStyle = 'rgba(240,255,255,.6)'; ctx.fillRect(fx + 3 + k * w / 7.6, u * (VH + 50) - 50, 2, 38); }
      for (let k = 0; k < 6; k++) disc(ctx, fx - 6 + k * (w + 12) / 5, VH - 26 + Math.sin(t * 5 + k) * 2, 9, 5, 'rgba(235,255,255,.55)');
      for (const d of [-1, 1]) for (let k = 0; k < 5; k++) disc(ctx, fx + (d > 0 ? w + 4 : -4) + d * hash2(k, 7) * 8, 24 + k * 40, 11, 7, k % 2 ? '#3f8a5c' : '#2f6e4c');
    });
    each(96, .42, (x, i) => {
      rockTeeth(x, i, '#1d4a4c', '#265c5a');
      const mx = x + 56, my = VH - 34 - hash2(i, 4) * 26; for (const [d, s] of [[0, 1], [14, .7], [-11, .6]]) { softGlow(mx + d, my - 10 * s, 18 * s, '#7ff5d0', .4 + Math.sin(t * 1.8 + i + d) * .12); ctx.fillStyle = '#cfe9d8'; ctx.fillRect(mx + d - 1.6 * s, my - 9 * s, 3.2 * s, 40); disc(ctx, mx + d, my - 10 * s, 9 * s, 5.5 * s, '#4fd8b8'); disc(ctx, mx + d - 2 * s, my - 12 * s, 3 * s, 1.6 * s, '#c8fff0'); }
    });
  },
  icecave(each, t) {
    each(74, .2, (x, i) => { const y = hash2(i, 2) * 120; poly(ctx, [[x, y], [x + 60, y - 30], [x + 84, y + 60], [x + 30, y + 110]], 'rgba(255,255,255,.07)'); poly(ctx, [[x + 60, y - 30], [x + 84, y + 60], [x + 110, y]], 'rgba(20,60,140,.14)'); });
    each(190, .3, (x, i) => { softGlow(x + 90, 60, 70, ['#8ff0ff', '#c4a8ff'][i % 2], .30 + Math.sin(t * .8 + i) * .06); for (let k = 0; k < 5; k++) { const cx = x + 50 + k * 20, h = 46 + hash2(i, k) * 74, a = (k - 2) * 5, c = ['#7fc8f0', '#a9a2f4', '#8fe4ea'][(i + k) % 3]; poly(ctx, [[cx - 9, VH], [cx - 7 + a, VH - h], [cx + a, VH - h - 13], [cx + 7 + a, VH - h], [cx + 9, VH]], c); poly(ctx, [[cx - 9, VH], [cx - 7 + a, VH - h], [cx + a, VH - h - 13], [cx - 1, VH]], 'rgba(255,255,255,.4)'); } });
    each(40, .42, (x, i) => { const h = 22 + hash2(i, 8) * 56; poly(ctx, [[x - 9, 0], [x + 11, 0], [x + 2, h + 16]], '#a9dcf6'); poly(ctx, [[x - 9, 0], [x - 2, 0], [x + 2, h + 16]], '#e8f9ff'); });
  },
  wreck(each, t) {
    for (let row = 0, y = -4; y < VH; row++, y += 15) { ctx.fillStyle = row % 2 ? 'rgba(255,210,180,.05)' : 'rgba(0,0,10,.12)'; ctx.fillRect(0, y, VW, 14); ctx.fillStyle = 'rgba(0,0,8,.35)'; ctx.fillRect(0, y + 14, VW, 1); }
    each(150, .32, (x, i) => {
      const py = 88; disc(ctx, x + 76, py, 25, 25, '#6d5a34'); disc(ctx, x + 76, py, 21, 21, '#c49a4a'); ctx.save(); ctx.beginPath(); ctx.arc(x + 76, py, 17, 0, TAU); ctx.clip(); ctx.fillStyle = '#10254e'; ctx.fillRect(x + 56, py - 20, 40, 40);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = ['rgba(90,255,190,.35)', 'rgba(110,190,255,.3)', 'rgba(210,130,255,.3)'][k]; ctx.beginPath(); ctx.moveTo(x + 56, py - 14 + k * 7); ctx.quadraticCurveTo(x + 76, py - 22 + k * 7 + Math.sin(t * .7 + i + k) * 6, x + 96, py - 12 + k * 7); ctx.lineTo(x + 96, py - 2 + k * 7); ctx.lineTo(x + 56, py - 4 + k * 7); ctx.fill(); } disc(ctx, x + 76, py + 20, 26, 9, '#e4f4ff'); ctx.restore();
      ctx.fillStyle = '#6d5a34'; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.fillRect(x + 75 + Math.cos(a) * 23, py - 1 + Math.sin(a) * 23, 2, 2); }
      poly(ctx, [[x + 60, py + 16], [x + 92, py + 16], [x + 128, VH], [x + 52, VH]], 'rgba(150,220,255,.08)');
    });
    each(116, .42, (x, i) => {                              // the ribs of the hull, bowed inward
      ctx.strokeStyle = '#33262a'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(x, -8); ctx.quadraticCurveTo(x + 26, VH * .5, x, VH + 8); ctx.stroke(); ctx.strokeStyle = '#5c4640'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 4, -8); ctx.quadraticCurveTo(x + 22, VH * .5, x - 4, VH + 8); ctx.stroke();
      if (i % 2) for (const [dx, dy] of [[50, 36], [74, 36], [62, 66]]) { ctx.fillStyle = '#7a5636'; ctx.fillRect(x + dx, VH - dy, 21, 30); disc(ctx, x + dx + 10.5, VH - dy, 10.5, 4, '#96704a'); ctx.fillStyle = '#3a2a2a'; ctx.fillRect(x + dx, VH - dy + 7, 21, 2.4); ctx.fillRect(x + dx, VH - dy + 21, 21, 2.4); }
      else { const sw = Math.sin(t * .9 + i) * 5; ctx.strokeStyle = '#8a745c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 60, 0); ctx.quadraticCurveTo(x + 60, 34, x + 60 + sw, 62); ctx.stroke(); softGlow(x + 60 + sw, 70, 34, '#ffc46b', .5); ctx.fillStyle = '#ffe09a'; ctx.fillRect(x + 56.5 + sw, 64, 7, 10); ctx.fillStyle = '#2a2026'; ctx.fillRect(x + 55 + sw, 61, 10, 3); ctx.fillRect(x + 55 + sw, 74, 10, 3); }
    });
  }
};
function rockTeeth(x, i, dark, light) {                    // hanging rock and standing rock
  const h = 20 + hash2(i, 8) * 44; poly(ctx, [[x - 18, 0], [x + 20, 0], [x + 4, h + 20]], dark); poly(ctx, [[x - 18, 0], [x - 4, 0], [x + 4, h + 20]], light);
  const u = 26 + hash2(i, 9) * 36; poly(ctx, [[x + 4, VH], [x + 26, VH - u], [x + 52, VH]], dark); poly(ctx, [[x + 4, VH], [x + 26, VH - u], [x + 24, VH]], light);
}

function drawInside(kind, b, camX, t) {
  const look = PLACES[kind];
  if (look.cave) { drawCave({ cave: look.cave }, camX, t); return; }
  ctx.save(); ctx.translate(-OX, -OY);
  const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, look.wall[0]); g.addColorStop(1, look.wall[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  INSIDE[kind]((gap, par, fn) => { const s = camX * par; for (let i = Math.floor(s / gap) - 2; i * gap - s < VW + gap; i++) fn(i * gap - s, Math.abs(i)); }, t);
  const v = ctx.createLinearGradient(0, 0, 0, VH); v.addColorStop(0, 'rgba(8,2,14,.42)'); v.addColorStop(.35, 'rgba(8,2,14,0)'); v.addColorStop(.8, 'rgba(8,2,14,0)'); v.addColorStop(1, 'rgba(8,2,14,.3)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

/* an open-air view for the underground levels: the kingdom's own first sky */
const openLook = {};
function skyLook() { const b = G.biomeIndex; return openLook[b] || (openLook[b] = levelLook(b, b === 3 ? 1 : 0)); }

function placeEdges(p, camX) {                             // where its two ends stand on the screen, in the untranslated backdrop
  const z = zoomNow(), at = tx => (tx * T - camX) * z - OX + (OX ? OX : 0);
  return [at(p.a), at(p.b)];
}

function drawBackground__places(previous, b, camX, camY, t) {
  const list = G.screen === 'play' && b === G.biome && G.level && G.level.places || [];
  const seen = list.map(p => [p, ...placeEdges(p, camX)]).filter(([, x0, x1]) => x1 > -OX - 30 && x0 < W + OX + 30);
  const full = seen.find(([, x0, x1]) => x0 < -OX - 34 && x1 > W + OX + 34);
  const paint = p => { if (PLACES[p.kind].sky) previous(skyLook(), camX, camY, t); else drawInside(p.kind, b, camX, t); };
  if (full) { paint(full[0]); return; }                   // the outside cannot be seen from in here
  previous(b, camX, camY, t);
  for (const [p, x0, x1] of seen) {
    const look = PLACES[p.kind], rim = look.rim || CAVES[b.cave].stone, y0 = -OY - 4, y1 = H + OY + 4;
    const edge = (x, d, grow) => { const pts = []; for (let y = y0, i = 0; y <= y1 + 12; y += 12, i++) pts.push([x + d * (hash2(i, p.a + (d > 0 ? 1 : 2)) * 11 + grow + Math.max(0, 60 - (y - y0)) * .28), y]); return pts; };
    ctx.save(); ctx.beginPath(); [...edge(x0, 1, 4), ...edge(x1, -1, 4).reverse()].forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.clip();
    paint(p);
    for (const [x, d] of [[x0, 1], [x1, -1]]) { const g = ctx.createLinearGradient(x, 0, x + d * 110, 0); g.addColorStop(0, look.sky ? 'rgba(10,6,20,.5)' : 'rgba(255,246,214,.30)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.fillRect(Math.min(x, x + d * 110), y0, 110, y1 - y0); }
    ctx.restore();
    for (const [x, d] of [[x0, 1], [x1, -1]]) {            // the doorway itself: thick, uneven, lit on the outer side
      poly(ctx, [...edge(x, d, -22), ...edge(x, d, 5).reverse()], rim); poly(ctx, [...edge(x, d, -22), ...edge(x, d, -17).reverse()], shadeHex(rim, 34)); poly(ctx, [...edge(x, d, 1), ...edge(x, d, 5).reverse()], shadeHex(rim, -20));
    }
  }
}

/* the light changes with the place, for everyone in it */
function drawEffects__places(previous) {
  previous();
  for (const p of G.level.places || []) {
    const look = PLACES[p.kind]; if (!look.shade) continue;
    const x0 = p.a * T, x1 = p.b * T, from = Math.max(x0, G.cam.x - 4), to = Math.min(x1, G.cam.x + W + 4); if (to <= from) continue;
    const g = ctx.createLinearGradient(x0, 0, x1, 0), k = Math.min(.45, 46 / (x1 - x0)), none = look.shade.replace(/[\d.]+\)$/, '0)'); g.addColorStop(0, none); g.addColorStop(k, look.shade); g.addColorStop(1 - k, look.shade); g.addColorStop(1, none);
    ctx.fillStyle = g; ctx.fillRect(from, G.cam.y - 4, to - from, H + 8);
  }
}

function drawAmbient__places(previous, b, t, subtle) { if (G.screen === 'play' && indoors()) return; previous(b, t, subtle); }
