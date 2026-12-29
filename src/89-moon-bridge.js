/* =====================================================================
   THE MOON BRIDGE  -  old standing stones that remember a road. The owl's
   Moonbeam reaches the nearest stone, and from there the planks unfold one
   after another. The moon carved on each stone wanes while the bridge lasts:
   when it is dark, the planks let go and drift down as light.
   ===================================================================== */
const MOON = { lasts: 9, warn: 2.2, plank: .055 };
function moonSpans() {                                     // read out of the map once: every unbroken row of moon planks
  const L = G.level; if (L.moonSpans) return L.moonSpans; L.moonSpans = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < L.w; x++) if (L.grid[y][x] === 'n') { let e = x; while (L.grid[y][e + 1] === 'n') e++; L.moonSpans.push({ x0: x, x1: e, y, n: e - x + 1, from: -99, until: -99, side: 0, step: [], dust: [] }); x = e; }
  return L.moonSpans;
}
const plankAt = (s, x) => s.from + (s.side > 0 ? s.x1 - x : x - s.x0) * MOON.plank;      // when that plank arrives
function moonSolid(tx, ty) { const s = moonSpans().find(q => q.y === ty && tx >= q.x0 && tx <= q.x1); return !!s && s.until > G.time && plankAt(s, tx) <= G.time; }
function wakeMoon(cx, cy) {
  let woke = 0; for (const s of moonSpans()) {
    const l = s.x0 * T, r = (s.x1 + 1) * T, y = s.y * T; if (Math.max(l - cx, cx - r, 0) > 24 * T || Math.abs(y - cy) > 10 * T) continue; woke++;
    if (s.until <= G.time) { s.side = Math.abs(cx - r) < Math.abs(cx - l) ? 1 : 0; const ex = s.side ? r : l; s.mote = { x: cx, y: cy, tx: ex, ty: y, at: G.time, d: clamp(Math.hypot(ex - cx, y - cy) / 420, .12, .6) }; s.from = G.time + s.mote.d; }
    s.until = Math.max(s.from, G.time) + MOON.lasts; s.rang = false;
  }
  if (woke) Sound.play('moonbridge'); return woke;
}
SFX.moonbridge = s => { [392, 494, 587, 740, 880, 988, 1175, 1480].forEach((f, i) => s.zap(f, f * 1.003, .5, 'sine', .055, .12 + i * .085)); s.hiss('bandpass', 900, 4200, .7, .05, .1, { attack: .3 }); };
SFX.moonfades = s => { [880, 740, 587, 440].forEach((f, i) => s.zap(f, f * .985, .4, 'sine', .04, i * .11)); };

function tickMoon(dt) {
  const p = G.player; for (const s of moonSpans()) {
    const on = s.until > G.time; if (on && !s.rang && s.until - G.time < MOON.warn) { s.rang = true; if (Math.abs((s.x0 + s.x1) / 2 * T - mid(p)) < 320) Sound.play('moonfades'); }
    for (let i = 0; i < s.n; i++) { const here = on && p.onGround && Math.abs(p.y + p.h - s.y * T) < 3 && Math.floor(mid(p) / T) === s.x0 + i; s.step[i] = approach(s.step[i] || 0, here ? 1 : 0, dt * (here ? 9 : 2.4)); }
    if (s.lit && !on) for (let i = 0; i < s.n; i++) for (let k = 0; k < 3; k++) s.dust.push({ x: (s.x0 + i) * T + 3 + k * 5, y: s.y * T + 2 + k, t: -hash2(i, k) * .35, s: hash2(k, i + 7) });
    s.lit = on; for (const d of s.dust) d.t += dt; s.dust = s.dust.filter(d => d.t < 1.5);
  }
}

