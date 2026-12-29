/* ---------------------------------------------------------------------
   11  MAIN LOOP  -  fixed-timestep simulation, one draw per frame
   --------------------------------------------------------------------- */

/* =====================================================================
   12  EXPANDED POLISH LAYER
   Save slots, biome loading presentation, and improved onboarding.
   ===================================================================== */
const SLOT_KEY = 'orions-odyssey-save-slots-v2';

let activeSaveSlot = 0;

let saveSlots = [null, null, null];

const _loadSaveSingle = loadSave;

const _writeSaveSingle = writeSave;

/* a stored file, whole again: anything missing gets its starting value, anything unreadable is refused */
function wholeSave(d) {
  if (!d || typeof d !== 'object') return null; const f = freshSave(), c = Object.assign(freshSave(), JSON.parse(JSON.stringify(d)));
  c.settings = Object.assign(f.settings, d.settings || {}); c.items = Object.assign(f.items, d.items || {});
  for (const k of ['completed', 'stars']) if (!Array.isArray(c[k]) || c[k].length !== 5 || !c[k].every(Array.isArray)) return null;
  for (const k of ['seen', 'possessed', 'upgrades', 'skins', 'mini', 'scenes']) if (!c[k] || typeof c[k] !== 'object') c[k] = {};
  return c;
}
const BIN_KEY = 'orions-odyssey-last-deleted';              // the last file thrown away, in case it should not have been
const levelsIn = d => d.completed.reduce((n, r) => n + r.filter(Boolean).length, 0);
const blankSave = d => !d || !levelsIn(d) && !d.coins && !Object.keys(d.possessed || {}).length;
function binSave(d) { if (blankSave(d)) return; try { localStorage.setItem(BIN_KEY, JSON.stringify(d)); } catch (e) {} }
function binned() { try { return wholeSave(JSON.parse(localStorage.getItem(BIN_KEY))); } catch (e) { return null; } }

function storedSlots() {
  const raw = localStorage.getItem(SLOT_KEY); if (!raw) return null; const q = JSON.parse(raw);
  return Array.isArray(q.slots) ? { active: clamp(q.active | 0, 0, 2), slots: [0, 1, 2].map(i => wholeSave(q.slots[i])) } : null;
}
function readSaveSlots() {
  try { const q = storedSlots(); if (q) { saveSlots = q.slots; activeSaveSlot = q.active; } }
  catch (e) { try { localStorage.setItem(SLOT_KEY + '-unreadable', localStorage.getItem(SLOT_KEY)); } catch (_) {} saveSlots = [null, null, null]; activeSaveSlot = 0; }      // kept aside, never simply overwritten
}

let savingFailed = false;
function writeSaveSlots() {
  try { localStorage.setItem(SLOT_KEY, JSON.stringify({ active: activeSaveSlot, slots: saveSlots })); savingFailed = false; } catch (e) { savingFailed = true; }
}
/* there is always a file for the journey being played: with none left, this one becomes it */
function ensureSaveSlot() { if (saveSlots[activeSaveSlot]) return; saveSlots[activeSaveSlot] = JSON.parse(JSON.stringify(Save)); writeSaveSlots(); }

loadSave = function () {
  _loadSaveSingle();
  readSaveSlots();
  if (!saveSlots[activeSaveSlot] && saveSlots.some(d => d)) activeSaveSlot = saveSlots.findIndex(d => d);
  if (saveSlots[activeSaveSlot]) Save = wholeSave(saveSlots[activeSaveSlot]);
  else ensureSaveSlot();
};

writeSave = function () {
  _writeSaveSingle();
  try { const q = storedSlots(); if (q) q.slots.forEach((d, i) => { if (i !== activeSaveSlot) saveSlots[i] = d; }); } catch (e) {}      // the game may be open in another tab, playing another file
  saveSlots[activeSaveSlot] = JSON.parse(JSON.stringify(Save));
  writeSaveSlots();
};

function chooseSaveSlot(i, createFresh) {
  ensureSaveSlot(); activeSaveSlot = i;
  if (createFresh || !saveSlots[i]) { Save = freshSave(); saveSlots[i] = JSON.parse(JSON.stringify(Save)); }
  else Save = wholeSave(saveSlots[i]) || freshSave();
  writeSaveSlots();
  _writeSaveSingle();
  galleryBiome = 0; forgetSpots();
  go('title');
}

