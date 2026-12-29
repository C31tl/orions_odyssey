/* =====================================================================
   FREE FLIGHT  -  a cheat for testing. With it switched on in the dev menu,
   F lifts Orion (or whoever he is) out of the rules: through walls, past
   every danger, anywhere on the stage. F again, or Place Here, and the level
   carries on from that spot. The world keeps moving meanwhile.
   ===================================================================== */
const Fly = { cheat: false, on: false, who: null, x: 0, y: 0, form: null };
const flying = p => Fly.on && p === G.player;
const flyReady = () => Fly.cheat && G.screen === 'play' && G.player && !G.paused && !G.confirmLeave && !G.cine && !G.warp && !G.dying && !G.tutorial && !G.trial && !G.tester;
function flyStart() { const p = G.player; Object.assign(Fly, { on: true, who: p, x: p.x, y: p.y, form: p.form }); if (SD && SD.card) SD.card = null; Sound.play('flap'); }
/* set down where he is, or, inside something solid, in the nearest gap */
function flyEnd() {
  Fly.on = false; const p = G.player; if (!p) return; let spot = null;
  for (let r = 0; r < 26 * T && !spot; r += 4) for (let a = 0; a < (r ? 16 : 1); a++) { const x = Fly.x + Math.sin(a * TAU / 16) * r, y = Fly.y - Math.cos(a * TAU / 16) * r; if (x < 0 || x + p.w > G.level.w * T || y + p.h > ROWS * T || boxHitsSolid(x, y, p.w, p.h)) continue; spot = [x, y]; break; }
  if (spot) [p.x, p.y] = spot; Object.assign(p, { vx: 0, vy: 0, onGround: false, oops: null, inv: Math.max(p.inv, 1), flaps: 0, sink: 0 }); p.safeX = p.x; p.safeY = p.y; Sound.play('land');
}
function flyStage(d) {                                    // -1 or 1, on through the levels and the kingdoms
  const n = clamp((G.biomeIndex * 7 + G.levelIndex) * 3 + G.stageIndex + d, 0, 104), b = Math.floor(n / 21), l = Math.floor(n / 3) % 7, s = n % 3, form = G.player.form, hp = G.player.hp;
  if (b !== G.biomeIndex || l !== G.levelIndex) startLevel(b, l); G.taken = new Set(); G.respawnAt = null; loadStage(s, form, hp); G.cine = null; G.fade = .6;
}
const flyRects = () => { const w = [62, 62, 62], x0 = DeviceInfo.mobile ? W / 2 - 100 : W - 206, y = DeviceInfo.mobile ? 58 : H - 25; return [0, 1, 2].map(i => ({ x: x0 + i * 69, y, w: w[i], h: 19 })); };
const FLY_LABELS = () => ['\u2190 Stage', Fly.on ? 'Place Here' : 'Fly', 'Next Stage \u2192'];

