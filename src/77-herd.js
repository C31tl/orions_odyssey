/* =====================================================================
   THE HERD  -  buffalo in full gallop.  They keep to the valley floor: a hill hides them as they pass behind it,
   and they leap whatever gap is in their way
   ===================================================================== */
const BUFFALO = [
  '...........ssssss...............',
  '.........sssmmmmmsss............',
  '........ssmmllllmmmmssss........',
  '.hh....ssmmllmmmmmmlllllssss....',
  '.hHh..sssmmmmmmmmmmmmmmmlllmsss.',
  '..hHsssssmmmbmmmmmmmmmmmmmmmmmst',
  '..ssssssssmmbbmmmmmmmmmmmmmmmmst',
  '.ssbbsssssbmbbmmmmmmmmmmmmmmmbst',
  '.sbebbssssbbbbbmmmmmmmmmmmmmbbst',
  'ssbbbbssssbbbbbbmmmmmmmmmmmbbbs.',
  'snbbbsssssbbbbbbbbbbbbbbbbbbbbs.',
  'snnbsssssbbbbbbbbbbbbbbbbbbbbs..',
  '.ss.ssssssbbbbbssssbbbbbbbbbs...',
  '......sssssbbs....sssssbbbbs....'
];
const COATS = [{ s: '#24140e', b: '#472a1b', m: '#66402a', l: '#8b5d3b' }, { s: '#1e1518', b: '#3a2a2c', m: '#574040', l: '#7c5f58' }, { s: '#2c170c', b: '#5a3118', m: '#7d4a26', l: '#a56c3c' }];
let buffaloArt = null;
function sendHerd() {
  const x0 = G.cam.x + W + 30;
  [[0, 1, 0], [170, .92, 1], [206, .66, 2], [350, 1.06, 2]].forEach(([d, size, coat], i) => G.herd.push({ x: x0 + d, y: G.stampedeY - 17, floor: G.stampedeY, w: Math.round(26 * size), h: Math.round(17 * size), size, coat, beat: i * 1.9, lift: 0 }));
}
/* how high over the ground a buffalo is at this moment: only over a gap, in one long leap from edge to edge */
function herdStep(h, dt) {
  h.beat += dt * 15 / Math.sqrt(h.size); const cx = h.x + h.w / 2, ty = Math.floor((h.floor + 2) / T), firm = x => isSolidTile(tileAt(x, ty)); let tx = Math.floor(cx / T), lift = 0;
  let a = tx, b = tx; if (!firm(tx) || !firm(tx - 1) || !firm(tx + 1)) { while (a > tx - 12 && (!firm(a) || !firm(a - 1))) a--; while (b < tx + 12 && (!firm(b) || !firm(b + 1))) b++; const x0 = a * T, x1 = (b + 1) * T, k = clamp((cx - x0) / (x1 - x0), 0, 1); lift = Math.sin(k * Math.PI) * Math.min(34, 10 + (x1 - x0) * .2); }
  h.lift = lift; h.y = h.floor - h.h - lift;
}
function drawBuffalo(h0, t0) {
  const h = h0.w ? h0 : Object.assign({ w: 26, h: 17, coat: 1, size: 1, lift: 0, beat: (t0 || 0) * 15 }, h0);
  if (!buffaloArt) buffaloArt = COATS.map(c => rasterize(BUFFALO, Object.assign({ h: '#efe4c8', H: '#b9a884', e: '#ff4fd8', n: '#120b0b', t: '#24140e' }, c)));
  const c = COATS[h.coat || 0], s = h.size || 1, air = h.lift > 3, q = h.beat || 0, rise = air ? 0 : Math.abs(Math.sin(q * .5)) * 2.2, fx = h.x + h.w / 2, fy = h.y + h.h;
  ctx.save(); ctx.translate(fx, fy - rise * s); ctx.scale(s * 1.12, s * 1.12); ctx.rotate(air ? .05 : Math.sin(q * .5 + .6) * .045); ctx.imageSmoothingEnabled = false;
  const leg = (x, ph, far) => { const sw = air ? (x < 0 ? -1 : 1) * .9 : Math.sin(q * .5 + ph), up = air ? 2 : Math.max(0, Math.cos(q * .5 + ph)) * 2.4, k = Math.round(sw * 3.4); ctx.fillStyle = far ? c.s : c.b; ctx.fillRect(x + Math.round(sw), -10, 4, 6); ctx.fillRect(x + k, -5 - Math.round(up), 3, 4); ctx.fillStyle = '#120b0b'; ctx.fillRect(x + k + (sw < 0 ? -1 : 0), -2 - Math.round(up), 3, 2); };
  leg(-4, .7, true); leg(9, 3.6, true); ctx.drawImage(buffaloArt[h.coat || 0], -16, -22); leg(-7, 0, false); leg(6, 2.9, false);
  ctx.restore();
}
/* what they kick up: square puffs, thick at the heels and thinning behind */
function herdDust(h, t) {
  if (h.lift > 3) return; const fy = h.floor || h.y + h.h; ctx.save();
  for (let i = 0; i < 14; i++) { const u = (t * 1.9 + i / 14 + (h.beat0 || 0)) % 1, x = h.x + h.w * .7 + u * 50, y = fy - 2 - Math.sin(u * 2) * (6 + hash2(i, 41) * 12), r = 4 + u * 7; ctx.globalAlpha = (1 - u) * .85; ctx.fillStyle = ['#fff3d6', '#d8a866', '#b98148'][i % 3]; ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), Math.round(r), Math.round(r)); }
  ctx.restore();
}
/* the herd is drawn before the land, so that hills stand in front of it */
function drawTiles__herd(previous, t) { for (const h of G.herd) herdDust(h, t); for (const h of G.herd) drawBuffalo(h); previous(t); }
/* before they come: pebbles hop, dust gathers at the edge they will come from, and a sign there shows who is on the way */
function drawHerdWarning(t) {
  const k = 1 - clamp(G.stampedeWarn / 1.8, 0, 1), z = zoomNow(), gy = (G.stampedeY - G.cam.y) * z, right = W + OX; ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < 16; i++) { const wx = Math.floor((G.cam.x + i * W / 15) / 24) * 24 + hash2(i, 51) * 16, x = (wx - G.cam.x) * z, hop = Math.abs(Math.sin(t * (13 + i % 4) + i)) * (2 + k * 7); if (!isSolidTile(tileAt(Math.floor(wx / T), Math.floor((G.stampedeY + 2) / T))) || isSolidTile(tileAt(Math.floor(wx / T), Math.floor((G.stampedeY - 4) / T)))) continue; ctx.fillStyle = i % 2 ? '#8a5a34' : '#c99a62'; ctx.fillRect(Math.round(x), Math.round(gy - 3 - hop), 3, 3); }
  for (let i = 0; i < 26; i++) { const u = (t * .9 + i / 26) % 1, r = 5 + hash2(i, 52) * 10 * (.5 + k), x = right - hash2(i, 53) * 50 * k - u * 12 + 6, y = gy - 3 - u * (12 + 40 * k) * hash2(i, 54); ctx.globalAlpha = (1 - u) * .9 * k; ctx.fillStyle = ['#fff3d6', '#d8a866', '#b98148'][i % 3]; ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), Math.round(r), Math.round(r)); }
  ctx.globalAlpha = 1; const bx = right - 50, by = clamp(gy - 78, 62, H - 90) + Math.round(Math.sin(t * 16)) * .8; inkBox(bx, by, 42, 30, '#7a4526', '#2b160e'); ctx.fillStyle = 'rgba(255,225,170,.28)'; ctx.fillRect(bx + 2, by + 2, 38, 2);
  if (!buffaloArt) drawBuffalo({ x: -999, y: -999, w: 1, h: 1 }); ctx.drawImage(buffaloArt[2], 0, 2, 14, 12, bx + 13, by + 5, 24, 20.6); if (Math.floor(t * 5) % 2) poly(ctx, [[bx + 4, by + 15], [bx + 10, by + 10], [bx + 10, by + 20]], '#ffd45c'); ctx.restore();
}
/* Orion himself, should a change of shape ever leave him in a wall */
function updatePlay__free(previous, dt) {
  previous(dt); const p = G.player; if (G.screen !== 'play' || !p || p.under || p.oops || p.hidden || G.cine || G.dying) { return; }
  p.walled = boxHitsSolid(p.x, p.y, p.w, p.h) ? (p.walled || 0) + 1 : 0; if (p.walled > 5 && outOfWalls(p, 40)) { p.walled = 0; p.vx = 0; }
}
/* a king freed for the first time opens the road: from then on you stand at the gate of the next land */
function completeLevel__here(previous, ...args) {
  const b = G.biomeIndex, first = G.levelIndex === 6 && !levelDone(b, 6), plain = !G.daily && !G.trial && !G.umbraFight && !G.tutorial, r = previous(...args);
  if (plain && first && b < 4 && levelDone(b, 6)) standAt(b + 1, 0); return r;
}
