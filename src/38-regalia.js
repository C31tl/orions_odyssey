/* =====================================================================
   REGALIA  -  guardians and kings. The same animals, redrawn at the pixel
   size of everyone else: fur, shading, a mantle or armour, and the shadow
   burning off their backs.
   ===================================================================== */

/* grow a sprite without growing its pixels: corners are rounded instead of turning into steps */
function growPixels(src, w, h, k) {
  const out = new Array(w * k * h * k).fill(null), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? null : src[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const E = at(x, y), A = at(x - 1, y - 1), B = at(x, y - 1), C = at(x + 1, y - 1), D = at(x - 1, y), F = at(x + 1, y), I = at(x - 1, y + 1), H0 = at(x, y + 1), J = at(x + 1, y + 1), cell = new Array(k * k).fill(E), last = k - 1;
    if (B !== H0 && D !== F) {
      if (D === B) cell[0] = D; if (B === F) cell[last] = F; if (D === H0) cell[last * k] = D; if (H0 === F) cell[k * k - 1] = F;
      if (k === 3) { if (D === B && E !== C || B === F && E !== A) cell[1] = B; if (D === B && E !== I || D === H0 && E !== A) cell[3] = D; if (B === F && E !== J || H0 === F && E !== C) cell[5] = F; if (D === H0 && E !== J || H0 === F && E !== I) cell[7] = H0; }
    }
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) out[(y * k + j) * w * k + x * k + i] = cell[j * k + i];
  }
  return out;
}

/* what each kingdom dresses its guardians in: plate, its lit edge, its shade, the spikes along the top */
const ARMOUR = {
  grass:   ['#4f7a3a', '#8fbf5a', '#2f4f26', '#d9b45c'],
  savanna: ['#cbb48c', '#f3e6c6', '#8e7650', '#fff6de'],
  forest:  ['#6b4a34', '#9c7450', '#432c20', '#6fae4c'],
  ice:     ['#6fb4e0', '#d6f3ff', '#3f7db4', '#f4fcff'],
  desert:  ['#b9822e', '#f0c566', '#7a4f18', '#ffe9a8']
};
const beastCache = {};
const isBeast = kind => !!ART[kind];

