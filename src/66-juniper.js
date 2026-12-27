/* =====================================================================
   66  JUNIPER'S TRAIL  -  ten scenes, two to a kingdom, each with a place
   and a moment of its own. Something happens in every one of them.
   ===================================================================== */
const lynxHair = (x, y, len, a, w, c1, c2) => { const X = x + Math.cos(a) * len, Y = y + Math.sin(a) * len, px = -Math.sin(a) * w, py = Math.cos(a) * w, mx = x + Math.cos(a - .25) * len * .55, my = y + Math.sin(a - .25) * len * .55; poly(ctx, [[x - px, y - py], [mx - px * .8, my - py * .8], [X, Y], [mx + px * .8, my + py * .8], [x + px, y + py]], c1); poly(ctx, [[mx - px * .35, my - py * .35], [X, Y], [mx + px * .5, my + py * .5]], c2); };
function furLock(x, y, s, T, seed) {                        // a lock of lynx fur: a soft fan, pale at the root and dark at the tip
  const sway = Math.sin(T * 3.2 + seed) * .16 + Math.sin(T * 7 + seed * 2) * .06;
  for (let i = 0; i < 9; i++) { const u = i / 8 - .5, a = -.12 + u * 1.15 + sway * (1 + Math.abs(u)); lynxHair(x, y + u * 2 * s, (15 - Math.abs(u) * 9 + hash2(i, seed) * 3) * s, a, 1.7 * s, i % 3 ? '#e6bd84' : '#fff0d2', i % 2 ? '#8d5f38' : '#c08a52'); }
  disc(ctx, x + s, y, 3 * s, 3.4 * s, '#fff3dc');
}
function bellShape(x, y, s, swing) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s); disc(ctx, 0, 6.4, 1.8, 1.8, '#4a3208'); poly(ctx, [[-1.6, -4], [1.6, -4], [4.2, 0], [5, 5], [6.4, 6.6], [-6.4, 6.6], [-5, 5], [-4.2, 0]], '#6b4a08'); poly(ctx, [[-1.2, -3.2], [1.2, -3.2], [3.4, .4], [4.2, 5], [-4.2, 5], [-3.4, .4]], '#f0b92e'); poly(ctx, [[-1.2, -3.2], [0, -3.2], [-1, 5], [-3.6, 5], [-2.8, .4]], '#ffe79a'); ctx.fillStyle = '#a87614'; ctx.fillRect(-4.6, 4.2, 9.2, 1); ctx.restore();
}
const pawInDust = (x, y, s, col, lite) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, .46); drawPaw(1, 2.4, s, lite); drawPaw(0, 0, s, col); ctx.restore(); };
const footInDust = (x, y, s, col, lite) => { for (const [dy, c] of [[.9, lite], [0, col]]) { disc(ctx, x - 4 * s, y + dy, 2.5 * s, 1.5 * s, c); disc(ctx, x + .4 * s, y + dy - .3 * s, 3 * s, 1.1 * s, c); disc(ctx, x + 3.6 * s, y + dy, 2.6 * s, 1.7 * s, c); for (let i = 0; i < 5; i++) disc(ctx, x + (7.2 - Math.abs(i - 1.4) * .5) * s, y + dy + (i - 2) * .8 * s, .9 * s, .55 * s, c); } };

