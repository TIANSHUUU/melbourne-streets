// world.js：街道、建筑、咖啡馆、小巷。单位是米。
// 坐标：-x 西，+x 东，+z 南，-z 北。街面中线 z=0，建筑立面在 z=±5.6。
'use strict';
const FZ = 5.6, PAVE = .14;
let seed = 11;
const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[Math.floor(rnd(a.length))];

// Kit 把许多小几何体合并成一个网格，减少绘制次数
class Kit {
  constructor(shade) { this.p = []; this.n = []; this.c = []; this.shade = shade; }
  add(g, color, o = {}) {
    if (g.index) g = g.toNonIndexed();
    const m = new THREE.Matrix4().compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')),
      new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
    g.applyMatrix4(m); g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array, col = new THREE.Color(color);
    const j = this.shade ? 1 + (rnd() - .5) * .07 : 1;
    for (let i = 0; i < P.length; i += 3) {
      const y = P[i + 1], k = this.shade ? j * (.74 + .36 * Math.min(1, Math.max(0, y) / 17)) : 1;
      this.p.push(P[i], y, P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]);
      this.c.push(col.r * k, col.g * k, col.b * k);
    }
    return this;
  }
  // 盒子：x,z 是中心，y 是底面
  box(x, y, z, w, h, d, color, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), color, { x, y: y + h / 2, z, ...o }); }
  cyl(x, y, z, r1, r2, h, color, seg = 8, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), color, { x, y: y + h / 2, z, ...o }); }
  ball(x, y, z, r, color, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.d ?? 1), color, { x, y, z, ...o }); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return new THREE.Mesh(g, mat);
  }
}

// 发光的窗和灯：同时存白天和夜里两套颜色，由 uLit 混合
const DAY = { '#ffcb86': '#dcc39a', '#51476a': '#7c8c95', '#f3b36c': '#cdae80', '#7a628e': '#a9c6d2', '#4d4a70': '#8299a8' }, PANE = ['#a9c8d8', '#bfd6de', '#93b6c8', '#d6e3e4', '#b3c9d0'];
let paneN = 0;
class Glow extends Kit {
  constructor() { super(false); this.d = []; }
  add(g, color, o) {
    const n = this.p.length; super.add(g, color, o);
    const day = DAY[color] || (/^#(ffd08a|ffbe6e|ffdca6|6d5f8d|80668f|5c5a86|a87391)$/.test(color) ? PANE[(paneN = (paneN * 7 + 3) % 101) % 5] : '#f4ead6'), c = new THREE.Color(day);
    for (let i = n; i < this.p.length; i += 3) this.d.push(c.r, c.g, c.b); return this;
  }
  mesh(m) { const r = super.mesh(m); r.geometry.setAttribute('dayColor', new THREE.Float32BufferAttribute(this.d, 3)); return r; }
}

const canvasTex = (w, h, draw, rx, ry) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
};

