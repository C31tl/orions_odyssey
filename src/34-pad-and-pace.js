/* =====================================================================
   PAD AND PACE  -  game controllers, and a picture that eases off by
   itself when a device cannot keep up
   ===================================================================== */
const Pad = { was: {}, seen: false, at: 0 };
/* standard layout: A jump, X ability, Y possess, B back to Orion, Start pause, shoulders for power-ups */
const PAD_BUTTONS = { 0: 'PadA', 1: 'PadB', 2: 'PadX', 3: 'PadY', 4: 'PadL1', 5: 'PadR1', 6: 'PadL2', 7: 'PadR2', 8: 'PadSelect', 9: 'PadStart', 12: 'PadUp', 13: 'PadDown', 14: 'PadLeft', 15: 'PadRight' };
for (const [name, ...codes] of [['left', 'PadLeft'], ['right', 'PadRight'], ['up', 'PadUp'], ['downk', 'PadDown'], ['jump', 'PadA'], ['ok', 'PadA'], ['attack', 'PadX', 'PadR2'], ['possess', 'PadY'], ['release', 'PadB'], ['pause', 'PadStart'], ['item1', 'PadL1'], ['item2', 'PadR1'], ['item3', 'PadL2']]) Keys.map[name].push(...codes);

function padList() {                                       // some pages that embed the game forbid controllers: then there are none
  if (Pad.barred || !navigator.getGamepads) return [];
  try { return navigator.getGamepads() || []; } catch (e) { Pad.barred = true; return []; }
}

function pollPad() {
  const list = padList();
  const pad = [...list].find(p => p && p.connected && p.buttons.length >= 10);
  const now = {};
  if (pad) {
    for (const i in PAD_BUTTONS) if (pad.buttons[i] && pad.buttons[i].pressed) now[PAD_BUTTONS[i]] = true;
    const [x, y] = [pad.axes[0] || 0, pad.axes[1] || 0];
    if (x < -.4) now.PadLeft = true; if (x > .4) now.PadRight = true;
    if (y < -.55) now.PadUp = true; if (y > .55) now.PadDown = true;
  } else if (!Object.keys(Pad.was).length) return;
  const menus = G.screen !== 'play' && G.screen !== 'mini' || G.paused || G.confirmLeave || MINI && MINI.paused;
  for (const code in now) if (!Pad.was[code]) {
    Keys.hit[code] = true; Pad.at = G.time; Pad.seen = true; Sound.unlock();
    if (code === 'PadB' && menus) Keys.hit.Escape = true;      // B always steps back out of a menu
  }
  for (const code of Object.values(PAD_BUTTONS)) { if (now[code]) Keys.down[code] = true; else delete Keys.down[code]; }
  Pad.was = now; Pad.pad = pad;
}

function rumble(strong, ms) {
  const a = Pad.pad && Pad.pad.vibrationActuator;
  if (a && a.playEffect && Save.settings.shake && G.time - Pad.at < 20) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .7 }).catch(() => {});
}

/* ---------- keep the pace: when pictures run late, make them cheaper, never the game slower ----------
   Three steps, the least visible first: a very sharp screen gets its picture at 1920 across; then the painted distance is
   drawn at half size and loses its last veils; only a machine that still cannot keep up gets fewer dots.  Each step is on
   trial: if it does not help, the slowness has another cause (a laptop saving its battery shows 30 a second whatever we do),
   so it is taken back.  And when all has been well for a while, one step is given back. */
