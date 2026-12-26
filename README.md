# Melbourne Streets

一段可以走进去的墨尔本咖啡街景。你是一只戴墨镜的菠萝，早上七点半走在 Flinders Lane 上，进 Ross House 底层的 Dukes 点一杯咖啡，再去小巷里找个牛奶箱坐下。

**直接玩：** https://tianshuuu.github.io/melbourne-streets/

## 操作

| | 电脑 | 手机 |
|---|---|---|
| 行走 | WASD 或方向键，按住 Shift 快走 | 左半屏拖动 |
| 看四周 | 拖动鼠标，滚轮调远近 | 右半屏拖动 |
| 互动 | 靠近后按 E | 点按钮 |
| 调时间 | 右上角，或按 T | 右上角 |

## 文件

| 文件 | 内容 |
|---|---|
| `index.html` | 页面和界面 |
| `world.js` | 街道、建筑、咖啡馆、小巷，以及一天的光线（`DAYLIGHT` 表） |
| `toons.js` | 卡通角色的骨骼动作和材质 |
| `game.js` | 主角、路人、镜头、操作和互动 |
| `toons.json` | 角色模型数据，由脚本生成，不要手改 |
| `tools/toons.py` | 生成角色模型的脚本 |
| `tools/slim.py` | 角色减面和远景版，由 `toons.py` 调用 |
| `docs/design-notes.md` | 资料来源、设计决定和下一步 |
| `docs/character-prompts.md` | 画角色设定图用的 prompt |
| `docs/changelog.md` | 更新记录 |
| `art/` | 角色设定图 |

没有构建步骤，3D 部分用 [Three.js](https://threejs.org/) 0.160.0，从 CDN 载入。

## 本地运行

```bash
python3 -m http.server 8000
```

然后打开 http://localhost:8000 。直接双击 `index.html` 不行，浏览器会拦住 `toons.json`。

## 改角色

改颜色：在 `game.js` 里找“角色”那段，`person('avocado', { shoe: '#4f9fd8' })` 的第二个参数就是颜色。

改形状：编辑 `tools/toons.py`，然后重新生成：

```bash
pip install numpy scipy scikit-image fast-simplification trimesh embreex meshoptimizer
python3 tools/toons.py
```

## 说明

这是个人的风格化作品，与 Dukes Coffee Roasters、Ross House 没有关联。街道长度有压缩，邻近店面和小巷是虚构的。
