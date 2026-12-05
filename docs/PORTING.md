# Cocos 移植实施记录与构建指南

状态：代码移植已完成，静态验证全绿；**放置版体验版已成功发布（发布线闭环）；玩法第五轮转向网格探索（血汗工厂主题）+ 第六轮主角/同伴细化，血汗工厂版可玩前暂停微信上传**　更新：2026-12-04
目标：微信小游戏首发 → Web/H5 → Steam → 移动端。引擎 Cocos Creator 3.8.8 + TypeScript。
本文记录已落地的移植实现与剩余构建步骤；H5 现状代码参考见 TECH.md，范围见 GDD.md，决策见 DECISIONS.md，血汗工厂技术设计见 TECH.md §10。

> **血汗工厂转向影响（第五轮 + 第六轮主角/同伴细化 + 阶段 1 core + 阶段 2 美术/视图第一、二轮 + F11 教学层 + 试玩 UX 反馈轮 + 布局 F/F2 轮已落地）**：本文第 2-4 节描述的放置版渲染/战斗回放/主循环**已在血汗工厂版被替换**（MapView tileset 渲染 + MoveInput 移动输入 + TowerManager 移动探索循环已落地；**顶黑边 96px 双行 HUD + 地图 1232×616（22×11，CELL 56）+ 战争迷雾 + 摄像机整格吸附跟随 + 动态摇杆（默认隐藏、左半屏指尖浮现、拖拽连走、松手即藏、去点按、空心细描边环、透明度默认 0.9） + **微信胶囊安全区（顶黑边右簇左移，CAPSULE_SAFE_X=440 留空给原生胶囊 ••• ◉，见 TECH §10.24）** + 技能撞怪弹窗点选 + 同伴头像 + 标题界面（铺满 1280×720 用户 AI 最终 key art `title-bg.jpg`，bg:import 支持 PNG/JPEG，linear 217KB，见 TECH §10.27；**改名「快跑啊大熊/血汗工厂」+删像素预览+零新美术紧迫特效+title 音乐阴暗化**，见 TECH §10.28）+ 技能特效 + 6 弹窗**，F10 扩到 31×23；**F11 教学层 21×11 小地图居中、无迷雾、可跳过、收获不带入 F10**；旧 GameManager/BattleView/Background **已于 2026-12-04 物理删除**——方案 A 只删 Cocos 旧入口：6 文件（各含 meta）+ main.scene 摘除组件引用（21→20 objects），GameRoot 只剩 TowerManager；旧 core/data 与 preview 保留供冻结蓝本与 32 测试，见 TECH §10.21。**本文第 2-4 节与第 8 节为放置版移植/修复的历史记录，所述 GameManager/BattleView/Background 文件已不存在**）。构建链路、验证工具（check:cocos/audit:build/sync:cocos）、精灵/音频管线、微信发布流程全部复用。新增美术：10 Boss 精灵（**F10 `boss10` 已出，其余 9 待阶段 4**）+ tileset 图集（**29 图素已出，legend 阶段 1 定稿**）+ **主角形象自定义分层资产 18 张已出（身体 8/发型 8/性别 2，只主角，性别 2×毛色 8×发型 8=128 组合）**，包体预估见第 0 节。**tiled-map 模块已裁剪，网格地图用 tileset 精灵渲染（非 TiledMap）**。数据 companions.json/equips.json/hero.json + **floors/ 分层目录（P1 轮起：index.json manifest + f<id>.json 每层一个 FloorDef，原 floors.json 单数组已删）** **已落地并 sync 进 assets/resources/data**（**F11 教学层 + F10 31×23 已出**，F9–F1 待阶段 4；sync-cocos 与 check:cocos 的 walk 递归天然支持子目录，无需改工具）。

