/* =====================================================================
   24  MINIGAME KIT: side-view pieces shared by the five side detours.
   They use the levels' zoom, sprites, gravity and jump feel, so a detour
   plays like the rest of the game. Hit shapes are built from what is drawn.
   ===================================================================== */
const miniView = () => ({ w: VW / ZOOM, h: VH / ZOOM, gy: VH / ZOOM - 40 });   // gy: where the ground sits

/* ---------- controls: the same keys and on-screen buttons as the levels ---------- */
const padJump = () => Keys.pressed('jump') || Keys.pressed('jumpAlt');
const padHold = () => Keys.is('jump') || Keys.is('jumpAlt');
const padZ = () => Keys.pressed('attack');
const padX = () => (Keys.is('right') ? 1 : 0) - (Keys.is('left') ? 1 : 0);

/* ---------- movement, as in a level ---------- */
function miniBody(x, y) { return { x, y, vx: 0, vy: 0, dir: 1, onGround: false, coyote: 0, buffer: 0, flaps: 0, squash: 0, drop: 0 }; }
/* a: the animal. o.floor(x) is the ground height (Infinity over a pit), o.ledges are one-way platforms. */
function stepBody(p, dt, a, o) {
  const dir = o.dir === undefined ? padX() : o.dir, max = a.speed * (o.pace || 1);
  if (dir) p.dir = dir;
  p.vx = approach(p.vx, dir * max, (p.onGround ? (dir ? 820 : 1450) : (dir ? 620 : 520)) * dt);
  p.x += p.vx * dt;
  p.coyote = p.onGround ? .1 : p.coyote - dt;
  p.buffer = padJump() ? .12 : p.buffer - dt;
  if (p.buffer > 0 && !o.noJump) {
    if (p.coyote > 0) { p.vy = -a.jump; p.coyote = p.buffer = 0; p.squash = -.25; p.onGround = false; Sound.play('jump'); }
    else if (padJump() && a.flaps && p.flaps < a.flaps) { p.flaps++; p.vy = -265; p.buffer = 0; Sound.play('flap'); burst2(p.x, p.y, '#fff', 5, 50); }
  }
  p.vy += GRAV * dt;
  if (!padHold() && p.vy < -120) p.vy += GRAV * .9 * dt;              // letting go early gives a short hop
  p.vy = Math.min(p.vy, 520);
  const was = p.y; p.y += p.vy * dt;
  p.drop = Math.max(0, p.drop - dt);
  let land = Infinity;
  const f = o.floor ? o.floor(p.x) : Infinity;
  if (p.vy >= 0 && was <= f + 8 && p.y >= f) land = f;
  for (const l of o.ledges || []) if (p.vy >= 0 && p.drop <= 0 && p.x > l.x - 5 && p.x < l.x + l.w + 5 && was <= l.y + 1 && p.y >= l.y) land = Math.min(land, l.y);
  if (land < Infinity) { if (!p.onGround && p.vy > 200) p.squash = .25; p.y = land; p.vy = 0; p.onGround = true; p.flaps = 0; }
  else p.onGround = false;
  p.squash = approach(p.squash, 0, dt * 1.6);
}

