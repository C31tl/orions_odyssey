/* =====================================================================
   73  THE FEEL OF THINGS  -  how every mechanic looks, and what it gives
   back when you use it. Nothing here changes how anything plays: it only
   draws, and it only watches.
   ===================================================================== */

/* ---------- small effects that belong to something: seeds drift, dust swells, shards spin ---------- */
let FEEL = [];
const feel = (kind, x, y, more) => { if (FEEL.length < 260) FEEL.push(Object.assign({ kind, x, y, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: .7, size: 3, color: '#ffffff', rot: rand(0, TAU), spin: rand(-6, 6) }, more)); };
const FX = {
  ring(x, y, r, color, more) { feel('ring', x, y, Object.assign({ size: r, color, life: .45, flat: 1 }, more)); },
  floor(x, y, r, color) { feel('ring', x, y, { size: r, color, life: .4, flat: .22 }); },
  dust(x, y, n, color, power = 40) { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; feel('puff', x + d * rand(1, 7), y - rand(0, 3), { vx: d * rand(.35, 1) * power, vy: -rand(4, 20), drag: 3.2, size: rand(2.6, 5), life: rand(.35, .7), color }); } },
  seeds(x, y, n) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(18, 74); feel('seed', x + Math.cos(a) * 6, y + Math.sin(a) * 6, { vx: Math.cos(a) * v + 12, vy: Math.sin(a) * v - 16, g: 9, drag: 1.5, life: rand(1.1, 2.1), size: rand(2.6, 4), spin: 0, rot: rand(-.4, .4) }); } },
  leaves(x, y, n, colors, power = 70) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0); feel('leaf', x, y, { vx: Math.cos(a) * power * rand(.4, 1), vy: Math.sin(a) * power * rand(.4, 1), g: 90, drag: 1.6, life: rand(.6, 1.2), size: rand(2.4, 4), color: colors[i % colors.length] }); } },
  shards(x, y, n, colors, power = 110) { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0); feel('shard', x + rand(-4, 4), y, { vx: Math.cos(a) * power * rand(.4, 1), vy: Math.sin(a) * power * rand(.5, 1), g: 340, life: rand(.45, .85), size: rand(2.4, 5), color: colors[i % colors.length] }); } },
  sparks(x, y, n, color, dir = 0, power = 130) { for (let i = 0; i < n; i++) { const a = dir ? (dir > 0 ? 0 : Math.PI) + rand(-.7, .5) : rand(0, TAU); feel('spark', x, y, { vx: Math.cos(a) * power * rand(.4, 1), vy: Math.sin(a) * power * rand(.4, 1) - 20, g: 260, drag: 1, life: rand(.2, .45), color, size: rand(1, 1.8) }); } },
  drops(x, y, n, color, power = 100) { for (let i = 0; i < n; i++) { const a = rand(-2.7, -.45); feel('drop', x, y, { vx: Math.cos(a) * power * rand(.4, 1), vy: Math.sin(a) * power * rand(.6, 1.1), g: 380, life: rand(.4, .75), color, size: rand(1.4, 2.6) }); } },
  glow(x, y, r, color, life = .35) { feel('glow', x, y, { size: r, color, life }); }
};
function updateEffects__feel(previous, dt) {
  previous(dt); for (const q of FEEL) { q.t += dt; const k = Math.max(0, 1 - q.drag * dt); q.vx *= k; q.vy = q.vy * k + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.spin * dt; } FEEL = FEEL.filter(q => q.t < q.life);
}
function loadStage__feel(previous, ...args) { FEEL = []; previous(...args); }
function drawEffects__feel(previous) {
  for (const q of FEEL) {
    const u = q.t / q.life, a = 1 - u; if (q.x < G.cam.x - 40 || q.x > G.cam.x + VW + 40) continue; ctx.save(); ctx.globalAlpha *= clamp(a * 1.8, 0, 1);
    if (q.kind === 'ring') { const r = q.size * .72 * (.35 + .65 * easeOut(u)); ctx.globalAlpha *= .75 * a; ctx.strokeStyle = q.color; ctx.lineWidth = .4 + a * 1.9; ctx.beginPath(); if (q.flat < .9) ctx.ellipse(q.x, q.y, r, r * q.flat, 0, 0, TAU); else for (let i = 0; i < 5; i++) { const b = q.rot + i * TAU / 5; ctx.moveTo(q.x + Math.cos(b) * r, q.y + Math.sin(b) * r); ctx.arc(q.x, q.y, r, b, b + TAU / 5 * (.35 + a * .5)); } ctx.stroke(); /* a ripple that breaks up as it goes, not a hoop */ }
    else if (q.kind === 'puff') { ctx.globalAlpha *= .8; const r = q.size * (.7 + u * 1.3); disc(ctx, q.x, q.y, r, r * .78, shadeHex(q.color, -26)); disc(ctx, q.x - r * .15, q.y - r * .2, r * .8, r * .58, q.color); }
    else if (q.kind === 'seed') { const s = q.size, y = q.y + Math.sin(q.t * 5 + q.rot * 9) * 1.4; ctx.translate(q.x, y); ctx.rotate(q.rot + Math.sin(q.t * 4) * .3); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = .8; ctx.beginPath(); for (let i = -2; i < 3; i++) { ctx.moveTo(0, 0); ctx.lineTo(i * s * .55, -s + Math.abs(i) * .5); } ctx.moveTo(0, 0); ctx.lineTo(0, s * .9); ctx.stroke(); ctx.fillStyle = '#9c7a34'; ctx.fillRect(-.7, s * .7, 1.4, 2); }
    else if (q.kind === 'leaf') { ctx.translate(q.x, q.y); ctx.rotate(q.rot); disc(ctx, 0, 0, q.size, q.size * .48 * (.5 + Math.abs(Math.sin(q.t * 7))), q.color); }
    else if (q.kind === 'shard') { ctx.translate(q.x, q.y); ctx.rotate(q.rot); const s = q.size * (.5 + a * .5); poly(ctx, [[-s, s * .6], [-s * .2, -s], [s, s * .3]], shadeHex(q.color, -34)); poly(ctx, [[-s * .7, s * .35], [-s * .2, -s * .8], [s * .3, s * .2]], q.color); }
    else if (q.kind === 'spark') { const v = Math.hypot(q.vx, q.vy) || 1, l = Math.min(9, v * .06); inkLine([[q.x, q.y], [q.x - q.vx / v * l, q.y - q.vy / v * l]], q.size, q.color); }
    else if (q.kind === 'drop') { disc(ctx, q.x, q.y, q.size, q.size * 1.25, q.color); disc(ctx, q.x - q.size * .3, q.y - q.size * .4, q.size * .4, q.size * .4, '#ffffff'); }
    else if (q.kind === 'glow') softGlow(q.x, q.y, q.size * (.7 + u * .5), q.color, a * .9);
    ctx.restore();
  }
  previous();
}

/* ---------- watching: a moment is noticed when something it depends on changes ---------- */
const EDGE = (o, key, now) => { const k = 'see_' + key, was = o[k]; o[k] = now; return was !== undefined && was !== now; };
const gone = (o, key, now) => EDGE(o, key, now) && now;       // it has just become true
const dressed = (key, art) => { const m = MECH_BY[key]; if (!m) return; const { watch, ...rest } = art; Object.assign(m, rest); if (watch) { const old = m.update; m.update = function (s, dt, p) { if (old) old.call(this, s, dt, p); watch.call(this, s, dt, p); }; } };
const soilNow = () => shadeHex(G.biome.ground || '#a8743c', 42);
const shadowAt = (x, y, r, a = .3) => { const g = groundUnder(x, y); disc(ctx, x, g, r, r * .2, 'rgba(20,10,20,' + a * clamp(1 - (g - y) / 130, .15, 1) + ')'); };

/* ================= GRASSLANDS ================= */
dressed('meadow', { watch(s) { for (const o of s.o) if (gone(o, 'used', !!o.used)) { FX.ring(o.x, o.y, 26, '#ffe9a0'); FX.leaves(o.x, o.y - 6, 12, ['#ffc4dc', '#ff9cc4', '#ffffff'], 95); FX.glow(o.x, o.y - 4, 30, '#ffe08a'); } } });