**本机已装 Cocos Creator 3.8.8**（引擎源码在 `C:\ProgramData\cocos\editors\Creator\3.8.8\resources\resources\3d\engine\cocos\`，可直接读来核实 API，见 DECISIONS 2026-12-03）。**微信开发者工具用户侧已装并已跑通放置版发布线**（见第 7-8 节）；ffmpeg 不在 PATH。血汗工厂版的微信端到端验收仍待在开发者工具里跑真实产物。已用「静态结构校验 + cc 类型桩真类型检查」作开发期门（见第 6 节），最终构建必须在用户的 Cocos 里跑。

## 0. 前提与准备（用户侧，未完成）

- 工具：Cocos Creator 3.8.8、微信开发者工具（稳定版）。Node 已有 v22.12.0。
- 账号：mp.weixin.qq.com 注册微信小游戏账号（个人主体），拿到 AppID。**当前工程根 `project.config.json` 的 `wxd1001b264cb4f3a2` 与构建 profiles 的 `wx6ac3f5090a6b99c5` 都是 Cocos 内置占位符，不是自己的 AppID，用它们无法上传体验版**（audit:build 会 FAIL）。微信测试号同样不能上传/生成体验版，只能开发者工具预览+真机调试。
- 资质：体验版免审核免资质，朋友扫码试玩；正式上线免费个人主体通常需软著 + 自审自查报告（以微信后台游戏类目要求为准）；含内购需企业主体 + 版号，本项目不做。
- 包体：主包 4MB / 分包总 30MB / 远程不限。当前 `bear_cocos/assets` 合计 **2021KB**（音频 1493KB + 精灵/图素 PNG + 标题背景 **title-bg.png 374KB** + 数据 + 代码，**PNG 量化入库轮**后 check:cocos 实测），裁剪引擎后主包可容纳（陈旧包壳实测 3400KB 含引擎 cc.js 1459KB + web-adapter 100KB，加 bg 后约 3775KB < 4096KB）。**血汗工厂版剩余预估增量**：其余 9 Boss 精灵（约 +2KB）+ data/floors/ 补齐 F9–F1（**单层 31×23 量级，9 层约 +40KB**；P1 分层后每层独立文件，加层不影响既有层）+ 形象面板/剧情接线代码（约 +15KB），合计约 +57KB，仍远低于 4MB。音频 12 loops 复用不增。29 图素 + 主角分层 18 张 + F10 Boss + MapView/MoveInput/TowerManager（含**顶黑边双行 HUD/动态摇杆/标题界面/同伴头像/技能特效**/迷雾/技能弹窗/6 弹窗）+ **F11 教学层（21×11，复用 bat 精灵零新美术）**已计入当前 2021KB。**标题高清化（已定稿入库，PNG 量化轮）**：标题背景 = 用户侧 AI 最终 key art `title-bg.png`（**960×540 linear 374KB，160 色 MEDIANCUT 量化**，v3.3 第五稿验收构图；用户另出 1280×720 无损 PNG 1461KB 超预算 → 降采样+量化入预算）；`npm run bg:import` 支持 PNG/JPEG、严格 16:9 **≥960×540 且 ≤400KB**、保留 uuid、删异格式旧文件；程序化 bg:hd / 160×90 像素 bg:cocos 仅回退。导入脚本实测包体并预警，check:cocos 第 5 组守 2MB 门、第 4/9 组允许 bg/title-bg 为 linear 高清（jpg/png 双格式）+ **bg ≤400KB 体积门**；audit:build 新增 **config.packs 合并文件完整性** + **3b 标题背景专项**（真机 `readFile:fail no such file import/**/<哈希>.json` 即 packs 缺件，须构建机干净重建）。
- **存档体积（explored 字段）**：`FloorState.explored: string[]` 存已点亮格 `"x,y"`。单层 31×23=713 格全探索约 **5.7KB**（每格约 8 字节含引号逗号），10 层全探索约 **60KB**；F11 教学层 231 格全点亮约 **1.8KB**，但**下行/跳过时 `resetProgress` 清 `floors={}`，教学层状态不持久累积**。合计仍远低于微信单 key 10MB 上限。存档版本 **v4**，不做迁移（血汗工厂档未发布，旧档直接弃）。

## 1. 总体策略（已执行）

- core/data 纯 TS+JSON **零改动**搬入；platform 仅新增 wx 适配器；preview 整体重写为 Cocos 组件（业务逻辑不沉进渲染层）。
- 渲染保留「程序生成像素」路线，但**改为离线导出 PNG**（而非运行时烘焙 Texture2D）：12 张 16×16 PNG 走 `resources.load`，nearest 过滤 + trimType none 保像素锐利。
- 场景背景用 **Graphics 矢量重绘**移植 `scenes.ts`（非 TiledMap、非动态纹理），10 biome + 环境动效在 `update(dt)` 里推进。
- UI **全代码驱动**（无 Prefab）：`Ui.ts` 提供节点工厂 + UiKit，`GameManager.ts` 在 `onLoad` 里搭建整棵 UI 树。
- 设计分辨率 1280×720 横屏，SHOW_ALL letterbox（`fitWidth:false, fitHeight:false`），与 H5 固定舞台同构图。
- core 单测（41 个）继续在 Cocos 外用 vitest 跑，逻辑迁移不丢测试。

## 2. 模块映射（实际落地）

| H5 现状 | Cocos 落地文件 | 状态 |
|---|---|---|
| core/*.ts（types/battle/growth/save/collection/rng/music/loader） | `assets/core/*`（8 文件，与根 core 逐字一致） | 已完成，零改动 |
| data/*.json | `assets/resources/data/{bears,enemies,stages,story}.json` | 已完成，`resources.load` JsonAsset |
| platform/storage.ts | `assets/scripts/platform/storage.ts`（StorageAdapter + LocalStorageAdapter + WxStorageAdapter + createStorage 自动检测） | 已完成 |
| preview/bearDraw.ts SPRITES | `tools/export-sprites.mjs` → `assets/resources/sprites/*.png`（12 张） | 已完成 |
| preview/scenes.ts drawScene | `assets/scripts/view/Background.ts`（Graphics，10 biome + 云/粒子 update） | 已完成 |
| preview/battleView.ts | `assets/scripts/view/BattleView.ts`（513 行，事件流回放 + 顿帧/震屏/溶解/fx/横幅） | 已完成 |
| preview/audio.ts | `assets/scripts/game/AudioMgr.ts`（32 clip，setScene/分离开关/总静音） | 已完成 |
| preview/ui.ts 各 export | `assets/scripts/view/Ui.ts`（T token 表 + 节点工厂 + UiKit：toast/modal/nameInput/detail/dialogue） | 已完成 |
| preview/main.ts | `assets/scripts/game/GameManager.ts`（约 640 行，boot/farm/challenge 全循环 + 四屏面板） | 已完成 |
| style.css | `Ui.ts` 的 T token 表（引 STYLE.md），Label 描边替代 CSS 硬阴影 | 已完成 |
| index.html | `assets/main.scene`（20 对象：SceneAsset/Scene/Canvas/Camera/GameRoot+GameManager/SceneGlobals） | 已完成 |
| 微信 API 类型 | `assets/scripts/wx.d.ts`（最小声明） | 已完成 |

### 工程结构

```
bear_cocos/
  assets/
    main.scene            唯一场景（构建时 Start Scene）
    core/                 8 个纯 TS，与根 core 一致，禁止 import cc/DOM
    resources/
      audio/              32 mp3（12 calm + 10 battle 变体 + 10 sfx）
      data/               4 JSON
      sprites/            12 PNG 16×16
    scripts/
      game/GameManager.ts 主控制器（uuid e1cec663-cf8e-4536-ba57-a016e28cd30f）
      game/AudioMgr.ts    音频
      view/Ui.ts          UI 工厂 + UiKit
      view/Background.ts  场景背景
      view/BattleView.ts  战斗回放
      platform/storage.ts 存储适配
      wx.d.ts             微信 API 最小声明
  settings/v2/packages/
    project.json          designResolution 1280×720 SHOW_ALL
    engine.json           模块裁剪
  tsconfig.json           target ES2019 / experimentalDecorators / skipLibCheck
```

### 场景装配（main.scene）

`SceneAsset → Scene → Canvas`（UITransform 1280×720 + `cc.Canvas` + `cc.Widget` alignFlags 45 / alignMode 2）→ 两个子节点：

- `Camera`：正交，`_orthoHeight` 360，`_clearFlags` 7，`_visibility` 1108344832（UI_2D），`_lpos.z` 1000。
- `GameRoot`：UITransform 1280×720 + GameManager 组件。所有 UI 由 GameManager 在 `onLoad` 里挂到 GameRoot 下。

`SceneGlobals` 下 8 个环境子对象用最小信息（如 `{"__type__":"cc.AmbientInfo"}`），靠类默认值填充。

### 布局坐标（1280×720，中心原点）

| 区块 | 尺寸 | 位置 |
|---|---|---|
| bgDeep | 1280×720 | (0,0) |
| topbar | 1280×48 | y=336；title x=-540 w200 LEFT / gold x=-300 w180 / stage x=-60 w400 / mute 120×36 x=560 / ink 2px y=-24 |
| battleFrame（ink 描边） | 944×620 | (-170,4) |
| battleView | 940×616 | (-170,4) |
| battleBar | 940×56 | (-170,-332)；chip 250×40 x=-330 双层描边=熊色 / status w260 x=-70 LEFT / speed 100×40 x=150 / challenge 250×40 x=330 primary |
| panel | 340×672 | (470,-24)；tabs 4×78×36 y=312, x=-126+i*84；ScrollView 340×616 @(0,-28) |

面板内容宽 324：head 324×32；map 行 324×64；roster 卡 324×108；upgrade 行 324×72；settings 行 324×52 + note 324×76 wrap。
弹窗：stage preview h=380、bear detail h=460（bear desc 最长 27 字、skill.desc 最长 23 字，高度足够）。

## 3. 关键技术点（已核实结论）

### 3.1 core 接入
`assets/core` 与根 `core` 逐字一致，**零改动**。GameManager 用 `../../core/*` 相对导入（不是 `../core/*`）。数据走 `resources.load('data/bears', JsonAsset)`，4 个 JSON `Promise.all` 后 `buildGameData`。core 禁止 import cc/DOM。

### 3.2 像素精灵：离线 PNG + nearest + trimType none
`tools/export-sprites.mjs` 把 SPRITES 的 map+palette 渲染成 16×16 PNG。`tools/setup-cocos-assets.mjs` 写 meta：

- meta 过滤模式写 **`nearest`**（`minfilter/magfilter: "nearest"`、`mipfilter: "none"`）。**3.8.8 `TextureFilter` 无 `POINT` 键，写 `point` 会映射 undefined → 产物 sampler NaN**（见问题 9；运行时 `setFilters` 已兜底，故不必然导致精灵不可见）。运行时再 `setFilters(NEAREST, NEAREST)` 双保险。
- **`trimType: none`**，`trimX/trimY = 0`，`width/height = rawWidth/rawHeight`，`offset 0`。默认 auto trim 会裁掉透明边导致精灵尺寸/锚点漂移。
- **`packable: false`**，防动态图集相邻像素渗色。
- `vertices` 重算：rawPosition ±8、uv `[0,16,16,16,0,0,16,0]`、nuv `[0,0,1,0,0,1,1,1]`、minPos/maxPos ±8。

整数倍放大沿用 H5 公式 `scale = max(1, round(2r/16))`。

**加载路径必须用子资产 `sprites/${name}/spriteFrame`**：png 主资产是 texture，SpriteFrame 是名为 `spriteFrame` 的子资产（subMeta id `f9941`）；meta 的 `redirect` 指向 `@6c48a`（texture）而非 `@f9941`，短路径 `sprites/${name}` 按 SpriteFrame 加载会失败。加载失败必须 console.error，禁止静默吞错（曾因此战斗单位全不显示）。

**`resources.meta` 必须 `userData.isBundle: true`**（bundleName `resources`），否则 resources 目录不是 bundle，`resources.load` 整体失败。Cocos 导入时会自动补写该字段。

### 3.3 场景：Graphics 矢量重绘（方案 a）
`Background.ts` 把 `drawScene` 的 Canvas2D 调用翻译成 `Graphics.rect + fill`。要点：

- `Graphics.rect(x,y,w,h)` 是 **+x/+y（y 向上）**，与 Canvas2D 的 y 向下相反，移植时逐处翻转。
- `fill()/stroke()` 只处理新路径并推进 offset，可 `clear()` 后连续换 `fillColor` 分批 `rect + fill`。
- 10 biome 分支 + AMBIENT 表 + 视差云/草浪/粒子在 `update(dt)` 里按 t 重绘。地平线 40%、动态网格 `P=clamp(round(h/90),4,12)` 保留。

### 3.4 战斗回放
`BattleView.ts` 消费 `BattleResult.events`，参数与 H5 一致：`TICK_MS=420`、`ATTACK_MS=520`；ally 槽 `(0.26,0.66)`、敌 2×2 `(0.66/0.84, 0.52/0.80)`；`radiusFor` ally 0.13H / wolfking 0.105H / blackbear 0.095H / 其余 0.085H；`u=H/360`；暴击 hitstop 90 + shake 5u、技能 hitstop 60 + shake 4u；事件播完 `900/speed` ms 回调；bat 远程弹道。

### 3.5 UI：全代码驱动
`Ui.ts` 导出 T（token 表）/hex/rgba/whiteFrame/mkNode/mkRect/mkLabel/mkButton/setBtnEnabled/clearNode/mkScroll/opacity + `UiKit`（toast/modal/nameInput/detail/dialogue）。

- **Button**：`Transition.SCALE` + `target` 必须设成背景子节点（设按钮自身时 zoomScale<1 会 touchCancel）。
- **Button CLICK 与父节点 TOUCH_END 会同时触发**（事件冒泡）→ 卡片点击与卡内按钮冲突。解法：模块级 `clickFrame` + 导出 `clickedThisFrame()`（比对 `director.getTotalFrames()`），`onBtn` 在 cb 前记录帧号，卡片 TOUCH_END 里 `if (clickedThisFrame()) return;`。
- **EditBox**：`_ensureBackgroundSprite` 会把背景 Sprite 设成 SLICED；设完 backgroundImage 后须手动改回 `Type.SIMPLE` + `SizeMode.CUSTOM` + color。
- **ScrollView**：`view` 由 `content.parent` 推导，只需设 `sv.content`。`mkScroll` 里 content `anchorY=1`。
- **Layout VERTICAL**：`TOP_TO_BOTTOM = 1`（不是 0）；`startPos=(verticalDirection - layoutAnchor.y)*baseHeight + sign*paddingY`；`fnPositionX` 在 `_isAlign=false`（默认）时返回 child.position.x 原值，即只管 Y、保留 X → 子节点 x=0 即水平居中；`ResizeMode.CONTAINER` 自动改 content.height。
- `renderPanel` 后 `scheduleOnce(()=>sv.scrollToTop(0),0)` 复位滚动。

### 3.6 音频：离线 mp3（不是 wav/ogg）
`tools/export-audio.mjs` 用 `export-music.mjs`（已改为可复用模块）离线渲染，`@breezystack/lamejs` 编码 mp3：

- 12 calm loop（10 biome + boss + title）64kbps
- 10 battle 变体 48kbps（boss/title 无 battle 变体）
- 10 sfx 64kbps（hit/crit/heal/shield/skill/death/win/lose/coin/click）
- 合计 **32 clip / 1493KB**。命名 `forest.mp3` / `forest_battle.mp3` / `sfx_hit.mp3`。

原 WAV 方案 5.5MB 超主包，故改 mp3。`AudioMgr` 用 AudioSource 播放，`setScene(biome,battle)` 切 loop，音乐/音效分离开关 + 总静音。首次触摸 `input.on(TOUCH_START, unlockAudio)` 解锁。

### 3.7 存储 / 输入 / wx 适配
- `createStorage()` 自动检测微信环境；`WxStorageAdapter` 经 `(globalThis as any).wx` 安全访问（不依赖全局类型声明），get→`getStorageSync`（缺失返回 `''` 要转 null），set→`setStorageSync`。SAVE_KEY/settings 键不变，H5 与 wx 存档不互通（平台隔离，属预期）。
- **wx 能力探测必须用 `typeof wx.setStorageSync === 'function'`**，裸真值判断触发 TS2774（"This condition will always return true since this function is always defined"）。
- `game.on(Game.EVENT_HIDE, persist)` 替代 H5 的 beforeunload/visibilitychange。
- 无社交无登录无后端，不需要开放数据域。

### 3.8 设计分辨率与横屏（重要更正）
**`cc.Canvas` 没有 `_designResolution` 属性**（已核实 v3.8.8 `cocos/2d/framework/canvas.ts`：只有 `_cameraComponent` / `_alignCanvasWithScreen`）。设计分辨率来自**工程设置** `settings/v2/packages/project.json` → `general.designResolution {width,height,fitWidth,fitHeight}`，运行时由 `view.getDesignResolutionSize()` 提供。

- `fitWidth:false, fitHeight:false` → SHOW_ALL letterbox。
- `Canvas._alignCanvasWithScreen=true` 把 Canvas 节点 contentSize 设为 `view.getVisibleSize()`（SHOW_ALL 下 = 1280×720），orthoHeight 自动 = 360。
- wx `game.json` `deviceOrientation=landscape`（构建面板 orientation=Landscape 写入）。

**横屏与适配的两个独立开关（2026-12-03 核实）**：
- **横竖屏**由构建面板 wechatgame 的 `orientation` 决定，落盘 `profiles/v2/packages/wechatgame.json` → `builder.options.wechatgame.orientation`，构建时写进产物 `build/wechatgame/game.json` 的 `deviceOrientation`。微信小游戏靠 `game.json` 定横竖屏，`portrait` 会让开发者工具强制竖屏、横屏内容被裁。本作必须 `landscape`。
- **适配策略**由产物 `src/settings.json` → `screen.designResolution.policy` 决定，引擎 `cocos/ui/view.ts` 直接当 `ResolutionPolicy` 用：`0=EXACT_FIT 1=NO_BORDER 2=SHOW_ALL 3=FIXED_HEIGHT 4=FIXED_WIDTH`。本作 UI 是写死的 1280×720 布局，**必须 SHOW_ALL(2) 留黑边**；NO_BORDER(1) 取 max 缩放，在非 16:9 横屏手机上会裁掉顶栏/侧栏。
- **验证门**：重建后读 `build/wechatgame/game.json` 应 `landscape`。**policy 不要指望产物=2**：wechatgame builder 恒出 `policy:1`(NO_BORDER)，project.json 双 false 也无效，构建面板无适配旋钮。故在活动入口 `TowerManager` 的 `onLoad` 里运行时强制 `view.setDesignResolutionSize(1280,720,ResolutionPolicy.SHOW_ALL)`（发 design-resolution-changed，Canvas 自动重对齐 letterbox；旧 GameManager 已物理删除，见 TECH §10.21）；**该调用必须位于 `if (!this.enabled) return;` 守卫之后**（防御性：3.8.8 onLoad 不受 _enabled 门控，任何禁用组件仍须自守卫，见 TECH §10.20）。真机/预览应见完整 UI + 黑边。

### 3.9 引擎模块裁剪
`engine.json` 关闭：rich-text / physics-2d / physics-2d-box2d / profiler / particle-2d / video / webview / tiled-map / spine / spine-3.8 / dragon-bones（同时修掉了 physics-2d 与 box2d 的矛盾配置）。

`includeModules` **不是 engine.json 的真实字段**（真实结构只有 `modules.configs.defaultConfig.cache` + `modules.globalConfigKey`），Cocos 重序列化时会丢弃。裁剪以 `cache[m]._value` 为准。

### 3.10 定时器
H5 的 `setTimeout` 全部改为 Cocos 机制：挂机间隔用 `update(dt)` 里的 `farmDelay` 倒计时；一次性延迟用 `scheduleOnce`。

### 3.11 uuid 压缩算法（写 .scene 必需）
已用官方 `decode-uuid.ts` 源码 + doc 示例验证。`compressUuid(uuid, min)` 的 **reserved = min ? 2 : 5**：

1. 去横线得 32 hex；2. 保留前 `reserved` 个 hex；3. 剩余 hex 每 3 个一组（12bit V）；4. 每组输出 `BASE64[V>>6] + BASE64[V&63]`。
`BASE64 = ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`

- **编辑器 scene/prefab 文件用 reserved=5 → 23 字符**；**构建产物用 reserved=2（minified）→ 22 字符**。引擎 `decodeUuid` 只处理 length===22（构建产物用 22），其余原样返回。
- 官方 doc 示例 `fc991dd7-0033-4b80-9d41-c8a86a702e59` → `fcmR3XADNLgJ1ByKhqcC5Z` 是 **minified 变体**，不是通用规则（当初误当通用规则导致场景 class id 写错）。
- 本工程：GameManager `e1cec663-cf8e-4536-ba57-a016e28cd30f` → 编辑器形式 **`e1cecZjz45FNrpXoBbijNMP`**（23 字符，Cocos 重序列化后 main.scene 实际所写）；minified 形式 `e1zsZjz45FNrpXoBbijNMP`（22 字符）。check:cocos 两种形式都接受。
- scene uuid `cc36f3da-8af3-4141-8fdb-81a360a7cc64`，meta ver 1.1.50 importer scene。

## 4. 分阶段检查清单

### 阶段 0 准备
- [ ] 装 Cocos Creator 3.8.8 + 微信开发者工具（**用户侧，未完成**）
- [ ] 注册微信小游戏账号，记录 AppID（**用户侧**）
- [ ] 确认免费个人主体上线资质（软著/自审报告）办理路径（**用户侧**）
- [x] Cocos 2D 工程 `bear_cocos/`，core/data/platform 搬入并零改动

### 阶段 1 工程骨架
- [x] 设计分辨率 1280×720 SHOW_ALL（project.json），main.scene 节点树
- [x] core 单测在工程外仍跑通（vitest 41/41）
- [x] GameManager：boot/存档读取/reconcileUnlocks
- [ ] 验收：空场景横屏跑起来，存档读写正常（**需 Cocos 运行**）

### 阶段 2 渲染
- [x] 12 张精灵 PNG（nearest + trimType none + packable false），过 sprites 校验
- [x] flash 白变体 + dissolve 溶解
- [x] Background：10 biome 程序场景 + 环境动效
- [x] BattleView：事件流回放 + 槽位 + 血条 + 攻击曲线 + 顿帧/震屏/fx/横幅
- [ ] 验收：单熊 1vN 完整回放，观感对齐 H5 截图（**需 Cocos 运行**）

### 阶段 3 UI
- [x] Modal/toast/Dialogue/改名 EditBox
- [x] 地图屏（节点路径 + 预览弹窗）
- [x] 图鉴屏（6 卡 + 剪影 + 熊详情 + 设为出战 + 购买）
- [x] 升级屏 / 设置屏（音乐/音效/总静音/速度）
- [x] 右面板标签导航 + 内滚动，切标签战斗不停
- [ ] 验收：四屏交互全通，对齐 H5 冒烟 17 检查项（**需 Cocos 运行**）

### 阶段 4 音频
- [x] `tools/export-audio.mjs` 离线渲染 32 clip → mp3（1493KB）
- [x] AudioMgr：AudioSource + setScene(biome,battle) + 分离开关/总静音
- [ ] 验收：挂机 biome calm、挑战 battle 变体、boss 关 boss loop、boot title 均正确（**需真机听感**）

### 阶段 5 平台适配
- [x] WxStorageAdapter（`''` → null 守卫，typeof 探测）
- [x] 输入事件迁移 + 首次触摸解锁音频
- [x] `Game.EVENT_HIDE` 存档
- [ ] 横屏安全区适配（**需真机核对刘海/圆角**）
- [ ] 验收：微信开发者工具真机预览（**用户侧**）

### 阶段 6 主循环接线
- [x] startFarm（`update(dt)` farmDelay 倒计时）/ challenge（pre/post 剧情 + 解锁 + 首通×3）
- [x] 离线收益弹窗 / 速度切换 / 出战切换 / 升级 / 购买 / 改名 / 静音
- [ ] 验收：完整核心循环跑通（**需 Cocos 运行**）

### 阶段 7 构建与微信调试（用户侧，进行中）

- [x] Cocos Creator 3.8.8 本机已装
- [x] 用户已申请到微信小游戏 AppID（值未记录到文档，audit:build 只校验非占位符）
- [ ] 安装微信开发者工具（**critical path，尚未安装**）
- [ ] Cocos 构建 wechatgame（自己的 AppID / orientation=landscapeRight / outputName=wechatgame）
- [ ] `npm run audit:build` 全绿（预期 0 FAIL + 12 WARN）
- [ ] 微信开发者工具打开 `bear_cocos/build/wechatgame`，预览扫码
- [ ] 真机测试（iOS/Android 横屏、性能、包体）
- [ ] 主包 < 4MB 校验
- [ ] 验收：真机流畅运行，无报错

构建操作详解（Cocos 3.8 官方流程，源 docs.cocos.com/creator/3.8/manual/zh/editor/publish/publish-wechatgame.html）：
1. 环境配置：下载安装微信开发者工具；Cocos 菜单 File → 偏好设置 → 外部程序，设微信开发者工具安装路径；登录 mp.weixin.qq.com 拿小游戏 AppID。**首次需手动打开一次微信开发者工具**，否则 Cocos 点「运行」报 `Please ensure that the IDE has been properly installed`。
2. Cocos 打开 `bear_cocos/` 工程（首次会生成 `temp/`、`library/` 与 cc 类型声明）。
3. 菜单 项目 → 构建发布，发布平台选「微信小游戏」。
4. **确认 Start Scene = `assets/main.scene`**（工程只有一个场景，构建面板通常自动选中；startScene 的持久化位置未查证，务必目视确认）。
5. 构建选项：AppID **必须填自己注册的小游戏 AppID**（写入 build 产物的 project.config.json；`wxd1001b264cb4f3a2` / `wx6ac3f5090a6b99c5` 是 Cocos 内置占位符，用它们上传会失败）；设备方向 orientation=**Landscape**（写入 game.json，编辑器实设 landscapeRight）；outputName 建议统一 `wechatgame`；主包即可（assets 1604KB），无需资源服务器/分包；引擎模块已在 engine.json 裁剪，构建面板里核对一致。
6. 点「构建」→ 发布路径 `bear_cocos/build/wechatgame`（含 game.json + project.config.json + game.js）。
7. 点构建任务右下角「运行」→ 自动唤起微信开发者工具。
8. 微信开发者工具内：预览（二维码手机扫码真机试玩）；上传（填版本号）。
9. mp.weixin.qq.com 后台 → 版本管理 → 设体验版（免审核）；正式上线提交审核（游戏类目软著+自审报告）。

**注意：仓库根目录的 `project.config.json` 没有 game.js，不能直接用微信开发者工具打开运行。真正的微信包是 Cocos 构建出的 `bear_cocos/build/wechatgame`。**

#### AppID 必须走 GUI 改（已核实的坑）

`bear_cocos/profiles/v2/packages/wechatgame.json` 里有**两处** appid：`builder.options.wechatgame.appid` 与 `builder.taskOptionsMap.<taskId>.appid`（按构建任务缓存）。外部只改 `options` 会被任务缓存覆盖，且 profiles 由编辑器托管、外部改动可能被回写。**必须在构建面板 GUI 填 AppID 后重新构建。**

`builder.common.outputName` 当前已是 `wechatgame`；旧 `build/wechatgame` 目录已删除，故下次构建产出干净的 `build/wechatgame`，不再带 `-001` 后缀。磁盘上遗留的 `build/wechatgame-001` 是占位 appid 旧包，**不能直接上传**。

#### 微信开发者工具安装（尚未安装）

官方下载页 `https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html` → 稳定版 Stable → Windows 64 → 安装后**用管理员微信登录**（不是测试号）。

本机核实：`C:\Program Files (x86)\Tencent` 为空、开始菜单无快捷方式、`~/.CocosCreator/profiles/v2/editor/settings.json` 只有 metrics 无外部程序路径 → 确认未安装。

**微信测试号不能上传代码、不能生成体验版**，只能开发者工具「预览」+「真机调试」，预览二维码约 25 分钟过期。必须正式注册的小游戏账号。

### 阶段 8 发布体验版（放置版已发布；血汗工厂版暂停上传）

**放置版（温馨蜂蜜森林内容）体验版已成功发布**（用户自行构建上传设体验版，发布线闭环），用于验证技术稳定性。**玩法第五轮转向网格探索（血汗工厂主题），血汗工厂版可玩前暂停微信上传，线上放置版体验版保持不动。** 血汗工厂版完成阶段 2 垂直切片并通过微信构建验证后，再走本轮上传流程。

放置版已完成（用户侧）：
- [x] 后台确认服务类目已设为小游戏（**不可逆**）
- [x] 后台配置用户隐私保护指引
- [x] 上传代码 → 版本管理 → 开发版本 → **选为体验版**
- [x] 成员管理 → 体验成员 → 添加朋友微信号
- [x] 发体验版二维码，收集反馈

血汗工厂版待办（血汗工厂内容可玩后）：
- [ ] 构建面板 GUI 重填真实 AppID（profiles 现为占位符 wx6ac3f5090a6b99c5，audit:build 会 FAIL）
- [ ] 血汗工厂版微信构建 → audit:build 全绿 → DevTools 跑真实产物 → 真机
- [ ] 上传血汗工厂版 → 选为体验版（每次改代码需重新构建上传重选，不自动继承）
- [ ] 正式提审：软著 + 自审报告 + 类目资质
- [ ] 审核通过上线

#### 体验版机制（已核实）

本地代码 → 上传 → 开发版本 → 后台「选为体验版」→ 固定二维码（长期有效）。**免审核、免资质、免软著**，但**仅「体验成员」名单内微信号可扫**，搜不到、不能公开传播。

名额有上限（个人主体常见说法 15 人，**以后台成员管理页实际显示为准**）。目标 6-15 人**正好卡边界**，先确认剩余名额再拉人。

**每次改代码需重新构建 → 重新上传 → 重新选为体验版**（不自动继承）。

注册流程（已完成）：mp.weixin.qq.com → 立即注册 → 帐号类型「小程序」（小游戏无独立入口）→ 未注册过公众平台的邮箱 → 主体类型个人 + 身份证 + 手机号 + 未绑过其他小程序管理员的微信号 → 后台 设置→基本设置→服务类目 选小游戏 → AppID 在 设置→基本设置→帐号信息。软著+自审自查报告只在**正式提审上线**时才要。

#### 用户隐私保护指引文案（可直接用）

本作仅使用 `wx.getStorageSync` / `wx.setStorageSync` 在用户设备本地保存游戏进度（金币、等级、关卡进度、解锁熊、自定义名字、音频偏好）。

**不发起任何网络请求、不获取用户信息、不登录、不分享、不收集任何个人信息、不使用位置/相机/麦克风/通讯录等任何系统权限。**

代码依据：`bear_cocos/assets/scripts/platform/storage.ts` 全项目唯一平台 API 接触面，仅本地存储；无 `wx.request`、无 `wx.login`、无 `wx.getUserProfile`、无分享 API。

#### 朋友测试清单（让这轮反馈有用）

发给朋友时附上，逐项确认：

1. **横屏与黑边**：进入即横屏，黑边纯黑，顶栏/战斗底栏/地图全部可见不裁切
2. **精灵显示**：熊和怪物都看得见（不是只有血条和名字标签）
3. **战斗完整性**：能播完一场，有胜负横幅，不卡死不黑屏
4. **音乐四态**：开场标题曲 / 挂机 biome 曲 / 挑战变奏 / boss 曲；静音开关与音乐音效分离开关生效
5. **存档持久化**：杀进程重进，金币/等级/关卡进度/解锁熊/自定义名全部保留
6. **离线收益**：关一段时间再进，弹窗发放收益（上限 8h）
7. **改名**：≤8 字、留空恢复默认、台词与说话人同步替换
8. **图鉴**：锁定熊显示剪影+解锁条件、详情弹窗可看、可设为出战
9. **升级**：费用递增、属性成长可见
10. **速度切换**：x1/x2/x4 均正常，高速下战斗不跳帧不报错
11. **机型覆盖**：**iOS 与 Android 各至少一台**（ES2019 polyfill 风险已在导出前审计排除，但真机验证仍必要）
12. **长时间挂机**：是否发热/掉帧/内存增长

反馈请附机型 + 系统版本 + 截图或录屏。

## 5. 风险与坑

已踩并修复：

- **`cc.Canvas` 无 `_designResolution`**：设计分辨率必须写 `settings/v2/packages/project.json`，写 Canvas 属性无效。
- **Button CLICK 冒泡**：与父节点 TOUCH_END 同帧双触发，卡片点击会误触。用 `clickedThisFrame()` 帧号守卫。
- **Button Transition.SCALE 的 target**：设按钮自身会 touchCancel，必须设背景子节点。
- **EditBox 背景被强制 SLICED**：设完 backgroundImage 要改回 SIMPLE + CUSTOM。
- **SpriteFrame 默认 auto trim**：16×16 透明边被裁 → 尺寸/锚点漂移。必须 trimType none + 重算 vertices。
- **动态图集渗色**：像素精灵须 `packable:false`。
- **Graphics y 轴向上**：与 Canvas2D 相反，移植逐处翻转。
- **Layout VERTICAL 的 TOP_TO_BOTTOM = 1**（不是 0），且默认不改 X。
- **WAV 5.5MB 超主包**：改 mp3（calm 64 / battle 48 / sfx 64 kbps）→ 1493KB。
- **engine.json 矛盾配置**：physics-2d 开而 box2d 关，已一并裁剪。
- **`wx.setStorageSync` 裸真值判断**：TS2774，改 `typeof === 'function'`。
- **core 导入路径**：GameManager 在 `assets/scripts/game/`，core 在 `assets/core/`，须 `../../core/*`。
- **`levelOf` 在 save.ts 不在 growth.ts**：导入错会编译失败。
- **数据从未加载**：骨架版没接 `resources.load`，已补 4 JSON + 12 SpriteFrame + 32 AudioClip。

仍需注意：

- **本机已装 Cocos Creator 3.8.8，但静态校验仍不等于端到端验证**。check:cocos + 类型桩只保证结构/引用/类型正确，运行时行为（渲染观感、音频、触摸、真机性能）必须在 Cocos 与微信开发者工具里跑真实产物。
- **startScene 存储位置未查证**，构建时目视确认 Start Scene。
- 横屏安全区（刘海/圆角）需真机核对，顶栏/面板可能被裁。
- H5 存档与 wx 存档不互通（平台隔离），属预期。
- core 保持零 DOM/零 cc 依赖；`assets/core` 是根 `core` 的副本，**改逻辑必须两边同步**（或改根 core 后重新拷贝），单测随根 core 跑。
- 体验版免审核可先玩；正式上线资质（软著/自审）提前办。
- LSP 报 `Cannot find module 'cc'` 及连带的 `Property 'node' does not exist` / `scheduleOnce does not exist` 属正常噪音：LSP 未加载 `temp/tsconfig.cocos.json` 与 cc 声明（本机已装 Creator 3.8.8 仍可能报）。勿据此改代码，用 `npm run check:cocos` 的类型桩检查替代。
- **data 副本 drift 校验（已补，2026-12-03）**：`check-cocos.mjs` 原只校验 `assets/core` 副本，`assets/resources/data/` 只校验 bundle path 与体积，改 `data/*.json` 忘同步会全绿但微信包用旧数据。现 `checkCopy()` 对 core(.ts) 与 data(.json) 统一做逐文件 drift + 缺失 + 孤儿校验（行尾忽略），失败提示 `npm run sync:cocos`。同步脚本 `tools/sync-cocos.mjs` 按归一化内容比对（避免 CRLF/LF 无谓改动），保留既有 .meta uuid，新文件才建 meta，源端删除的副本连同 meta 一并清理。已负向验证：改副本一字节 → FAIL，sync 后恢复全绿。

## 6. 验证策略

### 已落地：`npm run check:cocos`（本机可跑，全绿）

= `node tools/check-cocos.mjs && tsc -p tools/cocos-check/tsconfig.json`

`tools/check-cocos.mjs` 多组静态检查（现 11 组，下列为前几组概要，完整断言以脚本为准）：

1. **scene 结构**：所有 `__id__` 在范围内；parent/children 与 component/node 双向引用一致；**旧 GameManager/BattleView/Background 压缩 uuid 与文件必须不存在（LEGACY_TYPES/LEGACY_FILES）**，TowerManager 为唯一入口组件且 enabled；Canvas↔Camera 接线；GameRoot 1280×720（尺寸由 TowerManager 节点取，`_components` 恰 2 个）。
2. **工程设置**：designResolution SHOW_ALL；9 个必需模块 enabled+included；10 个冗余模块已剥离。
3. **资源引用**：从 AudioMgr 的 MUSIC_CLIPS/SFX_CLIPS、**export-sprites.mjs 的 SPRITES 对象（Object.keys）** 提取 resources 路径全部在磁盘存在（跳过含 `${` 的模板）；**反向断言 assets 代码不得加载旧 bears/enemies/stages/story JSON**；全 assets/scripts 只有 TowerManager 可调 setDesignResolutionSize。
4. **meta 完整性**：73 个 meta、uuid 唯一、无孤儿、9 个目录 meta 齐全、12 张精灵 nearest + trimType none + 全 16×16。
5. **体积估算**：assets 1604KB < 2MB。

`tools/cocos-check/cc.d.ts`（约 210 行 cc 模块桩）+ `tsconfig.json`（strict，paths 映射 cc）对 bear_cocos 全部 scripts+core 做**真类型检查**，当前 0 错误。

### 构建产物门禁 `npm run audit:build`

`tools/audit-build.mjs` 审 `bear_cocos/build/` 下**最新**的 wechatgame* 包（可传目录名参数覆盖，如 `node tools/audit-build.mjs wechatgame-001`）。这是唯一能抓住「预览正常但微信坏」的检查，四组：

1. **包壳**：`game.json deviceOrientation` 必须 `landscape*`；`project.config.json appid` **不得是 Cocos 内置占位符**（`wx6ac3f5090a6b99c5` / `wxd1001b264cb4f3a2` → FAIL，占位 appid 无法上传体验版）且与 profiles 一致；总体积 < 4096KB。
2. **编译脚本**：`assets/main/index.js` 无 `[].concat(`（迭代器展开被转译破坏的痕迹）、有 `Array.from`、有运行时 `setDesignResolutionSize(1280,720`；打印 builder policy（恒为 1，靠运行时覆盖）。
3. **精灵完整性**：按 `config.packs` 解析每个 SpriteFrame 的 `_textureSource`，texture 依赖与 json 必须可解析（FAIL）；`base` 含 `NaN/undefined` 报 **WARN**（运行时 `setFilters` 兜底，不阻断上传）；数量与源 png 一致；native png 齐全。
4. **bundle 路径**：全部 `sprites/*/spriteFrame` 与 4 个 `data/*` 已暴露。

**注意**：产物里 ImageAsset `w:0,h:0` 属正常，`@6c48a` 无单文件属 packs 合并，二者都不是故障（见问题 9）。

### 其他本机验证（已通过）

- `npm test` 41/41（core 32 + music 9）
- `npm run typecheck` 干净（根 tsconfig，不含 bear_cocos）
- `npm run build` 60.8kb（H5 侧未受影响）
- `npx esbuild bear_cocos/assets/scripts/game/GameManager.ts --bundle --external:cc` 成功（放置版移植期记录；**GameManager 已于 2026-12-04 物理删除**，现活动入口为 TowerManager.ts，见 TECH §10.21）

### 待用户侧验证

**验收以微信开发者工具跑真实构建产物为准，编辑器预览只作开发期参考**（两套运行时不可能 100% 一致：预览走 live asset-db + 现代 JS，微信走序列化 bundle + babel ES5）。流程：Cocos 构建 wechatgame → `npm run audit:build` 全绿 → 微信开发者工具打开产物 → 真机。

- 渲染/UI：微信开发者工具 + 真机，截图对比 H5 冒烟基准（smoke6/7 检查项作验收清单）。**重点确认熊与怪物精灵可见**（问题 9 修复后首次重建验证）。
- 音频：真机听感核对 12 loops 切换 + battle 变体 + boss/title。
- 包体/性能：构建后主包大小 + 真机帧率。

## 7. 资源重生成命令

| 命令 | 作用 |
|---|---|
| `npm run assets:cocos` | `tools/setup-cocos-assets.mjs`：写/修所有 assets meta（精灵 nearest+trimType none、ts meta、目录 meta） |
| `npm run audio:cocos` | `tools/export-audio.mjs`：离线渲染 32 clip → mp3 |
| `node tools/export-sprites.mjs` | 从 SPRITES 字符画导出 12 张 PNG |
| `npm run check:cocos` | 静态结构校验 + cc 类型桩检查 |
| `npm run audit:build` | `tools/audit-build.mjs`：审最新 wechatgame 构建产物（包壳/ES5 语义/精灵纹理/bundle 路径），微信构建后必跑 |

改精灵/音乐后重跑对应导出 + `assets:cocos` + `check:cocos`；微信构建后必跑 `audit:build`。

## 8. Cocos 编辑器调试与修复记录（2026-12-03）

代码搬入 Cocos Creator 3.8.8 后首次运行遇到 3 个问题（黑屏），第二轮 1 个（战斗单位不显示），第三轮 1 个（UI 矩形全缩成点），逐一修复：

### 问题 1：`Missing class` / `Script attached to 'GameRoot' is missing or invalid`

**现象**：编辑器 Console 报 `Can not find class 'e1zsZjz45FNrpXoBbijNMP'`，Inspector 显示 `cc.MissingScript` + "Script compilation fails"。场景文件 `main.scene` 中 `__type__` 引用的类 ID 与报错一致，UUID 与 `GameManager.ts.meta` 匹配——**场景引用正确，但脚本编译失败导致类未注册**。

**根因**：`assets/scripts/wx.d.ts` 文件中的 `declare const wx: {...}` 全局声明与 Cocos 内部编译器冲突，阻塞了整个 `scripts/` 目录的编译链。`npx tsc --noEmit` 零错误（标准 TS 编译器没问题），但 Cocos 自己的编译管线处理不了 `assets/` 内的 `.d.ts` 全局声明。

**修复**：
1. `wx.d.ts` 从 `assets/scripts/` 移到 `bear_cocos/types/`（assets 外）；**后续已直接删除**——storage.ts 改用 globalThis 访问后无任何 tsconfig 引用它，属孤儿文件
2. `platform/storage.ts` 中 `wx.getStorageSync` 等直接引用改为 `(globalThis as any).wx?.getStorageSync`（安全访问，不依赖全局类型声明）

### 问题 2：`Cannot read properties of null (reading 'setContentSize')`

**现象**：脚本编译通过后运行时报错，在 `Ui.ts` 的 `mkNode` 函数里 `getComponent(UITransform)` 返回 `null`。

**根因**：`new Node()` **从不**自动挂 `UITransform`（已核实 v3.8.8 `cocos/scene-graph/node.ts:1652` 构造函数：只设 _pos/_rot/_scale/_mat，`_components = []`）；只有 `addComponent(Sprite/Label)` 时靠 `_requireComponent` 才补。`getComponent` 返回 `null`，用 `!` 非空断言直接崩。

**修复**：`Ui.ts` 的 `mkNode` 和 `mkScroll` 改为 `getComponent(UITransform) ?? addComponent(UITransform)`，确保组件存在。

### 问题 3：`Unexpected screen orientation: 13`

**现象**：编辑器 Console 一直有方向警告。

**处理**：非致命警告，构建微信小游戏时在 `game.json` 设 `deviceOrientation: "landscape"` 即可消除。

### 问题 4：界面出来了，战斗单位不显示（第二轮）

**现象**：黑屏修复后预览有 UI，但战斗场景里熊/敌人精灵全不显示。

**根因**：`GameManager.loadFrame` 用短路径 `resources.load('sprites/${name}', SpriteFrame)`。png 主资产是 texture，SpriteFrame 是名为 `spriteFrame` 的子资产；meta `redirect` 指向 `@6c48a`（texture）而非 `@f9941`（spriteFrame），短路径按 SpriteFrame 加载失败。原代码静默吞错（失败也直接 resolve），frames 表为空，BattleView 全部回落失败。

**修复**：路径改 `sprites/${name}/spriteFrame`（显式子资产路径，绕开 redirect 语义）；失败 console.error 不再吞错。

**连带修复 `tools/check-cocos.mjs` 自身三处缺陷（当初"全绿"是假通过）**：
1. compressUuid 只产 22 字符形式，而 Cocos 重序列化后场景是 23 字符 → FAIL 后无空守卫直接 TypeError 崩溃。改为接受 reserved=5/2 两种形式 + 空守卫。
2. 引用不存在的 `includeModules` 字段 → 模块检查改为只看 `cache[m]._value`。
3. 资源校验跳过模板串、再从常量按**错误短路径约定**重建路径——用错误约定验证错误代码。改为断言 sprite 加载路径以 `/spriteFrame` 结尾，存在性检查剥离子资产后缀。

新增防回归检查：`resources.meta.isBundle`、assets 内禁 `.d.ts`、mkNode 必须 `addComponent(UITransform)`、spriteFrame 子资产名必须为 `spriteFrame`。

### 问题 5：UI 矩形全缩成点、地图行重叠、弹窗"散架"（第三轮）

**现象**：预览有 UI 但所有面板/按钮/弹窗背景消失；地图 10 行以约 12px 间距叠在一起；弹窗标题/正文/按钮位置正确但没有背景；战斗单位只有 16×16 小点。

**根因**（v3.8.8 `sprite.ts` 源码核实）：`Sprite.sizeMode` 默认 `TRIMMED`。`spriteFrame` setter 调 `_applySpriteSize()`，TRIMMED 下 `setContentSize(rect.width, rect.height)`——白图 rect 4×4、精灵 rect 16×16，节点随之缩小；`sizeMode` setter 设 CUSTOM 时**不做任何事**（`if (value !== CUSTOM) _applySpriteSize()`），缩掉的尺寸保留。代码各处都是先赋图再设 CUSTOM。地图行节点本身是 mkRect → 高度缩成 4，Layout 按 4+8=12px 堆叠；弹窗 box/mask 缩成 4×4 但 Label 子节点偏移还在 → 元素位置对、背景没了。

**修复**：`sizeMode = CUSTOM` 移到 `spriteFrame =` 之前（mkRect / portrait / makeUnit）；EditBox 的背景 Sprite 在设 backgroundImage 时才创建，无法提前设 → 配置后恢复 `field.setContentSize(440, 52)`。check-cocos 新增防回归：`.spriteFrame =` 下一行紧跟 `sizeMode = CUSTOM` 即 FAIL。

**为什么 H5 没有**：Canvas2D `fillRect` 绘制时直接给尺寸，不存在组件自动改节点尺寸的语义；属视图移植成 Sprite 组件时引入的 API 误用。

### 问题 6：微信开发者工具不能横屏、竖屏裁切（第四轮）

**现象**：构建产物导入微信开发者工具后强制竖屏，横屏 1280×720 内容被裁切（截图只见中间一条）。

**根因**：构建面板 wechatgame 设备方向是 `portrait`（`profiles/v2/packages/wechatgame.json` → `builder.options.wechatgame.orientation`），写进产物 `game.json` `deviceOrientation:"portrait"`。微信小游戏靠 `game.json` 定横竖屏。

**连带隐患**：产物 `src/settings.json` `screen.designResolution.policy:1`（NO_BORDER，取 max 缩放裁切），而 project.json 是双 false（标准 Show All）。本作固定 1280×720 UI 必须 SHOW_ALL(2) 留黑边，NO_BORDER 即便横屏也会裁顶栏/侧栏。

**修复**：构建面板 orientation 改 Landscape（已预置 profiles 文件）；重新构建生成；微信工具重新导入 `bear_cocos/build/wechatgame`。

**真机复测（第五轮）**：横屏已生效但"铺太满、看不完所有界面"——缺顶栏/战斗底栏、地图只到第 7 关，即 NO_BORDER 按宽缩放裁掉上下。确认 wechatgame builder 恒出 policy 1、构建面板无适配旋钮、project.json 双 false 无效。**最终修复**：`GameManager.onLoad` 首行 `view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL)` 运行时强制留黑边（import view/ResolutionPolicy；cc.d.ts 桩补声明；check:cocos 加防回归断言）。黑边色=相机 clearColor，已按用户要求改纯黑（main.scene `_color` (0,0,0)，原 #1B2A20）。

### 问题 7：预览正常、微信无怪/图鉴异常（第六轮，ES5 转译坑）

**现象**：Cocos 编辑器预览一切正常；微信小游戏里战斗无怪物、图鉴/波次文案异常。控制台：`resource load failed TypeError: Cannot read properties of undefined (reading 'setSiblingIndex') at restack → play → startFarm → boot`。

**根因**（读构建产物 `assets/main/index.js` 核实）：微信构建走 ES5 loose 转译，把 **Map 迭代器展开** `[...this.units.values()]` / `[...this.units]` / `[...counts.entries()]` 编译成 `[].concat(iterator)`。`Array.concat` **不展开迭代器**，结果数组里是迭代器对象本身 → `t.root` undefined 抛错；spawnWave 的 `[id,v]` 解构也全 undefined。预览跑现代 JS 展开正常，故仅微信坏。boot 在 startFarm 抛错被 loadAll.catch 吞成 "resource load failed"，战斗永不开始。

**修复**：三处改 `Array.from(...)`（BattleView.restack / spawnWave、GameManager 波次文案）。check:cocos 新增防回归：扫描 `[...x.values()/entries()/keys()]` 与 `[...this.units]` 即 FAIL。**教训：预览通过 ≠ 微信通过，ES5 转译会改变语义；Map 迭代器一律 Array.from。**

**后续全量扫描（用户拍板严格按 3.8.8 标准开发后）**：又发现 core/collection.ts reconcileUnlocks `[...set]`（Set 展开，同类 bug）——微信上 save.unlocked 变 [迭代器]、序列化后 [{}]，**图鉴熊全丢，即"图鉴默认熊也没有"的根因**；boot 顺序 reconcileUnlocks 在 startFarm 之前，故图鉴与战斗同时坏。修复：collection 改 Array.from(set)，battle/music 的数组展开改 .concat（数组展开虽安全，统一禁绝以便静态校验）。规范升级为**编译代码（scripts+core）全面禁 `[...x]`**；check:cocos 改扫描任何 `[...`，并新增 assets/core 与根 core 逐文件 drift 校验、profiles orientation=landscape 校验。红线清单见 all_agent/game/AGENTS.md「Cocos 3.8.8 严格开发规范」。

### 问题 8：Object.fromEntries 不被 polyfill（导出前全量审计发现）

**现象**：无报错潜伏——loader.ts buildGameData 用 Object.fromEntries（ES2019 内置方法）。babel 只转译语法不 polyfill 方法；实测产物 src/polyfills.bundle.js 仅覆盖 Symbol/Map/includes/globalThis 等。iOS 12.0/12.1 JSC 无此方法，boot 即崩；现代设备正常，属设备差异性炸弹。

**修复**：改 reduce（ES5）。check:cocos 新增 ES2019+ 内置/lookbehind 正则强制扫描。同轮审计确认：localStorage 仅 Local adapter（wx 下不实例化）、17 处 getComponent! 均由节点工厂构造保证、async helper 已在产物核实、240 场战斗冒烟+存档往返全过、旧包 3402KB<4096KB。详见 TECH §7。

### 问题 9：texture meta 过滤模式写了非法值 `point`（资产卫生修复，非精灵不可见的真根因）

**现象**：微信真机战斗能跑（胜利横幅/金币/名字标签/血条都在），但熊和怪物精灵全 invisible。血条用运行时 whiteFrame（4×4 白图）能渲染，唯独加载的 PNG 精灵不显示。编辑器预览同样不显示，非微信独有。

**根因**（引擎源码核实）：`tools/setup-cocos-assets.mjs` 把 texture subMeta 写成 `minfilter/magfilter: "point"`。**Cocos 3.8.8 的 `TextureFilter` 枚举只有 `NONE / LINEAR / NEAREST`（`cocos/asset/assets/asset-enum.ts`），没有 `POINT`**；`point` 是 2.x 旧称。非法字符串映射为 `undefined` → 编辑器 library 里 texture `base="undefined,undefined,2,2,0,0"` → 构建产物 `base="NaN,NaN,2,2,0,0"` → GFX sampler 参数非法。对照引擎自带纹理 base 全是合法数字（如 `2,2,2,2,0,0`）即可确诊。**但非法 sampler 不必然导致精灵不可见，见下方因果更正。**

**修复**：生成器与 12 个 png.meta 全改 `nearest`（`npm run assets:cocos` 一键重写），check:cocos 断言同步改为 `nearest`。

**因果更正（2026-12-03 末轮，推翻本节原先的归因）**：把 `point`→`nearest` 当成「精灵全不可见」的根因**判断过头了**。
- `GameManager.ts:199` 与 `Ui.ts:77` 本就有 `tex.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST)` **运行时兜底，会覆盖 meta 的非法 sampler**。
- 磁盘证据：用户报「显示正常了」时在跑的 `build/wechatgame-001` 仍是 14:42 那个包（texture base 仍 NaN），`library/a3/*@6c48a.json` mtime 早于 meta 修改时间，asset-db/builder log 均停在改 meta 之前 → **编辑器从未重导入、从未重建**，显示却已正常。
- 该包 index.js 已含 `/spriteFrame` 子资产路径、`setFilters(NEAREST,NEAREST)`、`Array.from`、运行时 SHOW_ALL → **它本来就该正常显示**。
- **结论：真正治好精灵的是问题 7 的 `/spriteFrame` 路径修复 + `Array.from` 修复；meta 改 `nearest` 属正确的资产卫生修复，但不是可见 bug 的 cure。**
- 连带修正：`audit:build` 的 NaN sampler 检查由 FAIL 降为 **WARN**（否则门禁一直红着挡上传），并新增 **Cocos 内置占位 AppID 检测为 FAIL**（`wx6ac3f5090a6b99c5` 在 app.asar 内为 wechatgame/oppo-mini-game 共用默认值，`wxd1001b264cb4f3a2` 同为 demo 值；占位 appid 无法上传体验版，是真阻塞项）。

**两条被推翻的错误判断（留作教训）**：
- ImageAsset `content={w:0,h:0}` **是 3.8.8 正常现象**，不是未解码。library 里 71 个 ImageAsset（含引擎内置纹理）全部 w:0,h:0，尺寸运行时从 native png 取。据此断言"导入为空"是误判。
- 产物里"没有 `@6c48a.json` 文件"**不等于纹理缺失**。builder 把同类子资产合并进 `config.packs` 指向的打包 json（本例 `import/0b/0bd58d9e6.json` 内含 12 条 cc.Texture2D）。审产物必须走 packs 解析，不能只按 uuid 文件名找。
- 因此 `imported:true` 无罪，删 library/temp 也非必要；真正的病灶是 filter 字符串。

**教训：meta 枚举值必须查 3.8.8 引擎源码，不能沿用 2.x 名称；但归因前先确认运行时有没有兜底覆盖——本例 `setFilters` 已兜底，非法 meta 只是资产卫生问题。精灵不可见但血条/标签在，优先查 SpriteFrame 子资产路径与迭代器展开（问题 7），再比对 texture `base`。**

### 经验总结

- **Cocos 编译器 ≠ tsc**：`npx tsc --noEmit` 通过不代表 Cocos 能编译。Cocos 有自己的编译管线，对 `assets/` 内的 `.d.ts` 文件处理方式不同。
- **`assets/` 内不要放 `.d.ts` 全局声明文件**：类型声明文件放 `assets/` 外（如 `types/`），或用 `declare global` + `export` 使其成为模块。
- **`new Node()` 从不自动挂 UITransform**：动态创建节点必须 `getComponent(UITransform) ?? addComponent(UITransform)` 兜底。
- **场景组件引用失效时**：先检查 `.meta` 文件 UUID 与场景 `__type__` 是否匹配（匹配 = 脚本编译问题；不匹配 = 重新挂载组件）。注意编辑器场景用 23 字符 uuid 形式、构建产物用 22 字符。
- **静态校验的约定必须与运行时约定一致**：check-cocos 曾用错误短路径约定验证错误代码而全绿；校验脚本自身也要 review，资源加载失败必须打日志。
- **Sprite 先设 sizeMode=CUSTOM 再赋 spriteFrame**：默认 TRIMMED 会把节点缩到图片 rect，后设 CUSTOM 不恢复；Cocos 特有语义，Canvas2D 没有。
- **预览设备模拟不缩放适配窗口**（preview-app/ui.js 核实）：选 iPad 等设备时画布按设备分辨率 1:1 渲染，浏览器窗口更小则裁切，看似"比例不对"。1280×720 设计选设备下拉第一项 "Design Resolution (1280X720)" 或 WebpageFullScreen；微信真机构建不受影响。
- **横竖屏与适配策略是两个独立开关**：横竖屏看 `game.json deviceOrientation`（来自构建面板 orientation）；裁切/留黑边看 `settings.json screen.designResolution.policy`（引擎 view.ts 当 ResolutionPolicy 用）。固定布局 UI 必须 landscape + SHOW_ALL(2)。**小游戏 builder 恒出 NO_BORDER(1) 且无 GUI 旋钮**，靠运行时 `view.setDesignResolutionSize(..., SHOW_ALL)` 覆盖，别指望改 project.json 或产物 policy。
- **预览通过 ≠ 微信通过**：微信 ES5 loose 转译会改变语义——`[... iterable]` 编译成 `[].concat(iterator)` 不展开迭代器，运行时才炸且被 catch 吞成资源加载失败/存档损坏。编译代码全面禁数组展开：Set/Map 用 Array.from、数组用 concat；排查微信独有 bug 直接读构建产物 `assets/main/index.js` 的编译结果，别只看源码。
