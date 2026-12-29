/* =====================================================================
   22  PORTALS AND SHOWDOWNS
   The stage-end gateway, the trip through it, and everything that makes a
   boss fight feel like an event.
   ===================================================================== */

/* ---------- the gateway ---------- */
const GATE_STONE = [                              // [shadow, stone, light, moss or frost] per kingdom
  ['#4a4658', '#77728a', '#a6a1b8', '#6fbf4a'], ['#6e4424', '#a8703c', '#d9a562', '#d8c25a'],
  ['#2f3a34', '#566659', '#849682', '#4f9c3e'], ['#3f5a82', '#6f93bd', '#b4d6f2', '#f4fbff'],
  ['#7a4f2a', '#b98548', '#ecc47c', '#e8a84a']
];

function drawPortal(p, t) {
  const cx = p.x + p.w / 2, floor = p.y + p.h, cy = floor - 27;
  const [dark, mid, light, moss] = GATE_STONE[G.tutorial ? 0 : G.biomeIndex] || GATE_STONE[0];
  const pl = G.player;
  const near = G.warp ? 1 : pl ? clamp(1 - (Math.abs(pl.x + pl.w / 2 - cx) - 18) / 110, 0, 1) : 0;
  const glow = .5 + near * .5;

  softGlow(cx, cy, 46 + near * 20 + Math.sin(t * 3) * 3, '#7fe8ff', .28 + near * .25);
  disc(ctx, cx, floor, 30 + near * 6, 4, 'rgba(127,232,255,' + (.18 + near * .22) + ')');

  // the vortex, clipped inside the arch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 17, floor); ctx.lineTo(cx - 17, cy - 8);
  ctx.arc(cx, cy - 8, 17, Math.PI, 0);
  ctx.lineTo(cx + 17, floor); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#140a38'; ctx.fillRect(cx - 18, cy - 28, 36, 56);
  for (let i = 7; i >= 1; i--) {
    const a = t * 1.2 + i * .8;                                // steady: getting closer brightens it, never spins it up
    disc(ctx, cx + Math.cos(a) * (8 - i) * .7, cy - 2 + Math.sin(a) * (8 - i) * .7, i * 2.9, i * 3.8,
      'hsla(' + (262 - i * 11 + Math.sin(t) * 14) + ',85%,' + (68 - i * 6 + near * 8) + '%,.9)', a * .25);
  }
  for (let arm = 0; arm < 3; arm++) for (let j = 2; j < 14; j++) {        // spiral arms
    const a = t * 2.4 + arm * TAU / 3 + j * .34, r = j * 1.55;
    ctx.fillStyle = 'rgba(220,250,255,' + (.85 - j * .055) + ')';
    ctx.fillRect(cx + Math.cos(a) * r * .8 - 1, cy - 2 + Math.sin(a) * r * 1.15 - 1, 2, 2);
  }
  softGlow(cx, cy - 2, 10 + near * 5, '#ffffff', .75);
  ctx.restore();

  // pillars and the stones of the arch
  for (const s of [-1, 1]) {
    const x = s < 0 ? cx - 24 : cx + 16;
    ctx.fillStyle = dark; ctx.fillRect(x - 1, cy - 9, 10, floor - cy + 9);
    for (let k = 0; k < 4; k++) {
      const y = floor - 9 * (k + 1);
      ctx.fillStyle = mid; ctx.fillRect(x, y + 1, 8, 8);
      ctx.fillStyle = light; ctx.fillRect(x, y + 1, 8, 2);
      const lit = near * 4 > k + .3;                     // runes wake from the bottom up
      ctx.fillStyle = lit ? '#bff6ff' : 'rgba(20,10,40,.45)';
      ctx.fillRect(x + 3, y + 4, 2, 3);
      if (lit) softGlow(x + 4, y + 5, 6, '#7fe8ff', .6);
    }
    ctx.fillStyle = dark; ctx.fillRect(x - 2, floor - 3, 12, 3);
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + i * Math.PI / 8, x = cx + Math.cos(a) * 20, y = cy - 9 + Math.sin(a) * 20;
    disc(ctx, x, y, 5.4, 5.4, dark); disc(ctx, x, y, 4.2, 4.2, mid); disc(ctx, x - 1, y - 1.5, 2.4, 1.6, light);
    if (i % 3 === 1) disc(ctx, x, y - 4, 3.6, 1.6, moss);
  }
  const top = cy - 31;
  poly(ctx, [[cx - 8, top], [cx + 8, top], [cx + 5, top + 10], [cx - 5, top + 10]], dark);
  poly(ctx, [[cx, top + 1], [cx + 4, top + 5], [cx, top + 9], [cx - 4, top + 5]], '#7fe8ff');
  softGlow(cx, top + 5, 9 + Math.sin(t * 4) * 2, '#bff6ff', glow);
  ctx.fillStyle = '#fff'; ctx.fillRect(cx - 1, top + 3, 2, 2);

  // motes drawn in from all around
  for (let i = 0; i < 14; i++) {
    const k = 1 - ((t * .5 + i * .137) % 1), a = i * 2.4 + t * .6;
    ctx.fillStyle = 'rgba(' + (i % 3 ? '190,245,255,' : '255,240,160,') + (1 - k) * glow + ')';
    ctx.fillRect(cx + Math.cos(a) * k * 40, cy + Math.sin(a) * k * 36, 2, 2);
  }
  if (near > .35 && !G.warp && !G.tutorial) text('Stage ' + (G.stageIndex + 2), cx, top - 11 + Math.sin(t * 4) * 1.5, 8, '#dffaff', 'center');
}