const filesKept = () => saveSlots.filter(d => d).length;
function deleteSaveSlot(i) {
  if (!saveSlots[i] || filesKept() < 2) return false;       // the last file cannot be thrown away
  binSave(saveSlots[i]); saveSlots[i] = null;
  if (activeSaveSlot === i) { activeSaveSlot = saveSlots.findIndex(d => d); Save = wholeSave(saveSlots[activeSaveSlot]); }
  writeSaveSlots();
  _writeSaveSingle();
  return true;
}
/* a file arriving from outside, or back from the bin, never lands on top of a journey */
function placeSave(d, words) {
  const at = saveSlots.findIndex(blankSave); if (at < 0) { Sound.play('deny'); showToast('All three slots are full. Delete one first.', '#ff9a9a'); return false; }
  saveSlots[at] = d; activeSaveSlot = at; Save = wholeSave(d); writeSaveSlots(); _writeSaveSingle(); galleryBiome = 0; forgetSpots(); Sound.play('click'); showToast(words + (at + 1)); return true;
}

function exportSaveSlot(i) {
  const data = saveSlots[i];
  if (!data) return;
  const payload = JSON.stringify({ game: 'orions-odyssey', version: 1, slot: i, save: data }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'orions-odyssey-slot-' + (i + 1) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importSaveFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const data = parsed && parsed.game === 'orions-odyssey' ? parsed.save : parsed;
      if (!data || typeof data !== 'object' || !Array.isArray(data.completed) || !Array.isArray(data.stars)) throw new Error('Invalid save');
      const clean = wholeSave(data); if (!clean) throw new Error('Invalid save');
      placeSave(clean, 'Save imported into Slot ');
    } catch (e) { Sound.play('deny'); showToast('That file is not a valid Orion save', '#ff9a9a'); }
  };
  reader.readAsText(file);
}

let deleteAsk = -1, savesSeenAt = -9;                       // the slot being asked about, forgotten as soon as the page is left

function drawSaveSlots() {
  if (G.time - savesSeenAt > .3 || G.time < savesSeenAt) { deleteAsk = -1; ensureSaveSlot(); } savesSeenAt = G.time; if (deleteAsk >= 0 && (!saveSlots[deleteAsk] || filesKept() < 2)) deleteAsk = -1;
  pageBackdrop(1, .14);
  panel(36, 22, 408, 226, 'rgba(12,8,30,.94)');
  text('ADVENTURE FILES', W / 2, 34, 19, '#ffcf4d', 'center');
  text('Choose a journey to continue, or start a fresh one.', W / 2, 58, 8, '#d9d1ee', 'center');
  for (let i = 0; i < 3; i++) {
    const x = 52 + i * 126, y = 82, data = saveSlots[i];
    const exists = !!data;
    const done = exists ? data.completed.reduce((n, a) => n + a.filter(Boolean).length, 0) : 0;
    panel(x, y, 116, 111, i === activeSaveSlot ? 'rgba(55,42,91,.95)' : 'rgba(28,22,50,.95)');
    text('SLOT ' + (i + 1), x + 58, y + 9, 9, i === activeSaveSlot ? '#fff59a' : '#fff', 'center');
    if (exists) {
      text(done + ' / 35 levels', x + 58, y + 31, 8, '#c9f4d1', 'center');
      text((data.coins || 0) + ' coins', x + 58, y + 45, 8, '#ffd45c', 'center');
      const animals = Object.keys(data.possessed || {}).filter(k => data.possessed[k]).length;
      text(animals + ' forms found', x + 58, y + 59, 7, '#d9d1ee', 'center');
      UI.button(x + 9, y + 78, 98, 23, 'Continue', () => chooseSaveSlot(i, false), { color: '#2e9d72', size: 8 });
      const only = filesKept() < 2; UI.button(x + 5, y + 113, only ? 106 : 52, 16, 'Export', () => exportSaveSlot(i), { color: '#365d83', size: 7 });
      if (!only) UI.button(x + 59, y + 113, 52, 16, 'Delete', () => { deleteAsk = i; UI.reset(); }, { color: '#65334b', size: 7 });
    } else {
      text('EMPTY SLOT', x + 58, y + 39, 8, '#aaa2bd', 'center');
      UI.button(x + 9, y + 78, 98, 23, 'New Journey', () => chooseSaveSlot(i, true), { color: '#e0364f', size: 8 });
    }
  }
  const lost = binned(), x0 = lost ? 58 : 112;
  if (lost) UI.button(180, 220, 120, 20, 'Undo Delete', () => { if (placeSave(lost, 'Journey restored to Slot ')) { try { localStorage.removeItem(BIN_KEY); } catch (e) {} } }, { size: 8, color: '#2e7d5b' });
  UI.button(x0, 220, 112, 20, 'Import Save', () => {
    let picker = document.getElementById('orion-save-import');
    if (!picker) {
      picker = document.createElement('input'); picker.id = 'orion-save-import'; picker.type = 'file';
      picker.accept = '.json,application/json'; picker.style.display = 'none';
      picker.addEventListener('change', () => { importSaveFile(picker.files && picker.files[0]); picker.value = ''; });
      document.body.appendChild(picker);
    }
    picker.click();
  }, { size: 8, color: '#365d83' });
  UI.button(lost ? 310 : 238, 220, lost ? 112 : 104, 20, 'Back', () => go('title'), { size: 8 });
  if (savingFailed) text('This browser is not keeping saves. Export your file to be safe.', W / 2, 209, 7, '#ff9a9a', 'center');
  if (deleteAsk >= 0) {                                    // a question of its own, away from the button that asked it
    const d = saveSlots[deleteAsk], i = deleteAsk; UI.list.length = 0; ctx.fillStyle = 'rgba(8,4,20,.72)'; fillScreen(); if (pixelText) pixelText.length = 0;
    panel(110, 78, 260, 112); text('Delete Slot ' + (i + 1) + '?', W / 2, 92, 16, '#ffcf4d', 'center'); text(levelsIn(d) + ' levels and ' + (d.coins || 0) + ' coins.', W / 2, 118, 9, '#fff', 'center');
    UI.button(244, 146, 110, 26, 'Keep It', () => { deleteAsk = -1; UI.reset(); }, { color: '#2e9d72', size: 9 });
    UI.button(126, 146, 110, 26, 'Delete', () => { deleteAsk = -1; if (deleteSaveSlot(i)) showToast('Slot ' + (i + 1) + ' deleted. Undo Delete brings it back.'); UI.reset(); }, { color: '#a02c45', size: 9 });
  }
  drawToast();
}

