/* =====================================================================
   RARE POWERS  -  each rare animal does something nobody else can.
   Stag: a spirit herd.  Rhino: a charge that does not stop.  Panther: a step
   through shadow.  Snow leopard: breath that builds.  Crocodile: the roll.
   ===================================================================== */
let shades = [], breaths = [];                             // panther after-images, clouds of frost
const strike1 = (e, dir, how = 'attack') => { e.toughness = 0; e.takeHit(how, dir); };      // a rare animal needs only one good hit

function strikeBoss(p, box) {
  const b = G.boss; if (!b || b.gone || !b.hittable() || !overlap(box, b) || b.heart && !stompOpen(b)) return false;
  b.takeHit(b.umbra ? 'heavy' : 'slam', p.form); return true;
}

function Player_attack__rare(previous) {
  if (!isRare(this.form)) return previous.call(this);
  if (this.stun > 0 || this.oops || this.under) return;
  if (this.form === 'rhino' && this.rush) { stopRush(this, false); return; }
  if (this.attackCool > 0 || this.dashTime > 0) { if (this.form === 'panther') Sound.play('deny'); return; }
  ({ stag: callHerd, rhino: startRush, panther: shadowStep, snowleopard: frostBreath, crocodile: deathRoll })[this.form](this);
}

function Player_update__rare(previous, dt) {
  const p = this;
  if (p.form !== 'rhino' || p.stun > 0 || p.oops || p.inWater || p.climbing) { if (p.rush) p.rush = null; }
  if (p.form !== 'crocodile' || p.stun > 0 || p.oops) p.roll = null;
  if (p.form === 'rhino') {
    if (p.wind === undefined) p.wind = RHINO_WIND;
    if (p.rush) { p.wind -= dt; if (p.wind <= 0) { p.wind = 0; p.winded = true; stopRush(p, false); floatText(p.x + p.w / 2, p.y - 26, 'Out of breath!', '#ffd08a'); } }
    else { p.wind = Math.min(RHINO_WIND, p.wind + dt * .9); if (p.winded && p.wind > RHINO_WIND * .4) p.winded = false; }
  } else { p.wind = undefined; p.winded = false; }
  if (p.rush) rushAhead(p, dt);
  previous.call(p, dt);
  if (p.rush) rushAfter(p, dt);
  if (p.roll) rollTick(p, dt);
}

