// props.js：圆润的街具（车、植物、树、店铺橱窗和货品）。都加进 stage.js 的 T，用和角色一样的搪胶材质
'use strict';
function makeProps(S) {
  const { T, L, block } = S, cream = '#fbf1dc', dark = '#3b4654', tyre = '#34303a', metal = '#d9d5d0';
  // 自己的随机数，不影响楼房的窗户和颜色
  let sd = 7; const rr = (a = 1, b) => { sd = (sd * 16807) % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a); }, pk = a => a[Math.floor(rr(a.length))];

  /* ---------- 基本形 ---------- */
  // 圆角盒：x,z 中心，y 底面，r 圆角半径，n 圆角段数
  const rbox = (x, y, z, w, h, d, r, c, o = {}) => {
    const n = o.n || 1, s = 2 * n + 1, g = new THREE.BoxGeometry(2, 2, 2, s, s, s), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H);
    for (let i = 0; i < P.count; i++) {
      const v = [P.getX(i), P.getY(i), P.getZ(i)], e = v.map(q => { const j = Math.round((Math.abs(q) + 1) / 2 * s) - n - 1; return j / n; }), l = Math.hypot(...e) || 1;
      const q = v.map((u, k) => Math.sign(u) * (H[k] - r + r * e[k] / l)); P.setXYZ(i, ...q); N.setXYZ(i, ...v.map((u, k) => Math.sign(u) * e[k] / l));
    }
    T.add(g, c, { ...o, x, y: y + h / 2, z, soft: 1 });
  };
  // 小方块：只有 12 面，法线往外撇一点，看起来像圆角
  const brick = (x, y, z, w, h, d, c, o = {}) => {
    const g = new THREE.BoxGeometry(w, h, d), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { const v = [N.getX(i) * 1.6 + Math.sign(P.getX(i)) * .5, N.getY(i) * 1.6 + Math.sign(P.getY(i)) * .5, N.getZ(i) * 1.6 + Math.sign(P.getZ(i)) * .5], l = Math.hypot(...v); N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
    T.add(g, c, { ...o, x, y: y + h / 2, z, soft: 1 });
  };
  const orb = (x, y, z, r, c, o = {}) => T.add(new THREE.SphereGeometry(r, o.u || 12, o.v || 8), c, { ...o, x, y, z, soft: 1 });
  // 让每个面的正面和法线同向，这样材质只画正面就够
  const wind = g => {
    g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i += 9) { const a = [P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], b = [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]], n = [N[i] + N[i + 3] + N[i + 6], N[i + 1] + N[i + 4] + N[i + 7], N[i + 2] + N[i + 5] + N[i + 8]];
      if ((a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2] < 0) for (const A of [P, N]) for (let k = 0; k < 3; k++) [A[i + 3 + k], A[i + 6 + k]] = [A[i + 6 + k], A[i + 3 + k]]; }
    return g;
  };
  // 绕竖轴转一圈的形状，pts 从下往上写 [半径, 高度]
  const lathe = (x, y, z, pts, c, o = {}) => T.add(wind(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), o.u || 14)), c, { ...o, x, y, z, soft: 1 });
  // 薄片：正反两面都要看得见的（雨棚）
  const both = (g, c, o) => { T.add(g.clone(), c, o); const h = g.toNonIndexed(), P = h.attributes.position.array, N = h.attributes.normal.array; for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]; for (let i = 0; i < N.length; i++) N[i] *= -1; T.add(h, c, o); };
  // 侧面轮廓拉出厚度，边缘带圆角
  const slab = (draw, w, r, c, o = {}) => { const s = new THREE.Shape(); draw(s); T.add(new THREE.ExtrudeGeometry(s, { depth: w - 2 * r, bevelEnabled: r > 0, bevelSize: r, bevelThickness: r, bevelOffset: -r, bevelSegments: o.b || 2, curveSegments: o.c || 4 }).translate(0, 0, r - w / 2), c, { ...o, soft: .55 }); };

  // 正面看是圆角矩形的板，边缘微鼓
  const plate = (x, y, z, w, h, d, r, c, o = {}) => {
    const p = []; for (const [cx, cy, q] of [[w / 2 - r, r, -1], [w / 2 - r, h - r, 0], [-w / 2 + r, h - r, 1], [-w / 2 + r, r, 2]]) for (let k = 0; k < 5; k++) { const t = (q + k / 4) * Math.PI / 2; p.push(new THREE.Vector2(cx + Math.cos(t) * r, cy + Math.sin(t) * r)); }
    T.add(new THREE.ExtrudeGeometry(new THREE.Shape(p), { depth: d - .12, bevelSize: .06, bevelThickness: .06, bevelOffset: -.06, bevelSegments: 1 }).translate(0, 0, .06 - d / 2), c, { ...o, x, y, z, soft: .55 });
  };

  /* ---------- 车：车头朝 -x ---------- */
  const wheel = (x, z, r = .36) => { const o = { rx: z > 0 ? Math.PI / 2 : -Math.PI / 2, u: 14 }; lathe(x, r, z, [[r * .5, .12], [r * .8, .12], [r, .05], [r, -.05], [r * .8, -.12]].reverse(), tyre, o); lathe(x, r, z, [[r * .52, .1], [r * .36, .155], [0, .165]], cream, o); };
  const car = (vx, vz, col, van, east) => T.within({ x: vx, z: vz, ry: east ? Math.PI : 0 }, () => L.within({ x: vx, z: vz, ry: east ? Math.PI : 0 }, () => {
    const l = van ? 4.3 : 3.6, k = l / 2, bw = van ? 1.78 : 1.72, wx = van ? 1.32 : 1.1, low = van ? '#6fa79a' : col, top = van ? col : cream;
    if (van) {
      slab(s => { s.moveTo(-k + .2, .3); s.lineTo(k - .2, .3); s.quadraticCurveTo(k, .3, k, .5); s.lineTo(k, 1.12); s.lineTo(-k, 1.12); s.lineTo(-k, .5); s.quadraticCurveTo(-k, .3, -k + .2, .3); }, bw, .14, low);
      slab(s => { s.moveTo(-k + .02, 1.02); s.lineTo(k - .02, 1.02); s.bezierCurveTo(k, 1.8, k - .05, 2.12, k - .55, 2.12); s.lineTo(-k + .75, 2.12); s.bezierCurveTo(-k + .3, 2.12, -k + .12, 1.7, -k + .02, 1.02); }, bw - .06, .2, top, { b: 2 });
      for (const b of [-1, 1]) for (const [x, w] of [[-1.28, .74], [-.32, .92], [.74, .92], [1.62, .5]]) rbox(x, 1.28, b * (bw / 2 - .035), w, .52, .05, .16, dark);
      rbox(-k + .1, 1.26, 0, .06, .56, 1.3, .2, dark, { rz: -.2 }); rbox(k - .03, 1.34, 0, .06, .44, 1.1, .16, dark, { rz: .03 });
      for (const b of [-1, 1]) { orb(-k + .02, .82, b * .6, .19, metal, { sx: .4 }); L.add(new THREE.SphereGeometry(.15, 10, 8), '#ffe9bd', { x: -k - .02, y: .82, z: b * .6, sx: .45 }); L.add(new THREE.SphereGeometry(.1, 8, 6), '#d8483f', { x: k + .01, y: .78, z: b * .7, sx: .4, sy: 1.4 }); }
    } else {
      slab(s => { s.moveTo(-1.55, .3); s.lineTo(1.55, .3); s.bezierCurveTo(1.86, .3, 1.84, .98, 1.45, 1); s.lineTo(-1.1, 1); s.bezierCurveTo(-1.5, .97, -1.8, .92, -1.8, .58); s.quadraticCurveTo(-1.8, .3, -1.55, .3); }, bw, .2, col, { b: 2 });
      slab(s => { s.moveTo(-.98, .92); s.lineTo(1.42, .92); s.bezierCurveTo(1.4, 1.35, 1.2, 1.62, .75, 1.62); s.lineTo(-.05, 1.62); s.bezierCurveTo(-.5, 1.62, -.72, 1.4, -.98, .92); }, bw - .26, .17, top, { b: 2 });
      for (const b of [-1, 1]) { slab(s => { s.moveTo(-.62, 1.05); s.lineTo(.12, 1.05); s.lineTo(.12, 1.49); s.lineTo(-.02, 1.49); s.quadraticCurveTo(-.36, 1.47, -.62, 1.05); }, .04, 0, dark, { z: b * (bw / 2 - .125) }); slab(s => { s.moveTo(.24, 1.05); s.lineTo(1.18, 1.05); s.quadraticCurveTo(1.12, 1.48, .72, 1.49); s.lineTo(.24, 1.49); }, .04, 0, dark, { z: b * (bw / 2 - .125) }); }
      rbox(-.79, 1.02, 0, .06, .45, 1.08, .14, dark, { rz: -.66 }); rbox(1.345, 1.1, 0, .07, .38, 1, .14, dark, { rz: .42 });
      for (const b of [-1, 1]) { orb(-1.74, .7, b * .55, .185, metal, { sx: .45 }); L.add(new THREE.SphereGeometry(.15, 10, 8), '#ffe9bd', { x: -1.78, y: .7, z: b * .55, sx: .5 }); L.add(new THREE.SphereGeometry(.09, 8, 6), '#d8483f', { x: 1.74, y: .72, z: b * .6, sx: .5, sy: 1.3 }); }
    }
    for (const e of [-1, 1]) rbox(e * (k + .02), .34, 0, .16, .16, bw - .1, .08, metal);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { T.add(new THREE.TorusGeometry(.42, .055, 5, 10, Math.PI), low, { x: a * wx, y: .36, z: b * (bw / 2 - .02), soft: 1 }); wheel(a * wx, b * (bw / 2 - .1)); }
    orb(-.62 - (van ? 1.2 : 0), van ? 1.3 : 1.12, bw / 2 + .06, .09, low, { sx: .6 }); orb(-.62 - (van ? 1.2 : 0), van ? 1.3 : 1.12, -bw / 2 - .06, .09, low, { sx: .6 });
    block(vx, vz, l + .1, 1.8);
  }));

  /* ---------- 植物 ---------- */
  const greens = ['#4f9a58', '#63b05f', '#3f8650'], pots = ['#d9775a', '#6fa79a', '#e9c27a', '#8a6fa8'];
  const plant = (px, pz, r = .26, kind = 0) => T.within({ x: px, y: PAVE, z: pz }, () => {
    lathe(0, 0, 0, [[r * .74, 0], [r * .84, .05], [r * 1.06, .4], [r * 1.2, .43], [r * 1.18, .52], [r * .95, .5], [0, .46]], pk(pots), { u: 12 });
    if (kind) { T.cyl(0, .4, 0, .035, .05, .95, '#8a6248', 7); const c = pk(greens); for (const [x, y, z, q] of [[0, 1.75, 0, .4], [-.24, 1.5, .1, .28], [.25, 1.52, -.08, .29], [.05, 1.45, .24, .24]]) orb(x, y, z, q, pk([c, c, greens[1]]), { u: 10, v: 7 }); }
    else for (let k = 0; k < 8; k++) { const a = k * 2.4 + rr(.4), t = k < 3 ? .12 : .5, h = k < 3 ? .42 : .34; T.within({ y: .46, ry: a }, () => orb(Math.sin(t) * h * .8 + .03, Math.cos(t) * h * .85, 0, h, greens[k % 3], { sx: .16, sz: .3, rz: -t, u: 7, v: 5 })); }
    block(px, pz, r * 2, r * 2);
  });
  const tree = (X, z, h, r) => T.within({ x: X, y: PAVE, z }, () => {
    lathe(0, 0, 0, [[.2, 0], [.13, .3], [.1, h * .7], [.09, h + .5]], '#8a6a55', { u: 9 }); for (const a of [-1, 1]) T.cyl(a * .3, h - .45, a * .1, .05, .07, 1.1, '#8a6a55', 6, { rz: -a * .55 });
    const g = ['#7db255', '#93c566', '#669a49'];
    for (const [x, y, q, k] of [[0, 1.9, 1.05, 0], [-.75, 1.25, .8, 2], [.78, 1.35, .82, 0], [.1, 1.15, .85, 2], [-.4, 2.45, .7, 1], [.45, 2.5, .68, 1]]) orb(x * r / 1.3, h + y * r / 1.3 - .3, (k - 1) * .35 + rr(-.15, .15), q * r / 1.3, g[k], { sy: .88, u: 14, v: 10 });
    block(X, z, .35, .35);
  });

  /* ---------- 橱窗货品：原点在窗台中央，+z 朝街，宽 w ---------- */
  const row = (w, n, f) => { for (let k = 0; k < n; k++) f(-w / 2 + w * (k + .5) / n, k); };
  const books = (x, n, y = 0) => { let u = 0; for (let k = 0; k < n; k++) { const t = rr(.07, .13), h = rr(.34, .52); brick(x + u + t / 2, y, 0, t * .92, h, .2, pk(['#c9584a', '#3f8f86', '#e2b04a', '#6d5a9c', '#e88f6a', '#4d78a8'])); u += t; } };
  const shelf = (w, y = .95) => { brick(0, y, -.02, w * .94, .07, .3, '#b98650'); };
  const bottle = (x, y, c) => lathe(x, y, 0, [[.075, 0], [.085, .03], [.085, .27], [.035, .37], [.032, .52], [0, .53]], c, { u: 8 });
  const shoe = (x, y, c, boot) => T.within({ x, y }, () => { brick(.03, 0, 0, .44, .06, .18, cream); orb(.09, .1, 0, .13, c, { sx: 1.3, sz: .75, u: 10, v: 6 }); rbox(-.09, .05, 0, .2, boot ? .44 : .19, .18, .07, c); if (boot) rbox(-.09, .42, 0, .23, .08, .2, .04, cream); else brick(.02, .19, 0, .1, .03, .1, cream, { rz: -.5 }); });
  const bouquet = (x, y, c) => { lathe(x, y, 0, [[.09, 0], [.14, .26], [0, .27]], pk(pots), { u: 8 }); for (const [a, b, q] of [[-.11, .4, .1], [.11, .42, .1], [0, .52, .12], [-.02, .36, .1]]) orb(x + a, y + b, .03, q, pk(c), { u: 7, v: 5 }); orb(x, y + .34, -.03, .19, '#5da05c', { sz: .5, u: 7, v: 5 }); };
  const bust = (x, c, wig) => { lathe(x, 0, 0, [[0, 0], [.16, 0], [.16, .04], [.03, .07], [.03, .5]], '#8a6248', { u: 10 }); lathe(x, .45, 0, [[0, 0], [.17, .04], [.19, .2], [.27, .5], [.24, .64], [.09, .72], [.07, .8], [0, .82]], c, { sz: .55, u: 12 }); if (wig) { orb(x, 1.42, 0, .17, cream, { sy: 1.1 }); for (const a of [-1, 1]) for (const b of [0, 1]) orb(x + a * .17, 1.36 - b * .14, .02, .08, '#fffaf0', { u: 8, v: 6 }); } else brick(x, .92, .13, .06, .3, .04, '#c9584a'); };
  const GOODS = {
    books: w => { shelf(w); row(w, 4, (x, k) => { books(x - .32, 5 + k % 2); books(x - .3, 5, 1.02); }); },
    paper: w => { shelf(w, .85); row(w, 4, (x, k) => { brick(x, 0, 0, .5, .12 + k % 3 * .07, .3, cream); books(x - .3, 4, .92); if (k % 2) { lathe(x + .3, .92, 0, [[0, 0], [.08, 0], [.09, .18], [0, .17]], '#3f8f86', { u: 10 }); for (const a of [-.04, .02, .06]) T.cyl(x + .3 + a, 1, 0, .014, .014, .28, pk(['#e2b04a', '#c9584a']), 5, { rz: -a * 4 }); } }); },
    clothes: w => row(w, 4, (x, k) => bust(x, ['#4d6a94', '#e9d8bd', '#8a4f58', '#5b7a68'][k])),
    robes: w => row(w, 3, (x, k) => bust(x, ['#3a3644', '#8a3b42', '#3a3644'][k], true)),
    bottles: w => { shelf(w); row(w, 11, (x, k) => { bottle(x, 0, ['#3f6b4c', '#7a2f3f', '#c79b4a'][k % 3]); if (k % 5 !== 2) bottle(x, 1.02, ['#7a2f3f', '#3f6b4c', '#3f6b4c'][k % 3]); }); },
    bowls: w => { row(w, 4, x => { lathe(x, 0, 0, [[0, 0], [.1, 0], [.12, .04], [.25, .17], [.26, .2], [.22, .19], [0, .17]], '#e8654f'); orb(x, .18, 0, .2, '#f3d58f', { sy: .4 }); orb(x + .07, .26, .05, .06, '#fff7e6', { sy: .7, u: 8, v: 6 }); for (const a of [0, .05]) T.cyl(x - .14 + a, .2, .02, .011, .011, .4, '#8a5a3c', 5, { rz: .5 }); }); row(w, 3, x => { orb(x, 1.62, .06, .21, '#f0643f', { sy: .85, u: 10, v: 6 }); T.cyl(x, 1.78, .06, .08, .08, .05, '#e2b04a', 8).cyl(x, 1.42, .06, .08, .08, .05, '#e2b04a', 8).cyl(x, 1.83, .06, .01, .01, .3, '#3a3644', 4); }); },
    pictures: w => row(w, 4, (x, k) => { const h = [1, .75, 1.1, .8][k]; brick(x, .5, 0, w / 4.6, h, .07, ['#e2b04a', '#fff7e6', '#8a6248', '#3a3644'][k]); brick(x, .58, .03, w / 4.6 - .16, h - .16, .05, ['#7fb8c9', '#f0a07a', '#f6e3c8', '#c98fb0'][k]); orb(x + .1, .5 + h * .62, .05, .13, ['#fff3c4', '#c9584a', '#3f8f86', '#ffd97d'][k], { sz: .2 }); orb(x - .12, .7, .05, .22, ['#4f9a58', '#6d5a9c', '#e88f6a', '#4d78a8'][k], { sz: .15, sy: .6 }); }),
    records: w => row(w, 5, (x, k) => { const c = ['#e2b04a', '#c9584a', '#3f8f86', '#c98fb0', '#4d78a8'][k]; for (const y of k % 2 ? [.05, .95] : [.5]) { T.cyl(x + .13, y - .02, -.01, .3, .3, .03, '#2f2b36', 20, { rx: Math.PI / 2, y: y + .32 }); brick(x - .06, y, .03, .6, .62, .05, c); orb(x - .06, y + .31, .055, .17, cream, { sz: .12 }); } }),
    flowers: w => { shelf(w, .62); row(w, 6, (x, k) => { bouquet(x, .69, [['#ff9eb5', '#fff3f0'], ['#ffd35a', '#ff9f5a'], ['#b58fe0', '#ff9eb5']][k % 3]); if (k % 2) bouquet(x, 0, ['#fff3f0', '#ffd35a']); }); },
    shoes: w => { shelf(w, .7); row(w, 4, (x, k) => { shoe(x, 0, ['#8a4f38', '#3a3644', '#c9584a', '#3f8f86'][k]); shoe(x, .77, ['#e2b04a', '#8a4f38', '#3a3644', '#8a4f38'][k]); }); },
    boots: w => { shelf(w, .8); row(w, 4, (x, k) => { shoe(x, 0, ['#8a4f38', '#3a3644', '#a8703a', '#5b4a44'][k], true); shoe(x, .87, ['#a8703a', '#8a4f38', '#5b4a44', '#3a3644'][k], true); }); },
    hats: w => row(w, 5, (x, k) => { const h = [.35, .8, .5, .95, .4][k], c = ['#5b4a7a', '#c9584a', '#e2c08a', '#3f8f86', '#3a3644'][k]; lathe(x, 0, 0, [[0, 0], [.12, 0], [.12, .03], [.03, .06], [.03, h]], '#8a6248', { u: 8 }); lathe(x, h, 0, [[0, 0], [.3, .01], [.32, .03], [.3, .05], [.17, .06], [.17, .2], [.13, .27], [0, .28]], c, { sz: .8 }); lathe(x, h, 0, [[.178, .065], [.18, .12]], cream, { sz: .8 }); }),
    cakes: w => { shelf(w, .62); row(w, 5, (x, k) => { for (const y of [0, .69]) { const j = (k + (y ? 2 : 0)) % 3; lathe(x, y, 0, [[0, 0], [.1, 0], [.03, .04], [.03, .14], [.24, .15], [.25, .17], [0, .17]], cream, { u: 12 }); if (j === 0) { T.cyl(x, y + .17, 0, .19, .19, .16, '#e9b98a', 16); lathe(x, y + .33, 0, [[.2, 0], [.2, .04], [.15, .07], [0, .07]], '#ff9eb5'); orb(x, y + .43, 0, .045, '#c9584a', { u: 8, v: 6 }); } else if (j === 1) for (const a of [-.1, .02, .12]) orb(x + a, y + .23, a * .3, .085, '#d99a52', { sy: .75, u: 8, v: 6 }); else { brick(x, y + .18, 0, .34, .06, .2, '#f0d2a0'); brick(x, y + .24, 0, .36, .04, .21, '#6cb35f'); brick(x, y + .28, 0, .34, .08, .2, '#e9bd80'); } } }); }
  };
  const KIND = { BOOKS: 'books', CHAMBERS: 'books', STATIONERY: 'paper', STATIONER: 'paper', NEWS: 'paper', TAILOR: 'clothes', 'ROBES & WIGS': 'robes', WINE: 'bottles', NOODLES: 'bowls', GALLERY: 'pictures', RECORDS: 'records', FLORIST: 'flowers', 'SHOE REPAIR': 'shoes', BOOTS: 'boots', HATS: 'hats', LUNCH: 'cakes' };
  // 一间铺面：x 中心，w 宽，s 街的哪一侧；窗占四分之三，门占四分之一。name 决定摆什么货
  const shop = (x, w, s, name, trim, awn, at) => {
    const frame = { x, z: at(0), ry: s > 0 ? Math.PI : 0 }, lit = '#ffcb86', door = awn || '#3f7f78';
    const dw = Math.min(1.25, w * .24), ww = w - dw - .35, wx = -w / 2 + ww / 2, dx = w / 2 - dw / 2;
    T.within(frame, () => L.within(frame, () => {
      // 橱窗：圆角窗框、发光的底、两道反光、窗台
      plate(wx, .5, 0, ww + .26, 2.75, .3, .22, trim); L.add(new THREE.BoxGeometry(ww, 2.25, .1), lit, { x: wx, y: 1.83, z: .12 }); rbox(wx, .55, .12, ww + .3, .2, .62, .09, trim);
      for (const [a, b] of [[-.3, .34], [-.17, .1]]) { const g = new THREE.PlaneGeometry(b, 2.6), P = g.attributes.position; for (let i = 0; i < 4; i++) P.setX(i, P.getX(i) + P.getY(i) * .35); L.add(g.scale(1, .86, 1), '#ffd79c', { x: wx + ww * a, y: 1.83, z: .175 }); }
      T.within({ x: wx, y: .75, z: .28 }, () => GOODS[KIND[name] || 'books'](ww * .94));
      // 门：有雨棚时圆窗低一点，免得被挡住
      plate(dx, 0, 0, dw + .22, 3.25, .3, .3, trim); plate(dx, .14, .04, dw, 2.95, .3, .24, door);
      L.add(new THREE.CylinderGeometry(dw * .3, dw * .3, .06, 18), lit, { x: dx, y: awn ? 1.72 : 2.2, z: .19, rx: Math.PI / 2 }); orb(dx - dw * .34, 1.12, .24, .06, '#e2b04a', { u: 8, v: 6 });
      if (!awn) return;
      // 雨棚：四分之一圆弧，外沿一排半圆边
      const n = Math.round(w / .62), b = w / n;
      for (let k = 0; k < n; k++) { const c = k % 2 ? cream : awn, X = -w / 2 + b * (k + .5); both(new THREE.CylinderGeometry(1.1, 1.1, b, 6, 1, true, 0, Math.PI / 2), c, { x: X, y: 2.3, z: .12, rz: Math.PI / 2, soft: 1 }); both(new THREE.CircleGeometry(b / 2, 7, Math.PI, Math.PI), c, { x: X, y: 2.31, z: 1.22, soft: 1 }); }
    }));
  };
  return { car, plant, tree, shop };
}
