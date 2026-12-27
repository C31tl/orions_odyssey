/* =====================================================================
   DEEDS  -  things worth doing, and a few worth discovering
   ===================================================================== */
const kindsMet = () => Object.keys(Save.possessed).filter(k => ANIMALS[k]), relicCount = () => [0, 1, 2, 3, 4].reduce((n, b) => n + starsIn(b), 0), kingsFree = () => [0, 1, 2, 3, 4].filter(b => levelDone(b, 6)).length;
const blueCount = () => { let n = 0; for (let b = 0; b < 5; b++) for (let l = 0; l < 7; l++) if (taskDone(b, l)) n++; return n; };
/* id, name, what to do, coins, who is on the card, how far along (now, goal). Those without a count are caught in the act. */
const DEEDS = [
  ['steps', 'First Steps', 'Finish your first level.', 25, 'rabbit', () => [[0, 1, 2, 3, 4].reduce((n, b) => n + levelsDoneIn(b), 0), 1]],
  ['five', 'Making Friends', 'Become 5 different animals.', 40, 'bird', () => [kindsMet().length, 5]],
  ['twenty', 'Full House', 'Become 20 different animals.', 150, 'elephant', () => [kindsMet().length, 20]],
  ['all', 'Every Last One', 'Become every animal there is.', 500, 'giraffe', () => [kindsMet().length, ANIMAL_ORDER.length]],
  ['night', 'Night Shift', 'Become all five night animals.', 100, 'owl', () => [kindsMet().filter(k => ANIMALS[k].night).length, 5]],
  ['rare', 'Rare Company', 'Become a rare animal.', 80, 'stag', () => [kindsMet().filter(k => ANIMALS[k].rare && k !== 'goldsheep').length, 1]],
  ['golden', 'The Golden One', 'Become the Golden Sheep.', 250, 'goldsheep', () => [Save.possessed.goldsheep ? 1 : 0, 1]],
  ['crown', 'A Crown Returned', 'Free one of the five Kings.', 60, 'lion', () => [kingsFree(), 1]],
  ['crowns', 'Five Crowns', 'Free all five Kings.', 250, 'penguin', () => [kingsFree(), 5]],
  ['dawn', 'Let Go', 'Win the final battle.', 300, 'lynx', () => [Save.finalDone ? 1 : 0, 1]],
  ['stars', 'Stargazer', 'Collect 50 star relics.', 120, 'hawk', () => [relicCount(), 50]],
  ['sky', 'Constellation', 'Collect every star relic.', 500, 'snowleopard', () => [relicCount(), RELICS_IN_ALL]],
  ['blue', 'Above and Beyond', 'Earn 10 blue challenge relics.', 120, 'polarbear', () => [blueCount(), 10]],
  ['games', 'Fun and Games', 'Reach every goal in all five minigames.', 250, 'seal', () => [[0, 1, 2, 3, 4].reduce((n, b) => n + miniSave(b).tier, 0), 15]],
  ['trial', 'Fit for a King', 'Win the Trial of Kings.', 200, 'bear', () => [Save.trialBest ? 1 : 0, 1]],
  ['clock', 'Four Minutes Flat', 'Win the Trial of Kings with a gold time.', 300, 'cheetah', () => [Save.trialBest && trialMedal(Save.trialBest) === 0 ? 1 : 0, 1]],
  ['clean', 'Not a Scratch', 'Free a Guardian or a King without losing a heart in the fight.', 100, 'gorilla'],
  ['chain', 'Chain Reaction', 'Daze 5 animals, each within 3 seconds of the last.', 80, 'wolf'],
  ['glide', 'Ocean Crosser', 'Fly 40 paces as the Albatross without touching the ground.', 80, 'albatross'],
  ['pinball', 'Pinball', 'Bounce off 6 walls in one Armadillo roll.', 80, 'armadillo'],
  ['snow', 'Snowball Effect', 'Scoop up 2 animals in one Polar Bear snowball.', 80, 'polarbear'],
  ['laugh', 'Contagious', 'Make a Hyena laugh spread twice.', 80, 'hyena'],
  ['line', 'Three in a Row', 'Hit 3 foes with one Scorpion stinger.', 100, 'scorpion'],
  ['catch', 'Good Catch', 'Catch the Monkey\u2019s banana 5 times in a row.', 60, 'monkey'],
  ['bubble', 'Trampoline', 'Bounce on an animal in a Seal bubble.', 60, 'seal'],
  ['skim', 'Too Fast to Sink', 'Run 8 paces over water or quicksand as the Cheetah.', 80, 'cheetah'],
  ['decoy', 'That Wasn\u2019t Me', 'Trick a foe into attacking the Fox\u2019s decoy.', 60, 'fox'],
  ['rich', 'Deep Pockets', 'Carry 1000 coins at once.', 50, 'squirrel', () => [Math.min(Save.coins, 1000), 1000]]
].map(([id, name, how, coins, icon, count]) => ({ id, name, how, coins, icon, count }));
const deedDone = id => !!(Save.deeds && Save.deeds[id]);
let deedNews = [], deedSel = 0, deedPoll = 0, deedTrack = {};

