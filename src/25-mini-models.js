/* =====================================================================
   25a  MINIGAME MODELS
   Every creature and prop, built from smooth skins and rounded lumps.
   ===================================================================== */
function hexShade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => clamp(Math.round(v + amt), 0, 255).toString(16).padStart(2, '0')).join('');
}
/* a small dark eye with one glint; only for creatures that face the camera */
const eye3 = (x, y, z, r) => { R3.ball(x, y, z, r * .82, '#1c1210', { flat: true, bias: -.6 }); R3.ball(x - r * .24, y + r * .26, z - r * .6, r * .2, '#f4efe4', { flat: true, bias: -.7 }); };

const mixHex = (a, b, u) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) + ((q >> s & 255) - (p >> s & 255)) * u).toString(16).padStart(2, '0')).join(''); };
/* countershading, as on a real animal: dark along the spine, pale underneath, blended round the sides */
const coatPaint = (sides, back, flank, belly) => {
  const row = [];
  for (let k = 0; k < sides; k++) { const up = -Math.cos((k + .5) / sides * TAU); row.push(up > 0 ? mixHex(flank, back, up) : mixHex(flank, belly, clamp(-up * 1.5 - .25, 0, 1))); }
  return (i, k) => row[k % sides];
};
const skinOpt = (sides, more) => Object.assign({ sides, smooth: 3, caps: false }, more);

