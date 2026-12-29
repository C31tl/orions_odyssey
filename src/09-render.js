/* ---------- scenery ---------- */
function drawBackground(b, camX, camY, t) {
  const w = W, h = H, pad = VH - BASE_H;
  ctx.save();
  ctx.translate(-OX, -OY);
  ctx.fillStyle = b.sky[0];
  ctx.fillRect(0, 0, VW, pad + 1);
  ctx.translate(0, pad);   // scenery stays anchored to the bottom of the screen
  W = VW; H = BASE_H;
  paintBackground(b, camX, camY, t, pad);
  W = w; H = h;
  ctx.restore();
}

function drawAmbient(b, t, subtle = false) {
  const w = W, h = H;
  ctx.save();
  ctx.translate(-OX, -OY);
  W = VW; H = VH;
  paintAmbient(b, t, subtle);
  W = w; H = h;
  ctx.restore();
}

const drift = (v, by) => ((v + by) % 1 + 1) % 1;
function paintAmbient(b, t, subtle) {
  const live = G.screen === 'play' && G.cam, cx = live ? G.cam.x * .9 : 0, cy = live ? G.cam.y * .9 : 0;       // they hang in the air you walk through, not on the glass
  const kind = b.particle;
  // Gameplay ambience stays restrained so it does not compete with hazards,
  // enemies, or ability effects. Title/results screens retain the richer pass.
  const count = kind === 'petal' ? (subtle ? 0 : 8) : subtle ? 8 : 28;
  for (let i = 0; i < count; i++) {
    const sx = drift(hash2(i, 41), -cx / W), sy = drift(hash2(i, 42), -cy / H), sp = 0.5 + hash2(i, 43);
    let x, y;
    if (kind === 'snow') {
      x = (sx * W + Math.sin(t + i) * (subtle ? 7 : 14) + W) % W;
      y = (sy * H + t * (subtle ? 17 : 34) * sp) % H;
      ctx.fillStyle = subtle ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.85)';
      ctx.fillRect(x, y, subtle ? 1 : 2, subtle ? 1 : 2);
    } else if (kind === 'petal') {
      x = ((sx * W + t * (subtle ? 12 : 26) * sp) % W);
      y = (sy * H + t * (subtle ? 7 : 16) * sp + Math.sin(t * 2 + i) * (subtle ? 4 : 9)) % H;
      ctx.fillStyle = subtle ? (i % 2 ? 'rgba(255,170,205,.28)' : 'rgba(255,240,130,.28)') : (i % 2 ? 'rgba(255,170,205,.85)' : 'rgba(255,240,130,.85)');
      ctx.fillRect(x, y, subtle ? 1.5 : 3, subtle ? 1 : 2);
    } else if (kind === 'firefly') {
      x = (sx * W + Math.sin(t * sp + i) * (subtle ? 14 : 30) + W) % W;
      y = sy * H + Math.cos(t * sp * 0.8 + i * 2) * (subtle ? 10 : 22);
      const glow = subtle ? 0.12 + 0.16 * Math.abs(Math.sin(t * 2 + i)) : 0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i));
      ctx.fillStyle = 'rgba(230,255,120,' + glow + ')';
      ctx.fillRect(x, y, subtle ? 1.5 : 2.5, subtle ? 1.5 : 2.5);
    } else {
      x = W - ((sx * W + t * (kind === 'sand' ? (subtle ? 42 : 120) : (subtle ? 16 : 45)) * sp) % W);
      y = sy * H + Math.sin(t + i) * (subtle ? 4 : 8);
      ctx.fillStyle = subtle ? 'rgba(255,230,170,.2)' : 'rgba(255,230,170,.55)';
      ctx.fillRect(x, y, subtle ? 2 : (kind === 'sand' ? 5 : 2), subtle ? 1 : 1.5);
    }
  }
}

/* ---------- tiles ---------- */
/* ---------- terrain and fixtures with some depth to them ---------- */
function shadeGround(L, tx, ty, x, y, r, b) {
  const solid = (i, j) => i < 0 || i >= L.w || j >= ROWS || (j >= 0 && isSolidTile(L.grid[j][i]));
  let depth = 0;
  while (depth < 5 && solid(tx, ty - depth - 1)) depth++;
  if (depth > 1) { ctx.fillStyle = 'rgba(20,8,24,' + (depth - 1) * .06 + ')'; ctx.fillRect(x, y, T, T); }
  if (depth > 0) buried(tx, ty, x, y, depth, b);
  if (r > .86) disc(ctx, x + 5 + r * 5, y + 10, 3.2, 2.2, 'rgba(255,240,215,.16)');                 // buried pebble
  if (r < .1) { ctx.fillStyle = 'rgba(30,12,8,.25)'; ctx.fillRect(x + 2, y + 9, 9, 1); ctx.fillRect(x + 10, y + 10, 4, 1); }   // seam
  if (!solid(tx - 1, ty)) { ctx.fillStyle = 'rgba(255,240,215,.22)'; ctx.fillRect(x, y, 2, T); ctx.fillStyle = 'rgba(255,240,215,.08)'; ctx.fillRect(x + 2, y, 3, T); }
  if (!solid(tx + 1, ty)) { ctx.fillStyle = 'rgba(20,8,24,.3)'; ctx.fillRect(x + 13, y, 3, T); ctx.fillStyle = 'rgba(20,8,24,.14)'; ctx.fillRect(x + 9, y, 4, T); }
  if (!solid(tx, ty + 1)) { ctx.fillStyle = 'rgba(20,8,24,.32)'; ctx.fillRect(x, y + 13, T, 3); }
}

