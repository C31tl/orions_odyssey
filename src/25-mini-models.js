/* =====================================================================
   25a  MINIGAME MODELS
   Every creature and prop, built from smooth skins and rounded lumps.
   ===================================================================== */
function hexShade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => clamp(Math.round(v + amt), 0, 255).toString(16).padStart(2, '0')).join('');
}
const eye3 = (x, y, z, r) => { R3.ball(x, y, z, r, '#fdfdf5', { flat: true, bias: -.6 }); R3.ball(x, y, z - r * .5, r * .58, '#17101c', { flat: true, bias: -.7 }); R3.ball(x - r * .25, y + r * .25, z - r * .9, r * .2, '#ffffff', { flat: true, bias: -.8 }); };

/* a cheetah at full gallop, facing away (+z). air: 0 running, 1 leaping. duck flattens it */
function cheetahModel(x, y, z, run, o) {
  o = o || {};
  const duck = o.duck ? .55 : 1, g = o.air ? .35 : Math.sin(run), h = o.air ? -.6 : Math.cos(run);
  const coat = o.gold ? '#ffd84a' : '#eca935', belly = '#fbeac2', spot = '#4a2c10';
  const paint = (seed) => (i, k) => (k === 0 || k === 9) && seed < 3 ? belly : (i + k) % 2 ? coat : hexShade(coat, -7);
  const by = y + (1.02 + Math.abs(g) * .12) * duck, st = g * .18;
  const body = [[x, by + .02, z - 1.0 - st, .22, .22], [x, by + .08, z - .72 - st, .45, .43], [x, by - .02, z - .2, .36, .33], [x, by + .06 - h * .05, z + .35 + st, .49, .46], [x, by + .1, z + .72 + st, .35, .35]];
  R3.tube(body, paint(1), { sides: 10 });
  for (let j = 0; j < 60; j++) {                                  // the spots, small and scattered
    const u = .25 + hash2(j, 91) * 3.6, i = Math.floor(u), f = u - i, a = -.45 + hash2(j, 92) * 4.04;
    const at = k => body[i][k] + (body[i + 1][k] - body[i][k]) * f, c = Math.cos(a), d = Math.sin(a);
    R3.dot([at(0) + c * at(3) * 1.03, at(1) + d * at(4) * 1.03, at(2)], [c, d, 0], .026 + hash2(j, 93) * .022, spot);
  }
  R3.tube([[x, by + .18, z + .66 + st, .26, .27], [x, by + .28 * duck, z + 1.02 + st, .19, .2], [x, by + .33 * duck, z + 1.22 + st, .2, .2]], paint(4), { caps: false });
  const hy = by + .38 * duck, hz = z + 1.36 + st;
  R3.egg(x, hy, hz, .34, .29, .32, paint(5));
  R3.egg(x, hy - .08, hz + .29, .15, .11, .17, belly);
  R3.ball(x, hy - .03, hz + .46, .05, '#2a160c', { flat: true });
  for (const s of [-1, 1]) {
    R3.tube([[x + s * .16, hy + .17, hz - .04, .1, .05], [x + s * .22, hy + .34, hz - .08, .02, .02]], coat, { sides: 5 });
    R3.ball(x + s * .18, hy + .24, hz - .12, .05, spot, { flat: true });
  }
  for (const [s, front] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {      // hip, knee, paw
    const swing = o.air ? (front ? .75 : -.8) : (front ? h : -h) * .62 + s * .09, lift = o.air ? .42 : Math.max(0, (front ? g : -g)) * .36;
    const hipz = z + (front ? .5 + st : -.68 - st), hx = x + s * (front ? .34 : .42);
    const paw = [hx, y + .09 + lift, hipz + swing], knee = [hx, (by + paw[1]) / 2 - .08, hipz + swing * .35 + (front ? -.08 : -.26)];
    R3.tube([[hx - s * .1, by - .02, hipz, front ? .17 : .22, front ? .21 : .3], [...knee, .11, .12], [...paw, .075, .075]], paint(front ? 6 : 8), { sides: 6 });
    R3.egg(paw[0], paw[1] - .02, paw[2] + .08, .11, .07, .13, coat);
  }
  const wag = Math.sin(run * .5) * .3;
  R3.tube([[x, by + .12, z - .98 - st, .13, .13], [x + wag * .3, by + .1, z - 1.4 - st, .09, .09], [x + wag * .7, by + .28, z - 1.75 - st, .085, .085], [x + wag, by + .55 + g * .1, z - 1.98 - st, .09, .09], [x + wag * 1.1, by + .74 + g * .12, z - 2.04 - st, .03, .03]], (i) => i === 3 ? belly : i === 2 ? spot : coat, { sides: 7 });
}

/* a fish of any kind, nose toward -z, so it swims at the bear */
const FISH_LOOKS = {
  pink: ['#e8788a', '#f8d0cc', '#8a3a58'], red: ['#d83a34', '#f08a68', '#2f6a48'], gold: ['#ffc422', '#fff0a8', '#c07c08'], puff: ['#c8b04a', '#f4ecc0', '#6a5420']
};
function fishModel(x, y, z, look, t, pitch) {
  const [back, belly, fin] = FISH_LOOKS[look], wag = Math.sin(t * 13 + x * 2) * .17, p = pitch || 0;
  const pt = (dz, rx, ry, dx) => [x + (dx || 0), y - dz * p, z + dz, rx, ry];
  if (look === 'puff') {
    R3.egg(x, y, z, .46, .44, .46, (i, k) => k < 2 || k > 6 ? belly : back);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, b = (i % 5 - 2) * .5, v = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; R3.tube([[x + v[0] * .4, y + v[1] * .4, z + v[2] * .4, .05, .05], [x + v[0] * .66, y + v[1] * .66, z + v[2] * .66, .005, .005]], fin, { sides: 4, caps: false }); }
    eye3(x - .2, y + .15, z - .42, .11); eye3(x + .2, y + .15, z - .42, .11);
    return;
  }
  R3.tube([pt(-.68, .03, .04), pt(-.52, .14, .17), pt(-.18, .23, .31, wag * .1), pt(.22, .19, .27, wag * .3), pt(.55, .09, .12, wag * .7), pt(.68, .04, .08, wag)],
    (i, k) => k <= 1 || k >= 8 ? belly : (i === 2 || i === 3) && (k === 3 || k === 6) && hash2(i, k) > .4 ? fin : i === 0 ? fin : back, { sides: 10 });
  const tx = x + wag, ty = y - .68 * p, tz = z + .66;
  R3.face([[tx, ty, tz], [tx + wag * .8, ty + .34, tz + .34], [tx + wag * .5, ty + .02, tz + .2]], fin);
  R3.face([[tx, ty, tz], [tx + wag * .5, ty + .02, tz + .2], [tx + wag * .8, ty - .3, tz + .34]], fin, { k: .8 });
  R3.face([[x, y + .29, z - .14], [x + wag * .3, y + .55, z + .2], [x + wag * .2, y + .24, z + .3]], fin);
  for (const s of [-1, 1]) { R3.face([[x + s * .2, y - .08, z - .25], [x + s * .46, y - .22, z + .04], [x + s * .2, y - .14, z]], fin); eye3(x + s * .13, y + .07, z - .52, .065); }
}