function updatePlay__fly(previous, dt) {
  if (Fly.on && (!Fly.cheat || G.screen !== 'play')) Fly.on = false;
  if (!flyReady()) { previous(dt); return; }
  if (Mouse.click) { const i = flyRects().findIndex(r => inRect(Mouse, r)); if (i >= 0) { Mouse.click = false; Sound.play('click'); if (i === 1) Fly.on ? flyEnd() : flyStart(); else if (!G.umbraFight) flyStage(i ? 1 : -1); else Sound.play('deny'); return; } }
  if (Keys.hit.KeyF) { Keys.hit.KeyF = false; Fly.on ? flyEnd() : flyStart(); }
  if (Keys.hit.KeyN && !G.umbraFight) { Keys.hit.KeyN = false; flyStage(1); return; }
  if (!Fly.on) { previous(dt); return; }
  let p = G.player; if (Fly.who !== p) { Fly.who = p; Fly.x = p.x; Fly.y = p.y; Fly.form = p.form; }      // a new stage has begun
  if (Mouse.click && !inRect(Mouse, pauseRect()) && !POWER_UPS.some((_, i) => inRect(Mouse, powerUpRect(i)))) { Mouse.click = false; const mx = mirrored() ? W - Mouse.x : Mouse.x; Fly.x = G.cam.x + mx / camZoom - p.w / 2; Fly.y = G.cam.y + Mouse.y / camZoom - p.h / 2; }
  const v = Keys.down.ShiftLeft || Keys.down.ShiftRight ? 520 : 190, dx = (Keys.is('right') ? 1 : 0) - (Keys.is('left') ? 1 : 0), dy = (Keys.is('downk') ? 1 : 0) - (Keys.is('up') || Keys.is('jump') ? 1 : 0);
  Fly.x = clamp(Fly.x + dx * v * dt, 0, G.level.w * T - p.w); Fly.y = clamp(Fly.y + dy * v * dt, 0, ROWS * T - p.h - 2); if (dx) p.dir = dx;
  const portal = G.portal, items = G.items, hold = () => Object.assign(p, { x: Fly.x, y: Fly.y, vx: 0, vy: 0, onGround: false, oops: null, riding: null, climbing: false, under: false, inWater: false, sink: 0, stun: 0, dashTime: 0 });
  hold(); G.portal = null; G.items = []; previous(dt);      // neither the way out nor anything lying about is touched on the way past
  if (G.player !== p || G.screen !== 'play') return;
  G.portal = portal; G.items = items.concat(G.items); if (p.form !== Fly.form) { Fly.form = p.form; Fly.x = p.x; Fly.y = p.y; } hold(); p.airJump = false;
}
function Player_update__fly(previous, dt) {
  if (!flying(this)) { previous.call(this, dt); return; }
  this.t += dt; this.attackCool = Math.max(0, this.attackCool - dt); this.attackTime = Math.max(0, this.attackTime - dt); this.inv = 0;
  if (Keys.pressed('possess')) this.tryPossess(); if (Keys.pressed('attack')) this.attack(); if (Keys.pressed('release') && this.form) this.setForm(null);
}
function Player_hurt__fly(previous, ...a) { if (!flying(this)) previous.apply(this, a); }
function Player_fallOut__fly(previous, ...a) { if (!flying(this)) previous.apply(this, a); }
function playFilm__fly(previous, ...a) { return Fly.on ? false : previous(...a); }
function Player_draw__fly(previous) {
  if (!flying(this)) { previous.call(this); return; }
  const cx = this.x + this.w / 2, cy = this.y + this.h / 2; softGlow(cx, cy, 26, boxHitsSolid(this.x, this.y, this.w, this.h) ? '#ff7a6a' : '#8fd6ff', .5); previous.call(this);
}
function drawHUD__fly(previous) {
  previous(); if (!flyReady()) return;
  flyRects().forEach((r, i) => { const hot = inRect(Mouse, r), off = i !== 1 && G.umbraFight; buttonFace(r.x, r.y, r.w, r.h, off ? '#4a4658' : i === 1 ? (Fly.on ? DEV_ON : DEV_GO) : DEV_OFF, hot, off); text(FLY_LABELS()[i], r.x + r.w / 2, r.y + 5.5 - (hot ? 1 : 0), 8, off ? '#8d899c' : '#fff', 'center'); });
  if (!Fly.on) return; const line = DeviceInfo.mobile ? 'Tap anywhere to move there' : '[\u2190\u2191\u2193\u2192] Fly  [Shift] Fast  [F] Place  [N] Next stage  or click a spot', w = wide(line, 7) + 16;
  const r = flyRects(), cx = Math.min(W - 6 - w / 2, (r[0].x + r[2].x + r[2].w) / 2), y = r[0].y - 16;
  ctx.fillStyle = 'rgba(16,14,34,.8)'; ctx.fillRect(cx - w / 2, y, w, 13); text(line, cx, y + 3, 7, '#bfe9ff', 'center');
}
