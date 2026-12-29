/* =====================================================================
   FEEL  -  the shape of a jump, the weight of a hit, a trick per animal
   ===================================================================== */

/* How each body moves through the air. Jump HEIGHT still comes from ANIMALS; this only shapes the arc.
   up / down: gravity while rising / falling.  hang: gravity near the top while Jump is held.
   apex: how slow counts as "near the top".  reach: extra run speed during a jump.  tail: slowest held fall. */
const ORION_ARC = { up: 1.1, hang: .5, apex: 60, down: 1.3 };
const ARCS = {
  rabbit:    { up: 1.25, hang: .4,  apex: 75, down: 1.0 },              // snaps up, floats at the top
  bird:      { up: .9,   hang: .7,  apex: 60, down: .75 },
  squirrel:  { up: 1.25, hang: .6,  apex: 50, down: 1.1, tail: 115 },   // the tail is a parachute
  lynx:      { up: 1.25, hang: .6,  apex: 50, down: 1.5 },              // springs up, drops like a cat
  cheetah:   { up: 1.1,  hang: .5,  apex: 50, down: 1.1, reach: 1.1 },
  lion:      { up: 1.2,  hang: .6,  apex: 50, down: 1.5 },
  elephant:  { up: 1.5,  hang: 1,   apex: 30, down: 1.8 },              // a boulder with ears
  giraffe:   { up: .8,   hang: .6,  apex: 60, down: .95 },              // slow and stately
  wolf:      { up: 1.05, hang: .5,  apex: 60, down: 1.1, reach: 1.12 },
  owl:       { up: 1,    hang: .7,  apex: 50, down: .9 },
  bear:      { up: 1.35, hang: .9,  apex: 40, down: 1.6 },
  monkey:    { up: 1.15, hang: .5,  apex: 60, down: 1.25 },
  gorilla:   { up: 1.35, hang: .9,  apex: 40, down: 1.6 },
  hawk:      { up: 1,    hang: .6,  apex: 60, down: .85 },
  penguin:   { up: 1.2,  hang: .7,  apex: 50, down: 1.4 },
  seal:      { up: 1,    hang: .7,  apex: 50, down: 1.2 },
  polarbear: { up: 1.35, hang: .9,  apex: 40, down: 1.5 },
  albatross: { up: 1,    hang: .7,  apex: 60, down: .7 },
  armadillo: { up: 1.2,  hang: .7,  apex: 45, down: 1.35 },
  camel:     { up: .85,  hang: .5,  apex: 60, down: 1 },                // a long loping bound
  scorpion:  { up: 1.3,  hang: .8,  apex: 40, down: 1.4 },
  snake:     { up: 1.3,  hang: .8,  apex: 40, down: 1.3 },
  fox:       { up: 1,    hang: .5,  apex: 55, down: 1.15, reach: 1.15 }, // low and long, but it does come down
  hedgehog:  { up: 1.4,  hang: .8,  apex: 40, down: 1.5 },
  bat:       { up: 1,    hang: .7,  apex: 50, down: .85 },
  hyena:     { up: 1.15, hang: .6,  apex: 50, down: 1.35 },
  stag:      { up: 1.1,  hang: .5,  apex: 60, down: 1.25, reach: 1.08 },
  rhino:     { up: 1.45, hang: 1,   apex: 30, down: 1.75 },
  panther:   { up: 1.15, hang: .5,  apex: 55, down: 1.3 },
  snowleopard: { up: 1.1, hang: .5, apex: 60, down: 1.3 },
  crocodile: { up: 1.3,  hang: .9,  apex: 40, down: 1.5 },
  goldsheep: { up: 1,    hang: .4,  apex: 70, down: 1 }
};
const arcOf = form => form ? ARCS[form] || ORION_ARC : ORION_ARC;

/* gravity eases from rising to hanging to falling, so the path is one smooth curve with no corner at the top */
function arcPull(arc, vy, held) {
  const turn = clamp((vy + 45) / 90, 0, 1), base = lerp(arc.up, arc.down, turn * turn * (3 - 2 * turn));
  if (!held) return base;
  const k = clamp(1 - Math.abs(vy) / (arc.apex * 2), 0, 1); return lerp(base, arc.hang, k * k * (3 - 2 * k));
}
/* the launch speed that reaches the same height with this arc as the plain number did before */
const launches = new Map();
function leapSpeed(jump, arc) {
  const key = jump + ',' + arc.up + ',' + arc.down + ',' + arc.hang + ',' + arc.apex; if (launches.has(key)) return launches.get(key);
  const h = jump * jump / (2 * GRAV); let v = 0, y = 0;
  while (y < h && v < 900) { y += (v + 1) * 2 / (GRAV * arcPull(arc, -v - 1, true)); v += 2; }
  launches.set(key, v); return v;
}