/* ---------- the trip through: Orion is drawn in, the iris closes, and it opens on the next stage ---------- */
const WARP_IN = .5, WARP_OUT = .45;      // the drawing of it is in 51-passage.js

function usePortal__gateway(previous) {
  if (G.warp && G.warp.phase !== 'out') return;
  if (!G.portal || !G.player) { previous(); return; }
  const p = G.player;
  p.vx = p.vy = 0; p.diving = false;
  G.warp = { phase: 'in', t: 0, x: p.x, y: p.y, tx: G.portal.x + G.portal.w / 2 - p.w / 2, ty: G.portal.y + G.portal.h - 27 - p.h / 2, go: previous };
  Sound.play('possess');
  burst(G.portal.x + 16, G.portal.y + 22, '#bff6ff', 10, 80);
}

function updatePlay__gateway(previous, dt) {
  const w = G.warp;
  if (!w || G.screen !== 'play' || G.paused || G.confirmLeave) { previous(dt); return; }
  w.t += dt;
  if (w.phase === 'out') {
    if (w.t >= WARP_OUT) G.warp = null;
    previous(dt);
    return;
  }
  updateEffects(dt);                               // the world holds its breath
  Keys.clear();
  const p = G.player, k = easeOut(clamp(w.t / (WARP_IN * .75), 0, 1));
  p.x = lerp(w.x, w.tx, k); p.y = lerp(w.y, w.ty, k);
  p.t += dt;
  if (Math.random() < .2) burst(G.portal.x + 16, G.portal.y + 22, '#bff6ff', 1, 50);
  if (w.t < WARP_IN) return;
  Sound.play('whoosh'); w.go();                    // loads the next stage (or leaves the tutorial) while the screen is dark
  G.warp = G.screen === 'play' ? { phase: 'out', t: 0 } : null; G.fade = 0;
}

function Player_draw__gateway(previous) {
  const w = G.warp;
  if (!w || this !== G.player) { previous.call(this); return; }
  const out = w.phase === 'out';                      // spun into the gate, and spun back out of it
  const k = out ? 1 - easeOut(clamp(w.t / (WARP_OUT * .8), 0, 1)) : clamp(w.t / WARP_IN, 0, 1), s = Math.max(.06, 1 - k * k);
  const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * k * (out ? -1.2 : 2) * (this.dir < 0 ? -1 : 1)); ctx.scale(s, s); ctx.translate(-cx, -cy);
  previous.call(this);
  ctx.restore();
}

