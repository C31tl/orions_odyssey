/* =====================================================================
   DEV MENU  -  six pages: Levels, Animals, Rooms, Cheats, Progress, Extras.
   Opens from the title page, or from the pause screen of a running level,
   and everything on the Cheats page works straight away in that level.
   ===================================================================== */
const Dev = {
  tab: 0, from: null, kind: null, pick: null, sure: null, sureT: 0, note: '', noteT: 0, kinds: [],
  safe: false, lives: false, weak: false, ready: false, boxes: false, skip: false, rare: false, sheep: false, speed: 1, time: 'Auto', acc: 0, held: {}
};
const DEV_TABS = ['Levels', 'Animals', 'Hidden Rooms', 'Cheats', 'Progress', 'Extras'];
const DEV_ON = '#397e55', DEV_OFF = '#514078', DEV_GO = '#2f6f86', DEV_RED = '#a02c45';
const DEV_LANDS = ['#7fd46a', '#f0b04a', '#58b98a', '#9ad8f5', '#f2cf7a'];

const DEV_CHEATS = [
  ['Infinite Coins', () => SecretAccess.infinite, () => devCoins(!SecretAccess.infinite)],
  ['Infinite Relics', () => SecretAccess.infiniteRelics, () => { SecretAccess.infiniteRelics = !SecretAccess.infiniteRelics; }],
  ['No Damage', () => Dev.safe, () => { Dev.safe = !Dev.safe; }],
  ['Infinite Lives', () => Dev.lives, () => { Dev.lives = !Dev.lives; }],
  ['One-Hit Bosses', () => Dev.weak, () => { Dev.weak = !Dev.weak; }],
  ['No Cooldowns', () => Dev.ready, () => { Dev.ready = !Dev.ready; }],
  ['Rare Animal Every Stage', () => Dev.rare, () => { Dev.rare = !Dev.rare; }],
  ['Golden Sheep Every Stage', () => Dev.sheep, () => { Dev.sheep = !Dev.sheep; }],
  ['Skip Cutscenes', () => Dev.skip, () => { Dev.skip = !Dev.skip; }],
  ['Show Hit Boxes', () => Dev.boxes, () => { Dev.boxes = !Dev.boxes; }],
  ['Fly Anywhere (F Key)', () => Fly.cheat, () => { Fly.cheat = !Fly.cheat; if (!Fly.cheat && Fly.on) flyEnd(); }]
];
function devCoins(on) {
  if (on === SecretAccess.infinite) return;
  if (on) { SecretAccess.savedCoins = Save.coins; Save.coinsBeforeCheat = Save.coins; SecretAccess.infinite = true; Save.coins = 999999999; }
  else { SecretAccess.infinite = false; Save.coins = SecretAccess.savedCoins; delete Save.coinsBeforeCheat; }
  writeSave();
}
function devAllOff() {
  devCoins(false); SecretAccess.infiniteRelics = false;
  Object.assign(Dev, { safe: false, lives: false, weak: false, ready: false, boxes: false, skip: false, rare: false, sheep: false, speed: 1, time: 'Auto', acc: 0, held: {} });
  DevTools.invincible = false; DevTools.enabled = false; Fly.cheat = false; if (Fly.on) flyEnd();
}
/* whatever is switched on is still on after the page is refreshed, for as long as the dev menu is open to this player */
const CHEATS_KEY = 'orion-cheats', DEV_KEPT = ['safe', 'lives', 'weak', 'ready', 'boxes', 'skip', 'rare', 'sheep', 'speed', 'time'];
const cheatsNow = () => JSON.stringify(Object.assign({ coins: SecretAccess.infinite, relics: !!SecretAccess.infiniteRelics, fly: Fly.cheat }, Object.fromEntries(DEV_KEPT.map(k => [k, Dev[k]]))));
let cheatsKept = null;
function restoreCheats() { let c = null; try { c = SecretAccess.unlocked && JSON.parse(localStorage.getItem(CHEATS_KEY)); } catch (_) {} if (c) { for (const k of DEV_KEPT) if (c[k] !== undefined && typeof c[k] === typeof Dev[k]) Dev[k] = c[k]; Fly.cheat = !!c.fly; SecretAccess.infiniteRelics = !!c.relics; if (c.coins) devCoins(true); } cheatsKept = cheatsNow(); }
function frameUpdate__keepsCheats(previous, dt) { if (cheatsKept === null) restoreCheats(); previous(dt); const now = cheatsNow(); if (now !== cheatsKept) { cheatsKept = now; try { localStorage.setItem(CHEATS_KEY, now); } catch (_) {} } }
/*@site*/
const devSay = s => { Dev.note = s; Dev.noteT = G.time + 2.6; };

