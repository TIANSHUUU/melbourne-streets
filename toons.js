// toons.js：载入 toons.json 的卡通角色，加搪胶质感和弹性动作
'use strict';
const TMAT = ['body', 'body2', 'mark', 'limb', 'shoe', 'shoe2', 'lace', 'sole', 'tread', 'sock', 'leaf', 'leaf2', 'dark', 'white', 'lens', 'gloss', 'blush', 'tongue', 'extra', 'extra2', 'wire', 'pit', 'stem', 'cap', 'eye'];
const TPAR = [-1, 0, 1, 1, 1, 3, 4, 5, 6, 0, 0, 9, 10, 11, 12, 1];
class Toons {
  constructor(list) {
    const raw = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
    this.kinds = {};
    for (const m of list) {
      const p = raw(m.pos, Int16Array), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i] / 16000;
      this.kinds[m.name] = { n: m.n, joints: m.joints, colors: m.colors, base: m.base, spread: m.spread, mat: raw(m.mat, Uint8Array), ao: raw(m.ao, Uint8Array), tone: raw(m.tone, Uint8Array),
        attrs: { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(raw(m.nor, Int8Array), 3, true), aGloss: new THREE.BufferAttribute(raw(m.gloss, Uint8Array), 1, true), skinIndex: new THREE.BufferAttribute(raw(m.si, Uint8Array), 4), skinWeight: new THREE.BufferAttribute(raw(m.sw, Uint8Array), 4, true) },
        index: new THREE.BufferAttribute(raw(m.idx, Uint16Array), 1), far: new THREE.BufferAttribute(raw(m.far, Uint16Array), 1) };
    }
    // 搪胶公仔质感：柔和高光、边缘亮光，压亮度时保持色相，免得黄色被冲淡
    this.material = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: '#8a8a8a', toneMapped: false });
    this.material.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGloss;varying float vGloss;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss=aGloss;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGloss;').replace('#include <specularmap_fragment>', 'float specularStrength=vGloss;')
        .replace('#include <opaque_fragment>', 'float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);outgoingLight+=diffuseColor.rgb*ambientLightColor*rim*.12;float mx=max(max(outgoingLight.r,outgoingLight.g),max(outgoingLight.b,1e-4));outgoingLight*=(1.-exp(-mx*2.3))/mx;\n#include <opaque_fragment>');
    };
  }
  make(kind, colors, scale = 1.15) {
    const K = this.kinds[kind], g = new THREE.BufferGeometry(); for (const a in K.attrs) g.setAttribute(a, K.attrs[a]); g.setIndex(K.index);
    const C = { ...K.colors, ...colors }, pal = TMAT.map(n => new THREE.Color(C[n] || '#ffffff')), col = new Float32Array(K.n * 3);
    for (let i = 0; i < K.n; i++) {                                    // 暗处不只变黑，颜色也更浓
      const p = pal[K.mat[i]], a = K.ao[i] / 255, k = K.tone[i] / 128, e = 1 + (1 - a) * .75, q = (.5 + .5 * a) * k;
      col[i * 3] = p.r ** e * q; col[i * 3 + 1] = p.g ** e * q; col[i * 3 + 2] = p.b ** e * q;
    } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const gFar = new THREE.BufferGeometry(); for (const a in g.attributes) gFar.setAttribute(a, g.attributes[a]); gFar.setIndex(K.far);   // 远景版：同一批顶点，面更少
    const J = K.joints, bones = J.map(() => new THREE.Bone()); J.forEach((j, i) => { const q = TPAR[i], o = q < 0 ? [0, 0, 0] : J[q]; bones[i].position.set(j[0] - o[0], j[1] - o[1], j[2] - o[2]); if (q >= 0) bones[q].add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(g, this.material), root = new THREE.Group(), body = new THREE.Group();
    mesh.add(bones[0]); mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones); mesh.bind(sk); mesh.renderOrder = -2;      // 角色最先画，挡住的背景就不用算
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 1.15);   // 固定的范围球，镜头外的角色不画
    body.add(mesh); body.scale.setScalar(scale); root.add(body);
    const [hip, trunk, crown] = bones, R = i => [bones[i], bones[i + 1]], ua = R(3), fa = R(5), hd = R(7), th = R(9), kn = R(11), ft = R(13), eye = bones[15], hy = J[0][1], SP = K.spread || 0, UA = J[5][1] - J[3][1], FA = J[7][1] - J[5][1];
    return { root, body, mesh, far: gFar, bones, scale, ph: Math.random() * 6, t: Math.random() * 20, hold: false, sip: 0, sit: 0, gaze: 0, work: 0, turn: 0,
      lod(d) { const far = mesh.geometry === gFar; if (far ? d < 7.5 : d > 8.5) mesh.geometry = far ? g : gFar; },   // 离镜头 8 米左右换远景版，留一米缓冲免得来回跳
      pose(v, dt) {
        this.t += dt; const t = this.t, w = Math.min(1, v / 1.1), run = Math.max(0, Math.min(1, (v - 1.6) / 2.4)), A = (.38 + .34 * run) * w;
        if (v > .04) this.ph += dt * Math.min(16.5, Math.PI * v / (2 * .42 * scale * Math.sin(Math.max(.3, A)))); const ph = this.ph, s = Math.sin(ph), c = Math.cos(ph), hop = Math.abs(s), br = Math.sin(t * 2.1);
        const sq = w * (.035 + .035 * run) * Math.cos(ph * 2) * -1 + (1 - w) * .012 * br;                       // 压扁和拉长
        trunk.scale.set(1 - sq * .7, 1 + sq, 1 - sq * .7); trunk.rotation.set((.05 + .13 * run) * w, this.gaze * .55 + .13 * c * w, (.07 * s) * w + (1 - w) * .02 * Math.sin(t * 1.05));
        crown.rotation.set(-.05 * w - .13 * run + .07 * w * Math.cos(ph * 2 - .9) + (1 - w) * .02 * Math.sin(t * 2.1 - .8), 0, .06 * w * Math.sin(ph - .8) + (1 - w) * .02 * Math.sin(t * 1.05 - .8));
        const b = t % 3.7; eye.scale.y = b < .13 ? .12 : 1;
        if (this.sit) {
          hip.position.y = this.sit / scale + hy - K.base - .02; hip.rotation.set(0, 0, 0);
          for (const i of [0, 1]) { const g = i ? 1 : -1, k = Math.sin(t * 2.3 + i * Math.PI) * .22; th[i].rotation.set(-1.42, 0, g * .14); kn[i].rotation.set(1.12 + k, 0, 0); ft[i].rotation.set(.18 - k * .4, 0, 0); ua[i].rotation.set(-.38, 0, g * (.22 + SP)); fa[i].rotation.set(-.62, 0, -g * .5); }
        } else {
          hip.position.y = hy - .012 * w + (.03 + .055 * run) * hop * w; hip.rotation.set(0, .1 * c * w, 0);
          for (const i of [0, 1]) {
            const g = i ? 1 : -1, q = ph + i * Math.PI, f = Math.cos(q), lift = Math.max(0, -Math.sin(q)), r = -A * f - .28 * lift * w, k = (.1 + (1.05 + .5 * run) * lift) * w;
            th[i].rotation.set(r, 0, g * .02); kn[i].rotation.set(k, 0, 0); ft[i].rotation.set(Math.max(-.5, Math.min(.7, lift > .05 ? .3 * lift * w : -(r + k) - .3 * Math.max(0, f) ** 3 * w)), 0, 0);
            const a = -A * 1.05 * f; ua[i].rotation.set(-a * 1.1 + .1 * run, 0, g * (.2 + .1 * w + SP) + g * (1 - w) * .03 * br); fa[i].rotation.set(-.22 - .45 * w - 1.05 * run, 0, -g * (.1 + .35 * run)); hd[i].rotation.set(0, 0, 0);
          }
        }
        if (this.work) for (const i of [0, 1]) { const g = i ? 1 : -1; ua[i].rotation.set(-.85 + Math.sin(t * 9 + i * 2) * .16, 0, g * .05); fa[i].rotation.set(-.7 + Math.cos(t * 9 + i) * .16, 0, -g * .35); }
        if (this.hold) { const k = this.sip; const L = (a, b) => a + (b - a) * k; ua[0].rotation.set(L(-1.32, -1.42), 0, L(-.14, .1) - SP * .8); fa[0].rotation.set(L(-.09, -.26), 0, L(.21, .45)); fa[0].position.y = UA * L(1.35, 1.9); hd[0].position.y = FA * L(1.35, 1.9); hd[0].rotation.set(0, 0, 0); this.cup.rotation.x = 1.56 - k * .25; trunk.rotation.x -= k * .1; }
      },
      give(cup) { cup.position.set(.072, -.07, -.10); cup.rotation.x = 1.56; cup.scale.setScalar(1.55); hd[0].add(cup); this.hold = true; this.cup = cup; }
    };
  }
}
