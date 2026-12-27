/* =====================================================================
   ATTACK ART  -  every animal strikes in its own way
   ===================================================================== */
function fxLife(who, move) {
  if (move === 'dash') return who === 'penguin' ? .9 : who === 'cheetah' || who === 'hedgehog' ? .45 : .5;
  return { lion: .66, hyena: .75, elephant: .6, gorilla: .55, guard: .35 }[move === 'guard' ? 'guard' : who] || .42;
}

let fxOwner = null;

function enemyFX(e, kind, x, y, dir, color, reach) { fxOwner = e; abilityFX(kind, x, y, dir, color, reach); fxOwner = null; }

function abilityFX(kind, x, y, dir, color, reach) {
  if (!G.fx) G.fx = [];
  const owner = fxOwner || G.player;           // computer animals strike with the same art as yours
  const who = kind === 'ring' || kind === 'guard' ? null : fxOwner ? fxOwner.kind : G.player && G.player.form;
  const f = { kind: 'art', move: kind, who, x, y, dir: dir || 1, color: color || '#fff59a', reach: reach || 24, age: 0, seed: Math.random() * 99 };
  f.life = who || kind === 'guard' ? fxLife(who, kind) : .36;
  if (who && kind === 'dash') { const p = owner; f.owner = fxOwner; f.ox = x - (p.x + p.w / 2); f.oy = y - (p.y + p.h / 2); f.trail = []; }
  else if (who && owner && (kind === 'slash' || kind === 'roar' || kind === 'impact' && owner.form !== undefined && ANIMALS[who].attack === 'shot')) f.with = { o: owner, x: x - (owner.x + owner.w / 2), y: y - (owner.y + owner.h / 2), face: owner.dir, form: owner.form };      // a claw stroke belongs to the paw: it goes where the animal goes
  if (who === 'elephant' && kind === 'slash' && owner) { f.land = landUnder(owner, 60); if (f.land) { f.land.dir = dir; f.land.at = clamp(x + dir * 12, f.land.l, f.land.r); } }
  G.fx.push(f);
  if (G.fx.length > 90) G.fx.splice(0, G.fx.length - 90);
}

/* ---- brushes ---- */
function crescent(r, a0, a1, width, color) {     // a tapered sweeping stroke
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i <= 14; i++) { const a = lerp(a0, a1, i / 14); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  for (let i = 14; i >= 0; i--) { const k = i / 14, a = lerp(a0, a1, k), rr = r - Math.sin(Math.PI * k) * width; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.fill();
}

function blade(x0, y0, cx, cy, x1, y1, w, color) {  // a claw gouge: thick in the middle, sharp at both ends
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx + w, cy - w, x1, y1); ctx.quadraticCurveTo(cx - w * .4, cy + w * .4, x0, y0); ctx.fill();
}

function leaf(x, y, s, a, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  disc(ctx, 0, 0, s, s * .45, color);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke();
  ctx.restore();
}

function featherShape(x, y, s, a, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  poly(ctx, [[-s, 0], [-s * .2, -s * .34], [s, 0], [-s * .2, s * .34]], color);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-s - 2, 0); ctx.lineTo(s * .8, 0); ctx.stroke();
  ctx.restore();
}

function shard(x, y, s, a, color) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); poly(ctx, [[-s, 0], [0, -s * .35], [s, 0], [0, s * .35]], color); ctx.restore(); }

function scatter(f, n, fn) {                      // deterministic debris so each burst holds its shape
  for (let i = 0; i < n; i++) fn(i, hash2(i, Math.floor(f.seed)), hash2(i + 31, Math.floor(f.seed * 3)));
}

const GOUGE = { lynx: ['#2fd6c3', '#eafffb', 3, 4.5], bear: ['#b5561c', '#ffd08a', 4, 6.5], polarbear: ['#4fa8ff', '#f4fdff', 3, 6] };