function beastSprite(kind, frame, mode, king, plain, finer) {
  const land = G.biome && ARMOUR[G.biome.key] ? G.biome.key : 'grass', key = [kind, frame, mode, king ? 'king' : plain ? 'plain' + plain : land, finer || ''].join();
  if (beastCache[key]) return beastCache[key];
  const small = animalSprite(kind, frame, mode), k = plain || finer || (king ? 3 : 2), px = small.getContext('2d').getImageData(0, 0, small.width, small.height).data, src = [];
  for (let i = 0; i < small.width * small.height; i++) src.push(px[i * 4 + 3] ? '#' + [0, 1, 2].map(c => px[i * 4 + c].toString(16).padStart(2, '0')).join('') : null);
  const big = k === 4 || k === 6 ? growPixels(growPixels(src, small.width, small.height, k / 2), small.width * k / 2, small.height * k / 2, 2) : growPixels(src, small.width, small.height, k), bw = small.width * k, bh = small.height * k, P = 6, W0 = bw + P * 2, H0 = bh + P * 2, at = new Array(W0 * H0).fill(null);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) at[(y + P) * W0 + x + P] = big[y * bw + x];
  const get = (x, y) => x < 0 || y < 0 || x >= W0 || y >= H0 ? null : at[y * W0 + x], col = at.slice(), eyes = new Set(['#ff2bd6', '#1a1020', '#ffffff', '#14101c']);

  /* light from above, shade below, and short strokes of fur */
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const c = get(x, y); if (!c || eyes.has(c)) continue;
    let d = 0; if (!get(x, y - 1)) d += 30; else if (!get(x, y - 2)) d += 16; else if (get(x, y - 1) !== c && !eyes.has(get(x, y - 1))) d += 6;
    if (!get(x, y + 1)) d -= 30; else if (!get(x, y + 2)) d -= 18; else if (!get(x, y + 3)) d -= 9;
    if (!get(x - 1, y)) d -= 10; const f = hash2(Math.floor((x + y * .5) / 1), Math.floor(y / 3) + 7); if (f > .84) d += 11; else if (f < .15) d -= 12;
    col[y * W0 + x] = shadeHex(c, d);
  }
  const Z = finer ? k / 3 : 1;                             // trimmings keep their size when the animal is drawn on a finer grid
  if (plain || finer) for (let y = 1; y < H0; y++) for (let x = 1; x < W0; x++) if (get(x, y) === '#1a1020' && get(x - 1, y) !== '#1a1020' && ![0, 1, 2, 3].some(i => get(x + i, y - 1) === '#1a1020') && get(x - 1, y + 1) !== '#ffffff' && get(x - 1, y) !== '#ffffff') { if (k < 4) col[y * W0 + x] = '#ffffff'; else for (let j = 1; j < (k > 4 ? 3 : 2); j++) for (const i of [0, 1]) col[(y + j) * W0 + x + i] = '#ffffff'; }      // a little light in the eye

  if (kind === 'penguin' && (plain || finer)) {              // his eye is white, on a dark head: the pupil has to sit inside it to be seen
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = P; y < P + 5 * k; y++) for (let x = P + 8 * k; x < W0; x++) if (get(x, y) === '#ffffff') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const r = Math.max(2, Math.round((x1 - x0 + 1) * .5)); if (x1 > 0) for (let j = 0; j < r; j++) for (let i = 0; i < r; i++) col[(Math.round((y0 + y1 + 1 - r) / 2) + j) * W0 + x1 - r + i] = mode === 'evil' ? '#ff2bd6' : '#1a1020';
  }

  /* the back: for each column, the top of its longest solid run (so tails, ears and antennae are left alone) */
  const run = x => { let best = [0, 0], s = -1; for (let y = 0; y <= H0; y++) { if (get(x, y)) { if (s < 0) s = y; } else if (s >= 0) { if (y - s > best[1]) best = [s, y - s]; s = -1; } } return best; };
  /* the crown of the head (ears and horns are too thin to count), and where the neck begins behind it */
  let crown = [W0 * .7, P], brow = W0 * .62; for (let y = P; y < H0 && crown[1] === P; y++) { let s = -1; for (let x = Math.floor(W0 * .5); x <= W0; x++) { if (get(x, y)) { if (s < 0) s = x; } else { if (s >= 0 && x - s >= k * 4.5) { crown = [(s + x) / 2, y || 1]; brow = s; break; } s = -1; } } }
  if (kind === 'penguin') { crown = [P + 8 * k, P + k]; brow = P + 6 * k; }      // his head is up the middle, not out in front
  const put = (x, y, c) => { if (get(x, y) || c[1]) col[y * W0 + x] = c[0]; };
  if (!plain && (mode !== 'free' || king) && !['squirrel', 'monkey'].includes(kind)) {
    const neck = Math.min(P + bw * .8, brow - 1); let a = 0, b = -1, s0 = -1, was = null;                // the longest smooth stretch of back, between tail and neck
    for (let x = P + Math.round(bw * .06); x <= neck + 1; x++) { const [top, len] = run(x), ok = len > bh * .22 && x < neck, smooth = ok && was !== null && Math.abs(top - was) <= Math.max(k, bh * .07); if (!smooth) { if (s0 >= 0 && x - 1 - s0 > b - a) { a = s0; b = x - 1; } s0 = ok ? x : -1; } was = ok ? top : null; }
    if (b - a > bw * .62) a = b - Math.round(bw * .62);
    /* an animal that stands upright has no back to lay it on: it hangs from the shoulders, below the face */
    let shoulder = 0; if (b - a < bw * .2) { shoulder = Math.round(crown[1] + (H0 - P - crown[1]) * .42); a = P; b = P + bw - 1; while (a < b && !get(a, shoulder + 2)) a++; while (b > a && !get(b, shoulder + 2)) b--; b = Math.round(a + (b - a) * (kind === 'penguin' ? .36 : .72)); }
    const back = x => { const [top, len] = run(x), y = Math.max(top, shoulder); return [y, top + len - y]; };
    const evil = mode === 'evil';
    if (king) {                                            // a mantle of velvet, gold at the hem, white fur at the collar
      const [v, vl, vd] = evil ? ['#6b2390', '#9a45c4', '#431260'] : ['#c4304a', '#ef6a76', '#861b33'];
      for (let x = a; x <= b; x++) { const [top, len] = back(x); if (len < bh * .3) continue; const low = Math.round(len * (.5 + .1 * Math.sin((x - a) * .55 + frame)));
        for (let i = -1; i <= low; i++) { const fold = Math.sin((x - a) * .9) > .55; put(x, top + i, [i < 1 ? vl : i > low - 2 ? (i === low ? '#a86a10' : '#ffd23f') : fold ? vd : (x + i) % 7 === 0 ? vl : v, i === -1]); }
        if (x > b - 4 * Z) for (let i = -Math.round(2 * Z); i <= Math.min(low, bh * .3); i++) put(x, top + i, [(x * 3 + i * 5) % 11 === 0 ? '#3a2a3a' : i < 0 ? '#ffffff' : (x + i) % 3 ? '#f4ecf4' : '#d5c6d8', i < 0]); }
    } else {
      const [m, l, d, tip] = ARMOUR[land], step = Math.max(Math.round(6 * Z), Math.round((b - a) / 4));
      for (let x = a; x <= b; x++) { const [top, len] = back(x); if (len < bh * .25) continue; const u = (x - a) % step, low = Math.round(len * .34) + (u > step / 2 ? step - u : u) / 2;
        for (let i = -1; i <= low; i++) put(x, top + i, [i < 1 ? l : u === 0 || i > low - 1.5 ? d : u === 1 ? l : m, i === -1]);
        const h = 5 * Z - Math.abs(u - step / 2) * 1.6; for (let i = 0; i < h; i++) put(x, top - 2 - i, [i > h - 2 ? tip : l, true]); }
    }
  }
  const c = document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d');
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const v = col[y * W0 + x], near = !v && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < W0 && y + j < H0 && col[(y + j) * W0 + x + i]);
    if (v || near) { g.fillStyle = v || (mode === 'evil' ? '#1c0a2c' : '#2a1a24'); g.fillRect(x, y, 1, 1); }
  }
  /* where the flames start */
  const ridge = []; for (let x = P; x < W0 - P; x += 2) { const [top, len] = run(x); if (len > 5) ridge.push([x - W0 / 2, top - (H0 - P)]); }
  return (beastCache[key] = { c, pad: P, ridge, crown: [crown[0] - W0 / 2, crown[1] - (H0 - P)] });
}