function bearModel(x, t, swipe, frenzy) {
  const fur = frenzy ? '#b86a30' : '#8a5530', dark = '#6a3e22', muzzle = '#d9ad7a', bob = Math.sin(t * 3) * .05;
  const sw = swipe > 0 ? Math.sin((1 - swipe) * Math.PI) : 0;
  const coat = (i, k) => hash2(i * 9 + 2, k * 5) > .7 ? hexShade(fur, -10) : fur;
  R3.tube([[x, -.45, -.25, .9, .7], [x, .25 + bob, -.2, 1.02, .82], [x, .9 + bob, -.05, .92, .72], [x, 1.38 + bob, .12, .6, .5]], coat, { sides: 12 });
  R3.egg(x, .95 + bob, -.55, .62, .5, .34, coat);                       // the hump
  R3.egg(x, .3, -.98, .22, .22, .18, fur);                               // stubby tail
  R3.egg(x, 1.78 + bob, .38, .56, .5, .52, coat);
  R3.egg(x, 1.62 + bob, .9, .28, .22, .3, muzzle); R3.ball(x, 1.72 + bob, 1.2, .1, '#24120c', { flat: true });
  for (const s of [-1, 1]) {
    R3.egg(x + s * .43, 2.22 + bob, .28, .19, .19, .1, dark); R3.egg(x + s * .43, 2.2 + bob, .22, .1, .1, .06, muzzle);
    eye3(x + s * .2, 1.9 + bob, .86, .06);
    const up = sw * (frenzy || s > 0 ? 1.1 : .9);
    const elbow = [x + s * (1.3 - sw * .2), .5 + up * .75, .3 + sw * .7], paw = [x + s * (1.18 - sw * .8), .16 + up * 1.3, 1.05 + sw * 1.35];
    R3.tube([[x + s * .7, 1.12 + bob, -.1, .38, .38], [...elbow, .29, .29], [...paw, .23, .23]], coat, { sides: 8 });
    R3.egg(paw[0], paw[1], paw[2] + .12, .32, .24, .32, dark);
    for (let c = -1; c <= 1; c++) R3.tube([[paw[0] + c * .12, paw[1] - .02, paw[2] + .34, .035, .035], [paw[0] + c * .14, paw[1] - .1, paw[2] + .5, .006, .006]], '#f4ead0', { sides: 4, caps: false });
  }
}