const STRIKE_ART = {
  /* claws */
  claws(f, q, who) {
    const [dark, light, n, w] = GOUGE[who], r = Math.max(24, f.reach), k = easeOut(clamp(q * 2.4, 0, 1));
    softGlow(r * .55, 0, r, dark, .5 * (1 - q));
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 8;
      const x0 = 2 + o * .25, y0 = -20 + o * .55, x1 = x0 + r * 1.05 * k, y1 = y0 + 36 * k;
      blade(x0, y0, x0 + r * .95 * k, y0 + 8 * k, x1, y1, w, dark);
      blade(x0 + 1, y0 + 1, x0 + r * .9 * k, y0 + 9 * k, x1 - 1, y1 - 1, w * .4, light);
    }
    if (who === 'polarbear') scatter(f, 10, (i, a, b) => { const x = r * (.4 + a) + q * 18 * a, y = (b - .5) * 44 + q * 22; i % 2 ? shard(x, y, 3 + b * 3, a * 6 + q * 5, '#cfeeff') : fourPoint(x, y, 2 + b * 2, '#fff'); });
    else if (who === 'bear') scatter(f, 8, (i, a, b) => shard(r * (.5 + a * .7) + q * 24 * a, (b - .5) * 36 + q * q * 40, 3 + a * 3, b * 6 + q * 8, i % 2 ? '#8a5a2e' : '#e0a95e'));
    else scatter(f, 6, (i, a, b) => fourPoint(r * (.6 + a * .6), (b - .5) * 40 - q * 8, (1 - q) * 3.5, '#eafffb'));
  },
  lynx(f, q) { this.claws(f, q, 'lynx'); },
  bear(f, q) { this.claws(f, q, 'bear'); },
  rabbit(f, q) {                                  // thumping back-kick: dust ring, paw prints, clover
    const k = easeOut(q);
    ctx.save(); ctx.scale(.55, 1); crescent(10 + k * 24, -1.2, 1.2, 7 * (1 - q) + 1, '#fff6d8'); crescent(5 + k * 14, -1, 1, 4, '#ffd9ec'); ctx.restore();
    scatter(f, 7, (i, a, b) => disc(ctx, 6 + k * 26 * a, 6 - k * 14 * b + q * q * 6, 4 * (1 - q) + 1, 3.4 * (1 - q) + 1, i % 2 ? '#e9d3a6' : '#fff4da'));
    for (const d of [-1, 1]) { const x = 14 + k * 16, y = d * 8; disc(ctx, x, y, 3.6, 3, '#ff9ec4'); for (let t = -1; t <= 1; t++) disc(ctx, x + 4.5, y + t * 3, 1.5, 1.4, '#ff9ec4'); }
    scatter(f, 4, (i, a, b) => { const x = 10 + k * 30 * a, y = -6 - k * 22 * b; for (let l = 0; l < 3; l++) disc(ctx, x + Math.cos(l * 2.1 + q * 6) * 2.4, y + Math.sin(l * 2.1 + q * 6) * 2.4, 2, 2, '#63c74d'); });
  },
  giraffe(f, q) {                                 // wide golden neck sweep trailing acacia leaves
    const r = Math.max(30, f.reach), a = -2.1 + easeOut(clamp(q * 1.8, 0, 1)) * 3;
    crescent(r, a - 1.7, a, 11 * (1 - q) + 2, 'rgba(255,190,60,.85)');
    crescent(r - 3, a - 1.1, a, 5, '#fff2b8');
    scatter(f, 9, (i, u, v) => { const t = a - u * 1.8; leaf(Math.cos(t) * (r + v * 10 * q), Math.sin(t) * (r + v * 10 * q) + q * q * 18, 4, t + q * 7 * v, i % 3 ? '#8fbf3f' : '#e8c45a'); });
  },
  elephant(f, q) {                                // trunk smash: a fan of water, and on solid ground a cracking shock
    const k = easeOut(q);
    crescent(14 + k * 26, -1.5, .5, 8 * (1 - q) + 1, '#d8ecff');
    scatter(f, 18, (i, a, b) => { const x = 8 + k * (20 + a * 42), y = -14 * b - Math.sin(Math.PI * q) * 22 * b + q * q * 30; disc(ctx, x, y, 2.6 * (1 - q) + .6, 3.2 * (1 - q) + .6, i % 3 ? '#57b8ff' : '#e8f6ff'); });
    const g = f.land; if (!g) return;             // nothing to crack in the air
    const mx = g.m ? g.m.x - g.mx : 0, my = g.m ? g.m.y - g.my : 0;
    ctx.save(); ctx.scale(f.facing, 1); ctx.translate(mx - f.x, my - f.y); onLand(g); ctx.translate(g.at, g.y); ctx.scale(g.dir, 1);
    ctx.strokeStyle = '#3b2a18'; ctx.lineWidth = 1.6;
    scatter(f, 5, (i, a, b) => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((i - 2) * 9 * k, 3 + a * 3); ctx.lineTo((i - 2) * 17 * k, 1 + b * 6); ctx.stroke(); });
    for (const d of [-1, 1]) disc(ctx, d * k * 40, -2, 8 * (1 - q) + 2, 4 * (1 - q) + 1, 'rgba(214,186,140,.85)');
    scatter(f, 6, (i, a, b) => shard((a - .5) * 70 * k, -Math.sin(Math.PI * q) * (12 + b * 22), 3, q * 9 * a, '#8d8478'));
    ctx.restore();
  },
  gorilla(f, q) {                                 // power punch: a great spectral fist
    const k = easeOut(clamp(q * 2.2, 0, 1)), x = 8 + k * 22;
    softGlow(x, 0, 34, '#b05cff', .8 * (1 - q));
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375; blade(x + Math.cos(a) * 10, Math.sin(a) * 10, x + Math.cos(a) * 24, Math.sin(a) * 24, x + Math.cos(a) * (26 + q * 26), Math.sin(a) * (26 + q * 26), 3, i % 2 ? '#ffb347' : '#e7c6ff'); }
    disc(ctx, x, 0, 11, 11, '#4a2a6e'); disc(ctx, x + 1, -1, 9, 9, '#8d5fd0');
    for (let i = 0; i < 4; i++) disc(ctx, x + 9, -7.5 + i * 5, 3.4, 2.7, '#c9a0ff');
    disc(ctx, x + 1, 9, 6, 3.4, '#b48cf0');
    ctx.strokeStyle = 'rgba(255,240,200,' + (1 - q) + ')'; ctx.lineWidth = 3 * (1 - q) + .5; ctx.beginPath(); ctx.ellipse(x + 6, 0, 6 + q * 22, 14 + q * 30, 0, -1.4, 1.4); ctx.stroke();
  },
  snake(f, q) {                                   // two fangs snap shut, venom drips
    const r = Math.max(18, f.reach), k = easeOut(clamp(q * 3, 0, 1)), x = r * .8, gap = 15 * (1 - k) + 2;
    softGlow(x, 0, 20, '#7dff4a', .65 * (1 - q));
    for (const d of [-1, 1]) {
      crescentAt(x - 4, d * gap, 11, d > 0 ? .2 : -1.9, d > 0 ? 1.9 : -.2, 3, '#2f8f4a');
      for (const o of [-5, 5]) blade(x + o - 2, d * (gap + 9), x + o + 3, d * (gap + 4), x + o, d * (gap - 4), 2.4, '#f8fff0');
    }
    scatter(f, 6, (i, a, b) => { const y = 4 + q * q * 34 * a; disc(ctx, x + (b - .5) * 18, y, 1.4, 2.4, '#9dff5a'); });
  },
  /* shooters: the throw itself */
  squirrel(f, q) { scatter(f, 7, (i, a, b) => leaf((a - .2) * 22 * (1 + q), (b - .5) * 20 * (1 + q) + q * 10, 3.6, a * 6 + q * 6, ['#e8873a', '#c4561f', '#f2c14e'][i % 3])); crescent(9 + q * 10, -1, 1, 3 * (1 - q), '#ffe2b0'); },
  monkey(f, q) { ctx.save(); ctx.rotate(q * 9); crescent(10 + q * 6, 0, 4, 4, '#ffe135'); ctx.restore(); scatter(f, 5, (i, a, b) => fourPoint((a - .2) * 26, (b - .5) * 24, 3 * (1 - q) + .5, '#fff3a0')); },
  seal(f, q) { for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['#bfefff', '#d9c2ff', '#aaffe5'][i]; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(i * 5 + q * 8, 0, 3 + q * 5 + i, 6 + q * 12 - i * 2, 0, 0, TAU); ctx.stroke(); } scatter(f, 6, (i, a, b) => bubble((a - .2) * 30, (b - .5) * 22 - q * 16, 1.5 + a * 2.5)); },
  camel(f, q) { scatter(f, 10, (i, a, b) => disc(ctx, q * 30 * a, (b - .5) * 20 * q + q * q * 18, 2.4 * (1 - q) + .5, 2 * (1 - q) + .5, i % 3 ? '#9fe870' : '#e6ffc8')); },
  scorpion(f, q) { softGlow(4, 0, 18, '#ff3d7f', .8 * (1 - q)); crescentAt(-6, -6, 14, -1.9, .5, 3.5 * (1 - q) + .5, '#ff5d73'); for (let i = 0; i < 5; i++) blade(4, 0, 4 + Math.cos(i * .5 - 1) * 9, Math.sin(i * .5 - 1) * 9, 4 + Math.cos(i * .5 - 1) * (12 + q * 14), Math.sin(i * .5 - 1) * (12 + q * 14), 1.6, '#ffc2d1'); },
  /* cries */
  lion(f, q) {                                    // the breath itself: walls of air leaving the jaws, and the dust they push along the ground
    const d = f.facing || f.dir, o = f.with ? f.with.o : null, floor = o ? o.y + o.h - f.y : 7, mx = d * 2, my = -5, look = G.biome || BIOMES[1], sand = mixHex(look.top, '#fff0cc', .55), t = f.age;
    const lift = -.1; softGlow(mx + d * (14 + easeOut(q) * 34), my - 3, 24 + easeOut(q) * 22, '#fff0cc', .5 * (1 - q)); ctx.save(); ctx.translate(mx, my); ctx.scale(d, 1); ctx.translate(-mx, -my);
    ctx.translate(mx, my); ctx.lineCap = 'round';
    for (let n = 0; n < 5; n++) {                                          // one pressure front after another, each a little ragged, thinning as it spreads
      const u = clamp((q - n * .1) / .62, 0, 1); if (u <= 0 || u >= 1) continue; const r = 9 + easeOut(u) * 82, w = .52 - u * .08, shake = Math.sin(t * 70 + n * 2) * .03, fade = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u);
      ctx.save(); ctx.globalAlpha *= Math.min(1, fade * 1.15); crescent(r, lift - w + shake, lift + w + shake, 2.8 + (1 - u) * 3.6, n % 2 ? '#ffe7b4' : '#fffaf0'); ctx.globalAlpha *= .5; crescent(r - 5, lift - w * .7 - shake, lift + w * .7 - shake, 1.6, '#c98a4a'); ctx.restore();
    }
    for (let i = 0; i < 11; i++) { const s = hash2(i, f.seed | 0), u = (q * 1.7 + s * .5) % 1, ang = lift + (hash2(f.seed | 0, i) - .5) * 1.05, r = 12 + u * 78, l = 5 + s * 9; ctx.strokeStyle = 'rgba(255,248,225,' + (1 - u) * (1 - q) * .75 + ')'; ctx.lineWidth = .8 + s * .7; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r); ctx.lineTo(Math.cos(ang) * (r + l), Math.sin(ang) * (r + l)); ctx.stroke(); }
    ctx.restore();
    for (const side of [-1, 1]) {                                          // it is felt on every side: a low roll of dust, and whatever was lying about
      const reach = easeOut(q) * (side === d ? 92 : 74); for (let i = 0; i < 6; i++) { const u = 1 - i * .13, x = side * (8 + reach * u), r = (2.4 + q * 4.6) * (1 - i * .11), y = floor - r * .55 - Math.abs(Math.sin(i * 1.9 + t * 14)) * 2.6 * (1 - q); ctx.save(); ctx.globalAlpha *= (1 - q) * (.8 - i * .1); disc(ctx, x, y, r * 1.35, r, '#a07a4e'); disc(ctx, x - side * .6, y - .9, r * 1.1, r * .76, sand); ctx.restore(); }
      for (let i = 0; i < 4; i++) { const s = hash2(i + 5, f.seed | 0), x = side * (14 + easeOut(q) * (50 + s * 48)), y = floor - 3 - Math.sin(clamp(q * 1.25, 0, 1) * Math.PI) * (9 + s * 17); leaf(x, y, 1.6 + s, q * 9 + i * 2, i % 2 ? look.top : '#c98f3e'); }
    }
  },
  hyena(f, q) {                                   // jagged laughter rippling outward
    for (let n = 0; n < 3; n++) {
      const r = 14 + easeOut(clamp(q * 1.3 - n * .15, 0, 1)) * 74;
      ctx.strokeStyle = n % 2 ? '#d6ff5c' : '#b36bff'; ctx.lineWidth = 2.2 - n * .4; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, z = r + (i % 2 ? 5 : -3); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * z, Math.sin(a) * z * .66); }
      ctx.stroke();
    }
    scatter(f, 6, (i, a, b) => { const t = i / 6 * TAU + a, r = 24 + q * 56; text(i % 2 ? 'HA' : 'HEH', Math.cos(t) * r, Math.sin(t) * r * .6 + Math.sin(q * 20 + i) * 3, 8 + b * 4, i % 2 ? '#eaff9a' : '#d9b3ff', 'center'); });
  },
  /* flyers on the ground */
  bird(f, q) { scatter(f, 8, (i, a, b) => featherShape((a - .5) * 46 * easeOut(q), -8 - b * 22 * easeOut(q) + q * q * 26, 5, a * 6 + q * 5, i % 2 ? '#4da6ff' : '#bfe3ff')); },
  hawk(f, q) { scatter(f, 8, (i, a, b) => featherShape((a - .5) * 56 * easeOut(q), -8 - b * 24 * easeOut(q) + q * q * 30, 7, a * 6 + q * 4, i % 2 ? '#c4561f' : '#ffd08a')); },
  bat(f, q) { for (let n = 0; n < 3; n++) { ctx.strokeStyle = n % 2 ? '#e2c4ff' : '#9a5cf0'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 6 + q * 34 + n * 7, Math.PI, TAU); ctx.stroke(); } },
  owl(f, q) { scatter(f, 8, (i, a, b) => featherShape((a - .3) * 50 * easeOut(q), (b - .5) * 36 * easeOut(q) + q * q * 16, 5, a * 6 + q * 4, i % 2 ? '#e8f1ff' : '#b9a58a')); }
};

