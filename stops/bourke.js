// stops/bourke.js：第三站，Bourke Street 东段的 Pellegrini's 和 Florentino
// 坐标：-x 西，+x 东，+z 南，-z 北。店都在路北（z=-5.6）；Crossley Street 从 x=0..5 往北（-z）。
// Bourke Street 比别的街宽：人行道 z -5.6..-2.2，车道和电车轨 z -2.2..9.4，路南立面 z=12.4。
'use strict';
window.STOP = {
  title: bi("Pellegrini's 和 Florentino", "Pellegrini's and Florentino"),
  intro: bi("早上八点，电车从街中间开过。走过还没开门的 Florentino，去 Pellegrini's 的红凳子上喝杯咖啡。", "Eight in the morning, and a tram rolls up the middle of Bourke Street. Walk past Florentino, still closed, and take a red stool at Pellegrini's."),
  small: bi("风格化作品，非 Pellegrini's 或 Florentino 官方。Pellegrini's 的店内按 1954 年的施工图搭建并加宽，街道宽度和长度有压缩，邻近店面是虚构的。", "A stylised project, not made by Pellegrini's or Florentino. The inside of Pellegrini's follows the 1954 working drawings, made wider. The street is narrower and shorter than the real one, and neighbouring shops are invented."),
  about: bi("店内颜色、墙上的画和饮料名是推测；店面加宽了约四成。街道压窄、压短，坡度没有做。邻近店面是虚构。", "Interior colours, wall pictures and drink names are guesses, and the shop is about 40% wider than the real one. The street is narrowed, shortened and flat. Neighbouring shops are invented."),
  route: [bi('走到 Crossley Street 街角', 'Walk to the corner of Crossley Street'), bi("进 Pellegrini's 点一杯", "Order a coffee at Pellegrini's"), bi('坐上吧台的红凳子', 'Take a red stool at the counter')],
  menu: [['Short black', bi('一小杯浓缩', 'A single espresso')], ['Cappuccino', bi('厚奶泡，撒可可粉', 'Thick foam, dusted with cocoa')], ['Caffè latte', bi('多奶，装在玻璃杯里', 'Milky, served in a glass')]],
  hour: 8,
  home: { x: -41.5, z: -3.6, yaw: -1.36, face: Math.PI / 2 }, boundsX: [-44.6, 30],
  hello: [bi('往东走', 'Head east'), bi('左手边奶白色那栋、挂着手写霓虹字的是 Florentino，中午才开门。', 'The cream building on your left with the handwritten neon is Florentino. It opens at midday.')],
  arrive: { at: (x, z) => Math.hypot(x + 2, z + 4) < 5.5, say: ['Crossley Street', bi("转角铁皮檐口、红字招牌那家就是 Pellegrini's，门在左边。", "Pellegrini's is on the corner, under the corrugated metal and red letters. The door is on the left.")] },
  ready: bi('咖啡机左边那张红凳子空着，坐下喝。', 'The red stool beside the coffee machine is free. Sit down and drink it.'),
  introCam: (t, s) => [6.6 + s * .5, 1.9 + Math.sin(t * .17) * .1, 1.2, -4.6 + s * .4, 2.7, -9],
  groundY: (x, z) => x > -5.5 && x < 0 && z < -5.62 && z > -15.2 ? .2 : z < -2.2 || z > 9.4 ? PAVE : 0,
  room: { x0: -5.5, x1: 0, z0: -15.1, z1: -5.7, h: 3.55 },
  reach: (x, z) => x > 0 && z < -6.6 ? 4.4 : 9,
  order: { x: -3.75, z: -8, r: 1.05 },
  seat: { x: -3.22, z: -10.35, r: 1.3, face: Math.PI / 2, yaw: -.42, out: [-3.95, -10.35], y: .5, sit: .32 },
  barista: { at: [-1.42, .2, -9.7], work: [-1.42, -8.75], ry: -Math.PI / 2, steam: [-2.35, 1.6, -8.75] },
  cups: '#c8483c',
  sitters: C => [['milk', C.OAT, 1.1, -1.75, .5, -6.78, Math.PI - .25, .32, 1], ['bean', {}, 1.1, -4.82, .5, -12.7, -Math.PI / 2, .32, 1], ['avocado', {}, 1.1, .75, PAVE, -4.9, -.7, 0, 1], ['milk', {}, 1.1, -28.6, PAVE, -4.6, Math.PI + .35, 0]],
  walkers: C => { const n = z => [[29, z], [-44, z]];
    return [['avocado', C.BLUE, 1.12, 1.2, .35, n(-4.35)], ['bean', C.RED, 1.14, 1.1, .8, n(-3.1), -1], ['milk', C.PINK, 1.1, 1, .3, [[34, 10.8], [-44, 10.8]]], ['avocado', { shoe: '#8a5fb0', shoe2: '#f2c14e' }, 1.02, 1.1, .4, [[-12, -3.7], [1.6, -3.9], [2.7, -6.5], [2.5, -40]]]]; },
  pigeons: [-17, -1],
  sights: [
    { id: 'flo', x: -30.8, z: -3.9, r: 3.6, label: bi('读读 Florentino', 'Read about Florentino'), title: bi('从酒铺到 Florentino', 'From wine shop to Florentino'),
      text: [bi('这排 1860 年的铺子，从 1900 年起一直卖酒、卖饭。1918 年 Samuel Wynn 接手做酒铺，后来把法国馆子 Cafe Denat 搬到楼上，离议会近，议员们好来吃饭。',
        'These shops date from 1860 and have sold wine or food since 1900. Samuel Wynn took over in 1918 as a wine merchant, then moved a French restaurant, Cafe Denat, upstairs so it would be closer to its best customers in Parliament.'),
      bi('1928 年 Rinaldo Massoni 接手，改做意大利菜，改名 Florentino。楼上的餐厅画着文艺复兴时期的意大利，是壁画家 Napier Waller 带学生画的。',
        'In 1928 Rinaldo Massoni took over, switched to Italian food and named it Florentino. The upstairs dining room is painted with scenes of Renaissance Italy, made by students working under the muralist Napier Waller.')],
      src: [[bi('维州遗产数据库', 'Victorian Heritage Database'), 'https://vhd.heritagecouncil.vic.gov.au/places/702'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Grossi_Florentino']] },
    { id: 'pel', x: -7.4, z: -4, r: 2.6, label: bi("读读 Pellegrini's", "Read about Pellegrini's"), title: bi("Pellegrini's，1954 年", "Pellegrini's, 1954"),
      text: [bi('Leo 和 Vildo Pellegrini 兄弟以前在街那头的 Florentino 做事，1954 年开了自己的小店，是市中心最早用意式咖啡机的店之一。',
        "Brothers Leo and Vildo Pellegrini had worked at Florentino, just down the street. In 1954 they opened their own place, one of the first in the city centre with an Italian espresso machine."),
      bi('当年报批的施工图还在州档案馆。弯折的吧台、固定的圆凳、镜子墙都画在上面，咖啡机的位置特意标了出来，“Espresso”还打着引号，那时候这个词很新鲜。你走进去的这间店，就是照那张图搭的。',
        'The working drawings they lodged with the council are still in the state archives. They show the bent counter, the fixed stools, the mirrored wall and the spot for the coffee machine, with the word "Espresso" in quotation marks because it was still so new. The shop you can walk into here follows those drawings.')],
      src: [['Public Record Office Victoria', 'https://prov.vic.gov.au/about-us/our-blog/pellegrinis-original-espresso-bar-building-plan'], [bi('国民信托登记', 'National Trust listing'), 'https://vhd.heritagecouncil.vic.gov.au/places/64427'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Pellegrini%27s_Espresso_Bar']] },
    { id: 'rom', x: 4.4, z: -4.4, r: 3.2, label: bi('读读罗密欧巷', 'Read about Romeo Lane'), title: bi('罗密欧巷', 'Romeo Lane'),
      text: [bi('Crossley Street 以前叫 Romeo Lane，隔壁那条叫 Juliet Terrace。名字浪漫，名声很差。1876 年改成现在的名字，纪念街角的肉铺老板 William Crossley。',
        'Crossley Street used to be Romeo Lane, and the next lane along was Juliet Terrace. The names were romantic but the lanes were notorious. In 1876 it was renamed after William Crossley, the butcher on the corner.'),
      bi('他的两层小楼 1849 年就有人住，是淘金潮以前留下来的，城里很少见。后来几十年，这里是塞满布料的 Job Warehouse，2012 年关门。',
        'People were living in his two-storey building by 1849, before the gold rush, which makes it a rare survivor in the city. For decades it was Job Warehouse, a shop packed with fabric, until that closed in 2012.')],
      src: [['eMelbourne', 'https://www.emelbourne.net.au/biogs/EM01762b.htm'], [bi('维州州立图书馆', 'State Library Victoria'), 'https://blogs.slv.vic.gov.au/such-was-life/the-crossley-building-past-present-and-future']] }],

  build(S) {
  const { scene, lam, W, I, L, bulbs, glass, litC, dimC, solid, block, flat, sign, road, paving, cobble, facade, plant, tree, car } = S, H = Math.PI / 2, N = -FZ;
  const both = (o, f) => W.within(o, () => L.within(o, f));

  /* ---------- 地面 ---------- */
  flat(road(), 20, 0, 3.6, 176, 11.6);
  flat(paving(76, 1.7), 20, PAVE, -3.9, 156, 3.4); W.box(20, 0, -2.2, 156, PAVE + .01, .24, '#77717f');
  flat(paving(76, 1.5), 20, PAVE, 10.9, 156, 3); W.box(20, 0, 9.4, 156, PAVE + .01, .24, '#77717f');
  for (const z of [1.5, 2.94, 4.66, 6.1]) W.box(20, .004, z, 156, .02, .08, '#c4bcc6');            // 电车轨
  flat(cobble(3, 20), 2.5, PAVE + .002, -25.3, 5, 39.4); W.box(2.5, PAVE, -25.3, .5, .02, 39.4, '#6c6874');
  S.walls.push({ x0: -70, x1: 60, z0: .85, z1: 20 });                                           // 电车道不能走上去

  /* ---------- 路北：Exhibition Street 街角到 No. 70 ---------- */
  facade({ x0: -56, x1: -47.2, s: -1, h: 13, wall: '#a9918a', trim: '#e0ccb2', fl: 2, cols: 4, shop: ['', 'NEWS'], awn: '#3b5c74' });
  facade({ x0: -47, x1: -41.2, s: -1, h: 10.4, wall: '#8d8b92', trim: '#cfc6c4', fl: 2, cols: 3, shop: ['RECORDS'] });
  // Florentino 西侧的白楼：黑框大窗、窗下铁架花槽
  const cr = '#fff0d6', cr2 = '#fffaf0', cr3 = '#e6d8bc', blk = '#1f1f24', sf = '#33343c';
  const leafy = (x, y, z, w, out = .3) => { W.box(x, y, z, w, .26, out, blk); for (let k = 0; k < w * 7; k++) W.ball(x - w / 2 + rnd(w), y + .3 + rnd(.16), z + rnd(-.1, .12), rnd(.1, .17), pick(['#5b7f4d', '#6d935a', '#4a6c46', '#86a56b']), { d: 0 }); };
  const steel = (x, y, w, h, nx, ny, lit) => { L.box(x, y, N + .02, w, h, .06, lit || pick(dimC)); for (let k = 0; k <= nx; k++) W.box(x - w / 2 + w * k / nx, y, N + .08, k % nx ? .04 : .08, h, .06, blk); for (let k = 0; k <= ny; k++) W.box(x, y + h * k / ny - .02, N + .08, w + .08, k % ny ? .04 : .08, .06, blk); };
  W.box(-38, 0, N - 6.5, 6.2, 9.2, 13, '#fbf6ec').box(-38, 9.2, N - 6.4, 6.4, .3, 13.2, cr2).box(-38, 3.9, N + .06, 6.2, .22, .22, cr2); solid(-41.2, -34.9, N - 13, N);
  steel(-38, 5, 3.6, 2.7, 5, 3); leafy(-38, 4.66, N + .3, 3.9); for (const d of [-1.6, 1.6]) W.box(-38 + d, 4.3, N + .22, .05, .4, .05, blk);
  for (const d of [-1.55, 1.55]) steel(-38 + d, .75, 2.4, 2.6, 1, 1, '#51476a'); W.box(-38, 0, N + .04, 6.2, .75, .1, blk);

  /* ---------- Florentino：奶白立面、涡卷托座、扇形玻璃雨棚、黑石墙脚，手写霓虹 x -34.9..-26.6 ---------- */
  const fx = -30.75, fw = 8.3;
  W.box(fx, 0, N - 6.5, fw, 8.7, 13, cr); solid(fx - fw / 2, fx + fw / 2, N - 13, N);
  W.box(fx, 8.7, N - 6.4, fw + .1, .5, 13.3, cr2).box(fx, 8.25, N + .1, fw, .2, .34, cr2).box(fx, 4.05, N + .1, fw, .2, .36, cr2).box(fx, 3.78, N + .06, fw, .1, .22, cr3);
  for (let k = 0; k < 52; k++) W.box(fx - fw / 2 + .1 + k * .159, 3.9, N + .16, .08, .12, .12, cr2);
  const scroll = (x, y, s = 1, c = cr2) => { W.box(x, y, N + .14, .44 * s, .9 * s, .3, c).cyl(x, y + .5 * s, N + .3, .2 * s, .2 * s, .4 * s, c, 9, { rz: H }).cyl(x, y - .08 * s, N + .2, .13 * s, .13 * s, .36 * s, c, 8, { rz: H }).box(x, y + .9 * s, N + .18, .54 * s, .14, .42, c); };
  for (const x of [fx - fw / 2 + .28, fx + fw / 2 - .28]) { scroll(x, 7.5); scroll(x, 3.5); W.box(x, 4.3, N + .05, .4, 3.1, .12, cr2); }
  for (const x of [fx - 1.95, fx + 1.95]) { steel(x, 5.05, 3.2, 2.35, 5, 3); leafy(x, 4.72, N + .3, 3.4); }
  W.box(fx, 0, N + .05, fw, .7, .12, blk); for (const x of [fx - fw / 2 + .45, fx - .35, fx + fw / 2 - .4]) W.box(x, 0, N + .06, .8, 3.5, .14, blk);
  L.box(fx - 1.95, .3, N + .03, 2.3, 3.2, .06, '#51476a'); for (const d of [-.5, .5]) { W.box(fx - 1.95 + d, PAVE, N + .1, .96, 2.35, .06, '#26242a').add(new THREE.TorusGeometry(.3, .025, 5, 14), '#b9924a', { x: fx - 1.95 + d, y: 1.5, z: N + .15 }).box(fx - 1.95 + d, .2, N + .14, .8, .22, .03, '#c9a35a').cyl(fx - 1.95 + d * .16, 1, N + .17, .02, .02, .5, '#e2bd6a', 6); }
  W.box(fx - 1.95, 2.55, N + .1, 2.3, .07, .08, blk); steel(fx + 2, .7, 3.3, 2.8, 3, 2, '#6d5f8d');
  W.box(fx - .35, 1.2, N + .16, .5, .8, .05, '#c9a35a').box(fx - .35, 1.25, N + .185, .42, .7, .03, '#fffaf0');                 // 门边的菜单框
  // 扇形玻璃雨棚：一条条弯下来的玻璃，黑铁边
  { const ax = fx - 1.95, n = 13; for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, out = 1.55 * Math.sqrt(1 - u * u * .72); W.box(ax + u * 1.75, 3.62 - out * .1, N + .1 + out / 2, .25, .035, out, '#b8d2d0', { rx: .2 }).box(ax + u * 1.75 + .13, 3.64 - out * .1, N + .1 + out / 2, .03, .05, out, blk, { rx: .2 }).box(ax + u * 1.72, 3.32 - Math.abs(u) * .02, N + .1 + out, .29, .13, .05, blk, { ry: u * .75 }); }
    for (const u of [-1, 1]) W.box(ax + u * 1.5, 3.3, N + .5, .05, .07, .8, blk).box(ax + u * 1.5, 2.95, N + .12, .05, .7, .05, blk); solid(ax - 1.9, ax + 1.9, N, N + 1.7, 3.1, 3.8); }
  // 手写体霓虹：红管，带一点落在墙上的影子
  const neon = (text, x, y, z, w, h, ry, size, tilt = 0) => {
    const t = canvasTex(1024, Math.round(1024 * h / w), (g, W0, H0) => {
      g.font = `italic 700 ${size}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.fillStyle = 'rgba(80,40,40,.3)'; g.fillText(text, W0 / 2 + 7, H0 * .54 + 9, W0 * .9); g.lineWidth = 9; g.strokeStyle = '#e02c1c'; g.strokeText(text, W0 / 2, H0 * .54, W0 * .9); g.fillStyle = '#ff6a4c'; g.fillText(text, W0 / 2, H0 * .54, W0 * .9);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.rotation.set(0, ry, tilt); scene.add(m);
  };
  neon('Florentino', fx, 7.88, N + .3, 7, 1.35, 0, 190);
  for (const d of [-2, 0, 2]) bulbs.push([fx + d, 7.8, N + .5, .9]);

  block(-31.85, -5.3, 18.7, .62); block(17.4, -5.3, 24.8, .62);                                    // 平墙前留一点距离，背靠墙时镜头才有地方放
  // 黑框玻璃楼、窄窗的维多利亚老楼、和 Pellegrini's 同一排的 68、70 号
  W.box(-24.5, 0, N - 6.5, 4, 11.5, 13, '#3a3b42'); solid(-26.6, -22.5, N - 13, N); for (const y of [.7, 4, 7.6]) steel(-24.5, y, 3.6, y < 1 ? 2.9 : 3.2, 4, 3, y < 1 ? '#51476a' : undefined);
  facade({ x0: -22.4, x1: -14.4, s: -1, h: 9.6, wall: '#d9c6a0', trim: '#f3e4c2', fl: 1, cols: 6, shop: ['WINE', 'SHOE REPAIR'], awn: '#4b5a4c' });

  /* ---------- 三间一排的老楼（66、68、70 号）：桃色抹灰，涡卷托座，一间一扇窗 ---------- */
  const pe = '#eeb090', pe2 = '#f8cdae', pe3 = '#d58f6c', wd = '#9a5f2e', al = '#cfd3d6';
  const terrace = (x0, x1) => {
    const c = (x0 + x1) / 2, w = x1 - x0;
    W.box(c, 4.3, N + .1, w, .16, .3, pe2).box(c, 4.72, N + .08, w, .12, .26, pe2).box(c, 7.7, N + .1, w, .14, .3, pe2).box(c, 8.2, N + .16, w + .06, .2, .44, pe2).box(c, 8.4, N - .1, w, .62, .3, pe).box(c, 9, N - .06, w + .06, .14, .42, pe2);
    for (const d of [-w * .3, w * .3]) W.box(c + d, 7.9, N + .06, w * .26, .18, .1, pe3);
    W.box(c, 4.9, N + .06, 1.75, 2.5, .16, pe2).box(c, 4.84, N + .12, 2, .12, .3, pe2).box(c, 7.32, N + .12, 1.95, .14, .3, pe2); L.box(c, 5.02, N + .12, 1.15, 2.15, .08, pick(dimC)); W.box(c, 6.06, N + .18, 1.15, .07, .05, '#7a3226').box(c, 5.02, N + .17, 1.25, .07, .05, '#7a3226');
  };
  for (const [x0, x1, name, awn] of [[-14.3, -9.95, 'HATS', '#5a5f8a'], [-9.85, -5.5, 'TAILOR', '#6b2733']]) { facade({ x0, x1, s: -1, h: 4.4, wall: pe, trim: pe2, g: 4.1, fl: 0, cols: 1, depth: 18, shop: [name], awn }); W.box((x0 + x1) / 2, 4.4, N - 9, x1 - x0 + .1, 4.4, 18, pe); solid(x0, x1, N - 18, N, 4, 9); terrace(x0, x1); }
  for (const x of [-14.2, -9.9, -5.5, -.22]) scroll(x, 4.0, .8, pe2);

  /* ---------- Pellegrini's：x -5.5..0，z -5.6..-24 ---------- */
  const cz = (a, b) => [(a + b) / 2, b - a];
  W.box(-2.75, 3.9, -14.8, 5.5, 4.6, 18.4, pe).box(-2.75, 0, -19.6, 5.5, 3.9, 8.9, pe); terrace(-5.5, 0);
  solid(-5.5, 0, -24, FZ * -1, 3.62, 9); solid(-5.5, 0, -24, -15.1); solid(-5.6, -5.42, -15.1, N);
  { const [c, w] = cz(-15.1, -7.7); W.box(-.09, 0, c, .18, 3.9, w, pe); solid(-.2, 0, -15.1, -7.7, 0, 3.9); }
  W.box(.02, 4.3, -14.8, .1, .12, 18.4, pe3).box(.03, 8.5, -11, .1, .5, 10.8, pe).box(-.1, 8.5, -11, .3, .55, 10.8, pe).box(-.1, 9.05, -11, .4, .12, 10.8, pe2);
  // 侧墙：刷成桃色的砖墙，砖缝很浅
  const brick = (c, c2, rx, ry) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c2; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let q = -1; q < 5; q++) { g.fillStyle = c; g.globalAlpha = rnd(.72, 1); g.fillRect(q * 64 + (r % 2) * 32 + 1.5, r * 16 + 1.5, 61, 13); } g.globalAlpha = 1; }, rx, ry);
  const skin = (t, x, y, z, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); };
  skin(brick('#eba987', '#cf8a68', 11, 5.4), .006, 0, -15.85, 16.3, 8.5, H);
  for (const [z, y, w, h] of [[-10.4, 5.5, .95, 1.7], [-12.8, 5.5, .8, 1.6], [-15.4, 5.5, .95, 1.7], [-19.6, 5, .9, 1.6], [-19.8, 1.4, .8, 1.5]]) { W.box(.03, y - .1, z, .1, h + .2, w + .22, '#8a3a2c'); L.box(.06, y, z, .08, h, w, rnd() < .4 ? pick(litC) : pick(dimC)); W.box(.11, y + h / 2, z, .04, .06, w, '#8a3a2c').box(.1, y - .16, z, .2, .1, w + .3, pe2); }
  for (const [z, y, w, h] of [[-9.6, 1.85, .7, .75], [-13.9, 1.75, 1.9, .8]]) { W.box(.03, y, z, .08, h, w, '#3d2a2a'); for (let k = 0; k <= w / .14; k++) W.box(.08, y, z - w / 2 + k * .14, .03, h, .03, '#6b4a42'); }
  // 侧墙的白底红霓虹大招牌
  W.box(.2, 2.95, -12.6, .16, 1.35, 6.6, '#f7f3ea').box(.22, 2.9, -12.6, .22, .08, 6.7, al).box(.22, 4.3, -12.6, .22, .06, 6.7, al);
  neon("Pellegrini's", .33, 3.64, -12.6, 6.3, 1.3, H, 215, .035); for (const z of [-10.4, -12.6, -14.8]) bulbs.push([.6, 3.6, z, 1]);

  // 门面：黑瓷砖墙脚、铝边大玻璃、木门框、波纹铁皮、白色平檐
  const tile = '#1d1b20', gy = '#aeb6ba', side = -7.62;
  W.box(-2.1, 0, N - .1, 4.05, .56, .22, tile).box(-2.1, .56, N - .08, 4.05, .06, .3, al); for (let k = 0; k < 14; k++) W.box(-4 + k * .3, .02, N + .015, .012, .52, .01, '#4b4852');
  { const [c, w] = cz(side, N + .02); W.box(-.1, 0, c, .22, .56, w, tile).box(-.08, .56, c, .3, .06, w, al); block(-.1, c, .24, w); }
  block(-2.05, N - .1, 4.1, .24);
  W.box(-2.75, 2.92, N - .05, 5.5, .12, .22, wd).box(-.06, 2.92, (side + N) / 2, .22, .12, 2.02, wd);
  for (const x of [-5.42, -4.12]) W.box(x, 0, N - .06, .12, 2.95, .2, wd); W.box(-.04, .6, N - .02, .08, 2.35, .08, al).box(-.06, .6, side + .04, .14, 2.35, .1, wd);
  W.box(-.42, .2, N - .4, .32, 2.75, .32, '#2f9fc0');                                                // 转角的蓝柱子
  const cg = (x, z, w, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.33, d), glass); m.position.set(x, 1.78, z); scene.add(m); }; cg(-2.07, N - .05, 3.95, .03); cg(-.05, (side + N) / 2, .03, 1.95);
  W.box(-2.75, 3.04, N + .02, 5.5, 1.02, .12, '#8f989d').box(.02, 3.04, (side + N) / 2, .12, 1.02, 2.04, '#8f989d');
  for (let k = 0; k < 46; k++) W.box(-5.44 + k * .12, 3.04, N + .09, .085, 1.02, .085, gy, { ry: H / 2 }); for (let k = 0; k < 17; k++) W.box(.09, 3.04, N + .02 - k * .12, .085, 1.02, .085, gy, { ry: H / 2 });
  W.box(.1, 3.42, -7.2, .16, .46, .5, '#7d8488'); for (let k = 0; k < 4; k++) W.box(.19, 3.47 + k * .1, -7.2, .02, .04, .42, '#4d5256');
  W.box(-2.6, 4.06, N + .08, 5.95, .2, .8, '#f4f1ea').box(.2, 4.06, -6.5, .58, .2, 2.36, '#f4f1ea'); L.box(-2.6, 4.03, N + .3, 5.6, .03, .06, '#dff4ff');
  const cap = (t, x, z, w, ry) => { const o = ry ? [.03, 0] : [0, .03]; for (const [k, c] of [[0, '#4d1a18'], [1, '#c23a2e']]) { const m = sign(t, x + (ry ? .02 + k * .05 : 0), 3.26, z + (ry ? 0 : .02 + k * .05), w, .46, ry, null, c, '900 ' + (ry ? 250 : 104) + 'px "Arial Black",Impact,Arial,sans-serif', false); } };
  cap("PELLEGRINI'S BAR", -2.72, N + .16, 5.3, 0); cap('ESPRESSO', .17, -6.58, 1.78, H);
  sign(['O', 'P', 'E', 'N'], -1.02, 2.35, N - .12, .2, .8, 0, null, '#19c25a', '900 900px Arial,sans-serif').material.toneMapped = false; sign(['8', 'A', 'M'], -1.02, 1.62, N - .12, .2, .6, 0, null, '#f0391f', '900 900px Arial,sans-serif').material.toneMapped = false;
  // 开着的木框玻璃门
  both({ x: -5.36, z: N - .14, ry: 1.32 }, () => { W.box(.55, .2, 0, 1.1, .3, .06, wd).box(.55, 2.7, 0, 1.1, .16, .06, wd).box(.06, .2, 0, .12, 2.6, .06, wd).box(1.04, .2, 0, .12, 2.6, .06, wd); L.box(.55, .5, 0, .86, 2.2, .02, '#a87391'); });
  W.box(-4.77, 0, N - .1, 1.2, .19, .3, '#a5a09a');

  /* ---------- 店内：按 1954 年的平面图，东侧吧台前端斜折，西墙窄台，一排固定圆凳 ---------- */
  const floor = canvasTex(512, 896, (g, w, h) => { const T = 64; for (let r = 0; r < h / T; r++) for (let c = 0; c < w / T; c++) { const v = (r + c) % 2 ? 236 : 42; g.fillStyle = `rgb(${v + rnd(-7, 5)},${v + rnd(-7, 3)},${v - rnd(4, 9)})`; g.fillRect(c * T, r * T, T, T); } S.speck(g, w, h, 700, .1); }, 1.5, 1.5);
  flat(floor, -2.75, .202, -10.4, 5.3, 9.5);
  const wall = '#f3e6c4', ma = '#f5f1ea', ti = '#8a4b30', ti2 = '#6d3a26', red = '#cf2f2a', ch = '#c9ced3';
  I.box(-2.75, 3.6, -10.4, 5.4, .1, 9.5, '#fbf6ea').box(-5.4, .2, -10.4, .06, 3.4, 9.4, wall).box(-.21, .2, -11.4, .06, 3.4, 7.4, wall).box(-2.75, .2, -15.06, 5.4, 3.4, .06, wall);
  // 镜子：一格格镜面砖，只画反光，不真的反射（省显卡）
  const mirT = (rx, ry) => canvasTex(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#dfeaec'); q.addColorStop(.35, '#b9cdd2'); q.addColorStop(.5, '#eef5f4'); q.addColorStop(.62, '#aac2c9'); q.addColorStop(1, '#d3e2e4'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,110,120,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, rx, ry);
  const mirror = (x, y, z, w, h, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mirT(w / 1.1, h / .75), color: '#c3cccd' })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
  mirror(-2.75, 2.2, -15.02, 5.2, 2.5, 0); mirror(-5.36, 2.05, -11.1, 7.6, 1.55, H);
  I.cyl(-3.2, 2.6, -15, .24, .24, .06, '#fffaf0', 20, { rx: H }).box(-3.2, 2.6, -14.95, .02, .17, .02, '#2b2430').box(-3.256, 2.503, -14.95, .025, .13, .02, '#2b2430', { rz: 2.094 });
  I.box(-5.24, 1.12, -11, .3, .06, 7.9, ma).box(-5.24, 1.08, -11, .32, .04, 7.92, ti2); block(-5.05, -11, .75, 7.9);
  const stool = (x, z) => { I.cyl(x, .2, z, .17, .19, .04, ch, 12).cyl(x, .24, z, .035, .035, .5, ch, 7).cyl(x, .7, z, .19, .2, .05, ch, 14).cyl(x, .75, z, .185, .2, .09, red, 14, { soft: .7 }); };
  for (let k = 0; k < 8; k++) stool(-4.82, -14.35 + k * .94); for (let k = 0; k < 5; k++) stool(-3.22, -14.11 + k * .94); stool(-1.75, -6.86); stool(-.95, -6.7);
  // 直吧台 z -14.6..-8.2，前端斜折到东墙
  const bar = (o, l, open) => I.within(o, () => { I.box(0, .2, 0, .5, .86, l, ti).box(-.26, .2, 0, .02, .16, l, ti2); for (let k = 1; k < l / .42; k++) I.box(-.255, .36, -l / 2 + k * .42, .02, .7, .025, ti2); I.box(-.05, 1.06, 0, .62, .07, l + .06, ma).box(-.37, 1.05, 0, .03, .09, l + .06, ch); });
  bar({ x: -2.5, z: -11.4 }, 6.4); bar({ x: -1.45, z: -7.66, ry: -H + .3 }, 2.35); block(-2.55, -11.35, .85, 6.6); block(-1.4, -7.5, 2.2, .55); block(-3.1, -12.6, .35, 3.6);
  I.box(-2.02, .2, -11.9, .5, .8, 5.2, '#c9d2d4').box(-2.02, 1, -11.9, .54, .04, 5.3, ch);
  // 咖啡机：横放的老式机器，镀铬圆肩，四个手柄
  const ey = 1.13, mz = -8.95; I.box(-2.5, ey, mz, .44, .1, 1.25, '#3a3540').add(new THREE.CylinderGeometry(.23, .23, 1.2, 18), '#dfe3e6', { x: -2.5, y: ey + .42, z: mz, rx: H, soft: 1 }).box(-2.5, ey + .1, mz, .3, .3, 1.16, '#dfe3e6').box(-2.73, ey + .36, mz, .03, .12, 1.1, red);
  for (const s of [-1, 1]) I.cyl(-2.5, ey + .4, mz + s * .62, .24, .24, .05, '#b9924a', 18, { rx: H }); for (let k = 0; k < 4; k++) I.cyl(-2.28, ey + .2, mz - .42 + k * .28, .05, .06, .1, '#8d949a', 8).box(-2.14, ey + .23, mz - .42 + k * .28, .22, .035, .04, '#2b2430').box(-2.3, ey + .55, mz - .42 + k * .28, .03, .34, .03, '#2b2430');
  for (let k = 0; k < 9; k++) I.cyl(-2.58 + (k % 2) * .16, ey + .65, mz - .5 + k * .125, .05, .035, .075, '#fffaf0', 8);
  // 蛋糕柜
  I.within({ x: -1.45, z: -7.66, ry: -H + .3 }, () => { I.box(.02, 1.13, .2, .42, .03, 1.3, ma); for (let k = 0; k < 7; k++) I.cyl(.02 + (k % 2) * .14 - .07, 1.16, -.32 + k * .17, .08, .085, .09, pick(['#c9803f', '#7a4028', '#e6bd6a', '#d8574a']), 9); I.box(.02, 1.48, .2, .46, .03, 1.34, ch); });
  { const m = new THREE.Mesh(new THREE.BoxGeometry(.44, .32, 1.32), glass); m.position.set(-1.45 + .2 * Math.cos(H - .3) * -.2, 1.32, -7.66); m.rotation.y = -H + .3; scene.add(m); }
  // 后墙：柜子、酒瓶架、菜单板、画
  I.box(-.4, .2, -11.6, .36, .86, 6.2, ti).box(-.4, 1.06, -11.6, .4, .05, 6.3, ma); block(-.4, -11.6, .5, 6.3);
  for (const y of [1.55, 2.02]) { I.box(-.34, y, -11.9, .26, .04, 4.6, '#b98650'); for (let k = 0; k < 24; k++) { const z = -14.05 + k * .187, c = pick(['#3f6b4a', '#7a3226', '#c9a35a', '#e9e3d8', '#2f5a6b']); I.cyl(-.34, y + .04, z, .045, .045, .2, c, 7).cyl(-.34, y + .24, z, .016, .035, .1, c, 6); } }
  sign(['SPAGHETTI', 'LASAGNE', 'RAVIOLI', 'MINESTRONE', 'STRUDEL'], -.27, 2.78, -10.4, 1.5, .8, -H, '#1f1d20', '#fff6e0', '700 96px Arial,sans-serif', false); sign(['ESPRESSO', 'CAPPUCCINO', 'CAFFÈ LATTE', 'GRANITA'], -.27, 2.78, -12.2, 1.5, .8, -H, '#1f1d20', '#fff6e0', '700 110px Arial,sans-serif', false);
  // 原创小海报：咖啡壶、柠檬、帆船
  const art = (bg, draw) => canvasTex(192, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g, w, h); });
  const pics = [art('#f3c74f', g => { g.fillStyle = '#c23a2e'; g.beginPath(); g.moveTo(60, 200); g.lineTo(132, 200); g.lineTo(116, 128); g.lineTo(76, 128); g.fill(); g.fillRect(72, 82, 48, 40); g.fillRect(90, 62, 12, 20); g.lineWidth = 12; g.strokeStyle = '#2b2430'; g.beginPath(); g.moveTo(122, 90); g.quadraticCurveTo(164, 100, 142, 160); g.stroke(); }), art('#3f8fb0', g => { g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(96, 40); g.lineTo(96, 170); g.lineTo(34, 170); g.fill(); g.beginPath(); g.moveTo(106, 66); g.lineTo(106, 170); g.lineTo(158, 170); g.fill(); g.fillStyle = '#c23a2e'; g.fillRect(36, 182, 120, 20); }), art('#e9e1cf', g => { g.fillStyle = '#f2c33c'; for (const [x, y] of [[70, 110], [122, 150]]) { g.beginPath(); g.ellipse(x, y, 40, 30, .5, 0, 7); g.fill(); } g.fillStyle = '#5f8f4f'; g.beginPath(); g.ellipse(110, 82, 34, 12, -.5, 0, 7); g.fill(); })];
  pics.forEach((t, i) => { for (const [x, z, ry] of [[-5.35, -8 - i * 2.9, H]]) { I.box(x - .01, 2.86, z, .04, .7, .54, '#2b2430'); const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .62), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x + .03, 3.21, z); m.rotation.y = ry; scene.add(m); } });
  for (const z of [-7.4, -10.4, -13.4]) { L.box(-2.9, 3.52, z, 2.6, .07, .26, '#fff0c4'); bulbs.push([-2.9, 3.45, z, 1]); }
  // 窗边：杂志架和明信片
  I.cyl(-.62, .2, -6.35, .16, .18, .04, ch, 9).cyl(-.62, .2, -6.35, .02, .02, 1.5, ch, 6); for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) I.box(-.62 + Math.sin(j * H) * .13, .6 + k * .3, -6.35 + Math.cos(j * H) * .13, .17, .22, .02, pick(['#e8688a', '#5fb0dc', '#f2c33c', '#7f9a72', '#fffaf0']), { ry: j * H });
  for (let k = 0; k < 7; k++) I.box(-3.6 + k * .32, .62, N - .32, .2, .02, .26, pick(['#fffaf0', '#e9dcc0', '#c23a2e', '#3f8fb0']), { ry: rnd(-.4, .4) });

  /* ---------- Crossley Street：巷子东侧是 Crossley 楼，x 5..30，两层，空着 ---------- */
  const ge = '#d6c8a8', ge2 = '#ebdfc2', gd = '#5d6a62';
  W.box(17.4, 0, N - 9, 24.8, 7.2, 18, ge).box(17.4, 7.2, N - 9, 25, .5, 18.2, ge2).box(17.4, 6.75, N + .08, 24.9, .16, .26, ge2).box(17.4, 3.85, N + .08, 24.9, .2, .26, ge2); solid(5, 29.8, N - 18, N);
    for (let k = 0; k < 8; k++) { const x = 6.55 + k * 3.1; W.box(x, 4.5, N + .06, 1.35, 1.95, .12, ge2).box(x, 4.42, N + .12, 1.5, .1, .24, ge2); L.box(x, 4.62, N + .1, 1.08, 1.7, .08, pick(dimC)); for (const d of [-.18, .18]) W.box(x + d, 4.62, N + .16, .035, 1.7, .03, ge2); for (const d of [.42, .85, 1.28]) W.box(x, 4.62 + d, N + .16, 1.08, d === .85 ? .06 : .035, .03, ge2); }
  for (let k = 0; k < 4; k++) { const x = 8.1 + k * 6.2; W.box(x, 3.3, N + .12, 5.7, .5, .2, gd).box(x, 0, N + .06, 5.7, .6, .16, gd); for (const [d, w] of [[-1.75, 2], [1.75, 2]]) { L.box(x + d, .62, N + .04, w, 2.65, .06, '#7a628e'); W.box(x + d, .62, N + .1, .06, 2.65, .06, gd).box(x + d, 2.6, N + .1, w, .06, .06, gd); } W.box(x, PAVE, N + .06, 1.1, 2.7, .1, '#6f4a3a').box(x, .5, N + .12, .8, .8, .03, '#5a3a2e').box(x, 1.6, N + .12, .8, .9, .03, '#5a3a2e').cyl(x + .4, 1.4, N + .16, .035, .035, .05, '#c9a35a', 7, { rx: H }); for (const d of [-2.95, 2.95]) W.box(x + d, 0, N + .08, .24, 3.8, .2, ge2); }
  // 朝巷子的一面：下半截青石，上面旧砖，几个砖封的老门洞
  W.box(4.96, 0, -14.6, .1, 1.5, 18, '#6d7178'); skin(brick('#d8c6a4', '#b9a684', 11, 3.6), 4.99, 1.5, -14.6, 18, 5.6, -H); for (const [z, y, w, h] of [[-8, .2, 1.2, 2.5], [-12.6, 1.4, 1.1, 1.4], [-17, .2, 1.8, 2.6], [-8.4, 4.6, .9, 1.5], [-13, 4.6, .9, 1.5], [-18, 4.6, .9, 1.5]]) { W.box(4.95, y - .06, z, .12, h + .16, w + .26, ge2); y > 4 ? L.box(4.88, y, z, .06, h, w, pick(dimC)) : W.box(4.9, y, z, .08, h, w, '#96705c'); }
  // 巷子深处
  W.box(9, 0, -33, 8, 10, 17, '#9b7a68'); solid(4.98, 13, -42, -24.6); W.box(-5, 0, -34, 10, 12, 19.6, '#8d8b92'); solid(-10, 0, -45, -24.1);
  for (const [x, s] of [[4.96, -1], [.04, 1]]) for (let k = 0; k < 5; k++) for (const y of [1, 4.6, 7.6]) { const z = -26.6 - k * 3.4; W.box(x, y - .1, z, .1, 1.9, 1.3, '#d6c2ae'); L.box(x + s * .04, y, z, .08, 1.7, 1.05, rnd() < .4 ? pick(litC) : pick(dimC)); }
  W.box(2, 0, -52, 30, 14, 6, '#b08a74'); solid(-10, 14, -56, -45); for (let k = 0; k < 6; k++) for (const y of [1, 5, 9]) L.box(-5 + k * 2.8, y, -48.97, 1.3, 2, .08, rnd() < .4 ? pick(litC) : pick(dimC));
  for (const z of [-19, -29]) { W.box(2.5, 5.4, z, 5, .02, .02, '#3b3040').cyl(2.5, 5.05, z, .08, .26, .24, '#3b3040', 9); L.cyl(2.5, 5, z, .19, .19, .06, '#ffe6b0', 9); bulbs.push([2.5, 4.95, z, 1]); }
  for (const [z, c] of [[-20.6, '#3d6a58'], [-21.4, '#c4a13e']]) { W.box(.62, .3, z, .6, .85, .62, '#4a4452').box(.62, 1.15, z, .66, .08, .68, c); block(.62, z, .7, .7); }
  plant(.42, -17.6, .24, 1); plant(.42, -18.3, .2);

  /* ---------- 往东的街，尽头是议会大厦 ---------- */
  facade({ x0: 34, x1: 47, s: -1, h: 15, wall: '#a5605a', trim: '#e8c79f', fl: 3, cols: 5, shop: ['', '', ''], g: 4.4 });
  let x = 47.2; for (const h of [21, 13, 26]) { const w = 12.6; facade({ x0: x, x1: x + w - .2, s: -1, h, wall: pick(['#a08a86', '#8b858f', '#c3a68c']), trim: '#cbb8a8', fl: 4, cols: 5, far: true }); x += w; }
  { const st = '#efe2c6', s2 = '#fff3da', px = 90; W.box(px + 14, 0, 2, 24, 15, 84, st).box(px + 2.2, 15, 2, 2.6, 1, 85, s2).box(px + 12, 16, 2, 16, 5, 34, st).box(px + 12, 21, 2, 17, .8, 35, s2);
    for (let k = 0; k < 6; k++) W.box(px - 7 + k * 1.3, 0, 2, 1.4, .5 + k * .5, 40 - k * .6, '#d9cdb6'); for (let k = 0; k < 16; k++) W.cyl(px + .5, 3.2, -16.5 + k * 2.47, .55, .62, 9.6, s2, 9); W.box(px + 1, 12.8, 2, 3.4, 1.6, 40, s2).box(px + 1, 14.4, 2, 3.8, .5, 41, st);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) for (const y of [2.4, 8.4]) W.box(px + 1.9, y, 2 + s * (22.5 + k * 3.3), .3, 4.2, 1.5, '#b7ab95'); }

  /* ---------- 路南 z=12.4 ---------- */
  const so = o => facade({ s: 1, fz: 12.4, ...o });
  so({ x0: -56, x1: -42, h: 24, wall: '#7f7d88', trim: '#b9b2b8', fl: 5, cols: 5, far: true }); so({ x0: -41.8, x1: -31, h: 13, wall: '#b8876a', trim: '#eed6b0', fl: 2, cols: 4, shop: ['', ''] }); so({ x0: -30.8, x1: -19, h: 17, wall: '#9aa09c', trim: '#dfe0d4', fl: 3, cols: 4, shop: ['', ''] });
  so({ x0: -18.8, x1: -9, h: 10.5, wall: '#cfa184', trim: '#f3dfbd', fl: 2, cols: 4, shop: ['NOODLES', 'BOOKS'], awn: '#7a3440' }); so({ x0: -8.8, x1: 4, h: 14, wall: '#8f7b86', trim: '#d8c7bf', fl: 3, cols: 5, shop: ['', ''] }); so({ x0: 4.2, x1: 15, h: 11.5, wall: '#d2b58c', trim: '#f6e6c4', fl: 2, cols: 4, shop: ['', 'FLORIST'], awn: '#2f6c62' });
  so({ x0: 15.2, x1: 30, h: 19, wall: '#a2726a', trim: '#e6c8a8', fl: 4, cols: 5, shop: ['', ''] }); so({ x0: 30.2, x1: 46, h: 15, wall: '#8b858f', trim: '#cbb8a8', fl: 3, cols: 5, far: true }); so({ x0: 46.2, x1: 66, h: 27, wall: '#a08a86', trim: '#cbb8a8', fl: 5, cols: 5, far: true }); so({ x0: 66.2, x1: 85, h: 17, wall: '#c3a68c', trim: '#cbb8a8', fl: 3, cols: 5, far: true });
  // 西头：Exhibition Street 对面
  for (const [z, w, h, c] of [[-22, 30, 26, '#8d8389'], [26, 28, 31, '#9a8f8c']]) { W.box(-84, 0, z, 26, h, w, c); for (let k = 0; k < 7; k++) for (let y = 3; y < h - 3; y += 3.6) L.box(-70.95, y, z - w / 2 + 2.4 + k * (w - 4) / 6, .1, 2.1, 1.9, rnd() < .4 ? pick(litC) : pick(dimC)); }
  flat(road(), -63, .003, 0, 13, 120);

  /* ---------- 街具 ---------- */
  for (const X of [21, 9, -7.4, -16, -25.6]) tree(X, -2.75, 3.7, 1.45); for (const X of [-31, -20, -5, 5.6, 17]) tree(X, 10.1, 3.7, 1.45);
  for (const X of [-34, -12, 12, 30]) { W.cyl(X, 0, 7.75, .07, .1, 7.6, '#4a4f55', 8).box(X, 7, 5, .05, .05, 5.6, '#4a4f55'); W.box(X, 6.6, 3.8, .02, .02, 6.6, '#3b3040').cyl(X, 6.55, 3.8, .1, .32, .26, '#3b3040', 10); L.cyl(X, 6.48, 3.8, .24, .24, .07, '#ffe6b0', 10); bulbs.push([X, 6.4, 3.8, 2.4]); }
  for (const z of [2.22, 5.38]) W.box(20, 5.6, z, 156, .025, .025, '#3b3040');
  W.cyl(-6, PAVE, -2.6, .035, .035, 2.9, '#a7abb0', 7); sign(['NO', 'ENTRY'], -6, 2.5, -2.55, .5, .5, 0, '#c8322b', '#ffffff', '700 270px Arial,sans-serif', false); sign('CROSSLEY ST', -6, 2.95, -2.55, 1.1, .24, 0, '#23486a', '#ffffff', '700 150px Arial,sans-serif', false); W.box(-6, 2.24, -2.585, .52, .52, .02, '#8d949a').box(-6, 2.82, -2.585, 1.12, .26, .02, '#8d949a'); block(-6, -2.6, .15, .15);
  sign('BOURKE ST', 6.1, 4.12, N + .16, 1.3, .3, 0, '#23486a', '#ffffff', '700 170px Arial,sans-serif', false);
  for (const X of [-22, 14]) { W.cyl(X, PAVE, -2.7, .28, .26, .95, '#3d5a52', 10).cyl(X, 1.09, -2.7, .3, .3, .08, '#c5bec8', 10); block(X, -2.7, .5, .5); }
  car(-36.4, -1.2, '#5f7f9a', false, true); car(-10.6, -1.2, '#e8dccb', true, true); car(13, -1.2, '#c86a55', false, true); car(24.6, -1.2, '#dfe3e6', false, true); car(-24, 8.3, '#7d9a72'); car(8.5, 8.3, '#d9b45a');
  for (const [X, l, h] of [[-36.4, 3.6, 1.7], [-10.6, 4.3, 2.2], [13, 3.6, 1.7], [24.6, 3.6, 1.7]]) S.solids.push({ x0: X - l / 2, x1: X + l / 2, y0: 0, y1: h, z0: -2.1, z1: -.3 });   // 镜头不钻进停着的车
  for (const [x, z] of [[-25.9, -4.95], [-23.6, -4.95]]) plant(x, z, .26, 1); plant(-34.6, -5.2, .24, 1);
  for (let k = 0; k < 3; k++) W.box(30.8, .55, -5 + k * 2.1, .08, .34, 1.9, k % 2 ? '#f6e3c8' : '#e0703f').box(30.8, PAVE, -5.6 + k * 2.1, .4, .5, .08, '#5a4a5e');

  return S.finish({ tramZ: 2.22, open: true, sunAt: [-5, 6, -2], shadow: { left: -46, right: 46, top: 36, bottom: -34 },
    pools: [[-2.4, PAVE + .02, -4.6, 7, 3.6, .45], [2.4, PAVE + .02, -8.6, 5, 7, .4], [-2.8, .23, -10.4, 5, 9, .22], [fx, PAVE + .02, -4.4, 8, 3.2, .3], ...[-34, -12, 12, 30].map(X => [X, .03, 3.8, 11, 8, .42])],
    lamps: [[-3, 2.9, -8.4, 12, 10, '#ffe9c4'], [-3, 2.9, -12.4, 11, 10, '#ffe9c4'], [1.6, 3.6, -10, 13, 12, '#ff9a7c'], [fx, 4.6, -3.6, 10, 12]] });
  }
};
