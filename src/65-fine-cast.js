/* =====================================================================
   65  THE CAST, UP CLOSE  -  in the picture show everybody is drawn in the
   Kings' style: fine pixels, an outline, light from above, and a real face
   that blinks, frowns and speaks.
   ===================================================================== */
const fineArt = new WeakMap(), FINE = 3, FPAD = 3;
const FACES = {
  orion: { iris: '#4a86d8', deep: '#1d2f6a', lash: '#3b2316', brow: '#a86f1c', blush: '#f29c86', lip: '#a4473f', nose: '#cf8263' },
  lyra: { iris: '#9a70e4', deep: '#3a1f78', lash: '#33204e', brow: '#8a74c4', blush: '#f09a98', lip: '#a4505a', nose: '#cc8674' }
};
function hexCells(spr) { const w = spr.width, h = spr.height, px = spr.getContext('2d').getImageData(0, 0, w, h).data, out = []; for (let i = 0; i < w * h; i++) out.push(px[i * 4 + 3] > 40 ? '#' + [0, 1, 2].map(c => px[i * 4 + c].toString(16).padStart(2, '0')).join('') : null); return out; }
/* cartoon faces: big plain eyes with one glint, and a line for a mouth */
const EYE_ART = {
  calm: ['.DDDD.', 'DDhhDD', 'DDhhDD', 'DDDDDD', 'DDDDDD', 'DDDDDD', '.DDDD.'], soft: ['......', '.DDDD.', 'DDhhDD', 'DDhhDD', 'DDDDDD', 'DDDDDD', '.DDDD.'], firm: ['......', 'DDDDDD', 'DDhhDD', 'DDhhDD', 'DDDDDD', 'DDDDDD', '.DDDD.'],
  wide: ['.DDDD.', 'DDhhDD', 'DDhhDD', 'DDDDDD', 'DDDDDD', 'DDDDDD', 'DDDhDD', '.DDDD.'], shut: ['......', '......', '......', '.DDDD.', 'DD..DD', '......', '......']
};
const BROWS = { calm: null, soft: null, wide: [1, 0, 0, 0, 0, 1], firm: [0, 0, 0, 1, 1, 2], worry: [2, 1, 1, 0, 0, 0] };
const MOUTHS = { calm: ['o....o', '.oooo.'], soft: ['o....o', 'oo..oo', '.oooo.'], worry: ['.oooo.', 'o....o'], firm: ['.oooo.'], wide: ['.OOOO.', 'OOOOOO', 'OOttOO', '.OOOO.'], open: ['OOOOOO', '.OttO.'], round: ['.OOOO.', 'OOOOOO', 'OOttOO', '.OOOO.'] };
/* face: { who, blink, open, mood } */
function finePerson(spr, face) {
  if (face && face.who === 'orion') return fineHero(spr, face);
  let set = fineArt.get(spr); if (!set) fineArt.set(spr, set = {}); const key = face ? [face.who, face.blink ? 1 : 0, face.open || 0, face.mood || ''].join() : 'plain'; if (set[key]) return set[key];
  const w = spr.width, h = spr.height, src = hexCells(spr), eyes = face ? eyesOf(spr) : [], F = face && FACES[face.who], at0 = (x, y) => src[y * w + x];
  let mouth = null; const see = eyes.length === 2;
  if (see) {                                               // the old eyes and mouth come off, and skin goes in
    const skin = at0(eyes[1][0] - 1, eyes[1][1]) || at0(eyes[0][0] + 1, eyes[0][1]); for (const [x, y] of eyes) { src[y * w + x] = skin; src[(y + 1) * w + x] = skin; }
    const my = eyes[0][1] + 3; let a = -1, b = -1; for (let x = eyes[0][0]; x < Math.min(w, eyes[1][0] + 4); x++) if (at0(x, my) && at0(x, my) !== skin && at0(x, my - 1) === skin) { if (a < 0) a = x; b = x; src[my * w + x] = skin; } if (a >= 0) mouth = [(a + b + 1) / 2, my];
    for (let y = eyes[0][1]; y < my + 1; y++) for (let x = eyes[1][0] + 2; x < w; x++) if (at0(x, y) === skin && !at0(x + 1, y) && !at0(x, y - 1) && !at0(x, y + 1)) src[y * w + x] = null;      // the old profile nose
    face = Object.assign({ skin }, face);
  }
  const big = growPixels(src, w, h, FINE), W0 = w * FINE + FPAD * 2, H0 = h * FINE + FPAD + 1, at = new Array(W0 * H0).fill(null); for (let y = 0; y < h * FINE; y++) for (let x = 0; x < w * FINE; x++) at[(y + FPAD) * W0 + x + FPAD] = big[y * w * FINE + x];
  const get = (x, y) => x < 0 || y < 0 || x >= W0 || y >= H0 ? null : at[y * W0 + x], col = at.slice(), lum = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; }, sat = c => { const n = parseInt(c.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255]; return Math.max(...v) - Math.min(...v); };
  const headY = see ? FPAD + (eyes[0][1] + 5) * FINE : 0, skinC = see ? face.skin : null;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const c = get(x, y); if (!c) continue; let d = 0; const up = get(x, y - 1), dn = get(x, y + 1), lf = get(x - 1, y), rt = get(x + 1, y);
    if (!up) d += 24; else if (up !== c) d += lum(up) > lum(c) + 12 || y < headY ? -16 : 8; else if (get(x, y - 2) !== c && get(x, y - 2) && lum(get(x, y - 2)) > lum(c) + 12) d -= 8;
    if (!dn) d -= 26; else if (!get(x, y + 2)) d -= 14; else if (dn !== c && lum(dn) < lum(c)) d -= 8;
    if (!lf) d -= 20; else if (!get(x - 2, y)) d -= 12; else if (!get(x - 3, y)) d -= 6; if (!rt) d += 10; else if (!get(x + 2, y)) d += 6;
    if (c !== skinC) { if (y < headY) { const s = hash2(Math.floor((x * 1.1 + y * .55) / 2), 5); d += s > .7 ? 15 : s < .3 ? -15 : 0; } else { const s = hash2(Math.floor((x - y * .3) / 2.4), 9); if (sat(c) > 30) d += s > .78 ? 9 : s < .24 ? -11 : 0; } }
    col[y * W0 + x] = d ? shadeHex(c, clamp(d, -36, 30)) : c;
  }
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < W0 && y < H0) col[y * W0 + x] = c; }, dots = (x, y, rows, pal) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') dot(x + i, y + j, pal[q]); }));
  if (see) {
    const soft = shadeHex(face.skin, -14), pal = { D: '#33204e', h: '#ffffff', o: '#7a3548', O: '#6a1f2a', t: '#f08a84' }, mood = face.mood || 'calm', art = face.blink ? EYE_ART.shut : EYE_ART[mood] || EYE_ART.calm, B = BROWS[mood], up = mood === 'wide' ? 1 : 0;
    eyes.forEach(([ex, ey], n) => { const X = FPAD + ex * FINE - (n ? 2 : 1), Y = FPAD + ey * FINE - 1 - up; dots(X, Y, art, pal); if (B) for (let i = 0; i < 6; i++) dot(X + i, Y - 3 + B[n ? 5 - i : i], F.brow); });
    for (const [ex, ey] of eyes) for (let i = 0; i < 3; i++) { dot(FPAD + ex * FINE + i, FPAD + (ey + 2) * FINE + 1, mixHex(face.skin, F.blush, .7)); }
    if (mouth) { const M = MOUTHS[face.open > 1 ? 'round' : face.open ? 'open' : mood] || MOUTHS.calm; dots(Math.round(FPAD + mouth[0] * FINE - 3), FPAD + mouth[1] * FINE + (M.length > 2 ? 0 : 1), M, pal); }
  }
  const c = newCanvas(W0, H0), g = c.getContext('2d'); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const v = col[y * W0 + x], near = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < W0 && y + j < H0 && col[(y + j) * W0 + x + i]); if (v || near) { g.fillStyle = v || '#2a1a24'; g.fillRect(x, y, 1, 1); } }
  return (set[key] = c);
}
/* Orion is his own small drawing, the same everywhere: two plain dark eyes set close together, no whites, a dab of colour on the cheeks.
   Up close he is only given a glint in each eye, eyebrows when he feels something, and a mouth that moves. */