function crescentAt(x, y, r, a0, a1, w, color) { ctx.save(); ctx.translate(x, y); crescent(r, a0, a1, w, color); ctx.restore(); }

function bubble(x, y, r) {
  ctx.strokeStyle = 'rgba(190,235,255,.95)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  disc(ctx, x - r * .35, y - r * .35, r * .28, r * .28, '#fff');
}

/* ---- rushes: drawn along the path Orion actually travels ---- */
const RUSH = { cheetah: ['#ffb02e', '#fff0b0'], wolf: ['#6f9bff', '#e8f1ff'], fox: ['#ff5a1f', '#ffd23f'], hedgehog: ['#8a6a48', '#f3e6cf'], penguin: ['#62c8ff', '#f4fdff'], bird: ['#2f86e8', '#bfe3ff'], hawk: ['#c4561f', '#ffd08a'], bat: ['#7a3fd0', '#e2c4ff'] };

function drawRush(f, q) {
  const [a, b] = RUSH[f.who] || ['#62eaff', '#ffffff'], tr = f.trail, p = f.owner || G.player, fade = 1 - q;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, d = f.dir;
  for (let pass = 0; pass < 2; pass++) {          // ribbon
    for (let i = 1; i < tr.length; i++) {
      const k = i / tr.length;
      ctx.strokeStyle = pass ? b : a; ctx.lineWidth = (pass ? 4 : 11) * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tr[i - 1][0], tr[i - 1][1]); ctx.lineTo(tr[i][0], tr[i][1]); ctx.stroke();
    }
  }
  const along = (i, n) => tr[Math.floor((i + .5) / n * tr.length)] || [cx, cy];
  if (f.who === 'cheetah') {
    scatter(f, 9, (i, u, v) => { const [x, y] = along(i, 9); disc(ctx, x, y + (u - .5) * 16, 2 + v, 1.8, '#3d2406'); });
    for (let i = -2; i <= 2; i++) blade(cx - d * 10, cy + i * 5, cx - d * 30, cy + i * 7, cx - d * (46 + hash2(i, f.seed | 0) * 26), cy + i * 6, 2, i % 2 ? '#fff0b0' : '#ffb02e');
  } else if (f.who === 'fox') {
    scatter(f, 14, (i, u, v) => { const [x, y] = along(i, 14), r = (3 + v * 3) * (.4 + i / 20); blade(x, y + r, x + (u - .5) * 8, y - r, x - d * 3, y - r * 2.4 - Math.sin(G.time * 18 + i) * 2, r * .8, i % 3 ? '#ff8a1f' : '#ffe45c'); });
  } else if (f.who === 'wolf') {                  // moonlit jaws snapping ahead
    const x = cx + d * 17, gap = 3 + Math.abs(Math.cos(f.age * 16)) * 8;
    softGlow(x, cy, 22, '#8fb4ff', .7 * fade);
    for (const s of [-1, 1]) {
      crescentAt(x - d * 6, cy + s * gap, 12, d > 0 ? (s > 0 ? .1 : -1.7) : (s > 0 ? 1.5 : -3.2), d > 0 ? (s > 0 ? 1.6 : -.1) : (s > 0 ? 3 : -1.6), 4, '#e8f1ff');
      for (let i = 0; i < 3; i++) poly(ctx, [[x + d * (i * 4 - 4), cy + s * (gap + 3)], [x + d * (i * 4 - 2), cy + s * (gap - 3)], [x + d * (i * 4), cy + s * (gap + 3)]], '#fff');
    }
  } else if (f.who === 'hedgehog') {              // spinning ring of quills
    for (let i = 0; i < 14; i++) { const t = i / 14 * TAU + f.age * 26 * d; blade(cx + Math.cos(t - .3) * 8, cy + Math.sin(t - .3) * 8, cx + Math.cos(t) * 13, cy + Math.sin(t) * 13, cx + Math.cos(t + .15) * 18, cy + Math.sin(t + .15) * 18, 2.4, i % 2 ? '#f3e6cf' : '#6b4a2c'); }
  } else if (f.who === 'penguin') {
    const fy = p.y + p.h;
    scatter(f, 12, (i, u, v) => { const [x] = along(i, 12); shard(x, fy - u * 4, 2 + v * 3, -.9 * d, '#cfeeff'); });
    for (let i = 0; i < 6; i++) { const k = (f.age * 4 + i / 6) % 1; fourPoint(cx + d * 8 - d * k * 26, fy - 2 - Math.sin(k * Math.PI) * 12, 3 * (1 - k) + .5, '#fff'); }
  } else if (f.who === 'bat') {
    for (let i = 0; i < 3; i++) { const k = (f.age * 3 + i / 3) % 1; ctx.strokeStyle = 'rgba(210,170,255,' + (1 - k) * fade + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, 8 + k * 22, .2, Math.PI - .2); ctx.stroke(); }
  } else {                                        // bird and hawk: swept wings and loose feathers
    const s = f.who === 'hawk' ? 1.4 : 1;
    for (const w of [-1, 1]) blade(cx, cy + 6, cx + w * 14 * s, cy - 6 * s, cx + w * 26 * s, cy - 22 * s, 5 * s, b);
    scatter(f, 7, (i, u, v) => { const [x, y] = along(i, 7); featherShape(x + (u - .5) * 18, y, 4 * s, u * 6 + f.age * 8, i % 2 ? a : b); });
  }
}

