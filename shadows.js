// shadows.js：太阳的影子，分两层画，省掉重复计算
// 成品 shown：先画楼、车、街具（只在时间变化时重画），再画上人影。
// 底图 still：只有楼、车、街具。人走开时，把人原来站的几小块从底图补回成品，其余部分不动。
'use strict';
function makeShadows(renderer, scene, sun, people) {
  const STREET = 1, PEOPLE = 2;                                       // 图层号，画影子时按它挑东西
  const shadow = sun.shadow, cam = shadow.camera, size = shadow.mapSize.x, split = renderer.capabilities.isWebGL2;   // 很旧的浏览器没有 WebGL2，只留楼影
  const target = () => new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const still = target(), shown = target();
  const depth = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.BackSide }), streetM = depth(), peopleM = depth();
  shadow.map = shown; cam.updateProjectionMatrix(); renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false;   // 影子全由这里画，不用 Three 自带的那一遍
  scene.traverse(o => {
    if (o.isLight) { o.layers.enable(STREET); o.layers.enable(PEOPLE); }   // 灯的数量每一遍都一样，Three 才不会反复重配材质
    else if (o.castShadow && !o.isSkinnedMesh) o.layers.enable(STREET);
  });
  for (const p of people) p.mesh.layers.enable(PEOPLE);

  const pass = (layer, material, to, clear) => {
    renderer.setClearColor('#fff', 1);                                // 影子图的空白处要是白色。显卡重置后 Three 会忘掉它，所以每次都设；画面本身被天空盖满，不受影响
    cam.layers.set(layer); scene.overrideMaterial = material; renderer.autoClear = clear; renderer.setRenderTarget(to);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null); renderer.autoClear = true; scene.overrideMaterial = null;
  };
  const copy = rects => {                                             // 底图 → 成品，只复制这几块
    const gl = renderer.getContext(); renderer.setRenderTarget(shown);
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.properties.get(still).__webglFramebuffer);
    for (const r of rects) gl.blitFramebuffer(...r, ...r, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null); renderer.setRenderTarget(null);
  };
  const V = new THREE.Vector3(), clamp = v => Math.max(0, Math.min(size, v)), kx = size / (cam.right - cam.left), ky = size / (cam.top - cam.bottom);
  const area = p => {                                                 // 一个人在影子图上占的方块，四周留一点余量
    V.copy(p.root.position); V.y += .8 * p.scale; V.project(cam); const x = (V.x + 1) / 2 * size, y = (V.y + 1) / 2 * size, r = 1.3 * p.scale;
    return [clamp(Math.floor(x - r * kx) - 1), clamp(Math.floor(y - r * ky) - 1), clamp(Math.ceil(x + r * kx) + 1), clamp(Math.ceil(y + r * ky) + 1)];
  };
  let dirty = [], stale = true;
  const wipe = () => {                                                // 擦掉人影。底图等到这时才画：时间一直在动时用不上它，省一遍
    if (!dirty.length) return; if (stale) { pass(STREET, streetM, still, true); stale = false; }
    copy(dirty); dirty = [];
  };
  return {
    still, shown, wipe,
    street() {                                                        // 太阳动了：重画楼影。之后要接着调 people()，不然人影会缺一帧
      sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); shadow.updateMatrices(sun);
      pass(STREET, streetM, shown, true); dirty = []; stale = true;
    },
    people() {                                                        // 人动了：补回旧位置，画上新位置。影子一格约 5 厘米，用远景版就够
      if (!split) return; wipe();
      const near = people.map(p => p.mesh.geometry); for (const p of people) p.mesh.geometry = p.far;
      pass(PEOPLE, peopleM, shown, false);
      people.forEach((p, i) => { p.mesh.geometry = near[i]; }); dirty = people.map(area).filter(r => r[2] > r[0] && r[3] > r[1]);
    }
  };
}