/* fast animals wind up into a gallop */
const GALLOP = { cheetah: .4, wolf: .22 };

/* ---------- where a jump leaves the ground, and where it lands ---------- */
const QUAKE = 42;                                          // how far to each side an elephant's landing is felt
/* the stretch of ground under your feet: it ends at a ledge or a wall. Nothing at all while in the air */
function landUnder(p, reach = QUAKE) {
  if (!p.onGround) return null;
  const cx = p.x + p.w / 2, m = p.riding; if (m && m.w) return { l: Math.max(m.x, cx - reach), r: Math.min(m.x + m.w, cx + reach), y: m.y, m, mx: m.x, my: m.y };
  const row = Math.floor((p.y + p.h + 3) / T), firm = x => { const c = tileAt(x, row); return (isSolidTile(c) || ONEWAY[c]) && !isSolidTile(tileAt(x, row - 1)); };
  let a = Math.floor(cx / T); if (!firm(a)) a = [Math.floor((p.x + 1) / T), Math.floor((p.x + p.w - 1) / T)].find(firm); if (a === undefined) return null;
  let b = a; while (firm(a - 1) && (a - 1) * T > cx - reach - T) a--; while (firm(b + 1) && (b + 1) * T < cx + reach) b++;
  return { l: Math.max(a * T, cx - reach), r: Math.min((b + 1) * T, cx + reach), y: row * T };
}
function heavyLanding(p) {                              // the ground jumps when an elephant lands, as far as that ground goes
  shake(4); Sound.play('slam'); rumble(.45, 110);
  const cx = p.x + p.w / 2, land = landUnder(p); if (!land) return;
  for (let i = 0; i < 10; i++) { const x = cx - QUAKE + i * QUAKE / 4.5; if (x > land.l && x < land.r) burst(x, land.y, groundLook(Math.floor(x / T)).top, 1, 60); }
  abilityFX('ring', cx, land.y - 4, 1, '#ffe5a1'); G.fx[G.fx.length - 1].land = land;
  for (const e of G.enemies) { const x = e.x + e.w / 2; if (e.hittable() && e.onGround && x > land.l - 4 && x < land.r + 4 && Math.abs(e.y + e.h - land.y) < 12) e.takeHit('quake', Math.sign(e.x - p.x) || 1); }
}

function poundLanding(p) {                              // the gorilla's fists open cracked stone all around
  p.attackTime = Math.max(p.attackTime, .12);
  breakBlocks({ x: p.x - 22, y: p.y - 6, w: p.w + 44, h: p.h + 14 });
  slam(p);
}

/* ---------- monkeys hold on to any wall they leap at ---------- */
function clingWall(p, dir) {
  if (!p.form || !p.stats.climb || p.onGround || p.inWater || p.climbing || !dir || p.leapLock > 0 || p.grip <= 0) return 0;
  return boxHitsSolid(p.x + dir * 3, p.y, p.w, p.h) && boxHitsSolid(p.x + dir * 3, p.y + 2, p.w, 6) ? dir : 0;
}

/* ---------- burrowing: tap Z to kick, keep holding to dig ---------- */
const DIG = { hold: .3, speed: 170, air: 1, rest: 1.5 };       // one short breath: about ten tiles, then a rest

function earthBurst(x, y, n, power) { const c = groundLook(Math.floor(x / T)); burst(x, y, c.ground, Math.ceil(n * .55), power); burst(x, y, c.groundDark, Math.ceil(n * .3), power * .8); burst(x, y, c.top, Math.ceil(n * .15), power * .7); }

function digTile(tx, row) {                             // can the rabbit pass under this column?
  if (tx < 1 || tx >= G.level.w - 1 || tileAt(tx, row) !== '#') return false;
  for (let y = row - 1; y >= row - 4; y--) if ('DBS'.includes(tileAt(tx, y)) && tileAt(tx, y) !== ' ') return false;   // gates have deep stone footings
  return true;
}

function digStart(p) {
  const row = Math.floor((p.y + p.h + 3) / T), tx = Math.floor((p.x + p.w / 2) / T);
  if (bossFight() || !p.onGround || p.riding || !digTile(tx, row)) return false;
  p.under = { row, t: 0, trail: [], x0: p.x };
  p.vx = p.vy = 0; p.y = row * T - p.h - .01;
  Sound.play('thump'); earthBurst(p.x + p.w / 2, p.y + p.h, 16, 90);
  return true;
}