function drawDandelion(o, t) {
  const sway = Math.sin(t * 1.8 + o.x) * 2.4, x = o.x + sway, y = o.y, by = groundUnder(o.x, o.y + 6), full = o.wait ? clamp(1 - o.wait / .9, 0, 1) : 1; ctx.lineCap = 'round';
  for (const [c, w] of [['#2f6a2c', 3.4], ['#78b84a', 1.6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.quadraticCurveTo(o.x - sway, (y + by) / 2, o.x, by); ctx.stroke(); }
  for (const d of [-1, 1]) { poly(ctx, [[o.x, by], [o.x + d * 6, by - 9], [o.x + d * 15, by - 7], [o.x + d * 11, by - 4], [o.x + d * 13, by - 1]], '#2f6a2c'); poly(ctx, [[o.x, by], [o.x + d * 6, by - 8], [o.x + d * 13, by - 6.4], [o.x + d * 6, by - 3]], '#5fa03e'); }
  disc(ctx, x, y, 3.4, 3, '#7a5a24'); disc(ctx, x - .5, y - .6, 2.4, 2, '#d8b04c'); if (full <= 0) return;
  softGlow(x, y, 22, '#ffffff', .34 * full); const R = 12 * full; ctx.save(); ctx.globalAlpha *= .96; disc(ctx, x, y, R, R, 'rgba(255,255,255,.26)');
  for (const [n, r, w, c] of [[18, 1, 2.4, '#c9d8ea'], [18, .97, 1.6, '#ffffff'], [11, .6, 1.5, '#f4f9ff']]) for (let i = 0; i < n; i++) { const a = i / n * TAU + (r === .6 ? .3 : 0) + Math.sin(t * .7) * .1, X = x + Math.cos(a) * R * r, Y = y + Math.sin(a) * R * r; if (c !== '#c9d8ea') inkLine([[x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5], [X, Y]], .5, 'rgba(255,255,255,.75)'); disc(ctx, X, Y + (c === '#c9d8ea' ? .9 : 0), w, w, c); } ctx.restore();
}
dressed('puff', {
  watch(s) { for (const o of sigObjs('4')) if (gone(o, 'blown', (o.wait || 0) > 1.3)) { FX.seeds(o.x, o.y, 22); FX.ring(o.x, o.y, 24, '#ffffff'); } for (const o of sigObjs('3')) if (gone(o, 'sq', (o.sq || 0) > .8)) { const big = G.player.vy < -420; FX.floor(o.x, o.y + 6, big ? 38 : 22, big ? '#fff2a0' : '#ffd0e0'); if (big) { FX.ring(o.x, o.y, 34, '#fff2a0'); FX.leaves(o.x, o.y, 10, ['#ffe45c', '#ff9cc4', '#ffffff'], 120); } } },
  draw(s, t) {
    for (const o of sigObjs('3')) { const q = (o.sq || 0) * 5, breathe = Math.sin(t * 2.6 + o.x) * .5, by = o.y + 16; shadowAt(o.x, o.y + 10, 13); poly(ctx, [[o.x - 4, o.y + 8], [o.x + 4, o.y + 8], [o.x + 5.4, by], [o.x - 5.4, by]], '#a98d6c'); poly(ctx, [[o.x - 3.4, o.y + 8], [o.x + 1.4, o.y + 8], [o.x + 2.4, by], [o.x - 4.4, by]], '#f7ecd2'); disc(ctx, o.x, o.y + 8 + q * .5, 11 + q, 2.6, '#c9a98a');
      for (const [c, r, h, dy] of [['#7a1c30', 13, 10.4, 8.6], ['#e0364f', 11.8, 9.2, 8], ['#ff6a78', 7.4, 5, 5.6]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(o.x - (c === '#ff6a78' ? 2.4 : 0), o.y + dy + q * .7, r + q, Math.max(2, h - q + breathe), 0, Math.PI, TAU); ctx.fill(); } for (const [dx, dy, r] of [[-6.4, 4.4, 1.9], [0, 1.6, 2.3], [6, 4, 2]]) disc(ctx, o.x + dx, o.y + dy + q, r, r * .8, '#fff6ea'); }
    for (const o of sigObjs('4')) drawDandelion(o, t);
    const p = G.player; if (p.onGround || p.inWater || p.climbing || p.oops || G.dying || G.time > (s.until || 0)) s.float = 0;
    if (s.float > 0) for (let i = -1; i < 2; i++) { const x = mid(p) + i * 8 + Math.sin(t * 3 + i) * 1.4, y = p.y - 14 + Math.abs(i) * 4 - Math.sin(t * 5 + i) * 1.5; inkLine([[mid(p) + i * 2, p.y + 1], [x, y]], 1, '#fff7dc'); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); for (let q = -3; q < 4; q++) { ctx.moveTo(x, y); ctx.lineTo(x + q * 2, y - 6 + Math.abs(q) * .9); } ctx.stroke(); for (let q = -3; q < 4; q++) disc(ctx, x + q * 2, y - 6 + Math.abs(q) * .9, 1.1, 1.1, '#ffffff'); }
  } });

function drawAcorn(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); poly(ctx, [[-9, -2], [9, -2], [7, 6], [2, 11], [0, 13], [-2, 11], [-7, 6]], '#5a3212'); poly(ctx, [[-7.8, -2], [7.8, -2], [6, 5.4], [1.4, 10], [-1.4, 10], [-6, 5.4]], '#c07c34'); poly(ctx, [[-6.4, -1], [-2.4, -1], [-2.8, 6.4], [-5.2, 4.4]], '#eab466');
  ctx.fillStyle = '#3f2412'; ctx.beginPath(); ctx.ellipse(0, -2, 10.4, 8.4, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#7a4c28'; ctx.beginPath(); ctx.ellipse(0, -2.6, 9.2, 7, 0, Math.PI, TAU); ctx.fill(); for (let r = 0; r < 2; r++) for (let i = -2; i <= 2; i++) disc(ctx, i * 3.6 + r * 1.8 - .8, -4.4 - r * 2.6, 1.3, .9, '#a87444'); inkLine([[0, -10], [1.6, -13.6]], 2.4, '#3f2412'); ctx.restore();
}
function drawAcornHalf(x, y, a, d) {                       // half a shell, cut side showing
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(d, 1); poly(ctx, [[0, -9], [7, -7], [9, -2], [7, 6], [0, 11]], '#5a3212'); poly(ctx, [[0, -2], [7.6, -2], [6, 5], [0, 9.6]], '#c07c34'); poly(ctx, [[0, -1], [3.4, -1], [2.6, 5], [0, 7.6]], '#f3d9a4'); poly(ctx, [[0, -8], [6, -6], [8, -2], [0, -2]], '#7a4c28'); ctx.restore();
}
function drawBackstop(x, struck) {                        // a boulder half sunk in the grass, pale where the acorns hit it
  const k = clamp(1 - (G.time - (struck || -9)) / .25, 0, 1), jig = Math.sin(G.time * 70) * k * 1.2; ctx.save(); ctx.translate(x + jig, GY); disc(ctx, 0, 0, 17, 2.6, 'rgba(30,14,6,.32)');
  poly(ctx, [[-13, 1], [-13, -7], [-8, -14], [2, -17], [10, -14], [13, -6], [13, 1]], '#4a4658'); poly(ctx, [[-12, 0], [-12, -7], [-7, -13], [2, -16], [9, -13], [12, -6], [12, 0]], '#8d8a9a'); poly(ctx, [[-12, -7], [-7, -13], [2, -16], [4, -11], [-5, -8]], '#b9b6c4'); poly(ctx, [[2, 0], [5, -9], [12, -6], [12, 0]], '#6d6a7e');
  ctx.fillStyle = '#d9d3c4'; ctx.fillRect(9, -10, 2, 4); ctx.fillRect(7, -7, 2, 2); inkLine([[8, -8], [4, -6], [5, -3], [2, -1]], 1, '#4a4658'); for (const [mx, w] of [[-8, 5], [-3, 6], [3, 4]]) { ctx.fillStyle = '#5f9a3c'; ctx.fillRect(mx, -15 + Math.abs(mx) * .35, w, 2); ctx.fillStyle = '#86c24f'; ctx.fillRect(mx, -15 + Math.abs(mx) * .35, w - 1, 1); }
  ctx.restore();
}
dressed('acorns', {
  draw() { for (const o of sigObjs('5')) { const X = o.x - this.reach; drawBackstop(X - 18, o.struck); for (const h of o.halves || []) { const k = h.t, fade = clamp((1.5 - k) / .4, 0, 1), y = GY - 6 - Math.max(0, Math.sin(Math.min(1, k / .55) * Math.PI)) * 17; ctx.save(); ctx.globalAlpha *= fade; for (const d of [-1, 1]) { const run = Math.min(k, .55) * (d > 0 ? 34 : 13); drawAcornHalf(X + 3 + d * run, y, d * Math.min(k, .55) * 3.2, d); } ctx.restore(); } }
    for (const o of sigObjs('5')) for (const r of this.rocks(o)) { disc(ctx, r.x, GY, 9, 2, 'rgba(30,14,6,.32)'); drawAcorn(r.x, r.y - 1 - Math.abs(Math.sin(r.x / 15)) * 2, -r.x / 9); for (let i = 1; i < 4; i++) disc(ctx, r.x + 6 + i * 6, GY - 2 - i * 1.4, 3.4 - i * .7, 2.4 - i * .4, 'rgba(236,206,160,' + (.6 - i * .14) + ')'); } this.log(); },
  watch() { for (const o of sigObjs('5')) { const gap = SIG.s.k % 2 ? 2.4 : 3; if (gone(o, 'shot', (G.time + o.x * .01) % gap < .1)) FX.dust(o.x - 14, GY - 6, 7, '#f0dcb4', 60); } }
});

dressed('gale', {
  draw(s, t) {
    const w = this.wind(), d = Math.sign(w), gap = clamp(t - (s.flagAt || t), 0, .1); s.flagAt = t; s.fly = s.fly === undefined ? d : approach(s.fly, d, gap * 5); const f = s.fly || .01, c = f > 0 ? ['#2f8a34', '#6fd45c'] : ['#96203a', '#ef4a5c'];      // plain cloth, swinging round when the wind turns
    for (const o of sigObjs('6')) {
      const x = o.x, top = o.y - 14; inkLine([[x, top], [x, GY]], 4, '#3f2816'); inkLine([[x - .5, top], [x - .5, GY]], 2, '#a87c4c'); disc(ctx, x, top - 1, 3, 3, '#8a5a10'); disc(ctx, x - .5, top - 1.5, 2, 2, '#ffd75a');
      const N = 8, up = [], dn = []; for (let i = 0; i <= N; i++) { const u = i / N, y = Math.sin(t * 13 - u * 5.4) * 2.6 * u; up.push([x + f * u * 27, top + 1 + y + u * 1.4]); dn.push([x + f * u * 27, top + 14 + y - u * 2.4]); } const cut = [x + f * 20, top + 7.4 + Math.sin(t * 13 - 4) * 2];
      poly(ctx, [...up, cut, ...dn.slice().reverse()].map(([a, b]) => [a, b + .9]), c[0]); poly(ctx, [...up, cut, ...dn.slice().reverse()], c[1]);
    }
    for (let i = 0; i < 12; i++) {                          // long curling ribbons of air
      const span = s.x1 - s.x0 + 120, x = s.x0 - 60 + ((hash2(i, 9) * span + t * w * (1.7 + hash2(i, 4) * .8)) % span + span) % span, y = GY - 16 - hash2(i, 3) * 132, L = 34 + hash2(i, 6) * 34, a = .3 + hash2(i, 8) * .4; ctx.lineCap = 'round';
      for (const [lw, al, off] of [[2, a, 0], [1, a * .7, 4]]) { ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = lw; ctx.beginPath(); for (let q = 0; q <= 8; q++) { const u = q / 8; ctx.lineTo(x - d * u * L + d * off, y + off + Math.sin(u * 3 + t * 3 + i) * 2.4); } ctx.stroke(); }
      if (i % 3 === 0) { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x + d * 1, y - 4, 4, d > 0 ? Math.PI * .5 : Math.PI * .5, d > 0 ? -Math.PI * .8 : Math.PI * 1.8, d > 0); ctx.stroke(); } else if (i % 3 === 1) leaf(x, y + 5, 3.4, t * 6 + i, i % 2 ? '#7cc24a' : '#e8b84a');
    }
  },
  watch() {}
});

dressed('thorns', {
  draw(s, t) {
    for (const o of sigObjs('7')) {
      const h = this.height(o), ph = (G.time + o.x * .012) % 3, warn = ph > .8 && ph < 1.6, sh = warn ? Math.sin(t * 50) * .9 : 0, x = o.x + sh;
      disc(ctx, x, GY + .5, 13, 3.6, '#24401c'); for (const [dx, c] of [[-8, '#3f7a30'], [7, '#4f8f38'], [-2, '#5fa844']]) disc(ctx, x + dx, GY - 1, 5, 2.6, c); if (warn) for (let i = 0; i < 3; i++) disc(ctx, x - 8 + i * 8, GY - 3 - (t * 26 + i * 5) % 9, 1.4, 1.2, '#c99a62');
      if (h <= 1) continue; ctx.lineCap = 'round';
      for (const [side, amp, c, lw] of [[1, 5.4, '#1d3a18', 5.6], [1, 5.4, '#3f7f30', 3.6], [-1, 5, '#24481c', 5], [-1, 5, '#5da43f', 3]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let y = 0; y <= h; y += 2) ctx.lineTo(x + side * Math.sin(y * .2 + .4) * amp * Math.min(1, (h - y) / 9 + .2), GY - y); ctx.stroke(); }
      for (let y = 6, i = 0; y < h - 3; y += 6, i++) { const d = i % 2 ? 1 : -1, X = x + d * Math.abs(Math.sin(y * .2 + .4)) * 5; poly(ctx, [[X, GY - y - 2.4], [X + d * 8.4, GY - y - 5], [X, GY - y + 2.4]], '#5c1420'); poly(ctx, [[X, GY - y - 1.6], [X + d * 7, GY - y - 4.4], [X, GY - y + 1]], '#f0586a'); }
      if (h > 20) { disc(ctx, x, GY - h, 5.4, 5.4, '#4a1030'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * .4; disc(ctx, x + Math.cos(a) * 2.8, GY - h + Math.sin(a) * 2.8, 2.6, 2.6, '#d8407a'); } disc(ctx, x, GY - h, 1.9, 1.9, '#ffd75a'); }
    }
  },
  watch() { for (const o of sigObjs('7')) { const h = this.height(o); if (gone(o, 'up', h > 10)) { FX.dust(o.x, GY, 6, soilNow(), 60); FX.leaves(o.x, GY - 12, 5, ['#5da43f', '#8fd06a'], 60); } } }
});

/* the mill whose sails can be ridden: the same tower as on the hills, on a cobbled pier down to the ground */
function drawSailTower(x, y) {
  const S = 2.3, foot = y + 46 * S, by = Math.max(groundUnder(x, y + 20), foot - 4), w = 25 * S;
  if (by > foot - 6) {
    ctx.fillStyle = '#574f4a'; ctx.fillRect(x - w / 2 - 2, foot - 5, w + 4, by - foot + 5);
    for (let yy = foot - 1, r = 0; yy < by; yy += 7, r++) for (let q = -3; q <= 3; q++) { const cx = x + q * 9.4 + (r % 2 ? 4.7 : 0) - 2; if (Math.abs(cx - x) > w / 2 - 3) continue; const lit = clamp(.8 - (cx - x + w / 2) / w * .7 + hash2(q + 9, r) * .2, 0, 1); disc(ctx, cx, yy + 2, 4.5, 3.1, mixHex('#857b73', '#cbc2b6', lit)); disc(ctx, cx - .9, yy + 1, 2.4, 1.1, 'rgba(255,252,240,.3)'); }
    ctx.fillStyle = '#8d8279'; ctx.fillRect(x - w / 2 - 5, foot - 6, w + 10, 5); ctx.fillStyle = '#c9c0b4'; ctx.fillRect(x - w / 2 - 5, foot - 6, w + 10, 1.6);
  }
  millBody(x, foot - 4, S);
}
function drawUpdraft(x) {                                   // curls of wind climbing off the sails, fading out where the lift does
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2; const lo = GY - 2 * T, hi = GY - 11 * T;
  for (let i = 0; i < 9; i++) { const u = (G.time * .34 + i * .381) % 1, y = lerp(lo, hi, u), sx = x + (hash2(i, 5) - .5) * 136, a = Math.sin(u * Math.PI) * .85; ctx.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; ctx.beginPath(); for (let q = 0; q <= 26; q += 3) ctx.lineTo(sx + Math.sin((y + q) * .11 + i) * 3.4, y + q); ctx.stroke(); }
  ctx.restore();
}
SailMover.prototype.draw = function () {
  const hx = this.hx, hy = this.hy, x = this.x, y = this.y, w = this.w, cx = x + w / 2, a = Math.atan2(y + 4 - hy, cx - hx), L = Math.hypot(cx - hx, y + 4 - hy); shadowAt(cx, y + 10, 18, .2);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(hx, hy); ctx.rotate(a); ctx.scale(L / 30, 1.75); ctx.drawImage(millSail(), -3, -8, 36, 16); ctx.restore();
  /* the board at its tip to stand on: the same timber and cloth */
  ctx.fillStyle = '#4a2f1f'; ctx.fillRect(x - 1, y - .6, w + 2, 9.6); ctx.fillStyle = '#8a5f3f'; ctx.fillRect(x, y + 4.4, w, 3.8); ctx.fillStyle = '#a57850'; ctx.fillRect(x, y + 4.4, w, 1.2); ctx.fillStyle = '#f7ebcd'; ctx.fillRect(x, y, w, 4.4); ctx.fillStyle = '#c9ae82'; for (let i = 7; i < w; i += 8) ctx.fillRect(x + i, y, 1, 4.4); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, 1.2);
  disc(ctx, hx, hy, 6.4, 6.4, '#3d2718'); disc(ctx, hx, hy, 5.2, 5.2, '#5b3c28'); disc(ctx, hx - .6, hy - .7, 3.3, 3.3, '#b98a5c');
};
dressed('glow', { watch(s) { for (const o of sigObjs('9')) if (gone(o, 'eaten', !!o.gone)) { FX.glow(o.x, o.y, 60, '#d8ff8a', .6); FX.ring(o.x, o.y, 34, '#e4ff9c'); FX.sparks(o.x, o.y, 10, '#efffb8'); } } });

