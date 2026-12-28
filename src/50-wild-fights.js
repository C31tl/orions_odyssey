/* =====================================================================
   WILD FIGHTS  -  shadowed animals use what they are good at.
   Every strike has three parts you can read: a warning (the animal stops,
   gathers itself and a mark appears), the strike, and a pause afterwards in
   which it is wide open.
   ===================================================================== */
const WILD = {                                             // how it strikes, how near you must be, warning, strike, rest, and the wait before the next
  melee: { near: 42, warn: .45, hit: .24, rest: .6, wait: [1.6, 2.6] },
  kick:  { near: 38, warn: .45, hit: .24, rest: .5, wait: [1.8, 2.8] },
  roar:  { near: 74, warn: .65, hit: .4,  rest: .8, wait: [3, 4.2] },
  leap:  { near: 92, warn: .45, hit: .7,  rest: .7, wait: [1.8, 3] },
  rush:  { near: 110, warn: .45, hit: .42, rest: .8, wait: [2, 3.2] },
  dive:  { near: 74, warn: .7,  hit: .9,  rest: .7, wait: [2.4, 3.6] },
  blink: { near: 130, warn: .55, hit: .55, rest: .9, wait: [4, 5.6] },
  frost: { near: 72, warn: .55, hit: .55, rest: .8, wait: [2.2, 3.2] },
  beam:  { near: 60, warn: .75, hit: .5,  rest: .6, wait: [3.4, 4.6] }
};
const STRIKES_WITH = { melee: 'melee', kick: 'kick', roar: 'roar', lunge: 'leap', dash: 'rush', slide: 'rush', dive: 'dive', moonbeam: 'dive', herd: 'rush', juggernaut: 'rush', roll: 'rush', blink: 'blink', frost: 'frost' };
const strikeOf = e => e.kind === 'goldsheep' ? null : e.kind === 'bat' ? 'beam' : e.kind === 'lynx' ? 'leap' : STRIKES_WITH[e.a.attack] || null;

const BEAM_W = 22, BEAM_COOL = 5;
function beamFloor(cx, y) {                                // where a beam from here meets the ground
  const tx = Math.floor(cx / T); let ty = Math.max(0, Math.floor(y / T)); while (ty < ROWS && !isSolidTile(tileAt(tx, ty))) ty++; return Math.min(ty, ROWS) * T;
}

function strikeStart(e, p, move) {
  const W0 = WILD[move], ease = (Save.settings.easy ? 1.3 : isHard() ? .85 : 1) * (G.biomeIndex === 0 && G.levelIndex === 0 ? 1.25 : 1);
  e.strike = { move, at: 'warn', t: W0.warn * ease, warn: W0.warn * ease, ease }; e.vx = 0;
  const d = Math.sign(p.x + p.w / 2 - e.x - e.w / 2) || e.dir;
  if (e.a.ai !== 'flyer') e.dir = move === 'kick' ? -d : d;               // the rabbit turns its back on you, which is the warning
  if (move === 'dive') e.strike.to = [p.x + p.w / 2, Math.min(beamFloor(p.x + p.w / 2, p.y), p.y + p.h) - e.h];
  if (move === 'beam') { e.strike.x = e.x + e.w / 2; e.strike.y1 = beamFloor(e.strike.x, e.y + e.h); }
  Sound.cry(e.kind, move === 'dive' || move === 'beam' ? 1.15 : .9, .5);
}

