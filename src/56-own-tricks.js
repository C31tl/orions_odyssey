/* =====================================================================
   A TRICK EACH  -  what sets the look-alikes apart.
   Albatross: the gust.  Armadillo: the cannonball.  Cheetah: top speed.
   Wolf: the pack.  Fox: the decoy.  Lynx: the ambush.  Polar bear: the snowball.
   ===================================================================== */
let gusts = [], packs = [], snowballs = [], decoy = null;

function tapBoss(p, box, how = 'melee') {
  const b = G.boss; if (!b || b.gone || !b.hittable() || !overlap(box, b) || b.umbra && b.phase === 2 && !stompOpen(b)) return false;
  b.takeHit(how, p.form); return true;
}
const OWN_TRICK = { albatross: wingGust, armadillo: cannonball, cheetah: topSpeed, wolf: packPounce, fox: trickPounce, lynx: ambush, polarbear: throwSnowball };
function Player_attack__own(previous) {
  if (this.ball) { uncurl(this); return; }
  const trick = OWN_TRICK[this.form]; if (!trick || this.under) return previous.call(this);
  if (this.attackCool > 0 || this.stun > 0 || this.oops) return;
  trick(this, () => previous.call(this));
}

/* ---------- albatross: one great beat of the wings ---------- */
function wingGust(p) {
  const air = !p.onGround && !p.inWater; p.attackCool = .85; p.gustAt = G.time; Sound.play('whoosh'); Sound.play('flap'); Sound.cry('albatross', .5, 1.1);
  gusts.push({ x: p.x + p.w / 2 + p.dir * 14, y: p.y + p.h / 2, d: p.dir, t: 0, seed: Math.random() * 9, hit: false });
  if (air && (p.lifts || 0) < 2) { p.lifts = (p.lifts || 0) + 1; p.vy = -285; p.springing = true; p.leapt = false; burst(p.x + p.w / 2, p.y + p.h, '#eafcff', 12, 90); }
}
function gustTick(g, dt) {
  g.t += dt; g.x += g.d * 310 * dt; const box = { x: g.x - 17, y: g.y - 24, w: 34, h: 48 };
  if (isSolidTile(tileAt(Math.floor(g.x / T), Math.floor(g.y / T)))) { g.t = 9; burst(g.x, g.y, '#eafcff', 8, 70); }
  for (const e of G.enemies) if (e.hittable() && overlap(box, e)) { e.takeHit('gust', g.d); if (e.state === 'dazed') { e.flung = { d: g.d, t: 0, v: 270, soft: true }; e.vx = g.d * 270; e.vy = -175; e.onGround = false; } }
  if (!bossFight()) for (const s of G.shots) if (!s.friendly && overlap(box, s)) { s.friendly = true; s.vx = g.d * 300; s.vy = -40; }
  if (!g.hit && tapBoss(G.player, box)) g.hit = true;
  for (let tx = Math.floor(box.x / T); tx <= Math.floor((box.x + box.w) / T); tx++) for (let ty = Math.floor(box.y / T); ty <= Math.floor((box.y + box.h) / T); ty++) if (tileAt(tx, ty) === 'S') hitSwitch(tx, ty);
}
function drawGust(g) {
  const a = 1 - g.t / .5; ctx.save(); ctx.globalAlpha *= clamp(a * 1.6, 0, 1); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y = g.y - 20 + i * 7, r = 5 + (i % 3) * 2.4, x = g.x + g.d * (Math.sin(i * 2 + g.seed) * 5 + 4); ctx.strokeStyle = i % 2 ? '#ffffff' : '#a9dcf5'; ctx.lineWidth = i % 2 ? 1.8 : 2.4; ctx.beginPath(); ctx.moveTo(x - g.d * (30 + i % 2 * 12), y); ctx.lineTo(x, y); ctx.arc(x, y - r, r, Math.PI / 2, g.d > 0 ? -Math.PI * .8 : Math.PI * 1.8, g.d > 0); ctx.stroke(); }
  for (let i = 0; i < 4; i++) featherShape(g.x - g.d * (6 + i * 10), g.y + Math.sin(g.t * 16 + i * 2) * 17, 5, g.t * 9 + i * 2, i % 2 ? '#ffffff' : '#c3cfde');
  ctx.restore();
}
/* in the air those wings open out, longer than the rest of it put together */
function drawSoaring(cx, by, s, d, t, mode, beat, moving) {
  const evil = mode === 'evil' || mode === 'shadow', c = evil ? ['#241a3a', '#4b3f6b', '#8f86ad'] : ['#2b3140', '#4a5368', '#eef2f8'], up = Math.sin(beat) * 10;
  const wing = (k, len, near) => { const x0 = cx - d * 1.5 * s, y0 = by - 11 * s, x1 = x0 + k * len * .5, y1 = y0 - 6 - up * .7, x2 = x0 + k * len, y2 = y0 - 3 - up * 1.35; poly(ctx, [[x0 - k * 4, y0 + 2], [x0 + k * 4, y0 - 4], [x1, y1 - 3], [x2, y2 - 1], [x2 - k * 3, y2 + 2], [x1, y1 + 4], [x0 + k * 3, y0 + 5]], c[0]); poly(ctx, [[x0 - k * 2, y0 + 1], [x0 + k * 4, y0 - 2.6], [x1, y1 - 1.6], [x1, y1 + 2.4], [x0 + k * 3, y0 + 3.4]], near ? c[2] : c[1]); };
  wing(d, 23 * s, false); drawAnimal('albatross', cx, by, s, d < 0, t, mode, moving); wing(-d, 29 * s, true);
}