const CROWN = ['...o.....o.....o...', '..oyo...oyo...oyo..', '..oro...obo...oro..', '.ooyoo.ooyoo.ooyoo.', '.oyyyyoyyyyyoyyyyo.', '.olyyyyyyyyyyyyyYo.', '.olyrryyybbyyyrrYo.', '.olyrryyybbyyyrrYo.', '.oYYYYYYYYYYYYYYYo.', '..ooooooooooooooo..'];
let crownArt = null, crownFine = null;
function grownTwice(spr) { const w = spr.width, h = spr.height, big = growPixels(hexCells(spr), w, h, 2), c = newCanvas(w * 2, h * 2), g = c.getContext('2d'); big.forEach((q, i) => { if (q) { g.fillStyle = q; g.fillRect(i % (w * 2), Math.floor(i / (w * 2)), 1, 1); } }); return c; }

/* a bird off the ground beats its wings, with its feet tucked up. s: one cell of the small drawing */
let ALOFT = false;
const BIRD_WINGS = { bird: [8, 8, 9], hawk: [8, 7, 11], albatross: [8, 8, 14] };
function beatingWing(kind, cx, by, s, flip, t, mode, far) {
  const [ox, oy, len] = BIRD_WINGS[kind], a0 = Math.sin(t * (kind === 'albatross' ? 6 : 11)), a = a0 > 0 ? a0 : a0 * .42, up = a * .95 + .12, pal = ART[kind].pal, k = mode === 'evil' ? -28 : 0, main = shadeHex(pal[kind === 'albatross' ? 1 : 1], k + (far ? -34 : 0)), lite = shadeHex(pal[0], k + (far ? -34 : -6)), W1 = 16;
  ctx.save(); ctx.translate(cx, by); ctx.scale(flip ? -s : s, s); ctx.translate(ox - W1 / 2 - (far ? -1.4 : 0), -oy - (far ? .6 : 0));
  const at = (u, v) => { const bend = up - (1 - up) * u * u * .35, x = -u * len * (.42 + .3 * Math.abs(a)) + v * 1.2, y = -u * len * bend * .95 + v * 3.6 * (1 - u * .45); return [x, y]; }, n = 6, top = [], low = []; for (let i = 0; i <= n; i++) { const u = i / n; top.push(at(u, -.35)); const q = at(u, .85); low.push([q[0] - (i % 2 ? .5 : 0), q[1] + (i % 2 ? .9 : 0)]); }
  const shape = [...top, ...low.slice().reverse()]; ctx.lineJoin = 'round'; ctx.strokeStyle = mode === 'evil' ? '#1c0a2c' : '#2a1a24'; ctx.lineWidth = .62; ctx.beginPath(); shape.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke(); ctx.fillStyle = main; ctx.fill();
  poly(ctx, [...top, ...top.map((p, i) => [lerp(p[0], low[i][0], .42), lerp(p[1], low[i][1], .42)]).reverse()], lite); for (let i = 2; i < n; i++) inkLine([[lerp(top[i][0], low[i][0], .5), lerp(top[i][1], low[i][1], .5)], low[i]], .35, 'rgba(20,10,30,.45)'); ctx.restore();
}