function drawGate(x, y, tx, ty, b) {                  // a door built by whoever lives here, keyed to the red crystal
  const left = tileAt(tx - 1, ty) !== 'D', right = tileAt(tx + 1, ty) !== 'D', top = tileAt(tx, ty - 1) !== 'D', foot = tileAt(tx, ty + 1) !== 'D', k = b.key;
  const box = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); };
  if (k === 'ice') {                                     // a slab of clear ice under a lip of snow
    box(0, 0, T, T, '#8ccaea'); box(0, 0, 6, T, '#b4e2f6'); box(11, 0, 5, T, '#6fb2da');
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 3, y + 13); ctx.lineTo(x + 9, y + 4); ctx.moveTo(x + 7, y + 14); ctx.lineTo(x + 11, y + 8); ctx.stroke();
    if (top) for (let i = 0; i < 3; i++) disc(ctx, x + 3 + i * 5, y + 1, 4, 3.4, '#ffffff');
    if (foot) box(0, 13, T, 3, '#f4fbff');
  } else if (k === 'desert') {                           // a carved sandstone slab
    box(0, 0, T, T, '#cf9f60'); box(0, 0, T, 2, '#e8c488'); box(0, 14, T, 2, '#a87840');
    if (left) box(3, 0, 1.5, T, '#a87840'); if (right) box(11.5, 0, 1.5, T, '#a87840');
    ctx.fillStyle = '#8d6030'; const g = (tx + ty) % 3, gx = x + (left ? 9 : 6), gy = y + 8;
    if (g === 0) { disc(ctx, gx, gy, 3.6, 2.4, '#8d6030'); disc(ctx, gx, gy, 1.3, 1.3, '#f2d8a0'); } else if (g === 1) { ctx.fillRect(gx - 3, gy - 3, 6, 1.6); ctx.fillRect(gx - 1, gy - 3, 2, 7); } else poly(ctx, [[gx - 4, gy + 3], [gx, gy - 4], [gx + 4, gy + 3]], '#8d6030');
    if (top) box(0, 0, T, 4, '#e0b04a');
  } else if (k === 'forest') {                           // living roots knotted shut
    box(0, 0, T, T, '#2a1c12');
    for (const [o, w, c] of [[0, 5, '#4e3420'], [-1.2, 2.2, '#86603a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'butt'; for (let i = 0; i < 3; i++) { const q = (i + tx) % 2 ? 4 : -4; ctx.beginPath(); ctx.moveTo(x + 3 + i * 5 + o, y - .5); ctx.quadraticCurveTo(x + 3 + i * 5 + q + o, y + 8, x + 3 + i * 5 + o, y + 16.5); ctx.stroke(); } }
    if (top || foot) for (let i = 0; i < 4; i++) disc(ctx, x + 2 + i * 4, y + (top ? 1 : 15), 3, 2.2, i % 2 ? '#3c8a4a' : '#5cae58');
    if ((tx + ty) % 2) { disc(ctx, x + 5, y + 9, 2.6, 1.5, '#5cae58', .6); disc(ctx, x + 11, y + 5, 2.4, 1.4, '#3c8a4a', -.6); }
  } else {                                               // planks in the meadow, lashed poles on the plains
    const [d, m, l] = k === 'savanna' ? ['#6e4720', '#b07f42', '#d9ac68'] : ['#5b3a1e', '#96663a', '#c08e58'];
    box(0, 0, T, T, d);
    for (const dx of [0, 5.5, 11]) { box(dx, 0, 4.8, T, m); box(dx, 0, 1.5, T, l); if (hash2(tx * 3 + dx, ty) > .5) box(dx + 2.4, 4 + hash2(ty, dx) * 6, 1.2, 4, d); }
    if (k === 'savanna') { for (const dy of [3, 11]) { box(0, dy, T, 3, '#e6d3a0'); box(0, dy + 2, T, 1, '#a88f58'); ctx.strokeStyle = '#a88f58'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 16; i += 4) { ctx.moveTo(x + i, y + dy); ctx.lineTo(x + i + 2, y + dy + 3); } ctx.stroke(); } }
    else {
      if (top || foot) { box(0, top ? 3 : 9, T, 4, '#7a5230'); box(0, top ? 3 : 9, T, 1.2, '#b58350'); for (const dx of [3, 12]) disc(ctx, x + dx, y + (top ? 5 : 11), 1.1, 1.1, '#4a2e16'); }
      if (top) for (let i = 0; i < 5; i++) disc(ctx, x + i * 4, y + 1, 3, 2.4, i % 2 ? '#3f8f3a' : '#63bb4c');
      if (left) for (let i = 0; i < 3; i++) disc(ctx, x + 1 + Math.sin(ty * 2 + i) * 1.4, y + 2 + i * 5.5, 2.5, 1.7, i % 2 ? '#3f8f3a' : '#63bb4c', .6);
    }
  }
  if (left) box(0, 0, 1, T, 'rgba(20,8,20,.4)'); if (right) box(15, 0, 1, T, 'rgba(20,8,20,.45)');
  if (!top && !foot && (right || left && right)) {       // the crystal says which switch it answers to
    const cx = left ? x + 8 : x, g = .6 + Math.sin(G.time * 3) * .25; softGlow(cx, y + 8, 11, '#ff4a5e', g * .5);
    disc(ctx, cx, y + 8, 6, 6, 'rgba(30,12,20,.75)'); poly(ctx, [[cx, y + 3], [cx + 4, y + 8], [cx, y + 13], [cx - 4, y + 8]], '#d92f4a'); poly(ctx, [[cx, y + 3], [cx - 4, y + 8], [cx, y + 8]], '#ff8292');
  }
}

/* Juniper is the one lynx with a collar and a little bell */
function drawJuniper(x, y, scale, flip, t, mode, moving) {
  drawAnimal('lynx', x, y, scale, flip, t, mode, moving);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(flip ? -scale : scale, scale);
  const cell = (c, r, color, w, h) => { ctx.fillStyle = color; ctx.fillRect(c - 8, r - 16, w || 1, h || 1); };
  wornCollar(cell);
  ctx.restore();
}

function drawTiles(t) {
  const home = G.biome, L = G.level;
  const c0 = Math.max(0, Math.floor(G.cam.x / T) - 1);
  const c1 = Math.min(L.w - 1, c0 + Math.ceil(W / T) + 3);
  drawEarth();
  for (let tx = c0; tx <= c1; tx++) {
    const b = L.places && L.places.length ? groundLook(tx) : home;
    for (let ty = 0; ty < ROWS; ty++) {
      const rawCh = L.grid[ty][tx];
      // Once a column contains quicksand, render any mapped solid terrain
      // beneath it as more sand too, so the shaft has no visible ground cap.
      const ch = (b.key === 'desert' && isBottomlessSandShaft(tx, ty) && isSolidTile(rawCh)) ? 'q' : rawCh;
      if (ch === ' ') continue;
      const x = tx * T, y = ty * T;
      const r = hash2(tx, ty);
      if ('uTn<>12'.includes(ch)) { drawFeatureTile(ch, tx, ty, t); continue; }
      switch (ch) {
        case '#': {
          if (isCrate(tx, ty)) break;                      // a wooden crate, not a lump of turf
          if (ty > 0 && L.grid[ty - 1][tx] !== '^' && !isSolidTile(L.grid[ty - 1][tx])) {      // the land itself is in 80-earth.js; this is what sways on it
            if (!b.bare && (b.key === 'grass' || b.key === 'forest')) {
              const sw = Math.sin(t * 2 + tx) * 1.2; ctx.fillStyle = b.top;
              if (r > .3) { ctx.fillRect(x + 3 + sw, y - 4, 1.6, 4); ctx.fillRect(x + 10 + sw, y - 6, 1.6, 6); } ctx.fillStyle = b.topDark; ctx.fillRect(x + 6 + sw * .7, y - 3, 1.4, 3);
              if (r > 0.8 && blooms(L, tx)) {
                ctx.fillStyle = '#2f7a28';
                ctx.fillRect(x + 7, y - 7, 1.5, 7);
                const petal = r > 0.93 ? '#ff7d9c' : r > 0.86 ? '#ffe45c' : '#f6f2ff';      // petals round a heart, not a block
                ctx.fillStyle = petal; ctx.fillRect(x + 4 + sw, y - 11, 8, 3); ctx.fillRect(x + 6.5 + sw, y - 13.5, 3, 8);
                ctx.fillStyle = r > 0.86 && r <= 0.93 ? '#e08a2c' : '#ffcf4d'; ctx.fillRect(x + 6.5 + sw, y - 11, 3, 3);
              }
            }
          }
          break;
        }
        case 'i': drawIceBlock(x, y, tx, ty); break;
        case 'B': drawCracked(x, y, tx, ty, b); break;
        case 'D': drawGate(x, y, tx, ty, b); break;
        case 'S': drawSwitch(x, y, t, b); break;
        case '=': drawDeck(x, y, tx, ty, b); break;
        case '%': {
          const s = G.tileState[tileKey(tx, ty)];
          if (s && s.t >= 0.55) {
            ctx.globalAlpha = .3; ctx.fillStyle = stuff().rock[1]; for (let i = 0; i < 4; i++) ctx.fillRect(x + 2 + hash2(tx, i) * 12, y + 2 + hash2(i, tx) * 7, 2, 2); ctx.globalAlpha = 1;
          } else {
            drawCrumble(x + (s ? Math.sin(s.t * 70) * 1.2 : 0), y, tx, ty);
          }
          break;
        }
        case 'm': {
          drawMirageTile(x, y, tx, ty, t);
          break;
        }
        case '^':
          drawThorns(b.key, x, y + T, 11, tx, b);
          break;
        case '~': {
          const top = ty === 0 || L.grid[ty - 1][tx] === ' ';
          let deep = 0; while (deep < 9 && ty - deep > 0 && L.grid[ty - deep - 1][tx] !== ' ') deep++;
          ctx.fillStyle = 'rgba(' + Math.round(70 - deep * 5) + ',' + Math.round(162 - deep * 11) + ',' + Math.round(230 - deep * 10) + ',' + Math.min(.94, .68 + deep * .06) + ')';      // the hills behind fade out as it deepens
          const wv = top ? Math.sin(t * 2.5 + tx * 0.9) * 2 + 2 : 0;
          ctx.fillRect(x, y + wv, T, T - wv);
          if (top) {
            ctx.fillStyle = 'rgba(230,250,255,.8)';
            ctx.fillRect(x, y + wv, T, 2);
          } else if (r > 0.75) {
            ctx.fillStyle = 'rgba(230,250,255,.6)';
            ctx.fillRect(x + 6, y + (16 - (t * 12 + r * 40) % 16), 2, 2);
          }
          break;
        }
        case 'q':
          drawQuicksand(tx, ty, x, y, t);
          break;
        case 'v': drawVine(x, y, tx, ty, t, b); break;
        case 'j':
          drawBouncer(b.key, x, y, t, tx);
          break;
        case 'f': {
          drawCampfire(x + 8, y + 16, t, tx);
          break;
        }
      }
    }
  }
}

/* a flower needs a place of its own: not underground, not on a mushroom, a den, a lantern or anything else that stands there */
function blooms(L, tx) {
  if (!L.noBloom) {
    const s = L.noBloom = new Set(), out = (x, r) => { for (let k = Math.floor((x - r) / T); k <= Math.floor((x + r) / T); k++) s.add(k); };
    for (const q of G.shrines || []) out(q.x + 8, 24); for (const q of G.checkpoints || []) out(q.x, 14); if (G.portal) out(G.portal.x + 16, 26); for (const q of SIG.parts || []) for (const o of q.o) out(o.x, 16); for (const c of L.clues || []) out(c.x + 8, 22);
    for (let x = 0; x < L.w; x++) for (let y = 0; y < ROWS; y++) if (L.grid[y][x] === 'j' || L.grid[y][x] === 'f' || L.grid[y][x] === 'S') out(x * T + 8, 12);
  }
  if (L.noBloom.has(tx) || G.biome.cave || TW.kind === 'dark') return false; const p = placeAt(tx * T + 8); return !(p && !PLACES[p.kind].sky);
}

function drawPlay() {
  const b = G.biome, t = G.time;
  // keep the camera inside the stage if the screen was rotated while paused
  const Z = zoomNow(), fullW = W, fullH = H;
  G.cam.x = clamp(G.cam.x, 0, Math.max(0, G.level.w * T - VW / Z));
  G.cam.y = clamp(G.cam.y, 0, ROWS * T - VH / Z);
  pixelText = []; backdropHeld = false;
  const [viewX, viewY] = viewAt();
  drawBackground(b, viewX, viewY, t);                    // in step with the ground, which moves by whole pixels
  drawHaze(b);
  ctx.save(); ctx.scale(Z, Z); W = VW / Z; H = VH / Z;
  ctx.save();
  let ox = -viewX, oy = -viewY;
  if (G.shake > 0 && !G.paused) {
    const q = Math.min(G.shake, 12) * .36; ox += Math.round(Math.sin(G.time * 71) * q); oy += Math.round(Math.sin(G.time * 83 + 1) * q);
  }
  ctx.translate(ox, oy);
  drawTiles(t);
  drawOpenSky(t);
  if (G.tutorial) {
    for (const s of TUTORIAL_SIGNS) {
      const x = s.x * T, y = 20 * T;
      ctx.fillStyle = '#7b4f1f';
      ctx.fillRect(x + 6, y - 22, 4, 22);
      ctx.fillStyle = '#d9a35b';
      ctx.fillRect(x - 2, y - 34, 20, 15);
      text('!', x + 8, y - 32, 11, '#5b3416', 'center', false);
    }
  }
  if (G.portal) drawPortal(G.portal, t);
  drawCheckpoints(t);
  drawMechanisms(t);
  for (const s of G.shrines) s.draw();
  for (const m of G.movers) m.draw();
  drawShadows();
  for (const it of G.items) {
    if (underCover(it)) continue;
    const bob = Math.sin(it.t * 3) * 2;
    if (it.kind === 'coin') drawCoin(it.x, it.y + bob, it.t);
    else if (it.kind === 'heart') drawHeart(it.x - 4, it.y - 4 + bob, true);
    else if (it.kind === 'mask') drawMaskItem(it.x, it.y + bob, it.t);
    else drawRelic(it.x, it.y + bob, it.t);
  }
  for (const e of G.enemies) if (!e.dead && Math.abs(e.x - G.cam.x - W / 2) < W) e.draw();
  if (G.boss) G.boss.draw();
  if (!G.ending || !G.player.hidden) G.player.draw();
  drawWaterFront(t);
  for (const s of G.shots) s.draw();
  drawEffects();
  drawMoonFx();
  drawSandLip();

  /* possess prompt */
  const p = G.player;
  if (!hushed) for (const e of G.enemies) {
    if (e.state === 'dazed' && Math.hypot(e.x + 7 - p.x - p.w / 2, e.y + 7 - p.y - p.h / 2) < 46) {
      panel(e.x - 1, e.y - 32, 17, 15, '#2b1b4a');
      if (DeviceInfo.mobile) drawStar(e.x + 7.5, e.y - 25, 5, 0, '#fff59a');
      else text('E', e.x + 7.5, e.y - 30, 10, '#fff59a', 'center');
    }
  }
  ctx.restore();
  ctx.restore(); W = fullW; H = fullH;

  drawAmbient(b, t, true);
  if (G.storm > 0) {
    ctx.fillStyle = 'rgba(214,160,80,' + Math.min(0.38, G.storm * 0.3) + ')';
    fillScreen();
    ctx.fillStyle = 'rgba(255,230,170,.22)';
    for (let i = 0; i < 12; i++) ctx.fillRect(W - (hash2(i, 5) * W + t * 190) % W, hash2(i, 6) * H, 7, 1);
  }
  if (G.stampedeWarn > 0) drawHerdWarning(t);
  if (b.key === 'ice' && G.cold > 0.55 && !G.boss) {
    ctx.fillStyle = 'rgba(190,230,255,' + (G.cold - 0.55) * 0.6 + ')';
    fillScreen();
  }
  if (G.cine) { if (pixelText) pixelText = []; drawScene();      // words belonging to the level stay in the level
    if (pixelText) pixelate(); }
  else if (arenaShot()) drawArenaShot();
  else drawHUD();
  if (G.paused) drawPause();
  else if (G.confirmLeave) drawConfirmLeave();
}

/* Top-right HUD buttons. Larger on touchscreens so a thumb can hit them. */
const POWER_UPS = ['speed', 'shield', 'star'];

function pauseRect() {
  return DeviceInfo.mobile ? { x: W - 40, y: 4, w: 36, h: 24 } : { x: W - 28, y: 4, w: 24, h: 20 };
}

/* only power-ups you actually have are on screen, packed to the right */
function powerHeld(k) {
  const p = G.player;
  return Save.items[k] > 0 || (!!p && (k === 'speed' ? p.speedTime > 0 : k === 'star' ? p.starTime > 0 : p.shield));
}
function powerUpRect(i) {
  const at = powerSlots().indexOf(POWER_UPS[i]);
  if (at < 0) return { x: -99, y: -99, w: 0, h: 0 };
  const m = DeviceInfo.mobile, w = m ? 36 : 32;
  return { x: W - 4 - (powerSlots().length - at) * (w + 3) + 3, y: m ? 31 : 27, w, h: m ? 36 : 41 };
}
const POWER_NAMES = { speed: 'SPEED', shield: 'SHIELD', star: 'COMET' };

function inRect(pt, r) {
  return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
}

/* what each animal's Z actually does */
const Z_EFFECT = {
  stag: 'a spirit herd tramples ahead', rhino: 'press again to stop', panther: 'strike the nearest foe from behind', snowleopard: 'freezes foes, grows an ice bridge', crocodile: 'grab foes, spin, throw them',
  rabbit: 'tap: back kick, hold: short burrow', bird: 'dazes everyone in earshot', squirrel: 'bounces off walls and floors',
  lynx: 'hide first for triple damage', cheetah: 'dash to top speed, even mid-air', lion: 'dazes foes; again: they charge the next',
  elephant: 'breaks cracked stone', giraffe: 'tap to swing, hold to reach ledges', wolf: 'hit one foe, the pack takes two more',
  owl: 'dazes foes, wakes moon bridges', bear: 'third swipe in a row shakes the ground', monkey: 'comes back, catch it to throw again',
  gorilla: 'punches foes into each other', hawk: 'bursts forward, claws out', penguin: 'bowl foes over to keep sliding',
  seal: 'floats foes up, bounce on them', polarbear: 'grows as it rolls, scoops up foes', albatross: 'hurls foes away, lifts you in the air', armadillo: 'press again to uncurl', camel: 'three shots at once',
  scorpion: 'goes through a whole line of foes', snake: 'strikes through a row of foes', fox: 'leaps, and leaves a decoy',
  hedgehog: 'rolls, then flings quills', bat: 'dazes foes ahead, breaks crystals', hyena: 'hops from foe to foe'
};

/* what an animal can do besides its Z, shown under it. Animals with nothing extra get no second line. */
const TRAITS = {
  stag: ['Jump onto the herd to ride it over gaps'], rhino: ['Tramples thorns   Every landing is a ground pound'], panther: ['A hit lets it step again, even in the air', 'Push into a wall to cling   [\u2191] Climb'], snowleopard: ['Very high jump', 'Immune to cold, never slips'], crocodile: ['In water the roll is a torpedo', 'Swims, walks on quicksand'],
  rabbit: ['High hops'], bird: ['[SPACE] in air: flap twice', '[Z] in air: dive, then [SPACE] to swoop up'], lynx: ['Very high jump', 'Stand still to hide'], squirrel: ['[SPACE] hold in air: float'], cheetah: ['At top speed: runs on water and quicksand'],
  elephant: ['Every landing is a ground pound', 'Jump on a tired boss: triple damage'], gorilla: ['[Z] in air: ground pound'], bear: ['Breaks stone, bats shots back'], penguin: ['Slides under low gaps'], seal: ['[\u2193] Dive   [SPACE] hold: leap out of water'],
  wolf: ['Keep running to speed up'], fox: ['Low, long leaps', 'Foes go for the decoy'], owl: ['[SPACE] hold in air: fly', '[Z] in air: talon drop, [SPACE] to swoop up'], monkey: ['Push into a wall to cling   [\u2191] Climb', 'Arms tire: land to rest them'],
  hawk: ['[SPACE] in air: 6 flaps, hold to glide', '[Z] in air: dive, then [SPACE] to swoop up'],
  bat: ['[SPACE] in air: 4 flaps, hold to glide', '[Z] in air: sonic beam straight down', 'Fits narrow gaps'],
  albatross: ['[SPACE] in air: 3 flaps, hold to soar', 'Immune to cold, slow on land'], armadillo: ['Rebounds off walls, fits low gaps', 'Sends shots back'],
  polarbear: ['Immune to cold, never slips'], camel: ['Walks on quicksand'],
  snake: ['Fits narrow gaps'], hedgehog: ['Fits narrow gaps']
};
const traitsNow = p => ANIMALS[p.form].flaps && inOpenSky(p) ? ['Open sky: ' + SKY_FLAPS + ' flaps. Rings refill them'] : TRAITS[p.form] || [];
const touchWords = l => l.replace('[Z] in air', 'Same button in air').replace(/\[SPACE\]/g, 'Jump').replace('[Z]', 'ability').replace('[\u2191]', 'Up:').replace('[\u2193]', 'Down:');

/* the Golden Sheep has every ability, so its card lists every control, all the time */
const SHEEP_CARD = [
  '[Z] Golden headbutt: breaks cracked stone',
  '[SPACE] 3 extra jumps in air, hold to glide',
  '[\u2191] Climb walls   [\u2193] Tuck under low gaps, dive',
  'No cold. Fleece shield regrows (not in bosses)'
];

/* bottom-left card on keyboard: an animal shows what its Z does, all the time, and nothing that
   every animal shares. Orion keeps a fuller card for the first seconds. */
const zLine = form => isBird(form) ? '[Z] on land: ' + ANIMALS[form].z.split(' (')[0] + ', ' + Z_EFFECT[form] : form === 'giraffe' ? '[Z] Tap: neck swing. Hold: reach ledges' : form === 'rabbit' ? '[Z] Tap: back kick. Hold: short burrow, then a rest' : '[Z] ' + ANIMALS[form].z.split(' (')[0] + ': ' + Z_EFFECT[form];

/* the animal card keeps its own plain gold frame */
function cardPanel(x, y, w, h, fill, border) {
  ctx.fillStyle = border || '#f5d67b';
  ctx.fillRect(x + 2, y, w - 4, h);
  ctx.fillRect(x, y + 2, w, h - 4);
  ctx.fillStyle = fill || 'rgba(20,16,40,.92)';
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
}

function controlsCard(p, t) {
  if (p.form) {
    const sheep = p.form === 'goldsheep', lines = [ANIMALS[p.form].name, ...(sheep ? SHEEP_CARD : [zLine(p.form), ...traitsNow(p)])];
    const w = Math.ceil(Math.max(...lines.map(l => wide(l, 7)))) + 38;
    const h = 9 + lines.length * 9, y = H - 4 - h;
    cardPanel(4, y, w, h, 'rgba(20,16,40,.6)');
    drawAnimal(p.form, 16, H - 7, .8, false, t, 'orion', false);
    lines.forEach((l, i) => text(l, 31, y + 5 + i * 9, 7, !i ? (sheep ? '#ffd23f' : '#3df5ff') : i === 1 || sheep ? '#cfeff5' : '#9dff8a'));
    return;
  }
  const key = 'orion:' + G.biomeIndex + '.' + G.levelIndex + '.' + G.stageIndex;
  if (p.cardKey !== key) { p.cardKey = key; p.cardAt = G.time; }
  if (!(G.tutorial || G.time - p.cardAt < 4)) {    // a small chip leaves the ground in view
    const w = Math.ceil(wide('Orion  [E] Possess', 7)) + 31;
    cardPanel(4, H - 22, w, 18, 'rgba(20,16,40,.6)');
    drawSprite(orionSprites.idle, 15, H - 6, .6, false);
    text('Orion  [E] Possess', 27, H - 17, 7, '#ffcf4d');
    return;
  }
  const line = '[\u2190][\u2192] Move  [SPACE] Jump  [E] Possess';
  const w = Math.ceil(wide(line, 7)) + 41;
  cardPanel(4, H - 30, w, 26, 'rgba(20,16,40,.6)');
  drawSprite(orionSprites.idle, 18, H - 6, .8, false);
  text('Orion', 33, H - 26, 8, '#ffcf4d');
  text(line, 33, H - 15, 7, '#e8e0f5');
}

function drawHUD() {
  if (pixelText) pixelate();                       // the level is finished; the HUD sits on top
  const p = G.player, t = G.time;
  panel(4, 4, Math.ceil(Math.max(14 + maxHealth() * 11, 79 + wide(String(Save.coins), 10))), 40, 'rgba(20,16,40,.72)');
  for (let i = 0; i < maxHealth(); i++) drawHeart(11 + i * 11, 11, i < p.hp);
  drawSprite(orionSprites.idle, 17, 43, 0.75, false);
  text(G.tutorial ? '\u221e' : 'x ' + G.lives, 27, 26, 10, '#fff');
  drawCoin(66, 31, 0);
  const more = coinHop(); text(String(Save.coins), 75, 26 - more * 2, 10 + more * 2, more > .05 ? '#fff6b0' : '#ffd23f');

  panel(W / 2 - 66, 4, 132, 22, 'rgba(20,16,40,.72)');
  if (G.tutorial) text('TUTORIAL', W / 2, 10, 10, '#fff', 'center');
  else if (G.umbraFight) text('FINAL BATTLE', W / 2, 10, 10, '#e58bff', 'center');
  else if (G.tester) text('Practice room', W / 2, 10, 10, '#fff', 'center');
  else {                                                   // name and stars sit in the middle together
    const name = G.biome.name + ' ' + (G.levelIndex + 1) + '-' + (G.stageIndex + 1), nw = wide(name, 9), left = W / 2 - (nw + 8 + 43.7) / 2;
    text(name, left, 10, 9, '#fff');
    relicRow(left + nw + 8 + 4.6, 15, 4.6, 10, G.starMask | (Save.stars[G.biomeIndex][G.levelIndex] || 0), G.task && G.task.won || taskDone(G.biomeIndex, G.levelIndex), true);
  }

  /* pause button */
  const pr = pauseRect(), pcx = pr.x + pr.w / 2;
  panel(pr.x, pr.y, pr.w, pr.h, 'rgba(20,16,40,.72)');
  ctx.fillStyle = '#fff';
  ctx.fillRect(pcx - 4, pr.y + pr.h / 2 - 5, 3, 10);
  ctx.fillRect(pcx + 2, pr.y + pr.h / 2 - 5, 3, 10);

  /* consumables: name, count and key; the bar drains while one is running */
  POWER_UPS.forEach((k, i) => {
    if (!powerSlots().includes(k)) return;
    const r = powerUpRect(i), cx = r.x + r.w / 2, n = Save.items[k], m = DeviceInfo.mobile;
    const left = k === 'speed' ? p.speedTime / 10 : k === 'star' ? p.starTime / 8 : p.shield ? 1 : 0, on = left > 0, spent = !n && !on;
    panel(r.x, r.y, r.w, r.h, on ? 'rgba(30,70,60,.88)' : 'rgba(20,16,40,.78)', on ? '#7dffb0' : spent ? '#6a6480' : '#f5d67b');
    if (spent) ctx.globalAlpha = .4;
    drawItemIcon(k, cx - 3, r.y + 12);
    if (n || !on) text('\u00d7' + n, r.x + r.w - 3, r.y + 3, 8, '#fff', 'right');
    if (on) {                                              // running: seconds left, over a bar that empties
      const secs = powerSecs(p, k), col = powerColor(secs);
      text(secs === null ? 'ON' : secs > 99 ? '\u221e' : Math.ceil(secs) + 's', cx, r.y + 20, 11, col, 'center');
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(r.x + 3, r.y + r.h - 8, r.w - 6, 5);
      ctx.fillStyle = secs === null || secs > 3 ? POWER_TINT[k] : col; ctx.fillRect(r.x + 3, r.y + r.h - 8, (r.w - 6) * Math.min(1, left), 5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(r.x + 3, r.y + r.h - 8, (r.w - 6) * Math.min(1, left), 1.4);
    } else {
      text(POWER_NAMES[k], cx, r.y + 22, 6, '#f5d67b', 'center');
      if (!m) text('[' + (i + 1) + ']', cx, r.y + 30, 6, '#9ff6ff', 'center');
    }
    ctx.globalAlpha = 1;
  });

  /* form card (moved up on touchscreens, where thumbs cover the bottom) */
  if (DeviceInfo.mobile) {
    if (p.form) {
      const lines = p.form === 'goldsheep'
        ? ['Ability button: headbutt cracked stone', 'Jump: 3 extra in air, hold to glide', 'Up: climb. Down: tuck under gaps, dive', 'No cold. Fleece shield (not in bosses)']
        : [Z_EFFECT[p.form], ...traitsNow(p).map(touchWords)];
      const w = Math.ceil(Math.max(wide(ANIMALS[p.form].name + ': ' + ANIMALS[p.form].z.split(' (')[0], 8), ...lines.map(l => wide(l, 7)))) + 46;
      cardPanel(4, 68, w, 21 + lines.length * 9, 'rgba(20,16,40,.72)');
      drawAnimal(p.form, 22, 94, p.form === 'owl' ? 1.35 : 1.4, false, t, 'orion', p.form !== 'owl');
      text(ANIMALS[p.form].name + ': ' + ANIMALS[p.form].z.split(' (')[0], 42, 72, 8, '#3df5ff');
      lines.forEach((l, i) => text(l, 42, 85 + i * 9, 7, '#cfeff5'));
    } else {
      cardPanel(4, 68, Math.ceil(wide('Daze, then Possess', 7)) + 46, 30, 'rgba(20,16,40,.72)');
      drawSprite(orionSprites.idle, 22, 95, 1, false);
      text('Orion', 42, 72, 9, '#ffcf4d');
      text('Daze, then Possess', 42, 85, 7, '#e8e0f5');
    }
  } else {
    controlsCard(p, t);
  }

  if (SIG.m && SIG.m.key === 'cold' && !G.boss && !G.tutorial) {
    panel(4, 48, 128, 16, 'rgba(20,16,40,.72)', '#8fd6f5');
    text('COLD', 10, 52, 7, '#bfe9ff');
    ctx.fillStyle = '#203050';
    ctx.fillRect(38, 53, 86, 6);
    ctx.fillStyle = G.cold > 0.75 ? '#ff6b6b' : '#8fd6f5';
    ctx.fillRect(38, 53, 86 * clamp(G.cold, 0, 1), 6);
  }
  if (p.sink > 0.3 && firstSight('sinking', G.level)) text('Sinking! Jump!', W / 2, DeviceInfo.mobile ? 102 : 62, 10, '#ffd29a', 'center');

  const boss = G.boss;
  if (boss && !boss.gone && fightOn()) {
    const bw = 210, bx = W / 2 - bw / 2, by = 31;
    if (boss.umbra) drawUmbraBar(boss);
    else drawBossBar(boss);
    if (boss.umbra && boss.state !== 'dazed' && G.banner <= 0) {
      if (!G.phaseCard && firstSight('umbra-hint:' + boss.round.id, boss)) textBox(UMBRA_PHASES[boss.phase].hint, W / 2, by + 27, 330, 7, '#fff59a', 'rgba(20,16,40,.82)', '#d884ff');
    }
  }

  if (Save.settings.hints && G.banner <= 0 && !boss) {
    let hint = null;
    const col = (p.x + p.w / 2) / T;
    if (G.tutorial) {
      for (const s of TUTORIAL_SIGNS) if (col >= s.x - 2) hint = s.text;
    } else {
      for (const h of G.level.hints) if (col >= h.x - 2 && col < h.x + h.w * 0.65) hint = h.text;
    }
    if (hint) {
      textBox(hint, W / 2 + (DeviceInfo.mobile ? 30 : 0), DeviceInfo.mobile ? 68 : 29, 210, 8, '#eaffe4', 'rgba(20,16,40,.78)', '#9dff8a');
      G.hintAt = G.time;
    }
  }

  if (G.banner > 0 && !G.paused && !G.confirmLeave) {
    ctx.globalAlpha = clamp(G.banner, 0, 1);
    const sub = G.bannerSub ? fitLines(G.bannerSub, 9, 300) : { rows: [], w: 0 }, bw = Math.max(wide(G.bannerText, 19), sub.w) + 28, bh = 32 + sub.rows.length * 11;
    ctx.fillStyle = 'rgba(20,10,24,.66)'; ctx.fillRect(W / 2 - bw / 2 + 1, 84, bw - 2, bh); ctx.fillRect(W / 2 - bw / 2, 85, bw, bh - 2);
    text(G.bannerText, W / 2, 90, 19, '#ffcf4d', 'center');
    sub.rows.forEach((r, i) => text(r, W / 2, 113 + i * 11, 9, '#fff', 'center'));
    ctx.globalAlpha = 1;
  }
}

function drawPause() {
  ctx.fillStyle = 'rgba(5,3,15,.68)';
  fillScreen();
  const dx = (W - BASE_W) / 2, dy = (H - BASE_H) / 2;
  panel(140 + dx, 22 + dy, 200, 226);
  text('PAUSED', W / 2, 36 + dy, 20, '#ffcf4d', 'center');
  const bx = 160 + dx, bw = 160, dev = SecretAccess.unlocked && !G.tester, bh = dev ? 25 : 26, by = i => (dev ? 60 + i * 30 : 70 + i * 32) + dy;
  UI.button(bx, by(0), bw, bh, 'Resume', () => {
    G.paused = false;
    UI.reset();
  });
  UI.button(bx, by(1), bw, bh, G.tutorial ? 'Restart Tutorial' : G.umbraFight ? 'Restart Battle' : G.tester ? 'Restart Tester' : 'Restart Level', () => {
    if (G.tester) startTester();
    else if (G.tutorial) startTutorial();
    else if (G.umbraFight) startUmbra();
    else startLevel(G.biomeIndex, G.levelIndex);
  });
  UI.button(bx, by(2), bw, bh, 'Settings', () => go('settings'));
  UI.button(bx, by(3), bw, bh, 'Biome Map', () => {
    writeSave();
    G.paused = false;
    jumpTo('map', ['title']);
  });
  UI.button(bx, by(4), bw, bh, 'Main Menu', () => {
    writeSave();
    G.paused = false;
    jumpTo('title');
  });
  if (dev) UI.button(bx, by(5), bw, bh, 'Dev Menu', () => { Dev.from = 'pause'; G.screen = 'secretMenu'; UI.reset(); }, { color: '#3d3660' });
}

function drawConfirmLeave() {
  ctx.fillStyle = 'rgba(5,3,15,.68)';
  fillScreen();
  const dx = (W - BASE_W) / 2, dy = (H - BASE_H) / 2;
  panel(100 + dx, 74 + dy, 280, 122);
  text('Leave this level?', W / 2, 92 + dy, 16, '#ffcf4d', 'center');
  text('Progress inside the level will be lost.', W / 2, 120 + dy, 9, '#fff', 'center');
  UI.button(120 + dx, 148 + dy, 115, 28, 'Keep Playing', () => {
    G.confirmLeave = false;
    UI.reset();
  });
  UI.button(245 + dx, 148 + dy, 115, 28, 'Leave', () => {
    writeSave();
    G.confirmLeave = false;
    jumpTo(G.umbraFight ? 'map' : 'gallery', ['title']);
  }, { color: '#a02c45' });
}

/* =====================================================================
   PAINTED SCENERY
   Each biome is a sky plus three parallax layers, painted once into
   seamless strips, with a few living details drawn on top every frame.
   ===================================================================== */
const sceneryKept = new Map();                             // the last few skies, so going back to a page or a level is instant
const Scenery = { key: null, art: null, base: null, layers: [], clouds: null };

const BG_P = 960, BG_TOP = 130, BG_H = BG_TOP + 290;
let warming = false, BG_R = 2;                                              // dots to the unit: the title page is painted finer, see fineTitle
const fineTitle = () => !DeviceInfo.mobile && !Pace.lite && (G.screen === 'title' || warming) ? navigator.deviceMemory && navigator.deviceMemory < 8 ? 3 : 4 : 2;

const TAU = Math.PI * 2;

function wave(x, base, amps) {
  let y = base;
  for (const [a, k, ph] of amps) y += a * Math.sin(x * TAU * k / BG_P + (ph || 0));
  return y;
}

function bgLayer(paint) {
  const c = document.createElement('canvas');
  c.width = BG_P * BG_R; c.height = BG_H * BG_R;
  const g = c.getContext('2d');
  g.scale(BG_R, BG_R); g.translate(0, BG_TOP);
  paint(g);
  return c;
}

/* draw something three times so it wraps cleanly across the strip edge */
function wrapped(x, fn) { fn(x - BG_P); fn(x); fn(x + BG_P); }

function ridge(g, fn, top, bottom, y0) {
  const grad = g.createLinearGradient(0, y0, 0, 290);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(0, 290);
  for (let x = 0; x <= BG_P; x += 4) g.lineTo(x, fn(x));
  g.lineTo(BG_P, 290); g.closePath(); g.fill();
}

function rim(g, fn, color, width) {
  g.strokeStyle = color; g.lineWidth = width || 1.5; g.beginPath();
  for (let x = 0; x <= BG_P; x += 4) x ? g.lineTo(x, fn(x)) : g.moveTo(x, fn(x));
  g.stroke();
}

function disc(g, x, y, rx, ry, color, rot) {
  g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fill();
}

function poly(g, pts, color) {
  g.fillStyle = color; g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath(); g.fill();
}

const PAINTERS = {
  grass: {
    sky: [[0, '#3f7fe0'], [.45, '#8fd0ff'], [.72, '#ffe9c4'], [1, '#ffd9a8']],
    orb: { x: .76, y: 52, r: 17, color: '#fff6cc', glow: '255,236,170', rays: true },
    cloud: ['rgba(255,255,255,.95)', 'rgba(196,214,255,.9)'],
    layers: [
      [.06, g => {
        for (let i = 0; i < 9; i++) wrapped(i * 112 + 40, x => peak(g, x, 190, 95 + hash2(i, 1) * 40, 62 + hash2(i, 2) * 52, '#9db9e6', '#7f9bd2', '#f4f8ff'));
        ridge(g, x => wave(x, 172, [[8, 3], [4, 8, 1]]), '#a9c8d8', '#86b0b0', 160);
      }],
      [.16, g => {
        const h = x => wave(x, 180, [[15, 2, 1], [7, 5]]);
        ridge(g, h, '#a4d26a', '#5b9a54', 160);
        g.save(); g.clip();
        for (let i = 0; i < 26; i++) {
          g.strokeStyle = ['rgba(255,226,120,.55)', 'rgba(70,130,60,.35)', 'rgba(210,235,140,.5)'][i % 3];
          g.lineWidth = 5 + hash2(i, 3) * 7; g.beginPath();
          const x = i * 38; g.moveTo(x, 165); g.quadraticCurveTo(x + 26, 215, x - 14, 290); g.stroke();
        }
        g.restore();
        rim(g, h, 'rgba(255,250,200,.7)');
        for (let i = 0; i < 34; i++) {
          const x = hash2(i, 4) * BG_P;
          wrapped(x, px => leafTree(g, px, h(x) + 5 + hash2(i, 5) * 10, .4 + hash2(i, 6) * .25, '#6b4a2c', '#3f7d46', '#589a4d', '#8cc05e'));
        }
        for (const [hx, roof] of [[180, '#c5523f'], [204, '#d98a3d'], [228, '#a8456b'], [640, '#c5523f'], [668, '#4f6fb0']]) {
          const y = h(hx) + 6;
          g.fillStyle = '#f3e4c4'; g.fillRect(hx - 8, y - 11, 16, 12);
          poly(g, [[hx - 11, y - 10], [hx, y - 20], [hx + 11, y - 10]], roof);
          g.fillStyle = '#6b4a2c'; g.fillRect(hx - 2, y - 6, 4, 7);
        }
      }],
      [.34, g => {
        const h = x => wave(x, 214, [[12, 3], [6, 7, 2]]);
        ridge(g, h, '#69b04c', '#2f6b3c', 200);
        rim(g, h, 'rgba(214,240,140,.8)', 2);
        for (let i = 0; i < 7; i++) {
          const x = 60 + i * 137;
          wrapped(x, px => leafTree(g, px, h(x) + 8, 1.15 + hash2(i, 7) * .5, '#5a3a22', '#2f6e3a', '#458d43', '#7fbb52'));
        }
        for (let i = 0; i < 190; i++) {
          const x = hash2(i, 8) * BG_P, y = h(x) + 6 + hash2(i, 9) * 46;
          disc(g, x, y, 1.5, 1.5, ['#fff3a0', '#ffb3c8', '#ffffff', '#c9a7ff'][i % 4]);
        }
      }]
    ]
  },
  savanna: {
    sky: [[0, '#3b2a6b'], [.3, '#a04a78'], [.55, '#f2784b'], [.72, '#ffc65c'], [1, '#ffe39a']],
    orb: { x: .68, y: 120, r: 44, color: '#fff0b0', glow: '255,170,80' },
    cloud: ['rgba(255,176,120,.75)', 'rgba(146,60,110,.7)'], flatCloud: true,
    layers: [
      [.05, g => {
        peak(g, 300, 196, 250, 112, '#8f4f7c', '#7a3f70', '#ffd7c2');
        for (let i = 0; i < 6; i++) wrapped(i * 165 + 520, x => {
          const t = 150 - hash2(i, 11) * 24;
          poly(g, [[x - 62, 196], [x - 46, t + 8], [x - 38, t], [x + 34, t], [x + 42, t + 9], [x + 64, 196]], '#a3566c');
        });
        ridge(g, x => wave(x, 184, [[5, 3], [3, 9]]), '#b8636a', '#a45552', 176);
      }],
      [.15, g => {
        const h = x => wave(x, 195, [[7, 2], [4, 6, 1]]);
        ridge(g, h, '#a9503f', '#7c3430', 186);
        rim(g, h, 'rgba(255,190,110,.7)');
        for (let i = 0; i < 9; i++) {
          const x = i * 107 + hash2(i, 12) * 50;
          wrapped(x, px => acacia(g, px, h(x) + 3, .55 + hash2(i, 13) * .35, '#5c2338'));
        }
        const c = '#4c1c33';
        for (const gx of [250, 292, 705]) {       // distant giraffes
          const y = h(gx) + 2;
          g.fillStyle = c; g.fillRect(gx - 7, y - 16, 15, 7);
          for (const lx of [-7, -3, 3, 6]) g.fillRect(gx + lx, y - 10, 2, 11);
          poly(g, [[gx + 3, y - 15], [gx + 14, y - 36], [gx + 18, y - 35], [gx + 9, y - 10]], c);
          g.fillRect(gx + 13, y - 39, 9, 4);
        }
        for (const [ex, s] of [[505, 1], [534, .7]]) {   // elephants
          const y = h(ex);
          disc(g, ex, y - 13 * s, 16 * s, 10 * s, c); disc(g, ex + 15 * s, y - 17 * s, 8 * s, 8 * s, c);
          for (const lx of [-11, -4, 5, 11]) g.fillRect(ex + lx * s, y - 10 * s, 4 * s, 12 * s);
          g.strokeStyle = c; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(ex + 21 * s, y - 16 * s); g.quadraticCurveTo(ex + 29 * s, y - 10 * s, ex + 24 * s, y - 2); g.stroke();
        }
      }],
      [.33, g => {
        const h = x => wave(x, 222, [[9, 3, 2], [4, 8]]);
        ridge(g, h, '#6e2c2a', '#3a1622', 210);
        for (let i = 0; i < 4; i++) wrapped(i * 240 + 90, x => acacia(g, x, h(i * 240 + 90) + 6, 1.35, '#32101f'));
        g.strokeStyle = 'rgba(255,184,90,.55)'; g.lineWidth = 1.2;
        for (let i = 0; i < 260; i++) {
          const x = hash2(i, 14) * BG_P, y = h(x) + 5 + hash2(i, 15) * 30;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - 7, x + 4, y - 10 - hash2(i, 16) * 7); g.stroke();
        }
      }]
    ]
  },
  forest: {
    sky: [[0, '#07182c'], [.4, '#11404c'], [.68, '#2f7868'], [1, '#8fc79a']],
    orb: { x: .72, y: 46, r: 19, color: '#ecffd6', glow: '170,255,200' },
    stars: '#dfffe8',
    layers: [
      [.07, g => {
        for (let i = 0; i < 46; i++) wrapped(i * 21 + 4, x => pine(g, x, 200, 55 + hash2(i, 21) * 65, '#2f6b62'));
        const fog = g.createLinearGradient(0, 130, 0, 215);
        fog.addColorStop(0, 'rgba(150,220,190,0)'); fog.addColorStop(1, 'rgba(150,220,190,.6)');
        g.fillStyle = fog; g.fillRect(0, 130, BG_P, 160);
      }],
      [.17, g => {
        for (let i = 0; i < 24; i++) wrapped(i * 40 + 12, x => pine(g, x, 224, 85 + hash2(i, 22) * 80, '#1a4a41', '#27604f'));
        wrapped(430, x => {                       // the World Tree
          poly(g, [[x - 58, 240], [x - 22, 190], [x - 17, 70], [x + 17, 70], [x + 24, 188], [x + 64, 240]], '#12322f');
          g.strokeStyle = '#12322f'; g.lineCap = 'round';
          for (const [dx, dy, w] of [[-72, 42, 13], [70, 34, 13], [-42, 8, 9], [40, 2, 9]]) {
            g.lineWidth = w; g.beginPath(); g.moveTo(x, 104); g.quadraticCurveTo(x + dx * .4, 70, x + dx, dy); g.stroke();
            disc(g, x + dx, dy - 4, 40, 24, '#163d36'); disc(g, x + dx - 8, dy - 13, 27, 14, '#215244');
          }
          disc(g, x, 16, 52, 32, '#1a453b'); disc(g, x - 10, 2, 32, 18, '#27604b');
          for (const [wx, wy] of [[-5, 120], [7, 150], [-3, 182]]) {
            disc(g, x + wx, wy, 9, 11, 'rgba(255,214,120,.18)'); disc(g, x + wx, wy, 3, 5, '#ffd87a');
          }
        });
        ridge(g, x => wave(x, 222, [[6, 4], [3, 11]]), '#1c4a3a', '#0f2b27', 214);
      }],
      [.36, g => {
        const h = x => wave(x, 232, [[8, 3], [4, 9, 1]]);
        for (let i = 0; i < 7; i++) wrapped(i * 137 + 55, x => {
          const w = 9 + hash2(i, 23) * 9;
          poly(g, [[x - w * 2.2, 260], [x - w, 215], [x - w * .8, -130], [x + w * .8, -130], [x + w, 215], [x + w * 2.4, 260]], '#0b2422');
          g.strokeStyle = 'rgba(120,200,150,.22)'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(x + w * .45, -130); g.lineTo(x + w * .6, 215); g.stroke();
          for (let k = 0; k < 3; k++) disc(g, x + w, 40 + k * 52 + hash2(i, k) * 30, 9, 3, '#2f6a55');
        });
        ridge(g, h, '#14392e', '#081c1c', 222);
        for (let i = 0; i < 46; i++) {
          const x = hash2(i, 24) * BG_P, y = h(x) + 4;
          g.strokeStyle = i % 2 ? '#2d7450' : '#215c44'; g.lineWidth = 2;
          for (let a = -3; a <= 3; a++) { g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + a * 5, y - 14, x + a * 9, y - 3); g.stroke(); }
        }
        for (let i = 0; i < 22; i++) {
          const x = hash2(i, 25) * BG_P, y = h(x) + 8 + hash2(i, 26) * 16, c = i % 2 ? '120,255,220' : '220,150,255';
          disc(g, x, y - 3, 9, 7, 'rgba(' + c + ',.16)');
          g.fillStyle = '#cfe9dc'; g.fillRect(x - 1, y - 3, 2, 5);
          disc(g, x, y - 4, 4, 2.6, 'rgb(' + c + ')');
        }
      }]
    ]
  },
  ice: {
    sky: [[0, '#0b1140'], [.4, '#21407c'], [.7, '#5aa7c8'], [1, '#d6f4f4']],
    orb: { x: .8, y: 44, r: 13, color: '#f4fdff', glow: '170,220,255' },
    stars: '#ffffff', aurora: true,
    layers: [
      [.06, g => {
        for (let i = 0; i < 10; i++) wrapped(i * 97 + 20, x => peak(g, x, 198, 80 + hash2(i, 31) * 40, 66 + hash2(i, 32) * 70, '#9cc4e6', '#6890c4', '#f8fdff'));
        ridge(g, x => wave(x, 190, [[4, 5]]), '#8cb8dc', '#6c98c0', 184);
      }],
      [.16, g => {
        ridge(g, x => wave(x, 204, [[3, 4], [2, 13]]), '#4d86b4', '#2f5f90', 196);
        g.fillStyle = 'rgba(220,250,255,.45)';
        for (let i = 0; i < 90; i++) g.fillRect(hash2(i, 33) * BG_P, 205 + hash2(i, 34) * 44, 6 + hash2(i, 35) * 22, 1);
        for (let i = 0; i < 8; i++) wrapped(i * 122 + 60, x => {
          const w = 24 + hash2(i, 36) * 26, h = 22 + hash2(i, 37) * 42, y = 216;
          poly(g, [[x - w, y], [x - w * .7, y - h * .6], [x - w * .2, y - h], [x + w * .1, y - h * .7], [x + w * .5, y - h * .85], [x + w, y]], '#d9f3fc');
          poly(g, [[x + w * .1, y - h * .7], [x + w * .5, y - h * .85], [x + w, y], [x + w * .15, y]], '#93c6e4');
          poly(g, [[x - w, y], [x + w, y], [x + w * .5, y + h * .3], [x - w * .6, y + h * .25]], 'rgba(200,240,255,.3)');
        });
      }],
      [.34, g => {
        const h = x => wave(x, 232, [[8, 3, 1], [4, 7]]);
        for (let i = 0; i < 11; i++) wrapped(i * 89 + 30, x => {
          const tall = 30 + hash2(i, 38) * 58;
          for (const [dx, k] of [[-9, .6], [0, 1], [10, .45]]) {
            poly(g, [[x + dx - 7, 250], [x + dx, 236 - tall * k], [x + dx + 7, 250]], 'rgba(170,228,252,.85)');
            poly(g, [[x + dx, 236 - tall * k], [x + dx + 7, 250], [x + dx + 1, 250]], 'rgba(90,160,212,.85)');
          }
        });
        ridge(g, h, '#e9fbff', '#8fbcdc', 224);
        rim(g, h, '#ffffff', 2);
      }]
    ]
  },
  desert: {
    sky: [[0, '#2f2560'], [.35, '#8d4a86'], [.6, '#f0806a'], [.78, '#ffc179'], [1, '#ffe4b0']],
    orb: { x: .74, y: 78, r: 25, color: '#fff2c8', glow: '255,190,120' },
    stars: '#ffe9d0',
    cloud: ['rgba(255,190,160,.55)', 'rgba(150,80,140,.5)'], flatCloud: true,
    layers: [
      [.05, g => {
        for (const [x, w, h] of [[170, 105, 100], [286, 68, 64], [690, 82, 78]]) wrapped(x, px => {
          poly(g, [[px - w, 195], [px, 195 - h], [px + w, 195]], '#c9736e');
          poly(g, [[px, 195 - h], [px + w, 195], [px + w * .2, 195]], '#9c5169');
        });
        ridge(g, x => wave(x, 186, [[9, 3], [4, 7, 1]]), '#d98a6c', '#c4735c', 172);
      }],
      [.15, g => {
        const h = x => wave(x, 196, [[15, 3, 1], [5, 7]]);
        for (const bx of [420, 448, 476, 504, 532, 905]) wrapped(bx, x => {
          const broken = (bx / 28 | 0) % 3 * 14;
          g.fillStyle = '#8f4a58'; g.fillRect(x - 5, 132 + broken, 10, 90 - broken);
          g.fillStyle = '#e09a78'; g.fillRect(x - 5, 132 + broken, 3, 90 - broken); g.fillRect(x - 8, 128 + broken, 16, 5);
        });
        g.fillStyle = '#8f4a58'; g.fillRect(414, 118, 66, 10);
        ridge(g, h, '#e39a62', '#a9604c', 178);
        rim(g, h, 'rgba(255,225,170,.8)', 2);
        g.strokeStyle = 'rgba(130,60,70,.22)'; g.lineWidth = 1.4;
        for (let i = 0; i < 70; i++) { const x = hash2(i, 41) * BG_P, y = h(x) + 8 + hash2(i, 42) * 34; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 4, x + 30, y + 1); g.stroke(); }
      }],
      [.34, g => {
        const h = x => wave(x, 224, [[13, 2, 3], [5, 6]]);
        ridge(g, h, '#b96a42', '#6e3438', 208);
        rim(g, h, 'rgba(255,210,150,.75)', 2);
        for (let i = 0; i < 6; i++) wrapped(i * 160 + 70, x => {
          const y = h(i * 160 + 70) + 6, s = .8 + hash2(i, 43) * .6, c = '#3d4a3c';
          g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 8 * s;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40 * s);
          g.moveTo(x, y - 16 * s); g.lineTo(x - 13 * s, y - 18 * s); g.lineTo(x - 13 * s, y - 31 * s);
          g.moveTo(x, y - 23 * s); g.lineTo(x + 13 * s, y - 25 * s); g.lineTo(x + 13 * s, y - 37 * s); g.stroke();
          disc(g, x, y - 45 * s, 3, 3, '#ff8db0');
        });
        for (let i = 0; i < 26; i++) { const x = hash2(i, 44) * BG_P; disc(g, x, h(x) + 14 + hash2(i, 45) * 18, 4 + hash2(i, 46) * 6, 3, '#6a3340'); }
      }]
    ]
  },
  void: {
    sky: [[0, '#05010d'], [.4, '#200838'], [.7, '#4e1268'], [1, '#8a2a7c']],
    orb: { x: .5, y: 62, r: 34, color: '#e9b3ff', glow: '200,90,255', eye: true },
    stars: '#f0d4ff',
    layers: [
      [.05, g => {
        for (let i = 0; i < 8; i++) wrapped(i * 123 + 30, x => {
          const y = 80 + hash2(i, 51) * 90, w = 28 + hash2(i, 52) * 34;
          poly(g, [[x - w, y], [x + w, y - 3], [x + w * .5, y + 16], [x + w * .1, y + 42], [x - w * .4, y + 20]], '#3b1556');
          g.fillStyle = '#7b32a8'; g.fillRect(x - w, y - 4, w * 2, 4);
        });
      }],
      [.15, g => {
        g.lineCap = 'round';
        for (let i = 0; i < 7; i++) wrapped(i * 141 + 60, x => {
          g.strokeStyle = '#230a38';
          for (let k = 0; k < 4; k++) {
            g.lineWidth = 13 - k * 3; g.beginPath(); g.moveTo(x, 260);
            g.bezierCurveTo(x - 40 + k * 28, 190, x + 46 - k * 20, 130, x - 50 + k * 34, 40 + k * 22 + hash2(i, k) * 30); g.stroke();
          }
        });
        ridge(g, x => wave(x, 212, [[9, 4], [5, 13]]), '#2c0c44', '#12031f', 200);
      }],
      [.34, g => {
        for (let i = 0; i < 20; i++) wrapped(i * 48 + 9, x => {
          const h = 24 + hash2(i, 53) * 62;
          poly(g, [[x - 12, 270], [x - 2, 250 - h], [x + 14, 270]], '#160526');
          poly(g, [[x - 2, 250 - h], [x + 1, 250 - h * .7], [x - 1, 250 - h * .5]], '#c04bff');
        });
        ridge(g, x => wave(x, 244, [[6, 5]]), '#1a0629', '#08010f', 236);
      }]
    ]
  }
};

