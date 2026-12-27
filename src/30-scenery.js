/* =====================================================================
   SCENERY  -  a sky of its own for every level, air between the layers,
   and landmarks painted with light and shade instead of flat shapes.
   Everything heavy is painted once and kept, so a frame only copies it.
   ===================================================================== */

/* sky: colours from top to horizon.  day: no stars, a sun.  orb: where the light is.  wash: colour laid over the far, middle and near hills */
const LIGHTS = [
  [ { sky: ['#4a93ea', '#9fd8ff', '#e6f4ff', '#fff0cf'], day: 1 },
    { sky: ['#3a9be0', '#8fdcf0', '#f4f4c8', '#ffe89a'], day: 1, orb: [.62, 40, 18], balloons: 1 },
    { sky: ['#6f8ccc', '#c4c6dc', '#ffdcaa', '#ffbd78'], day: 1, orb: [.8, 74, 22], wash: ['#e8a860', .16] },
    { sky: ['#1f5fd0', '#5fa8f5', '#c3e4ff', '#eef8ff'], day: 1, orb: [.3, 40, 16] },
    { sky: ['#64839c', '#93aebc', '#bfd0d2', '#dbe2d6'], day: 1, orb: [.7, 40, 0], wash: ['#7f9ca8', .24] },
    { sky: ['#5f66c4', '#bb8ccc', '#ffb4a0', '#ffdca6'], day: 1, orb: [.66, 118, 28], wash: ['#e89ab0', .18], balloons: 1 }, null ],
  [ { sky: ['#5aa0d8', '#bfd8d0', '#ffe0a0', '#ffc870'], day: 1, orb: [.68, 112, 36], wash: ['#d88a4a', .26] },
    { sky: ['#3f9fd8', '#a5dce0', '#f0f0c0', '#ffe6a0'], day: 1, orb: [.35, 44, 19], wash: ['#b8a850', .30] },
    { sky: ['#c98a4a', '#e8b26a', '#ffd796', '#ffe9b8'], day: 1, orb: [.6, 84, 30], wash: ['#c8783a', .30] },
    { sky: ['#2f8fe0', '#8fd0f0', '#ffeebc', '#ffdc98'], day: 1, orb: [.78, 40, 18], wash: ['#e0a050', .36] },
    { sky: ['#5a3a80', '#c0607c', '#ff9a62', '#ffd070'], orb: [.7, 122, 42] },
    { sky: ['#46527a', '#7c7c96', '#bd9890', '#e8bc90'], orb: [.7, 60, 0], wash: ['#5c5a78', .26] },
    { sky: ['#5a2452', '#b84048', '#f67a3c', '#ffc858'], orb: [.5, 126, 46] } ],
  [ { sky: ['#78b4ac', '#b0d6ba', '#e0eecc', '#fff4d0'], day: 1, orb: [.7, 56, 22], wash: ['#6aa890', .34] },
    { sky: ['#4f9f7a', '#9ccf8a', '#d8ee9c', '#fff6b8'], day: 1, orb: [.62, 48, 20], wash: ['#4f9a54', .34] },
    { sky: ['#33285c', '#75508c', '#c88298', '#ffcaa0'], wash: ['#5a3f78', .30] }, null,
    { sky: ['#5f9a8a', '#c0cc80', '#ffe08a', '#ffd070'], day: 1, orb: [.74, 70, 24], wash: ['#7a9440', .32] },
    { sky: ['#6a5236', '#a88048', '#e0b466', '#f6d894'], day: 1, orb: [.7, 64, 22], wash: ['#8a5a30', .34] },
    { sky: ['#0c2a40', '#1c6a70', '#58b09a', '#ffd89a'] } ],
  [ { sky: ['#3f8fe0', '#8fcaf5', '#d4efff', '#f4fcff'], day: 1, orb: [.76, 46, 17] },
    { sky: ['#6a9cd0', '#a8cbe8', '#dbeaf5', '#ffffff'], day: 1, orb: [.3, 52, 16] },
    { sky: ['#2a90b8', '#74cfd8', '#c4f2ee', '#f0fffa'], day: 1, orb: [.7, 44, 17], wash: ['#4ab4c0', .22] },
    { sky: ['#0b1140', '#2c3a88', '#6a8ad0', '#c8f0f0'], aurora: 1, wash: ['#5a4ab0', .16] },
    { sky: ['#8fa4bc', '#b8c8d8', '#dde6ee', '#f4f7fa'], day: 1, orb: [.7, 48, 0], wash: ['#dfe8f0', .3] },
    { sky: ['#14306c', '#2f6aa8', '#7ab8d8', '#d0f0f4'], orb: [.78, 46, 15] },
    { sky: ['#5a58b8', '#b490d8', '#ffc4dc', '#fff0e4'], orb: [.24, 60, 20], wash: ['#c890d0', .18], aurora: 1 } ],
  [ { sky: ['#3a9ce0', '#9adcf0', '#ffeec0', '#ffd58a'], day: 1, orb: [.7, 44, 19], wash: ['#f0b060', .32] },
    { sky: ['#2aa0c8', '#a0e4e0', '#fff2cc', '#ffe0a0'], day: 1, orb: [.34, 42, 18], wash: ['#f0c080', .36] }, null,
    { sky: ['#4a2f78', '#b05084', '#ff8a5e', '#ffd080'], orb: [.62, 118, 40] },
    { sky: ['#3a2a78', '#8a54a8', '#e888a0', '#ffc8a0'], orb: [.75, 64, 20] },
    { sky: ['#d09a50', '#ecc078', '#ffe0a0', '#fff0c8'], day: 1, orb: [.56, 60, 30], wash: ['#d8a458', .34] }, null ]
];

/* ---------- brushes ---------- */
const GREENS = ['#24583a', '#357a42', '#5a9f4a', '#94cc62'];

