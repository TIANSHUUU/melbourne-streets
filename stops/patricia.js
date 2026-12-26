// stops/patricia.js：第二站，Little Bourke Street 的法律区和 Patricia 老店
// 坐标：-x 西，+x 东，+z 南，-z 北。Little Bourke Street 沿 z=0；Little William Street 从 x=0..6 往南（+z）。
// Patricia 在小巷西侧，门面 x=0 朝东；壁画墙在对面 x=6，朝西。
'use strict';
window.STOP = {
  title: bi('Patricia 和法律区', 'Patricia and the legal precinct'),
  intro: bi('早上七点半，从法院门口走过，拐进小巷。Patricia 没有座位，点一杯，坐在牛奶箱上看壁画。', 'Half past seven in the morning. Walk past the courts and turn into the laneway. Patricia has no seats, so take your coffee to a milk crate and look at the mural.'),
  small: bi('风格化作品，非 Patricia 官方。门面和小巷按实地照片搭建，街道长度有压缩，邻近店面是虚构的。壁画是原创图案，不是真实那幅。', 'A stylised project, not made by Patricia. The shopfront and laneway follow real photos, the street is shortened, and neighbouring shops are invented. The mural is an original design, not the real one.'),
  about: bi('法院的开间数和圆顶位置、店内布局是推测，街道长度有压缩，邻近店面是虚构。壁画是原创图案。', 'The number of court bays, the position of the dome and the shop layout are guesses. The street is shortened and neighbouring shops are invented. The mural is an original design.'),
  route: [bi('找到 Little William Street 街角', 'Find the corner of Little William Street'), bi('进 Patricia 点一杯', 'Order a coffee at Patricia'), bi('坐上牛奶箱看壁画', 'Sit on a milk crate by the mural')],
  menu: [['Black', bi('黑咖啡，浓缩或加水', 'Espresso, short or long')], ['White', bi('加奶，奶量跟店员说', 'With milk, as much as you like')], ['Filter', bi('滴滤，干净清爽', 'Clean and light')]],
  home: { x: 37, z: 3.7, yaw: 1.86, face: -Math.PI / 2 }, boundsX: [-40.8, 43],
  hello: [bi('往西走', 'Head west'), bi('右手边爬满藤的红砖楼是旧高等法院，再往前是最高法院。', 'The ivy-covered brick building on your right is the old High Court. The Supreme Court is just past it.')],
  arrive: { at: (x, z) => Math.hypot(x - 3, z - 3.5) < 5.5, say: ['Little William Street', bi('左转进小巷，深灰色那栋就是 Patricia。对面的最高法院，可以在街上按 E 读它的故事。', 'Turn left into the laneway. Patricia is in the dark grey building. To read about the Supreme Court opposite, press E on the street.')] },
  ready: bi('店里没有椅子。出门往右，转角有个空的牛奶箱。', 'There are no chairs inside. Turn right outside and take the empty milk crate at the corner.'),
  introCam: (t, s) => [5.1, 1.7 + Math.sin(t * .17) * .1, 27.6 + s * .4, -1.6 + s * .5, 3.1, 14],
  groundY: (x, z) => z > 14.6 && z < 23.8 && x < -.1 ? .16 : (Math.abs(z) > 3.2 && x > -41.9) ? PAVE : 0,
  room: { x0: -6.3, x1: -.1, z0: 14.6, z1: 23.8, h: 3.9 },
  reach: (x, z) => z > 7 ? 4.6 : 9,
  order: { x: -2.3, z: 19.4, r: 1.55 },
  seat: { x: 1.55, z: 23.6, r: 1.5, face: Math.PI / 2 + .35, yaw: -.5, out: [2.5, 23.1] },
  barista: { at: [-4.5, .46, 19.3], work: [-4.5, 21.2], ry: Math.PI / 2, steam: [-3.5, 1.45, 21.3] },
  cups: '#8a8f94',
  sitters: C => [['milk', C.OAT, 1.12, .62, PAVE, 21.7, Math.PI / 2 - .25, .32, 1], ['bean', {}, 1.12, .62, PAVE, 19.5, Math.PI / 2 + .3, .32, 1], ['avocado', {}, 1.1, -1.0, .16, 17.9, Math.PI / 2, 0, 1], ['milk', {}, 1.1, 1.75, PAVE, 18.1, -Math.PI / 2 + .5, 0, 1]],
  walkers: C => { const north = z => [[42, z], [-39, z]];
    return [['avocado', C.BLUE, 1.12, 1.2, .3, north(-4.2)], ['bean', C.RED, 1.14, 1.1, .85, north(-4.6), -1], ['milk', C.PINK, 1.1, 1, .12, [[42, 4.4], [-39, 4.4]]], ['avocado', { shoe: '#8a5fb0', shoe2: '#f2c14e' }, 1.02, 1.1, .45, [[-38, 4.7], [-1, 4.7], [3.6, 6.5], [3.9, 20], [3.6, 37.5]]]]; },
  pigeons: [14, 0],
  sights: [
    { id: 'high', x: 32, z: -1.4, r: 6, label: bi('读读旧高等法院', 'Read about the old High Court'), title: bi('旧高等法院，1928 年', 'Old High Court, 1928'),
      text: [bi('澳洲高等法院的第一栋专属大楼，从 1928 年用到 1980 年。在那之前，法官们借用隔壁最高法院的法庭。',
        'The first building made for the High Court of Australia, used from 1928 to 1980. Before that, the judges borrowed a courtroom in the Supreme Court next door.'),
      bi('建筑师是 John Smith Murdoch，堪培拉的旧国会大厦也是他设计的。1935 年因为不够用，加盖了二楼。1940 年代初种下的爬藤，十年后就盖住了大半面墙。',
        'Its architect, John Smith Murdoch, also designed Old Parliament House in Canberra. An upper floor was added in 1935 when the court ran out of room. Ivy planted in the early 1940s had spread over much of the front about ten years later.')],
      src: [['Victoria Law Foundation', 'https://www.victorialawfoundation.org.au/news/the-old-high-court-a-colourful-character-at-90'], [bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/782']] },
    { id: 'law', x: 3, z: -1.4, r: 6.6, label: bi('读读最高法院', 'Read about the Supreme Court'), title: bi('最高法院，1874 至 1884 年', 'Supreme Court, 1874 to 1884'),
      text: [bi('每边约 85 米长的方形大楼，占了半个街区，中间的院子里藏着一座圆顶图书馆。墙基是 Malmsbury 青石，外墙贴塔斯马尼亚砂岩。',
        'A square building about 85 metres along each side, taking up half a city block, with a domed library hidden in the courtyard. It stands on Malmsbury bluestone and is faced with Tasmanian freestone.'),
      bi('1873 年的设计竞赛还闹过丑闻：得奖的两位建筑师里，有一位自己就是评委。',
        'The 1873 design competition caused a scandal: one of the two winning architects was also on the judging panel.'),
      bi('门前的 Little Bourke Street 这一段，曾经叫 Law Courts Place。', 'The stretch of Little Bourke Street out front used to be called Law Courts Place.')],
      src: [[bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/829'], ['eMelbourne', 'https://www.emelbourne.net.au/biogs/EM00845b.htm']] }],

  build(S) {
  const { scene, lam, W, I, L, bulbs, glass, litC, dimC, solid, block, flat, sign, road, paving, facade, crate, plant, car } = S, H = Math.PI / 2;

  /* ---------- 地面 ---------- */
  const roadT = road();
  flat(roadT, 38, 0, 0, 176, 6.4);
  flat(paving(74, 1.2), 34, PAVE, -4.4, 152, 2.4); W.box(34, 0, -3.2, 152, PAVE + .01, .22, '#77717f');
  flat(paving(21, 1.2), -21, PAVE, 4.4, 42, 2.4); W.box(-21, 0, 3.2, 42, PAVE + .01, .22, '#77717f');
  flat(paving(52, 1.2), 58, PAVE, 4.4, 104, 2.4); W.box(58, 0, 3.2, 104, PAVE + .01, .22, '#77717f');
  const lane = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8b8784'; g.fillRect(0, 0, w, h); S.speck(g, w, h, 1800, .13); g.strokeStyle = 'rgba(60,52,64,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); }, 2, 12);
  flat(lane, 3, PAVE, 21.6, 6, 37.2); flat(lane, -7, PAVE + .002, 25.5, 14, 3.2); W.box(3, 0, 3.15, 6, .11, .5, '#8d8a88');
  W.box(5.72, PAVE, 21, .56, .1, 30, '#a5a09a');                                         // 壁画墙脚的水泥台
  flat(roadT, -51, .002, 0, 18, 120); for (const x of [-48.6, -50.1, -52.6, -54.1]) W.box(x, .004, 0, .09, .02, 120, '#b9b2bd');   // William Street 的电车轨

  /* ---------- 北侧：最高法院 x -40..18 ---------- */
  const st = '#ead2a8', st2 = '#fbe8c8', st3 = '#cdb48c', blue = '#868a94', bays = 14, bw = 58 / bays;
  const arch = (w, h, d = .1) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); };
  const ring = (w, t, d) => { const s = new THREE.Shape(); s.absarc(0, 0, w / 2 + t, 0, Math.PI, false); s.absarc(0, 0, w / 2, Math.PI, 0, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); };
  W.box(-11, 0, -13.3, 58, 14, 15.4, st); solid(-40, 18, -21, -FZ);
  W.box(-11, 0, -5.52, 58.2, 1.5, .3, blue).box(-11, 1.5, -5.5, 58.2, .14, .34, st2);
  for (let y = 2.1; y < 6.4; y += .62) W.box(-11, y, -5.585, 58, .05, .04, st3);           // 底层的横向石缝
  W.box(-11, 6.5, -5.45, 58.3, .5, .5, st2).box(-11, 7, -5.5, 58.2, .16, .34, st3).box(-11, 12.6, -5.4, 58.4, .3, .6, st2).box(-11, 12.9, -5.25, 58.6, .42, .9, st).box(-11, 13.3, -5.2, 58.8, .16, 1.05, st2).box(-11, 14, -5.5, 58, .9, .5, st).box(-11, 14.9, -5.45, 58.3, .18, .7, st2);
  for (let k = 0; k < 96; k++) W.box(-39.8 + k * .606, 12.68, -5.02, .22, .24, .2, st2);
  for (let k = 0; k < bays; k++) {
    const x = -40 + bw * (k + .5), end = k < 2 || k > bays - 3, blind = k % 3 === 1;
    if (blind) W.add(arch(1.7, 3.6), st3, { x, y: 2, z: -5.64 }); else L.add(arch(1.7, 3.6), rnd() < .3 ? pick(litC) : pick(dimC), { x, y: 2, z: -5.64 });
    W.add(ring(1.7, .3, .16), st2, { x, y: 4.75, z: -5.62 }).box(x, 5.42, -5.42, .4, .62, .26, st2).box(x, 1.82, -5.45, 2.2, .18, .34, st2);
    if (!blind) W.box(x, 2, -5.5, .07, 3.5, .06, '#7a6d5c').box(x, 3.6, -5.5, 1.7, .07, .06, '#7a6d5c');
    if (blind) W.add(arch(1.5, 3.7), st3, { x, y: 8, z: -5.64 }); else { L.add(arch(1.5, 3.7), rnd() < .3 ? pick(litC) : pick(dimC), { x, y: 8, z: -5.64 }); W.box(x, 8, -5.5, .07, 3.6, .06, '#7a6d5c').box(x, 9.9, -5.5, 1.5, .07, .06, '#7a6d5c'); }
    W.box(x, 7.8, -5.45, 2, .18, .34, st2).add(ring(1.5, .2, .14), st2, { x, y: 10.95, z: -5.62 });
    for (const d of [-1.38, 1.38]) W.cyl(x + d, 7.5, -5.4, .19, .22, 4.6, st2, 9).box(x + d, 7.2, -5.42, .56, .32, .46, st2).box(x + d, 12.1, -5.4, .54, .3, .46, st2).box(x + d, 1.6, -5.52, .5, 4.9, .2, st);
    if (end) W.box(x, 14.9, -5.5, bw, 1.3, .7, st).box(x, 16.2, -5.45, bw + .1, .2, .95, st2);
  }
  // 圆顶图书馆：在院子中央，越过屋顶能看到
  const dx = -7, dz = -44; W.cyl(dx, 0, dz, 10.5, 10.5, 17, st, 24).cyl(dx, 17, dz, 11, 11, .7, st2, 24).cyl(dx, 17.7, dz, 7.6, 7.6, 6.4, st, 24).cyl(dx, 24.1, dz, 9.6, 9.6, .9, st2, 24);
  for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; W.cyl(dx + Math.cos(a) * 9, 17.7, dz + Math.sin(a) * 9, .38, .42, 6.4, st2, 6); }
  W.add(new THREE.SphereGeometry(9, 24, 8, 0, 6.2832, 0, H), '#84a596', { x: dx, y: 25, z: dz, sy: .62 }).cyl(dx, 30.4, dz, 1.5, 1.7, 1.8, st2, 10).ball(dx, 32.4, dz, 1.4, '#84a596', { sy: .7 });
  // 两栋法院之间的铁门
  W.box(19.1, 0, -6.2, .3, 2.9, .3, blue).box(18.2, 0, -6.2, .3, 2.9, .3, blue).box(18.6, 0, -14, 2, 9, .4, '#8d5a4c'); for (let k = 0; k < 5; k++) W.box(18.4 + k * .14, .1, -6.2, .03, 2.6, .03, '#2b2a30'); solid(18, 19.6, -7, -FZ, 0, 3);

  /* ---------- 北侧：旧高等法院 x 19.6..44，两层红砖、对称、爬藤 ---------- */
  const rb = '#a2543f', rb2 = '#7f4032', bas = '#7f828b', cx = 31.8, hz = -7.4;
  flat(paving(12, 1), cx, PAVE + .003, -6.5, 24.6, 1.9);
  W.box(cx, 0, hz - 6, 24.4, 9.4, 12, rb); solid(19.6, 44, hz - 12, hz);
  W.box(cx, 0, hz + .06, 24.6, 1.3, .3, bas).box(cx, 4.9, hz + .06, 24.5, .34, .3, '#cdbfa6').box(cx, 8.1, hz + .08, 24.6, .3, .36, '#cdbfa6').box(cx, 9.4, hz - 5.8, 24.7, .22, 12.2, '#cdbfa6');
  for (let y = 1.75; y < 4.8; y += .44) W.box(cx, y, hz + .015, 24.4, .055, .05, rb2);     // 砖墙的横向凹缝
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const x = cx + side * (3.6 + k * 2.45);
    W.box(x, 1.7, hz + .07, 1.6, 2.75, .16, '#cdbfa6'); L.box(x, 1.85, hz + .12, 1.25, 2.45, .16, k % 2 ? pick(dimC) : pick(litC)); W.box(x, 1.85, hz + .22, .06, 2.45, .05, '#e9e0cc').box(x, 3.2, hz + .22, 1.25, .06, .05, '#e9e0cc');
    W.box(x, 5.5, hz + .05, 1.45, 2.2, .14, '#cdbfa6'); L.box(x, 5.62, hz + .1, 1.15, 1.95, .16, pick(dimC)); W.box(x, 5.62, hz + .2, .06, 1.95, .05, '#e9e0cc').box(x, 6.6, hz + .2, 1.15, .06, .05, '#e9e0cc');
    W.box(x + side * 1.22, 1.3, hz + .06, .34, 6.8, .2, rb2);
  }
  W.box(cx, 0, hz + .55, 4.2, 5.3, 1.3, rb).box(cx, 0, hz + 1.1, 4.4, 1.3, .3, bas).box(cx, 1.3, hz + 1.17, 2.7, 3.2, .16, bas).box(cx, 4.5, hz + 1.2, 3.1, .4, .3, bas).box(cx, 5.3, hz + .6, 4.5, .24, 1.6, '#cdbfa6');   // 门廊和青石门框
  L.box(cx, 1.05, hz + 1.24, 1.8, 3.2, .08, '#51476a'); W.box(cx, .7, hz + 1.3, 1.9, 2.3, .08, '#4a2f28').box(cx, .7, hz + 1.35, .05, 2.3, .06, '#2b1d1a'); for (let k = 0; k < 3; k++) W.box(cx, PAVE, hz + 1.5 + k * .24, 2.6, .5 - k * .16, .26, '#8b8c92');
  L.box(cx, 6, hz + .06, 1.6, 1.8, .14, pick(dimC)); solid(cx - 2.2, cx + 2.2, hz, hz + 1.3, 0, 5.4);
  for (const side of [-1, 1]) { const x = cx + side * 7.2; W.box(x, PAVE, -5.75, 10, .55, .3, bas); for (let k = 0; k < 28; k++) W.box(x - 4.85 + k * .36, .68, -5.75, .035, .75, .035, '#2b2a30'); W.box(x, 1.38, -5.75, 10, .05, .05, '#2b2a30'); block(x, -5.75, 10, .4); W.box(cx + side * 2.15, PAVE, -5.75, .5, 1.7, .5, bas).box(cx + side * 2.15, 1.84, -5.75, .62, .12, .62, '#6f7178'); block(cx + side * 2.15, -5.75, .5, .5); }
  seed = 31; const ivy = ['#4d7a45', '#5f8f4f', '#3f6a40', '#76a35c'];
  for (const [x0, top] of [[-11.8, 8.6], [-9.7, 6.4], [-7.3, 9], [-5, 7.4], [-2.5, 9], [-1.4, 6.6], [2.5, 8.8], [4.9, 6], [7.4, 9], [9.7, 7.6], [11.8, 9]]) {   // 每根藤从地上往上爬，避开窗户
    let x = x0; for (let y = .3; y < top; y += .13) { x += rnd(-.22, .22) + (x0 - x) * .12; const w = .35 + .75 * Math.sin(Math.min(1, y / top) * 2.6), side = Math.abs(x) , out = side < 2.25 && y < 5.4 ? 1.24 : .14;
      for (let n = 0; n < 2; n++) { const X = x + rnd(-w, w), q = ((Math.abs(X) - 3.6) / 2.45 + 10) % 1; if (Math.abs(X) > 2.7 && (q < .24 || q > .76) && ((y > 1.7 && y < 4.4) || (y > 5.5 && y < 7.7))) continue; W.ball(cx + X, y, hz + out + rnd(.1), rnd(.2, .36), pick(ivy), { d: 0, sz: .4, ry: rnd(-.3, .3), rz: rnd(6) }); } }
  }

  /* ---------- 其余的街面 ---------- */
  facade({ x0: 6.2, x1: 20, s: 1, h: 9.5, wall: '#777b80', trim: '#4a4e54', fl: 2, cols: 6, shop: ['', ''], depth: 34.4 });
  facade({ x0: 20.2, x1: 31, s: 1, h: 16, wall: '#b98a6c', trim: '#ecd3ac', fl: 4, cols: 4, shop: ['CHAMBERS', 'STATIONER'] });
  facade({ x0: 31.2, x1: 44.4, s: 1, h: 20, wall: '#8d8389', trim: '#cbbfb8', fl: 5, cols: 5, shop: ['', 'ROBES & WIGS', ''], awn: '#59355c' });
  facade({ x0: -27, x1: -14.2, s: 1, h: 17, wall: '#c3a285', trim: '#efdcb9', fl: 4, cols: 5, shop: ['LUNCH', 'BOOTS'], awn: '#2f6c62' });
  facade({ x0: -41, x1: -27.2, s: 1, h: 21, wall: '#7d7680', trim: '#b9aeb2', fl: 5, cols: 5, shop: ['', 'NEWS'] });
  let x = 44.4; while (x < 122) { const w = rnd(13, 19); for (const s of [-1, 1]) facade({ x0: x + .2, x1: x + w, s, h: rnd(12, 26), wall: pick(['#a08a86', '#b98a76', '#8b858f', '#c3a68c']), trim: '#cbb8a8', fl: 5, cols: 5, far: true }); x += w; }
  W.box(-63, 0, 0, 6, 21, 120, '#9a8f8c'); for (let z = -40; z < 40; z += 3.2) for (let y = 4; y < 19; y += 3.4) L.box(-59.95, y, z, .1, 2, 1.7, rnd() < .4 ? pick(litC) : pick(dimC));

  /* ---------- Patricia 那栋楼：x -14..0, z 5.6..24，四层，外墙刷成深灰 ---------- */
  const gr = '#6b7780', gr2 = '#59646c', dk = '#23262b', br = '#6e665c';
  W.box(-7, 4.1, 14.8, 14, 11, 18.4, gr).box(-7, 0, 10.1, 14, 4.1, 9, gr).box(-10.2, 0, 19.3, 7.6, 4.1, 9.4, gr);
  solid(-14, 0, FZ, 14.6); solid(-14, -6.3, 14.6, 24, 0, 5); solid(-14, 0, 14.6, 24, 4.1, 15);
  W.box(-7, 15.1, 14.8, 14.7, .3, 19.1, dk).box(-7, 14.75, 14.8, 14.35, .35, 18.75, gr2);
  for (const y of [4.15, 7.75, 11.35]) W.box(.03, y, 14.8, .1, .16, 18.5, gr2).box(-7, y, FZ - .03, 14.1, .16, .1, gr2);
  for (let f = 0; f < 3; f++) { const y = 5.15 + f * 3.6;
    for (let k = 0; k < 8; k++) { const z = 7.2 + k * 2.18; W.box(.01, y - .12, z, .1, 2.34, 1.32, dk); L.box(.05, y, z, .06, 2.1, 1.08, rnd() < .3 ? pick(litC) : pick(dimC)); W.box(.09, y + 1.02, z, .05, .08, 1.1, '#d8dadb').box(.1, y - .2, z, .2, .1, 1.42, gr2); if (k % 3 === 1) W.box(.03, y + 2.62, z + 1.1, .06, .16, .42, dk); }
    for (let k = 0; k < 5; k++) { const X = -12.4 + k * 2.7; W.box(X, y - .12, FZ, 1.42, 2.34, .1, dk); L.box(X, y, FZ - .04, 1.18, 2.1, .06, rnd() < .3 ? pick(litC) : pick(dimC)); W.box(X, y + 1.02, FZ - .08, 1.2, .08, .05, '#d8dadb').box(X, y - .2, FZ - .1, 1.5, .1, .2, gr2); } }
  // 朝大街的理发店
  for (const X of [-10.6, -4.2]) { W.box(X, .5, FZ, 4, 2.9, .12, dk); L.box(X, .75, FZ - .05, 3.7, 2.4, .06, '#ffcb86'); for (let k = 1; k < 4; k++) W.box(X - 1.85 + k * .925, .75, FZ - .09, .06, 2.4, .05, dk); }
  W.box(-7.4, PAVE, FZ - .02, 1.2, 2.9, .12, '#2f4f5c'); sign('BARBER', -10.6, 3.72, FZ - .1, 2.6, .42, Math.PI, null, '#fff0d8', '700 150px Georgia,serif');
  // 南侧砖墙（对着后巷，太阳照不到）
  const bt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5b544c'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 5; c++) { const v = rnd(-9, 9); g.fillStyle = `rgb(${113 + v},${105 + v},${95 + v})`; g.fillRect(c * 64 + (r % 2) * 32 + 1, r * 16 + 1, 62, 14); } }, 9, 9.5);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14.8), new THREE.MeshLambertMaterial({ map: bt })); wall.position.set(-7, 7.4, 24.03); wall.receiveShadow = true; scene.add(wall);
  for (const [X, y, w, h] of [[-3.2, 5.6, .95, 2], [-3.2, 9.2, .95, 2], [-3.2, 12.4, .95, 1.7], [-6.2, 5.8, .6, 1.5], [-6.2, 9.4, .6, 1.5], [-9.6, 5.6, .95, 2], [-9.6, 9.2, .95, 2]]) { W.box(X, y - .06, 24.05, w + .16, h + .12, .06, dk); L.box(X, y, 24.09, w, h, .05, pick(dimC)); }
  W.box(-4.4, PAVE, 24.05, 1.1, 2.3, .1, dk).box(-1, 3.5, 24.12, 2, .1, .1, '#8d857a').box(-5.8, 4.3, 24.12, 11.6, .12, .12, '#8d857a').cyl(-.35, 0, 24.12, .06, .06, 14.6, '#4b4640', 7);
  // 门面 x=0：门 z 15.1..16.3，三扇大窗
  const doors = [15.1, 16.3], wins = [17.75, 19.75, 21.75], ww = 1.2, seg = (z0, z1, y0, y1, c = gr) => W.box(-.18, y0, (z0 + z1) / 2, .36, y1 - y0, z1 - z0, c);
  let z0 = 14.6; for (const [a, b] of [doors, ...wins.map(z => [z - ww / 2, z + ww / 2])]) { seg(z0, a, 0, 4.1); solid(-.36, 0, z0, a, 0, 4.1); z0 = b; } seg(z0, 24, 0, 4.1); solid(-.36, 0, z0, 24, 0, 4.1);
  seg(...doors, 2.75, 4.1); W.box(-7, 0, 23.86, 14, 4.1, .28, br); solid(-6.4, 0, 23.7, 24, 0, 4.1); W.box(.02, 0, 19.4, .1, .32, 9.2, dk);
  for (const z of wins) {
    seg(z - ww / 2, z + ww / 2, 0, .95); seg(z - ww / 2, z + ww / 2, 3.4, 4.1); block(-.18, z, .36, ww);
    for (const d of [-ww / 2 + .04, ww / 2 - .04]) W.box(-.1, .95, z + d, .14, 2.45, .08, dk); W.box(-.1, .95, z, .14, .08, ww, dk).box(-.1, 3.32, z, .14, .08, ww, dk).box(-.1, 2.3, z, .1, .07, ww, dk);
    const m = new THREE.Mesh(new THREE.BoxGeometry(.03, 2.4, ww), glass); m.position.set(-.1, 2.15, z); scene.add(m);
    W.box(.14, .93, z, .34, .06, ww + .2, '#a87546');                                     // 窗外的木台面
    I.box(-.55, .98, z, .42, .05, ww + .3, '#c9995f'); block(-.55, z, .4, ww);
    for (const d of [-.36, .3]) { I.cyl(-.5, 1.03, z + d, .06, .05, .14, '#e9e3d8', 8); for (let k = 0; k < 4; k++) I.ball(-.5 + rnd(-.08, .08), 1.27 + rnd(.12), z + d + rnd(-.08, .08), .06, pick(['#e8688a', '#ffd97d', '#f6efe2', '#7f9a72', '#6b8a69']), { d: 0 }); }
  }
  for (const d of doors) W.box(-.16, 0, d + (d < 16 ? .05 : -.05), .2, 2.75, .1, dk); W.box(-.16, 2.7, 15.7, .2, .1, 1.2, dk).box(-.62, .16, 16.24, 1.05, 2.5, .06, dk); L.box(-.62, .5, 16.2, .8, 2, .03, '#ffd08a'); block(-.62, 16.26, 1.05, .1);
  sign(['Patricia', 'COFFEE BREWERS'], .06, 1.75, 16.72, .62, .4, H, '#23262b', '#f4ead6', '500 170px Georgia,serif', false);

  /* ---------- 店内：x -6.3..-0.36, z 14.6..23.7，只有站位 ---------- */
  const floor = canvasTex(1024, 1536, (g, w, h) => {
    const T = 32; for (let r = 0; r < h / T; r++) for (let c = 0; c < w / T; c++) { const e = Math.min(c, w / T - 1 - c, r, h / T - 1 - r); g.fillStyle = e === 1 || e === 3 ? '#26262b' : e > 4 && (r * 3 + c * 5) % 16 === 0 ? '#3a3a40' : '#f1ede4'; g.fillRect(c * T, r * T, T, T); }
    g.strokeStyle = 'rgba(120,112,104,.35)'; g.lineWidth = 1.5; for (let i = 0; i <= w; i += T) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let i = 0; i <= h; i += T) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    g.save(); g.translate(w * .74, h * .125); g.rotate(-H); g.fillStyle = '#f1ede4'; g.fillRect(-150, -170, 300, 330); g.fillStyle = '#1d1d22'; g.font = '700 62px Arial,sans-serif'; g.textAlign = 'center'; ['STANDING', 'ROOM', 'ONLY'].forEach((s, i) => g.fillText(s, 0, -70 + i * 88, 290)); g.restore();
  });
  flat(floor, -3.33, .162, 19.15, 5.95, 9.1);
  I.box(-3.3, 3.95, 19.2, 6, .14, 9.2, '#f4efe6');
  const tileT = (rx, ry) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#d4cfc6'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const v = 243 + rnd(-6, 5); g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(c * 64 + (r % 2) * 32 + 1, r * 32 + 1, 62, 30); } }, rx, ry);
  const tiles = (X, z, w, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.8), new THREE.MeshLambertMaterial({ map: tileT(w * 1.6, 6) })); m.position.set(X, 2.05, z); m.rotation.y = ry; scene.add(m); };
  tiles(-6.28, 19.15, 9.1, H); tiles(-3.3, 14.62, 6, 0); tiles(-3.3, 23.69, 6, Math.PI); I.box(-.38, .16, 14.85, .04, 3.8, .5, '#f1ece2').box(-.38, .16, 16.72, .04, 3.8, .84, '#f1ece2').box(-.38, .16, 18.75, .04, 3.8, .8, '#f1ece2').box(-.38, .16, 20.75, .04, 3.8, .8, '#f1ece2').box(-.38, .16, 23, .04, 3.8, 1.3, '#f1ece2');
  // 吧台：白瓷砖台身、黄铜台面
  const bx = -3.45, bz = 20.35, bl = 6.3; I.box(bx, .16, bz, .72, .82, bl, '#eee8dd').box(bx, .98, bz, .86, .06, bl + .12, '#cfa24b').box(bx + .37, .16, bz, .03, .14, bl, '#2b2a30');
  for (let k = 0; k < 6; k++) I.box(bx + .365, .32 + k * .11, bz, .02, .012, bl, '#c9c2b6'); for (let k = 0; k < 32; k++) I.box(bx + .365, .32, bz - bl / 2 + .1 + k * .2, .02, .64, .012, '#c9c2b6');
  block(bx, bz, .9, bl); I.box(-4.5, .16, 20.3, 1.2, .3, 6.2, '#8a5c3a');
  const ey = 1.04; I.box(bx, ey, 21.2, .55, .1, 1.15, '#3a3540').box(bx - .02, ey + .1, 21.2, .36, .36, 1.1, '#f4efe6').box(bx, ey + .46, 21.2, .6, .1, 1.2, '#3a3540').box(bx, ey + .56, 21.2, .5, .05, 1.1, '#cfa24b');
  for (const d of [-.3, .3]) I.cyl(bx - .22, ey + .3, 21.2 + d, .07, .07, .12, '#2b2430').box(bx - .38, ey + .31, 21.2 + d, .25, .05, .05, '#6b4334'); for (let k = 0; k < 8; k++) I.cyl(bx - .1 + (k > 3) * .2, ey + .61, 20.85 + (k % 4) * .24, .06, .045, .1, k % 3 ? '#e9e3d8' : '#8a8f94', 8);
  for (const z of [22.3, 22.65]) I.box(bx, ey, z, .3, .36, .22, '#2b2430').cyl(bx, ey + .36, z, .13, .07, .26, '#c9995f', 8);
  I.cyl(bx, ey, 20.1, .16, .17, .5, '#c5c8cc', 12).cyl(bx, ey + .5, 20.1, .1, .16, .08, '#2b2430', 12).box(bx + .17, ey + .08, 20.1, .1, .05, .05, '#2b2430');   // Filter 保温桶
  I.box(bx, ey, 18.2, .5, .02, 1.3, '#f4efe6'); const gl = new THREE.Mesh(new THREE.BoxGeometry(.56, .4, 1.36), glass); gl.position.set(bx, ey + .2, 18.2); scene.add(gl); I.box(bx, ey + .4, 18.2, .58, .02, 1.38, '#cfa24b');
  for (let k = 0; k < 10; k++) I.ball(bx - .12 + (k > 4) * .24, ey + .09, 17.7 + (k % 5) * .25, .085, pick(['#c9803f', '#b56a30', '#dc9a52']), { sy: .7, d: 0 });
  // 后墙：架子、豆袋、菜单、霓虹灯
  for (const y of [1.75, 2.4]) { I.box(-6.08, y, 20.8, .34, .05, 4.6, '#a87546'); for (let k = 0; k < 17; k++) if (rnd() < .84) I.box(-6.08, y + .05, 18.7 + k * .265, .14, rnd(.26, .38), .19, pick(['#f4efe6', '#2b2a30', '#cfa24b', '#f4efe6', '#8a8f94'])); }
  I.box(-6, .16, 20.6, .5, .86, 5.6, '#b98650').box(-6, 1.02, 20.6, .56, .05, 5.7, '#cfa24b');
  sign(['Black', 'White', 'Filter'], -6.2, 2.35, 16.75, 1.05, 1.35, H, '#fbf8f1', '#1d1d22', '500 230px Georgia,serif', false);
  const neon = sign('sunshine', -5.2, 3.45, 19.4, 3, .72, H, null, '#ffd35a', 'italic 700 200px "Brush Script MT","Segoe Script",Georgia,serif'); neon.material.toneMapped = false;
  for (const z of [18, 20.2, 22.4]) { I.box(-2.2, 2.85, z, .02, 1.1, .02, '#2b2430').cyl(-2.2, 2.65, z, .06, .19, .2, '#f4efe6', 10); L.ball(-2.2, 2.63, z, .09, '#fff0c4'); bulbs.push([-2.2, 2.6, z, 1]); }

  /* ---------- 小巷：壁画墙和金属外墙 x=6 ---------- */
  solid(5.95, 6.3, 5.6, 40.4); W.box(6.05, 0, 23, .2, 3.35, 34.8, '#22405c').box(5.98, 3.35, 23, .5, 6.1, 34.8, '#777b80').box(5.98, 9.4, 23, .7, .2, 35, '#4a4e54');
  for (let k = 0; k < 29; k++) W.box(5.71, 3.35, 5.9 + k * 1.2, .05, 6.1, .06, '#5b5f65');
  // 原创壁画：一排杯子，热气连成一条条缠绕的丝带
  const art = canvasTex(2048, 360, (g, w, h) => {
    g.fillStyle = '#1f3f5c'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round'; seed = 57;
    const cs = ['#c9639b', '#ef9f85', '#f6ddd0'], cup = [130, 420, 760, 1050, 1390, 1690, 1950];
    cup.forEach((X, i) => { const c = cs[i % 3], c2 = cs[(i + 1) % 3], n = cup[(i + 1) % 7] || w, up = 70 + (i % 3) * 34, A = [X, 262], M = [X + 90, up + 26], B = [Math.min(w + 60, X + 330), 150 + (i % 2) * 70];
      g.lineWidth = 40; g.strokeStyle = c; g.beginPath(); g.moveTo(...A); g.bezierCurveTo(X - 120, 190, X - 40, up - 50, ...M); g.stroke();
      g.strokeStyle = c2; g.beginPath(); g.moveTo(...M); g.bezierCurveTo(X + 210, up + 100, X + 120, 330, ...B); g.stroke();
      g.lineWidth = 26; g.strokeStyle = cs[(i + 2) % 3]; g.beginPath(); g.moveTo(X + 14, 250); g.bezierCurveTo(X + 60, 150, X + 160, 250, X + 200, 120); g.bezierCurveTo(X + 230, 30, X + 300, 40, X + 340, 76); g.stroke();
      g.fillStyle = '#bfe6e2'; for (const [a, b, r] of [[...M, 22], [...B, 18], [X + 200, 120, 13]]) { g.beginPath(); g.ellipse(a, b, r, r * 1.12, .3, 0, 7); g.fill(); } });
    cup.forEach((X, i) => { g.fillStyle = i % 2 ? '#bfe6e2' : '#f6ddd0'; g.beginPath(); g.moveTo(X - 46, 262); g.lineTo(X + 46, 262); g.quadraticCurveTo(X + 40, 334, X, 334); g.quadraticCurveTo(X - 40, 334, X - 46, 262); g.fill(); g.lineWidth = 10; g.strokeStyle = g.fillStyle; g.beginPath(); g.arc(X + 50, 288, 17, -1.4, 1.6); g.stroke(); g.fillStyle = '#5b3527'; g.beginPath(); g.ellipse(X, 262, 45, 8, 0, 0, 7); g.fill(); });
  });
  const am = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.16), new THREE.MeshLambertMaterial({ map: art, emissiveMap: art, emissive: '#fff', emissiveIntensity: .2 })); am.position.set(5.94, 1.76, 21.5); am.rotation.y = -H; am.receiveShadow = true; scene.add(am);
  // 小巷南端和后巷
  W.box(3, 0, 40.7, 6.6, 12, .8, '#94665a').box(3, PAVE, 40.25, 3.4, 3, .12, '#6d7278').box(3, 3.1, 40.2, 3.8, .2, .2, '#4a4e54'); for (let k = 0; k < 9; k++) W.box(3, .4 + k * .31, 40.17, 3.4, .04, .04, '#54595f'); solid(-.5, 6.5, 40.2, 41.4);
  for (const X of [.9, 3, 5.1]) for (const y of [5, 8.2]) { W.box(X, y - .1, 40.27, 1.3, 2, .1, '#d6c2ae'); L.box(X, y, 40.23, 1.05, 1.75, .08, rnd() < .4 ? pick(litC) : pick(dimC)); }
  W.box(-7, 0, 33.6, 14, 13, 13, '#a06a55'); solid(-14, 0, 27.1, 40.4); W.box(-.02, 4.3, 33.6, .16, .2, 13.1, '#d6c2ae').box(-7, 13, 33.6, 14.3, .3, 13.3, '#d6c2ae');
  for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) { const z = 28.9 + k * 3.1, y = f ? 4.9 + (f - 1) * 3.8 : 1.1; W.box(.03, y - .12, z, .12, 2.2, 1.7, '#d6c2ae'); L.box(.07, y, z, .1, 1.95, 1.4, rnd() < .35 ? pick(litC) : pick(dimC)); W.box(.13, y, z, .04, 1.95, .06, '#d6c2ae'); }
  W.box(-14.2, 0, 25.5, .4, 6, 3.4, '#7d6f66'); solid(-14.6, -14, 23.6, 27.4);
  for (const [X, c] of [[-9, '#3d6a58'], [-9.8, '#3d6a58'], [-10.6, '#c4a13e']]) { W.box(X, .3, 26.6, .6, .85, .62, '#4a4452').box(X, 1.15, 26.6, .66, .08, .68, c); block(X, 26.6, .7, .7); }

  /* ---------- 门外：牛奶箱、凸面镜、绿色矮柱、树、路牌 ---------- */
  const O = '#ff7a3c', Y = '#e6b94a'; crate(.62, 23.1, O, PAVE, .08); crate(.62, 21.7, Y, PAVE, -.1); crate(.62, 19.5, O, PAVE, .12); crate(1.55, 23.6, O, PAVE, .3); crate(1.75, 20.6, Y, PAVE, -.35); crate(.55, 18.4, O, PAVE, .02); W.box(.62, .46, 23.1, .5, .04, .5, '#a87546'); W.cyl(.56, .5, 23.05, .05, .04, .09, '#e9e3d8', 8);
  W.cyl(.3, 0, 24.5, .04, .04, 2.65, '#8f959b', 8); const mir = new Kit(false); mir.cyl(0, -.04, 0, .43, .43, .08, '#e8962e', 20, { rx: H }).add(new THREE.SphereGeometry(.7, 16, 5, 0, 6.2832, 0, .58), '#c4d6de', { y: 0, z: -.53, rx: H }); const mm = mir.mesh(lam); mm.position.set(.36, 2.75, 24.56); mm.rotation.y = .75; scene.add(mm);
  for (const z of [8.2, 10.6, 13]) { W.cyl(1.05, PAVE, z, .13, .17, .22, '#2f5a45', 10).cyl(1.05, .36, z, .085, .11, .62, '#2f5a45', 10).cyl(1.05, .92, z, .13, .1, .07, '#2f5a45', 10).ball(1.05, 1.05, z, .1, '#2f5a45'); block(1.05, z, .3, .3); }
  const tree = (X, z, h, r, n) => { W.cyl(X, PAVE, z, .09, .14, h, '#6f5b4b', 7); for (const a of [-.35, .3]) W.cyl(X + a * .8, h - .5, z + a, .05, .07, 1.9, '#6f5b4b', 5, { rz: -a * .9, rx: a * .7 }); for (let k = 0; k < n; k++) { const t = k / n, a = k * 2.4, q = r * Math.sin(Math.PI * (.18 + .74 * t)); W.ball(X + Math.cos(a) * q * .7, h + .6 + t * r * 2.3, z + Math.sin(a) * q * .7, rnd(.5, .85), pick(['#6d9a4c', '#87b25c', '#54803f', '#9cc46a']), { sy: .8, ry: rnd(3) }); } block(X, z, .35, .35); };
  tree(1.35, 11.8, 3.3, 1.35, 15); tree(-9, 4.1, 3.4, 1.3, 13); tree(-24, 4.1, 3.4, 1.3, 13); tree(26, 4.1, 3.4, 1.3, 13);
  W.cyl(.9, PAVE, 6.6, .035, .035, 2.9, '#a7abb0', 7); sign(['END', 'SHARED', 'ZONE'], .9, 2.55, 6.65, .55, .72, 0, '#f7f4ec', '#1d1d22', '700 260px Arial,sans-serif', false); block(.9, 6.6, .15, .15);
  sign(['LITTLE', 'WILLIAM ST'], .08, 3.3, 6.5, 1.2, .5, H, '#23486a', '#ffffff', '700 180px Arial,sans-serif', false); sign('LITTLE BOURKE ST', -1.3, 3.3, FZ - .12, 1.7, .32, Math.PI, '#23486a', '#ffffff', '700 120px Arial,sans-serif', false);
  W.box(.5, 6.15, 22.7, 1, .05, .05, '#6f757b').box(1.1, 6.1, 22.7, .5, .1, .24, '#a7abb0'); L.box(1.1, 6.06, 22.7, .34, .05, .18, '#ffe9b8'); bulbs.push([1.1, 6, 22.7, .9]);
  W.box(-6.5, 5.1, 24.4, .05, .05, .7, '#6f757b'); L.box(-6.5, 5.02, 24.75, .18, .05, .3, '#ffe9b8'); bulbs.push([-6.5, 5, 24.75, .7]);
  plant(.45, 24.5 - 7.35, .2); plant(-1.3, 24.5, .22, 1); plant(-2.2, 24.5, .24); plant(.45, 14.1, .22, 1);
  for (const X of [-30, -14, 14, 30]) { W.box(X, 7.6, 0, .03, .03, 11.2, '#3b3040'); W.cyl(X, 7.15, 0, .1, .32, .28, '#3b3040', 10); L.cyl(X, 7.08, 0, .24, .24, .07, '#ffe6b0', 10); bulbs.push([X, 7, 0, 2.4]); }
  for (const [X, z] of [[-18, 3.75], [23, -3.75]]) { W.cyl(X, PAVE, z, .28, .26, .95, '#3d5a52', 10).cyl(X, 1.09, z, .3, .3, .08, '#c5bec8', 10); block(X, z, .5, .5); }
  car(21, -2.15, '#dfe3e6'); car(-12, 2.2, '#5f7f9a'); car(-20, -2.15, '#e8dccb', true); car(37.5, -2.2, '#c86a55');
  for (let k = 0; k < 5; k++) W.box(43.8, .55, -4.4 + k * 2.2, .08, .34, 1.9, k % 2 ? '#f6e3c8' : '#e0703f').box(43.8, PAVE, -5.1 + k * 2.2, .4, .5, .08, '#5a4a5e');

  return S.finish({ tramX: -49.35, sunAt: [2, 6, 6], shadow: { left: -46, right: 46, top: 36, bottom: -34 },
    pools: [[2.2, PAVE + .02, 20, 5, 9, .5], [-3, .19, 19.5, 5, 8, .25], [1.6, PAVE + .025, 22.7, 5, 5, .4], ...[-30, -14, 14, 30].map(X => [X, .02, 0, 11, 6.3, .42])],
    lamps: [[-2.4, 3, 18, 13, 10, '#ffe2b8'], [-2.4, 3, 21.6, 12, 10, '#ffe2b8'], [2.6, 4.4, 21.5, 15, 14], [cx, 3.4, -4.6, 9, 11]] });
  }
};
