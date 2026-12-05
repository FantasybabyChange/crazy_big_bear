# 风格圣经（唯一事实源）

更新：2026-12-03　参考作品：Terraria 的像素表面质感。
禁止：圆润可爱矢量风、渐变、软阴影、模糊、emoji、高饱和糖果色。

改任何美术/音频/UI 前先读本文件。新颜色必须先入下方 token 表再进代码。
代码色板收敛（palette.ts + CSS 变量）尚未做，目前 bearDraw.ts / scenes.ts / style.css 三处手工与本表对齐；Cocos 侧收敛在 `bear_cocos/assets/scripts/view/Ui.ts` 的 T token 表。

## 像素规格

- 角色精灵：16×16 字符图 + 调色板（`preview/bearDraw.ts` 的 SPRITES），`.` 为透明
- 整数倍放大：scale = max(1, round(2r/16))；战斗 r=20 → 48px；头像 56 → 48px、44 → 32px
- 关闭平滑：ctx.imageSmoothingEnabled=false；canvas CSS image-rendering: pixelated
- 场景网格：P=4，画布 420×320 → 105×80 格；地平线 GROUND_Y=16（64px），其下整片为战场地面
- 新精灵流程：写字符图 → 补调色板 → 跑 tests 的 sprites 组（校验 16 行×16 字符、字符都在调色板内）
- **Cocos 侧（已落地）**：`tools/export-sprites.mjs` 导出 12 张 16×16 PNG 到 `bear_cocos/assets/resources/sprites/`；meta 必须 `minfilter/magfilter: "nearest"` + `mipfilter: "none"`（**3.8.8 无 `POINT` 枚举键，写 `point` 会映射 undefined → 产物 texture base="NaN,NaN,..."**；运行时 `setFilters` 已兜底故不必然致精灵不可见，详见 PORTING 问题 9 因果更正）+ **`trimType:none`**（trimX/Y=0、width/height=raw、offset 0、vertices 重算）+ **`packable:false`**（防动态图集渗色）。默认 auto trim 会裁透明边导致尺寸/锚点漂移。运行时再 `setFilters(NEAREST,NEAREST)` 双保险。改精灵后重跑导出 + `npm run assets:cocos` + `npm run check:cocos`。

## 商店头像（微信小游戏 icon）

产物 `store/icon-144.png`，生成 `npm run icon [scale]`（`tools/export-icon.mjs`，复用 `export-sprites.mjs` 导出的 SPRITES 真源，不另画一份）。

- 规格：144×144、8bit RGBA PNG、1.0KB（微信要求 <2MB）。全出血方形，不做圆角（由平台裁）。
- 阵容：四只初始熊 chaos(brown) / mimi(panda) / chuan(sun) / huanhuan(spectacled)，2×2。左上主角、右上熊猫黑白对比、左下马来熊橙胸斑作暖色焦点、右下眼镜熊奶油眼镜斑。
- 色板全部复用现有 token，无新色：底 gold-hi `#F5C542` 平涂，描边与外框 ink `#1F150C`。**禁渐变/软阴影**（本文件第 4 行），故用 1 源像素硬描边（8 邻域膨胀剪原掩码）而非投影。
- 构图：sprite 16×16 外扩 1 源像素描边 → 18×18 盒，scale=4 → 72px 盒，2×2 恰好铺满 144（margin=(size−2×cell)/3=0），外框 3px。
- **scale 取舍已实测**：scale=3（48px 熊、12px 留白）在 432 放大图更清爽，但按真实显示尺寸 64/48 降采样对比后，scale=4 的四熊仍可辨且更醒目，scale=3 退化成「大片黄底+四个小点」。故定 scale=4，接受边缘紧凑。对比脚本 `dist/icon-compare.mjs`（dist 被 gitignore，需要时重写）。
- 改精灵后重跑 `npm run icon`；头像不入 bear_cocos/assets（避免占微信主包与 meta 负担）。

## 血汗工厂图素与 Boss 精灵规格（第五轮转向 + 第六轮主角/同伴细化；图素/主角分层/F10 Boss 已落地）