/* ---------- small pieces ---------- */
const devLabel = (s, cx, y, c) => text(s, cx, y, 7, c || '#cfc6ea', 'center');
function devToggle(x, y, w, h, label, on, fn) {
  UI.button(x, y, w, h, label, fn, { color: on ? DEV_ON : DEV_OFF });
  ctx.fillStyle = 'rgba(10,6,20,.6)'; ctx.fillRect(x + 9, y + h / 2 - 3.5, 7, 7); ctx.fillStyle = on ? '#b6ff9a' : '#6d5f92'; ctx.fillRect(x + 10, y + h / 2 - 2.5, 5, 5);
  if (on) softGlow(x + 12.5, y + h / 2, 8, '#9dff8a', .5);
}
function devChoices(x, y, w, h, list, now, fn) { const step = w / list.length; list.forEach(([label, v], i) => UI.button(x + i * step, y, step - 3, h, label, () => fn(v), { color: v === now ? DEV_ON : DEV_OFF })); }
function devSure(x, y, w, h, id, label, fn) {              // anything hard to undo asks twice
  const ask = Dev.sure === id && Dev.sureT > G.time;
  UI.button(x, y, w, h, ask ? 'Sure? Press again' : label, () => { if (ask) { Dev.sure = null; fn(); } else { Dev.sure = id; Dev.sureT = G.time + 4; } }, { color: DEV_RED });
}
const devGuard = (b, l) => guardKind(b, l);
function devIcon(kind, cx, by, s, hot) { if (kind) drawAnimal(kind, cx, by, kind === 'owl' || kind === 'bat' ? s * .82 : s, false, G.time, 'free', hot); else drawSprite(orionSprites.idle, cx, by, s * .74, false); }

/* ---------- every animal at once, by where it lives ---------- */
function devGroups() {
  const home = b => ANIMAL_ORDER.filter(k => ANIMALS[k].biome === b && !ANIMALS[k].night && !ANIMALS[k].rare);
  const g = [0, 1, 2, 3, 4].map(b => [BIOMES[b].name, DEV_LANDS[b], home(b)]);
  return [[g[0], g[1], g[2], ['Night', '#b9a4ff', ANIMAL_ORDER.filter(k => ANIMALS[k].night)]], [g[3], g[4], ['Rare', '#ffd23f', ANIMAL_ORDER.filter(k => ANIMALS[k].rare)]]];
}
function devAnimalGrid(now, choose) {
  Dev.kinds = [];
  devGroups().forEach((col, c) => col.forEach(([name, tint, list], r) => {
    const x0 = c ? 232 : 14, y0 = 53 + r * 46;
    ctx.fillStyle = tint; ctx.fillRect(x0, y0 + 1, 3, 6); text(name, x0 + 7, y0, 7, tint);
    list.forEach((k, i) => {
      const x = x0 + i * 40, y = y0 + 10, n = UI.list.length, hot = UI.button(x, y, 37, 32, '', () => choose(k), { color: k === now ? DEV_ON : '#2b2347' });
      Dev.kinds[n] = k; devIcon(k, x + 18.5, y + 27 - (hot ? 1 : 0), 1.3, hot);
      if (ANIMALS[k].rare) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1; ctx.strokeRect(x + 1.5, y + 1.5, 34, 29); }
    });
  }));
}
function devAnimalCard(x, y, w, h, idle) {                 // whoever is under the pointer
  const k = Dev.kinds[UI.focus]; panel(x, y, w, h, 'rgba(20,14,38,.9)');
  if (!k) { text(idle, x + w / 2, y + h / 2 - 5, 8, '#cfc6ea', 'center'); return; }
  const a = ANIMALS[k]; devIcon(k, x + 21, y + h - 9, 1.7, true);
  text(a.name, x + 44, y + 5, 9, '#ffcf4d'); text('Z: ' + a.z, x + 50 + wide(a.name, 9), y + 6, 7, '#3df5ff'); wrapText(a.ability, x + 44, y + 18, w - 52, 7, '#9dff8a', 9);
}

