/* =====================================================================
   64  STAGECRAFT  -  what the picture show is made of: people, bodies that
   bend, painted ground, buildings, nets that close round something,
   cages that hold it, falling stars and living shadow.
   ===================================================================== */

/* ---------- Orion can kneel, sit, reach out and hang in the air ---------- */
const FILM_POSES = {
  kneel: ['rrrtttgttttts...', 'rr.ttgggttt.s...', 'rr.tttgtttt.....', 'r..tttttttt.....', 'r..oooooooo.....', '...ppppppppp....', '..pppp..pppp....', '.kkpp...ppp.....', '.kk.....kkkk....'],
  offer: ['rrrtttgtttt.....', 'rr.ttgggtttt....', 'rr.tttgttttsss..', 'r..tttttttt.....', 'r..oooooooo.....', '...ppppppppp....', '..pppp..pppp....', '.kkpp...ppp.....', '.kk.....kkkk....'],
  sit: ['rrrtttgtttt.....', 'rr.ttgggtttt....', 'rr.tttgttttss...', 'rr.ooooooopppp..', 'r..ppppppppppkk.', '...pppppppp..kk.'],
  reach: ['rrrtttgttttttss.', 'rr.ttgggttt.....', 'rr.tttgtttt.....', 'r..tttttttt.....', 'r..oooooooo.....', '...pppppppp.....', '...ppp..ppp.....', '...ppp..ppp.....', '..ppp....ppp....', '..ppp....ppp....', '..kkk....kkk....', '..kkkk...kkkk...'],
  spread: ['sstttttttttttss.', '.rrttgggttt.r...', '.rrtttgtttt.r...', '.rrtttttttt.....', '.rroooooooo.....', '.r.pppppppp.....', '...ppp..ppp.....', '...ppp..ppp.....', '....pp..pp......', '....pp..pp......', '....kk...kk.....', '....kk...kk.....']
};
for (const p in FILM_POSES) { ORION_POSES[p] = FILM_POSES[p]; SKIN_POSES.push(p); orionSprites[p] = rasterize(ORION_TOP.concat(ORION_POSES[p]), ORION_COLORS); orionSprites[p].hero = true; }

/* ---------- Lyra: long hair, a patched tunic, bare feet ---------- */
const LYRA_TOP = ['................', '....yyyyyy......', '...yyyyyyyyy....', '..yyyyyyyyyyy...', '..yyyyhsssshy...', '..yyysesssess...', '..yyysesssess...', '..yyysssssssss..', '..yyyscsmmsc....', '..hyy.sssss.....', '..hyyrttttrr....', '.hhyyrtttttr....'];
const LYRA_POSES = {
  idle: ['.hhyyrttgttt....', '.hhy.rtgggts....', '..hy..ttgtts....', '..h...tttt.s....', '......oooo......', '.....tttttt.....', '.....ttttTt.....', '....ttttttTt....', '....TTTTTTTT....', '.....ss..ss.....', '.....ss..ss.....', '.....sss.sss....'],
  walk0: ['.hhyyrttgttt....', '.hhy.rtgggtts...', 'hhy...ttgtt..s..', '.h....tttt......', '......oooo......', '.....tttttt.....', '.....tttttTt....', '....ttttttTTt...', '...TTTTTTTTT....', '....ss....ss....', '...ss......ss...', '..ss.......sss..'],
  walk1: ['.hhyyrttgttt....', '.hhy.rtgggts....', '.hhy..ttgtts....', '.hh...tttt......', '......oooo......', '.....tttttt.....', '.....ttttTt.....', '.....tttttTt....', '....TTTTTTTT....', '......ss.ss.....', '......ssss......', '......sssss.....'],
  reach: ['.hhyyrttgtttsss.', '.hhy.rtgggt.....', '..hy..ttgtt.....', '..h...tttt......', '......oooo......', '.....tttttt.....', '.....ttttTt.....', '....ttttttTt....', '....TTTTTTTT....', '....ss...ss.....', '....ss...ss.....', '....sss..sss....'],
  spread: ['.hhyyttttgttttss', 'shhy.rtgggt.....', '.ssy..ttgtt.....', '.hhy..tttt......', '.hh...oooo......', '.h...tttttt.....', '.....ttttTt.....', '....ttttttTt....', '....TTTTTTTT....', '.....ss..ss.....', '.....ss..ss.....', '......s...s.....'],
  kneel: ['.hhyyrttgttt....', '.hhy.rtgggts....', '..hy..ttgtts....', '..h...tttt.s....', '......oooo......', '.....tttttttt...', '....ttttttttTt..', '...sTTTTTTTTTs..', '...sss...ssss...'],
  offer: ['.hhyyrttgtt.....', '.hhy.rtggttt....', '..hy..ttgttsss..', '..h...tttt......', '......oooo......', '.....tttttttt...', '....ttttttttTt..', '...sTTTTTTTTTs..', '...sss...ssss...'],
  sit: ['.hhyyrttgtt.....', '.hhy.rtgggtt....', '.hhy..ttgttss...', '.hh..oootttttt..', '.h...tttttttTsss', '.....TTTTTTT..ss']
};
/* sitting on the ground with her arms round her knees and her face hidden */
const LYRA_CURL = ['....yyyyyyy.....', '...yyyyyyyyyy...', '..yyyyyyyyyyyy..', '.yyyyyyyyhssssh.', '.hyyyyyyysssnns.', '.hyyyyyyysssssc.', '.hhyyyttrssssst.', '.hhyytttttssttt.', 'hhhyytttttttttt.', 'hhyyyttttsssttt.', 'hhyytttttttTttt.', 'hhyttttttttTTts.', '.hhTTTTTTTT.sss.'];
const LYRA_COLORS = { y: '#d9ccff', h: '#a995e2', s: '#f1bb9d', c: '#ee9c92', e: '#2b1b4a', n: '#8a5a62', m: '#b5574e', r: '#5b2a86', t: '#7d6bb5', T: '#64549b', g: '#fff59a', o: '#3b2a55' };
const lyraSprites = { curl: rasterize(LYRA_CURL, LYRA_COLORS) };
for (const p in LYRA_POSES) lyraSprites[p] = rasterize(LYRA_TOP.concat(LYRA_POSES[p]), LYRA_COLORS);

