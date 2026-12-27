/* =====================================================================
   SWIMMING  -  bodies float, bob, stretch out and stroke; the water
   closes over them, and bubbles and ripples follow
   ===================================================================== */
const SLEEK = { seal: 1, penguin: 1, goldsheep: 0 };      // shapes made for water

function surfaceAt(p) {                                   // the top of the pool this body is in, or null
  const tx = Math.floor((p.x + p.w / 2) / T); let ty = Math.floor((p.y + p.h * .6) / T);
  if (tileAt(tx, ty) !== '~') return null;
  while (ty > 0 && tileAt(tx, ty - 1) === '~') ty--;
  return ty * T + 2 + (isSolidTile(tileAt(tx, ty - 1)) ? -99 : 0);      // under a lid there is no surface to reach
}

/* free swimmers glide on after a stroke; everyone else is carried up and rides the surface */
function swimPhysics(p, dt, dir, top, dives) {
  if (dives) {
    const up = Keys.is('up') || Keys.is('jump'), vd = (Keys.is('downk') ? 1 : 0) - (up ? 1 : 0), both = dir && vd ? .78 : 1;
    p.vx = approach(p.vx, dir * 145 * both, (dir ? 560 : 190) * dt);
    const s = surfaceAt(p), rest = s === null ? -1e9 : s - p.h * .36 + Math.sin(p.t * 2.4) * 1.6;
    if (p.y < rest + 7 && vd <= 0) {                       // at the top it floats with its back out, instead of falling in again and again
      if (Keys.pressed('jump')) { p.vy = -345; p.springing = true; Sound.play('splash'); return; }
      if (!(Keys.is('jump') && p.vy < -60)) { p.vy += ((rest - p.y) * 46 - p.vy * 6.5) * dt; return; }
    }
    p.vy = approach(p.vy, vd * 140 * both + Math.sin(p.t * 2) * 7, (vd ? 560 : 210) * dt);
    return;
  }
  p.vx = approach(p.vx, dir * top * .72, (dir ? 380 : 170) * dt);
  const s = surfaceAt(p), rest = s === null ? p.y : s - p.h * .36 + Math.sin(p.t * 2.4) * 1.6, gap = rest - p.y;
  if (gap < -14) p.vy = approach(p.vy, -92, 620 * dt);     // well under: rising
  else p.vy += (gap * 46 - p.vy * 6.5) * dt;               // at the top: bob like a cork
}

function swimTick(p, dt) {
  p.wet = p.wet || [];
  for (const b of p.wet) { b.t += dt; b.y -= b.v * dt; b.x += Math.sin(b.t * 6 + b.s) * 10 * dt; }
  p.wet = p.wet.filter(b => b.t < 1.6 && tileAt(Math.floor(b.x / T), Math.floor(b.y / T)) === '~');
  if (!p.inWater) { p.swim = 0; return; }
  p.swim = (p.swim || 0) + dt * (2.2 + Math.hypot(p.vx, p.vy) * .035);        // stroke clock runs with speed
  const deep = (surfaceAt(p) || 0) < p.y - 4;
  if (deep && Math.random() < dt * (Math.hypot(p.vx, p.vy) > 40 ? 9 : 2.5)) p.wet.push({ x: p.x + p.w / 2 + p.dir * 5, y: p.y + 5, t: 0, v: 26 + Math.random() * 22, s: Math.random() * 6, r: .8 + Math.random() * 1.5 });
}

/* how the body lies in the water right now: [angle, bob, stretch] */
function swimPose(p) {
  const s = p.swim || 0, fast = Math.hypot(p.vx, p.vy) > 22, sleek = p.form && (SLEEK[p.form] || ANIMALS[p.form].swim);
  if (sleek) {
    const aim = fast ? Math.atan2(p.vy, Math.abs(p.vx) + 12) : 0;
    return [p.dir * clamp(aim, -1.25, 1.25) + Math.sin(s * 2.4) * (fast ? .12 : .05), 0, fast ? 1 + Math.sin(s * 2.4) * .05 : 1];
  }
  if (!p.form) return fast ? [p.dir * (1.18 + Math.sin(s * 2) * .07), -2, 1] : [Math.sin(p.t * 1.7) * .09, 0, 1];   // a front crawl, or treading water
  return [-p.dir * (fast ? .2 : .1) + Math.sin(s * 2) * .06, 2, 1];                                              // land animals paddle with their chins up
}

