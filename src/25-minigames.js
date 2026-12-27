/* =====================================================================
   25  SIDE DETOURS: one side-view minigame per kingdom
   Optional. Reaching a goal earns relics; the last goal earns a costume.
   ===================================================================== */
const MINI = { b: 0, phase: 'intro', t: 0, clock: 0, score: 0, hearts: 3, g: null, hurtT: 0, pops: [], won: [], paused: false, combo: 0, banner: null, shake: 0 };

const miniSave = b => (Save.mini || {})[b] || { best: 0, tier: 0 };
const miniUnlocked = b => levelUnlocked(b, 2);                 // the path opens once two levels are done
const miniRelics = () => [0, 1, 2, 3, 4].reduce((n, b) => n + miniSave(b).tier, 0);
function miniPop(s, x, y, color) { MINI.pops.push({ s, x, y, t: 0, c: color || '#fff' }); }
function miniScore(n, x, y, color) { MINI.score += n; miniPop('+' + n, x, y, color || (n > 1 ? '#ffd23f' : '#fff')); Sound.play(n > 2 ? 'star' : 'coin'); }
function miniShout(s, c) { MINI.banner = { s, c: c || '#ffd23f', t: 0 }; }
function miniHurt(why) {                                       // why: shown on screen, so a lost heart is never a mystery
  if (MINI.hurtT > 0) return false;
  MINI.why = why || 'Ouch';
  miniShout(MINI.why + '!', '#ff8a8a');
  MINI.hits[MINI.why] = (MINI.hits[MINI.why] || 0) + 1;
  MINI.hearts--; MINI.hurtT = 1.4; MINI.combo = 0; MINI.shake = .35; Sound.play('hurt');
  return true;
}
const stage3 = (g, time) => Math.min(2, Math.floor(MINI.clock / (time / 3)));
function newStage(g, names) { const s = stage3(g, GAMES[MINI.b].time); if (g.stage !== s) { g.stage = s; if (names[s]) miniShout(names[s], '#bfe9ff'); } return s; }

/* ---------- running a game ---------- */
function startMini(b, dev) {                                  // dev: a test run from the developer menu
  Object.assign(MINI, { dev: !!dev, b, phase: 'intro', t: 0, clock: 0, score: 0, hearts: Save.settings.easy ? 4 : 3, maxHearts: Save.settings.easy ? 4 : 3, why: '', hits: {}, hurtT: 0, pops: [], won: [], paused: false, combo: 0, banner: null, shake: 0, g: GAMES[b].start(miniView()) });
  miniBits = [];
  Keys.clear();
  go('mini');
}

function finishMini() {
  const b = MINI.b, game = GAMES[b], old = miniSave(b), score = MINI.score;
  const tier = game.goals.filter(n => score >= n).length;
  MINI.won = []; MINI.reached = tier;
  if (!MINI.dev) {
    for (let k = old.tier; k < tier; k++) MINI.won.push(k);
    Save.mini = Save.mini || {};
    Save.mini[b] = { best: Math.max(old.best, score), tier: Math.max(old.tier, tier) };
    if (tier === 3) Save.skins[game.skin] = true;
    writeSave();
  }
  MINI.phase = 'over'; MINI.t = 0; MINI.banner = null;
  Keys.clear();
  UI.reset();
  Sound.play(tier ? 'win' : 'deny');
}

function stepMini(dt) {
  const game = GAMES[MINI.b];
  MINI.t += dt; MINI.hurtT = Math.max(0, MINI.hurtT - dt); MINI.shake = Math.max(0, MINI.shake - dt);
  for (const p of MINI.pops) p.t += dt;
  MINI.pops = MINI.pops.filter(p => p.t < .8);
  if (MINI.banner && (MINI.banner.t += dt) > 1.6) MINI.banner = null;
  if (MINI.phase === 'ready' && MINI.t >= 2) { MINI.phase = 'go'; MINI.t = 0; }
  else if (MINI.phase === 'go') {
    game.update(MINI.g, dt, miniView());
    stepBits(dt);
    MINI.clock += dt;
    if (MINI.hearts <= 0 || MINI.clock >= game.time) finishMini();
  }
}

/* A detour runs on the same fixed clock as a level. Reading buttons while drawing lost any press
   that arrived on a frame with no clock tick, which happens constantly on fast screens. */
const miniLive = () => G.screen === 'mini' && !MINI.paused && (MINI.phase === 'ready' || MINI.phase === 'go');
function updateMini(dt) {
  if (G.screen === 'mini' && !MINI.paused && MINI.phase === 'over') { stepMini(dt); return; }
  if (!miniLive()) return;
  if (Keys.pressed('back') || Keys.pressed('pause')) { MINI.paused = true; UI.reset(); Keys.clear(); return; }
  stepMini(dt);
}