**图素 tileset**（`tools/export-tiles.mjs` 复用 `tools/png-meta.mjs` 的纯 Node PNG 编码器 + image meta 生成，输出 `assets/resources/tiles/`，`npm run tiles:cocos`）：
- 每图素 16×16 字符图 + 调色板，`.` 透明；渲染 scale 3.5 → 56px（F6 起）。**视口固定 22×11 格 = 1232×616**（布局 F6 轮起；F2 轮 26×13 = 1248×624，F 轮 26×14，原 22×15 = 1056×720）+ 顶部黑边 96px 双行 HUD，地图本体可大于视口（F10 已 31×23），靠摄像机跟随 + 视口剔除呈现。
- meta 同精灵规格：`nearest` + `trimType:none` + `packable:false`，加载 `tiles/${name}/spriteFrame` 子资产路径。
- 图素清单（**29 张，阶段 1 legend 已定稿**）：墙/地板/黄门/蓝门/红门/密码门/幻象墙/裂纹墙/楼梯下/楼梯上/荆棘/隐藏陷阱/重箱/开关/联动门/传送带×4向/泥沼/奶茶/大餐/浓咖啡/劳保护具/便当零食/黄门禁卡/蓝门禁卡/红门禁卡/装备。逐张 legend 字符与色值见下方 token 表。
- 新颜色先入下方「血汗工厂图素 token」表再进代码。

**Boss 精灵**（10 个全新，扩展 export-sprites 的 SPRITES 字符画表，`npm run sprites:cocos`）：
- 16×16 字符图 + 调色板，与现有 12 精灵同规格同管线；**校验在 check:cocos 第 6 组**（16 行×16 字符、字符在调色板内、PNG 实测 16×16、楼层 entity kind 有对应精灵）。
- 10 Boss：金牌主管/蜂后HR/加班狂魔/绩效荆棘王/需求沼泽怪/部门总监/卡纸打印机精/八卦茶水间长/无限会议狂/血汗工厂主。形象走职场讽刺荒诞混搭（领导特征 + 工厂元素）。**F10 金牌主管 `boss10` 已落地**（棕熊 + 碳粉黑西装 + 纸张白衬衫 + 打卡机红领带 + 金牌 gold-hi + 金肩章），其余 9 个阶段 4 逐一定。
- 杂兵复用现有 5 精灵（wolf/boar/bat/blackbear/wolfking）改职场名。

**主角与同伴精灵（第六轮）**：
- **主角熊**：独立化身，默认名「super bear」。**形象新增精灵 + 可自定义**（用户拍板，不复用 black/polar）：16×16 字符图 + 调色板，走 export-sprites 同一管线与 meta 规格（nearest + trimType none + packable false + /spriteFrame 子资产路径），过 check:cocos 第 6 组；scale 3 与图素对齐。**像素稿已落地（分层 18 张，见下条）**。形象方向：贴合「super bear」名号与血汗工厂逃生主题（荒诞混搭，可带工装/安全帽/工牌元素）。
- **主角形象自定义（分层合成，只主角）**：性别 2 × 毛色 8 × 发型 8 = 128 组合。
  - **性别（2）**：男（粗眉/无睫毛/轮廓方正）、女（睫毛 1-2px/可选腮红/轮廓略圆），靠眼部像素细节区分。
  - **毛色（8，全复用现有熊色板 token，不引入新颜色）**：棕 #8B5A2B(brown) / 黑 #2E2A28(black) / 白 #E8F0F2(polar) / 奶油 #F2EFE6(panda) / 深棕 #4A3222(sun) / 灰棕 #3B332C(sloth) / 眼镜棕 #4A3A2A(spectacled) / 金 #C9A227(gold，super bear 专属)。
  - **发型/头毛（8）**：平头 / 呆毛 / 短刺 / 中分 / 长发 / 丸子头 / 卷毛 / 莫西干。发型 overlay 主色 ink `#1F150C`，**高光用 office-partition 灰 `#8A8F94` 小面积点缀**（刺尖/丸子顶/呆毛尖）。原计划全宽 office-light 白边实测像头带、且发块与眉毛连成黑杠压住眼睛，已改：发块落在 row3（头顶），眉毛 row5、眼睛 row6 留出额头间隔。灰高光保证黑毛上发型仍可辨。
  - **分层资产（18 张 16×16 PNG，已落地 `assets/resources/sprites/hero/`，`npm run hero:cocos`）**：身体层（毛色 baked，8 张 `body-*`）+ 发型层（透明底 overlay，8 张 `hair-*`）+ 性别细节层（2 张 `gender-*`），运行时叠 3 个 Sprite 节点，**渲染顺序 body → hair → gender**（性别眉毛/睫毛/腮红最后画，不被长发遮住）。**Cocos Sprite.color 是 multiply tint，不能黑毛变白毛，故每毛色 baked 一张身体**，靠分层而非调色。包体 +~4KB。
  - 主角身体带工牌挂绳（gold-hi `#F5C542`）兑现血汗工厂逃生主题；脚/阴影用 wood-dark。
  - 四同伴**不可自定义**（固定角色形象）。
