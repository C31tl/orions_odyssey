/* =====================================================================
   67  THE ARENA  -  how a boss fight opens, how it is framed, and what the
   bosses do that makes each fight its own.
   ===================================================================== */

/* ---------- the opening shot: nothing on screen but the boss and the place it stands in ---------- */
const introCard = () => SD && SD.boss === G.boss && G.boss && !G.boss.gone ? SD.card : null;
const arenaShot = () => G.screen === 'play' && !G.cine && !G.paused && !G.confirmLeave && !!(introCard() || G.phaseCard && G.umbraFight || G.ending && G.purify && G.umbraFight);
const fightOn = () => !!(G.boss && (G.boss.umbra || G.tutorial || SD && SD.boss === G.boss && SD.seen && !SD.card));

function drawArenaShot() {
  pixelText = pixelText ? [] : null; if (pixelText) pixelate();                // signs and prompts in the level are not part of the picture
  const c = introCard(); if (!c) { drawHUD__finale(() => {}); return; }
  const boss = G.boss, k = clamp(Math.min(c.t * 3.4, (c.dur - c.t) * 4), 0, 1), e = k * k * (3 - 2 * k), top = 26 * e, low = 46 * e, slide = 1 - easeOut(clamp((c.t - .3) * 2.4, 0, 1));
  if (TW.kind === 'dark') { boss.lit = Math.max(boss.lit || 0, clamp(c.t / .7, 0, 1)); drawDarkness(.82); }      // the room lights up around it, and stays lit
  ctx.fillStyle = '#05020c'; ctx.fillRect(-OX, -OY, VW, OY + top); ctx.fillRect(-OX, H - low, VW, low + OY + 2);
  ctx.save(); ctx.globalAlpha = clamp((c.t - .3) * 3, 0, 1) * e; const y = H - low;
  text(boss.king ? 'THE KING AWAITS' : 'GUARDIAN OF ' + G.biome.levels[G.levelIndex].toUpperCase(), 24 - slide * 60, y + 6, 7, '#bfa8ea'); text(boss.name.toUpperCase(), 24 - slide * 60, y + 16, 17, '#ffcf4d');
  text(boss.king ? KING_MOVES[boss.kind].title : GUARD_CARDS[G.biomeIndex][G.levelIndex], W - 24 + slide * 60, y + 19, 8.5, '#ffffff', 'right'); ctx.restore();
}

/* ---------- the camera: close on the boss for its entrance, then back until both of you are in view ---------- */

function updatePlay__arena(previous, dt) {
  const boss = G.boss, on = fightOn() && boss && !boss.gone && !boss.umbra && !G.tutorial;
  camZoom = approach(camZoom, on ? FIGHT_ZOOM : twistNow('close') ? 1.75 : ZOOM, dt * .7); const was = G.cam.x; previous(dt); if (!on || G.boss !== boss || G.screen !== 'play' || G.cine || G.dying) return;
  const p = G.player, view = VW / camZoom, a = Math.max(0, arenaStart() - 24), b = G.level.w * T, both = lerp(p.x + p.w / 2, boss.x + boss.w / 2, .42), seen = clamp(both - view / 2, boss.x + boss.w + 14 - view, boss.x - 14), goal = clamp(clamp(seen, p.x + p.w + 36 - view, p.x - 36), Math.min(a, b - view), b - view);
  if (p.x < a) return; G.cam.x = lerp(was, goal, 1 - Math.pow(.012, dt)); if (SD && SD.marks) { for (const m of SD.marks) m.t += dt; SD.marks = SD.marks.filter(m => m.t < 1.5); }
}
const FIGHT_ZOOM = 1;