function prizeRow(b, y, have) {
  const game = GAMES[b];
  for (let k = 0; k < 3; k++) {
    const x = W / 2 - 110 + k * 110, got = k < have;
    panel(x - 50, y, 100, 52, got ? 'rgba(46,110,74,.95)' : 'rgba(30,22,58,.95)', got ? '#9dff8a' : '#8a5cff');
    text(game.goals[k] + ' ' + game.unit, x, y + 4, 8, '#fff', 'center');
    if (k < 2) drawStar(x, y + 27, 8, 0, got ? '#ffe45c' : '#8b84a8');
    else { drawStar(x - 17, y + 27, 7, 0, got ? '#ffe45c' : '#8b84a8'); drawSprite(orionPreview(game.skin, 'none'), x + 17, y + 39, 1.05, false); }
    text(k < 2 ? '+1 relic' : '+1 relic and skin', x, y + 40, 7, got ? '#dfffd4' : '#c8bfe6', 'center');
  }
}

function miniHud(game, g) {
  panel(6, 6, 116, 34, 'rgba(20,14,38,.85)', '#f5d67b');
  text(MINI.score + ' ' + game.unit, 64, 10, 12, '#ffcf4d', 'center');
  const goal = game.goals.find(n => MINI.score < n);
  text(goal ? 'Next prize at ' + goal : 'Every prize reached!', 64, 27, 7, '#fff', 'center');
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(6, 42, 116, 4);
  ctx.fillStyle = '#9dff8a'; ctx.fillRect(6, 42, 116 * clamp(MINI.score / game.goals[2], 0, 1), 4);
  ctx.fillStyle = '#fff'; for (const n of game.goals) ctx.fillRect(5 + 116 * n / game.goals[2], 41, 2, 6);
  panel(210, 6, 60, 22, 'rgba(20,14,38,.85)', '#f5d67b');
  text(String(Math.max(0, Math.ceil(game.time - MINI.clock))) + 's', W / 2, 11, 11, '#fff', 'center');
  for (let i = 0; i < MINI.maxHearts; i++) drawHeart(W - 12 - (MINI.maxHearts - i) * 18, 8, i < MINI.hearts);
  if (MINI.clock < 7) {                                        // the controls, while you are still learning them
    ctx.save(); ctx.globalAlpha = clamp((7 - MINI.clock) * 1.5, 0, 1);
    const how = DeviceInfo.mobile ? game.touch : game.keys, hw = Math.ceil(wide(how, 8)) + 16; panel(W / 2 - hw / 2, H - 22, hw, 17, 'rgba(20,14,38,.85)', '#8a5cff'); text(how, W / 2, H - 18, 8, '#fff', 'center');
    ctx.restore();
  }
  const m = game.meter && game.meter(g);                       // the game's own gauge
  if (m) {
    panel(W - 112, 26, 106, 24, 'rgba(20,14,38,.85)', m.full ? '#9dff8a' : '#f5d67b');
    text(m.label, W - 59, 29, 7, m.full ? '#9dff8a' : '#fff', 'center');
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(W - 106, 40, 94, 5);
    ctx.fillStyle = m.color; ctx.fillRect(W - 106, 40, 94 * clamp(m.value, 0, 1), 5);
  }
  if (MINI.banner) {
    const k = MINI.banner.t, s = 16 + Math.max(0, .2 - k) * 40;
    ctx.save(); ctx.globalAlpha = clamp((1.6 - k) * 2.5, 0, 1); text(MINI.banner.s, W / 2, 50, s, MINI.banner.c, 'center'); ctx.restore();
  }
}

const PAUSE_BOX = { x: 282, y: 6, w: 24, h: 22 };
function miniPauseButton() {
  const r = PAUSE_BOX;
  panel(r.x, r.y, r.w, r.h, 'rgba(20,14,38,.85)', '#f5d67b');
  ctx.fillStyle = '#fff'; ctx.fillRect(r.x + 8, r.y + 6, 3, 10); ctx.fillRect(r.x + 14, r.y + 6, 3, 10);
  if (Mouse.click && inRect(Mouse, r)) { Mouse.click = false; MINI.paused = true; UI.reset(); Keys.clear(); Sound.play('click'); }
}