const HERO_EYES = {
  calm: ['.DD.', 'DhhD', 'DhDD', 'DDDD', 'DDDD', '.DD.'], soft: ['....', '.DD.', 'DhhD', 'DDDD', 'DDDD', '.DD.'], firm: ['....', 'DDDD', 'DhhD', 'DDDD', 'DDDD', '.DD.'], worry: ['....', '.DD.', 'DhhD', 'DhDD', 'DDDD', '.DD.'],
  wide: ['.DD.', 'DhhD', 'DhhD', 'DDDD', 'DDDD', 'DDDD', '.DD.'], shut: ['....', '....', '....', 'DDDD', '....', '....']
}, HERO_BROWS = { wide: [[0, 0, 0, 0], -4], firm: [[0, 0, 1, 1], -2], worry: [[1, 1, 0, 0], -3] };
const HERO_MOUTHS = { calm: ['.ooo.'], soft: ['o...o', '.ooo.'], worry: ['.ooo.', 'o...o'], firm: ['.ooo.'], wide: ['.OOO.', 'OOOOO', 'OtttO', '.OOO.'], open: ['OOOOO', '.OtO.'], round: ['.OOO.', 'OOOOO', 'OtttO', '.OOO.'] };
function heroEyes(src, w) {                               // each eye is two dark cells, one on the other, with his own skin beside them
  const at = [], D = ORION_COLORS.e, skin = ORION_COLORS.s; for (let x = 1; x < w - 1; x++) for (let y = 4; y < 8; y++) { const n = y * w + x; if (src[n] === D && src[n + w] === D && src[n - w] !== D && src[n + w * 2] !== D && (src[n - 1] === skin || src[n + 1] === skin)) { at.push([x, y]); src[n] = src[n + w] = skin; } } return at.slice(0, 2);
}
function heroFace(put, eyes, face, mouth) {                // put(x, y, colour), at three to a cell
  const pal = { D: ORION_COLORS.e, h: '#ffffff', o: '#a04a44', O: '#6a1f2a', t: '#f08a84' }, mood = face.mood || 'calm', art = face.blink ? HERO_EYES.shut : HERO_EYES[mood] || HERO_EYES.calm, B = HERO_BROWS[mood], draw = (rows, X, Y) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') put(X + i, Y + j, pal[q]); }));
  eyes.forEach(([x, y], n) => { const X = x * FINE - (n ? 0 : 1), Y = y * FINE - (mood === 'wide' ? 1 : 0); draw(art, X, Y); if (B) for (let i = 0; i < 4; i++) for (const k of [0, 1]) put(X + i, Y + B[1] + B[0][n ? 3 - i : i] + k, '#a86d1c'); });
  if (mouth) { const M = HERO_MOUTHS[face.open > 1 ? 'round' : face.open ? 'open' : mood] || HERO_MOUTHS.calm; draw(M, Math.round(mouth[0] * FINE - 2.5), mouth[1] * FINE + (M.length > 2 ? -1 : 0)); }
}
/* ---------- a proper walk for the story: every step is planted and the body travels over it ----------
   Lengths are in thirds of a cell. `at` runs 0..1 through one full stride (left and right), `amp` is how far he has got into it:
   nothing when he stands, all of it a step or so later, so he sets off and stops on his own two feet. */