function digUp(p) {
  p.under = null; p.digRest = DIG.rest; p.vy = -230; p.leapt = false; p.onGround = false; p.inv = Math.max(p.inv, .25); p.attackCool = .3; p.squash = -.3;
  Sound.play('spring'); shake(2);
  earthBurst(p.x + p.w / 2, p.y + p.h, 22, 130);
  const pop = { x: p.x - 14, y: p.y - 12, w: p.w + 28, h: p.h + 14 };
  for (const e of G.enemies) if (e.hittable() && overlap(pop, e)) e.takeHit('attack', Math.sign(e.x - p.x) || 1);
}

function digTick(p, dt) {
  const u = p.under;
  p.t += dt; u.t += dt; p.attackCool -= dt; p.morph = Math.max(0, p.morph - dt);
  const dir = (Keys.is('right') ? 1 : 0) - (Keys.is('left') ? 1 : 0), box = tx => tx * T;
  const spiky = () => { for (let tx = Math.floor(p.x / T); tx <= Math.floor((p.x + p.w) / T); tx++) if ('^T'.includes(tileAt(tx, u.row - 1)) && tileAt(tx, u.row - 1) !== ' ') return true; return false; };
  const free = !boxHitsSolid(p.x, p.y, p.w, p.h) && !spiky();
  if (dir) p.dir = dir;
  let go = dir || (free ? 0 : p.dir);                   // never left stranded under a wall
  const nx = p.x + go * DIG.speed * dt, edge = Math.floor((go > 0 ? nx + p.w : nx) / T);
  if (go && digTile(edge, u.row)) p.x = nx;
  else if (go && !free) p.dir = -p.dir;                 // stone or a pit ahead: turn back
  if (u.t > DIG.air && !free) {                         // out of breath under a wall: back to the hole he came in by
    p.x = u.x0; p.vx = p.vy = 0; digUp(p); Sound.play('deny'); return;
  }
  p.vx = p.vy = 0; p.onGround = true; p.inv = Math.max(p.inv, .06);
  u.trail.unshift(p.x + p.w / 2); if (u.trail.length > 26) u.trail.pop();
  if (free && (bossFight() || u.t > DIG.air || !Keys.is('attack') || Keys.pressed('jump'))) digUp(p);
}

function Player_attack__tricks(previous) {
  if (this.stun > 0 || this.under || this.oops) return;
  if (this.form === 'rabbit' && !this.inWater && !this.climbing) this.dig = 0;       // the kick lands at once; holding on turns into a dig
  if (isBird(this.form) && !this.onGround && skyTrick(this)) return;         // a dive never waits for the song to finish
  if (this.attackCool > 0) return previous.call(this);
  if (skyTrick(this)) return;
  if (this.form === 'gorilla' && !this.onGround && !this.climbing && !this.inWater && !bossFight()) {
    this.diving = true; this.pound = true; this.attackCool = .5; this.vy = Math.max(this.vy, 0);
    Sound.play('whoosh');
    return;
  }
  previous.call(this);
}

function Player_update__tricks(previous, dt) {
  this.digRest = Math.max(0, (this.digRest || 0) - dt);
  skyMoves(this, dt); tuckTick(this); tickRings(this); tickThorns(this);
  if (this.oops) { oopsTick(this, dt); return; }
  if (this.under) { digTick(this, dt); return; }
  if (this.form !== 'rabbit') this.dig = null;
  else if (this.dig !== null && this.dig !== undefined) {
    this.dig += dt;
    if (!Keys.is('attack')) this.dig = null;
    else if (this.dig >= DIG.hold) {
      const say = str => { if (G.time - (this.digSaid || -9) < 1.6) return; this.digSaid = G.time; Sound.play('deny'); earthBurst(this.x + this.w / 2, this.y + this.h, 5, 40); floatText(this.x + this.w / 2, this.y - 14, str, '#ffd29a'); };
      if (this.digRest > 0) say('Catching breath...');      // keep holding, and he goes as soon as he can
      else if (!this.onGround) { /* the moment he lands */ }
      else if (digStart(this)) { this.dig = null; return; }
      else { this.dig = null; say(bossFight() ? 'No digging in a boss fight' : 'Too hard to dig here!'); }
    }
  }
  if (!this.diving) this.pound = false;
  swimTick(this, dt);
  const falling = this.vy, wasAir = !this.onGround, wet = this.inWater, pound = this.pound;
  previous.call(this, dt);
  if (this.oops) return;
  if (wasAir && this.onGround && !this.riding) {
    if (pound) { this.pound = false; poundLanding(this); }
    else if ((this.form === 'elephant' || this.form === 'rhino') && falling > 170) slam(this);
  }
  if (this.form && ANIMALS[this.form].swim && wet && !this.inWater && this.vy < -40 && Keys.is('jump')) {   // porpoise leap
    this.vy = -345; this.springing = true; Sound.play('splash');
  }
  if (this.form === 'bear' && this.attackTime > 0) {     // the bear swats shots back where they came from
    const hb = this.hitbox();
    if (hb) for (const s of G.shots) if (!s.friendly && overlap(hb, s)) {
      if (bossFight()) s.dead = true; else { s.friendly = true; s.vx = -s.vx * 1.5; s.vy = -60; s.life = 2; }
      burst(s.x, s.y, '#fff59a', 8, 90); Sound.play('stomp');
    }
  }
}

