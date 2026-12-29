/* =====================================================================
   THE JOURNEY'S TALLY, AND THE ANIMAL TESTER
   ===================================================================== */

/* every rescue is recorded here, by kind, alongside the per-kingdom totals */
function recordRescue(kind, kingdom, n) {
  Save.possessed[kind] = true;
  Save.freed[kingdom] += n;
  (Save.tally = Save.tally || {})[kind] = (Save.tally[kind] || 0) + n;
}

function updatePlay__journeyClock(previous, dt) {
  if (G.screen === 'play' && !G.paused && !G.confirmLeave && !G.tester) Save.playTime = (Save.playTime || 0) + dt;
  previous(dt);
}

function playTimeText(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = Math.floor(sec) % 60;
  return h ? h + 'h ' + m + 'm' : m ? m + 'm ' + s + 's' : s + 's';
}

/* ---------- the congratulations page, shown after the ending ---------- */
let statsPage = 0, statsFromChecklist = false;                    // same page, looked at part-way through
function showStats() { statsPage = 0; statsFromChecklist = false; jumpTo('stats', ['title']); }
function viewStats() { statsPage = 0; statsFromChecklist = true; jumpTo('stats', ['title', 'gallery']); }
function closeStats() { jumpTo('checklist', ['title', 'gallery']); }

function drawStats() {
  const t = G.screenTime, up = (delay, dur) => easeOut(clamp((t - delay) / (dur || .6), 0, 1));
  nightVista(t);
  for (let i = 0; i < 26; i++) {                         // drifting confetti
    const x = (i * 71.3 + Math.sin(t * .8 + i) * 9) % W, y = (i * 53.7 + t * (9 + i % 5 * 4)) % H;
    ctx.fillStyle = ['#ffcf4d', '#9dff8a', '#8fd6f5', '#ff9ac4'][i % 4];
    ctx.globalAlpha = .55; ctx.fillRect(Math.round(x), Math.round(y), 2, 3);
  }
  ctx.globalAlpha = 1;
  drawCrest(30, 27, .24, .7, t); drawCrest(W - 30, 27, .24, .7, t);
  text(statsFromChecklist ? 'YOUR JOURNEY SO FAR' : 'CONGRATULATIONS!', W / 2, 9, statsFromChecklist ? 18 : 21, '#ffcf4d', 'center');
  const kinds = ANIMAL_ORDER.filter(k => Save.possessed[k]), freed = Save.freed.reduce((a, b) => a + b, 0);
  const relics = [0, 1, 2, 3, 4].reduce((n, b) => n + starsIn(b), 0);
  const all = kinds.length === ANIMAL_ORDER.length;
  text(statsPage ? 'The numbers nobody asked for.' : all ? 'You befriended every animal in the world.' : statsFromChecklist ? 'Every animal you free is counted here.' : 'Your odyssey is complete. Thank you for bringing them home.', W / 2, 34, 8, '#e8e0ff', 'center');

  const turnPage = () => UI.button(W - 128, 238, 116, 24, statsPage ? '\u2190 The Journey' : 'Fun Numbers \u2192', () => { statsPage = 1 - statsPage; if (statsPage) openFun(); G.screenTime = .01; Sound.play('click'); }, { size: 8, color: '#5d3d97' });
  if (statsPage) { drawFunStats(t, up); text('Counted from version 3.9.2 on.', 12, H - 14, 6, '#a9a0c8'); statsButtons(); turnPage(); return; }

  [['Animals saved', String(Math.round(freed * up(.3, 1.4))), '#9dff8a'],
   ['Different kinds', Math.round(kinds.length * up(.5, 1.2)) + ' / ' + ANIMAL_ORDER.length, '#8fd6f5'],
   ['Play time', playTimeText((Save.playTime || 0) * up(.7, 1.2)), '#ffcf4d'],
   ['Star relics', Math.round(relics * up(.9, 1)) + ' / ' + RELICS_IN_ALL, '#ffe45c']].forEach(([label, value, color], i) => {
    const k = up(.2 + i * .2), x = 12 + i * 116, y = 49 + (1 - k) * 14;
    ctx.save(); ctx.globalAlpha = k;
    panel(x, y, 108, 40, 'rgba(20,16,40,.9)', color);
    text(value, x + 54, y + 7, 15, color, 'center');
    text(label, x + 54, y + 27, 7, '#cfd8ff', 'center');
    ctx.restore();
  });

  text('THE FRIENDS YOU MADE', W / 2, 96, 8, '#bdb3d6', 'center');
  ANIMAL_ORDER.forEach((k, i) => {
    const top = i < 16, col = top ? i : i - 16;
    const x = 9 + col * 29, y = top ? 107 : 150, got = Save.possessed[k], k2 = up(1 + i * .05, .35);
    if (!k2) return;
    ctx.save(); ctx.globalAlpha = k2;
    panel(x, y, 27, 40, got ? 'rgba(58,44,104,.95)' : 'rgba(18,14,34,.8)', ANIMALS[k].rare ? '#ffd23f' : got ? '#7f6fc0' : '#3a3258');
    drawAnimal(k, x + 13.5, y + 27, 1.08, false, t + i, got ? 'free' : 'shadow', got);
    const n = (Save.tally || {})[k];
    if (got) text(n ? '\u00d7' + n : 'OK', x + 13.5, y + 30, 7, '#fff59a', 'center');
    else text('?', x + 13.5, y + 30, 7, '#8d86b0', 'center');
    ctx.restore();
  });

  const done = [0, 1, 2, 3, 4].reduce((n, b) => n + levelsDoneIn(b), 0), kings = [0, 1, 2, 3, 4].filter(b => levelDone(b, 6)).length;
  const k = up(2.4);
  ctx.save(); ctx.globalAlpha = k;
  panel(12, 196, W - 24, 36, 'rgba(14,8,30,.92)', '#bfe3ff');
  text('Levels ' + done + ' / 35     Kings freed ' + kings + ' / 5     Secret rooms ' + roomsFound() + ' / ' + ROOMS.length + '     Lives lost ' + (Save.falls || 0) + '     ' + (isHard() ? 'Hard' : Save.settings.easy ? 'Easy' : 'Normal') + ' mode', W / 2, 202, 8, '#fff', 'center');
  const rank = all && relics >= RELICS_IN_ALL ? 'Legendary Spiritwalker' : all ? 'Friend of All Animals' : kinds.length >= 18 ? 'Keeper of the Wild' : 'Spiritwalker';
  text('Your title: ' + rank, W / 2, 217, 9, '#ffcf4d', 'center');
  ctx.restore();
  const counted = Object.values(Save.tally || {}).reduce((a, b) => a + b, 0);
  if (counted < freed) text('Counts and play time start from version 3.0.', 10, H - 12, 6, '#a9a0c8');
  statsButtons(); turnPage();
}
function statsButtons() {
  if (!statsFromChecklist) UI.button(W / 2 - 60, 238, 120, 24, 'Continue', () => jumpTo('credits', ['title']), { size: 10, color: '#397e55' });
  else {
    UI.button(W / 2 - 60, 238, 120, 24, '\u2190 Back', closeStats, { size: 10, color: '#3d3660' });
    if (Keys.pressed('back')) closeStats();
  }
}

