/* =====================================================================
   BONDS AND CHALLENGES  -  the land treats each animal differently, and
   every level sets one task of its own beyond reaching the end
   ===================================================================== */

/* mechanic: [animals, what the strip under the challenge says while you are there] */
const BONDS = {
  meadow: [['rabbit'], 'your kick opens blossom crates'],
  puff: [['squirrel'], 'dandelions carry you twice as long'],
  acorns: [['squirrel'], 'break the rolling acorns with your own for coins'],
  gale: [['bird', 'hawk'], 'the tailwind gives your wings back'],
  thorns: [['rabbit', 'hedgehog'], 'brambles only tickle you'],
  mill: [['bird', 'bat', 'owl'], 'the sails stir up air that lifts you'],
  glow: [['lynx', 'bat', 'owl', 'fox'], 'your eyes keep the dark back'],
  tumble: [['cheetah'], 'each tumbleweed recharges your dash'],
  bees: [['giraffe'], 'bees cannot sting through your hide'],
  stampede: [['elephant'], 'the herd makes way for you'],
  devils: [['giraffe', 'lion'], 'dust devils throw you higher'],
  teeter: [['cheetah'], 'your tail keeps the bones steady'],
  storm: [['lion'], 'your roar wakes the clouds'],
  crush: [['elephant'], 'the slabs cannot hurt you'],
  sap: [['bear'], 'you lick the sap up and never stick'],
  rope: [['monkey', 'gorilla'], 'you swing off much farther'],
  howl: [['wolf'], 'the howl cannot push you'],
  watch: [['owl', 'hawk'], 'the great owl lets birds pass'],
  flood: [['bear'], 'you paddle back up out of the flood'],
  roots: [['gorilla'], 'roots stay awake twice as long'],
  hollow: [['monkey'], 'you find coins inside the hollow trees'],
  skate: [['polarbear', 'penguin'], 'you bowl snowmen for double coins'],
  belts: [['polarbear'], 'you are too heavy for the shelf to move'],
  floes: [['penguin'], 'floes barely sink under you'],
  aurora: [['penguin', 'seal'], 'every aurora step stays solid'],
  cold: [['polarbear', 'albatross'], 'the cold cannot touch you'],
  bubble: [['seal'], 'you spring high off the bubbles'],
  icicles: [['polarbear'], 'icicles shatter on your fur'],
  surf: [['snake'], 'you surf the sand even faster'],
  mirage: [['camel'], 'you can tell the false road apart'],
  darts: [['scorpion', 'armadillo'], 'darts bounce off your shell'],
  sands: [['camel'], 'the sand holds your weight'],
  traps: [['snake'], 'you are too light to set the traps off'],
  thirst: [['camel'], 'your water lasts four times as long'],
  glyphs: [['scorpion', 'snake'], 'your ability flips the stones too']
};
const hereNow = key => !!(SIG.m && SIG.m.key === key && G.player && !G.boss && sigMain());
const bonded = key => !!(G.player && G.player.form && BONDS[key][0].includes(G.player.form));
const bondHere = key => bonded(key) && hereNow(key);
const bondLine = p => p.form && SIG.m && BONDS[SIG.m.key] && bondHere(SIG.m.key) ? [ANIMALS[p.form].name + ': ' + BONDS[SIG.m.key][1]] : [];