function drawPlay__gateway(previous) {
  const c = SD && SD.boss === G.boss && SD.card;
  if (c && G.boss) {                               // swing the view over to the boss and back, for this frame only
    const home = [G.cam.x, G.cam.y, camZoom], q = clamp(Math.min(c.t / .6, (c.dur - c.t) / .4), 0, 1), k = q * q * (3 - 2 * q), close = (G.boss.king ? 1.75 : 2) + clamp(c.t / c.dur, 0, 1) * .14;
    camZoom = lerp(home[2], close, k); const vw = VW / camZoom, vh = VH / camZoom; G.cam.x = lerp(home[0], clamp(G.boss.x + G.boss.w / 2 - vw / 2, 0, Math.max(0, G.level.w * T - vw)), k); G.cam.y = lerp(home[1], G.boss.y + G.boss.h * .55 - vh * .5, k);
    hushed = true; try { previous(); } finally { hushed = false; [G.cam.x, G.cam.y, camZoom] = home; }
  } else previous();
  const w = G.warp || (G.finishTimer > 0 && G.finishTimer < .55 ? { phase: 'done' } : null);
  if (!w || !G.player) return;
  ctx.save(); if (mirrored()) { ctx.translate(W, 0); ctx.scale(-1, 1); } drawPassage(w); ctx.restore();
}

/* ---------- showdowns ---------- */
let SD = null;
const metBosses = new Set();                       // a shorter title card on a rematch
const FREE_TIME = 1.6;

function showdown() {
  if (!SD || SD.boss !== G.boss) SD = { boss: G.boss, card: null, seen: false, chip: 1, flash: 0, quake: 0, pops: [], rage: false, ring: 9, down: null, free: null };
  return SD;
}

function loadStage__showdown(previous, s, form, hp) {
  SD = null; G.warp = null;
  previous(s, form, hp);
}

function bossKey() { return G.biomeIndex + ':' + G.levelIndex; }

function updatePlay__showdown(previous, dt) {
  const boss = G.boss, p = G.player;
  if (G.screen !== 'play' || G.paused || G.confirmLeave || !boss || !p || G.tutorial) { previous(dt); return; }
  const S = showdown();
  if (S.free) {                                    // the freeing: a short, safe moment before victory
    S.free.t += dt;
    boss.t += dt;
    updateEffects(dt);
    Keys.clear();
    if (Math.random() < .8) {
      const x = boss.x + rand(0, boss.w), y = boss.y + rand(0, boss.h);
      G.parts.push({ x, y, vx: rand(-30, 30), vy: rand(-170, -60), life: rand(.5, 1), color: S.free.t < .9 ? '#6a2a9e' : '#fff59a', size: rand(2, 4), g: -20 });
    }
    if (S.free.t >= FREE_TIME) { const go = S.free.go; S.free = null; go(); }
    return;
  }
  if (S.card) {                                    // the introduction: everything waits, the camera finds the boss
    S.card.t += dt;
    updateEffects(dt);
    boss.t += dt;
    if (S.card.t > .5 && (Keys.pressed('jump') || Mouse.click)) { Mouse.click = false; S.card.t = Math.max(S.card.t, S.card.dur - .3); }
    Keys.clear();
    if (S.card.t >= S.card.dur) S.card = null;
    return;
  }
  previous(dt);
  if (G.boss !== boss || G.screen !== 'play') return;
  S.flash = Math.max(0, S.flash - dt); S.quake = Math.max(0, S.quake - dt); S.ring += dt;
  for (const q of S.pops) q.t += dt;
  S.pops = S.pops.filter(q => q.t < .9);
  if (S.down !== null) S.down += dt;
  if (boss.umbra || boss.gone || G.cine) return;

  if (!S.seen && boss.hp > 0 && boss.state !== 'dazed' && p.onGround && p.x > arenaStart() - 40 && mid(p) >= ((G.level.lines || {}).door || 0)) {      // never before the scene that introduces it
    S.seen = true;
    S.card = G.level.justMet ? null : { t: 0, dur: boss.nap ? 3.9 : metBosses.has(bossKey()) ? 1.9 : 3.4 };      // the film has just introduced it: straight to the fight
    boss.state = 'idle'; boss.timer = Math.max(boss.timer, 1); boss.vx = 0;
    boss.dir = p.x < boss.x + boss.w / 2 ? -1 : 1;
    BH.wait = Math.max(BH.wait, 2.5);
    metBosses.add(bossKey());
    Sound.arrival(boss, S.card ? S.card.dur : 1); shake(9);
  }
  if (!S.rage && S.seen && !S.card && boss.hp > 0 && boss.hp <= boss.maxHp / 2) {
    S.rage = true; S.ring = 0;
    boss.inv = Math.max(boss.inv, 1.2);
    if (boss.state === 'idle') { boss.rest(.7); boss.angry = boss.king; }      // whatever it had begun, it finishes
    G.shots = G.shots.filter(s => s.friendly);
    Sound.cry(boss.kind, .55, 1.3); Sound.play('slam'); shake(14);
    burst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ff5c74', 50, 210);
  }
}

