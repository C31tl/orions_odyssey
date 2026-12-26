/* =====================================================================
   THE PASSAGE  -  what happens inside a gateway.
   The gate draws the light in, a spiral folds the stage away, Orion tumbles
   down a tunnel of stars and old arch stones, and the next stage unfolds the
   same way. The spiral alone opens a level, closes it, and follows a fall.
   ===================================================================== */
const PASSAGE_TINT = [['#ffb7d6', '#8fe388'], ['#ffc46b', '#ff8a5a'], ['#7ff0b8', '#b79bff'], ['#9fe4ff', '#d8c8ff'], ['#ffd98a', '#ff9a78']];      // petals, embers, spores, snow, sand
const passageBiome = () => G.tutorial ? 0 : clamp(G.biomeIndex, 0, 4);

/* everything outside a pinwheel edge. open: 0 shut, 1 clear */
function spiralEdge(x, y, R, n, spin, bite, twist) {
  ctx.beginPath(); ctx.rect(-OX - 2, -OY - 2, VW + 4, VH + 4);
  if (R > .5) for (let i = 0, N = 390; i <= N; i++) { const a = -i / N * TAU, f = (((a / TAU * n + spin + twist) % 1) + 1) % 1, r = R * (1 + bite * Math.pow(f, 1.8) - bite * .35 * Math.pow(1 - f, 8)), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.fill('evenodd');
}
function drawSpiral(x, y, open, t, dir, day) {
  const [c1, c2] = PASSAGE_TINT[passageBiome()], R = Math.pow(open, 1.25) * Math.hypot(VW, VH) * 1.12, spin = dir * (1 - open) * 1.5 + t * .12;
  /* light at the lip of it, night further in: many thin feathers rather than a few flat ones */
  for (const [scale, col, n, bite, tw] of [[.74, hexA(c1, .1), 13, .3, 0], [.79, hexA('#ffffff', .1), 13, .3, .12], [.84, hexA(c1, .18), 13, .3, .24], [.89, hexA(c2, .22), 13, .29, .36], [.93, 'rgba(159,240,255,.4)', 13, .28, .48], [.96, 'rgba(110,190,255,.55)', 13, .27, .6], [.995, 'rgba(112,104,232,.85)', 13, .26, .72], [1.04, '#4a3bbd', 13, .25, .84], [1.1, '#332593', 13, .24, .96], [1.18, '#20156a', 13, .23, 1.08], [1.28, '#130b45', 13, .22, 1.2], [1.42, '#0a0528', 13, .2, 1.32]]) { ctx.fillStyle = day && scale > .95 ? mixHex(c1, '#fffbee', clamp((scale - .93) * 2.2, .25, 1)) : col; spiralEdge(x, y, R * scale, n, spin, bite, tw); }      // arriving, it is daylight that peels back, not night
  /* stars ride the dark, and what the wind picks up spirals round the edge */
  for (let i = 0; i < (day ? 0 : 90); i++) { const a = hash2(i, 3) * TAU + t * .5 * dir, d = R * 1.75 + 16 + hash2(i, 7) * 420, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (px < -OX || px > W + OX || py < -OY || py > H + OY) continue; const w = .6 + hash2(i, 9) * 1.5; ctx.fillStyle = i % 5 ? 'rgba(220,235,255,' + (.35 + .5 * Math.abs(Math.sin(t * 3 + i))) + ')' : hexA(c1, .8); ctx.fillRect(px, py, w, w); }
  for (let i = 0; i < 26; i++) { const u = (hash2(i, 11) + t * .7) % 1, a = i * 2.4 + u * 5 * dir, d = R * (1.5 - u * .6) + 8; leaf(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.4 + hash2(i, 13) * 3, a + t * 6, hexA(i % 2 ? c1 : c2, .9 * Math.sin(u * Math.PI))); }
}

/* the gate wakes: long blades of light, and motes drawn in on a curve */
function drawGatePull(x, y, k, t) {
  const [c1, c2] = PASSAGE_TINT[passageBiome()]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; softGlow(x, y, 40 + k * 130, '#7fe8ff', .5 * k);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * (i % 2 ? .9 : -.6), len = (50 + hash2(i, 4) * 120) * k, w = .05 + hash2(i, 6) * .06; ctx.fillStyle = hexA(i % 3 ? '#8fdcff' : c1, .2 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); ctx.fill(); }
  ctx.restore();
  for (let i = 0; i < 46; i++) { const u = (hash2(i, 21) + t * 1.5) % 1, d = (1 - u) * (90 + hash2(i, 23) * 130), a = i * 2.399 + u * 3.6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8, a2 = a - .16; ctx.strokeStyle = hexA(i % 3 ? '#cdf6ff' : i % 2 ? c1 : c2, Math.min(1, u * 1.6) * k); ctx.lineWidth = .8 + u * 1.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x + Math.cos(a2) * (d + 9), y + Math.sin(a2) * (d + 9) * .8); ctx.stroke(); }
}