/* ---------- armadillo: becomes round ---------- */
function cannonball(p) {
  if (p.inWater || p.climbing || !p.resize(14, 10)) return;
  p.ball = { t: 0, d: p.dir, spin: 0, n: 0, wait: 0 }; p.attackCool = .22; p.vx = p.dir * 230; if (p.onGround) p.vy = -70; Sound.play('whoosh'); Sound.cry('armadillo', .7, 1); burst(p.x + 7, p.y + 10, '#e8d2a8', 8, 80);
}
function uncurl(p) {                                       // under a low roof it has to stay round until there is room to stand
  const b = p.ball; if (p.resize(13, 17)) { p.ball = null; p.attackCool = .5; Sound.play('jump'); return true; }
  b.stuck = true; return false;
}
function ballTick(p, dt, fell) {
  const b = p.ball; b.t += dt; b.wait -= dt; b.spin += p.vx * dt / 7;
  if (p.inWater || b.stuck || b.t > 1.9) { uncurl(p); if (p.inWater && p.ball) p.ball.stuck = true; if (!p.ball || p.ball.stuck) return; }
  if (p.hitWall && b.wait <= 0) { b.d = -b.d; b.wait = .07; p.dir = b.d; p.vx = b.d * 255; if (p.onGround) p.vy = -120; Sound.play('thump'); shake(3); burst(p.x + (b.d > 0 ? 0 : p.w), p.y + 5, '#fff0c8', 9, 110); if (++b.n > 9) b.t = 9; }
  else if (p.onGround && fell > 150) { p.vy = -Math.min(270, fell * .72); p.onGround = false; p.springing = true; Sound.play('thump'); burst(p.x + 7, p.y + 10, '#e8d2a8', 5, 70); }
  const box = { x: p.x - 5, y: p.y - 5, w: p.w + 10, h: p.h + 10 };
  for (const s of G.shots) if (!s.friendly && overlap(box, s)) { s.friendly = true; s.vx = -s.vx * 1.35 || b.d * 260; s.vy = -Math.abs(s.vy) * .6 - 20; Sound.play('break'); burst(s.x, s.y, '#fff59a', 7, 90); }
  if (Math.random() < dt * 16 && p.onGround) burst(p.x + 7 - b.d * 6, p.y + 10, '#e8d2a8', 1, 50);
}
function ballMeetsBoss(p) {
  const b = G.boss, box = { x: p.x - 4, y: p.y - 4, w: p.w + 8, h: p.h + 8 }; if (!b || b.gone || b.under || b.state === 'dazed' || !overlap(box, b)) return;
  if (b.hittable()) tapBoss(p, box, 'heavy'); p.ball.d = Math.sign(p.x + 7 - b.x - b.w / 2) || -p.ball.d; p.ball.wait = .2; p.dir = p.ball.d; p.vx = p.ball.d * 255; p.vy = -190; p.inv = Math.max(p.inv, .3); Sound.play('thump'); shake(4);
}
function drawArmaBall(cx, by, r, spin, mode) {
  const evil = mode === 'evil', c = evil ? ['#1c1230', '#4a3a68', '#7a68a0', '#ff2bd6'] : ['#4e3220', '#bd8c60', '#e2bb90', '#ecbfa2']; ctx.save(); ctx.translate(cx, by - r);
  disc(ctx, 0, 0, r + 1, r + 1, c[0]); disc(ctx, 0, 0, r, r, c[1]); disc(ctx, -r * .25, -r * .3, r * .55, r * .5, c[2]); ctx.rotate(spin); ctx.strokeStyle = c[0]; ctx.lineWidth = Math.max(1, r * .15);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, r * .95, r * (.2 + i * .3), i * .2, 0, TAU); ctx.stroke(); } disc(ctx, r * .62, 0, r * .28, r * .22, c[3]); ctx.restore();
}