/* ---------- hits: a frozen beat, a pose, then time to understand it ---------- */
const OOPS = .62, FALL_FREEZE = .3, FALL_TIME = 1.25, FALL_SHUT = .38;

function oopsTick(p, dt) {                              // thorns and pits: a yelp, a tumble, and back to safe ground
  const o = p.oops;
  p.t += dt; o.t += dt; p.inv = Math.max(p.inv, .1); p.vx = p.vy = 0;
  p.x = o.x + o.dir * -26 * o.t; p.y = o.y + o.vy * o.t + 480 * o.t * o.t;
  if (o.t < OOPS) return;
  burst(p.x + p.w / 2, p.y + p.h / 2, '#fff', 12, 90);
  p.oops = null; p.x = p.safeX; p.y = p.safeY; p.vx = p.vy = 0; p.inv = 1.5; p.squash = .3; p.leapt = false;
  burst(p.x + p.w / 2, p.y + p.h / 2, '#bfe9ff', 20, 110); Sound.play('release');
}

function startOops(p, pit) {
  p.oops = { t: 0, x: p.x, y: pit ? Math.min(p.y, G.cam.y + viewH() - 6) : p.y, vy: pit ? -430 : -260, dir: p.dir };
  p.under = null; p.riding = null; p.climbing = false; p.diving = false; p.dashTime = 0;
}

/* losing a life: everything stops, Orion hops off the screen, the light closes */
function startFall() {
  const p = G.player;
  G.dying = { t: 0, x: p.x + p.w / 2, y: Math.min(p.y + p.h, G.cam.y + viewH() - 2), dir: p.dir };
  p.oops = null; p.under = null; p.stun = 0;
  G.hitStop = 0; shake(8); rumble(1, 380);
}

function updatePlay__fallen(previous, dt) {
  const d = G.dying;
  if (!d || G.screen !== 'play' || G.paused || G.confirmLeave || G.cine) { previous(dt); return; }
  d.t += dt; G.player.t += dt;
  if (d.t > FALL_FREEZE) updateEffects(dt);
  if (d.t - dt <= FALL_FREEZE && d.t > FALL_FREEZE) burst(d.x, d.y - 10, '#fff59a', 18, 140);
  if (d.t < FALL_FREEZE + FALL_TIME) return;
  G.dying = null; Keys.clear();
  if (G.lives <= 0) { writeSave(); jumpTo('gameover', ['title', 'gallery']); }
  else respawnPlayer();
}

const fallY = d => { const k = Math.max(0, d.t - FALL_FREEZE); return d.y - 300 * k + 470 * k * k; };

function hitStar(x, y, r) {                             // the comic-book flash behind a hit
  const spikes = (n, R, c) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? R * .45 : R; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(ctx, pts, c); };
  spikes(8, r + 3, '#2b1b4a'); spikes(8, r, '#ffe45c'); spikes(8, r * .6, '#fff');
}

function drawOuch(p, cx, by, spin) {                    // the key pose, for Orion and for every animal
  ctx.save(); ctx.translate(cx, by - 11); ctx.rotate(spin); ctx.translate(-cx, -by + 11);
  if (p.form === 'owl') drawOwl(cx, by, 1.25, p.dir < 0, 0, 'orion', 'flap', 2);
  else if (p.form) drawAnimal(p.form, cx, by, 1.25, p.dir < 0, 0, 'orion', false, 1.12, .9);
  else drawSprite(orionSprites.ouch, cx, by, 1, p.dir < 0);
  ctx.restore();
}