function buildWorld(scene) {
  const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
  const basic = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), uLit = { value: 1 };
  basic.onBeforeCompile = s => { s.uniforms.uLit = uLit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dayColor;uniform float uLit;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor=mix(dayColor,color,uLit);'); };
  const W = new Kit(true), I = new Kit(false), L = new Glow();   // 室外、室内、发光
  const walls = [];      // 角色碰撞 {x0,x1,z0,z1}
  const solids = [];     // 镜头遮挡 {x0,x1,y0,y1,z0,z1}
  const solid = (x0, x1, z0, z1, y0 = 0, y1 = 30) => { if (y0 < 1.5) walls.push({ x0, x1, z0, z1 }); solids.push({ x0, x1, y0, y1, z0, z1 }); };
  const block = (x, z, w, d) => walls.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const flat = (tex, x, y, z, w, d) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m;
  };
  const sign = (text, x, y, z, w, h, ry, bg, fg, font = '700 90px Georgia,serif', lit = true) => {
    const t = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
      if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); }
      g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = [].concat(text); lines.forEach((s, i) => g.fillText(s, cw / 2, ch * (i + .54) / lines.length, cw * .92));
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new (lit ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ map: t, transparent: !bg, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m;
  };

  /* ---------- 地面 ---------- */
  const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,235,225' : '20,10,30'},${rnd(a)})`; g.fillRect(rnd(w), rnd(h), 2, 2); } };
  const road = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5c5a60'; g.fillRect(0, 0, w, h); speck(g, w, h, 1500, .16); }, 44, 2);
  const paving = (rx, ry) => canvasTex(256, 256, (g, w, h) => {
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
      const v = 112 + rnd(-13, 13); g.fillStyle = `rgb(${v},${v - 4},${v + 10})`; g.fillRect(c * 128 + (r % 2) * 64, r * 64, 126, 62);
    }
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#4b4556'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; speck(g, w, h, 900, .13);
  }, rx, ry);
  const cobble = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#37313f'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const v = 86 + rnd(-18, 22); g.fillStyle = `rgb(${v},${v - 2},${v + 14})`; g.beginPath(); g.roundRect(c * 56 + (r % 2) * 28 + 2, r * 32 + 2, 52, 28, 8); g.fill(); }
  }, 2, 13);
  flat(road, -36, 0, 0, 176, 6.4);
  for (const s of [-1, 1]) { flat(paving(74, 1.2), -36, PAVE, s * 4.4, 148, 2.4); W.box(-36, 0, s * 3.2, 148, PAVE + .01, .22, '#77717f'); }
  flat(road, 51, .002, 0, 18, 120);
  flat(cobble, -12.75, PAVE + .005, -19, 4.5, 26.8);
  for (const x of [48.6, 50.1, 52.6, 54.1]) W.box(x, .004, 0, .09, .02, 120, '#b9b2bd');

  /* ---------- 通用建筑 ---------- */
  const litC = ['#ffd08a', '#ffbe6e', '#ffdca6'], dimC = ['#6d5f8d', '#80668f', '#5c5a86', '#a87391'];
  function facade(o) {
    const { x0, x1, s, h, wall, trim, g = 4.2, fl = 4, cols = 4, depth = 13, shop, awn, far } = o;
    const w = x1 - x0, cx = (x0 + x1) / 2, at = out => s * (FZ - out);
    W.box(cx, 0, s * (FZ + depth / 2), w, h, depth, wall);
    if (x1 > -47 && x0 < 45) solid(x0, x1, s > 0 ? FZ : -FZ - depth, s > 0 ? FZ + depth : -FZ);
    W.box(cx, h, at(.05), w, .5, 1, trim); W.box(cx, h - .5, at(.12), w, .28, .5, trim); W.box(cx, g, at(.1), w, .32, .4, trim);
    const fh = (h - g - .8) / fl, cw = w / cols;
    for (let f = 0; f < fl; f++) for (let c = 0; c < cols; c++) {
      const x = x0 + cw * (c + .5), y = g + .55 + f * fh, ww = Math.min(cw * .62, 2.1), hh = fh * .66;
      if (!far) W.box(x, y - .12, at(.08), ww + .3, hh + .3, .2, trim).box(x, y - .2, at(.2), ww + .42, .12, .34, trim);
      L.box(x, y, at(.12), ww, hh, .18, rnd() < .34 ? pick(litC) : pick(dimC));
      if (!far) W.box(x, y, at(.21), .07, hh, .06, trim).box(x, y + hh * .55, at(.21), ww, .06, .06, trim);
    }
    if (far) return;
    for (let c = 0; c < cols + 1; c++) W.box(Math.min(x1 - .25, Math.max(x0 + .25, x0 + cw * c)), 0, at(.1), .5, g, .3, trim);
    const n = shop ? shop.length : 1, sw = w / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + sw * (i + .5), pw = sw - 1.5, lit = shop && shop[i];
      L.box(x, .75, at(.03), pw, 2.35, .1, lit ? '#ffcb86' : '#51476a');
      W.box(x, 0, at(.08), pw, .75, .24, trim).box(x, 3.1, at(.12), pw + .2, .16, .3, trim);
      for (let k = 1; k < 4; k++) W.box(x - pw / 2 + pw * k / 4, .75, at(.12), .08, 2.35, .1, trim);
      if (!lit) continue;
      for (let k = 0; k < 6; k++) W.box(x - pw / 2 + pw * (k + .5) / 6, .78, at(.1), rnd(.2, .42), rnd(.25, 1), .08, pick(['#8e4b3c', '#2f6c62', '#d9a15a', '#5d4a7d', '#c86a55']));
      sign(lit, x, 3.62, at(.31), Math.min(pw, 4), .62, s > 0 ? Math.PI : 0, null, '#fff0d8', '700 120px Georgia,serif');
      if (awn) for (let k = 0; k < 8; k++) W.box(x - pw / 2 + pw * (k + .5) / 8, 2.98, at(.72), pw / 8, .06, 1.3, k % 2 ? '#f6e3c8' : awn, { rx: s * .32 });
    }
  }
  // 南侧（Ross House 两边）
  facade({ x0: 8.4, x1: 24, s: 1, h: 17.5, wall: '#cfae93', trim: '#ecd6b8', fl: 4, cols: 5, shop: ['BOOKS', 'TAILOR'], awn: '#a9483f' });
  facade({ x0: 24.2, x1: 42, s: 1, h: 23, wall: '#77686f', trim: '#a8959a', fl: 6, cols: 6, shop: ['', 'NOODLES', ''] });
  facade({ x0: -25, x1: -8.4, s: 1, h: 21, wall: '#8d7a74', trim: '#d6c2ae', fl: 5, cols: 5, shop: ['WINE', ''], awn: '#59355c' });
  facade({ x0: -46, x1: -25.2, s: 1, h: 15.5, wall: '#c98c6e', trim: '#efcfa8', fl: 3, cols: 6, shop: ['', 'GALLERY', ''] });
  // 北侧
  facade({ x0: 22, x1: 42, s: -1, h: 13, wall: '#b8745c', trim: '#e9c6a2', fl: 3, cols: 6, shop: ['', 'RECORDS', ''] });
  facade({ x0: 5, x1: 21.8, s: -1, h: 11, wall: '#d7bda4', trim: '#6f7f78', fl: 2, cols: 5, shop: ['FLORIST', 'STATIONERY'], awn: '#2f6c62' });
  facade({ x0: -10.5, x1: 4.8, s: -1, h: 12.5, wall: '#75737c', trim: '#c9bcb0', fl: 3, cols: 5, shop: ['', 'SHOE REPAIR'], depth: 26.4 });
  facade({ x0: -32, x1: -15, s: -1, h: 14, wall: '#a9614f', trim: '#e2b892', fl: 3, cols: 5, shop: ['HATS', ''], depth: 26.4 });
  facade({ x0: -46, x1: -32.2, s: -1, h: 19, wall: '#97908f', trim: '#cfc6bc', fl: 5, cols: 4, shop: ['', ''] });
  // 街尾远处
  let x = -46;
  while (x > -122) { const w = rnd(13, 19); for (const s of [-1, 1]) facade({ x0: x - w, x1: x - .2, s, h: rnd(13, 26), wall: pick(['#a08a86', '#b98a76', '#8b858f', '#c3a68c']), trim: '#cbb8a8', fl: 5, cols: 5, far: true }); x -= w; }
  W.box(63, 0, 0, 6, 19, 120, '#a3928c');
  for (let z = -40; z < 40; z += 3.2) for (let y = 4; y < 17; y += 3.4) L.box(59.95, y, z, .1, 2, 1.7, rnd() < .4 ? pick(litC) : pick(dimC));
  for (const s of [-1, 1]) W.box(36, 0, s * 38, 12, 20, 38, '#948a8a');

  /* ---------- Ross House ---------- */
  const brick = '#a0604f', stone = '#dfbb8c', granite = '#908b92', iron = '#4a7568', C = [-5.33, 0, 5.33];
  const arcade = new THREE.Shape([[-8.3, 5], [8.3, 5], [8.3, 16.2], [-8.3, 16.2]].map(p => new THREE.Vector2(...p)));
  for (const c of C) {
    const q = new THREE.Path(); q.moveTo(c - 1.95, 5.5); q.lineTo(c - 1.95, 13.2); q.absarc(c, 13.2, 1.95, Math.PI, 0, true); q.lineTo(c + 1.95, 5.5); q.closePath(); arcade.holes.push(q);
    const ring = new THREE.Shape(); ring.absarc(c, 13.2, 2.35, 0, Math.PI, false); ring.absarc(c, 13.2, 1.95, Math.PI, 0, true);
    W.add(new THREE.ExtrudeGeometry(ring, { depth: .14, bevelEnabled: false, curveSegments: 12 }), '#c98a6a', { z: FZ - .13 });
    W.box(c, 15.1, FZ - .1, .5, .7, .3, stone);
  }
  W.add(new THREE.ExtrudeGeometry(arcade, { depth: 1, bevelEnabled: false, curveSegments: 12 }), brick, { z: FZ });
  W.box(0, 5, 13.6, 16.6, 15.4, 13.6, '#7a4840');                       // 主体
  solid(-8.4, 8.4, FZ, 20, 4.3, 30);
  // 底层：花岗岩基座 + 砂岩柱
  for (const px of [-7.8, -2.67, 2.67, 7.8]) {
    const w = Math.abs(px) > 7 ? 1.1 : 1.36;
    W.box(px, 0, FZ + .35, w + .24, .95, 1.15, granite); W.box(px, .95, FZ + .4, w, 3.4, .95, stone);
    W.box(px, 4.05, FZ + .35, w + .2, .32, 1.1, '#eccda0');
    for (let y = 1.6; y < 4; y += .62) W.box(px, y, FZ - .085, w, .04, .03, '#b08f69');
    W.box(px, 5.2, FZ - .03, .9, 8.2, .12, '#b56e57').box(px, 13.2, FZ - .08, 1.1, .3, .3, stone);
    solid(px - w / 2 - .1, px + w / 2 + .1, FZ - .2, FZ + .9, 0, 5);
  }
  W.box(0, 4.35, FZ + .4, 16.7, .75, 1.1, stone).box(0, 5.05, FZ + .3, 16.8, .16, 1.3, '#eccda0');
  // 铸铁弧形凸窗
  for (const c of C) for (let f = 0; f < 3; f++) {
    const y = 5.7 + f * 2.95, N = 5, R = 1.75, lit = rnd() < .5;
    W.box(c, y - .2, 6.4, 3.8, .22, .9, iron).box(c, y + 2.2, 6.4, 3.8, .3, .9, iron);
    for (let k = 0; k < N; k++) {
      const a = (k + .5) / N * Math.PI, wx = c - Math.cos(a) * R, wz = 6.85 - Math.sin(a) * .82, pw = 1.12 * (.55 + .45 * Math.sin(a));
      const ry = -Math.atan2(-Math.cos(a) * .82, Math.sin(a) * R) * 1;
      L.box(wx, y, wz, pw, 2.2, .05, lit ? pick(litC) : pick(dimC), { ry });
      const b = k / N * Math.PI; W.box(c - Math.cos(b) * R, y, 6.85 - Math.sin(b) * .84, .09, 2.25, .1, iron); W.box(wx, y + 1.45, wz - .03, pw, .07, .07, iron, { ry });
    }
  }
  for (const c of C) L.add(new THREE.CircleGeometry(1.9, 12, 0, Math.PI), '#7a628e', { x: c, y: 14.0, z: 6.6, ry: Math.PI, sy: .56 });
  // 四层：石柱、女像柱、大檐口、女儿墙柱廊
  W.box(0, 16.2, FZ + .5, 16.8, .35, 1.4, stone).box(0, 16.5, FZ + 1.2, 16.6, 3.2, .5, '#94574a');
  for (const c of C) for (const d of [-1.25, 0, 1.25]) { L.box(c + d, 16.8, FZ + .9, .95, 2.3, .1, rnd() < .5 ? pick(litC) : pick(dimC)); W.box(c + d, 17.9, FZ + .83, .95, .07, .08, '#6b4334'); }
  for (const c of C) for (const d of [-1.88, -.62, .62, 1.88]) W.cyl(c + d, 16.55, FZ + .35, .12, .15, 2.7, '#8f4d48', 8).box(c + d, 19.1, FZ + .35, .36, .16, .36, stone);
  for (const px of [-7.8, -2.67, 2.67, 7.8]) {                          // 女像柱（概括造型）
    W.cyl(px, 16.55, FZ + .2, .2, .32, 1.35, stone, 7).cyl(px, 17.85, FZ + .2, .27, .19, .65, stone, 7).ball(px, 18.72, FZ + .18, .2, stone).box(px, 18.9, FZ + .2, .5, .36, .5, '#eccda0');
    for (const s of [-1, 1]) W.box(px + s * .27, 18.15, FZ + .16, .1, .75, .12, stone, { rz: s * -.12 });
  }
  W.box(0, 19.25, FZ + .1, 17, .4, 1.8, stone).box(0, 19.65, FZ - .15, 17.4, .32, 2.5, '#eccda0').box(0, 19.97, FZ - .25, 17.7, .2, 2.8, stone);
  for (let k = 0; k < 34; k++) W.box(-8.2 + k * .497, 19.4, FZ - .95, .2, .26, .5, stone);
  for (let k = 0; k < 30; k++) W.cyl(-8 + k * .552, 20.3, FZ + .3, .1, .13, 1, stone, 6);
  W.box(0, 21.2, FZ + .3, 16.8, .24, .6, '#eccda0');
  sign('ROSS HOUSE', -5.33, 4.75, FZ - .17, 3.7, .46, Math.PI, null, '#5a3326', '700 118px Georgia,serif', false);
  // 西侧门厅
  W.box(-5.5, 0, 9.6, 5.6, 4.5, 6.6, '#6b3a33'); solid(-8.4, -2.6, FZ + .5, 13, 0, 5);
  W.box(-5.33, 0, 6.25, 3.9, .16, .9, granite); L.box(-5.33, .3, 6.27, 3.3, 3.5, .06, '#f3b36c');
  for (const d of [-1.7, -.85, 0, .85, 1.7]) W.box(-5.33 + d, .16, 6.2, .14, 3.9, .14, '#4b2c2a'); W.box(-5.33, 2.9, 6.2, 3.5, .16, .16, '#4b2c2a').box(-5.33, .16, 6.2, 3.5, .7, .12, '#4b2c2a');

  /* ---------- Dukes 店内：x -2.5..7.7, z 6.1..12.4，约 60 平方米 ---------- */
  const ash = ['#d9ad78', '#cfa06a', '#e0b886', '#c9995f'], dg = '#1f6f5c';
  const tile = canvasTex(256, 256, (g) => {
    const T = 128, cs = ['#2e7f77', '#2d5f8a', '#e9d8b8', '#7fb0a0'];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const X = i * T, Y = j * T; g.fillStyle = cs[(i + j) % 2]; g.fillRect(X, Y, T, T);
      g.fillStyle = cs[2]; g.beginPath(); g.moveTo(X + T / 2, Y + 14); g.lineTo(X + T - 14, Y + T / 2); g.lineTo(X + T / 2, Y + T - 14); g.lineTo(X + 14, Y + T / 2); g.fill();
      g.fillStyle = cs[(i + j + 1) % 2]; g.beginPath(); g.arc(X + T / 2, Y + T / 2, 22, 0, 7); g.fill();
      g.fillStyle = cs[3]; for (const [a, b] of [[0, 0], [T, 0], [0, T], [T, T]]) { g.save(); g.beginPath(); g.rect(X, Y, T, T); g.clip(); g.beginPath(); g.arc(X + a, Y + b, 24, 0, 7); g.fill(); g.restore(); }
      g.strokeStyle = '#1d3f4a55'; g.strokeRect(X, Y, T, T);
    }
  }, 11, 7.2);
  flat(tile, 2.6, PAVE + .02, 9.2, 10.4, 6.9);
  I.box(2.6, 4.12, 9.3, 10.6, .2, 6.6, '#e8d2b0');
  for (let k = 0; k < 52; k++) I.box(-2.5 + k * .2 + .1, .16, 12.4 - (k % 2) * .03, .19, 3.98, .12, ash[k % 4]);
  for (let k = 0; k < 31; k++) for (const wx of [-2.45, 7.65]) I.box(wx + (wx < 0 ? 1 : -1) * (k % 2) * .03, .16, 6.3 + k * .2, .12, 3.98, .19, ash[(k + 1) % 4]);
  solid(-2.7, -2.4, 6, 12.6, 0, 5); solid(7.6, 8.4, 6, 12.6, 0, 5); solid(-2.7, 8, 12.3, 20, 0, 5);
  // 门面：绿色窗框与玻璃，中间拱下是门
  const glass = new THREE.MeshBasicMaterial({ color: '#cfeee2', transparent: true, opacity: .1, depthWrite: false });
  const pane = (px, w, y, h) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), glass); m.position.set(px, y + h / 2, 6.05); scene.add(m); };
  const frame = (fx0, fx1, base) => {
    const w = fx1 - fx0, fx = (fx0 + fx1) / 2; I.box(fx, 0, 6.05, w, base, .2, dg);
    for (const q of [fx0 + .05, fx1 - .05]) I.box(q, base, 6.05, .1, 4.3 - base, .14, dg);
    I.box(fx, 3.05, 6.05, w, .1, .14, dg).box(fx, 4.2, 6.05, w, .16, .14, dg); pane(fx, w, base, 4.2 - base); block(fx, 6.05, w, .3);
  };
  frame(3.35, 7.25, .85); frame(-1.99, -.85, .85); frame(.95, 1.99, .85);
  I.box(5.3, .85, 6.05, .1, 3.3, .14, dg).box(.05, 3.05, 6.05, 1.9, .1, .14, dg).box(.05, 4.2, 6.05, 1.9, .16, .14, dg); pane(.05, 1.8, 3.1, 1.1);
  sign('DUKES', 5.3, 3.6, 5.95, 2.6, .62, Math.PI, null, '#fff0d8', '700 200px Georgia,serif');
  I.box(2.67, 3.3, 5.02, .06, .06, 1.1, '#2b2430');
  sign('DUKES', 2.67, 2.85, 4.9, 1, .75, Math.PI / 2, '#1f6f5c', '#fff0d8', '700 260px Georgia,serif', false);
  // 吧台
  I.box(4.1, .16, 9.7, 5, .78, .75, '#b98650').box(4.1, .94, 9.7, 5.15, .07, .9, '#efd9b4').box(4.1, .16, 9.3, 5.02, .12, .05, dg).box(4.1, .82, 9.3, 5.02, .1, .05, dg);
  for (let k = 0; k < 25; k++) I.box(1.7 + k * .2, .28, 9.31, .1, .54, .05, ash[k % 4]);
  block(4.1, 9.7, 5.1, .9); block(7.1, 9.7, 1.2, .9);
  const ey = 1.01;
  I.box(4.6, ey, 9.75, 1.15, .1, .55, '#3a3540').box(4.6, ey + .1, 9.85, 1.1, .36, .34, '#e9e3da').box(4.6, ey + .46, 9.75, 1.2, .1, .6, '#3a3540').box(4.6, ey + .56, 9.75, 1.1, .05, .5, dg);
  for (const d of [-.3, .3]) I.cyl(4.6 + d, ey + .3, 9.56, .07, .07, .12, '#2b2430').box(4.6 + d, ey + .31, 9.4, .05, .05, .25, '#6b4334');
  for (let k = 0; k < 8; k++) I.cyl(4.2 + (k % 4) * .24, ey + .61, 9.65 + (k > 3) * .2, .06, .045, .1, '#fff4e2', 8);
  for (const gx of [5.6, 5.95]) I.box(gx, ey, 9.75, .22, .36, .3, '#2b2430').cyl(gx, ey + .36, 9.75, .13, .07, .26, '#c9995f', 8);
  L.box(2.1, ey + .02, 9.75, .95, .02, .5, '#ffe2ad'); I.box(2.1, ey + .42, 9.75, 1, .04, .56, dg);
  for (const [a, b] of [[-.5, -.26], [.5, -.26], [-.5, .26], [.5, .26]]) I.box(2.1 + a, ey, 9.75 + b, .04, .44, .04, dg);
  for (let k = 0; k < 8; k++) I.ball(1.78 + (k % 4) * .22, ey + .1, 9.63 + (k > 3) * .24, .085, pick(['#c9803f', '#b56a30', '#dc9a52']), { sy: .7, d: 0 });
  I.box(4.1, .16, 10.85, 4.9, .3, 1.05, '#8a5c3a');               // 咖啡师脚下的木台
  // 后墙架子与豆袋、菜单板
  for (const sy of [1.5, 2.15, 2.8]) { I.box(4.9, sy, 12.12, 4.4, .06, .36, '#a87546'); for (let k = 0; k < 17; k++) if (rnd() < .86) I.box(2.85 + k * .255, sy + .06, 12.12, .19, rnd(.28, .4), .14, pick(['#e8d3ae', '#1f6f5c', '#e8d3ae', '#2d5f8a', '#c86a55'])); }
  I.box(4.1, .16, 12, 5, .85, .6, '#b98650').box(4.1, 1.0, 12, 5.1, .05, .65, '#efd9b4');
  sign(['Flat white', 'Filter', 'Batch brew'], .5, 2.6, 12.28, 1.9, 1.3, Math.PI, '#24443e', '#fff0d8', '500 150px Georgia,serif');
  // 长凳、小桌、窗边吧台
  I.box(-2.05, .16, 9.4, .55, .42, 4.6, '#c9995f').box(-2.05, .58, 9.4, .62, .06, 4.7, '#efd0a0'); block(-2.05, 9.4, .7, 4.7);
  for (const tz of [8.3, 10.5]) { I.cyl(-1.2, .16, tz, .035, .035, .62, '#2b2430').cyl(-1.2, .78, tz, .32, .32, .04, '#efd0a0', 12).cyl(-1.2, .82, tz + .08, .05, .04, .08, '#fff4e2'); block(-1.2, tz, .5, .5); }
  I.box(5.3, 1.05, 6.5, 3.7, .06, .42, '#efd0a0'); block(5.3, 6.4, 3.8, .5);
  for (const sx of [4.1, 5.3, 6.5]) { I.cyl(sx, .74, 7.15, .19, .19, .06, '#efd0a0', 10); for (const [a, b] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) I.box(sx + a, .16, 7.15 + b, .035, .6, .035, '#2b2430'); block(sx, 7.15, .36, .36); }
  const bulbs = [];
  for (const [bx, bz] of [[2.3, 9.4], [4.1, 9.4], [5.9, 9.4], [-1.2, 8.3], [-1.2, 10.5], [5.3, 6.7]]) { I.box(bx, 2.75, bz, .02, 1.4, .02, '#2b2430').cyl(bx, 2.55, bz, .06, .2, .2, dg, 10); L.ball(bx, 2.53, bz, .09, '#fff0c4'); bulbs.push([bx, 2.5, bz, 1]); }

  /* ---------- 门外 ---------- */
  const crate = (kx, kz, col, y = PAVE, ry = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [kx + a * c + b * s, kz - a * s + b * c];
    for (const [a, b, w, d] of [[0, -.16, .34, .03], [0, .16, .34, .03], [-.16, 0, .03, .34], [.16, 0, .03, .34]]) for (const h of [0, .11, .22]) { const [X, Z] = at(a, b); W.box(X, y + h, Z, w, .08, d, col, { ry }); }
    for (const [a, b] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]]) { const [X, Z] = at(a, b); W.box(X, y, Z, .05, .32, .05, col, { ry }); }
    W.box(kx, y + .02, kz, .3, .02, .3, col, { ry }); block(kx, kz, .38, .38);
  };
  crate(4.3, 5, '#3f6fb0', PAVE, .2); crate(5.3, 4.95, '#d8574a', PAVE, -.15); crate(6.3, 5.02, '#3f6fb0', PAVE, .1);
  const plant = (px, pz, r = .26, kind = 0) => {
    W.cyl(px, PAVE, pz, r * 1.1, r * .8, .5, pick(['#b56a4c', '#5d4a5e', '#d8b48a']), 9);
    if (kind) { W.cyl(px, .6, pz, .035, .05, 1.1, '#7a5a48', 6); for (let k = 0; k < 5; k++) W.ball(px + rnd(-.3, .3), 1.85 + rnd(-.25, .35), pz + rnd(-.25, .25), rnd(.26, .42), pick(['#7f9a72', '#6b8a69', '#94a97d']), { d: 0, ry: rnd(3) }); }
    else for (let k = 0; k < 6; k++) W.add(new THREE.ConeGeometry(.09, rnd(.5, .85), 4), pick(['#4f7f5c', '#6b9465', '#3f6d58']), { x: px + rnd(-.14, .14), y: .9, z: pz + rnd(-.14, .14), rx: rnd(-.5, .5), rz: rnd(-.5, .5) });
    block(px, pz, r * 2, r * 2);
  };
  plant(1.65, 5.15, .25, 1); plant(-1.6, 5.15, .25, 1); plant(-7.2, 5.1); plant(12.2, 5.1); plant(9, -5.1, .24); plant(10, -5.1, .28, 1); plant(12.6, -5.1, .24); plant(30, 5.05, .3, 1); plant(-28, -5.05, .3, 1);
  // A 字牌
  for (const s of [-1, 1]) W.box(-.95 + s * .13, PAVE, 4.1, .04, .95, .6, '#5a3a30', { rz: s * .22 });
  sign(['COFFEE', '今日'], -.7, .66, 4.1, .5, .7, Math.PI / 2, '#24443e', '#fff0d8', '700 230px Georgia,serif', false).rotation.set(0, Math.PI / 2, 0); block(-.95, 4.1, .5, .6);
  // 自行车
  const bike = (bx, bz, col, ry) => {
    const k = new Kit(false), T = (px) => k.add(new THREE.TorusGeometry(.33, .025, 5, 16), '#2b2430', { x: px, y: .35 });
    T(-.52); T(.52); const bar = (a, b, r = .022, c = col) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); k.add(g, c, { x: m.x, y: m.y, z: m.z }); };
    bar([-.52, .35, 0], [-.18, .78, 0]); bar([-.52, .35, 0], [-.05, .33, 0]); bar([-.05, .33, 0], [-.2, .9, 0]); bar([-.05, .33, 0], [.38, .78, 0]); bar([-.18, .78, 0], [.38, .82, 0]); bar([.52, .35, 0], [.36, .98, 0]); bar([.36, .98, -.24], [.36, .98, .24], .018, '#2b2430');
    k.box(-.2, .9, 0, .26, .06, .12, '#6b4334'); const m = k.mesh(lam); m.position.set(bx, PAVE, bz); m.rotation.set(0, ry, 0); m.rotation.z = 0; scene.add(m); m.castShadow = true;
  };
  for (const [hx, hz] of [[-10.5, 3.7], [-12, 3.7]]) { W.box(hx - .3, PAVE, hz, .05, .8, .05, '#c5bec8').box(hx + .3, PAVE, hz, .05, .8, .05, '#c5bec8').box(hx, .9, hz, .65, .05, .05, '#c5bec8'); block(hx, hz, 1.3, .4); }
  bike(-10.5, 3.85, '#d8574a', .06); bike(-12, 3.55, '#2e7f77', -.05);
  // 垃圾桶、灯、横跨街道的吊灯
  for (const [bx, bz] of [[18.5, 3.75], [-22, -3.75]]) { W.cyl(bx, PAVE, bz, .28, .26, .95, '#3d5a52', 10).cyl(bx, 1.09, bz, .3, .3, .08, '#c5bec8', 10); block(bx, bz, .5, .5); }
  for (const lx of [-34, -19, 14, 30]) { W.box(lx, 7.6, 0, .03, .03, 11.2, '#3b3040'); W.cyl(lx, 7.15, 0, .1, .32, .28, '#3b3040', 10); L.cyl(lx, 7.08, 0, .24, .24, .07, '#ffe6b0', 10); bulbs.push([lx, 7, 0, 2.4]); }
  for (const lx of [-2.67, -7.8, 7.8]) { W.box(lx, 3.3, 5.35, .06, .06, .5, '#2b2430').cyl(lx, 2.85, 5.12, .13, .08, .34, '#2b2430', 6); L.cyl(lx, 2.9, 5.12, .11, .08, .24, '#ffd890', 6); bulbs.push([lx, 3, 5.05, .9]); }
  // 停着的车
  const car = (vx, vz, col, van) => {
    const l = van ? 4.6 : 3.9, k = van ? 1.3 : .72;
    W.box(vx, .3, vz, l, .62, 1.7, col).box(vx + (van ? .35 : .1), .92, vz, van ? 3.8 : 2.2, k, 1.55, col);
    const gl = '#4d4a70'; L.box(vx + (van ? -.6 : .1), van ? 1.3 : 1, vz, van ? 1.5 : 1.95, .5, 1.6, gl); L.box(vx + (van ? -1.5 : -.95), van ? 1.25 : 1, vz, .16, .55, 1.4, gl);
    for (const a of [-1, 1]) for (const b of [-1, 1]) W.cyl(vx + a * l * .31, .1, vz + b * .78, .32, .32, .2, '#251d2b', 12, { rx: Math.PI / 2, y: .32 });
    for (const b of [-1, 1]) { L.box(vx - l / 2, .55, vz + b * .6, .06, .16, .3, '#ffe9bd'); L.box(vx + l / 2, .55, vz + b * .62, .06, .16, .24, '#d8483f'); }
    block(vx, vz, l + .1, 1.8);
  };
  car(16, -2.15, '#e8dccb', true); car(-22, 2.2, '#c86a55'); car(-29, 2.2, '#5f7f9a'); car(33, -2.2, '#d7a24e');
  // 街区边界：护栏
  for (const bx of [-44.5]) for (let k = 0; k < 5; k++) { W.box(bx, .55, -4.4 + k * 2.2, .08, .34, 1.9, k % 2 ? '#f6e3c8' : '#e0703f').box(bx, PAVE, -5.1 + k * 2.2, .4, .5, .08, '#5a4a5e'); }

  /* ---------- 小巷：x -15..-10.5, z -5.6..-32 ---------- */
  const mural = (seedv, bg, cols, draw) => canvasTex(1024, 384, (g, w, h) => {
    seed = seedv; g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = pick(cols); g.beginPath(); g.moveTo(rnd(w), h); g.bezierCurveTo(rnd(w), rnd(h), rnd(w), rnd(h), rnd(w), 0); g.lineTo(rnd(w), 0); g.bezierCurveTo(rnd(w), rnd(h), rnd(w), rnd(h), rnd(w), h); g.fill(); }
    draw(g, w, h); speck(g, w, h, 1500, .1);
  });
  const leaf = (g, X, Y, l, a, c) => { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -l * .2, l, 0); g.quadraticCurveTo(l * .45, l * .12, 0, 0); g.fill(); g.restore(); };
  const banksia = (g, X, Y, r) => { for (let ring = 6; ring > 0; ring--) for (let a = 0; a < 30; a++) { g.strokeStyle = ring % 2 ? '#ffcf5c' : '#e8743b'; g.lineWidth = r * .05; const t = a / 30 * 6.283 + ring * .1, q = r * ring / 6; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(t) * q * .72, Y + Math.sin(t) * q); g.stroke(); } };
  const m1 = mural(77, '#1f5f74', ['#2e8c8a', '#f08a5d', '#23466e', '#f6c667', '#b83b5e'], (g, w, h) => { for (let i = 0; i < 26; i++) leaf(g, rnd(w), rnd(h), rnd(90, 190), rnd(6.3), pick(['#9ed2b4', '#dff0c8', '#4fa58d'])); banksia(g, 250, 190, 130); banksia(g, 760, 220, 150); });
  const m2 = mural(41, '#c84b5b', ['#f2a65a', '#6a4c93', '#f6d8ae', '#2f7f86', '#3b2a55'], (g, w, h) => {
    for (const [X, s] of [[200, 1], [520, 1.25], [840, .95]]) { g.fillStyle = '#fff0d8'; g.beginPath(); g.moveTo(X - 80 * s, 150); g.lineTo(X + 80 * s, 150); g.quadraticCurveTo(X + 70 * s, 150 + 150 * s, X, 150 + 150 * s); g.quadraticCurveTo(X - 70 * s, 150 + 150 * s, X - 80 * s, 150); g.fill(); g.strokeStyle = '#fff0d8'; g.lineWidth = 16 * s; g.beginPath(); g.arc(X + 88 * s, 205, 34 * s, -1.4, 1.6); g.stroke(); g.fillStyle = '#6b3a2e'; g.beginPath(); g.ellipse(X, 150, 78 * s, 16 * s, 0, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffe6b0'; for (const d of [-28, 0, 28]) { g.beginPath(); g.moveTo(X + d, 122); g.bezierCurveTo(X + d + 26, 95, X + d - 26, 70, X + d, 36); g.stroke(); } }
  });
  const m3 = mural(19, '#f2a65a', ['#ef7674', '#7a4c86', '#3f6fb0', '#ffd97d'], (g, w, h) => { g.fillStyle = '#fff0d8'; g.beginPath(); g.arc(w / 2, h * .62, 120, 0, 7); g.fill(); for (let i = 0; i < 22; i++) leaf(g, w / 2, h * .62, 320, i / 22 * 6.283, i % 2 ? '#2f7f86' : '#c84b5b'); g.fillStyle = '#ffd97d'; g.beginPath(); g.arc(w / 2, h * .62, 90, 0, 7); g.fill(); });
  const hang = (tex, px, py, pz, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: '#fff', emissiveIntensity: .22 })); m.position.set(px, py, pz); m.rotation.y = ry; scene.add(m); };
  seed = 5;
  hang(m2, -14.98, 2.5, -18, 12.5, 4.6, Math.PI / 2); hang(m1, -10.52, 2.5, -22, 12.5, 4.6, -Math.PI / 2);
  W.box(-12.75, 0, -32.6, 4.7, 10, .8, '#8d5a56'); solid(-15.2, -10.3, -34, -32.2); hang(m3, -12.75, 2.4, -32.18, 4.5, 4.5, 0);
  for (const [dz, dx, c] of [[-9, -10.56, '#2f6c62'], [-13.2, -10.56, '#5d4a7d'], [-8.5, -14.94, '#c8864e']]) { W.box(dx, PAVE, dz, .12, 2.2, 1.05, c); W.box(dx, 2.4, dz, .5, .08, 1.3, '#5a4a5e'); L.ball(dx + (dx > -12 ? -.2 : .2), 2.68, dz, .08, '#ffe0a0'); bulbs.push([dx + (dx > -12 ? -.25 : .25), 2.65, dz, .7]); }
  for (const [px, pz] of [[-14.9, -11], [-10.6, -15.2], [-14.9, -25.5]]) { W.cyl(px, 0, pz, .07, .07, 11, '#5a4a5e', 6); W.box(px, 6.5, pz + 1, .5, .8, 1.1, '#a99aa5'); }
  for (const [bz, c] of [[-11, '#3d6a58'], [-11.8, '#3d6a58'], [-12.6, '#c4a13e']]) { W.box(-14.5, .3, bz, .62, .85, .6, '#4a4452').box(-14.5, 1.15, bz, .68, .08, .66, c); block(-14.5, bz, .7, .7); }
  crate(-11.5, -23.2, '#d8574a', PAVE, .3); crate(-13.6, -22.9, '#3f6fb0', PAVE, -.2); crate(-12.55, -24.1, '#e0b13f', PAVE, .1); W.box(-12.55, PAVE + .32, -24.1, .55, .04, .55, '#c9995f'); W.cyl(-12.62, .5, -24.05, .05, .04, .09, '#fff4e2');
  crate(-14.6, -27, '#3f6fb0'); crate(-14.6, -27, '#d8574a', .48, .1); crate(-14.2, -27.6, '#e0b13f', PAVE, .4);
  plant(-11, -27.5, .28, 1); plant(-14.6, -29.8, .3); plant(-11, -30.6, .3); plant(-10.95, -10.9, .2);
  for (let r = 0; r < 7; r++) {                                       // 灯串
    const z0 = -7.5 - r * 3.4, a = r % 2 ? -14.9 : -10.6, b = r % 2 ? -10.6 : -14.9;
    for (let k = 0; k < 9; k++) { const t = (k + .5) / 9, bx = a + (b - a) * t, bz = z0 - 3.4 * t, by = 4.9 - Math.sin(t * Math.PI) * .6; W.box(bx, by + .07, bz, .62, .018, .018, '#3b3040', { ry: Math.atan2(3.4, b - a) }); L.ball(bx, by, bz, .065, pick(['#ffe9b8', '#ffd48a', '#ffe1a6']), { d: 0 }); if (k % 2 === 0) bulbs.push([bx, by, bz, .55]); }
  }
  sign('← 小巷', -9.6, 2.7, -FZ + .36, 1.3, .42, 0, '#fff0d8', '#2e1b33', '700 200px "Noto Sans SC","PingFang SC",sans-serif', false).scale.x = 1;

  /* ---------- 合并、光晕、灯光、天空 ---------- */
  const mw = W.mesh(lam), mi = I.mesh(lam), ml = L.mesh(basic);
  mw.castShadow = mw.receiveShadow = true; mi.receiveShadow = true; scene.add(mw, mi, ml);
  const glows = [], glowT = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,205,130,1)'); r.addColorStop(.25, 'rgba(255,180,100,.42)'); r.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  for (const size of [.55, .7, .9, 1, 2.4]) {
    const v = bulbs.filter(b => b[3] === size).flatMap(b => b.slice(0, 3)); if (!v.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const pm = new THREE.PointsMaterial({ map: glowT, size: size * 1.5, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); glows.push([pm, .6]); scene.add(new THREE.Points(g, pm));
  }
  const pool = (px, py, pz, w, d, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(px, py, pz); scene.add(m); glows.push([m.material, o]); };
  pool(0, PAVE + .02, 4.3, 5, 3.4, .5); pool(5.3, PAVE + .02, 4.3, 6.5, 3.4, .55); pool(3, .02, 1.8, 13, 3.4, .22);
  for (const lx of [-34, -19, 14, 30]) pool(lx, .02, 0, 11, 6.3, .42);
  for (const lz of [-10, -17, -24]) pool(-12.75, PAVE + .03, lz, 4.4, 8, .34);

  const sun = new THREE.DirectionalLight('#ffbd88', 2.9); sun.position.set(-62, 27, -30); sun.target.position.set(-2, 6, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 32, bottom: -32, near: 1, far: 150 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .06;
  const hemi = new THREE.HemisphereLight('#dcc4e2', '#a87a74', 2.35); scene.add(sun, sun.target, hemi); const lamps = [];
  const lamp = (px, py, pz, i, d, c = '#ffc489') => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(px, py, pz); scene.add(l); lamps.push([l, i]); };
  lamp(4, 3, 8.4, 15, 11); lamp(-.6, 3, 9, 11, 10); lamp(-12.75, 3.9, -21.5, 17, 15); lamp(-12.75, 3.9, -11, 11, 11);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color('#ffb163') }, b: { value: new THREE.Color('#f58a7c') }, c: { value: new THREE.Color('#a874a4') }, d: { value: new THREE.Color('#46508c') }, s: { value: new THREE.Vector3(-1, .1, -.1) }, g: { value: 1 } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,s;uniform float g;void main(){vec3 n=normalize(v);float w=dot(normalize(n.xz+1e-4),normalize(s.xz))*.5+.5;w=w*w;
      vec3 h=mix(c,a,w),m=mix(c*.8,b,w);vec3 k=mix(h,m,smoothstep(0.,.22,n.y));k=mix(k,c,smoothstep(.15,.45,n.y)*.8);k=mix(k,d,smoothstep(.25,.85,n.y));
      gl_FragColor=vec4(k+a*g*(pow(max(dot(n,normalize(s)),0.),40.)*.4+smoothstep(.9994,.9998,dot(n,normalize(s)))),1.);
      #include <colorspace_fragment>
      }` }));
  sky.renderOrder = -1; scene.add(sky);
  scene.fog = new THREE.Fog('#d18f8c', 32, 190);
  // 远处天际线与云
  const far = new Kit(false), cloud = new Kit(false); seed = 23;
  for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283, r = rnd(120, 190), w = rnd(12, 24); far.box(Math.cos(a) * r - 20, 0, Math.sin(a) * r, w, rnd(38, 98), rnd(12, 22), pick(['#ffffff', '#ece6ea', '#dcd6de'])); }
  for (let k = 0; k < 13; k++) { const a = rnd(6.283), r = rnd(200, 300), y = rnd(70, 150); for (let j = 0; j < 4; j++) cloud.ball(Math.cos(a) * r + j * 16 - 24, y + rnd(-3, 3), Math.sin(a) * r + rnd(-10, 10), rnd(9, 17), pick(['#ffffff', '#f6f1ee', '#ddd8dc']), { sy: .3, d: 1 }); }
  const farM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, toneMapped: false }), cloudM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false });
  scene.add(far.mesh(farM), cloud.mesh(cloudM));
  const sv = []; for (let k = 0; k < 420; k++) { const a = rnd(6.283), y = rnd(.12, 1), q = Math.sqrt(1 - y * y); sv.push(Math.cos(a) * q * 380, y * 380, Math.sin(a) * q * 380); }
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3));
  const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#fff4dc', size: 1.7, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); scene.add(stars);

  /* ---------- 一天的光线：每行是一个时刻，中间自动过渡 ----------
     时刻, 天边(向阳), 天腰(向阳), 天边(背阳), 天顶, 阳光色, 阳光强度, 天光, 地面反光, 天光强度, 雾, 灯光 0-1, 远楼, 云, 太阳光晕 */
  const DAYLIGHT = [
    [5.5, '#d98f8c', '#8f7fa8', '#5f6796', '#2f3a72', '#ffae80', 0, '#8f96c8', '#5f5560', 1.35, '#8c83a0', 1, '#7f7798', '#c49aa8', .3],
    [6.3, '#ffc58c', '#f0aaa0', '#a9a6c8', '#6079b0', '#ffb27a', 1.5, '#c4bfe0', '#8f7c7a', 1.9, '#d3b3b0', .75, '#b79aae', '#ffc8ac', 1],
    [7.5, '#ffe6b8', '#d9e2dc', '#c3d6e4', '#6ba2d2', '#ffe0ae', 3.5, '#d2e2f0', '#b09a86', 2.2, '#dfdcd2', .22, '#c3cbd4', '#fffaf0', 1],
    [10, '#e8f0ec', '#b9d8ea', '#c9dfec', '#4f93d0', '#fff0d2', 3.7, '#d4e6f4', '#b8a692', 2.35, '#d8e2e6', .06, '#bccbd8', '#ffffff', .8],
    [14, '#e4eff0', '#b2d6ec', '#cbe0ec', '#458cce', '#fff3dc', 3.7, '#d4e6f4', '#b8a692', 2.35, '#d6e2e8', .06, '#bacad8', '#ffffff', .8],
    [17, '#ffe2ae', '#e9d6c0', '#c0cede', '#6b97c8', '#ffd59a', 3.5, '#dcdce8', '#b4967e', 2.2, '#e6d2ba', .25, '#cfc0be', '#fff0dc', 1],
    [18.6, '#ffb163', '#f58a7c', '#a874a4', '#46508c', '#ffb478', 3, '#dcc4e2', '#a87a74', 2.3, '#d18f8c', 1, '#b87a86', '#f7a58c', 1],
    [19.6, '#e08070', '#8f6596', '#584f8a', '#28306a', '#ff9a78', 0, '#aea4da', '#75606c', 2.1, '#7f638a', 1, '#6f5a86', '#a87498', .4],
    [21, '#4a4676', '#2f3566', '#262c5a', '#10153a', '#aebff5', .9, '#98a2dc', '#6a5a66', 2.3, '#363a64', 1, '#363a66', '#4a4c78', 0],
    [23, '#33355f', '#232956', '#1e244c', '#0b0f2c', '#aebff5', .8, '#8c97d4', '#5f5260', 2.1, '#2a2e54', 1, '#2b2f58', '#3a3d66', 0]];
  const cA = new THREE.Color(), cB = new THREE.Color();
  function setTime(h) {
    let i = 0; while (i < DAYLIGHT.length - 2 && DAYLIGHT[i + 1][0] < h) i++;
    const A = DAYLIGHT[i], B = DAYLIGHT[i + 1], k = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0]))), num = j => A[j] + (B[j] - A[j]) * k, col = (t, j) => t.copy(cA.set(A[j])).lerp(cB.set(B[j]), k), U = sky.material.uniforms;
    col(U.a.value, 1); col(U.b.value, 2); col(U.c.value, 3); col(U.d.value, 4); U.g.value = num(14);
    col(sun.color, 5); sun.intensity = num(6); col(hemi.color, 7); col(hemi.groundColor, 8); hemi.intensity = num(9); col(scene.fog.color, 10);
    const lit = num(11); uLit.value = lit; col(farM.color, 12); col(cloudM.color, 13); stars.material.opacity = Math.max(0, Math.min(1, (h - 19.4) / 1.4)); stars.visible = h > 19.4;
    // 南半球：太阳东升，正午在北，西落
    const p = Math.max(.02, Math.min(.98, (h - 5.7) / 13.8)), up = Math.max(.12, Math.sin(p * Math.PI) * 1.08), e = Math.cos(p * Math.PI);
    const dir = U.s.value.set(e * Math.cos(up), Math.sin(up), -(.34 + .6 * Math.sin(p * Math.PI)) * Math.cos(up)).normalize();
    if (h > 19.6) sun.position.set(34, 58, -36); else sun.position.copy(dir).multiplyScalar(75); sun.position.x -= 2; sun.position.y += 6;
    lamps.forEach(([l, v], n) => { l.intensity = v * (n < 2 ? .62 + .38 * lit : lit); }); glows.forEach(([m, o]) => { m.opacity = o * (.1 + .9 * lit); });
  }

  /* ---------- 电车 ---------- */
  const tk = new Kit(false), tl = new Glow();
  tk.box(0, .35, 0, 2.5, 1.05, 15, '#2f6c58').box(0, 1.4, 0, 2.5, 1.5, 15, '#f0dfbf').box(0, 2.9, 0, 2.3, .35, 14.6, '#d9c39c').box(0, 3.25, 0, .1, 1.1, .1, '#3b3040');
  for (let k = 0; k < 9; k++) tl.box(0, 1.6, -6.2 + k * 1.55, 2.56, .95, 1.2, '#ffe0a0'); for (const s of [-1, 1]) tl.box(0, 1.6, s * 7.5, 1.9, 1, .06, '#ffe9bd');
  const tram = new THREE.Group(); tram.add(tk.mesh(lam), tl.mesh(basic)); tram.position.set(49.35, 0, -70); scene.add(tram);

  return { walls, solids, tram, lam, basic, glowT, Kit, setTime };
}
