function isHard() { return difficulty() === 'hard'; }

/* ---------- the truth about Umbra ---------- */
const lyraSprite = rasterize(ORION_TOP.concat(ORION_POSES.idle),
  Object.assign({}, ORION_COLORS, { y: '#d9ccff', r: '#5b2a86', t: '#7d6bb5', g: '#fff59a', p: '#4a3a6e', o: '#3b2a55', k: '#2b1b4a' }));

function drawLyra(x, feet, scale, flip) {
  const d = flip ? -1 : 1, u = scale;
  ctx.fillStyle = '#bfaef0';                       // long hair falling behind
  ctx.fillRect(x - d * 7 * u - 1.5 * u, feet - 21 * u, 3 * u, 13 * u);
  ctx.fillRect(x - d * 5 * u - 1.5 * u, feet - 22 * u, 3 * u, 10 * u);
  drawSprite(lyraSprite, x, feet, scale, flip);
}

/* ---------- what people did: clues in the levels, and the whole story ---------- */
function drawNet(x, y, w, h) {                  // a weighted hunting net
  ctx.strokeStyle = 'rgba(214,196,150,.9)'; ctx.lineWidth = 1;
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - h * 2, x + w, y); ctx.clip();
  for (let i = -h * 2; i < w + h * 2; i += 6) {
    ctx.beginPath(); ctx.moveTo(x + i, y - h); ctx.lineTo(x + i + h, y); ctx.moveTo(x + i + h, y - h); ctx.lineTo(x + i, y); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - h * 2, x + w, y); ctx.stroke();
  for (const px of [x, x + w]) disc(ctx, px, y - 1, 2, 2, '#77706a');
}

function drawStump(x, y) {
  ctx.fillStyle = '#6b4a2c'; ctx.fillRect(x - 7, y - 9, 14, 9);
  ctx.fillRect(x - 10, y - 2, 4, 2); ctx.fillRect(x + 6, y - 2, 4, 2);
  disc(ctx, x, y - 9, 7, 2.5, '#d2a76e'); disc(ctx, x, y - 9, 3, 1, '#a87c4a');
}

function drawFence(x, y, n) {
  ctx.fillStyle = '#8a6a48';
  for (let i = 0; i < n; i++) { const tall = i === 2 ? 6 : 15; poly(ctx, [[x + i * 9, y], [x + i * 9, y - tall], [x + i * 9 + 2, y - tall - 3], [x + i * 9 + 4, y - tall], [x + i * 9 + 4, y]], '#8a6a48'); }
  ctx.fillRect(x, y - 10, n * 9 - 5, 2);
}

function drawCage(x, y) {                       // left open and empty
  ctx.strokeStyle = '#8d8a94'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 10, y - 16, 20, 16);
  for (let i = -5; i <= 5; i += 5) { ctx.beginPath(); ctx.moveTo(x + i, y - 16); ctx.lineTo(x + i, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x + 10, y - 16); ctx.lineTo(x + 19, y - 9); ctx.lineTo(x + 19, y - 1); ctx.stroke();
}

const CLUE_LINES = ['Tree stumps. Someone cut these down.', 'An old hunting net. Who set it?', 'A fence across the animals\u2019 paths...', 'An empty cage, its door bent open.'];

function levelClues() {                          // the further Orion goes, the more he finds
  const L = G.level;
  if (L.clues) return L.clues;
  L.clues = [];
  const l = G.levelIndex;
  if (G.tutorial || G.umbraFight || G.boss && G.boss.king || l < 2) return L.clues;
  const kinds = l < 3 ? [0] : l < 4 ? [0, 1] : l < 5 ? [0, 1, 2] : [0, 1, 2, 3];
  let last = -99, n = 0;
  for (let x = 22; x < L.w - 14; x++) {
    if (x - last < 34) continue;
    let flat = true;
    for (let d = -1; d <= 2; d++) if (!isSolidTile(L.grid[SURFACE][x + d]) || L.grid[SURFACE - 1][x + d] !== ' ' || L.grid[SURFACE - 2][x + d] !== ' ') flat = false;
    if (flat) { L.clues.push({ x: x * T + 8, kind: kinds[n++ % kinds.length] }); last = x; }
  }
  return L.clues;
}

function drawCheckpoints__clues(previous, t) {
  for (const c of levelClues()) {
    const y = SURFACE * T;
    if (c.kind === 0) { drawStump(c.x, y); drawStump(c.x + 20, y); }
    else if (c.kind === 1) drawNet(c.x - 6, y, 32, 12);
    else if (c.kind === 2) drawFence(c.x - 4, y, 5);
    else drawCage(c.x + 6, y);
    Save.clues = Save.clues || {};
    if (!Save.clues[c.kind] && Math.abs(G.player.x - c.x) < 40 && G.banner <= 0) {
      Save.clues[c.kind] = true;
      writeSave();
      floatText(c.x + 6, y - 46, CLUE_LINES[c.kind], '#f4e3bd');
      G.floats[G.floats.length - 1].life = 3;
    }
  }
  previous(t);
}

function villager(x, feet, color) {             // a plain silhouette
  disc(ctx, x, feet - 36, 7, 7, color);
  poly(ctx, [[x - 7, feet - 29], [x + 7, feet - 29], [x + 10, feet - 10], [x - 10, feet - 10]], color);
  ctx.fillStyle = color; ctx.fillRect(x - 7, feet - 10, 5, 10); ctx.fillRect(x + 2, feet - 10, 5, 10);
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
  drawStump(60, 188); drawStump(96, 188); drawNet(128, 188, 54, 16); drawCage(404, 188); drawFence(428, 188, 5);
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
const REPLIES = [null, 'I saw the stumps and the nets. I won\u2019t pretend I didn\u2019t.', 'I\u2019ll protect them. And I\u2019ll make my village help.'];

function updatePlay__parleyReplies(previous, dt) {
  const card = G.phaseCard;
  previous(dt);
  if (card && !G.phaseCard && G.umbraFight) G.reply = { t: 0, text: REPLIES[card.phase] };
  if (G.reply && !G.paused && (G.reply.t += dt) > 3.5) G.reply = null;
}

function drawHUD__parleyReplies(previous) {
  previous();
  if (!G.reply || !G.reply.text || !G.umbraFight || G.ending) return;
  textBox('Orion: ' + G.reply.text, W / 2, 92, 260, 8, '#fff3c4', 'rgba(14,6,28,.85)', '#ffd86b');
}
