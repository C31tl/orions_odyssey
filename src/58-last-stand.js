/* =====================================================================
   THE LAST STAND  -  the Kings you freed come to help. Each brings the
   animals of his land, and each round of Umbra needs a different gift.
   ===================================================================== */
const UMBRA_LINES = {
  shell: '\u201cNothing gets in. Nothing ever gets in again.\u201d', rush: '\u201cRun, all of you! Run, before they come back!\u201d', sand: '\u201cDown here, nobody can find us.\u201d',
  cold: '\u201cIf you feel nothing, nothing can hurt you.\u201d', storm: '\u201cYou\u2019re one of them. You\u2019ll bring nets.\u201d', heart: '\u201cIf I let go, who will protect them?\u201d'
};
let herd = null, frost = [], kingsHere = [], stand = null;
const HERD_KINDS = ['hyena', 'cheetah', 'hyena'];

/* walk to a side of the arena; true once it is there */
function takeSide(b, dt, speed) {
  const want = b.side > 0 ? G.level.w * T - b.w - 34 : 34, gap = want - b.x; b.y = approach(b.y, b.groundY - b.h, 200 * dt);
  if (Math.abs(gap) < 3) { b.dir = -b.side; return true; }
  b.dir = Math.sign(gap); b.x += b.dir * Math.min(Math.abs(gap), speed * dt); return false;
}
const UMBRA_ROUNDS = {
  /* it calls a herd out of the dark; the herd can be jumped, or turned */
  rush(b, dt, slow) {
    b.side = b.side || 1; const there = takeSide(b, dt, 105);
    if (b.call > 0) { b.call -= dt; if (Math.random() < dt * 30) burst(b.x + b.w / 2 - b.side * rand(20, 60), b.groundY - 2, '#e0a060', 2, 60); if (b.call <= 0) { const x = b.x + b.w / 2 + b.side * 10; herd = { d: -b.side, turned: false, t: 0, slow, beasts: HERD_KINDS.map((k, i) => ({ k, x: x + b.side * i * 92, y: b.groundY })) }; Sound.play('slam'); } }
    else if (there && !herd && b.fire <= 0) { b.call = 1.15; b.fire = 3.1 * slow; Sound.play('roar'); shake(5); }
  },
  /* it follows from below, stops, and comes up */
  sand(b, dt, slow) {
    const p = G.player, floor = b.groundY - b.h, cx = b.x + b.w / 2, D = b.dig || (b.dig = { at: 'sink', t: 0, deep: 0 }); D.t += dt;
    if (D.at === 'sink') { D.deep = approach(D.deep, 1, dt * 1.7); if (Math.random() < dt * 40) burst(cx + rand(-26, 26), b.groundY - 2, '#c99a5c', 1, 70); if (D.deep >= 1) { D.at = 'hunt'; D.t = 0; } }
    else if (D.at === 'hunt') {
      const gap = p.x + p.w / 2 - cx; b.dir = Math.sign(gap) || 1; b.x += b.dir * Math.min(Math.abs(gap), 74 / slow * dt); if (Math.random() < dt * 16) burst(cx - b.dir * 20, b.groundY - 3, '#c99a5c', 1, 50);
      if (D.t > 1.5 && Math.abs(gap) < 12 || D.t > 7) { D.at = 'warn'; D.t = 0; Sound.play('thump'); }
    } else if (D.at === 'warn') { if (Math.random() < dt * 40) burst(cx + rand(-24, 24), b.groundY - 3, '#e0b878', 1, 110); if (D.t > .85 * slow) { D.at = 'up'; D.t = 0; Sound.play('slam'); shake(8); burst(cx, b.groundY - 4, '#c99a5c', 34, 210); } }
    else { D.deep = approach(D.deep, 0, dt * 9); if (D.t > (D.hurt ? 1.5 : 1.15)) { D.at = 'sink'; D.t = 0; D.hurt = false; } }
    b.sunk = b.under = D.deep > .55; b.y = floor + D.deep * (b.h - 15);
  },
  /* shut in ice at one side: a wave along the floor, then icicles from above */
  cold(b, dt, slow) {
    b.side = b.side || 1; const there = takeSide(b, dt, 95); if (!there) return; const p = G.player, cx = b.x + b.w / 2;
    if (b.call > 0) {
      b.call -= dt; if (b.call > 0) return;
      if (b.trick) { frost.push({ wave: true, x: cx - b.side * 34, d: -b.side, v: 128 / slow, t: 0 }); Sound.play('slam'); shake(5); }
      else { [-72, 0, 72].forEach((o, i) => frost.push({ x: clamp(p.x + p.w / 2 + o, 20, G.level.w * T - 20), t: -i * .12, wait: .95 * slow })); Sound.play('warn'); }
      b.trick = !b.trick;
    } else if (b.fire <= 0) { b.trick = b.trick === undefined ? true : b.trick; b.call = .75; b.fire = 3.6 * slow; Sound.play('whoosh'); }
  }
};