function strikeHit(e, p, s) {                              // the moment the warning runs out
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  if (s.move === 'melee' || s.move === 'kick') { const d = s.move === 'kick' ? -e.dir : e.dir; s.dir = d; enemyFX(e, 'slash', cx + d * (e.w / 2 - 2), e.y + e.h * (s.move === 'kick' ? .68 : .5), d, '#171126', Math.min(30, e.a.reach || 24)); Sound.play('slash'); if (s.move === 'melee' && !e.edgeAhead(2)) e.vx = e.dir * 90; }
  else if (s.move === 'roar') { enemyFX(e, 'roar', cx + e.dir * 8, cy, e.dir); Sound.play('roar'); shake(4, cx); }
  else if (s.move === 'leap') { const speed = [230, 170, 110].find(v => e.clearHop(e.dir, v * 2 * 165 / GRAV)); s.vx = speed ? speed * e.dir : 0; e.vy = -165; e.onGround = false; enemyFX(e, 'dash', cx, cy, e.dir, '#d4eaff'); Sound.play('whoosh'); }
  else if (s.move === 'blink') wildBlink(e, p, s);
  else if (s.move === 'frost') { breathe(e, 66); Sound.play('whoosh'); }
  else if (s.move === 'rush') { if (e.kind === 'rhino') s.t = 1.1; enemyFX(e, 'dash', cx, cy, e.dir, '#ffcf66'); Sound.play('whoosh'); }
  else if (s.move === 'dive') { const dx = s.to[0] - cx, dy = Math.max(20, s.to[1] - e.y), n = Math.hypot(dx, dy); s.v = [dx / n * 290, dy / n * 290]; e.dir = dx < 0 ? -1 : 1; enemyFX(e, 'dash', cx, cy, e.dir, '#d7f4ff'); Sound.play('whoosh'); }
  else if (s.move === 'beam') { Sound.play('shoot'); Sound.cry('bat', .8, .8); }
}

const touching = (p, x, y, w, h) => !p.under && !p.oops && overlap(p, { x, y, w, h });

function strikeStep(e, p, dt) {                            // true while the strike is in charge of the animal
  const s = e.strike, fly = e.a.ai === 'flyer', W0 = WILD[s.move]; s.t -= dt;
  const settle = () => { e.vy = Math.min(e.vy + GRAV * dt, 500); moveBody(e, dt, false); e.offThorns(dt); e.checkFall(); };
  if (s.at === 'warn') {
    if (fly) { e.y -= 9 * dt; if (boxHitsSolid(e.x, e.y, e.w, e.h)) e.y += 9 * dt; } else { e.vx = 0; settle(); }
    if (s.t <= 0) { s.at = 'hit'; s.t = W0.hit; strikeHit(e, p, s); }
    return;
  }
  if (s.at === 'hit') {
    const cx = e.x + e.w / 2, reach = Math.min(30, e.a.reach || 24);
    if (s.move === 'melee' || s.move === 'kick') { e.vx = approach(e.vx, 0, 500 * dt); settle(); if (touching(p, s.dir > 0 ? cx : cx - reach - e.w / 2, e.y - 4, reach + e.w / 2, e.h + 6)) p.hurt(cx); }
    else if (s.move === 'roar') { e.vx = 0; settle(); if (!s.done && touching(p, cx - 66, e.y - 22, 132, e.h + 26) && !(p.inv > 0)) { s.done = true; p.vx = (p.x + p.w / 2 < cx ? -1 : 1) * 190; p.vy = Math.min(p.vy, -110); p.stun = Math.max(p.stun, .22); p.leapt = false; floatText(p.x + p.w / 2, p.y - 12, 'Blown back!', '#ffd98a'); } }      // it knocks you away, but it does not hurt
    else if (s.move === 'blink') { e.vx = 0; settle(); if (s.t < .28 && !s.cut) { s.cut = true; enemyFX(e, 'slash', cx + e.dir * 6, e.y + e.h * .5, e.dir, '#171126', 26); Sound.play('slash'); } if (s.cut && s.t > .06 && touching(p, e.dir > 0 ? cx : cx - 30, e.y - 4, 30, e.h + 6)) p.hurt(cx); }
    else if (s.move === 'frost') { e.vx = 0; settle(); if (touching(p, e.dir > 0 ? cx : cx - 66, e.y - 10, 66, e.h + 12)) p.hurt(cx); }
    else if (s.move === 'leap') { e.vx = s.vx; settle(); if (e.onGround && s.t < W0.hit - .1) s.t = 0; }
    else if (s.move === 'rush') { if (e.onGround && (e.edgeAhead(1) || e.hitWall)) { e.vx = 0; s.t = Math.min(s.t, .05); } else e.vx = e.dir * (e.a.attack === 'slide' ? 200 : e.kind === 'cheetah' ? 290 : 235); settle(); }
    else if (s.move === 'dive') {
      const ox = e.x, oy = e.y; e.x += s.v[0] * dt; e.y += s.v[1] * dt; const land = e.y >= s.to[1], hit = boxHitsSolid(e.x, e.y, e.w, e.h);
      if (hit || land) { if (hit) { e.x = ox; e.y = oy; } enemyFX(e, 'impact', e.x + e.w / 2, e.y + e.h, e.dir, '#e7f6ff'); Sound.play('thump'); s.t = 0; }
    } else if (s.move === 'beam' && touching(p, s.x - BEAM_W / 2 + 3, e.y + e.h, BEAM_W - 6, s.y1 - e.y - e.h)) p.hurt(p.x + p.w / 2 - e.dir);
    if (s.t <= 0) { s.at = 'rest'; s.t = W0.rest; }
    return;
  }
  /* catching its breath, and for a bird the climb back to where it was circling */
  if (fly) { const home = e.hy - 44 + Math.sin(e.t * 2.2) * 12, oy = e.y; if (s.t < W0.rest * .5) { e.y = approach(e.y, home, 95 * dt); if (boxHitsSolid(e.x, e.y, e.w, e.h)) e.y = oy; } if (s.t <= 0 && (Math.abs(e.y - home) < 4 || s.t < -2)) strikeEnd(e); return; }
  e.vx = approach(e.vx, 0, 700 * dt); settle(); if (s.t <= 0) strikeEnd(e);
}
function strikeEnd(e) { const [a, b] = WILD[e.strike.move].wait; e.strikeCool = rand(a, b) * e.strike.ease * (isRare(e.kind) ? .6 : 1); e.strike = null; if (e.a.ai === 'flyer') { e.hx = clamp(e.x, e.hx - 60, e.hx + 60); } else if (e.a.ai === 'hopper') e.cool = .4; }

