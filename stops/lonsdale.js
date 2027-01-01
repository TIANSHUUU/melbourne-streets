// stops/lonsdale.js：第四站，Lonsdale Street 东段：旧 Black Eagle Hotel 里的 Patricia 二店、Madame Brussels Lane 和 17 Casselden Place
// 坐标：-x 西，+x 东，+z 南，-z 北。店在路北（z=-5.6），x -13.6..0；店西边是写字楼前的小广场 x -19.5..-13.6；Madame Brussels Lane 从 x=9.6..14.4 往北（-z）。
// 宽街：人行道 z -5.6..-2.2，车道 z -2.2..9.4，中间一条种树的安全岛，路南立面 z=12.4。
'use strict';
window.STOP = {
  title: bi('Patricia 二店和 Little Lon', 'Patricia on Lonsdale and Little Lon'),
  intro: bi('1850 年的青石小酒馆，夹在玻璃高楼中间，现在是 Patricia 的第二家店。点一杯，站在窗边喝。', 'A small bluestone pub from 1850, squeezed between glass towers, is now the second Patricia. Order a coffee and drink it standing at the window.'),
  small: bi('风格化作品，非 Patricia Coffee Brewers 官方。店面、门面和两间房按公开照片搭建并略微加宽，街道和小巷有压缩，邻近店面是虚构的。', 'A stylised project, not made by Patricia Coffee Brewers. The pub front and the two rooms follow published photos, made slightly wider. The street and lane are shortened, and neighbouring shops are invented.'),
  about: bi('店内尺寸是按照片估的，后面的楼梯间只做了样子。墙角旧招牌的字是重新写的。小屋其实在隔壁的 Casselden Place，为了好走挪近了。邻近店面是虚构。', 'Room sizes are estimated from photos, and the stair room at the back is only for show. The wording on the old painted signs is made up. The cottage really stands on Casselden Place, the next lane, and was moved closer. Neighbouring shops are invented.'),
  route: [bi('找到旧 Black Eagle 酒馆', 'Find the old Black Eagle pub'), bi('进 Patricia 点一杯', 'Order a coffee at Patricia'), bi('站到窗边的长台喝', 'Drink it at the window bench')],
  menu: [['White', bi('加奶，奶量跟店员说', 'With milk, as much as you like')], ['Black', bi('黑咖啡，浓缩或加水', 'Espresso, short or long')], ['Filter', bi('手冲，一次只做一杯', 'Pour-over, made one cup at a time')]],
  home: { x: -41.5, z: -3.6, yaw: -1.36, face: Math.PI / 2 }, boundsX: [-44.6, 37],
  hello: [bi('往东走', 'Head east'), bi('玻璃高楼旁边那栋灰色两层小楼，就是 1850 年的 Black Eagle。', 'The grey two-storey building beside the glass tower is the Black Eagle, from 1850.')],
  arrive: { at: (x, z) => Math.hypot(x + 13, z + 4) < 5.5, say: ['Black Eagle Hotel', bi('门头上挂着铁牛奶箱的就是 Patricia，门在左边。', 'Patricia is under the hanging steel milk crate. The door is on the left.')] },
  ready: bi('店里没有座位。窗边的长台空着，端过去喝。', 'There are no seats here. Take your cup to the bench at the front window.'),
  introCam: (t, s) => [-21.4 + s * .5, 2.1 + Math.sin(t * .17) * .1, 1.5, -9.4 + s * .4, 3.4, -7.5],
  groundY: (x, z) => x > -13.4 && x < -.2 && z < -5.62 && z > -14 ? .2 : z < -2.2 || z > 9.4 || Math.abs(z - 3.6) < .9 ? PAVE : 0,
  room: { x0: -13.4, x1: -.2, z0: -13.9, z1: -5.75, h: 3.2 },
  reach: (x, z) => x > 9.4 && x < 14.6 && z < -6.6 ? 4.4 : 9,
  order: { x: -9.55, z: -9.7, r: 1.2 },
  seat: { x: -7.75, z: -6.98, r: 1.25, face: -2.35, yaw: -2.5, out: [-7.75, -7.5], sit: 0, act: [bi('站到窗边喝', 'Stand at the window'), bi('离开窗台', 'Step away')] },
  barista: { at: [-12.15, .2, -9.7], work: [-12.05, -10.9], ry: Math.PI / 2, steam: [-11.2, 1.6, -10.9] },
  cups: '#f3ead6',
  sitters: C => [['milk', C.OAT, 1.1, -6.95, .2, -11.6, -1.9, 0, 1], ['avocado', {}, 1.08, -3.1, .2, -10.55, 0, 0, 1], ['bean', C.RED, 1.1, -1.35, .2, -8.3, -1.75, 0, 1], ['avocado', C.BLUE, 1.1, -14.6, PAVE, -4.6, .5, 0, 1]],
  walkers: C => { const n = z => [[36, z], [-44, z]];
    return [['milk', C.PINK, 1.12, 1.15, .35, n(-4.35)], ['bean', {}, 1.12, 1.1, .8, n(-3.15), -1], ['avocado', { shoe: '#8a5fb0', shoe2: '#f2c14e' }, 1.05, 1.1, .4, [[-6, -3.7], [11.2, -4], [12, -7], [11.6, -40]]], ['milk', {}, 1.1, 1, .3, [[40, 10.8], [-44, 10.8]]]]; },
  pigeons: [-17, -8.4],
  sights: [
    { id: 'eagle', x: -15.6, z: -7.6, r: 2.9, label: bi('读读 Black Eagle', 'Read about the Black Eagle'), title: bi('Black Eagle Hotel，1850 年', 'Black Eagle Hotel, 1850'),
      text: [bi('1850 年，淘金潮还没来，石匠 William Kennon 在这里并排盖了两栋青石和砖的小楼。最晚到 1853 年，它已经是有执照的酒馆 Black Eagle。城里留到今天的房子，很少有比它更早的。',
        'In 1850, just before the gold rush, a stonemason named William Kennon built a pair of small bluestone and brick houses here. By 1853 they were a licensed pub, the Black Eagle. Very little still standing in the city is older.'),
      bi('1908 年政府削减酒馆牌照，它关了门。后来是寄宿屋、华人木匠的作坊，再后来印刷厂在这里印到 1977 年。2026 年 5 月，Patricia 搬了进来。老店门口能坐牛奶箱，这里没地方放，就在门头挂了一只 1950 年代的铁箱子。',
        'It closed in 1908, when the government was cutting pub licences. After that it was a lodging house, a Chinese cabinet maker\'s workshop, and then a printer\'s until 1977. Patricia moved in in May 2026. There is no room outside for the milk crates customers sit on at the first shop, so a steel one from the 1950s hangs over the door instead.')],
      src: [[bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/154900'], ['Broadsheet', 'https://www.broadsheet.com.au/melbourne/food-and-drink/article/patricia-coffee-opens-lonsdale-street'], ['ArchitectureAu', 'https://architectureau.com/articles/patricia-ii-by-hecker-guthrie/']] },
    { id: 'brussels', x: 11.6, z: -4.4, r: 3.1, label: bi('读读这条巷名', 'Read about the lane\'s name'), title: 'Madame Brussels Lane',
      text: [bi('Madame Brussels 本名 Caroline Hodgson，生在普鲁士，1871 年来到墨尔本。丈夫去外地当警察，她先开寄宿屋，后来在 Lonsdale Street 开起妓院，最出名的一家就在 34 号，离议会只有几分钟路。',
        'Madame Brussels was Caroline Hodgson, born in Prussia, who came to Melbourne in 1871. With her husband posted to the country as a policeman, she ran a boarding house, then brothels along Lonsdale Street. The best known was at number 34, a few minutes from Parliament.'),
      bi('城里的头面人物常来，出庭时也有政客替她辩护。报纸骂了她好多年，1907 年她的店全部关门，第二年她去世。房子早就拆了，这条巷子现在用着她的化名。',
        'Prominent men were regulars, and politicians defended her in court. The papers campaigned against her for years. By 1907 her houses had all closed, and she died the next year. The buildings are long gone, but the lane carries her working name.')],
      src: [['Wikipedia', 'https://en.wikipedia.org/wiki/Madame_Brussels'], [bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/154900']] },
    { id: 'lon', x: 12.6, z: -23, r: 3.4, label: bi('读读 17 号小屋', 'Read about the cottage'), title: bi('17 Casselden Place 和 Little Lon', '17 Casselden Place and Little Lon'),
      text: [bi('1877 年，John Casselden 盖了六间一样的三房小砖屋出租，租客多是华人和独居的女人。1960 年代拆掉五间，只剩 17 号，是市中心唯一留下来的单层工人住宅。',
        'In 1877 John Casselden built six matching brick cottages, three small rooms each, and rented them out, often to Chinese men or women living alone. Five were knocked down in the 1960s. Number 17 is the only single-storey worker\'s house left in the city centre.'),
      bi('这一带叫 Little Lon，当年报纸只写它脏乱、犯罪和红灯区。1988 年和 2002 年的考古从旧粪坑、垃圾坑里挖出大量日用品，其中有不少摆在家里的装饰。住在这里的人不富裕，但也认真过日子。',
        'This block was called Little Lon, and newspapers wrote only about its dirt, crime and brothels. Digs in 1988 and 2002 found something else in the old cesspits and rubbish dumps: household things in huge numbers, many of them chosen to make a home look nice. People here were poor, but they took care over how they lived.')],
      src: [[bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/154898'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Little_Lon_district']] }],

  build(S) {
  const { scene, W, I, L, bulbs, glass, litC, dimC, solid, block, flat, sign, road, paving, cobble, facade, plant, tree, car, bike } = S, H = Math.PI / 2, N = -FZ;
  const mid = (a, b) => [(a + b) / 2, b - a];
  const skin = (t, x, y, z, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; };
  const brickT = (c, c2, rx, ry) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c2; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let q = -1; q < 5; q++) { g.fillStyle = c; g.globalAlpha = rnd(.72, 1); g.fillRect(q * 64 + (r % 2) * 32 + 1.5, r * 16 + 1.5, 61, 13); } g.globalAlpha = 1; }, rx, ry);

  // 盆栽：窄处的镜头会让开，不会钻进树叶里
  const pot = (x, z, r, k) => { plant(x, z, r, k); S.solids.push({ x0: x - .42, x1: x + .42, y0: 0, y1: 2, z0: z - .42, z1: z + .42 }); };

  /* ---------- 地面：双向车道，中间一条种树的安全岛 ---------- */
  for (const [x0, x1, z0, z1] of [[9.3, 9.62, -46, N], [14.38, 14.66, -46, N], [2, 9.5, -33.9, -33.3], [38, 41.5, -50, N]]) W.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, PAVE, z1 - z0, '#6c6874');   // 只垫楼和地面之间的窄缝；整片铺会多算一层
  flat(road(), 20, 0, 3.6, 176, 11.6);
  flat(paving(76, 1.7), 20, PAVE, -3.9, 156, 3.4); W.box(20, 0, -2.2, 156, PAVE + .01, .24, '#77717f');
  flat(paving(76, 1.5), 20, PAVE, 10.9, 156, 3); W.box(20, 0, 9.4, 156, PAVE + .01, .24, '#77717f');
  { const [c, w] = mid(-54, 39); W.box(c, 0, 3.6, w, PAVE, 1.7, '#8d8792').box(c, PAVE, 3.6, w - .4, .05, 1.2, '#7c8f5e'); }
  for (let k = 0; k < 15; k++) W.box(-50 + k * 6, .005, .55, 2.4, .012, .1, '#d8d2d6').box(-50 + k * 6, .005, 6.9, 2.4, .012, .1, '#d8d2d6');
  flat(paving(3, 4.5), -16.6, PAVE + .002, -10, 6, 8.8); for (const z of [-7.2, -9.4, -11.6]) W.box(-16.6, PAVE, z, 6, .012, .34, '#b9b3b6');     // 小广场
  flat(cobble(3, 20), 12, PAVE + .002, -25.3, 4.8, 39.4); W.box(12, PAVE, -25.3, .5, .02, 39.4, '#6c6874');                                     // 小巷
  S.walls.push({ x0: -70, x1: 60, z0: .85, z1: 20 });                                                                                         // 不走上马路

  /* ---------- 路北西段：红砖老厂房、玻璃写字楼和它的门厅 ---------- */
  facade({ x0: -56, x1: -47.2, s: -1, h: 15, wall: '#9a8f94', trim: '#d5ccc6', fl: 3, cols: 4, shop: ['', ''] });
  facade({ x0: -47, x1: -34.4, s: -1, h: 11.4, wall: '#a8604c', trim: '#e6cfae', fl: 2, cols: 5, shop: ['STATIONER', '', 'LUNCH'], awn: '#3b5c74' });
  const teal = '#5d8a96', steel = '#c5ccd0', gl = ['#6d5f8d', '#5c5a86', '#80668f'];
  // 玻璃幕墙：深色底加一格格反光玻璃
  const curtain = (x0, x1, z, h, y0, nx, dy) => { const [c, w] = mid(x0, x1), cw = w / nx; for (let y = y0; y < h - 1; y += dy) { for (let k = 0; k < nx; k++) L.box(x0 + cw * (k + .5), y, z + .03, cw - .1, dy - .16, .06, rnd() < .16 ? pick(litC) : pick(gl)); W.box(c, y - .12, z + .08, w, .1, .1, steel); } };
  W.box(-26.9, 0, -20, 14.8, 38, 28.8, teal); solid(-34.3, -19.5, -34, N); curtain(-34.3, -19.5, N, 38, .4, 7, 3.3); W.box(-26.9, .9, N + .09, 14.8, .06, .06, steel).box(-26.9, 2.5, N + .09, 14.8, .06, .06, steel); for (let k = 0; k < 14; k++) W.box(-33.77 + k * 1.057, .3, N + .09, .05, 3.4, .06, steel); for (const x of [-26, -28.1]) W.box(x, 1, N + .16, .05, .8, .08, '#5b6772'); for (const x of [-34, -30.6, -26.9, -23.2, -19.8]) W.cyl(x, 0, N + .28, .2, .2, 3.9, steel, 9); W.box(-26.9, 3.9, N + .3, 14.8, .3, .8, steel);
  W.box(-16.5, 0, -24.4, 6, 38, 19.6, teal); solid(-19.5, 2.6, -34, -14.5); curtain(-19.5, -13.7, -14.55, 38, .3, 3, 3.3); W.box(-5.4, 0, -24.6, 16, 38, 19.2, teal); curtain(-13.4, 2.6, -14.95, 38, 9.8, 7, 3.3);
  W.box(-16.6, 3.55, -13.9, 5.8, .25, 1.4, steel); for (const d of [-.62, .62]) W.box(-16.6 + d, PAVE, -14.45, .05, 2.6, .06, steel); for (const x of [-18.6, -14.7]) { W.cyl(x, PAVE, -5.9, .09, .09, .85, '#b9c0c4', 9).cyl(x, .99, -5.9, .1, .09, .06, '#8d949a', 9, { rx: .3 }); block(x, -5.9, .24, .24); }
  for (let k = 0; k < 3; k++) for (let y = .4; y < 30; y += 3.3) { L.box(-19.47, y, -7.1 - k * 2.9, .06, 3.14, 2.76, rnd() < .16 ? pick(litC) : pick(gl)); if (!k) W.box(-19.42, y - .12, -10, .1, .1, 8.8, steel); } W.box(-19.4, 2.4, -10, .06, .06, 8.7, steel);   // 朝小广场的一面
  block(-26.9, -5.15, 14.8, .9); block(-3.45, -5.3, 6.9, .62);

  /* ---------- 旧 Black Eagle Hotel：x -13.6..0，z -5.6..-14.2 ---------- */
  const gr = '#b9c5d0', gr2 = '#dde3e8', gr3 = '#97a4b1', fr = '#4f647a', fr2 = '#647c94', slate = '#8291a0', sand = '#e6d6b4', back = -14.2, eave = 6.95, ridge = 9.3, zm = (N + back) / 2;
  const gable = (x, t, c, y0 = 0, up = 0) => { const s = new THREE.Shape([[-N, y0], [-back, y0], [-back, eave + up], [-zm, ridge + up], [-N, eave + up]].map(p => new THREE.Vector2(...p))); W.add(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), c, { x, ry: H }); };
  gable(-13.6, .26, sand); gable(-.26, .26, gr, 0);
  for (const [a, b] of [[-13.6, -12.95], [-11.75, -11.1], [-6.9, -5.2], [-4.1, -2.6], [-1.4, 0]]) { const [c, w] = mid(a, b); W.box(c, 0, N - .2, w, 3.4, .4, gr); }
  { const [c, w] = mid(-11.1, -6.9); W.box(c, 0, N - .2, w, .8, .4, gr).box(c, 3.15, N - .2, w, .3, .4, gr); } W.box(-2, 0, N - .2, 1.2, 1.1, .4, gr).box(-2, 2.9, N - .2, 1.2, .5, .4, gr).box(-4.65, 2.75, N - .2, 1.1, .65, .4, gr).box(-12.35, 3.1, N - .2, 1.2, .3, .4, gr);
  W.box(-6.8, 3.4, N - .2, 13.6, 3.55, .4, gr).box(-6.8, 3.42, zm, 13.2, .12, 8.4, gr3).box(-6.8, 0, back + .15, 13.2, 6.95, .3, gr3);
  W.box(-6.8, 6.35, N + .08, 13.7, .14, .2, gr2).box(-6.8, 6.5, N + .14, 13.8, .22, .34, gr2).box(-6.8, 6.72, N - .1, 13.7, .4, .3, gr2);
  { const run = (zm - N) * -1, len = Math.hypot(run, ridge - eave), a = Math.atan2(ridge - eave, run); for (const s of [1, -1]) { W.box(-6.8, (eave + ridge) / 2 - .06, zm + s * run / 2, 13.2, .12, len, slate, { rx: s * a }); for (const x of [-13.48, -6.5, -.12]) W.box(x, (eave + ridge) / 2 + .06, zm + s * run / 2, .3, .2, len + .1, gr2, { rx: s * a }); } }
  for (const x of [-6.5, -.3]) W.box(x, ridge - .7, zm + .3, .62, 2, 1.1, gr2).box(x, ridge + 1.3, zm + .3, .78, .16, 1.26, gr).cyl(x, ridge + 1.46, zm + .05, .13, .15, .34, '#b9775a', 8).cyl(x, ridge + 1.46, zm + .55, .13, .15, .34, '#b9775a', 8);
  solid(-13.6, 0, back - .3, N, 3.3, 10); solid(-13.6, -13.36, back, N); solid(-.24, 0, back, N); solid(-13.6, 0, back - .3, -13.95); solid(-13.6, -12.92, N - .42, N); solid(-11.78, 0, N - .42, N, 0, .9); solid(-11.78, -11.05, N - .42, N, .9, 3.4); solid(-6.95, 0, N - .42, N, .9, 3.4);
  // 隅石：西南墙角、42 号的门和小窗
  for (let k = 0; k < 15; k++) { const q = k % 2, y = .1 + k * .43; W.box(-13.6 + (q ? .31 : .22) - .05, y, N - (q ? .22 : .31) + .05, q ? .62 : .44, .39, q ? .44 : .62, q ? gr2 : gr3).box(-(q ? .2 : .3) + .02, y, N + .03, q ? .4 : .6, .39, .08, q ? gr2 : gr3); }
  const quoin = (x, w, y0, y1) => { const n = Math.round((y1 - y0) / .36); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const q = k % 2 ? .4 : .28; W.box(x + s * (w / 2 + q / 2), y0 + k * (y1 - y0) / n, N + .03, q, (y1 - y0) / n - .03, .08, k % 2 ? gr2 : gr3); } W.box(x, y1, N + .03, w + .7, .3, .08, gr2); };
  quoin(-4.65, 1.1, .14, 2.75); quoin(-2, 1.2, 1.1, 2.9);
  // 楼上四扇窗、42 号的门和小窗
  const sash = (x, y, w, h, lit) => { W.box(x, y - .1, N + .1, w + .34, .11, .26, gr2).box(x, y, N + .02, w + .12, h + .08, .06, fr); L.box(x, y + .04, N + .05, w - .06, h - .06, .06, lit || pick(dimC)); W.box(x, y + h / 2, N + .1, w, .06, .05, fr).box(x, y, N + .1, .04, h, .04, fr); };
  for (const x of [-11.9, -8.75, -4.85, -1.95]) sash(x, 4.25, 1.15, 1.72);
  W.box(-4.65, .14, N - .12, 1.1, 2.62, .1, fr); for (const d of [-.25, .25]) for (const [y, h] of [[.35, .8], [1.3, 1.2]]) W.box(-4.65 + d, y, N - .06, .36, h, .03, fr2); W.cyl(-4.25, 1.2, N - .03, .035, .035, .05, '#c9a35a', 7, { rx: H }); sign('42', -4.65, 2.93, N + .08, .34, .2, 0, null, '#3d4a57', '700 400px Georgia,serif', false);
  W.box(-2, 1.02, N + .06, 1.4, .1, .3, gr2); for (const x of [-2.6, -1.4]) W.box(x, 1.1, N - .12, .07, 1.8, .1, '#f2efe6'); for (const y of [1.1, 1.98, 2.84]) W.box(-2, y, N - .12, 1.2, .06, .1, '#f2efe6'); W.box(-2, 1.1, N - .12, .03, 1.8, .06, '#f2efe6');
  // 雨水管：两只斗汇成一根
  for (const d of [-.3, .3]) W.box(-6.35 + d, 6, N + .16, .26, .3, .26, gr3).cyl(-6.35 + d / 2, 5.32, N + .14, .05, .05, .82, gr3, 7, { rz: d > 0 ? -.38 : .38 }); W.cyl(-6.35, PAVE, N + .14, .06, .06, 5.3, gr3, 8);
  // 木门面：壁柱、檐板、大窗、敞开的门
  for (const x of [-13.1, -11.43, -6.72]) W.box(x, 0, N + .06, .36, 3.2, .16, fr).box(x, 0, N + .1, .44, .3, .2, fr2).box(x, 3.02, N + .1, .44, .18, .2, fr2);
  W.box(-9.9, 3.2, N + .08, 6.9, .42, .2, fr).box(-9.9, 3.62, N + .16, 7.1, .1, .36, fr2); W.box(-9, .7, N + .1, 4.3, .12, .34, gr2);
  for (let k = 0; k <= 3; k++) W.box(-11.1 + k * 1.4, .8, N - .06, k % 3 ? .06 : .1, 2.36, .1, fr); for (const y of [.8, 2.35, 3.08]) W.box(-9, y, N - .06, 4.2, .07, .1, fr);
  for (const [x, w, y, h] of [[-9, 4.2, 1.98, 2.3], [-2, 1.15, 2, 1.8]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), glass); m.position.set(x, y, N - .08); scene.add(m); }
  W.box(-12.35, 2.45, N - .1, 1.2, .1, .16, fr).box(-12.35, 0, N - .1, 1.2, .19, .5, '#8d949a'); sign('Patricia', -12.35, 2.82, N - .06, 1.05, .42, 0, '#f3dcae', '#3a2d28', 'italic 500 300px "Snell Roundhand","Brush Script MT",cursive');
  W.within({ x: -12.93, z: N - .3, ry: 1.42 }, () => { W.box(.56, .2, 0, 1.12, 2.22, .07, fr); for (const d of [.3, .82]) for (const [y, h] of [[.36, .7], [1.2, 1.05]]) W.box(d, y, .04, .36, h, .02, fr2).box(d, y, -.04, .36, h, .02, fr2); });
  // 门头：卷花铁架挂着 1950 年代的铁牛奶箱
  { const X = -11.55, c = '#59636c', z0 = N + .72; W.box(X, 4.02, N + .55, .05, .05, 1.15, c).box(X, 3.7, N + .04, .06, .7, .06, c).add(new THREE.TorusGeometry(.17, .025, 5, 14, 5), c, { x: X, y: 4.2, z: N + .24, ry: H }).add(new THREE.TorusGeometry(.12, .022, 5, 12, 5), c, { x: X, y: 4.16, z: N + .62, ry: H }).add(new THREE.TorusGeometry(.08, .02, 5, 10, 5), c, { x: X, y: 4.11, z: N + 1.06, ry: H });
    for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) W.box(X + a, 3.42, z0 + b, .03, .4, .03, c).box(X + a / 2, 3.82, z0 + b / 2, .015, .22, .015, c); for (const y of [3.42, 3.55, 3.68, 3.8]) for (const s of [-.2, .2]) W.box(X, y, z0 + s, .42, .022, .022, c).box(X + s, y, z0, .022, .022, .42, c); for (const d of [-.1, 0, .1]) { W.box(X + d, 3.42, z0, .018, .018, .42, c); for (const s of [-.2, .2]) W.box(X + d, 3.42, z0 + s, .016, .4, .016, c).box(X + s, 3.42, z0 + d, .016, .4, .016, c); } }
  // 西山墙：抹灰墙、阁楼窗、说明牌、褪色的旧招牌（字是重写的）
  W.box(-13.64, 6.95, zm, .1, 1.35, .85, fr); L.box(-13.68, 7, zm, .06, 1.24, .74, dimC[0]); W.box(-13.72, 7.6, zm, .04, .05, .74, fr);
  skin(canvasTex(512, 720, (g, w, h) => {
    const flake = (x, y, W0, H0, c) => { g.fillStyle = c; g.fillRect(x, y, W0, H0); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = rnd(.2, .8); g.beginPath(); g.ellipse(x + rnd(W0), y + rnd(H0), rnd(1, 9), rnd(1, 6), rnd(3), 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }, t = (s, y, f, c) => { g.fillStyle = c; g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, y, w * .86); };
    flake(10, 10, 492, 214, '#7f9a7c'); t('FURNITURE', 74, '900 84px Arial', '#f4ecd8'); t('made to order', 142, 'italic 52px Georgia', '#f4ecd8'); t('CHAIRS  ·  CABINETS', 192, '700 34px Arial', '#f4ecd8');
    flake(10, 240, 492, 214, '#7ea3b5'); t('PRINTERS', 306, '900 92px Arial', '#f4ecd8'); t('REAR YARD', 374, '700 46px Arial', '#efdca8'); g.fillStyle = '#efdca8'; g.fillRect(120, 414, 300, 14); g.beginPath(); g.moveTo(120, 396); g.lineTo(70, 421); g.lineTo(120, 446); g.fill();
    flake(10, 470, 492, 130, '#6b6a70'); flake(10, 614, 492, 96, '#93a888');
  }), -13.63, .95, -7.55, 1.75, 2.5, -H);
  W.box(-13.66, 1, -9.9, .1, 1.35, .62, '#4a3a4c'); sign(['BLACK', 'EAGLE', 'HOTEL', '1850'], -13.72, 1.72, -9.9, .5, .95, -H, '#4a3a4c', '#f0e6d8', '700 230px Georgia,serif', false);

  /* ---------- 店内：西边主厅，东边手冲间，后面是楼梯间 ---------- */
  const planks = canvasTex(512, 512, (g, w, h) => { for (let c = 0; c < 8; c++) { let y = -rnd(200); while (y < h) { const l = rnd(180, 330), v = rnd(-12, 12); g.fillStyle = `rgb(${122 + v},${88 + v},${70 + v})`; g.fillRect(c * 64, y, 63, l - 2); y += l; } } g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#4a352c'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; S.speck(g, w, h, 900, .1); }, 9, 6);
  flat(planks, -6.8, .202, -9.95, 13, 8.2);
  const cream = '#efe4cb', joist = '#fbf4e2', oak = '#8a5f42', oak2 = '#6d4832', sg = '#9fb09a', sg2 = '#b3c2ac', navy = '#56628c', navy2 = '#6a77a2', dk = '#4a4b54', st = '#8b929a', px = -5.95;
  I.box(-9.65, 3.3, -9.95, 7.4, .08, 8, '#e4d8bd'); for (let k = 0; k < 13; k++) I.box(-13 + k * .56, 3.06, -9.95, .1, .24, 7.9, joist); I.box(-9.65, 2.86, -10.2, 7.3, .3, .24, joist);
  I.box(-13.31, .2, -9.9, .06, 3.1, 8, cream).box(-9.65, .2, -13.86, 7.4, 3.1, .06, cream); for (const [a, b] of [[-13.4, -12.95], [-11.75, -11.1], [-6.9, -6]]) { const [c, w] = mid(a, b); I.box(c, .2, -6.03, w, 3.1, .05, cream); } I.box(-9, .2, -6.03, 4.2, .6, .05, cream).box(-9.6, 3.1, -6.03, 7.2, .2, .05, cream);
  // 中间的承重墙，开一个通到手冲间的门洞 z -9.1..-7.3
  for (const [a, b] of [[-13.9, -9.1], [-7.3, -6]]) { const [c, d] = mid(a, b); I.box(px - .09, .2, c, .1, 3.1, d, cream).box(px + .09, .2, c, .1, 3.1, d, sg); solid(px - .15, px + .15, a, b, 0, 3.4); } I.box(px - .09, 2.55, -8.2, .1, .75, 1.8, cream).box(px + .09, 2.55, -8.2, .1, .75, 1.8, sg); solid(px - .15, px + .15, -9.1, -7.3, 2.5, 3.4);
  for (const z of [-9.1, -7.3]) I.box(px, .2, z, .34, 2.4, .1, sg2); I.box(px, 2.5, -8.2, .34, .1, 1.9, sg2);
  // 西墙的手工瓷砖、咖啡罐搁板、菜单牌
  const tiles = (x, y, z, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#cdbf9f'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = rnd(-14, 8); g.fillStyle = `rgb(${242 + v},${230 + v},${202 + v})`; g.fillRect(c * 64 + 1.5, r * 64 + 1.5, 61, 61); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(c * 64 + 8, r * 64 + 7, rnd(14, 34), 5); } }, w / .64, h / .64) })); m.position.set(x, y + h / 2, z); m.rotation.y = ry; scene.add(m); };
  tiles(-13.27, .2, -10.35, 6.7, 2.55, H);
  const cans = ['#d9583f', '#f0e2cc', '#e9a06a', '#8d88c4', '#3f6e5c', '#c9a35a', '#5b8fae'], can = (x, y, z, c, r = .075) => I.cyl(x, y, z, r, r, .19, c, 10).cyl(x, y + .19, z, r * 1.04, r * 1.04, .025, '#d9b25e', 10);
  for (const [y, z0, n] of [[1.45, -8.7, 6], [1.95, -8.7, 6], [1.62, -12.6, 5]]) { I.box(-13.14, y, z0 + n * .11, .26, .045, n * .24 + .2, dk); for (let k = 0; k < n; k++) can(-13.14, y + .045, z0 + k * .22, cans[(k + n + (y > 1.7 ? 2 : 0)) % 7]); }
  I.box(-13.14, 1.55, -10.4, .24, .05, 1.7, dk).box(-13.2, 1.6, -10.55, .05, .86, .74, '#4a3a34'); sign(['WHITE', 'BLACK', 'FILTER'], -13.165, 2.05, -10.55, .66, .74, H, '#4a3a34', '#e8cf9a', '600 210px "Avenir Next",Futura,Arial,sans-serif'); I.cyl(-13.12, 1.6, -9.8, .06, .05, .2, '#b8cfd2', 9); for (const [a, b] of [[0, .32], [.07, .26], [-.06, .28]]) I.cyl(-13.12, 1.76, -9.8 + a, .008, .008, b, '#6f8a5c', 4).ball(-13.12, 1.78 + b, -9.8 + a * 1.5, .055, '#e88a3f', { d: 0 });
  // 北墙：通到后厨的门、白色储物桶、挂衣钩；门口的棕垫
  I.box(-8, .2, -13.8, 1.15, 2.25, .08, '#d9cdb0').box(-8, .2, -13.76, .95, 2.1, .06, '#7d93a6').cyl(-7.66, 1.2, -13.7, .035, .035, .05, '#c9a35a', 7, { rx: H }).box(-10.3, 1.75, -13.68, 2.6, .05, .32, '#e6d8b8'); for (let k = 0; k < 6; k++) I.cyl(-11.3 + k * .4, 1.8, -13.68, .15, .14, .3, '#f7f4ec', 12).cyl(-11.3 + k * .4, 2.1, -13.68, .16, .16, .03, '#d9d5cc', 12);
  I.box(-6.6, 1.9, -13.79, .8, .08, .05, oak2); for (const [d, c] of [[-.25, '#c8764a'], [.05, '#e9dcc0'], [.3, '#5b7f94']]) I.box(-6.6 + d, 1.2, -13.72, .22, .72, .09, c); I.box(-12.3, .2, -6.75, 1.05, .025, .7, '#c7a873');
  // 操作台、水槽一侧
  I.box(-13, .2, -11.4, .5, .86, 4.6, dk).box(-12.98, 1.06, -11.4, .56, .05, 4.7, st); for (let k = 0; k < 3; k++) I.cyl(-13.02, 1.11, -12.9 + k * .34, .13, .13, .26, '#f4f1ea', 12); block(-13, -11.4, .6, 4.7);
  // 主吧台：像家具一样立在屋里，深色木板；靠门一头是铁皮玻璃柜
  I.box(-10.95, .2, -10.75, .78, .98, 4.1, oak); for (let k = 0; k < 8; k++) I.box(-10.545, .28, -12.5 + k * .5, .02, .82, .44, k % 2 ? oak : '#7d543a'); I.box(-10.93, 1.18, -10.75, .92, .08, 4.24, oak2); block(-10.95, -10.75, 1, 4.25);
  I.box(-10.95, .34, -8.05, .78, .62, 1.16, st).box(-10.95, .2, -8.05, .5, .16, .8, dk).box(-10.95, .96, -8.05, .84, .04, 1.22, '#a9b0b6').box(-10.95, 1.42, -8.05, .84, .03, 1.22, '#cfe0e0'); block(-10.95, -8.05, .95, 1.3);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(.82, .42, 1.2), glass); m.position.set(-10.95, 1.21, -8.05); scene.add(m); }
  for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const x = -11.2 + r * .25, z = -8.5 + k * .22, y = 1; r === 1 ? I.cyl(x, y, z, .055, .065, .13, '#5a3226', 8) : r ? I.add(new THREE.TorusGeometry(.06, .04, 5, 9), '#d79a54', { x, y: y + .05, z, rx: H }) : I.ball(x, y + .05, z, .085, '#e0a860', { d: 1, sy: .6 }); }
  can(-10.8, 1.45, -8.4, cans[0], .09); can(-10.8, 1.45, -8.18, cans[3], .09); can(-10.8, 1.67, -8.29, cans[1], .09);
  // 咖啡机（扁平的意式机器）、磨豆机、龙头、杯子
  I.box(-11.12, 1.26, -10.9, .5, .1, 1.15, '#2f3138').box(-11.12, 1.36, -10.9, .46, .2, 1.1, st).box(-11.05, 1.56, -10.9, .56, .1, 1.2, '#3a3d45'); for (let k = 0; k < 3; k++) I.cyl(-11.42, 1.36, -11.25 + k * .35, .05, .05, .1, '#d9dde0', 9).box(-11.54, 1.4, -11.25 + k * .35, .2, .035, .04, '#241f22'); for (let k = 0; k < 8; k++) I.cyl(-11.12 + (k % 2) * .16, 1.66, -11.32 + k * .12, .05, .036, .075, '#fffaf0', 8);
  for (const z of [-12, -12.35]) I.box(-11.1, 1.26, z, .2, .34, .24, '#2f3138').cyl(-11.1, 1.6, z, .11, .06, .2, '#9a8a6a', 9); I.cyl(-10.72, 1.26, -9.35, .022, .022, .34, '#dfe3e6', 7).add(new THREE.TorusGeometry(.09, .02, 6, 10, Math.PI), '#dfe3e6', { x: -10.81, y: 1.6, z: -9.35 }); for (let k = 0; k < 5; k++) I.cyl(-10.75 + (k % 2) * .12, 1.26, -9.75 + k * .09, .036, .03, .1, '#cfe0e0', 7);
  // 吧台上方两盏红色吊灯
  for (const z of [-10.1, -10.7]) { I.cyl(-10.6, 2.44, z, .009, .009, .66, '#2b2430', 5).cyl(-10.6, 2.24, z, .035, .17, .22, '#c8382f', 14); L.cyl(-10.6, 2.225, z, .13, .13, .03, '#fff0c4', 12); bulbs.push([-10.6, 2.18, z, .7]); }
  // 窗边的站立长台
  I.box(-9, 1.12, -6.28, 4.5, .08, .46, oak2); for (const x of [-10.6, -9, -7.4]) I.box(x, .2, -6.28, .14, .92, .3, oak); block(-9, -6.2, 4.6, .62); for (const [x, c] of [[-10.1, '#fffaf0'], [-8.7, '#fffaf0']]) I.cyl(x, 1.2, -6.24, .1, .07, .015, c, 12).cyl(x, 1.215, -6.24, .05, .036, .07, c, 10); I.cyl(-9.4, 1.2, -6.3, .055, .045, .2, '#a9c0c4', 9); for (const [a, b, c] of [[0, .3, '#e8688a'], [.07, .24, '#f2c33c'], [-.06, .26, '#e88a3f']]) I.cyl(-9.4 + a, 1.36, -6.3, .007, .007, b, '#6f8a5c', 4).ball(-9.4 + a * 1.4, 1.38 + b, -6.3, .05, c, { d: 0 });
  // 东墙：站立窄台、陶盘、杂志架
  I.box(px - .32, 1.14, -11.5, .4, .07, 3.4, oak2).box(px - .17, 1.21, -11.5, .05, .26, 3.4, oak); for (const z of [-10.1, -12.9]) I.box(px - .3, .2, z, .3, .94, .1, oak); block(px - .35, -11.5, .5, 3.4); for (const [z, y, r] of [[-10.6, 2, .24], [-11.25, 2.12, .19]]) I.cyl(px - .17, y, z, r, r, .04, '#d8c08e', 18, { rz: H }).cyl(px - .19, y, z, r * .74, r * .74, .04, '#e9d7ae', 18, { rz: H });
  I.box(px - .17, .9, -9.38, .05, 1.7, .34, oak); for (let k = 0; k < 3; k++) I.box(px - .24, 1.06 + k * .5, -9.38, .1, .1, .36, oak2).box(px - .25, 1.12 + k * .5, -9.38, .02, .32, .26, ['#e9a6b4', '#fffaf0', '#6fa3b8'][k]);
  // 手冲间：灰绿护墙板，中间一张斜角铁台
  for (const [x, z, w, ry] of [[-.3, -8.4, 4.8, -H], [-3.1, -6.04, 0, 0]]) if (w) { I.box(x, .2, z, .06, 3.1, w, sg); for (let k = 0; k < 5; k++) I.box(x - .04, 1.35, z - w / 2 + (k + .5) * w / 5, .03, 1.75, w / 5 - .22, sg2).box(x - .04, .4, z - w / 2 + (k + .5) * w / 5, .03, .75, w / 5 - .22, sg2); }
  for (const [a, b] of [[-5.85, -2.6], [-1.4, -.3]]) { const [c, w] = mid(a, b); I.box(c, .2, -6.03, w, 3.1, .05, sg); } I.box(-2, .2, -6.03, 1.2, .9, .05, sg).box(-2, 2.9, -6.03, 1.2, .4, .05, sg).box(-2, 1.08, -6.14, 1.3, .06, .3, '#f2efe6'); I.box(-3.1, 3.3, -8.4, 5.6, .08, 4.9, '#8d95a8');
  const bev = (x, z, w, d, y, h, c, k = .34) => { const a = w / 2, b = d / 2, s = new THREE.Shape([[-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]].map(p => new THREE.Vector2(...p))); I.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }), c, { x, y: y + h, z, rx: H }); };
  bev(-3.1, -8.95, .96, 2, .2, .88, dk, .28); bev(-3.1, -8.95, 1.16, 2.2, 1.08, .07, '#7f7a78'); block(-3.1, -8.95, 1.2, 2.2);
  for (let k = 0; k < 3; k++) { const z = -9.55 + k * .3; I.cyl(-3.25, 1.15, z, .075, .085, .12, '#cfe0e0', 10).cyl(-3.25, 1.28, z, .095, .03, .1, '#fffaf0', 10); } I.cyl(-2.85, 1.15, -9.1, .09, .1, .2, '#2f3138', 11).add(new THREE.TorusGeometry(.09, .014, 5, 10, 3.6), '#2f3138', { x: -2.72, y: 1.27, z: -9.1 }); for (let k = 0; k < 4; k++) can(-3.32 + (k % 2) * .19, 1.15, -8.22 + (k >> 1) * .19, cans[(k * 3) % 7], .085);
  I.cyl(-2.85, 1.15, -8.3, .11, .08, .26, '#6a4a3e', 10); for (let k = 0; k < 16; k++) { const a = k * 2.4, t = .25 + (k % 4) * .16; I.cyl(-2.85 + Math.sin(a) * t * .45, 1.38, -8.3 + Math.cos(a) * t * .45, .006, .012, .62, pick(['#7f9a72', '#93ab7c', '#6d8a62']), 4, { rz: -Math.sin(a) * t, rx: Math.cos(a) * t }); }
  // 东南角矮柜、搁架、壁灯和小画
  I.box(-.62, .2, -7.1, .56, .9, 1.5, sg2).box(-.62, 1.1, -7.1, .62, .05, 1.6, '#cfd6c6'); block(-.62, -7.1, .7, 1.6); for (const y of [1.75, 2.2]) I.box(-.46, y, -7.1, .28, .045, 1.1, sg2); for (let k = 0; k < 4; k++) can(-.46, 1.795, -7.45 + k * .22, cans[(k * 2 + 1) % 7]); I.box(-.44, 2.245, -7.3, .2, .07, .4, '#c8c2d4').cyl(-.46, 2.245, -6.85, .09, .06, .12, '#7a4f42', 10);
  const lampW = (x, y, z, s) => { I.cyl(x, y + .1, z, .05, .05, .04, '#2b2d36', 8, { rz: H }).box(x + s * .14, y + .16, z, .28, .025, .025, '#2b2d36').cyl(x + s * .28, y - .08, z, .035, .16, .2, '#2b2d36', 13, { rz: -s * .3 }); L.cyl(x + s * .31, y - .09, z, .12, .12, .03, '#fff0c4', 11, { rz: -s * .3 }); bulbs.push([x + s * .32, y - .14, z, .7]); };
  lampW(-.34, 2.15, -8.75, -1); lampW(px + .16, 2.15, -9.75, 1); I.box(-.36, 1.45, -9.4, .04, .62, .5, '#e9dcc0').box(-.385, 1.5, -9.4, .02, .52, .4, '#7f9a72').box(-.4, 1.5, -9.4, .02, .22, .4, '#4a6c56').ball(-.4, 1.86, -9.32, .07, '#f2d27a', { sx: .2 });
  // 后面的楼梯间：深蓝护墙板，备料台，铁楼梯；只能看，不能走进去
  I.box(-3.1, 2.62, -10.95, 5.6, .7, .12, sg).box(-3.1, .2, -13.86, 5.6, 3.1, .06, navy).box(-.3, .2, -12.4, .06, 3.1, 3, navy).box(px + .12, .2, -12.5, .05, 3.1, 2.9, navy).box(-3.1, 3.3, -12.4, 5.6, .08, 3, '#39415f'); for (let k = 0; k < 5; k++) I.box(-5.3 + k * 1.1, 1.35, -13.82, .86, 1.7, .03, navy2); for (let k = 0; k < 6; k++) L.box(-5.35 + k * .9, 2.76, -10.885, .76, .42, .02, '#5c5a86');
  I.box(-4.5, .2, -13.5, 2.5, .88, .6, navy).box(-4.5, 1.08, -13.5, 2.56, .06, .66, oak); for (const y of [1.6, 2.1]) { I.box(-4.5, y, -13.68, 2.5, .05, .28, navy2); for (let k = 0; k < 10; k++) can(-5.55 + k * .235, y + .05, -13.68, cans[(k + (y > 2 ? 3 : 0)) % 7]); } I.box(-5.3, 1.14, -13.5, .3, .5, .32, '#2f3138').box(-4.7, 1.14, -13.5, .22, .34, .26, '#2f3138').cyl(-4.7, 1.48, -13.5, .1, .06, .16, '#9a8a6a', 9);
  for (let k = 0; k < 10; k++) I.box(-1.3, .2 + k * .3, -11.5 - k * .24, 1.3, .05, .3, '#59617c'); for (const x of [-2, -.62]) I.box(x, 1.75, -12.6, .05, .1, 3.8, st, { rx: .9 }).box(x, 2.55, -12.6, .05, .05, 3.8, st, { rx: .9 }); block(-3.1, -12.35, 5.6, 2.9);

  /* ---------- 36–40 号灰楼、Madame Brussels Lane ---------- */
  facade({ x0: .15, x1: 9.5, s: -1, h: 10, wall: '#b4b9bd', trim: '#d3d7d9', fl: 2, cols: 3, shop: ['', 'GALLERY'], awn: '#3d6a58' }); block(2.5, -5.3, 4.6, .62);
  // 灰楼朝巷子的一面：窗、雨水管、一片爬藤
  for (const z of [-7.6, -11.6, -15.6]) for (const [y, h] of [[1.3, 1.7], [4.9, 1.8], [7.6, 1.6]]) { W.box(9.52, y - .1, z, .1, h + .2, 1.5, '#d3d7d9').box(9.58, y - .16, z, .24, .1, 1.7, '#d3d7d9'); L.box(9.57, y, z, .08, h, 1.24, rnd() < .4 ? pick(litC) : pick(dimC)); W.box(9.62, y, z, .03, h, .05, '#5b6772').box(9.62, y + h * .5, z, .03, .05, 1.24, '#5b6772'); }
  W.cyl(9.62, 0, -9.6, .06, .06, 9.6, '#8d979f', 7).box(9.5, 3.9, -12.1, .16, .24, 13, '#d3d7d9'); for (let k = 0; k < 90; k++) { const y = .2 + 7.5 * Math.pow(rnd(), 1.5), s = .25 + (1 - y / 8) * 1.1; W.ball(9.6, y, -13.6 + Math.sin(y * 1.7) * .35 + rnd(-s, s), rnd(.18, .34), pick(['#5b8a4d', '#6fa05a', '#4a7446', '#8ab469']), { d: 0, sx: .5 }); }
  W.box(5.9, 0, -26, 7.2, 34, 14.6, teal); solid(2.3, 9.5, -33.4, -18.7); for (let k = 0; k < 4; k++) for (let y = .5; y < 16; y += 3.3) L.box(9.53, y, -20.6 - k * 3.4, .06, 2.9, 3.1, rnd() < .3 ? pick(litC) : pick(gl)); for (let y = .35; y < 16; y += 3.3) W.box(9.56, y - .05, -25.7, .1, .12, 14, steel);
  // 巷尾的 Oddfellows Hotel：两层老酒馆（只画了大样）
  W.box(4.6, 0, -38.6, 9.8, 7.4, 9.6, '#d9c7a2').box(4.6, 7.4, -38.6, 10, .4, 9.8, '#efe2c2').box(9.52, 3.7, -38.6, .12, .18, 9.7, '#efe2c2'); solid(-.4, 9.5, -43.4, -33.8); for (const z of [-35.6, -38.4, -41.2]) for (const [y, h] of [[1, 2.1], [4.5, 1.8]]) { W.box(9.54, y - .1, z, .1, h + .2, 1.24, '#efe2c2'); L.box(9.58, y, z, .08, h, 1, y < 2 ? '#ffd08a' : pick(dimC)); }
  // 巷子东边：写字楼裙楼，中间凹进去的是小屋
  const tw = '#d3bfa9', tw2 = '#efe2cf';
  const podium = (z0, z1) => { const [c, d] = mid(z0, z1); W.box(26.4, 0, c, 23.6, 17, d, tw).box(14.56, 4, c, .14, .3, d, tw2); solid(14.6, 38.2, z0, z1); for (let k = 0, n = Math.round(d / 2.6); k < n; k++) for (const y of [.9, 5, 8.6, 12.2]) { const z = z0 + d * (k + .5) / n; L.box(14.56, y, z, .1, 2.4, 1.7, y > 1 && rnd() < .3 ? pick(litC) : pick(dimC)); } };
  podium(-19.4, N); podium(-44, -27.4); W.box(30, 0, -23.4, 16.4, 30, 8, teal); solid(21.8, 38, -27.4, -19.4); for (let k = 0; k < 3; k++) for (let y = .5; y < 22; y += 3.3) L.box(21.77, y, -20.8 - k * 2.6, .06, 2.9, 2.4, rnd() < .2 ? pick(litC) : pick(gl));
  // 沿街一面
  W.box(26.4, 3.9, N + .1, 23.7, .3, .4, tw2).box(26.4, 16.8, N - 5, 23.9, .5, 10.4, tw2); for (let k = 0; k < 8; k++) { const x = 16.2 + k * 2.92; W.box(x - 1.46, 0, N + .06, .4, 3.9, .24, tw2); L.box(x, .5, N + .04, 2.3, 3, .08, '#51476a'); for (const y of [5, 8.6, 12.2]) L.box(x, y, N + .04, 2.1, 2.4, .1, rnd() < .3 ? pick(litC) : pick(dimC)); } block(26.4, -5.3, 23.6, .62);
  W.box(27, 17, -14, 18, 34, 16, '#a7b4bb'); for (let k = 0; k < 6; k++) for (let y = 18.4; y < 50; y += 3.6) L.box(19.4 + k * 3.04, y, -5.95, 2.4, 2.4, .1, rnd() < .25 ? pick(litC) : pick(gl));
  // 17 Casselden Place：单层砖屋，石脚，石板瓦双坡顶
  { const bx = 14.75, b0 = -26.4, b1 = -20.4, [c, d] = mid(b0, b1); W.box(bx + 2.6, 0, c, 5.2, 2.9, d, '#a9654d').box(bx + 2.6, 0, c, 5.3, .35, d + .1, '#6d7178'); solid(bx, bx + 5.2, b0, b1); skin(brickT('#b56d53', '#d9b79a', 5, 2.3), bx - .01, .35, c, d, 2.55, -H); flat(paving(3, 3), 18, PAVE + .003, -23.4, 7.2, 8);
    const a = Math.atan2(1.6, 2.7), len = Math.hypot(1.6, 2.7) + .3; for (const s of [-1, 1]) W.box(bx + 2.6 + s * 1.38, 3.64, c, len, .1, d + .3, slate, { rz: -s * a }); const g = new THREE.Shape([[-2.6, 0], [2.6, 0], [0, 1.55]].map(p => new THREE.Vector2(...p))); for (const z of [b0, b1 - .2]) W.add(new THREE.ExtrudeGeometry(g, { depth: .2, bevelEnabled: false }), '#b56d53', { x: bx + 2.6, y: 2.9, z });
    W.box(bx + 2.6, 3.7, b1 - .6, .6, 1.7, .9, '#a9654d').box(bx + 2.6, 5.4, b1 - .6, .74, .14, 1.04, '#d8cabd').cyl(bx + 2.6, 5.54, b1 - .6, .12, .14, .36, '#c98a68', 8);
    W.box(bx - .05, PAVE, -22.1, .1, 2.3, 1.05, '#f1e6cf').box(bx - .09, PAVE, -22.1, .08, 2.05, .84, '#3d6a58'); for (const [y, h] of [[.4, .62], [1.2, .75]]) for (const e of [-.19, .19]) W.box(bx - .135, y, -22.1 + e, .02, h, .28, '#4f8270'); W.box(bx - .05, .95, -24.5, .1, 1.5, 1.1, '#f1e6cf').box(bx - .14, .86, -24.5, .26, .1, 1.3, '#d8cabd'); L.box(bx - .09, 1.05, -24.5, .06, 1.3, .9, '#ffd08a'); W.box(bx - .13, 1.68, -24.5, .03, .05, .9, '#f1e6cf').box(bx - .13, 1.05, -24.5, .03, 1.3, .04, '#f1e6cf').box(bx - .3, 0, -22.1, .5, .2, 1.1, '#8d949a'); sign('17', bx - .02, 2.6, -22.1, .3, .2, -H, '#23486a', '#ffffff', '700 500px Georgia,serif', false); }
  pot(14.35, -26.9, .24, 1); pot(14.35, -19.8, .24);
  // Little Lonsdale Street 对面
  W.box(12, 0, -53, 44, 13, 8, '#a08a86'); solid(-10, 34, -57, -47); for (let k = 0; k < 9; k++) for (const y of [1, 5, 9]) L.box(1.4 + k * 2.6, y, -48.97, 1.4, 2.2, .08, rnd() < .4 ? pick(litC) : pick(dimC)); S.walls.push({ x0: -10, x1: 34, z0: -60, z1: -42.4 }); flat(road(), 12, .01, -46.8, 50, 5);
  for (const z of [-13, -30]) { W.box(12, 5.4, z, 5, .02, .02, '#3b3040').cyl(12, 5.05, z, .08, .26, .24, '#3b3040', 9); L.cyl(12, 5, z, .19, .19, .06, '#ffe6b0', 9); bulbs.push([12, 4.95, z, 1]); }

  /* ---------- 东头：Spring Street 的电车，对面是公园和外科医师学院 ---------- */
  flat(road(), 47, .004, 0, 11.4, 130); for (const x of [45.4, 46.8, 48.4, 49.8]) W.box(x, .006, 0, .08, .02, 130, '#c4bcc6');
  W.box(78, 0, 4, 50, .1, 120, '#8aa06a').box(72, 0, -21, 16, 9, 26, '#d9c4a2').box(72, 9, -21, 17, .6, 27, '#efe0c2').box(63.7, 0, -21, 1, .8, 27, '#cbb794'); for (let k = 0; k < 8; k++) W.box(63.6, .8, -32.4 + k * 3.26, .7, 7.6, .9, '#efe0c2'); for (let k = 0; k < 7; k++) for (const y of [1.6, 5.2]) L.box(63.9, y, -30.8 + k * 3.26, .1, 2.6, 1.5, pick(dimC));
  for (const [x, z, h, r] of [[57, -3, 4.6, 2.1], [60, 6, 5, 2.4], [58, 15, 4.6, 2.2], [66, 0, 5.4, 2.6], [67, 12, 5.2, 2.6], [57.5, -14, 4.2, 1.9]]) tree(x, z, h, r);

  for (const [z, w, h] of [[-52, 34, 13], [-14, 30, 9], [20, 36, 12], [56, 30, 15]]) W.box(118, 0, z, 14, h, w, pick(['#cdbfb2', '#d9c9b4', '#bdb3b6']));   // 公园后面的矮房子

  /* ---------- 路南 z=12.4 ---------- */
  const so = o => facade({ s: 1, fz: 12.4, ...o });
  so({ x0: -56, x1: -41, h: 27, wall: '#8d8b98', trim: '#c4bec4', fl: 6, cols: 6, far: true }); so({ x0: -40.8, x1: -29, h: 14, wall: '#c7a488', trim: '#efdcbc', fl: 3, cols: 4, shop: ['', ''] }); so({ x0: -28.8, x1: -15, h: 21, wall: '#9aa5ab', trim: '#dfe3e0', fl: 5, cols: 6, shop: ['', 'LUNCH', ''] , awn: '#7a3440' });
  so({ x0: -14.8, x1: -3, h: 12.5, wall: '#b8836a', trim: '#f0d8b2', fl: 2, cols: 4, shop: ['BOOKS', ''], awn: '#2f6c62' }); so({ x0: -2.8, x1: 11, h: 24, wall: '#a69aa6', trim: '#d9cfd4', fl: 6, cols: 6, shop: ['', ''] }); so({ x0: 11.2, x1: 23, h: 15, wall: '#cbb089', trim: '#f4e4c4', fl: 3, cols: 5, shop: ['', 'FLORIST'], awn: '#4b5a7c' }); so({ x0: 23.2, x1: 40, h: 29, wall: '#9d857d', trim: '#dcc4b0', fl: 7, cols: 6, far: true });
  // 西头：Exhibition Street 对面
  for (const [z, w, h, c] of [[-22, 30, 26, '#8d8389'], [26, 28, 31, '#9a8f8c']]) { W.box(-84, 0, z, 26, h, w, c); for (let k = 0; k < 7; k++) for (let y = 3; y < h - 3; y += 3.6) L.box(-70.95, y, z - w / 2 + 2.4 + k * (w - 4) / 6, .1, 2.1, 1.9, rnd() < .4 ? pick(litC) : pick(dimC)); }
  flat(road(), -63, .003, 0, 13, 120);

  /* ---------- 街具 ---------- */
  for (const X of [-37, -24.4, -3.4, 6.2, 19, 31]) tree(X, -2.75, 3.9, 1.5); for (const X of [-42, -29, -16, -3, 10, 23, 35]) tree(X, 3.6, 4.2, 1.7);
  for (const X of [-32, -9.6, 14.6, 34]) { W.cyl(X, 0, 3.6, .07, .1, 7.6, '#4a4f55', 8).box(X, 7.4, 3.6, .06, .06, 5, '#4a4f55'); for (const z of [1.2, 6]) { W.box(X, 7.28, z, .3, .12, .7, '#4a4f55'); L.box(X, 7.24, z, .22, .05, .56, '#ffe6b0'); } bulbs.push([X, 7.1, 1.2, 2.4]); }
  W.cyl(9.2, PAVE, -2.6, .035, .035, 2.9, '#a7abb0', 7); sign('MADAME BRUSSELS LN', 9.2, 2.9, -2.55, 1.7, .26, 0, '#23486a', '#ffffff', '700 104px Arial,sans-serif', false); W.box(9.2, 2.76, -2.585, 1.72, .28, .02, '#8d949a'); block(9.2, -2.6, .15, .15);
  sign('LONSDALE ST', 15.6, 4.42, N + .16, 1.5, .3, 0, '#23486a', '#ffffff', '700 150px Arial,sans-serif', false);
  for (const X of [-20.6, 16.4]) { W.cyl(X, PAVE, -2.7, .28, .26, .95, '#3d5a52', 10).cyl(X, 1.09, -2.7, .3, .3, .08, '#c5bec8', 10); block(X, -2.7, .5, .5); }
  car(-31, -1.2, '#c86a55', false, true); car(-20.2, -1.2, '#7d9a72', false, true); car(1.6, -1.2, '#e8dccb', true, true); car(24.6, -1.2, '#5f7f9a', false, true); car(-24, 8.3, '#dfe3e6'); car(6, 8.3, '#d9b45a');
  for (const [X, l, h] of [[-31, 3.6, 1.7], [-20.2, 3.6, 1.7], [1.6, 4.3, 2.2], [24.6, 3.6, 1.7]]) S.solids.push({ x0: X - l / 2, x1: X + l / 2, y0: 0, y1: h, z0: -2.1, z1: -.3 });
  bike(-7.2, -2.85, '#d9775a', .1); pot(-13.98, -13.9, .26, 1); pot(-19, -13.6, .26, 1);

  return S.finish({ tramX: 47.6, open: true, sunAt: [-5, 6, -2], shadow: { left: -46, right: 46, top: 36, bottom: -34 },
    pools: [[-10, PAVE + .02, -4.6, 8, 3.4, .45], [-9.4, .23, -9.6, 7, 7, .2], [-3, .23, -8.4, 5, 5, .2], [12, PAVE + .02, -13, 6, 7, .35], ...[-32, -9.6, 14.6, 34].map(X => [X, .03, 1, 11, 7, .4])],
    lamps: [[-9.4, 2.7, -8.8, 12, 10, '#ffe9c4'], [-3.1, 2.1, -7.4, 8, 8, '#ffe6bc'], [-12.6, 4.6, -3.6, 9, 12], [12, 4.4, -16, 10, 14]] });
  }
};