/* a crown of leaves: dark mass, lit clumps toward the sun, loose leaves at the edge */
function foliage(g, x, y, rx, ry, c, seed) {
  const blob = (n, cx, cy, sx, sy, r, col, k) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + hash2(seed + k, i), d = .55 + hash2(i, seed + k) * .5; disc(g, x + cx * rx + Math.cos(a) * rx * sx * d, y + cy * ry + Math.sin(a) * ry * sy * d, rx * r * (.8 + hash2(seed, i + k) * .5), ry * r * (.8 + hash2(seed, i + k) * .5), col); } };
  disc(g, x, y, rx * .8, ry * .8, c[0]);
  blob(13, 0, .06, .78, .74, .30, c[0], 1);
  disc(g, x - rx * .06, y - ry * .12, rx * .68, ry * .64, c[1]);
  blob(11, -.06, -.12, .66, .6, .22, c[1], 2);
  blob(9, -.2, -.32, .5, .4, .19, c[2], 3);
  blob(6, -.28, -.46, .34, .24, .12, c[3], 4);
  for (let i = 0; i < 26; i++) {
    const a = hash2(seed, i + 40) * TAU, d = Math.sqrt(hash2(i, seed + 41)) * .95, px = Math.cos(a) * d, py = Math.sin(a) * d, lit = -px - py * 1.5;
    disc(g, x + px * rx, y + py * ry, rx * .045 + .6, rx * .03 + .5, lit > .5 ? c[3] : lit > -.2 ? c[2] : c[0], a);
  }
}

function trunk(g, x, y, w, h, c, lean) {                 // flared at the foot, lit on one side
  lean = lean || 0;
  g.fillStyle = c[0]; g.beginPath(); g.moveTo(x - w * 1.5, y); g.quadraticCurveTo(x - w * .6, y - h * .15, x - w * .5 + lean, y - h); g.lineTo(x + w * .5 + lean, y - h); g.quadraticCurveTo(x + w * .6, y - h * .15, x + w * 1.6, y); g.closePath(); g.fill();
  g.fillStyle = c[1]; g.beginPath(); g.moveTo(x - w * 1.5, y); g.quadraticCurveTo(x - w * .6, y - h * .15, x - w * .5 + lean, y - h); g.lineTo(x - w * .12 + lean, y - h); g.quadraticCurveTo(x - w * .2, y - h * .15, x - w * .6, y); g.closePath(); g.fill();
  g.strokeStyle = c[0]; g.lineWidth = Math.max(.6, w * .09);
  for (let i = 0; i < 4; i++) { const yy = y - h * (.2 + i * .19); g.beginPath(); g.moveTo(x - w * .3 + lean * .5, yy); g.lineTo(x - w * .18 + lean * .5, yy - h * .1); g.stroke(); }
}

/* a mountain with facets, gullies and a ragged cap of snow */
function peak(g, x, base, w, h, lit, shade, snow) {
  const q = Math.round(Math.abs(x + w * 7)), n = i => hash2(q, i) - .5;
  const L = [[-1, 0], [-.74, .26 + n(1) * .08], [-.6, .3], [-.42, .62 + n(2) * .08], [-.3, .64], [-.14, .87], [0, 1]], R = [[.12, .84], [.26, .72 + n(3) * .08], [.36, .68], [.56, .4 + n(4) * .1], [.72, .33], [1, 0]];
  const at = ([a, b]) => [x + a * w, base - b * h];
  poly(g, L.concat(R).map(at), lit);
  poly(g, [[0, 1], ...R, [.24, 0], [.3, .2], [.12, .38], [.17, .55], [.03, .72]].map(at), shade);
  g.globalAlpha = .45;
  poly(g, [[-.42, .62], [-.3, .64], [-.34, .4], [-.5, .12], [-.56, 0], [-.7, 0], [-.52, .3]].map(at), shade);
  poly(g, [[-.16, .6], [-.08, .42], [-.18, .16], [-.12, 0], [-.3, 0], [-.27, .3]].map(at), shade);
  g.globalAlpha = 1;
  if (!snow) return;
  poly(g, [[-.33, .635], [-.14, .87], [0, 1], [.12, .84], [.26, .72 + n(3) * .08], [.2, .62], [.15, .7], [.08, .56], [.02, .69], [-.07, .5], [-.12, .66], [-.2, .53], [-.25, .66]].map(at), snow);
  g.globalAlpha = .5; poly(g, [[0, 1], [.12, .84], [.26, .72 + n(3) * .08], [.2, .62], [.15, .7], [.08, .56], [.03, .72]].map(at), shade); g.globalAlpha = 1;
}

function leafTree(g, x, y, s, bark, dark, mid, light) {
  trunk(g, x, y + 2 * s, 3.2 * s, 20 * s, [bark, shadeHex(bark, 26)]);
  foliage(g, x, y - 25 * s, 19 * s, 16 * s, [shadeHex(dark, -14), dark, mid, light], Math.round(Math.abs(x) % 97));
}

function pine(g, x, y, h, color, lit) {
  const tiers = 6, edge = lit || shadeHex(color, 14);
  g.fillStyle = shadeHex(color, -14); g.fillRect(x - h * .025, y - h * .2, h * .05, h * .25);
  for (let i = 0; i < tiers; i++) {
    const w = h * (.29 - i * .04), by = y - h * .1 - i * h * .135, top = by - h * .26, drop = h * .035;
    poly(g, [[x - w, by + drop], [x - w * .55, by - h * .06], [x, top], [x + w * .55, by - h * .06], [x + w, by + drop], [x + w * .5, by - drop * .2], [x + w * .2, by + drop * .8], [x - w * .15, by], [x - w * .5, by + drop * .8]], color);
    poly(g, [[x - w, by + drop], [x - w * .55, by - h * .06], [x, top], [x - w * .12, by - h * .08], [x - w * .5, by - drop * .6]], edge);
  }
}

function acacia(g, x, y, s, color) {
  g.strokeStyle = color; g.lineCap = 'round';
  for (const [w, pts] of [[4.4, [0, 0, 3, -22, -2, -32]], [2.6, [0, -24, -8, -38, -22, -46]], [2.6, [0, -26, 9, -38, 20, -47]], [1.8, [-2, -30, -2, -42, 3, -52]], [1.4, [10, -38, 20, -40, 32, -47]]]) { g.lineWidth = w * s; g.beginPath(); g.moveTo(x + pts[0] * s, y + pts[1] * s); g.quadraticCurveTo(x + pts[2] * s, y + pts[3] * s, x + pts[4] * s, y + pts[5] * s); g.stroke(); }
  const top = shadeHex(color, 22);
  for (const [dx, dy, r] of [[-20, -47, 22], [18, -49, 27], [0, -55, 22]]) {
    for (let k = 0; k < 7; k++) disc(g, x + (dx + (k - 3) * r * .27) * s, y + (dy + Math.abs(k - 3) * .8) * s, r * .3 * s, (4.6 - Math.abs(k - 3) * .5) * s, color);
    for (let k = 0; k < 5; k++) disc(g, x + (dx - 3 + (k - 2) * r * .27) * s, y + (dy - 2.6 + Math.abs(k - 2) * .7) * s, r * .2 * s, 2 * s, top);
  }
}