function drawMini() {
  const b = MINI.b, game = GAMES[b], t = G.time;
  if (!miniLive() && (Keys.pressed('back') || Keys.pressed('pause'))) {   // during play, updateMini handles these
    Keys.clear();
    if (MINI.paused) { MINI.paused = false; UI.reset(); }
    else { leaveMini(); return; }
  }

  pixelText = []; backdropHeld = false; pixelSize = SCALE * ZOOM;        // one world pixel, exactly as in a level
  const view = miniView();
  drawBackground(BIOMES[b], MINI.g.camX || 0, ROWS * T - view.h, t);
  ctx.save();
  ctx.translate(-OX, -OY); ctx.scale(ZOOM, ZOOM);
  if (MINI.shake > 0) ctx.translate(rand(-1, 1) * MINI.shake * 9, rand(-1, 1) * MINI.shake * 9);
  game.draw(MINI.g, t, view);
  ctx.restore();
  if (MINI.hurtT > 1.1) { ctx.fillStyle = 'rgba(255,40,60,' + (MINI.hurtT - 1.1) + ')'; fillScreen(); }
  pixelate(); pixelSize = 0;

  for (const p of MINI.pops) text(p.s, p.x - OX, p.y - OY - p.t * 26, 13, p.c, 'center');
  if (MINI.phase === 'go' || MINI.phase === 'ready') miniHud(game, MINI.g);
  if (MINI.paused) {
    ctx.fillStyle = 'rgba(8,4,20,.6)'; fillScreen();
    text('Paused', W / 2, 82, 18, '#ffcf4d', 'center');
    UI.button(W / 2 - 60, 116, 120, 24, 'Keep playing', () => { MINI.paused = false; });
    UI.button(W / 2 - 60, 146, 120, 24, MINI.dev ? 'Developer menu' : 'Back to the map', leaveMini, { color: '#3d3660' });
  } else if (MINI.phase === 'intro') {
    ctx.fillStyle = 'rgba(8,4,20,.84)'; fillScreen();
    text(game.name, W / 2, 16, 22, '#ffcf4d', 'center');
    ['GOAL', 'MOVES', 'DANGER'].forEach((tag, i) => {
      const y = 45 + i * 15, col = ['#ffd23f', '#5ce8ff', '#ff6a7a'][i];
      panel(44, y - 2, 48, 13, 'rgba(20,14,38,.9)', col); text(tag, 68, y + 1, 7, col, 'center');
      text(game.tips[i], 100, y, 9, '#fff');
    });
    text(DeviceInfo.mobile ? game.touch : game.keys, W / 2, 95, 8, '#bfe9ff', 'center');
    prizeRow(b, 112, miniSave(b).tier);
    if (miniSave(b).best) text('Your best: ' + miniSave(b).best, W / 2, 176, 8, '#ffe45c', 'center');
    UI.button(W / 2 - 62, 192, 124, 30, 'Start', () => { MINI.phase = 'ready'; MINI.t = 0; UI.reset(); }, { size: 14, color: '#e0364f' });
    UI.button(8, H - 28, 66, 20, '\u2190 Back', leaveMini, { color: '#3d3660' });
  } else if (MINI.phase === 'ready') {
    miniPauseButton();
    text(MINI.t < 1.4 ? 'Ready' : 'Go!', W / 2, 96, 30, '#ffcf4d', 'center');
  } else if (MINI.phase === 'go') {
    UI.list.length = 0;                                        // nothing else to press mid-game
    miniPauseButton();
  } else {
    ctx.fillStyle = 'rgba(8,4,20,.66)'; fillScreen();
    text(MINI.hearts <= 0 ? 'Bumped out!' : 'Time!', W / 2, 24, 20, '#ffcf4d', 'center');
    text(MINI.score + ' ' + game.unit, W / 2, 52, 16, '#fff', 'center');
    const n = MINI.won.length;
    text(MINI.dev ? 'Test run: ' + MINI.reached + ' of 3 goals reached, nothing saved.' : n ? 'New: ' + n + (n > 1 ? ' relics' : ' relic') + (MINI.won.includes(2) ? ' and a new skin!' : '!') : miniSave(b).tier === 3 ? 'All prizes are already yours.' : 'No new prize this time.', W / 2, 78, 9, n ? '#9dff8a' : '#c8bfe6', 'center');
    prizeRow(b, 100, MINI.dev ? MINI.reached : miniSave(b).tier);
    const next = game.goals.find(n => MINI.score < n), worst = Object.entries(MINI.hits).sort((p, q) => q[1] - p[1])[0];
    text([next ? (next - MINI.score) + ' more ' + game.unit + ' for the next goal' : 'Top goal beaten!', worst ? 'Most trouble: ' + worst[0].split(':')[0] : 'Not a scratch!'].join('   \u2022   '), W / 2, 90, 7, '#bfe9ff', 'center');
    if (MINI.won.includes(2)) UI.button(W / 2 - 62, 160, 124, 20, 'Wear it now', () => { Save.outfit = game.skin; writeSave(); ensureSkin(); MINI.won = MINI.won.filter(k => k !== 2); }, { color: '#2f7a57' });
    if (MINI.t > 1.2) {                                        // a moment's grace so a held key does not skip the result
      UI.button(W / 2 - 130, 190, 124, 28, 'Play again', () => { startMini(b, MINI.dev); MINI.phase = 'ready'; }, { size: 13, color: '#e0364f' });
      UI.button(W / 2 + 6, 190, 124, 28, MINI.dev ? 'Developer menu' : 'Back to map', leaveMini, { size: 13, color: '#3d3660' });
    }
  }
}

function leaveMini() {
  if (MINI.dev) Dev.from = null; G.screen = MINI.dev ? 'secretMenu' : 'gallery'; G.screenTime = 0; G.fade = .6; UI.reset();
  G.history = G.history.filter(s => s !== 'mini');
  if (G.history[G.history.length - 1] === G.screen) G.history.pop();
}

document.addEventListener('visibilitychange', () => { if (document.hidden && typeof G !== 'undefined' && G.screen === 'mini' && MINI.phase === 'go') MINI.paused = true; });
window.addEventListener('blur', () => { if (typeof G !== 'undefined' && G.screen === 'mini' && MINI.phase === 'go') MINI.paused = true; });