function Enemy_update__strikes(previous, dt) {
  const p = G.player, move = strikeOf(this);
  this.strikeCool = (this.strikeCool === undefined ? rand(.4, 1.2) : this.strikeCool) - dt;
  if (this.state !== 'active') { this.strike = null; return previous.call(this, dt); }
  if (this.strike) { this.t += dt; this.inv -= dt; this.alert = 0; strikeStep(this, p, dt); return; }
  previous.call(this, dt);
  if (!move || this.calm || p.under || this.strikeCool > 0 || this.rest > 0 || this.inv > 0 || G.tutorial || p.under || p.oops || G.dying || G.finishTimer > 0 || this.state !== 'active') return;
  const dx = Math.abs(p.x + p.w / 2 - this.x - this.w / 2), dy = p.y + p.h - this.y - this.h, W0 = WILD[move], fly = this.a.ai === 'flyer';
  if (dx > W0.near || (fly ? dy < 14 || dy > 150 : Math.abs(dy) > (move === 'roar' ? 44 : 26) || !this.onGround)) return;
  if (move === 'blink' && !behindYou(this, p)) return;
  if (move === 'beam' && dx > 16) { this.dir = Math.sign(p.x - this.x) || 1; return; }                   // the bat has to be right above you
  if (move === 'rush' && dx < 30 || move === 'leap' && dx < 26) return;
  if (move === 'rush' && !runway(this, Math.sign(p.x + p.w / 2 - this.x - this.w / 2) || this.dir, 56)) return;      // no run-up, no rush
  if (G.enemies.filter(e => e.strike && e.strike.at !== 'rest').length >= 2) return;                      // never more than two at once
  strikeStart(this, p, move);
}

/* ---------- what you see of it ---------- */
function exclaim(cx, y, col = '#ffe45c') { poly(ctx, [[cx - 3, y - 9], [cx + 3, y - 9], [cx + 1.6, y], [cx - 1.6, y]], '#2b1b4a'); poly(ctx, [[cx - 2, y - 8], [cx + 2, y - 8], [cx + .8, y - 1], [cx - .8, y - 1]], col); inkBox(cx - 2, y + 1, 4, 4, '#2b1b4a'); inkBox(cx - 1, y + 2, 2, 2, col); }

