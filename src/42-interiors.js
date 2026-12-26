/* =====================================================================
   INTERIORS  -  the six places the road runs through: a hay barn, a cave
   of paintings, a sandstone hall, a waterfall grotto, a cave of ice and a
   ship held in the ice. Painted like the caverns, a far wall and a near one.
   ===================================================================== */
Object.assign(LAMPS, { barn: [118, 408, 700], hall: [58, 263, 468, 673], wreck: [150, 560] });
/* a soft cone of light, for anything painted once */
function beam(g, pts, color, a) { const v = g.createLinearGradient(0, pts[0][1], 0, pts[2][1]); v.addColorStop(0, hexA(color, a)); v.addColorStop(1, hexA(color, 0)); poly(g, pts, v); }
function glowOn(g, x, y, r, color, a) { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, hexA(color, a)); v.addColorStop(1, hexA(color, 0)); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); }

/* a raised timber floor for whatever is stored here: boards on top, posts and shadow underneath */
function deckFloor(g, w, h, y, wood) {
  g.fillStyle = shadeHex(wood[0], -6); g.fillRect(-w, y, w * 3, h - y); for (let i = 0; i < 28; i++) { const x = i * w / 28; g.fillStyle = i % 3 ? wood[0] : shadeHex(wood[1], -22); g.fillRect(x + 1, y + 8, w / 28 - 2, h); g.fillStyle = 'rgba(255,220,170,.08)'; g.fillRect(x + 1, y + 8, 1.4, h); }
  g.fillStyle = 'rgba(10,4,8,.4)'; g.fillRect(-w, y + 8, w * 3, 7); g.fillStyle = wood[1]; g.fillRect(-w, y - 1, w * 3, 9); g.fillStyle = wood[2]; g.fillRect(-w, y - 1, w * 3, 5); g.fillStyle = wood[3]; g.fillRect(-w, y - 1, w * 3, 1.6); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(30,12,6,.5)'; g.fillRect(i * w / 16 + 9, y - 1, 1.2, 9); disc(g, i * w / 16 + 13, y + 5.6, .9, .9, '#2a1810'); disc(g, i * w / 16 + 5, y + 5.6, .9, .9, '#2a1810'); }
}

