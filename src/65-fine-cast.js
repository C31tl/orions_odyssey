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
/* Orion's own head, drawn at the fine size: 48 across, 31 down. Hats and masks go on over it. */
const HERO_PLAIN = rasterize(ORION_TOP, ORION_COLORS);
const EYE_ART = {
  calm: ['.LLLL.', 'LWIIIL', 'WWIhDW', 'WWIDDW', 'WWIDDW', '.Wiii.', '..ss..'], soft: ['......', '.LLLL.', 'LWIhDL', 'WWIDDW', 'WWIDDW', '.Wiii.', '..ss..'], firm: ['......', 'LLLLL.', 'WWIhDL', 'WWIDDW', 'WWIDDW', '.Wiii.', '..ss..'],
  wide: ['.LLLL.', 'LWWWWL', 'WWIIWW', 'WIhDIW', 'WIDDIW', 'WWiiWW', '.WWWW.', '..ss..'], shut: ['......', '......', '......', 'L....L', 'LL..LL', '.LLLL.', '......']
};
const BROWS = { calm: [1, 0, 0, 0, 0, 1], soft: [1, 0, 0, 0, 0, 1], wide: [0, -1, -1, -1, -1, 0], firm: [0, 0, 0, 1, 1, 2], worry: [2, 1, 1, 0, 0, 0] };
const MOUTHS = { calm: ['.....o', 'oooooo'], soft: ['o....o', '.oooo.'], worry: ['.oooo.', 'o....o'], firm: ['oooooo'], wide: ['.oooo.', 'oOOOOo', 'oOOOOo', '.ottо.'.replace('\u043e', 'o')], open: ['oooooo', '.OOOO.', '..tt..'], round: ['.oooo.', 'oOOOOo', 'oOOttо'.replace('\u043e', 'o'), '.oooo.'] };
function heroHead(face, hairC, skinC) {
  const W1 = 48, H1 = 31, px = new Array(W1 * H1).fill(null), F = FACES.orion, set = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < W1 && y < H1) px[y * W1 + x] = c; }, sk = d => d ? shadeHex(skinC, d) : skinC, hr = d => shadeHex(hairC, clamp(d, -44, 34));
  const inFace = (x, y) => { const v = (y - 18) / 10.4, r = 11.8 * (y > 18 ? 1 - Math.pow(v, 2.6) * .42 : 1); return Math.abs(v) <= 1 && Math.abs(x - 25.6) < r * Math.sqrt(1 - Math.pow(Math.abs(v), 3.2)); };
  const fringe = x => { const u = (x - 11) / 5.4, f = u - Math.floor(u); return x > 34 ? 17 - (x - 34) * .6 : 9.4 + (1 - f) * 3.4 - (x - 22) * .03; };
  const inHair = (x, y) => { const cap = Math.pow((x - 24.2) / 14.4, 2) + Math.pow((y - 13.6) / 11.4, 2) < 1; if (cap && (y < fringe(x) || x < 14.4)) return true; return x >= 9.6 && x < 14.6 - (y - 16) * .2 && y >= 13 && y < 24 - Math.abs(x - 12) * .9; };
  for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) {
    if (y >= 26 && x >= 20 && x <= 29) set(x, y, sk(-26));                                                     // the neck, in the shade of the chin
    if (inFace(x, y)) { let d = 0; if (!inFace(x, y + 1)) d = -20; else if (!inFace(x, y + 2)) d = -10; if (!inFace(x - 1, y) || !inFace(x - 2, y)) d -= 10; if (!inFace(x + 1, y)) d += 5; if (inHair(x, y - 1)) d -= 24; else if (inHair(x, y - 2)) d -= 12; set(x, y, sk(d)); }
    if (inHair(x, y)) { const lock = Math.floor((x * .92 + (y - 14) * (x < 24 ? -.34 : .42)) / 2.3), s = hash2(lock, 5); let d = s > .72 ? 12 : s < .32 ? -14 : 0; const shine = Math.abs(y - (7.4 + Math.pow((x - 25) / 9, 2) * 1.6)); if (shine < 1.1 && s > .25) d += 24; if (!inHair(x, y - 1)) d += 14; if (!inHair(x, y + 1)) d -= 24; else if (!inHair(x, y + 2)) d -= 12; if (x < 13) d -= 12; set(x, y, hr(d)); }
  }
  for (let y = 16; y < 23; y++) for (let x = 11; x < 17; x++) { const q = Math.pow((x - 14) / 2.4, 2) + Math.pow((y - 19) / 3.3, 2); if (q < 1) set(x, y, q < .3 ? '#d48f70' : sk(x < 13 ? -16 : -4)); }      // an ear
  const pal = { L: F.lash, W: '#ffffff', I: F.iris, i: mixHex(F.iris, '#ffffff', .42), D: F.deep, h: '#ffffff', s: sk(-14), o: F.lip, O: '#5a1a26', t: '#e8837c' }, mood = face.mood || 'calm', dots = (x, y, rows) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') set(x + i, y + j, pal[q]); }));
  const art = face.blink ? EYE_ART.shut : EYE_ART[mood] || EYE_ART.calm, up = mood === 'wide' ? 1 : 0;
  dots(18, 14 - up, art); dots(28, 14 - up, art); const B = BROWS[mood] || BROWS.calm; for (let i = 0; i < 6; i++) { set(18 + i, 11 - up + (mood === 'calm' || mood === 'soft' ? B[i] : B[i]), F.brow); set(28 + i, 11 - up + B[5 - i], F.brow); }
  for (const x of [16, 17, 18, 32, 33, 34]) for (const y of [22, 23]) if (inFace(x, y)) set(x, y, mixHex(skinC, F.blush, y === 22 ? .6 : .4));
  set(27, 21, sk(8)); set(26, 22, F.nose); set(27, 22, F.nose); const M = MOUTHS[face.open > 1 ? 'round' : face.open ? 'open' : mood] || MOUTHS.calm; dots(23, 25 - (M.length > 2 ? 1 : 0), M);
  return px;
}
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
    const soft = shadeHex(face.skin, -14), pal = { L: F.lash, W: '#ffffff', I: F.iris, i: mixHex(F.iris, '#ffffff', .42), D: F.deep, h: '#ffffff', s: soft, o: F.lip, O: '#5a1a26', t: '#e8837c' }, mood = face.mood || 'calm', art = face.blink ? EYE_ART.shut : EYE_ART[mood] || EYE_ART.calm, B = BROWS[mood] || BROWS.calm, up = mood === 'wide' ? 1 : 0;
    eyes.forEach(([ex, ey], n) => { const X = FPAD + ex * FINE - (n ? 2 : 1), Y = FPAD + ey * FINE - 1 - up; dots(X, Y, art, pal); for (let i = 0; i < 6; i++) dot(X + i, Y - 3 + B[n ? 5 - i : i], F.brow); });
    const nx = FPAD + ((eyes[0][0] + eyes[1][0]) / 2 + 1.35) * FINE, ny = FPAD + (eyes[0][1] + 2.35) * FINE; dot(nx + 1, ny - 1, mixHex(face.skin, '#ffffff', .3)); dot(nx, ny, F.nose); dot(nx + 1, ny, F.nose);
    for (const [ex, ey] of eyes) for (let i = 0; i < 3; i++) { dot(FPAD + ex * FINE + i, FPAD + (ey + 2) * FINE + 1, mixHex(face.skin, F.blush, .7)); }
    if (mouth) { const M = MOUTHS[face.open > 1 ? 'round' : face.open ? 'open' : mood] || MOUTHS.calm; dots(Math.round(FPAD + mouth[0] * FINE - 3), FPAD + mouth[1] * FINE + (M.length > 2 ? 0 : 1), M, pal); }
  }
  const c = newCanvas(W0, H0), g = c.getContext('2d'); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const v = col[y * W0 + x], near = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < W0 && y + j < H0 && col[(y + j) * W0 + x + i]); if (v || near) { g.fillStyle = v || '#2a1a24'; g.fillRect(x, y, 1, 1); } }
  return (set[key] = c);
}
/* body grown from the small drawing, head from the big one, and whatever he is wearing on it */
function fineHero(spr, face) {
  let set = fineArt.get(spr); if (!set) fineArt.set(spr, set = {}); const key = [face.blink ? 1 : 0, face.open || 0, face.mood || ''].join(); if (set[key]) return set[key];
  const w = 16, view = spr.heroView || 0, src = hexCells(spr), base = hexCells(HERO_PLAIN), plain = (x, y) => { const q = view === 1 ? 15 - x : view === 2 ? x + 1 : x; return q < 0 || q > 15 ? null : base[y * w + q]; }, low = src.slice(), hat = new Array(src.length).fill(null);
  for (let y = 0; y < 10; y++) for (let x = 0; x < w; x++) { const c = src[y * w + x]; low[y * w + x] = null; if (c && c !== plain(x, y)) hat[y * w + x] = c; }
  const body = finePlain(low, w, spr.height), over = finePlain(hat, w, spr.height), head = heroHead(face, ORION_COLORS.y, ORION_COLORS.s), W0 = body.w, H0 = body.h, col = body.col.slice();
  for (let y = 0; y < 31; y++) for (let x = 0; x < 48; x++) { const c = head[y * 48 + (view === 1 ? 47 - x : x)]; if (c && !(y > 29 && col[(y + FPAD) * W0 + x + FPAD])) { const X = x + FPAD - (view === 2 ? 3 : 0); if (X >= 0) col[(y + FPAD) * W0 + X] = c; } }
  over.col.forEach((c, i) => { if (c) col[i] = c; });
  return (set[key] = inked(col, W0, H0));
}
/* cloth, leather and hats: light above, shade below, a few folds */
function finePlain(src, w, h) {
  const big = growPixels(src, w, h, FINE), W0 = w * FINE + FPAD * 2, H0 = h * FINE + FPAD + 1, at = new Array(W0 * H0).fill(null); for (let y = 0; y < h * FINE; y++) for (let x = 0; x < w * FINE; x++) at[(y + FPAD) * W0 + x + FPAD] = big[y * w * FINE + x];
  const get = (x, y) => x < 0 || y < 0 || x >= W0 || y >= H0 ? null : at[y * W0 + x], col = at.slice();
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const c = get(x, y); if (!c) continue; let d = 0; const up = get(x, y - 1), dn = get(x, y + 1); if (!up) d += 20; else if (up !== c) d += 7; if (!dn) d -= 26; else if (!get(x, y + 2)) d -= 14; else if (dn !== c) d -= 8; if (!get(x - 1, y)) d -= 20; else if (!get(x - 2, y)) d -= 12; else if (!get(x - 3, y)) d -= 6; if (!get(x + 1, y)) d += 10; const s = hash2(Math.floor((x - y * .3) / 2.4), 9); d += s > .8 ? 8 : s < .22 ? -10 : 0; col[y * W0 + x] = shadeHex(c, clamp(d, -36, 30)); }
  return { col, w: W0, h: H0 };
}
function inked(col, W0, H0) { const c = newCanvas(W0, H0), g = c.getContext('2d'); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const v = col[y * W0 + x], near = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < W0 && y + j < H0 && col[(y + j) * W0 + x + i]); if (v || near) { g.fillStyle = v || '#2a1a24'; g.fillRect(x, y, 1, 1); } } return c; }
/* wherever Orion is shown larger than in a level, he is drawn properly */
function heroShown(spr, x, y, scale, flip, sx, sy) { const T = G.time || 0; drawFine(spr, x, y, scale, flip, sx, sy, { who: 'orion', blink: T % 4.1 < .13, mood: spr === orionSprites.ouch ? 'wide' : 'calm' }); }
function drawFine(spr, x, y, scale, flip, sx, sy, face) {
  const c = finePerson(spr, face), u = scale / FINE, w = c.width * u * (sx || 1), h = c.height * u * (sy || 1), foot = u * (sy || 1);
  ctx.save(); ctx.imageSmoothingEnabled = u * SCALE < 1.5; ctx.imageSmoothingQuality = 'high'; ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1); ctx.drawImage(c, -w / 2, -h + foot, w, h); ctx.restore();
}
/* what a face is doing just now: it blinks now and then, and moves its mouth while its own line is being said */
const NAMES = { orion: 'Orion', lyra: 'Lyra' };
function faceNow(c, a) {
  const T = c.T + (a.kind === 'lyra' ? 1.7 : 0), b = c.spec.beats[c.i], mine = b && b.say && b.say[0] === NAMES[a.kind], line = mine ? b.say[1] : '', talking = mine && c.chars < line.length, startled = c.T - (a.startle || -9) < 1.3, loud = /!$/.test(line);
  return { who: a.kind, blink: !startled && (T % 3.7 < .13 || T % 9.1 < .12), open: talking ? [0, 1, 2, 1, 0, 1][Math.floor(c.T * 11) % 6] || 0 : startled ? 1 : 0, mood: a.mood || (startled || loud ? 'wide' : b && b.memory ? 'soft' : a.pose === 'kneel' || a.fight ? 'worry' : 'calm') };
}
/* every animal: the same art the Kings are drawn with, without the regalia */
function drawFineAnimal(kind, x, y, s, flip, t, mode, moving, sx, sy) {
  if (!isBeast(kind) || !['free', 'evil', 'orion', undefined].includes(mode)) { if (kind === 'bat') { const f = moving ? Math.floor(t * 12) % 4 : Math.floor(t * 2) % 2; drawFine(batSprite(f, mode || 'free'), x, y, s * .68, flip, sx, sy); return; } drawAnimal(kind, x, y, s, flip, t, mode, moving, sx, sy); return; }
  drawBeast(kind, x, y, flip, t, mode || 'free', moving, false, sx || 1, (sy || 1) / (sx || 1), { k: s > 3.7 ? 4 : 3, size: s });
}