/* ---------- stag: the herd comes when it is called ---------- */
class SpiritDeer {
  constructor(x, y, d, i, late = 0) { Object.assign(this, { x, y, d, w: 30, h: 20, dx: 0, dy: 0, t: -late, i, go: 0, seed: i * 1.7, spirit: true }); }
  get on() { return this.t > .1 && this.go < 470; }
  update(dt) {
    this.t += dt; this.dx = this.dy = 0; if (this.t < 0) return;
    const px = this.x, py = this.y, step = 235 * dt, nx = this.x + this.d * step, blocked = up => boxHitsSolid(nx + 3, this.y + 1 - up, this.w - 6, this.h - 3);
    if (blocked(0)) breakBlocks({ x: nx, y: this.y, w: this.w, h: this.h - 2 });
    if (!blocked(0)) { this.x = nx; this.go += step; }
    else if ([8, 16, 24, 32, 40].some(up => !blocked(up))) this.y -= 300 * dt;      // a step: it hops up
    else { this.go = 999; Sound.play('thump'); burst(this.x + 15, this.y + 8, '#ffe07a', 18, 130); if (G.player.riding === this) G.player.riding = null; return; }      // a wall is a wall, even for a spirit
    const feet = this.y + this.h, r0 = Math.floor((feet - 44) / T); let floor = null;      // the highest ground under any of its feet, or just ahead of them: a step is climbed once, not argued with
    for (const o of [2, 15, 28, 15 + this.d * 24]) { const tx = Math.floor((this.x + o) / T); for (let ty = Math.max(1, r0); ty <= r0 + 5 && ty < ROWS; ty++) { const c = tileAt(tx, ty); if ((isSolidTile(c) || ONEWAY[c] && ty * T >= feet - 6) && !isSolidTile(tileAt(tx, ty - 1))) { if (floor === null || ty * T < floor) floor = ty * T; break; } } }
    if (floor !== null && !blocked(0)) { const to = floor - this.h; this.y = approach(this.y, to, Math.max(90, Math.abs(to - this.y) * 13) * dt); }      // over the hills, and straight on across the gaps
    this.dx = this.x - px; this.dy = this.y - py;
    const p = G.player, box = { x: this.x, y: this.y - 8, w: 30, h: 28 };
    if (p.riding === this) { if (!this.on) p.riding = null; else { if (!boxHitsSolid(p.x + this.dx, p.y, p.w, p.h)) p.x += this.dx; p.y = this.y - p.h - .01; } }
    if (this.t < .05) return;
    for (const e of G.enemies) if (e.hittable() && overlap(box, e)) strike1(e, this.d);
    if (!this.herd.boss && strikeBoss(p, box)) this.herd.boss = true;
    breakBlocks(box);
    for (const s of G.shots) if (!s.friendly && !bossFight() && overlap(box, s)) { s.dead = true; burst(s.x, s.y, '#fff3b0', 6, 60); }
    if (Math.random() < dt * 9) burst(this.x + 13, this.y + this.h, choice(['#ffe45c', '#ff9ec4', '#bff59a']), 1, 26);
  }
  carry(p, prevBottom) { return this.on && Mover.prototype.carry.call(this, p, prevBottom); }
  draw() {
    if (this.t < 0) return; const a = clamp(Math.min((this.t + .02) * 6, (500 - this.go) / 60), 0, 1); if (a <= 0) return;
    const cx = this.x + 15, hop = Math.abs(Math.sin(this.t * 9 + this.seed)) * 3;
    ctx.save(); ctx.globalAlpha *= a; softGlow(cx, this.y + 8, 24, '#ffe07a', .4);
    for (let k = 1; k < 4; k++) { ctx.fillStyle = 'rgba(255,236,150,' + (.3 - k * .07) + ')'; ctx.fillRect(Math.round(cx - this.d * (12 + k * 8)) - 4, Math.round(this.y + 5 + k * 3 % 7), 8, 1.6); }
    ctx.globalAlpha *= .95; drawAnimal('stag', cx, this.y + this.h - hop + 1, 1.65, this.d < 0, this.t * 1.7 + this.seed, 'spirit', true); ctx.restore();
  }
}
function callHerd(p) {
  p.attackCool = 2.6; p.squash = .25; Sound.cry('stag', 1, 1); Sound.play('magic'); shake(5); rumble(.4, 260);
  const herd = {}, x0 = p.x + p.w / 2 - 15, y0 = p.y + p.h - 20; let room = 0; while (room < 240 && !boxHitsSolid(x0 + 3 - p.dir * (room + 6), y0 + 1, 24, 17)) room += 6;
  for (let i = 0; i < 6; i++) { const want = 26 + i * 42, back = Math.min(want, room), m = new SpiritDeer(x0 - p.dir * back, y0, p.dir, i, (want - back) / 235); m.herd = herd; G.movers.push(m); }      // with a wall behind you they come one after another
  abilityFX('ring', p.x + p.w / 2, p.y + p.h - 2, 1, '#ffe07a');
}

