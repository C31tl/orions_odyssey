/* =====================================================================
   24  A SMALL 3D DRAWER
   Flat-shaded low-poly shapes on the 2D canvas, drawn far to near.
   x is right, y is up, z is away from the viewer.
   ===================================================================== */
const R3 = (() => {
  const NEAR = .4, LIGHT = [-.45, .8, -.4];
  let cam = null, cos = 1, sin = 0, cyaw = 1, syaw = 0, fog = null, under = [], items = [];
  const rgb = {};
  const parse = c => rgb[c] || (rgb[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

  function tint(color, k, z) {
    const c = parse(color), f = clamp((z - fog.near) / (fog.far - fog.near), 0, 1), to = parse(fog.color);
    return 'rgb(' + c.map((v, i) => Math.round(lerp(clamp(v * k, 0, 255), to[i], f))).join(',') + ')';
  }

  const toView = p => {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z;
    const x = dx * cyaw - dz * syaw, z0 = dx * syaw + dz * cyaw;
    return [x, dy * cos + z0 * sin, z0 * cos - dy * sin];
  };
  const toScreen = v => [W / 2 + cam.f * v[0] / v[2], cam.h - cam.f * v[1] / v[2]];

  function clipNear(vs) {
    const out = [];
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length], ina = a[2] >= NEAR, inb = b[2] >= NEAR;
      if (ina) out.push(a);
      if (ina !== inb) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), NEAR]); }
    }
    return out;
  }

  function begin(camera, fogColor, near, far) {
    cam = Object.assign({ yaw: 0, pitch: 0, f: 300, h: H / 2 }, camera);
    cos = Math.cos(cam.pitch); sin = Math.sin(cam.pitch); cyaw = Math.cos(cam.yaw); syaw = Math.sin(cam.yaw);
    fog = { color: fogColor, near, far }; under = []; items = [];
  }

  /* a flat face; floor faces are always painted before anything standing on them */
  function face(pts, color, opt) {
    opt = opt || {};
    const vs = clipNear(pts.map(toView));
    if (vs.length < 3) return;
    const z = vs.reduce((n, v) => n + v[2], 0) / vs.length;
    if (z > fog.far * 1.15) return;
    (opt.floor ? under : items).push({ z: z + (opt.bias || 0), s: vs.map(toScreen), c: tint(color, opt.k === undefined ? 1 : opt.k, z), a: opt.alpha });
  }

  /* a box, turned by yaw about its own upright axis */
  function box(x, y, z, w, h, d, color, yaw, opt) {
    const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0), p = [];
    for (let i = 0; i < 8; i++) {
      const lx = (i & 1 ? w : -w) / 2, ly = (i & 2 ? h : -h) / 2, lz = (i & 4 ? d : -d) / 2;
      p.push([x + lx * c + lz * s, y + ly, z - lx * s + lz * c]);
    }
    const faces = [[0, 1, 3, 2, 0, 0, -1], [5, 4, 6, 7, 0, 0, 1], [4, 0, 2, 6, -1, 0, 0], [1, 5, 7, 3, 1, 0, 0], [2, 3, 7, 6, 0, 1, 0], [4, 5, 1, 0, 0, -1, 0]];
    for (const [a, b, e, f, nx, ny, nz] of faces) {
      const n = [nx * c + nz * s, ny, -nx * s + nz * c], q = p[a];
      if ((cam.x - q[0]) * n[0] + (cam.y - q[1]) * n[1] + (cam.z - q[2]) * n[2] <= 0) continue;   // facing away
      const lit = .72 + .42 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      face([p[a], p[b], p[e], p[f]], color, Object.assign({}, opt, { k: lit }));
    }
  }

  /* a rounded lump: a disc with its own light and shade */
  function ball(x, y, z, r, color, opt) {
    opt = opt || {};
    const v = toView([x, y, z]);
    if (v[2] < NEAR || v[2] > fog.far * 1.1) return;
    const [sx, sy] = toScreen(v), sr = cam.f * r / v[2];
    items.push({ z: v[2] + (opt.bias || 0), ball: [sx, sy, sr, sr * (opt.tall || 1)], c: tint(color, 1, v[2]), lit: tint(color, 1.25, v[2]), dark: tint(color, .72, v[2]), a: opt.alpha, flat: opt.flat });
  }

  /* a soft shadow or marking on the floor */
  function spot(x, z, r, alpha, y) {
    const pts = [];
    for (let i = 0; i < 10; i++) pts.push([x + Math.cos(i / 10 * TAU) * r, y || .02, z + Math.sin(i / 10 * TAU) * r]);
    face(pts, '#101828', { alpha, bias: 0, floor: true });
  }

  function project(p) {
    const v = toView(p);
    return v[2] < NEAR ? null : [...toScreen(v), cam.f / v[2]];
  }

  function paint(q) {
    ctx.globalAlpha = q.a === undefined ? 1 : q.a;
    if (q.ball) {
      const [x, y, rx, ry] = q.ball;
      disc(ctx, x, y, rx, ry, q.flat ? q.c : q.dark);
      if (!q.flat) { disc(ctx, x - rx * .08, y - ry * .1, rx * .9, ry * .88, q.c); disc(ctx, x - rx * .32, y - ry * .38, rx * .36, ry * .3, q.lit); }
    } else {
      ctx.beginPath();
      q.s.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      ctx.fillStyle = q.c; ctx.fill();
      if (q.a === undefined) { ctx.strokeStyle = q.c; ctx.lineWidth = .6; ctx.stroke(); }   // hide seams
    }
  }

  function end() {
    for (const list of [under, items]) { list.sort((a, b) => b.z - a.z); list.forEach(paint); }
    ctx.globalAlpha = 1;
  }

  return { begin, face, box, ball, spot, project, end };
})();

/* ---------- a finger or mouse held on the screen ---------- */
const Finger = { down: false, x: 0, y: 0, sx: 0, sy: 0, id: null, tapped: false };

function fingerAt(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * VW - (VW - BASE_W) / 2, (e.clientY - r.top) / r.height * VH - (VH - BASE_H) / 2];
}
canvas.addEventListener('pointerdown', e => {
  if (Finger.down) return;
  [Finger.x, Finger.y] = fingerAt(e);
  Finger.sx = Finger.x; Finger.sy = Finger.y; Finger.down = true; Finger.tapped = true; Finger.id = e.pointerId;
});
canvas.addEventListener('pointermove', e => { if (Finger.down && e.pointerId === Finger.id) [Finger.x, Finger.y] = fingerAt(e); });
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, e => { if (e.pointerId === Finger.id) Finger.down = false; });
window.addEventListener('blur', () => { Finger.down = false; });