/* a disc with some of it gone: 1 is full, 0 is new */
function phaseMoon(x, y, r, full, glow) {
  disc(ctx, x, y, r + 1, r + 1, '#1b2338'); disc(ctx, x, y, r, r, '#33405f'); if (glow > .02) softGlow(x, y, r * 4.2, '#bcd2ff', glow * .5); if (full <= .02) return;
  const k = 1 - full * 2; ctx.fillStyle = glow > .3 ? '#f4f8ff' : '#93a6cf'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); ctx.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); ctx.fill();
  if (full > .55) { ctx.fillStyle = 'rgba(120,145,200,.55)'; ctx.fillRect(Math.round(x - 1), Math.round(y - 2), 2, 2); ctx.fillRect(Math.round(x + 1), Math.round(y + 1), 1, 1); }
}
function moonStone(x, top, floor, big, left, glow, seed) {  // a carved upright, mossy at the foot
  const w = big ? 6.5 : 4.5, h = floor - top, tall = big ? 21 : 0;
  inPixels(x, floor, -w - 6, -h - tall - 3, w * 2 + 12, h + tall + 6, 1, () => {
    poly(ctx, [[x - w - 1.5, floor + 1], [x - w, top + 6], [x - w + 1, top - tall + 3], [x - 1, top - tall - 1], [x + w - 2, top - tall + 2], [x + w, top + 4], [x + w + 1.5, floor + 1]], '#4d5a73'); poly(ctx, [[x - w - 1.5, floor + 1], [x - w, top + 6], [x - w + 1, top - tall + 3], [x - 1, top - tall - 1], [x - 1.5, top + 8], [x - 2, floor + 1]], '#7484a3'); poly(ctx, [[x + w - 3, top + 2], [x + w, top + 4], [x + w + 1.5, floor + 1], [x + w - 2, floor + 1]], '#38435a');
    ctx.fillStyle = '#2f394e'; for (let i = 0; i < Math.floor(h / 15); i++) { const yy = top + 11 + i * 15 + hash2(i, seed) * 4; ctx.fillRect(x - w + 2, yy, 3 + hash2(i, seed + 1) * 4, 1); ctx.fillRect(x + 1 + hash2(i, seed + 2) * 2, yy + 5, 3, 1); }
    ctx.fillStyle = '#4f8a46'; ctx.fillRect(x - w - 1, floor - 4, 4, 4); ctx.fillRect(x + w - 3, floor - 3, 4, 3); ctx.fillStyle = '#79b85c'; ctx.fillRect(x - w - 1, floor - 5, 3, 2); if (big) { ctx.fillRect(x - w + 1, top - tall + 3, 3, 2); ctx.fillStyle = '#4f8a46'; ctx.fillRect(x - w + 1, top - tall + 5, 2, 3); }
  });
  if (big) phaseMoon(x, top - 9, 4.6, left, glow);
}
function drawPlank(x, y, k, sink, dim, t, i, n) {           // two boards of pale light on a beam, dropping into place
  const e = easeOut(k), a = Math.min(1, k * 2) * dim, yy = Math.round(y + sink * 1.6 - (1 - e) * 7); ctx.save(); ctx.globalAlpha *= a;
  for (let b = 0; b < 2; b++) { const bx = x + b * 8, warm = (i * 2 + b) % 3; ctx.fillStyle = '#4b5f9c'; ctx.fillRect(bx, yy, 8, 6); ctx.fillStyle = ['#a9bff2', '#b7caf6', '#9db4ec'][warm]; ctx.fillRect(bx + .5, yy, 7, 4.5); ctx.fillStyle = '#eef4ff'; ctx.fillRect(bx + .5, yy, 7, 1.5); ctx.fillStyle = 'rgba(90,115,185,.6)'; ctx.fillRect(bx + 2 + warm, yy + 2.6, 3, .8); }
  ctx.fillStyle = '#6f86c8'; ctx.fillRect(x, yy + 6, T, 1.5); ctx.restore();
}
function drawMoonSpan(s, t) {
  const l = s.x0 * T, r = (s.x1 + 1) * T, y = s.y * T, big = s.n > 5, on = s.until > t, left = on ? clamp((s.until - t) / MOON.lasts, 0, 1) : 0, woken = on && t >= s.from; if (r < G.cam.x - 60 || l > G.cam.x + W + 60) return;
  const last = s.until - t, dim = !on ? 0 : last < MOON.warn ? .5 + .5 * Math.abs(Math.cos((MOON.warn - last) * (2.2 + (MOON.warn - last) * 1.3))) : 1, glow = woken ? .55 + left * .45 : .12 + Math.sin(t * 1.3) * .06;
  /* what carries it */
  const ends = big ? [l - 4, r + 4] : [(l + r) / 2]; for (const x of ends) moonStone(x, y + (big ? 0 : 6), groundBelow(x, y + (big ? 8 : T + 2)), big, woken ? .12 + left * .88 : .16, glow, s.x0 + Math.round(x));
  /* asleep: a thread of dust where it used to be */
  if (!woken) { const q = on ? 1 : .5 + Math.sin(t * 1.4) * .16; for (let i = 0; i < s.n * 2; i++) { const u = (i + .5) / (s.n * 2), yy = y + 2 + Math.sin(i * 1.7 + t * .9) * 1.3, tw = Math.max(0, Math.sin(t * 1.8 + i * 2.4)); ctx.fillStyle = 'rgba(190,210,255,' + (.3 + tw * .6) * q + ')'; ctx.fillRect(Math.round(lerp(l, r, u)), Math.round(yy), tw > .8 ? 2 : 1, tw > .8 ? 2 : 1); } }
  if (on) {
    softGlow((l + r) / 2, y + 4, Math.min(120, (r - l) * .55), '#8fb0ff', .2 * dim * clamp((t - s.from) / .6, 0, 1));
    const rise = big ? 13 : 0, at = i => clamp((t - plankAt(s, s.x0 + i)) / .26, 0, 1);
    if (big) for (let i = 0; i < s.n * 2; i++) {                                     // the arch beneath, and a hand rope of light above, both hung between the stones
      const u = (i + .5) / (s.n * 2), k = at(Math.floor(i / 2)); if (!k) continue; const curve = 4 * u * (1 - u), x = lerp(l, r, u), under = y + 9 + (1 - curve) * 15, rope = y - rise + curve * 5 + Math.sin(t * 1.6 + u * 9) * .5; ctx.save(); ctx.globalAlpha *= k * dim;
      ctx.fillStyle = '#5a70b4'; ctx.fillRect(x - 4, under, 8.5, 2.4); ctx.fillStyle = '#93a9e4'; ctx.fillRect(x - 4, under, 8.5, 1); if (i % 4 === 1) { ctx.fillStyle = 'rgba(112,134,200,.8)'; ctx.fillRect(x - .7, y + 7, 1.6, Math.max(0, under - y - 7)); }
      ctx.fillStyle = 'rgba(205,222,255,.85)'; ctx.fillRect(x - 4, rope, 8.5, 1); if (i % 4 === 1) { ctx.fillStyle = '#8ea4de'; ctx.fillRect(x - .7, rope, 1.4, y - rope); ctx.fillStyle = '#eef4ff'; ctx.fillRect(x - 1.2, rope - 1.4, 2.4, 2.4); } ctx.restore();
    }
    for (let i = 0; i < s.n; i++) { const k = at(i), x = (s.x0 + i) * T; if (!k) continue; const lit = s.step[i] || 0; if (lit > .02) softGlow(x + 8, y + 3, 17, '#ffffff', lit * .55 * dim); drawPlank(x, y, k, Math.max(lit, (s.step[i - 1] || 0) * .4, (s.step[i + 1] || 0) * .4), dim, t, i, s.n); if (k < 1) softGlow(x + 8, y + 2, 12, '#ffffff', (1 - k) * .8); }
    const g = (t * .32) % 1.6; if (g < 1 && dim > .8) fourPoint(lerp(l, r, g), y + 1, 2.6 * Math.sin(g * Math.PI), '#ffffff');
    for (let i = 0; i < s.n / 2; i++) { const k = (t * .28 + hash2(i, 41)) % 1; ctx.fillStyle = 'rgba(200,218,255,' + Math.sin(k * Math.PI) * .5 * dim + ')'; ctx.fillRect(Math.round(l + hash2(i, 42) * (r - l) + Math.sin(t + i) * 3), Math.round(y + 12 + k * 26), 1, 1); }
  }
  for (const d of s.dust) if (d.t > 0) { const k = d.t / 1.5; ctx.fillStyle = 'rgba(196,214,255,' + (1 - k) * .9 + ')'; const z = 3 - k * 2; ctx.fillRect(Math.round(d.x + Math.sin(d.t * 3 + d.s * 9) * 4), Math.round(d.y + d.t * d.t * 16 + d.t * 6), z, z); }
  const m = s.mote; if (m && t - m.at < m.d) { const u = easeInOut(clamp((t - m.at) / m.d, 0, 1)); for (let i = 0; i < 6; i++) { const q = Math.max(0, u - i * .05), x = lerp(m.x, m.tx, q), yy = lerp(m.y, m.ty, q) - Math.sin(q * Math.PI) * 22; if (!i) softGlow(x, yy, 13, '#dbe8ff', .9); ctx.fillStyle = 'rgba(235,243,255,' + (1 - i / 6) + ')'; const z = 4 - i * .5; ctx.fillRect(Math.round(x - z / 2), Math.round(yy - z / 2), z, z); } }
}
function drawMechanisms__moon(previous, t) { for (const s of moonSpans()) drawMoonSpan(s, G.time); previous(t); }
function updatePlay__moon(previous, dt) { previous(dt); if (G.screen === 'play' && !G.paused && !G.cine && G.player && G.level && !(G.hitStop > 0)) tickMoon(dt); }