function drawHitSpark(f, q) {
  const k = easeOut(q);
  softGlow(0, 0, 20, f.color, .8 * (1 - q));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; blade(Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 12, Math.sin(a) * 12, Math.cos(a) * (12 + k * 14), Math.sin(a) * (12 + k * 14), 3 * (1 - q), '#fff'); }
  scatter(f, 5, (i, a, b) => fourPoint((a - .5) * 40 * k, (b - .5) * 34 * k, 3 * (1 - q) + .5, f.color));
}

function drawGuard(f, q) {
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ff9aa9';
  for (let n = 0; n < 2; n++) { ctx.beginPath(); ctx.ellipse(0, 10, f.reach * .7 + n * 6 + q * 8, f.reach * .5 + n * 4 + q * 6, 0, Math.PI, TAU); ctx.stroke(); }
  for (let i = 0; i < 5; i++) fourPoint(Math.cos(Math.PI + i * .78) * f.reach * .75, 10 + Math.sin(Math.PI + i * .78) * f.reach * .55, 4 * (1 - q), '#fff');
}

/* what shakes the ground stays on that ground: nothing past a ledge or into a wall */
function onLand(g) { ctx.beginPath(); ctx.rect(g.l, g.y - 90, g.r - g.l, 100); ctx.clip(); }