/* a cheetah at full gallop, facing away (+z). air: 0 running, 1 leaping. duck flattens it */
function cheetahModel(x, y, z, run, o) {
  o = o || {};
  const duck = o.duck ? .58 : 1, coat = o.gold ? '#ffd84a' : '#e2a23c', back = o.gold ? '#f4c02c' : '#c98828', belly = '#f6e6c4', spot = '#3c230e';
  const flex = o.air ? .7 : Math.sin(run), bob = o.air ? 0 : Math.cos(run * 2) * .045;
  const by = y + (1.0 + bob + Math.max(0, flex) * .07) * duck, st = flex * .14;          // the spine arches and stretches
  const body = [[x, by + .02, z - 1.02 - st, .13, .14], [x, by + .04, z - .82 - st, .34, .34], [x, by - .02 + flex * .05, z - .45 - st * .5, .34, .36],
    [x, by - .03 + Math.max(0, flex) * .09, z - .05, .28, .3], [x, by - .04, z + .4 + st * .5, .35, .44], [x, by + .06, z + .74 + st, .32, .38], [x, by + .16, z + .92 + st, .2, .22]];
  R3.tube(body, coatPaint(14, back, coat, belly), skinOpt(14, { caps: true }));
  const scatter = (nodes, n, seed, size) => {                     // spots lie on the skin, on whichever side you can see
    for (let j = 0; j < n; j++) {
      const u = hash2(j, seed) * (nodes.length - 1.001), i = Math.floor(u), f = u - i, a = -.35 + hash2(j, seed + 1) * 3.85;
      const at = k => nodes[i][k] + (nodes[i + 1][k] - nodes[i][k]) * f, c = Math.cos(a), d = Math.sin(a);
      R3.dot([at(0) + c * at(3), at(1) + d * at(4), at(2)], [c, d, 0], size * (.7 + hash2(j, seed + 2) * .7), spot);
    }
  };
  scatter(body.slice(1, 6), 70, 91, .032);
  const hy = by + .34 * duck, hz = z + 1.34 + st;
  R3.tube([[x, by + .08, z + .72 + st, .24, .26], [x, by + .2 * duck, z + 1.02 + st, .17, .19], [x, hy - .02, hz - .1, .17, .17]], coatPaint(12, back, coat, belly), skinOpt(12));
  R3.tube([[x, hy, hz - .2, .14, .14], [x, hy + .02, hz - .02, .25, .22], [x, hy - .01, hz + .16, .21, .18], [x, hy - .06, hz + .3, .11, .1], [x, hy - .07, hz + .42, .06, .06]], coatPaint(12, coat, coat, belly), skinOpt(12, { caps: true }));
  for (const s of [-1, 1]) {
    R3.tube([[x + s * .13, hy + .14, hz - .03, .085, .055], [x + s * .18, hy + .25, hz - .05, .07, .04], [x + s * .2, hy + .31, hz - .06, .02, .015]], coat, skinOpt(8));
    R3.dot([x + s * .18, hy + .23, hz - .1], [0, 0, -1], .048, spot);           // the black backs of the ears
  }
  // rotary gallop: each paw lands in turn. [side, front, phase]
  for (const [s, front, ph] of [[-1, 0, 0], [1, 0, .8], [1, 1, 3.0], [-1, 1, 3.8]]) {
    const p = run + ph, reach = o.air ? (front ? .72 : -.78) : Math.sin(p) * (front ? .55 : .6), lift = o.air ? .4 : Math.max(0, Math.cos(p)) * .38;
    const top = [x + s * .22, by - .02, z + (front ? .56 + st : -.7 - st)];
    const paw = [x + s * .25, y + .08 + lift * duck, top[2] + reach + (front ? .06 : -.02)];
    const mid = front ? [x + s * .25, (top[1] + paw[1]) / 2 + .02, (top[2] + paw[2]) / 2 - .09 - lift * .1] : [x + s * .28, top[1] - (top[1] - paw[1]) * .36, (top[2] + paw[2]) / 2 + .2];
    const hock = front ? [x + s * .25, paw[1] + .2, paw[2] - .05] : [x + s * .26, paw[1] + (top[1] - paw[1]) * .28, paw[2] - .2];
    const leg = [[...top, front ? .13 : .2, front ? .18 : .28], [...mid, front ? .085 : .12, front ? .1 : .16], [...hock, .058, .064], [...paw, .055, .06]];
    R3.tube(leg, coatPaint(10, coat, coat, belly), skinOpt(10));
    if (!front) scatter(leg.slice(0, 2), 9, 37 + s, .026);
    R3.egg(paw[0], paw[1] - .02, paw[2] + .06, .085, .055, .12, coat, { smooth: true, sides: 9 });
  }
  const wag = Math.sin(run * .5) * .24;
  const tail = [[x, by + .1, z - .96 - st, .11, .11], [x + wag * .2, by + .06, z - 1.36 - st, .072, .072], [x + wag * .55, by + .08 + flex * .1, z - 1.74 - st, .068, .068], [x + wag, by + .3 + flex * .16, z - 2.02 - st, .072, .072], [x + wag * 1.25, by + .54 + flex * .18, z - 2.14 - st, .05, .05]];
  R3.tube(tail, (i) => i === 3 ? '#f8ecd0' : i === 2 ? spot : coat, skinOpt(10, { caps: true }));
  scatter(tail.slice(0, 3), 10, 53, .03);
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
  const skin = coatPaint(12, mixHex(back, '#20242c', .28), back, belly);
  R3.tube([pt(-.68, .03, .04), pt(-.52, .13, .17), pt(-.18, .21, .3, wag * .1), pt(.22, .17, .26, wag * .3), pt(.55, .07, .11, wag * .7), pt(.68, .035, .08, wag)],
    (i, k) => (i === 2 || i === 3) && (k === 4 || k === 7) && hash2(i, k) > .4 ? fin : skin(i, k), skinOpt(12, { caps: true }));
  const tx = x + wag, ty = y - .68 * p, tz = z + .66;
  R3.face([[tx, ty, tz], [tx + wag * .8, ty + .34, tz + .34], [tx + wag * .5, ty + .02, tz + .2]], fin);
  R3.face([[tx, ty, tz], [tx + wag * .5, ty + .02, tz + .2], [tx + wag * .8, ty - .3, tz + .34]], fin, { k: .8 });
  R3.face([[x, y + .29, z - .14], [x + wag * .3, y + .55, z + .2], [x + wag * .2, y + .24, z + .3]], fin);
  for (const s of [-1, 1]) { R3.face([[x + s * .2, y - .08, z - .25], [x + s * .46, y - .22, z + .04], [x + s * .2, y - .14, z]], fin); eye3(x + s * .12, y + .06, z - .52, .05); }
}