/* every hit lands with a pause, a flash, a jolt and a number */
function bossStruck(boss, lost, turned) {
  const S = showdown(), x = boss.x + boss.w / 2, y = boss.y + boss.h * .35;
  if (lost <= 0 && !turned) return;
  S.flash = .22; S.quake = .3;
  G.hitStop = Math.max(G.hitStop || 0, lost > 1 ? .13 : .07);
  if (lost > 0) S.pops.push({ x: x + rand(-8, 8), y: boss.y - 6, n: lost, t: 0 });
  burst(x, y, '#ffffff', lost > 1 ? 22 : 12, lost > 1 ? 230 : 150);
}

function Boss_takeHit__showdown(previous, how, form) {
  const hp = this.hp;
  previous.call(this, how, form);
  bossStruck(this, hp - this.hp);
  if (hp > 0 && this.hp <= 0) {
    const S = showdown();
    S.down = 0;
    G.hitStop = .4; shake(16); Sound.play('slam');
    burst(this.x + this.w / 2, this.y + this.h / 2, '#fff59a', 70, 260);
  }
}

function Umbra_takeHit__showdown(previous, how, form) {
  const hp = this.hp, phase = this.phase;
  previous.call(this, how, form);
  const turned = this.phase !== phase;
  bossStruck(this, turned ? 0 : hp - this.hp, turned);
  if (hp > 0 && this.hp <= 0 && this.state === 'dazed') { showdown().down = 0; G.hitStop = .45; shake(18); }
}

function Boss_possess__showdown(previous) {
  const S = showdown();
  if (S.free) return;
  S.free = { t: 0, go: () => previous.call(this) };
  S.down = null;
  Sound.play('possess'); shake(8);
}