/* ---------- cheetah: top speed, for as long as it keeps running ---------- */
function topSpeed(p, dash) { const was = p.dashTime; dash(); if (p.dashTime > 0 && was <= 0) { p.blaze = 3; p.attackCool = .8; } }
function blazeTick(p, dt, prevBottom) {
  if (p.form !== 'cheetah' || p.stun > 0 || p.oops || p.inWater || p.climbing) { p.blaze = 0; return; }
  p.blaze -= dt; if (Math.abs(p.vx) > 210) p.blaze = Math.max(p.blaze, .35); else if (p.dashTime <= 0 && Math.abs(p.vx) < 90) { p.blaze = 0; return; }
  const box = { x: p.dir > 0 ? p.x : p.x - 9, y: p.y, w: p.w + 9, h: p.h };
  for (const e of G.enemies) if (e.hittable() && overlap(box, e)) { e.takeHit('attack', p.dir); burst(e.x + 7, e.y + 6, '#ffb02e', 10, 110); }
  if (tapBoss(p, box)) { p.blaze = 0; p.vx = -p.dir * 170; p.vy = -150; p.leapLock = .2; p.inv = Math.max(p.inv, .35); }
  if (Math.random() < dt * 34) burst(p.x + (p.dir > 0 ? 0 : p.w), p.y + p.h - rand(0, 8), choice(['#ffb02e', '#ff7a1f', '#fff0b0']), 1, 40);
}
function skimming(p) {                                     // too fast to sink: the row of water or sand it would step onto, or 0
  if (!(p.blaze > 0) || p.vy < 0 || p.inWater || Keys.is('downk')) return 0;
  const ty = Math.floor((p.y + p.h + 3) / T); for (const x of [p.x + p.w / 2, p.x + 1, p.x + p.w - 1]) { const c = tileAt(Math.floor(x / T), ty), up = tileAt(Math.floor(x / T), ty - 1); if ((c === '~' || c === 'q') && up !== '~' && up !== 'q' && !isSolidTile(up)) return ty * T; } return 0;
}