/* ---------- people: each with a face, a trade and clothes to suit the land ---------- */
const FOLK = {
  cutter:  { skin: '#e8ac86', hair: '#6b3a1c', beard: 1, hat: 'cap', hatC: '#3f6e3a', coat: '#b23c34', check: '#7d2428', legs: '#4a4258', boot: '#3a2618', brace: '#d8b070', tool: 'axe' },
  trapper: { skin: '#d99a74', hair: '#2f2320', stache: 1, hat: 'brim', hatC: '#5a4028', coat: '#9a7a4c', long: 1, legs: '#4c3d30', boot: '#2f2018', scarf: '#a8452f', tool: 'rope' },
  miller:  { skin: '#f0bd9a', hair: '#a8683a', bun: 1, coat: '#4a78a8', skirt: '#3a5f8c', apron: '#efe6d2', boot: '#5a3a24' },
  elder:   { skin: '#e6b28e', hair: '#d8d4cc', beard: 2, coat: '#6d5a7c', long: 1, legs: '#3f3a48', boot: '#33261e', scarf: '#c9a24a', tool: 'cane' },
  lad:     { skin: '#efb48c', hair: '#c98a3a', hat: 'straw', hatC: '#e2c36a', coat: '#e6dcc0', brace: '#7a4a2a', legs: '#5a7a9a', boot: '#4a3020', tool: 'hammer' },
  sailor:  { skin: '#dea07c', hair: '#8c4a26', beard: 1, hat: 'knit', hatC: '#c8413a', coat: '#2c4468', long: 1, legs: '#3a3c4e', boot: '#1f1c26', scarf: '#e8e2d4', tool: 'spear' },
  mate:    { skin: '#c98a66', hair: '#241c1c', stache: 1, hat: 'knit', hatC: '#e0b04a', coat: '#d8952c', long: 1, legs: '#33405a', boot: '#1f1c26', tool: 'rope' },
  digger:  { skin: '#b87a52', hair: '#2a1c16', beard: 1, hat: 'wrap', hatC: '#efe2c4', coat: '#c86a3c', long: 1, sash: '#3c8a86', legs: '#e0cda4', boot: '#6a4426', tool: 'spade' },
  dealer:  { skin: '#a86c48', hair: '#1f1614', stache: 1, hat: 'wrap', hatC: '#5a4a9a', coat: '#efe0bc', long: 1, sash: '#a8332f', legs: '#8a6a4a', boot: '#5a3820', tool: 'rope' },
  ranger:  { skin: '#8a5636', hair: '#1c1412', hat: 'brim', hatC: '#a88a56', coat: '#8a7a4a', legs: '#6a5a3c', boot: '#33241a', scarf: '#c8502f', tool: 'rope' }
};
const FOLK_OF = { grass: ['lad', 'cutter', 'miller'], savanna: ['ranger', 'digger', 'trapper'], forest: ['cutter', 'trapper', 'lad'], ice: ['sailor', 'mate', 'trapper'], desert: ['digger', 'dealer', 'ranger'], void: ['trapper', 'cutter', 'elder'] };
const folkArts = new Map();
/* hands [front, back] and the slant of whatever is held, for each thing a body can be doing */
const FOLK_DO = {
  idle: [[17, 23], [7, 23], -1.15], walk: [[17, 21], [6, 22], -1.15], raise: [[11, 6], [8, 7], -2.35], strike: [[21, 21], [19, 19], .3], point: [[24, 14], [7, 22], -1.15], throw: [[23, 10], [3, 17], -.6],
  heave: [[8, 9], [5, 12], -2.4], push: [[23, 16], [21, 19], -1.5], bow: [[14, 22], [12, 22], -1.2], wave: [[21, 5], [7, 22], -1.15], crouch: [[20, 24], [17, 25], .2]
};
function folkArt(who, act, leg, bare) {
  const id = who + act + leg + (bare ? 'b' : ''); if (folkArts.has(id)) return folkArts.get(id);
  const k = FOLK[who], c = newCanvas(64, 50), g = c.getContext('2d'), ox = 20, oy = 14, low = act === 'crouch' ? 5 : 0, lean = act === 'bow' ? 1 : act === 'strike' ? 2 : act === 'throw' || act === 'push' ? 1 : act === 'heave' || act === 'raise' ? -1 : 0, bob = act === 'walk' && leg % 2 ? -1 : 0;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(ox + Math.round(x), oy + Math.round(y), w, h); };
  const limb = (a, b, w, col, end) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) R(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), w, w, col); if (end) R(b[0], b[1], w, w, end); };
  const dark = shadeHex(k.coat, -26), lite = shadeHex(k.coat, 18), top = low + bob, sx = lean, [hf, hb, slant] = FOLK_DO[act], H = p => [p[0], p[1] + bob];
  const tool = () => {
    const kind = k.tool; if (!kind || bare || act === 'throw' || act === 'heave' || act === 'push' || act === 'bow' || act === 'wave' || act === 'crouch') return;
    const [x, y] = H(hf), ux = Math.cos(slant), uy = Math.sin(slant), len = kind === 'spear' ? 20 : kind === 'hammer' ? 8 : 14, line = (a, b, col) => { for (let i = a; i <= b; i++) R(x + .5 + ux * i, y + uy * i, 1, 1, col); R(x + .5 + ux * a, y + uy * a, 1, 1, col); };
    if (kind === 'rope') { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R(x + Math.cos(a) * 3.4, y + 3 + Math.sin(a) * 3.8, 1, 1, i % 2 ? '#d8bc80' : '#a8854a'); R(x + Math.cos(a) * 2.3, y + 3 + Math.sin(a) * 2.7, 1, 1, '#8a6a38'); } return; }
    if (kind === 'cane') { for (let i = 0; i < 11; i++) R(x + 1, y - 1 + i, 1, 1, '#7a5230'); return; }
    line(kind === 'hammer' ? -2 : -7, len, '#7a5230'); const tx = x + ux * len, ty = y + uy * len, px = -uy, py = ux;
    if (kind === 'axe') for (let j = 0; j <= 4; j += .5) for (let i = -1 - j * .55; i <= .5 + j * .55; i += .5) R(tx + ux * (i - 1) + px * j, ty + uy * (i - 1) + py * j, 1, 1, j > 3.4 ? '#f2f5fb' : j > 1.5 ? '#aab3c4' : '#6f788a');
    if (kind === 'hammer') for (let i = -1; i <= 1; i += .5) for (let j = -3; j <= 3; j += .5) R(tx + ux * i + px * j, ty + uy * i + py * j, 1, 1, i > .4 ? '#c8ceda' : '#7c8494');
    if (kind === 'spade') for (let i = 0; i <= 5; i += .5) for (let j = -2; j <= 2; j += .5) if (i < 4 || Math.abs(j) < 5.6 - i) R(tx + ux * i + px * j, ty + uy * i + py * j, 1, 1, j < 0 ? '#c2c9d6' : '#8f98a8');
    if (kind === 'spear') { for (let i = 0; i <= 5; i += .5) for (let j = -1.5; j <= 1.5; j += .5) if (Math.abs(j) < 1.8 - i * .3) R(tx + ux * i + px * j, ty + uy * i + py * j, 1, 1, '#c2c9d6'); R(tx - px * 2, ty - py * 2, 1, 1, '#c2c9d6'); }
  };
  /* far arm, legs, coat, head, near arm */
  limb([8 + sx, 14 + top], H(hb), 3, dark, shadeHex(k.skin, -20));
  if (k.skirt) { for (let y = 20; y < 32; y++) { const w = 9 + Math.floor((y - 20) * .5), sway = act === 'walk' ? [0, 1, 0, -1][leg % 4] * (y > 26 ? 1 : 0) : 0; R(12 - w / 2 + sway, y, w, 1, k.skirt); R(12 - w / 2 + sway, y, 2, 1, shadeHex(k.skirt, -22)); if (y > 22 && y < 30) R(12 + sway, y, Math.ceil(w / 2) - 1, 1, k.apron); } R(8, 32, 3, 2, k.boot); R(13, 32, 4, 2, k.boot); }
  else {
    const feet = act === 'walk' ? [[17, 6], [13, 10], [6, 17], [10, 13]][leg % 4] : act === 'strike' || act === 'throw' || act === 'push' ? [16, 6] : act === 'crouch' ? [15, 6] : [14, 8], lift = act === 'walk' ? [[0, 0], [0, 2], [0, 0], [2, 0]][leg % 4] : [0, 0], hip = 22 + low;
    const legOf = (hx, fx, up, col) => { const knee = act === 'crouch' ? [fx + 2, 27] : [(hx + fx) / 2 + (up ? 1.5 : .4), 27]; limb([hx, hip], knee, 3, col); limb(knee, [fx, 31 - up], 3, col); R(fx, 31 - up, 3, 3, k.boot); R(fx + 3, 32 - up, 1, 2, k.boot); };
    legOf(9, feet[1], lift[1], shadeHex(k.legs, -20)); legOf(12, feet[0], lift[0], k.legs);
  }
  for (let y = 0; y < 11; y++) { const x = 7 + sx * (1 - y / 11); R(x, 12 + y + top, 10, 1, k.coat); R(x, 12 + y + top, 2, 1, dark); R(x + 8, 12 + y + top, 1, 1, lite); }
  if (k.check) for (let y = 13; y < 21; y += 3) { R(7 + sx, y + top, 10, 1, k.check); for (let x = 9; x < 17; x += 3) R(x + sx, y - 1 + top, 1, 2, k.check); }
  if (k.brace) { for (let y = 12; y < 21; y++) { R(9 + sx, y + top, 1, 1, k.brace); R(14 + sx, y + top, 1, 1, k.brace); } }
  if (k.long) { for (let y = 22; y < 28; y++) { R(7, y + top, 10, 1, k.coat); R(7, y + top, 2, 1, dark); } R(13, 14 + top, 1, 14, dark); }
  R(7, 21 + top, 10, 1, k.sash || '#3a281c'); if (k.sash) R(7, 20 + top, 10, 2, k.sash); else R(13, 21 + top, 2, 1, '#e0b84a');
  if (k.apron) { R(10, 14 + top, 6, 8, k.apron); R(8, 21 + top, 9, 1, shadeHex(k.apron, -30)); }
  const hx = 7 + sx + (act === 'bow' ? 2 : 0), hy = 1 + top + (act === 'bow' ? 3 : 0), hair = k.hair, hdk = shadeHex(k.hair, -18);
  R(hx + 3, hy + 10, 4, 2, shadeHex(k.skin, -24)); R(hx, hy + 1, 10, 9, k.skin); R(hx + 1, hy + 10, 8, 1, k.skin); R(hx + 10, hy + 6, 1, 2, k.skin); R(hx, hy + 1, 2, 9, shadeHex(k.skin, -14));
  R(hx, hy, 10, 3, hair); R(hx - 1, hy + 1, 3, 6, hair); R(hx - 1, hy + 5, 2, 2, hdk); if (k.bun) { R(hx - 4, hy + 3, 4, 4, hair); R(hx - 4, hy + 6, 4, 1, hdk); R(hx - 1, hy + 1, 2, 8, hair); }
  R(hx + 2, hy + 5, 1, 2, shadeHex(k.skin, -30));
  R(hx + 5, hy + 5, 1, 2, '#2b1b2a'); R(hx + 8, hy + 5, 1, 2, '#2b1b2a'); R(hx + 4, hy + 4, 2, 1, hdk); R(hx + 8, hy + 4, 2, 1, hdk); R(hx + 6, hy + 9, 3, 1, '#9a4a44');
  if (k.beard) { R(hx + 1, hy + 8, 9, 3, hair); R(hx + 2, hy + 11, 7, k.beard === 2 ? 4 : 1, hair); R(hx + 6, hy + 9, 2, 1, '#8a3f3a'); R(hx + 1, hy + 8, 2, 3, hdk); } if (k.stache) R(hx + 5, hy + 8, 5, 1, hair);
  const hc = k.hatC, hd = hc && shadeHex(hc, -24);
  if (k.hat === 'cap') { R(hx - 1, hy - 2, 10, 4, hc); R(hx + 7, hy + 1, 6, 1, hd); R(hx - 1, hy + 1, 9, 1, hd); } if (k.hat === 'brim' || k.hat === 'straw') { R(hx + 1, hy - 4, 8, 4, hc); R(hx + 1, hy - 1, 8, 1, k.hat === 'straw' ? '#a8452f' : hd); R(hx - 3, hy, 16, 2, hc); R(hx - 3, hy + 1, 16, 1, hd); }
  if (k.hat === 'knit') { R(hx, hy - 3, 10, 4, hc); R(hx - 1, hy, 12, 2, shadeHex(hc, 24)); R(hx + 3, hy - 5, 3, 2, '#f4efe4'); } if (k.hat === 'wrap') { R(hx - 1, hy - 3, 11, 5, hc); R(hx, hy - 1, 11, 1, hd); R(hx + 1, hy - 4, 7, 1, hc); R(hx - 2, hy + 2, 2, 8, hc); R(hx - 2, hy + 8, 2, 2, hd); }
  if (k.scarf) { R(hx, hy + 11, 10, 2, k.scarf); R(hx + 1, hy + 13, 2, 3, shadeHex(k.scarf, -18)); }
  tool(); limb([14 + sx, 14 + top], H(hf), 3, lite, k.skin); limb([13 + sx, 15 + top], [lerp(13 + sx, hf[0], .5), lerp(15 + top, hf[1] + bob, .5)], 1, k.coat);
  folkArts.set(id, c); return c;
}
/* chopping, hammering and digging go up and down; everything else is held */
function drawFolk(a, T, flip) {
  const act = a.moving ? a.pose === 'push' ? 'push' : 'walk' : a.pose === 'work' ? (T * 1.15 + a.x * .013) % 1 < .62 ? 'raise' : 'strike' : FOLK_DO[a.pose] ? a.pose : 'idle', leg = a.moving ? Math.floor((a.trod || 0) / (a.s * 5)) % 4 : 0;
  const spr = folkArt(a.look || 'cutter', act, leg, a.bare), s = a.s, breathe = a.moving ? 0 : Math.sin(T * 2.2 + a.x) * .008;
  drawFine(spr, a.x, a.y + 2 * s, s, flip, 1, 1 + breathe);
  if (a.pose === 'work' && !a.moving) { const p = (T * 1.15 + a.x * .013) % 1; if (p > .62 && p < .85) for (let i = 0; i < 6; i++) { const q = (p - .62) / .23, d = flip ? -1 : 1; inkBox(a.x + d * (30 + q * (6 + i * 4)), a.y - 26 - Math.sin(q * Math.PI) * (8 + i * 3) + i * 3, 2, 2, i % 2 ? '#e8c690' : '#b58c5e'); } }
}
const folkLook = (a, S) => a.look || (a.look = FOLK_OF[S.look && FOLK_OF[S.look.key] ? S.look.key : 'grass'][(a.id.charCodeAt(a.id.length - 1) || 0) % 3]);

