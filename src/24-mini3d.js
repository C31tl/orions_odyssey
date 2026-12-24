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

  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const d = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / d, a[1] / d, a[2] / d]; };

  /* a smooth skin stretched over rings: nodes are [x, y, z, rx, ry]; paint(i, k) gives each patch its colour */
  /* extra rings along a gentle curve, so a body bends instead of kinking */
  function curve(nodes, steps) {
    const out = [], at = i => nodes[Math.max(0, Math.min(nodes.length - 1, i))];
    for (let i = 0; i < nodes.length - 1; i++) for (let s = 0; s < steps; s++) {
      const u = s / steps, p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      const q = [0, 1, 2, 3, 4].map(k => { const a = p0[k] ?? p0[3], b = p1[k] ?? p1[3], c = p2[k] ?? p2[3], d = p3[k] ?? p3[3];
        return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); });
      q[3] = Math.max(.005, q[3]); q[4] = Math.max(.005, q[4]); q.seg = i;
      out.push(q);
    }
    const last = nodes[nodes.length - 1].slice(); last[4] = last[4] ?? last[3]; last.seg = nodes.length - 2;
    out.push(last);
    return out;
  }

  function tube(nodes, paint, opt) {
    opt = opt || {};
    if (opt.smooth) nodes = curve(nodes, opt.smooth);
    const n = opt.sides || 9, rings = [];
    let side = [1, 0, 0];
    for (let i = 0; i < nodes.length; i++) {
      const t = unit(sub3(nodes[Math.min(nodes.length - 1, i + 1)], nodes[Math.max(0, i - 1)]));
      let s0 = cross([0, 1, 0], t);
      if (Math.hypot(...s0) < .25) s0 = cross(t, cross(side, t));      // nearly upright: keep the last side
      side = unit(s0);
      const up = unit(cross(t, side)), [x, y, z, rx, ry] = nodes[i], ring = [];
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU - Math.PI / 2, c = Math.cos(a) * rx, d = Math.sin(a) * (ry === undefined ? rx : ry);
        ring.push([x + side[0] * c + up[0] * d, y + side[1] * c + up[1] * d, z + side[2] * c + up[2] * d]);
      }
      rings.push(ring);
    }
    const color = typeof paint === 'string' ? () => paint : paint;
    for (let i = 0; i < rings.length - 1; i++) {
      const mid = [0, 1, 2].map(j => (nodes[i][j] + nodes[i + 1][j]) / 2);
      for (let k = 0; k < n; k++) {
        const q = [rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k]];
        const c = [0, 1, 2].map(j => (q[0][j] + q[1][j] + q[2][j] + q[3][j]) / 4);
        let nm = unit(cross(sub3(q[2], q[0]), sub3(q[3], q[1])));
        const out = sub3(c, mid);
        if (nm[0] * out[0] + nm[1] * out[1] + nm[2] * out[2] < 0) nm = [-nm[0], -nm[1], -nm[2]];
        if ((cam.x - c[0]) * nm[0] + (cam.y - c[1]) * nm[1] + (cam.z - c[2]) * nm[2] <= 0) continue;
        const toLight = nm[0] * LIGHT[0] + nm[1] * LIGHT[1] + nm[2] * LIGHT[2];
        const lit = opt.smooth ? .9 + .24 * toLight : .68 + .5 * Math.max(0, toLight);   // fur and feathers shade softly
        face(q, color(nodes[i].seg ?? i, k), { k: lit * (opt.k || 1), alpha: opt.alpha, bias: opt.bias, floor: opt.floor });
      }
    }
    if (opt.caps !== false) for (const i of [0, rings.length - 1]) if (nodes[i][3] > .03) face(rings[i], color(nodes[i].seg ?? Math.max(0, i - 1), 0), { k: .85 * (opt.k || 1), alpha: opt.alpha, bias: opt.bias });
  }

  /* an egg shape, long along z */
  function egg(x, y, z, rx, ry, rz, paint, opt) {
    const nodes = [];
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + i / 6 * Math.PI, r = Math.max(.04, Math.cos(a));
      nodes.push([x, y, z + Math.sin(a) * rz, rx * r, ry * r]);
    }
    tube(nodes, paint, opt && opt.smooth ? Object.assign({}, opt, { smooth: 2 }) : opt);
  }

  /* a lumpy stone or bush, never quite the same twice */
  function lump(x, y, z, r, seed, color, tall) {
    const nodes = [], h = r * (tall || 1);
    for (let i = 0; i <= 4; i++) {
      const u = i / 4, w = r * [1, 1.12, .95, .66, .08][i] * (.82 + hash2(seed, i) * .36);
      nodes.push([x + (hash2(seed, i + 9) - .5) * r * .35, y + u * h * 1.5, z + (hash2(seed, i + 17) - .5) * r * .35, w, w]);
    }
    tube(nodes, (i, k) => (hash2(seed + i, k) > .7 ? hexShade(color, 18) : color), { sides: 7, caps: false });
  }

  /* a marking on a skin: drawn only where that side faces the camera */
  function dot(p, n, r, color) {
    if ((cam.x - p[0]) * n[0] + (cam.y - p[1]) * n[1] + (cam.z - p[2]) * n[2] <= 0) return;
    ball(p[0], p[1], p[2], r, color, { flat: true, bias: -.32 });
  }

  return { begin, face, box, ball, spot, project, end, tube, egg, lump, dot };
})();

/* ---------- a finger or mouse held on the screen ---------- */
const Finger = { down: false, x: 0, y: 0, sx: 0, sy: 0, id: null, tapped: false, extra: null };

function fingerAt(e) {
  const r = canvas.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * VW - (VW - BASE_W) / 2, (e.clientY - r.top) / r.height * VH - (VH - BASE_H) / 2];
}
canvas.addEventListener('pointerdown', e => {
  if (Finger.down) { Finger.extra = fingerAt(e); return; }
  [Finger.x, Finger.y] = fingerAt(e);
  Finger.sx = Finger.x; Finger.sy = Finger.y; Finger.down = true; Finger.tapped = true; Finger.id = e.pointerId;
});
canvas.addEventListener('pointermove', e => { if (Finger.down && e.pointerId === Finger.id) [Finger.x, Finger.y] = fingerAt(e); });
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, e => { if (e.pointerId === Finger.id) Finger.down = false; });
window.addEventListener('blur', () => { Finger.down = false; });