/* ---------- page 1: any stage, as anyone ---------- */
function devLevels() {
  const S = SecretAccess, umbra = S.biome === 5, stage = S.stage || 0;
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 76.6, on = S.biome === i; UI.button(x, 54, 73, 42, '', () => { S.biome = i; S.level = 0; }, { color: on ? DEV_ON : '#2b2347' });
    if (i < 5) devIcon(BIOMES[i].king, x + 36.5, 82, 1.35, on); else drawUmbraBeast(x + 36.5, 83, .2, { phase: 0, t: G.time, look: -.8 });
    text(i < 5 ? BIOMES[i].name : 'Umbra', x + 36.5, 84, 7, on ? '#fff' : DEV_LANDS[i] || '#e08aff', 'center');
  }
  if (umbra) UMBRA_PHASES.forEach((ph, i) => UI.button(12 + i % 3 * 153.3, 104 + (i > 2 ? 21 : 0), 149, 19, (i + 1) + '. ' + ph.name, () => { S.level = i; }, { color: S.level === i ? DEV_ON : '#2b2347' }));
  else for (let l = 0; l < 7; l++) {
    const x = 12 + l * 65.6, on = S.level === l; UI.button(x, 104, 62, 40, '', () => { S.level = l; }, { color: on ? DEV_ON : '#2b2347' });
    text(String(l + 1), x + 15, 115, 15, on ? '#fff' : '#ffcf4d', 'center'); devIcon(devGuard(S.biome, l), x + 40, 137, l === 6 ? 1.6 : 1.3, on);
  }
  text(umbra ? 'The Last Battle' : BIOMES[S.biome].name + ' ' + (S.level + 1) + '  \u2022  ' + BIOMES[S.biome].levels[S.level], W / 2, 149, 11, '#ffcf4d', 'center');
  if (!umbra) { devLabel('STAGE', 87, 166); devChoices(12, 176, 153, 22, [['1', 0], ['2', 1], ['Boss', 2]], stage, v => { S.stage = v; }); }
  else { devLabel('STAGE', 87, 166); UI.button(12, 176, 150, 22, 'Boss', () => {}, { color: DEV_ON }); }
  devLabel('PLAY AS', 240, 166);
  UI.button(175, 176, 130, 22, umbra ? 'Orion' : Dev.kind ? ANIMALS[Dev.kind].name : 'Orion', () => openPick('Play As', Dev.kind, true, k => { Dev.kind = k; G.screen = 'secretMenu'; }), { color: DEV_GO, disabled: umbra });
  if (!umbra) devIcon(Dev.kind, 192, 195, .95, true);
  devLabel('TIME OF DAY', 393, 166); devChoices(318, 176, 153, 22, [['Auto', 'Auto'], ['Day', 'Day'], ['Night', 'Night']], Dev.time, v => { Dev.time = v; });
  UI.button(120, 207, 240, 28, 'START', devStart, { size: 13, color: DEV_ON });
}
function devStart() {
  const S = SecretAccess, hp = () => maxHealth(); Dev.from = null;
  if (S.biome === 5) { startUmbra(); if (S.level) { umbraReached = S.level; loadStage(0, null, hp()); } return; }
  startLevel(S.biome, S.level); if (S.stage || Dev.kind) loadStage(S.stage || 0, Dev.kind, hp());
}