/* ---------- the outline of whatever stands there, so a net can lie on it ---------- */
const topLines = new WeakMap();
function topLine(spr) {                                    // height of the topmost painted cell in every column
  if (topLines.has(spr)) return topLines.get(spr); const w = spr.width, h = spr.height, d = spr.getContext('2d').getImageData(0, 0, w, h).data, out = new Float32Array(w);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] > 40) { out[x] = h - y; break; }
  topLines.set(spr, out); return out;
}
function bodySprite(a) { return a.kind === 'orion' ? orionSprites[a.pose] || orionSprites.idle : a.kind === 'lyra' ? lyraSprites[a.pose] || lyraSprites.idle : ANIMALS[a.kind] && a.kind !== 'bat' && a.kind !== 'owl' ? animalSprite(a.kind, 0, 'free') : orionSprites.idle; }
function bodyShape(a) {                                    // half width and a height for any distance from the middle, in stage units
  const spr = bodySprite(a), line = topLine(spr), w = spr.width, s = a.s, sy = a.sy; let l = w, r = 0; for (let x = 0; x < w; x++) if (line[x]) { l = Math.min(l, x); r = Math.max(r, x + 1); }
  const rope = new Float32Array(w); for (let x = 0; x < w; x++) for (let k = 0; k < w; k++) if (line[k]) rope[x] = Math.max(rope[x], line[k] - Math.abs(x - k) * 2.1);       // rope hangs from the high points, it does not fill the hollows
  return { half: Math.max(w / 2 - l, r - w / 2) * s, h: dx => { const x = clamp((a.flip ? -dx : dx) / s + w / 2, 0, w - 1), i = Math.floor(x), f = x - i; return lerp(rope[i], rope[Math.min(w - 1, i + 1)], f) * s * sy; } };
}

/* ---------- a net: thrown spinning and open, it closes over the body with rope behind it and rope in front ---------- */
function netPoints(c, a) {
  const o = c.actors[a.on], T = c.T, fly = clamp(a.fly === undefined ? 1 : a.fly, 0, 1), k = clamp((fly - .55) / .45, 0, 1), fall = k * k * (3 - 2 * k), B = bodyShape(o), rings = 7, spokes = 18, tug = (o.fight || 0) * fall;
  const from = a.thrown || [o.x + 120, o.y - 90], tx = lerp(from[0], o.x, clamp(fly / .62, 0, 1)), up = lerp(o.y - from[1], B.h(0) + 34, clamp(fly / .6, 0, 1)) + Math.sin(clamp(fly / .6, 0, 1) * Math.PI) * 26, open = lerp(.35, 1, clamp(fly / .5, 0, 1)), big = B.half * 1.55 + 12, tight = B.half * 1.16 + 5, spin = (1 - fall) * T * 5;
  const pts = []; for (let r = 0; r <= rings; r++) { const row = []; for (let j = 0; j < spokes; j++) {
    const th = j / spokes * TAU + spin + (r % 2 ? Math.PI / spokes : 0), q = r / rings, R = lerp(big * open * q, tight * Math.pow(q, .8), fall), X = Math.cos(th) * R, Z = Math.sin(th) * R, edge = 1 - Math.pow(Math.min(1, Math.abs(Z) / tight), 3);
    const cloth = Math.max(0, Math.min(B.h(X) + 3, (B.h(X) + 3) * Math.sqrt(edge))) * (q > .86 ? Math.max(0, 1 - (q - .86) / .14) : 1), air = up - q * q * 16 + Math.sin(th * 3 + T * 9) * 3 * q, Y = lerp(air, cloth, clamp(fall * (1.15 + q * .3) - .0, 0, 1)), jig = tug * Math.sin(T * 17 + j * 1.9 + r) * 2.2 * (1 - q * .6);
    row.push([lerp(tx, o.x, fall) + X + jig, o.y - Y + Z * .26 + (q === 1 ? 1 : 0) - Math.abs(jig) * .5, Z]); } pts.push(row); }
  return { pts, rings, spokes, fall };
}
function drawSnare(c, a, front) {
  if (a.a <= 0) return; const { pts, rings, spokes, fall } = netPoints(c, a), side = q => (q[2] >= -.5) === front; ctx.save(); ctx.globalAlpha *= a.a; ctx.lineCap = 'round';
  for (const [w, col, dy] of front ? [[1.5, 'rgba(58,40,24,.7)', .5], [.8, '#d9c08a', 0]] : [[1.1, 'rgba(74,56,36,.8)', 0]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
    for (let r = 0; r < rings; r++) for (let j = 0; j < spokes; j++) for (const d of [0, r % 2 ? 1 : -1]) { const p = pts[r][j], q = pts[r + 1][(j + d + spokes) % spokes]; if (r === 0 && j % 4) continue; if (side({ 2: (p[2] + q[2]) / 2 })) { ctx.moveTo(p[0], p[1] + dy); ctx.lineTo(q[0], q[1] + dy); } }
    ctx.stroke();
  }
  ctx.strokeStyle = front ? '#efdba8' : '#8d7446'; ctx.lineWidth = front ? 2 : 1.6; ctx.beginPath(); const rim = pts[rings]; for (let j = 0; j < spokes; j++) { const p = rim[j], q = rim[(j + 1) % spokes]; if (side({ 2: (p[2] + q[2]) / 2 })) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } } ctx.stroke();
  for (let j = 0; j < spokes; j += 2) if (side(rim[j])) { disc(ctx, rim[j][0], rim[j][1] - .6, 2.7, 2.4, '#3f3a46'); disc(ctx, rim[j][0] - .6, rim[j][1] - 1.3, 1.1, .9, '#a8a3b2'); }
  if (front && fall > .5) for (const j of [2, 7]) { const p = rim[j]; inkLine([[p[0], p[1] - 9], [p[0] + (j > 5 ? 1 : -1) * 2, p[1] + 1]], 2.6, '#4d3320'); inkLine([[p[0] - .6, p[1] - 9], [p[0] + (j > 5 ? 1 : -1) * 2 - .6, p[1]]], 1, '#a1763f'); }      // pegged down
  ctx.restore();
}

/* a net that has been cut: a slack heap of rope */
function drawNetHeap(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; disc(ctx, 0, .6, 19, 2.6, 'rgba(20,12,24,.35)');
  const top = u => -Math.max(0, 6.5 * Math.pow(Math.sin(clamp(u, 0, 1) * Math.PI), .7) + Math.sin(u * 17) * 1.4 * Math.sin(u * Math.PI)); for (const [w, col, dy] of [[1.6, '#4d3a24', .4], [.75, '#cdb27a', 0]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = -4; i < 17; i++) for (const d of [1, -1]) for (let r = 0; r < 4; r++) { const u = (d > 0 ? i + r : i + 4 - r) / 14, v = (d > 0 ? i + r + 1 : i + 3 - r) / 14; if (u < 0 || u > 1 || v < 0 || v > 1) continue; ctx.moveTo(-18 + u * 36, top(u) * (1 - r / 4) + dy); ctx.lineTo(-18 + v * 36, top(v) * (1 - (r + 1) / 4) + dy); } ctx.stroke(); }
  ctx.strokeStyle = '#e2cf9c'; ctx.lineWidth = 1.1; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20; i ? ctx.lineTo(-18 + u * 36, top(u)) : ctx.moveTo(-18, 0); } ctx.stroke(); for (const [a, b] of [[-19, -4], [-12, -8], [9, -7], [18, -5]]) inkLine([[a, 0], [a + (a < 0 ? -3 : 3), b * .5]], .8, '#cdb27a'); ctx.restore();
}