/* the tunnel itself. u: 0 to 1 through it */
function drawTunnelOfStars(u, t) {
  const b = passageBiome(), [c1, c2] = PASSAGE_TINT[b], stone = GATE_STONE[b], cx = W / 2 + Math.sin(t * 2.1) * 16, cy = H / 2 + Math.cos(t * 1.7) * 10, far = Math.hypot(VW, VH) / 2 + 30;
  const bg = ctx.createRadialGradient(cx, cy, 6, cx, cy, far); bg.addColorStop(0, '#fff6dc'); bg.addColorStop(.06, c1); bg.addColorStop(.2, '#6a4bd8'); bg.addColorStop(.5, '#24176a'); bg.addColorStop(1, '#070319'); ctx.fillStyle = bg; fillScreen();
  for (let arm = 0; arm < 6; arm++) {                      // ribbons of light wound round the walls
    const col = [c1, '#7fe8ff', '#a58bff', c2, '#5fb0ff', '#d59bff'][arm];
    for (const [w0, al] of [[.2, .3], [.07, .75]]) { const L = [], M = []; for (let i = 0; i <= 34; i++) { const s = i / 34, r = 10 + Math.pow(s, 1.9) * far, a = arm / 6 * TAU + s * 3.4 - t * 2.3 + Math.sin(s * 5 + t * 3 + arm) * .12; L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); M.push([cx + Math.cos(a + w0) * r, cy + Math.sin(a + w0) * r]); } poly(ctx, [...L, ...M.reverse()], hexA(col, al * (.55 + .45 * Math.sin(arm * 2 + t * 2)))); }
  }
  for (let i = 0; i < 120; i++) {                          // stars streaming past
    const z = (hash2(i, 5) + t * (.75 + hash2(i, 8) * .5)) % 1, r = Math.pow(z, 2.4) * far, a = hash2(i, 2) * TAU + t * .35, r2 = r + 3 + z * z * 46; ctx.strokeStyle = i % 6 ? 'rgba(235,245,255,' + Math.min(1, z * 1.8) + ')' : hexA(c1, Math.min(1, z * 1.8)); ctx.lineWidth = .6 + z * 1.9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
  }
  for (let q = 0; q < 3; q++) {                            // arches like the one he came in by, turning slowly as they go over
    const z = (q / 3 + t * .8) % 1, r = 14 + Math.pow(z, 2.2) * far * 1.1, n = 14, al = clamp(z * 3, 0, 1) * clamp((1 - z) * 4, 0, 1); if (al <= .02) continue; ctx.save(); ctx.globalAlpha = al; ctx.translate(cx, cy); ctx.rotate(t * (q % 2 ? .7 : -.6) + q);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, h = TAU / n * .4, r1 = r * .9, r2 = r * 1.1, P = (rr, aa) => [Math.cos(aa) * rr, Math.sin(aa) * rr], skip = hash2(i + q * 20, 6) > .84; if (skip) continue; poly(ctx, [P(r1, a - h), P(r2, a - h), P(r2, a + h), P(r1, a + h)], stone[0]); poly(ctx, [P(r1 * 1.02, a - h * .86), P(r2 * .985, a - h * .86), P(r2 * .985, a + h * .7), P(r1 * 1.02, a + h * .7)], stone[1]); poly(ctx, [P(r2 * .955, a - h * .86), P(r2 * .985, a - h * .86), P(r2 * .985, a + h * .7), P(r2 * .955, a + h * .7)], stone[2]); if (i % 2) { const [gx, gy] = P(r, a); disc(ctx, gx, gy, r * .024 + .5, r * .034 + .5, '#bff6ff'); } }
    ctx.restore();
  }
  /* the traveller, turning over in the light, with a thread of stars behind him */
  const p = G.player, ox = Math.sin(t * 2.6) * 26, oy = Math.cos(t * 3.4) * 13 + 6, size = 2.5 - easeOut(u) * .9 - Math.pow(u, 6) * 1.2, x = cx + ox * (1 - u * .6), y = cy + oy + 14 * (1 - u); if (p && size > .1) {
    for (let i = 14; i > 0; i--) { const s = t - i * .035, tx = cx + Math.sin(s * 2.6) * 26 * (1 - u * .6), ty = cy + Math.cos(s * 3.4) * 13 + 20 * (1 - u) + i * 5.4; fourPoint(tx + Math.sin(i * 2 + t * 5) * 4, ty, (15 - i) * .3 + .6, i % 2 ? '#fff3b0' : '#9ff0ff'); }
    softGlow(x, y, 46 * size / 2, '#cdf6ff', .7); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.2) * .45 + u * TAU); ctx.scale(size, size); const h = p.form ? 10 : 12; if (p.form) drawAnimal(p.form, 0, h, 1.25, p.dir < 0, t, 'orion', true); else drawSprite(orionSprites.jump, 0, h, 1, p.dir < 0); ctx.restore();
  }
  const edge = Math.max(clamp(1 - u * 6, 0, 1), clamp((u - .72) / .28, 0, 1));                            // in from the dark, out into the light
  if (u > .5) { const r = Math.pow(edge, 2) * far * 2.4 + 1, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#fffdf2'); g.addColorStop(.6, hexA('#fff3d0', .95)); g.addColorStop(1, hexA(c1, 0)); ctx.fillStyle = g; fillScreen(); }
  else if (edge > 0) { ctx.fillStyle = 'rgba(13,7,48,' + edge + ')'; fillScreen(); }
}