// Levels start immediately. The gameplay scene's existing fade transition is enough;
// a full loading card before every stage only interrupts the flow.

function startLevel__startLevelExpanded(previous, b, l) { previous(b, l); loadingState = null; }

function startTutorial__startTutorialExpanded(previous) { previous(); loadingState = null; }

function usePortal__usePortalExpanded(previous) { previous(); loadingState = null; }

let loadingState = null;

// Add the save-file entry to the title screen without changing the existing menu flow.

function drawTitle__drawTitleExpanded(previous) {
  previous();
  const { w: tw, h: th, s: ts, y2 } = titleGrid(), gx = W / 2 - (ts * 3 + tw) / 2;
  UI.button(gx + ts * 2, y2, tw, th, 'Wardrobe', () => { wardrobeMsg = ''; go('wardrobe'); }, { size: 8 });
  UI.button(gx + ts * 3, y2, tw, th, 'Save Files', () => go('saves'), { size: 8 });
}

function frameDraw__saveSlots(previous, dt) {
  if (G.screen === 'saves') {
    beginFrame(); UI.begin(); drawSaveSlots(); if (Keys.pressed('back')) { if (deleteAsk >= 0) { deleteAsk = -1; UI.reset(); } else go('title'); } else UI.update(); Keys.clear(); Mouse.click = false; return true;
  }
  return previous(dt);
}

/* Puzzles have no form lock: any animal that can physically get past may. */

function Player_update__orion(previous, dt) {
  const wasGrounded = this.onGround;
  previous.call(this, dt);
  if (G.screen === 'play' && !wasGrounded && this.onGround && Math.abs(this.vx) > 35) {
    burst(this.x + this.w / 2, this.y + this.h, this.form ? '#f5d7a0' : '#b8d7ff', Math.min(10, 4 + Math.floor(Math.abs(this.vx) / 55)), 85);
    this.squash = Math.min(this.squash, -0.12);
  }
  if (G.screen === 'play' && this.onGround && Math.abs(this.vx) > 115) {
    this._dustTimer = (this._dustTimer || 0) - dt;
    if (this._dustTimer <= 0) {
      this._dustTimer = 0.12;
      burst(this.x + this.w / 2 - this.dir * 4, this.y + this.h, '#d8c39a', 2, 28);
    }
  }
}

