# 给 Claude 的项目说明

可行走的墨尔本咖啡街景，纯静态网页，没有构建步骤。先读 `README.md` 和 `docs/design-notes.md`。

## 每次改动都要同步文档

- `docs/changelog.md`：加一条当天的记录。
- `docs/design-notes.md`：方向、资料来源、推测内容或下一步有变化时更新。
- `README.md`：操作方式或文件结构有变化时更新。

## 约定

- 文档和界面用中文，prompt 用英文。
- 角色只做卡通，不做写实人物。
- 默认时间是早上。
- 真实地点要有资料依据；猜的内容写进设计笔记的“推测”。
- 改了任何 js 或 `toons.json`，把 `index.html` 里的 `V` 加 1，不然访客会看到旧缓存。
- 每站一个 `stops/*.js`，共用的东西放 `stage.js`。新站要在 `index.html` 的 `STOPS` 里登记，并点亮地图。
- `art/shop-*` 里的实地照片只作参考，不要提交到公开仓库。
- `toons.json` 由 `tools/toons.py` 生成，不要手改。
- 要能在 2019 年的 Intel 笔记本上流畅运行。