/* called over the finished picture of the level */
function drawPassage(w) {
  const z = zoomNow(), p = G.player, at = (x, y) => [(x - G.cam.x) * z, (y - G.cam.y) * z], t = G.runTime + (w.t || 0);
  if (w.phase === 'fly') { drawTunnelOfStars(clamp(w.t / WARP_FLY, 0, 1), w.t + 2); return; }
  if (w.phase === 'in') { const q = G.portal, [x, y] = q ? at(q.x + q.w / 2, q.y + q.h - 27) : at(p.x + p.w / 2, p.y + p.h / 2), k = clamp(w.t / WARP_IN, 0, 1); drawGatePull(x, y, easeOut(Math.min(1, k * 2)) * clamp((1 - k) * 5, 0, 1), w.t); drawSpiral(x, y, 1 - easeInOut(clamp((k - .28) / .72, 0, 1)), w.t, 1); return; }
  const [x, y] = at(p.x + p.w / 2, p.y + p.h / 2);
  if (w.phase === 'done') { drawSpiral(x, y, clamp((G.finishTimer - .08) / .47, 0, 1), G.finishTimer, 1); return; }
  const k = clamp(w.t / WARP_OUT, 0, 1); drawSpiral(x, y, easeOut(k), w.t, -1, w.from === 'gate');
  if (w.from === 'gate' && k < .4) { ctx.fillStyle = 'rgba(255,250,232,' + (1 - k / .4) * .9 + ')'; fillScreen(); }                 // the light he came out of
}