Object.assign(CAVE_ART, {
  barn: {
    far(g, w, h, wrap) {                                   // weathered boards, and a loft full of hay under the roof
      g.fillStyle = grade(g, h, ['#4a2c1a', '#7c4f2e', '#9a683e']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 31; i++) { const x = i * 20, k = hash2(i, 2); g.fillStyle = k > .6 ? 'rgba(255,206,140,.09)' : k < .3 ? 'rgba(40,16,6,.16)' : 'rgba(40,16,6,.05)'; g.fillRect(x, 0, 19, h); g.fillStyle = 'rgba(30,12,4,.55)'; g.fillRect(x + 19, 0, 1.2, h); g.fillStyle = 'rgba(255,214,150,.13)'; g.fillRect(x, 0, 1, h); g.strokeStyle = 'rgba(40,16,6,.24)'; g.lineWidth = .9; for (let j = 0; j < 5; j++) { const y = hash2(i, j + 5) * h; g.beginPath(); g.moveTo(x + 5 + j * 2, y); g.quadraticCurveTo(x + 9 + j, y + 16, x + 6 + j * 2, y + 34); g.stroke(); } if (k > .72) { const y = 40 + hash2(i, 8) * 130; g.beginPath(); g.ellipse(x + 10, y, 2.6, 4.4, 0, 0, TAU); g.stroke(); disc(g, x + 10, y, 1.3, 2.4, '#4a2a16'); } }
      wrap(() => {
        for (const x of [66, 276, 486]) {                    // windows, with the fields outside
          const y = 66; g.fillStyle = '#3f2414'; g.fillRect(x - 6, y - 6, 72, 60); g.save(); g.beginPath(); g.rect(x, y, 60, 48); g.clip(); g.fillStyle = grade(g, h, ['#7cc4f0', '#9fd8f7', '#d8f0fa', '#eef7e0']); g.fillRect(x, y, 60, 48); disc(g, x + 44, y + 12, 6, 6, '#fff6d0'); disc(g, x + 16, y + 15, 10, 4, '#ffffff'); disc(g, x + 24, y + 13, 8, 5, '#ffffff'); poly(g, [[x, y + 34], [x + 18, y + 20], [x + 34, y + 34]], '#a9bfd8'); disc(g, x + 14, y + 52, 34, 20, '#8cc468'); disc(g, x + 54, y + 54, 32, 24, '#6fae50'); disc(g, x + 48, y + 30, 6, 7, '#3f8a42'); disc(g, x + 47, y + 28, 4, 4, '#69b04c'); g.restore();
          g.fillStyle = '#8a5a34'; g.fillRect(x + 28.6, y, 3, 48); g.fillRect(x, y + 22, 60, 3); g.fillStyle = '#a8743f'; g.fillRect(x - 6, y - 6, 72, 4); g.fillRect(x - 6, y - 6, 4, 60); g.fillRect(x - 9, y + 52, 78, 5); g.fillStyle = '#d09a5c'; g.fillRect(x - 9, y + 52, 78, 1.4);
          beam(g, [[x, y + 54], [x + 60, y + 54], [x + 168, h], [x + 46, h]], '#fff0b8', .34);
        }
        const tool = (x, y) => { g.fillStyle = '#3f2414'; g.fillRect(x - 6, y - 4, 46, 4); g.fillStyle = '#c99656'; g.fillRect(x, y, 2.4, 62); g.fillStyle = '#6c6a74'; g.fillRect(x - 4, y + 60, 10, 2); for (const d of [-4, 0, 4]) g.fillRect(x + d, y + 60, 1.8, 13); g.fillStyle = '#c99656'; g.fillRect(x + 28, y, 2.4, 54); poly(g, [[x + 22, y + 52], [x + 36, y + 52], [x + 34, y + 70], [x + 29, y + 75], [x + 24, y + 70]], '#7d7a86'); g.strokeStyle = '#d8b070'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + 15, y + 15, 6.4, 9, 0, 0, TAU); g.stroke(); };
        tool(190, 82); tool(604, 86);
      });
    },
    near(g, w, h, wrap) {                                  // posts and braces, bales, a stall and a cart wheel
      const wood = ['#3a2112', '#7a4c2a', '#a87240', '#cf9a5c'];
      const post = x => { g.fillStyle = wood[0]; g.fillRect(x - 1.5, 0, 22, h); g.fillStyle = wood[1]; g.fillRect(x, 0, 17, h); g.fillStyle = wood[2]; g.fillRect(x, 0, 6, h); g.fillStyle = wood[3]; g.fillRect(x, 0, 1.6, h); g.strokeStyle = 'rgba(40,18,8,.4)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 8 + k % 3 * 3, 40 + k * 38); g.lineTo(x + 7 + k % 3 * 3, 62 + k * 38); g.stroke(); } };
      const bale = (x, y, s = 1) => { const bw = 46 * s, bh = 27 * s; g.fillStyle = '#8a6420'; g.fillRect(x - 1, y - bh - 1, bw + 2, bh + 2); g.fillStyle = '#d9ac48'; g.fillRect(x, y - bh, bw, bh); g.fillStyle = '#f0cc6e'; g.fillRect(x, y - bh, bw, 5 * s); g.fillStyle = '#b98a30'; g.fillRect(x, y - 5 * s, bw, 5 * s); for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? '#b98a30' : '#f8dc8a'; g.fillRect(x + 1 + hash2(k, x) * (bw - 7), y - bh + 3 + hash2(x, k) * (bh - 6), 5, 1); } g.fillStyle = '#7a5420'; g.fillRect(x + bw * .27, y - bh, 1.8, bh); g.fillRect(x + bw * .7, y - bh, 1.8, bh); for (let k = 0; k < 6; k++) { g.fillStyle = '#e8c262'; g.fillRect(x + k * bw / 6, y - bh - 2 - hash2(k, x) * 3, 1.2, 4); } };
      wrap(() => {
        g.fillStyle = wood[0]; g.fillRect(-w, 28, w * 3, 17); g.fillStyle = wood[1]; g.fillRect(-w, 28, w * 3, 14); g.fillStyle = wood[3]; g.fillRect(-w, 28, w * 3, 2);
        for (let k = 0; k < 9; k++) { const x = 235 + k * 27; disc(g, x, 23, 22, 13 + hash2(k, 4) * 7, k % 2 ? '#c99a3c' : '#d9ac48'); } for (let k = 0; k < 70; k++) { g.strokeStyle = k % 3 ? '#f0cc6e' : '#a87c2c'; g.lineWidth = 1; const x = 226 + hash2(k, 1) * 238, y = 12 + hash2(1, k) * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 - hash2(k, 7) * 10, y + 6 + hash2(7, k) * 8); g.stroke(); }
        for (const x of [22, 210, 474, 640]) { post(x); for (const d of [-1, 1]) { const sx = x + (d > 0 ? 17 : 0); poly(g, [[sx, 92], [sx, 78], [sx + d * 34, 44], [sx + d * 48, 44]], wood[0]); poly(g, [[sx, 90], [sx, 80], [sx + d * 36, 44], [sx + d * 46, 44]], wood[1]); } }
        const f = h - 74; deckFloor(g, w, h, f, wood); bale(256, f); bale(304, f); bale(280, f - 28); bale(352, f, .9); bale(734, f); bale(760, f - 28); bale(782, f);
        for (const y of [f - 34, f - 16]) { g.fillStyle = wood[0]; g.fillRect(496, y, 144, 9); g.fillStyle = wood[2]; g.fillRect(496, y, 144, 7); g.fillStyle = wood[3]; g.fillRect(496, y, 144, 1.4); } for (const x of [530, 596]) { g.fillStyle = wood[1]; g.fillRect(x, f - 40, 9, 60); g.fillStyle = wood[2]; g.fillRect(x, f - 40, 3, 60); }
        g.strokeStyle = wood[0]; g.lineWidth = 7; g.beginPath(); g.arc(150, f - 22, 26, 0, TAU); g.stroke(); g.strokeStyle = wood[2]; g.lineWidth = 4; g.beginPath(); g.arc(150, f - 22, 26, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .2; g.beginPath(); g.moveTo(150, f - 22); g.lineTo(150 + Math.cos(a) * 25, f - 22 + Math.sin(a) * 25); g.stroke(); } disc(g, 150, f - 22, 6, 6, wood[0]); disc(g, 150, f - 22, 4, 4, wood[3]);
        for (const x of [62, 420]) { g.fillStyle = '#8f98a6'; poly(g, [[x, f - 18], [x + 20, f - 18], [x + 17, f + 4], [x + 3, f + 4]], '#7f8896'); poly(g, [[x, f - 18], [x + 9, f - 18], [x + 9, f + 4], [x + 3, f + 4]], '#b9c2ce'); g.strokeStyle = '#5a6270'; g.lineWidth = 1.4; g.beginPath(); g.arc(x + 10, f - 18, 10, Math.PI, TAU); g.stroke(); disc(g, x + 10, f - 18, 10, 2.4, '#eef4fa'); }
        for (const x of LAMPS.barn) { g.strokeStyle = '#2a160c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 44); g.lineTo(x, 62); g.stroke(); g.fillStyle = '#2f1a0e'; g.fillRect(x - 6, 61, 12, 3); g.fillRect(x - 6, 78, 12, 3); g.fillStyle = '#ffe29a'; g.fillRect(x - 4.5, 64, 9, 14); }
      });
    }
  },
  paint: {
    far(g, w, h, wrap) {
      g.fillStyle = grade(g, h, ['#6b3820', '#a8633a', '#cf8a52']); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) seam(g, w, h * (.06 + i * .11), 8, 1 + i % 3, ['rgba(255,208,150,.16)', 'rgba(90,34,14,.17)', 'rgba(230,140,84,.18)'][i % 3], 8 + hash2(i, 3) * 14);
      wrap(() => {
        const red = '#7f2a18', dark = '#4a1c14', pale = '#fbe6c4';
        const herd = (x, y, s, d, c) => { g.save(); g.translate(x, y); g.scale(s * d, s); g.fillStyle = g.strokeStyle = c; g.beginPath(); g.moveTo(-20, -2); g.quadraticCurveTo(-12, -10, 2, -8); g.quadraticCurveTo(12, -13, 18, -8); g.lineTo(27, -9); g.lineTo(30, -4); g.lineTo(20, -1); g.quadraticCurveTo(12, 6, -14, 5); g.closePath(); g.fill(); g.lineWidth = 2; for (const [a, b] of [[-16, -21], [-12, -9], [9, 15], [13, 10]]) { g.beginPath(); g.moveTo(a, 3); g.lineTo(b, 19); g.stroke(); } g.lineWidth = 1.6; g.beginPath(); g.moveTo(21, -9); g.quadraticCurveTo(17, -22, 8, -23); g.moveTo(22, -9); g.quadraticCurveTo(22, -20, 15, -26); g.moveTo(-20, -2); g.quadraticCurveTo(-27, 0, -26, 8); g.stroke(); g.restore(); };
        herd(96, 92, 1.25, 1, red); herd(160, 118, .9, 1, dark); herd(44, 124, .8, 1, dark); herd(404, 100, 1.1, -1, red); herd(350, 128, .75, -1, dark);
        const man = (x, y, a) => { g.strokeStyle = dark; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 13); g.lineTo(x - 8, y + 24); g.moveTo(x - 2, y + 13); g.lineTo(x + 5, y + 24); g.moveTo(x, y + 4); g.lineTo(x + 10, y + 1 + a); g.moveTo(x, y + 4); g.lineTo(x - 8, y + 9); g.stroke(); disc(g, x, y - 4, 3.2, 3.6, dark); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 3, y + 6 + a); g.lineTo(x + 28, y - 5 + a); g.stroke(); };
        man(232, 106, 0); man(258, 114, 2);
        for (let k = 0; k < 6; k++) { const x = 486 + (k % 3) * 27, y = 86 + Math.floor(k / 3) * 38 + (k % 2) * 7, c = k % 2 ? pale : '#e8b070'; glowOn(g, x, y, 20, k % 2 ? '#fbe6c4' : '#e8b070', .34); disc(g, x, y, 6.6, 7, c); for (let f = 0; f < 4; f++) { g.save(); g.translate(x, y); g.rotate(-.42 + f * .27); g.fillStyle = c; g.beginPath(); g.roundRect(-1.4, -17 + Math.abs(f - 1.4) * 1.8, 2.9, 13, 1.4); g.fill(); g.restore(); } g.save(); g.translate(x, y); g.rotate(1.1); g.fillStyle = c; g.beginPath(); g.roundRect(-1.4, -13, 3, 10, 1.4); g.fill(); g.restore(); }
        g.strokeStyle = '#e8a040'; g.lineWidth = 2.4; g.beginPath(); g.arc(300, 62, 11, 0, TAU); g.stroke(); disc(g, 300, 62, 6, 6, '#e8a040'); for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.beginPath(); g.moveTo(300 + Math.cos(a) * 15, 62 + Math.sin(a) * 15); g.lineTo(300 + Math.cos(a) * 21, 62 + Math.sin(a) * 21); g.stroke(); }
      });
    },
    near(g, w, h, wrap) {                                  // overhangs, a fire ring, clay pots, and the sun through a hole in the roof
      const rock = ['#6b3820', '#955632', '#c98650'];
      wrap(() => {
        beam(g, [[372, 0], [424, 0], [530, h], [350, h]], '#ffe6a8', .5); beam(g, [[388, 0], [408, 0], [470, h], [396, h]], '#fff4cf', .34);
        for (let i = 0; i < 12; i++) if (i !== 5) hangRock(g, i * 70 + 26, 30 + hash2(i, 2) * 40, 30, rock); for (let i = 0; i < 12; i++) { const x = i * 70; disc(g, x, -8, 48, 25 + hash2(i, 5) * 9, rock[0]); disc(g, x - 5, -13, 44, 25 + hash2(i, 5) * 9, rock[1]); }
        const f = h - 74; for (let i = 0; i < 13; i++) { const x = i * 68; disc(g, x, h + 14, 62, 86 + hash2(i, 6) * 7, rock[0]); } for (let i = 0; i < 13; i++) { const x = i * 68; disc(g, x - 6, h + 17, 58, 86 + hash2(i, 6) * 7, rock[1]); disc(g, x - 14, f + 5 + hash2(i, 2) * 4, 22, 2.4, rock[2]); }
        for (const [x, k] of [[60, 1], [300, .8], [566, 1.1], [760, .9]]) { standRock(g, x, h, 40 + 74 * k, 40, rock); standRock(g, x + 32, h, 40 + 44 * k, 30, rock); }
        for (const [x, s, c] of [[196, 1, '#b8623a'], [224, .74, '#d08a50'], [672, .9, '#c4784a'], [650, .66, '#a8522e']]) { const y = f + 4; g.fillStyle = shadeHex(c, -34); g.beginPath(); g.moveTo(x - 6 * s, y - 30 * s); g.bezierCurveTo(x - 20 * s, y - 20 * s, x - 14 * s, y, x - 7 * s, y); g.lineTo(x + 7 * s, y); g.bezierCurveTo(x + 14 * s, y, x + 20 * s, y - 20 * s, x + 6 * s, y - 30 * s); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 6 * s, y - 30 * s); g.bezierCurveTo(x - 19 * s, y - 20 * s, x - 13 * s, y - 1, x - 7 * s, y - 1); g.lineTo(x + 2 * s, y - 1); g.bezierCurveTo(x + 7 * s, y - 8 * s, x + 9 * s, y - 20 * s, x + 2 * s, y - 30 * s); g.fill(); g.fillStyle = shadeHex(c, 28); g.fillRect(x - 8 * s, y - 32 * s, 16 * s, 3.4 * s); g.strokeStyle = '#fbe6c4'; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(x - 11 * s + k * 3.6 * s, y - 16 * s + (k % 2) * 4 * s); g.stroke(); }
        for (let k = -2; k < 3; k++) cobble(g, 470 + k * 10, f + 6 - Math.abs(k), 6, ['#5a4438', '#86685a', '#b0948a'], k + 5); g.strokeStyle = '#4a2a18'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(458, f + 2); g.lineTo(481, f - 6); g.moveTo(482, f + 2); g.lineTo(459, f - 6); g.stroke();
      });
    }
  },
  hall: {
    far(g, w, h, wrap) {                                   // a palace wall with tall windows on the sunset
      g.fillStyle = grade(g, h, ['#5a3038', '#8f5248', '#b8765a']); g.fillRect(0, 0, w, h);
      for (let row = 0, y = 0; y < h; row++, y += 17) for (let i = -1; i < 16; i++) { const bw = w / 15.5, k = hash2((i + 31) % 31, row); g.fillStyle = k > .55 ? 'rgba(255,214,170,.09)' : 'rgba(50,14,24,.10)'; g.fillRect(i * bw + (row % 2) * bw / 2 + 1, y + 1, bw - 2, 15); g.fillStyle = 'rgba(255,224,190,.10)'; g.fillRect(i * bw + (row % 2) * bw / 2 + 1, y + 1, bw - 2, 1.2); }
      wrap(() => { for (let i = 0; i < 4; i++) {
        const x = 78 + i * 155, y = 82; const arch = (r, top) => { g.beginPath(); g.moveTo(x - r, h); g.lineTo(x - r, y); g.quadraticCurveTo(x - r, y - r * .9, x, y - r * 1.5 - top); g.quadraticCurveTo(x + r, y - r * .9, x + r, y); g.lineTo(x + r, h); g.closePath(); };
        g.fillStyle = '#4a2430'; arch(42, 2); g.fill(); g.fillStyle = '#d99a6c'; arch(38, 0); g.fill(); g.fillStyle = '#8a4a44'; arch(34, 0); g.fill(); g.save(); arch(31, 0); g.clip(); g.fillStyle = grade(g, h, ['#7a3a6a', '#e0685a', '#ffb060', '#ffe09a', '#ffe09a']); g.fillRect(x - 40, 0, 80, h); disc(g, x + 8 - i * 5, 118, 13, 13, '#fff0c0'); glowOn(g, x + 8 - i * 5, 118, 40, '#fff0c0', .5); poly(g, [[x - 40, 158], [x - 18, 128], [x + 2, 150], [x + 20, 134], [x + 40, 156], [x + 40, h], [x - 40, h]], '#a8505a'); disc(g, x - 10, 192, 46, 34, '#7c3848'); g.fillStyle = '#5a2838'; g.fillRect(x + 14, 136, 2, 24); disc(g, x + 15, 135, 12, 3.4, '#5a2838'); g.restore();
        g.fillStyle = '#5a2c38'; g.fillRect(x - 1.4, 54, 2.8, 140); g.fillRect(x - 32, 108, 64, 2.6); g.fillStyle = '#e0a878'; g.fillRect(x - 44, 184, 88, 6); g.fillStyle = '#6e3a40'; g.fillRect(x - 44, 190, 88, 3);
        beam(g, [[x - 31, 150], [x + 31, 150], [x + 96, h], [x - 4, h]], '#ffd694', .4);
      } });
    },
    near(g, w, h, wrap) {                                  // columns, banners of the lion, shields and braziers
      const st = ['#6a3a40', '#a86a58', '#d89c74', '#f4c89a'];
      wrap(() => {
        g.fillStyle = st[0]; g.fillRect(-w, 0, w * 3, 26); g.fillStyle = st[1]; g.fillRect(-w, 0, w * 3, 22); for (let k = 0; k < 41; k++) { g.fillStyle = k % 2 ? '#c9803e' : '#8a3a40'; poly(g, [[k * 20, 6], [k * 20 + 10, 18], [k * 20 + 20, 6]], g.fillStyle); } g.fillStyle = st[3]; g.fillRect(-w, 21, w * 3, 1.6);
        for (const [y, k, c] of [[h - 76, 9, 0], [h - 67, 12, 1], [h - 55, 60, 2]]) { g.fillStyle = ['#8a5048', '#78443f', '#643839'][c]; g.fillRect(-w, y, w * 3, k); g.fillStyle = ['#e0a878', '#c08a68', '#a87258'][c]; g.fillRect(-w, y, w * 3, 1.6); for (let x = c * 23; x < w; x += 51.25) { g.fillStyle = 'rgba(50,14,24,.35)'; g.fillRect(x, y + 1.6, 1.2, k); } }
        for (let i = 0; i < 4; i++) {
          const x = i * 205; g.fillStyle = st[0]; g.fillRect(x - 1, 26, 34, h); g.fillStyle = st[1]; g.fillRect(x, 26, 27, h); g.fillStyle = st[2]; g.fillRect(x + 2, 26, 12, h); g.fillStyle = st[3]; g.fillRect(x + 4, 26, 3, h); for (let y = 70; y < h; y += 34) { g.fillStyle = 'rgba(70,24,34,.4)'; g.fillRect(x, y, 32, 1.4); }
          for (const [y, d, k] of [[26, 9, 8], [34, 5, 6], [40, 2, 4], [h - 92, 3, 5], [h - 87, 7, 9]]) { g.fillStyle = st[0]; g.fillRect(x - d, y, 32 + d * 2, k); g.fillStyle = st[2]; g.fillRect(x - d, y, 32 + d * 2, k - 1.6); g.fillStyle = st[3]; g.fillRect(x - d, y, 32 + d * 2, 1.4); }
          const bx = LAMPS.hall[i], f = h - 80; g.fillStyle = '#3f2a34'; poly(g, [[bx - 2, f - 24], [bx + 2, f - 24], [bx + 8, f + 6], [bx - 8, f + 6]], '#4a3440'); poly(g, [[bx - 13, f - 34], [bx + 13, f - 34], [bx + 7, f - 23], [bx - 7, f - 23]], '#8a5a30'); g.fillStyle = '#e0a848'; g.fillRect(bx - 14, f - 36, 28, 3);
          const cx = x + 124, y = 40, red = i % 2; g.fillStyle = '#5a3a20'; g.fillRect(cx - 22, y - 5, 44, 4); disc(g, cx - 23, y - 3, 3, 3, '#ffd23f'); disc(g, cx + 23, y - 3, 3, 3, '#ffd23f'); poly(g, [[cx - 18, y], [cx + 18, y], [cx + 18, y + 84], [cx, y + 68], [cx - 18, y + 84]], red ? '#8a2436' : '#2c4a72'); poly(g, [[cx - 18, y], [cx + 8, y], [cx + 8, y + 75], [cx, y + 68], [cx - 18, y + 84]], red ? '#b83a48' : '#3f689a'); g.strokeStyle = '#ffd23f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 15, y + 2); g.lineTo(cx - 15, y + 77); g.lineTo(cx, y + 63); g.lineTo(cx + 15, y + 77); g.lineTo(cx + 15, y + 2); g.stroke();
          for (let k = 0; k < 10; k++) { const a = k * TAU / 10; disc(g, cx + Math.cos(a) * 9, y + 32 + Math.sin(a) * 9, 4, 4, '#e09a30'); } disc(g, cx, y + 32, 7.6, 7.6, '#ffd77a'); for (const d of [-2.8, 2.8]) disc(g, cx + d, y + 30.6, 1.1, 1.3, '#4a2418'); poly(g, [[cx - 1.8, y + 34], [cx + 1.8, y + 34], [cx, y + 36.4]], '#4a2418');
        }
      });
    }
  },
  grotto: {
    far(g, w, h, wrap) {
      g.fillStyle = grade(g, h, ['#12333a', '#24605e', '#4a9484']); g.fillRect(0, 0, w, h);
      wrap(() => {
        for (let i = 0; i < 8; i++) { const x = i * 78, k = hash2(i, 3); poly(g, [[x - 40, h], [x - 26, h * .5 - k * 40], [x, h * .34 - k * 30], [x + 24, h * .5], [x + 44, h]], i % 2 ? '#1d4e50' : '#215856'); poly(g, [[x - 40, h], [x - 26, h * .5 - k * 40], [x, h * .34 - k * 30], [x - 8, h * .7], [x - 18, h]], i % 2 ? '#2a6664' : '#2e706a'); }
        for (const x of [176, 470]) { glowOn(g, x + 14, 60, 120, '#c8fff0', .34); beam(g, [[x - 14, 0], [x + 44, 0], [x + 104, h], [x - 54, h]], '#d8fff2', .34); }
        for (let i = 0; i < 60; i++) disc(g, hash2(i, 1) * w, hash2(1, i) * h, 3 + hash2(i, 5) * 9, 2 + hash2(i, 6) * 4, i % 2 ? 'rgba(130,232,204,.09)' : 'rgba(4,24,32,.13)');
      });
    },
    near(g, w, h, wrap) {                                  // mossy shelves, ferns, glowing caps; the water falls live
      const rock = ['#17383c', '#2c5c5a', '#5a9484'], moss = ['#2f7048', '#58a85c', '#a4dc7c'];
      const fern = (x, y, s) => { for (let k = -3; k < 4; k++) { const a = k * .38; g.strokeStyle = moss[k % 2 ? 1 : 0]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * 14 * s, y - 24 * s, x + Math.sin(a) * 34 * s, y - 20 * s * Math.cos(a) + Math.abs(k) * 4 * s); g.stroke(); for (let j = 2; j < 7; j++) { const u = j / 7, px = x + Math.sin(a) * 34 * s * u, py = y - 24 * s * Math.sin(u * 2.2) * Math.cos(a * .8); disc(g, px, py, 3.4 * s * (1.2 - u), 1.4 * s, moss[1]); } } };
      wrap(() => {
        for (let i = 0; i < 12; i++) hangRock(g, i * 69 + 16, 28 + hash2(i, 2) * 48, 24, rock);
        for (let i = 0; i < 15; i++) { const x = i * 56; disc(g, x, -8, 38, 24 + hash2(i, 5) * 8, moss[0]); disc(g, x - 4, -11, 32, 22 + hash2(i, 5) * 8, moss[1]); for (let k = 0; k < 4; k++) { const vx = x - 16 + k * 10, l = 20 + hash2(i, k) * 46; g.strokeStyle = moss[k % 2]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(vx, 8); g.quadraticCurveTo(vx + 4, 8 + l * .6, vx + 1, 8 + l); g.stroke(); for (let j = 1; j < 5; j++) disc(g, vx + (j % 2 ? 3 : -1), 8 + l * j / 5, 2.4, 1.4, moss[2]); } }
        const f = h - 78; for (const [x, y, sw] of [[-10, f - 30, 130], [330, f - 52, 96], [560, f - 34, 150]]) { poly(g, [[x, y], [x + sw, y], [x + sw - 12, y + 26], [x + sw * .7, h], [x + sw * .2, h], [x + 10, y + 30]], rock[0]); poly(g, [[x, y], [x + sw * .7, y], [x + sw * .56, y + 28], [x + sw * .4, h], [x + sw * .2, h], [x + 10, y + 30]], rock[1]); for (let k = 0; k < sw / 11; k++) { disc(g, x + 5 + k * 11, y, 9, 4.6, moss[0]); disc(g, x + 4 + k * 11, y - 1.4, 8, 3.4, moss[1]); disc(g, x + 2 + k * 11, y - 2.6, 3, 1.2, moss[2]); } }
        fern(70, f - 30, 1); fern(372, f - 52, .9); fern(650, f - 34, 1.1); fern(270, f + 6, 1); fern(500, f + 8, .8);
        for (const [x, y] of [[36, f - 32], [404, f - 54], [604, f - 36], [300, f + 4], [528, f + 6]]) for (const [dx, s] of [[0, 1], [12, .66], [-9, .52]]) { g.fillStyle = '#d6efe0'; g.fillRect(x + dx - 1.6 * s, y - 12 * s, 3.2 * s, 13 * s); disc(g, x + dx, y - 12 * s, 9 * s, 6 * s, '#2fa890'); disc(g, x + dx - 1, y - 13.4 * s, 7.4 * s, 4 * s, '#6cf0cc'); disc(g, x + dx - 2.6 * s, y - 15 * s, 2.6 * s, 1.3 * s, '#e6fff6'); }
      });
    }
  },
  icecave: {
    far(g, w, h, wrap) {
      g.fillStyle = grade(g, h, ['#1c4a8c', '#4a92d0', '#a4dcf4']); g.fillRect(0, 0, w, h);
      wrap(() => { for (let i = 0; i < 26; i++) { const x = hash2(i, 1) * w, y = hash2(1, i) * h, r = 28 + hash2(i, 2) * 44, c = i % 3; poly(g, [[x, y - r * .7], [x + r * .8, y - r * .2], [x + r * .5, y + r * .7], [x - r * .5, y + r * .5], [x - r * .8, y - r * .1]], ['rgba(255,255,255,.07)', 'rgba(16,60,140,.09)', 'rgba(150,230,255,.10)'][c]); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r * .8, y - r * .1); g.lineTo(x, y - r * .7); g.lineTo(x + r * .8, y - r * .2); g.stroke(); }
        for (const [x, c] of [[120, '#c8f4ff'], [330, '#d4c4ff'], [520, '#b0fff0']]) { glowOn(g, x, 96, 110, c, .46); beam(g, [[x - 14, 0], [x + 26, 0], [x + 70, h], [x - 60, h]], '#f0fcff', .3); }
        g.save(); g.globalAlpha = .34; g.fillStyle = '#134074'; g.translate(420, 118); g.beginPath(); g.moveTo(-52, 6); g.quadraticCurveTo(-60, -28, -26, -34); g.quadraticCurveTo(-14, -52, 10, -44); g.quadraticCurveTo(44, -42, 48, -4); g.lineTo(46, 32); g.lineTo(36, 32); g.lineTo(32, 10); g.lineTo(2, 12); g.lineTo(0, 32); g.lineTo(-11, 32); g.lineTo(-13, 8); g.lineTo(-26, 10); g.quadraticCurveTo(-30, 40, -44, 44); g.quadraticCurveTo(-34, 26, -40, 8); g.closePath(); g.fill(); g.strokeStyle = '#eafaff'; g.lineWidth = 4; g.beginPath(); g.moveTo(-42, 4); g.quadraticCurveTo(-66, 32, -78, 6); g.stroke(); g.restore();       // someone very old, asleep in the ice
      });
    },
    near(g, w, h, wrap) {
      const ice = ['#2f70b0', '#78bfe8', '#e4f8ff'], gem = [['#4a7ad0', '#8cc4ff', '#eafaff'], ['#7a5cc8', '#b89cf4', '#f4ecff'], ['#2f9cb0', '#74e4e0', '#ecfffb']];
      const shard = (x, y, l, k, a, c) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[-k, 0], [-k * .8, -l * .84], [0, -l], [k * .9, -l * .8], [k, 0]], c[0]); poly(g, [[-k, 0], [-k * .8, -l * .84], [0, -l], [k * .1, -l * .76], [k * .1, 0]], c[1]); poly(g, [[-k * .8, -l * .84], [0, -l], [k * .1, -l * .76], [-k * .4, -l * .7]], c[2]); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-k * .62, -l * .7, k * .2, l * .5); g.restore(); };
      wrap(() => {
        for (let i = 0; i < 22; i++) { const x = i * 37.3, l = 26 + hash2(i, 2) * 74, k = 7 + hash2(i, 3) * 6; poly(g, [[x - k, 0], [x + k, 0], [x + 1, l]], ice[0]); poly(g, [[x - k, 0], [x + k * .1, 0], [x + 1, l]], ice[1]); poly(g, [[x - k, 0], [x - k * .4, 0], [x + .6, l * .9]], ice[2]); }
        for (let i = 0; i < 14; i++) { disc(g, i * 60, -7, 42, 20, ice[1]); disc(g, i * 60 - 5, -11, 38, 18, ice[2]); }
        const f = h - 70; for (const [x, c] of [[90, 0], [290, 1], [470, 2], [690, 0]]) { glowOn(g, x, f - 40, 74, gem[c][1], .5); for (const [dx, l, k, a] of [[-30, 44, 7, -.5], [28, 52, 8, .46], [-14, 74, 9, -.2], [14, 64, 8, .2], [0, 92, 11, 0]]) shard(x + dx, f + 18, l, k, a, gem[(c + (l % 3 === 1 ? 1 : 0)) % 3]); }
        for (let i = 0; i < 15; i++) { const x = i * 56; disc(g, x, h + 8, 46, 62 + hash2(i, 6) * 16, '#a4d4f0'); disc(g, x - 6, h + 10, 42, 61 + hash2(i, 6) * 16, '#eefaff'); }
      });
    }
  },
  wreck: {
    far(g, w, h, wrap) {                                   // the planks of the hull, and the aurora through the portholes
      g.fillStyle = grade(g, h, ['#33262e', '#5c4442', '#7c5e52']); g.fillRect(0, 0, w, h);
      for (let row = 0, y = -6; y < h; row++, y += 18) { const k = hash2(row, 3); g.fillStyle = k > .5 ? 'rgba(255,214,180,.07)' : 'rgba(10,4,20,.12)'; g.fillRect(0, y, w, 17); g.fillStyle = 'rgba(10,4,16,.55)'; g.fillRect(0, y + 17, w, 1.3); g.fillStyle = 'rgba(255,220,190,.10)'; g.fillRect(0, y, w, 1); for (let i = 0; i < 5; i++) { const x = (i * 124 + row * 47) % w; g.fillStyle = 'rgba(10,4,16,.5)'; g.fillRect(x, y, 1.2, 17); disc(g, x - 4, y + 4, 1.1, 1.1, '#2a1a20'); disc(g, x - 4, y + 13, 1.1, 1.1, '#2a1a20'); disc(g, x + 5, y + 4, 1.1, 1.1, '#2a1a20'); } }
      wrap(() => { for (let i = 0; i < 4; i++) { const x = 80 + i * 155, y = 92; disc(g, x, y, 33, 33, '#2a1c24'); disc(g, x, y, 31, 31, '#8a6834'); disc(g, x - 1, y - 1, 28, 28, '#d0a652'); disc(g, x, y, 24, 24, '#5a4020'); g.save(); g.beginPath(); g.arc(x, y, 22, 0, TAU); g.clip(); g.fillStyle = '#0e2250'; g.fillRect(x - 24, y - 24, 48, 48); for (const [c, d] of [['rgba(90,255,190,.5)', 0], ['rgba(120,200,255,.42)', 7], ['rgba(220,140,255,.36)', 13]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 24, y - 16 + d); g.bezierCurveTo(x - 10, y - 26 + d + i, x + 8, y - 4 + d, x + 24, y - 15 + d); g.lineTo(x + 24, y - 6 + d); g.bezierCurveTo(x + 8, y + 6 + d, x - 10, y - 14 + d, x - 24, y - 6 + d); g.fill(); } for (let k = 0; k < 7; k++) { g.fillStyle = '#fff'; g.fillRect(x - 20 + hash2(i, k) * 40, y - 20 + hash2(k, i) * 20, 1.3, 1.3); } poly(g, [[x - 24, y + 14], [x - 8, y + 2], [x + 4, y + 12], [x + 14, y + 6], [x + 24, y + 15], [x + 24, y + 24], [x - 24, y + 24]], '#cfe6fa'); g.restore(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 19, 3.5, 4.5); g.stroke(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .39; disc(g, x + Math.cos(a) * 26.4, y + Math.sin(a) * 26.4, 1.7, 1.7, '#7a5a28'); } beam(g, [[x - 20, y + 18], [x + 20, y + 18], [x + 74, h], [x - 14, h]], '#a8f0ff', .26); } });
    },
    near(g, w, h, wrap) {                                  // ribs, hammocks, cargo, a chart on the wall, snow blown in
      const wood = ['#33222a', '#6e4e42', '#9a7258', '#c49a74'];
      const crate = (x, y, s) => { g.fillStyle = wood[0]; g.fillRect(x - 1, y - s - 1, s + 2, s + 2); g.fillStyle = '#8a6444'; g.fillRect(x, y - s, s, s); g.fillStyle = '#a87c54'; for (let k = 0; k < 4; k++) g.fillRect(x + 1, y - s + 1 + k * s / 4, s - 2, s / 4 - 1.6); g.fillStyle = '#6e4e38'; g.fillRect(x, y - s, 4, s); g.fillRect(x + s - 4, y - s, 4, s); poly(g, [[x + 4, y - 5], [x + s - 8, y - s], [x + s - 4, y - s + 4], [x + 7, y]], '#6e4e38'); g.fillStyle = '#d0a878'; g.fillRect(x, y - s, s, 1.3); };
      const barrel = (x, y) => { g.fillStyle = wood[0]; g.beginPath(); g.ellipse(x, y - 18, 16, 21, 0, 0, TAU); g.fill(); g.save(); g.beginPath(); g.ellipse(x, y - 18, 14.6, 20, 0, 0, TAU); g.clip(); g.fillStyle = '#8f6040'; g.fillRect(x - 16, y - 40, 32, 42); g.fillStyle = '#b88458'; g.fillRect(x - 11, y - 40, 8, 42); g.fillStyle = 'rgba(40,18,14,.45)'; for (const d of [-9, -3, 4, 10]) g.fillRect(x + d, y - 40, 1, 42); for (const yy of [-32, -21, -9]) { g.fillStyle = '#4c4a58'; g.fillRect(x - 16, y + yy, 32, 3.6); g.fillStyle = '#8c8a9c'; g.fillRect(x - 16, y + yy, 32, 1.1); } g.restore(); };
      wrap(() => {
        const f = h - 76; g.fillStyle = wood[0]; g.fillRect(-w, 0, w * 3, 24); g.fillStyle = wood[1]; g.fillRect(-w, 0, w * 3, 20); g.fillStyle = wood[2]; g.fillRect(-w, 16, w * 3, 3);
        for (let i = 0; i < 6; i++) { const x = i * 136.7 + 10; for (const [c, k, d] of [[wood[0], 24, 0], [wood[1], 19, -1], [wood[2], 5, -7]]) { g.strokeStyle = c; g.lineWidth = k; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x + d, -8); g.quadraticCurveTo(x + 32 + d, h * .5, x + d - 6, h + 8); g.stroke(); } for (let k = 0; k < 6; k++) disc(g, x + 20 * Math.sin((k + .6) / 6.6 * Math.PI) * .8 + 1, 34 + k * 40, 1.6, 1.6, '#c8b090'); }
        g.lineCap = 'round'; for (const [x, c] of [[190, '#b8504a'], [600, '#4a7a9c']]) { g.strokeStyle = '#c4a67c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 12, 60); g.lineTo(x + 6, 92); g.moveTo(x + 104, 60); g.lineTo(x + 84, 92); g.stroke(); g.fillStyle = shadeHex(c, -34); g.beginPath(); g.moveTo(x + 4, 90); g.quadraticCurveTo(x + 45, 136, x + 86, 90); g.quadraticCurveTo(x + 45, 112, x + 4, 90); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x + 4, 90); g.quadraticCurveTo(x + 45, 130, x + 86, 90); g.quadraticCurveTo(x + 45, 112, x + 4, 90); g.fill(); g.strokeStyle = 'rgba(255,240,210,.6)'; g.lineWidth = 2; for (const u of [.3, .5, .7]) { g.beginPath(); g.moveTo(x + 4 + 82 * u - 1, 90 + Math.sin(u * Math.PI) * 11); g.lineTo(x + 4 + 82 * u, 90 + Math.sin(u * Math.PI) * 20); g.stroke(); } }
        const mx = 338, my = 70; g.fillStyle = '#4a3020'; g.fillRect(mx - 3, my - 3, 72, 50); g.fillStyle = '#ecd6a4'; g.fillRect(mx, my, 66, 44); disc(g, mx + 18, my + 16, 11, 8, '#c4a468'); disc(g, mx + 48, my + 26, 12, 9, '#c4a468'); g.strokeStyle = '#a8442e'; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(mx + 14, my + 18); g.quadraticCurveTo(mx + 30, my + 40, mx + 50, my + 24); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(mx + 47, my + 21); g.lineTo(mx + 53, my + 27); g.moveTo(mx + 53, my + 21); g.lineTo(mx + 47, my + 27); g.stroke();
        deckFloor(g, w, h, f + 4, wood); crate(300, f + 4, 34); crate(338, f + 4, 28); crate(312, f - 31, 26); barrel(462, f + 4); barrel(494, f + 5); barrel(478, f - 32); crate(734, f + 4, 36); barrel(716, f + 4);
        g.strokeStyle = '#c4a67c'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(410, f + 2 - k * 4, 17 - k, 5, 0, 0, TAU); g.stroke(); }
        for (const x of LAMPS.wreck) { g.strokeStyle = '#2a1c22'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 58); g.stroke(); g.fillStyle = '#2f2028'; g.fillRect(x - 6, 57, 12, 3); g.fillRect(x - 6, 74, 12, 3); g.fillStyle = '#ffe29a'; g.fillRect(x - 4.5, 60, 9, 14); }
        for (let i = 0; i < 12; i++) { const k = hash2(i, 9); if (k < .4) continue; disc(g, i * 70, h + 6, 60, 66 + k * 14, '#b4cfe8'); disc(g, i * 70 - 7, h + 8, 55, 65 + k * 14, '#eef7ff'); }
      });
    }
  }
});