/* ---------- wolf: never hunts alone ---------- */
function packPounce(p, pounce) { pounce(); p.packReady = true; }
function callPack(p, first) {
  p.packReady = false; const x = p.x + p.w / 2, y = p.y + p.h; let n = 0;
  const near = G.enemies.filter(e => e !== first && e.hittable() && Math.hypot(e.x - p.x, e.y - p.y) < 210).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 2);
  for (const e of near) packs.push({ to: e, x, y, t: -n++ * .08, d: Math.sign(e.x - x) || 1 });
  if (first === G.boss) for (let i = 0; i < 2; i++) packs.push({ to: first, x: x - p.dir * (26 + i * 22), y, t: -i * .22, d: p.dir });
  if (packs.length) { Sound.cry('wolf', .7, 1.05); Sound.play('whoosh'); }
}
function packTick(w, dt) {
  w.t += dt; if (w.t < .32 || w.done) return; w.done = true; const e = w.to; if (!e || e.dead || e.gone) return;
  if (e === G.boss) { if (e.state !== 'dazed' && !e.under && !(e.umbra && e.phase === 2 && !stompOpen(e))) { e.inv = 0; e.takeHit('melee', 'wolf'); } } else if (e.hittable()) e.takeHit('attack', w.d);
  burst(e.x + e.w / 2, e.y + e.h / 2, '#cfe0ff', 12, 110); Sound.play('slash');
}
function drawPackmate(w) {
  if (w.t < 0) return; const e = w.to, k = clamp(w.t / .32, 0, 1), x = lerp(w.x, e.x + e.w / 2, easeOut(k)), y = lerp(w.y, e.y + e.h, k) - Math.sin(k * Math.PI) * 24, fade = w.t > .32 ? clamp(1 - (w.t - .32) / .25, 0, 1) : 1;
  ctx.save(); ctx.globalAlpha *= .85 * fade; softGlow(x, y - 9, 20, '#8fb4ff', .5); drawAnimal('wolf', x, y, 1.3, w.d < 0, w.t * 3, 'moon', true); ctx.restore();
}

/* ---------- fox: that was not the fox ---------- */
function trickPounce(p, pounce) {
  if (decoy) popDecoy(false); decoy = { x: p.x, y: p.y, w: p.w, h: p.h, d: p.dir, t: 0, on: p.onGround, vy: 0, level: G.level }; pounce(); burst(p.x + 7, p.y + 8, '#ff9a3d', 9, 60);
}
function popDecoy(hit) {
  const q = decoy; decoy = null; if (!q) return; const cx = q.x + q.w / 2, cy = q.y + q.h / 2; burst(cx, cy, '#ff9a3d', 18, 120); burst(cx, cy, '#fff0d0', 14, 80);
  if (!hit) return; Sound.play('break'); abilityFX('ring', cx, q.y + q.h - 2, 1, '#ffb45c');
  for (const e of G.enemies) if (e.hittable() && Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) < 52) e.takeHit('attack', Math.sign(e.x - q.x) || 1);
}
/* a foe that can see the decoy fights the decoy; one that cannot see a hiding lynx fights nobody */
function Enemy_update__fooled(previous, dt) {
  const p = G.player, q = decoy, hid = p && p.hide > .5 && !p.under;
  if (!p || this.state !== 'active' || !hid && (!q || Math.abs(q.x - this.x) > 170 || Math.abs(q.y - this.y) > 80)) return previous.call(this, dt);
  const keep = [p.x, p.y, p.vx, p.vy, p.stun, p.leapt, p.under];
  if (hid) { p.under = p.under || {}; previous.call(this, dt); }
  else { p.x = q.x; p.y = q.y; p.fooling = true; if (this.a.ai === 'walker' && this.onGround && !this.strike && Math.abs(q.x - this.x) > 12 && runway(this, Math.sign(q.x - this.x), 14)) this.dir = Math.sign(q.x - this.x); previous.call(this, dt); p.fooling = false; if (decoy && decoy.t > .25 && overlap(this, { x: q.x + 2, y: q.y, w: q.w - 4, h: q.h })) decoy.hit = true; }
  [p.x, p.y, p.vx, p.vy, p.stun, p.leapt, p.under] = keep;
}
function Player_hurt__fooled(previous, ...args) { if (this.fooling) { if (decoy) decoy.hit = true; return; } previous.apply(this, args); }