function Boss_draw__showdown(previous) {
  const S = SD && SD.boss === this ? SD : null;
  if (this.under && !this.gone) { drawBossMound(this); return; }
  if (!S || this.gone) { previous.call(this); return; }
  const cx = this.x + this.w / 2, by = this.y + this.h + 2, mid = this.y + this.h / 2;
  if (S.rage && this.state !== 'dazed' && !S.free) {           // a burning aura once enraged
    softGlow(cx, mid, this.w * 1.25 + Math.sin(this.t * 9) * 3, '#ff3b5c', .42);
    for (let i = 0; i < 6; i++) {
      const k = (this.t * 1.4 + i / 6) % 1;
      ctx.fillStyle = 'rgba(255,' + (90 + k * 120 | 0) + ',80,' + (1 - k) + ')';
      ctx.fillRect(cx + Math.sin(i * 2.7) * this.w * .5, by - k * (this.h + 14), 2, 3);
    }
  }
  if (S.free) {                                                // pillar of light
    const k = S.free.t / FREE_TIME;
    ctx.fillStyle = 'rgba(255,245,170,' + (.45 * Math.sin(Math.PI * k)) + ')';
    ctx.fillRect(cx - this.w * (.2 + k * .6), G.cam.y, this.w * (.4 + k * 1.2), by - G.cam.y);
    softGlow(cx, mid, this.w * (1 + k), '#fff59a', .8 * (1 - k * .4));
    for (let i = 0; i < 8; i++) { const a = S.free.t * 4 + i * TAU / 8; fourPoint(cx + Math.cos(a) * this.w * (1.1 - k * .5), mid + Math.sin(a) * this.h * (.9 - k * .4), 4, '#fff'); }
  }
  const crouch = this.state === 'leap' && this.wind > 0 ? clamp(1 - this.wind / .46, .3, 1) : this.state === 'burrow' && this.bur ? clamp(this.bur.t / .6, 0, 1) * 3.4 : 0;
  const squash = (S.flash > 0 ? S.flash / .22 : 0) + crouch, jolt = S.quake > 0 ? Math.sin(S.quake * 90) * S.quake * 10 : 0;
  ctx.save();
  if (this.state === 'burrow') { ctx.beginPath(); ctx.rect(cx - 90, by - 160, 180, 160); ctx.clip(); }
  ctx.translate(cx + jolt, by + (this.state === 'burrow' && this.bur ? this.h * easeOut(clamp(this.bur.t / .6, 0, 1)) : 0)); ctx.scale(1 + Math.min(squash, 1.2) * .16, 1 - Math.min(squash, 1.4) * .13); ctx.translate(-cx, -by);
  previous.call(this);
  ctx.restore();
  if (S.flash > 0) {
    const lit = S.flash / .22; softGlow(cx, mid, this.w * .9, '#ffffff', lit * .9);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .4, r = this.w * (.45 + (1 - lit) * .5); fourPoint(cx + Math.cos(a) * r, mid + Math.sin(a) * r * .8, 2 + lit * 4, '#fff'); }
  }
}