/* cx = centre, by = feet. s: size against the fight's own */
function drawBeast(kind, cx, by, flip, t, mode, moving, king, s = 1, sy = 1, fine) {
  if (ALOFT && BIRD_WINGS[kind]) {
    ALOFT = false; const c = (fine ? fine.size : 2.6) * s, dip = Math.sin(t * 11 - 1) * c * .5; ctx.save(); beatingWing(kind, cx, by - dip, c, flip, t, mode, true); ctx.save(); ctx.beginPath(); ctx.rect(cx - 200, by - 400, 400, 400 - c * 2.6 - dip); ctx.clip(); drawBeast(kind, cx, by - dip, flip, t, mode, false, king, s, sy, fine); ctx.restore(); beatingWing(kind, cx, by - dip, c, flip, t, mode, false); ctx.restore(); ALOFT = true; return;
  }
  if (!isBeast(kind)) { drawAnimal(kind, cx, by, (king ? 4 : 2.6) * s, flip, t, mode, moving, 1, sy); return; }
  const frame = moving ? Math.floor(t * 6) % 2 : 0, B = beastSprite(kind, frame, mode, king, fine && !fine.armed && fine.k, fine && fine.armed && fine.k), u = (fine ? fine.size / fine.k : king ? 4 / 3 : 1.3) * s, breath = moving ? 0 : Math.round(Math.sin(t * 2.4) * .8);
  if (mode === 'evil') {                                   // the shadow burns off its back
    softGlow(cx, by - B.c.height * u * .45, B.c.width * u * .62, '#8a2be0', .34 + Math.sin(t * 3) * .05);
    for (let i = 0; i < 40; i++) {
      const [rx, ry] = B.ridge[Math.floor(hash2(i, 3) * B.ridge.length)], k = (t * (.7 + hash2(i, 5) * .6) + hash2(i, 9)) % 1, x = cx + (flip ? -rx : rx) * u + Math.sin(t * 4 + i) * 2.4 * k, y = by + ry * u + 5 - k * (13 + hash2(i, 2) * 12), z = (1 - k) * (king ? 4.6 : 3.6) + 1;
      ctx.fillStyle = k < .25 ? '#3d1466' : k < .6 ? '#8a2be0' : '#dd7bff'; ctx.fillRect(Math.round(x - z / 2), Math.round(y - z / 2), Math.ceil(z), Math.ceil(z * 1.3));
    }
  }
  ctx.save(); ctx.translate(Math.round(cx), Math.round(by)); ctx.scale(flip ? -u : u, u * sy); ctx.imageSmoothingEnabled = false;
  const art = turned(B.c, kind, TURN, fine ? fine.k : king ? 3 : 2, B.pad); ctx.drawImage(art, -B.c.width / 2, -(B.c.height - B.pad));
  if (king) { const z = fine && fine.k === 6 ? 2 : 1; crownArt = crownArt || rasterize(CROWN, Object.assign({}, ICON_PAL, { r: '#ff3b5c', b: '#38b6ff' })); const gold = z > 1 ? (crownFine = crownFine || grownTwice(crownArt)) : crownArt; ctx.drawImage(gold, Math.round((art.crownAt ? art.crownAt(B.crown[0] + B.c.width / 2) - B.c.width / 2 : B.crown[0]) - 9.5 * z), Math.round(B.crown[1] - 8 * z + breath)); }
  ctx.restore();
}
