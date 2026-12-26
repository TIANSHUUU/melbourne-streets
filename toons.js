// toons.js：载入 toons.json 的卡通角色，加描边、分层上色和弹性动作
'use strict';
const TMAT = ['body', 'body2', 'mark', 'limb', 'shoe', 'shoe2', 'lace', 'sole', 'tread', 'sock', 'leaf', 'leaf2', 'dark', 'white', 'lens', 'gloss', 'blush', 'tongue', 'extra', 'extra2', 'wire'];
const TPAR = [-1, 0, 1, 1, 1, 3, 4, 5, 6, 0, 0, 9, 10, 11, 12, 1];
class Toons {
  constructor(list) {
    const raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
    this.kinds = {};
    for (const m of list) {
      const p = raw(m.pos, Int16Array), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i] / 16000;
      this.kinds[m.name] = { n: m.n, joints: m.joints, colors: m.colors, mat: raw(m.mat, Uint8Array),
        attrs: { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(raw(m.nor, Int8Array), 3, true), aOut: new THREE.BufferAttribute(raw(m.out, Uint8Array), 1, true), skinIndex: new THREE.BufferAttribute(raw(m.si, Uint8Array), 4), skinWeight: new THREE.BufferAttribute(raw(m.sw, Uint8Array), 4, true) },
        index: new THREE.BufferAttribute(raw(m.idx, Uint16Array), 1) };
    }
    const g = new THREE.DataTexture(new Uint8Array([105, 105, 190, 255, 255].flatMap(v => [v, v, v, 255])), 5, 1); g.minFilter = g.magFilter = THREE.NearestFilter; g.needsUpdate = true;
    this.material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: g });
    // 描边：同一个网格沿法线胀开，只画背面
    this.line = new THREE.MeshBasicMaterial({ color: '#1d2440', side: THREE.BackSide });
    this.line.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aOut;').replace('#include <begin_vertex>', 'vec3 transformed=position+normalize(normal)*(aOut*.0125-(1.-aOut)*.004);'); };
  }
  make(kind, colors, scale = 1.15) {
    const K = this.kinds[kind], g = new THREE.BufferGeometry(); for (const a in K.attrs) g.setAttribute(a, K.attrs[a]); g.setIndex(K.index);
    const C = { ...K.colors, ...colors }, pal = TMAT.map(n => new THREE.Color(C[n] || '#ffffff')), col = new Float32Array(K.n * 3);
    for (let i = 0; i < K.n; i++) pal[K.mat[i]].toArray(col, i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const J = K.joints, bones = J.map(() => new THREE.Bone()); J.forEach((j, i) => { const q = TPAR[i], o = q < 0 ? [0, 0, 0] : J[q]; bones[i].position.set(j[0] - o[0], j[1] - o[1], j[2] - o[2]); if (q >= 0) bones[q].add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(g, this.material), ink = new THREE.SkinnedMesh(g, this.line), root = new THREE.Group(), body = new THREE.Group();
    mesh.add(bones[0]); mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); mesh.bind(sk); ink.bind(sk, mesh.bindMatrix); mesh.frustumCulled = ink.frustumCulled = false; mesh.castShadow = true;
    body.add(mesh, ink); body.scale.setScalar(scale); root.add(body);
    const [hip, trunk, crown] = bones, R = i => [bones[i], bones[i + 1]], ua = R(3), fa = R(5), hd = R(7), th = R(9), kn = R(11), ft = R(13), eye = bones[15], hy = J[0][1], pow = (x, n) => Math.sign(x) * Math.abs(x) ** n;
    return { root, body, mesh, ink, bones, scale, ph: Math.random() * 6, t: Math.random() * 20, hold: false, sip: 0, sit: 0, gaze: 0, work: 0, turn: 0,
      pose(v, dt) {
        this.t += dt; const t = this.t, w = Math.min(1, v / 1.1), run = Math.max(0, Math.min(1, (v - 1.6) / 2.4)), A = (.38 + .34 * run) * w;
        if (v > .04) this.ph += dt * Math.min(16.5, Math.PI * v / (2 * .42 * scale * Math.sin(Math.max(.3, A)))); const ph = this.ph, s = Math.sin(ph), c = Math.cos(ph), hop = Math.abs(s), br = Math.sin(t * 2.1);
        const sq = w * (.035 + .035 * run) * Math.cos(ph * 2) * -1 + (1 - w) * .012 * br;                       // 压扁和拉长
        trunk.scale.set(1 - sq * .7, 1 + sq, 1 - sq * .7); trunk.rotation.set((.05 + .13 * run) * w, this.gaze * .55 + .13 * c * w, (.07 * s) * w + (1 - w) * .02 * Math.sin(t * 1.05));
        crown.rotation.set(-.05 * w - .13 * run + .07 * w * Math.cos(ph * 2 - .9) + (1 - w) * .02 * Math.sin(t * 2.1 - .8), 0, .06 * w * Math.sin(ph - .8) + (1 - w) * .02 * Math.sin(t * 1.05 - .8));
        const b = t % 3.7; eye.scale.y = b < .13 ? .12 : 1;
        if (this.sit) {
          hip.position.y = this.sit / scale + .055; hip.rotation.set(0, 0, 0);
          for (const i of [0, 1]) { const g = i ? 1 : -1, k = Math.sin(t * 2.3 + i * Math.PI) * .22; th[i].rotation.set(-1.42, 0, g * .14); kn[i].rotation.set(1.12 + k, 0, 0); ft[i].rotation.set(.18 - k * .4, 0, 0); ua[i].rotation.set(-.38, 0, g * .22); fa[i].rotation.set(-.62, 0, -g * .5); }
        } else {
          hip.position.y = hy - .012 * w + (.03 + .055 * run) * hop * w; hip.rotation.set(0, .1 * c * w, 0);
          for (const i of [0, 1]) {
            const g = i ? 1 : -1, q = ph + i * Math.PI, f = Math.cos(q), lift = Math.max(0, -Math.sin(q)), r = -A * f - .28 * lift * w, k = (.1 + (1.05 + .5 * run) * lift) * w;
            th[i].rotation.set(r, 0, g * .02); kn[i].rotation.set(k, 0, 0); ft[i].rotation.set(Math.max(-.5, Math.min(.7, lift > .05 ? .3 * lift * w : -(r + k) - .3 * Math.max(0, f) ** 3 * w)), 0, 0);
            const a = -A * 1.05 * f; ua[i].rotation.set(-a * 1.1 + .1 * run, 0, g * (.2 + .1 * w) + g * (1 - w) * .03 * br); fa[i].rotation.set(-.22 - .45 * w - 1.05 * run, 0, -g * (.1 + .35 * run)); hd[i].rotation.set(0, 0, 0);
          }
        }
        if (this.work) for (const i of [0, 1]) { const g = i ? 1 : -1; ua[i].rotation.set(-.85 + Math.sin(t * 9 + i * 2) * .16, 0, g * .05); fa[i].rotation.set(-.7 + Math.cos(t * 9 + i) * .16, 0, -g * .35); }
        if (this.hold) { const k = this.sip; const L = (a, b) => a + (b - a) * k; ua[0].rotation.set(L(-.84, -1.32), 0, L(-.09, .1)); fa[0].rotation.set(L(-.69, -.4), 0, L(.32, .46)); fa[0].position.y = -.17 * (1 + k * .3); hd[0].position.y = -.18 * (1 + k * .22); hd[0].rotation.set(0, 0, 0); this.cup.rotation.x = 1.56 - k * .25; trunk.rotation.x -= k * .1; }
      },
      give(cup) { cup.position.set(.05, -.066, -.09); cup.rotation.x = 1.56; cup.scale.setScalar(1.35); hd[0].add(cup); this.hold = true; this.cup = cup; }
    };
  }
}