/* ---------- clouds with a lit side, a belly and a flat foot ---------- */
function paintCloud(seed, flat, lit, shade) {
  const c = document.createElement('canvas'), w = 300, h = 140, R = 3; c.width = w * R; c.height = h * R;
  const g = c.getContext('2d'); g.scale(R, R);
  const puffs = [], n = flat ? 11 : 15;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), up = Math.sin(k * Math.PI), a = hash2(seed, i), b = hash2(i, seed + 9);
    puffs.push(flat ? [34 + k * 232, 78 + (a - .5) * 20, 26 + b * 26, 5 + up * 8] : [44 + k * 212, 104 - up * (22 + a * 50), 15 + up * (13 + b * 13), 13 + up * (12 + b * 12)]);
  }
  for (const [x, y, rx, ry] of puffs) disc(g, x, y, rx, ry, '#fff');
  if (!flat) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(34, 88, 232, 28, 14); g.fill(); }
  g.globalCompositeOperation = 'source-atop';
  const v = g.createLinearGradient(0, flat ? 60 : 24, 0, flat ? 96 : 118); v.addColorStop(0, lit); v.addColorStop(.5, lit); v.addColorStop(1, shade);
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (!flat) for (const [x, y, rx, ry] of puffs.slice().sort((p, q) => p[1] - q[1])) {      // every puff rounds off on its own
    const r = g.createRadialGradient(x - rx * .35, y - ry * .45, rx * .1, x, y, rx * 1.05);
    r.addColorStop(0, hexA(lit, .9)); r.addColorStop(.55, hexA(lit, .35)); r.addColorStop(1, hexA(lit, 0));
    g.fillStyle = r; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  const f = g.createLinearGradient(0, flat ? 78 : 88, 0, flat ? 100 : 115); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)');      // the foot melts into the sky instead of ending in a line
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  return c;
}