- **四同伴**：chaos→brown / 强熊→panda / 川宝→sun / 幻幻→spectacled（2026-12-05 换种，眼镜斑=聪明相），精灵已存在直接复用。**身高序（2026-12-05 用户定）：强熊最高，其余三熊差不多高**；幻幻眼镜斑是天然奶油毛斑非真眼镜。同伴**不上网格移动**，只在右面板同伴行与营救点 entities 显示。
- **小k/绿绿删除**：`spectacled`/`polar` 精灵释放（spectacled 已用于幻幻，polar 可作主角、留后续章节）。
- 技能图标（若需）：主角奋力一击 / chaos 背锅护盾 / 强熊 下午茶回血 / 川宝 需求三连 / 幻幻 精准甩锅，16×16 同管线，阶段 3 定稿。

### 血汗工厂图素 token（新颜色先入本表）

legend 字符列 = `core/floor.ts` 的 `TILE_CHARS`（阶段 1 已定稿，**29 字符互不重复 → 26 个 TileType**，传送带四向共用一个 type）。**门用 `1/2/3`、传送带用大写 `U/D/L/R`**，避免与道具 `d`(护具)/`l`(便当)/`r`(红卡) 撞字符。图素文件名 = token 去掉 `tile-` 前缀（传送带四向另出 `conveyor-u/d/l/r`，楼梯上下另出 `stairs-down/up`），共 29 张。

| token | legend | 值 | 用途 |
|---|---|---|---|
| tile-floor | `.` | #3A4A3E | 地板（biome 地面 field 色微调，逐层可覆写） |
| tile-wall | `#` | #2A1F12 | 墙（复用 wood-dark） |
| tile-door-y | `1` | #C9A227 | 黄门（复用 gold） |
| tile-door-b | `2` | #7FB3D5 | 蓝门（复用 blue） |
| tile-door-r | `3` | #EF5350 | 红门（复用 red） |
| tile-tech | `T` | #3A5A6B | 密码门（复用 office-screen） |
| tile-illusion | `I` | #2A1F12 | 幻象墙（**与墙同色**，揭示前不可辨；揭示后叠 office-paper 纸白提示可穿） |
| tile-crack | `C` | #3A2B1E | 裂纹墙（复用 wood 墙基 + ink 裂纹线，chaos 撞碎） |
| tile-gate | `G` | #8A8F94 | 联动门（复用 office-partition 金属闸，开关控制开闭） |
| tile-plate | `O` | #C0392B | 开关（复用 office-clock 打卡机红；触发后变 green #7DCE82） |
| tile-block | `P` | #E8E4D8 | 重箱（复用 office-paper 纸箱/文件箱 + wood 描边，强熊推） |
| tile-thorn | `^` | #7A6A7A | 荆棘（复用 thorns 地面 edge） |
| tile-trap | `X` | #2A2A2E | 隐藏陷阱（**未揭示与地板同色**；川宝揭示后显 office-toner 碳粉黑） |
| tile-conveyor | `U/D/L/R` | #4A4E52 | 传送带（复用 office-conveyor；四向各出一张，箭头用 office-light） |
| tile-swamp | `~` | #3E5A4A | 泥沼（复用 swamp 水色） |
| tile-coffee | `a` | #5A3A22 | 浓咖啡/功能饮料（攻+2，复用 office-coffee；图素叠 red 攻标记保可读） |
| tile-armor | `d` | #8A8F94 | 劳保护具/安全帽（防+2，复用 office-partition；图素叠 blue 防标记） |
| tile-lunch | `l` | #7DCE82 | 便当/零食（HP上限+50，复用 green） |
| tile-tea | `h` | #D2B48C | 奶茶/快乐水（HP+100，新 token 奶茶 tan） |
| tile-meal | `H` | #E8912A | 大餐/下午茶（HP+300，复用 sun 胸橙斑） |
| tile-card-y | `y` | #C9A227 | 黄门禁卡（复用 gold，与黄门同色表对应） |
| tile-card-b | `b` | #7FB3D5 | 蓝门禁卡（复用 blue） |
| tile-card-r | `r` | #EF5350 | 红门禁卡（复用 red） |
| tile-equip | `E` | #F2F5E8 | 装备拾取（复用 office-light） |
| tile-stairs | `>` `<` | #F5C542 | 楼梯下/上（复用 gold-hi，箭头方向区分） |

