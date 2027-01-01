# Melbourne Streets

一个线上墨尔本 citywalk，界面有中文和英文。你是一只戴墨镜的菠萝，从地图上选一站，走进老建筑里的咖啡馆，点一杯，读读街区的历史，再找个位子坐下。

已开放四站：Flinders Lane 的 Dukes（`?stop=flinders`），Little William Street 的 Patricia 老店（`?stop=patricia`），Bourke Street 的 Pellegrini's 和 Florentino（`?stop=bourke`），Lonsdale Street 的 Patricia 二店（`?stop=lonsdale`）。

**直接玩：** https://tianshuuu.github.io/melbourne-streets/

## 操作

| | 电脑 | 手机 |
|---|---|---|
| 行走 | WASD 或方向键，按住 Shift 快走 | 左半屏拖动 |
| 看四周 | 拖动鼠标，滚轮调远近 | 右半屏拖动 |
| 互动 | 靠近后按 E | 点按钮 |
| 调时间 | 右上角，或按 T | 右上角 |
| 换语言 | 右上角的 English / 中文 | 右上角 |
| 省电 | 右上角，每秒 30 帧 | 右上角 |

## 文件

| 文件 | 内容 |
|---|---|
| `index.html` | 首页地图、界面、中英切换，按 `?stop=` 只载入选中的那一站 |
| `stage.js` | 每条街共用的工具：通用楼房、招牌、天空，以及一天的光线（`DAYLIGHT` 表） |
| `props.js` | 圆润的街具：车、植物、树、店铺橱窗和货品 |
| `stops/flinders.js` | 第一站：Ross House、Dukes 和小巷 |
| `stops/patricia.js` | 第二站：法院、Patricia 和壁画小巷 |
| `stops/bourke.js` | 第三站：Florentino、Pellegrini's 和 Crossley Street |
| `stops/lonsdale.js` | 第四站：旧 Black Eagle Hotel 里的 Patricia 二店、Madame Brussels Lane 和 17 Casselden Place |
| `toons.js` | 卡通角色的骨骼动作和材质 |
| `shadows.js` | 太阳的影子，楼影和人影分开画 |
| `game.js` | 主角、路人、镜头、操作和互动 |
| `toons.json` | 角色模型数据，由脚本生成，不要手改 |
| `tools/toons.py` | 生成角色模型的脚本 |
| `tools/slim.py` | 角色减面和远景版，由 `toons.py` 调用 |
| `docs/dev-notes.md` | 开发说明：代码结构、加一站的步骤、双语写法、调试和发布 |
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

改颜色：在 `game.js` 里找 `SKIN`，那里是各套配色；每站用哪些角色写在 `stops/*.js` 的 `sitters` 和 `walkers`。

改形状：编辑 `tools/toons.py`，然后重新生成：

```bash
pip install numpy scipy scikit-image fast-simplification trimesh embreex meshoptimizer
python3 tools/toons.py
```

## 说明

这是个人的风格化作品，与 Dukes Coffee Roasters、Patricia Coffee Brewers、Pellegrini's、Florentino、Ross House 和法院没有关联。街道长度和宽度有压缩，邻近店面是虚构的，壁画和墙上的旧招牌是另画的。