const Pace = { cap: 16, lite: false, step: 0, slow: 0, good: 0, last: 0, log: [], trial: 0, before: 0, stay: 0, falls: 0 };
const PACES = [[16, false], [4, false], [4, true], [3, true]];
function setPace(n) { Pace.step = n; Pace.lite = PACES[n][1]; Pace.log = []; Pace.slow = Pace.good = 0; if (Pace.cap !== PACES[n][0]) { Pace.cap = PACES[n][0]; resize(); } }
const middleOf = a => a.slice().sort((p, q) => p - q)[a.length >> 1];
function watchPace(now) {
  const dt = now - Pace.last; Pace.last = now;
  if (dt <= 0 || dt > 120 || document.hidden) return;                 // a hitch or a sleeping tab says nothing
  Pace.log.push(dt); if (Pace.log.length > 90) Pace.log.shift(); if (Pace.stay > 0) Pace.stay -= dt;
  if (Pace.trial > 0) { Pace.trial -= dt; if (Pace.trial > 0 || Pace.log.length < 30) return; if (middleOf(Pace.log) < Pace.before * .88) Pace.tried = 0; else { const n = Pace.step; if (n > 1 || Pace.tried) { setPace(0); Pace.stay = 120000; Pace.tried = 0; } else { Pace.tried = 1; Pace.slow = 2500; } } return; }
  if (dt > 24) { Pace.slow += dt; Pace.good = 0; } else { Pace.slow = Math.max(0, Pace.slow - dt * 1.5); Pace.good += dt; }
  if (Pace.good > 45000 && Pace.step && Pace.falls < 3) { setPace(Pace.step - 1); return; }
  if (Pace.slow < 2500 || Pace.stay > 0 || Pace.step >= PACES.length - 1) return;
  const was = middleOf(Pace.log); let n = Pace.step + 1; if (n === 1 && SCALE <= 4) n = 2; if (n === 3 && SCALE < 4) return;
  if (!Pace.tried) Pace.before = was; Pace.falls++; setPace(n); Pace.trial = 2200;
}

/* The painted distance is some twenty sheets of the whole screen, one over the other, and soft by nature.  It is painted on
   a canvas of its own at a sensible size and laid down once; behind menus thirty times a second is plenty. */
const mainCtx = ctx, Paint = { c: null, g: null, id: '', at: -1 };
function drawBackground__painted(previous, b, camX, camY, t) {
  const q = Pace.lite ? 2 : Math.min(G.screen === 'title' ? 6 : 4, SCALE), calm = G.screen !== 'play' && G.screen !== 'mini' && !G.cine;
  if (ctx !== mainCtx || ctx.globalAlpha !== 1 || q === SCALE && !calm) { ctx.save(); ctx.imageSmoothingEnabled = true; previous(b, camX, camY, t); ctx.restore(); return; }
  const w = Math.round(VW * q), h = Math.round(VH * q); if (!Paint.c || Paint.c.width !== w || Paint.c.height !== h) { Paint.c = newCanvas(w, h); Paint.g = Paint.c.getContext('2d'); Paint.id = ''; }
  const m = ctx.getTransform(), k = q / SCALE, id = [G.screen, b.key, b.light ? b.light.id : 0, camY, m.a, m.b, m.e, m.f, m.d].join(), gone = t - Paint.at;
  if (!(calm && id === Paint.id && gone >= 0 && gone < .03)) {
    const g = Paint.g, was = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
    ctx = g; try { previous(b, camX, camY, t); } finally { ctx = was; } Paint.id = id; Paint.at = t;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(Paint.c, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
}

function loop__pace(previous, now) { pollPad(); watchPace(now); previous(now); }

/* ---------- even motion ----------
   The world moves in steps of a sixtieth of a second; screens do not all keep that beat.  On a 60 Hz screen every
   picture gets exactly one step, whatever the timer says by a hair more or less.  On any other screen the picture is
   drawn between the last two steps, so nothing stands still for one picture and jumps in the next. */
const Beat = { log: [], even: true, at: 0 };
function evenTime(dt) {
  if (dt > .002 && dt < .045) { Beat.log[Beat.at++ % 40] = dt; if (Beat.at % 10 === 0 && Beat.log.length > 19) { const m = Beat.log.slice().sort((a, b) => a - b)[Beat.log.length >> 1]; Beat.even = Math.abs(m - STEP) < (Beat.even ? .0011 : .0007); } }
  return Beat.even;
}
const thingsThatMove = () => [G.cam, G.player, G.boss, ...G.enemies, ...G.movers, ...G.shots, ...(G.herd || [])];
function rememberPlaces() { if (G.screen !== 'play' || !G.player) return; for (const o of thingsThatMove()) if (o) { o.wasX = o.x; o.wasY = o.y; } }
function between(k, draw) {
  if (G.screen !== 'play' || G.paused || !G.player || G.cine) return draw(); const kept = [];
  for (const o of thingsThatMove()) if (o && o.wasX !== undefined && (o.wasX !== o.x || o.wasY !== o.y) && Math.abs(o.x - o.wasX) < 26 && Math.abs(o.y - o.wasY) < 26) { kept.push([o, o.x, o.y, o.x = lerp(o.wasX, o.x, k), o.y = lerp(o.wasY, o.y, k)]); }
  try { draw(); } finally { for (const [o, x, y, lx, ly] of kept) { if (o.x === lx) o.x = x; if (o.y === ly) o.y = y; } }
}
