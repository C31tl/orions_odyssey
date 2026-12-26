/* =====================================================================
   CAVERNS  -  the four places under the ground: a rabbit warren, the inside
   of old roots, a serpent's canyon and a tomb. Each has a far wall and a
   nearer one, painted once and then slid past at their own speeds. Lamps,
   fungus and falling dust are drawn live on top.
   ===================================================================== */
const STRIP = { far: [620, .16], near: [820, .34] };
const strips = {};

/* a strip that joins up with itself: whatever crosses one end is painted again at the other */
function caveStrip(kind, layer) {
  const w = STRIP[layer][0], h = Math.ceil(VH), key = kind + layer + h; if (strips[key]) return strips[key];
  const R = 2.5, c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const g = c.getContext('2d'); g.scale(R, R); g.lineCap = 'round'; g.lineJoin = 'round';
  const wrap = fn => { for (const d of [0, -w, w]) { g.save(); g.translate(d, 0); fn(); g.restore(); } };
  CAVE_ART[kind][layer](g, w, h, wrap); return (strips[key] = c);
}
const grade = (g, h, stops) => { const v = g.createLinearGradient(0, 0, 0, h); stops.forEach((c, i) => v.addColorStop(i / (stops.length - 1), c)); return v; };
/* a layer of earth or rock with a wavering top edge */
function seam(g, w, y, amp, n, color, thick) { const at = x => y + Math.sin(x / w * TAU * n) * amp + Math.sin(x / w * TAU * (n * 2 + 1) + y) * amp * .4; g.fillStyle = color; g.beginPath(); g.moveTo(0, at(0)); for (let x = 4; x <= w; x += 4) g.lineTo(x, at(x)); for (let x = w; x >= 0; x -= 4) g.lineTo(x, at(x) + thick + Math.sin(x / w * TAU * (n + 2)) * thick * .25); g.fill(); }
function cobble(g, x, y, r, c, seed) { const pts = k => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, d = r * k * (.82 + hash2(seed, i) * .3); return [x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * .85]; }); poly(g, pts(1), c[0]); poly(g, pts(.78).map(([a, b]) => [a - r * .1, b - r * .12]), c[1]); poly(g, pts(.4).map(([a, b]) => [a - r * .28, b - r * .24]), c[2]); }
/* a root that tapers as it wanders down, lit on the left, with a couple of branches */
function rootDown(g, x, y, len, wide, seed, c, lean = 0) {
  let px = x, py = y; const n = 14;
  for (let i = 1; i <= n; i++) { const k = i / n, nx = x + lean * k * len + Math.sin(k * 5 + seed) * wide * 1.3 * k, ny = y + len * k, w = wide * (1 - k) + .7; g.strokeStyle = c[0]; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); g.strokeStyle = c[1]; g.lineWidth = Math.max(.5, w * .32); g.beginPath(); g.moveTo(px - w * .24, py); g.lineTo(nx - w * .24, ny); g.stroke(); if (wide > 2.6 && (i === 5 || i === 8 || i === 11)) rootDown(g, nx, ny, len * .36, w * .55, seed + i, c, (i % 2 ? .75 : -.75) + lean); px = nx; py = ny; }
}
function hangRock(g, x, h, w, c) { poly(g, [[x - w, 0], [x + w, 0], [x + w * .5, h * .4], [x + w * .32, h * .62], [x + w * .08, h], [x - w * .18, h * .7], [x - w * .5, h * .46]], c[0]); poly(g, [[x - w, 0], [x - w * .1, 0], [x - w * .12, h * .5], [x + w * .08, h], [x - w * .18, h * .7], [x - w * .5, h * .46]], c[1]); g.fillStyle = c[2]; g.fillRect(x - w * .62, h * .14, w * .3, 1.2); g.fillRect(x - w * .4, h * .33, w * .2, 1.2); }
function standRock(g, x, base, h, w, c) { poly(g, [[x - w, base], [x - w * .55, base - h * .45], [x - w * .1, base - h], [x + w * .22, base - h * .72], [x + w * .6, base - h * .36], [x + w, base]], c[0]); poly(g, [[x - w, base], [x - w * .55, base - h * .45], [x - w * .1, base - h], [x, base - h * .5], [x - w * .1, base]], c[1]); }

