# 设计笔记

## 目标

做一个覆盖墨尔本 CBD 各区域的线上 citywalk：走进老建筑里的咖啡馆和餐厅，顺便看懂街区历史。目前完成三站：Flinders Lane 的 Dukes、Little William Street 的 Patricia、Bourke Street 的 Pellegrini's 和 Florentino。

## 已定的方向

- **时间**：默认早上 7:30，可以从清晨调到夜晚。Bourke Street 站从 8:00 开始，因为 Pellegrini's 8 点开门。太阳按南半球走：东升，正午在北，西落。
- **角色**：全部卡通，不做写实人物。试过写实版，有恐怖谷感，已放弃。
- **主角**：戴墨镜、穿橙绿跑鞋的菠萝，来自作者的头像。按 `art/pineapple-*.png` 四个角度的设定图量尺寸建模。
- **其他角色**：咖啡豆（咖啡师和路人）、牛油果、牛奶盒，都按 `art/` 里四个角度的设定图量尺寸建模。路人靠换配色区分。
- **画风**：搪胶公仔质感，圆润、纯色、柔和高光，不描边。车、植物、店铺橱窗和雨棚也用同一种质感（作者看过前后对比图后选定）；楼房保持平整的色块，当背景。
- **历史科普**：不必只讲店铺所在的那栋楼，也可以讲同一街区里有代表性的一两栋建筑。每条都要附来源。
- **语言**：界面中英双语，街景里的招牌一律英文。英文版的历史卡片是自己写的，不照抄资料原文，来源链接指向英文原页。
- **技术**：网页 3D，不用 Blender。要能在 2019 年的 Intel 笔记本上流畅运行。

## 哪些有依据

### Patricia 站