function drawSwimmer(p, paint) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, [ang, bob, long] = swimPose(p);
  p.swimA = p.swimA === undefined ? 0 : lerp(p.swimA, ang, .16);
  ctx.save(); ctx.translate(cx, cy + bob); ctx.rotate(p.swimA); ctx.scale(long, 2 - long); ctx.translate(-cx, -cy);
  if (!p.form) drawArm(p, cx, cy, Math.PI);                // far arm, behind him
  paint();
  if (!p.form) drawArm(p, cx, cy, 0);
  ctx.restore();
}

function drawArm(p, cx, cy, phase) {
  const wear = Object.assign({}, ORION_COLORS, (OUTFITS.find(o => o.id === Save.outfit) || OUTFITS[0]).colors), fast = Math.hypot(p.vx, p.vy) > 22;
  const a = fast ? (p.swim || 0) * 2 + phase : Math.PI / 2 + Math.sin(p.t * 3 + phase) * .5, d = p.dir;
  const sx = cx - d * (phase ? 2 : -1), sy = cy - 1, r = 9;
  const ex = sx + Math.sin(a) * r * d * .75, ey = sy - Math.cos(a) * r;       // overhead when he lies flat means straight ahead
  ctx.lineCap = 'round'; ctx.strokeStyle = shadeHex(wear.t, phase ? -34 : -8); ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  disc(ctx, ex, ey, 1.9, 1.9, wear.s);
}

/* the near side of the water, drawn over everyone in it */
function drawWaterFront(t) {
  const L = G.level, z = zoomNow(), x0 = Math.max(0, Math.floor(G.cam.x / T) - 1), x1 = Math.min(L.w, x0 + Math.ceil(VW / z / T) + 3), y0 = Math.max(0, Math.floor(G.cam.y / T) - 1), y1 = Math.min(ROWS, y0 + Math.ceil(VH / z / T) + 3);
  let any = false;
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
    if (L.grid[ty][tx] !== '~') continue;
    any = true;
    const top = ty === 0 || L.grid[ty - 1][tx] === ' ', wv = top ? Math.sin(t * 2.5 + tx * .9) * 2 + 2 : 0, x = tx * T, y = ty * T;
    ctx.fillStyle = 'rgba(52,142,214,.17)'; ctx.fillRect(x, y + wv, T, T - wv);
    if (top) { ctx.fillStyle = 'rgba(235,252,255,.85)'; ctx.fillRect(x, y + wv, T, 1.6); ctx.fillStyle = 'rgba(190,238,255,.28)'; ctx.fillRect(x, y + wv + 1.6, T, 3); }
    else { const k = Math.sin(tx * 1.3 + ty * .8 + t * 1.1); if (k > .72) { ctx.fillStyle = 'rgba(220,248,255,' + (k - .72) * .5 + ')'; ctx.fillRect(x + 2, y + 5 + Math.sin(t + tx) * 3, 12, 1.4); } }      // light wandering through
  }
  const p = G.player;
  for (const b of p && p.wet || []) { ctx.globalAlpha = clamp(1.6 - b.t, 0, 1) * .8; ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + b.t * .5, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (!any || !p || !p.inWater) return;
  const s = surfaceAt(p); if (s === null || s > p.y + p.h || p.y > s + 5) return;                               // ripples only where he breaks the surface
  const cx = p.x + p.w / 2, go = Math.abs(p.vx) > 22;
  for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3) % 1; ctx.fillStyle = 'rgba(255,255,255,' + (1 - k) * .65 + ')'; for (const d of [-1, 1]) ctx.fillRect(cx + d * (8 + k * 15) - (go ? p.dir * k * 12 : 0) - 3, s + 1 + k * 1.5, 6 - k * 3, 1.2); }
}