function deed(id) {
  if (deedDone(id) || G.tester || G.tutorial || MINI.dev && G.screen === 'mini') return; const d = DEEDS.find(q => q.id === id); if (!d) return;
  Save.deeds = Save.deeds || {}; Save.deeds[id] = 1; if (!SecretAccess.infinite) Save.coins += d.coins; writeSave(); deedNews.push({ d, t: 0 });
}
/* a journey from before there were deeds gets its due, without a parade of cards */
function deedCatchUp() {
  if (Save.deeds) return; Save.deeds = {}; let n = 0, last = null; for (const d of DEEDS) if (d.count && d.id !== 'rich') { const [a, b] = d.count(); if (a >= b) { Save.deeds[d.id] = 1; if (!SecretAccess.infinite) Save.coins += d.coins; n += d.coins; last = d; } }
  if (last) deedNews.push({ d: last, t: 0, many: Object.keys(Save.deeds).length, coins: n }); writeSave();
}
function deedTick(dt) {
  if ((deedPoll -= dt) <= 0) { deedPoll = .8; deedCatchUp(); if (!SecretAccess.infinite) for (const d of DEEDS) if (d.count && !deedDone(d.id)) { const [a, b] = d.count(); if (a >= b) deed(d.id); } }
  if (deedNews.length && deedShown()) { const q = deedNews[0]; if (!q.t) { Sound.play('relic'); } q.t += dt; if (q.t > 4) deedNews.shift(); }
  const p = G.player, K = deedTrack; if (G.screen !== 'play' || !p || G.paused || G.tester) return;
  if (combo.n >= 5 && G.runTime - combo.at < .2) deed('chain');
  if (p.ball && p.ball.n >= 6) deed('pinball');
  if (snowballs.some(b => b.held.length >= 2)) deed('snow');
  if (G.enemies.some(e => e.laugh && e.laugh.n >= 2)) deed('laugh');
  if (G.shots.some(s => s.kind === 'sting' && s.through >= 3)) deed('line');
  if (p.form === 'albatross' && !p.onGround && !p.inWater && !p.riding) { if (K.air === undefined) K.air = p.x; if (Math.abs(p.x - K.air) >= 40 * T) deed('glide'); } else K.air = undefined;
  if (p.blaze > 0 && skimming(p)) { K.skim = (K.skim || 0) + Math.abs(p.vx) * dt; if (K.skim >= 8 * T) deed('skim'); } else if (!(p.blaze > 0)) K.skim = 0;
}
function frameUpdate__deeds(previous, dt) { previous(dt); deedTick(dt); }
function loadStage__deeds(previous, ...args) { deedTrack = {}; combo.n = 0; previous(...args); }
function Player_hurt__deeds(previous, ...args) { const hp = this.hp; previous.apply(this, args); if (this.hp < hp && G.boss && !G.boss.gone && bossFight()) deedTrack.bled = true; }
function Boss_possess__deeds(previous) { if (!deedTrack.bled && !DevTools.invincible && !Dev.weak && !Dev.safe) deed('clean'); previous.call(this); }