地板/墙基色逐层可按 biome 色板覆写（复用现有 10 biome 地面 edge/field），保持楼层氛围辨识。机关/道具/门用固定 token 保证全局可读一致。**第六轮宝石→职场续命补给**：原 tile-gem-atk/def/hp 由 tile-coffee/tile-armor/tile-lunch 取代，tile-potion 拆为 tile-tea/tile-meal，钥匙改门禁卡 tile-card-*。**阶段 1 补齐 6 个机关 token**（illusion/crack/gate/plate/block/trap），全部复用现有色值无新色；幻象墙与隐藏陷阱刻意与墙/地板同色，靠同伴被动揭示后才显形，这是「识破」被动的视觉兑现。

## UI 色板 token

| token | 值 | 用途 |
|---|---|---|
| bg-deep | #1B2A20 | body 背景 |
| bg-panel | #233629 | app 面板 |
| bg-card | #2E4034 | 卡片/行/弹窗 |
| bg-card-hi | #35493C | 选中卡片 |
| wood | #3A2B1E | 顶栏/对话框 |
| wood-btn | #4A3B28 | 普通按钮 |
| wood-dark | #2A1F12 | 按钮描边/硬阴影 |
| ink | #1F150C | 顶栏底边/画布外框 |
| line-card | #16241C | 卡片描边 |
| gold | #C9A227 | 主按钮/选中描边 |
| gold-hi | #F5C542 | 标题/金币/计数 |
| text | #E8D5A3 | 正文 |
| text-hi | #F2EFE6 | 名字/标题 |
| text-dim | #A8B8A0 | 次要文字 |
| green | #7DCE82 | 战力/治疗 |
| blue | #7FB3D5 | 护盾 |
| qi | #7FB3D5 | 气力条/技能可用（复用 blue，第六轮新增语义） |
| orange | #FF8C00 | 暴击飘字 |
| red | #EF5350 | 低血条 |
| blood | #8A0F0F | 血汗工厂副标题/血迹垂滴（暗血红，区别于 red 亮红；静态血迹轮新增） |

## 熊种类调色板（主色）

| 种类 | 主色 | 特征色 |
|---|---|---|
| brown 棕熊 | #8B5A2B | 口鼻 #C89B6A |
| panda 大熊猫 | #F2EFE6 | 黑斑 #20242A |
| polar 北极熊 | #E8F0F2 | 阴影 #B9CFD6 |
| black 亚洲黑熊 | #2E2A28 | 胸月牙 #F2EFE6 |
| sun 马来熊 | #4A3222 | 胸橙斑 #E8912A |
| sloth 懒熊 | #3B332C | 面罩 #D8C9A8 |
| spectacled 眼镜熊 | #4A3A2A | 眼圈 #D8B878 |

敌人：wolf #6B7B8C；boar #7D5A44；bat #5B4B6B + 眼 #E74C3C；blackbear #2E2A28 + 疤 #C0392B；wolfking #4A4E69 + 冠 #C9A227。

## 场景 biome 色板

| biome | 天空起→止 | 地面 edge/field |
|---|---|---|
| forest | #7EC8E3→#DFF3F7 | #6BAF7A / #4A8E5F |
| thicket | #6BB8D8→#D2ECF5 | #5A9E6F / #3E7D52 |
| river | #7EC8E3→#DFF3F7 | #6BAF7A / #5A8E6F（水 #4A90B8） |
| mist | #8A97A0→#BAC3C7 | #8A9784 / #6B7866 |
| outpost | #E8B48A→#FAEBC8 | #9A9A8A / #7A7A6A |
| swamp | #7A8C7A→#AABCA4 | #5A7D5A / #3E5A3E（水 #3E5A4A） |
| thorns | #B8A8C8→#DCD0E4 | #7A6A7A / #5A4A5A |
| cliff | #6A8CB8→#A6BCDC | #9AAAB8 / #7A8A98 |
| hive | 蜂巢墙 #C9A227/#6B4F10 | #D8B23A / #B8922A |
| golden | 蜂巢墙 #FFE9A8/#C9A227 | #F5D78A / #D8B54A |

## 办公室 token（第一章血汗工厂，阶段 5 启用）

荒诞混搭：保留现有 biome 自然色板作底，叠加办公室元素。新颜色先入本表再进 `Ui.ts` 的 T 表与 `Background.ts`。

