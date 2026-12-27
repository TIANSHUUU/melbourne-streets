// stops/flinders.js：第一站，Flinders Lane 的 Ross House 和 Dukes
// 坐标：-x 西，+x 东，+z 南，-z 北。街面中线 z=0，建筑立面在 z=±5.6。
'use strict';
window.STOP = {
  title: bi('Flinders Lane 散步', 'A walk on Flinders Lane'),
  intro: bi('早上七点半，走进 Dukes 点一杯，再去小巷里找个牛奶箱坐下。', 'Half past seven in the morning. Order a coffee at Dukes, then find a milk crate to sit on in the laneway.'),
  small: bi('风格化作品，非 Dukes 官方。Ross House 按文字资料搭建，街道长度有压缩，其余店面和小巷是虚构的。', 'A stylised project, not made by Dukes. Ross House is built from written records, the street is shortened, and the other shops and the laneway are invented.'),
  about: bi('拱的数量、店内家具位置和招牌是推测，邻近店面和小巷是虚构。', 'The number of arches, the furniture layout and the signs are guesses. Neighbouring shops and the laneway are invented.'),
  route: [bi('找到 Ross House 的红砖拱', 'Find the brick arches of Ross House'), bi('进 Dukes 点一杯', 'Order a coffee at Dukes'), bi('去小巷的牛奶箱坐坐', 'Sit on a milk crate in the laneway')],
  menu: [['Flat white', bi('奶泡薄，咖啡味足', 'Thin foam, strong coffee')], [bi('手冲', 'Pour over'), bi('干净、有果香', 'Clean and fruity')], ['Batch brew', bi('批量滴滤，马上能喝', 'Filter coffee, ready now')]],
  home: { x: 21.5, z: 3.7, yaw: 1.86, face: -Math.PI / 2 }, boundsX: [-43.8, 41],
  hello: [bi('往西走', 'Head west'), bi('红砖大拱的那栋就是 Ross House，Dukes 在它的底层。', 'Ross House is the one with the big brick arches. Dukes is on its ground floor.')],
  arrive: { at: (x, z) => Math.abs(x) < 9 && z > 2, say: [bi('Ross House 到了', 'This is Ross House'), bi('拖动画面抬头看看砖拱。门口可以按 E 读它的故事。', 'Drag to look up at the arches. Press E out front to read its story.')] },
  ready: bi('出门往左走，过马路，SHOE REPAIR 旁边那条挂着灯串的小巷。', 'Turn left outside and cross the road. The laneway with the string lights is next to SHOE REPAIR.'),
  introCam: (t, s) => [12.5 + s * 1.6, 1.75 + Math.sin(t * .17) * .12, -2.1, -1.5 + s, 4.7, 5.2],
  groundY: (x, z) => (Math.abs(z) > 3.2) && x < 41.9 ? (z > 5.7 ? .16 : PAVE) : 0,
  room: { x0: -2.6, x1: 7.8, z0: 5.9, z1: 12.6, h: 4 },
  reach: (x, z) => z < -6 ? 4.2 : 9,
  order: { x: 2.7, z: 8.7, r: 1.5 },
  seat: { x: -11.5, z: -23.2, r: 1.7, face: -Math.PI / 2 - .5, yaw: -1.9, out: [-12.1, -22.3] },
  barista: { at: [3.4, .46, 10.85], work: [4.6, 10.85], ry: Math.PI, steam: [4.55, 1.4, 9.5] },
  cups: '#1f6f5c',
  // [角色, 配色, 大小, x, y, z, 朝向, 座高, 有没有咖啡]
  sitters: C => [['milk', C.OAT, 1.1, -1.92, .16, 10.5, Math.PI / 2, .48], ['avocado', {}, 1.1, 5.3, .16, 7.15, Math.PI, .64], ['bean', {}, 1.12, 4.3, PAVE, 4.95, Math.PI, .32, 1], ['milk', {}, 1.12, -13.6, PAVE, -22.9, 2.6, .32, 1]],
  // [角色, 配色, 大小, 速度, 起点在路线上的位置 0-1, 来回走的路线]
  walkers: C => { const far = z => [[40, z], [-42, z]], near = [[40, 4.45], [9, 4.45], [7.3, 3.9], [3, 3.9], [1, 4.45], [-7.5, 4.45], [-9, 4.75], [-13, 4.75], [-14.5, 4.45], [-42, 4.45]];
    return [['avocado', {}, 1.15, 1.2, .24, far(-4.25)], ['milk', C.PINK, 1.1, 1, .93, far(-4.7), -1], ['bean', C.RED, 1.14, 1.1, .08, near], ['avocado', C.BLUE, 1.02, 1.3, .85, near, -1]]; },
  pigeons: [-5, .4],
  sights: [{ id: 'ross', x: -1, z: 3.2, r: 4.6, label: bi('读读 Ross House', 'Read about Ross House'), title: bi('Ross House，1898 至 1900 年', 'Ross House, 1898 to 1900'),
    text: [bi('它原本是进口商 Sargood, Butler, Nichol and Ewen 的六层仓库，存放从世界各地运来的杂货。旧楼在 1897 年烧毁，所以新楼特别讲究防火：装了自动喷水和防火门，窗户也往里缩。',
      'This was a six-storey warehouse for the importers Sargood, Butler, Nichol and Ewen, who dealt in goods from around the world. Fire had destroyed the earlier building here in 1897, so the new one was planned to resist it, with sprinklers, fireproof doors and windows set back into the walls.'),
    bi('它是墨尔本现存唯一由 John Sulman 设计的建筑。从下往上看：花岗岩基座、砂岩柱、砖拱里的铸铁凸窗，顶上还有女像柱和大檐口。',
      'It is the only building by architect John Sulman still standing in Melbourne. Look from the ground up: granite base, sandstone piers, cast-iron bay windows inside brick arches, then caryatids and a deep cornice at the top.')],
    src: [[bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd-dr.heritage.vic.gov.au/places/750'], ['Ross House Association', 'https://rosshouse.org.au/?p=178']] }],
  build(S) {
  const { scene, lam, W, I, L, bulbs, glass, litC, dimC, solid, block, flat, sign, road, paving, cobble, facade, crate, plant, bike, car, mural, leaf, hang } = S;

  /* ---------- 地面 ---------- */
  const roadT = road(), cob = cobble(2, 13);
  flat(roadT, -36, 0, 0, 176, 6.4);
  for (const s of [-1, 1]) { flat(paving(74, 1.2), -36, PAVE, s * 4.4, 148, 2.4); W.box(-36, 0, s * 3.2, 148, PAVE + .01, .22, '#77717f'); }
  flat(roadT, 51, .002, 0, 18, 120);
  flat(cob, -12.75, PAVE + .005, -19, 4.5, 26.8);
  for (const x of [48.6, 50.1, 52.6, 54.1]) W.box(x, .004, 0, .09, .02, 120, '#b9b2bd');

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
  for (const [bx, bz] of [[2.3, 9.4], [4.1, 9.4], [5.9, 9.4], [-1.2, 8.3], [-1.2, 10.5], [5.3, 6.7]]) { I.box(bx, 2.75, bz, .02, 1.4, .02, '#2b2430').cyl(bx, 2.55, bz, .06, .2, .2, dg, 10); L.ball(bx, 2.53, bz, .09, '#fff0c4'); bulbs.push([bx, 2.5, bz, 1]); }

  /* ---------- 门外 ---------- */
  crate(4.3, 5, '#3f6fb0', PAVE, .2); crate(5.3, 4.95, '#d8574a', PAVE, -.15); crate(6.3, 5.02, '#3f6fb0', PAVE, .1);
  plant(1.65, 5.15, .25, 1); plant(-1.6, 5.15, .25, 1); plant(-7.2, 5.1); plant(16.2, 5.05); plant(5.3, -5.05, .24); plant(13.3, -5, .28, 1); plant(12.6, -5.1, .24); plant(30.1, 4.98, .3, 1); plant(-23.5, -4.98, .3, 1);
  // A 字牌
  for (const s of [-1, 1]) W.box(-.95 + s * .13, PAVE, 4.1, .04, .95, .6, '#5a3a30', { rz: s * .22 });
  sign(['COFFEE', 'TODAY'], -.7, .66, 4.1, .5, .7, Math.PI / 2, '#24443e', '#fff0d8', '700 230px Georgia,serif', false).rotation.set(0, Math.PI / 2, 0); block(-.95, 4.1, .5, .6);
  for (const [hx, hz] of [[-10.5, 3.7], [-12, 3.7]]) { W.box(hx - .3, PAVE, hz, .05, .8, .05, '#c5bec8').box(hx + .3, PAVE, hz, .05, .8, .05, '#c5bec8').box(hx, .9, hz, .65, .05, .05, '#c5bec8'); block(hx, hz, 1.3, .4); }
  bike(-10.5, 3.85, '#d8574a', .06); bike(-12, 3.55, '#2e7f77', -.05);
  // 垃圾桶、灯、横跨街道的吊灯
  for (const [bx, bz] of [[18.5, 3.75], [-22, -3.75]]) { W.cyl(bx, PAVE, bz, .28, .26, .95, '#3d5a52', 10).cyl(bx, 1.09, bz, .3, .3, .08, '#c5bec8', 10); block(bx, bz, .5, .5); }
  for (const lx of [-34, -19, 14, 30]) { W.box(lx, 7.6, 0, .03, .03, 11.2, '#3b3040'); W.cyl(lx, 7.15, 0, .1, .32, .28, '#3b3040', 10); L.cyl(lx, 7.08, 0, .24, .24, .07, '#ffe6b0', 10); bulbs.push([lx, 7, 0, 2.4]); }
  for (const lx of [-2.67, -7.8, 7.8]) { W.box(lx, 3.3, 5.35, .06, .06, .5, '#2b2430').cyl(lx, 2.85, 5.12, .13, .08, .34, '#2b2430', 6); L.cyl(lx, 2.9, 5.12, .11, .08, .24, '#ffd890', 6); bulbs.push([lx, 3, 5.05, .9]); }
  car(16, -2.15, '#e8dccb', true); car(-22, 2.2, '#c86a55'); car(-29, 2.2, '#5f7f9a'); car(33, -2.2, '#d7a24e');
  // 街区边界：护栏
  for (const bx of [-44.5]) for (let k = 0; k < 5; k++) { W.box(bx, .55, -4.4 + k * 2.2, .08, .34, 1.9, k % 2 ? '#f6e3c8' : '#e0703f').box(bx, PAVE, -5.1 + k * 2.2, .4, .5, .08, '#5a4a5e'); }

  /* ---------- 小巷：x -15..-10.5, z -5.6..-32 ---------- */
  const banksia = (g, X, Y, r) => { for (let ring = 6; ring > 0; ring--) for (let a = 0; a < 30; a++) { g.strokeStyle = ring % 2 ? '#ffcf5c' : '#e8743b'; g.lineWidth = r * .05; const t = a / 30 * 6.283 + ring * .1, q = r * ring / 6; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(t) * q * .72, Y + Math.sin(t) * q); g.stroke(); } };
  const m1 = mural(77, '#1f5f74', ['#2e8c8a', '#f08a5d', '#23466e', '#f6c667', '#b83b5e'], (g, w, h) => { for (let i = 0; i < 26; i++) leaf(g, rnd(w), rnd(h), rnd(90, 190), rnd(6.3), pick(['#9ed2b4', '#dff0c8', '#4fa58d'])); banksia(g, 250, 190, 130); banksia(g, 760, 220, 150); });
  const m2 = mural(41, '#c84b5b', ['#f2a65a', '#6a4c93', '#f6d8ae', '#2f7f86', '#3b2a55'], (g, w, h) => {
    for (const [X, s] of [[200, 1], [520, 1.25], [840, .95]]) { g.fillStyle = '#fff0d8'; g.beginPath(); g.moveTo(X - 80 * s, 150); g.lineTo(X + 80 * s, 150); g.quadraticCurveTo(X + 70 * s, 150 + 150 * s, X, 150 + 150 * s); g.quadraticCurveTo(X - 70 * s, 150 + 150 * s, X - 80 * s, 150); g.fill(); g.strokeStyle = '#fff0d8'; g.lineWidth = 16 * s; g.beginPath(); g.arc(X + 88 * s, 205, 34 * s, -1.4, 1.6); g.stroke(); g.fillStyle = '#6b3a2e'; g.beginPath(); g.ellipse(X, 150, 78 * s, 16 * s, 0, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffe6b0'; for (const d of [-28, 0, 28]) { g.beginPath(); g.moveTo(X + d, 122); g.bezierCurveTo(X + d + 26, 95, X + d - 26, 70, X + d, 36); g.stroke(); } }
  });
  const m3 = mural(19, '#f2a65a', ['#ef7674', '#7a4c86', '#3f6fb0', '#ffd97d'], (g, w, h) => { g.fillStyle = '#fff0d8'; g.beginPath(); g.arc(w / 2, h * .62, 120, 0, 7); g.fill(); for (let i = 0; i < 22; i++) leaf(g, w / 2, h * .62, 320, i / 22 * 6.283, i % 2 ? '#2f7f86' : '#c84b5b'); g.fillStyle = '#ffd97d'; g.beginPath(); g.arc(w / 2, h * .62, 90, 0, 7); g.fill(); });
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
  sign('← LANEWAY', -9.6, 2.7, -FZ + .36, 1.3, .42, 0, '#fff0d8', '#2e1b33', '700 170px Arial,sans-serif', false).scale.x = 1;

  return S.finish({ tramX: 49.35,
    pools: [[0, PAVE + .02, 4.3, 5, 3.4, .5], [5.3, PAVE + .02, 4.3, 6.5, 3.4, .55], [3, .02, 1.8, 13, 3.4, .22], ...[-34, -19, 14, 30].map(x => [x, .02, 0, 11, 6.3, .42]), ...[-10, -17, -24].map(z => [-12.75, PAVE + .03, z, 4.4, 8, .34])],
    lamps: [[4, 3, 8.4, 15, 11], [-.6, 3, 9, 11, 10], [-12.75, 3.9, -21.5, 17, 15], [-12.75, 3.9, -11, 11, 11]] });
  }
};
