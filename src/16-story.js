function isHard() { return difficulty() === 'hard'; }

/* ---------- the truth about Umbra ---------- */
function drawLyra(x, feet, scale, flip, view = 0, pose = 'idle') { drawSprite(lyraSprites[pose], x, feet, scale, flip); }      // drawn in 64-stagecraft.js

/* ---------- what people did: clues in the levels, and the whole story ---------- */

function levelClues() {                          // at most one a stage, never the same thing twice in a level, and well away from the start
  const L = G.level;
  if (L.clues) return L.clues;
  L.clues = [];
  const l = G.levelIndex, stage = G.stageIndex || 0;
  if (G.tutorial || G.umbraFight || G.boss && G.boss.king || l < 2) return L.clues;
  const kinds = [...new Set(CLUES_OF[clamp(G.biomeIndex, 0, 4)].slice(0, clamp(l - 1, 1, 4)))], busy = (G.shrines || []).map(q => q.x).concat((G.checkpoints || []).map(q => q.x), (SIG.parts || []).flatMap(q => q.o.map(o => o.x)), G.portal ? [G.portal.x + 16] : [], (G.enemies || []).filter(e => e && !e.dead).map(e => e.x));
  if (stage >= kinds.length) return L.clues; const good = [];
  for (let x = Math.floor(L.w * .3); x < L.w - 14; x++) {
    if (busy.some(q => Math.abs(q - x * T - 14) < 58)) continue;            // never on top of an animal, a lantern or anything that works
    let flat = true;
    for (let d = -1; d <= 2; d++) if (!isSolidTile(L.grid[SURFACE][x + d]) || L.grid[SURFACE - 1][x + d] !== ' ' || L.grid[SURFACE - 2][x + d] !== ' ') flat = false;
    if (flat) good.push(x);
  }
  if (!good.length) return L.clues; const x = good[Math.floor(hash2(l * 7 + stage, 881 + G.biomeIndex) * good.length)], p = placeAt(x * T + 8), kind = kinds[stage];
  if (p && !PLACES[p.kind].sky && (kind === 0 || kind === 2 || kind === 4)) return L.clues;      // nobody fells trees in a cellar
  L.clues.push({ x: x * T + 8, kind }); return L.clues;
}
/* small, half in shade and grown over: there for anyone who looks */
function drawClue(c, y) {
  const b = G.biome; ctx.save(); ctx.translate(c.x + 8, y); ctx.scale(.7, .7); ctx.translate(-c.x - 8, -y);
  if (c.kind === 0) drawStump(c.x + 8, y); else if (c.kind === 1) drawNet(c.x - 6, y, 32, 12); else if (c.kind === 2) drawFence(c.x - 4, y, 3); else if (c.kind === 4) drawHarpoons(c.x, y); else if (c.kind === 5) drawDiggings(c.x, y); else drawCage(c.x + 6, y); ctx.restore();
  for (let i = 0; i < 9; i++) { const x = c.x - 6 + i * 3.6, h = 3 + hash2(i, c.x | 0) * 6, lean = (hash2(i, 9) - .5) * 4; poly(ctx, [[x - 1.1, y + 1], [x + lean, y - h], [x + 1.1, y + 1]], i % 2 ? shadeHex(b.top, -28) : b.top); }
}

function drawCheckpoints__clues(previous, t) {
  for (const c of levelClues()) {
    const y = SURFACE * T;
    drawClue(c, y);
  }
  previous(t);
}

/* =====================================================================
   THE STORY, TOLD FROM THE START  -  opening pages, the parley with Umbra
   and Orion's answers during the fight
   ===================================================================== */
STORY[1].text = 'But beneath the oldest tree something lay awake. It had no shape of its own, only memories of axes, nets and cages.';

STORY[2].text = '\u201cNever again,\u201d it whispered. In one night its shadow swept the world, and every creature\u2019s eyes turned violet. Even the Kings fell.';

STORY[6].text = 'Five kingdoms to cross. Five Kings to free. And at the end of the road waits Umbra, and whatever it is hiding.';