/* ---------- the hidden rooms: straight in, or standing over the way in. A visit from here does not count as finding one ---------- */
const DEV_ROOMS = { studio: 'TL Studios', cards: 'Card Game', paintings: 'Paintings', lamp: 'Elephant Lamp', arcade: 'Arcade', choir: 'Mushrooms', lost: 'Lost & Found', theatre: 'Theater', vending: 'Vending', holiday: 'Camel Holiday', blooms: 'Flowers', drums: 'Drums', cups: 'Acorn Cups', mirrors: 'Mirrors', dials: 'Wall Code' };
function devRooms() {
  [0, 1, 2, 3, 4].forEach(b => {
    const x = 12 + b * 92; text(BIOMES[b].name, x + 44, 54, 8, DEV_LANDS[b], 'center');
    ROOMS.map((r, i) => [r, i]).filter(([r]) => r[0] === b).forEach(([r, i], n) => {
      const door = /^door/.test(r[4]), y = 66 + n * 32; UI.button(x, y, 88, 29, '', () => devVisit(i), { color: door ? '#5b3a86' : r[4] in { blooms: 1, drums: 1, cups: 1, mirrors: 1, dials: 1 } ? DEV_GO : '#2b2347' });
      text(door ? VAULTS[b].name : DEV_ROOMS[r[4]], x + 44, y + 5, 8, '#fff', 'center'); text((r[1] + 1) + '-' + (r[2] + 1), x + 44, y + 17, 7, '#ffcf4d', 'center');
    });
  });
  devLabel('START', 150, 208); devChoices(172, 201, 200, 22, [['In The Room', false], ['At The Entrance', true]], !!Dev.above, v => { Dev.above = v; });
}
function devVisit(i) {
  const [b, l, s] = ROOMS[i]; Dev.from = null; startLevel(b, l); loadStage(s, null, maxHealth()); G.cine = null; const q = roomNow(), p = G.player; if (!q) return;
  if (!Dev.above) q.found = -9; p.x = p.safeX = (q.x0 + (Dev.above ? 4.5 : 2)) * T - p.w / 2; p.y = p.safeY = (Dev.above ? SURFACE : ROOM_FLOOR) * T - p.h - .01; p.vx = p.vy = 0;
  G.cam.x = clamp(p.x - VW / ZOOM / 2, 0, Math.max(0, G.level.w * T - VW / ZOOM)); if (!Dev.above) { G.cam.low = ROWS * T; G.cam.y = ROWS * T - VH / ZOOM; }
}

/* ---------- page 3 ---------- */
function devCheats() {
  DEV_CHEATS.forEach(([label, on, flip], i) => devToggle(12 + (i % 2) * 230, 53 + Math.floor(i / 2) * 22, 226, 20, label, on(), flip));
  devLabel('GAME SPEED', 125, 188); devChoices(12, 198, 229, 22, [['0.25x', .25], ['0.5x', .5], ['1x', 1], ['1.5x', 1.5], ['2x', 2]], Dev.speed, v => { Dev.speed = v; Dev.acc = 0; });
  UI.button(242, 198, 226, 22, 'Turn Everything Off', () => { devAllOff(); devSay('All cheats are off'); }, { color: DEV_RED });
}