/* ---------- rhino: the charge ends when you say so, or when a wall does ---------- */
const RHINO_WIND = 2.2;                                    // seconds of charging in one breath
function startRush(p) {
  if (p.inWater || p.climbing) return;
  if (p.winded) { Sound.play('deny'); return; }
  p.rush = { t: 0, d: p.dir, fx: 0 }; p.attackCool = .18; Sound.cry('rhino', 1, 1); Sound.play('whoosh'); shake(3);
}
function stopRush(p, crashed) {
  p.rush = null; p.attackCool = crashed ? .7 : .3;
  if (!crashed) { burst(p.x + (p.dir > 0 ? p.w : 0), p.y + p.h, '#e8d2a8', 14, 90); return; }
  p.vx = -p.dir * 130; p.vy = -150; p.leapLock = .22; p.squash = .35; shake(9); rumble(.8, 200); Sound.play('slam'); burst(p.x + (p.dir > 0 ? p.w : 0), p.y + p.h / 2, '#fff0c8', 16, 150);
}
function rushAhead(p, dt) {                                // whatever is in front gives way before he gets there
  p.rush.t += dt; const box = { x: p.dir > 0 ? p.x : p.x - 14, y: p.y - 3, w: p.w + 14, h: p.h + 2 };
  breakBlocks(box);
  for (let tx = Math.floor(box.x / T); tx <= Math.floor((box.x + box.w) / T); tx++) for (let ty = Math.floor(box.y / T); ty <= Math.floor((p.y + p.h + 5) / T); ty++) if (tileAt(tx, ty) === '^') { setTile(tx, ty, ' '); burst(tx * T + 8, ty * T + 8, '#d8c59a', 7, 130); Sound.play('break'); }
  if (!bossFight()) for (const s of G.shots) if (!s.friendly && overlap(box, s)) { s.friendly = true; s.vx = p.dir * 320; s.vy = -90; burst(s.x, s.y, '#fff59a', 6, 80); }
  const b = G.boss; if (strikeBoss(p, box) || b && !b.gone && b.state !== 'dazed' && !b.under && overlap(box, b)) { p.inv = Math.max(p.inv, .5); stopRush(p, true); }
}
function rushAfter(p, dt) {
  if (p.hitWall) { stopRush(p, true); return; }
  p.rush.fx -= dt; if (p.onGround && p.rush.fx <= 0) { p.rush.fx = .09; const c = groundLook(Math.floor((p.x + p.w / 2) / T)); burst(p.x + (p.dir > 0 ? 0 : p.w), p.y + p.h - 1, c.ground, 3, 80); burst(p.x + (p.dir > 0 ? 0 : p.w), p.y + p.h - 2, '#f0dcb0', 2, 60); if (Math.random() < .5) Sound.play('thump'); shake(1.6); }
}

/* ---------- panther: gone, and then behind you ---------- */
const clearLine = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7); for (let i = 1; i < n; i++) if (isSolidTile(tileAt(Math.floor(lerp(x0, x1, i / n) / T), Math.floor(lerp(y0, y1, i / n) / T)))) return false; return true; };
function leaveShades(kind, x0, y0, x1, y1, dir) { const n = clamp(Math.round(Math.hypot(x1 - x0, y1 - y0) / 16), 2, 9); for (let i = 0; i <= n; i++) shades.push({ kind, x: lerp(x0, x1, i / n), y: lerp(y0, y1, i / n), dir, t: -i * .018 }); if (shades.length > 60) shades.splice(0, shades.length - 60); }
function shadowStep(p) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, b = G.boss, foes = G.enemies.filter(e => e.hittable()); if (b && !b.gone && b.hittable()) foes.push(b);
  let best = null, score = 195;
  for (const e of foes) { const ex = e.x + e.w / 2, ey = e.y + e.h / 2, d = Math.hypot(ex - cx, ey - cy) - (e === b ? b.w / 2 : 0) + ((ex - cx) * p.dir < -6 ? 30 : 0); if (d < score && clearLine(cx, cy, ex, ey)) { score = d; best = e; } }
  const from = [cx, p.y + p.h];
  if (best) {
    const ex = best.x + best.w / 2, side = Math.sign(ex - cx) || p.dir, foot = best.y + best.h;
    const spots = [side, -side].map(d => [ex + d * (best.w / 2 + p.w / 2 + 2) - p.w / 2, foot - p.h - .5, -d]), firm = ([x, y]) => { const c = tileAt(Math.floor((x + p.w / 2) / T), Math.floor((y + p.h + 4) / T)); return isSolidTile(c) || ONEWAY[c]; };
    const free = spots.filter(([x, y]) => !boxHitsSolid(x, y, p.w, p.h)), to = free.find(firm) || free[0] || [ex - p.w / 2, best.y - p.h - 2, p.dir];
    p.x = to[0]; p.y = to[1]; p.dir = to[2]; p.vx = p.dir * 40; p.vy = -265; p.springing = true; p.riding = null; p.onGround = false; p.dashReady = true; p.attackCool = best === b ? 1.5 : .55;
    if (best === b) { if (!(b.heart && !stompOpen(b))) b.takeHit(b.umbra ? 'heavy' : 'slam', p.form); p.inv = Math.max(p.inv, .3); } else strike1(best, p.dir);
    crossCut(ex, best.y + best.h / 2); Sound.play('slash');
  } else {                                                 // nobody near: a long step forward, once until you land
    if (!p.dashReady) { Sound.play('deny'); return; }
    let d = 0; while (d < 104 && !boxHitsSolid(p.x + p.dir * (d + 4), p.y - 1, p.w, p.h)) d += 4;
    p.x += p.dir * d; p.dashReady = false; p.vy = Math.min(p.vy, -70); p.vx = p.dir * 170; p.attackCool = 1.1;
  }
  leaveShades('panther', from[0], from[1], p.x + p.w / 2, p.y + p.h, p.dir); Sound.play('whoosh'); burst(from[0], from[1] - 10, '#6a4fc0', 14, 90); burst(p.x + p.w / 2, p.y + 8, '#a88bff', 10, 90);
}
function crossCut(x, y) { shades.push({ cut: true, x, y, t: 0 }); }
function behindYou(e, p) { const px = p.x + p.w / 2, d = Math.sign(px - e.x - e.w / 2) || 1, x = px + d * 24 - e.w / 2, y = p.y + p.h - e.h - .5, c = tileAt(Math.floor((x + e.w / 2) / T), Math.floor((y + e.h + 4) / T)); return p.onGround && !boxHitsSolid(x, y, e.w, e.h) && (isSolidTile(c) || ONEWAY[c]) ? [x, y, -d] : null; }
function wildBlink(e, p, s) {                              // you hear it first: then it is on your other side, and only then it strikes
  const to = behindYou(e, p); if (!to) { s.t = 0; return; }
  leaveShades(e.kind, e.x + e.w / 2, e.y + e.h, to[0] + e.w / 2, to[1] + e.h, to[2]); [e.x, e.y, e.dir] = to; e.vx = 0; Sound.play('whoosh'); burst(e.x + e.w / 2, e.y + 6, '#a24bff', 10, 80);
}