const deedShown = () => !G.cine && !G.phaseCard && !G.warp && !G.paused && (G.screen === 'play' || G.screen === 'complete');
/* a small card slides in at the lower right, out of the way of everything */
function drawDeedNews() {
  const q = deedNews[0]; if (!q || !q.t || !deedShown()) return; const k = easeOut(clamp(Math.min(q.t * 3, (4 - q.t) * 3), 0, 1)), name = q.many ? q.many + ' deeds already done' : q.d.name, w = Math.max(wide(name, 9) + 52, 112), mid = DeviceInfo.mobile && G.screen === 'play', x = mid ? W / 2 - w / 2 : W + OX - k * (w + 6), y = mid ? H + 4 - k * 40 : G.screen === 'complete' ? 96 : H - 40;
  panel(x, y, w, 32, 'rgba(24,18,46,.95)', '#ffd23f'); disc(ctx, x + 19, y + 26, 11, 2.4, 'rgba(0,0,0,.4)'); drawAnimal(q.d.icon, x + 19, y + 27, q.d.icon === 'owl' ? 1 : 1.3, false, G.time, 'free', true); text(name, x + 37, y + 5, 9, '#ffcf4d'); drawCoin(x + 42, y + 22, G.time); text('+' + (q.coins || q.d.coins), x + 50, y + 18, 8, '#fff');
}
function frameDraw__deeds(previous, dt) {
  if (G.screen !== 'deeds') { const r = previous(dt); if (deedNews.length) { ctx.save(); drawDeedNews(); ctx.restore(); } return r; }
  beginFrame(); UI.begin(); drawDeeds(); if (G.fade > 0) { G.fade = Math.max(0, G.fade - dt * 2); if (pixelText) pixelate(); ctx.fillStyle = 'rgba(0,0,0,' + G.fade + ')'; fillScreen(); }
  if (Keys.pressed('back')) back(); else UI.update(); Keys.clear(); Mouse.click = false; return true;
}
function drawDeeds() {
  drawBackground(BIOMES[2], G.time * 5, 0, G.time); ctx.fillStyle = 'rgba(10,6,24,.6)'; fillScreen(); deedCatchUp();
  const n = DEEDS.filter(d => deedDone(d.id)).length; text('Deeds', 12, 7, 17, '#ffcf4d'); text(n + ' / ' + DEEDS.length + ' done', W - 12, 13, 8, '#fff', 'right');
  DEEDS.forEach((d, i) => {
    const x = 12 + (i % 7) * 41, y = 34 + Math.floor(i / 7) * 50, done = deedDone(d.id); UI.button(x, y, 39, 47, '', () => { deedSel = i; }, { color: deedSel === i ? '#7a4fd0' : done ? '#3b3266' : '#211a38' });
    drawAnimal(d.icon, x + 19.5, y + (d.icon === 'owl' ? 38 : 35), d.icon === 'owl' ? 1.1 : 1.4, false, G.time + i, done ? 'free' : 'shadow', deedSel === i);
    if (done) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1.5, y + 1.5, 36, 44); ctx.strokeStyle = '#9dff8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 25, y + 39); ctx.lineTo(x + 28, y + 42); ctx.lineTo(x + 34, y + 35); ctx.stroke(); }
    else if (d.count) { const [a, b] = d.count(), k = clamp(a / b, 0, 1); ctx.fillStyle = '#120c22'; ctx.fillRect(x + 6, y + 40, 27, 3); ctx.fillStyle = '#8fd6f5'; ctx.fillRect(x + 6, y + 40, 27 * k, 3); }
  });
  const d = DEEDS[deedSel], x = 306, w = 164, cx = x + w / 2, done = deedDone(d.id); panel(x, 34, w, 197); if (done) softGlow(cx, 92, 60, '#ffd98a', .4);
  disc(ctx, cx, 118, 34, 5, '#1c0c38'); disc(ctx, cx, 116, 32, 4, '#4a3a78'); drawAnimal(d.icon, cx, 116, d.icon === 'owl' ? 3.2 : 4.2, false, G.time, done ? 'free' : 'shadow', done);
  text(d.name, cx, 130, 13, '#ffcf4d', 'center'); let y = wrapText(d.how, cx, 150, w - 20, 8, '#fff', 11, 'center') + 5;
  if (done) text('Done!', cx, y, 9, '#9dff8a', 'center'); else if (d.count) { const [a, b] = d.count(); text(a + ' / ' + b, cx, y, 9, '#8fd6f5', 'center'); }
  drawCoin(cx - 14, 218, G.time); text((done ? '+' : '') + d.coins, cx - 4, 213, 9, done ? '#9dff8a' : '#ffe9a8'); backButton();
}
