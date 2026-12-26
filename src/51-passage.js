/* =====================================================================
   THE PASSAGE  -  what happens inside a gateway.
   Orion steps into the light, a quiet spiral of night folds the stage away,
   and the next stage unfolds the same way: about a second in all. The same
   spiral opens a level, closes it, and follows a fall.
   ===================================================================== */
const PASSAGE_TINT = [['#ffb7d6', '#8fe388'], ['#ffc46b', '#ff8a5a'], ['#7ff0b8', '#b79bff'], ['#9fe4ff', '#d8c8ff'], ['#ffd98a', '#ff9a78']];      // petals, embers, spores, snow, sand
const passageBiome = () => G.tutorial ? 0 : clamp(G.biomeIndex, 0, 4);

/* night closes softly round a point, or draws back from it. open: 0 shut, 1 clear */
function drawSpiral(x, y, open, t, dir) {
  const [c1, c2] = PASSAGE_TINT[passageBiome()], far = Math.hypot(VW, VH), R = Math.pow(open, 1.2) * far * 1.25, r1 = R * 1.25 + 26 * Math.min(1, open * 6) + .5;
  if (open <= .01) { ctx.fillStyle = '#0d0930'; fillScreen(); }
  else { const g = ctx.createRadialGradient(x, y, R * .55, x, y, r1); g.addColorStop(0, 'rgba(38,32,104,0)'); g.addColorStop(.35, hexA('#4a4696', .16)); g.addColorStop(.62, 'rgba(38,32,104,.62)'); g.addColorStop(.84, 'rgba(22,16,66,.94)'); g.addColorStop(1, '#0d0930'); ctx.fillStyle = g; fillScreen(); }
  for (let i = 0; i < 70; i++) {                           // a few stars, and a slow drift of petals, snow or sand at the edge
    const a = hash2(i, 3) * TAU + dir * (1 - open) * .5, d = 40 + hash2(i, 7) * far, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, k = clamp((d - R) / 60, 0, 1); if (k <= 0 || px < -OX || px > W + OX || py < -OY || py > H + OY) continue;
    const w = .6 + hash2(i, 9) * 1.3; ctx.fillStyle = i % 6 ? 'rgba(220,235,255,' + (.3 + .4 * Math.abs(Math.sin(t * 3 + i))) * k + ')' : hexA(c1, .8 * k); ctx.fillRect(px, py, w, w);
  }
  if (open > .04) for (let i = 0; i < 12; i++) { const a = i * 2.4 + dir * (1 - open) * 2.2, d = R * (.85 + hash2(i, 11) * .3) + 6; leaf(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + hash2(i, 13) * 2, a + t * 3, hexA(i % 2 ? c1 : c2, .7 * Math.sin(Math.PI * clamp(open * 1.1, 0, 1)))); }
}

/* the gate wakes: long blades of light, and motes drawn in on a curve */
function drawGatePull(x, y, k, t) {
  const [c1, c2] = PASSAGE_TINT[passageBiome()]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; softGlow(x, y, 34 + k * 40, '#7fe8ff', .45 * k);
  ctx.restore();
  for (let i = 0; i < 16; i++) { const u = (hash2(i, 21) + t * 1.5) % 1, d = (1 - u) * (90 + hash2(i, 23) * 130), a = i * 2.399 + u * 3.6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8, a2 = a - .16; ctx.strokeStyle = hexA(i % 3 ? '#cdf6ff' : i % 2 ? c1 : c2, Math.min(1, u * 1.6) * k); ctx.lineWidth = .8 + u * 1.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x + Math.cos(a2) * (d + 9), y + Math.sin(a2) * (d + 9) * .8); ctx.stroke(); }
}

/* called over the finished picture of the level */
function drawPassage(w) {
  const z = zoomNow(), p = G.player, at = (x, y) => [(x - G.cam.x) * z, (y - G.cam.y) * z], t = G.runTime + (w.t || 0);
  if (w.phase === 'in') { const q = G.portal, [x, y] = q ? at(q.x + q.w / 2, q.y + q.h - 27) : at(p.x + p.w / 2, p.y + p.h / 2), k = clamp(w.t / WARP_IN, 0, 1); drawGatePull(x, y, easeOut(Math.min(1, k * 2)) * clamp((1 - k) * 5, 0, 1), w.t); drawSpiral(x, y, 1 - easeInOut(clamp((k - .2) / .8, 0, 1)), w.t, 1); return; }
  const [x, y] = at(p.x + p.w / 2, p.y + p.h / 2);
  if (w.phase === 'done') { drawSpiral(x, y, clamp((G.finishTimer - .08) / .47, 0, 1), G.finishTimer, 1); return; }
  const k = clamp(w.t / WARP_OUT, 0, 1); drawSpiral(x, y, easeOut(k), w.t, -1);
}