/* he goes in head first, digs along inside the earth itself, and it closes behind him. Every colour is that of the ground he is in. */
const DIG_IN = .16;
function drawTunnel(p) {
  const u = p.under, cx = p.x + p.w / 2, m = u.row * T, mid0 = m + 9, look = x => groundLook(Math.floor(x / T)), here = look(cx), d = p.dir;
  const path = [cx, ...u.trail], far = path.length - 1;
  /* the tunnel: earth-coloured and ragged, narrowing and filling in at the back */
  for (let i = far; i >= 0; i--) {
    const x = path[i], k = i / 27, h = 6.8 * (1 - k * k) + hash2(Math.round(x / 3), 5) * 1.2, c = look(x); if (h < 1) continue;
    ctx.fillStyle = shadeHex(c.ground, -28); ctx.fillRect(Math.round(x - 3), Math.round(mid0 - h), 6, Math.round(h * 2 - 1));
  }
  for (let i = Math.min(far, 18); i >= 0; i--) { const x = path[i], k = i / 27, h = 5.2 * (1 - k * k); ctx.fillStyle = shadeHex(look(x).ground, -50); ctx.fillRect(Math.round(x - 3), Math.round(mid0 - h), 6, Math.round(h * 2 - 2)); }
  ctx.fillStyle = shadeHex(here.ground, -28); ctx.fillRect(Math.round(cx + d * 8 - 4), Math.round(mid0 - 6), 8, 12); ctx.fillStyle = shadeHex(here.ground, -50); ctx.fillRect(Math.round(cx + d * 7 - 4), Math.round(mid0 - 5), 8, 10);
  /* loose soil flies back off his paws and settles */
  for (let i = 0; i < 9; i++) { const q = (p.t * 3.2 + i / 9) % 1, bx = cx + d * (9 - q * 26), by = mid0 + 2 - Math.sin(q * Math.PI) * (4 + hash2(i, 3) * 3) + q * 3; ctx.fillStyle = i % 3 ? look(bx).ground : shadeHex(look(bx).ground, 26); const z = 2.4 - q * 1.2; ctx.fillRect(Math.round(bx), Math.round(by), z, z); }
  const inK = clamp(u.t / DIG_IN, 0, 1), dip = Math.sin(p.t * 26) * .07;
  ctx.save(); ctx.translate(cx, lerp(m, m + 15, inK)); ctx.rotate(d * (lerp(1.15, .06, inK) + dip)); if (inK < 1) { ctx.beginPath(); ctx.rect(-30, -40, 60, 80); ctx.clip(); }
  drawAnimal('rabbit', 0, 0, .84, d < 0, p.t * 2.4, 'orion', true); ctx.restore();
  /* up on the surface there is only a tremble: a few crumbs of whatever is up there */
  if (!isSolidTile(tileAt(Math.floor(cx / T), u.row - 1))) for (let i = 0; i < 4; i++) { const q = (p.t * 4 + i / 4) % 1; ctx.fillStyle = i % 2 ? here.top : here.ground; ctx.fillRect(Math.round(cx + (hash2(i, Math.floor(p.t * 4 + i / 4)) - .5) * 14), Math.round(m - 1 - Math.sin(q * Math.PI) * 5), 2, 2); }
  const left = 1 - u.t / DIG.air; if (left > 0) thinBar(cx, m - 12, 24, left, left > .4 ? '#bfe2ff' : '#ff7b7b');
}