/* warnings: where it will charge, where it will land, what it is about to throw */
function drawTelegraphs(boss) {
  const floor = SURFACE * T, t = G.time, cx = boss.x + boss.w / 2, mouth = boss.y + 10;
  const blink = Math.floor(t * 12) % 2 ? '#ff5c74' : '#fff59a';
  const bang = () => { disc(ctx, cx, boss.y - 26, 6, 7, '#2b0a18'); text('!', cx, boss.y - 31, 10, blink, 'center'); };
  if ((boss.state === 'charge' || boss.state === 'slide') && boss.wind > 0 && !isFlyer(boss)) {
    for (let i = 0; i < 7; i++) {
      const x = cx + boss.dir * (boss.w * .6 + i * 22 + (t * 90) % 22);
      poly(ctx, [[x - boss.dir * 5, floor - 9], [x + boss.dir * 3, floor - 5], [x - boss.dir * 5, floor - 1], [x - boss.dir * 2, floor - 5]], 'rgba(255,92,116,' + (.9 - i * .1) + ')');
    }
    bang();
  }
  if (boss.state === 'leap' && boss.wind > 0) {              // the crouch: a ring closes on where it will come down
    const lx = clamp(boss.aimX + 5, boss.w / 2, G.level.w * T - boss.w / 2), k = clamp(boss.wind / .46, 0, 1), r = boss.w * (.55 + k * .5);
    disc(ctx, lx, floor - 1, boss.w * .5, 4, 'rgba(20,4,16,.4)'); ctx.strokeStyle = blink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(lx, floor - 1, r, 6, 0, 0, TAU); ctx.stroke(); bang();
  }
  if (boss.state === 'roar' && boss.wind > 0 && boss.roars > 0) { for (let i = 0; i < 3; i++) { const k = 1 - ((t * 1.8 + i / 3) % 1); ctx.save(); ctx.globalAlpha *= (1 - k) * .75; ctx.translate(cx + boss.dir * boss.w * .3, mouth + 6); ctx.scale(boss.dir, 1); crescent(8 + k * 38, -.75, .55, 3.4 - k * 1.6, i % 2 ? '#ffe0a4' : '#fff6e2'); ctx.restore(); } bang(); }
  for (const s of G.shots) if (!s.friendly && s.vy > 0 && (s.kind === 'rock' || s.kind === 'icicle') && boss.state === 'rain') { const k = clamp(1 - (floor - s.y) / 200, .25, 1); ctx.strokeStyle = 'rgba(255,92,116,' + k + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, floor - 1, 13 - k * 5, 3, 0, 0, TAU); ctx.stroke(); }      // where each one will land
  if (boss.dizzy > 0) for (let i = 0; i < 5; i++) { const a = t * 4.4 + i * TAU / 5; drawStar(cx + Math.cos(a) * boss.w * .5, boss.y - 7 + Math.sin(a) * 5, Math.sin(a) > 0 ? 4 : 3, a); }
  for (const w of boss.waves || []) drawRoarWave(w, floor, t);
  if (boss.under) return;
  if (boss.state === 'leap' && !boss.onGround) {
    const h = floor - (boss.y + boss.h), root = boss.vy * boss.vy + 2 * GRAV * Math.max(0, h);
    const air = (-boss.vy + Math.sqrt(root)) / GRAV;
    const lx = clamp(cx + boss.vx * air, boss.w / 2, G.level.w * T - boss.w / 2), r = boss.w * (.75 - clamp(air, 0, .9) * .25);
    disc(ctx, lx, floor - 1, r, 4, 'rgba(20,4,16,.55)');
    ctx.strokeStyle = blink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(lx, floor - 1, r + 3, 6, 0, 0, TAU); ctx.stroke();
  }
  if (boss.state === 'volley' && boss.shots > 0 && boss.fire > 0 && G.player) {
    const k = 1 - clamp(boss.fire / .5, 0, 1), p = G.player, a = Math.atan2(p.y - mouth - 30, p.x - cx);
    softGlow(cx, mouth, 6 + k * 10, '#ff8a3b', .9);
    for (let i = 2; i < 9; i++) { ctx.fillStyle = 'rgba(255,230,140,' + (.8 - i * .08) + ')'; ctx.fillRect(cx + Math.cos(a) * i * 11, mouth + Math.sin(a) * i * 11, 2, 2); }
  }
  if (boss.state === 'call') {
    ctx.strokeStyle = KINGDOM[G.biomeIndex].col; ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) { const k = (t * 1.6 + i / 2) % 1; ctx.beginPath(); ctx.ellipse(cx, floor - 2, 10 + k * 46, 3 + k * 9, 0, 0, TAU); ctx.stroke(); }
  }
  if (boss.state === 'idle' && boss.timer < .42 && !(SD && SD.card)) bang();
  else if (boss.state === 'idle' && boss.open > 0 && boss.timer >= .42) {       // out of breath
    for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; disc(ctx, cx - boss.dir * (6 + k * 16), boss.y + 4 - k * 8 + i * 2, 1.6, 2.4, 'rgba(160,225,255,' + (1 - k) + ')'); }
  }
}

function drawEffects__showdown(previous) {
  previous();
  const boss = G.boss;
  if (!boss || !SD || SD.boss !== boss || boss.gone) return;
  if (!boss.umbra && boss.state !== 'dazed' && !SD.free && SD.seen && !SD.card) drawTelegraphs(boss);
  const cx = boss.x + boss.w / 2, mid = boss.y + boss.h / 2;
  if (SD.ring < .7) {
    ctx.strokeStyle = 'rgba(255,92,116,' + (1 - SD.ring / .7) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, mid, 10 + SD.ring * 220, 0, TAU); ctx.stroke();
  }
  if (SD.down !== null && SD.down < .8) {                       // light bursts out of the fallen
    ctx.strokeStyle = 'rgba(255,245,170,' + (1 - SD.down / .8) + ')'; ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + SD.down, r = 16 + SD.down * 130; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * .5, mid + Math.sin(a) * r * .5); ctx.lineTo(cx + Math.cos(a) * r, mid + Math.sin(a) * r); ctx.stroke(); }
  }
  for (const q of SD.pops) {
    ctx.globalAlpha = clamp((.9 - q.t) * 2.5, 0, 1);
    text('-' + q.n, q.x, q.y - easeOut(clamp(q.t * 2, 0, 1)) * 18, q.n > 1 ? 15 : 11, q.n > 1 ? '#fff59a' : '#ffffff', 'center');
    ctx.globalAlpha = 1;
  }
}

