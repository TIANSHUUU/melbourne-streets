// game.js：主角、路人、镜头、操作和互动。每站的内容写在 stops/*.js 的 window.STOP 里
'use strict';
{
const P = window.STOP;
const VER = new URL(document.currentScript.src).search;                // 跟着 index.html 里的 ?v= 走
const $ = id => document.getElementById(id);
const cv = $('c'), hud = $('hud'), intro = $('intro'), go = $('go'), act = $('act'), note = $('note'), menu = $('menu'), info = $('info'), card = $('card'), stick = $('stick');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

async function start() {
  let cast;
  try {
    const res = await fetch('toons.json' + VER); if (!res.ok) throw 0; const rd = res.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; setGo(() => tx('角色正在赶来 ', 'Characters on their way ') + Math.round(got / 1024) + ' KB'); }
    cast = JSON.parse(await new Blob(parts).text());
  } catch (e) { setGo(bi('角色没有载入，请刷新重试', 'The characters did not load. Please refresh.')); return; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { setGo(bi('这个浏览器打不开 3D 画面', 'This browser cannot show 3D')); return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .08, 700);
  const world = P.build(makeStage(scene)), { Kit, lam, glowT } = world;

  /* ---------- 小人 ---------- */
  const shadowT = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(25,12,35,.55)'); r.addColorStop(1, 'rgba(25,12,35,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const toons = new Toons(cast), people = [];
  function person(kind, colors, scale) {
    const p = toons.make(kind, colors, scale), sh = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .95), new THREE.MeshBasicMaterial({ map: shadowT, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; sh.renderOrder = 1; p.root.add(sh); scene.add(p.root); p.pose(0, 0); people.push(p); return p;
  }
  const cupKit = new Kit(false); cupKit.cyl(0, 0, 0, .042, .032, .11, '#fff4e2', 18).cyl(0, .03, 0, .0405, .0365, .05, P.cups, 18).cyl(0, .11, 0, .0445, .0445, .012, '#4a2f2a', 18).cyl(0, .122, 0, .037, .041, .009, '#4a2f2a', 18);
  const giveCup = p => p.give(cupKit.mesh(lam));

  // 角色：菠萝是主角；其余从 toons.json 里挑，第二个参数可以改颜色
  const me = person('pineapple');
  const B = P.barista, barista = person('barista'); barista.root.position.set(...B.at); barista.root.rotation.y = B.ry;
  const SKIN = {
    OAT: { body: '#f3e3c4', limb: '#f3e3c4', extra: '#a8703a', cap: '#567a3a', shoe: '#6d8f4e', shoe2: '#b98246', lace: '#fff' },
    PINK: { extra: '#e8688a', cap: '#5fb0dc', shoe: '#8fc7e8', shoe2: '#ef7f9b', lace: '#fff' },
    RED: { shoe: '#e2574c', shoe2: '#f7e2b8' }, BLUE: { shoe: '#4f9fd8', shoe2: '#f2c14e' } };
  const sitters = P.sitters(SKIN).map(([k, c, s, x, y, z, ry, h, cup]) => { const p = person(k, c, s); p.root.position.set(x, y, z); p.root.rotation.y = ry; p.sit = h; if (cup) giveCup(p); return p; });
  const walkers = P.walkers(SKIN).map(([k, c, s, v, at, path, dir = 1]) => {              // 沿折线来回走
    const p = person(k, c, s), len = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])); let u = at * len.reduce((a, b) => a + b, 0), i = 0; while (i < len.length - 1 && u > len[i]) u -= len[i++];
    const k2 = u / len[i], a = path[i], b = path[i + 1]; p.root.position.set(a[0] + (b[0] - a[0]) * k2, P.groundY(a[0], a[1]), a[1] + (b[1] - a[1]) * k2); return Object.assign(p, { v, path, dir, i: dir > 0 ? i + 1 : i }); });

  /* ---------- 鸽子 ---------- */
  const pigeons = []; for (let i = 0; i < 8; i++) {
    const k = new Kit(false), c = pick(['#8a8799', '#6f6d82', '#a5a0ae']); k.ball(0, .13, 0, .1, c, { sz: 1.5, sy: .85 }).ball(0, .25, .12, .05, '#4f6b70').box(0, .1, -.2, .09, .025, .16, '#4a4658').box(0, .245, .185, .02, .02, .05, '#d98a55').box(-.03, 0, 0, .015, .08, .015, '#d8574a').box(.03, 0, 0, .015, .08, .015, '#d8574a');
    const g = new THREE.Group(); g.add(k.mesh(lam)); const wings = [-1, 1].map(s => { const q = new Kit(false); q.box(s * .15, 0, 0, .26, .015, .15, c); const w = q.mesh(lam); w.position.set(s * .05, .17, 0); w.visible = false; g.add(w); return w; });
    const hx = P.pigeons[0] + rnd(-1.7, 1.7), hz = P.pigeons[1] + rnd(-1.4, 1.4); g.position.set(hx, 0, hz); g.rotation.y = rnd(6.28); scene.add(g); pigeons.push({ g, wings, hx, hz, t: 0, a: rnd(6.28), ph: rnd(9) });
  }

  /* ---------- 蒸汽 ---------- */
  const steamT = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,245,235,.6)'); r.addColorStop(1, 'rgba(255,245,235,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const puffs = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); s.userData.t = 9; return s; });
  let pi = 0; const puff = (x, y, z, size = .12) => { const s = puffs[pi++ % puffs.length]; s.position.set(x, y, z); s.userData.t = 0; s.userData.k = size; };

  /* ---------- 状态 ---------- */
  const HOME = P.home;
  const st = { on: false, x: HOME.x, z: HOME.z, face: HOME.face, v: 0, yaw: HOME.yaw, pitch: .14, dist: 4, cur: 4, hour: P.hour || 7.5, flow: false, step: 0, drink: null, seated: false, brew: 0, t: 0, lastDrag: -9, input: 0, read: new Set() };
  /* ---------- 时间 ---------- */
  const clock = $('clock'), time = $('time'), hour = $('hour'), flow = $('flow'); let shadowOld = true;
  const setHour = h => { st.hour = Math.max(5.5, Math.min(22, h)); world.setTime(st.hour); shadowOld = true; const m = Math.round(st.hour * 60), s = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); clock.textContent = tx('时间 ', 'Time ') + s; if (+hour.value !== st.hour) hour.value = st.hour; hour.setAttribute('aria-valuetext', s); time.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.h - st.hour) < .02)); };
  hour.oninput = () => { flow.checked = st.flow = false; setHour(+hour.value); }; hour.addEventListener('pointerup', () => cv.focus());
  time.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { flow.checked = st.flow = false; glide = +b.dataset.h; cv.focus(); }); let glide = null;
  flow.onchange = () => { st.flow = flow.checked; glide = null; cv.focus(); }; clock.onclick = () => { time.hidden = !time.hidden; clock.setAttribute('aria-expanded', !time.hidden); };
  const groundY = P.groundY;

  let noteT = 0, noteNow = null, cardNow = null;
  const drawNote = () => { const b = document.createElement('b'); b.textContent = tr(noteNow[0]); note.replaceChildren(b, tr(noteNow[1])); };
  const say = (title, text, s = 7) => { noteNow = [title, text]; drawNote(); note.hidden = false; noteT = s; };
  const route = () => { [...$('route').children].forEach((li, i) => { li.className = i === 3 ? (st.read.size === P.sights.length ? 'done' : 'tale') : i < st.step ? 'done' : i === st.step ? 'now' : ''; }); $('route').lastElementChild.textContent = tx('街区故事 ', 'Local stories ') + st.read.size + '/' + P.sights.length; };
  const drawCard = () => {                                              // 历史小卡片
    const s = cardNow; $('cardT').textContent = tr(s.title); $('cardB').replaceChildren(...s.text.map(t => { const p = document.createElement('p'); p.textContent = tr(t); return p; }));
    $('cardS').replaceChildren(tx('资料：', 'Sources: '), ...s.src.flatMap(([n, u], i) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = tr(n); return i ? [tx('、', ', '), a] : [a]; })); };
  const tell = s => { cardNow = s; drawCard();
    st.read.add(s.id); route(); card.hidden = false; act.hidden = note.hidden = true; $('cardX').focus(); };
  const order = k => { menu.hidden = true; st.brew = 2.6; st.drink = k; act.hidden = true; say(() => tx('正在做 ', 'Making your ') + tx(tr(k), String(tr(k)).toLowerCase()), bi('咖啡师已经开始了，稍等一下。', 'The barista is on it. One moment.'), 2.6); cv.focus(); };
  const served = () => { if (!me.cup) giveCup(me); if (st.step < 2) { st.step = 2; route(); } say(() => tx(tr(st.drink) + ' 好了', 'Your ' + tr(st.drink).toLowerCase() + ' is ready'), P.ready, 9); };
  const spots = [
    { ...P.order, label: () => me.cup ? tx('E　换一杯', 'E　Order another') : tx('E　点一杯咖啡', 'E　Order a coffee'), ok: () => !st.brew && !st.seated, run: () => { menu.hidden = false; act.hidden = note.hidden = true; menu.querySelector('button').focus(); } },
    { ...P.seat, label: () => P.seat.act ? 'E　' + tr(P.seat.act[+st.seated]) : st.seated ? tx('E　站起来', 'E　Stand up') : tx('E　坐下歇会儿', 'E　Sit down'), ok: () => true, run: () => {
      if (st.seated) { st.seated = false; me.sit = 0; [st.x, st.z] = P.seat.out; return; }
      st.seated = true; me.sit = P.seat.sit ?? .32; st.x = P.seat.x; st.z = P.seat.z; st.face = P.seat.face; st.yaw = P.seat.yaw; st.pitch = .16;
      if (st.step === 2) { st.step = 3; route(); say(bi('这一站走完了', 'This stop is done'), st.read.size < P.sights.length ? bi('街区故事还没读完，可以回街上找找。', 'There are still local stories to find back on the street.') : bi('想去别处，点右上角的“地图”。', 'To go somewhere else, choose Map at top right.'), 9); } else if (st.step < 2) say(bi('还没买咖啡', 'No coffee yet'), bi('先点一杯，坐着喝更好。', 'Order one first. Sitting down is better with a coffee.'), 6);
    } },
    ...P.sights.map(s => ({ x: s.x, z: s.z, r: s.r, label: () => 'E　' + tr(s.label), ok: () => !st.seated && !st.brew, run: () => tell(s) }))];
  let near = null; const doAct = () => { if (near && menu.hidden && info.hidden && card.hidden) near.run(); };

  /* ---------- 操作 ---------- */
  const keys = new Set(), M = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' };
  addEventListener('keydown', e => {
    if (!st.on || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target === hour && /^Arrow/.test(e.code)) return;
    if (e.code === 'Escape') { menu.hidden = info.hidden = card.hidden = true; cv.focus(); }
    st.input = st.t;
    if (!menu.hidden && /^(Digit|Numpad)[123]$/.test(e.code)) { menu.querySelectorAll('button')[+e.code.slice(-1) - 1].click(); return; }
    if (e.target.closest?.('button,a') && /Enter|Space/.test(e.code)) return;
    const k = M[e.code] || e.code; if (/^(Key[WASD]|Space)$/.test(k)) e.preventDefault();
    if (!e.repeat && k === 'KeyT') clock.click(); if (!e.repeat && (k === 'KeyE' || k === 'Enter')) doAct(); keys.add(k);
  });
  addEventListener('keyup', e => keys.delete(M[e.code] || e.code)); addEventListener('blur', () => keys.clear());
  const drags = new Map(); let joy = { x: 0, y: 0 };
  cv.addEventListener('pointerdown', e => {
    if (!st.on) return; cv.focus(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    const walk = e.pointerType === 'touch' && e.clientX < innerWidth * .45 && ![...drags.values()].some(d => d.walk);
    drags.set(e.pointerId, { walk, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    if (walk) { stick.hidden = false; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; stick.firstChild.style.transform = ''; }
  });
  cv.addEventListener('pointermove', e => {
    st.input = st.t;
    const d = drags.get(e.pointerId); if (!d) return;
    if (d.walk) { let x = (e.clientX - d.x0) / 50, y = (e.clientY - d.y0) / 50; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy = { x, y }; stick.firstChild.style.transform = `translate(${x * 34}px,${y * 34}px)`; }
    else { st.yaw -= (e.clientX - d.x) * .0052; st.pitch = Math.max(-.62, Math.min(1.15, st.pitch + (e.clientY - d.y) * .004)); st.lastDrag = st.t; }
    d.x = e.clientX; d.y = e.clientY;
  });
  const up = e => { if (drags.get(e.pointerId)?.walk) { joy = { x: 0, y: 0 }; stick.hidden = true; } drags.delete(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); st.input = st.t; st.dist = Math.max(2, Math.min(9, st.dist * Math.exp(e.deltaY * .0011))); }, { passive: false });
  act.onclick = () => { doAct(); if (menu.hidden) cv.focus(); }; menu.querySelectorAll('button').forEach((b, i) => b.onclick = () => order(P.menu[i][0])); addEventListener('pointerdown', () => { st.input = st.t; });
  $('help').onclick = () => { info.hidden = !info.hidden; menu.hidden = note.hidden = card.hidden = true; }; $('close').onclick = () => { info.hidden = true; cv.focus(); }; $('cardX').onclick = () => { card.hidden = true; cv.focus(); };
  $('home').onclick = () => { st.seated = false; me.sit = 0; Object.assign(st, { x: HOME.x, z: HOME.z, yaw: HOME.yaw, pitch: .14, face: HOME.face }); cv.focus(); };
  go.onclick = () => { st.on = true; intro.hidden = true; hud.hidden = false; route(); cv.focus(); if (st.step === 0) say(...P.hello, 7); };

  /* ---------- 碰撞与镜头 ---------- */
  const collide = (x, z, r = .34) => {
    for (let n = 0; n < 2; n++) for (const w of world.walls) {
      const cx = Math.max(w.x0, Math.min(x, w.x1)), cz = Math.max(w.z0, Math.min(z, w.z1)), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-5) { x = cx + dx / d * r; z = cz + dz / d * r; }
      else { const e = [x - w.x0, w.x1 - x, z - w.z0, w.z1 - z], m = Math.min(...e); if (m === e[0]) x = w.x0 - r; else if (m === e[1]) x = w.x1 + r; else if (m === e[2]) z = w.z0 - r; else z = w.z1 + r; }
    }
    return [Math.max(P.boundsX[0], Math.min(P.boundsX[1], x)), z];
  };
  const inRoom = (x, z) => x > P.room.x0 && x < P.room.x1 && z > P.room.z0 && z < P.room.z1;
  const blocked = (x, y, z) => y < .3 || (inRoom(x, z) && y > P.room.h) || world.solids.some(s => x > s.x0 - .16 && x < s.x1 + .16 && z > s.z0 - .16 && z < s.z1 + .16 && y > s.y0 - .1 && y < s.y1);
  const T = new THREE.Vector3(), D = new THREE.Vector3();
  const angle = (a, b, k) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };

  const look = (p, dt, max = 3.6) => { const q = p.root.position, dx = st.x - q.x, dz = st.z - q.z; let a = Math.atan2(dx, dz) - p.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); const on = Math.hypot(dx, dz) < max && Math.abs(a) < 1.7; p.gaze += ((on ? Math.max(-.95, Math.min(.95, a)) * .75 : 0) - p.gaze) * Math.min(1, dt * 3.5); };
  const shift = ([x, z], k) => { const q = barista.root.position; q.x += (x - q.x) * k; q.z += (z - q.z) * k; };
  function step(dt) {
    if (glide !== null) { const d = glide - st.hour; if (Math.abs(d) < .03) { setHour(glide); glide = null; } else setHour(st.hour + Math.sign(d) * Math.min(Math.abs(d), dt * (1 + Math.abs(d) * 1.6))); }
    if (st.flow) setHour(st.hour >= 21.98 ? 5.5 : st.hour + dt / 14);
    st.t += dt; const t = st.t, open = !menu.hidden || !info.hidden || !card.hidden;
    /* 主角 */
    let ix = 0, iy = 0;
    if (st.on && !open && !st.brew) { ix = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + joy.x; iy = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) - joy.y; }
    const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    if (st.seated && len > .3) { near = spots[1]; near.run(); }
    const want = Math.min(1, len) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5 : 2.7); st.v += (want - st.v) * Math.min(1, dt * 9); if (st.v < .02) st.v = 0;
    if (len > .05 && !st.seated) {
      const f = [-Math.sin(st.yaw), -Math.cos(st.yaw)], r = [Math.cos(st.yaw), -Math.sin(st.yaw)], dx = f[0] * iy + r[0] * ix, dz = f[1] * iy + r[1] * ix;
      [st.x, st.z] = collide(st.x + dx * st.v * dt, st.z + dz * st.v * dt); st.face = angle(st.face, Math.atan2(dx, dz), Math.min(1, dt * 11));
      if (t - st.lastDrag > .6) { st.yaw -= ix * dt * 1.15; st.pitch += (.14 - st.pitch) * dt * .5; }
    }
    const gy = st.seated && P.seat.y || groundY(st.x, st.z), R = me.root.position; R.x = st.x; R.z = st.z; R.y += (gy - R.y) * Math.min(1, dt * 14);
    me.root.rotation.y = st.face; me.pose(st.seated ? 0 : st.v, dt);
    me.sip = me.cup && st.v < .1 ? Math.max(0, Math.sin(t * .62)) ** 8 : 0;
    if (me.cup && Math.random() < dt * 2.2) { me.cup.getWorldPosition(T); puff(T.x, T.y + .2, T.z, .07); }
    /* 咖啡师 */
    if (st.brew) { st.brew -= dt; shift(B.work, dt * 4); barista.work = 1; barista.gaze = 0; barista.pose(0, dt); if (Math.random() < dt * 9) puff(B.steam[0] + (Math.random() - .5) * .3, B.steam[1], B.steam[2] + (Math.random() - .5) * .3, .22); if (st.brew <= 0) { st.brew = 0; served(); } }
    else { barista.work = 0; look(barista, dt, 5); barista.pose(0, dt); shift([B.at[0], B.at[2]], dt * 2); barista.root.rotation.y = angle(barista.root.rotation.y, inRoom(st.x, st.z) ? Math.atan2(st.x - B.at[0], st.z - B.at[2]) : B.ry, dt * 3); }
    sitters.forEach((p, i) => { look(p, dt); if (p.hold) p.sip = Math.max(0, Math.sin(t * .4 + i * 2.1)) ** 10; p.pose(0, dt); });
    /* 路人 */
    for (const p of walkers) {
      const q = p.root.position; let [tx, tz] = p.path[p.i]; if (Math.hypot(tx - q.x, tz - q.z) < .15) { if (p.i + p.dir < 0 || p.i + p.dir >= p.path.length) p.dir *= -1; p.i += p.dir; [tx, tz] = p.path[p.i]; }
      const a = Math.atan2(tx - q.x, tz - q.z), sx = Math.sin(a), sz = Math.cos(a), stop = Math.hypot(st.x - q.x - sx * .7, st.z - q.z - sz * .7) < .85, v = stop ? 0 : p.v; q.x += sx * v * dt; q.z += sz * v * dt; q.y += (groundY(q.x, q.z) - q.y) * Math.min(1, dt * 14);
      p.root.rotation.y = angle(p.root.rotation.y, a, Math.min(1, dt * 5)); p.vv = (p.vv ?? v) + (v - (p.vv ?? v)) * Math.min(1, dt * 7); look(p, dt, 2.6); p.pose(p.vv, dt);
    }
    /* 鸽子 */
    for (const p of pigeons) {
      const g = p.g; if (p.t <= 0 && Math.hypot(st.x - g.position.x, st.z - g.position.z) < 2.3) { p.t = 9; p.a = Math.atan2(g.position.x - st.x, g.position.z - st.z) + (Math.random() - .5); }
      if (p.t > 0) { p.t -= dt; const u = 9 - p.t, fly = p.t > 0; p.wings.forEach((w, i) => { w.visible = fly; w.rotation.z = (i ? 1 : -1) * Math.sin(t * 30 + p.ph) * .9; });
        if (u < 5) { g.position.y = Math.min(24, u * u * 1.6 + u); g.position.x += Math.sin(p.a) * dt * 3.2; g.position.z = Math.max(-4.6, Math.min(4.6, g.position.z + Math.cos(p.a) * dt * 2)); g.rotation.y = p.a; } else { const k = Math.min(1, dt * 1.3); g.position.x += (p.hx - g.position.x) * k; g.position.z += (p.hz - g.position.z) * k; g.position.y *= 1 - k; }
        if (!fly) { g.position.y = 0; } }
      else { g.rotation.x = Math.max(0, Math.sin(t * 5 + p.ph * 3)) * (Math.sin(t * .8 + p.ph) > 0 ? .45 : 0); g.rotation.y += Math.sin(t * .6 + p.ph) * dt * .5; }
    }
    for (const s of puffs) { const u = s.userData; u.t += dt; const k = u.t / 1.5; s.material.opacity = k < 1 ? (1 - k) * .55 : 0; s.position.y += dt * .22; s.scale.setScalar((u.k || .1) * (1 + k * 1.6)); }
    world.moveTram(t); world.indoor(inRoom(st.x, st.z));

    /* 触发点 */
    if (st.on) {
      if (st.step === 0 && P.arrive.at(st.x, st.z)) { st.step = 1; route(); say(...P.arrive.say, 10); }
      near = open ? null : spots.find(s => s.ok() && Math.hypot(st.x - s.x, st.z - s.z) < s.r) || null;
      act.hidden = !near; if (near) { const l = near.label(); if (act.textContent !== l) act.textContent = l; }
      if (noteT > 0 && (noteT -= dt) <= 0) note.hidden = true;
    }
    /* 镜头 */
    if (!st.on) { const c = P.introCam(calm ? 0 : t, calm ? 0 : Math.sin(t * .11)); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); return; }
    const wantD = Math.min(st.dist, inRoom(st.x, st.z) ? 3.4 : P.reach(st.x, st.z)), hy = R.y + (st.seated ? .95 : 1.12);
    T.set(st.x, hy, st.z); D.set(Math.sin(st.yaw) * Math.cos(st.pitch), Math.sin(st.pitch), Math.cos(st.yaw) * Math.cos(st.pitch));
    let d = .5; for (let k = 1; k <= 30; k++) { const q = .5 + (wantD - .5) * k / 30; if (blocked(T.x + D.x * q, T.y + D.y * q, T.z + D.z * q)) break; d = q; }
    st.cur += (d - st.cur) * Math.min(1, dt * (d < st.cur ? 22 : 3.5)); if (st.cur > d) st.cur = Math.max(d, st.cur - .6);
    me.root.visible = st.cur > .75; cam.position.copy(T).addScaledVector(D, st.cur); cam.lookAt(T.x, T.y + .08, T.z);
  }

  /* ---------- 画面循环，按帧率自动调清晰度 ---------- */
  // 清晰度上限 1.2 倍，再高显卡明显更累。省电：每秒 30 帧。没开省电时，站着不动 3 秒也会自动降到 30 帧
  const ecoB = $('eco'); let eco = false; try { eco = localStorage.getItem('eco') === '1'; } catch (e) {}
  const top = () => Math.min(devicePixelRatio || 1, 1.2), slow = () => eco || !st.on || (!keys.size && !drags.size && st.v < .05 && glide === null && !st.flow && st.t - st.input > 3);
  const ecoText = () => { ecoB.textContent = eco ? tx('省电 开', 'Eco on') : tx('省电 关', 'Eco off'); ecoB.setAttribute('aria-pressed', eco); };
  ecoB.onclick = () => { eco = !eco; try { localStorage.setItem('eco', eco ? '1' : '0'); } catch (e) {} ecoText(); ratio = top(); size(); cv.focus(); }; ecoText();
  let ratio = top(), W0 = 0, H0 = 0;
  const size = () => { const w = innerWidth, h = innerHeight; W0 = w; H0 = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 68 : 55;
    if (!st.on && w > 900) cam.setViewOffset(w, h, -w * .17, 0, w, h); else if (!st.on && w <= 600) cam.setViewOffset(w, h, 0, h * .24, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  addEventListener('resize', size); size(); setHour(st.hour); go.addEventListener('click', size);
  let live = true; const shadows = makeShadows(renderer, scene, world.sun, people), reshade = () => { if (shadowOld) { shadows.street(); shadowOld = false; } if (live) shadows.people(); };
  step(.016); reshade(); renderer.render(scene, cam);
  go.disabled = false; setGo(bi('开始散步', 'Start walking'));
  addEventListener('langchange', () => { setHour(st.hour); ecoText(); route(); if (noteNow) drawNote(); if (cardNow) drawCard(); if (st.on) cv.focus(); });
  const lod = () => { for (const p of people) p.lod(p.root.position.distanceTo(cam.position)); };
  let tick = 0;                                                      // 人影每两帧更新一次，机器吃力时关掉；楼影只在时间变化时更新
  const shade = () => { if (++tick % (live ? 2 : 6) === 0) reshade(); };
  const stopLive = () => { live = false; shadows.wipe(); };
  cv.addEventListener('webglcontextrestored', () => { shadowOld = true; });   // 显卡重置后影子图是空的，要重画
  const dbg = { st, step, setHour, me, THREE, cam, scene, renderer, world, size, lod, people, shadows, draw() { lod(); reshade(); renderer.render(scene, cam); }, stop: false }; window.lane = dbg;
  let last = performance.now(), acc = 0, n = 0, was = false;
  renderer.setAnimationLoop(now => {
    if (dbg.stop) return; const half = slow(); if (half !== was) { was = half; acc = n = 0; } if (half && now - last < 30) return;      // 跳过一半画面
    const raw = now - last, dt = Math.min(.05, raw / 1000), base = half ? 33.4 : 16.7; last = now; step(dt); lod(); shade(); renderer.render(scene, cam);
    if (raw < 200) { acc += raw; if (++n === 50) { const ms = acc / n, max = top(); let r = ratio; if (ms > base + 5.5 && live) stopLive(); else if (ms > base + 8.5) r = Math.max(.6, ratio * .82); else if (ms < base + 1 && ratio < max && st.t > 20) r = Math.min(max, ratio * 1.06); if (Math.abs(r - ratio) > .02 && !(ms < base + 1 && dbg.dropped > st.t - 40)) { if (r < ratio) dbg.dropped = st.t; ratio = r; size(); } acc = n = 0; } }
  });
}
if (window.THREE && window.fetch) requestAnimationFrame(() => setTimeout(start, 30)); else setGo(bi('3D 组件没有载入，请刷新重试', 'The 3D library did not load. Please refresh.'));
}
