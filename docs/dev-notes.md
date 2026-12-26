# 开发说明

## 页面怎么载入

1. `index.html` 没有 `?stop=` 时只显示地图，不载入任何 3D 文件。
2. 有 `?stop=patricia` 这样的参数时，依次载入 Three.js、`stage.js`、`stops/patricia.js`、`toons.js`、`game.js`，最后由 `game.js` 下载 `toons.json`。
3. 换站就是重新打开页面，上一条街的内存由浏览器清掉。

所有文件名后面都带 `?v=`，数字来自 `index.html` 里的 `V`。

| 文件 | 负责什么 |
|---|---|
| `stage.js` | `makeStage(scene)` 返回工具箱 `S`：`facade` 通用楼房、`sign` 招牌、`crate` 牛奶箱、`plant`、`car`、`solid` / `block` 碰撞等。最后调用 `S.finish({...})` 合并几何体并加上天空、灯光、电车 |
| `stops/*.js` | 写 `window.STOP = {...}`：这一站的文字、路线、角色位置，以及搭街景的 `build(S)` |
| `game.js` | 走路、镜头、点单、坐下、故事卡片、时间、省电。不写任何一站专有的内容 |
| `toons.js` | 角色骨骼动作、材质、远近两套面数的切换 |

坐标：1 单位等于 1 米，`-x` 西、`+x` 东、`+z` 南、`-z` 北。主街沿 `z=0`，建筑立面在 `z=±5.6`。角色朝向 `ry=0` 是面向 `+z`，`Math.PI / 2` 是面向 `+x`。

## 加一站

1. 复制 `stops/patricia.js`，改成新的文件名。
2. 填好下面的字段，再写 `build(S)`。
3. 在 `index.html` 的 `STOPS` 里加上文件名；把地图上对应的圆点和右边列表那一项，照 Patricia 的样子改成链接。
4. `V` 加 1，更新文档。

| 字段 | 内容 |
|---|---|
| `title` `intro` `small` `about` | 标题、开场白、开始页的小字、说明里“哪些是推测” |
| `route` | 三个任务，顺序固定：走到某处、点单、坐下 |
| `menu` | 三种咖啡：`[名字, 一句介绍]` |
| `home` `boundsX` | 起点位置和朝向；东西方向能走的范围 |
| `hello` `arrive` `ready` | 出发时、到达时、拿到咖啡时的提示。`arrive.at(x, z)` 判断是否到达 |
| `introCam` | 开始页的镜头：`[镜头 x, y, z, 看向 x, y, z]` |
| `groundY` `reach` `room` | 地面高度；镜头最远距离；店内范围和天花板高度 |
| `order` `seat` | 点单和坐下的位置、触发半径。`seat.yaw` 是坐下后的镜头方向，要避开墙和柱子 |
| `barista` `cups` | 咖啡师站位、做咖啡的位置、蒸汽位置；杯身颜色 |
| `sitters` `walkers` | 不走动的人，和沿折线来回走的人。加上主角和咖啡师，一站共 10 个 |
| `pigeons` | 鸽子聚集的中心点 |
| `sights` | 街区故事：位置、触发半径、标题、段落、来源链接 |

## 双语写法

- 页面里的固定文字：标签内写中文，`data-en` 写英文。`aria-label` 对应 `data-en-label`。带 `data-en` 的标签里只能放纯文字。
- js 里要存起来的文字：`bi('中文', 'English')`，显示时用 `tr()` 取当前语言。
- js 里马上要用的文字：`tx('中文', 'English')`。
- 切换语言会发出 `langchange` 事件，`game.js` 收到后重画提示、卡片和按钮。新加了会停留在屏幕上的文字，要在那里一起重画。
- 不需要翻译的（店名、街名）直接写字符串。

## 本地试跑和调试

```bash
python3 -m http.server 8000
```

打开 http://localhost:8000 。Claude Code 桌面版可以用 `.claude/launch.json` 直接启动预览。

页面载入后，控制台里有 `lane`：

| 写法 | 作用 |
|---|---|
| `lane.stop = true` | 停住自动循环，自己一帧一帧推进 |
| `lane.step(.03)` | 推进 0.03 秒 |
| `lane.draw()` | 画一帧 |
| `lane.st` | 当前状态，可以直接改 `x`、`z`、`yaw` 瞬移 |
| `lane.setHour(18.6)` | 改时间 |
| `lane.renderer.info.render.triangles` | 刚画的一帧有多少面 |

改完至少检查：两站都能从起点走到点单、坐下；中文和英文都没有漏翻；中途切换语言不丢进度；手机宽度（390）和平板宽度（768）没有重叠；控制台没有报错。

## 性能

- 每站的上限以 Patricia 为准，新站不要更重。`info.render.triangles` 默认只算画面，不算影子；要连影子一起算，先设 `lane.renderer.info.autoReset = false` 并 `info.reset()`，再让 `shadowMap.needsUpdate = true` 画一帧。

| | 画面 | 画面加影子 |
|---|---|---|
| 瘦身前（Dukes 门口） | 约 43 万面 | 约 84 万面 |
| Flinders Lane | 约 7 万到 13 万面 | 约 17 万到 27 万面 |
| Patricia | 约 9 万到 16 万面 | 约 24 万到 29 万面 |

- 现在每两帧会把整条街的影子重画一遍，这是最大的一块浪费。想再安静些，先试这里：楼的影子只在时间变化时更新，人的影子单独算，或者把人影更新频率再降低。
- 楼和街具都往 `W`（室外）、`I`（室内）、`L`（发光的窗和灯）里加，最后合并成三个网格。不要给小物件单独建网格。
- 真机感受：瘦身后风扇仍会响、会发热，但比之前轻。省电模式在真机上安静多少，还没有反馈。

## 角色

`tools/toons.py` 生成模型，结尾调用 `tools/slim.py` 减面，写出 `toons.json`。依赖和命令见 `README.md`。四个角色都是按 `art/` 里的四视图量尺寸做的，新角色也走这个流程：先写英文 prompt（见 `docs/character-prompts.md`），作者用 GPT Images 出正面、侧面、背面、四分之三四张图，再照图建模。

## 发布

推送到 `main`，GitHub Pages 一般一两分钟后更新。看到旧版本，多半是忘了给 `V` 加 1。

## 踩过的坑

- 全局有 `tx`、`bi`、`tr`、`lang`、`seed`、`rnd`、`pick`，别在外层重名。`rnd` 是固定种子，调整 `build` 里语句的顺序会改变窗户亮灯和颜色。
- 小巷里的镜头很容易被墙挡住。坐下的位置离墙 1.5 米左右比较好。
- `Lambert` 材质加上色调映射后，深色会更深。写颜色时要比想要的亮一些。
- 浏览器窗口在后台时会被降到每秒 1 帧，不能用来判断流畅度。