/* one set of distances for everything out there: whatever stands on a ridge moves with that ridge,
   and the same share of the camera's climb moves it up and down */
const DEPTH = [.05, .12, .25];
function prepareScenery(key, light, id) {
  const R = fineTitle(), want = key + (light ? id : '') + (R > 2 ? 'x' + R : '');
  if (Scenery.key === want) return;
  if (Scenery.key && Scenery.layers.length) sceneryKept.set(Scenery.key, Object.assign({}, Scenery)); const kept = sceneryKept.get(want); if (kept) { sceneryKept.delete(want); Object.assign(Scenery, kept); return; }
  while (sceneryKept.size > (DeviceInfo.mobile ? 1 : 3)) sceneryKept.delete(sceneryKept.keys().next().value);
  const art = PAINTERS[key] || PAINTERS.grass;
  BG_R = R; try { paintScenery(key, light, want, art); } finally { BG_R = 2; if (R > 2) { Scenery.art = ''; Scenery.base = []; } }
}
function paintScenery(key, light, want, art) {
  if (Scenery.art !== key + BG_R) { Scenery.art = key + BG_R; Scenery.base = art.layers.map(([, paint]) => bgLayer(paint)); }
  Scenery.key = want;
  const far = light ? light.sky[2] : null;
  Scenery.layers = art.layers.map((_, i) => {
    const speed = DEPTH[i];
    if (!light) return { speed, img: Scenery.base[i] };
    const c = document.createElement('canvas'), base = Scenery.base[i]; c.width = base.width; c.height = base.height;
    const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-atop';
    if (light.wash) { g.fillStyle = hexA(light.wash[0], light.wash[1] * [1.2, 1, .7][i]); g.fillRect(0, 0, c.width, c.height); }
    g.fillStyle = hexA(far, [.34, .15, .04][i] * (light.crisp || 1)); g.fillRect(0, 0, c.width, c.height);      // farther means paler
    return { speed, img: c };
  });
  const day = light && light.day, tone = light ? light.sky : null;
  const lit = day ? '#ffffff' : key === 'grass' ? '#ffffff' : key === 'savanna' ? '#ffc890' : '#ffc4a8';
  const shade = tone ? mixHex(tone[1], tone[0], .45) : key === 'grass' ? '#a9c0ee' : key === 'savanna' ? '#a8506e' : '#9a5890';
  Scenery.clouds = art.cloud || day ? [0, 1, 2, 3, 4].map(i => paintCloud(i * 7 + 3, art.flatCloud && !day, light && !day ? mixHex(tone[2], '#ffffff', .35) : lit, shade)) : null;
  dressScenery(key, light);
}