/* ---------- a cage with a back, a floor, a front and a door: whoever is inside stands between them ---------- */
function drawCrate(c, a, front) {
  const o = a.on && c.actors[a.on], B = o ? bodyShape(o) : { half: 30, h: () => 40 }, w = a.w || (o ? Math.max(B.half * 1.32 + 8, 26) : 32) * 1, h = a.h || (o ? Math.max(...[-.8, -.4, 0, .4, .8].map(u => B.h(u * B.half))) + 13 : 50), x = a.x, y = a.y, d = 9, door = clamp(a.door === undefined ? 1 : a.door, 0, 1);
  const bar = (px, y0, y1, k, dim) => { inkBox(px - 1.5 * k, y0, 3 * k, y1 - y0, dim ? '#35313f' : '#3c3846'); inkBox(px - 1 * k, y0, 1.1 * k, y1 - y0, dim ? '#5d5968' : '#a9a5b8'); };
  ctx.save(); ctx.globalAlpha *= a.a;
  if (!front) {
    disc(ctx, x + 4, y + 1, w + 12, 6, 'rgba(16,10,22,.4)'); poly(ctx, [[x - w, y], [x + w, y], [x + w + d, y - d * .8], [x - w + d, y - d * .8]], '#5b3f26'); poly(ctx, [[x - w + d, y - d * .8], [x + w + d, y - d * .8], [x + w + d, y - h - d * .8], [x - w + d, y - h - d * .8]], 'rgba(14,10,22,.42)');
    const n = Math.max(5, Math.round(w / 5)); for (let i = 0; i <= n; i++) bar(x - w + d + i / n * w * 2, y - h - d * .8, y - d * .8, .8, true); for (let i = 0; i < 22; i++) inkLine([[x - w + 3 + hash2(i, 5) * (w * 2 - 4), y - 1 - hash2(i, 6) * 7], [x - w + 3 + hash2(i, 5) * (w * 2 - 4) + 6 * (hash2(i, 7) - .3), y - 3 - hash2(i, 6) * 8]], 1.2, i % 3 ? '#d9b858' : '#a8863a');
  } else {
    const n = Math.max(5, Math.round(w / 5)), split = Math.floor(n * .5), sw = Math.sin((1 - door) * 1.35), gate = [x - w + split / n * w * 2, x + w]; for (let i = 0; i <= n; i++) { const px = x - w + i / n * w * 2; if (i <= split || i === n) bar(px, y - h, y, 1); }
    const gx = u => gate[0] + (gate[1] - gate[0]) * u * Math.cos((1 - door) * 1.35) , gy = u => u * sw * 10; for (let i = 1; i < n - split; i++) { const u = i / (n - split); bar(gate[1] - (gx(u) - gate[0]), y - h + 5 + gy(u), y - 3 + gy(u), 1); } inkLine([[gate[1], y - h * .52], [gate[1] - (gx(1) - gate[0]), y - h * .52 + gy(1)]], 3, '#3c3846'); inkLine([[gate[1], y - h * .52 - .8], [gate[1] - (gx(1) - gate[0]), y - h * .52 - .8 + gy(1)]], 1, '#a9a5b8');
    inkBox(x - w - 3, y - 3.4, w * 2 + 6, 5, '#4d3320'); inkBox(x - w - 3, y - 3.4, w * 2 + 6, 1.4, '#a1763f'); poly(ctx, [[x + w + 3, y - 3.4], [x + w + 3 + d, y - 3.4 - d * .8], [x + w + 3 + d, y + 1 - d * .8], [x + w + 3, y + 1.6]], '#3a2616');
    poly(ctx, [[x - w - 3, y - h], [x + w + 3, y - h], [x + w + 3 + d, y - h - d * .8], [x - w - 3 + d, y - h - d * .8]], '#6b4a2c'); inkBox(x - w - 3, y - h - 1, w * 2 + 6, 5, '#4d3320'); inkBox(x - w - 3, y - h - 1, w * 2 + 6, 1.4, '#b58c5e'); poly(ctx, [[x + w + 3, y - h - 1], [x + w + 3 + d, y - h - 1 - d * .8], [x + w + 3 + d, y - h + 3 - d * .8], [x + w + 3, y - h + 4]], '#3a2616'); bar(x + w + d + 1, y - h - d * .4, y - d * .8, .9, true);
    for (const px of [x - w, x + w]) for (const py of [y - h + 1.5, y - 1.4]) disc(ctx, px, py, 1.3, 1.3, '#d9d4e2'); if (door > .97) { const lx = gate[0] + 1, ly = y - h * .5; ctx.strokeStyle = '#c9c4d6'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(lx, ly - 2, 2.6, Math.PI, 0); ctx.stroke(); inkBox(lx - 4, ly - 2, 8, 7, '#8a5a12'); inkBox(lx - 4, ly - 2, 8, 2, '#f0c04c'); inkBox(lx - .6, ly + 1, 1.4, 2.4, '#3a2408'); }
  }
  ctx.restore();
}

/* ---------- living shadow: soft wisps that coil and rise ---------- */
const wispArt = {};
function wisp(col) { if (wispArt[col]) return wispArt[col]; const c = newCanvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, hexA(col, .85)); r.addColorStop(.45, hexA(col, .42)); r.addColorStop(1, hexA(col, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (wispArt[col] = c); }
function drawShade(x, y, s, T, thin, eyes) {                // it stands on the ground and pulls itself upward in coils
  const dark = wisp('#14041f'), mid = wisp('#4a1470'), hot = wisp('#a04be0'), h = 25 * s, w = 5 + 5.4 * s, base = 6 + 3.4 * s, a0 = ctx.globalAlpha, puff = (art, px, py, r, al) => { ctx.globalAlpha = a0 * al; ctx.drawImage(art, px - r, py - r, r * 2, r * 2); }; ctx.save(); ctx.imageSmoothingEnabled = true;
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 - .5, r = base * (.8 + hash2(i, 22) * .5); ctx.globalAlpha = a0 * .8; ctx.drawImage(dark, x + u * w * 4 + Math.sin(T * .9 + i) * 3 - r * 1.7, y - r * .55, r * 3.4, r * 1.1); }
  const arms = thin ? 4 : 6; for (let j = 0; j < arms; j++) { const u0 = (j + .5) / arms - .5, tall = h * (.62 + .38 * (1 - Math.abs(u0) * 1.7)) * (.9 + Math.sin(T * .8 + j * 1.9) * .1), n = 15; for (let i = 0; i < n; i++) { const u = i / (n - 1), px = x + u0 * w * 2.4 * (1 - u * .35) + Math.sin(T * 1.5 + j * 2.1 - u * 4.2) * w * .62 * u, r = base * (1.15 * Math.pow(1 - u, .75) + .16); puff(i % 5 === 2 ? mid : dark, px, y - r * .5 - u * tall, r, (thin ? .38 : .74) * (1 - u * .45)); if (j % 2 && i % 4 === 1) puff(hot, px, y - r * .5 - u * tall, r * .42, .4 * (1 - u)); } }
  for (let i = 0; i < 9; i++) { const k = (T * (.3 + hash2(i, 25) * .2) + hash2(i, 23)) % 1; puff(i % 3 ? dark : hot, x + (hash2(i, 24) - .5) * w * 2 + Math.sin(T * 2 + i) * 5, y - h * (.5 + k * .75), base * .32 * (1 - k) + 1, Math.sin(k * Math.PI) * .7); }
  if (eyes && s > 2.4) { const k = clamp((s - 2.4) / 1.6, 0, 1), ey = y - h * .66 + Math.sin(T * 1.1) * 2, blink = Math.sin(T * .9) > .97 ? .2 : 1; ctx.globalAlpha = a0 * k; for (const d of [2, 13]) { softGlow(x + d, ey, 9, '#c45cff', .7); poly(ctx, [[x + d - 3.4, ey - 1.6 * blink], [x + d + 3.4, ey - .2], [x + d + 2.4, ey + 2 * blink], [x + d - 2.6, ey + 1.4 * blink]], '#f3c8ff'); } }
  ctx.restore();
}