/* ---------- little particles in the game's own world ---------- */
let miniBits = [];
function burst2(x, y, color, n, power) {
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(.3, 1) * (power || 90); miniBits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: rand(.3, .8), color, size: rand(1.5, 3.5) }); }
}
function stepBits(dt, scroll) {
  for (const b of miniBits) { b.life -= dt; b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  miniBits = miniBits.filter(b => b.life > 0).slice(-300);
}
function drawBits(camX) { for (const b of miniBits) { ctx.fillStyle = b.color; ctx.fillRect(b.x - (camX || 0), b.y, b.size, b.size); } }

/* ---------- hit shapes: {x,y,w,h} boxes and {x,y,r} circles ---------- */
const box = (x, y, w, h) => ({ x, y, w, h });
const dot = (x, y, r) => ({ x, y, r });
function touches(a, list) {                                    // a is a box
  for (const s of list) {
    if (s.r !== undefined) { if (Math.hypot(s.x - clamp(s.x, a.x, a.x + a.w), s.y - clamp(s.y, a.y, a.y + a.h)) < s.r) return true; }
    else if (overlap(a, s)) return true;
  }
  return false;
}
const spriteEdges = new WeakMap();
function edgesOf(spr) {                                        // the painted part of a sprite, ignoring its empty border
  let e = spriteEdges.get(spr);
  if (e) return e;
  const d = spr.getContext('2d').getImageData(0, 0, spr.width, spr.height).data;
  let x0 = spr.width, y0 = spr.height, x1 = 0, y1 = 0;
  for (let y = 0; y < spr.height; y++) for (let x = 0; x < spr.width; x++) if (d[(y * spr.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  spriteEdges.set(spr, e = { x0, y0, x1, y1 });
  return e;
}
/* the box of an animal standing at (x, feet); trim shaves tails, ears and wingtips off each side */
function beastBox(kind, x, y, scale, flip, trim, mode) {
  const spr = animalSprite(kind, 0, mode || 'orion'), e = edgesOf(spr), t = trim === undefined ? 2 : trim;
  const left = flip ? spr.width - e.x1 : e.x0, right = flip ? spr.width - e.x0 : e.x1;
  return box(x + (left + t - spr.width / 2) * scale, y - (spr.height - e.y0 - t) * scale, (right - left - t * 2) * scale, (e.y1 - e.y0 - t) * scale);
}

/* Orion in his borrowed animal, with the same star overhead as in a level */
function drawHero(kind, p, camX, t, moving, sy) {
  const x = p.x - (camX || 0), blink = MINI.hurtT > 0 && Math.floor(MINI.hurtT * 12) % 2;
  const q = turnPose(p, 11, t); if (p.shade !== undefined) castFlat(kind, x, p.y, 1.25, q.flip, t, moving, p.shade);
  if (!blink) leaning(x, p.y, q.lean, () => inTurn(q, () => drawAnimal(kind, x, p.y, 1.25, q.flip, t, 'orion', moving, 1 + p.squash * .5, (1 - p.squash * .5) * (sy || 1) * q.h)));
  drawStar(x, p.y - 27 * (sy || 1), 3.5, t, '#ffcf4d');
}

/* ---------- ground and ledges in the level's tile style ---------- */
function miniGround(b, camX, y, w, bottom, gaps) {
  const first = Math.floor(camX / T), last = first + Math.ceil(w / T) + 1;
  for (let tx = first; tx <= last; tx++) {
    if (gaps && gaps.some(g => tx * T + T > g.x && tx * T < g.x + g.w)) continue;
    const x = tx * T - camX, r = hash2(tx, 21);
    for (let ty = 0; y + ty * T < bottom; ty++) {
      const yy = y + ty * T, q = hash2(tx, ty + 3);
      ctx.fillStyle = b.ground; ctx.fillRect(x, yy, T + .5, T + .5);
      ctx.fillStyle = b.groundDark; ctx.fillRect(x + q * 10, yy + 8 + q * 4, 4, 3); ctx.fillRect(x + (1 - q) * 11, yy + 3 + q * 3, 3, 2);
      if (ty > 1) { ctx.fillStyle = 'rgba(10,6,20,' + Math.min(.45, (ty - 1) * .15) + ')'; ctx.fillRect(x, yy, T + .5, T + .5); }
    }
    ctx.fillStyle = b.top; ctx.fillRect(x, y, T + .5, 5);
    ctx.fillStyle = b.topDark; ctx.fillRect(x, y + 5, T + .5, 2); ctx.fillRect(x + r * 12, y + 7, 3, 3);
    if (b.key === 'grass' || b.key === 'forest') {
      const sw = Math.sin(G.time * 2 + tx) * 1.2;
      ctx.fillStyle = b.top; ctx.fillRect(x + 3 + sw, y - 3, 2, 3); ctx.fillRect(x + 10 + sw, y - 5, 2, 5);
      if (r > .86) { ctx.fillStyle = '#2f7a28'; ctx.fillRect(x + 7, y - 7, 1.5, 7); ctx.fillStyle = r > .93 ? '#ff6f91' : '#ffe45c'; ctx.fillRect(x + 5 + sw, y - 11, 6, 5); }
    }
  }
}
function miniLedge(b, x, y, w) {
  for (let i = 0; i < w; i += T) { ctx.fillStyle = '#6e4a22'; ctx.fillRect(x + i, y, T, 6); ctx.fillStyle = b.top; ctx.fillRect(x + i, y, T, 3); ctx.fillStyle = '#4b3015'; ctx.fillRect(x + i + 7, y + 6, 2, 3); }
}
function darken(color, v) { ctx.fillStyle = color; ctx.fillRect(-4, -4, v.w + 8, v.h + 8); }
function outlineCircle(x, y, r, fill, line) { disc(ctx, x, y, r + 1, r + 1, line || '#2b1b30'); disc(ctx, x, y, r, r, fill); }