/* ---------- snow leopard: what it breathes on turns to ice ---------- */
class FrostStep {
  constructor(x, y, k) { Object.assign(this, { x, y, w: 16, h: 6, dx: 0, dy: 0, t: -k * .035, k, frost: true }); }
  get on() { return this.t > 0 && this.t < 5.5; }
  update(dt) { const was = this.t; this.t += dt; if (was <= 0 && this.t > 0) burst(this.x + 8, this.y + 2, '#e8fbff', 4, 50); if (was < 5.5 && this.t >= 5.5) { burst(this.x + 8, this.y + 3, '#cfeeff', 7, 70); if (G.player.riding === this) G.player.riding = null; } }
  carry(p, prevBottom) { return this.on && Mover.prototype.carry.call(this, p, prevBottom); }
  draw() {
    if (!this.on) return; const k = easeOut(clamp(this.t / .16, 0, 1)), old = this.t > 4.2, x = Math.round(this.x + (old ? Math.sin(this.t * 60 + this.k) * .7 : 0)), y = Math.round(this.y), h = 6 * k, drop = (5 + hash2(this.k, 3) * 9) * k;
    poly(ctx, [[x + 3, y + h - 1], [x + 12, y + h - 1], [x + 7 + hash2(3, this.k) * 3, y + h + drop]], '#7fbfe6'); poly(ctx, [[x + 4, y + h - 1], [x + 7, y + h - 1], [x + 7, y + h + drop * .7]], '#c9ecff');
    ctx.fillStyle = '#5aa3d6'; ctx.fillRect(x, y, 16, h); ctx.fillStyle = '#a9dcf8'; ctx.fillRect(x, y, 16, h * .62); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 16, 1.6);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x + 3 + this.k % 3 * 3, y + 2.4, 4, 1);
    if (old) { ctx.strokeStyle = '#3f7fb0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 5, y); ctx.lineTo(x + 8, y + 3); ctx.lineTo(x + 6, y + 6); ctx.moveTo(x + 8, y + 3); ctx.lineTo(x + 13, y + 5); ctx.stroke(); }
  }
}
function breathe(o, reach) { breaths.push({ o, reach, t: 0, seed: Math.random() * 99, kind: o.kind || o.form }); }
function frostBreath(p) {
  const cx = p.x + p.w / 2, d = p.dir, R = 150, box = { x: d > 0 ? cx - 4 : cx - R + 4, y: p.y - 26, w: R, h: p.h + 40 };
  p.attackCool = .75; breathe(p, R); Sound.play('whoosh'); Sound.cry('snowleopard', .6, 1.1);
  for (const e of G.enemies) if (e.hittable() && overlap(box, e)) { strike1(e, d); e.vx = 0; e.vy = 0; e.frozen = true; e.daze += 3; }
  if (!bossFight()) for (const s of G.shots) if (!s.friendly && overlap(box, s)) { s.dead = true; burst(s.x, s.y, '#dff4ff', 8, 70); }
  strikeBoss(p, box); breakBlocks({ x: box.x, y: p.y - 2, w: R * .7, h: p.h });
  if (p.inWater) return;
  const foot = p.onGround ? Math.round((p.y + p.h) / T) * T : Math.round(p.y + p.h + 3); let n = 0;
  for (let k = p.onGround ? 0 : -1; k < 11; k++) {          // ice only where there is nothing else to stand on
    const x = Math.floor((cx + d * (k * T + 4)) / T) * T, tx = x / T; let y = foot, r = Math.floor((foot + 1) / T);
    if (tileAt(tx, r - 1) === '^') { y = (r - 1) * T; r--; } else if (tileAt(tx, r) === '~') { while (r > 1 && tileAt(tx, r - 1) === '~') r--; y = r * T; }
    const c = tileAt(tx, r); if (isSolidTile(c) || ONEWAY[c] || isSolidTile(tileAt(tx, r - 1))) { if (isSolidTile(tileAt(tx, r - 1))) break; continue; }
    if (G.movers.some(m => m.frost && m.on && m.x === x && Math.abs(m.y - y) < 5 && (m.t = Math.min(m.t, .3), true))) continue;
    G.movers.push(new FrostStep(x, y, n++));
  }
  if (!p.onGround && n) p.vy = Math.min(p.vy, 20);
  const ice = G.movers.filter(m => m.frost); if (ice.length > 24) for (const m of ice.slice(0, ice.length - 24)) m.t = Math.max(m.t, 5.2);
}
function drawBreath(b) {
  const o = b.o, d = o.dir, x0 = o.x + o.w / 2 + d * 9, y0 = o.y + o.h * .35, q = b.t / .55, reach = b.reach;
  softGlow(x0 + d * reach * .45, y0, reach * .55, '#a8dcff', .3 * (1 - q));
  for (let i = 0; i < 34; i++) { const s = hash2(i, b.seed), k = clamp(q * 1.7 - s * .5, 0, 1); if (k <= 0 || k >= 1) continue; const x = x0 + d * easeOut(k) * reach, y = y0 + (hash2(b.seed, i) - .5) * (8 + k * 46), r = (3 + k * 8) * (1 - k * .45); disc(ctx, x, y, r, r * .8, i % 3 ? 'rgba(205,238,255,' + (.55 * (1 - k)) + ')' : 'rgba(255,255,255,' + (.75 * (1 - k)) + ')'); }
  for (let i = 0; i < 12; i++) { const k = clamp(q * 1.9 - hash2(i, 7) * .5, 0, 1); if (k <= 0 || k >= 1) continue; const x = x0 + d * easeOut(k) * reach, y = y0 + (hash2(i, b.seed + 3) - .5) * (6 + k * 40); i % 2 ? shard(x, y, 2.6 + hash2(i, 5) * 2, i + q * 6, '#e8fbff') : fourPoint(x, y, 3 * (1 - k) + 1, '#ffffff'); }
}
function drawFrozen(e) {
  const x = Math.round(e.x + e.w / 2 - 13), h = 25, y = Math.round(e.y + e.h - h + 1), late = e.daze < 1.5;
  poly(ctx, [[x + 2, y + 3], [x + 7, y], [x + 21, y + 1], [x + 26, y + 6], [x + 26, y + h], [x, y + h], [x, y + 8]], 'rgba(150,214,250,.5)'); ctx.strokeStyle = '#eafaff'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x + 4, y + 5, 2, 9); ctx.fillRect(x + 7, y + 4, 2, 4); ctx.fillStyle = 'rgba(70,140,200,.45)'; ctx.fillRect(x + 22, y + 9, 3, h - 11);
  if (late) { ctx.strokeStyle = '#3f7fb0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 14, y + 1); ctx.lineTo(x + 11, y + 9); ctx.lineTo(x + 16, y + 14); ctx.lineTo(x + 12, y + h); ctx.stroke(); }
}