/* ---------- lynx: still, then gone, then there ---------- */
function hideTick(p, dt) {
  const calm = p.form === 'lynx' && p.onGround && !p.riding && !(p.stun > 0) && !p.oops && Math.abs(p.vx) < 9 && !(p.attackTime > 0) && !(p.attackCool > 0);
  p.still = calm ? (p.still || 0) + dt : 0; const want = p.form === 'lynx' && p.still > .55 ? 1 : 0; const was = p.hide || 0;
  p.hide = p.form === 'lynx' ? approach(was, want, dt * (want ? 4 : 2.6)) : 0; if (was <= .5 && p.hide > .5) { Sound.play('tick'); burst(p.x + p.w / 2, p.y + p.h, '#9fd08a', 6, 40); }
  if (p.ambush && (p.form !== 'lynx' || p.attackTime <= 0)) p.ambush = false;
}
function ambush(p, swipe) {
  if (!(p.hide > .25) || p.inWater || p.climbing) return swipe();
  p.hide = p.still = 0; p.ambush = true; p.vx = p.dir * 390; p.vy = Math.min(p.vy, -165); p.leapLock = .34; p.leapt = false; p.attackTime = .5; p.attackCool = .75; Sound.play('whoosh'); Sound.cry('lynx', .7, 1); shake(3);
  abilityFX('dash', p.x + p.w / 2, p.y + p.h * .55, p.dir, '#2fd6c3'); abilityFX('slash', p.x + p.w / 2, p.y + p.h * .5, p.dir, '#171126', 30);
}

/* ---------- polar bear: starts small ---------- */
function throwSnowball(p, swipe) {
  swipe(); if (snowballs.some(b => !b.done) || p.inWater) return;
  p.attackCool = .5; const x = p.x + p.w / 2 + p.dir * 12 - 6; if (boxHitsSolid(x, p.y + p.h - 12.5, 12, 12)) return;
  snowballs.push({ x, y: p.y + p.h - 12.5, w: 12, h: 12, vx: p.dir * 175, vy: 0, d: p.dir, t: 0, r: 7, spin: 0, held: [] }); Sound.play('thump');
}
function snowTick(b, dt) {
  if (b.done) return; b.t += dt; b.r = Math.min(19, 7 + b.t * 9); b.vy = Math.min(b.vy + GRAV * dt, 480); b.vx = b.d * (175 + b.t * 40); const box = { x: b.x + 6 - b.r, y: b.y + 12 - b.r * 2, w: b.r * 2, h: b.r * 2 };
  breakBlocks({ x: box.x - 3, y: box.y + 3, w: box.w + 6, h: box.h - 6 });
  moveBody(b, dt, false); b.spin += b.vx * dt / b.r;
  for (const e of G.enemies) if (!b.held.includes(e) && e !== G.friend && !e.dead && e.hittable() && overlap(box, e)) { e.takeHit('attack', b.d); if (e.state === 'dazed') { b.held.push(e); Sound.play('stomp'); } }
  b.held = b.held.filter(e => !e.dead && e.state === 'dazed'); b.held.forEach((e, i) => { const a = b.spin + i * 2.1; e.x = b.x + 6 - e.w / 2 + Math.cos(a) * b.r * .5; e.y = b.y + 12 - b.r - e.h / 2 + Math.sin(a) * b.r * .4; if (boxHitsSolid(e.x, e.y, e.w, e.h)) { e.x = b.x + 6 - e.w / 2; e.y = b.y + 12 - e.h - .5; } e.vx = e.vy = 0; e.daze = Math.max(e.daze, 4.5); });
  if (!bossFight()) for (const s of G.shots) if (!s.friendly && overlap(box, s)) { s.dead = true; burst(s.x, s.y, '#ffffff', 5, 60); }
  if (b.onGround && Math.random() < dt * 18) burst(b.x + 6 - b.d * b.r, b.y + 11, '#ffffff', 1, 40);
  const wet = tileAt(Math.floor((b.x + 6) / T), Math.floor((b.y + 9) / T)) === '~';
  if (tapBoss(G.player, box, b.r > 13 ? 'heavy' : 'melee') || b.hitWall || b.t > 2.6 || wet || b.y > (SURFACE + 1.5) * T) {
    b.done = true; const cx = b.x + 6, cy = b.y + 12 - b.r; shake(5); Sound.play('break'); burst(cx, cy, '#ffffff', 26, 170); burst(cx, cy, '#bfe6ff', 16, 120);
    b.held.forEach((e, i) => { e.vy = -120 - i * 25; e.vx = -b.d * 40; if (b.y > (SURFACE + 1) * T) e.checkFall(); });
  }
}
function drawSnowball(b) {
  if (b.done) return; const cx = b.x + 6, r = b.r, cy = b.y + 13 - r; disc(ctx, cx, cy, r + 1, r + 1, '#7fb0d8'); disc(ctx, cx, cy, r, r, '#dcefff'); disc(ctx, cx - r * .22, cy - r * .26, r * .68, r * .64, '#ffffff');
  for (let i = 0; i < 5; i++) { const a = b.spin + i * 1.3, q = r * (.35 + (i % 3) * .2); disc(ctx, cx + Math.cos(a) * q, cy + Math.sin(a) * q, r * .13, r * .1, '#a9cfee'); }
}