/* mechanic: [the task, how many]. No number: get through every stretch of it without losing a heart. */
const TASKS = {
  meadow: ['Open blossom crates', 12], puff: ['Float on dandelions', 7], acorns: ['Pass every acorn run unhurt'], gale: ['Cross every windy ridge unhurt'],
  thorns: ['Pass every bramble patch unhurt'], mill: ['Ride different sails', 12], glow: ['Gather glow worms', 12],
  tumble: ['Ride different tumbleweeds', 7], bees: ['Pass every hive without a sting'], stampede: ['Bounce off the stampeding herd', 5], devils: ['Get thrown by dust devils', 7],
  teeter: ['Cross the old bones unhurt'], storm: ['Stand on storm clouds', 13], crush: ['Pass every stone jaw unhurt'],
  sap: ['Never get stuck in the sap'], rope: ['Swing on different vines', 7], howl: ['Shelter from howls', 6], watch: ['Slip past the great owl unhurt'],
  flood: ['Outclimb every flood unhurt'], roots: ['Wake root bulbs', 7], hollow: ['Use hollow doors', 8],
  skate: ['Bowl over snowmen', 12], belts: ['Ring the shelf bells', 8], floes: ['Hop on different floes', 16], aurora: ['Dance the aurora steps unhurt'], cold: ['Cross every whiteout unhurt'],
  bubble: ['Ride bubbles', 7], icicles: ['Dodge every falling spear'],
  surf: ['Leap off the surfing sand', 5], mirage: ['Cross every mirage unhurt'], darts: ['Pass every serpent unhurt'], sands: ['Cross every basin unhurt'], traps: ['Carry idols to their altars', 3],
  thirst: ['Drink from water jars', 10], glyphs: ['Step on sun and moon plates', 9]
};
const taskKey = () => G.biomeIndex + '-' + G.levelIndex;
const taskDone = (b, l) => !!(Save.tasks && Save.tasks[b + '-' + l]);
const taskNow = () => G.task && SIG.m && G.task.key === SIG.m.key ? TASKS[G.task.key] : null;

function taskWin() {
  const q = G.task; if (q.won) return;
  q.won = true;
  if (!taskDone(G.biomeIndex, G.levelIndex)) { Save.tasks = Save.tasks || {}; Save.tasks[taskKey()] = 1; q.fresh = true; writeSave(); }
  if (q.fresh) blueStarRises(G.player); else Sound.play('star');
  q.cheer = 4;
}
function taskHit(id) {                                   // each thing counts once, even after a retry
  const t = taskNow(); if (!t || !t[1] || G.task.won) return;
  id = G.stageIndex + ':' + id; if (G.task.got.has(id)) return;
  G.task.got.add(id); G.task.at = G.time;
  if (G.task.got.size >= t[1]) taskWin();
}
function taskFail() {
  const t = taskNow(); if (!t || t[1] || G.task.lost || G.boss || !sigMain()) return;
  G.task.lost = true; G.task.at = G.time;
}
const taskHurt = () => { if (SIG.m && SIG.m.key !== 'sap') taskFail(); const s = SIG.m && SIG.m.key === 'traps' && SIG.parts.find(q => q.carry); if (s) { s.carry = false; floatText(G.player.x, G.player.y - 12, 'The idol slipped away', '#ffd29a'); } };

function startLevel__task(previous, b, l) { previous(b, l); G.task = SIG.m && !G.tutorial ? { key: SIG.m.key, got: new Set(), at: -9 } : null; }

function completeLevel__task(previous) {
  const fresh = !(G.finishTimer > 0), t = taskNow();
  if (fresh && t && !t[1] && !G.task.lost && !G.task.won) taskWin();
  previous();
}

/* things a rider steps onto are counted here, whatever the mechanic */
function updatePlay__task(previous, dt) {
  previous(dt);
  const p = G.player, r = p && p.riding, t = taskNow();
  if (t && t[1] && r && r !== p.lastRide && sigMain() && ['mill', 'tumble', 'storm', 'floes', 'bubble'].includes(G.task.key)) taskHit('ride' + G.movers.indexOf(r));
  if (p) p.lastRide = r;
}