/* a lion's jaws, wide open: drawn over the closed mouth of its picture. k: how far open */
function drawJaws(cx, by, d, s, k, evil) {
  if (k <= .05) return; const x = cx + d * 4.2 * s, y = by - 9.6 * s, w = 4.6 * s, h = (1.1 + k * 3) * s, X = x - w / 2, fur = evil ? '#c98f38' : '#ffe2a0';
  ctx.fillStyle = '#b35412'; ctx.fillRect(X - .7 * s, y + h, w + 1.4 * s, 1.5 * s); ctx.fillStyle = fur; ctx.fillRect(X, y + h - .4 * s, w, 1.4 * s); ctx.fillStyle = '#3a0f12'; ctx.fillRect(X, y, w, h); ctx.fillStyle = '#d2574f'; ctx.fillRect(X + 1.1 * s, y + h - 1.5 * s, w - 2.2 * s, 1.3 * s);
  ctx.fillStyle = '#fffaf0'; for (const q of [0, 1]) { ctx.fillRect(X + .5 * s + q * (w - 2 * s), y, s, 1.5 * s * Math.min(1, k * 1.4)); ctx.fillRect(X + .7 * s + q * (w - 2.2 * s), y + h - s, .8 * s, s * k); }
}
/* the whole body goes into it: gather, rear up, hold it shaking, settle. Answers [lean, stretch, jaws] */
function roarPose(k) {
  const up = k < .16 ? easeOut(k / .16) : k < .72 ? 1 : 1 - easeOut((k - .72) / .28), shiver = k > .12 && k < .75 ? Math.sin(G.time * 75) * .5 : 0; return [-.17 * up, 1 + up * .05, up, shiver];
}

function Enemy_draw__strikes(previous) {
  const s = this.strike; if (!s || this.state !== 'active') return previous.call(this);
  const cx = this.x + this.w / 2, by = this.y + this.h, fly = this.a.ai === 'flyer', k = s.at === 'warn' ? 1 - Math.max(0, s.t) / s.warn : 0; let sx = 1, sy = 1, ang = 0, ox = 0;
  if (s.at === 'warn') { const q = easeOut(k); sx = 1 + q * .1; sy = 1 - q * .15; ox = fly ? 0 : -this.dir * q * 3 * (s.move === 'kick' ? -1 : 1) + (k > .55 ? Math.sin(G.time * 60) * .7 : 0); if (s.move === 'roar') { sx = 1 + q * .05; sy = 1 + q * .1; } if (s.move === 'dive') ang = Math.atan2(s.to[1] - this.y, Math.abs(s.to[0] - cx) + 1) * .35 * q; }
  else if (s.at === 'hit') { if (s.move === 'dive') ang = Math.atan2(s.v[1], Math.abs(s.v[0]) + 1) * .8; else if (s.move === 'rush') { sx = 1.16; sy = this.a.attack === 'slide' ? .68 : .9; } else if (s.move === 'leap') { sx = 1.1; sy = .94; ang = clamp(this.vy * .0012, -.25, .3); } else if (s.move !== 'beam') { ox = this.dir * 3 * (s.move === 'kick' ? -1 : 1); sx = 1.06; } }
  if (s.move === 'dive' && s.at === 'warn') {                // a dotted line to where it is going to land, and a ring on the ground there
    const [tx, ty] = s.to, foot = ty + this.h, n = 9; for (let i = 1; i < n; i++) { const u = (i + (G.time * 3) % 1) / n; ctx.fillStyle = 'rgba(255,96,96,' + (.25 + k * .55) * (1 - Math.abs(u - .5) * .6) + ')'; ctx.fillRect(lerp(cx, tx, u) - 1.5, lerp(this.y + this.h / 2, foot, u) - 1.5, 3, 3); }
    ctx.strokeStyle = 'rgba(255,96,96,' + (.45 + k * .5) + ')'; ctx.lineWidth = 1.6; for (const r of [15 - k * 6, 7]) { ctx.beginPath(); ctx.ellipse(tx, foot, r, r * .28, 0, 0, TAU); ctx.stroke(); }
  }
  if (s.move === 'beam' && s.at !== 'rest') drawSonicBeam(s.x, by - 2, s.y1, s.at === 'warn' ? k : 1, s.at === 'warn');
  const lion = this.kind === 'lion' && s.move === 'roar' && s.at === 'hit' ? roarPose(clamp(1 - s.t / .4, 0, 1) * .8) : null; if (lion) { ang = lion[0]; ox = lion[3]; sx = 1; sy = lion[1]; }
  ctx.save(); ctx.translate(cx + ox, by); if (ang) { ctx.translate(0, -this.h / 2); ctx.rotate(ang * this.dir); ctx.translate(0, this.h / 2); } ctx.scale(sx, sy); ctx.translate(-cx, -by); previous.call(this); if (lion) drawJaws(cx, by, this.dir, 1.25, lion[2], true); ctx.restore();
  if (s.at === 'warn') exclaim(cx, this.y - 15 - Math.abs(Math.sin(k * Math.PI * 2)) * 3, k > .6 ? '#ff6a5c' : '#ffe45c');
  if (s.at === 'rest' && !fly) for (let i = 0; i < 2; i++) { const u = (G.time * 1.6 + i / 2) % 1; disc(ctx, cx + this.dir * (9 + u * 8), this.y + 3 - u * 4, 2 - u, 1.6 - u, 'rgba(255,255,255,' + (.6 - u * .6) + ')'); }      // out of breath: now is your chance
}