/* ---------------------------------------------------------------------
   12  POLISH / QA LAYER
   ---------------------------------------------------------------------
   Optional developer tools are intentionally local-only. F3 toggles the
   overlay; F4 toggles invulnerability; F5 advances the current stage;
   F6 grants test coins; F7 cycles through forms already defined in game.
   This layer also adds a final arena safety net for guardian collision.
*/
const DevTools = {
  enabled: false,
  invincible: false,
  notice: 0,
  message: '',
  say(message) {
    this.message = message;
    this.notice = 2.2;
    floatText(G.player.x + G.player.w / 2, G.player.y - 24, message, '#9fffe9');
  },
  update(dt) {
    this.notice = Math.max(0, this.notice - dt);
    if (Keys.hit.F3) {
      this.enabled = !this.enabled;
      this.say(this.enabled ? 'DEVELOPER MODE ON' : 'DEVELOPER MODE OFF');
      Keys.hit.F3 = false;
    }
    if (!this.enabled || G.screen !== 'play') return;
    if (Keys.hit.F4) {
      this.invincible = !this.invincible;
      G.player.starTime = this.invincible ? 999999 : 0;
      this.say(this.invincible ? 'INVULNERABILITY ENABLED' : 'INVULNERABILITY DISABLED');
      Keys.hit.F4 = false;
    }
    if (Keys.hit.F5) {
      Keys.hit.F5 = false;
      if (G.stageIndex < 2) {
        G.player.x = G.level.w * T - 90;
        G.player.y = (SURFACE - 2) * T;
        G.player.vx = G.player.vy = 0;
        this.say('Moved to stage exit');
      } else if (G.boss && !G.boss.gone) {
        G.boss.hp = 1;
        G.boss.state = 'dazed';
        this.say('Guardian weakened for testing');
      }
    }
    if (Keys.hit.F6) {
      Keys.hit.F6 = false;
      Save.coins += 100;
      writeSave();
      this.say('+100 test coins');
    }
    if (Keys.hit.F7) {
      Keys.hit.F7 = false;
      const forms = Object.keys(ANIMALS).filter(k => Save.seen[k] || Save.possessed[k]);
      if (forms.length) {
        const current = forms.indexOf(G.player.form);
        const next = forms[(current + 1) % forms.length];
        G.player.setForm(next, true);
        this.say('Test form: ' + ANIMALS[next].name);
      } else {
        this.say('Encounter an animal first to test its form');
      }
    }
  },
  draw() {
    if (!this.enabled || G.screen !== 'play') return;
    ctx.save();
    panel(8, 42, 205, 102, 'rgba(5,13,25,.94)', '#7fffe0');
    text('DEVELOPER CONSOLE', 17, 51, 10, '#8dffe6');
    text('F3  Toggle developer mode', 17, 68, 8, '#fff');
    text('F4  Invulnerability', 17, 81, 8, '#fff');
    text('F5  Stage / boss test', 17, 94, 8, '#fff');
    text('F6  +100 test coins', 17, 107, 8, '#fff');
    text('F7  Cycle discovered forms', 17, 120, 8, '#fff');
    if (this.invincible) text('INVULNERABLE', 17, 132, 8, '#ffe18a');
    ctx.restore();
  }
};

/* Keep every guardian and biome king inside the final arena. The original
   recovery only protected kings, so ordinary guardians could run or leap off
   the arena edge. The arena is always the final 32-tile chunk. */

function Boss_update__orion(previous, dt) {
  if (this.gone) return;
  previous.call(this, dt);
  const arenaStart = Math.max(0, G.level.w - 32) * T;
  const minX = arenaStart + 5 * T;
  const maxX = G.level.w * T - this.w - 5 * T;
  const oldX = this.x;
  this.x = clamp(this.x, minX, maxX);
  if (this.x !== oldX && (this.state === 'slide' || this.state === 'charge')) this.atEdge = true;
  else if (this.x !== oldX) {
    this.vx = 0;
      // a leap that reaches the edge still comes down as a leap
  }
  const floorY = SURFACE * T - this.h;
  if (this.y > floorY) {
    this.y = floorY;
    this.vy = 0;
    this.onGround = true;
  }
}

