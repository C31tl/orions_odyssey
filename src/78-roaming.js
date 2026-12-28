/* =====================================================================
   ROAMING  -  now and then the wild ones use the legs they were given: light-footed animals spring to a ledge nearby,
   and an elephant throws its whole weight at the ground.  A leap is tried out in advance, step by step, and only made
   if it comes down safely: never on thorns, in water or sand, in a pit, or on top of Orion.
   ===================================================================== */
const SPRINGY = 'rabbit squirrel lynx cheetah giraffe wolf monkey snowleopard panther stag fox lion goldsheep'.split(' ');
const goodGround = (tx, ty) => { const c = tileAt(tx, ty), a = tileAt(tx, ty - 1), b = tileAt(tx, ty - 2); return (c === '#' || c === '=') && a === ' ' && (b === ' ' || b === undefined); };
function leapPath(e, cx, floor) {                          // the push that lands e at cx on floor, or null if something is in the way
  const x0 = e.x + e.w / 2, rise = e.y + e.h - floor, up = Math.sqrt(2 * GRAV * (Math.max(0, rise) + 13)); if (up > e.a.jump * .97) return null;
  const time = (up + Math.sqrt(Math.max(0, up * up - 2 * GRAV * rise))) / GRAV, vx = (cx - x0) / time; if (Math.abs(vx) > e.a.speed * 1.25) return null;
  const b = { x: e.x, y: e.y, w: e.w, h: e.h, vx, vy: -up };
  for (let i = 0; i < 110; i++) { b.vx = vx; b.vy = Math.min(b.vy + GRAV * STEP, 500); moveBody(b, STEP, false); if (b.hitWall || b.hitHead) return null; const row = Math.floor((b.y + b.h / 2) / T); if ('^~q'.includes(tileAt(Math.floor((b.x + b.w / 2) / T), row) || ' ')) return null; if (b.onGround) return Math.abs(b.y + b.h - floor) < 3 && Math.abs(b.x + b.w / 2 - cx) < 9 ? { vx, vy: -up } : null; }
  return null;
}
function findLeap(e) {
  const p = G.player, cx = e.x + e.w / 2, tx0 = Math.floor(cx / T), row = Math.floor((e.y + e.h + 2) / T), high = Math.floor(e.a.jump * e.a.jump / (2 * GRAV) / T), home = e.shrine, spots = [];
  for (let d = -7; d <= 7; d++) {
    if (Math.abs(d) < 2) continue; const tx = tx0 + d; if (tx < 3 || tx > G.level.w - 4) continue;
    for (let ty = Math.max(3, row - Math.min(high, home ? 2 : 6)); ty <= Math.min(ROWS - 3, row + (home ? 2 : 5)); ty++) {
      if (!goodGround(tx, ty)) continue; if (![-1, 1].every(k => goodGround(tx + k, ty))) break;      // room to stand on both sides
      const x = tx * T + 8, y = ty * T; if (Math.abs(x - p.x - p.w / 2) < 52) break; if (home && (Math.abs(x - home.x - 8) > 80 || Math.abs(y - home.y) > 36)) break; if (!home && Math.abs(x - e.hx) > 230) break;
      if ((SIG.parts || []).some(q => q.o.some(o => typeof o.x === 'number' && Math.abs(o.x - x) < 26 && Math.abs(o.y - y) < 60))) break;
      if (ty === row && Math.abs(d) < 5) break; spots.push([x, y, ty === row ? 1 : 3]); break;
    }
  }
  while (spots.length) { let n = Math.random() * spots.reduce((a, q) => a + q[2], 0), i = 0; while (i < spots.length - 1 && (n -= spots[i][2]) > 0) i++; const [x, y] = spots.splice(i, 1)[0], push = leapPath(e, x, y); if (push) return push; } return null;
}
function stomped(e) {                                      // the ground takes the blow, and passes it on to whoever stands close by
  const p = G.player, cx = e.x + e.w / 2, feet = e.y + e.h, land = landUnder(e); burst(cx - 9, feet - 2, '#e8d2a8', 5, 70); burst(cx + 9, feet - 2, '#c99a5c', 5, 70); if (Math.abs(cx - p.x) < 240) { Sound.play('thump'); shake(3, cx); }
  if (!land) return; abilityFX('ring', cx, feet - 4, 1, '#d59bff'); G.fx[G.fx.length - 1].land = land;
  if (p.onGround && !p.under && !p.oops && p.form !== 'elephant' && p.form !== 'rhino' && Math.abs(p.y + p.h - feet) < 12 && Math.abs(p.x + p.w / 2 - cx) < QUAKE - 4) p.hurt(cx);
}
function Enemy_update__roam(previous, dt) {
  const r = this.roam, p = G.player;
  if (r) {
    if (this.state !== 'active') { this.roam = null; return previous.call(this, dt); }
    this.t += dt; this.inv -= dt; this.alert = 0; r.t += dt;
    if (r.at === 'warn') { this.vx = 0; this.vy = Math.min(this.vy + GRAV * dt, 500); moveBody(this, dt, false); if (r.t > r.wait) { r.at = 'air'; r.t = 0; this.vy = r.vy; this.vx = r.vx; this.onGround = false; burst(this.x + this.w / 2, this.y + this.h, groundLook(Math.floor((this.x + 7) / T)).top, 4, 45); if (r.stomp && Math.abs(this.x - p.x) < 240) Sound.play('jump'); } return; }
    this.vx = r.vx; this.vy = Math.min(this.vy + GRAV * dt, 500); moveBody(this, dt, false); this.checkFall();
    if (this.onGround || r.t > 2.4) { this.roam = null; this.rest = r.stomp ? .7 : .35; this.vx = 0; if (r.stomp && this.onGround) stomped(this); }
    return;
  }
  if (this.shrine && this.state === 'active' && this.onGround && !this.strike && !(this.alert > 0)) { const off = this.x - this.shrine.x; if (Math.abs(off) > 96 && Math.sign(this.dir) === Math.sign(off)) this.dir = -Math.sign(off); }      // a den is home: it never patrols far from it
  previous.call(this, dt); if (this.state !== 'active' || !this.onGround || this.strike || this.calm || this.rest > 0 || this.held || this.flung || this.shy > 0 || G.tutorial || G.tester || G.dying || G.cine || G.boss && !G.boss.gone && this.x > arenaStart()) return;
  const dx = p.x + p.w / 2 - this.x - this.w / 2, near = Math.abs(dx) < 105 && Math.abs(p.y + p.h - this.y - this.h) < 40; if (Math.abs(dx) > W) return;
  if (this.kind === 'elephant' || this.kind === 'rhino') {
    this.roamIn = (this.roamIn === undefined ? rand(1.5, 4) : this.roamIn) - dt * (near ? 1 : .4); if (this.roamIn > 0 || p.under) return; this.roamIn = rand(4, 7); if (near) this.dir = Math.sign(dx) || this.dir;
    this.roam = { at: 'warn', t: 0, wait: near ? .5 : .25, vy: -285, vx: near ? clamp(dx * .9, -48, 48) : 0, stomp: true }; const land = landUnder(this), cx = this.x + this.w / 2 + this.roam.vx * .63; if (!land || cx < land.l + 10 || cx > land.r - 10 || this.shrine && Math.abs(cx - this.w / 2 - this.shrine.x) > Math.max(80, Math.abs(this.x - this.shrine.x))) this.roam.vx = 0;      // one that lives at a den stays by it return;
  }
  if (!SPRINGY.includes(this.kind) || inRelay(this.x)) return; this.roamIn = (this.roamIn === undefined ? rand(2, 9) : this.roamIn) - dt; if (this.roamIn > 0) return; this.roamIn = rand(6, 13);
  if (Math.abs(dx) < 70 && Math.abs(p.y - this.y) < 60) { this.roamIn = 1.5; return; }                 // busy with you just now
  const push = findLeap(this); if (!push) { this.roamIn = rand(3, 6); return; } this.dir = Math.sign(push.vx) || this.dir; this.roam = { at: 'warn', t: 0, wait: .22, vx: push.vx, vy: push.vy };
}
function Enemy_draw__roam(previous, ...args) {
  const r = this.roam; if (!r || r.at !== 'warn') return previous.apply(this, args); const k = Math.min(1, r.t / r.wait), cx = this.x + this.w / 2, by = this.y + this.h;
  ctx.save(); ctx.translate(cx, by); ctx.scale(1 + k * .1, 1 - k * .14); ctx.translate(-cx, -by); previous.apply(this, args); ctx.restore(); if (r.stomp && Math.abs(G.player.x - this.x) < 150) exclaim(cx, this.y - 13);      // it gathers itself first
}