const TRAIL_PROPS = {
  /* a hedge of thorns with a hole torn through it, and fur left all round the hole */
  bramble(a, T, x, y) {
    const hole = (px, py) => Math.hypot((px - x) / 27, (py - y + 16) / 31) < 1;
    const hedge = u => 80 - Math.pow(Math.abs(u), 3) * 26 + Math.sin(u * 7) * 5 + Math.sin(u * 17 + 1) * 3, out = []; for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; out.push([x + u * 104, y - hedge(u)]); } const mouth = []; for (let i = 0; i <= 14; i++) { const q = Math.PI * i / 14; mouth.push([x + Math.cos(q) * 27, y - 12 - Math.sin(q) * 34]); }
    poly(ctx, [[x - 108, y + 2], ...out, [x + 108, y + 2], [x + 27, y + 2], ...mouth, [x - 27, y + 2]], '#173620');
    for (let i = 0; i < 900; i++) { const u = hash2(i, 41) * 2.08 - 1.04, v = hash2(i, 42), top = hedge(clamp(u, -1, 1)), px = x + u * 104, py = y - v * (top + 3); if (hole(px, py + 2)) continue; const lit = v * .75 + hash2(i, 43) * .5 - (u > 0 ? u * .22 : 0), an = -Math.PI / 2 + (hash2(i, 44) - .5) * 2.6 + Math.sin(T * 1.7 + i) * .07, l = 5 + hash2(i, 45) * 4, w = l * .42, c = Math.cos(an), sn = Math.sin(an), col = lit > .95 ? '#a6d667' : lit > .72 ? '#6cae48' : lit > .45 ? '#3f8238' : '#275a2c'; poly(ctx, [[px, py], [px + c * l * .45 - sn * w, py + sn * l * .45 + c * w], [px + c * l, py + sn * l], [px + c * l * .45 + sn * w, py + sn * l * .45 - c * w]], col); }
    for (let i = 0; i < 26; i++) { const u = hash2(i, 47) * 1.9 - .95, py = y - 12 - hash2(i, 48) * (hedge(u) - 16), px = x + u * 100; if (hole(px, py)) continue; for (const [dx, dy] of [[0, 0], [2.6, .8], [1, 2.6]]) disc(ctx, px + dx, py + dy, 1.9, 1.9, '#5a1230'); disc(ctx, px, py - .5, 1.1, 1, '#d8446a'); }
    ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const an = -.15 - hash2(i, 44) * 2.85, r1 = 26 + hash2(i, 45) * 9, x0 = x + Math.cos(an) * r1 * 1.02, y0 = y - 16 + Math.sin(an) * (r1 + 4), bend = (hash2(i, 46) - .5) * 1.5, len = 17 + hash2(i, 47) * 18, x1 = x0 + Math.cos(an + 1.35 + bend) * len, y1 = Math.min(y, y0 + Math.sin(an + 1.35 + bend) * len), cx = (x0 + x1) / 2 + Math.cos(an) * 7, cy = (y0 + y1) / 2 + Math.sin(an) * 7;
      for (const [w, c] of [[3, '#2c1712'], [1.7, '#7a4030'], [.6, '#b5715a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); }
      for (let k = 1; k < 4; k++) { const u = k / 4, qx = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, qy = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1, s = k % 2 ? 1 : -1; poly(ctx, [[qx - 1.5, qy], [qx + 1.5, qy], [qx + s * 2, qy - 5 * s]], '#e6c9a8'); } }
    const g = clamp(a.grow || 0, 0, 1); [[-25, -34, 1.05], [-9, -47, .85], [14, -46, 1], [25, -31, .9], [-28, -14, .8], [28, -12, .7]].forEach(([dx, dy, s], i) => { if (g > i / 6 && i % 2) return; furLock(x + dx, y + dy, s, T, i * 3 + 1); });
  },
  /* the wind takes the fur and shows which way she went */
  furwind(a, T, x, y) {
    const g = clamp(a.grow || 0, 0, 1); if (!g) return;
    for (let i = 0; i < 30; i++) { const k = g * 2.1 - hash2(i, 51) * 1.1; if (k <= 0 || k >= 1) continue; const px = x + k * 330, py = y - 34 - hash2(i, 52) * 34 - Math.sin(k * 3.1) * (26 + hash2(i, 53) * 34) + Math.sin(T * 2.4 + i) * 6, turn = Math.sin(T * 3 + i * 2) * .9; ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - k) * 4, k * 9); ctx.translate(px, py); ctx.rotate(turn); const s = .5 + hash2(i, 54) * .4; for (let j = 0; j < 4; j++) lynxHair(0, 0, 13 * s, -.4 + j * .28, 1.3 * s, j % 2 ? '#e6bd84' : '#fff0d2', '#a87346'); ctx.restore(); }
  },
  /* her collar, hung on a gatepost, with the bell turning in the wind */
  gatepost(a, T, x, y) {
    for (const [px, h] of [[-96, 50], [0, 66], [104, 52]]) { inkBox(x + px - 6, y - h, 12, h, '#6b4a2e'); inkBox(x + px - 6, y - h, 4, h, '#a57a4c'); inkBox(x + px - 7, y - h - 3, 14, 4, '#8a6238'); for (let i = 0; i < 5; i++) inkLine([[x + px + 1 + (i % 3) * 1.6, y - 6 - i * h * .17], [x + px + (i % 3) * 1.6, y - 13 - i * h * .17]], .8, '#4a3220'); }
    for (const yy of [-17, -36]) for (const [x0, x1] of [[-90, -6], [6, 98]]) { poly(ctx, [[x + x0, y + yy], [x + x1, y + yy + 2], [x + x1, y + yy + 7], [x + x0, y + yy + 5]], '#6b4a2e'); poly(ctx, [[x + x0, y + yy], [x + x1, y + yy + 2], [x + x1, y + yy + 3.6], [x + x0, y + yy + 1.6]], '#b58c5a'); }
    if (a.grow !== undefined && a.grow >= 1) return; const sw = Math.sin(T * 2.6) * .22 + Math.sin(T * 5.3) * .08;
    ctx.lineWidth = 4.6; ctx.strokeStyle = '#6e1326'; ctx.beginPath(); ctx.ellipse(x + 1, y - 50, 10.5, 13, .14, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#e0364f'; ctx.stroke(); ctx.lineWidth = .9; ctx.strokeStyle = '#ff9aa8'; ctx.beginPath(); ctx.ellipse(x + 1, y - 50.8, 10.2, 12.6, .14, .4, 2.8); ctx.stroke(); inkBox(x + 8, y - 57, 5, 6, '#d9c06a');
    bellShape(x + 1, y - 32, 1.15, sw); if (Math.sin(T * 2.6) > .93) fourPoint(x + 4, y - 32, 5, '#fff7c4');
  },
  /* an old oak, hollow at the foot, with three scratches beside the opening */
  hollow(a, T, x, y) {
    poly(ctx, [[x - 104, y + 7], [x - 66, y - 10], [x - 56, y - 50], [x - 50, y - 210], [x + 50, y - 210], [x + 58, y - 52], [x + 70, y - 12], [x + 112, y + 8], [x + 40, y + 3], [x - 20, y + 5]], '#2f2119'); poly(ctx, [[x - 98, y + 5], [x - 63, y - 10], [x - 52, y - 50], [x - 46, y - 210], [x + 30, y - 210], [x + 40, y - 52], [x + 52, y - 10], [x + 80, y + 4], [x + 36, y + 1], [x - 20, y + 3]], '#5d4230'); poly(ctx, [[x - 98, y + 5], [x - 63, y - 10], [x - 52, y - 50], [x - 46, y - 210], [x - 26, y - 210], [x - 32, y - 60], [x - 42, y - 12]], '#7d5b40');
    for (let i = 0; i < 46; i++) { const u = hash2(i, 61), bx = x - 48 + u * 92, by = y - 26 - hash2(i, 62) * 180, l = 12 + hash2(i, 63) * 24; inkLine([[bx, by], [bx + (hash2(i, 64) - .5) * 5, by - l * .5], [bx + (hash2(i, 65) - .5) * 4, by - l]], 1.7, i % 3 ? 'rgba(30,18,14,.6)' : 'rgba(178,134,94,.4)'); }
    const hx = x - 16, arch = (w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(hx - w, y + 2); ctx.bezierCurveTo(hx - w * 1.25, y - h * .55, hx - w * .75, y - h, hx - w * .06, y - h); ctx.bezierCurveTo(hx + w * .7, y - h * .98, hx + w * 1.12, y - h * .5, hx + w * .9, y + 2); ctx.fill(); }; arch(28, 68, '#2a1b14'); arch(26, 65, '#94704e'); arch(22, 59, '#4a3222'); arch(20, 56, '#120b12');
    for (let i = 0; i < 26; i++) { const lx = hx - 18 + hash2(i, 66) * 34, ly = y + 1 - hash2(i, 67) * 5; poly(ctx, [[lx - 4, ly], [lx, ly - 2.4], [lx + 4.4, ly - .4], [lx, ly + 1.6]], ['#a8602c', '#c98a3a', '#7c4526'][i % 3]); }
    for (let i = 0; i < 14; i++) disc(ctx, x - 62 + hash2(i, 68) * 126, y - 1 - hash2(i, 69) * 6, 7, 3.4, i % 2 ? '#4f7f3c' : '#3a6632');
    for (const i of [0, 1, 2]) { const sx = x + 19 + i * 7.4; poly(ctx, [[sx - 1.2, y - 72 + i], [sx + 2.2, y - 73 + i], [sx + 5.4, y - 50], [sx + 4.6, y - 40 - i], [sx + 1.6, y - 52]], '#1f120d'); poly(ctx, [[sx, y - 70 + i], [sx + 1.7, y - 70 + i], [sx + 4.6, y - 50], [sx + 4, y - 43 - i], [sx + 2, y - 53]], '#f3d6a6'); }
  },
  rain(a, T, x, y) { ctx.save(); ctx.strokeStyle = 'rgba(190,212,240,.42)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 90; i++) { const px = (hash2(i, 91) * 620 - T * 120 % 620 + 620) % 620 - 70, py = (hash2(i, 92) * 300 + T * (420 + hash2(i, 93) * 120)) % 300 - 40; ctx.moveTo(px, py); ctx.lineTo(px - 4, py + 13); } ctx.stroke(); for (let i = 0; i < 22; i++) { const k = (T * 2.4 + hash2(i, 94)) % 1, px = hash2(i, 95 + Math.floor(T * 2.4 + hash2(i, 94))) * 480; ctx.globalAlpha = (1 - k) * .6 * a.a; ctx.strokeStyle = '#cfe2ff'; ctx.beginPath(); ctx.ellipse(px, GROUND + 2 + hash2(i, 96) * 40, 2 + k * 5, .8 + k * 1.6, 0, 0, TAU); ctx.stroke(); } ctx.restore(); },
  /* a branch across the path with a bell tied to it, just at a boy's eye level */
  bough(a, T, x, y) {
    const sw = Math.sin(T * 1.9) * .2, tip = [x, y - 96]; poly(ctx, [[x + 190, y - 176], [x + 110, y - 140], [x + 40, y - 112], [x - 26, y - 98], [x - 28, y - 94], [x + 42, y - 102], [x + 112, y - 122], [x + 190, y - 146]], '#33241b'); poly(ctx, [[x + 190, y - 172], [x + 110, y - 138], [x + 40, y - 111], [x - 24, y - 97], [x + 42, y - 107], [x + 112, y - 131], [x + 190, y - 162]], '#6e4f39');
    for (let i = 0; i < 26; i++) { const u = hash2(i, 31), lx = x - 24 + u * 200, ly = y - 98 - u * 58 + (hash2(i, 32) - .3) * 30, s = 5 + hash2(i, 33) * 4, sway = Math.sin(T * 1.6 + i) * 1.5; poly(ctx, [[lx - s + sway, ly], [lx + sway, ly - s * .6], [lx + s + sway, ly + 1], [lx + sway, ly + s * .6]], i % 3 ? '#2f6440' : '#4a8a4c'); }
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(sw * .6); ctx.strokeStyle = '#e0364f'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.stroke(); poly(ctx, [[-1, 2], [-11, -3], [-10, 6]], '#e0364f'); poly(ctx, [[1, 2], [11, -3], [10, 6]], '#b8243c'); poly(ctx, [[0, 3], [-6, 15], [-2, 14]], '#e0364f'); disc(ctx, 0, 2, 2.6, 2.6, '#ff6b80'); bellShape(0, 38, 1.3, sw * .8); ctx.restore(); if (Math.sin(T * 1.9) > .96) fourPoint(x + 6, y - 58, 6, '#fff7c4');
  },
  /* two sets of prints side by side: bare feet, and a lynx */
  tracks(a, T, x, y) { const snow = a.look === 'snow', col = snow ? 'rgba(74,108,164,.75)' : 'rgba(46,26,14,.72)', lite = snow ? 'rgba(255,255,255,.9)' : 'rgba(255,226,170,.28)', n = Math.round((a.w || 1) * 9), show = clamp(a.grow === undefined ? 1 : a.grow, 0, 1) * n; for (let i = 0; i < show; i++) { const px = x + i * 21, dy = Math.sin(i * .5) * 2; if (a.pose !== 'alone') footInDust(px, y + 3 + (i % 2) * 5 + dy, .95, col, lite); pawInDust(px + 7, y + 16 + (i % 2) * 5 + dy, 1.25, col, lite); } },
  /* the ice opens */
  crack(a, T, x, y) {
    const g = clamp(a.grow || 0, 0, 1); if (g <= .01) return; const L = [], R = [], n = 12; for (let i = 0; i <= n; i++) { const u = i / n, yy = y - 9 + u * 100, w = (8 + u * 26) * g * 1.9 + (hash2(i, 21) - .5) * 9 * g; L.push([x - w - u * 10, yy]); R.push([x + w + u * 6, yy]); }
    poly(ctx, [...L, ...R.slice().reverse()], '#0b2350'); const G2 = ctx.createLinearGradient(0, y - 9, 0, y + 90); G2.addColorStop(0, '#123a76'); G2.addColorStop(1, '#061230'); ctx.fillStyle = G2; ctx.beginPath(); [...L, ...R.slice().reverse()].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.fill();
    poly(ctx, [...R, ...R.slice().reverse().map(([a1, b1]) => [a1 - 10 * g, b1 + 5])], '#7fb8e8'); poly(ctx, [...R, ...R.slice().reverse().map(([a1, b1]) => [a1 - 3.4 * g, b1 + 2])], '#dff3ff'); inkLine(L, 2, '#f4fbff');
    for (let i = 0; i < 7; i++) { const u = .12 + i / 9, yy = y - 9 + u * 100, cx = x + (hash2(i, 22) - .5) * 16 * g, bob = Math.sin(T * 1.6 + i) * 1.2; if (g > .5) { disc(ctx, cx, yy + bob, 5 + u * 7, 1.6 + u * 1.4, '#bfe2fa'); disc(ctx, cx - 1, yy + bob - .8, 3.4 + u * 5, 1 + u * .7, '#ffffff'); } }
  },
  shards(a, T, x, y) { const k = clamp(a.grow || 0, 0, 1); if (!k || k >= 1) return; for (let i = 0; i < 22; i++) { const v = hash2(i, 11), px = x + (v - .5) * 130 * k * 1.3, py = y - Math.sin(k * Math.PI) * (26 + hash2(i, 12) * 60) + k * 12, r = 2 + hash2(i, 13) * 4; ctx.save(); ctx.globalAlpha *= 1 - k * .7; ctx.translate(px, py); ctx.rotate(T * 5 + i); poly(ctx, [[-r, 0], [0, -r * 1.5], [r, 0], [0, r]], i % 2 ? '#e8f7ff' : '#9fd0f2'); ctx.restore(); } },
  /* wind full of sand, over everything */
  sandblow(a, T, x, y) { ctx.save(); const s = a.s; ctx.fillStyle = 'rgba(214,160,92,' + .16 * s + ')'; ctx.fillRect(-300, -200, 1100, 700); for (let i = 0; i < 90; i++) { const v = 300 + hash2(i, 82) * 420, px = ((hash2(i, 81) * 760 + T * v) % 760) - 140, py = hash2(i, 83) * 250 + Math.sin(T * 2 + i) * 5, len = 16 + hash2(i, 84) * 44; ctx.fillStyle = i % 3 ? 'rgba(255,226,170,' + .3 * s + ')' : 'rgba(150,96,50,' + .26 * s + ')'; ctx.fillRect(px, py, len, 1 + hash2(i, 85) * 1.4); } for (let i = 0; i < 9; i++) { const px = ((hash2(i, 86) * 900 + T * 170) % 900) - 210; disc(ctx, px, GROUND + 6 - hash2(i, 87) * 40, 90, 20, 'rgba(226,176,108,' + .13 * s + ')'); } ctx.restore(); },
  /* a stone doorway, older than anyone */
  tomb(a, T, x, y) {
    const st = (px, py, w, h, c, e) => { inkBox(x + px, y + py, w, h, c); inkBox(x + px, y + py, w, 2, shadeHex(c, 28)); inkBox(x + px, y + py, 2.4, h, shadeHex(c, 14)); if (e) inkBox(x + px + w - 3, y + py, 3, h, shadeHex(c, -26)); };
    st(-92, -186, 184, 186, '#b98a54', 1); for (let r = 0; r < 9; r++) for (let i = -1; i < 7; i++) { const bx = x - 90 + i * 30 + (r % 2) * 15, by = y - 182 + r * 20; if (bx < x - 92 || bx > x + 74) continue; inkBox(bx, by, 28, 18, shadeHex('#c39862', (hash2(i + 3, r) - .5) * 22)); }
    ctx.fillStyle = '#0d0710'; ctx.fillRect(x - 36, y - 116, 72, 118); const g = ctx.createLinearGradient(0, y - 116, 0, y + 4); g.addColorStop(0, 'rgba(90,30,130,.1)'); g.addColorStop(1, 'rgba(150,70,210,.42)'); ctx.fillStyle = g; ctx.fillRect(x - 36, y - 116, 72, 118); for (let i = 0; i < 4; i++) { inkBox(x - 34 + i * 7, y - 2 - i * 5, 68 - i * 14, 5, ['#5a4030', '#48332a', '#372726', '#281c22'][i]); }
    for (const s of [-1, 1]) { st(s * 49 - 13, -128, 26, 128, '#d2a870', 1); st(s * 49 - 17, -134, 34, 9, '#e0ba80'); st(s * 49 - 17, -9, 34, 9, '#e0ba80'); for (let i = 0; i < 4; i++) { const yy = y - 108 + i * 25, cx = x + s * 49; if (i % 2) { disc(ctx, cx, yy, 6, 6, '#7d5128'); disc(ctx, cx, yy, 4, 4, '#3f9a96'); disc(ctx, cx, yy, 1.8, 1.8, '#f3dca8'); } else { poly(ctx, [[cx - 7, yy + 5], [cx, yy - 7], [cx + 7, yy + 5]], '#7d5128'); poly(ctx, [[cx - 4.4, yy + 3.4], [cx, yy - 4], [cx + 4.4, yy + 3.4]], '#c8502f'); } } }
    st(-74, -152, 148, 20, '#dcb47a', 1); ctx.save(); ctx.translate(x, y - 142); disc(ctx, 0, 0, 9, 9, '#7d5128'); disc(ctx, 0, 0, 6.6, 6.6, '#e8bc58'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) poly(ctx, [[s * (9 + i * 9), -2 + i], [s * (17 + i * 9), -4 + i], [s * (16 + i * 9), 4]], i % 2 ? '#3f9a96' : '#c8502f'); ctx.restore();
    for (let i = 0; i < 12; i++) disc(ctx, x - 100 + i * 18, y + 1, 16, 5 + hash2(i, 4) * 5, i % 2 ? '#e2b878' : '#d3a662');
  },
  tag(a, T, x, y) { ctx.lineWidth = 4; ctx.strokeStyle = '#6e1326'; ctx.beginPath(); ctx.ellipse(x, y - 5, 12, 5, 0, 0, TAU); ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#e0364f'; ctx.stroke(); disc(ctx, x + 8, y - 1.4, 5.4, 5.4, '#6b4a08'); disc(ctx, x + 8, y - 1.6, 4.4, 4.4, '#ffd24a'); drawPaw(x + 8, y - .6, .55, '#8a5f10'); if (Math.sin(T * 2.3) > .8) fourPoint(x + 11, y - 4, 6, '#fffbe0'); },
  bloom(a, T, x, y, s) { const g = clamp(a.grow === undefined ? 1 : a.grow, 0, 1) * s; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 5) * .06 + (a.spin || 0)); inkLine([[0, 0], [2 * g, -9 * g], [1 * g, -17 * g]], 1.8 * g, '#6f7f3a'); poly(ctx, [[1, -7 * g], [8 * g, -12 * g], [5 * g, -5 * g]], '#8f9a4a'); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; ctx.save(); ctx.translate(1 * g, -19 * g); ctx.rotate(an); disc(ctx, 4.8 * g, 0, 3.7 * g, 1.9 * g, i % 2 ? '#f0a0b4' : '#ffc4cf'); ctx.restore(); } disc(ctx, g, -19 * g, 2.6 * g, 2.6 * g, '#d99a2e'); disc(ctx, g - .5, -19.6 * g, 1.3 * g, 1.2 * g, '#ffe58a'); ctx.restore(); }
};