/* ---------- page 4: move the save about, with a way back ---------- */
const devUndoKey = () => 'orion-dev-undo-' + activeSaveSlot;
function devUndo() { try { return JSON.parse(localStorage.getItem(devUndoKey())); } catch (_) { return null; } }
function devChange(say, fn) {                              // the first change keeps a copy of the save as it was
  if (!devUndo()) try { const s = JSON.parse(JSON.stringify(Save)); if (SecretAccess.infinite) s.coins = SecretAccess.savedCoins; delete s.coinsBeforeCheat; localStorage.setItem(devUndoKey(), JSON.stringify({ at: Date.now(), save: s })); } catch (_) { devSay('No room to keep a copy, so nothing was changed'); return; }
  fn(); writeSave(); devSay(say);
}
function devRestore() {
  const u = devUndo(); if (!u) return; const keep = Save.settings; devCoins(false);
  Save = Object.assign(freshSave(), u.save); Save.settings = keep; try { localStorage.removeItem(devUndoKey()); } catch (_) {} writeSave(); devSay('Your save is back');
}
function devFinish(n) { Save.tutorialDone = Save.storySeen = true; for (let i = 0; i < 35; i++) Save.completed[Math.floor(i / 7)][i % 7] = i < n; }
function devProgress() {
  const S = SecretAccess, b = Math.min(4, S.biome), l = S.biome === 5 ? 6 : S.level, here = b * 7 + l, u = devUndo(), done = Save.completed.reduce((n, r) => n + r.filter(Boolean).length, 0), relics = [0, 1, 2, 3, 4].reduce((n, i) => n + starsIn(i), 0);
  panel(12, 54, 456, 24, 'rgba(20,14,38,.9)');
  text('Slot ' + (activeSaveSlot + 1) + '   \u2022   ' + done + ' / 35 levels   \u2022   ' + relics + ' / ' + RELICS_IN_ALL + ' relics   \u2022   ' + ANIMAL_ORDER.filter(k => Save.possessed[k]).length + ' / ' + ANIMAL_ORDER.length + ' animals', W / 2, 61, 9, '#fff', 'center');
  const list = [
    ['Unlock Every Level', () => devChange('Every level is open', () => devFinish(35))],
    ['Go To ' + BIOMES[b].name + ' ' + (l + 1), () => devChange('Everything before ' + BIOMES[b].name + ' ' + (l + 1) + ' is finished', () => devFinish(here))],
    ['Collect Every Relic', () => devChange('Every relic is yours', () => { Save.tasks = Save.tasks || {}; for (let i = 0; i < 35; i++) { Save.stars[Math.floor(i / 7)][i % 7] = 7; Save.tasks[Math.floor(i / 7) + '-' + i % 7] = 1; } })],
    ['Win Every Minigame', () => devChange('Every minigame prize is yours', () => GAMES.forEach((g, i) => { Save.mini[i] = { best: Math.max(g.goals[2], (Save.mini[i] || {}).best || 0), tier: 3 }; Save.skins[g.skin] = true; }))],
    ['Befriend Every Animal', () => devChange('The checklist is full', () => ANIMAL_ORDER.forEach(k => { Save.seen[k] = Save.possessed[k] = true; }))],
    ['Own Every Outfit', () => devChange('The wardrobe is full', () => { for (const o of [...OUTFITS, ...MASKS]) Save.skins[o.id] = true; })],
    ['Buy Every Upgrade', () => devChange('Every upgrade is yours', () => { Save.upgrades.hearts = 3; Save.upgrades.daze = true; for (const s of BIOME_SPECIALS) Save.upgrades[s.id] = true; })],
    ['99 Of Each Power-Up', () => devChange('99 of each power-up', () => { for (const k of POWER_UPS) Save.items[k] = 99; })],
    ['Replay All Cutscenes', () => devChange('Cutscenes will play again', () => { Save.scenes = {}; })]
  ];
  list.forEach(([label, fn], i) => UI.button(12 + (i % 3) * 153.3, 86 + Math.floor(i / 3) * 32, 149, 27, label, fn, { color: DEV_GO }));
  if (u) { devSure(120, 192, 240, 26, 'undo', 'Put My Save Back', devRestore); devLabel('Kept from ' + new Date(u.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), W / 2, 223); }
  else devLabel('Your save is copied before the first change, so you can always put it back.', W / 2, 202);
}