/* The desert's twilight rhythm is a readable environmental feature.
   Night silhouettes and lantern motes make the cycle visible without
   hiding hazards or reducing contrast needed for platforming. */
const DAY_CYCLE = 420;   // seconds for a full day and night

function dayPhase() { return ((Save.dayClock || 0) / DAY_CYCLE + 0.1) % 1; }

function isNight() {
  if (G.tutorial || G.umbraFight || G.tester) return false;
  const c = dayPhase();
  return c > 0.8 || c < 0.03;
}

function nightAmount() {
  if (G.tutorial || G.umbraFight || G.tester) return 0;
  const c = dayPhase();
  return c > 0.72 && c <= 0.82 ? (c - 0.72) / 0.1          // mostly daylight; night is the short part
    : c > 0.82 || c <= 0.01 ? 1
    : c < 0.07 ? (0.07 - c) / 0.06 : 0;
}

/* who wakes up in each world after dark */
const NIGHT_POOL = {
  grass: ['fox', 'hedgehog', 'bat'],
  savanna: ['hyena', 'fox', 'bat'],
  forest: ['bat', 'owl', 'hedgehog', 'wolf'],
  ice: [],
  desert: ['fox', 'bat', 'owl', 'hedgehog']
};

function endNightShift() {
  const day = G.biome.animals;
  let n = 0;
  G.enemies = G.enemies.map(e => {
    if (e.shrine || e.state !== 'active' || !ANIMALS[e.kind].night || Math.abs(e.x - G.cam.x - VW / ZOOM / 2) <= VW / ZOOM / 2 + 24) return e;
    return new Enemy(day[n++ % day.length], e.x, e.y + e.h);
  });
}

/* when night falls mid-level, animals still off screen swap shifts */
function wakeNightAnimals() {
  const pool = NIGHT_POOL[G.biome.key];
  if (!pool.length) return;
  let n = 0;
  G.enemies = G.enemies.map(e => {
    if (e.shrine || e.state !== 'active' || e.x < G.cam.x + VW / ZOOM + 24) return e;
    if (n++ % 3 === 2) return e;
    return new Enemy(pool[n % pool.length], e.x, e.y + e.h);
  });
}

function drawDesertCycle() {
  if (G.cine) return;
  const dark = nightAmount();
  if (dark <= 0) return;
  const depth = { grass: 0.22, savanna: 0.2, forest: 0.1, ice: 0.11, desert: 0.16 }[G.biome.key] || 0.18;
  ctx.fillStyle = 'rgba(20,24,66,' + depth * dark + ')';
  fillScreen();
  for (let i = 0; i < 22; i++) {
    const x = (i * 137.3 + 23) % W;
    const y = 34 + (i * 47.7) % 210;
    ctx.globalAlpha = dark * (0.35 + Math.sin(G.time * 2.2 + i) * 0.3);
    ctx.fillStyle = '#fff0b4';
    ctx.fillRect(Math.round(x + Math.sin(G.time + i) * 4), Math.round(y), 2, 2);
  }
  ctx.globalAlpha = 1;
  const c = dayPhase();
  if (isNight() || (c > 0.72 && c <= 0.8)) {
    if (!G.nightLabelDone && !told('night-label')) G.nightLabelUntil = G.time + 4;
    G.nightLabelDone = true;
    if (G.time < (G.nightLabelUntil || 0)) {
    panel(W - 150, 76, 138, 23, 'rgba(12,18,45,.78)', '#d4c9ff');
    text(isNight() ? 'MOONLIT HOURS' : 'DUSK APPROACHES', W - 81, 82, 8, '#f4e6ff', 'center');
    }
  } else G.nightLabelDone = false;
}

/* Slightly more readable impact language: a clear bright ring is drawn
   around recent player attack/possession activity using existing effects. */

function drawPlay__orion(previous) {
  previous();
  if (pixelText) pixelate();
  drawDesertCycle();
  DevTools.draw();
}

function updatePlay__orion(previous, dt) {
  DevTools.update(dt);
  if (DevTools.invincible && G.screen === 'play' && G.player) {
    G.player.starTime = Math.max(G.player.starTime || 0, 0.15);
  }
  previous(dt);
}