/* ---------- before the fight it only stands there ---------- */
const isFlyer = b => !b.umbra && !b.king && ANIMALS[b.kind] && ANIMALS[b.kind].ai === 'flyer';
function Boss_update__arena(previous, dt) {
  if (!G.tutorial && !fightOn()) { this.t += dt; this.vx = 0; this.state = 'idle'; this.timer = 1.1; this.open = 0; this.dizzy = 0; this.vy = Math.min(this.vy + GRAV * dt, 600); moveBody(this, dt, true); this.lastSafeX = this.x; this.lastSafeY = this.y; this.dir = G.player.x < this.x ? -1 : 1; return; }
  if (this.trail) this.trail = this.trail.filter(q => this.t - q.t < .22);
  if (this.swoop && this.state !== 'slide') this.swoop = null;                 // knocked out of the air: it falls from where it is
  if (this.state === 'slide' && isFlyer(this)) { this.t += dt; this.inv -= dt; this.open = 0; this.dizzy = 0; this.swoopOn(dt); this.tickWaves(G.player, dt); return; }
  const fall = !this.onGround && this.vy, was = this.state; previous.call(this, dt); const floor = SURFACE * T;
  if (fall > 190 && this.onGround && was !== 'dazed') { const S = showdown(); (S.marks = S.marks || []).push({ x: this.x + this.w / 2, w: this.w, t: 0 }); burst(this.x + 4, floor - 3, G.biome.ground, 12, 130); burst(this.x + this.w - 4, floor - 3, G.biome.ground, 12, 130); }
  if (['charge', 'slide', 'leap'].includes(this.state) && Math.hypot(this.vx, this.vy) > 90) { const q = this.trail = this.trail || []; if (!q.length || this.t - q[q.length - 1].t > .05) q.push({ x: this.x + this.w / 2, y: this.y + this.h + 2, t: this.t, dir: this.dir }); }
  if (this.trail) this.trail = this.trail.filter(q => this.t - q.t < .22);
  /* a falling rock does not care whose head it lands on */
  if (this.state === 'rain' || this.state === 'idle') for (const s of G.shots) if (!s.friendly && !s.dead && s.aimed && s.vy > 60 && overlap(s, this) && this.hp > 0) {
    s.dead = true; burst(s.x, s.y, '#d8d2c8', 22, 170); Sound.play('slam'); shake(9); G.hitStop = .1; this.rest(3); this.dizzy = this.timer - .42; floatText(this.x + this.w / 2, this.y - 24, 'Bonk!', '#ffe45c'); break;
  }
}

