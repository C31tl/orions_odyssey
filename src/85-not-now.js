/* =====================================================================
   NOT NOW  -  whenever a move or a power-up will not work, the game says so, and says why.
   ===================================================================== */
const REFUSAL = /required!$|with projectiles!$|different animal|^Not enough room|^Possess an animal|^No effect|^None left|^No Comet|^No shields|^Still active|^Not |^No |^Land first|^Out of breath|^Daze |^Catch |^Too hard/;
function floatText__refusal(previous, x, y, str, color) {  // the same answer is not given twice in one breath
  if (REFUSAL.test(str)) { const at = G.saidNo || (G.saidNo = {}); if (Math.abs(G.time - (at[str] === undefined ? -9 : at[str])) < 1.1) return; at[str] = G.time; } previous(x, y, str, color);
}
function refuse(p, why) { if (!G.saidNo || !(Math.abs(G.time - (G.saidNo[why] === undefined ? -9 : G.saidNo[why])) < 1.1)) Sound.play('deny'); floatText(p.x + p.w / 2, p.y - 14, why, '#ff9aa9'); }

const moveState = p => [p.attackTime > 0 ? p.attackTime : 0, p.attackCool > 0 ? p.attackCool : 0, p.dashTime, p.diving, p.sliding, p.neck, p.rush, p.roll, p.ball, p.trickCool > 0 ? p.trickCool : 0, p.beamCool > 0 ? p.beamCool : 0, p.gustAt, p.lifts, p.x, p.y, p.vx, p.vy, G.shots.length, G.movers.length];
function whyNot(p) {
  if (p.oops || p.stun > 0 || G.dying || G.ending || !p.form) return null; const a = ANIMALS[p.form], cool = Math.max(p.attackCool || 0, p.trickCool || 0, p.beamCool || 0);
  if (p.form === 'monkey' && bananaOut(p)) return null; if (p.under) return 'Not while digging'; if (p.winded) return 'Out of breath! Wait a moment'; if (!p.dashReady && !p.onGround && !p.inWater && (a.attack === 'dash' || isBird(p.form) || p.form === 'panther')) return 'Land first, then dash again';
  if (cool > .55) return 'Not ready yet'; if (cool > 0) return null; if (p.inWater) return 'Not in the water'; if (p.climbing) return 'Not while climbing'; if (bossFight()) return 'Not in a boss fight'; return p.onGround ? 'Not on the ground' : 'Not in the air';
}
function Player_attack__saysWhy(previous) {
  if (this !== G.player) return previous.call(this); const busy = this.dashTime > 0 || this.neck || this.roll || this.rush || this.ball || this.sliding || this.diving, was = moveState(this), no = busy ? null : whyNot(this), pound = this.form === 'gorilla' && !this.onGround && !this.inWater && !this.climbing && bossFight() && !(this.attackCool > 0); previous.call(this);
  if (pound && !G.level.saidPound) { G.level.saidPound = true; refuse(this, 'No ground pound in a boss fight'); return; }
  const now = moveState(this); if (no && was.every((v, i) => v === now[i])) refuse(this, no);
}
function Player_tryPossess__saysWhy(previous) {
  if (this !== G.player || this.possessTarget() || this.oops || this.under || G.dying) return previous.call(this); const was = this.form; previous.call(this); if (this.form !== was) return; const b = G.boss;
  if (b && !b.gone && Math.abs(b.x + (b.w || 0) / 2 - this.x) < 110) { refuse(this, b.umbra ? 'Not Umbra. Nobody can hold a shadow' : 'Daze ' + (b.king ? 'the king' : 'the guardian') + ' first'); return; }
  refuse(this, G.enemies.some(e => !e.dead && e.state === 'active' && Math.hypot(e.x - this.x, e.y - this.y) < 110) ? 'Daze it first, then possess it' : 'No dazed animal close enough');
}
function Player_update__saysWhy(previous, dt) {
  const p = this, a = p.form && ANIMALS[p.form], spent = p === G.player && a && a.flaps && !p.onGround && !p.inWater && !p.climbing && !p.riding && !p.oops && p.flaps >= wingBeats(p) && (Keys.pressed('jump') || Keys.pressed('jumpAlt')), vy = p.vy; previous.call(p, dt);
  if (!spent || p.vy < vy - 60 || p.onGround) return; const ty = Math.floor((p.y + p.h) / T); for (let k = 0; k < 3; k++) if (isSolidTile(tileAt(Math.floor((p.x + p.w / 2) / T), ty + k))) return; refuse(p, inOpenSky(p) ? 'No flaps left. Fly through a ring!' : 'No flaps left');
}