function frameUpdate(dt) {
  setLayout();
  G.time += dt;
  G.screenTime += dt;
  G.fade = Math.max(0, G.fade - dt * 2.5);
  if (G.screen === 'play') updatePlay(dt);
  if (G.screen === 'mini') updateMini(dt);
}

function frameDraw(dt) {
  ensureSkin();
  beginFrame();
  UI.begin();
  const screenBefore = G.screen;
  switch (G.screen) {
    case 'logo': drawLogo(); break;
    case 'story': drawStory(dt); break;
    case 'title': drawTitle(); break;
    case 'tutorialAsk': drawTutorialAsk(); break;
    case 'gallery': drawGallery(); break;
    case 'map': drawMap(); break;
    case 'mini': drawMini(); break;
    case 'shop': drawShop(); break;
    case 'wardrobe': drawWardrobe(); break;
    case 'checklist': drawChecklist(); break;
    case 'settings': drawSettings(); break;
    case 'howto': drawHowTo(); break;
    case 'play': drawPlay(); break;
    case 'complete': drawComplete(); break;
    case 'gameover': drawGameOver(); break;
    case 'ending': drawEnding(dt); break;
    case 'credits': drawCredits(); break;
    case 'exit': drawExit(); break;
  }
  if (G.fade > 0) {
    if (pixelText) pixelate();                    // the fade covers the lettering too
    ctx.fillStyle = 'rgba(0,0,0,' + G.fade + ')';
    fillScreen();
  }
  if (G.screen !== screenBefore) return false;
  const inPlay = G.screen === 'play';
  if (!inPlay || G.paused || G.confirmLeave) {
    if (inPlay && G.paused && (Keys.pressed('pause') || Keys.pressed('back'))) {
      G.paused = false;
      UI.reset();
    } else if (inPlay && G.confirmLeave && Keys.pressed('back')) {
      G.confirmLeave = false;
      UI.reset();
    } else if (!inPlay && Keys.pressed('back') && !['mini', 'logo', 'story', 'ending', 'title', 'complete', 'gameover', 'stats'].includes(G.screen)) {
      resetArmed = false;
      Sound.play('click');
      back();
    } else {
      UI.update();
    }
  }
  return true;
}

let lastFrame = performance.now();

let acc = 0;

/* if one thing on the page cannot be drawn, the rest of it still is: finish the frame, and say what went wrong once */
const saidWrong = new Set();
function drawSafely(elapsed) {
  try { frameDraw(elapsed); } catch (e) {
    const what = String(e && e.message); if (!saidWrong.has(what)) { saidWrong.add(what); console.error(e); }
    for (let i = 0; i < 40; i++) ctx.restore();            // undo whatever was left half set up
    if (pixelText) try { pixelate(); } catch (e2) { pixelText = null; }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(SCALE, 0, 0, SCALE, OX * SCALE, OY * SCALE);
    if (G.screen !== 'play') try { if (Keys.pressed('back')) back(); else UI.update(); } catch (e3) { /* the way out still works */ }
  }
}

function loop(now) {
  requestAnimationFrame(loop);
  updateTouchAbilityIcon();
  updateTouchControls();
  let elapsed = (now - lastFrame) / 1000;
  lastFrame = now;
  if (elapsed > 0.1) elapsed = 0.1;
  const smooth = !evenTime(elapsed); if (!smooth) { elapsed = Math.max(1, Math.round(elapsed / STEP)) * STEP; acc = 1e-7; }
  acc += elapsed;
  let stepped = false;
  const inAction = () => (G.screen === 'play' && !G.paused && !G.confirmLeave) || miniLive();
  const wasPlaying = inAction();
  while (acc >= STEP) {
    acc -= STEP;
    if (smooth) rememberPlaces();
    frameUpdate(STEP);
    if (!stepped && wasPlaying) {
      /* one-shot inputs belong to the first simulation step only */
      if (inAction()) Keys.clear();
    }
    stepped = true;
  }
  if (smooth) between(clamp(acc / STEP, 0, 1), () => drawSafely(elapsed)); else drawSafely(elapsed);
  if (stepped || !wasPlaying) {
    Keys.clear();
    Mouse.click = false;
    Mouse.moved = false;
  }
  Sound.tickMusic();
}