function STORY1_draw__memory(previous, t) {
  previous(t);
  ctx.save(); ctx.globalAlpha = .5 * clamp(t - 1.5, 0, 1);    // what it remembers
  drawStump(60, 188); drawStump(96, 188); drawNetHeap(152, 188, 1.4); drawCage(404, 188); drawFence(428, 188, 5);
  ctx.restore();
}

const PARLEY = [
  ['Umbra', 'Another human. Come to take them away from me.'],
  ['Orion', 'You took them. Juniper was my friend.'],
  ['Umbra', 'I took them where no net can reach.'],
  ['Orion', 'They can\u2019t choose anything there. That\u2019s a cage too.'],
  ['Umbra', '...Then come and open it, if you can.']
];

const PARLEY_LINE = 3.4;

function startUmbra__parley(previous) {
  G.reply = null;
  previous();
  if (!told('parley')) { G.cine = { type: 'parley', t: 0, dur: PARLEY.length * PARLEY_LINE }; Sound.play('roar'); }
}

function updateScene__parley(previous, dt) {
  const c = G.cine;
  if (c.type !== 'parley') return previous(dt);
  c.t += dt;
  const next = c.t > .4 && (Mouse.click || Keys.pressed('jump') || Keys.pressed('ok'));
  if (next) c.t = (Math.floor(c.t / PARLEY_LINE) + 1) * PARLEY_LINE;   // one press, one line
  if (Keys.pressed('back')) c.t = c.dur;
  if (next || c.t >= c.dur) { Mouse.click = false; Keys.clear(); }
  if (c.t >= c.dur) G.cine = null;
}

function drawScene__parley(previous) {
  const c = G.cine;
  if (c.type !== 'parley') return previous();
  const i = Math.min(PARLEY.length - 1, Math.floor(c.t / PARLEY_LINE)), [who, line] = PARLEY[i], dark = who === 'Umbra';
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#07010f'); sky.addColorStop(1, '#3b0b52');
  ctx.fillStyle = sky; ctx.fillRect(-OX, -OY, VW, VH);
  sceneStars(c.t, '#c9a0ff');
  ctx.fillStyle = '#241234'; ctx.fillRect(-OX, 188, VW, VH);
  softGlow(dark ? 350 : 110, 140, 90, dark ? '#a03cff' : '#ffd86b', .35);
  drawSprite(orionSprites.idle, 110, 188, 3.4, false);
  drawUmbraBeast(350, 188, 1.3, { phase: 0, t: c.t, look: -1, roar: dark ? Math.abs(Math.sin(c.t * 5)) * .5 : 0 });
  const f = fitLines(line, 10, 340), bw = Math.ceil(Math.max(f.w, 90)) + 24, bh = 32 + f.rows.length * 13, bx = W / 2 - bw / 2;
  panel(bx, 202, bw, bh, 'rgba(14,6,28,.92)', dark ? '#c04bff' : '#ffd86b');
  text(who, bx + 10, 207, 9, dark ? '#e58bff' : '#ffd86b');
  f.rows.forEach((r, i) => text(r, W / 2, 220 + i * 13, 10, '#fff', 'center'));
  text((DeviceInfo.mobile ? 'Tap' : 'Space') + ' >', bx + bw - 8, 202 + bh - 11, 7, '#bdb3d6', 'right');
  ctx.restore();
}

/* Orion answers each time Umbra changes shape */
const REPLIES = { rush: 'Nobody is coming to take them. I promise.', sand: 'I found you anyway.', cold: 'You do feel it. That\u2019s why it hurts.', storm: 'I saw the stumps and the nets. I won\u2019t pretend I didn\u2019t.', heart: 'I\u2019ll protect them. And I\u2019ll make my village help.' };

function updatePlay__parleyReplies(previous, dt) {
  const card = G.phaseCard;
  previous(dt);
  if (card && !G.phaseCard && G.umbraFight) G.reply = { t: 0, text: REPLIES[UMBRA_PHASES[card.phase].id] };
  if (G.reply && !G.paused && (G.reply.t += dt) > 3.5) G.reply = null;
}

function drawHUD__parleyReplies(previous) {
  previous();
  if (!G.reply || !G.reply.text || !G.umbraFight || G.ending) return;
  textBox('Orion: ' + G.reply.text, W / 2, 92, 260, 8, '#fff3c4', 'rgba(14,6,28,.85)', '#ffd86b');
}