function drawAttackArt() {
  if (!G.fx) return;
  for (const f of G.fx) {
    if (f.kind !== 'art') continue;
    const q = clamp(f.age / f.life, 0, 1);
    ctx.save();
    ctx.globalAlpha = 1 - q * q;
    if (f.trail) {
      const p = f.owner || G.player;
      if (p && (f.owner ? !p.dead && p.state !== 'dazed' : p.form === f.who) && f.age < f.life * .7) { f.trail.push([p.x + p.w / 2 - p.dir * 6, p.y + p.h / 2]); if (f.trail.length > 14) f.trail.shift(); }
      if (p) drawRush(f, q);
    } else {
      const c = f.with; let dir = f.dir;
      if (c && !c.o.dead && c.o.form === c.form) { const back = c.o.dir !== c.face ? -1 : 1; f.x = c.o.x + c.o.w / 2 + c.x * back; f.y = c.o.y + c.o.h / 2 + c.y; dir *= back; }
      if (f.land && !f.who) onLand(f.land);
      f.facing = dir;
      ctx.translate(f.x, f.y);
      if (f.move === 'guard') drawGuard(f, q);
      else if (!f.who) drawHitSpark(f, q);
      else if (STRIKE_ART[f.who]) {
        const ring = f.who === 'lion' || f.who === 'hyena';
        if (!ring) ctx.scale(dir, 1);
        STRIKE_ART[f.who](f, q);
      }
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawEffects__attackArt(previous) { previous(); drawAttackArt(); drawCoinPops(); }

/* thrown things look like what they are, and leave their own trail and splash */

function Shot_draw__attackArt(previous) {
  if (!['acorn', 'banana', 'bubble', 'spit', 'sting'].includes(this.kind)) return previous.call(this);
  const x = this.x + this.w / 2, y = this.y + this.h / 2, t = this.t, ang = Math.atan2(this.vy, this.vx), d = this.vx < 0 ? -1 : 1;
  const back = k => [x - this.vx * k, y - this.vy * k + this.d.grav * k * k / 2];
  ctx.save();
  if (this.kind === 'acorn') {
    for (let i = 1; i < 4; i++) { const [a, b] = back(i * .03); leaf(a, b + Math.sin(t * 20 + i * 2) * 3, 3.2 - i * .5, t * 9 + i, i % 2 ? '#e8873a' : '#f2c14e'); }
    ctx.translate(x, y); ctx.rotate(t * 14 * d);
    disc(ctx, 0, 1, 4, 5, '#c98a45'); disc(ctx, -1.3, 0, 1.2, 2, '#f0c084'); disc(ctx, 0, -3, 5, 2.6, '#6b4224'); ctx.fillStyle = '#6b4224'; ctx.fillRect(-1, -8, 2, 3);
  } else if (this.kind === 'banana') {
    for (let i = 1; i < 4; i++) { const [a, b] = back(i * .025); ctx.globalAlpha = .45 - i * .1; crescentAt(a, b, 7, t * 16 - i, t * 16 - i + 3.4, 4, '#ffe135'); }
    ctx.globalAlpha = 1; ctx.translate(x, y); ctx.rotate(t * 16 * d);
    crescent(8, -.2, 3.3, 6, '#b08900'); crescent(7.2, 0, 3.1, 4.4, '#ffe135');
  } else if (this.kind === 'bubble') {
    for (let i = 1; i < 4; i++) { const [a, b] = back(i * .045); bubble(a, b + Math.sin(t * 9 + i) * 3, 4 - i); }
    const r = 7 + Math.sin(t * 12);
    disc(ctx, x, y, r, r, 'rgba(150,215,255,.35)'); bubble(x, y, r);
    ctx.strokeStyle = '#d9c2ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r - 2, .3, 1.9); ctx.stroke();
  } else if (this.kind === 'spit') {
    for (let i = 4; i > 0; i--) { const [a, b] = back(i * .018); disc(ctx, a, b + Math.sin(t * 30 + i) * 1.2, 4 - i * .7, 3.4 - i * .6, '#8fd65f'); }
    ctx.translate(x, y); ctx.rotate(ang); disc(ctx, 0, 0, 5.5, 4, '#7ac943'); disc(ctx, 1.5, -1, 2.5, 1.6, '#e6ffc8');
  } else {
    softGlow(x, y, 13, '#ff3d7f', .8);
    ctx.translate(x, y); ctx.rotate(ang);
    blade(-20, 0, -8, -4, -2, 0, 3, 'rgba(255,93,115,.6)'); blade(-14, 3, -8, 3, -2, 1, 1.5, '#c04bff');
    poly(ctx, [[-4, -3.5], [9, 0], [-4, 3.5], [-1, 0]], '#ff5d73'); poly(ctx, [[0, -1.2], [8, 0], [0, 1.2]], '#ffe0e8');
  }
  ctx.restore();
}

const SPLASH = { acorn: ['#c98a45', '#f2c14e'], banana: ['#ffe135', '#fff3a0'], bubble: ['#bfefff', '#ffffff'], spit: ['#9fe870', '#e6ffc8'], sting: ['#ff5d73', '#c04bff'] };

function Shot_update__attackArt(previous, dt) {
  previous.call(this, dt);
  if (this.dead && SPLASH[this.kind] && this.life > 0) {
    const [a, b] = SPLASH[this.kind], x = this.x + this.w / 2, y = this.y + this.h / 2;
    abilityFX('ring', x, y, 1, a);
    burst(x, y, b, 7, 90);
  }
}

/* ---------- spawn spots are little animal dens that belong to their biome ---------- */
const DENS = {
  grass:   { rock: '#8b9a86', lit: '#b4c2a4', dark: '#5d6b5c', tuft: '#4f9a3e', dust: '#b9d98a', extra: 'flowers' },
  savanna: { rock: '#a9764e', lit: '#d09d68', dark: '#6f482f', tuft: '#d9a93f', dust: '#e8c07a', extra: 'branch' },
  forest:  { rock: '#6d7466', lit: '#939b83', dark: '#444b40', tuft: '#3f7a3a', dust: '#9ab874', extra: 'mushrooms' },
  ice:     { rock: '#b8d4e8', lit: '#f4fbff', dark: '#7fa6c6', tuft: '#dff4ff', dust: '#eaf8ff', extra: 'shards' },
  desert:  { rock: '#c59a62', lit: '#e6c088', dark: '#8d6840', tuft: '#9a8a4a', dust: '#ecd09a', extra: 'bones' },
  void:    { rock: '#3b3150', lit: '#5a4a76', dark: '#221c30', tuft: '#4a3a66', dust: '#8a70b0', extra: 'shards' }
};

Shrine.prototype.spawn = function () {
  if (this.pool) { const n = this.pool.length; if (this.sent) this.turn = (this.turn + 1) % n; this.sent = true; this.kind = this.king && Math.random() < .12 ? RARE_OF[G.biomeIndex] : this.pool[this.turn]; }
  if (this.asleep()) return;
  this.enemy = new Enemy(this.kind, this.x + 1, this.y, this); this.enemy.calm = !!this.pool;
  G.enemies.push(this.enemy);
  const c = DENS[G.biome.key] || DENS.grass;
  burst(this.x + 8, this.y - 4, c.dust, 9, 45);                 // a kick of local dust
  burst(this.x + 8, this.y - 10, '#9a5fd0', 4, 35);
};

function denStone(x, y, rx, ry, c) {
  poly(ctx, [[x - rx, y], [x - rx * .8, y - ry * .7], [x - rx * .2, y - ry], [x + rx * .6, y - ry * .8], [x + rx, y]], c.rock);
  poly(ctx, [[x - rx * .8, y - ry * .7], [x - rx * .2, y - ry], [x + rx * .6, y - ry * .8], [x, y - ry * .55]], c.lit);
  ctx.fillStyle = c.dark; ctx.fillRect(x - rx, y - 1, rx * 2, 1);
}

Shrine.prototype.draw = function () {
  if (this.asleep() && !this.enemy && Math.abs(G.player.x - this.x) < 90) if (firstSight('owl-sleeps', G.level)) text('Owl sleeps until night', this.x + 8, this.y - 34, 7, '#d9e9ff', 'center');
  const c = DENS[G.biome.key] || DENS.grass, x = Math.round(this.x + 8), y = Math.round(this.y);
  ctx.save();
  disc(ctx, x, y, 19, 2.5, 'rgba(30,20,20,.22)');               // trodden earth
  denStone(x - 15, y, 7, 10, c);
  denStone(x + 15, y, 6, 7, c);
  denStone(x + 8, y, 3.5, 3.5, c);
  ctx.strokeStyle = c.tuft; ctx.lineWidth = 1;
  for (const [dx, h] of [[-22, 6], [-9, 5], [20, 7]]) for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + dx + i, y); ctx.lineTo(x + dx + i * 3 + Math.sin(this.t * 1.6 + dx) * .7, y - h + Math.abs(i) * 2); ctx.stroke();
  }
  if (c.extra === 'mushrooms') for (const [dx, s] of [[-7, 1], [-3, .7]]) { ctx.fillStyle = '#e9dcc0'; ctx.fillRect(x + dx, y - 4 * s, 1.5, 4 * s); disc(ctx, x + dx + .7, y - 4 * s, 3 * s, 2 * s, '#c25b45'); }
  if (c.extra === 'flowers') for (const [dx, col] of [[-6, '#fff1a8'], [5, '#ffffff']]) { ctx.fillStyle = c.tuft; ctx.fillRect(x + dx, y - 4, 1, 4); disc(ctx, x + dx + .5, y - 4.5, 1.8, 1.8, col); }
  if (c.extra === 'shards') for (const [dx, h] of [[-8, 9], [-5, 5], [12, 6]]) poly(ctx, [[x + dx - 2, y], [x + dx, y - h], [x + dx + 2, y]], 'rgba(225,246,255,.85)');
  if (c.extra === 'branch') { ctx.strokeStyle = '#c9b08a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 8, y - 1); ctx.lineTo(x + 5, y - 3); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + 1, y - 6); ctx.stroke(); }
  if (c.extra === 'bones') { ctx.fillStyle = '#efe6cf'; ctx.fillRect(x - 6, y - 2.5, 9, 1.5); for (const dx of [-7, 3]) disc(ctx, x + dx, y - 1.8, 1.4, 1.8, '#efe6cf'); }
  // a paw print carved in the tall stone
  const k = c.dark;
  disc(ctx, x - 15, y - 3.6, 2, 1.6, k);
  for (const [dx, dy] of [[-2.4, -6], [0, -7], [2.4, -6]]) disc(ctx, x - 15 + dx, y + dy, .9, .9, k);
  // only while the next animal is on its way do shadow wisps gather
  if (!this.enemy && !this.asleep() && this.timer < 2.5) {
    const near = 1 - clamp(this.timer / 2.5, 0, 1);
    for (let i = 0; i < 6; i++) {
      const u = (this.t * .9 + i / 6) % 1, a = i * 1.9 + this.t * 2.2, r = (1 - u) * 18;
      ctx.globalAlpha = near * Math.sin(u * Math.PI) * .85;
      const wx = x + Math.cos(a) * r, wy = y - 6 - u * 8 + Math.sin(a) * r * .25;
      ctx.strokeStyle = '#4b2a70'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';   // trailing smoke, not dots
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + Math.sin(a) * 4, wy + 3, wx + Math.sin(a) * 7, wy + 1); ctx.stroke();
    }
  }
  ctx.restore();
};

/* a plump little glow worm on its thread */
function drawGlowWorm(x, y, t) {
  softGlow(x, y, 15, '#c8ff70', .55 + Math.sin(t * 4) * .15);
  ctx.strokeStyle = 'rgba(225,255,200,.45)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x - 1, y - 22); ctx.lineTo(x - 1, y - 4); ctx.stroke();
  for (let i = 4; i >= 0; i--) {                      // tail first, so the head sits on top
    const a = -1.9 + i * .72 + Math.sin(t * 3 + i) * .08, px = x + Math.cos(a) * 4, py = y + Math.sin(a) * 4;
    disc(ctx, px, py, 2.7 - i * .2, 2.7 - i * .2, i === 4 ? '#f6ffd0' : i % 2 ? '#9fd64a' : '#c5f26a');
  }
  const hx = x + Math.cos(-1.9) * 4, hy = y + Math.sin(-1.9) * 4;
  disc(ctx, hx - .9, hy - .5, .7, .7, '#22300c'); disc(ctx, hx + .9, hy - .5, .7, .7, '#22300c');
}

/* menus, title, story and results share the level's pixel look */

function frameDraw__pixelLook(previous, dt) {
  if (G.screen === 'play' || G.screen === 'logo' || G.screen === 'title') return previous(dt);   // intro and title stay sharp
  pixelText = []; backdropHeld = false;
  const out = previous(dt);
  if (pixelText) pixelate();
  return out;
}

/* enemy throws are proper pixel sprites too, not coloured squares */
const SHOT_ART = {
  dark:   { pal: { o: '#2a0044', m: '#8b2bd6', l: '#c04bff', w: '#f4d9ff' }, rows: ['...oooo...', '.oommmmoo.', '.ommllllmo', 'ommlwwllmo', 'omllwwllmo', 'omllllllmo', 'ommlllllmo', '.ommllmmo.', '.oommmmoo.', '...oooo...'] },
  rock:   { pal: { o: '#3b3631', m: '#7d746a', l: '#9d9488', w: '#cfc8bd' }, rows: ['...oooo....', '..ollllooo.', '.olwwllllmo', 'olwwllllmmo', 'ollllmllmmo', 'ommllmmllmo', 'ommmllllmmo', '.ommmmlmmo.', '..oommmmoo.', '....oooo...'] },
  carrot: { pal: { o: '#7a3600', m: '#e0700c', l: '#ff8c1a', w: '#ffc27a', g: '#2f8f2f', h: '#6fd35a' }, rows: ['gh...........', '.ghgoooo.....', 'gggolwwlloo..', '.hholllllmmo.', 'gggolmllmmmmo', '.ghgoooooooo.'] },
  icicle: { pal: { o: '#3f86b5', m: '#8fd0ee', l: '#d9f6ff', w: '#ffffff' }, rows: ['oooooooo', 'olwwllmo', 'olwllmmo', '.olwlmo.', '.olllmo.', '..olmo..', '..olmo..', '...oo...'] }
};

function Shot_draw__pixelLook(previous) {
  const a = SHOT_ART[this.kind];
  if (!a) return previous.call(this);
  const w = a.rows[0].length, h = a.rows.length;
  ctx.save();
  ctx.translate(Math.round(this.x + this.w / 2), Math.round(this.y + this.h / 2));
  if (this.kind === 'rock' || this.kind === 'dark') ctx.rotate(Math.floor(this.t * 10) * Math.PI / 2 * (this.vx < 0 ? -1 : 1));
  else if (this.kind === 'carrot' && this.vx < 0) ctx.scale(-1, 1);
  a.rows.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') { ctx.fillStyle = a.pal[row[i]]; ctx.fillRect(i - (w >> 1), j - (h >> 1), 1, 1); } });
  ctx.restore();
}

function drawStar__pixelLook(previous, x, y, r, t, color) {
  if (G.screen !== 'title' && G.screen !== 'logo') return previous(x, y, r, t, color);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * .25); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  ctx.closePath(); ctx.fillStyle = color || '#ffe45c'; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(60,30,0,.7)'; ctx.stroke(); ctx.restore();
}

function drawBackground__sharpScenery(previous, b, camX, camY, t) {
  previous(b, camX, camY, t);
  if (pixelText) sharpBackdrop();
}

/* every level opens in broad daylight; the sixth of each biome opens at dusk, so night animals stay easy to find */

function startLevel__daylight(previous, b, l) {
  Save.dayClock = l === 5 ? DAY_CYCLE * .61 : 0;
  return previous(b, l);
}