function herdTick(dt) {
  const h = herd, b = G.boss, p = G.player; if (!h) return; h.t += dt; const v = h.turned ? 300 : 138 / h.slow;
  for (const q of h.beasts) { q.x += h.d * v * dt; if (Math.random() < dt * 9) burst(q.x - h.d * 9, q.y - 2, h.turned ? '#ffe08a' : '#a06ad0', 1, 40); }
  if (!h.turned && p.form === 'lion' && p.attackTime > 0 && h.beasts.some(q => Math.abs(q.x - p.x - p.w / 2) < 120)) {
    h.turned = true; h.d = -h.d; Sound.cry('lion', 1, .9); shake(6); G.hitStop = Math.max(G.hitStop || 0, .09); for (const q of h.beasts) burst(q.x, q.y - 10, '#ffe08a', 14, 120); floatText(p.x + p.w / 2, p.y - 46, 'They turned!', '#ffe08a');
  }
  if (h.turned) { for (const q of h.beasts) if (b && !b.gone && b.round.id === 'rush' && overlap({ x: q.x - 12, y: q.y - 18, w: 24, h: 18 }, b)) { q.gone = true; burst(q.x, q.y - 10, '#ffe08a', 16, 150); if (!h.hit) { h.hit = true; b.inv = 0; b.side = -b.side; b.fire = Math.max(b.fire, 2.4); b.takeHit('herd', 'lion'); } } }
  else for (const q of h.beasts) if (overlap(p, { x: q.x - 9, y: q.y - 15, w: 18, h: 15 }) && p.inv <= 0) p.hurt(q.x);
  h.beasts = h.beasts.filter(q => !q.gone && q.x > -40 && q.x < G.level.w * T + 330 && !(h.d < 0 ? q.x < -30 : q.x > G.level.w * T + 30 && (h.turned || h.t > 4))); if (!h.beasts.length) herd = null;
}
function frostTick(dt) {
  const p = G.player;
  for (const f of frost) {
    f.t += dt; if (f.wave) { f.x += f.d * f.v * dt; if (Math.random() < dt * 20) burst(f.x, SURFACE * T - 4, '#dff6ff', 1, 60); if (overlap(p, { x: f.x - 7, y: SURFACE * T - 17, w: 14, h: 17 }) && p.inv <= 0) p.hurt(f.x); if (f.x < 4 || f.x > G.level.w * T - 4) f.done = true; }
    else if (f.t > f.wait) { f.done = true; G.shots.push(new Shot('icicle', f.x, Math.max(G.cam.y - 14, 4), 0, 150, false)); }
  }
  frost = frost.filter(f => !f.done);
}

/* ---------- who is here to help ---------- */
const KING_LEDGE = 16, KING_X = [20, 50, 81];               // the low ledges at either end, out of everyone's way
function kingSpot(i, all) { const b = G.boss, end = G.level.w * T; if (all) return i < 3 ? KING_X[i] : end - KING_X[(i - 3) * 2] - 6; return b.x + b.w / 2 > end / 2 ? 44 : end - 44; }
function callKings(fresh) {
  const b = G.boss; if (!b || !b.umbra || !stand) return; const R = b.round;
  kingsHere = (R.king === 'all' ? BIOMES.map(q => q.king) : [R.king]).map((k, i) => ({ k, x: kingSpot(i, R.king === 'all'), y: KING_LEDGE * T, t: fresh ? -.35 - i * .18 : 9 }));
  for (const s of G.shrines) if (s.enemy && s.enemy !== G.friend) { s.enemy.dead = true; if (fresh) burst(s.enemy.x + 7, s.enemy.y + 7, '#fff0b8', 14, 90); }
  G.enemies = G.enemies.filter(e => !e.dead); G.shrines = R.by.map((k, i) => new Shrine(k, stand[i][0], stand[i][1]));
}
function loadStage__lastStand(previous, ...args) {
  herd = null; frost = []; kingsHere = []; stand = null; previous(...args); if (!G.umbraFight || !G.boss) return;
  stand = [G.shrines[1], G.shrines[2]].map(s => [s.x, s.y]); callKings(false);
}
function Umbra_takeHit__lastStand(previous, how, form) {
  const was = this.phase, hp = this.hp; previous.call(this, how, form);
  if (this.phase !== was) {
    herd = null; frost = []; this.call = 0; this.dig = null; this.sunk = this.under = false; this.goal = undefined; this.side = this.x > G.level.w * T / 2 ? 1 : -1; this.vx = this.vy = 0;
    const p = G.player, from = kingsHere[0]; if (p.hp < maxHealth() && from) { p.hp++; stand.gift = { x: from.x, y: from.y - 26, t: 0 }; Sound.play('heart'); } callKings(true);
  } else if (this.hp !== hp) { if (this.round.id === 'cold') this.side = -this.side; if (this.dig) { this.dig.at = 'up'; this.dig.t = 0; this.dig.hurt = true; burst(this.x + this.w / 2, this.groundY - 6, '#c99a5c', 30, 200); } kingsHere.forEach(k => { k.cheer = 1.2; }); }
}
function updatePlay__lastStand(previous, dt) {
  previous(dt); if (!G.umbraFight || !G.boss || G.paused || G.cine || G.confirmLeave || G.screen !== 'play') return;
  if (G.boss.state === 'dazed' || G.boss.gone || G.ending) { herd = null; frost = []; } else if (!(G.hitStop > 0)) { herdTick(dt); frostTick(dt); }
  const k0 = kingsHere[0]; if (k0 && !G.boss.heart && 'rush cold'.includes(G.boss.round.id) && Math.abs(G.boss.x + G.boss.w / 2 - k0.x) < 96) { burst(k0.x, k0.y - 12, '#fff0b8', 16, 100); k0.x = kingSpot(0, false); k0.t = -.25; }      // Umbra is coming this way: over to the other side
  for (const k of kingsHere) { const was = k.t; k.t += dt; k.cheer = (k.cheer || 0) - dt; if (was < 0 && k.t >= 0) { Sound.play('magic'); burst(k.x, k.y - 12, '#fff0b8', 22, 120); } }
  if (stand && stand.gift && (stand.gift.t += dt) > .8) { const p = G.player; burst(p.x + p.w / 2, p.y + 6, '#ff8aa8', 14, 90); stand.gift = null; }
}