function penguinModel(x, y, z, lean, t, air, spin) {
  const flip = spin || 0, c = Math.cos(flip), s0 = Math.sin(flip), turn = (dy, dz) => [y + .2 + (dy - .2) * c + dz * s0, z + dz * c - (dy - .2) * s0];
  const pt = (dy, dz, rx, ry, dx) => { const [a, b] = turn(dy, dz); return [x + (dx || 0), a, b, rx, ry]; };
  R3.tube([pt(.05, -.85, .08, .06), pt(.12, -.55, .42, .34), pt(.2, 0, .56, .46), pt(.26, .45, .44, .4), pt(.3, .72, .26, .26, lean * .5)], (i, k) => k === 0 || k === 10 || k === 1 || k === 9 ? '#f6f4ee' : '#222c4c', { sides: 11 });
  const [hy, hz] = turn(.43, .92), hx = x + lean;
  R3.egg(hx, hy, hz, .33, .31, .33, (i, k) => (k === 2 || k === 6) && i >= 3 ? '#ffd23f' : '#1b2340');
  R3.tube([[hx, hy - .04, hz + .28, .11, .08], [hx, hy - .08, hz + .62, .02, .015]], '#ff9a2a', { sides: 6 });
  for (const s of [-1, 1]) {
    eye3(hx + s * .17, hy + .09, hz + .24, .07);
    const [fy, fz] = turn(.18 + (air ? .35 : Math.sin(t * 9) * .05) + s * lean * .6, -.25);
    R3.tube([pt(.28, .25, .07, .14, s * .5), [x + s * 1.0, (fy + y + .2) / 2 + .05, z + .02, .04, .17], [x + s * 1.35, fy, fz, .012, .04]], '#161d38', { sides: 6 });
    const [ly, lz] = turn(-.02, -.98); R3.egg(x + s * .24, ly, lz, .15, .06, .24, '#ff9a2a');
  }
}

function birdModel(x, y, z, t, bank, gold) {
  const blue = gold ? '#ffcf3a' : '#2f8be0', deep = gold ? '#c98a12' : '#1d5a9e', chest = gold ? '#fff2b0' : '#ffcf8a', flap = Math.sin(t * 15);
  R3.tube([[x, y, z - .5, .08, .08], [x, y - .02, z - .2, .26, .27], [x, y + .02, z + .18, .3, .31], [x, y + .16, z + .46, .2, .2]], (i, k) => k <= 1 || k >= 8 ? chest : (i + k) % 5 === 0 ? deep : blue, { sides: 10 });
  R3.egg(x, y + .28, z + .58, .23, .22, .23, blue);
  R3.tube([[x, y + .26, z + .76, .08, .06], [x, y + .22, z + 1.02, .008, .008]], '#ffa42b', { sides: 5 });
  for (const s of [-1, 1]) {
    eye3(x + s * .13, y + .34, z + .74, .055);
    const roll = s * bank, ex = x + s * .85, ey = y + flap * .34 - roll * .5, tx = x + s * 1.65, ty = y + flap * .7 - roll;
    R3.face([[x + s * .22, y + .12, z + .3], [ex, ey + .06, z + .18], [ex, ey, z - .28], [x + s * .2, y + .04, z - .2]], blue, { k: 1.08 });
    for (let f = 0; f < 4; f++) R3.face([[ex, ey + .06, z + .18 - f * .13], [tx - s * f * .2, ty - f * .02, z - .02 - f * .2], [ex, ey, z + .03 - f * .13]], f % 2 ? blue : deep, { k: 1.05 - f * .06 });
  }
  for (let f = -2; f <= 2; f++) R3.face([[x + f * .04, y, z - .42], [x + f * .22 - .07, y + .03, z - 1.12 + Math.abs(f) * .1], [x + f * .22 + .07, y + .03, z - 1.12 + Math.abs(f) * .1]], f % 2 ? blue : deep);
}