/* rings of sound chasing each other straight down */
function drawSonicBeam(x, y0, y1, k, warn) {
  const h = y1 - y0; if (h < 6) return;
  if (warn) { ctx.fillStyle = 'rgba(190,130,255,' + (.06 + k * .14) + ')'; ctx.fillRect(x - BEAM_W / 2, y0, BEAM_W, h); ctx.fillStyle = 'rgba(214,170,255,' + (.35 + k * .5) + ')'; for (let y = y0 + (G.time * 60) % 10; y < y1; y += 10) { ctx.fillRect(x - BEAM_W / 2, y, 1.5, 5); ctx.fillRect(x + BEAM_W / 2 - 1.5, y, 1.5, 5); } ctx.strokeStyle = 'rgba(214,170,255,' + (.4 + k * .5) + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, y1, BEAM_W / 2 + 6 - k * 5, 3, 0, 0, TAU); ctx.stroke(); return; }
  const g = ctx.createLinearGradient(x - BEAM_W / 2, 0, x + BEAM_W / 2, 0); g.addColorStop(0, 'rgba(140,80,230,.05)'); g.addColorStop(.5, 'rgba(214,170,255,.55)'); g.addColorStop(1, 'rgba(140,80,230,.05)'); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = g; ctx.fillRect(x - BEAM_W / 2, y0, BEAM_W, h);
  for (let y = y0 + (G.time * 190) % 13; y < y1; y += 13) { const w = 4 + Math.min(1, (y - y0) / 46) * (BEAM_W / 2 - 3); ctx.lineWidth = 2; ctx.strokeStyle = Math.round((y - y0) / 13) % 2 ? '#ffffff' : '#c79bff'; ctx.beginPath(); ctx.ellipse(x, y, w, 3.4, 0, 0, Math.PI); ctx.stroke(); }
  for (const r of [9, 15]) { ctx.strokeStyle = 'rgba(230,204,255,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y1, r + Math.sin(G.time * 30) * 2, 3.2, 0, 0, TAU); ctx.stroke(); } ctx.restore();
}

/* ---------- the bat you are: in the air, Z sends it straight down ---------- */
function sonicBeam(p) {
  if (p.beamCool > 0) { Sound.play('deny'); return; }
  const x = p.x + p.w / 2, y0 = p.y + p.h, y1 = beamFloor(x, y0), box = { x: x - BEAM_W / 2, y: y0 - 4, w: BEAM_W, h: y1 - y0 + 4 }, b = G.boss;
  p.beamCool = BEAM_COOL; p.beam = { t: .45, x, y1 }; p.vy = -70; p.diving = false; p.attackCool = .3; Sound.play('shoot'); Sound.cry('bat', .7, 1); shake(3);
  for (const e of G.enemies) if (e.hittable() && overlap(box, e)) e.takeHit('echo', p.dir);
  if (b && !b.gone && b.hittable && b.hittable() && !b.umbra && overlap(box, b)) b.takeHit('attack', p.form);
  for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T) && ty < ROWS; ty++) for (const dx of [-7, 7]) if (tileAt(Math.floor((x + dx) / T), ty) === 'S') hitSwitch(Math.floor((x + dx) / T), ty);
  burst(x, y1 - 2, '#d9b8ff', 14, 90);
}
function tickBeam(p, dt) { p.beamCool = Math.max(0, (p.beamCool || 0) - dt); if (p.beam && (p.beam.t -= dt) <= 0) p.beam = null; if (p.beam && p.form === 'bat') { p.vy = Math.min(p.vy, 8); p.vx *= .9; p.beam.x = p.x + p.w / 2; } }
function drawBeamOf(p) {
  if (p.form !== 'bat') return;
  if (p.beam) drawSonicBeam(p.beam.x, p.y + p.h - 2, p.beam.y1, Math.min(1, p.beam.t / .18), false);
}