function bearModel(x, t, swipe, frenzy) {
  const fur = frenzy ? '#a86230' : '#7c4e2c', top = mixHex(fur, '#2a1608', .28), low = mixHex(fur, '#c49a68', .2), dark = mixHex(fur, '#1c0e06', .34), tan = '#c29465';
  const breathe = Math.sin(t * 2.4) * .025, sway = Math.sin(t * 1.3) * .06, sw = swipe > 0 ? Math.sin((1 - swipe) * Math.PI) : 0;
  const cx = x + sway, coat = coatPaint(16, top, fur, low), limb = coatPaint(12, fur, fur, low);
  // broad rump, waist, then heavy shoulders
  R3.tube([[x, .2, -1.02, .2, .2], [x, .34, -.82, .76, .56], [x, .5, -.42, .86, .68], [cx, .72 + breathe, -.02, .74, .66], [cx, 1.02 + breathe, .3, .8, .7], [cx, 1.2 + breathe, .62, .5, .5], [cx, 1.3, .84, .3, .3]], coat, skinOpt(16, { caps: true }));
  const hx = cx + sway * .8 + sw * .06, hy = 1.82 + breathe, hz = 1.04;
  R3.tube([[hx, hy - .1, hz - .34, .3, .3], [hx, hy + .03, hz - .08, .43, .4], [hx, hy, hz + .18, .36, .32], [hx, hy - .1, hz + .4, .2, .18], [hx, hy - .12, hz + .6, .13, .12]], (i, k) => i >= 3 ? tan : coat(i, k), skinOpt(14, { caps: true }));
  R3.dot([hx, hy - .06, hz + .62], [0, .4, 1], .075, '#20100a');
  for (const s of [-1, 1]) {
    R3.egg(hx + s * .32, hy + .37, hz - .14, .15, .16, .08, dark, { smooth: true, sides: 10 });
    R3.egg(hx + s * .31, hy + .36, hz - .2, .075, .08, .04, tan, { smooth: true, sides: 8 });
    const lift = sw * (frenzy || s > 0 ? 1.15 : .9);
    const shoulder = [cx + s * .5, 1.02 + breathe, .34], elbow = [x + s * (1.3 - sw * .3), .46 + lift * .8, .52 + sw * .6], paw = [x + s * (1.26 - sw * .95), .1 + lift * 1.35, 1.16 + sw * 1.3];
    R3.tube([[...shoulder, .34, .36], [...elbow, .24, .24], [...paw, .17, .15]], limb, skinOpt(12));
    R3.egg(paw[0], paw[1] - .02, paw[2] + .1, .23, .15, .27, dark, { smooth: true, sides: 10 });
    for (let c = -1; c <= 1; c++) R3.tube([[paw[0] + c * .1, paw[1] - .04, paw[2] + .32, .026, .026], [paw[0] + c * .12, paw[1] - .12, paw[2] + .44, .005, .005]], '#d9ccae', { sides: 4, caps: false });
    R3.tube([[x + s * .52, .42, -.66, .34, .4], [x + s * .68, .1, -.42, .26, .24], [x + s * .7, -.1, -.1, .18, .14]], limb, skinOpt(12));   // haunches
  }
  R3.egg(x, .5, -1.04, .16, .16, .14, fur, { smooth: true, sides: 10 });
}

/* a penguin on its belly, seen from behind: black back, white showing along the flanks */
function penguinModel(x, y, z, lean, t, air, spin) {
  const flip = spin || 0, c = Math.cos(flip), s0 = Math.sin(flip), turn = (dy, dz) => [y + .2 + (dy - .2) * c + dz * s0, z + dz * c - (dy - .2) * s0];
  const roll = air ? 0 : Math.sin(t * 7) * .035;
  const pt = (dy, dz, rx, ry, dx) => { const [a, b] = turn(dy, dz); return [x + (dx || 0), a, b, rx, ry]; };
  const skin = coatPaint(16, '#151c34', '#2a3558', '#f7f5ee'), white = (i, k) => k <= 2 || k >= 13 ? '#f7f5ee' : skin(i, k);
  R3.tube([pt(.08, -.96, .05, .04), pt(.13, -.7, .3, .24), pt(.22, -.28, .52, .43), pt(.25, .14, .54, .46, roll), pt(.27, .5, .4, .38, roll + lean * .3), pt(.34, .76, .24, .24, lean * .6), pt(.42, .92, .25, .24, lean), pt(.42, 1.12, .19, .18, lean), pt(.4, 1.24, .1, .09, lean)],
    (i, k) => i >= 5 ? (i === 5 && (k === 4 || k === 11) ? '#f2b72e' : skin(i, k === 0 || k === 15 ? 3 : k)) : white(i, k), skinOpt(16, { caps: true }));
  const [hy, hz] = turn(.4, 1.2);
  R3.tube([[x + lean, hy, hz, .085, .06], [x + lean, hy - .04, hz + .2, .045, .03], [x + lean, hy - .07, hz + .34, .008, .008]], '#e8862a', skinOpt(8));
  for (const s of [-1, 1]) {                                       // flippers sweep back, and spread in the air
    const beat = air ? Math.sin(t * 18) * .08 : Math.sin(t * 8 + (s > 0 ? 0 : .8)) * .05;
    const [ey, ez] = turn(.22 + (air ? .18 : 0) + beat + s * lean * .4, -.06), [ty, tz] = turn(.14 + (air ? .34 : 0) + beat * 2 + s * lean * .8, -.5);
    R3.tube([pt(.3, .34, .08, .13, s * .42), [x + s * (air ? .9 : .76), ey, ez, .035, .15], [x + s * (air ? 1.32 : .98), ty, tz, .012, .04]], coatPaint(10, '#141a30', '#222c4a', '#e8e6de'), skinOpt(10));
    const [ly, lz] = turn(.02, -.98 + Math.sin(t * 9 + s) * .05);
    R3.egg(x + s * .2, ly, lz, .11, .045, .2, '#e8862a', { smooth: true, sides: 9 });
    for (let k = -1; k <= 1; k++) R3.tube([[x + s * .2 + k * .06, ly, lz - .14, .03, .02], [x + s * .2 + k * .11, ly - .01, lz - .3, .008, .008]], '#d8741e', { sides: 4, caps: false });
  }
  R3.tube([pt(.1, -.86, .14, .05), pt(.08, -1.18, .02, .015)], '#141a30', skinOpt(8));
}

