# 设计笔记

## 目标

做一个覆盖墨尔本 CBD 各区域的线上 citywalk：走进老建筑里的咖啡馆和餐厅，顺便看懂街区历史。目前完成第一站：Flinders Lane 的 Dukes。

## 已定的方向

- **时间**：默认早上 7:30，可以从清晨调到夜晚。太阳按南半球走：东升，正午在北，西落。
- **角色**：全部卡通，不做写实人物。试过写实版，有恐怖谷感，已放弃。
- **主角**：戴墨镜、穿橙绿跑鞋的菠萝，来自作者的头像。按 `art/pineapple-*.png` 四个角度的设定图量尺寸建模。
- **其他角色**：咖啡豆（咖啡师和路人）、牛油果、牛奶盒，都按 `art/` 里四个角度的设定图量尺寸建模。路人靠换配色区分。
- **画风**：搪胶公仔质感，圆润、纯色、柔和高光，不描边。
- **历史科普**：不必只讲店铺所在的那栋楼，也可以讲同一街区里有代表性的一两栋建筑。每条都要附来源。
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
- 角色有近景、远景两套面数，离镜头约 8 米切换，共用同一批顶点；镜头外的不画。减面的误差在 `tools/slim.py` 里调，五官比身体留得细。
- 街景只占约 4.7 万面，重量主要在角色。以后每站单独载入一条街，角色共用；每站总面数不超过瘦身前的约 43 万面。
- 角色的明暗预先算好存在模型里，运行时不用实时计算。

## 下一步

1. 用实地照片校正 Dukes 门面和店内。
2. 细化车、植物、橱窗，让街景跟角色的卡通画风更统一。
3. 按下面的路线做其他站，先做 Patricia 老店。
4. 首页改成 CBD 地图，点一站进一条街。

## 路线草案（由西往东）

资料是初步查到的，每站动工前要重新核对原文和营业状态。

| 站 | 讲什么 | 资料 |
|---|---|---|
| Higher Ground | 19 世纪发电站改成的餐厅 | [Wallpaper*](https://wallpaper.com/travel/australia/melbourne/restaurants/higher-ground) |
| Patricia 老店 | 法律区：最高法院、旧高等法院。店铺所在楼的年份没查到 | [eMelbourne](https://www.emelbourne.net.au/biogs/EM00845b.htm)、[旧高等法院](https://www.dcceew.gov.au/parks-heritage/heritage/places/national/high-court-former) |
| The Tea Rooms 1892 | Block Arcade，原 Hopetoun Tea Rooms 的铺面 | [Wikipedia](https://en.wikipedia.org/wiki/Block_Arcade,_Melbourne) |
| Dukes | Ross House，已完成 | 见上 |
| Pellegrini's 和 Cafe Florentino | 意式咖啡和意大利餐馆进入墨尔本，同一条街两家 | [Pellegrini's](https://vhd.heritagecouncil.vic.gov.au/places/64427)、[Florentino](https://vhd.heritagecouncil.vic.gov.au/places/702) |
| Patricia 二店 | 旧 Black Eagle Hotel 和 Little Lon | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/154900) |

支线候选：Exhibition Street 的 Vacation、Queen Victoria Market 的 Market Lane。