/* whatever knocks an animal about, it never ends up inside the rock */
function Enemy_update__outOfRock(previous, dt) {
  const x = this.x, y = this.y, free = !boxHitsSolid(x, y, this.w, this.h); previous.call(this, dt);
  if (this.dead || !boxHitsSolid(this.x, this.y, this.w, this.h)) return; if (!free) { if (!outOfWalls(this)) { this.x = this.hx; this.y = this.hy; this.vx = this.vy = 0; } return; }
  if (!boxHitsSolid(x, this.y, this.w, this.h)) { this.x = x; this.vx = 0; } else if (!boxHitsSolid(this.x, y, this.w, this.h)) { this.y = y; this.vy = 0; } else { this.x = x; this.y = y; this.vx = this.vy = 0; }
}

/* ---------- things with a body: a tumbleweed or a balancing bone holds you up only from above.  From below it stops your
   head, from the side it stops you, and it never pushes you into a wall ---------- */
function bumpBodies(p) {
  if (p.under || p.oops || p.hidden || p.inWater) return; const cx = p.x + p.w / 2, try_ = (x, y) => { if (boxHitsSolid(x, y, p.w, p.h)) return false; p.x = x; p.y = y; return true; };
  for (const m of G.movers) {
    if (m.key !== 'tumble' && m.key !== 'teeter' || m.on === false || p.riding === m || p.x > m.x + m.w + 6 || p.x + p.w < m.x - 6) continue; const feet = p.y + p.h;
    if (m.key === 'tumble') {
      const mx = m.x + m.w / 2, my = m.y + 15, r = 15; if (feet <= m.y + 5) continue; const nx = clamp(mx, p.x, p.x + p.w), ny = clamp(my, p.y, feet), d = Math.hypot(nx - mx, ny - my); if (d >= r) continue;
      if (p.y > my - 4 && Math.abs(cx - mx) < r + 2) { const dx = nx - mx; if (try_(p.x, my + Math.sqrt(Math.max(0, r * r - dx * dx)) + .01)) p.vy = Math.max(p.vy, 20); }
      else { const s = cx < mx ? -1 : 1, dy = ny - my, w = Math.sqrt(Math.max(0, r * r - dy * dy)); if (try_(s < 0 ? mx - w - p.w - .01 : mx + w + .01, p.y) && p.vx * s < 0) p.vx = 0; }
    } else {
      if (p.x > m.x + m.w || p.x + p.w < m.x) continue; const top = m.cy + clamp(cx - m.cx, -34, 34) * Math.tan(m.ang), low = top + 9; if (feet <= top + 5 || p.y >= low) continue;
      if (p.y > top - p.h * .45) { if (try_(p.x, low + .01)) p.vy = Math.max(p.vy, 0); }
      else { const s = cx < m.cx ? -1 : 1; if (Math.abs(cx - m.cx) > 24 && try_(s < 0 ? m.x - p.w - .01 : m.x + m.w + .01, p.y) && p.vx * s < 0) p.vx = 0; }
    }
  }
}
function updatePlay__bodies(previous, dt) { previous(dt); if (G.screen === 'play' && G.player && !G.cine && !G.dying) bumpBodies(G.player); }