/* ---------- page 5 ---------- */
function devExtras() {
  const S = SecretAccess, b = Math.min(4, S.biome), l = S.biome === 5 ? 6 : S.level, away = fn => () => { Dev.from = null; fn(); };
  devLabel('MINIGAMES', W / 2, 53);
  GAMES.forEach((g, i) => { const x = 12 + i * 92; UI.button(x, 63, 88, 44, '', away(() => startMini(i, true)), { color: '#2b2347' }); devIcon(['bird', 'cheetah', 'bear', 'penguin', 'snake'][i], x + 44, 92, 1.4, UI.focus === UI.list.length - 1); text(g.name, x + 44, 94, 8, DEV_LANDS[i], 'center'); });
  devLabel('CUTSCENES FOR ' + (BIOMES[b].name + ' ' + (l + 1)).toUpperCase(), W / 2, 115);
  const film = (stage, spec) => away(() => { startLevel(b, l); loadStage(stage, null, maxHealth()); G.cine = makeCine(spec()); });
  [...(TRAIL[b + ':' + l] ? [['Juniper\u2019s Trail', film(1, TRAIL[b + ':' + l])]] : []), [l === 6 ? 'King Appears' : 'Guardian Appears', film(2, () => l === 6 ? kingFilm(BIOMES[b].king) : guardianFilm(b, l))], [l === 6 ? 'King Freed' : 'Guardian Freed', film(2, () => freedFilm(b, l))]].forEach(([n, fn], i) => UI.button(12 + i * 153.3, 125, 149, 26, n, fn, { color: DEV_GO }));
  devLabel('OTHER PAGES', W / 2, 160);
  [['Story', () => startStory()], ['Tutorial', () => startTutorial()], ['Ending', () => startEnding()], ['Stats', () => showStats()], ['Credits', () => jumpTo('credits', ['title'])], ['Trial', () => { Trial.show = null; jumpTo('trial', ['title', 'map']); }]].forEach(([n, fn], i) => UI.button(12 + i * 76.6, 170, 73, 26, n, away(fn), { color: DEV_GO }));
}

/* ---------- the frame around the pages ---------- */
function devBack() { Dev.sure = null; UI.reset(); G.screenTime = 0; if (Dev.from === 'pause') { Dev.from = null; G.screen = 'play'; } else G.screen = 'title'; }
function devBackdrop() { drawBackground(BIOMES[Math.min(4, SecretAccess.biome)], G.time * 5, 0, G.time); ctx.fillStyle = 'rgba(10,6,24,.66)'; fillScreen(); }
function drawDevMenu() {
  devBackdrop(); text('Dev Menu', W / 2, 6, 17, '#ffcf4d', 'center');
  DEV_TABS.forEach((n, i) => { const x = 12 + i * 76.6; UI.button(x, 28, 73, 19, n, () => { Dev.tab = i; Dev.sure = null; }, { color: Dev.tab === i ? '#7a4fd0' : '#3d3660' }); if (Dev.tab === i) { ctx.fillStyle = '#ffcf4d'; ctx.fillRect(x + 22.5, 48.5, 28, 1.5); } });
  if (Dev.tab === 1) { devAnimalGrid(ANIMAL_ORDER[Tester.index], k => { Dev.from = null; startTester(k); }); devAnimalCard(232, 193, 236, 42, 'Pick an animal to try it out'); }
  else [devLevels, null, devRooms, devCheats, devProgress, devExtras][Dev.tab]();
  UI.button(6, H - 26, 90, 20, Dev.from === 'pause' ? '\u2190 Back To Level' : '\u2190 Back', devBack, { color: '#3d3660' });
  devSure(W - 126, H - 26, 120, 20, 'admin', 'Remove Admin Access', () => { devAllOff(); Dev.from = null; removeAdmin(); });
  if (Dev.noteT > G.time) text(Dev.note, W / 2 - 15, H - 20, 8, '#9dff8a', 'center');
}

/* ---------- choosing an animal: for the Levels page, and inside the practice room ---------- */
function openPick(title, now, orion, choose) { Dev.pick = { title, now, orion, choose, back: G.screen }; G.screen = 'devPick'; Keys.clear(); Mouse.click = false; UI.reset(); }
function drawDevPick() {
  const q = Dev.pick; devBackdrop(); text(q.title, W / 2, 10, 17, '#ffcf4d', 'center');
  devAnimalGrid(q.now, k => { UI.reset(); q.choose(k); }); devAnimalCard(232, 193, 236, 42, 'Pick an animal');
  UI.button(6, H - 26, 90, 20, '\u2190 Back', () => { G.screen = q.back; UI.reset(); }, { color: '#3d3660' });
  if (q.orion) UI.button(W / 2 - 60, H - 26, 120, 20, 'Orion', () => { UI.reset(); q.choose(null); }, { color: q.now ? DEV_GO : DEV_ON });
}