/* Secret access: hidden title-screen animal sequence, then normal code entry. */
const SecretAccess = { code: '', infinite: false, savedCoins: 0, biome: 0, level: 0,
  unlocked: /*@site*/ (() => { try { return localStorage.getItem('orion-dev-2') === '1'; } catch (_) { return false; } })() || /*@end*/ false };

/*@site*/
const SecretAnimalSequence = { animal: null, count: 0, step: 0, startIndex: -1, awaitingStar: false };

const SECRET_PARADE = ['rabbit', 'squirrel', 'cheetah', 'elephant', 'bear', 'penguin', 'camel', 'lion', 'wolf', 'giraffe'];

const SECRET_COUNTS = [1, 2, 1];

function secretAnimalAt(x, y, t) {
  // Large, forgiving hit zones centered on the exact positions used by drawTitleScene.
  // The parade moves slowly, and overlapping zones resolve to the nearest animal.
  if (y < 196 || y > 270) return -1;
  let best = -1, bestDist = Infinity;
  for (let i = 0; i < SECRET_PARADE.length; i++) {
    const ax = paradeX(i, t);
    const dx = x - ax;
    const dy = y - 246;
    if (Math.abs(dx) <= 58 && Math.abs(dy) <= 38) {
      const d = dx * dx + dy * dy * 0.7;
      if (d < bestDist) { bestDist = d; best = i; }
    }
  }
  return best;
}

function resetSecretAnimalSequence() {
  SecretAnimalSequence.animal = null;
  SecretAnimalSequence.count = 0;
  SecretAnimalSequence.step = 0;
  SecretAnimalSequence.startIndex = -1;
  SecretAnimalSequence.awaitingStar = false;
}

function secretAnimalClick(index) {
  if (index < 0) return false;
  const seq = SecretAnimalSequence;
  if (seq.step === 0) {
    // First animal: one click.
    seq.startIndex = index;
    seq.step = 1;
    seq.animal = index;
    seq.count = 1;
  } else {
    const expected = (seq.startIndex - (seq.step - 1) + SECRET_PARADE.length * 2) % SECRET_PARADE.length;
    if (index !== expected) {
      // A wrong animal restarts the pattern from that animal.
      seq.startIndex = index;
      seq.step = 1;
      seq.animal = index;
      seq.count = 1;
    } else if (seq.animal === index) {
      seq.count++;
    } else {
      seq.animal = index;
      seq.count = 1;
    }
  }
  if (seq.count >= SECRET_COUNTS[seq.step - 1]) {
    if (seq.step === 3) {
      seq.awaitingStar = true;
      seq.animal = null;
      seq.count = 0;
    } else {
      seq.step++;
      seq.animal = null;
      seq.count = 0;
    }
  }
  return true;
}

function handleSecretAnimalPointer(e) {
  if (G.screen !== 'title') return;
  if (e.button !== undefined && e.button !== 0) return;
  // After the animal pattern, the second decorative star is the final trigger.
  if (SecretAnimalSequence.awaitingStar) {
    const sx = W / 2 - 180 + 90;
    const sy = 12 + Math.sin(G.time * 2 + 1) * 5;
    if (Math.abs(Mouse.x - sx) <= 18 && Math.abs(Mouse.y - sy) <= 18) {
      resetSecretAnimalSequence();
      SecretAccess.code = '';
      G.screen = 'secretCode';
      G.screenTime = 0;
      Mouse.click = false;
      return;
    }
    // anything else behaves normally; using a button cancels the pattern
    if (UI.list.some(b => inRect(Mouse, b))) resetSecretAnimalSequence();
    return;
  }
  // A real button always wins over an animal walking behind it.
  if (UI.list.some(b => inRect(Mouse, b))) return;
  const index = secretAnimalAt(Mouse.x, Mouse.y, G.time);
  if (index >= 0) {
    // Prevent the normal title UI from also receiving this click.
    Mouse.click = false;
    secretAnimalClick(index);
  }
}

const KEYPAD_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function typeSecret(ch) {
  if (SecretAccess.code.length < 16) SecretAccess.code += ch;
}

function eraseSecret() {
  SecretAccess.code = SecretAccess.code.slice(0, -1);
}

function submitSecret() {
  if (SecretAccess.code.toLowerCase() === 'orionadmin') { G.screen = 'secretMenu'; Dev.from = null; SecretAccess.unlocked = true; try { localStorage.setItem('orion-dev-2', '1'); } catch (_) {} }
  else Sound.play('deny');
  SecretAccess.code = '';
  UI.reset();
}

