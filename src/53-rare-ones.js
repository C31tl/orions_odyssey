/* =====================================================================
   THE RARE ONES  -  one powerful animal for each kingdom. About one stage in
   fourteen has one, in place of an ordinary animal. It takes two hits to daze,
   and it is worth it.
   ===================================================================== */
const RARE_OF = ['stag', 'rhino', 'panther', 'snowleopard', 'crocodile'], RARE_CHANCE = .07;      // the same in every kingdom
const isRare = kind => RARE_OF.includes(kind);

function loadStage__rare(previous, s, form, hp) {
  previous(s, form, hp);
  if (G.tutorial || G.umbraFight || !Dev.rare && !twistNow('rare') && (G.biomeIndex === 0 && G.levelIndex === 0 || Math.random() >= RARE_CHANCE)) return;
  spawnRare();
}
function spawnRare() {
  const roomy = e => runway({ x: e.x, y: SURFACE * T - 14, w: 14, h: 14, dir: 1 }, 1, 40) || runway({ x: e.x, y: SURFACE * T - 14, w: 14, h: 14, dir: -1 }, -1, 40);
  const list = G.enemies.filter(e => !e.shrine && e.x > 26 * T && Math.abs(e.y + e.h - SURFACE * T) < 20 && roomy(e)); if (!list.length) return false;
  const old = choice(list); G.enemies[G.enemies.indexOf(old)] = new Enemy(RARE_OF[G.biomeIndex], old.x, old.y + old.h); return true;
}

/* the first hit only makes it angry */
function Enemy_takeHit__rare(previous, how, dir) {
  if (!isRare(this.kind) || this.toughness === 0) { if (isRare(this.kind)) this.toughness = 1; previous.call(this, how, dir); return; }
  this.toughness = 0; this.inv = .7; this.strike = null; this.vx = dir * 60; this.vy = -90; this.onGround = false; this.flashed = .3; this.strikeCool = .5; this.foiled = 0;
  G.hitStop = .07; shake(4); Sound.play('stomp'); Sound.cry(this.kind, .8, 1); burst(this.x + this.w / 2, this.y + 4, '#ffd23f', 12, 110); floatText(this.x + this.w / 2, this.y - 30, 'One more!', '#ffd23f');
}

function updatePlay__rare(previous, dt) {
  previous(dt); const p = G.player; if (G.screen !== 'play' || !p) return;
  for (const e of G.enemies) if (isRare(e.kind) && !e.dead) {
    e.inv = Math.max(0, e.inv - dt); e.flashed = Math.max(0, (e.flashed || 0) - dt);
    if (!e.announced && e.state === 'active' && Math.abs(e.x - p.x) < 190) { e.announced = true; Sound.play('magic'); Sound.cry(e.kind, .8, 1); floatText(e.x + e.w / 2, e.y - 26, 'Rare: ' + e.a.name + '!', '#ffd23f'); }
  }
}

/* bigger than the rest, with motes of gold about it */
function Enemy_draw__rare(previous) {
  if (!isRare(this.kind)) { previous.call(this); return; }
  const cx = this.x + this.w / 2, by = this.y + this.h, evil = this.state === 'active';
  softGlow(cx, by - 12, 26, '#ffc94a', .26 + Math.sin(this.t * 2.4) * .06);
  ctx.save(); ctx.translate(cx, by); ctx.scale(1.22, 1.22); ctx.translate(-cx, -by); previous.call(this); ctx.restore();
  if (this.flashed > 0) softGlow(cx, by - 12, 24, '#ffffff', this.flashed * 2.6);
  for (let i = 0; i < 5; i++) { const k = (this.t * .45 + i * .2) % 1; fourPoint(cx + Math.sin(i * 2.6 + this.t * .7) * 15, by - 4 - k * 28, 2.3 * Math.sin(k * Math.PI), i % 2 ? '#fff3b0' : '#ffd23f'); }
  if (evil) for (let i = 0; i < 2; i++) disc(ctx, cx - 3 + i * 6, this.y - 13, 1.7, 1.7, i < (this.toughness === 0 ? 1 : 2) ? '#ffd23f' : '#4a3a5c');      // how many hits it has left
}

/* ---------- kings underground, and roars you can see ---------- */
function drawBossMound(b) {
  const cx = b.x + b.w / 2, y = b.y + b.h, c = groundLook(Math.floor(cx / T)), mark = b.bur && b.bur.at === 'mark', k = mark ? clamp(b.bur.t / .5, 0, 1) : 0, wob = Math.sin(b.t * 26) * (1 + k * 1.5);
  poly(ctx, [[cx - 24, y + 1], [cx - 17, y - 6 + wob * .5], [cx - 8, y - 11 - k * 4], [cx + 1, y - 13 - k * 5 + wob], [cx + 10, y - 10 - k * 4], [cx + 18, y - 5 - wob * .5], [cx + 25, y + 1]], c.groundDark);
  poly(ctx, [[cx - 20, y + 1], [cx - 13, y - 5], [cx - 5, y - 9 - k * 4], [cx + 3, y - 10 - k * 5 + wob], [cx + 9, y - 6], [cx + 16, y + 1]], c.ground);
  for (let i = 0; i < 5; i++) { const x = cx - 14 + i * 7; ctx.strokeStyle = c.groundDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 4 - (i % 2) * 3); ctx.stroke(); }
  if (mark) { const blink = Math.floor(G.time * 12) % 2 ? '#ff5c74' : '#fff59a'; ctx.strokeStyle = blink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx, y - 1, b.w * (1 - k * .35), 6, 0, 0, TAU); ctx.stroke(); disc(ctx, cx, y - 34, 6, 7, '#2b0a18'); text('!', cx, y - 39, 10, blink, 'center'); }
}
function drawRoarWave(w, floor, t) {
  const a = clamp((330 - w.r) / 120, 0, 1); ctx.save(); ctx.globalAlpha *= a;
  for (const d of [-1, 1]) {
    const x = w.x + d * w.r; softGlow(x, floor - 7, 20, '#ffb14a', .5);
    poly(ctx, [[x - d * 12, floor], [x - d * 6, floor - 9], [x + d * 2, floor - 15 - Math.sin(t * 30) * 1.5], [x + d * 6, floor - 6], [x + d * 4, floor]], '#e8762c');
    poly(ctx, [[x - d * 7, floor], [x - d * 3, floor - 6], [x + d * 2, floor - 11], [x + d * 4, floor]], '#ffe29a');
    for (let i = 1; i < 4; i++) { ctx.fillStyle = 'rgba(240,190,120,' + (.5 - i * .13) + ')'; ctx.fillRect(x - d * (10 + i * 8) - 2, floor - 3 - (i % 2) * 3, 4, 3); }
  }
  ctx.restore();
}