/* the health bar: a portrait, one notch per hit point, and a pale trail showing what was just lost */
function drawBossBar(boss) {
  const S = showdown(), bw = 236, by = 31;
  const jolt = S.quake > 0 ? Math.sin(S.quake * 80) * S.quake * 9 : 0;
  const bx = W / 2 - bw / 2 + jolt, frac = boss.hp / boss.maxHp;
  S.chip = frac > S.chip ? frac : Math.max(frac, S.chip - .004);
  const fill = S.card ? Math.min(frac, S.card.t / (S.card.dur * .8)) : frac;
  const edge = S.rage ? '#ff5c74' : '#e58bff';
  panel(bx, by - 3, bw, 30, 'rgba(20,12,36,.88)', edge);
  ctx.save();
  ctx.beginPath(); ctx.rect(bx + 3, by, 27, 24); ctx.clip();
  ctx.fillStyle = S.rage ? '#4a0f24' : '#32164a'; ctx.fillRect(bx + 3, by, 27, 24);
  drawAnimal(boss.kind, bx + 16, by + 23, boss.kind === 'giraffe' ? 1.1 : 1.5, false, G.time, boss.state === 'dazed' ? 'free' : 'evil', false, 1, 1);
  ctx.restore();
  if (boss.king) drawCrown(bx + 16, by + 4, .9, G.time);
  const x = bx + 35, w = bw - 41, mad = S.rage && boss.hp > 0;
  text(boss.name + (mad ? '  \u2022  ENRAGED' : ''), x + w / 2, by + 1, 8, mad ? Math.floor(G.time * 5) % 2 ? '#ff5c74' : '#ffb3b3' : '#f3d5ff', 'center');
  ctx.fillStyle = '#2a0d38'; ctx.fillRect(x, by + 13, w, 8);
  if (!S.card) { ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x, by + 13, w * S.chip, 8); }
  ctx.fillStyle = S.flash > 0 ? '#ffffff' : S.rage ? '#ff3b5c' : '#e0364f'; ctx.fillRect(x, by + 13, w * fill, 8);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, by + 13, w * fill, 2);
  ctx.fillStyle = 'rgba(14,6,28,.9)';
  for (let i = 1; i < boss.maxHp; i++) ctx.fillRect(x + w * i / boss.maxHp - .5, by + 13, 1, 8);
  const say = S.seen && !S.card && !G.cine && bossSays(boss); if (!say) return;
  const a = wide(say[0], 9), c = wide(say[1], 8), tw = a + c + 22, tx = Math.round(W / 2 - tw / 2), hit = say[0] === 'TIRED' || say[0] === 'DIZZY';
  ctx.fillStyle = hit ? 'rgba(20,70,34,.92)' : 'rgba(70,18,24,.92)'; ctx.fillRect(tx, by + 30, tw, 15); ctx.fillStyle = say[2]; ctx.fillRect(tx, by + 44, tw, 1.5);
  text(say[0], tx + 7, by + 32, 9, say[2]); text(say[1], tx + 14 + a, by + 33, 8, '#fff');
}

function drawHUD__showdown(previous, ...args) {
  previous(...args);
  const S = SD, boss = G.boss;
  if (!S || S.boss !== boss || !boss || G.paused || G.cine) return;
  if (S.ring < .25) { ctx.fillStyle = 'rgba(255,60,90,' + (.35 * (1 - S.ring / .25)) + ')'; ctx.fillRect(-OX, -OY, VW, VH); }
  if (S.ring < 1.4 && !boss.gone) text('ENRAGED!', W / 2, 84, 18, '#ff5c74', 'center');
  if (S.down !== null) {
    if (S.down < .2) { ctx.fillStyle = 'rgba(255,255,255,' + (.8 * (1 - S.down / .2)) + ')'; ctx.fillRect(-OX, -OY, VW, VH); }
    if (S.down < 1.6 && !boss.umbra) showBand(S.down, 1.6, boss.king ? 'KING SUBDUED' : 'GUARDIAN DOWN', 'Hurry, break the shadow\u2019s hold!', '#fff59a');
  }
  if (S.free && S.free.t > .5) showBand(S.free.t - .5, 9, 'FREED!', (boss.king ? boss.name : guardOf(G.biomeIndex, G.levelIndex).name) + ' is free of the shadow', '#9dff8a');
}