function Player_draw__feel(previous) {
  if (this !== G.player) return previous.call(this);
  const cx = this.x + this.w / 2, by = this.y + this.h + 1;
  const d = G.dying;
  if (d) {
    if (d.t < FALL_FREEZE) hitStar(d.x, d.y - 11, 25);
    const k = Math.max(0, d.t - FALL_FREEZE);
    drawOuch(this, d.x, fallY(d), k ? Math.sin(k * 9) * .25 : -.12 * d.dir);
    return;
  }
  if (this.oops) {
    const o = this.oops;
    if (o.t < .05) hitStar(cx, by - 11, 21);
    drawOuch(this, cx, by, -o.dir * (o.t < .05 ? .15 : o.t * 9));
    return;
  }
  if (this.under) { drawTunnel(this); return; }
  if (this.stun > 0) {
    if (this.stun > HURT_STUN - .03) hitStar(cx, by - 11, 21);
    drawOuch(this, cx, by, -this.dir * .3);
    return;
  }
  /* attacks wind up, strike and settle; hugging a wall leans into it */
  const a = this.form && this.stats.attack, len = a === 'roar' ? .45 : .25;
  let ox = 0, sx = 1, sy = 1;
  if (this.attackTime > 0 && this.form && 'melee kick roar'.includes(a)) {
    const k = clamp(1 - this.attackTime / len, 0, 1), way = a === 'kick' ? -this.dir : this.dir;
    const push = k < .18 ? -2.5 * k / .18 : k < .45 ? -2.5 + 8 * (k - .18) / .27 : 5.5 * (1 - (k - .45) / .55);
    ox = push * way; sx = 1 + push * .025; sy = 1 - push * .02;
    if (this.form === 'lion') {
      const [lean, tall, jaws, shiver] = roarPose(k), foot = cx - this.dir * 7; ctx.save(); ctx.translate(foot + shiver, by); ctx.rotate(lean * this.dir); ctx.scale(1, tall); ctx.translate(-foot, -by); previous.call(this); drawJaws(cx, by, this.dir, 1.25, jaws); ctx.restore();
      drawBeamOf(this); drawMeters(this); drawPowerBars(this); drawSkyRing(this); return;
    }
  }
  if (this.leapt && !this.form && Math.abs(this.vy) < 60) { sx *= 1.03; sy *= .98; }
  if (this.inWater && !G.warp) drawSwimmer(this, () => previous.call(this));
  else if (ox || sx !== 1 || sy !== 1) {
    ctx.save(); ctx.translate(cx + ox, by); ctx.scale(sx, sy); ctx.translate(-cx, -by);
    previous.call(this); ctx.restore();
  } else previous.call(this);
  drawBeamOf(this); drawMeters(this); drawPowerBars(this); drawSkyRing(this);
  if (this.pound && this.diving) for (const k of [-1, 1]) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(cx + k * 9, by - 34, 1.5, 14); }
}

function drawHUD__fallen(previous) {                    // the light closes on him before the restart
  previous();
  const d = G.dying, left = d ? FALL_FREEZE + FALL_TIME - d.t : 9;
  if (left > FALL_SHUT) return;
  const z = zoomNow(), x0 = (d.x - G.cam.x) * z, x = mirrored() ? W - x0 : x0, y = clamp((d.y - 20 - G.cam.y) * z, 20, H - 20), r = Math.max(0, (left - .05) / FALL_SHUT) * (VW + 60);
  ctx.fillStyle = '#05020c'; ctx.beginPath(); ctx.rect(-OX, -OY, VW, VH); if (r > 0) ctx.arc(x, y, r, 0, TAU, true); ctx.fill('evenodd');
}

/* ---------- animals warn before they strike ---------- */
function Enemy_draw__warning(previous) {
  const shoot = this.state === 'active' && this.a.ai === 'shooter' && this.saw && this.cool < .42;
  const spot = this.state === 'active' && this.alert > 0;
  if (!shoot && !spot) return previous.call(this);
  const cx = this.x + this.w / 2, by = this.y + this.h, k = shoot ? 1 - this.cool / .42 : 0;
  ctx.save(); ctx.translate(cx - this.dir * k * 3, by); ctx.scale(1 - k * .12, 1 + k * .1 - (spot ? Math.sin(this.alert * 20) * .06 : 0)); ctx.translate(-cx, -by);
  previous.call(this); ctx.restore();
  const y = this.y - 17 - (spot ? this.alert * 8 : 0);
  poly(ctx, [[cx - 3, y - 9], [cx + 3, y - 9], [cx + 1.6, y], [cx - 1.6, y]], '#2b1b4a'); poly(ctx, [[cx - 2, y - 8], [cx + 2, y - 8], [cx + .8, y - 1], [cx - .8, y - 1]], '#ffe45c');
  ctx.fillStyle = '#2b1b4a'; ctx.fillRect(cx - 2, y + 1, 4, 4); ctx.fillStyle = '#ffe45c'; ctx.fillRect(cx - 1, y + 2, 2, 2);
}

/* ---------- air between the scenery and the ground you play on ---------- */
function drawHaze(b) {
  if (b.cave || TW.kind === 'dark') return;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, hexA(b.sky[1], isNight() ? .10 : .26));
  ctx.fillStyle = g; ctx.fillRect(-OX, H * .45, VW, H * .55 + OY + 1);      // clear above: nothing to paint there
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }


/* ---------- turning round: the head looks back first, the body swings after it, and nothing is ever thinner than it is ---------- */
/* Four drawings, not a squeeze: 1 looking over the shoulder, 2 face on, 3 three-quarters, then side on again. */
let TURN = 0;                                              // the drawing drawAnimal, drawBeast and orionNow should use just now
function turnPose(o, speed = 11, now = G.time) {
  const want = o.dir < 0 ? -1 : 1, gap = now - o.turnT;
  if (o.turnF === undefined || !(gap >= 0) || gap > .25) o.turnF = want; else o.turnF = approach(o.turnF, want, gap * speed);
  o.turnT = now;
  const u = (1 + o.turnF * want) / 2, view = u >= .999 ? 0 : u < .34 ? 1 : u < .66 ? 2 : 3, dip = Math.sin(u * Math.PI);
  return { flip: view === 1 ? want > 0 : want < 0, view, w: 1, h: 1 - dip * .035, lean: -want * dip * .035 };
}
function inTurn(q, fn) { const was = TURN; TURN = q.view || 0; fn(); TURN = was; }
/* for things that only know which way they face, not how long ago they turned */
const facers = {};
function faceTurn(name, left, now = G.time, speed = 9) { const o = facers[name] || (facers[name] = {}); o.dir = left ? -1 : 1; return turnPose(o, speed, now); }