/* ================= SAVANNA ================= */
dressed('tumble', {
  look(m) {
    const cx = m.x + m.w / 2, cy = m.y + 15, up = clamp((m.base - m.y) / 22, 0, 1), sq = 1 - clamp(1 - up * 7, 0, 1) * .14; disc(ctx, cx, groundUnder(cx, cy + 10), 17 - up * 5, 3, 'rgba(40,20,6,' + (.34 - up * .16) + ')');
    ctx.save(); ctx.translate(cx, cy + (1 - sq) * 16); ctx.scale(1 + (1 - sq) * .8, sq); ctx.rotate(m.x / 14); disc(ctx, 0, 0, 17, 17, '#6e4418'); disc(ctx, -2, -3, 13, 12, '#8f5e24');
    for (const [c, lw, n, o] of [['#4f3012', 2.6, 8, .2], ['#a87430', 1.8, 9, 0], ['#e2b25e', 1.1, 8, .35]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + o, r = 3 + (i * 5 % 13); ctx.beginPath(); ctx.ellipse(Math.sin(i * 2.3) * 3, Math.cos(i * 1.7) * 3, 14.5 - (i % 3), r, a, .2, TAU - .5); ctx.stroke(); } }
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; inkLine([[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a + .18) * (19 + i % 3 * 1.4), Math.sin(a + .18) * (19 + i % 3 * 1.4)]], 1.2, i % 2 ? '#c99444' : '#7a4c1c'); } ctx.restore();
  },
  watch(s) { for (const m of G.movers) if (m.key === 'tumble' && gone(m, 'land', m.base - m.y < 2)) { const x = m.x + m.w / 2; FX.dust(x, m.base + 32, 6, '#f2d49a', 55); } }
});

function drawBee(x, y, d, t, mad, i) {
  const f = Math.sin(t * 60 + i * 2) > 0; disc(ctx, x - d * .4, y - 2.6 - (f ? 1 : 0), 2, f ? 2.4 : 1.2, 'rgba(235,248,255,.85)'); disc(ctx, x, y, 3.3, 2.5, '#2a1804'); disc(ctx, x, y, 2.6, 1.9, mad ? '#ff9a2a' : '#ffd23f'); ctx.fillStyle = '#2a1804'; ctx.fillRect(x - .8, y - 1.9, 1.3, 3.8); disc(ctx, x + d * 2.4, y, 1.2, 1.2, mad ? '#ff3a2a' : '#2a1804'); ctx.fillRect(x - d * 3.8, y - .3, 1.4, .8);
}
dressed('bees', {
  draw(s, t) {
    for (const o of sigObjs('4')) {
      bough(o.x - 14, o.x + 14, o.y - 24, o.x - 34); if (o.mode) softGlow(o.x, o.y + 4, 34, '#ff7a2a', .4 + Math.sin(t * 16) * .12); drawHive(o.x, o.y, !!o.mode, t);
      if (o.mode) softGlow(o.bx, o.by, 24, '#ff5a2a', .34); for (let i = 0; i < 10; i++) { const a = t * (o.mode ? 7 : 3.2) + i * TAU / 10, r = (o.mode ? 9 : 13) + Math.sin(t * 5 + i * 3) * 4; drawBee(o.bx + Math.cos(a) * r, o.by + Math.sin(a * 1.3) * r * .7, Math.sin(a) > 0 ? -1 : 1, t, o.mode, i); }
      if (o.honey > 0) disc(ctx, o.x, o.y + 16, 1.4, 2, '#ffb43a');
    }
  },
  watch() { for (const o of sigObjs('4')) if (gone(o, 'mad', !!o.mode)) { FX.ring(o.x, o.y + 4, 30, '#ff8a3a'); FX.leaves(o.x, o.y - 14, 5, ['#8fbf4a', '#c9a23a'], 50); } }
});

dressed('devils', {
  watch() { for (const o of sigObjs('5')) if (gone(o, 'threw', (o.wait || 0) > 1)) { const x = mid(G.player); FX.floor(x, GY - 2, 44, '#ffe9bc'); FX.dust(x, GY, 14, '#f0cf98', 110); for (let i = 0; i < 9; i++) feel('leaf', x + rand(-10, 10), GY - rand(0, 40), { vx: rand(-40, 40), vy: -rand(170, 330), g: 260, life: rand(.5, .9), size: 3.4, color: ['#c9963e', '#f2d49a', '#8a6a2e'][i % 3] }); } }
});
dressed('teeter', { watch() { for (const m of G.movers) if (m.key === 'teeter' && gone(m, 'tip', Math.abs(m.ang) > .2)) FX.dust(m.cx, m.cy + 6, 5, '#f0e4cc', 26); } });