/* everything the panel switched on goes off, and the button leaves the title page until the code is typed again */
function removeAdmin() {
  if (SecretAccess.infinite) { SecretAccess.infinite = false; Save.coins = SecretAccess.savedCoins; delete Save.coinsBeforeCheat; }
  Object.assign(SecretAccess, { infiniteRelics: false, unlocked: false, sure: 0, stage: 0, biome: 0, level: 0 });
  if (typeof DevTools !== 'undefined') { DevTools.invincible = false; if ('enabled' in DevTools) DevTools.enabled = false; }
  Fly.cheat = Fly.on = false; for (const k of ['safe', 'lives', 'weak', 'ready', 'boxes', 'skip', 'rare', 'sheep']) Dev[k] = false; Dev.speed = 1; Dev.time = 'Auto';
  try { localStorage.removeItem('orion-dev-2'); } catch (_) {}
  writeSave(); Sound.play('release'); G.screen = 'title'; UI.reset();
}

function leaveSecret() {
  SecretAccess.code = '';
  G.screen = 'title';
  UI.reset();
}

function drawSecretCode() {
  ctx.fillStyle = '#08051a'; fillScreen(); sceneStars(G.time);
  const pad = DeviceInfo.mobile;   // touchscreens get an on-screen keypad
  const boxY = pad ? 44 : 128;
  if (pad) {
    panel(16, 6, 448, 258);
    text('DEV MENU', W / 2, 18, 15, '#ffcf4d', 'center');
  } else {
    panel(75, 55, 330, 160);
    text('DEV MENU', W / 2, 82, 17, '#ffcf4d', 'center');
    text('Enter your access code', W / 2, 112, 9, '#fff', 'center');
  }
  ctx.fillStyle = '#17112d'; ctx.fillRect(135, boxY, 210, 27);
  ctx.strokeStyle = '#a88bdf'; ctx.lineWidth = 1; ctx.strokeRect(135, boxY, 210, 27);
  if (SecretAccess.code) text('\u2022'.repeat(SecretAccess.code.length), W / 2, boxY + 7, 11, '#fff', 'center');
  if (!pad) {
    text('Type with your keyboard, then press ENTER', W / 2, 174, 7, '#bdb3d6', 'center');
    UI.button(190, 185, 100, 20, 'Back', leaveSecret, { size: 8 });
    return;
  }
  KEYPAD_ROWS.forEach((row, r) => {
    const erase = r === KEYPAD_ROWS.length - 1;
    const total = row.length * 43 - 3 + (erase ? 89 : 0);
    const x0 = Math.floor((W - total) / 2), y = 80 + r * 35;
    [...row].forEach((ch, i) => UI.button(x0 + i * 43, y, 40, 32, ch.toUpperCase(), () => typeSecret(ch), { size: 13 }));
    if (erase) UI.button(x0 + row.length * 43, y, 86, 32, '\u232b Delete', eraseSecret, { size: 10, color: '#a02c45' });
  });
  UI.button(100, 226, 120, 30, 'Back', leaveSecret, { size: 11, color: '#3d3660' });
  UI.button(260, 226, 120, 30, 'Enter', submitSecret, { size: 11, color: '#397e55' });
}

/*@end*/
/*@itch function handleSecretAnimalPointer(e) {} */
const _secretWriteSave = writeSave;

writeSave = function() { if (SecretAccess.infinite) Save.coins = 999999999; _secretWriteSave(); };

function frameDraw__adminPanel(previous, dt) {
  /*@site*/
  if (G.screen === 'secretMenu') return devFrame(drawDevMenu);
  if (G.screen === 'devPick') return devFrame(drawDevPick);
  if (G.screen === 'secretCode') {
    beginFrame(); UI.begin();
    drawSecretCode();
    UI.update(); Keys.clear(); Mouse.click = false; return true;
  }
  /*@end*/
  return previous(dt);
}

/*@site*/
window.addEventListener('keydown', e => {
  if (G.screen !== 'secretCode') return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.key === 'Backspace') eraseSecret();
  else if (e.key === 'Enter') submitSecret();
  else if (/^[a-z0-9]$/i.test(e.key)) typeSecret(e.key.toLowerCase());
}, true);
/*@end*/