const LAMPS = { burrow: [148, 540], tomb: [92, 297, 502, 707] };        // where the near wall carries a flame

const CAVE_ART = {
  burrow: {
    far(g, w, h, wrap) {                                   // packed earth in layers, stones, old shells, tunnels far off
      g.fillStyle = grade(g, h, ['#2f1c14', '#5a3726', '#7a4d34']); g.fillRect(0, 0, w, h);
      [['rgba(150,96,58,.26)', .16, 15], ['rgba(40,20,12,.26)', .30, 11], ['rgba(196,134,82,.20)', .43, 9], ['rgba(40,20,12,.22)', .57, 15], ['rgba(186,120,70,.22)', .72, 13]].forEach(([c, y, k], i) => seam(g, w, h * y, 6, 2 + i % 3, c, k));
      wrap(() => {
        for (let i = 0; i < 6; i++) { const x = 50 + i * 104, y = h * (.34 + hash2(i, 4) * .32), r = 16 + hash2(i, 5) * 8; disc(g, x, y, r * 1.35, r * 1.12, 'rgba(128,80,50,.6)'); disc(g, x, y + 1, r * 1.12, r * .92, '#2c170f'); const v = g.createRadialGradient(x + r * .2, y + r * .2, 0, x, y, r * 1.1); v.addColorStop(0, 'rgba(255,176,92,.8)'); v.addColorStop(.5, 'rgba(180,90,40,.34)'); v.addColorStop(1, 'rgba(60,26,14,0)'); g.fillStyle = v; g.beginPath(); g.ellipse(x, y + 1, r * 1.1, r * .9, 0, 0, TAU); g.fill(); }
        for (let i = 0; i < 34; i++) cobble(g, hash2(i, 1) * w, 20 + hash2(i, 2) * (h - 40), 3 + hash2(i, 3) * 6, ['#4a2d20', '#7d5540', '#a37a5c'], i);
        for (let i = 0; i < 5; i++) { const x = 90 + i * 122, y = h * (.2 + hash2(i, 9) * .6); g.strokeStyle = '#c9a581'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 26; k++) { const a = k * .48, d = k * .27; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); }
        for (let i = 0; i < 9; i++) rootDown(g, 20 + i * 70, -4, 34 + hash2(i, 6) * 56, 3, i, ['#4a2f20', '#7c553a'], hash2(i, 7) - .5);
      });
    },
    near(g, w, h, wrap) {                                  // front doors, a larder, thick roots and the undersides of a carrot patch
      const earth = ['#4d2d1e', '#7b4c31', '#a56f48'], wood = ['#5e3a20', '#96623a', '#c48c56'];
      const door = (x, y, r, col) => {
        disc(g, x, y, r + 9, r + 9, earth[0]); disc(g, x - 1, y - 1.5, r + 7, r + 7, earth[2]); disc(g, x, y, r + 4, r + 4, wood[0]);
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.strokeStyle = 'rgba(30,14,8,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4)); g.stroke(); }
        g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = col[0]; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = col[1]; for (let k = -3; k < 4; k++) g.fillRect(x + k * r * .3, y - r, r * .3 - 1.2, r * 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + r * .3, y - r, r, r * 2); g.restore();
        disc(g, x, y - r * .3, r * .34, r * .34, wood[0]); disc(g, x, y - r * .3, r * .25, r * .25, '#ffdf8e'); g.fillStyle = wood[0]; g.fillRect(x - .8, y - r * .56, 1.6, r * .5); g.fillRect(x - r * .26, y - r * .3 - .8, r * .52, 1.6); disc(g, x + r * .56, y + r * .14, 2.2, 2.2, '#ffd23f');
        for (let k = 0; k < 3; k++) { g.fillStyle = k ? earth[1] : earth[2]; g.fillRect(x - r * .8 - k * 5, y + r + 3 + k * 5, r * 1.6 + k * 10, 5); g.fillStyle = earth[0]; g.fillRect(x - r * .8 - k * 5, y + r + 7 + k * 5, r * 1.6 + k * 10, 1); }
      };
      wrap(() => {
        for (let x = 0; x < w; x += 41) { const k = hash2(x, 3); disc(g, x, -6, 34, 24 + k * 18, earth[0]); disc(g, x - 4, -12, 30, 22 + k * 17, earth[1]); }
        for (let i = 0; i < 8; i++) { const x = 246 + i * 25 + (i > 4 ? 270 : 0), y = 22 + hash2(i, 2) * 14, l = 20 + hash2(i, 5) * 13; g.fillStyle = '#5a9a3c'; poly(g, [[x - 6, y], [x + 6, y], [x + 1, y + l], [x - 1, y + l]], '#d9651c'); poly(g, [[x - 6, y], [x - 1, y], [x - 1, y + l]], '#ff9440'); g.fillStyle = '#a84510'; g.fillRect(x - 3, y + 6, 4, 1); g.fillRect(x, y + 11, 3, 1); }
        [[34, 96, 11], [212, 128, 9], [452, 84, 10], [640, 120, 11], [792, 70, 8]].forEach(([x, l, k], i) => rootDown(g, x, -4, l, k, i * 3, ['#5a3a26', '#9a6c48'], i % 2 ? .15 : -.12));
        const f = h - 80; door(92, f - 32, 25, ['#2c5a48', '#3f8066']); door(604, f - 36, 29, ['#7a2c28', '#ad4438']);
        for (const [x, y, s] of [[262, f - 40, 0], [690, f - 46, 3]]) {         // a larder scooped out of the wall
          g.fillStyle = earth[2]; g.beginPath(); g.roundRect(x - 5, y - 45, 98, 82, 30); g.fill(); g.fillStyle = '#2b170e'; g.beginPath(); g.roundRect(x, y - 40, 88, 74, 26); g.fill(); g.fillStyle = 'rgba(255,176,92,.14)'; g.beginPath(); g.roundRect(x + 6, y - 34, 76, 62, 22); g.fill();
          for (const yy of [-4, 26]) { g.fillStyle = wood[1]; g.fillRect(x + 4, y + yy, 80, 4); g.fillStyle = wood[2]; g.fillRect(x + 4, y + yy, 80, 1.2); g.fillStyle = wood[0]; g.fillRect(x + 4, y + yy + 4, 80, 1.6); }
          for (let k = 0; k < 9; k++) { const row = k > 4 ? 26 : -4, xx = x + 11 + (k % 5) * 15, c = ['#e2574c', '#f0b23e', '#8ec05a', '#c9824a', '#a86fc0'][(k + s) % 5]; if ((k + s) % 4 === 3) { poly(g, [[xx, y + row - 1], [xx + 10, y + row - 7], [xx + 11, y + row - 2]], '#ff9440'); g.fillStyle = '#5a9a3c'; g.fillRect(xx + 10, y + row - 8, 4, 2); } else { g.fillStyle = 'rgba(230,240,240,.55)'; g.fillRect(xx, y + row - 14, 10, 14); g.fillStyle = c; g.fillRect(xx + 1, y + row - 10, 8, 10); g.fillStyle = '#d8b070'; g.fillRect(xx - .5, y + row - 16, 11, 3); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(xx + 2, y + row - 9, 1.4, 7); } }
        }
        for (let i = 0; i < 15; i++) { const x = i * 56, k = 8 + hash2(i, 12) * 22; disc(g, x, h + 6, 46, 44 + k * .8, earth[0]); disc(g, x - 5, h + 9, 42, 42 + k * .8, earth[1]); }
        for (const [x, y] of [[172, f - 2], [410, f + 2], [500, f - 1], [806, f + 1]]) for (const [dx, s] of [[0, 1], [11, .66], [-9, .56]]) { g.fillStyle = '#f0dfc0'; g.fillRect(x + dx - 1.8 * s, y - 8 * s, 3.6 * s, 15 * s); disc(g, x + dx, y - 9 * s, 8.5 * s, 5.6 * s, '#b8442f'); disc(g, x + dx - 1.6 * s, y - 10.6 * s, 6 * s, 3.4 * s, '#e0664a'); disc(g, x + dx - 3 * s, y - 11 * s, 1.5 * s, 1.1 * s, '#ffe9cf'); disc(g, x + dx + 3 * s, y - 10 * s, 1.2 * s, 1 * s, '#ffe9cf'); }
        for (const x of LAMPS.burrow) { g.strokeStyle = '#2a170e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 74); g.stroke(); g.fillStyle = '#2f1c12'; g.fillRect(x - 6, 73, 12, 3); g.fillRect(x - 6, 90, 12, 3); g.fillStyle = '#ffe29a'; g.fillRect(x - 4.5, 76, 9, 14); g.fillStyle = '#2f1c12'; g.fillRect(x - .6, 76, 1.2, 14); }
      });
    }
  },
  hollow: {
    far(g, w, h, wrap) {
      g.fillStyle = grade(g, h, ['#0d191d', '#1c3a3b', '#2f5a50']); g.fillRect(0, 0, w, h);
      wrap(() => { for (let i = 0; i < 9; i++) { const x = 20 + i * 70, k = 12 + hash2(i, 1) * 12, c = ['#142a2c', '#1f3d3b']; g.fillStyle = c[0]; g.beginPath(); g.moveTo(x - k * 1.5, 0); g.quadraticCurveTo(x - k * .7, h * .4, x - k * 1.9, h); g.lineTo(x + k * 1.9, h); g.quadraticCurveTo(x + k * .7, h * .4, x + k * 1.5, 0); g.fill(); g.strokeStyle = c[1]; g.lineWidth = 2; for (let r = -2; r < 3; r++) { g.beginPath(); g.moveTo(x + r * k * .5, 0); g.quadraticCurveTo(x + r * k * .24, h * .4, x + r * k * .66, h); g.stroke(); } }
        for (let i = 0; i < 7; i++) disc(g, 50 + i * 92, h * .82, 70, 16, 'rgba(120,220,190,.07)'); });
    },
    near(g, w, h, wrap) {                                  // great roots arching overhead, bark, and shelves of glowing fungus
      const bark = ['#22302c', '#3a4c42', '#587061'];
      const limb = (pts, k) => { for (const [c, s, o] of [[bark[0], 1, 0], [bark[1], .7, -.1], [bark[2], .16, -.3]]) { g.strokeStyle = c; g.lineWidth = k * s; g.beginPath(); g.moveTo(pts[0] + k * o, pts[1]); g.bezierCurveTo(pts[2] + k * o, pts[3] + k * o, pts[4] + k * o, pts[5] + k * o, pts[6] + k * o, pts[7]); g.stroke(); } };
      wrap(() => {
        for (let i = 0; i < 12; i++) hangRock(g, i * 69 + 20, 26 + hash2(i, 2) * 30, 20, [bark[0], bark[1], bark[2]]);
        limb([40, h + 10, 46, 70, 170, 10, 250, h + 10], 26); limb([330, h + 10, 300, 90, 400, 20, 470, -10], 22); limb([560, h + 10, 580, 60, 720, 40, 740, h + 10], 30); limb([196, -10, 180, 60, 150, 90, 176, h + 10], 13); limb([640, -10, 660, 90, 610, 120, 630, h + 10], 12);
        for (const [x, y, d] of [[52, 150, 1], [58, 118, 1], [226, 160, -1], [322, 150, 1], [330, 116, 1], [580, 142, 1], [712, 150, -1], [724, 178, -1]]) { disc(g, x + d * 9, y, 15, 4.6, '#2a7a6a'); disc(g, x + d * 9, y - 1.6, 14, 3.4, '#5fe0bf'); disc(g, x + d * 6, y - 2.4, 7, 1.3, '#d2fff0'); }
        for (let i = 0; i < 16; i++) { const x = i * 52; disc(g, x, h + 4, 42, 50 + hash2(i, 4) * 16, bark[0]); disc(g, x - 5, h + 8, 38, 48 + hash2(i, 4) * 16, bark[1]); for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? '#4d8a68' : '#3a6e54'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + k * 4, h - 44); g.quadraticCurveTo(x + k * 7 - 8, h - 60, x + k * 13 - 22, h - 58 - k * 2); g.stroke(); } }
      });
    }
  },
  serpent: {
    far(g, w, h, wrap) {                                   // a canyon worn by wind: band over band of sandstone
      g.fillStyle = grade(g, h, ['#4e2a16', '#94582a', '#cf9550']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 11; i++) seam(g, w, h * (.05 + i * .09), 9, 1 + i % 3, ['rgba(255,200,128,.15)', 'rgba(90,38,14,.20)', 'rgba(214,118,62,.20)'][i % 3], 7 + hash2(i, 3) * 13);
      wrap(() => { for (let i = 0; i < 4; i++) { const x = 70 + i * 155; poly(g, [[x, 0], [x + 38, 0], [x + 96, h], [x + 14, h]], 'rgba(255,232,166,.13)'); poly(g, [[x + 10, 0], [x + 26, 0], [x + 66, h], [x + 32, h]], 'rgba(255,240,190,.12)'); } });
    },
    near(g, w, h, wrap) {                                  // the bones of something very long, half buried
      const rock = ['#7a4a22', '#a8703a', '#d09c5a'], bone = ['#a88a5e', '#ecd9ac', '#fff4d4'];
      wrap(() => {
        for (let i = 0; i < 11; i++) hangRock(g, 30 + i * 75, 34 + hash2(i, 2) * 50, 25, rock);
        const spine = x => h * .5 + Math.sin(x / w * TAU * 2) * 24;
        for (let x = 40; x < 610; x += 27) { const y = spine(x), r = 32 * Math.sin((x + 20) / 650 * Math.PI) + 14; for (const [c, k] of [[bone[0], 4.6], [bone[1], 2.8]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 21, y + r * .5, x + 5, y + r * 1.35); g.stroke(); } }
        for (let x = 26; x < 630; x += 13.5) { const y = spine(x); disc(g, x, y, 7.6, 6.4, bone[0]); disc(g, x - .6, y - 1.2, 6.4, 4.8, bone[1]); disc(g, x - 1.6, y - 3, 3, 1.4, bone[2]); }
        const hx = 662, hy = spine(640) + 2; poly(g, [[hx - 28, hy - 13], [hx + 6, hy - 24], [hx + 42, hy - 11], [hx + 50, hy + 3], [hx + 20, hy + 7], [hx - 24, hy + 11]], bone[0]); poly(g, [[hx - 27, hy - 12], [hx + 5, hy - 22], [hx + 40, hy - 11], [hx + 45, hy], [hx + 14, hy + 1], [hx - 22, hy + 6]], bone[1]); poly(g, [[hx - 22, hy + 13], [hx + 42, hy + 12], [hx + 34, hy + 19], [hx - 14, hy + 20]], bone[0]); disc(g, hx + 8, hy - 9, 6.4, 5.6, '#4e2a16'); disc(g, hx + 34, hy - 6, 1.8, 1.8, '#6b3f1e'); for (const dx of [40, 31]) poly(g, [[hx + dx, hy + 2], [hx + dx + 5, hy + 2], [hx + dx, hy + 16]], bone[2]);
        for (let i = 0; i < 13; i++) { const x = i * 63; standRock(g, x + 20, h, 58 + hash2(i, 6) * 30, 26, rock); }
        for (let i = 0; i < 12; i++) { const x = i * 70; disc(g, x, h + 12, 64, 50 + hash2(i, 7) * 12, '#c98f4c'); disc(g, x - 8, h + 14, 58, 49 + hash2(i, 7) * 12, '#e2b06a'); }
      });
    }
  },
  tomb: {
    far(g, w, h, wrap) {                                   // dressed stone, no two blocks the same
      g.fillStyle = grade(g, h, ['#1f1a2c', '#38304a', '#554a62']); g.fillRect(0, 0, w, h);
      for (let row = 0, y = 0; y < h; row++, y += 24) for (let i = -1; i < 13; i++) { const x = i * w / 12 + (row % 2) * w / 24, k = hash2((i + 12) % 12, row), bw = w / 12; g.fillStyle = k > .6 ? 'rgba(255,220,190,.07)' : k < .25 ? 'rgba(0,0,10,.20)' : 'rgba(0,0,10,.06)'; g.fillRect(x + 1, y + 1, bw - 2, 22); g.fillStyle = 'rgba(255,230,200,.08)'; g.fillRect(x + 1, y + 1, bw - 2, 1.4); g.fillStyle = 'rgba(8,4,18,.5)'; g.fillRect(x, y, 1.2, 24); g.fillRect(x, y + 23, bw, 1.2); if (k > .88) { g.strokeStyle = 'rgba(8,4,18,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 14, y + 1); g.lineTo(x + 20, y + 9); g.lineTo(x + 15, y + 15); g.stroke(); } }
      g.fillStyle = 'rgba(214,164,84,.55)'; g.fillRect(0, h * .3, w, 2); g.fillRect(0, h * .3 + 31, w, 2); wrap(() => { for (let i = 0; i < 31; i++) { const x = i * 20 + 5, y = h * .3 + 16; g.fillStyle = g.strokeStyle = i % 4 ? 'rgba(222,176,98,.55)' : 'rgba(80,170,176,.6)'; g.lineWidth = 1.6; switch (i % 5) { case 0: disc(g, x + 5, y - 3, 4.4, 4.4, g.fillStyle); g.fillRect(x + 1, y + 4, 9, 2); break; case 1: g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 4); g.lineTo(x + 6, y); g.lineTo(x + 9, y - 4); g.lineTo(x + 12, y); g.stroke(); g.fillRect(x, y + 5, 12, 2); break; case 2: poly(g, [[x, y + 7], [x + 5.5, y - 8], [x + 11, y + 7]], g.fillStyle); break; case 3: g.beginPath(); g.ellipse(x + 5.5, y - 1, 6, 3.4, 0, 0, TAU); g.stroke(); disc(g, x + 5.5, y - 1, 1.8, 1.8, g.fillStyle); g.fillRect(x + 4.6, y + 3, 1.8, 5); break; default: g.beginPath(); g.arc(x + 5.5, y - 5, 3, 0, TAU); g.stroke(); g.fillRect(x + 4.7, y - 2, 1.7, 10); g.fillRect(x + 1.5, y, 8, 1.7); } } });
    },
    near(g, w, h, wrap) {                                  // painted pillars, a watching statue, sealed jars
      const st = ['#3f364c', '#665a72', '#8e7f92'], gold = ['#8a6020', '#d4a044', '#ffe08c'];
      wrap(() => {
        for (let i = 0; i < 4; i++) { const x = i * 205; g.fillStyle = st[0]; g.fillRect(x, 0, 36, h); g.fillStyle = st[1]; g.fillRect(x, 0, 26, h); g.fillStyle = st[2]; g.fillRect(x + 2, 0, 5, h); g.fillStyle = 'rgba(20,10,30,.3)'; for (let k = 0; k < 3; k++) g.fillRect(x + 11 + k * 8, 0, 1.4, h);
          for (const [y, c] of [[52, '#2f8a94'], [58, gold[1]], [64, '#b34a38'], [h - 92, gold[1]], [h - 86, '#2f8a94']]) { g.fillStyle = c; g.fillRect(x, y, 36, 5); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(x + 26, y, 10, 5); }
          poly(g, [[x - 9, 22], [x + 45, 22], [x + 36, 50], [x, 50]], gold[0]); poly(g, [[x - 9, 22], [x + 30, 22], [x + 25, 50], [x, 50]], gold[1]); for (let k = 0; k < 5; k++) poly(g, [[x - 5 + k * 10, 24], [x + 3 + k * 10, 24], [x + 3 + k * 8, 47]], k % 2 ? '#2f8a94' : gold[2]); g.fillStyle = st[1]; g.fillRect(x - 12, 14, 60, 9); g.fillStyle = st[2]; g.fillRect(x - 12, 14, 60, 2);
          const lx = LAMPS.tomb[i]; g.fillStyle = '#5a3a20'; g.fillRect(lx - 2, 104, 4, 24); g.fillStyle = gold[1]; g.fillRect(lx - 6, 100, 12, 5); g.fillRect(lx - 4, 116, 8, 2.4); }
        for (const [x, s] of [[142, 0], [552, 1]]) {              // a cat of black stone and gold, keeping watch
          const f = h - 62; g.fillStyle = st[0]; g.fillRect(x - 24, f - 12, 50, 74); g.fillStyle = st[1]; g.fillRect(x - 24, f - 12, 42, 74); g.fillStyle = gold[1]; g.fillRect(x - 24, f - 12, 50, 3.4);
          const k = '#17121f', l = '#3a3148'; g.fillStyle = k; g.beginPath(); g.moveTo(x - 15, f - 12); g.quadraticCurveTo(x - 17, f - 40, x - 3, f - 56); g.lineTo(x + 9, f - 56); g.quadraticCurveTo(x + 14, f - 34, x + 13, f - 12); g.fill(); g.fillStyle = l; g.fillRect(x + 8, f - 40, 3, 28); disc(g, x + 4, f - 62, 10, 9, k); poly(g, [[x - 6, f - 66], [x - 4, f - 82], [x + 3, f - 69]], k); poly(g, [[x + 5, f - 69], [x + 12, f - 82], [x + 14, f - 65]], k); disc(g, x + 13, f - 59, 4, 3, k); disc(g, x + 8, f - 63, 2.2, 1.7, '#ffd23f'); g.fillStyle = gold[1]; g.fillRect(x - 6, f - 53, 18, 3.6); g.fillStyle = '#2f8a94'; g.fillRect(x - 6, f - 49, 18, 2); disc(g, x + 5, f - 45, 2.6, 2.6, gold[2]);
        }
        for (const [x0, n] of [[320, 3], [732, 3]]) for (let i = 0; i < n; i++) { const x = x0 + i * 24, f = h - 50; g.fillStyle = ['#a8643c', '#c9a468', '#7c8a94'][i]; g.beginPath(); g.moveTo(x - 7, f - 30); g.quadraticCurveTo(x - 13, f - 14, x - 6, f + 6); g.lineTo(x + 6, f + 6); g.quadraticCurveTo(x + 13, f - 14, x + 7, f - 30); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 4, f - 28, 5, 32); g.fillStyle = gold[1]; g.fillRect(x - 9, f - 20, 17, 2.6); disc(g, x, f - 33, 7, 5.4, gold[0]); disc(g, x - 1.4, f - 34.4, 5, 3.4, gold[1]); }
      });
    }
  }
};