/* ---------- a falling star: a hot head, a long tail that thins to nothing, sparks left behind ---------- */
function drawComet(a, T) {
  const f = a.from || [a.x + 200, a.y - 150], to = a.to || a.last || [a.x, a.y]; if (a.to) a.last = a.to; const an = Math.atan2(to[1] - f[1], to[0] - f[0]), len = 150 * (a.s / 3), n = 34; ctx.save(); ctx.translate(a.x, a.y); ctx.globalCompositeOperation = 'lighter';
  softGlow(0, 0, 74, '#ffe9a0', .5); ctx.save(); ctx.rotate(an + Math.PI);
  for (const [w, col, l] of [[15, 'rgba(120,150,255,.16)', 1], [9, 'rgba(255,214,130,.34)', .8], [4.4, 'rgba(255,246,214,.9)', .52]]) { const g = ctx.createLinearGradient(0, 0, len * l, 0); g.addColorStop(0, col); g.addColorStop(1, 'rgba(120,140,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -w); ctx.quadraticCurveTo(len * l * .3, -w * .55 + Math.sin(T * 14) * 1.2, len * l, 0); ctx.quadraticCurveTo(len * l * .3, w * .55 + Math.sin(T * 14 + 1) * 1.2, 0, w); ctx.arc(0, 0, w, Math.PI / 2, -Math.PI / 2); ctx.fill(); }
  for (let i = 0; i < n; i++) { const k = (T * (1.1 + hash2(i, 3)) + hash2(i, 4)) % 1, r = (1 - k) * 1.8; ctx.fillStyle = i % 3 ? 'rgba(255,224,150,' + (1 - k) + ')' : 'rgba(190,210,255,' + (1 - k) + ')'; ctx.fillRect(k * len * 1.1, (hash2(i, 5) - .5) * (10 + k * 34) + k * k * 9, r, r); }
  ctx.restore(); disc(ctx, 0, 0, 5.4, 5.4, '#fffdf0'); starFlare(0, 0, 21 + Math.sin(T * 17) * 2, T * .4, .9); ctx.restore();
}
function starFlare(x, y, r, turn, al) { ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= al; for (const [k, q, w] of [[0, 1, 1.5], [1, 1, 1.5], [.5, .5, 1], [1.5, .5, 1]]) { ctx.save(); ctx.rotate(k * Math.PI / 2 + Math.sin(turn) * .06); const g = ctx.createLinearGradient(-r * q, 0, r * q, 0); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r * q, 0); ctx.quadraticCurveTo(0, -w, r * q, 0); ctx.quadraticCurveTo(0, w, -r * q, 0); ctx.fill(); ctx.restore(); } ctx.restore(); }
/* the star at rest, in the bowl it has dug, or cupped in somebody's hands */
function drawEmber(x, y, s, T, bowl) {
  ctx.save(); if (bowl) { disc(ctx, x, y + 1, 26 * s, 5.4 * s, '#1a1214'); disc(ctx, x, y + 2, 21 * s, 3.8 * s, '#5a3320'); disc(ctx, x, y + 2.4, 13 * s, 2.4 * s, '#ffb24a'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, r = (25 + hash2(i, 3) * 9) * s; disc(ctx, x + Math.cos(a) * r, y + 1 + Math.sin(a) * r * .24, (2 + hash2(i, 4) * 2.4) * s, (1.6 + hash2(i, 5) * 1.6) * s, i % 2 ? '#3a2a22' : '#57402f'); } }
  ctx.globalCompositeOperation = 'lighter'; const p = .85 + Math.sin(T * 3.1) * .15; softGlow(x, y - 4 * s, 58 * s * p, '#ffd98a', .55); softGlow(x, y - 4 * s, 22 * s, '#ffffff', .8); disc(ctx, x, y - 4 * s, 4.6 * s, 4.6 * s, '#fffdf0'); starFlare(x, y - 4 * s, 24 * s * p, T, .9);
  for (let i = 0; i < 10; i++) { const k = (T * .4 + hash2(i, 8)) % 1; ctx.fillStyle = 'rgba(255,232,160,' + Math.sin(k * Math.PI) * .9 + ')'; ctx.fillRect(x + (hash2(i, 9) - .5) * 30 * s + Math.sin(T * 2 + i) * 3, y - 6 * s - k * 40 * s, 1.6, 1.6); } ctx.restore();
}

/* ---------- the gift: light climbs through the body, lifts it, and settles in the chest ---------- */
const GIFT_BEASTS = ['wolf', 'bird', 'rabbit', 'lynx', 'bear'];
function giftBody(c, a, g, draw) {                         // the figure itself, washed with light from the feet up
  const k = clamp(g.grow || 0, 0, 1), h = actorHeight(a) * (a.sy || 1), full = clamp(k / .34, 0, 1), fade = 1 - clamp((k - .62) / .3, 0, 1); draw(); if (full <= 0 || fade <= 0) return;
  const spr = bodySprite(a), id = 'lit', set = giftArt.get(spr) || (() => { const q = newCanvas(spr.width, spr.height), z = q.getContext('2d'); z.drawImage(spr, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#fff6d2'; z.fillRect(0, 0, q.width, q.height); giftArt.set(spr, q); return q; })();
  ctx.save(); ctx.beginPath(); ctx.rect(a.x - 90, a.y - h * full - 2, 180, h * full + 6); ctx.clip(); ctx.globalAlpha *= .72 * fade; leaning(a.x, a.y, a.tilt || 0, () => drawSprite(set, a.x, a.y, a.s, a.flip, 1, a.sy)); ctx.restore();
  if (full < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; softGlow(a.x, a.y - h * full, 22, '#ffdf98', .6); ctx.restore(); }
}
const giftArt = new WeakMap();
function drawGift(c, g, front) {
  const a = c.actors[g.on], T = c.T, k = clamp(g.grow || 0, 0, 1); if (k <= 0 || g.a <= 0) return; const h = actorHeight(a) * a.sy, x = a.x, y = a.y, mid = y - h * .5, on = clamp(k / .16, 0, 1), off = 1 - clamp((k - .84) / .16, 0, 1), swell = Math.sin(clamp(k / .8, 0, 1) * Math.PI);
  ctx.save(); ctx.globalAlpha *= g.a; ctx.globalCompositeOperation = 'lighter';
  if (!front) {
    ctx.save(); ctx.translate(x, GROUND + 2); ctx.scale(1, .2); softGlow(0, 0, 40 + swell * 90, '#ffc96a', .5 * on * off); ctx.restore(); softGlow(x, mid, h * (.7 + swell * .6), '#f0a848', .34 * on * off);
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 - .5, wob = Math.sin(T * .9 + i * 1.7); const gr = ctx.createLinearGradient(0, GROUND, 0, GROUND - 170); gr.addColorStop(0, 'rgba(255,206,120,' + (.09 + .05 * wob) * swell + ')'); gr.addColorStop(1, 'rgba(255,240,200,0)'); poly(ctx, [[x + u * 34 - 3, GROUND], [x + u * 34 + 3, GROUND], [x + u * 74 + 7 + wob * 5, GROUND - 170], [x + u * 74 - 7 + wob * 5, GROUND - 170]], gr); }
  }
  for (let i = 0; i < 44; i++) { const q = (k * 2.6 + hash2(i, 31)) % 1, an = q * 9 + i * 1.7, wide = (1 - q * .55) * (26 + hash2(i, 32) * 22), z = Math.sin(an); if ((z > 0) !== front) continue; const r = (.7 + hash2(i, 33) * .9) * (1 + z * .3); ctx.fillStyle = 'rgba(255,' + (196 + (i % 3) * 14) + ',' + (96 + (i % 4) * 26) + ',' + Math.sin(q * Math.PI) * on * off + ')'; ctx.beginPath(); ctx.arc(x + Math.cos(an) * wide, y - q * (h + 26) + z * 5, r, 0, TAU); ctx.fill(); }
  /* the shapes that are now hers, or his, run round once and are gone */
  if (k > .3 && k < .92) GIFT_BEASTS.forEach((kind, i) => { const q = clamp((k - .3 - i * .06) / .34, 0, 1); if (q <= 0 || q >= 1) return; const an = -Math.PI * .5 + (i % 2 ? -1 : 1) * q * TAU * .82 + i, z = Math.sin(an); if ((z > 0) !== front) return; const px = x + Math.cos(an) * (64 + i * 7), py = y + 2 + z * 11 - q * 18 - (kind === 'bird' ? 46 : 0), spr = animalSprite(kind, Math.floor(T * 9) % 2, 'free'); let lit = giftArt.get(spr); if (!lit) { lit = newCanvas(spr.width, spr.height); const zc = lit.getContext('2d'); zc.drawImage(spr, 0, 0); zc.globalCompositeOperation = 'source-in'; zc.fillStyle = '#ffd488'; zc.fillRect(0, 0, 99, 99); giftArt.set(spr, lit); } ctx.save(); ctx.globalAlpha *= Math.sin(q * Math.PI) * .5; softGlow(px, py - 14, 26, '#ffb850', .4); drawSprite(lit, px, py, 2 + z * .25, Math.cos(an + .1 * (i % 2 ? -1 : 1)) < Math.cos(an)); ctx.restore(); });
  if (front && k > .55) { const q = clamp((k - .55) / .3, 0, 1), cx = x + (a.flip ? 1 : -1) * 1.5 * a.s * .5, cy = y - h * .46; softGlow(cx, cy, lerp(38, 13, q), '#ffe2a0', .7 * (1 - clamp((k - .93) / .07, 0, 1) * .6)); starFlare(cx, cy, lerp(44, 13, q), T, .95); }
  ctx.restore();
}

/* shadow running over the land from one side to the other: d.grow is how far it has got */
function drawTide(a, T) { const x = a.x, soft = wisp('#12021f'), hot = wisp('#9a3ff0'); ctx.save(); ctx.imageSmoothingEnabled = true; const g = ctx.createLinearGradient(x - 260, 0, x + 26, 0); g.addColorStop(0, 'rgba(24,6,48,0)'); g.addColorStop(.8, 'rgba(20,2,44,.78)'); g.addColorStop(1, 'rgba(24,6,48,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, -60, 300, 330); for (let i = 0; i < 46; i++) { const y = GROUND + 26 - hash2(i, 6) * 210, r = 22 + hash2(i, 7) * 30, dx = Math.sin(T * 2.2 + i * 1.9) * 13 - hash2(i, 8) * 46 - (GROUND - y) * -.12; ctx.globalAlpha = a.a; ctx.drawImage(i % 4 ? soft : hot, x + dx - r, y - r, r * 2, r * 2); } ctx.restore(); }

/* ---------- the ground of a scene: a stretch of country seen a little from above ---------- */
const fieldArt = new Map(), FIELD = { x: -420, w: 1340, y: GROUND - 16, h: 150, q: 2 };
function filmGround(S) {
  const key = S.look && S.look.cave ? 'earth' : S.look && S.look.key || 'grass', id = key + S.ground.join() + (S.wear || '') + (S.grade || ''); let c = fieldArt.get(id); if (c) return c; while (fieldArt.size > (DeviceInfo.mobile ? 2 : 6)) fieldArt.delete(fieldArt.keys().next().value);
  const { x: X0, w, y: Y0, h, q } = FIELD, [top, soil] = S.ground; c = newCanvas(w * q, h * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(-X0, -Y0);
  const rim = x => Y0 + 7 + Math.sin(x * .013) * 2.6 + Math.sin(x * .037 + 1) * 1.5, far = mixHex(top, '#ffffff', .2), near = mixHex(top, soil, key === 'ice' ? .4 : .5), deep = shadeHex(mixHex(top, soil, .6), -30), base = g.createLinearGradient(0, Y0 + 6, 0, Y0 + h * .8); base.addColorStop(0, far); base.addColorStop(.14, top); base.addColorStop(.6, near); base.addColorStop(1, deep);
  const outline = () => { g.beginPath(); g.moveTo(X0, Y0 + h); for (let x = X0; x <= X0 + w; x += 6) g.lineTo(x, rim(x)); g.lineTo(X0 + w, Y0 + h); g.closePath(); }; outline(); g.fillStyle = base; g.fill(); g.save(); outline(); g.clip();
  const spot = (i, s) => { const v = Math.pow(hash2(i, s + 1), 1.25), y = Y0 + 9 + v * (h - 34), k = .35 + (y - Y0) / h * 1.5; return [X0 + hash2(i, s) * w, y, k]; };
  for (let i = 0; i < 190; i++) { const [x, y, k] = spot(i, 201), r = (18 + hash2(i, 203) * 46) * k, grd = g.createRadialGradient(0, 0, 0, 0, 0, r), col = i % 2 ? mixHex(top, '#ffffff', .24) : shadeHex(soil, -14); g.save(); g.translate(x, y); g.scale(1, .17); grd.addColorStop(0, hexA(col, i % 2 ? .2 : .24)); grd.addColorStop(1, hexA(col, 0)); g.fillStyle = grd; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }      // sun and shade lying across it
  if (S.wear !== 'none' && (key === 'grass' || key === 'savanna' || key === 'forest')) { const mid = x => GROUND + 7 + Math.sin(x * .008 + 2) * 5; for (const [half, col, al] of [[13, shadeHex(soil, 8), .5], [9, mixHex(soil, '#ffe0b0', .22), .75], [5, mixHex(soil, '#ffe8c4', .34), .5]]) { g.fillStyle = hexA(col, al); g.beginPath(); for (let x = X0; x <= X0 + w; x += 9) g.lineTo(x, mid(x) - half * .55 - hash2(x, half) * 2.4); for (let x = X0 + w; x >= X0; x -= 9) g.lineTo(x, mid(x) + half * .75 + hash2(x, half + 1) * 3.4); g.fill(); } for (let i = 0; i < 120; i++) { const x = X0 + hash2(i, 211) * w, y = mid(x) + (hash2(i, 212) - .45) * 13; g.fillStyle = i % 2 ? hexA(shadeHex(soil, -26), .5) : hexA('#fff0d4', .34); g.beginPath(); g.ellipse(x, y, 1 + hash2(i, 213) * 2, .7 + hash2(i, 214) * .8, 0, 0, TAU); g.fill(); } }
  const blade = (x, y, len, lean, col, wid = 1) => { g.strokeStyle = col; g.lineWidth = wid; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * .3, y - len * .7, x + lean, y - len); g.stroke(); }, stone = (x, y, r) => { g.fillStyle = 'rgba(20,14,30,.3)'; g.beginPath(); g.ellipse(x + r * .3, y + r * .3, r * 1.3, r * .4, 0, 0, TAU); g.fill(); const sc = key === 'ice' ? '#a9c4de' : key === 'desert' ? '#b88452' : key === 'savanna' ? '#a86a40' : key === 'void' ? '#3a2456' : '#8b8a86'; g.fillStyle = shadeHex(sc, -34); g.beginPath(); g.ellipse(x, y, r, r * .68, 0, Math.PI, 0); g.lineTo(x + r * .8, y + r * .22); g.lineTo(x - r * .9, y + r * .2); g.fill(); g.fillStyle = sc; g.beginPath(); g.ellipse(x - r * .16, y - r * .06, r * .74, r * .52, -.1, Math.PI, 0); g.fill(); g.fillStyle = shadeHex(sc, 34); g.beginPath(); g.ellipse(x - r * .3, y - r * .3, r * .36, r * .18, -.2, 0, TAU); g.fill(); };
  g.lineCap = 'round';
  if (key === 'grass' || key === 'forest' || key === 'savanna') {
    const list = []; for (let i = 0; i < 900; i++) list.push([...spot(i, 221), i]); list.sort((a, b) => a[1] - b[1]);
    const tones = key === 'savanna' ? [mixHex(top, '#fff0b0', .4), shadeHex(top, -22), mixHex(top, soil, .5)] : [mixHex(top, '#e8ffb0', .34), shadeHex(top, -24), mixHex(top, '#ffffff', .12)];
    for (const [x, y, k, i] of list) { if (Math.abs(y - GROUND - 7) < 7 && S.wear !== 'none' && hash2(i, 225) < .8) continue; const n = 3 + i % 3; for (let b = 0; b < n; b++) blade(x + (b - n / 2) * 1.7 * k, y, (4 + hash2(i, b + 226) * 7) * k * (key === 'savanna' ? 1.35 : 1), (b - n / 2 + .5) * 2.2 * k, hexA(tones[(i + b) % 3], .85), .7 + k * .45); }
    for (let i = 0; i < 90; i++) { const [x, y, k] = spot(i, 241); if (key === 'grass') { if (y > GROUND - 1 && y < GROUND + 16) continue; const col = ['#ffffff', '#ffd84a', '#ff9fc0', '#b8a0ff'][i % 4], fy = y - 7 * k; blade(x, y, 7 * k, 1, '#3f7a34', .9); for (let p = 0; p < 5; p++) { g.fillStyle = p > 2 ? col : shadeHex(col, -16); g.beginPath(); g.arc(x + 1 + Math.cos(p * 1.26) * 1.7 * k, fy + Math.sin(p * 1.26) * 1.4 * k, 1.35 * k, 0, TAU); g.fill(); } g.fillStyle = '#f2a52c'; g.beginPath(); g.arc(x + 1, fy, k, 0, TAU); g.fill(); }
      else if (key === 'forest') { if (i % 3) { g.fillStyle = hexA(['#c07a3a', '#8a5a2c', '#d8a04a'][i % 3], .7); g.beginPath(); g.ellipse(x, y, 2.4 * k, 1.1 * k, i, 0, TAU); g.fill(); } else for (let f = -3; f <= 3; f++) { blade(x, y, (13 - Math.abs(f) * 2) * k, f * 5 * k, mixHex(top, '#0f3a28', .3), 1.3 * k); for (let u = 2; u < 6; u++) { const px = x + f * 5 * k * u * u / 36, py = y - (13 - Math.abs(f) * 2) * k * u / 6; blade(px, py, 1, 3 * k, mixHex(top, '#a8e08a', .25), k); blade(px, py, 1, -3 * k, mixHex(top, '#a8e08a', .1), k); } } } }
  } else if (key === 'ice') { for (let i = 0; i < 46; i++) { const [x, y, k] = spot(i, 251); g.strokeStyle = hexA(i % 2 ? '#ffffff' : '#7fa4d0', .5); g.lineWidth = 1.3 * k; g.beginPath(); g.moveTo(x - 40 * k, y); g.quadraticCurveTo(x, y - 7 * k, x + 46 * k, y + 1); g.stroke(); } for (let i = 0; i < 160; i++) { const [x, y, k] = spot(i, 255); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x, y, k, k); } }
  else if (key === 'desert') { for (let r = 0; r < 26; r++) { const y0 = Y0 + 12 + Math.pow(r / 26, 1.3) * (h - 24); g.strokeStyle = hexA(r % 2 ? '#fff0c8' : shadeHex(soil, -16), .3); g.lineWidth = .8 + r * .07; g.beginPath(); for (let x = X0; x <= X0 + w; x += 7) { const y = y0 + Math.sin(x * .045 + r * 1.3) * (1.4 + r * .1) + Math.sin(x * .011 + r) * 3; x === X0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } }
  else if (key === 'void') { for (let i = 0; i < 16; i++) { let [x, y] = spot(i, 261); g.strokeStyle = 'rgba(190,90,255,.6)'; g.shadowColor = '#b04bff'; g.shadowBlur = 7; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += 9 + hash2(i, s) * 14; y += (hash2(s, i) - .5) * 9; g.lineTo(x, y); } g.stroke(); } g.shadowBlur = 0; }
  for (let i = 0; i < (key === 'earth' ? 70 : 26); i++) { const [x, y, k] = spot(i, 271); if (y < GROUND - 2 || y > GROUND + 10) stone(x, y, (2 + hash2(i, 273) * 5) * k); }
  g.restore(); /* the far edge is ragged, never a ruled line */
  if (key === 'grass' || key === 'forest' || key === 'savanna') for (let x = X0; x < X0 + w; x += 2.3) blade(x, rim(x) + 1.5, 2.4 + hash2(x, 281) * 4.4, (hash2(x, 282) - .5) * 4, hexA(hash2(x, 283) > .5 ? far : shadeHex(top, -10), .95), .9);
  if (S.grade) { const was = newCanvas(c.width, c.height); was.getContext('2d').drawImage(c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = S.grade; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(was, 0, 0); }
  fieldArt.set(id, c); return c;
}

/* ---------- things that stand in a scene, painted once ---------- */
const pieceArt = {};
const PIECES = {
  cottage: [190, 150, (g, night) => {                      // stone footing, timbered plaster, deep thatch
    const wall = night ? '#c9b79a' : '#f0e0c0', beam = '#5b3a22', x0 = 34, x1 = 156, y1 = 146, y0 = 78, B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, P = (p, c) => poly(g, p, c);
    disc(g, 98, 146, 84, 5, 'rgba(20,12,24,.35)'); B(x0, y0, x1 - x0, y1 - y0, wall); const sh = g.createLinearGradient(x0, 0, x1, 0); sh.addColorStop(0, 'rgba(255,240,200,.25)'); sh.addColorStop(.6, 'rgba(90,50,60,0)'); sh.addColorStop(1, 'rgba(70,40,70,.38)'); g.fillStyle = sh; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let i = 0; i < 90; i++) B(x0 + hash2(i, 1) * 120, y0 + hash2(i, 2) * 64, 1 + hash2(i, 3) * 4, .8, 'rgba(120,90,60,.13)');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const w = 8 + hash2(i, r) * 3, x = x0 - 2 + i * 9.6 + (r % 2) * 4; if (x + w < x1 + 5) { g.fillStyle = ['#8b8792', '#a29ea6', '#77727f'][(i + r * 2) % 3]; g.beginPath(); g.ellipse(x + w / 2, y1 - 3 - r * 5.6, w / 2, 2.9, 0, 0, TAU); g.fill(); B(x + 1, y1 - 5.4 - r * 5.6, w * .5, .9, 'rgba(255,255,255,.25)'); } }
    for (const x of [x0, 74, 114, x1 - 5]) { B(x, y0, 5, 52, beam); B(x, y0, 1.6, 52, '#8a6038'); } B(x0, 100, 40, 4, beam); B(114, 100, 42, 4, beam); P([[39, 128], [43, 128], [74, 104], [70, 104]], beam); P([[151, 128], [147, 128], [119, 104], [123, 104]], beam);
    const win = (x, y, w, h) => { B(x - 3, y - 3, w + 6, h + 6, beam); const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, '#ffe9a0'); l.addColorStop(1, '#ffb048'); g.fillStyle = l; g.fillRect(x, y, w, h); B(x + w / 2 - 1, y, 2, h, beam); B(x, y + h / 2 - 1, w, 2, beam); B(x - 9, y - 2, 6, h + 4, '#4a7f78'); B(x + w + 3, y - 2, 6, h + 4, '#3c6a66'); for (let k = 0; k < 4; k++) { B(x - 8, y + k * h / 4, 4, 1, '#6fa89e'); B(x + w + 4, y + k * h / 4, 4, 1, '#5a918a'); } B(x - 6, y + h + 3, w + 12, 5, '#7a4e2c'); for (let k = 0; k < 7; k++) { disc(g, x - 4 + k * (w + 8) / 6, y + h + 1.6, 2.6, 2.4, '#4a8a3e'); disc(g, x - 4 + k * (w + 8) / 6, y + h - .4, 1.7, 1.7, ['#ff6f8a', '#ffd84a', '#ffffff'][k % 3]); } };
    win(46, 82, 17, 15); win(128, 82, 17, 15);
    g.fillStyle = beam; g.beginPath(); g.moveTo(81, 146); g.lineTo(81, 108); g.quadraticCurveTo(95, 93, 109, 108); g.lineTo(109, 146); g.fill(); g.fillStyle = '#8a4b2c'; g.beginPath(); g.moveTo(84, 146); g.lineTo(84, 110); g.quadraticCurveTo(95, 98, 106, 110); g.lineTo(106, 146); g.fill(); for (const x of [89.5, 95, 100.5]) B(x, 104, 1, 42, '#6a3620'); B(85, 116, 9, 1.8, '#332a30'); B(85, 134, 9, 1.8, '#332a30'); disc(g, 102.6, 127, 1.7, 1.7, '#f0c04c'); for (const [y, a] of [[146, 0], [149, 3]]) B(79 - a, y - 1, 32 + a * 2, 3, '#a29ea6');
    B(124, 18, 15, 34, '#8b7f86'); for (let r = 0; r < 6; r++) B(124 + (r % 2) * 6, 20 + r * 5, 7, 3.6, r % 2 ? '#a5979c' : '#74686f'); B(121, 15, 21, 5, '#6a5f68');
    const roof = [[16, 88], [22, 72], [56, 26], [66, 20], [126, 20], [138, 28], [169, 72], [175, 88], [160, 84], [98, 83], [32, 84]]; P(roof, '#8a6532'); g.save(); g.beginPath(); roof.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.clip(); const rl = g.createLinearGradient(40, 20, 140, 90); rl.addColorStop(0, '#e2bd6c'); rl.addColorStop(.5, '#b98a45'); rl.addColorStop(1, '#7a5228'); g.fillStyle = rl; g.fillRect(0, 0, 190, 100); g.lineCap = 'round';
    for (let r = 0; r < 9; r++) for (let i = 0; i < 62; i++) { const y = 20 + r * 8, x = 10 + i * 2.8 + hash2(i, r) * 2, sl = (x - 96) * .055; g.strokeStyle = ['rgba(255,226,150,.45)', 'rgba(96,60,24,.42)', 'rgba(196,146,72,.6)'][(i + r) % 3]; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sl, y + 9 + hash2(r, i) * 3); g.stroke(); } for (let r = 1; r < 4; r++) { g.strokeStyle = 'rgba(70,40,16,.35)'; g.lineWidth = 2; g.beginPath(); for (let x = 12; x < 180; x += 6) g.lineTo(x, 20 + r * 17 + Math.sin(x * .3 + r) * 1.4); g.stroke(); } g.restore();
    P([[52, 28], [62, 17], [130, 17], [142, 28], [132, 26], [62, 26]], '#a87c3c'); for (let i = 0; i < 9; i++) { inkL(g, [[60 + i * 8.4, 26], [64 + i * 8.4, 18]], 1.2, '#6a4520'); inkL(g, [[64 + i * 8.4, 26], [60 + i * 8.4, 18]], 1.2, '#6a4520'); } for (let x = 18; x < 174; x += 2.6) inkL(g, [[x, 83 + Math.abs(x - 96) * .03], [x + (x - 96) * .01, 88 + hash2(x, 4) * 3]], 1.3, hash2(x, 5) > .5 ? '#9a7236' : '#c89c52');
    for (let i = 0; i < 26; i++) { const v = i / 26; disc(g, 152 + Math.sin(i * .9) * 4, 142 - v * 58, 4.4, 3.4, ['#3f7a3a', '#5b9a48', '#326632'][i % 3]); }
  }],
  oak: [250, 210, (g) => {
    const bark = (pts, c) => poly(g, pts, c); disc(g, 125, 206, 92, 6, 'rgba(18,14,24,.35)'); bark([[92, 208], [106, 186], [108, 140], [96, 112], [60, 92], [64, 86], [104, 98], [112, 70], [122, 66], [128, 98], [164, 74], [170, 80], [140, 116], [140, 150], [146, 188], [166, 208], [140, 202], [126, 208], [112, 202]], '#5b3d28'); bark([[92, 208], [106, 186], [108, 140], [96, 112], [104, 112], [118, 140], [117, 188], [104, 204]], '#8a6241');
    g.lineCap = 'round'; for (let i = 0; i < 26; i++) inkL(g, [[108 + hash2(i, 1) * 30, 110 + hash2(i, 2) * 84], [109 + hash2(i, 1) * 30 + (hash2(i, 3) - .5) * 4, 120 + hash2(i, 2) * 84]], 1.2, i % 2 ? 'rgba(40,24,18,.5)' : 'rgba(214,170,120,.35)'); disc(g, 124, 152, 5, 7, '#38241a');
    const heads = []; for (let i = 0; i < 30; i++) { const a = hash2(i, 11) * TAU, r = Math.sqrt(hash2(i, 12)); heads.push([125 + Math.cos(a) * r * 88, 66 + Math.sin(a) * r * 40, 19 + hash2(i, 13) * 14]); } heads.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r] of heads) { disc(g, x, y + 4, r * 1.05, r * .86, '#27552f'); disc(g, x - 1, y, r, r * .8, '#3a7a3a'); } for (const [i, [x, y, r]] of heads.entries()) { disc(g, x - r * .24, y - r * .24, r * .66, r * .46, i % 2 ? '#569a48' : '#4b8d42'); for (let k = 0; k < 24; k++) { const a = hash2(k, i) * TAU, q = Math.sqrt(hash2(i, k)) * r, up = Math.sin(a) < 0; g.fillStyle = up ? ['#86c05a', '#a5d56c', '#6bab4e'][k % 3] : ['#2b5f33', '#35703a', '#24502d'][k % 3]; g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q * .8, 2.6, 1.5, a, 0, TAU); g.fill(); } }
  }],
  pine: [90, 200, (g) => { disc(g, 45, 197, 30, 4, 'rgba(12,14,20,.35)'); inkL(g, [[45, 198], [45, 30]], 7, '#4a3224'); inkL(g, [[43.4, 198], [44, 40]], 2, '#7d5a3e'); for (let r = 0; r < 11; r++) { const y = 14 + r * 15, w = 8 + r * 3.2; for (let i = 0; i < 26; i++) { const u = i / 25 * 2 - 1, x = 45 + u * w; g.strokeStyle = u < -.1 ? ['#5d9a62', '#4a8556', '#79b272'][i % 3] : ['#234f3c', '#2d5f46', '#1d4434'][i % 3]; g.lineWidth = 2.2; g.beginPath(); g.moveTo(45 + u * w * .2, y - 6); g.quadraticCurveTo(x * .7 + 45 * .3, y + 3, x, y + 9 + (1 - Math.abs(u)) * 7 + hash2(i, r) * 4); g.stroke(); } } }],
  barn: [150, 110, (g) => { disc(g, 75, 107, 66, 4, 'rgba(18,12,20,.35)'); poly(g, [[18, 106], [18, 54], [75, 54], [132, 54], [132, 106]], '#a03f34'); for (let x = 18; x < 132; x += 7) inkL(g, [[x, 54], [x, 106]], 1, x % 2 ? '#7d2c28' : '#c05a48'); poly(g, [[8, 58], [28, 24], [58, 8], [92, 8], [122, 24], [142, 58], [126, 54], [75, 52], [24, 54]], '#6a4a52'); poly(g, [[8, 58], [28, 24], [58, 8], [70, 8], [40, 28], [22, 56]], '#94707a'); inkL(g, [[54, 106], [54, 66], [96, 66], [96, 106]], 3, '#efe2cc'); poly(g, [[55, 106], [55, 67], [95, 67], [95, 106]], '#5a221f'); inkL(g, [[55, 67], [95, 106]], 2.4, '#efe2cc'); inkL(g, [[95, 67], [55, 106]], 2.4, '#efe2cc'); poly(g, [[66, 44], [66, 28], [84, 28], [84, 44]], '#3a1a1c'); inkL(g, [[66, 44], [66, 28], [84, 28], [84, 44], [66, 44]], 2, '#efe2cc'); }],
  hamlet: [260, 80, (g, night) => { const hut = (x, y, s, c) => { poly(g, [[x, y], [x, y - 17 * s], [x + 27 * s, y - 17 * s], [x + 27 * s, y]], night ? '#8a7a86' : '#e4d2b2'); poly(g, [[x - 5 * s, y - 15 * s], [x + 6 * s, y - 32 * s], [x + 21 * s, y - 32 * s], [x + 32 * s, y - 15 * s]], c); poly(g, [[x - 5 * s, y - 15 * s], [x + 6 * s, y - 32 * s], [x + 11 * s, y - 32 * s], [x + 3 * s, y - 15 * s]], mixHex(c, '#ffffff', .25)); g.fillStyle = '#ffd36a'; g.fillRect(x + 5 * s, y - 12 * s, 5 * s, 5 * s); g.fillRect(x + 18 * s, y - 12 * s, 5 * s, 5 * s); g.fillStyle = '#5b3a22'; g.fillRect(x + 11.5 * s, y - 11 * s, 5 * s, 11 * s); }; disc(g, 130, 78, 128, 5, 'rgba(24,18,30,.25)'); hut(20, 76, .9, '#a8583e'); hut(66, 73, .75, '#8c6a3c'); hut(108, 77, 1.12, '#9a4a48'); hut(158, 73, .8, '#a07a40'); hut(200, 76, .95, '#8a4f3c'); poly(g, [[146, 74], [146, 34], [152, 14], [158, 34], [158, 74]], night ? '#988894' : '#d8c4a4'); poly(g, [[143, 36], [152, 8], [161, 36]], '#6e4a5c'); for (let i = 0; i < 12; i++) disc(g, 6 + i * 23, 77, 8 + hash2(i, 3) * 5, 5, night ? '#2f4a48' : '#5f9a50'); }],
  logs: [90, 40, (g) => { disc(g, 45, 38, 42, 3, 'rgba(18,12,20,.35)'); for (const [x, y] of [[14, 31], [30, 31], [46, 31], [22, 18], [38, 18], [30, 6]]) { poly(g, [[x, y - 6.5], [x + 34, y - 9.5], [x + 34, y + 3.5], [x, y + 6.5]], '#6a4528'); inkL(g, [[x + 3, y - 5], [x + 34, y - 8]], 1.6, '#9a6e44'); inkL(g, [[x + 8, y + 2], [x + 32, y]], 1, '#46301c'); disc(g, x, y, 6.6, 6.6, '#8a5c34'); disc(g, x, y, 5.6, 5.6, '#e2ba80'); disc(g, x, y, 3.8, 3.8, '#c99a5e'); disc(g, x, y, 2.6, 2.6, '#e2ba80'); disc(g, x, y, 1, 1, '#a87a45'); } }],
  ship: [200, 170, (g) => { poly(g, [[14, 128], [30, 160], [160, 160], [188, 120], [150, 134], [40, 134]], '#4a3230'); poly(g, [[14, 128], [40, 134], [150, 134], [188, 120], [184, 128], [150, 142], [38, 142], [18, 136]], '#8a5e42'); for (const [x, t] of [[62, 24], [112, 12]]) { inkL(g, [[x, 134], [x, t]], 4, '#5b3f2c'); for (const [y, w, h] of [[t + 8, 24, 34], [t + 50, 32, 42]]) { g.fillStyle = '#d9cdb8'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 5, x + w, y); g.quadraticCurveTo(x + w + 7, y + h * .5, x + w - 2, y + h); g.quadraticCurveTo(x, y + h + 8, x - w + 2, y + h); g.quadraticCurveTo(x - w + 7, y + h * .5, x - w, y); g.fill(); g.fillStyle = 'rgba(80,60,90,.24)'; g.fillRect(x + 4, y + 5, w - 5, h - 3); } } inkL(g, [[62, 26], [14, 126]], 1, '#3a2a2a'); inkL(g, [[112, 14], [186, 120]], 1, '#3a2a2a'); }],
  tent: [110, 74, (g) => { disc(g, 55, 71, 50, 3.4, 'rgba(18,12,20,.35)'); poly(g, [[6, 70], [55, 8], [104, 70]], '#b89464'); poly(g, [[6, 70], [55, 8], [48, 70]], '#e0c490'); poly(g, [[44, 70], [55, 22], [66, 70]], '#4a3226'); inkL(g, [[55, 2], [55, 14]], 3, '#5b3a22'); inkL(g, [[6, 70], [0, 73]], 1.4, '#efe2c4'); inkL(g, [[104, 70], [110, 73]], 1.4, '#efe2c4'); for (let i = 1; i < 6; i++) inkL(g, [[55 - i * 8, 8 + i * 10], [55 - i * 8 + 3, 70]], .8, 'rgba(120,84,48,.4)'); }]
};
function inkL(g, pts, w, c) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
function drawPiece(name, x, y, s = 1, night, tint) {       // standing on y, x is its middle
  const id = name + (night ? 'n' : '') + (tint || ''), [w, h, paint] = PIECES[name]; let c = pieceArt[id];
  if (!c) { c = pieceArt[id] = newCanvas(w * 3, h * 3); const g = c.getContext('2d'); g.scale(3, 3); g.lineCap = 'round'; paint(g, night); if (tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); } }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x - w * s / 2, y - (h - 4) * s, w * s, h * s); ctx.restore();
}
function chimneySmoke(x, y, T) { ctx.save(); const w = wisp('#cfc8dc'); ctx.imageSmoothingEnabled = true; for (let i = 0; i < 9; i++) { const k = (T * .12 + i / 9) % 1, r = 4 + k * 13; ctx.globalAlpha = .5 * Math.sin(k * Math.PI); ctx.drawImage(w, x + k * 26 + Math.sin(T + i) * 3 - r, y - k * 52 - r, r * 2, r * 2); } ctx.restore(); }