const boltPath = (x0, y0, x1, y1, seed, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, j = i && i < n ? (hash2(seed, i) - .5) * 24 : 0; return [lerp(x0, x1, u) + j, lerp(y0, y1, u)]; });
function drawBolt(pts, a) { ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'miter'; for (const [w, c] of [[7, 'rgba(150,170,255,.35)'], [3.4, '#a9c0ff'], [1.6, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } ctx.restore(); }
dressed('storm', {
  look(m) {
    const t = G.time, u = t % 5, cx = m.x + m.w / 2; m.show = approach(m.show === undefined ? +m.on : m.show, +m.on, .1); if (m.show < 1) { ctx.save(); ctx.globalAlpha *= (1 - m.show) * .34; for (const [k, dy, r] of [[.16, 8, 7], [.4, 5, 10], [.64, 5, 10], [.86, 8, 7]]) disc(ctx, m.x + k * m.w, m.y + dy, r, r * .7, '#8f9cc8'); ctx.restore(); }
    if (m.show <= 0) return; ctx.save(); ctx.globalAlpha *= m.show; const last = m.on && u > 3.5 && !(SIG.s.awake > 0); softGlow(cx, m.y + 6, 40, last ? '#ffd27a' : '#9fc0ff', .5 + Math.sin(t * 6 + m.x) * .1); if (last) ctx.globalAlpha *= .72 + Math.sin(t * 24) * .24; drawStormCloud(m.x, m.y, m.w || 40, true, t); ctx.fillStyle = '#ffffff'; ctx.fillRect(m.x + 7, m.y - .4, m.w - 14, 1.6); ctx.restore();
  },
  draw(s, t) {
    const u = t % 5, soon = u > 4.3, hit = u < .55; for (const o of sigObjs('8')) {
      const top = o.y - 42; inkLine([[o.x, top], [o.x, o.y + 14]], 5, '#262b3c'); inkLine([[o.x - .7, top], [o.x - .7, o.y + 14]], 2, '#a4aecb'); for (const dy of [-26, -8, 10]) { ctx.fillStyle = '#7a4c16'; ctx.fillRect(o.x - 5, o.y + dy, 10, 4); ctx.fillStyle = '#f0b45a'; ctx.fillRect(o.x - 5, o.y + dy, 10, 1.6); } poly(ctx, [[o.x - 9, o.y + 16], [o.x - 5, o.y + 9], [o.x + 5, o.y + 9], [o.x + 9, o.y + 16]], '#3d4560'); poly(ctx, [[o.x - 7, o.y + 15], [o.x - 4, o.y + 10], [o.x + 1, o.y + 10], [o.x + 1, o.y + 15]], '#6f7a9c');
      if (hit || soon) softGlow(o.x, top, hit ? 46 : 18 + (u - 4.3) * 26, '#cfe0ff', hit ? .95 : .6); disc(ctx, o.x, top, 5.4, 5.4, '#5a430c'); disc(ctx, o.x, top, 4.2, 4.2, hit || soon ? '#fffbd0' : '#e0b040'); disc(ctx, o.x - 1.2, top - 1.3, 1.4, 1.4, '#fffdf0');
      if (soon) for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; zigzag(o.x, top, o.x + Math.cos(a) * 14, top + Math.sin(a) * 12, t); }
      if (hit) { const k = Math.floor(t * 18), a = 1 - u / .55, pts = boltPath(o.x + 18, o.y - 190, o.x, top, k); drawBolt(pts, a); drawBolt(boltPath(...pts[3], pts[3][0] - 34, pts[3][1] + 38, k + 3, 4), a * .7); drawBolt(boltPath(...pts[4], pts[4][0] + 28, pts[4][1] + 26, k + 5, 3), a * .6); }
    }
  },
  watch(s) { if (gone(s, 'hit', G.time % 5 < .2)) for (const o of sigObjs('8')) { FX.sparks(o.x, o.y - 42, 14, '#fff6b0'); FX.ring(o.x, o.y - 42, 40, '#dfe9ff'); for (const m of G.movers) if (m.key === 'storm' && m.x > s.x0 && m.x < s.x1) FX.ring(m.x + m.w / 2, m.y + 6, 30, '#b8ccff', { flat: .4 }); } }
});

{ const old = MECH_BY.crush.draw; dressed('crush', {
  draw(s) { for (const o of sigObjs('9')) { const ph = (G.time + o.x * .009) % 3, k = ph > 1.1 && ph < 1.9 ? clamp((ph - 1.1) / .6, 0, 1) : 0; disc(ctx, o.x, GY, 13 + k * 4, 3, 'rgba(24,8,8,' + (.16 + k * .34) + ')'); if (k) for (let i = 0; i < 3; i++) disc(ctx, o.x - 9 + i * 9, lerp(o.y + 8, GY, (G.time * 1.6 + i * .33) % 1), 1.4, 1.4, '#d9a585'); } old.call(this, s); },
  watch() { for (const o of sigObjs('9')) if (gone(o, 'slam', this.drop(o) >= .98)) { FX.dust(o.x, GY, 12, '#e8c4a0', 105); FX.shards(o.x, GY - 3, 5, ['#a2664f', '#cf9478'], 100); FX.floor(o.x, GY - 1, 40, '#ffe4c4'); if (Math.abs(mid(G.player) - o.x) < 150) shake(3); } }
}); }

/* ================= FOREST ================= */
const MECH_SAP_FRONT = MECH_BY.sap.front;
{ const old = MECH_BY.sap.draw; dressed('sap', {
  draw(s, t) { old.call(this, s, t); for (const o of sigObjs('3')) { const hard = this.amber(s, o); if ((o.tx * 7) % 3 === 0) { const y = o.y + 11, u = (t * .8 + o.tx * .3) % 1; ctx.save(); ctx.globalAlpha *= .5 + Math.sin(u * TAU) * .4; if (hard) fourPoint(o.x, y, 5, '#fff7d0'); else { disc(ctx, o.x - 2, y + 2.4, 5, 1.2, '#fff0b0'); disc(ctx, o.x + 4, y + 3.4, 1.6, .8, '#fff0b0'); } ctx.restore(); } } },
  front(s) { const p = G.player; if (s.stuck > 0) { const y = feet(p); for (const d of [-5, -1.6, 2, 5.4]) { const x = mid(p) + d; ctx.strokeStyle = '#8a5210'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 6 + Math.abs(d)); ctx.quadraticCurveTo(x + d * .4, y - 1, x + d * 1.8 - p.vx * .05, y + 2); ctx.stroke(); ctx.strokeStyle = '#ffce54'; ctx.lineWidth = 1.5; ctx.stroke(); } } if (s.k < 2) return; MECH_SAP_FRONT.call(this, s); },
  watch(s) { const p = G.player; if (gone(s, 'in', s.stuck > .05)) FX.drops(mid(p), feet(p), 9, '#f2b23a', 80); }
}); }
dressed('rope', {
  draw(s, t) {
    const tops = sigObjs('4'); if (tops.length) bough(tops[0].x - 20, tops[tops.length - 1].x + 20, tops[0].y - 4, tops[0].x - 110);
    tops.forEach((o, i) => { const e = this.end(o), v = Math.cos(t * TAU / 2.8 + (o.i || 0) * Math.PI), at = u => [lerp(o.x, e.x, u) + Math.sin(u * Math.PI) * v * -8, lerp(o.y, e.y, u)], held = s.hold === i; ctx.lineCap = 'round';
      for (const [c, w, ph] of [['#1f4420', 5, 0], ['#3f8038', 3, 0], ['#7cc25a', 1.2, 1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let q = 0; q <= 16; q++) { const [x, y] = at(q / 16); ctx.lineTo(x + (ph ? Math.sin(q * 1.3) * 1.3 : 0), y); } ctx.stroke(); }
      for (let q = 1; q < 7; q++) { const [x, y] = at(q / 7), d = q % 2 ? 1 : -1, a = d * .5 - v * .4; disc(ctx, x + d * 5, y + 1, 5.6, 2.7, '#1f4420', a); disc(ctx, x + d * 5, y, 4.6, 2, q % 3 ? '#58a845' : '#8fd06a', a); }
      disc(ctx, o.x, o.y, 9, 5, '#24481c'); disc(ctx, o.x - 1, o.y - 1.4, 6, 3, '#4f9a3c'); const g = held ? 1 : .55 + Math.sin(t * 4) * .15; softGlow(e.x, e.y, 20, '#ffe98a', g * .6); for (const [r, w, c] of [[6.4, 5, '#24481c'], [6.4, 2.6, '#8fd060']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(e.x, e.y + 2, r, 0, TAU); ctx.stroke(); } for (let q = 0; q < 5; q++) { const a = q / 5 * TAU + .3; disc(ctx, e.x + Math.cos(a) * 3 - 5, e.y - 4 + Math.sin(a) * 3, 2, 2, '#ff9ccb'); } disc(ctx, e.x - 5, e.y - 4, 1.6, 1.6, '#ffe45c'); });
  },
  watch(s) { const on = s.hold !== null && s.hold !== undefined, p = G.player; if (EDGE(s, 'on', on)) { FX.leaves(mid(p), p.y - 4, on ? 6 : 10, ['#58a845', '#8fd06a', '#ff9ccb'], on ? 50 : 90); if (!on) FX.ring(mid(p), p.y + 6, 22, '#dfffc0'); } }
});
dressed('howl', { watch(s) { if (gone(s, 'blow', this.phase() === 2)) for (const o of sigObjs('5')) { FX.ring(o.x - 10, o.y - 6, 46, '#dfe6ff'); FX.leaves(o.x - 14, o.y, 8, ['#8f9ad8', '#c9d2ff'], 120); } if (this.phase() === 2 && Math.random() < .35) feel('leaf', s.x1 - rand(0, 60), GY - rand(6, 110), { vx: -rand(230, 330), vy: rand(-14, 14), life: 1.6, size: 3, color: ['#6f7fc0', '#a9b6f0', '#4c6a58'][Math.floor(rand(0, 3))] }); } });
dressed('watch', {
  draw(s, t) {
    const st = this.open(); for (const o of sigObjs('6')) {
      bough(o.x - 30, o.x + 30, o.y + 28, o.x - 62);
      if (st) { const k = st === 2 ? 1 : .34, sweep = Math.sin(t * 1.3) * 18; for (const d of [-1, 1]) for (const [w, a] of [[1, .12], [.62, .14]]) { const g = ctx.createLinearGradient(0, o.y - 10, 0, GY); g.addColorStop(0, 'rgba(255,222,90,' + a * 2.4 * k + ')'); g.addColorStop(1, 'rgba(255,222,90,' + a * .6 * k + ')'); poly(ctx, [[o.x + d * 11 - 4, o.y - 12], [o.x + d * 11 + 4, o.y - 12], [o.x + d * 60 + sweep + 96 * w, GY], [o.x + d * 60 + sweep - 96 * w, GY]], g); } if (st === 2) disc(ctx, o.x + sweep, GY, 150, 5, 'rgba(255,226,110,.24)'); }
      drawGreatOwl(o.x, o.y - 2, st, t);
    }
  },
  watch(s) { if (gone(s, 'open', this.open() === 2)) for (const o of sigObjs('6')) for (const d of [-1, 1]) FX.ring(o.x + d * 11, o.y - 12, 24, '#ffe45c'); }
});
{ const front = MECH_BY.flood.front; dressed('flood', { front(s, t) { front.call(this, s, t); const p = G.player, y = s.water; if (y !== undefined && Math.abs(feet(p) - y) < 12 && p.x > s.x0 + 90 && p.x < s.x1 - 40) { const k = (t * 2) % 1; ctx.strokeStyle = 'rgba(236,252,255,' + (1 - k) * .9 + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(mid(p), y, 7 + k * 16, 2 + k * 3, 0, 0, TAU); ctx.stroke(); } } }); }
dressed('roots', {
  look(m) {
    m.grow = approach(m.grow || 0, m.on ? 1 : 0, m.on ? .055 : .09); if (m.grow <= 0) { ctx.save(); ctx.globalAlpha *= .3; for (let i = 0; i < m.w; i += 9) disc(ctx, m.x + i + 3, m.y + 3, 2.4, 1.2, '#a8764a'); ctx.restore(); return; }
    const sh = m.blink ? Math.sin(G.time * 34 + m.x) * 1 : 0, w = m.w * m.grow; ctx.save(); ctx.beginPath(); ctx.rect(m.x - 2, m.y - 16, w + 4, 44); ctx.clip(); ctx.translate(0, sh); if (m.blink) ctx.globalAlpha *= .62 + Math.sin(G.time * 18) * .3; drawRootBridge(m.x, m.y, m.w, G.time); const f = m.x + 9 + hash2(m.x | 0, 2) * 20; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; disc(ctx, f + Math.cos(a) * 2.6, m.y - 4 + Math.sin(a) * 2.2, 1.7, 1.7, '#fff3fa'); } disc(ctx, f, m.y - 4, 1.4, 1.4, '#ffd23f'); ctx.restore(); if (m.grow < 1) softGlow(m.x + w, m.y + 2, 16, '#c8ff9c', .8);
  },
  watch() { for (const o of sigObjs('8')) if (gone(o, 'woke', o.left > 0)) { FX.ring(o.x, o.y + 6, 36, '#c8ff9c'); FX.leaves(o.x, o.y, 10, ['#9dff8a', '#5aa84a', '#fff3fa'], 90); FX.glow(o.x, o.y + 6, 50, '#9dff8a', .5); } for (const m of G.movers) if (m.key === 'roots' && EDGE(m, 'on', m.on) && !m.on) FX.leaves(m.x + m.w / 2, m.y + 4, 4, ['#7a5230', '#5aa84a'], 40); }
});
dressed('hollow', { watch(s) { if (gone(s, 'went', s.cool > .8)) { const p = G.player, d = sigObjs('8'), o = d.slice().sort((a, b) => Math.abs(a.x - mid(p)) - Math.abs(b.x - mid(p)))[0], twin = d.find(q => q.i === (o.i ^ 1)), c = DOOR_TONES[(o.i >> 1) % DOOR_TONES.length][0]; for (const q of [o, twin]) if (q) { FX.ring(q.x, q.y + 4, 34, c); FX.ring(q.x, q.y + 4, 20, '#ffffff'); FX.glow(q.x, q.y + 4, 44, c, .5); FX.leaves(q.x, q.y, 9, [c, '#5cab62', '#ffffff'], 100); } } } });

/* ================= TUNDRA ================= */
dressed('skate', {
  draw(s, t) {
    for (const o of sigObjs('3')) {
      const u = o.hit || 0; if (u > 1.1) continue; const at = (y, vx, vy) => [o.x + (o.dir || 0) * vx * u, o.y + y - vy * u + 260 * u * u], ball = (r, q) => { disc(ctx, q[0], q[1], r + .9, r + .9, '#5f8fb8'); disc(ctx, q[0], q[1], r, r, '#c4def0'); disc(ctx, q[0] - .8, q[1] - 1, r - 1, r - 1, '#ffffff'); };
      if (!u) shadowAt(o.x, o.y + 12, 9, .3); const a = at(9.6, 60, 40), b = at(.6, 95, 90), c = at(-7, 130, 140); ball(7, a); if (!u) { const w = Math.sin(t * 2.4 + o.x) * 1.4; for (const d of [-1, 1]) { inkLine([[o.x + d * 4, o.y], [o.x + d * 11, o.y - 4 - w * d]], 1.5, '#5a3a20'); inkLine([[o.x + d * 9, o.y - 3 - w * d * .8], [o.x + d * 11.4, o.y - 1 - w * d]], 1.1, '#5a3a20'); } } ball(5.4, b); for (const dy of [-1.6, 1.4]) disc(ctx, b[0] + .6, b[1] + dy, .8, .8, '#2a2238'); ball(4.3, c);
      disc(ctx, c[0] - 1.6, c[1] - .8, .8, 1, '#2a2238'); disc(ctx, c[0] + 1.6, c[1] - .8, .8, 1, '#2a2238'); poly(ctx, [[c[0] - .4, c[1] + .2], [c[0] + 5, c[1] + 1.2], [c[0] - .4, c[1] + 2]], '#f08a30');
      if (!u) { ctx.fillStyle = '#8f1f34'; ctx.fillRect(o.x - 4.6, o.y - 4.4, 9.2, 2.8); ctx.fillStyle = '#ef4a5c'; ctx.fillRect(o.x - 4.6, o.y - 4.4, 9.2, 1.4); poly(ctx, [[o.x - 3, o.y - 3], [o.x - 6.6 + Math.sin(t * 5) * .7, o.y + 3.4], [o.x - 3.6, o.y + 3.8], [o.x - .8, o.y - 2]], '#d9364f'); }
      ctx.save(); ctx.translate(c[0], c[1] - 3.4); ctx.rotate(u * 7 * (o.dir || 1)); ctx.fillStyle = '#1f1a30'; ctx.fillRect(-5.4, -1, 10.8, 1.8); ctx.fillRect(-3.4, -6.4, 6.8, 6); ctx.fillStyle = '#4c4470'; ctx.fillRect(-3.4, -6.4, 1.6, 5.4); ctx.fillStyle = '#ef4a5c'; ctx.fillRect(-3.4, -2.4, 6.8, 1.4); ctx.restore();
    }
  },
  watch(s, dt) { const p = G.player; for (const o of sigObjs('3')) if (gone(o, 'down', !!o.hit)) { FX.dust(o.x, o.y + 6, 12, '#ffffff', 95); FX.ring(o.x, o.y + 2, 26, '#e4f6ff'); } if (p.onGround && Math.abs(p.vx) > 70 && Math.random() < dt * 34) FX.sparks(mid(p) - p.dir * 6, feet(p) - 1, 1, '#e8fbff', -Math.sign(p.vx), 80); }
});
dressed('belts', {
  draw(s, t) {
    for (const o of sigObjs('3')) {
      const a = o.ring ? Math.sin(o.ring * 22) * o.ring * .6 : Math.sin(t * 1.4 + o.x) * .05, X = o.x - 13; inkLine([[X, GY], [X, o.y - 9]], 5, '#3f2816'); inkLine([[X - .7, GY], [X - .7, o.y - 9]], 2.4, '#a87c4c'); inkLine([[X - 2, o.y - 9], [o.x + 7, o.y - 9]], 5, '#3f2816'); inkLine([[X - 2, o.y - 9.8], [o.x + 7, o.y - 9.8]], 2, '#a87c4c'); inkLine([[X, o.y], [X + 8, o.y - 8]], 2.6, '#7a5232'); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 4, o.y - 13, o.x - X + 13, 2.6);
      if (o.ring) softGlow(o.x, o.y + 4, 34, '#ffe45c', o.ring * .7); ctx.save(); ctx.translate(o.x, o.y - 7); ctx.rotate(a); inkLine([[0, -1], [0, 4]], 2, '#3f2816'); poly(ctx, [[-3.6, 2], [3.6, 2], [6, 11], [9.4, 16], [-9.4, 16], [-6, 11]], '#6e4710'); poly(ctx, [[-2.8, 3], [2.8, 3], [5, 11], [7.6, 15], [-7.6, 15], [-5, 11]], '#e8b23c'); poly(ctx, [[-2.2, 4], [-.6, 4], [-2.2, 13], [-5, 13.6]], '#fff0b0'); ctx.fillStyle = '#a8741c'; ctx.fillRect(-6.4, 12, 12.8, 1.2); disc(ctx, a * -9, 17.6, 2.6, 2.6, '#6e4710'); ctx.restore();
    }
  },
  watch() { for (const o of sigObjs('3')) if (gone(o, 'rang', o.ring > .8)) { for (const r of [24, 44]) FX.ring(o.x, o.y + 4, r, '#fff0a8', { life: .3 + r * .008 }); FX.sparks(o.x, o.y + 8, 8, '#ffe45c'); } }
});
dressed('floes', {
  look(m) {
    const t = G.time, k = clamp(m.sink / 40, 0, 1), rock = Math.sin(t * 1.7 + m.base + m.x) * .7 * (1 - k), x = m.x, w = m.w, y = m.y + rock * .4, surf = m.base + 4, sh = k > .55 ? Math.sin(t * 46) * k : 0; ctx.save(); ctx.translate(sh, 0);
    disc(ctx, x + w / 2, surf + 3, w * .62, 4, 'rgba(255,255,255,.28)'); poly(ctx, [[x + 3, y + 5], [x + w - 3, y + 5], [x + w - 11, y + 17], [x + w * .55, y + 24], [x + 12, y + 18]], '#2f78a8'); poly(ctx, [[x + 5, y + 6], [x + w * .5, y + 6], [x + w * .48, y + 21], [x + 13, y + 16]], '#7fc4e4');
    poly(ctx, [[x - 2, y + 1], [x + 3, y - 1], [x + w - 4, y - 1], [x + w + 2, y + 1.4], [x + w - 1, y + 8], [x + w - 9, y + 10], [x + 8, y + 10.4], [x + 1, y + 8]], '#4b8fbc'); poly(ctx, [[x - 1, y + 2], [x + w + 1, y + 2], [x + w - 1.6, y + 7.4], [x + 1.6, y + 7.4]], '#c4ebfb'); poly(ctx, [[x - 1.4, y + 1.2], [x + 3, y - .6], [x + w - 4, y - .6], [x + w + 1.4, y + 1.4], [x + w - 5, y + 3.6], [x + 6, y + 3.8]], '#ffffff'); disc(ctx, x + w * .26, y - .4, 6, 2, '#ffffff'); disc(ctx, x + w * .7, y - .3, 4, 1.4, '#ffffff');
    if (k > .06) { ctx.strokeStyle = '#2c6f9c'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const [a, d] of [[.32, 1], [.62, -1], [.48, 1]].slice(0, 1 + Math.floor(k * 3))) { const X = x + w * a; ctx.moveTo(X, y); ctx.lineTo(X + d * 3, y + 3 + k * 2); ctx.lineTo(X - d * 2, y + 4 + k * 4); ctx.lineTo(X + d * 5, y + 5 + k * 5); } ctx.stroke(); }
    ctx.restore(); for (const d of [0, .5]) { const u = (t * .6 + d + hash2(m.x | 0, 3)) % 1; ctx.strokeStyle = 'rgba(236,252,255,' + (1 - u) * (.35 + k * .6) + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(x + w / 2, surf + 2, w * (.5 + u * .2), 2.4 + u * 2.4, 0, 0, TAU); ctx.stroke(); }
  },
  watch() { for (const m of G.movers) if (m.key === 'floes') { const on = G.player.riding === m; if (gone(m, 'on', on)) { FX.drops(m.x + 4, m.base + 4, 5, '#d8f4ff', 90); FX.drops(m.x + m.w - 4, m.base + 4, 5, '#d8f4ff', 90); FX.floor(m.x + m.w / 2, m.base + 5, 36, '#ffffff'); } if (gone(m, 'half', m.sink > 20)) FX.shards(m.x + m.w / 2, m.y, 5, ['#c4ebfb', '#ffffff'], 70); } }
});
dressed('cold', {
  draw(s, t) { for (let i = 0; i < 90; i++) { const v = .6 + hash2(i, 7), x = s.x0 + ((hash2(i, 1) * 640 - t * 210 * v) % 640 + 640) % 640, y = GY - hash2(i, 2) * 190 + Math.sin(t * 3 + i) * 6; ctx.fillStyle = 'rgba(255,255,255,' + (.35 + v * .3) + ')'; ctx.fillRect(x, y, 2 + v * 4, .8 + v * .9); } for (let i = 0; i < 5; i++) { const x = s.x0 + ((hash2(i, 11) * 760 - t * 120) % 760 + 760) % 760; disc(ctx, x, GY - 6 - i * 9, 70, 9, 'rgba(240,248,255,.13)'); } },
  front(s, t) {                                              // frost creeps in from the corners as the cold does
    const k = clamp((G.cold - .25) / .75, 0, 1); if (k <= 0 || G.boss) return; const x0 = G.cam.x - 2, y0 = G.cam.y - 2, w = VW / camZoom + 4, h = VH / camZoom + 4; ctx.save(); ctx.globalAlpha *= .25 + k * .6;
    for (let i = 0; i < 26; i++) { const edge = i % 4, u = hash2(i, 21), L = (14 + hash2(i, 22) * 34) * k, X = edge === 0 ? x0 : edge === 1 ? x0 + w : x0 + u * w, Y = edge === 2 ? y0 : edge === 3 ? y0 + h : y0 + u * h, a = Math.atan2(y0 + h / 2 - Y, x0 + w / 2 - X) + (hash2(i, 23) - .5); inkLine([[X, Y], [X + Math.cos(a) * L, Y + Math.sin(a) * L]], 1.8, '#eafaff'); for (const q of [.4, .7]) for (const d of [-1, 1]) inkLine([[X + Math.cos(a) * L * q, Y + Math.sin(a) * L * q], [X + Math.cos(a) * L * q + Math.cos(a + d * .9) * L * .28, Y + Math.sin(a) * L * q + Math.sin(a + d * .9) * L * .28]], 1.1, '#d4f0ff'); } ctx.restore();
  }
});
dressed('bubble', {
  look(m) {
    const t = G.time, cx = m.x + 16; if (!m.on) return; const u = (t + m.ph) % 4, y = m.y + 11, w = 18 + Math.sin(t * 4 + m.ph) * 1, h = 14 - Math.sin(t * 4 + m.ph) * .8, k = Math.min(1, u * 3), late = u > 3.1 ? Math.sin(t * 40) * .8 : 0; ctx.save(); ctx.translate(cx + late, y); ctx.scale(k, k); softGlow(0, 0, 28, '#a8ecff', .4);
    const g = ctx.createRadialGradient(-5, -6, 1, 0, 0, w); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(.45, 'rgba(170,230,255,.22)'); g.addColorStop(.82, 'rgba(190,170,255,.34)'); g.addColorStop(1, 'rgba(140,255,230,.6)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, TAU); ctx.fill();
    for (const [r, c, lw, a, b] of [[0, '#2f7aa8', 2.4, 0, TAU], [0, '#f2feff', 1.4, 0, TAU], [2.4, '#ff9edb', 1.5, 2.4 + t * .5, 4.2 + t * .5], [2.4, '#8affd0', 1.5, 5.2 + t * .5, 6.7 + t * .5], [4.4, '#ffe79a', 1.1, 3 + t * .5, 4 + t * .5]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0, w - r, h - r, 0, a, b); ctx.stroke(); } disc(ctx, -w * .46, -h * .44, 4.6, 2.6, '#ffffff', -.5); disc(ctx, -w * .12, -h * .7, 1.7, 1.1, '#ffffff'); disc(ctx, w * .46, h * .5, 3.4, 1.5, 'rgba(255,255,255,.6)', -.5); ctx.restore();
  },
  draw(s, t) { for (const o of sigObjs('3')) { disc(ctx, o.x, GY, 20, 4, '#1f5a86'); disc(ctx, o.x, GY - .6, 17, 2.8, '#bff0ff'); for (let i = 0; i < 7; i++) { const u = (t * .7 + i / 7) % 1; ctx.strokeStyle = 'rgba(232,252,255,' + (1 - u) * .9 + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(o.x + Math.sin(i * 2.4 + t) * 13, GY - 2 - u * 34, 1 + (i % 3) * .9, 0, TAU); ctx.stroke(); } } },
  watch() { for (const m of G.movers) if (m.key === 'bubble') { if (EDGE(m, 'on', m.on) && !m.on) { const x = m.x + 16, y = m.y + 11; FX.ring(x, y, 26, '#e8fbff'); FX.drops(x, y, 9, '#c8f2ff', 90); } if (gone(m, 'ride', G.player.riding === m)) FX.ring(m.x + 16, m.y + 2, 24, '#ffffff', { flat: .3 }); } }
});

/* ================= DESERT ================= */
dressed('surf', {
  draw(s, t) {
    for (const o of sigObjs('3')) {
      const X = o.x - 8, y = o.y + 15; for (let i = 0; i < 16; i += 1) { const h = Math.sin((X + i) * .16 - t * 11) * 1.5 + 1.5; ctx.fillStyle = '#b87a30'; ctx.fillRect(X + i, y - h - .8, 1.05, 6 + h); ctx.fillStyle = '#f0c470'; ctx.fillRect(X + i, y - h, 1.05, 3.4); ctx.fillStyle = '#fff3cc'; ctx.fillRect(X + i, y - h, 1.05, 1.1); }
      const u = (t * 5 + o.tx * .5) % 1, x = X + u * 16; if (o.tx % 2) { ctx.save(); ctx.globalAlpha *= Math.sin(u * Math.PI); poly(ctx, [[x - 6, y - 2], [x + 1, y + 2], [x - 6, y + 6], [x - 2.6, y + 2]], '#8a5218'); poly(ctx, [[x - 5, y - 1], [x, y + 2], [x - 5, y + 5], [x - 2, y + 2]], '#fff3cc'); ctx.restore(); } const k = (t * 2 + o.tx * .21) % 1; disc(ctx, X + k * 22, y - 4 - k * 7, 1.4, 1, 'rgba(255,240,200,' + (1 - k) + ')');
    }
  },
  watch(s, dt) { const p = G.player; if (s.boost && p.onGround) { if (Math.random() < dt * 50) feel('puff', p.x - 2, feet(p) - 2, { vx: -rand(60, 130), vy: -rand(20, 74), g: 190, size: rand(2, 4.4), life: .5, color: '#f7dc9c' }); } if (EDGE(s, 'air', !!s.boost && !p.onGround) && s.boost && !p.onGround) { FX.dust(p.x, feet(p), 12, '#f7dc9c', 100); FX.floor(mid(p), feet(p), 32, '#fff3cc'); } }
});
{ const statue = MECH_BY.darts; dressed('darts', {
  draw() { const t = G.time; for (const o of sigObjs('4')) { const next = 2.4 - (t + o.x * .013) % 2.4, k = clamp(1 - next / .5, 0, 1); drawSerpentStatue(o, t); if (k > 0) { softGlow(o.x - 12, o.y + 9, 8 + k * 16, '#b6ff5a', k * .9); disc(ctx, o.x - 13, o.y + 9, 1 + k * 3, 1 + k * 3, '#e8ffb0'); }
    for (const d of statue.darts(o)) { for (let i = 0; i < 6; i++) { const u = (t * 3 + i / 6) % 1; disc(ctx, d.x + 9 + i * 5, d.y + Math.sin(t * 20 + i) * 1.2, 2.4 - i * .34, 1.8 - i * .25, 'rgba(170,240,90,' + (.6 - i * .09) + ')'); } softGlow(d.x, d.y, 15, '#b6ff5a', .5); drawSerpentDart(d); } } },
  watch() { for (const o of sigObjs('4')) if (gone(o, 'spat', (G.time + o.x * .013) % 2.4 < .12)) { FX.ring(o.x - 13, o.y + 9, 14, '#dcff9a'); FX.drops(o.x - 13, o.y + 9, 5, '#b6ff5a', 60); } }
}); }
dressed('traps', { watch(s) { const [a] = sigObjs('3'), [z] = sigObjs('4'), p = G.player; if (a && gone(s, 'got', !!s.carry)) { FX.ring(a.x, a.y, 32, '#ffe45c'); FX.glow(a.x, a.y, 44, '#ffd23f', .5); } if (z && gone(s, 'home', !!s.home)) { for (const r of [24, 42, 62]) FX.ring(z.x, z.y, r, '#ffe98a', { life: .3 + r * .008 }); FX.sparks(z.x, z.y - 4, 18, '#fff3b0'); } if (s.carry && Math.random() < .2) feel('spark', mid(p) + rand(-7, 7), p.y - 8 + rand(-6, 6), { vy: -14, life: .5, color: '#fff3b0', size: 1.4 }); } });
{ const front = MECH_BY.traps.front; MECH_BY.traps.front = function (s) { if (s.carry) { const p = G.player; softGlow(mid(p), p.y - 10, 30, '#ffd23f', .55); ctx.save(); ctx.translate(mid(p), p.y - 10); ctx.rotate(G.time * .8); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); poly(ctx, [[-1.6, -11], [1.6, -11], [0, -19]], 'rgba(255,233,140,.55)'); } ctx.restore(); } front.call(this, s); }; }
dressed('thirst', { watch() { for (const o of sigObjs('5')) if (gone(o, 'drank', (o.wait || 0) > 5.5)) { FX.drops(o.x, o.y + 2, 16, '#6fd0ff', 130); FX.ring(o.x, o.y + 6, 30, '#c8f2ff'); FX.glow(mid(G.player), G.player.y + 8, 34, '#8fe0ff', .5); } } });
{ const old = MECH_BY.glyphs.draw; dressed('glyphs', {
  draw(s, t) {
    old.call(this, s, t); const f = clamp(1 - (t - (s.flash || -9)) / .55, 0, 1); for (const o of s.o) if (o.c === '7' || o.c === '8') { const sun = o.c === '7', solid = sun !== !!s.moon, x = o.tx * T, y = o.ty * T; if (!solid) { ctx.save(); ctx.globalAlpha *= .34 + Math.sin(t * 2 + o.tx + o.ty) * .1; ctx.fillStyle = sun ? 'rgba(255,190,80,.35)' : 'rgba(130,150,255,.4)'; ctx.fillRect(x + 2, y + 2, 12, 12); if (sun) { disc(ctx, x + 8, y + 8, 2.6, 2.6, '#ffd98a'); } else { disc(ctx, x + 8, y + 8, 3.4, 3.4, '#c2ccff'); disc(ctx, x + 9.6, y + 7, 3, 3, '#4a56a0'); } ctx.restore(); } if (f) { ctx.save(); ctx.globalAlpha *= f * (solid ? .85 : .4); ctx.fillStyle = solid ? '#ffffff' : sun ? '#ffd98a' : '#c2ccff'; const g = solid ? 0 : (1 - f) * 7; ctx.fillRect(x + g, y + g, T - g * 2, T - g * 2); ctx.restore(); } }
  },
  watch(s) { if (EDGE(s, 'moon', !!s.moon)) { s.flash = G.time; const p = G.player, c = s.moon ? '#c2ccff' : '#ffe08a'; FX.floor(mid(p), feet(p) - 2, 60, c); FX.glow(mid(p), feet(p) - 6, 60, c, .4); FX.sparks(mid(p), feet(p) - 3, 10, c); } }
}); }