/* won: a card under the level's name says so, and what it earned. It waits its turn if a hint is up. */
function drawBlueStarCard(q) {
  const step = clamp(G.time - (q.cheerAt === undefined ? G.time : q.cheerAt), 0, .1); q.cheerAt = G.time; q.cheer -= step;
  const k = easeOut(clamp((4 - q.cheer) / .3, 0, 1)) * clamp(q.cheer / .3, 0, 1), w = 186, x = W / 2 - w / 2, y = 30 - (1 - k) * 8, beat = q.fresh ? 1 + Math.max(0, Math.sin((4 - q.cheer) * 7)) * .14 * clamp((q.cheer - 2) / 2, 0, 1) : 1;
  ctx.save(); ctx.globalAlpha *= k; panel(x, y, w, 32, 'rgba(12,28,58,.95)', BLUE_STAR);
  softGlow(x + 19, y + 16, 17, BLUE_STAR, .5); drawStar(x + 19, y + 16, 9.5 * beat, 0, BLUE_STAR); fourPoint(x + 20, y + 17, 4 * beat, '#e9f8ff');
  text('Challenge completed!', x + 36, y + 6, 8, '#cfe9ff'); text(q.fresh ? 'You got the blue star relic!' : 'You already have this blue star.', x + 36, y + 17, 9, q.fresh ? '#ffffff' : '#9fdcff'); ctx.restore();
}
function drawHUD__task(previous) {
  previous();
  const t = taskNow();
  if (G.task && G.task.cheer > 0 && !(G.hintAt === G.time) && !(G.banner > 0)) { drawBlueStarCard(G.task); return; }
  if (!t || G.boss || G.hintAt === G.time || G.banner > 0 || G.finishTimer > 0 || !(sigMain() || G.time - G.task.at < 2)) return;
  const q = G.task, y = 30, done = q.won || taskDone(G.biomeIndex, G.levelIndex) && !t[1], flash = G.time - q.at < .5;
  const line = t[0] + (t[1] ? '  ' + Math.min(q.got.size, t[1]) + '/' + t[1] : ''), col = q.lost ? '#a79fb0' : q.won ? '#9dff8a' : flash ? '#fff' : '#ffe9b8';
  ctx.save(); ctx.font = 'bold 7px "Trebuchet MS", Verdana, sans-serif'; const w = ctx.measureText(line).width + 20; ctx.restore();
  ctx.fillStyle = 'rgba(30,18,24,.62)'; ctx.fillRect(W / 2 - w / 2, y, w, 12);
  drawStar(W / 2 - w / 2 + 7, y + 6, 3.6, 0, q.lost ? '#5d5668' : done || q.won ? BLUE_STAR : '#3d7fb0');
  text(line, W / 2 - w / 2 + 14, y + 2.4, 7, col);
  const tip = bondLine(G.player)[0];                      // what this animal can do with the level, just below
  if (tip) { ctx.save(); ctx.font = 'bold 7px "Trebuchet MS", Verdana, sans-serif'; const tw = ctx.measureText(tip).width + 10; ctx.restore(); ctx.fillStyle = 'rgba(30,18,24,.62)'; ctx.fillRect(W / 2 - tw / 2, y + 13, tw, 12); text(tip, W / 2, y + 15.4, 7, '#ffd76a', 'center'); }
  if (q.lost) { ctx.fillStyle = col; ctx.fillRect(W / 2 - w / 2 + 13, y + 6, w - 17, .8); }
}

function drawComplete__task(previous) {
  previous();
  const t = TASKS[MECH[G.biomeIndex][G.levelIndex].key], won = G.task && G.task.won;
  const done = won || taskDone(G.biomeIndex, G.levelIndex); text(won && G.task.fresh ? 'You got the blue star relic!' : (done ? 'Blue star won: ' : 'Blue star: ') + t[0].toLowerCase() + (!done && t[1] && G.task ? '  ' + G.task.got.size + '/' + t[1] : ''), W / 2, 193, 7, done ? '#9fdcff' : '#b9adc4', 'center');
}

/* ---------- the order of each level's stretches ----------
   c, C the land itself   g, G an animal gate   o, O the level's own idea   F a lantern
   R a ride   E the spirit relay (or land and a gate)   4, 5 the hardest forms of the idea */
const COURSES = [
  ['cgoFOCG', 'ocFgOGC', 'cogFCOG', 'gcoFGOC', 'cgFoOCG', 'ogFcOGC', 'cgoF4OCG'],
  ['cgoFMROE', 'ogFCROcG', 'cRFgoOGC', 'RcFgMoCOG', 'ocgFROFE', 'coFgROFE', 'gcoFOF45FE'],
  ['4cgFC5G', 'g4Fc5GC', 'c45FgCG', '4gcFG5C', 'cgF4C5G', '4CFg5cG', '4cgFC5G']
];