| token | 值 | 用途 |
|---|---|---|
| office-partition | #8A8F94 | 工位隔板冷灰 |
| office-light | #F2F5E8 | 日光灯管冷白 |
| office-screen | #3A5A6B | 显示器暗蓝屏 |
| office-toner | #2A2A2E | 碳粉黑（打印机房迷雾） |
| office-paper | #E8E4D8 | 纸张/周报白 |
| office-conveyor | #4A4E52 | 传送带金属灰 |
| office-coffee | #5A3A22 | 咖啡褐（续命装备） |
| office-clock | #C0392B | 打卡机红（与 blackbear 疤同值） |

复用现有 token：工牌金 = gold #C9A227；屏幕光 = blue #7FB3D5；加班警示 = red #EF5350；键盘/机箱深底 = ink #1F150C。

**各 biome 叠加元素清单（阶段 5 实施依据）**

| biome | 自然底 | 叠加办公室元素 |
|---|---|---|
| forest 工位区 | 森林 | 成排工位隔板 + 显示器蓝光 + 日光灯管 |
| thicket 会议室迷宫 | 灌木 | 会议桌 + 白板 + 投影仪光束 |
| river 茶水间 | 溪谷 | 饮水机 + 咖啡机 + 水槽 |
| mist 打印机房 | 迷雾 | 打印机阵列 + 碳粉雾 + 纸堆 |
| outpost 主管办公室门口 | 哨卡 | 门禁打卡机 + 磨砂玻璃门 + 主管铭牌 |
| swamp 需求沼泽 | 沼泽 | 漂浮的需求单 + 变更便签 + 淹没的键盘 |
| thorns 绩效荆棘岭 | 荆棘 | 360 评估表荆棘 + KPI 刻度刺 |
| cliff 加班悬崖 | 悬崖 | 深夜工位灯海 + 窗外月亮 + 加班打卡钟 |
| hive 格子间矩阵 | 蜂巢 | 六边形格子间矩阵 + 传送带 |
| golden 顶层金色会议室 | 金色蜂巢 | 落地窗 + 长会议桌 + 老板椅 + 蜂蜜保险柜 |

## UI 规格

圆角 ≤6px（按钮 4、卡片 6）；硬阴影 0 3px 0 深色，按下 translateY(2px) 阴影减到 1px；描边 2-3px solid 深色；不用渐变与模糊。

Cocos 侧（已落地，`Ui.ts`）：无 CSS，硬阴影用**双层矩形错位**或 **Label 描边（outline）**替代；圆角用 Graphics roundRect 或直角+描边近似；按下反馈用 Button `Transition.SCALE`（target 必须设背景子节点，设自身会 touchCancel）。token 表 T 与本文件色板逐项对齐，新颜色先入本表再进 T。

血汗工厂侧（**布局 F2/F5/F6 轮已落地：顶黑边 96px 双行 HUD 色块分界 + 地图 22×11 CELL 56 + 动态摇杆**，推翻 UX 轮「左侧栏 224px + 满高地图」与 F 轮「单行黑边 + 浮层」，`TowerManager.buildRoot`，色值全复用 T **无新色**）：