/* ---------- landmarks, painted once each and lit from the upper left ---------- */
const BARK = ['#4a3020', '#7a5236'];
const NEW_MARKS = {
  blossoms: (g, i) => {
    trunk(g, 0, 0, 7, 74, ['#5a3430', '#8a5648'], 4 - i % 3 * 4); g.strokeStyle = '#5a3430'; g.lineWidth = 5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(d * 10, -66, d * 26, -74); g.stroke(); }
    const c = ['#d9749f', '#f29fc2', '#ffc6dc', '#fff0f6'];
    foliage(g, 27, -76, 26, 20, c, i + 5); foliage(g, -27, -80, 28, 22, c, i + 9); foliage(g, 2, -98, 34, 26, c, i + 2);
    for (let k = 0; k < 16; k++) disc(g, -46 + hash2(i, k) * 92, -4 + hash2(k, i) * 4, 2.2, 1, '#ffc6dc');
  },
  flowerhills: (g, i) => {                              // a stand of tall sunflowers behind a rail fence
    const bloom = (x, h, s, lean) => {
      g.strokeStyle = '#3f7a34'; g.lineWidth = 3.4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + lean * .2, -h * .6, x + lean, -h); g.stroke(); g.strokeStyle = '#6cab4a'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 1, 0); g.quadraticCurveTo(x + lean * .2 - 1, -h * .6, x + lean - 1, -h); g.stroke();
      for (const [k, d] of [[.28, -1], [.42, 1], [.58, -1]]) { const px = x + lean * k * k, py = -h * k; disc(g, px + d * 7 * s, py - 2, 8 * s, 3.4 * s, '#3f8a3a', d * -.45); disc(g, px + d * 6.4 * s, py - 3, 6 * s, 1.8 * s, '#74b850', d * -.45); }
      const cx = x + lean, cy = -h; for (const [n, r, c, o] of [[14, 12.5, '#d98a14', 0], [14, 11.4, '#ffc62e', .22], [10, 8.6, '#ffe06a', .1]]) for (let k = 0; k < n; k++) { const a = k / n * TAU + o; disc(g, cx + Math.cos(a) * r * s * .72, cy + Math.sin(a) * r * s * .72, r * s * .42, 2.5 * s, c, a); }
      disc(g, cx, cy, 6.4 * s, 6.4 * s, '#5a3214'); disc(g, cx - 1.2 * s, cy - 1.2 * s, 4.6 * s, 4.6 * s, '#7d4a20'); for (let k = 0; k < 9; k++) disc(g, cx + Math.cos(k * 2.4) * k * .5 * s, cy + Math.sin(k * 2.4) * k * .5 * s, .8 * s, .8 * s, '#c98a3c');
    };
    for (const [dx, h, s] of [[-60, 52, .8], [58, 48, .78], [-34, 78, 1], [30, 72, .95], [-2, 92 + i % 3 * 8, 1.12]]) bloom(dx + hash2(i, dx + 70) * 8, h + hash2(dx + 70, i) * 8, s, (hash2(i, dx + 71) - .5) * 14);
    for (const y of [-22, -11]) { g.fillStyle = '#a57a4a'; g.fillRect(-76, y, 152, 3.4); g.fillStyle = '#d0a670'; g.fillRect(-76, y, 152, 1.1); } for (let x = -70; x <= 70; x += 28) { g.fillStyle = '#8a6238'; g.fillRect(x, -28, 5, 28); g.fillStyle = '#c4975e'; g.fillRect(x, -28, 1.7, 28); }
  },
  oaks: (g, i) => {
    trunk(g, 0, 0, 14, 100, ['#432814', '#74491f']); g.strokeStyle = '#432814'; g.lineCap = 'round';
    for (const [dx, dy, w] of [[-40, -98, 9], [42, -94, 8], [-16, -120, 7], [18, -122, 6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(dx * .3, -80, dx, dy); g.stroke(); }
    const c = i % 3 === 0 ? ['#8a3c16', '#c65f1c', '#ec8f32', '#ffc766'] : i % 3 === 1 ? ['#8a6414', '#c08f1e', '#e6ba3e', '#ffe58a'] : ['#7c2a1c', '#b1452a', '#dd7040', '#ffb27a'];
    foliage(g, 44, -100, 34, 25, c, i + 3); foliage(g, -44, -104, 36, 27, c, i + 8); foliage(g, 0, -128, 44, 31, c, i + 1);
    disc(g, 1, -44, 6, 8, '#1f1006'); disc(g, 0, -44, 4.4, 6.4, '#0e0703');
    for (let k = 0; k < 14; k++) disc(g, -50 + hash2(i, k) * 100, -2, 3, 1.2, c[1 + k % 3]);
  },
  crags: (g, i) => {
    peak(g, -46, 0, 78, 98 + i % 3 * 10, '#7e8ab4', '#56608c', null); peak(g, 66, 0, 74, 104, '#7a86b0', '#525c88', '#e6ecff'); peak(g, 12, 0, 104, 156, '#8a96c0', '#5c6796', '#f6f9ff');
    if (i % 2 === 0) { g.fillStyle = '#5a3a2c'; g.fillRect(11, -178, 2, 24); poly(g, [[13, -178], [36, -174], [30, -170], [36, -165], [13, -164]], '#e0364f'); poly(g, [[13, -178], [36, -174], [30, -170], [13, -171]], '#ff6a78'); }
    for (let k = 0; k < 7; k++) pine(g, -104 + k * 34, 2, 20 + hash2(i, k) * 14, '#3f6a5c', '#5c8a70');
  },
  willows: (g, i) => {
    trunk(g, 0, 0, 7, 88, ['#33271f', '#5f4a38'], i % 2 ? 5 : -5); foliage(g, 0, -92, 44, 27, ['#28563f', '#3f7a54', '#64a06a', '#a0cc8a'], i + 4);
    for (let k = 0; k < 30; k++) { const x = -48 + k * 3.3, len = 34 + hash2(i, k) * 34, c = ['#2f6248', '#4b8a5c', '#76b074'][k % 3]; g.strokeStyle = c; g.lineWidth = 1.5; const y0 = -92 + Math.abs(x) * .32; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x * 1.12, y0 + len * .5, x * 1.08 + 2, y0 + len); g.stroke(); for (let d = .3; d < 1; d += .17) disc(g, x * (1 + d * .09) + (k % 2 ? 1.6 : -1.6), y0 + len * d, 2, 1, c, .8); }
  },
  termites: (g, i) => {
    const h = 74 + i % 3 * 24, put = (x, w, hh) => { poly(g, [[x - w, 0], [x - w * .7, -hh * .5], [x - w * .45, -hh * .56], [x - w * .1, -hh], [x + w * .14, -hh * .94], [x + w * .5, -hh * .5], [x + w * .74, -hh * .42], [x + w, 0]], '#8a4a20'); poly(g, [[x - w, 0], [x - w * .7, -hh * .5], [x - w * .45, -hh * .56], [x - w * .1, -hh], [x - w * .05, -hh * .5], [x - w * .3, 0]], '#c07a3e'); g.strokeStyle = '#6a3414'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - w * .1 + k * w * .16, -hh * (.8 - k * .1)); g.lineTo(x + k * w * .19, -hh * .12); g.stroke(); } for (let k = 0; k < 6; k++) disc(g, x - w * .4 + hash2(i, k) * w * .9, -8 - hash2(k, i) * hh * .5, 1.5, 2.1, '#4a220c'); };
    put(24, 15, h * .5); put(-22, 13, h * .42); put(0, 24, h);
    g.strokeStyle = '#d8b060'; g.lineWidth = 1.2; for (let k = 0; k < 22; k++) { const x = -44 + k * 4.2; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x, -6, x + 4, -9 - hash2(i, k) * 7); g.stroke(); }
  },
  acacias: (g, i) => {
    trunk(g, 0, 0, 7, 58, BARK, 3); g.strokeStyle = BARK[0]; g.lineCap = 'round'; for (const [x, y, w] of [[-34, -96, 6], [38, -106, 6], [2, -112, 4], [-14, -100, 3], [20, -108, 3]]) { g.lineWidth = w; g.beginPath(); g.moveTo(3, -52); g.quadraticCurveTo(x * .3, -78, x, y); g.stroke(); }
    const c = ['#46602a', '#66852f', '#8fae42', '#c4d66e']; foliage(g, -36, -102, 42, 13, c, i + 3); foliage(g, 40, -112, 48, 14, c, i + 6); foliage(g, 2, -122, 40, 12, c, i + 1);
  },
  boulders: (g, i) => {
    const rock = (x, y, rx, ry, s) => { const p = []; for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, d = .88 + hash2(s, k) * .16; p.push([x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d]); } poly(g, p, '#7c4526'); poly(g, p.map(([a, b]) => [x + (a - x) * .84 - rx * .1, y + (b - y) * .82 - ry * .12]), '#a8653a'); poly(g, p.map(([a, b]) => [x + (a - x) * .5 - rx * .26, y + (b - y) * .42 - ry * .36]), '#d09461'); g.strokeStyle = '#5c2f18'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + rx * .1, y - ry * .6); g.lineTo(x + rx * .26, y - ry * .1); g.lineTo(x + rx * .12, y + ry * .4); g.stroke(); };
    rock(30, -18, 32, 25, i + 1); rock(-20, -24, 42, 33, i + 4); rock(-6, -70, 26 + i % 2 * 6, 23, i + 7); if (i % 2) rock(2, -104, 14, 12, i + 9);
  },
  mesas: (g, i) => {
    const h = 88 + i % 2 * 36; poly(g, [[-94, 0], [-74, -h * .42], [-66, -h * .5], [-62, -h], [56, -h], [62, -h * .52], [72, -h * .4], [92, 0]], '#b4632f'); poly(g, [[20, -h], [56, -h], [62, -h * .52], [72, -h * .4], [92, 0], [44, 0], [30, -h * .4]], '#8a4520');
    for (let k = 0; k < 6; k++) { const y = -h + 8 + k * h * .15, e = k > 2 ? (k - 2) * 7 : 0; g.fillStyle = k % 2 ? 'rgba(255,205,140,.4)' : 'rgba(90,38,16,.35)'; g.fillRect(-62 - e, y, 120 + e * 2, 3 + k % 3); }
    g.fillStyle = '#e8a868'; g.fillRect(-62, -h, 118, 3); g.strokeStyle = 'rgba(80,34,14,.5)'; g.lineWidth = 1.4; for (let k = 0; k < 9; k++) { const x = -54 + k * 13; g.beginPath(); g.moveTo(x, -h + 4); g.lineTo(x - 2, -h * .56 - hash2(i, k) * 14); g.stroke(); }
    disc(g, -60, 0, 22, 7, '#c67c46'); disc(g, 62, 0, 26, 8, '#9d5528');
  },
  bones: (g, i) => {
    g.lineCap = 'round'; for (const [off, col, d] of [[2.5, '#b09a78', 1], [0, '#f3e8cf', 0]]) { g.strokeStyle = col; for (let k = 0; k < 6; k++) { g.lineWidth = 7 - k * .6; g.beginPath(); g.moveTo(-60 + k * 22 + off, 0); g.quadraticCurveTo(-80 + k * 22 + off, -92 + k * 8, -34 + k * 22 + off, -106 + k * 10); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(-40 + off, -106 + off); g.quadraticCurveTo(30, -92 + off, 92, -44 + off); g.stroke(); }
    disc(g, -88, -15, 25, 17, '#c9b694'); disc(g, -90, -17, 23, 15, '#f3e8cf'); disc(g, -94, -20, 6, 6, '#3a1c12'); poly(g, [[-112, -12], [-104, -16], [-104, -6]], '#3a1c12'); for (let k = 0; k < 5; k++) poly(g, [[-112 + k * 6, -5], [-109 + k * 6, 2], [-106 + k * 6, -5]], '#fffaf0');
  },
  baobabs: (g, i) => {
    trunk(g, 0, 0, 22, 90, ['#3a2620', '#735044']); g.strokeStyle = '#3a2620'; g.lineCap = 'round'; const c = ['#36431f', '#55672c', '#7f9440', '#b4c66a'];
    for (const [x, y] of [[-52, -112], [-24, -130], [6, -138], [34, -126], [56, -108]]) { g.lineWidth = 6.5; g.beginPath(); g.moveTo(x * .22, -82); g.quadraticCurveTo(x * .4, -104, x, y); g.stroke(); foliage(g, x, y - 4, 19, 10, c, i + x + 60); }
  },
  citadel: (g, i) => {
    const h = 96 + i % 2 * 44, wall = (x, y, w, hh) => { g.fillStyle = '#7a3e2e'; g.fillRect(x, y, w, hh); g.fillStyle = '#a45c42'; g.fillRect(x, y, w * .22, hh); g.fillStyle = '#5a2a20'; g.fillRect(x + w * .8, y, w * .2, hh); g.fillStyle = 'rgba(50,18,12,.35)'; for (let r = 0; r * 9 < hh - 6; r++) for (let k = 0; k * 15 < w - 8; k++) g.fillRect(x + 3 + k * 15 + r % 2 * 7, y + 5 + r * 9, 8, 1.4); };
    wall(-75, -62, 150, 62); for (let x = -75; x < 72; x += 20) wall(x, -72, 11, 11); wall(-36, -h, 72, h); for (let x = -36; x < 32; x += 17) wall(x, -h - 10, 11, 11);
    for (const x of [-15, 9]) { g.fillStyle = '#3a1610'; g.beginPath(); g.roundRect(x - 1.5, -h + 14, 11, 17, [6, 6, 0, 0]); g.fill(); g.fillStyle = '#ffc35c'; g.beginPath(); g.roundRect(x, -h + 16, 8, 14, [4, 4, 0, 0]); g.fill(); }
    g.fillStyle = '#3a1610'; g.beginPath(); g.roundRect(-13, -30, 26, 30, [13, 13, 0, 0]); g.fill(); g.fillStyle = '#5a3a20'; g.fillRect(34, -h - 36, 2, 28); poly(g, [[36, -h - 36], [60, -h - 31], [52, -h - 27], [60, -h - 22], [36, -h - 22]], '#e8b23c'); poly(g, [[36, -h - 36], [60, -h - 31], [52, -h - 27], [36, -h - 29]], '#ffd878');
  },
  pines: (g, i) => pine(g, 0, 4, 128 + hash2(i, 2) * 62, i % 2 ? '#2c6450' : '#23503e', i % 2 ? '#4b8a6a' : '#3d7458'),
  toadstools: (g, i) => {
    const one = (x, h, w, c) => { poly(g, [[x - w * .26, 0], [x - w * .13, -h], [x + w * .13, -h], [x + w * .28, 0]], '#c9bf9e'); poly(g, [[x - w * .26, 0], [x - w * .13, -h], [x - w * .02, -h], [x - w * .08, 0]], '#f6f0da');
      disc(g, x, -h + 3, w * .82, w * .16, '#a89a78'); g.strokeStyle = 'rgba(90,70,50,.5)'; g.lineWidth = 1; for (let k = -5; k <= 5; k++) { g.beginPath(); g.moveTo(x + k * w * .04, -h + 1); g.lineTo(x + k * w * .14, -h + w * .13); g.stroke(); }
      g.fillStyle = c[0]; g.beginPath(); g.ellipse(x, -h + 3, w, w * .62, 0, Math.PI, TAU); g.fill(); g.save(); g.clip(); disc(g, x - w * .14, -h - w * .1, w * .86, w * .52, c[1]); disc(g, x - w * .34, -h - w * .3, w * .44, w * .22, c[2]); for (const [a, b, r] of [[-.5, -.2, .1], [-.1, -.42, .13], [.36, -.28, .11], [.68, -.06, .07], [-.76, -.02, .06]]) disc(g, x + a * w, -h + b * w, w * r, w * r * .76, '#fff8e6'); g.restore(); };
    const c = [['#8a2c48', '#c94e6c', '#f088a0'], ['#573590', '#8d5fcb', '#bf9af0'], ['#a35a1e', '#dd8c3e', '#ffc27c']]; one(34, 36 + i % 2 * 10, 22, c[(i + 1) % 3]); one(0, 66 + i % 3 * 28, 47, c[i % 3]); one(-34, 22, 14, c[(i + 2) % 3]);
  },
  treehouses: (g, i) => {
    trunk(g, 0, 0, 18, 196, ['#452e18', '#7a5630']); const plank = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(40,20,8,.35)'; for (let k = 6; k < w; k += 7) g.fillRect(x + k, y, 1, h); };
    plank(-48, -104, 96, 7, '#a97a44'); plank(-28, -140, 56, 36, '#8f6538'); g.fillStyle = 'rgba(255,225,170,.25)'; g.fillRect(-28, -140, 12, 36); poly(g, [[-38, -138], [0, -170], [38, -138]], '#7f2f22'); poly(g, [[-38, -138], [0, -170], [6, -138]], '#c25a40'); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(70,20,14,.4)'; g.beginPath(); g.moveTo(-30 + k * 8, -145 - k * 6.4); g.lineTo(30 - k * 8, -145 - k * 6.4); g.stroke(); }
    g.fillStyle = '#4a2c14'; g.fillRect(-10, -132, 18, 18); g.fillStyle = '#ffe08a'; g.fillRect(-8, -130, 6.5, 14); g.fillRect(0, -130, 6.5, 14); g.strokeStyle = '#a97a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, -98); g.lineTo(32, 0); g.moveTo(43, -98); g.lineTo(43, 0); for (let y = -90; y < 0; y += 10) { g.moveTo(32, y); g.lineTo(43, y); } for (let x = -46; x <= 46; x += 13) { g.moveTo(x, -104); g.lineTo(x, -114); } g.moveTo(-48, -114); g.lineTo(-28, -114); g.moveTo(28, -114); g.lineTo(48, -114); g.stroke();
    const c = ['#2c6230', '#4a8c3a', '#79b84c', '#bfe07a']; foliage(g, -40, -186, 44, 24, c, i + 2); foliage(g, 42, -190, 44, 24, c, i + 5); foliage(g, 0, -208, 56, 28, c, i + 8);
  },
  roots: (g, i) => {
    g.lineCap = 'round'; for (let k = 0; k < 6; k++) for (const [o, c, w] of [[0, '#3f2212', 1], [-1.8, '#7d4e2c', .5], [-2.8, '#a8744a', .16]]) { g.strokeStyle = c; g.lineWidth = (13 - k * 1.6) * w; g.beginPath(); g.moveTo(-14 + k * 7 + o, -230); g.bezierCurveTo(-64 + k * 32 + o, -140, 44 - k * 24 + o, -80, -78 + k * 34 + o, 6); g.stroke(); }
    disc(g, 34, -10, 26, 15, '#4f3018'); disc(g, 30, -13, 20, 10, '#7d5632'); for (let k = 0; k < 7; k++) disc(g, -60 + hash2(i, k) * 120, -4 - hash2(k, i) * 30, 5, 2.6, k % 2 ? '#7d8c3c' : '#a5b45a');
  },
  snowpines: (g, i) => {
    const h = 96 + hash2(i, 3) * 48; pine(g, 0, 2, h, '#3f6c84', '#6c9ab2');
    for (let k = 0; k < 6; k++) { const w = h * (.29 - k * .04), by = 2 - h * .1 - k * h * .135, top = by - h * .26; poly(g, [[-w * .98, by + h * .03], [-w * .55, by - h * .06], [0, top], [w * .55, by - h * .06], [w * .7, by - h * .02], [w * .3, by - h * .07], [w * .06, by - h * .03], [-w * .2, by - h * .08], [-w * .5, by - h * .02]], k % 2 ? '#ffffff' : '#eef8ff'); }
    disc(g, 0, 2, 26, 6, '#f6fcff');
  },
  glaciers: (g, i) => {
    const top = [[-130, 0], [-118, -80], [-96, -92], [-66, -86], [-52, -64], [-30, -78], [-6, -116], [14, -96], [34, -76], [60, -84], [80, -100], [104, -72], [124, -54], [132, 0]]; poly(g, top, '#8fbfe2');
    for (let k = 0; k < top.length - 2; k++) { const [x, y] = top[k + 1], [x2, y2] = top[k + 2] || top[k + 1]; poly(g, [[x, y], [x2, y2], [x2 - 4, y2 * .2], [x + 4, y * .14]], ['#b8dcf2', '#7fb0d8', '#d4ecfa', '#6a9ecb'][(k + i) % 4]); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); top.slice(1, -1).forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); for (let k = 0; k < 9; k++) { g.strokeStyle = 'rgba(40,100,160,.4)'; g.lineWidth = 1.6; g.beginPath(); const x = -104 + k * 25; g.moveTo(x, -60); g.lineTo(x + 5, -34); g.lineTo(x - 2, -6); g.stroke(); }
  },
  crystals: (g, i) => {
    for (let k = 0; k < 6; k++) { const x = -52 + k * 20, h = 40 + hash2(i, k) * 92, lean = (k - 2.5) * 5, c = [['#7a5ce0', '#b79cff', '#ebe0ff'], ['#3fb0a4', '#86ecdc', '#e2fffa'], ['#5a86dc', '#9cc8ff', '#eaf6ff']][(i + k) % 3]; poly(g, [[x - 11, 0], [x - 9 + lean, -h], [x + lean, -h - 18], [x + 9 + lean, -h + 3], [x + 11, 0]], c[0]); poly(g, [[x - 11, 0], [x - 9 + lean, -h], [x + lean, -h - 18], [x - 1 + lean, -h + 6], [x, 0]], c[1]); poly(g, [[x - 9, 0], [x - 7.5 + lean, -h + 2], [x - 5 + lean, -h - 4], [x - 6, 0]], c[2]); }
  },
  peaks: (g, i) => { const h = 134 + i % 3 * 30; peak(g, -54, 0, 74, h * .62, '#a4b0c6', '#7c8aa4', '#ffffff'); peak(g, 60, 0, 70, h * .54, '#a4b0c6', '#7c8aa4', '#ffffff'); peak(g, 0, 0, 104, h, '#b2bed2', '#8592ac', '#ffffff'); },
  icepalace: (g, i) => {
    for (const [x, w, h] of [[-62, 26, 92], [58, 26, 104], [-28, 54, 70], [28, 46, 62], [0, 30, 150]]) { g.fillStyle = '#a9bdf0'; g.fillRect(x - w / 2, -h, w, h); g.fillStyle = '#e4edff'; g.fillRect(x - w / 2, -h, w * .3, h); g.fillStyle = '#8a9cda'; g.fillRect(x + w * .3, -h, w * .2, h); g.fillStyle = '#f4f8ff'; g.fillRect(x - w / 2 - 2, -h - 2, w + 4, 5); poly(g, [[x - w / 2 - 4, -h - 2], [x, -h - 40], [x + w / 2 + 4, -h - 2]], '#c67cc8'); poly(g, [[x - w / 2 - 4, -h - 2], [x, -h - 40], [x - w * .06, -h - 2]], '#ffc0ec'); disc(g, x, -h - 41, 2.4, 2.4, '#fff6c8'); g.fillStyle = '#5566b4'; g.beginPath(); g.roundRect(x - 4, -h + 13, 8, 16, [4, 4, 0, 0]); g.fill(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.roundRect(x - 2.6, -h + 15, 5.2, 13, [3, 3, 0, 0]); g.fill(); }
    g.fillStyle = '#4a589f'; g.beginPath(); g.roundRect(-11, -30, 22, 30, [11, 11, 0, 0]); g.fill();
  },
  dunes: (g, i) => {
    const h = 58 + i % 2 * 26; for (const [x, w, hh, a, b] of [[60, 130, h * .7, '#d69e54', '#b87c3c'], [-20, 160, h, '#f0c47c', '#c98f4c']]) { g.fillStyle = b; g.beginPath(); g.moveTo(x - w, 0); g.bezierCurveTo(x - w * .5, -hh * .3, x - w * .2, -hh, x, -hh); g.bezierCurveTo(x + w * .3, -hh * .8, x + w * .5, -hh * .2, x + w, 0); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(x - w, 0); g.bezierCurveTo(x - w * .5, -hh * .3, x - w * .2, -hh, x, -hh); g.bezierCurveTo(x - w * .1, -hh * .6, x + w * .22, -hh * .4, x + w * .1, 0); g.fill(); g.strokeStyle = 'rgba(150,90,40,.28)'; g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x - w * .62 + k * 6, -4 - k * hh * .1); g.quadraticCurveTo(x - w * .3, -hh * .2 - k * hh * .11, x - 6, -6 - k * hh * .13); g.stroke(); } }
  },
  oases: (g, i) => {
    disc(g, 0, -2, 84, 11, '#c9a45c'); disc(g, 0, -3, 74, 9, '#2f9cb8'); disc(g, -8, -4, 58, 6, '#6cd2de'); g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 7; k++) g.fillRect(-50 + hash2(i, k) * 90, -8 + hash2(k, i) * 8, 12, 1);
    for (const [x, h, lean] of [[-34, 88, -12], [44, 70, 20], [12, 112, 14]]) { for (const [o, c, w] of [[0, '#5f3f22', 6], [-1.4, '#a87a48', 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + o, 0); g.quadraticCurveTo(x + o, -h * .6, x + lean + o, -h); g.stroke(); }
      for (let k = 0; k < 8; k++) { const a = -3.1 + k * .47, tx = x + lean + Math.cos(a) * 40, ty = -h + Math.sin(a) * 14 + 12, mx = x + lean + Math.cos(a) * 20, my = -h + Math.sin(a) * 26 - 2; for (const [c, w, d] of [['#1f6238', 5, 1.4], ['#49a457', 2.6, 0], ['#a4dc7c', .8, -.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + lean, -h); g.quadraticCurveTo(mx, my + d, tx, ty + d); g.stroke(); } } for (const d of [-3, 3]) disc(g, x + lean + d, -h + 4, 3, 3, '#a8582c'); }
    for (let k = 0; k < 12; k++) { g.strokeStyle = k % 2 ? '#3f8a4a' : '#7ab85a'; g.lineWidth = 1.5; const x = k < 6 ? -78 + k * 4 : 58 + (k - 6) * 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (k % 3 - 1) * 3, -10 - hash2(i, k) * 12); g.stroke(); }
  },
  pyramids: (g, i) => {
    const one = (x, h) => { poly(g, [[x - h, 0], [x, -h], [x + h, 0]], '#dca45e'); poly(g, [[x, -h], [x + h, 0], [x + h * .3, 0]], '#9c622e'); g.strokeStyle = 'rgba(110,66,28,.42)'; g.lineWidth = 1.2; for (let y = 9; y < h - 8; y += 9) { g.beginPath(); g.moveTo(x - h + y, -y); g.lineTo(x + (h - y) * .3 + y * 0, -y); g.stroke(); for (let k = 0; k * 17 < (h - y) * 1.2; k++) { const px = x - h + y + 6 + k * 17 + (y / 9 % 2) * 8; if (px < x + (h - y) * .26) { g.beginPath(); g.moveTo(px, -y); g.lineTo(px, -y - 9); g.stroke(); } } g.strokeStyle = 'rgba(110,66,28,.42)'; } poly(g, [[x - h * .13, -h * .87], [x, -h], [x + h * .13, -h * .87], [x + h * .04, -h * .84]], '#ffe9a0'); };
    one(66, 58); one(-10, 100 + i % 2 * 40);
  },
  obelisks: (g, i) => {
    const h = 84 + hash2(i, 9) * 70, broken = i % 3 === 1, t = broken ? [[-9, -h * .55], [-2, -h * .48], [3, -h * .62], [9, -h * .5]] : [[-8, -h], [0, -h - 18], [8, -h]]; g.fillStyle = '#5f3c48'; g.fillRect(-21, -8, 42, 8); g.fillStyle = '#a87a80'; g.fillRect(-21, -8, 42, 2.5);
    poly(g, [[-14, -8], ...t, [14, -8]], '#7a4e5c'); poly(g, [[-14, -8], t[0], broken ? t[1] : [0, -h - 18], [-1, broken ? -h * .46 : -h], [-2, -8]], '#b98688'); if (!broken) { poly(g, [[-8, -h], [0, -h - 18], [8, -h]], '#e0b04a'); poly(g, [[-8, -h], [0, -h - 18], [-1, -h]], '#ffe9a0'); }
    for (let y = 18, k = 0; y < h * (broken ? .44 : .9); y += 12, k++) { g.fillStyle = '#ffd08a'; if ((k + i) % 3 === 0) { disc(g, 1, -y, 3.4, 2.4, '#ffd08a'); disc(g, 1, -y, 1.3, 1.3, '#5f3c48'); } else if ((k + i) % 3 === 1) { g.fillRect(-3, -y - 1, 8, 2); g.fillRect(0, -y - 4, 2, 7); } else poly(g, [[-3, -y + 3], [1, -y - 4], [5, -y + 3]], '#ffd08a'); }
  },
  caravan: (g, i) => {
    NEW_MARKS.dunes(g, 0); for (let k = 0; k < 3; k++) { const x = -64 + k * 52, y = -52 + Math.abs(k - 1) * -3, c = '#53331d', l = '#8f6238'; for (const d of [-14, -8, 7, 13]) { g.fillStyle = d < 0 ? c : l; g.fillRect(x + d, y - 14, 3, 18); } disc(g, x, y - 20, 19, 9.5, c); disc(g, x - 2, y - 22, 16, 7, l); disc(g, x - 4, y - 30, 8, 7, c); disc(g, x - 5, y - 32, 6, 5, l); g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 15, y - 22); g.quadraticCurveTo(x + 24, y - 22, x + 23, y - 40); g.stroke(); disc(g, x + 27, y - 42, 7, 4, c); disc(g, x + 26, y - 43, 5, 2.6, l); poly(g, [[x - 13, y - 34], [x + 6, y - 35], [x + 9, y - 19], [x - 15, y - 19]], ['#b8332c', '#2f7fa0', '#c98a20'][k]); g.fillStyle = '#ffd76a'; g.fillRect(x - 15, y - 21, 24, 2); if (k < 2) { g.strokeStyle = '#3a2414'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 33, y - 41); g.quadraticCurveTo(x + 36, y - 24, x + 36, y - 26); g.stroke(); } }
  }
};