/* ---------- painting it ---------- */
function drawMound(b) {
  const cx = b.x + b.w / 2, y = b.groundY, D = b.dig, shiver = D.at === 'warn' ? Math.sin(G.time * 60) * 2 : 0, h = 13 + (D.at === 'warn' ? D.t * 7 : Math.sin(G.time * 9) * 1.5), w = 33;
  if (D.at === 'warn') { softGlow(cx, y - 8, 46, '#ffb04a', .3 + D.t * .5); ctx.strokeStyle = 'rgba(255,190,90,' + (.4 + Math.sin(G.time * 20) * .3) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, y - 1, 40, 5, 0, Math.PI, TAU); ctx.stroke(); }
  poly(ctx, [[cx - w - 3, y + 1], [cx - w * .62 + shiver, y - h * .7], [cx - 7 + shiver, y - h - 1], [cx + 9 + shiver, y - h], [cx + w * .64 + shiver, y - h * .62], [cx + w + 3, y + 1]], '#1a0c26'); poly(ctx, [[cx - w, y + 1], [cx - w * .58 + shiver, y - h * .62], [cx - 6 + shiver, y - h + 1], [cx + 8 + shiver, y - h + 2], [cx + w * .6 + shiver, y - h * .55], [cx + w, y + 1]], '#5c3a7a');
  poly(ctx, [[cx - w * .5 + shiver, y - h * .55], [cx - 6 + shiver, y - h + 1], [cx + 8 + shiver, y - h + 2], [cx + w * .4 + shiver, y - h * .62], [cx + 3 + shiver, y - h * .55]], '#a868d8');
  for (const d of [-1, 1]) { ctx.strokeStyle = '#8a6248'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + d * 7 + shiver, y - h + 3); ctx.lineTo(cx + d * 12 + shiver, y - h - 7); ctx.lineTo(cx + d * 10 + shiver, y - h - 13); ctx.moveTo(cx + d * 12 + shiver, y - h - 7); ctx.lineTo(cx + d * 18 + shiver, y - h - 10); ctx.stroke(); }
}
function Umbra_draw__lastStand(previous) {
  const b = this, D = b.dig, cx = b.x + b.w / 2; if (b.gone) return;
  if (D && b.round.id === 'sand' && b.state !== 'dazed') {
    if (D.deep > .9) { drawMound(b); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(b.x - 90, b.groundY - 220, b.w + 180, 220); ctx.clip(); previous.call(this); ctx.restore(); return;
  }
  previous.call(this); if (b.state === 'dazed') return;
  if (b.round.id === 'cold') {
    const hurt = 1 - b.hp / b.maxHp, y = b.groundY, up = b.call > 0 ? 1 - b.call / .75 : 0; ctx.save(); ctx.globalAlpha *= .5; const block = [[cx - 40, y], [cx - 44, y - 46], [cx - 30, y - 88], [cx + 6, y - 97], [cx + 36, y - 80], [cx + 43, y - 36], [cx + 39, y]]; poly(ctx, block, '#8fd4f2'); ctx.globalAlpha *= 1.3; poly(ctx, [[cx - 36, y - 44], [cx - 25, y - 82], [cx - 14, y - 86], [cx - 26, y - 40], [cx - 29, y - 8]], '#ffffff'); poly(ctx, [[cx + 22, y - 74], [cx + 31, y - 70], [cx + 34, y - 40], [cx + 27, y - 44]], '#e8fbff'); ctx.restore();
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 1.5; ctx.beginPath(); block.forEach(([x, q], i) => i ? ctx.lineTo(x, q) : ctx.moveTo(x, q)); ctx.stroke();
    if (hurt > 0) { ctx.strokeStyle = '#1d5a80'; ctx.lineWidth = 2; for (const c of [[[-6, -92], [2, -70], [-12, -52], [-2, -30], [-10, -12]], [[2, -70], [20, -58], [14, -40], [30, -24]]]) { ctx.beginPath(); c.forEach(([x, q], i) => i ? ctx.lineTo(cx + x, y + q) : ctx.moveTo(cx + x, y + q)); ctx.stroke(); } }
    if (up > 0) { if (b.trick) { softGlow(cx - b.side * 34, y - 6, 16 + up * 26, '#bff0ff', up); for (let i = 1; i < 5; i++) poly(ctx, [[cx - b.side * (44 + i * 18), y - 8], [cx - b.side * (52 + i * 18), y - 4], [cx - b.side * (44 + i * 18), y]], 'rgba(190,240,255,' + up * .8 + ')'); } else softGlow(cx, y - 96, 14 + up * 26, '#bff0ff', up); }
  }
  if (b.round.id === 'rush' && b.call > 0) { const k = 1 - b.call / 1.15; for (let i = 0; i < 5; i++) { const x = cx - b.side * (52 + i * 20 + (G.time * 40 % 20)); poly(ctx, [[x, b.groundY - 9], [x - b.side * 9, b.groundY - 5], [x, b.groundY - 1]], 'rgba(255,170,80,' + k * (1 - i * .16) + ')'); } }
}
function drawEffects__lastStand(previous) {
  if (G.umbraFight && G.boss && !G.ending && G.screen === 'play') {
    for (const k of kingsHere) {
      if (k.t < 0) continue; const land = clamp(k.t * 2.4, 0, 1), y = k.y - (1 - easeOut(land)) * 46, hop = k.cheer > 0 ? Math.abs(Math.sin(k.cheer * 9)) * 6 : 0, left = G.boss.x + G.boss.w / 2 < k.x; softGlow(k.x, y - 14, 34 + (1 - land) * 40, '#ffe9a8', .35 + (1 - land) * .5); if (land < 1) { ctx.fillStyle = 'rgba(255,240,180,' + (1 - land) * .35 + ')'; ctx.fillRect(k.x - 14, G.cam.y - 10, 28, y - G.cam.y + 10); }
      drawAnimal(k.k, k.x, y - hop, 1.9, left, G.time + k.x, 'free', hop > 0); drawCrown(k.x + (left ? -6 : 6), y - 30 - hop, 1.1, G.time);
    }
    if (herd) for (const q of herd.beasts) { softGlow(q.x, q.y - 9, 22, herd.turned ? '#ffd86b' : '#8a35d0', .45); drawAnimal(q.k, q.x, q.y - Math.abs(Math.sin(herd.t * 14 + q.x * .02)) * 3, 1.5, herd.d < 0, herd.t, herd.turned ? 'free' : 'evil', true); }
    for (const f of frost) {
      const y = SURFACE * T; if (f.wave) { softGlow(f.x, y - 8, 20, '#bff0ff', .5); for (const [o, h] of [[-f.d * 13, 9], [-f.d * 6, 14], [2 * f.d, 18]]) { poly(ctx, [[f.x + o - 5, y], [f.x + o + f.d * 3, y - h], [f.x + o + 5, y]], '#2f7fae'); poly(ctx, [[f.x + o - 3, y], [f.x + o + f.d * 3, y - h + 2], [f.x + o + 1, y]], '#dff8ff'); } }
      else if (f.t > 0) { const k = f.t / f.wait; ctx.strokeStyle = 'rgba(190,240,255,' + (.35 + k * .65) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(f.x, y - 2, 15 - k * 7, 3.6 - k * 1.4, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(f.x, y - 6); ctx.lineTo(f.x, y - 120); ctx.stroke(); ctx.setLineDash([]); }
    }
    if (stand && stand.gift) { const g = stand.gift, p = G.player, k = easeOut(clamp(g.t / .8, 0, 1)); drawHeart(lerp(g.x, p.x + p.w / 2, k) - 4, lerp(g.y, p.y, k) - Math.sin(k * Math.PI) * 30, true); }
  }
  previous();
}