- **布局**：root 1280×720 底色 `T.ink`。**地图 mapView 1232×616 @(0,MAP_Y=-48)**，`CELL=56`（16×16 源 scale 3.5，F6 放大），**22×11 格**；**顶黑边 topBar 1280×96 @(0,312)** **row2 纯黑 `T.ink`、row1 整行绿面板 `T.bgPanel`**（F5 色块区分双行，**无任何画线**；F3 曾全黑、F4 曾金横线，均废弃）（`TOP_H=96`，**双行各 48px**，HUD 全收进黑边，不占地图空间）。地图本体可大于视口（F10 31×23），摄像机整格吸附跟随；**小于视口的地图自动居中**（F11 教学层 21×11 = 1176×616，侧黑边 28px、上下贴满），偏移用 `spanX/spanY = min(gw|gh, VIEW_W|VIEW_H)`。
- **双行分工（bar 局部坐标，row1 y=+24 / row2 y=-24）**：**row1** = 楼层（左）+ 楼层目标（中偏左）+ 跳过/菜单图标（右簇）；**row2** = 角色块（左：名/Lv攻防/HP条/气力条）+ 门禁卡与同伴头像（右簇）。角色块与门禁卡/同伴**不再浮在地图上**（F10 大地图铺满视口时浮层会遮地图顶行）。**微信胶囊安全区**：原生胶囊（••• ◉）占屏幕右上，bar 局部 **x≥440（`CAPSULE_SAFE_X`）两行留空**，右簇全部 `CAPSULE_SAFE_X - offset` 定位（胶囊安全区轮）。
- **战争迷雾**：未探索格 `node.active=false`（纯黑，与视口外格视觉相同）；探索过**永久全亮**，无暗化三态。视野方形 Chebyshev，半径 `2 + floor(lv/5) + (川宝 detect ? 2 : 0)`。**教学层无迷雾，全图点亮**。
- **顶黑边 HUD（bar 局部坐标，row1 y=+24 / row2 y=-24）**：**row1** 楼层 15 bold goldHi 左对齐 w170 @x=-555；楼层目标 12 green 左对齐 **w190 @140**（胶囊安全区轮收窄左移）。**row2** 主角名 15 bold goldHi w160 @-540；属性行（Lv/攻/防）13 text w170 @-360；**HP 条 150×14 @-180 填充 `T.green`** + 数值 11 textHi 叠在条上；**气力条 110×10 @-30 填充 `T.blue`** + 数值 10 textHi 叠在条上；门禁卡 12 textDim w160 @120。条底 `T.ink`，填充 `anchorX=0` 从左向右增长，**不用 Graphics**。
- **同伴头像行** companionRow **140×40 顶黑边 row2 右簇 @(bar CAPSULE_SAFE_X-80=360,-24)**（胶囊安全区轮左移避胶囊，不透明，不再浮地图）：已收集同伴 **30px 头像间距 6** 居中（复用 species 精灵 chaos=brown/强熊=panda/川宝=sun/幻幻=spectacled）；**空时不显示任何内容**。
- **技能不常驻**：无技能竖排。撞怪（或点相邻怪）弹战斗预览卡，卡内**技能横排点选叠加**：按钮 **108×40 @y=68、间距 8、字号 12**，文案「名字 N气」；未选 face `T.woodBtn` + label `T.textHi`，**选中 face `T.goldHi` + label `T.ink`**；默认预选 `bestSkillCombo` 推荐组合，每次点选实时重算损失/回合/耗气与可胜判定（可胜 green / 不可胜 red）。
- **菜单/跳过收成图标**：menuBtn「≡」**40×40 @(bar CAPSULE_SAFE_X-30=410,+24)** 字号 22、skipBtn「跳」**40×40 @(bar CAPSULE_SAFE_X-78=362,+24)** 字号 16（仅 `floor.tutorial` 时 active），**顶黑边 row1 右簇、胶囊安全区左**（不再浮地图）。
- **动态摇杆（空心细描边环，不框死位置）**：**左半屏（mv-local x<0 ⟺ 设计 x<640）按下即在指尖浮现** base Graphics 圆 r70 **lineWidth 2 只描边 `T.textHi` 不填充** + knob Graphics 圆 r26 **lineWidth 2 描边 `T.textHi` + 微填充 `Color(textHi, alpha 40)`**（参考图空心细环风格，非实心圆盘），初始隐藏；**松手即 `active=false`（无淡出）**。按住自动连走（间隔 0.18s、死区 12px、半径 56px），按下本身不动须拖过死区。**透明度可调**：菜单 30/60/90% 三预设，存 `save.joystickOpacity`（**默认 0.9**，夹 0.1~1）。**右半屏忽略、无点按**（固定摇杆轮起去点按），桌面方向键 WASD 照旧；**去掉滑动与 D-pad**。**全部全局 input TOUCH_START/MOVE/END/CANCEL + 单触摸 ID 跟踪**（绕开节点传播/吞触摸）。
- **事件播报** msgLb **浮地图底行 @(0,-336)**，w1000，13 textHi wrap 左对齐 **outline 2 无底**，末 3 行；`showMsg` 置 opacity 255 → **delay 2s → 0.4s 淡出到 0**（`Tween.stopAllByTarget` 防叠加），不常驻遮挡视线。
- **技能/战斗特效（零新美术，全 tween+Graphics）**：MapView fx 层（world 子节点随摄像机）`floatText` 飘字 16 bold outline2 上升 36px 0.6s 淡出 / `burst` 命中环 Graphics r6→26 0.28s 淡出 / `lunge` 主角正弦前冲 ±12px 0.14s；TowerManager `banner` 屏幕空间横幅 26 bold outline3 **@(0,210)**（技能名/升级/营救/进层，落在地图上部而非黑边）。色值复用 `T.green/red/orange/goldHi/blue/textDim`，**无新色**。
- **标题界面**：全屏背景 `bg/title-bg`（**现 = 用户侧 AI 最终 key art `title-bg.png`**，960×540 **linear 374KB（160 色量化 PNG）**，v3.3 prompt 第五稿验收定稿：厚涂夜景哥特工厂，左下斗篷主角+四同伴抱团从雾中推进（强熊熊猫最高、chaos 棕熊/川宝马来熊/幻幻眼镜熊等高），右上马锁狗 Boss 双红灯笼+马头骑士守卫，中央工厂渐暗负空间，teal-shadow/orange-highlight 调色；`npm run bg:import -- <图.png|jpg>` 导入 **linear** 过滤、严格 16:9 ≥960×540 且 **≤400KB**、保留 uuid、删异格式旧文件，见 PROMPTS.md v3 模板/台账）。**回退**：`npm run bg:hd`（tools/export-title-hd.mjs）程序化 1280×720 HD（cel shading+剪影+轮辉光+左下雾带，色板复用 T 零新 hex）；`npm run bg:cocos` 160×90 像素占位 ×8 铺满（F7 工厂夜班：吊灯光锥/砖墙侧管道/蜜罐液位窗/传送带/地面反光/vignette）；两者均清异格式 title-bg。缺帧回退 `T.bgDeep`。swallow 触摸，**「快跑啊大熊」54 bold goldHi outline3 @210 + 副标题「血汗工厂」28 bold blood outline2 @160**（改名轮，原「疯狂大熊/逃离蜂蜜血汗工厂·网格探索解谜」废弃；静态血迹轮副标题改暗血红 blood，加大轮 20→28）；**居中像素主角预览已删除**（用户圈除，冷静像素脸破坏阴暗紧迫调性）；**静态血迹效果（零 tween）**：副标题字底 y=145 垂 4 条 blood 细滴（x=-34/-8/20/42，宽 2-3、长 7-16）+ 最长滴尖端 3×3 滴珠 + 2 颗 2×2 溅点，全 mkRect 静态节点名 'blood'；**火星特效以「仅火星层」回归**：14 颗 3×3 orange/goldHi 自底上升+淡入淡出 **`.union().repeatForever()`**（3.8.8 repeatForever 只重复最后一个动作，含 .call 的循环必须先 union，否则 Repeat(0 时长瞬时动作, MAX_SAFE_INTEGER) 单帧死循环卡死，见 TECH §10.30），titleFx/stopTitleFx 清理；**全屏 red 警报脉冲与标题呼吸保持移除**（卡死回退轮确认动画在动但按钮点不了、整层移除后用户确认不卡；全屏 alpha 脉冲为最大嫌疑，见 DECISIONS/TECH 回退记录）；按钮 280 宽（继续冒险/重新开始 或 开始游戏 + 玩法说明 + 声音开关）。**加载界面**：boot 先铺全屏 loading 遮罩（T.ink 底 + 「快跑啊大熊」40 bold goldHi outline3 @60 + 进度百分比 18 textDim @-10 + 320×8 进度条 bgPanel/goldHi @-50，anchorX=0），swallow 触摸；`track()` 计数全部 json/精灵/音频 settle 后 `hideLoading()` 再 `showTitle()`；加载失败保留遮罩改文案「资源加载失败，请重启小游戏」。**标题音乐**：`showTitle` 调 `audio.setScene('title', false)` 起 title loop（此前 setScene 仅局内 refresh 调用，标题页无声）。`playing` 标志门控 gameplay，UiKit roots 提到标题之上使说明弹窗可见。**构图中央渐暗雾面留负空间给标题/按钮**（安全区见 PROMPTS.md；用户验收图中央偏亮，负空间弱于模板，已接受）。
- **装备/背包/同伴/操作说明/形象/重开/返回主界面全走弹窗**，复用 `UiKit.detail`：菜单 **584** 高（标题 @225、**7 按钮** 260×46 自 y=170 步长 54：装备/背包/同伴/操作说明/声音开关/重开本档/**返回主界面**、摇杆透明度标签 @**-204** + 三预设 90×36 @y=**-244**）、战斗预览卡 **460** 高、操作说明 **9 行**（含动态摇杆/技能弹窗/教学层规则）、**同伴弹窗每行 44px 头像**。**返回主界面** = persist + playing=false + closeModal + showTitle（F8-a）。
- **弹窗门控移动**：`UiKit.modalActive`（`mask()` 置 true / `closeModal()` 置 false），`doMove` 开头 `modalActive || dialogueActive` 直接 return，防摇杆按住时弹窗每 0.18s 反复重建。

完整坐标表见 TECH §10.5，第二轮落地记录见 TECH §10.13，F11 教学层见 TECH §10.14，UX 反馈轮见 TECH §10.15，**布局 F 轮见 TECH §10.16**。

## 音频规格

芯片音乐，`core/music.ts` 程序生成 12 loops + `preview/audio.ts` WebAudio 播放（M1 已落地）：
- 10 biome loop（调式/速度/乐器见 DESIGN.md M1 映射表）：forest C96 triangle / thicket G100 装饰音 / river F92 流水垫 / mist Am80 稀疏长音 / outpost D多利亚104 军鼓 / swamp Em76 气泡垫 / thorns B弗里几亚108 不协和装饰 / cliff D88 风声垫 / hive E弗里几亚120 密集方波琶音 / golden C112 sine 钟琴高音
- boss loop：Am150 square 主 + 全鼓组；title loop：**A 小调 66 低沉 sine 长音 + wind 噪声垫 + 无鼓**（改名轮阴暗化，原 C80 大调 triangle 明亮主题废弃；低音区 A3–G4 稀疏旋律，逃亡紧迫氛围）
- 战斗变体 = 当前 biome loop 提速×1.3 + square 主音 + 鼓组升档（旋律不变）；boss 关直接 boss loop（bpm 保持 150）
- 鼓组四档 none/light/snare/full（sine 底鼓 + noise 踩镲/军鼓）；垫音 water/wind 噪声垫 + bubble 正弦气泡
- 总线 0.6 / 音乐 bus 0.22 / 音效 bus 0.5；静音存 save.muted，音乐/音效分离存 preview 独立键
- 音效表：hit/crit（noise+square 下滑）、heal（三连 sine 上行）、shield（双 triangle）、skill（square 上滑）、death（noise+sine 下滑）、win/lose（四音阶）、coin（双高音 square）、click

**Cocos/微信侧已落地 mp3**（原 wav/ogg 计划作废）：`tools/export-audio.mjs` 离线渲染 + lamejs 编码，32 clip 共 1493KB 入 `bear_cocos/assets/resources/audio/`，AudioSource 播放，规格不变。

- 12 calm loop（10 biome + boss + title）64kbps，命名 `forest.mp3` / `boss.mp3` / `title.mp3`
- 10 battle 变体 48kbps，命名 `forest_battle.mp3`（boss/title 无 battle 变体）
- 10 音效 64kbps，命名 `sfx_hit.mp3` / `sfx_crit.mp3` / `sfx_heal.mp3` / `sfx_shield.mp3` / `sfx_skill.mp3` / `sfx_death.mp3` / `sfx_win.mp3` / `sfx_lose.mp3` / `sfx_coin.mp3` / `sfx_click.mp3`
- 原 WAV 方案 5.5MB 超微信主包 4MB，故改 mp3。core/music 生成器保留为真源，改音乐后重跑 `npm run audio:cocos` + `npm run check:cocos`。

## 文案

不用 emoji；状态用文字（已完成/待验证）。

**第一章调性（2026-12-03 转向）**：职场讽刺黑色幽默，表面温馨底下荒诞。身份换成工种，吐槽点来自职场现实（背锅/需求三连/画饼/甩锅/删库跑路/PUA/福报）。

**主角与同伴性格（第六轮更新）**：主角「super bear」（默认名，可自定义 ≤8 字）是玩家化身，要逃出血汗工厂，性格待定稿（推荐：被 996 逼到临界点、算得清账才肯走的老实狠人；名号「super bear」与牛马处境形成荒诞反差）。四同伴是同事：chaos 血厚敦实、强熊 稳定老实、川宝 机智变化多（旧「暴躁」改）、幻幻 沉迷做梦技术好（旧「摸鱼老油条」改）。**小k/绿绿删除**。同伴性格绑定探索被动（chaos 硬闯/强熊 稳推/川宝 识破/幻幻 解码）与主动技能（背锅护盾/下午茶回血/需求三连/精准甩锅），见 DESIGN.md 4.2-4.3。

禁止：说教、真·丧、影射真实公司或人物。梗要落在处境上，不落在具体企业上。

剧情语气与台词真源见 data/story.json（阶段 1 重写，目标 10 关全覆盖、打破「旁白+四人各一句」格式）。