/* ---------- crocodile: seize, spin, throw ---------- */
const biteable = e => !e.dead && !e.flung && e !== G.friend && (e.hittable() || e.state === 'dazed');
function seize(p, e) {                                     // nothing it touches is left behind: every one ends up in its jaws
  const r = p.roll; if (r.foes.includes(e)) return;
  r.foes.push(e); if (e.hittable()) strike1(e, p.dir); e.toughness = 0; e.frozen = false; G.hitStop = Math.max(G.hitStop || 0, .05); Sound.play('stomp'); shake(3);
}
function deathRoll(p) {
  const cx = p.x + p.w / 2, box = { x: p.dir > 0 ? cx - 6 : cx - 54, y: p.y - 12, w: 60, h: p.h + 18 };
  p.roll = { t: 0, foes: [] }; p.dashTime = p.inWater ? .7 : .52; p.attackCool = .95; Sound.cry('crocodile', .8, 1); Sound.play('whoosh'); shake(4);
  for (const e of G.enemies) if (biteable(e) && overlap(box, e)) seize(p, e);
}
function rollTick(p, dt) {
  const r = p.roll, mouth = [p.x + p.w / 2 + p.dir * 21, p.y + p.h - 10], col = p.inWater ? '#d8f6ff' : groundLook(Math.floor((p.x + p.w / 2) / T)).top; r.t += dt;
  if (Math.random() < dt * 40) burst(p.x + p.w / 2 - p.dir * 8, p.y + p.h - 3, col, 2, 90);
  const grab = { x: p.dir > 0 ? p.x - 4 : p.x - 24, y: p.y - 12, w: p.w + 28, h: p.h + 18 };
  if (p.dashTime > 0) for (const e of G.enemies) if (biteable(e) && overlap(grab, e)) seize(p, e);
  r.foes = r.foes.filter(f => !f.dead);
  r.foes.forEach((f, i) => {
    const a = r.t * 26 + i * 1.9; f.x = mouth[0] - f.w / 2 + p.dir * (3 + i * 4); f.y = mouth[1] - f.h / 2 + Math.sin(a) * 8; f.vx = f.vy = 0; f.daze = Math.max(f.daze, 5);
    if (boxHitsSolid(f.x, f.y, f.w, f.h)) { f.x = p.x; f.y = p.y + p.h - f.h - 1; }
  });
  if (p.dashTime > 0) return;
  p.roll = null; if (!r.foes.length) return;
  r.foes.forEach((f, i) => { f.flung = { d: p.dir, t: 0, v: 330 - i * 55 }; f.vx = p.dir * f.flung.v; f.vy = -190 - i * 26; f.onGround = false; });
  Sound.play('whoosh'); burst(mouth[0], mouth[1], '#fff3b0', 10, 110);
}
/* the croc turns over along its own length: back, side, belly, side */
function drawRolling(p) {
  const r = p.roll, cx = p.x + p.w / 2, by = p.y + p.h + 1, d = p.dir, a = r.t * 26, c = Math.cos(a), sy = (c < 0 ? -1 : 1) * Math.max(.62, Math.abs(c)), wet = p.inWater, tone = wet ? ['#eafcff', '#8fdcf5', '#4fb4e0'] : (g => ['#fff0cc', g.top, g.ground])(groundLook(Math.floor(cx / T)));
  const ring = front => { for (let i = 0; i < 4; i++) { const x = cx + d * (18 - i * 12), w = 3.4 + i * .7, u = a * 1.1 + i * .9; ctx.strokeStyle = tone[i % 3]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(x, by - 11, w, 14 - i, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); ctx.globalAlpha = .45 + .4 * Math.abs(Math.sin(u)); ctx.stroke(); ctx.globalAlpha = 1; } };
  ctx.save(); ring(false); ctx.translate(cx, by - 11); ctx.scale(1.12, sy); drawAnimal('crocodile', 0, 13, 1.6, d < 0, p.t * 3, 'orion', true); ctx.restore();
  ctx.save(); ring(true); for (let i = 0; i < 7; i++) { const k = (r.t * 3.2 + i / 7) % 1, x = cx - d * (8 + k * 30), y = by - 11 + Math.sin(a + i * 2) * (6 + k * 9); disc(ctx, x, y, 2.6 * (1 - k) + .6, 2 * (1 - k) + .6, tone[i % 3]); } ctx.restore();
}