/* ---------- keeping time ---------- */
function Player_update__own(previous, dt) {
  const p = this; if (p !== G.player) return previous.call(p, dt);
  if (p.ball && (p.form !== 'armadillo' || p.oops)) p.ball = null; if (p.ball && p.stun > 0 && !p.ball.stuck) uncurl(p);
  const active = p.form === 'wolf' && p.packReady ? G.enemies.filter(e => e.hittable()) : null, hp = G.boss ? G.boss.hp : 0, fell = p.vy;
  const row = skimming(p), wasAir = !p.onGround; if (row && p.y + p.h <= row + 4) { p.y = Math.min(p.y, row - p.h - .02); p.onGround = true; p.vy = 0; }
  if (p.ball) ballMeetsBoss(p);
  previous.call(p, dt);
  const row2 = skimming(p); if (row2 && p.vy >= 0 && p.y + p.h > row2 - 2 && p.y + p.h < row2 + 11) { p.y = row2 - p.h - .02; p.vy = 0; p.onGround = true; p.sink = 0; p.sandHeld = 0; p.quicksandSinking = false; p.flaps = 0; p.dashReady = p.dashTime <= 0 || p.dashReady; if (Math.random() < dt * 40) burst(p.x + p.w / 2 - p.dir * 6, row2, tileAt(Math.floor((p.x + p.w / 2) / T), Math.floor(row2 / T)) === 'q' ? '#f0d490' : '#eafcff', 2, 90); }
  if (p.onGround || p.inWater) p.lifts = 0;
  if (p.ball) ballTick(p, dt, fell); if (p.blaze > 0) blazeTick(p, dt); hideTick(p, dt);
  if (active) { const got = active.find(e => e.state === 'dazed'); if (got) callPack(p, got); else if (G.boss && G.boss.hp < hp && !G.boss.gone && G.boss.state !== 'dazed') callPack(p, G.boss); else if (!(p.attackTime > 0)) p.packReady = false; }
}
function updatePlay__own(previous, dt) {
  previous(dt); if (G.screen !== 'play' || G.paused || G.cine) return;
  if (gusts.level !== G.level) { gusts = []; packs = []; snowballs = []; decoy = null; gusts.level = G.level; }
  for (const g of gusts) gustTick(g, dt); for (const w of packs) packTick(w, dt); for (const b of snowballs) snowTick(b, dt);
  const keep = gusts.level; gusts = gusts.filter(g => g.t < .5); gusts.level = keep; packs = packs.filter(w => w.t < .57); snowballs = snowballs.filter(b => !b.done);
  if (decoy) { const q = decoy; q.t += dt; for (const s of G.shots) if (!s.friendly && !s.dead && overlap(s, q)) { s.dead = true; q.hit = true; } if (!boxHitsSolid(q.x, q.y + 1, q.w, q.h)) { q.vy = Math.min(q.vy + GRAV * dt, 400); moveBody(q, dt, false); } if (q.hit || q.t > 3.4 || q.y > (SURFACE + 4) * T) popDecoy(!!q.hit); }
}
function drawEffects__own(previous) {
  if (decoy) { const q = decoy, late = q.t > 2.8 && Math.floor(q.t * 14) % 2; ctx.save(); ctx.globalAlpha *= late ? .4 : .88; drawAnimal('fox', q.x + q.w / 2, q.y + q.h + 1, 1.25, q.d < 0, q.t, 'orion', false); ctx.restore(); }
  previous(); for (const b of snowballs) drawSnowball(b); for (const g of gusts) drawGust(g); for (const w of packs) drawPackmate(w);
}
function Player_draw__own(previous) {
  if (this !== G.player || G.dying || this.oops) return previous.call(this);
  const cx = this.x + this.w / 2, by = this.y + this.h, blink = this.inv > 0 && !(this.starTime > 0) && Math.floor(this.t * 16) % 2;
  if (this.ball) { if (!blink) { if (!this.ball.stuck) { ctx.fillStyle = 'rgba(255,236,196,.45)'; for (let i = 0; i < 3; i++) ctx.fillRect(cx - this.dir * (14 + i * 9) - 5, by - 4 - i * 5, 10 - i * 2, 1.6); } drawArmaBall(cx, by + 1, 9, this.ball.spin); drawStar(cx, this.y - 13, 3.5, this.t, '#ffcf4d'); } return; }
  if (this.form === 'albatross' && !this.onGround && !this.inWater && this.morph <= 0) { if (!blink) { const since = G.time - (this.gustAt || -9), beat = since < .3 ? since / .3 * TAU : this.vy < -30 ? this.t * 15 : .5 + Math.sin(this.t * 2) * .16; drawSoaring(cx, by + 1, 1.25, this.dir, this.t, 'orion', beat, false); drawStar(cx, this.y - 14, 3.5, this.t, '#ffcf4d'); } return; }
  if (this.blaze > 0) { for (let i = 0; i < 6; i++) { const u = (G.time * 4 + i / 6) % 1; ctx.globalAlpha = .7 * (1 - u); ctx.fillStyle = i % 2 ? '#ffb02e' : '#fff0b0'; ctx.fillRect(Math.round(cx - this.dir * (12 + u * 40)) - 8, Math.round(by - 3 - i * 2.4), 16 * (1 - u * .5), 1.6); } ctx.globalAlpha = 1; softGlow(cx + this.dir * 8, by - 9, 20, '#ff9a2e', .45); }
  if (this.hide > .02) {                                   // low in the grass: only the eyes give it away
    const k = this.hide; ctx.save(); ctx.globalAlpha *= 1 - k * .62; ctx.translate(cx, by); ctx.scale(1 + k * .1, 1 - k * .24); ctx.translate(-cx, -by); previous.call(this); ctx.restore();
    const g = groundLook(Math.floor(cx / T)); for (let i = 0; i < 9; i++) { const x = cx - 15 + i * 3.8, h = (5 + (i * 7 % 5)) * k, w = Math.sin(G.time * 2 + i) * 1.2; poly(ctx, [[x - 1.6, by + 1], [x + 1.6, by + 1], [x + w, by + 1 - h]], i % 2 ? g.top : g.ground); }
    return;
  }
  previous.call(this);
}
function Enemy_draw__own(previous) {
  const s = this.strike, cx = this.x + this.w / 2, by = this.y + this.h;
  if (this.kind === 'armadillo' && (s && s.move === 'rush' && s.at === 'hit' || this.flung)) { drawArmaBall(cx, by + 1, 9, this.x / 7, 'evil'); return; }
  if (this.kind === 'albatross' && this.state === 'active') { drawSoaring(cx, by + 1, 1.2, this.dir, this.t, 'evil', s && s.at === 'warn' ? 1.6 : .4 + Math.sin(this.t * 5) * .9, false); if (s && s.at === 'warn') { ctx.fillStyle = '#ffe45c'; ctx.fillRect(cx - 1.5, this.y - 27, 3, 7); ctx.fillRect(cx - 1.5, this.y - 18, 3, 3); } return; }
  previous.call(this);
}
function Boss_draw__own(previous) {
  if (this.kind === 'armadillo' && this.state === 'slide' && !(this.wind > 0) && !this.gone) { softGlow(this.x + this.w / 2, this.y + this.h / 2, this.w, '#a24bff', .35); drawArmaBall(this.x + this.w / 2, this.y + this.h + 1, this.h * .5, this.x / (this.h * .5), 'evil'); return; }
  previous.call(this);
}