/* what moves: flames, shafts, glow worms, dust */
const CAVE_LIFE = {
  burrow(near, t) {
    near((x, i) => { for (const lx of LAMPS.burrow) { const f = .52 + Math.sin(t * 7 + lx + i) * .05; softGlow(x + lx, 83, 92, '#ffb45c', f * .62); softGlow(x + lx, 83, 24, '#ffe7a8', f); } softGlow(x + 92, VH - 120, 34, '#ffcf7a', .34); softGlow(x + 604, VH - 125, 38, '#ffcf7a', .34); poly(ctx, [[x + 372, 0], [x + 408, 0], [x + 486, VH], [x + 382, VH]], 'rgba(255,236,176,' + (.10 + Math.sin(t * .6 + i) * .025) + ')'); });
    dust(t, '#ffe2ae', 26);
  },
  hollow(near, t) {
    near((x, i) => { for (const [a, b] of [[62, 134], [220, 160], [334, 132], [590, 142], [712, 164]]) softGlow(x + a, b, 34, '#4fe0bf', .30 + Math.sin(t * 1.4 + a + i) * .08); for (const lx of [110, 280, 410, 500, 680, 780]) silkThreads(x + lx, lx, '#7ff5d0', t); });
    dust(t, '#8ff5d6', 34, 1);
  },
  serpent(near, t) { near(x => { disc(ctx, x + 672, VH * .5 + Math.sin(640 / 820 * TAU * 2) * 24 - 7, 1.8, 1.8, 'rgba(198,255,107,' + (.55 + Math.sin(t * 1.3) * .4) + ')'); }); dust(t, '#ffe6b0', 40); },
  tomb(near, t) { near((x, i) => { for (const lx of LAMPS.tomb) { const s = Math.sin(t * 11 + lx + i); softGlow(x + lx, 92, 66, '#ff9a3c', .44 + s * .05); poly(ctx, [[x + lx - 5, 100], [x + lx - 6, 92], [x + lx + s * 1.4, 80 + s], [x + lx + 6, 93], [x + lx + 5, 100]], '#ff8a2c'); poly(ctx, [[x + lx - 3, 100], [x + lx - 2, 94], [x + lx + s, 87], [x + lx + 3, 95], [x + lx + 3, 100]], '#ffe27a'); } }); dust(t, '#ffd9a0', 18); }
};
function dust(t, color, n, up) { ctx.fillStyle = color; for (let i = 0; i < n; i++) { const k = (t * (.02 + hash2(i, 3) * .03) + hash2(i, 1)) % 1, a = Math.sin(k * Math.PI) * (.25 + hash2(i, 6) * .4), z = 1 + hash2(i, 4) * 1.2; ctx.globalAlpha = a; ctx.fillRect(((hash2(i, 2) * VW + Math.sin(t * .4 + i) * 16 - G.cam.x * .4) % VW + VW) % VW, (up ? 1 - k : k) * VH, z, z); } ctx.globalAlpha = 1; }

function drawCave(b, camX, t) {
  const kind = b.cave; ctx.save(); ctx.translate(-OX, -OY); ctx.imageSmoothingEnabled = true;
  const each = (layer, fn) => { const [w, par] = STRIP[layer], s = camX * par; for (let i = Math.floor(s / w); i * w - s < VW; i++) fn(i * w - s, i); };
  for (const layer of ['far', 'near']) { const c = caveStrip(kind, layer); each(layer, x => ctx.drawImage(c, x, 0, STRIP[layer][0] + .3, VH)); if (layer === 'far') { ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(0, 0, VW, VH); } }
  CAVE_LIFE[kind](fn => each('near', fn), t);
  const v = ctx.createLinearGradient(0, 0, 0, VH); v.addColorStop(0, 'rgba(10,4,14,.34)'); v.addColorStop(.3, 'rgba(10,4,14,0)'); v.addColorStop(1, 'rgba(10,4,14,.12)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