function filmCollar(a, flip, T) {                          // the red collar and the little bell
  const s = a.s; ctx.save(); ctx.translate(a.x, a.y); ctx.scale(flip ? -s : s, s * a.sy); const cell = (c, r, color, w, h) => { ctx.fillStyle = color; ctx.fillRect(c - 8, r - 16, w || 1, h || 1); };
  cell(9, 8, '#e0364f', 2); cell(11, 8.4, '#e0364f', 2); cell(12.5, 9, '#e0364f', 2); cell(9, 8.8, '#a81f38', 2, .4); disc(ctx, 5.2, -5.4, 1.15, 1.15, '#ffd84a'); ctx.restore();
}

/* ---------- the scenes ---------- */
const J = (x, o) => A('j', 'lynx', x, Object.assign({ s: 2.9, a: 0, collar: true }, o)), back$ = { back: true, y: GROUND - 4 };
const duskSet = (more) => paintedSet('#3c3a74', '#ffb08a', '#5a9a58', '#5b432c', Object.assign({ stars: true, night: true, empty: true, grade: '#d8a8b8', gradeCast: 'rgba(70,40,100,.2)' }, more));
const TRAIL = {
  /* 1. a hole in the hedge: the wind picks up her fur and shows the way */
  '0:1': () => ({ set: levelSet(0, 1), cast: [A('b', 'bramble', 300, Object.assign({ grow: 0 }, back$)), A('f', 'furwind', 296, { grow: 0, y: GROUND + 1 }), A('o', 'orion', -30)], beats: [
    { cam: { x: 214, y: 148, z: 1.12 }, camIn: .01, do: { o: { to: [176, GROUND], in: 2.1 } }, d: 2.2 },
    { cam: { x: 302, y: 160, z: 2.3 }, camIn: .01, sfx: 'warn', d: 2 },
    { say: ['Orion', 'Lynx fur. She went straight through the thorns.'], cam: { x: 262, y: 158, z: 1.6 }, camIn: .01, do: { o: { to: [238, GROUND], in: 1, cues: [[1.1, { pose: 'reach' }]] } } },
    { cam: { x: 286, y: 140, z: 1.15 }, camIn: 2.4, do: { f: { tween: { grow: [1, 4.2] } }, b: { tween: { grow: [1, 1.6] } }, o: { pose: 'idle', cues: [[.7, { tilt: -.05 }]] } }, sfx: 'whoosh', d: 3.4 },
    { say: ['Orion', 'East, with the wind. All right, Juniper. So am I.'], cam: { x: 246, y: 158, z: 1.7 }, camIn: .01, do: { o: { tilt: 0 } } },
    { cam: { x: 280, y: 150, z: 1.08 }, camIn: .01, do: { o: { to: [560, GROUND], in: 2.6 } }, d: 2 }] }),

  /* 2. her collar on a gatepost, and the day he gave it to her */
  '0:4': () => ({ set: levelSet(0, 4), cast: [A('p', 'gatepost', 286, { back: true, y: GROUND - 2 }), J(420, { collar: false, s: 1.7 }), A('o', 'orion', -30)], beats: [
    { cam: { x: 206, y: 150, z: 1.12 }, camIn: .01, do: { o: { to: [186, GROUND], in: 2 } }, d: 2.1 },
    { cam: { x: 288, y: 146, z: 2.5 }, camIn: .01, sfx: 'coin', d: 2.1 },
    { cam: { x: 256, y: 156, z: 1.7 }, camIn: .01, say: ['Orion', 'Her collar.'], do: { o: { to: [246, GROUND], in: 1.1, cues: [[1.2, { pose: 'reach' }]] } }, d: 2.6 },
    { set: paintedSet('#7fc8f4', '#fff2d0', '#6cb84c', '#8a5a33', { grade: '#ffeccc', pieces: [['cottage', 92, 0, 1.05], ['oak', 420, 4, .9]] }), memory: true, flash: true, cam: { x: 250, y: 160, z: 1.45 }, camIn: .01, do: { p: { a: 0 }, o: { at: [214, GROUND], pose: 'sit', flip: false }, j: { a: 1, at: [378, GROUND + 3], flip: true, to: [316, GROUND + 3], in: 1.5, cues: [[1.6, { sy: .8 }], [2.3, { sy: 1 }]] } }, sfx: 'coin', d: 2.6 },
    { memory: true, cam: { x: 240, y: 166, z: 2 }, camIn: 1, do: { o: { pose: 'offer' }, j: { to: [262, GROUND + 3], in: .6, hop: 26, face: false, cues: [[1.3, { collar: true }, 'coin']] } }, sfx: 'jump', d: 2.5 },
    { memory: true, cam: { x: 246, y: 166, z: 2.2 }, camIn: 2, do: { j: { emote: '\u2665', tween: { tilt: [-.08, .8] } } }, sfx: 'heart', d: 2 },
    { set: levelSet(0, 4), flash: true, say: ['Orion', 'She never once tried to take it off. Something wanted her quiet.'], cam: { x: 256, y: 156, z: 1.7 }, camIn: .01, do: { j: { a: 0 }, p: { a: 1, grow: 1 }, o: { at: [246, GROUND], pose: 'kneel' } } },
    { say: ['Orion', 'I\u2019ll keep it for you.'], cam: { x: 246, y: 164, z: 2 }, camIn: 1.2, do: { o: { pose: 'offer' } } }] }),

  /* 3. she is in the stampede, and for a moment she hears him */
  '1:1': () => ({ set: levelSet(1, 1), cast: [A('l', 'ledge', 96, { y: 138, back: true }), A('d', 'dust', -160, { y: GROUND + 2 }), ...[['c', 'cheetah', 2.8], ['e', 'elephant', 3.2], ['li', 'lion', 2.8]].map(([id, k, s], i) => A(id, k, -80, { s, mode: 'evil', y: GROUND + [12, 2, 16][i] })), A('sm', 'smoke', 300, { a: 0, s: 2 }), J(-60, { mode: 'evil', collar: false, y: GROUND + 9 }), A('o', 'orion', 96, { y: 135 })], beats: [
    { cam: { x: 214, y: 140, z: 1.08 }, camIn: .01, do: { d: { to: [560, GROUND + 2], in: 3.6, slide: true }, e: { to: [620, GROUND + 2], in: 3 }, c: { to: [640, GROUND + 12], in: 1.9, wait: .5 }, li: { to: [620, GROUND + 16], in: 2.4, wait: 1 }, o: { cues: [[.8, { tilt: -.05 }]] } }, sfx: 'thump', shake: 5, d: 2.7 },
    { cam: { x: 200, y: 158, z: 1.35 }, camIn: 1, do: { j: { a: 1, to: [292, GROUND + 9], in: 1.7 } }, sfx: 'dash', shake: 3, d: 1.2 },
    { say: ['Orion', 'JUNIPER!'], cam: { x: 118, y: 124, z: 1.9 }, camIn: .01, do: { o: { pose: 'reach', tilt: 0 } }, d: 1.7 },
    { cam: { x: 292, y: 168, z: 2.2 }, camIn: .01, do: { j: { cues: [[.5, { flip: true }], [1.2, { mode: 'free' }, 'heart']] } }, d: 2.6 },
    { cam: { x: 222, y: 156, z: 1.35 }, camIn: .01, do: { j: { to: [262, GROUND + 9], in: 1.1, flip: true }, o: { pose: 'idle', to: [168, GROUND], in: .9, hop: 18 } }, d: 1.5 },
    { cam: { x: 268, y: 160, z: 1.8 }, camIn: .6, do: { sm: { at: [262, GROUND + 9], tween: { a: [1, .6], s: [3.4, 1.2] } }, j: { fight: .8, cues: [[1.1, { mode: 'evil', fight: 0 }, 'possess'], [1.6, { flip: false }]] } }, sfx: 'warn', shake: 3, d: 2 },
    { cam: { x: 260, y: 154, z: 1.2 }, camIn: .8, do: { sm: { to: [640, GROUND + 9], in: 1.4, slide: true, tween: { a: [0, 1.3] } }, j: { to: [640, GROUND + 9], in: 1.3, flip: false }, o: { to: [276, GROUND], in: 1.2 } }, sfx: 'dash', d: 1.8 },
    { say: ['Orion', 'She heard me. She\u2019s still in there.'], cam: { x: 280, y: 160, z: 1.9 }, camIn: 1.2, do: { o: { pose: 'idle' } } }] }),

  /* 4. a cut net, and how it came to be cut */
  '1:4': () => ({ set: levelSet(1, 4), cast: [A('h', 'net', 296, { s: 2.6, y: GROUND + 2 }), A('sm', 'smoke', 180, { a: 0, s: 2.2, thin: true }), A('r', 'rabbit', 296, { a: 0, s: 2.6 }), A('n', 'snare', 0, { a: 0, on: 'r', fly: 1 }), J(-40, { collar: false, mode: 'evil' }), A('o', 'orion', -30)], beats: [
    { cam: { x: 210, y: 150, z: 1.12 }, camIn: .01, do: { o: { to: [226, GROUND], in: 2.2 } }, d: 2.3 },
    { say: ['Orion', 'A hunter\u2019s net, slashed clean through. Those are lynx claws.'], cam: { x: 264, y: 162, z: 1.8 }, camIn: .01, do: { o: { to: [250, GROUND], in: .5, cues: [[.6, { pose: 'kneel' }]] } } },
    { set: paintedSet('#241a3c', '#c87a5a', '#a08a48', '#5a3c26', { land: 1, stars: true, night: true, empty: true, grade: '#d8a088', gradeCast: 'rgba(70,30,80,.24)', pieces: [['tent', 430, 0, .95]] }), memory: 2, flash: true, cam: { x: 262, y: 160, z: 1.4 }, camIn: .01, do: { h: { a: 0 }, o: { a: 0 }, r: { a: 1, at: [296, GROUND], flip: true, fight: .8, sy: .86 }, n: { a: 1 }, j: { a: 1, at: [40, GROUND], to: [206, GROUND], in: 2 }, sm: { a: .8, at: [40, GROUND], to: [206, GROUND], in: 2, slide: true } }, sfx: 'warn', d: 2.5 },
    { memory: 2, cam: { x: 250, y: 166, z: 1.95 }, camIn: 1, do: { r: { fight: .3 }, j: { fight: .5, cues: [[1.1, { fight: 0 }], [1.5, { mode: 'free' }, 'heart']] }, sm: { tween: { a: [0, .7, 1.2], s: [1.2, .8, 1.1] } } }, d: 2.5 },
    { memory: 2, cam: { x: 280, y: 162, z: 1.7 }, camIn: .5, shake: 3, do: { j: { to: [270, GROUND], in: .32, hop: 20, face: false }, n: { tween: { a: [0, .3, .4] } }, h: { at: [300, GROUND + 6], a: 0, tween: { a: [1, .3, .5] } }, r: { fight: 0, sy: 1 } }, sfx: 'slash', d: 1.4 },
    { memory: 2, cam: { x: 320, y: 158, z: 1.3 }, camIn: 1, do: { r: { to: [560, GROUND + 6], in: 1.5, hop: 0, flip: false }, j: { cues: [[.9, { mode: 'evil', sy: .9 }, 'possess'], [1.3, { sy: 1 }]] } }, sfx: 'jump', d: 2 },
    { set: levelSet(1, 4), flash: true, say: ['Orion', 'Even with that thing inside her, she stopped to help.'], cam: { x: 254, y: 162, z: 1.8 }, camIn: .01, do: { r: { a: 0 }, j: { a: 0 }, sm: { a: 0 }, h: { a: 1, at: [296, GROUND + 2] }, o: { a: 1, at: [250, GROUND], pose: 'idle', flip: false } } }] }),

  /* 5. rain, a hollow oak, three scratches */
  '2:1': () => { const wet = Object.assign(levelSet(2, 1, 'rgba(10,16,44,.42)'), { grade: '#7a8cc0', gradeCast: 'rgba(20,30,80,.32)' }); return { set: wet, cast: [A('h', 'hollow', 322, { back: true, y: GROUND - 2 }), J(-40, {}), A('w', 'rain', 0, { y: GROUND + 200 }), A('o', 'orion', -30)], beats: [
    { cam: { x: 226, y: 146, z: 1.08 }, camIn: .01, do: { o: { to: [206, GROUND], in: 1.9, tilt: .07 } }, sfx: 'whoosh', d: 2.2 },
    { cam: { x: 346, y: 128, z: 2.3 }, camIn: .01, d: 1.9 },
    { say: ['Orion', 'Three scratches. That\u2019s how she knocks.'], cam: { x: 290, y: 150, z: 1.6 }, camIn: .01, do: { o: { tilt: 0, to: [262, GROUND], in: .8, cues: [[.9, { pose: 'reach' }]] } } },
    { set: duskSet({ pieces: [['cottage', 306, 0, 1.25]] }), memory: true, flash: true, cam: { x: 250, y: 152, z: 1.3 }, camIn: .01, do: { h: { a: 0 }, w: { a: 0 }, o: { a: 0 }, j: { a: 1, at: [60, GROUND + 6], to: [232, GROUND + 6], in: 2.2, cues: [[2.5, { tilt: -.12 }, 'step'], [2.8, { tilt: .02 }], [3, { tilt: -.12 }, 'step'], [3.3, { tilt: .02 }], [3.5, { tilt: -.12 }, 'step'], [3.8, { tilt: 0 }]] } }, d: 4 },
    { memory: true, cam: { x: 262, y: 162, z: 1.8 }, camIn: 1, do: { o: { a: 1, at: [284, GROUND], flip: true, pose: 'kneel', cues: [[.8, { pose: 'offer' }]] }, j: { to: [250, GROUND + 6], in: .8, cues: [[1, { emote: '\u2665' }]] } }, sfx: 'heart', d: 2.8 },
    { set: wet, flash: true, cam: { x: 306, y: 162, z: 1.7 }, camIn: .01, do: { j: { a: 0 }, h: { a: 1 }, w: { a: 1 }, o: { at: [306, GROUND], pose: 'sit', flip: false } }, d: 1.2 },
    { say: ['Orion', 'She slept here. So will I. Then we both keep going.'], cam: { x: 306, y: 160, z: 1.9 }, camIn: 2.4 }] }; },

  /* 6. a bell on a branch, and two sets of prints */
  '2:4': () => ({ set: Object.assign(levelSet(2, 4, 'rgba(20,14,52,.3)'), { motes: '#d9ff8a', grade: '#9aa0d0', gradeCast: 'rgba(30,26,80,.24)' }), cast: [A('t', 'tracks', 214, { back: false, y: GROUND + 4, grow: 0, w: 1.4 }), A('b', 'bough', 278, { back: true }), A('o', 'orion', -30)], beats: [
    { cam: { x: 250, y: 132, z: 1.7 }, camIn: .01, sfx: 'coin', d: 1.5 },
    { cam: { x: 224, y: 146, z: 1.1 }, camIn: .01, do: { o: { to: [214, GROUND], in: 2 } }, sfx: 'coin', d: 2.2 },
    { say: ['Orion', 'Juniper\u2019s bell. Tied with a bow. Cats can\u2019t tie bows.'], cam: { x: 254, y: 144, z: 1.75 }, camIn: .01, do: { o: { to: [246, GROUND], in: .7, cues: [[.8, { pose: 'reach' }]] } } },
    { cam: { x: 306, y: 172, z: 1.9 }, camIn: 1.6, do: { o: { pose: 'kneel' }, t: { tween: { grow: [1, 2.6] } } }, sfx: 'magic', d: 3 },
    { say: ['Orion', 'Bare feet, right beside her. Somebody wants me to follow.'], cam: { x: 270, y: 156, z: 1.5 }, camIn: .01, do: { o: { pose: 'idle' } } },
    { cam: { x: 300, y: 150, z: 1.1 }, camIn: 1.4, do: { o: { to: [560, GROUND], in: 2.8 } }, d: 2.1 }] }),

  /* 7. a fire somebody else lit, and the first winter */
  '3:1': () => { const night = paintedSet('#0a1030', '#34407c', '#dcecf8', '#6f93bd', { land: 3, stars: true, night: true, empty: true, motes: '#ffffff', grade: '#8898d8', gradeCast: 'rgba(24,34,96,.3)', pieces: [['pine', 440, 2, 1], ['pine', 30, 3, .8]] }), room = paintedSet('#0c1230', '#2c3668', '#dcecf8', '#6f93bd', { land: 3, stars: true, night: true, empty: true, motes: '#ffffff', grade: '#a898c8', pieces: [['cottage', 372, 0, 1.15]] }); return { set: night, cast: [A('f', 'fire', 286, { s: 3.2 }), A('t', 'tracks', 322, { look: 'snow', y: GROUND + 2, w: .9 }), J(-40, { s: 2.6 }), A('o', 'orion', -30)], beats: [
    { cam: { x: 220, y: 148, z: 1.1 }, camIn: .01, do: { o: { to: [176, GROUND], in: 2.4, tilt: .06 } }, sfx: 'whoosh', d: 2.5 },
    { say: ['Orion', 'A campfire. Still burning.'], cam: { x: 256, y: 160, z: 1.6 }, camIn: .01, do: { o: { tilt: 0, to: [238, GROUND], in: 1, cues: [[1.1, { pose: 'offer' }]] } } },
    { set: room, memory: true, flash: true, cam: { x: 252, y: 160, z: 1.6 }, camIn: .01, do: { t: { a: 0 }, f: { at: [300, GROUND] }, o: { at: [214, GROUND], pose: 'sit' }, j: { a: 1, at: [96, GROUND + 4], to: [180, GROUND + 4], in: 1.9, s: 2.2, flip: false } }, sfx: 'whoosh', d: 2.1 },
    { memory: true, cam: { x: 224, y: 168, z: 2.1 }, camIn: 1.8, do: { j: { to: [236, GROUND + 5], in: .7, hop: 12, tween: { sy: [.72, .9, .9] }, cues: [[2, { emote: '\u2665' }]] } }, sfx: 'heart', d: 3.4 },
    { set: night, flash: true, cam: { x: 330, y: 172, z: 1.8 }, camIn: .01, do: { j: { a: 0 }, t: { a: 1 }, f: { at: [286, GROUND] }, o: { at: [238, GROUND], pose: 'sit' } }, d: 1.7 },
    { say: ['Orion', 'Two of them slept here. Someone is keeping her warm.'], cam: { x: 256, y: 160, z: 1.7 }, camIn: .01, do: { o: { pose: 'kneel' } } }] }; },

  /* 8. face to face, with the ice breaking between them */
  '3:4': () => ({ set: Object.assign(levelSet(3, 4), { motes: '#ffffff' }), cast: [A('k', 'crack', 250, { back: true, y: GROUND, grow: 0 }), A('sh', 'shards', 250, { y: GROUND, grow: 0 }), A('sm', 'smoke', 372, { a: 0, s: 2 }), J(372, { a: 1, flip: false, collar: false }), A('o', 'orion', -30)], beats: [
    { cam: { x: 252, y: 146, z: 1.06 }, camIn: .01, do: { o: { to: [120, GROUND], in: 1.5 } }, d: 1.7 },
    { say: ['Orion', 'Juniper?'], cam: { x: 372, y: 164, z: 2 }, camIn: .01, do: { j: { cues: [[.9, { flip: true }]] } }, d: 2.2 },
    { cam: { x: 246, y: 154, z: 1.3 }, camIn: .01, do: { j: { to: [312, GROUND], in: 1.5, flip: true }, o: { to: [184, GROUND], in: 1.4 } }, d: 1.5 },
    { cam: { x: 250, y: 160, z: 1.5 }, camIn: .3, shake: 10, do: { k: { tween: { grow: [1, .7] } }, sh: { tween: { grow: [1, 1.1] } }, o: { to: [160, GROUND], in: .4, hop: 10, face: false }, j: { to: [344, GROUND], in: .4, hop: 14, face: false } }, sfx: 'break', d: 1.9 },
    { say: ['Orion', 'Don\u2019t move! I\u2019ll find a way over!'], cam: { x: 172, y: 156, z: 1.8 }, camIn: .01, do: { o: { pose: 'reach' } } },
    { cam: { x: 344, y: 162, z: 2 }, camIn: .01, do: { sm: { at: [352, GROUND], tween: { a: [1, 1], s: [3.6, 1.8] } }, j: { fight: .5, cues: [[1.6, { mode: 'evil', fight: 0 }, 'possess']] } }, sfx: 'warn', d: 2.5 },
    { cam: { x: 270, y: 150, z: 1.15 }, camIn: .01, do: { sm: { to: [560, GROUND], in: 1.8, slide: true, tween: { a: [0, 1.6] } }, j: { flip: false, to: [560, GROUND], in: 1.7 }, o: { pose: 'idle' } }, d: 2 },
    { say: ['Orion', 'She came to me. She knew my voice, and she came.'], cam: { x: 166, y: 160, z: 1.8 }, camIn: 1.4 }] }),

  /* 9. lost in the sandstorm, until something shows him the way */
  '4:1': () => ({ set: Object.assign(levelSet(4, 1, 'rgba(200,140,70,.34)'), { grade: '#e8b878', gradeCast: 'rgba(150,90,40,.2)' }), cast: [A('fl', 'bloom', 300, { s: 1.6, a: 0, y: GROUND }), J(410, { a: 0, collar: false }), A('w', 'sandblow', 0, { y: GROUND + 200, s: 2.6 }), A('o', 'orion', -30)], beats: [
    { cam: { x: 200, y: 148, z: 1.2 }, camIn: .01, do: { o: { to: [150, GROUND], in: 3, tilt: .16 } }, sfx: 'whoosh', d: 2.8 },
    { say: ['Orion', 'I can\u2019t see her prints. I can\u2019t see anything.'], cam: { x: 158, y: 160, z: 1.8 }, camIn: .01, do: { o: { pose: 'kneel', tilt: .08 } } },
    { cam: { x: 300, y: 170, z: 2.2 }, camIn: .01, do: { fl: { a: 1 } }, sfx: 'magic', d: 1.8 },
    { say: ['Orion', 'A meadow flower. That grows outside our door.'], cam: { x: 270, y: 162, z: 1.7 }, camIn: .01, do: { o: { pose: 'idle', at: [220, GROUND], to: [266, GROUND], in: 1.2, tilt: .1, cues: [[1.3, { pose: 'offer', tilt: 0 }]] } } },
    { cam: { x: 316, y: 150, z: 1.25 }, camIn: 1.6, do: { w: { tween: { s: [.9, 2] } }, j: { at: [410, GROUND], flip: true, mode: 'free', tween: { a: [1, 1.5, .4] }, cues: [[2.6, { flip: false }]] }, fl: { a: 0 }, o: { pose: 'idle' } }, d: 3 },
    { cam: { x: 330, y: 152, z: 1.2 }, camIn: .6, do: { j: { to: [580, GROUND], in: 1.6, flip: false }, o: { to: [380, GROUND], in: 2 } }, sfx: 'dash', d: 1.7 },
    { say: ['Orion', 'She isn\u2019t running from me any more. She\u2019s leading me.'], cam: { x: 372, y: 160, z: 1.7 }, camIn: 1 }] }),

  /* 10. the door */
  '4:5': () => ({ set: Object.assign(paintedSet('#2a1a4a', '#e88a5a', '#d8a860', '#94683a', { land: 4, stars: true, night: true, empty: true, grade: '#e0a890', gradeCast: 'rgba(80,30,80,.2)' }), { motes: '#c9a0ff' }), cast: [A('d', 'tomb', 338, { back: true, y: GROUND - 1 }), A('t', 'tag', 290, { y: GROUND + 5 }), A('tr', 'tracks', 110, { y: GROUND + 3, w: .9 }), A('sm', 'smoke', 338, { a: 0, s: 2.4, back: true, y: GROUND - 2, thin: true }), A('o', 'orion', -30)], beats: [
    { cam: { x: 300, y: 118, z: 1.35 }, camIn: .01, d: 1.2 },
    { cam: { x: 240, y: 142, z: 1 }, camIn: 2.2, do: { o: { to: [150, GROUND], in: 2.4 } }, d: 2.6 },
    { cam: { x: 292, y: 176, z: 2.5 }, camIn: .01, sfx: 'coin', d: 1.7 },
    { say: ['Orion', 'Her name tag, left on the step where I couldn\u2019t miss it.'], cam: { x: 270, y: 162, z: 1.8 }, camIn: .01, do: { o: { to: [256, GROUND], in: 1, cues: [[1.1, { pose: 'offer' }]] } } },
    { cam: { x: 330, y: 140, z: 1.6 }, camIn: 1.6, do: { t: { a: 0 }, o: { pose: 'idle' }, sm: { tween: { a: [1, 1.2], s: [4, 2] } } }, sfx: 'warn', shake: 2, d: 2.6 },
    { say: ['Orion', 'You\u2019ve been waiting long enough. I\u2019m coming in.'], cam: { x: 260, y: 158, z: 1.9 }, camIn: .01 },
    { cam: { x: 330, y: 146, z: 1.25 }, camIn: 1.6, do: { sm: { tween: { a: [.3, 1] } }, o: { to: [338, GROUND], in: 1.6, tween: { a: [0, .5, 1.5] } } }, d: 2.2 }] })
};