/* arrow keys go to the button that is really in that direction */
function devArrows() {
  const d = Keys.pressed('left') ? [-1, 0] : Keys.pressed('right') ? [1, 0] : Keys.pressed('up') ? [0, -1] : Keys.pressed('downk') ? [0, 1] : null, l = UI.list, a = l[UI.focus]; if (!d || !a) return;
  const mid = b => [b.x + b.w / 2, b.y + b.h / 2], [ax, ay] = mid(a); let best = -1, score = 1e9;
  l.forEach((b, i) => { const [x, y] = mid(b), along = (x - ax) * d[0] + (y - ay) * d[1], off = Math.abs((x - ax) * d[1]) + Math.abs((y - ay) * d[0]); if (i === UI.focus || along < 6) return; const s = along + off * (d[0] ? 4 : .8); if (s < score) { score = s; best = i; } });
  if (best >= 0) { UI.focus = best; Sound.play('tick'); } Keys.clear();
}
function devFrame(draw) {
  beginFrame(); UI.begin(); draw(); const was = G.screen; devArrows();
  if (Keys.pressed('back')) { Sound.play('click'); if (was === 'devPick') { G.screen = Dev.pick.back; UI.reset(); } else devBack(); } else UI.update();
  Keys.clear(); Mouse.click = false; return true;
}

/*@end*/
/*@itch const openPick = () => {}; */
/* ---------- what the cheats do ---------- */
function Player_hurt__dev(previous, ...args) { if (!Dev.safe) previous.apply(this, args); }
function loseLife__dev(previous, ...args) { if (Dev.lives && !G.tutorial) G.lives++; previous(...args); }
function Boss_takeHit__dev(previous, ...args) { if (Dev.weak && !this.umbra) this.hp = Math.min(this.hp, 1); previous.apply(this, args); }
function dayPhase__dev(previous) { return Dev.time === 'Day' ? .3 : Dev.time === 'Night' ? .9 : previous(); }
function updatePlay__dev(previous, dt) {
  const p = G.player; if (Dev.ready && p) { p.attackCool = 0; p.dashReady = true; p.grip = GRIP; if (p.wind !== undefined) { p.wind = RHINO_WIND; p.winded = false; } p.owlLiftEnergy = OWL.energy; }
  previous(dt);
}
function frameUpdate__dev(previous, dt) {
  const speed = Dev.speed * (twistNow('fast') ? 1.25 : 1); if (speed === 1 || G.screen !== 'play' || G.paused || G.confirmLeave) return previous(dt);
  Object.assign(Dev.held, Keys.hit); Dev.acc += speed;
  for (; Dev.acc >= 1; Dev.acc--) { Object.assign(Keys.hit, Dev.held); Dev.held = {}; previous(dt); if (Dev.acc >= 2) Keys.clear(); }      // a press in slow motion waits for the next step
}
function drawEffects__dev(previous) {
  previous(); if (!Dev.boxes || !G.player) return;
  const box = (o, c) => { if (!o) return; ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.strokeRect(o.x + .5, o.y + .5, o.w - 1, o.h - 1); };
  for (const e of G.enemies) if (!e.dead) box(e, e.state === 'dazed' ? '#9dff8a' : '#ff5c74');
  for (const s of G.shots) if (!s.dead) box(s, '#ffb347'); if (G.boss && !G.boss.gone) box(G.boss, '#ff5c74');
  box(G.player, '#5ac8ff'); box(G.player.hitbox && G.player.hitbox(), '#fff59a');
}
/* so nobody wonders why a lion does nothing: whatever is switched on is written under the hearts */
function drawHUD__cheats(previous, ...a) {
  previous(...a); if (G.screen !== 'play' || G.cine || G.tester) return; const on = [Dev.safe && 'No Damage', Dev.lives && 'Infinite Lives', Dev.weak && 'One-Hit Bosses', Dev.ready && 'No Cooldowns', Dev.speed !== 1 && Dev.speed + 'x Speed', Fly.on && 'Flying'].filter(Boolean); if (!on.length) return;
  on.forEach((s, i) => text(s, 8 - OX, 47 - OY + i * 9, 7, '#ff9ad8'));
}
