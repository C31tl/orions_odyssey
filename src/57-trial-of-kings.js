/* =====================================================================
   THE TRIAL OF KINGS  -  once all five are free they will spar with you:
   one after another, one life, against the clock.
   ===================================================================== */
const Trial = { show: null, moving: false };
const TRIAL_TIMES = [240, 360], TRIAL_NAMES = ['Gold', 'Silver', 'Bronze'], TRIAL_COLS = ['#ffd23f', '#dfe8f5', '#e09a5c'];
const trialMedal = t => t <= TRIAL_TIMES[0] ? 0 : t <= TRIAL_TIMES[1] ? 1 : 2;
const clockOf = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

function startTrial() { G.trial = { i: 0, t: 0 }; trialRound(maxHealth()); }
function trialRound(hp) {
  const q = G.trial; Trial.moving = true; startLevel(q.i, 6); G.trial = q; G.lives = 1; loadStage(2, null, hp); Trial.moving = false;
  const p = G.player; p.x = p.safeX = (G.level.w - 34) * T; p.y = p.safeY = GY - p.h - .01; G.banner = 0; G.cam.x = clamp(p.x - VW / ZOOM / 3, 0, Math.max(0, G.level.w * T - VW / ZOOM));
}
function startLevel__trial(previous, ...args) { if (!Trial.moving) G.trial = null; previous(...args); }
function completeLevel__trial(previous) { if (!G.trial) return previous(); if (G.finishTimer > 0) return; G.trial.won = true; G.finishTimer = 1.4; G.shots = []; Sound.play('win'); }
function jumpTo__trial(previous, screen, history) {
  const q = G.trial; if (!q || screen === 'play') return previous(screen, history);
  if (screen === 'complete' && q.won) {
    q.won = false; if (++q.i < 5) { trialRound(Math.min(maxHealth(), G.player.hp + 1)); return; }
    const best = Save.trialBest, first = !Save.skins.champion; G.trial = null; Save.trialBest = best ? Math.min(best, q.t) : q.t; Save.skins.champion = true; writeSave();
    Trial.show = { won: true, t: q.t, record: !best || q.t < best, first, at: G.time }; return previous('trial', ['title', 'map']);
  }
  G.trial = null; if (screen === 'gameover') { Trial.show = { won: false, i: q.i, t: q.t, at: G.time }; return previous('trial', ['title', 'map']); }
  previous(screen, history);
}
function updatePlay__trial(previous, dt) { if (G.trial && !G.paused && !G.confirmLeave && !G.dying && !(G.finishTimer > 0)) G.trial.t += dt; previous(dt); }
function drawHUD__trial(previous, ...args) {
  previous(...args); if (!G.trial) return; panel(W - 116, 6, 76, 18, 'rgba(20,16,40,.8)', '#ffd23f'); text(clockOf(G.trial.t) + '   ' + (G.trial.i + 1) + ' / 5', W - 78, 11, 8, '#ffe9a8', 'center');
}

/* ---------- the arena page ---------- */
function drawTrial() {
  const t = G.time, S = Trial.show, best = Save.trialBest; drawBackground(BIOMES[1], t * 4, 0, t); ctx.fillStyle = 'rgba(22,8,34,.6)'; fillScreen();
  text(S ? S.won ? 'All Five Kings!' : BIOMES[S.i].kingName + ' wins this time' : 'Trial of Kings', W / 2, 16, 21, '#ffcf4d', 'center');
  text(S ? S.won ? S.record ? 'A new best time!' : 'Best time: ' + clockOf(best) : 'You made it to round ' + (S.i + 1) + ' of 5.' : 'Five Kings in a row. One life. Beating one gives you a heart back.', W / 2, 46, 9, '#fff', 'center');
  softGlow(W / 2, 138, 130, '#ffb84a', .3); disc(ctx, W / 2, 158, 196, 15, '#2a1236'); disc(ctx, W / 2, 154, 192, 13, '#7a4a2a'); disc(ctx, W / 2, 152, 188, 11, '#c98b4e');
  BIOMES.forEach((b, i) => {
    const x = W / 2 + (i - 2) * 74, y = 154 - (2 - Math.abs(i - 2)) * -1.5, beaten = S && (S.won || i < S.i), hop = beaten && S.won ? Math.abs(Math.sin(t * 4 + i)) * 7 : 0;
    disc(ctx, x, y, 21, 3, 'rgba(20,6,16,.4)'); drawAnimal(b.king, x, y - hop, 2.5, i > 2, t + i, 'free', !!hop); drawCrown(x + (i > 2 ? -9 : 9), y - 39 - hop, 1.5, t); text(b.name, x, 172, 8, beaten ? '#9dff8a' : '#ffe9c8', 'center');
  });
  if (S && S.won) { const m = trialMedal(S.t); text(clockOf(S.t), W / 2 - 14, 189, 17, '#fff', 'right'); drawStar(W / 2 + 6, 198, 10, 0, TRIAL_COLS[m]); text(TRIAL_NAMES[m], W / 2 + 22, 191, 13, TRIAL_COLS[m]); if (S.first) text('You earned a new outfit: Kings\u2019 Champion', W / 2, 215, 8, '#9dff8a', 'center'); }
  else {
    [['Gold', 'under ' + clockOf(TRIAL_TIMES[0])], ['Silver', 'under ' + clockOf(TRIAL_TIMES[1])], ['Bronze', 'finish']].forEach(([n, w], i) => { const x = W / 2 + (i - 1) * 104, s = n + ': ' + w, k = wide(s, 8) + 14; drawStar(x - k / 2 + 4, 196, 5, 0, TRIAL_COLS[i]); text(s, x - k / 2 + 14, 192, 8, TRIAL_COLS[i]); });
    text(best ? 'Best time: ' + clockOf(best) : Save.skins.champion ? '' : 'Prize: the Kings\u2019 Champion outfit', W / 2, 212, 8, '#fff', 'center');
  }
  UI.button(W / 2 - 146, 232, 140, 28, S ? 'Try Again' : 'Begin', () => startTrial(), { size: 13, color: '#e0364f' });
  UI.button(W / 2 + 6, 232, 140, 28, 'World Map', () => { Trial.show = null; jumpTo('map', ['title']); }, { size: 13 });
}
function frameDraw__trial(previous, dt) {
  if (G.screen !== 'trial') return previous(dt);
  beginFrame(); UI.begin(); drawTrial(); if (G.fade > 0) { G.fade = Math.max(0, G.fade - dt * 2); if (pixelText) pixelate(); ctx.fillStyle = 'rgba(0,0,0,' + G.fade + ')'; fillScreen(); }
  if (Keys.pressed('back')) { Trial.show = null; jumpTo('map', ['title']); } else UI.update(); Keys.clear(); Mouse.click = false; return true;
}