function showBand(t, dur, big, small, color, over) {
  const fade = clamp(Math.min(t * 5, (dur - t) * 4), 0, 1), slide = (1 - easeOut(clamp(t * 2.6, 0, 1))) * 160;
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(10,4,22,.76)'; ctx.fillRect(-OX, 62, VW, 56);
  ctx.fillStyle = color; ctx.fillRect(-OX, 62, VW, 2); ctx.fillRect(-OX, 116, VW, 2);
  if (over) text(over, W / 2 - slide, 66, 8, '#d9c2ff', 'center');
  text(big, W / 2 + slide, over ? 78 : 73, big.length > 24 ? 14 : 19, color, 'center');
  text(small, W / 2 - slide * .5, over ? 103 : 99, 9, '#fff', 'center');
  ctx.restore();
}

/* ---------- one shape flows into the next ---------- */
function Player_setForm__smooth(previous, form, silent) {
  const was = this.form, ok = previous.call(this, form, silent);
  if (ok && was && !form && !silent) this.ghost = { kind: was, x: this.x + this.w / 2, y: this.y + this.h, dir: this.dir, at: this.t };
  return ok;
}

function Player_tryPossess__smooth(previous) {
  const e = this.possessTarget(), was = this.form;
  const from = e && e !== G.boss ? [e.x + e.w / 2, e.y + e.h] : null;
  previous.call(this);
  if (from && e.dead) this.glide = { dx: from[0] - this.x - this.w / 2, dy: from[1] - this.y - this.h, at: this.t };
}

function Player_draw__smooth(previous) {
  if (this !== G.player) { previous.call(this); return; }
  const cx = this.x + this.w / 2, by = this.y + this.h;
  const tilt = this.onGround || this.inWater || this.climbing || G.warp ? 0 : clamp(this.vx * .0007, -.14, .14);
  this.lean = lerp(this.lean || 0, tilt, .25);
  let ox = 0, oy = 0, size = 1;
  const g = this.glide, gk = g ? (this.t - g.at) / .24 : 1;
  if (gk >= 0 && gk < 1) {                              // the animal glides to where Orion stood
    const left = 1 - easeOut(gk);
    ox = g.dx * left; oy = g.dy * left;
    for (let i = 1; i <= 3; i++) fourPoint(cx + g.dx * clamp(left + i * .12, 0, 1), by - 10 + g.dy * clamp(left + i * .12, 0, 1), 4 - i, '#9ff6ff');
  }
  if (this.morph > 0 && !G.warp) { const k = 1 - this.morph / .5; size = 1 - (1 - clamp(k * 2.2, 0, 1)) * .4 + Math.sin(clamp(k * 1.6, 0, 1) * Math.PI) * .12; }
  const h = this.ghost, hk = h ? (this.t - h.at) / .4 : 1;
  if (hk >= 0 && hk < 1) {                              // the freed shape slips away behind him as he hops out
    ctx.globalAlpha = (1 - hk) * .65;
    drawAnimal(h.kind, h.x - h.dir * hk * 18, h.y - hk * 6, 1.25 * (1 - hk * .25), h.dir < 0, this.t, 'free', true);
    ctx.globalAlpha = 1;
    oy -= Math.sin(hk * Math.PI) * 9;
  }
  if (G.finishTimer > 0) oy -= Math.abs(Math.sin(G.finishTimer * 8)) * 7;      // a little victory hop
  ctx.save();
  ctx.translate(cx + ox, by + oy);
  ctx.rotate(this.lean + turnPose(this).lean);
  ctx.scale(size, size);
  ctx.translate(-cx, -by);
  previous.call(this);
  ctx.restore();
}

/* every way into a stage opens with the same iris */
function startLevel__iris(previous, b, l) { previous(b, l); if (G.screen === 'play') G.warp = { phase: 'out', t: 0 }; }
function respawnPlayer__iris(previous) { previous(); if (G.screen === 'play') G.warp = { phase: 'out', t: 0 }; }
