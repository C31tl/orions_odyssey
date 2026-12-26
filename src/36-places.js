/* =====================================================================
   PLACES  -  the road leads indoors now and then: a barn, a painted cave,
   a wreck in the ice. Each has edges fixed in the world, so you walk in
   one side and out of the other. Underground levels open to the sky instead.
   ===================================================================== */

/* wall: top and bottom of the back wall. rim: the doorway. floor: ground, its shadow, top edge, its shadow. shade: the light in there */
const PLACES = {
  barn:   { rim: '#4a2e1c', floor: ['#7d5a3a', '#5c3f27', '#d9b45c', '#a98236'], shade: 'rgba(44,20,10,.20)' },
  burrow: { cave: 'burrow', rim: '#2c1810', floor: ['#6a4630', '#4c2f1f', '#8d6a45', '#6a4c2e'], shade: 'rgba(26,10,6,.08)' },
  paint:  { rim: '#6b3a22', floor: ['#8f5a34', '#6d4024', '#d39a5c', '#a87242'], shade: 'rgba(60,22,8,.16)' },
  hall:   { rim: '#54302f', floor: ['#7c5148', '#5a3833', '#c08a70', '#946352'], shade: 'rgba(36,10,22,.18)' },
  grotto: { rim: '#173c40', floor: ['#3f5a56', '#2b413f', '#6fae86', '#4d8468'], shade: 'rgba(4,28,36,.20)' },
  hollow: { cave: 'hollow', rim: '#141f20', floor: ['#4a4038', '#322a26', '#6a8a5c', '#4a6644'], shade: 'rgba(6,14,18,.24)' },
  icecave: { rim: '#2c62a0', floor: ['#5f8fc0', '#426f9e', '#e4f6ff', '#a4cce6'], shade: 'rgba(16,50,120,.14)' },
  wreck:  { rim: '#33262a', floor: ['#6a5448', '#4a3a34', '#a98c70', '#7e6650'], shade: 'rgba(14,14,40,.20)' },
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

function drawInside(kind, b, camX, t) { drawCave({ cave: PLACES[kind].cave || kind }, camX, t); }           // the walls themselves are in 40-caverns.js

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

/* rain and snow stop at the door: nothing falls inside a room you can see from the road */
function outOfDoors(fn) {
  const rooms = (G.level.places || []).filter(p => !PLACES[p.kind].sky), z = zoomNow(); if (!rooms.length) return fn();
  ctx.save(); ctx.beginPath(); ctx.rect(-OX - 2, -OY - 2, VW + 4, VH + 4); for (const p of rooms) ctx.rect((p.a * T - G.cam.x) * z, -OY - 3, (p.b - p.a) * T * z, VH + 6); ctx.clip('evenodd'); fn(); ctx.restore();
}