/* a bluebird from behind. it beats its wings in bursts and glides between them */
function birdModel(x, y, z, t, bank, gold) {
  const blue = gold ? '#ffcf3a' : '#4a9ae0', deep = gold ? '#c98a12' : '#2e68a4', edge = gold ? '#8a5c0a' : '#213f66', rust = gold ? '#fff2b0' : '#d8854a';
  const burst = clamp(Math.sin(t * 1.9) * 2 + .9, 0, 1), flap = Math.sin(t * 16) * burst + (1 - burst) * .22, late = Math.sin(t * 16 - .9) * burst + (1 - burst) * .1;
  const skin = coatPaint(14, deep, blue, rust);
  R3.tube([[x, y + .02, z - .52, .07, .06], [x, y, z - .28, .17, .18], [x, y + .01, z + .06, .25, .27], [x, y + .08, z + .34, .2, .21], [x, y + .17, z + .52, .17, .16], [x, y + .18, z + .7, .12, .11], [x, y + .17, z + .8, .05, .05]], skin, skinOpt(14, { caps: true }));
  R3.tube([[x, y + .17, z + .8, .045, .035], [x, y + .15, z + .98, .006, .006]], '#3a3438', { sides: 6, caps: false });
  for (const s of [-1, 1]) {
    const roll = s * bank;
    // shoulder, wrist and tip: the outer wing follows the inner a beat behind
    const P = (span, lead, chord, h) => [[x + s * span, y + h + span * .13 + .012, z + lead], [x + s * span, y + h + span * .13 - chord * .42, z + lead - chord * 1.4]];
    const spine = [P(.14, .34, .52, .1), P(.5, .34, .54, .1 + flap * .2 - roll * .25), P(.86, .3, .5, .1 + flap * .36 - roll * .5),
      P(1.22, .14, .4, .09 + flap * .36 + late * .2 - roll * .72), P(1.54, -.06, .28, .06 + flap * .36 + late * .36 - roll * .9), P(1.8, -.34, .1, .04 + flap * .36 + late * .46 - roll)];
    const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    for (let i = 0; i < spine.length - 1; i++) {
      const [f0, r0] = spine[i], [f1, r1] = spine[i + 1];
      R3.face([f0, f1, lerp(f1, r1, .38), lerp(f0, r0, .38)], mixHex(blue, deep, i * .12), { k: 1.14 });          // coverts
      R3.face([lerp(f0, r0, .38), lerp(f1, r1, .38), r1, r0], mixHex(deep, edge, i * .18), { k: 1.04 });          // flight feathers
      const tip = lerp(r0, r1, .75); tip[2] -= .1 + i * .012;
      R3.face([r0, r1, tip], edge);
    }
  }
  for (let f = -3; f <= 3; f++) {                                   // a fanned tail
    const spread = f * (.07 + Math.abs(bank) * .03);
    R3.face([[x + f * .022, y + .02, z - .44], [x + spread - .05, y + .03 - Math.abs(f) * .006, z - 1.0 + Math.abs(f) * .045], [x + spread + .05, y + .03 - Math.abs(f) * .006, z - 1.0 + Math.abs(f) * .045]], Math.abs(f) % 2 ? deep : edge);
  }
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