function mixHex(a, b, k) { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = s => Math.round(lerp(p >> s & 255, q >> s & 255, k)); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); }

function paintBackground(b, camX, camY, t, pad) {
  const key = PAINTERS[b.key] ? b.key : 'grass';
  const art = PAINTERS[key];
  const light = b.light || null, day = !!(light && light.day), slide = light ? light.id * 137 : 0;   // each level looks out at its own stretch of hills
  prepareScenery(key, light, light && light.id);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  const sky = ctx.createLinearGradient(0, -pad * .5, 0, 230);
  const nightly = light && (light.dusk || light.stars || light.moon || !light.day && (key === 'ice' || key === 'forest'));
  if (nightly) duskStops(sky, light.sky, light.dusk ? 0 : light.aurora ? .62 : .45);
  else if (light) light.sky.forEach((c, i) => sky.addColorStop([0, .42, .74, 1][i], c));
  else for (const [p, c] of art.sky) sky.addColorStop(p, c);
  ctx.fillStyle = sky;
  ctx.fillRect(0, -pad, W, H + pad);

  const dk = G.screen === 'play' ? nightAmount() : 0;
  const sunny = day || key === 'grass' || key === 'savanna' || key === 'desert', starry = light ? light.stars || !day && key !== 'savanna' && key !== 'grass' && art.stars : art.stars;
  if (dk > 0) {
    const fall = ctx.createLinearGradient(0, -pad * .5, 0, 230); duskStops(fall, null, 0, NIGHTFALL); ctx.globalAlpha = (sunny ? .93 : .5) * dk; ctx.fillStyle = fall; ctx.fillRect(0, -pad, W, H + pad); ctx.globalAlpha = 1;
  }
  if (starry || dk > 0.3) {
    ctx.globalAlpha = starry ? 1 : dk; skyStars(ctx, key === 'desert' ? 70 : 120, 700, 112 + pad, t, camX * .012, -pad, starry || null);
    ctx.globalAlpha = 1;
  }

  const lo = light && light.orb, o = !light ? art.orb : Object.assign({}, art.orb, lo ? { x: lo[0], y: lo[1], r: Math.max(1, lo[2]) } : {}, day ? { color: '#fffbe6', glow: '255,240,190', rays: !lo || lo[2] > 0 } : light.moon ? { color: '#f4f7ff', glow: '190,210,255', rays: false, bands: false } : {});
  const ox = W * o.x, oy = o.y - pad * .25;
  if (sunny) ctx.globalAlpha = 1 - dk;     // the sun fades out as night arrives
  const veiled = !!(lo && !lo[2]), wide = veiled ? 150 : Math.max(120, o.r * 7);          // behind solid cloud there is only a bright patch
  const glow = ctx.createRadialGradient(ox, oy, o.r * .5, ox, oy, wide);
  glow.addColorStop(0, 'rgba(' + o.glow + ',.6)'); glow.addColorStop(.3, 'rgba(' + o.glow + ',.18)'); glow.addColorStop(1, 'rgba(' + o.glow + ',0)');
  ctx.fillStyle = glow; ctx.fillRect(0, -pad, W, H + pad);
  if (o.rays) {
    const beam = ctx.createRadialGradient(ox, oy, o.r, ox, oy, 270); beam.addColorStop(0, 'rgba(255,246,206,.042)'); beam.addColorStop(1, 'rgba(255,246,206,0)'); ctx.fillStyle = beam;
    for (let i = 0; i < 9; i++) {
      const a = t * .035 + i * TAU / 9;
      const wide = .1 + (i % 3) * .07; for (let e = 0; e < 5; e++) { const in_ = wide * e * .11; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, 270, a - wide * .2 + in_, a + wide * 1.2 - in_); ctx.closePath(); ctx.fill(); }      // laid one inside the other, so that a ray has no edge
    }
  }
  if (!veiled && !(light && light.dusk)) {
    const halo = ctx.createRadialGradient(ox, oy, o.r * .8, ox, oy, o.r * 2.6); halo.addColorStop(0, 'rgba(' + o.glow + ',.75)'); halo.addColorStop(.35, 'rgba(' + o.glow + ',.24)'); halo.addColorStop(1, 'rgba(' + o.glow + ',0)'); ctx.fillStyle = halo; ctx.fillRect(ox - o.r * 3, oy - o.r * 3, o.r * 6, o.r * 6);
    if (o.eye) disc(ctx, ox, oy, o.r, o.r, o.color); else { const face = ctx.createRadialGradient(ox - o.r * .25, oy - o.r * .3, 0, ox, oy, o.r); const low = sunny && !day && !(light && light.moon) && key !== 'grass'; face.addColorStop(0, low ? '#ffeaa0' : '#ffffff'); face.addColorStop(.55, o.color); face.addColorStop(1, mixHex(o.color, (day || sunny) && !(light && light.moon) ? (low ? '#ff9a3c' : '#ffd98a') : '#b8d0ee', low ? .7 : .55)); disc(ctx, ox, oy, o.r, o.r, face); }
  }
  if (o.bands) {
    ctx.fillStyle = 'rgba(242,120,75,.55)';
    for (let i = 0; i < 6; i++) { const y = oy + 4 + i * 7; ctx.fillRect(ox - o.r, y, o.r * 2, 1 + i * .6); }
  }
  if ((key === 'forest' || key === 'ice' || light && light.moon) && !(light && light.dusk) && !day && !veiled) moonFace(ox, oy, o.r);
  if (o.eye) {
    const blink = Math.max(.08, Math.min(1, Math.abs(Math.sin(t * .35)) * 4));
    disc(ctx, ox, oy, 7, o.r * .8 * blink, '#2a0440');
  }

  ctx.globalAlpha = 1;
  if (sunny && dk > 0) {
    ctx.globalAlpha = dk;
    const mx = W * .74, my = 48 - pad * .25;
    const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 70);
    mg.addColorStop(0, 'rgba(190,210,255,.5)'); mg.addColorStop(1, 'rgba(190,210,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - 70, my - 70, 140, 140);
    moonFace(mx, my, 16);
    ctx.globalAlpha = 1;
  }

  if (light ? light.aurora || art.aurora && dk > .5 : art.aurora) {
    ctx.globalCompositeOperation = 'lighter';
    const tones = ['70,255,180', '90,170,255', '200,110,255'];
    for (let band = 0; band < 3; band++) {
      for (let x = -4; x < W + 8; x += 5) {
        const y = 14 + band * 22 + Math.sin(x * .011 + t * .3 + band * 2) * 20 + Math.sin(x * .031 - t * .22) * 7 - pad * .35;
        const h = 44 + Math.sin(x * .05 + t * .7 + band) * 20;
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, 'rgba(' + tones[band] + ',0)'); g.addColorStop(.7, 'rgba(' + tones[band] + ',.17)'); g.addColorStop(1, 'rgba(' + tones[band] + ',0)');
        ctx.fillStyle = g; ctx.fillRect(x, y, 5, h);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const lite = Pace.lite;                              // a slow machine does without the last few veils of air
  if (Scenery.cirrus && !lite) { ctx.globalAlpha = (light && light.dusk ? .16 : nightly ? .36 : .9) * (1 - dk * .7); const off = -(((camX * .01 + t * 1.6 + slide) % BG_P + BG_P) % BG_P); for (let x = off; x < W; x += BG_P) ctx.drawImage(Scenery.cirrus, x, -pad * .6 - 14, BG_P, 150); ctx.globalAlpha = 1; }
  if (Scenery.clouds) {
    const thick = veiled ? 11 : light && light.dusk ? 3 : 7;
    for (let i = 0; i < thick; i++) {                       // small, slow and pale far away; big and quick up close
      const near = (i + .5) / thick, sc = .22 + near * .62, span = W + 330;
      const x = ((i * 211 + slide + t * (2 + near * 7) * (G.screen === 'title' ? 1.7 : 1) - camX * (.015 + near * .035)) % span + span) % span - 270;
      const y = -pad * .5 + 62 - near * 78 + hash2(i, 82) * 40;
      ctx.globalAlpha = (.6 + near * .36) * (1 - dk * .72) * (light && light.dusk ? .5 : nightly ? .7 : 1);
      ctx.drawImage(Scenery.clouds[i % 5], x, y, 300 * sc, 140 * sc);
    }
    ctx.globalAlpha = 1;
  }
  if (light && light.balloons && dk < .5) drawBalloons(camX, t, light);

  const drawLayer = layer => {
    let off = -(((camX * layer.speed + slide) % BG_P + BG_P) % BG_P);
    const cut = layer.cut || 0, k = layer.img.height / BG_H;                                  // rows known to be empty are not drawn
    for (; off < W; off += BG_P) ctx.drawImage(layer.img, 0, cut * k, layer.img.width, layer.img.height - cut * k, off, cut - BG_TOP + sceneLift(camY) * layer.speed, BG_P + .5, BG_H - cut);
  };
  const air = light ? mixHex(light.sky[3], light.sky[2], .3) : key === 'void' ? null : art.sky[art.sky.length - 1][1];
  vista('bank', drawLayer, camX, camY, t, dk);
  if (Scenery.far) { ctx.globalAlpha = 1 - dk * .25; drawLayer({ speed: .025, img: Scenery.far }); ctx.globalAlpha = 1; }
  drawLayer(Scenery.layers[0]);
  const mild = light && light.crisp || 1; if (air) hazeBand(air, 128, 205, .42 * mild * (1 - dk * .8));
  vista('vale', drawLayer, camX, camY, t, dk);
  drawBirds(key, camX, t);
  drawLayer(Scenery.layers[1]);
  if (air) hazeBand(air, 160, 232, .30 * mild * (1 - dk * .8));
  vista('shade', drawLayer, camX, camY, t, dk);
  if (key === 'grass' && !(FILMING && !FILMING.mill)) drawWindmill(((520 - slide - camX * DEPTH[1]) % 760 + 760) % 760 - 80, 178 + sceneLift(camY) * DEPTH[1], t);
  if (key === 'forest') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 137 - camX * .1) % (W + 200) + W + 200) % (W + 200) - 100;
      ctx.fillStyle = 'rgba(150,255,200,' + (.035 + .02 * Math.sin(t * .6 + i * 2)) + ')';
      poly(ctx, [[x, -pad], [x + 26, -pad], [x - 40, 240], [x - 96, 240]], ctx.fillStyle);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (Scenery.mist && air && !lite) { ctx.globalAlpha = 1 - dk * .7; const off = -(((camX * .19 - t * 3 + slide) % BG_P + BG_P) % BG_P); for (let x = off; x < W; x += BG_P) ctx.drawImage(Scenery.mist, x, 128 + sceneLift(camY) * .19); ctx.globalAlpha = 1; }
  drawLayer(Scenery.layers[2]);
  if (!veiled && !lite && dk < 1 && key !== 'void') { const spill = ctx.createRadialGradient(ox, oy, 0, ox, oy, 330); spill.addColorStop(0, 'rgba(' + o.glow + ',' + .26 * (1 - dk) + ')'); spill.addColorStop(1, 'rgba(' + o.glow + ',0)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = spill; ctx.fillRect(0, -pad, W, H + pad); ctx.globalCompositeOperation = 'source-over'; }

  if (sunny && dk > 0) {                                  // by night the land takes the colour of the sky; the moon and the stars keep their own
    const n = ctx.createLinearGradient(0, 62, 0, 150); n.addColorStop(0, '#ffffff'); n.addColorStop(1, '#5f72bd'); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = dk; ctx.fillStyle = n; ctx.fillRect(0, 62, W, H - 62); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  const v = ctx.createLinearGradient(0, -pad, 0, H);
  v.addColorStop(0, 'rgba(10,6,30,.16)'); v.addColorStop(.3, 'rgba(10,6,30,0)');
  v.addColorStop(.75, 'rgba(10,6,30,0)'); v.addColorStop(1, 'rgba(10,6,30,.24)');
  ctx.fillStyle = v; ctx.fillRect(0, -pad, W, H + pad);
  ctx.restore();
}

/* a bird far off: body, tail and jointed wings. It beats a few times, then rides the air. */
function farBird(x, y, s, t, seed, color, dir = 1) {
  const cycle = (t * .42 + seed * .37) % 1, rate = 8.4 + (seed % 3) * .6, beat = clamp(Math.min((.62 - cycle) / .1, cycle / .06), 0, 1), ph = t * rate + seed * 1.7;
  const arm = lerp(.34 + Math.sin(t * 1.1 + seed) * .06, .22 + Math.sin(ph) * .86, beat), hand = lerp(.08, Math.sin(ph - 1.05) * 1.05 - .12, beat), fold = 1 - beat * Math.max(0, Math.cos(ph)) * .24;
  ctx.save(); ctx.translate(x, y - beat * Math.sin(ph - .5) * .7 * s); ctx.scale(s * dir, s); ctx.rotate(Math.sin(t * .6 + seed) * .07 - .04); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(3.5, -.3); ctx.quadraticCurveTo(1.6, -1.2, -1.2, -.7); ctx.lineTo(-3.9, -1); ctx.lineTo(-3.5, 0); ctx.lineTo(-3.9, .8); ctx.lineTo(-1, .75); ctx.quadraticCurveTo(1.8, 1, 3.5, -.3); ctx.fill();
  for (const [d, len] of [[-1, 1], [1, .84]]) {
    const wx = d * 3.7 * Math.cos(arm) * len * fold - .3, wy = -3.7 * Math.sin(arm) * len, tx = wx + d * 5.4 * Math.cos(hand) * len * fold - 1.3, ty = wy - 5.4 * Math.sin(hand) * len;
    ctx.beginPath(); ctx.moveTo(1.1, -.5); ctx.quadraticCurveTo(wx * .5 + .9, wy * .72 - .5, wx + .5, wy - .35); ctx.quadraticCurveTo((wx + tx) / 2 + .35, (wy + ty) / 2 - .5, tx, ty); ctx.quadraticCurveTo((wx + tx) / 2 - .5, (wy + ty) / 2 + 1, wx - .8, wy + 1.1); ctx.quadraticCurveTo(wx * .4 - .8, wy * .4 + 1.1, -1.2, .2); ctx.fill();
  }
  ctx.restore();
}
/* a skein in a V: every bird sits just off the wingtip of the one ahead, and the beat runs back down each arm */
const SKEIN = [[0, 0, 0], ...[1, 2, 3, 4].flatMap(k => [[-13 * k, -6.2 * k, k], [-13 * k, 6.2 * k, k]]).filter(q => q[2] < 4 || q[1] > 0)];
function drawBirds(key, camX, t) {
  if (key !== 'grass' && key !== 'savanna' && key !== 'desert' || FILMING && FILMING.empty) return;
  const color = key === 'grass' ? 'rgba(52,66,104,.78)' : 'rgba(66,30,48,.74)', span = VW + 420, lead = ((t * 11 - camX * .05) % span + span) % span - 110 - OX, y0 = x => 60 + Math.sin(x * .009) * 12;
  for (const [dx, dy, rank] of SKEIN) farBird(lead + dx + Math.sin(t * .31 - rank * .5) * .9, y0(lead + dx) + dy + Math.sin(t * .43 - rank * .6) * .9, .86, t - rank * .11, 1, color);
}

/* the mill on the hill: stone foot, plastered tower, a gallery, a shingled cap, and cloth set on lattice sails */
const millArt = {};
function millTower() {                                     // 60 x 84, the foot at (30, 78)
  if (millArt.tower) return millArt.tower; const R = 6, c = newCanvas(60 * R, 84 * R), g = c.getContext('2d'); g.scale(R, R); g.translate(30, 70);
  const wide = y => 7.4 + (y + 36) / 44 * 6.2, body = (a, b) => { g.beginPath(); g.moveTo(-wide(a), a); g.lineTo(wide(a), a); g.lineTo(wide(b), b); g.lineTo(-wide(b), b); g.closePath(); }, bar = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
  body(-37, 8); g.fillStyle = '#4a3226'; g.lineWidth = 1.5; g.strokeStyle = '#4a3226'; g.stroke(); const wall = g.createLinearGradient(-13, 0, 13, 0); [[0, '#d9bf94'], [.22, '#fbf0d6'], [.5, '#f1dfba'], [.78, '#cfb088'], [1, '#a5835f']].forEach(q => wall.addColorStop(...q)); g.fillStyle = wall; g.fill();
  g.save(); body(-37, 8); g.clip();
  for (let k = 0; k < 26; k++) { const x = -12 + hash2(k, 81) * 24, y = -34 + hash2(k, 82) * 32; bar(x, y, 1.5 + hash2(k, 83) * 2.4, .5, hash2(k, 84) > .5 ? 'rgba(120,84,52,.26)' : 'rgba(255,252,238,.5)'); }
  bar(-14, -1, 28, 10, '#6d625c'); for (let r = 0; r < 4; r++) for (let q = -1; q < 7; q++) { const w = 4.2, x = -14 + q * (w + .5) + (r % 2) * 2.3, y = -.8 + r * 2.3, lit = 1 - Math.abs(x + 5) / 20; bar(x, y, w, 1.85, mixHex('#847a74', '#c4bbb0', clamp(lit * .8 + hash2(q, r) * .3, 0, 1))); bar(x, y, w, .45, 'rgba(255,250,235,.3)'); }      // the stone foot
  bar(-14, -1.8, 28, .9, 'rgba(70,44,30,.35)'); bar(-14, -36, 28, 2.6, 'rgba(70,40,34,.34)'); g.restore();
  const pane = (x, y, w, h) => { bar(x - 1, y - 1, w + 2, h + 2, '#5f3f2a'); bar(x, y, w, h, '#ffd98a'); bar(x, y, w, h * .4, '#ffedb8'); bar(x + w / 2 - .3, y, .6, h, '#5f3f2a'); bar(x, y + h / 2 - .3, w, .6, '#5f3f2a'); bar(x - 1.5, y + h + .8, w + 3, 1, '#8a5f3c'); }; pane(-1.9, -27.5, 3.8, 4.4); pane(3.8, -8.6, 3, 3.4);
  g.fillStyle = '#4e3322'; g.beginPath(); g.moveTo(-5, 8); g.lineTo(-5, .6); g.arc(-1.6, .6, 3.4, Math.PI, 0); g.lineTo(1.8, 8); g.fill(); g.fillStyle = '#94633a'; g.beginPath(); g.moveTo(-4.2, 8); g.lineTo(-4.2, .7); g.arc(-1.6, .7, 2.6, Math.PI, 0); g.lineTo(1, 8); g.fill(); for (const x of [-2.6, -.9]) bar(x, -1.6, .4, 9.6, '#6d4527'); bar(-.1, 3.4, .7, .7, '#ffd76a');      // the door
  for (const d of [-1, 1]) { g.strokeStyle = '#5f3f2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(d * 9.6, -9.6); g.lineTo(d * 13.6, -14.4); g.stroke(); } bar(-15, -15.4, 30, 1.9, '#5f3f2a'); bar(-15, -15.4, 30, .8, '#b07d4c'); for (let x = -14.4; x < 14.6; x += 3.6) bar(x, -19.4, .8, 4.2, '#7c5233'); bar(-15, -20, 30, 1, '#5f3f2a'); bar(-15, -20, 30, .5, '#c08c58');      // the gallery
  g.beginPath(); g.moveTo(-10.6, -35.4); g.quadraticCurveTo(-9.6, -46, 0, -51.4); g.quadraticCurveTo(9.6, -46, 10.6, -35.4); g.closePath(); g.strokeStyle = '#4a2420'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#8e3a34'; g.fill(); g.save(); g.clip();
  for (let r = 0; r < 8; r++) for (let q = -5; q < 6; q++) { const x = q * 2.5 + (r % 2) * 1.25, y = -51 + r * 2.1, lit = clamp(.75 - (x + 4) / 17, 0, 1); g.fillStyle = mixHex('#8a3431', '#dc7a5c', clamp(lit + hash2(q, r + 5) * .22 - .1, 0, 1)); g.beginPath(); g.arc(x + 1.2, y + 1, 1.28, 0, Math.PI); g.lineTo(x - .05, y - 1.4); g.lineTo(x + 2.45, y - 1.4); g.fill(); } g.restore();
  bar(-11.4, -36.2, 22.8, 1.7, '#5a3326'); bar(-11.4, -36.2, 22.8, .7, '#a86c48'); bar(-.45, -55, .9, 4.4, '#5a3326'); disc(g, 0, -55, 1.1, 1.1, '#ffd76a'); return (millArt.tower = c);
}
function millSail() {                                      // one arm, pointing right from (4, 14)
  if (millArt.sail) return millArt.sail; const R = 6, c = newCanvas(42 * R, 24 * R), g = c.getContext('2d'); g.scale(R, R); g.translate(4, 14); const bar = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
  bar(7.4, 0, 25.4, 7.8, 'rgba(74,48,34,.16)'); g.beginPath(); g.moveTo(8, .4); g.lineTo(32, .4); g.lineTo(32, 6.6); g.quadraticCurveTo(20, 8, 8, 5.6); g.closePath(); const q = g.createLinearGradient(0, 0, 0, 7.6); q.addColorStop(0, '#e3cfa6'); q.addColorStop(.35, '#fffaea'); q.addColorStop(1, '#efdfba'); g.fillStyle = q; g.fill();
  g.fillStyle = '#d9694f'; g.beginPath(); g.moveTo(27, .4); g.lineTo(30, .4); g.lineTo(30, 6.9); g.lineTo(27, 7.1); g.fill();                    // a red band near the tip
  for (let x = 8; x <= 32.4; x += 4) bar(x - .3, -.6, .6, 8.6, 'rgba(110,72,46,.78)'); for (const y of [3.9, 7.6]) bar(7.6, y - .3, 25, .65, 'rgba(110,72,46,.78)'); for (let x = 9; x < 32; x += 4) bar(x, -2.6, 2.6, 2, '#a8764a');
  bar(-3, -1.1, 37, 2.2, '#573726'); bar(-3, -1.1, 37, .8, '#a3704a'); return (millArt.sail = c);
}
function drawWindmill(x, y, t) {
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(x, y); ctx.drawImage(millTower(), -30, -70, 60, 84); const turn = t * .42, sail = millSail();
  ctx.save(); ctx.beginPath(); ctx.moveTo(-11, -38); ctx.lineTo(0, -51); ctx.lineTo(11, -38); ctx.lineTo(13.6, 8); ctx.lineTo(-13.6, 8); ctx.closePath(); ctx.clip(); ctx.translate(1.6, -32.4); ctx.rotate(turn); ctx.fillStyle = 'rgba(60,34,40,.2)'; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(0, -1, 34, 8); } ctx.restore();      // their shade falls on the tower
  ctx.translate(0, -34); ctx.rotate(turn); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.drawImage(sail, -4, -14, 42, 24); } ctx.restore();
  disc(ctx, x, y - 34, 3, 3, '#4a2f20'); disc(ctx, x, y - 34, 2.2, 2.2, '#a3704a'); disc(ctx, x - .5, y - 34.6, 1, 1, '#e8b980');
}

/* the purse gives a little hop whenever something lands in it */
const purse = { had: null, at: -9 };
function coinHop() { if (purse.had !== null && Save.coins > purse.had) purse.at = G.time; purse.had = Save.coins; const a = G.time - purse.at; return a >= 0 && a < .3 ? 1 - a / .3 : 0; }