/* ---------- birds fight from the air: up, across, and down on the mark ---------- */
Boss.prototype.swoopOn = function (dt) {
  const p = G.player, floor = SURFACE * T - this.h, x0 = (G.level.w - 30) * T, x1 = (G.level.w - 3) * T - this.w, rage = this.hp < this.maxHp / 2, high = floor - 104; let s = this.swoop;
  if (!s) s = this.swoop = { at: 'rise', t: 0, left: rage ? 3 : 2 };
  s.t += dt; this.onGround = false; this.vy = 0; this.vx = 12 * this.dir;
  if (s.at === 'rise') {
    this.y = approach(this.y, high + Math.sin(this.t * 5) * 4, 300 * dt); this.dir = p.x < this.x ? -1 : 1; if (s.t < (s.first ? .35 : .75)) return;
    s.first = true; s.at = 'aim'; s.t = 0; s.from = this.x; s.aim = clamp(p.x + p.w / 2 - this.w / 2, x0 + 30, x1 - 30); s.to = s.aim > this.x ? Math.min(x1, s.aim + 190) : Math.max(x0, s.aim - 190); if (Math.abs(s.aim - this.x) < 46) { const d = this.x > (x0 + x1) / 2 ? -1 : 1; s.to = d < 0 ? x0 + 20 : x1 - 20; s.aim = this.x + d * 60; } Sound.play('warn'); return;
  }
  if (s.at === 'aim') { this.dir = s.to > this.x ? 1 : -1; this.y = high + Math.sin(this.t * 40) * 1.5; if (s.t < (rage ? .42 : .55)) return; s.at = 'dive'; s.t = 0; s.dur = rage ? .95 : 1.15; Sound.play('flap'); Sound.cry(this.kind, .7, 1.1); return; }
  if (s.at === 'land') {                                                         // round it comes, down on a long curve, and settles
    const u = clamp(s.t / s.dur, 0, 1), a = u * u * u - 2 * u * u + u, e = u * u * (3 - 2 * u); this.x = lerp(s.from, s.to, e) + a * s.v[0] * s.dur; this.y = Math.min(s.down, lerp(s.high, s.down, e) + a * s.v[1] * s.dur); this.vx = 60 * this.dir;
    if (u > .3) this.dir = s.to < s.from ? -1 : 1; if (u > .86 && Math.random() < .5) burst(this.x + this.w / 2, s.down + this.h - 2, G.biome.ground, 1, 50); if (u < 1) return;
    this.x = s.to; this.y = s.down; this.vx = this.vy = 0; this.onGround = true; this.lastSafeX = this.x; this.lastSafeY = this.y; this.landedAt = this.t; Sound.play('thump'); burst(this.x + 4, s.down + this.h - 2, G.biome.ground, 4, 60); burst(this.x + this.w - 4, s.down + this.h - 2, G.biome.ground, 4, 60); this.rest(2.4); return;      // it has to come down some time
  }
  const u = clamp(s.t / s.dur, 0, 1), px = this.x, py = this.y; [this.x, this.y] = swoopAt(s, u, floor, high); this.vx = (s.to - s.from) * .9;
  const q = this.trail = this.trail || []; if (!q.length || this.t - q[q.length - 1].t > .05) q.push({ x: this.x + this.w / 2, y: this.y + this.h, t: this.t, dir: this.dir }); this.trail = q.filter(v => this.t - v.t < .22);
  if (this.y > floor - 5 && Math.random() < .6) burst(this.x + this.w / 2, floor + this.h - 3, G.biome.ground, 2, 80);
  if (u < 1) return; if (--s.left > 0) { s.at = 'rise'; s.t = 0; return; }
  s.at = 'land'; s.t = 0; s.from = this.x; s.high = this.y; s.v = [clamp((this.x - px) / dt, -190, 190), clamp((this.y - py) / dt, -110, 0)]; this.trail = null;
  const inward = this.x > (x0 + x1) / 2 ? -1 : 1, q0 = [70, 100, 130, 50, 160, 200, 240].map(d => { const x = clamp(this.x + inward * d, x0, x1); return [x, landingFor(this, x)]; }).filter(q => q[1] !== null), clear = q0.find(q => Math.abs(q[0] + this.w / 2 - p.x - p.w / 2) > this.w / 2 + 34) || q0[0] || [this.lastSafeX, this.lastSafeY];
  s.to = clear[0]; s.down = clear[1]; s.dur = clamp((s.down - s.high) / 95, .7, 1.3);
};
/* how high it stands there, with ground under both feet and room for the rest of it; null over a gap */
function landingFor(b, x) {
  const solid = (tx, ty) => isSolidTile(tileAt(tx, ty)), l = Math.floor((x + 4) / T), r = Math.floor((x + b.w - 4) / T); for (let ty = SURFACE - 4; ty <= SURFACE; ty++) { const under = []; for (let tx = l; tx <= r; tx++) under.push(solid(tx, ty)); if (under.every(Boolean)) return ty * T - b.h - .01; if (under.some(Boolean)) return null; } return null;
}
/* the swoop itself, u from 0 to 1: down to the mark and up the other side in one curve, never faster up than down however little room is left */
function swoopAt(s, u, floor, high) {
  const d1 = s.aim - s.from, d2 = s.to - s.aim, m = clamp(Math.abs(d1) / Math.max(1, Math.abs(d1) + Math.abs(d2)), .42, .58), v1 = d1 / m, v2 = d2 / (1 - m), vm = (v1 + v2) / 2, first = u < m, k = first ? u / m : (u - m) / (1 - m), L = first ? m : 1 - m, [a, b, va, vb] = first ? [s.from, s.aim, v1, vm] : [s.aim, s.to, vm, v2], q = k * k, c = q * k;
  const x = (2 * c - 3 * q + 1) * a + (c - 2 * q + k) * va * L + (3 * q - 2 * c) * b + (c - q) * vb * L, h = first ? 1 - k : k; return [x, floor - (floor - high) * h * h * (first ? 1 : 1.5 - h * .5)];
}