/* leaves and grass close to the lens, soft with nearness, in the two lower corners */
const lensArt = {};
function drawLens(S, camX) {
  const key = S.look && S.look.key || 'grass'; if (S.noGround || S.look && S.look.cave || Pace.cap <= 2) return; const id = key + S.ground[0]; let c = lensArt[id];
  if (!c) { c = lensArt[id] = newCanvas(340, 260); const g = c.getContext('2d'), col = shadeHex(mixHex(S.ground[0], '#0a0618', .72), -4); g.filter = 'blur(5px)'; g.lineCap = 'round'; if (key === 'ice' || key === 'desert') { g.fillStyle = key === 'ice' ? '#6f93bd' : '#8a5a38'; g.beginPath(); g.moveTo(0, 260); g.lineTo(0, 150); g.quadraticCurveTo(110, 150, 260, 260); g.fill(); } else for (let i = 0; i < 26; i++) { const x = -20 + i * 11, len = 210 - i * 7 + hash2(i, 5) * 50, lean = 50 + hash2(i, 6) * 60; g.strokeStyle = i % 3 ? col : mixHex(col, S.ground[0], .2); g.lineWidth = 9 + hash2(i, 7) * 9; g.beginPath(); g.moveTo(x, 275); g.quadraticCurveTo(x + lean * .2, 275 - len * .7, x + lean, 275 - len); g.stroke(); } g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(170, 0, 335, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(170, 0, 170, 260); }
  crisp(() => { const sway = Math.sin(G.time * .9) * 2, sh = (camX - 240) * .35; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, Math.min(-OX - 6, -OX - 14 - sh + sway), H - 104, 118, 90); ctx.save(); ctx.translate(Math.max(W + OX + 6, W + OX + 14 - sh + sway), 0); ctx.scale(-1, 1); ctx.drawImage(c, 0, H - 96, 108, 82); ctx.restore(); });
}

/* after the grading, whatever shines still shines */
function stageLights(c, stage) { ctx.save(); stage(); ctx.globalCompositeOperation = 'lighter'; for (const id of c.order) { const a = c.actors[id]; if (a.a <= 0) continue; if (a.kind === 'star') softGlow(a.x, a.y, 120, '#ffe2a0', .28 * a.a); if (a.kind === 'ember') softGlow(a.x, a.y - 5, 90, '#ffd890', .3 * a.a); if (a.kind === 'fire') softGlow(a.x, a.y - 10, 95, '#ff9a40', .26 * a.a); } ctx.restore(); }
