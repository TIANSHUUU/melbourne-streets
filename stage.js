// stage.js：每条街共用的工具（合并几何体、通用楼房、街具、天空和一天的光线）。单位是米。
// 坐标：-x 西，+x 东，+z 南，-z 北。街面中线 z=0，建筑立面在 z=±5.6。
'use strict';
const FZ = 5.6, PAVE = .14;
let seed = 11;
const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[Math.floor(rnd(a.length))];

// 把 { x, y, z, rx, ry, rz, sx, sy, sz } 变成位置矩阵
const place = o => new THREE.Matrix4().compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
// 重算法线：夹角余弦大于 min 的相邻面抹成圆滑的，其余保留棱
const crease = (g, min) => {
  g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, F = N.array.slice(), at = new Map(), key = i => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 2000)).join();
  for (let i = 0; i < P.count; i++) { const k = key(i); at.has(k) ? at.get(k).push(i) : at.set(k, [i]); }
  for (const list of at.values()) for (const i of list) { let x = 0, y = 0, z = 0; for (const j of list) if (F[i * 3] * F[j * 3] + F[i * 3 + 1] * F[j * 3 + 1] + F[i * 3 + 2] * F[j * 3 + 2] > min) { x += F[j * 3]; y += F[j * 3 + 1]; z += F[j * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); }
};
// Kit 把许多小几何体合并成一个网格，减少绘制次数
class Kit {
  constructor(shade) { this.p = []; this.n = []; this.c = []; this.shade = shade; this.base = null; }
  // f 里加的东西都相对 o 这个位置和朝向
  within(o, f) { const old = this.base, m = place(o); this.base = old ? old.clone().multiply(m) : m; f(); this.base = old; }
  add(g, color, o = {}) {
    if (g.index) g = g.toNonIndexed();
    const m = place(o); g.applyMatrix4(this.base ? m.premultiply(this.base) : m);
    if (!o.soft) g.computeVertexNormals(); else if (o.soft < 1) crease(g, o.soft);      // soft：1 用形状自带的圆滑法线，小于 1 只抹平夹角小的棱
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
  // 按 x 方向每 step 米切成几块，镜头外的那块不画
  split(step) {
    const out = new Map();
    for (let i = 0; i < this.p.length; i += 9) { const k = Math.floor((this.p[i] + this.p[i + 3] + this.p[i + 6]) / 3 / step); let q = out.get(k); if (!q) out.set(k, q = new Kit(false)); for (const a of ['p', 'n', 'c']) for (let j = 0; j < 9; j++) q[a].push(this[a][i + j]); }
    return [...out.values()];
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return new THREE.Mesh(g, mat);
  }
}

// 发光的窗和灯：同时存白天和夜里两套颜色，由 uLit 混合
const DAY = { '#d8483f': '#bb473f', '#ffd79c': '#e8d5b2', '#ffcb86': '#dcc39a', '#51476a': '#7c8c95', '#f3b36c': '#cdae80', '#7a628e': '#a9c6d2', '#4d4a70': '#8299a8' }, PANE = ['#a9c8d8', '#bfd6de', '#93b6c8', '#d6e3e4', '#b3c9d0'];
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

// 每站的文件里写 window.STOP = { build(S) {...}, ... }；S 就是 makeStage 返回的工具箱
function makeStage(scene) {
  const lam = new THREE.MeshLambertMaterial({ vertexColors: true });
  const basic = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), uLit = { value: 1 };
  basic.onBeforeCompile = s => { s.uniforms.uLit = uLit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dayColor;uniform float uLit;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor=mix(dayColor,color,uLit);'); };
  const W = new Kit(true), I = new Kit(false), L = new Glow(), T = new Kit(false);   // 室外、室内、发光、搪胶街具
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

  const bulbs = [];
  const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,235,225' : '20,10,30'},${rnd(a)})`; g.fillRect(rnd(w), rnd(h), 2, 2); } };
  const paving = (rx, ry) => canvasTex(256, 256, (g, w, h) => {
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
      const v = 112 + rnd(-13, 13); g.fillStyle = `rgb(${v},${v - 4},${v + 10})`; g.fillRect(c * 128 + (r % 2) * 64, r * 64, 126, 62);
    }
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#4b4556'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; speck(g, w, h, 900, .13);
  }, rx, ry);
  const cobble = (rx, ry) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#37313f'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const v = 86 + rnd(-18, 22); g.fillStyle = `rgb(${v},${v - 2},${v + 14})`; g.beginPath(); g.roundRect(c * 56 + (r % 2) * 28 + 2, r * 32 + 2, 52, 28, 8); g.fill(); }
  }, rx, ry);
  const road = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5c5a60'; g.fillRect(0, 0, w, h); speck(g, w, h, 1500, .16); }, 44, 2);
  /* ---------- 通用建筑 ---------- */
  const litC = ['#ffd08a', '#ffbe6e', '#ffdca6'], dimC = ['#6d5f8d', '#80668f', '#5c5a86', '#a87391'];
  function facade(o) {
    const { x0, x1, s, h, wall, trim, g = 4.2, fl = 4, cols = 4, depth = 13, shop, awn, far, fz = FZ } = o;      // fz：立面离街心多远，宽街才要写
    const w = x1 - x0, cx = (x0 + x1) / 2, at = out => s * (fz - out);
    W.box(cx, 0, s * (fz + depth / 2), w, h, depth, wall);
    if (x1 > -47 && x0 < 45) solid(x0, x1, s > 0 ? fz : -fz - depth, s > 0 ? fz + depth : -fz);
    W.box(cx, h, at(.05), w, .5, 1, trim); W.box(cx, h - .5, at(.12), w, .28, .5, trim); W.box(cx, g, at(.1), w, .32, .4, trim);
    const fh = (h - g - .8) / fl, cw = w / cols;
    for (let f = 0; f < fl; f++) for (let c = 0; c < cols; c++) {
      const x = x0 + cw * (c + .5), y = g + .55 + f * fh, ww = Math.min(cw * .62, 2.1), hh = fh * .66;
      if (!far) W.box(x, y - .12, at(.08), ww + .3, hh + .3, .2, trim).box(x, y - .2, at(.2), ww + .42, .12, .34, trim);
      L.box(x, y, at(.12), ww, hh, .18, rnd() < .34 ? pick(litC) : pick(dimC));
      if (!far) W.box(x, y, at(.21), .07, hh, .06, trim).box(x, y + hh * .55, at(.21), ww, .06, .06, trim);
    }
    if (far) return;
    const n = shop ? shop.length : 1, sw = w / n;
    for (let i = 0; i <= n; i++) W.box(Math.min(x1 - .25, Math.max(x0 + .25, x0 + sw * i)), 0, at(.1), .5, g, .3, trim);
    for (let i = 0; i < n; i++) {
      const x = x0 + sw * (i + .5), pw = sw - 1.5, lit = shop && shop[i];
      if (lit) {
        shopfront(x, pw, s, lit, trim, awn, at);
        // 窗台和货品凸出墙面：镜头不能进去，人离得再远一点，背对橱窗时镜头才有地方放；雨棚只挡镜头
        const front = (out, y0, y1) => solid(x - sw / 2, x + sw / 2, s > 0 ? fz - out : -fz, s > 0 ? fz : -fz + out, y0, y1);
        front(.45, 0, 3.4); if (awn) front(1.25, 2.35, 3.45); block(x, s * (fz - .31), sw, .62);
        sign(lit, x, 3.68, at(.31), Math.min(pw, 4), .62, s > 0 ? Math.PI : 0, null, '#fff0d8', '700 120px Georgia,serif'); continue;
      }
      L.box(x, .75, at(.03), pw, 2.35, .1, '#51476a');
      W.box(x, 0, at(.08), pw, .75, .24, trim).box(x, 3.1, at(.12), pw + .2, .16, .3, trim);
      for (let k = 1; k < 4; k++) W.box(x - pw / 2 + pw * k / 4, .75, at(.12), .08, 2.35, .1, trim);
    }
  }
  /* ---------- 街具 ---------- */
  const glass = new THREE.MeshBasicMaterial({ color: '#cfeee2', transparent: true, opacity: .1, depthWrite: false });
  const crate = (kx, kz, col, y = PAVE, ry = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [kx + a * c + b * s, kz - a * s + b * c];
    for (const [a, b, w, d] of [[0, -.16, .34, .03], [0, .16, .34, .03], [-.16, 0, .03, .34], [.16, 0, .03, .34]]) for (const h of [0, .11, .22]) { const [X, Z] = at(a, b); W.box(X, y + h, Z, w, .08, d, col, { ry }); }
    for (const [a, b] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]]) { const [X, Z] = at(a, b); W.box(X, y, Z, .05, .32, .05, col, { ry }); }
    W.box(kx, y + .02, kz, .3, .02, .3, col, { ry }); block(kx, kz, .38, .38);
  };
  // 自行车
  const bike = (bx, bz, col, ry) => {
    const k = new Kit(false), T = (px) => k.add(new THREE.TorusGeometry(.33, .025, 5, 16), '#2b2430', { x: px, y: .35 });
    T(-.52); T(.52); const bar = (a, b, r = .022, c = col) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(.5); k.add(g, c, { x: m.x, y: m.y, z: m.z }); };
    bar([-.52, .35, 0], [-.18, .78, 0]); bar([-.52, .35, 0], [-.05, .33, 0]); bar([-.05, .33, 0], [-.2, .9, 0]); bar([-.05, .33, 0], [.38, .78, 0]); bar([-.18, .78, 0], [.38, .82, 0]); bar([.52, .35, 0], [.36, .98, 0]); bar([.36, .98, -.24], [.36, .98, .24], .018, '#2b2430');
    k.box(-.2, .9, 0, .26, .06, .12, '#6b4334'); const m = k.mesh(lam); m.position.set(bx, PAVE, bz); m.rotation.set(0, ry, 0); m.rotation.z = 0; scene.add(m); m.castShadow = true;
  };
  const { car, plant, tree, shop: shopfront } = makeProps({ T, L, block });      // 见 props.js
  /* ---------- 壁画 ---------- */
  const mural = (seedv, bg, cols, draw) => canvasTex(1024, 384, (g, w, h) => {
    seed = seedv; g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = pick(cols); g.beginPath(); g.moveTo(rnd(w), h); g.bezierCurveTo(rnd(w), rnd(h), rnd(w), rnd(h), rnd(w), 0); g.lineTo(rnd(w), 0); g.bezierCurveTo(rnd(w), rnd(h), rnd(w), rnd(h), rnd(w), h); g.fill(); }
    draw(g, w, h); speck(g, w, h, 1500, .1);
  });
  const leaf = (g, X, Y, l, a, c) => { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -l * .2, l, 0); g.quadraticCurveTo(l * .45, l * .12, 0, 0); g.fill(); g.restore(); };
  const hang = (tex, px, py, pz, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: '#fff', emissiveIntensity: .22 })); m.position.set(px, py, pz); m.rotation.y = ry; scene.add(m); };

  // 所有东西摆好后调用一次
  function finish(o) {
  /* ---------- 合并、光晕、灯光、天空 ---------- */
  const mw = W.mesh(lam), mi = I.mesh(lam), ml = L.mesh(basic);
  mw.castShadow = mw.receiveShadow = true; mi.receiveShadow = true; scene.add(mw, mi, ml);
  // 搪胶材质：看起来和 toons.js 里的角色一样，但高光只按太阳方向算一次（Phong 会给每盏灯各算一次，贴近橱窗时明显更费）
  const toy = new THREE.MeshLambertMaterial({ vertexColors: true, toneMapped: false });
  toy.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `vec3 eye=normalize(vViewPosition),shine=reflectedLight.directDiffuse*PI/max(diffuseColor.rgb,vec3(.02));
    outgoingLight+=shine*.13*pow(max(dot(normal,normalize(directionalLights[0].direction+eye)),0.),30.)+diffuseColor.rgb*ambientLightColor*pow(1.-clamp(dot(normal,eye),0.,1.),3.5)*.12;
    float mx=max(max(outgoingLight.r,outgoingLight.g),max(outgoingLight.b,1e-4));outgoingLight*=(1.-exp(-mx*2.3))/mx;
    #include <opaque_fragment>`); };
  // 先画角色和街具，再画楼，最后画天空：被挡住的墙和天空就不用算
  for (const k of T.split(24)) { const m = k.mesh(toy); m.castShadow = m.receiveShadow = true; m.renderOrder = -1; scene.add(m); }
  const glows = [], glowT = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,205,130,1)'); r.addColorStop(.25, 'rgba(255,180,100,.42)'); r.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  for (const size of [.55, .7, .9, 1, 2.4]) {
    const v = bulbs.filter(b => b[3] === size).flatMap(b => b.slice(0, 3)); if (!v.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const pm = new THREE.PointsMaterial({ map: glowT, size: size * 1.5, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); glows.push([pm, .6]); scene.add(new THREE.Points(g, pm));
  }
  const pool = (px, py, pz, w, d, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(px, py, pz); scene.add(m); glows.push([m.material, o]); };
  for (const p of o.pools) pool(...p);

  const sun = new THREE.DirectionalLight('#ffbd88', 2.9); sun.position.set(-62, 27, -30); sun.target.position.set(...(o.sunAt || [-2, 6, 0]));
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 32, bottom: -32, near: 1, far: 150, ...o.shadow }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .06;
  const hemi = new THREE.HemisphereLight('#dcc4e2', '#a87a74', 2.35); scene.add(sun, sun.target, hemi); const lamps = [];
  const lamp = (px, py, pz, i, d, c = '#ffc489') => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(px, py, pz); scene.add(l); lamps.push([l, i]); };
  for (const l of o.lamps) lamp(...l);                                 // 前两盏是店内灯，白天也亮一些

  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color('#ffb163') }, b: { value: new THREE.Color('#f58a7c') }, c: { value: new THREE.Color('#a874a4') }, d: { value: new THREE.Color('#46508c') }, s: { value: new THREE.Vector3(-1, .1, -.1) }, g: { value: 1 } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,s;uniform float g;void main(){vec3 n=normalize(v);float w=dot(normalize(n.xz+1e-4),normalize(s.xz))*.5+.5;w=w*w;
      vec3 h=mix(c,a,w),m=mix(c*.8,b,w);vec3 k=mix(h,m,smoothstep(0.,.22,n.y));k=mix(k,c,smoothstep(.15,.45,n.y)*.8);k=mix(k,d,smoothstep(.25,.85,n.y));
      gl_FragColor=vec4(k+a*g*(pow(max(dot(n,normalize(s)),0.),40.)*.4+smoothstep(.9994,.9998,dot(n,normalize(s)))),1.);
      #include <colorspace_fragment>
      }` }));
  sky.renderOrder = 1; scene.add(sky);
  scene.fog = new THREE.Fog('#d18f8c', 32, 190);
  // 远处天际线与云
  const far = new Kit(false), cloud = new Kit(false); seed = 23;
  for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283, r = rnd(120, 190), w = rnd(12, 24); if (o.open && Math.cos(a) > .9) continue; /* open：东边不放远楼，给街尽头的建筑留出天空 */ far.box(Math.cos(a) * r - 20, 0, Math.sin(a) * r, w, rnd(38, 98), rnd(12, 22), pick(['#ffffff', '#ece6ea', '#dcd6de'])); }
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
  tk.box(0, .05, 0, 2.2, .32, 13.6, '#2b2a30').box(0, .35, 0, 2.5, 1.05, 15, '#2f6c58').box(0, 1.4, 0, 2.5, 1.5, 15, '#f0dfbf').box(0, 2.9, 0, 2.3, .35, 14.6, '#d9c39c').box(0, 3.25, 0, .1, 1.1, .1, '#3b3040');
  for (let k = 0; k < 9; k++) tl.box(0, 1.6, -6.2 + k * 1.55, 2.56, .95, 1.2, '#ffe0a0'); for (const s of [-1, 1]) tl.box(0, 1.6, s * 7.5, 1.9, 1, .06, '#ffe9bd');
  const tram = new THREE.Group(); tram.add(tk.mesh(lam), tl.mesh(basic)); scene.add(tram);
  // 写 tramX：电车南北向开在街口外；写 tramZ：电车沿主街向东开，从人旁边经过，所以要有影子，也要挡镜头
  let moveTram;
  if (o.tramZ === undefined) { tram.position.set(o.tramX, 0, -70); moveTram = t => { tram.position.z = Math.min(75, -75 + (t * 9 + 38) % 190); }; }
  else {
    tram.rotation.y = Math.PI / 2; tram.position.z = o.tramZ; const box = { x0: 0, x1: 0, y0: 0, y1: 3.3, z0: o.tramZ - 1.25, z1: o.tramZ + 1.25 }; solids.push(box);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 16.2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .5, map: canvasTex(64, 256, (g, w, h) => { g.filter = 'blur(6px)'; g.fillStyle = '#17121f'; g.fillRect(11, 11, w - 22, h - 22); }) })); under.rotation.x = -Math.PI / 2; under.position.y = .03; tram.add(under);
    moveTram = t => { const u = -140 + (t * 7 + 70) % 300; tram.visible = u < 78; tram.position.x = u; box.x0 = u - 7.5; box.x1 = u + 7.5; };
  }
  const indoor = on => { mi.renderOrder = on ? -.5 : 0; };          // 人在店里时先画店内，被墙挡住的街景就不用算

  return { walls, solids, tram, moveTram, indoor, sun, lam, basic, glowT, Kit, setTime };
  }
  return { scene, lam, basic, W, I, L, T, walls, solids, bulbs, glass, litC, dimC, solid, block, flat, sign, speck, road, paving, cobble, facade, crate, plant, tree, bike, car, mural, leaf, hang, finish };
}