/* the head of each animal, in the cells of its drawing: first column, last row (and first row, if something else is above it). Everything else is body. */
const HEADS = { albatross: [7, 5], armadillo: [9, 10], stag: [5, 8], rhino: [9, 10], panther: [9, 8], snowleopard: [9, 8], crocodile: [8, 11], goldsheep: [10, 6], rabbit: [8, 8], bird: [6, 6], squirrel: [7, 8], lynx: [8, 9], cheetah: [9, 8], lion: [7, 9], elephant: [8, 11, 0, 10], giraffe: [9, 8], wolf: [8, 8], bear: [7, 9], monkey: [5, 8], gorilla: [5, 5], hawk: [6, 6], penguin: [4, 5], seal: [7, 9], polarbear: [7, 9], camel: [10, 8], scorpion: [9, 11, 6], snake: [9, 10], fox: [8, 7], hedgehog: [10, 10], hyena: [7, 7] };
const turnedArt = new WeakMap(), SWING = { 1: [.95, .1, 0], 2: [.7, 1, 1], 3: [.87, .5, .5] };      // how foreshortened the body is, how far it has swung in, and how far the head has
function turned(spr, kind, view, k = 1, pad = 0) {
  const head = HEADS[kind]; if (!view || kind !== 'orion' && !head) return spr;
  let set = turnedArt.get(spr); if (!set) turnedArt.set(spr, set = {}); if (set[view]) return set[view];
  const W0 = spr.width, H0 = spr.height, out = document.createElement('canvas'); out.width = W0; out.height = H0; const g = out.getContext('2d'); g.imageSmoothingEnabled = false;
  if (kind === 'orion') { out.hero = true; out.heroView = view;                                  // shoulders stay as broad as ever; it is the face and the cape that come round
    const top = 10, slide = [0, 0, -1, 0][view];
    g.drawImage(spr, 0, top, W0, H0 - top, 0, top, W0, H0 - top);
    if (view === 2) { g.clearRect(0, top, 2, 8); g.save(); g.translate(14, 0); g.scale(-1, 1); g.drawImage(spr, 1, top, 2, 7, 1, top, 2, 7); g.restore(); g.drawImage(spr, 3, top, 9, 8, 3, top, 9, 8); } else if (view === 3) g.clearRect(0, top + 1, 2, 8);
    g.save(); if (view === 1) { g.translate(W0, 0); g.scale(-1, 1); } g.drawImage(spr, 0, 0, W0, top, slide, 0, W0, top); g.restore();
    return (set[view] = out);
  }
  const [h0, hy, h1 = 0, trunk = 0] = head, X = pad + h0 * k, Y = pad + (hy + 1) * k + (k > 1 ? 1 : 0), top = h1 ? pad + h1 * k - (k > 1 ? 1 : 0) : 0, src = spr.getContext('2d').getImageData(0, 0, W0, H0), px = src.data, on = (x, y) => px[(y * W0 + x) * 4 + 3] > 20;
  let nose = X; for (let y = top; y < Y; y++) for (let x = X; x < W0; x++) if (on(x, y) && x > nose) nose = x;
  const hw = nose - X + 1, body = document.createElement('canvas'); body.width = W0; body.height = H0; const d = new ImageData(new Uint8ClampedArray(px), W0, H0), q = d.data, legs = pad + 13 * k;
  const dark = (x, y) => px[(y * W0 + x) * 4] + px[(y * W0 + x) * 4 + 1] + px[(y * W0 + x) * 4 + 2] < 130;
  for (let y = top; y < Y; y++) for (let x = X; x < W0; x++) q[(y * W0 + x) * 4 + 3] = 0;
  if (trunk) for (let y = Y; y < pad + (hy + 2) * k; y++) for (let x = pad + trunk * k + (k > 1 ? 1 : 0); x < W0; x++) q[(y * W0 + x) * 4 + 3] = 0;
  if (h1) for (let y = top - k; y < top; y++) for (let x = pad + (h0 + 2) * k; x < W0; x++) q[(y * W0 + x) * 4 + 3] = 0;
  if (k > 1) for (let y = top; y < Y; y++) { let x = X - 1; while (x > X - 4 && on(x, y) && dark(x, y)) x--; if (!on(x, y)) for (x++; x < X; x++) q[(y * W0 + x) * 4 + 3] = 0; }      // a scrap of the neck's own outline
  for (let y = Y - 1; y > top; y--) if (on(X - 1, y) && !(k > 1 && dark(X - 1, y))) for (let x = X; x < Math.min(W0, X + 5 * k); x++) if (q[((y + 1) * W0 + x) * 4 + 3] > 20) for (let c = 0; c < 4; c++) q[(y * W0 + x) * 4 + c] = q[(y * W0 + X - 1) * 4 + c];      // chest and neck, where the head was hiding them
  body.getContext('2d').putImageData(d, 0, 0);
  let a = W0, b = 0; for (let y = pad; y < legs; y++) for (let x = 0; x < W0; x++) if (q[(y * W0 + x) * 4 + 3] > 20) { a = Math.min(a, x); b = Math.max(b, x + 1); }
  const [thin, swung, led] = SWING[view], bw = b - a, nw = Math.round(Math.max(Math.min(bw, 9 * k), bw * thin)), mid0 = (a + b) / 2, mid1 = lerp(mid0, W0 / 2, swung), left = Math.round(mid1 - nw / 2);
  const legRow = legs + k < H0 ? legs + Math.floor(k / 2) : -1;
  if (legRow > 0) for (let x = 0, s = -1; x <= W0; x++) { const f = x < W0 && [0, k, 2 * k].some(dy => legRow + dy < H0 && q[((legRow + dy) * W0 + x) * 4 + 3] > 20); if (f && s < 0) s = x; if (!f && s >= 0) { const n = x - s, c = (s + n / 2 - mid0) * (nw / bw) + mid1; g.drawImage(body, s, legs, n, H0 - legs, Math.round(c - n / 2), legs, n, H0 - legs); s = -1; } }
  g.drawImage(body, a, 0, bw, legs, left, 0, nw, legs);
  const home = view === 1 ? X - 2 * k : Math.round(lerp(X, W0 / 2 - hw / 2, led));
  g.save(); if (view === 1) { g.translate(home + hw, 0); g.scale(-1, 1); } else g.translate(home, 0); g.drawImage(spr, X, top, hw, Y - top, 0, top, hw, Y - top); g.restore();
  if (k > 1) {                                             // the big ones are inked: close the line wherever a seam has opened it
    const im = g.getImageData(0, 0, W0, H0), z = im.data, was = z.slice(), op = (x, y) => x >= 0 && y >= 0 && x < W0 && y < H0 && was[(y * W0 + x) * 4 + 3] > 20, lit = (x, y) => op(x, y) && was[(y * W0 + x) * 4] + was[(y * W0 + x) * 4 + 1] + was[(y * W0 + x) * 4 + 2] >= 130;
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (!op(x, y) && (lit(x - 1, y) || lit(x + 1, y) || lit(x, y - 1) || lit(x, y + 1))) { const i = (y * W0 + x) * 4; z[i] = 26; z[i + 1] = 16; z[i + 2] = 28; z[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  out.crownAt = x => view === 1 ? home + hw - (x - X) : home + (x - X);
  return (set[view] = out);
}
const orionNow = (pose, q) => turned(orionSprites[pose] || orionSprites.idle, 'orion', q.view);
/* draw something mid-turn: it leans from its feet */
function leaning(cx, by, lean, fn) { ctx.save(); ctx.translate(cx, by); ctx.rotate(lean); ctx.translate(-cx, -by); fn(); ctx.restore(); }
