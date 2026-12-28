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

/* ---------- keep the pace: lower the resolution, never the game, when frames run long ---------- */
const Pace = { cap: 16, slow: 0, good: 0, last: 0 };
function watchPace(now) {
  const dt = now - Pace.last; Pace.last = now;
  if (dt <= 0 || dt > 250 || document.hidden) return;                 // a hitch or a sleeping tab says nothing
  if (dt > 26) Pace.slow += dt; else Pace.slow = Math.max(0, Pace.slow - dt * 1.5);
  if (Pace.slow < 2500 || SCALE <= 2) return;
  Pace.slow = 0; Pace.cap = SCALE > 4 ? 4 : 2; resize();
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
