# 设计笔记

## 目标

做一个覆盖墨尔本 CBD 各区域、串起知名精品咖啡店的可行走 3D 街景。目前完成第一站：Flinders Lane 的 Dukes。

## 已定的方向

- **时间**：默认早上 7:30，可以从清晨调到夜晚。太阳按南半球走：东升，正午在北，西落。
- **角色**：全部卡通，不做写实人物。试过写实版，有恐怖谷感，已放弃。
- **主角**：戴墨镜、穿橙绿跑鞋的菠萝，来自作者的头像。按 `art/pineapple-*.png` 四个角度的设定图量尺寸建模。
- **其他角色**：咖啡豆（咖啡师和路人）、牛油果、牛奶盒。身体还是第一版的临时造型，等设定图。
- **画风**：搪胶公仔质感，圆润、纯色、柔和高光，不描边。
- **技术**：网页 3D，不用 Blender。要能在 2019 年的 Intel 笔记本上流畅运行。

## 哪些有依据

| 内容 | 依据 |
|---|---|
| 1898 至 1900 年建成，花岗岩基座、砂岩柱、砖拱、弧形凸窗、女像柱、大檐口 | [Victorian Heritage Database](https://vhd-dr.heritage.vic.gov.au/places/750) |
| 墨尔本现存唯一由 John Sulman 设计的建筑 | [Ross House Association](https://rosshouse.org.au/?p=178) |
| 店内回收木墙、比利时旧地砖，约 60 平方米 | [InvestSMART](https://www.investsmart.com.au/investment-news/tradition-adds-to-a-modern-blend/38612) |
| 蓝绿地砖、浅色木凳 | [Time Out](https://www.timeout.com/melbourne/restaurants/dukes-coffee-roasters) |
| 绿色饰边 | [Concrete Playground](https://concreteplayground.com/melbourne/restaurants/dukes-coffee-roasters/amp) |

## 哪些是推测或虚构

- 推测：拱的数量（做了三个）、店内布局、家具位置、招牌样式。需要对照实地照片修改。
- 虚构：邻近店面、小巷、壁画。街道长度有压缩。

## 性能

- 人影每两帧更新一次；帧率低时先关掉人影，再降低清晰度。
- 角色的明暗预先算好存在模型里，运行时不用实时计算。

## 下一步

1. 重做咖啡豆、牛油果、牛奶盒，流程跟菠萝一样：先画四个角度的设定图，再按图建模。prompt 见 [character-prompts.md](character-prompts.md)。
2. 用实地照片校正 Dukes 门面和店内。
3. 细化车、植物、橱窗，让街景跟角色的卡通画风更统一。
4. 第二站：Little Bourke Street 的 Patricia。
5. 之后的候选：Exhibition Street 的 Vacation、Queen Victoria Market 的 Market Lane。