const markCache = new Map();
function markSprite(name, gap, i, light) {
  i %= 6;
  const key = name + i; let c = markCache.get(key);
  if (c) return c;
  if (markCache.size > 18) markCache.clear();               // only the level you are in is worth keeping
  const R = 3, w = Math.max(gap * 1.5, 230), h = 270;
  c = document.createElement('canvas'); c.width = Math.ceil(w * R); c.height = h * R;
  const g = c.getContext('2d'); g.scale(R, R); g.translate(w / 2, h - 14);
  NEW_MARKS[name](g, i);
  g.globalCompositeOperation = 'source-atop';
  const s = g.createLinearGradient(-w * .3, -h * .8, w * .3, 0); s.addColorStop(0, 'rgba(255,250,225,.20)'); s.addColorStop(.5, 'rgba(255,250,225,0)'); s.addColorStop(1, 'rgba(24,14,50,.20)');
  g.fillStyle = s; g.fillRect(-w / 2, -h, w, h + 14);
  g.fillStyle = hexA(light, .13); g.fillRect(-w / 2, -h, w, h + 14);          // a little air in front of it
  return (markCache.set(key, c), c);
}

/* ---------- living details ---------- */
/* far off, so the air between tints them: their dyes are mixed into the colours of that sky */
function drawBalloons(camX, t, light) {
  const air = light.sky[1], dye = (c, k) => mixHex(c, air, k);
  for (const [k, s, par, c] of [[0, .8, .05, ['#b8605a', '#e2cfa8']], [1, .5, .035, ['#5f82b0', '#dfe6ea']], [2, .62, .045, ['#bb8a58', '#8c6a98']]]) {
    const span = W + 260, x = ((k * 310 + 120 + t * (3 + k) - camX * par) % span + span) % span - 100, y = 66 + k * 22 + Math.sin(t * .5 + k * 2) * 5;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-7, 34); ctx.bezierCurveTo(-34, 8, -28, -30, 0, -30); ctx.bezierCurveTo(28, -30, 34, 8, 7, 34); ctx.closePath(); ctx.fillStyle = dye(c[0], .38 + k * .05); ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = dye(c[1], .42 + k * .05); for (const [a, w] of [[0, 5], [15, 3.4], [-15, 3.4]]) { ctx.beginPath(); ctx.ellipse(a, 0, w, 40, a * -.012, 0, TAU); ctx.fill(); }
    disc(ctx, -11, -13, 8, 12, 'rgba(255,255,255,.14)'); disc(ctx, 24, 8, 14, 34, 'rgba(30,30,70,.13)'); ctx.restore();
    ctx.strokeStyle = dye('#5a3c28', .4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, 34); ctx.lineTo(-5, 43); ctx.moveTo(6, 34); ctx.lineTo(5, 43); ctx.stroke(); ctx.fillStyle = dye('#8a5a30', .4); ctx.fillRect(-6, 43, 12, 8); ctx.fillStyle = dye('#c08a50', .4); ctx.fillRect(-6, 43, 12, 2); ctx.restore();
  }
}