const flame = (x, y, t, s = 1) => { const q = Math.sin(t * 11 + x); poly(ctx, [[x - 7 * s, y], [x - 6 * s, y - 9 * s], [x - 2 * s, y - 12 * s], [x + q * 1.6, y - (23 + q * 2) * s], [x + 4 * s, y - 11 * s], [x + 7 * s, y - 8 * s], [x + 6 * s, y]], '#ff7a2c'); poly(ctx, [[x - 4 * s, y], [x - 3 * s, y - 7 * s], [x + q, y - 14 * s], [x + 3 * s, y - 7 * s], [x + 4 * s, y]], '#ffd75c'); };
const lampLit = (kind, y) => (near, t) => near((x, i) => { for (const lx of LAMPS[kind]) { const f = .5 + Math.sin(t * 7 + lx + i) * .05; softGlow(x + lx, y, 88, '#ffb45c', f * .6); softGlow(x + lx, y, 22, '#ffe7a8', f); } });
Object.assign(CAVE_LIFE, {
  barn(near, t) { lampLit('barn', 71)(near, t); dust(t, '#ffe9b0', 46); },
  paint(near, t) { near(x => { const y = VH - 74; softGlow(x + 470, y - 8, 104, '#ff9a4a', .5 + Math.sin(t * 8) * .05); flame(x + 470, y, t, 1.15); }); dust(t, '#ffe0a4', 34); },
  hall(near, t) { near((x, i) => { for (const lx of LAMPS.hall) { softGlow(x + lx, VH - 124, 60, '#ff9a4a', .46 + Math.sin(t * 9 + lx + i) * .05); flame(x + lx, VH - 115, t, 1); } }); dust(t, '#ffd694', 30); },
  grotto(near, t) {
    near((x, i) => {                                      // two falls, with foam where they land
      for (const [fx, w] of [[196, 40], [746, 34]]) {
        const l = x + fx; ctx.fillStyle = 'rgba(120,214,226,.5)'; ctx.fillRect(l, 0, w, VH); ctx.fillStyle = 'rgba(200,250,250,.34)'; ctx.fillRect(l + 4, 0, w * .3, VH); ctx.fillRect(l + w * .62, 0, w * .2, VH);
        for (let k = 0; k < 14; k++) { const u = (t * (.7 + hash2(i + k, 4) * .5) + hash2(k, fx)) % 1; ctx.fillStyle = k % 2 ? 'rgba(255,255,255,.75)' : 'rgba(170,240,246,.7)'; ctx.fillRect(l + 1 + hash2(k, 8) * (w - 4), u * (VH + 60) - 60, 1.8, 26 + hash2(k, 2) * 30); }
        for (let k = 0; k < 9; k++) disc(ctx, l - 8 + k * (w + 16) / 8, VH - 74 + Math.sin(t * 5 + k * 1.7) * 2.4, 10, 6, k % 2 ? 'rgba(255,255,255,.8)' : 'rgba(206,246,248,.8)');
        softGlow(l + w / 2, VH - 86, 56, '#d8fffa', .32);
      }
      for (const [gx, gy] of [[36, 122], [404, 144], [604, 126], [300, 86], [528, 84]]) softGlow(x + gx, VH - gy, 32, '#6cf0cc', .34 + Math.sin(t * 1.6 + gx) * .1);
    }); dust(t, '#d8fff4', 30, 1);
  },
  icecave(near, t) { near((x, i) => { for (const [gx, c] of [[90, '#8cc4ff'], [290, '#b89cf4'], [470, '#74e4e0'], [690, '#8cc4ff']]) { softGlow(x + gx, VH - 116, 62, c, .22 + Math.sin(t * 1.1 + gx) * .08); const k = (t * .4 + gx * .013 + i) % 1; if (k < .3) fourPoint(x + gx + Math.sin(gx) * 14, VH - 130 + Math.cos(gx) * 24, 5 * Math.sin(k / .3 * Math.PI), '#ffffff'); } }); dust(t, '#f0fcff', 40); },
  wreck(near, t) { lampLit('wreck', 67)(near, t); dust(t, '#eef8ff', 44); }
});