/* ---------- scenery ---------- */
function treeModel(x, y, z, s, kind, seed) {
  R3.spot(x, z, .9 * s, .24, y + .02);
  if (kind === 'cactus') {
    const green = (i, k) => k % 2 ? '#3f9150' : '#57ab5e';
    R3.tube([[x, y, z, .27 * s], [x, y + 1.3 * s, z, .3 * s], [x, y + 2.3 * s, z, .24 * s], [x, y + 2.55 * s, z, .06 * s]], green, { sides: 8 });
    for (const side of hash2(seed, 2) > .3 ? [-1, 1] : [1]) { const h = (.8 + hash2(seed, side + 4) * .5) * s; R3.tube([[x, y + h, z, .17 * s], [x + side * .6 * s, y + h + .08 * s, z, .18 * s], [x + side * .7 * s, y + h + .8 * s, z, .15 * s], [x + side * .7 * s, y + h + .95 * s, z, .03]], green, { sides: 7 }); }
    R3.ball(x, y + 2.6 * s, z, .11 * s, '#ff6a9a', { flat: true });
    return;
  }
  const lean = (hash2(seed, 1) - .5) * .5 * s;
  if (kind === 'pine') {
    R3.tube([[x, y, z, .2 * s], [x, y + 1.1 * s, z, .14 * s]], '#5a3a26', { sides: 6, caps: false });
    for (let i = 0; i < 3; i++) R3.tube([[x, y + (.8 + i * .75) * s, z, (1.15 - i * .28) * s], [x + lean * i * .2, y + (1.9 + i * .75) * s, z, .03]], (a, k) => ['#1f5a38', '#27683f', '#2f7a47'][(k + i) % 3], { sides: 8 });
    return;
  }
  const trunk = kind === 'acacia' ? 2.3 : 1.5;
  R3.tube([[x, y, z, .2 * s], [x + lean, y + trunk * .6 * s, z, .14 * s], [x + lean * 1.4, y + trunk * s, z, .1 * s]], '#6e4628', { sides: 6, caps: false });
  if (kind === 'acacia') { for (const [dx, dy, r] of [[0, 0, 1.3], [-.9, -.25, .7], [.95, -.15, .8]]) R3.lump(x + lean + dx * s, y + (trunk + dy) * s, z, r * s, seed + r * 10, dy ? '#6f9230' : '#86aa38', .32); return; }
  const [a, b] = kind === 'blossom' ? ['#f284b0', '#ffabc8'] : hash2(seed, 6) > .5 ? ['#3f9a46', '#58b54c'] : ['#2f8a50', '#43a35c'];
  R3.lump(x + lean, y + 1.25 * s, z, .9 * s, seed, a, .95); R3.lump(x + lean + .55 * s, y + 1.15 * s, z - .2, .55 * s, seed + 3, b); R3.lump(x + lean - .45 * s, y + 1.85 * s, z - .1, .6 * s, seed + 5, b);
}
function tuft3(x, y, z, c, s) { for (const [dx, h] of [[-.18, .4], [0, .62], [.2, .36]]) R3.face([[x + dx * s - .06, y, z], [x + dx * s * 1.7, y + h * s, z], [x + dx * s + .06, y, z]], c); }
function cloud3(x, y, z, s, c) { for (const [dx, dy, r] of [[-1.3, 0, 1], [0, .4, 1.4], [1.4, 0, 1.1], [.5, -.15, 1]]) R3.ball(x + dx * s, y + dy * s, z + dx * .1, r * s, c || '#ffffff', { tall: .72, alpha: .93 }); }