/* ---------- hurt badly enough, a boss links two attacks before it stops for breath ---------- */
function Boss_rest__arena(previous, time) {
  this.swoop = null; this.trail = null;
  if (SD && SD.boss === this && (SD.rage || guardRank(this) > .4 && (this.turns = (this.turns || 0) + 1) % 3 === 0) && time > 1 && time < 2.5 && !this.linked && (this.king || guarding(this)) && !Save.settings.easy) { this.linked = true; previous.call(this, .55); this.open = 0; return; }
  const twice = this.linked; this.linked = false; previous.call(this, twice ? time + .5 : time);
}

function Boss_draw__arena(previous) {
  if (!this.gone && this.trail && !Pace.lite && !isFlyer(this)) for (const q of this.trail) { ctx.save(); ctx.globalAlpha *= .3 * (1 - (this.t - q.t) / .22); drawBeast(this.kind, q.x, q.y, q.dir < 0, this.t, 'free', true, this.king, 1, 1); ctx.restore(); }
  ALOFT = !this.onGround && isFlyer(this) && this.state !== 'dazed'; const g = this.t - (this.landedAt === undefined ? -9 : this.landedAt), sink = g < .3 && this.onGround ? Math.sin(g / .3 * Math.PI) * .1 : 0; if (sink) { const cx = this.x + this.w / 2, by = this.y + this.h; ctx.save(); ctx.translate(cx, by); ctx.scale(1 + sink * .7, 1 - sink); ctx.translate(-cx, -by); } previous.call(this); if (sink) ctx.restore(); ALOFT = false;
}

function drawEffects__arena(previous) {
  const S = SD, boss = G.boss, floor = SURFACE * T;
  if (S && S.boss === boss && S.marks) for (const m of S.marks) {                 // the ground splits where it lands
    const k = clamp(m.t / .12, 0, 1), a = 1 - clamp((m.t - .7) / .8, 0, 1), dark = shadeHex(G.biome.ground, -52); ctx.save(); ctx.globalAlpha *= a;
    for (const d of [-1, 1]) { ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(m.x + d * 4, floor + 1); for (let i = 1; i < 6; i++) ctx.lineTo(m.x + d * (4 + i * m.w * .22 * k), floor + 2 + (i % 2) * 4 + hash2(i, d + 3) * 3); ctx.stroke(); }
    if (m.t < .45) { const r = m.t / .45; ctx.globalAlpha *= 1 - r; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) disc(ctx, m.x + d * (m.w * .5 + r * (46 + i * 13)), floor - 3 - i * 2 - r * 9, 9 - r * 3 - i, 6 - r * 2 - i * .7, 'rgba(236,224,200,.6)'); } ctx.restore();
  }
  if (boss && !boss.gone && boss.swoop && boss.swoop.at === 'aim') {              // the line it will take
    const s = boss.swoop, high = floor - boss.h - 104; for (let i = 0; i <= 16; i++) { const [x, y] = swoopAt(s, i / 16, floor - boss.h, high); disc(ctx, x + boss.w / 2, y + boss.h * .6, 2.4, 2.4, Math.floor(G.time * 14 - i * .5) % 2 ? '#fff59a' : '#ff5c74'); }
    ctx.strokeStyle = '#ff5c74'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(s.aim + boss.w / 2, floor - 1, boss.w * .7, 6, 0, 0, TAU); ctx.stroke();
  }
  previous();
}