function hazeBand(color, y0, y1, a) {                       // distance turns to air at the foot of each range
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, hexA(color, 0)); g.addColorStop(1, hexA(color, a));
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
}

/* ---------- what lies in the ground: layers, stones, roots and older things ---------- */
function buried(tx, ty, x, y, depth, b) {
  const r = hash2(tx * 3 + 1, ty * 7 + 5), q = hash2(tx + 11, ty * 3), k = b.key, seam = Math.sin(tx * .35 + ty * 1.9) + Math.sin(tx * .11);
  if (ty % 3 === 1) { ctx.fillStyle = seam > .2 ? 'rgba(255,236,200,.10)' : 'rgba(30,12,20,.10)'; ctx.fillRect(x, y + 5 + Math.round(seam * 2), T, 4); }      // strata wander from tile to tile
  if (depth === 1 && (k === 'grass' || k === 'forest') && r < .3) {            // roots feeling downward
    ctx.strokeStyle = 'rgba(40,20,10,.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 3 + q * 9, y - 6); ctx.quadraticCurveTo(x + q * 14, y + 3, x + 5 + r * 26, y + 10); ctx.stroke();
  }
  if (depth < 2) return;
  if (r > .93) {                                          // a proper stone, lit on top
    disc(ctx, x + 8, y + 8, 6.5, 4.6, 'rgba(24,10,20,.35)'); disc(ctx, x + 8, y + 7, 6, 4.2, k === 'ice' ? '#a4c8e4' : shadeHex(b.ground, 14)); disc(ctx, x + 6.5, y + 5.4, 3.4, 1.8, k === 'ice' ? '#e2f4ff' : shadeHex(b.ground, 44));
  } else if (r > .905 && k !== 'ice') {                   // a shell coiled in the soil
    ctx.strokeStyle = 'rgba(255,238,205,.38)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let a = 0; a < 9; a += .5) { const d = .6 + a * .55; ctx.lineTo(x + 8 + Math.cos(a) * d, y + 8 + Math.sin(a) * d); } ctx.stroke();
  } else if (k === 'ice' && r > .84) {                    // cracks and trapped air
    ctx.strokeStyle = 'rgba(235,250,255,.42)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 1, y + 3 + q * 6); ctx.lineTo(x + 7, y + 7); ctx.lineTo(x + 10, y + 4); ctx.lineTo(x + 15, y + 11); ctx.stroke(); disc(ctx, x + 4 + q * 8, y + 12, 1.4, 1.4, 'rgba(235,250,255,.5)');
  }
}