const strollGait = run => ({ on: lerp(.62, .36, run), reach: lerp(8.4, 12, run), lift: lerp(1.9, 6, run), heel: lerp(.12, .06, run), toe: lerp(.3, .85, run) });      // run: 0 a stroll, 1 flat out
const strideCells = run => { const g = strollGait(run); return g.reach * 2 / g.on / FINE; };      // cells he covers in a full stride, so that the foot on the ground stays where it is
function strollFoot(at, run) {                             // where the ankle is under the hip, and how the boot is tipped
  const g = strollGait(run), down = u => { const x = g.reach - g.reach * 2 * u, tip = u < .14 ? -g.heel * (1 - u / .14) : u > .74 ? g.toe * Math.pow((u - .74) / .26, 1.6) : 0, C = Math.cos(tip), S = Math.sin(tip); return tip > 0 ? [x + 6 - 6 * C + 4 * S, 21 - 6 * S - 4 * C, tip] : [x - 4 + 4 * C + 4 * S, 21 + 4 * S - 4 * C, tip]; };
  if (at < g.on) return down(at / g.on);
  const u = (at - g.on) / (1 - g.on), a = down(1), b = down(0), e = u * u * (3 - 2 * u); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e) - Math.sin(Math.pow(u, .8) * Math.PI) * g.lift, lerp(a[2], b[2], Math.min(1, e * 1.3))];
}
const strollDip = (at, amp, run) => (run > .5 ? -Math.cos(at * TAU * 2 - .9) : Math.cos(at * TAU * 2 - .3)) * amp > .3 ? 1 : 0;      // strolling he is lowest with both feet down, running he sinks as each foot lands
function strollBody(big, W0, H0, at, amp, run, dip) {           // big: the standing drawing, three to a cell; its legs and hands come off and walking ones go on
  const F0 = FINE, cell = (x, y) => big[(y * F0 + 1) * W0 + x * F0 + 1], cloth = cell(4, 19), boot = cell(4, 23), skin = ORION_COLORS.s, sleeve = cell(4, 15) || cell(8, 15), hip = 17 * F0, dark = (c, k) => mixHex(c, '#0c0818', k);
  for (let y = hip + F0; y < H0; y++) for (let x = 0; x < W0; x++) big[y * W0 + x] = null;
  for (let y = 12 * F0; y < 16 * F0; y++) for (let x = 11 * F0; x < W0; x++) big[y * W0 + x] = null;
  const put = (x, y, c, under) => { if (x < 0 || y < 0 || x >= W0 || y >= H0) return; const n = y * W0 + x; if (!under || !big[n] || x < 9 && y > 12 * F0) big[n] = c; };
  const limb = (a, b, r0, r1, c, under) => { const X0 = Math.floor(Math.min(a[0], b[0]) - 5), X1 = Math.ceil(Math.max(a[0], b[0]) + 5), Y0 = Math.max(under ? 0 : hip, Math.floor(Math.min(a[1], b[1]) - 5)), Y1 = Math.ceil(Math.max(a[1], b[1]) + 5), dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { const k = clamp(((x + .5 - a[0]) * dx + (y + .5 - a[1]) * dy) / L, 0, 1); if (Math.hypot(x + .5 - a[0] - dx * k, y + .5 - a[1] - dy * k) < lerp(r0, r1, k)) put(x, y, c, under); } };
  const leg = (phase, stand, stride, shade) => {
    const f = strollFoot(phase % 1, run), hx = lerp(stand, stride, amp), hy = hip + 4, an = [hx + f[0] * amp, hip + lerp(17, f[1], amp) - dip], tip = f[2] * amp, c = dark(cloth, shade), k = dark(boot, shade * 1.3);
    const dx = an[0] - hx, dy = an[1] - hy, D = Math.hypot(dx, dy), A0 = Math.max(6.7, D / 2 + .02), B0 = A0, base = Math.atan2(dy, dx), bend = Math.acos(clamp((A0 * A0 + D * D - B0 * B0) / (2 * A0 * D), -1, 1)), knee = [hx + Math.cos(base - bend) * A0, hy + Math.sin(base - bend) * A0];
    const wide = lerp(4.5, 3.8, amp); limb([hx, hy], knee, lerp(4.6, 4.3, amp), wide, c); limb(knee, an, wide, lerp(4.5, 3.4, amp), c);
    const C = Math.cos(tip), S = Math.sin(tip); for (let y = -10; y <= 10; y++) for (let x = -12; x <= 12; x++) { const X = Math.round(an[0] + x) + .5 - an[0], Y = Math.round(an[1] + y) + .5 - an[1], u = X * C + Y * S, v = -X * S + Y * C; if (u >= -4.6 && u < 4.4 && v >= -2.2 && v < 4 || u >= 4.4 && u < 7.4 && v >= .8 && v < 4) put(Math.round(an[0] + x), Math.round(an[1] + y), k); }
  };
  leg(at + .5, 13.5, 20, .36); leg(at, 28.5, 22.5, 0);
  for (let y = hip; y < hip + F0; y++) for (let x = 9; x < 33; x++) big[y * W0 + x] = cloth;
  /* the arms go against the legs, and come out from behind him: one in front, then the other at his back */
  const w = Math.cos((at + .5) * TAU), arm = (a, b) => { limb(a, b, 2.6, 2.4, dark(sleeve, .14), true); limb(b, [b[0] + .8, b[1] + .6], 2.7, 2.6, skin, true); };
  arm([31, 37], [lerp(37, 35.6 + w * lerp(2.6, 5, run), amp), lerp(39.5, 43.4 - Math.abs(w) * lerp(1, 4, run), amp)]); if (amp > .4) arm([11, 38], [10 + Math.min(0, w) * lerp(3.4, 6, run), lerp(44.5, 42.5, run)]);
}
/* in the story he gets the same light and outline as everybody else there */
function fineHero(spr, face) {
  let set = fineArt.get(spr); if (!set) fineArt.set(spr, set = {}); const go = face.stroll, dip = go ? strollDip(...go) : 0, key = [face.blink ? 1 : 0, face.open || 0, face.mood || '', go || ''].join(); if (set[key]) return set[key];
  const src = hexCells(spr), W0 = spr.width, eyes = heroEyes(src, W0), lips = [], blush = ORION_COLORS.b, cheeks = []; for (let y = 6; y < 10; y++) for (let x = 0; x < W0; x++) { const n = y * W0 + x; if (src[n] === ORION_COLORS.m) { lips.push([x, y]); src[n] = ORION_COLORS.s; } else if (src[n] === blush) { cheeks.push([x, y]); src[n] = ORION_COLORS.s; } }
  const body = finePlain(src, W0, spr.height, go && ((big, w, h) => strollBody(big, w, h, ...go, dip))), put = (x, y, c) => { body.col[(y + FPAD) * body.w + x + FPAD] = c; };
  for (const [x, y] of cheeks) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) put(x * FINE + i, y * FINE + j, mixHex(ORION_COLORS.s, blush, .8));
  heroFace(put, eyes, face, lips.length === 2 && [(lips[0][0] + lips[1][0] + 1) / 2, lips[0][1]]); return (set[key] = inked(body.col, body.w, body.h));
}
/* and everywhere else he is the very drawing used in the levels, square by square. It is enlarged evenly first, so no square comes out wider than its neighbour */
function bigHero(spr) {
  let set = fineArt.get(spr); if (!set) fineArt.set(spr, set = {}); if (set.big) return set.big; const c = newCanvas(spr.width * 9, spr.height * 9), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(spr, 0, 0, c.width, c.height); return (set.big = c);
}
/* cloth, leather and hats: light above, shade below, a few folds */
function finePlain(src, w, h, change) {
  const big = growPixels(src, w, h, FINE); if (change) change(big, w * FINE, h * FINE); const W0 = w * FINE + FPAD * 2, H0 = h * FINE + FPAD + 1, at = new Array(W0 * H0).fill(null); for (let y = 0; y < h * FINE; y++) for (let x = 0; x < w * FINE; x++) at[(y + FPAD) * W0 + x + FPAD] = big[y * w * FINE + x];
  const get = (x, y) => x < 0 || y < 0 || x >= W0 || y >= H0 ? null : at[y * W0 + x], col = at.slice();
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const c = get(x, y); if (!c) continue; let d = 0; const up = get(x, y - 1), dn = get(x, y + 1); if (!up) d += 20; else if (up !== c) d += 7; if (!dn) d -= 26; else if (!get(x, y + 2)) d -= 14; else if (dn !== c) d -= 8; if (!get(x - 1, y)) d -= 20; else if (!get(x - 2, y)) d -= 12; else if (!get(x - 3, y)) d -= 6; if (!get(x + 1, y)) d += 10; d *= .6; col[y * W0 + x] = shadeHex(c, clamp(d, -36, 30)); }
  return { col, w: W0, h: H0 };
}
function inked(col, W0, H0) { const c = newCanvas(W0, H0), g = c.getContext('2d'); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const v = col[y * W0 + x], near = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < W0 && y + j < H0 && col[(y + j) * W0 + x + i]); if (v || near) { g.fillStyle = v || '#2a1a24'; g.fillRect(x, y, 1, 1); } } return c; }
/* wherever Orion is shown larger than in a level */
function heroShown(spr, x, y, scale, flip, sx, sy) {
  const c = bigHero(spr), w = spr.width * scale * (sx || 1), h = spr.height * scale * (sy || 1); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(c, -w / 2, -h, w, h); ctx.restore();
}
function drawFine(spr, x, y, scale, flip, sx, sy, face) {
  const c = finePerson(spr, face), u = scale / FINE, w = c.width * u * (sx || 1), h = c.height * u * (sy || 1), foot = u * (sy || 1);
  ctx.save(); ctx.imageSmoothingEnabled = u * SCALE < 1.5; ctx.imageSmoothingQuality = 'high'; ctx.translate(Math.round(x * SCALE) / SCALE, Math.round(y) + (face && face.stroll ? strollDip(...face.stroll) * u : 0)); if (flip) ctx.scale(-1, 1); ctx.drawImage(c, -w / 2, -h + foot, w, h); ctx.restore();
}
/* what a face is doing just now: it blinks now and then, and moves its mouth while its own line is being said */
const NAMES = { orion: 'Orion', lyra: 'Lyra' };
function faceNow(c, a) {
  const T = c.T + (a.kind === 'lyra' ? 1.7 : 0), b = c.spec.beats[c.i], mine = b && b.say && b.say[0] === NAMES[a.kind], line = mine ? b.say[1] : '', talking = mine && c.chars < line.length, startled = c.T - (a.startle || -9) < 1.3, loud = /!$/.test(line);
  return { who: a.kind, blink: !startled && (T % 3.7 < .13 || T % 9.1 < .12), open: talking ? [0, 1, 2, 1, 0, 1][Math.floor(c.T * 11) % 6] || 0 : startled ? 1 : 0, mood: a.mood || (startled || loud ? 'wide' : b && b.memory ? 'soft' : a.pose === 'kneel' || a.fight || c.order.some(id => { const q = c.actors[id]; return q !== a && q.a > .3 && (q.mode === 'evil' || q.kind === 'smoke' || q.kind === 'umbra'); }) ? 'worry' : 'calm') };
}
/* every animal: the same art the Kings are drawn with, without the regalia */
function drawFineAnimal(kind, x, y, s, flip, t, mode, moving, sx, sy) {
  if (!isBeast(kind) || !['free', 'evil', 'orion', undefined].includes(mode)) { if (kind === 'bat') { const f = moving ? Math.floor(t * 12) % 4 : Math.floor(t * 2) % 2; drawFine(batSprite(f, mode || 'free'), x, y, s * .68, flip, sx, sy); return; } drawAnimal(kind, x, y, s, flip, t, mode, moving, sx, sy); return; }
  drawBeast(kind, x, y, flip, t, mode || 'free', moving, false, sx || 1, (sy || 1) / (sx || 1), { k: s > 5 ? 6 : s > 3.7 ? 4 : 3, size: s });
}
/* how far into the step he is just now. The faster he has to be there, the more of a run it is */
function strollOf(a) {
  if (!a.moving || !a.to) return null; const far = Math.abs(a.to[0] - a.from[0]), run = Math.round(clamp((far / a.dur / a.s - 13) / 13, 0, 1) * 5) / 5, full = strideCells(run) * a.s;
  const gone = Math.abs(a.x - a.from[0]), left = Math.abs(a.to[0] - a.x), amp = Math.round(clamp(Math.min(gone, left) / (full * .28), 0, 1) * 6) / 6;
  return [Math.floor((gone / full + .55) % 1 * 32) / 32, amp, run];
}
const paceOf = (p, dur) => { const r = Math.min(.3, .35 / dur), v = 1 / (1 - r); return p < r ? v * p * p / (2 * r) : p > 1 - r ? 1 - v * (1 - p) * (1 - p) / (2 * r) : v * (p - r / 2); };      // up to walking speed, along at it, and to a stop