/* ---------- drawing and keeping time ---------- */
function Player_draw__rare(previous) {
  if (this !== G.player || !isRare(this.form)) return previous.call(this);
  if (this.roll && !G.dying && !this.oops) { drawRolling(this); return; }
  if (!this.rush || G.dying || this.oops) return previous.call(this);
  const cx = this.x + this.w / 2, by = this.y + this.h, k = Math.min(1, this.rush.t * 2), d = this.dir;
  for (let i = 0; i < 5; i++) { const u = (G.time * 3 + i / 5) % 1; ctx.fillStyle = 'rgba(255,240,205,' + (.5 * (1 - u) * k) + ')'; ctx.fillRect(Math.round(cx - d * (14 + u * 34)) - 8, Math.round(by - 4 - i * 4.4), 16 * (1 - u * .5), 1.6); }
  ctx.save(); ctx.translate(cx, by); ctx.rotate(d * .09 * k); ctx.scale(1.12, .96 + Math.sin(G.time * 34) * .03); ctx.translate(-cx, -by); previous.call(this); ctx.restore();
  const hx = cx + d * 21; softGlow(hx, by - 12, 18, '#ffd48a', .5 * k); ctx.lineWidth = 2.6; for (const [r, c, a] of [[17, '#ffb455', .75], [13, '#fff3d0', .95]]) { ctx.strokeStyle = c; ctx.globalAlpha = a * k; ctx.beginPath(); ctx.arc(cx + d * 7, by - 11, r, d > 0 ? -1.05 : Math.PI - 1.05, d > 0 ? 1.05 : Math.PI + 1.05); ctx.stroke(); } ctx.globalAlpha = 1;
}
function drawEffects__rare(previous) {
  previous();
  for (const e of G.enemies) if (e.frozen && !e.dead && e.state === 'dazed') drawFrozen(e);
  for (const s of shades) {
    if (s.t < 0) continue;
    if (s.cut) { const q = s.t / .28, r = 20 * easeOut(clamp(q * 2, 0, 1)); ctx.save(); ctx.globalAlpha *= 1 - q; ctx.lineCap = 'round'; for (const d of [-1, 1]) for (const [w, c] of [[5, '#7a4fe0'], [2, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(s.x - r * d, s.y - r); ctx.lineTo(s.x + r * d, s.y + r); ctx.stroke(); } ctx.restore(); continue; }
    ctx.save(); ctx.globalAlpha *= .55 * (1 - s.t / .32); drawAnimal(s.kind, s.x, s.y + 1, 1.25, s.dir < 0, 0, 'shade', true); ctx.restore();
  }
  for (const b of breaths) if (!b.o.dead) drawBreath(b);
}
function updatePlay__rarePowers(previous, dt) {
  previous(dt); if (G.screen !== 'play' || G.paused) return;
  for (const s of shades) s.t += dt; shades = shades.filter(s => s.t < (s.cut ? .28 : .32)); for (const b of breaths) b.t += dt; breaths = breaths.filter(b => b.t < .55);
  G.movers = G.movers.filter(m => !(m.frost && m.t > 5.6) && !(m.spirit && m.go > 500));
  if (G.player.riding && !G.movers.includes(G.player.riding) && (G.player.riding.frost || G.player.riding.spirit)) G.player.riding = null;
  for (const e of G.enemies) {
    if (e.frozen && e.state !== 'dazed') { e.frozen = false; burst(e.x + e.w / 2, e.y + 4, '#dff4ff', 12, 90); }
    const f = e.flung; if (!f) continue; f.t += dt;
    if (e.state !== 'dazed' || e.dead || f.t > 1.2 || f.t > .1 && (e.onGround || e.hitWall)) { e.flung = null; e.vx *= .35; if (!e.dead && e.state === 'dazed') { shake(3); Sound.play('thump'); burst(e.x + e.w / 2, e.y + e.h, '#f0dcb0', 10, 90); } continue; }
    e.vx = f.d * (f.v || 330); const box = { x: e.x - 5, y: e.y - 5, w: e.w + 10, h: e.h + 10 };
    for (const o of G.enemies) if (o !== e && o.hittable() && overlap(box, o)) strike1(o, f.d);
    if (!f.boss && (f.soft ? tapBoss(G.player, box) : strikeBoss(G.player, box))) f.boss = true; if (!f.soft) breakBlocks(box);
  }
}