| 内容 | 依据 |
|---|---|
| Patricia 外观：深灰墙、侧面砖墙、黑框窗、凸面镜、牛奶箱、绿色矮柱、树 | 作者提供的照片 |
| 壁画墙在店门正对面，上方是金属外墙 | 作者的照片和说明 |
| 白墙、黑白地砖、窗台上的花 | [Time Out](https://www.timeout.com/melbourne/restaurants/patricia) |
| 地砖拼字“STANDING ROOM ONLY”、sunshine 霓虹灯、Black / White / Filter 菜单 | [Medium 上的探店文章](https://medium.com/@patriciaaa620/patricia-coffee-brewers-1a14e0ca866b) |
| 最高法院：青石基座、砂岩外墙、两层、每边约 85 米、中央圆顶图书馆，1874 至 1884 年 | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/829) |
| 旧高等法院：红砖、青石门框、对称、平顶，1935 年加盖二楼 | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/782) |
| 旧高等法院的爬藤 | [Victoria Law Foundation](https://www.victorialawfoundation.org.au/news/the-old-high-court-a-colourful-character-at-90) |
| Law Courts Place 的旧称 | [eMelbourne](https://www.emelbourne.net.au/biogs/EM00845b.htm) |

### Bourke Street 站

| 内容 | 依据 |
|---|---|
| Pellegrini's 店内：宽 3.66 米、深约 9.4 米；吧台在 Crossley Street 一侧，前端斜切；固定凳子；西墙窄搁板；尽头镜子墙和挂钟；门在西侧，有一级台阶；转角柱 | [维州公共档案馆刊登的 1954 年施工图](https://prov.vic.gov.au/about-us/our-blog/pellegrinis-original-espresso-bar-building-plan) |
| 霓虹招牌、红色凳子、镜子墙、棋盘格地面 | [Broadsheet](https://www.broadsheet.com.au/melbourne/cbd/cafes/pellegrinis) |
| Pellegrini's 的历史 | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/64427)、[Wikipedia](https://en.wikipedia.org/wiki/Pellegrini%27s_Espresso_Bar) |
| Pellegrini's 早上 8 点开门，周日休息 | [What's On Melbourne](https://whatson.melbourne.vic.gov.au/eat-and-drink/pellegrinis-espresso-bar) |
| Florentino：1860 年的铺子、1900 年起卖酒、1918 年 Wynn、1928 年改名、楼上壁画 | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/702)、[Wikipedia](https://en.wikipedia.org/wiki/Grossi_Florentino) |
| 招牌只写 Florentino，不写 Grossi：2026 年 2 月换了经营者 | [Time Out](https://www.timeout.com/melbourne/news/one-of-melbournes-oldest-and-most-esteemed-restaurants-is-entering-a-new-era-022026) |
| Crossley Street 原名 Romeo Lane，1876 年改名 | [eMelbourne](https://www.emelbourne.net.au/biogs/EM01762b.htm) |
| Crossley's Building 和 Job Warehouse（2012 年关门） | [维州图书馆博客](https://blogs.slv.vic.gov.au/such-was-life/the-crossley-building-past-present-and-future) |
| 楼的位置、行道树、电车轨道 | OpenStreetMap |
| 各楼外观 | Wikimedia Commons 上的照片，只作参考，没有放进仓库 |

- Pellegrini's 换手的年份，档案馆写 1972，Wikipedia 和 Broadsheet 写 1974，所以卡片里不写年份。

### Dukes 站


| 内容 | 依据 |
|---|---|
| 1898 至 1900 年建成，花岗岩基座、砂岩柱、砖拱、弧形凸窗、女像柱、大檐口 | [Victorian Heritage Database](https://vhd-dr.heritage.vic.gov.au/places/750) |
| 墨尔本现存唯一由 John Sulman 设计的建筑 | [Ross House Association](https://rosshouse.org.au/?p=178) |
| 店内回收木墙、比利时旧地砖，约 60 平方米 | [InvestSMART](https://www.investsmart.com.au/investment-news/tradition-adds-to-a-modern-blend/38612) |
| 蓝绿地砖、浅色木凳 | [Time Out](https://www.timeout.com/melbourne/restaurants/dukes-coffee-roasters) |
| 绿色饰边 | [Concrete Playground](https://concreteplayground.com/melbourne/restaurants/dukes-coffee-roasters/amp) |

## 哪些是推测或虚构

- 推测：拱的数量（做了三个）、店内布局、家具位置、招牌样式。需要对照实地照片修改。
- Patricia 站推测：小巷朝向（按照片光线判断，店门朝东）、店内布局、招牌、霓虹灯位置、法院的开间数、从街上能看到圆顶、楼前的理发店（只有[个人回忆](https://danielbowen.com/?p=10831)）、后巷。
- Bourke Street 站推测：店内部分颜色、墙上的画、机器和酒瓶的样子、饮料名字；Crossley's Building 现在的用途没查到，画成空铺。店面比图纸宽约四成；街道收窄、缩短，也没有做坡度；镜子是画出来的，不会真的反光。
- 虚构：邻近店面和橱窗里的货品（按招牌摆）、街上的车、盆栽和行道树的位置、Flinders Lane 的小巷、Dukes 和 Patricia 两站的壁画。Patricia 对面真实的壁画是别人的作品，所以另画了一幅，只保留深蓝底和粉橙丝带的感觉。街道长度有压缩。

## 性能

- 清晰度上限 1.2 倍（作者选定，原来是 1.5 倍），省电模式也一样。省电模式每秒 30 帧；没开时，站着不动 3 秒也会降到 30 帧。
- 换站是重新打开页面，上一条街的内存由浏览器清掉；`toons.json` 有缓存，不会重复下载。
- 楼影只在时间变化时重画，人影每两帧更新一次；帧率低时先关掉人影，再降低清晰度。
- 角色有近景、远景两套面数，离镜头约 8 米切换，共用同一批顶点；镜头外的不画。减面的误差在 `tools/slim.py` 里调，五官比身体留得细。
- 街景约 6 万到 8 万面，重量主要在角色。先画近处的角色和街具、最后画天空，所以加了街具后反而更省。以后每站单独载入一条街，角色共用；每站总面数不超过瘦身前的约 43 万面。
- 角色的明暗预先算好存在模型里，运行时不用实时计算。

## 下一步

1. 用实地照片校正 Dukes 门面和店内。
2. 用实地照片校正 Patricia 店内。
3. 按下面的路线做下一站。Higher Ground 和 Patricia 二店查到仍在营业，但都没找到详细的店内资料，最好先有实地照片；The Tea Rooms 1892 是否还开着没有确认。

## 路线草案（由西往东）

资料是初步查到的，每站动工前要重新核对原文和营业状态。

| 站 | 讲什么 | 资料 |
|---|---|---|
| Higher Ground | 19 世纪发电站改成的餐厅 | [Wallpaper*](https://wallpaper.com/travel/australia/melbourne/restaurants/higher-ground) |
| Patricia 老店 | 法律区，已完成。店铺所在楼的年份没查到 | 见上 |
| The Tea Rooms 1892 | Block Arcade，原 Hopetoun Tea Rooms 的铺面 | [Wikipedia](https://en.wikipedia.org/wiki/Block_Arcade,_Melbourne) |
| Dukes | Ross House，已完成 | 见上 |
| Pellegrini's 和 Florentino | 意式咖啡和意大利餐馆进入墨尔本，同一条街两家，已完成 | 见上 |
| Patricia 二店 | 旧 Black Eagle Hotel 和 Little Lon | [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/places/154900) |

支线候选：Exhibition Street 的 Vacation、Queen Victoria Market 的 Market Lane。