function frameDraw__statsPage(previous, dt) {
  if (G.screen !== 'stats') return previous(dt);
  if (G.screenTime === 0) UI.reset();
  beginFrame(); UI.begin(); drawStats(); UI.update(); Keys.clear(); Mouse.click = false; return true;
}

/* ---------- animal tester (admin panel) ----------
   A practice room with one of everything. Nothing done in here is saved:
   the save is copied on the way in and put back on the way out. */
const Tester = { index: 0, backup: null };

function buildTesterStage() {
  const st = emptyStage();
  st.shrines = []; st.switchRequirements = {}; st.gateBarriers = []; st.sig = []; st.spans = []; st.tester = true;
  appendChunk(st, piece(46, g => {
    g.put(3, 1, 'P');
    g.plat(9, 3, 4); g.plat(16, 6, 4); g.plat(23, 9, 4);          // jump heights
    g.coins(10, 4, 2); g.coins(17, 7, 2); g.coins(24, 10, 2);
    g.put(31, 1, 'e'); g.put(36, 1, 'e'); g.put(41, 1, 'e');      // practice targets
  }));
  for (const type of ['break', 'switch', 'tunnel', 'swim']) {
    const c = gateChunk(type, 1, type === 'tunnel' ? 'snake' : null, 1);
    const rows = c.rows.map(r => r.replace(/R/g, ' '));
    appendChunk(st, rows, null, c.ceiling, c.depth);
  }
  appendChunk(st, piece(40, g => {
    g.hill(10, 2, 8);                                              // a wall to climb, dig under or fly over...
    g.plat(3, 3, 3); g.plat(6, 6, 3);                              // ...and steps for everyone else
    g.run(17, 1, 4, '^'); g.run(26, 1, 7, '^'); g.plat(28, 3, 3);  // thorn runs, short and long
  }));
  appendChunk(st, piece(14, () => {}));
  return st;
}

function startTester(kind) {
  if (!Tester.backup) Tester.backup = JSON.stringify(Save);
  if (kind) Tester.index = Math.max(0, ANIMAL_ORDER.indexOf(kind));
  G.biomeIndex = 0; G.biome = BIOMES[0]; G.levelIndex = 0;
  G.tester = true; G.tutorial = false; G.umbraFight = false;
  TW = { kind: null, sky: null, clock: 1e9, list: [] };      // its own daylight, whatever level you came from
  G.lives = 3; G.starMask = 0; G.coinsEarned = 0; G.hitStop = 0; G.heldHits = null; G.runTime = 0;
  G.paused = false; G.confirmLeave = false; G.taken = new Set(); G.respawnAt = null; G.respawn = false;
  loadStage(0, null, maxHealth());
  testerForm(0);
  G.bannerText = 'Animal Tester'; G.bannerSub = 'Nothing here is saved';
  jumpTo('play', ['title']);
}