/* ================= RIDES ================= */
dressed('cannon', {
  draw(s, t) {
    s.o.forEach((o, i) => {
      const a = this.at(s, i), g = this.aim(s, i), inside = s.in === i, back = i === s.from ? clamp(1 - (t - (s.shotAt || -9)) / .35, 0, 1) * 9 : 0, wob = inside ? Math.sin(t * 26) * .05 : 0; postTo(a.x, a.y + 8);
      ctx.save(); ctx.translate(a.x - Math.cos(g) * back, a.y - Math.sin(g) * back); ctx.rotate(g + wob); poly(ctx, [[-15, -9], [-9, -13.4], [6, -13.4], [15, -10.4], [15, 10.4], [6, 13.4], [-9, 13.4], [-15, 9]], '#3a2010'); poly(ctx, [[-13.6, -8], [-8.6, -12], [6, -12], [13.4, -9.2], [13.4, 9.2], [6, 12], [-8.6, 12], [-13.6, 8]], '#93602f'); poly(ctx, [[-13, -7.6], [-8.6, -11.4], [6, -11.4], [13, -8.8], [13, -4.6], [-13, -4]], '#c98f50'); ctx.fillStyle = '#6b421c'; for (const y of [-4, 1.4, 6.4]) ctx.fillRect(-13, y, 26, 1); for (const x of [-9, 5]) { ctx.fillStyle = '#262430'; ctx.fillRect(x, -13.6, 5, 27.2); ctx.fillStyle = '#777389'; ctx.fillRect(x + .8, -13.6, 1.6, 27.2); disc(ctx, x + 2.5, -8, 1, 1, '#cfcbe0'); disc(ctx, x + 2.5, 8, 1, 1, '#cfcbe0'); } disc(ctx, 14.4, 0, 3.6, 9.8, '#262430'); disc(ctx, 14.8, 0, 2.6, 7.8, inside ? '#ff9a3a' : '#0f070a'); ctx.restore();
      if (inside) { softGlow(a.x, a.y, 34, '#ffd23f', .5 + Math.sin(t * 14) * .15); const fx = a.x - Math.cos(g) * 16, fy = a.y - Math.sin(g) * 16 - 6; fourPoint(fx, fy, 4 + Math.sin(t * 40) * 2, '#fff3b0'); }
      for (let n = 1; n < 7; n++) { const d = 18 + n * 11 + (t * 34) % 11, k = 1 - n / 8; disc(ctx, a.x + Math.cos(g) * d, a.y + Math.sin(g) * d, 2.4 * k + .5, 2.4 * k + .5, inside ? 'rgba(120,70,0,.5)' : 'rgba(90,60,20,.2)'); disc(ctx, a.x + Math.cos(g) * d, a.y + Math.sin(g) * d, 1.8 * k + .4, 1.8 * k + .4, inside ? '#fff3a0' : 'rgba(255,245,160,.55)'); }
    });
    if (s.in !== null) text('JUMP!', this.at(s, s.in).x, this.at(s, s.in).y - 30 + Math.sin(t * 8) * 1.5, 8, '#fff59a', 'center');
  },
  watch(s) { const p = G.player; if (gone(s, 'fired', s.shot > .6)) { s.shotAt = G.time; const d = Math.atan2(s.vy, s.vx), x = mid(p) + Math.cos(d) * 14, y = p.y + 9 + Math.sin(d) * 14; FX.glow(x, y, 46, '#ffd98a', .3); FX.ring(x, y, 34, '#fff3b0'); for (let i = 0; i < 9; i++) feel('puff', x, y, { vx: Math.cos(d + rand(-.7, .7)) * rand(30, 130), vy: Math.sin(d + rand(-.7, .7)) * rand(30, 130), drag: 3, size: rand(3.4, 6), life: rand(.4, .8), color: '#e8e2dc' }); FX.sparks(x, y, 10, '#ffb43a'); } if (s.shot > 0 && !p.onGround && Math.random() < .7) feel('puff', mid(p) - 2, p.y + 10, { vx: rand(-10, 10), vy: rand(-10, 10), size: rand(2, 3.6), life: .45, color: '#f2ece4' }); }
});
dressed('zip', {
  draw(s, t) {
    for (const [i, [x, y, x2, y2]] of s.cables.entries()) {
      const on = s.on && s.on.i === i, u = on ? Math.min(1, s.on.u) : 0, len = x2 - x, sag = q => on ? 0 : Math.sin(q * Math.PI) * 5, hum = q => on ? Math.sin(t * 60 + q * 20) * .7 : 0; for (const [a, b] of [[x - 1, y], [x2 + 1, y2]]) { postTo(a, b - 4); disc(ctx, a, b - 7, 4, 3.4, '#262430'); disc(ctx, a, b - 7.4, 2.8, 2.2, '#a8a2b8'); }
      ctx.lineCap = 'round'; for (const [c, w] of [['#4a3018', 3.6], ['#e8d2a0', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let q = 0; q <= 14; q++) ctx.lineTo(x + len * q / 14, y + (y2 - y) * q / 14 + sag(q / 14) + hum(q / 14)); ctx.stroke(); } for (let q = .02; q < 1; q += 5 / len) { const X = x + len * q, Y = y + (y2 - y) * q + sag(q) + hum(q); inkLine([[X - 1, Y + .8], [X + 1, Y - .8]], .9, '#9a7440'); }
      for (let q = 1; q < 6; q++) { const v = q / 6, X = x + len * v, Y = y + (y2 - y) * v + sag(v) + 1.4, f = Math.sin(t * 4 + q + i) * 1.6; if (Math.abs(v - u) > .06 || !on) poly(ctx, [[X - 3.4, Y], [X + 3.4, Y], [X + f, Y + 8]], ['#ef4a5c', '#ffd23f', '#3fb8d8'][q % 3]); }
      const hx = x + len * u, hy = y + (y2 - y) * u; if (!on) softGlow(hx, hy + 6, 18, '#ffe98a', .35 + Math.sin(t * 4) * .12); ctx.fillStyle = '#262430'; ctx.fillRect(hx - 7, hy - 5.6, 14, 6.6); ctx.fillStyle = '#ef4a5c'; ctx.fillRect(hx - 6, hy - 4.6, 12, 4.6); ctx.fillStyle = '#ffa8a0'; ctx.fillRect(hx - 6, hy - 4.6, 12, 1.2); for (const d of [-3.4, 3.4]) { disc(ctx, hx + d, hy - 1, 2.4, 2.4, '#262430'); disc(ctx, hx + d, hy - 1, 1.4, 1.4, '#d8d2e6'); } inkLine([[hx, hy + 1], [hx, hy + 6]], 2.4, '#262430'); inkLine([[hx - 6, hy + 7], [hx + 6, hy + 7]], 4, '#262430'); inkLine([[hx - 5.4, hy + 6.6], [hx + 5.4, hy + 6.6]], 2, '#ffd23f');
    }
  },
  watch(s, dt) { const p = G.player; if (s.on && Math.random() < dt * 60) FX.sparks(mid(p), p.y - 3, 1, Math.random() < .5 ? '#fff3b0' : '#ffb43a', -1, 120); if (EDGE(s, 'on', !!s.on)) FX.ring(mid(p), p.y, s.on ? 18 : 26, '#fff3b0'); }
});
dressed('wheel', {
  look(m) {
    const cx = m.cx, cy = m.cy, t = G.time, a = m.a + t * m.dir * (Save.settings.easy ? .65 : isHard() ? 1.05 : .85), X = m.x + m.w / 2;
    if (m.a === 0) {
      const by = groundUnder(cx, cy + 66); for (const d of [-1, 1]) { inkLine([[cx, cy], [cx + d * 26, by]], 8, '#3a2412'); inkLine([[cx - .8, cy], [cx + d * 26 - .8, by]], 5, '#8d6640'); inkLine([[cx - 2, cy], [cx + d * 26 - 2, by]], 1.4, '#c99b66'); } inkLine([[cx - 14, lerp(cy, by, .55)], [cx + 14, lerp(cy, by, .55)]], 5, '#3a2412'); inkLine([[cx - 13, lerp(cy, by, .55) - .5], [cx + 13, lerp(cy, by, .55) - .5]], 2.4, '#a87c4c');
      for (const [rx, ry, c, lw] of [[62, 58, '#3a2412', 6], [62, 58, '#b98546', 3.6], [62, 58, '#f0cf8a', 1], [30, 28, '#3a2412', 4], [30, 28, '#a87c4c', 2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; inkLine([[cx, cy], [cx + Math.cos(q) * 61, cy + Math.sin(q) * 57]], i % 2 ? 2.4 : 4.4, '#3a2412'); inkLine([[cx, cy], [cx + Math.cos(q) * 61, cy + Math.sin(q) * 57]], i % 2 ? 1 : 2.2, '#c08e52'); const e = q + TAU / 16; disc(ctx, cx + Math.cos(e) * 62, cy + Math.sin(e) * 58, 3, 3, '#6e4710'); disc(ctx, cx + Math.cos(e) * 62, cy + Math.sin(e) * 58, 1.9, 1.9, i % 2 ? '#3fd0c0' : '#ffd23f'); }
      disc(ctx, cx, cy, 11, 11, '#3a2412'); disc(ctx, cx, cy, 9, 9, '#d8973a'); for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; poly(ctx, [[cx + Math.cos(q - .2) * 4, cy + Math.sin(q - .2) * 4], [cx + Math.cos(q) * 8.4, cy + Math.sin(q) * 8.4], [cx + Math.cos(q + .2) * 4, cy + Math.sin(q + .2) * 4]], '#fff0b0'); } disc(ctx, cx, cy, 3.4, 3.4, '#6e4710');
    }
    const ax = cx + Math.cos(a) * 62, ay = cy + Math.sin(a) * 58; disc(ctx, ax, ay + 2, 3.4, 3.4, '#3a2412'); ctx.fillStyle = '#3a2412'; ctx.fillRect(m.x - 1, m.y - .8, m.w + 2, 9.4); ctx.fillStyle = '#b87c3c'; ctx.fillRect(m.x, m.y, m.w, 7.6); ctx.fillStyle = '#ffe3a0'; ctx.fillRect(m.x, m.y, m.w, 2.2); ctx.fillStyle = '#7a4c1e'; for (let i = 8; i < m.w; i += 8) ctx.fillRect(m.x + i, m.y + 2.2, 1, 5.4); for (const d of [0, m.w - 5]) { ctx.fillStyle = '#d8973a'; ctx.fillRect(m.x + d, m.y, 5, 7.6); ctx.fillStyle = '#3fd0c0'; ctx.fillRect(m.x + d + 1.6, m.y + 3.4, 2, 2); } shadowAt(X, m.y + 10, 18, .2);
  }
});
{ const front = MECH_BY.boulder.front; dressed('boulder', {
  front(s) { const r = s.rock; if (r) { const g = this.ground(r.x, r.y); if (g < 1e8) disc(ctx, r.x, g, r.r * 1.1, 3.4, 'rgba(20,10,10,.34)'); for (let i = 1; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,' + (.4 - i * .1) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x - i * 6, r.y, r.r, Math.PI * .7, Math.PI * 1.3); ctx.stroke(); } } front.call(this, s); },
  watch(s, dt) { const r = s.rock; if (!r) return; const ice = G.biome.key === 'ice', c = ice ? '#ffffff' : '#e4cba0', down = r.vy === 0; if (gone(r, 'down', down)) { FX.dust(r.x, r.y + r.r, 9, c, 80); FX.floor(r.x, r.y + r.r, 34, c); } if (down && Math.random() < dt * 30) FX.dust(r.x - 6, r.y + r.r, 1, c, 34); if (!ice && Math.random() < dt * 8) FX.shards(r.x - 6, r.y + r.r - 2, 1, ['#8a5a2c', '#d9a968'], 70); }
}); }
dressed('cart', {
  front(s) { const c = s.cart, y = GY - 4 + c.y, t = G.time, jig = c.on && !c.y ? Math.sin(t * 38) * .6 : 0; if (!c.on) softGlow(c.x, y - 12, 26, '#ffe98a', .3 + Math.sin(t * 4) * .1); if (c.y < -2) disc(ctx, c.x, GY, 14, 2.6, 'rgba(20,10,10,.3)'); drawCart(c.x, y + jig); for (const d of [-8, 8]) for (let i = 0; i < 3; i++) { const a = (c.on ? c.x / 4.6 : 0) + i * TAU / 6; inkLine([[c.x + d - Math.cos(a) * 3, y + jig + 2 - Math.sin(a) * 3], [c.x + d + Math.cos(a) * 3, y + jig + 2 + Math.sin(a) * 3]], .8, '#cfc9da'); } inkLine([[c.x + 16, y + jig - 15], [c.x + 21, y + jig - 19]], 2, '#4a4552'); softGlow(c.x + 22, y + jig - 16, 20, '#ffd27a', .7); ctx.fillStyle = '#4a4552'; ctx.fillRect(c.x + 19, y + jig - 20, 6, 8); ctx.fillStyle = '#fff0b0'; ctx.fillRect(c.x + 20.2, y + jig - 18.6, 3.6, 5); },
  watch(s, dt) { const c = s.cart; if (c.on && !c.y && Math.random() < dt * 34) FX.sparks(c.x - 9, GY - 2, 1, Math.random() < .5 ? '#fff3b0' : '#ff9a3a', -1, 110); if (gone(c, 'down', c.on && c.y === 0 && !c.vy)) { FX.sparks(c.x - 8, GY - 2, 6, '#ffd23f'); FX.sparks(c.x + 8, GY - 2, 6, '#ffd23f'); shake(2); } }
});
dressed('balloon', { watch(s) { const p = G.player; if (gone(s, 'took', !!s.b)) { FX.ring(mid(p), p.y - 22, 34, '#ffffff'); } } });
dressed('flip', { watch(s) { const p = G.player, f = s.f; if (EDGE(s, 'dir', f ? f.d : 1) && f) { for (const r of [18, 34]) FX.ring(mid(p), p.y + p.h / 2, r, '#dcc4ff'); FX.sparks(mid(p), p.y + p.h / 2, 9, '#e8d8ff'); } if (f && gone(s, 'land', f.vy === 0)) { const y = f.d > 0 ? feet(p) : p.y; FX.floor(mid(p), y, 24, '#dcc4ff'); } if (f && f.vy && Math.random() < .5) feel('glow', mid(p), p.y + p.h / 2, { size: 11, color: '#b48aff', life: .3 }); } });
{ const old = MECH_BY.swap.look; dressed('swap', {
  look(m) {
    const t = G.time, c = m.c === '3' ? '#ff6a5a' : '#5aa8ff', x = m.x, y = m.y, w = m.w; if (m.on) { softGlow(x + w / 2, y + 7, w * .62, c, .42 + Math.sin(t * 4) * .06); old.call(this, m); } else { old.call(this, m); ctx.save(); ctx.globalAlpha *= .62 + Math.sin(t * 3 + x) * .14; ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -t * 9; ctx.beginPath(); ctx.moveTo(x + 2, y + 1); ctx.lineTo(x + w - 2, y + 1); ctx.lineTo(x + w - 8, y + 13); ctx.lineTo(x + 8, y + 13); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    const f = clamp(1 - (t - (m.lit || -9)) / .3, 0, 1); if (f) { ctx.save(); ctx.globalAlpha *= f * .85; poly(ctx, [[x, y], [x + w, y], [x + w - 7, y + 14], [x + 7, y + 14]], '#ffffff'); ctx.restore(); }
  },
  watch() { for (const m of G.movers) if (m.key === 'swap' && EDGE(m, 'on', m.on)) { const X = m.x + m.w / 2; if (Math.abs(X - mid(G.player)) > 300) continue; if (m.on) { m.lit = G.time; FX.ring(X, m.y + 6, m.w * .8, m.c === '3' ? '#ffb0a0' : '#a8d0ff', { flat: .35, life: .35 }); } else FX.shards(X, m.y + 6, 4, m.c === '3' ? ['#ff9a8a', '#c0392b'] : ['#9cc8ff', '#2f6ac0'], 50); } }
}); }
{ const old = MECH_BY.giant.draw; dressed('giant', {
  draw(s, t) {
    const b = sigObjs('3')[0], ate = s.ate; s.ate = true; old.call(this, s, t); s.ate = ate; if (ate || !b) return; const y = b.y + 4 + Math.sin(t * 3) * 3; softGlow(b.x, y, 34 + Math.sin(t * 5) * 4, '#ff8ad0', .6); ctx.save(); ctx.translate(b.x, y); ctx.rotate(t * .6); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); poly(ctx, [[-2, -12], [2, -12], [0, -21 - i % 2 * 4]], 'rgba(255,214,240,.6)'); } ctx.restore();
    for (const [dx, dy, r] of [[-5, 2, 6.4], [5, 2, 6.2], [0, -4, 6.2], [0, 6, 5.8]]) { disc(ctx, b.x + dx, y + dy, r + 1, r + 1, '#6e1448'); disc(ctx, b.x + dx, y + dy, r, r, '#d92f86'); disc(ctx, b.x + dx - 1, y + dy - 1.2, r * .66, r * .6, '#ff6ab4'); disc(ctx, b.x + dx - 2.2, y + dy - 2.4, 1.5, 1.2, '#fff0f8'); } inkLine([[b.x, y - 9], [b.x + 2, y - 15]], 2.6, '#2f5a24'); for (const d of [-1, 1]) { disc(ctx, b.x + d * 5, y - 11, 5.4, 2.6, '#2f5a24', d * .4); disc(ctx, b.x + d * 5, y - 11.4, 4.2, 1.7, '#7cc24a', d * .4); }
  },
  watch(s, dt) { const p = G.player; if (EDGE(s, 'big', !!s.big)) { FX.ring(mid(p), p.y + 4, 54, '#ffb0dc'); FX.glow(mid(p), p.y + 4, 70, '#ff8ad0', .5); FX.sparks(mid(p), p.y + 4, 16, '#ffd6ee', 0, 170); } for (const o of sigObjs('4')) if (gone(o, 'fell', !!o.gone)) { if (o.ty % 2 === o.tx % 2) FX.shards(o.x, o.y + 8, 3, stuff().rock, 170); if (o.ty % 3 === 0) FX.dust(o.x, o.y + 10, 2, '#e4d8c4', 70); } if (s.big && p.onGround && Math.abs(p.vx) > 30) { s.step = (s.step || 0) + dt; if (s.step > .26) { s.step = 0; FX.dust(mid(p), feet(p), 6, soilNow(), 70); FX.floor(mid(p), feet(p), 30, '#ffe4f2'); shake(1.6); } } }
}); }
dressed('bumpers', { watch(s) { for (const o of s.o) if (gone(o, 'hit', (o.sq || 0) > .8)) { const a = this.at(s, o), c = stuff().cap; FX.ring(a.x, a.y - 4, 40, '#fff3b0'); FX.floor(a.x, a.y - 6, 34, '#ffffff'); FX.leaves(a.x, a.y - 8, 12, [c[1], c[2], '#fff3b0'], 130); } } });

/* ---------- things found in many levels ---------- */
function drawCampfire(x, y, t, seed) {                       // x: the middle, y: the ground
  const f = Math.sin(t * 9 + seed) * .5 + Math.sin(t * 14.3 + seed * 2) * .5; softGlow(x, y - 10, 54 + f * 4, '#ff9a32', .42); disc(ctx, x, y, 14, 3, 'rgba(255,170,70,.4)'); for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI; disc(ctx, x + Math.cos(a) * 11, y - 1 + Math.sin(a) * 1.8, 3.4, 2.5, '#3b3844'); disc(ctx, x + Math.cos(a) * 11 - .5, y - 1.8 + Math.sin(a) * 1.8, 2.5, 1.5, i % 2 ? '#8b8790' : '#aaa6b0'); }
  for (const d of [-1, 1]) { inkLine([[x - d * 8, y - 1], [x + d * 6, y - 6]], 4.4, '#2e1a10'); inkLine([[x - d * 8, y - 1.6], [x + d * 6, y - 6.6]], 2.4, '#8a5a30'); disc(ctx, x + d * 6.4, y - 6.4, 1.6, 1.6, '#ffb04a'); }
  for (const [c, w, h, s] of [['#b8280e', 8, 22, 0], ['#ff6a1f', 6.6, 18, .8], ['#ffb52e', 4.8, 13, 1.7], ['#fff3a0', 2.8, 8, 2.6]]) { const q = Math.sin(t * 8 + s + seed) * 1.8, H = h + Math.sin(t * 11 + s * 2 + seed) * 2.2; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y - 5); ctx.bezierCurveTo(x - w - 1, y - H * .45, x - w * .3 + q * .4, y - H * .6, x + q, y - H - 2); ctx.bezierCurveTo(x + w * .2 + q * .5, y - H * .66, x + w + 1.6, y - H * .5, x + w, y - 5); ctx.quadraticCurveTo(x, y - 1.4, x - w, y - 5); ctx.fill(); }
  for (let i = 0; i < 5; i++) { const u = (t * .75 + i / 5 + hash2(seed | 0, i)) % 1; disc(ctx, x + Math.sin(u * 7 + i * 2) * 6, y - 16 - u * 26, 1.4 * (1 - u) + .3, 1.4 * (1 - u) + .3, i % 2 ? '#ffd23f' : '#ff8a3a'); }
}
function drawIcicle(c, x, ice) {
  const [d, m, l] = ice ? ['#3f7fae', '#a4dcf6', '#f2fcff'] : ['#5e4c3c', '#a8927a', '#dccab0'], y = c.y; poly(ctx, [[x - 7, y], [x + 7, y], [x + 4, y + 8], [x + .6, y + 19], [x - 1, y + 17], [x - 4.4, y + 8]], d); poly(ctx, [[x - 5.8, y], [x + 5.6, y], [x + 3, y + 7], [x + .2, y + 16.6], [x - 3.6, y + 7]], m); poly(ctx, [[x - 5.2, y], [x - 1.4, y], [x - 1, y + 12], [x - 3.2, y + 6]], l); if (ice) for (const [dx, h] of [[-9, 6], [9, 7]]) if (c.state === 'hang') { poly(ctx, [[x + dx - 2.4, c.home], [x + dx + 2.4, c.home], [x + dx, c.home + h]], d); poly(ctx, [[x + dx - 1.6, c.home], [x + dx + 1, c.home], [x + dx - .4, c.home + h - 1.6]], l); }
}
function watchIcicles() { const ice = G.biome.key === 'ice'; for (const c of G.icicles) { const cols = ice ? ['#e8faff', '#a4dcf6', '#6fb4dc'] : ['#dccab0', '#a8927a', '#7d6a58']; if (gone(c, 'shake', c.state === 'shake')) FX.dust(c.x, c.home + 3, 4, ice ? '#ffffff' : '#d8c4a4', 24); if (gone(c, 'gone', c.state === 'gone')) { FX.shards(c.x, c.y + 12, 9, cols, 130); FX.floor(c.x, c.y + 15, 26, cols[0]); FX.dust(c.x, c.y + 14, 5, cols[0], 60); } } }
/* a road that is only heat: it wavers, it shines like water, and it goes up in motes */
function drawMirageTile(x, y, tx, ty, t) {
  const s = G.tileState[tileKey(tx, ty)], left = s ? clamp(1 - s.t / .9, 0, 1) : 1, L = tileAt(tx - 1, ty) !== 'm', R = tileAt(tx + 1, ty) !== 'm'; ctx.save(); ctx.globalAlpha *= s && !left ? .1 : .5 + left * .42 + Math.sin(t * 3 + tx) * .08;
  for (let i = 0; i < T; i += 1) { const e = (L && i < 5 ? 5 - i : 0) + (R && i > 10 ? i - 10 : 0), w = Math.sin((x + i) * .22 + t * 4) * 1.3; ctx.fillStyle = '#fff6d8'; ctx.fillRect(x + i, y + w + e * .3, 1.05, 1.6); ctx.fillStyle = 'rgba(120,214,232,.85)'; ctx.fillRect(x + i, y + w + 1.6 + e * .3, 1.05, Math.max(0, 4.4 - e * .7)); ctx.fillStyle = 'rgba(255,214,130,.6)'; ctx.fillRect(x + i, y + w + 6 - e * .4, 1.05, Math.max(0, 3 - e * .5)); }
  const u = (t * .7 + hash2(tx, ty)) % 1; ctx.fillStyle = 'rgba(255,255,255,' + Math.sin(u * Math.PI) * .9 + ')'; ctx.fillRect(x + u * 12, y + 3, 4, 1); for (let i = 0; i < 2; i++) { const q = (t * .5 + i * .5 + hash2(tx, i)) % 1; ctx.strokeStyle = 'rgba(255,240,200,' + (1 - q) * .5 + ')'; ctx.lineWidth = 1; ctx.beginPath(); for (let j = 0; j < 5; j++) ctx.lineTo(x + 4 + i * 8 + Math.sin(j * 1.4 + t * 5) * 1.6, y - 2 - q * 14 - j * 2.4); ctx.stroke(); }
  if (s && left > 0 && !G.paused && Math.random() < .3) feel('glow', x + rand(0, T), y + 2, { vy: -rand(20, 46), size: 5, color: '#ffe9a8', life: .5 }); ctx.restore();
}
/* a stream of ice or sand under your feet, with its direction plain to see */
function drawStream(d, x, y, tx, t) {
  const ice = G.biome.key === 'ice', c = ice ? ['#2f6f9c', '#5fa9d4', '#d9f4ff', '#ffffff'] : ['#8f5f2c', '#cd9450', '#ffe3a4', '#fff6d8']; ctx.fillStyle = c[0]; ctx.fillRect(x, y, T, T); ctx.fillStyle = c[1]; ctx.fillRect(x, y, T, 11); const span = 32, off = ((t * 34 * d) % span + span) % span;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y - 1, T, T + 1); ctx.clip(); for (let k = Math.floor((x - off) / span) - 1; k * span + off < x + T + span; k++) { const X = k * span + off + 8; poly(ctx, [[X - d * 6, y + 2], [X + d * 2, y + 6], [X - d * 6, y + 10], [X - d * 1.6, y + 6]], c[2]); poly(ctx, [[X + 12 - 5, y + 1], [X + 12 + 6, y + 1], [X + 12 + 3, y + 3.4], [X + 12 - 7, y + 3.4]], 'rgba(255,255,255,.42)'); } for (let i = 0; i < 3; i++) { const X = x + (((t * (20 + i * 9) * d + hash2(tx, i) * T) % T) + T) % T; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(X, y + 11 + i * 1.6, 4, .9); } ctx.restore(); ctx.fillStyle = c[3]; ctx.fillRect(x, y - 1, T, 2);
}
function updatePlay__feel(previous, dt) { const t = G.runTime; previous(dt); if (G.screen !== 'play' || G.runTime === t) return; if (G.icicles.length) watchIcicles(); for (const o of G.orbs) if (gone(o, 'used', o.wait > 0)) { FX.ring(o.x, o.y, 30, '#c8fbff'); FX.sparks(o.x, o.y, 9, '#e8ffff'); } }