function testerForm(step) {
  Tester.index = (Tester.index + step + ANIMAL_ORDER.length) % ANIMAL_ORDER.length;
  const kind = ANIMAL_ORDER[Tester.index], p = G.player;
  p.under = null; p.oops = null; p.neck = null;
  if (!p.setForm(kind, true)) {                       // too big for this gap: step out of its nearer end, never up into the rock
    const [w, h] = p.dims(kind, false), foot = p.y + p.h, x0 = p.x;
    for (let d = 4; d < 30 * T; d += 4) {
      const nx = [x0 - d, x0 + d].find(x => x > 0 && x + w < G.level.w * T && !boxHitsSolid(x, foot - h, w, h) && boxHitsSolid(x, foot + 2, w, 2));
      if (nx === undefined) continue;
      p.x = nx; p.y = foot - h; p.w = w; p.h = h; p.vx = p.vy = 0; p.setForm(kind, true);
      break;
    }
    if (p.form !== kind) { Tester.index = Math.max(0, ANIMAL_ORDER.indexOf(p.form)); floatText(p.x + p.w / 2, p.y - 18, 'Not enough room!', '#ff9aa9'); return; }
  }
  if (p.form === kind) floatText(p.x + p.w / 2, p.y - 18, ANIMALS[kind].name, '#9fffe9');
}

function leaveTester() {
  if (!G.tester) return;
  G.tester = false;
  const settings = Save.settings;
  Save = JSON.parse(Tester.backup);
  Save.settings = settings;
  Tester.backup = null;
  writeSave();
}

function testerFoe() {                                     // a wild one of whatever you are, ready to fight
  const p = G.player, kind = ANIMAL_ORDER[Tester.index]; let d = 96; while (d > 24 && boxHitsSolid(p.x + p.dir * d, p.y - 6, 16, 16)) d -= 8;
  G.enemies.push(new Enemy(kind, p.x + p.dir * d, p.y + p.h)); Sound.play('magic'); burst(p.x + p.dir * d + 7, p.y + p.h - 8, '#a24bff', 12, 80);
}

const TESTER_BUTTONS = [
  { x: 92, y: 30, w: 22, h: 20, label: '<', act: () => testerForm(-1) },
  { x: 117, y: 30, w: 106, h: 20, label: '', act: () => openPick('Choose an Animal', ANIMAL_ORDER[Tester.index], false, k => { G.screen = 'play'; testerForm(ANIMAL_ORDER.indexOf(k) - Tester.index); }) },
  { x: 226, y: 30, w: 22, h: 20, label: '>', act: () => testerForm(1) },
  { x: 254, y: 30, w: 50, h: 20, label: 'Add Foe', act: testerFoe },
  { x: 307, y: 30, w: 40, h: 20, label: 'Reset', act: () => startTester() },
  { x: 350, y: 30, w: 38, h: 20, label: 'Exit', act: () => { leaveTester(); Dev.from = null; Dev.tab = 1; G.screen = 'secretMenu'; UI.reset(); } }
];

function updatePlay__tester(previous, dt) {
  if (!G.tester) return previous(dt);
  if (Mouse.click) {
    const b = TESTER_BUTTONS.find(b => inRect(Mouse, b));
    if (b) { Mouse.click = false; b.act(); return; }
  }
  if (Keys.hit.BracketLeft) testerForm(-1);
  if (Keys.hit.BracketRight) testerForm(1);
  G.cine = null;                                      // no story scenes in the practice room
  G.player.hp = maxHealth();
  previous(dt);
}

function drawHUD__tester(previous, ...args) {
  previous(...args);
  if (!G.tester) return;
  const kind = ANIMAL_ORDER[Tester.index];
  for (const b of TESTER_BUTTONS) {
    panel(b.x, b.y, b.w, b.h, 'rgba(20,16,40,.85)', '#7fffe0');
    text(b.label, b.x + b.w / 2, b.y + 6, 8, '#fff', 'center');
  }
  const nw = wide(ANIMALS[kind].name, 8), nx = 170 - (nw + 10) / 2;
  text(ANIMALS[kind].name, nx, 36, 8, '#9fffe9'); poly(ctx, [[nx + nw + 4, 38], [nx + nw + 10, 38], [nx + nw + 7, 42]], '#9fffe9');
}

function frameDraw__tester(previous, dt) {
  if (G.tester && G.screen !== 'play' && G.screen !== 'settings' && G.screen !== 'howto' && G.screen !== 'devPick') leaveTester();
  return previous(dt);
}
