# 快跑啊大熊-血汗工厂 技术栈与代码实现

状态：H5 预览三期已完成（冻结）；Cocos 代码移植已完成，放置版体验版已发布；**玩法第五轮转向网格探索（血汗工厂主题）、第六轮细化为主角+四同伴+形象自定义；血汗工厂阶段 1（core 规则 + 61 单测 + F10 求解器）已落地，见 §10.10；§3-4 描述的放置实现待阶段 2 视图迁移时替换**　更新：2026-12-03　适用：当前 main 分支代码

本文是代码维护参考：技术栈、模块职责、数据流与战斗模型、view 实现、扩展指南、验证流程、已知坑、Cocos 移植映射。玩法规则见 GDD.md，设计提案见 DESIGN.md，美术 token 见 STYLE.md，Cocos 移植实施记录见 PORTING.md。

## 1. 技术栈

| 层 | H5（preview，临时） | Cocos（bear_cocos，已落地） |
|---|---|---|
| 语言 | TypeScript 5.7，strict，target ES2020，module ESNext，moduleResolution Bundler | TS，target ES2019，experimentalDecorators，skipLibCheck |
| 构建 | esbuild 0.25（bundle + dev server + watch） | Cocos Creator 3.8.8 构建管线（待用户构建） |
| 测试 | vitest 3（`npm test` 41） | 不变，core 测试在工程外跑；另加 `npm run check:cocos` |
| 渲染 | Canvas 2D | Graphics（场景）+ Sprite（离线 PNG 精灵，nearest 过滤） |
| 音频 | core/music 程序生成 + WebAudio 播放 | 离线 mp3（32 clip）+ AudioSource |
| UI | DOM + style.css | 全代码驱动 Cocos UI（Label/Button/Sprite/ScrollView/Layout/EditBox），无 Prefab |
| 存储 | localStorage（platform 适配） | createStorage 自动检测：wx.setStorageSync / localStorage |
| 引擎依赖 | core/data/platform 零引擎、零 DOM | 保持解耦，assets/core 与根 core 逐字一致 |

根 tsconfig：`lib ES2020+DOM+DOM.Iterable`，`noEmit`，`resolveJsonModule`，include `core/data/platform/preview/tests`，exclude `node_modules/dist`（**不含 bear_cocos 与 tools**）。bear_cocos 的类型检查走 `tools/cocos-check/tsconfig.json`（cc 模块桩）。

核心原则：**core 纯逻辑、data 纯数值、platform 纯适配，三者不 import 引擎与 DOM；preview 是临时视图，移植 Cocos 时整体重写，业务逻辑不许沉进 preview。**

## 2. 目录与模块职责

```
core/        纯 TS 逻辑（可单测、可移植）
  types.ts     全部类型定义（Stats/SkillDef/BearDef/UnlockDef/EnemyDef/StageDef/SaveData/BattleEvent...）
  battle.ts    单熊战斗模拟 simulateBattle(bear,...)，输出事件流
  growth.ts    等级曲线/升级费用/离线收益/战力评分/solo 强化/波间回复
  save.ts      存档默认值/解析守卫/v1→v2 迁移/默认出战熊/取名
  collection.ts 解锁/出战/商店购买/解锁文案
  rng.ts       mulberry32 种子随机
  music.ts     12 loop 规格 LOOPS + 确定性旋律/贝斯生成 + getLoop(biome,battle)（纯 TS，复用 rng）
  loader.ts    buildGameData：JSON 数组 → Record
data/        数值真源（JSON）
  bears.json   熊定义数组（id/name/species/role/desc/color/base/skill/unlock）
  enemies.json 敌人定义数组（单行文件，edit 需按单行匹配）
  stages.json  关卡数组（id/name/biome/waves/reward，单行文件）
  story.json   剧情 Record<key, StoryLine[]>（单行文件）
platform/    平台适配
  storage.ts   StorageAdapter 接口 + LocalStorageAdapter
preview/     临时 H5 视图（横屏，移植时整体重写）
  main.ts      入口：横屏装配（左战斗+右标签面板）、存档、挂机/挑战循环、单熊出战
  battleView.ts 战斗回放动态铺满画布（Canvas 2D + rAF + 顿帧/溶解/boss 横幅）
  bearDraw.ts  16×16 像素精灵表 + drawCreature（含像素溶解）
  scenes.ts    10 生态场景程序绘制（动态网格 + 环境动效）
  audio.ts     WebAudio 播放 core/music 12 loops + 10 音效 + 音乐/音效分离开关
  ui.ts        DOM 组件（toast/modal/改名/对话/地图/图鉴/熊详情/关卡预览/升级/设置/头像）
tests/       core.test.ts（32 测试：battle/growth/save/collection/sprites）+ music.test.ts（9 测试）
bear_cocos/  Cocos Creator 3.8.8 工程（微信小游戏目标，代码移植已完成）
  assets/main.scene        唯一场景：Canvas + Camera + GameRoot(GameManager)
  assets/core/             8 个纯 TS，与根 core 逐字一致（改逻辑须两边同步）
  assets/resources/audio/  32 mp3（12 calm + 10 battle 变体 + 10 sfx，1493KB）
  assets/resources/data/   4 JSON（与根 data 一致）
  assets/resources/sprites/ 12 PNG 16×16（nearest + trimType none + packable false）
  assets/scripts/game/     GameManager.ts（主循环+四屏面板）、AudioMgr.ts
  assets/scripts/view/     Ui.ts（token+节点工厂+UiKit）、Background.ts、BattleView.ts
  assets/scripts/platform/ storage.ts（createStorage 自动检测 wx/local）
  assets/scripts/wx.d.ts   微信 API 最小声明
  settings/v2/packages/    project.json（designResolution 1280×720 SHOW_ALL）、engine.json（模块裁剪）
tools/       移植工具脚本（可重复运行）
  export-sprites.mjs       SPRITES 字符画 → 12 张 16×16 PNG
  export-music.mjs         core/music 离线渲染（已改为可复用模块）
  export-audio.mjs         32 clip → mp3（lamejs；calm64/battle48/sfx64 kbps）
  setup-cocos-assets.mjs   写/修 assets meta（精灵 nearest+trimType none、ts meta、目录 meta）
  check-cocos.mjs          5 组静态校验（scene/设置/资源引用/meta/体积）
  cocos-check/             cc.d.ts 类型桩 + tsconfig（strict 真类型检查）
docs/        GDD/STYLE/DECISIONS/PROMPTS/DESIGN/TECH/PORTING
dist/        构建产物 + 冒烟脚本（gitignore）
```

## 3. 数据流与战斗模型

### 3.1 数据流

```mermaid
flowchart LR
  J[data/*.json] --> L[loader.buildGameData]
  L --> D[GameData]
  S[save.ts parseSave] --> M[activeMember 单熊 TeamMember]
  D --> B[battle.simulateBattle seed]
  M --> B
  B --> R[BattleResult events+units]
  R --> V[battleView.play 按 tick 回放]
  V --> A[audio.sfx / scenes / bearDraw]
```

战斗是**确定性模拟**：`simulateBattle(bear, stage, data, seed)`（bear 为单个 TeamMember）用 mulberry32(seed) 驱动，同 seed 同事件（有单测保证）。view 只回放事件流，不参与计算。main.ts 用 `withNames` 把 ally 单位名替换为自定义名后再交给 view。出战熊由 `save.activeBear` 决定，`activeMember()` 取 `{bearId, level}`。

### 3.2 战斗常量与公式（core/battle.ts）

| 常量 | 值 | 含义 |
|---|---|---|
| TICK_CAP | 500 | 最大 tick，超时强制结束 |
| GAUGE_MAX | 100 | 行动条满值 |
| CRIT_CHANCE | 0.12 | 暴击率 |
| CRIT_MULT | 1.6 | 暴击倍率 |
| DEF_K | 150 | 防御减伤常数 |

- **单熊 1vN**：出战熊属性 = `soloStats(statsAtLevel(base, lv))`（hp×2.2 / atk×1.3 / spd×1.3，def 不变）；敌人仍 `statsAtLevel`。
- 每 tick：每个存活单位 `gauge += spd`；`gauge >= 100` 触发行动并扣 100（while 循环，可一 tick 多次行动）。
- 行动计数 `actions++`；`actions % skill.charge === 0` 放技能，否则普攻。
- 减伤：`def = t.def * (1 - ignoreDef)`；`damageOf = max(1, round(atk * power * (1 - def/(def+150))))`。
- 普攻：`dmg = max(1, round(damageOf(power=1) * variance * (crit?1.6:1)))`，`variance = 0.92 + rng()*0.16`。
- 护盾先吸收：`hurt` 先扣 shield 再扣 hp，hp 归零 push death 事件。
- 目标选择：敌方 `front`（存活首位）；友方 `lowest`（hp/maxHp 比例最低，单熊时即自己）。
- 波次：敌全灭 → 非末波先回血（`waveHeal`=30% maxHp，push `skill` 事件 `skill='波间回复' kind='heal'`，view 直接显示治疗飘字+heal 音效）再 push wave 进下一波；末波清场即胜利；友全灭 → 失败。末尾必 push end 事件。

### 3.3 技能六型（SkillEffect）

| type | target | 计算 | 事件 kind |
|---|---|---|---|
| shield | ally_all | 全体友方 `shield += round(def*power)` | shield |
| multi_hit | enemy_front | 对前排连打 hits 次 `damageOf(power)` | damage |
| heal | ally_lowest | 血比最低友方 `hp += round(atk*power)` | heal |
| pierce | enemy_front | `damageOf(power, ignoreDef)` | damage |
| aoe | enemy_all | 全体敌方 `damageOf(power)` | damage |
| haste | ally_all | 全体友方 `gauge += eff.gauge`、`hp += round(atk*healPower)` | haste |

### 3.4 事件流（BattleEvent）

| type | 字段 | view 表现 |
|---|---|---|
| wave | wave | 重生敌方精灵 + 横幅"第 N 波" |
| attack | src/dst/dmg/crit | 前冲/受击闪白/掉血飘字/音效 hit·crit |
| skill | src/skill/targets/amounts/kind | 技能横幅 + 按 kind 飘字 + 音效（波间回复复用此类型，skill='波间回复'） |
| death | unit | 精灵置死/淡出/音效 death |
| end | win | 胜利/战败横幅 + 音效 win·lose |

### 3.5 养成与经济（core/growth.ts）

- `LEVEL_CAP=50`，`OFFLINE_CAP_MINUTES=480`；solo 基线 `SOLO_HP=2.2 / SOLO_ATK=1.3 / SOLO_SPD=1.3 / WAVE_HEAL_RATIO=0.3`。
- `statsAtLevel`：`k = 1 + 0.12*(lv-1)`，四项各 `round(base*k)`。
- `soloStats(s)` = `{hp:round(hp*2.2), atk:round(atk*1.3), def:def, spd:round(spd*1.3)}`；`waveHeal(maxHp)=round(maxHp*0.3)`。
- `upgradeCost(lv) = round(20*lv^1.35 / 5)*5`（5 币取整）。
- `offlineGold(reward, elapsedMs) = floor(min(max(0,ms/60000),480) * reward / 5)`。
- `powerScore = round(hp/5 + atk*2 + def*1.5 + spd)`。
- 挂机每胜 `gold += stage.reward.gold`；首通 `bonus = reward*3`；离线收益在 boot 时结算（elapsed>90s 才弹窗）。

### 3.6 存档（core/save.ts + types.SaveData，version 2）

`SAVE_KEY='crazy_big_bear_save_v1'`（**故意保留 _v1 键名**，保住用户现有 localStorage 与自定义名），`SAVE_VERSION=2`，`DEFAULT_ACTIVE='chaos'`（熊 id 真源在 bears.json）。

SaveData 字段：`version/gold/progress/activeBear/unlocked/levels/names/storySeen/lastSeen/speed/muted`（**v1 的 team 已删除**，由 activeBear+unlocked 取代）。defaultSave：gold 120、progress 0、activeBear 'chaos'、**unlocked []**（靠 boot 的 reconcileUnlocks 填充初始+里程碑）、speed 1、muted false、lastSeen Date.now()。

`parseSave` 守卫：raw 空或 JSON 坏 → 默认；非对象 → 默认；`version===1` → `migrateV1`（取 team[0] 为 activeBear、unlocked 置 []、其余字段类型守卫）；`version!==2` 或 unlocked 非数组 → 默认；unlocked 过滤非字符串；activeBear 空 → DEFAULT_ACTIVE；names 非对象 → {}；muted 非布尔 → false。`levelOf` 默认 1；`customName` trim 后空 → undefined（恢复默认名）。

持久化时机（main.ts）：`beforeunload`、`visibilitychange(hidden)`、以及每次金币/进度/出战/解锁/购买/改名/静音变更后 `persist()`（更新 lastSeen 后写 storage）。

取名链路：默认名在 bears.json；自定义名存 `save.names[id]`（≤8 字，留空删除恢复默认）；`nameFor` 优先自定义；`storyLines` 把台词与说话人里的默认名替换为自定义名。

### 3.7 收集/解锁/出战/商店（core/collection.ts）

`UnlockDef`（types.ts）三型：`{type:'initial'}` / `{type:'milestone';stage:number}` / `{type:'shop';cost:number}`，挂在 `BearDef.unlock`。

| 函数 | 作用 |
|---|---|
| `initialUnlocked(data)` | 所有 initial 熊 id |
| `milestoneUnlocked(data, progress)` | milestone.stage ≤ progress 的熊 id |
| `reconcileUnlocks(save, data)` | boot 调用：补初始+按 progress 补里程碑，并修正非法 activeBear（指向未解锁则取 unlocked[0]） |
| `isUnlocked(save, id)` | 是否已解锁 |
| `unlockOnClear(save, data, stageId)` | 首通第 stageId 关解锁对应里程碑熊，返回新增 id 数组（幂等） |
| `buyBear(save, data, id)` | 校验 shop 型/未拥有/金币充足，扣币加 unlocked，返回 bool |
| `setActive(save, id)` | 仅已解锁可设为出战，返回 bool |
| `unlockText(def)` | '初始解锁' / '第N关首通解锁' / '商店 N 金币' |

当前 data：chaos/chuan/mimi/huanhuan = initial；smallK = milestone 第8关；lvlv = milestone 第11关（二章雪山占位，一章 10 关故当前锁定）。**data 暂无 shop 熊**，商店购买框架已实现并有单测（mock 数据），稀有商店熊随后续章节补。

## 4. view 实现要点（preview，横屏）

布局（**固定 16:9 舞台缩放**，PC/手机横屏同比例）：`#app` 为固定设计分辨率 **1280×720** 舞台，`position absolute left/top 50%` + `transform translate(-50%,-50%) scale(s)`，`s=min(innerW/1280, innerH/720)`（main.fitStage，resize 监听）；视口非 16:9 时居中 letterbox（body 深色 #101810），**不铺满不拉伸**。舞台内 → topbar + `.layout`（flex row，flex 1 min-height 0，stretch）→ 左 `.battle-col`（flex 1 居中：battle-wrap + battle-bar）+ 右 `.panel`（**固定 340px**，全高：panel-tabs + panel-body flex 1 内滚动）。因舞台比例恒定，左列比例恒定 → 战斗画布铺满左列即全设备同构图。竖屏显示 `#rotate-hint`（orientation:portrait 媒体查询）提示横屏。覆盖层 dialogue/modal/toast 为 fixed，但处于 transform 祖先内 → 相对舞台定位并随缩放。字号为设计 px（topbar 20/17、panel-tab 15、map-name 15、bear-name 16、btn 15/primary 17、setting-label 16），随舞台 scale 整体缩放。

- **battleView**：**动态铺满画布**（沉浸感改造）：fit() 用 `ResizeObserver`+resize 把 battle-wrap 设为左列实际宽高（`w=colW, h=colH-barH-10`，堆叠态 h=w*9/16），缓冲=w×h×dpr（dpr≤2），**不再固定 16:9 letterbox**，死区消除。逻辑坐标=this.W/this.H（CSS px），槽位/半径/字号/血条全部按 H 比例：单熊槽 `(0.26W,0.66H)`，敌 4 槽 **2×2 网格** `(0.66/0.84W, 0.52/0.80H)`（竖排紧密槽会因精灵放大互相重叠/顶进天空，故改网格拉开间距）；`radiusFor(u,H)` ally 0.13H / wolfking 0.105H / blackbear 0.095H / 其余 0.085H（英雄主体≈25% 画幅、敌人略小保证 2×2 不重叠）；单位缩放 u=H/360 驱动名字/血条/飘字/偏移。resize 时按 sprite.fx/fy 比例重布槽位。**节奏**：`TICK_MS=420`（原 240，放慢可读），`ATTACK_MS=520` 攻击三段曲线 `lungeOffset`（windup 回拉→strike 突进→recover 回收）。**攻击多样化**：melee 突进+冲击火花 burst+目标 knockback+闪白；ranged（bat）后坐+弹道 proj 飞行到目标再结算 impact；技能 damage=扩散 ring+burst、heal=上升十字光、shield=环绕 bubble；暴击 hitstop 90ms+震屏 shake 5u、技能伤害 hitstop 60ms+shake 4u、普攻 shake 2u。shake 衰减、draw 时 translate 随机偏移（先填底色防边缘露空）。死亡像素溶解 dissolve 0→1 ~330ms。结束延迟 `900/speed`。横幅 wave/skill/win/lose/boss。fx 列表（burst/proj/ring/heal/bubble）按 sdt 推进，proj 的 onDone 延迟结算伤害视觉。
- **bearDraw**：`SPRITES` 12 种（7 熊 species + wolf/boar/bat/blackbear/wolfking），16×16 map+palette。`drawCreature(ctx,kind,_color,x,y,r,alpha,flash,dissolve)`：dissolve>0 时按 `noiseFor(kind)`（256 随机阈值缓存）逐像素绘制 `threshold>dissolve` 的像素，实现溶解；否则 drawImage 缓存 norm/white，flash 叠白。`SPECIES_NAMES` 7 种。
- **scenes**：`drawScene(ctx,biome,w,h,t)` **动态网格**：`P=clamp(round(h/90),4,12)`、`WIDTH=round(w/P)`、`HEIGHT=round(h/P)`、**`GROUND_Y=round(HEIGHT*0.4)`（地平线抬到 40%，压缩空地）**。`X/Y` 把旧 105×80 装饰坐标铺满当前网格；sky 均分 4 带、hexWall 行列按 GROUND_Y/WIDTH 自适应。**环境动效（t 秒）**：视差云双速漂移、water sparkle 随 t 位移、torch 火苗闪、bubbles 上升、wind 横移；`ambient()` 按 biome 查 `AMBIENT` 表画中景 rock/bush + 前景草浪 tuft（sin 摆动）+ 10 个 biome 粒子（leaf/firefly/snow/ember/pollen/mist 六种运动模式）。10 生态：river/mist/outpost/swamp/thorns/cliff/hive/golden/thicket/default(forest)。
- **audio**：单例。master 0.6 / musicBus 0.22 / sfxBus 0.5。`unlock` 建 AudioContext + 90ms 调度 lookahead 0.25s。**M1 音乐**：消费 `core/music.getLoop(biome,battle)` 返回的 `LoopData`（bpm/lead/pad/drums/ornament/long/melody[64]/bass[8]）。`setScene(biome,battle)` 按 `biome|calm/battle` key 切换 loop 并重置 step（同 key 不重置）。`playStep` 按 loop 播放：主旋律 lead 波形（triangle/square/sine）+ long 长音×3.2 + ornament 前置半音装饰音；贝斯 bar 头（battle 加 bar 中）；`drums(kind)` none/light/snare/full 四档鼓组（kick+noise 踩镲/军鼓）；`pad(kind)` water/wind 噪声垫（bar 头）+ bubble 正弦下滑气泡音。**战斗变体**=同旋律提速×1.3 + square 主音 + 鼓组升档（boss 关 bpm 保持 150 不再提速）。`sfx` 10 种。**U3**：`setMusicOn`/`setSfxOn` 分别置 musicBus/sfxBus gain（0 或默认），sfx() 在 sfxOn=false 时早退；`setMuted` 仍控 master（总静音覆盖全部）。首次 pointerdown 与 Dialogue.advance 调 unlock。
- **core/music**：`LOOPS` 12 个 `LoopSpec`（10 biome + boss + title），每个含 root/scale（MAJOR/MINOR/DORIAN/PHRYGIAN）/bpm/lead/density/long/ornament/arp/pad/drums/prog/seed。`generateMelody` 用 mulberry32(seed) 确定性生成：motif(16 步)→A A' B A'' 结构（vary 变异 3 音、末句 cadence 落主音），hive arp 密集琶音、title 手写主题旋律；`generateBass` 按 prog 级数走根音（root-24 低八度）。`getLoop` 未知 biome 回落 forest。纯 TS 零 DOM，9 单测覆盖（长度/确定性/音阶内/battle 变体/boss/区分度/密度/回落）。
- **ui**：`el`/toast/showModal/showNameInput/Dialogue/portrait 不变。**renderMap**（U1）：章节节点路径，biome 色点 + 名称 + 波数 + 已通/当前/锁定态，点节点 → `showStagePreview`（敌人阵容按波聚合 ×数量 Lv + 奖励，当前关给"挑战此关"）。**renderRoster**：卡片点击 → `showBearDetail`（U2：设定文案/属性成长 cur→next/出战 solo 属性/技能描述/设为出战/改名；锁定显示解锁条件，shop 给购买）。**renderUpgrade**：只列已解锁熊。**renderSettings**（U3）：音乐/音效/总静音 toggle + 默认速度 x1/x2/x4。panelHead 统一标题（无返回按钮，标签导航）。
- **main**：`panelTab` map/roster/upgrade/settings，`setTab`/`renderPanel` 切换右面板（战斗不停）；`activeMember()` 单熊；battle-bar = 出战 chip + status + 速度钮 + 挑战钮；挂机 startFarm（`audio.setScene(stage.biome,false)`）/挑战 challenge（`audio.setScene(isBoss(stage)?'boss':stage.biome,true)`，isBoss 查 waves 敌人 kind==='wolfking'；pre/post 剧情，胜则 progress=n + unlockOnClear + bonus×3 + renderPanel 刷新地图/图鉴）；boot 先 `setScene('title',false)`（开场对话期间播标题 loop，随后 startFarm 切 biome）；音频偏好存独立键 `crazy_big_bear_settings_v1`（musicOn/sfxOn，**core SaveData 不动**），速度/总静音仍在 save；boot 首行 reconcileUnlocks。

## 5. 扩展指南

| 要加什么 | 改哪里 | 注意 |
|---|---|---|
| 新熊 | data/bears.json 追加（含 unlock）+ bearDraw 加 species 精灵 + SPECIES_NAMES | 过 sprites 测试组；id 唯一；必须配 unlock（initial/milestone/shop）；如需默认出战改 save.DEFAULT_ACTIVE |
| 新商店熊 | bears.json unlock={type:'shop',cost:N} | buyBear 框架已就绪；图鉴自动显示购买按钮；金币不足 disabled |
| 新关卡 | data/stages.json 追加（id/name/biome/waves/reward） | biome 须在 scenes 有分支；waves 引用 enemies id；单行文件 |
| 新生态 | scenes.ts drawScene 加 case + stages.biome 引用 | 新颜色先入 STYLE token 表 |
| 新敌人 | data/enemies.json 追加 + bearDraw 加 kind 精灵 | 单行文件，edit 按单行匹配；过 sprites 组 |
| 新技能效果 | types.SkillEffect 加变体 + battle.cast 加 case + battleView.apply 加表现 | 同步更新事件 kind 与音效 |
| 新音乐 loop | core/music.ts LOOPS 加 LoopSpec（root/scale/bpm/lead/pad/drums/prog/seed） | 已落地 12 loops；新 biome 须同时配 scenes 分支；过 music 测试组 |
| 新存档字段 | types.SaveData + save.defaultSave + parseSave 守卫 | 破坏性变更升 SAVE_VERSION 并写迁移；现 version=2 |
| 改熊名/熊 id | 默认名改 bears.json；玩家自定义走 save.names | 改 id 需同步 save.DEFAULT_ACTIVE、tests、story.json 说话人三处（id 是存档 levels/names/unlocked 的键） |
| 调平衡 | data/stages.json 敌人等级（优先）或 enemies.json base | 单熊 solo 下坦克+护盾熊最适合；单 boss 波比多敌波易（波间回复），注意关卡难度倒挂 |

**双份同步约束**：`core/` 与 `data/` 是逻辑/数值真源，`bear_cocos/assets/core/` 与 `bear_cocos/assets/resources/data/` 是逐字副本。改真源后必须同步副本，再跑 `npm run assets:cocos`（补 meta）+ `npm run check:cocos`。改精灵/音乐须重跑 `node tools/export-sprites.mjs` / `npm run audio:cocos`。Cocos 侧渲染改动在 `bear_cocos/assets/scripts/view/`，H5 侧在 `preview/`，两边独立。

## 6. 验证流程

- 改代码后必跑 `npm test`（41 测试：core 32 + music 9）+ `npm run typecheck`；交付前 `npm run build`（现 ~60.8kb）。
- **改 bear_cocos 后必跑 `npm run check:cocos`**（= `node tools/check-cocos.mjs && tsc -p tools/cocos-check/tsconfig.json`）：5 组静态校验（scene 结构/工程设置/48 条资源引用/73 个 meta 完整性/体积估算）+ cc 类型桩 strict 真类型检查。本机无 Cocos 时这是最强验证手段，当前全绿。
- 资源重生成：`npm run assets:cocos`（meta）、`npm run audio:cocos`（32 mp3）、`node tools/export-sprites.mjs`（12 PNG）。
- 导入路径/语法快速验证：`npx esbuild bear_cocos/assets/scripts/game/GameManager.ts --bundle --external:cc`。
- **本机未装 Cocos Creator / 微信开发者工具 / ffmpeg**，端到端运行验证（渲染观感/音频/触摸/真机性能/构建包体）必须用户在 Cocos 里跑，见 PORTING.md 阶段 7。
- `npm run dev` 绑 `0.0.0.0:5173`（局域网可访问），不要改回 127.0.0.1。预览 http://127.0.0.1:5173 或局域网 IP:5173。
- 像素精灵改动必须过 tests 的 sprites 组（16 行×16 字符、字符都在调色板内、所有 species/kind 有精灵）。
- 视觉验证用无头 Edge CDP：**dist/smoke6.mjs**（1024×640 横屏 17 检查：双栏/画布铺满战斗列无 letterbox/4 标签/地图节点/图鉴/熊详情/升级/设置/关卡预览）+ **dist/smoke7.mjs**（1376×1032 iPad 9 检查：舞台 16:9 居中 letterbox/画布放大>800/铺满左列高/画布=wrap内容区/面板全高/双栏，端口 9223 独立 profile，含战斗中帧 smoke7-action）+ **dist/smoke8.mjs**（音乐 11 检查：端口 9224，`--autoplay-policy=no-user-gesture-required`，遍历 progress 1–10 reload 播 10 biome calm loop + progress 9 挑战 boss 战，dispatch pointerdown 解锁音频后捕获 Runtime 错误）；旧 smoke5（一期竖屏）与 smoke.mjs/smoke2/3/4（4 熊）已失效。dist 被 gitignore，新克隆缺失时按 CDP 流程重写。Edge 路径 `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`，`--headless=new --remote-debugging-port=9222 --window-size=1024,640 --user-data-dir=<绝对路径>`（**相对路径启动即退出**），Node22 全局 WebSocket 连 /json 的 webSocketDebuggerUrl。等待页面就绪用轮询 DOM（`.panel-tab`）而非 Page.loadEventFired（headless 下偶发不触发）。**种子须同时重置 save 与 settings 两键**（profile 持久化，上次 toggle 的音乐开关会污染下次"音乐默认开"断言）。**smoke8 变 biome 用 evaluate 写 localStorage 再 Page.reload，勿用 addScriptToEvaluateOnNewDocument（会在每次 reload 覆盖回固定种子）**。
- 种子存档截图技巧：用 `Page.addScriptToEvaluateOnNewDocument` 在页面脚本前写 localStorage 种子（含 storySeen '1-pre' 跳过开场对话、muted true）；或先 `Storage.prototype.setItem=()=>{}` 再 orig.call 写种子再 reload，防 beforeunload persist 覆盖。

## 7. 已知坑

- 清理无头 Edge 过滤条件必须同时限 `Name -eq 'msedge.exe'` 且 CommandLine 含 9222；只按 CommandLine 过滤会杀掉自己的 shell。
- 无头 Edge `--user-data-dir` 必须绝对路径，相对路径启动即退出（报 no CDP endpoint）。
- banner className 必须保留基类 `battle-banner`，否则样式丢失。
- enemies.json / stages.json / story.json 是单行文件，edit 需按单行匹配。
- 合成 `.click()` 不触发 pointerdown，audio.unlock 也放在 Dialogue.advance。
- 音乐冒烟必须真正解锁音频：muted 种子 + 合成 click 不会建 AudioContext，调度器不跑、playStep 不被执行，"无 JS 错误"会假通过。smoke8 用 `--autoplay-policy=no-user-gesture-required` + dispatch 真实 PointerEvent 解锁，再让调度器跑够步数捕获错误。
- core/music 战斗变体复用 calm 同一段旋律（只改 bpm/lead/drums），勿为 battle 重新生成旋律；boss loop battle 时 bpm 保持 150 不再×1.3。
- 改 bears.json 的 id 会连带破坏 save.DEFAULT_ACTIVE、tests、story.json 说话人——三处必须同步（id 是存档 levels/names/unlocked 的键，改 id 等于换熊，旧存档对应字段失效）。
- **vitest include 模式 `**/*.{test,spec}.?(c|m)[jt]s?(x)`**：临时探针必须命名 `*.test.ts` 才被跑（`balance.probe.ts` 不识别）；单跑 `npx vitest run tests/xxx.test.ts`。
- **glob 工具在本 Windows 环境失效**（返回 No files found 但文件存在）；改用 read 传绝对路径（读目录列 entries），grep 正常。
- 单熊 solo 下单 boss 波比多敌波更易（波间回复+坦克），调平衡时注意关卡难度倒挂（曾出现 s5 比 s4 易，靠提升 s5 敌人等级修正）。
- sprites 单测曾抓出 BOAR 行 15 字符、WOLFKING 调色板缺 N——新增精灵务必跑测试。
- battleView.update 里 `events` 是 else 块局部变量，末尾 done 判定要用 `this.result!.events.length`（曾误用块外 events 报 TS2552）。hitstop 只冻结 clock/事件推进，精灵动画与飘字仍按 sdt 更新。
- 像素溶解 drawCreature 的 dissolve 分支逐像素绘制（噪声阈值缓存 noiseFor），dissolve>=1 直接 return；正常分支才走 drawImage 缓存。
- 音频偏好（musicOn/sfxOn）存 preview 独立键 `crazy_big_bear_settings_v1`，不进 core SaveData（保持二期 core 零改动）；总静音/速度仍在 save。
- 固定舞台后画布铺满左列、比例恒定（≈1.57:1，**不是 16:9**；16:9 是整个舞台），smoke 断言"铺满左列"（canvas 宽≈列宽、wrap高+bar高+10≈列高）+ 单独断言舞台 16:9 居中 letterbox。wrap 含 3px 边框，getBoundingClientRect 比 canvas 大 6px，对齐断言要扣边框。
- 舞台用 transform scale，**clientWidth/clientHeight 返回未缩放设计 px**（battleView.fit 据此算缓冲，恒定）；getBoundingClientRect 返回缩放后 px（smoke 用）。transform 祖先使内部 position:fixed 覆盖层相对舞台定位（期望行为）。
- 改 canvas.width/height 会重置 ctx transform，fit() 里必须重新 `setTransform(dpr,...)`+`imageSmoothingEnabled=false`；震屏 draw 前先填底色再 translate，否则边缘露空。
- 场景/精灵尺寸全部按 H 比例（u=H/360），改画布比例时槽位用 sprite.fx/fy 分数重布，勿写死像素坐标。
- 放大精灵后必须同步拉大槽位间距：旧竖排敌槽（y 间隔 0.13H）在精灵≈0.2H 高时互相重叠、名字被盖、首只顶进天空；改 2×2 网格（y 间隔 0.28H、x 间隔 0.18H）+ 敌人半径降到 0.085H 才不重叠。改半径/槽位任一都要目视多敌波截图。
- 平板/大屏曾"横屏没法玩"：根因是 #app max-width 1000 居中成窄条 + 画布不放大 + 固定小字号。改铺满视口 + fit 等比放大 + 面板 clamp 全高 + 字号上调修复（smoke7 iPad 9 检查通过）。
- `npm test` stderr "save corrupted, reset to default" 是 corrupt-save 测试故意触发，属正常。
- **Cocos 编译器 ≠ tsc**：`npx tsc --noEmit` 通过不代表 Cocos 能编译。`assets/` 内的 `.d.ts` 全局声明（如 `declare const wx`）会阻塞 Cocos 编译链报 "Script compilation fails"，tsc 却零错误。类型声明文件放 `assets/` 外。详见 PORTING.md 第 8 节。

### Cocos 侧坑（bear_cocos，本轮已踩并修复）

- **`cc.Canvas` 没有 `_designResolution` 属性**（v3.8.8 源码只有 `_cameraComponent`/`_alignCanvasWithScreen`）。设计分辨率必须写 `settings/v2/packages/project.json` → `general.designResolution`，运行时由 `view.getDesignResolutionSize()` 提供。`fitWidth:false,fitHeight:false` = SHOW_ALL letterbox；`_alignCanvasWithScreen=true` 把 Canvas contentSize 设为 visibleSize（1280×720），orthoHeight 自动 360。
- **Button CLICK 与父节点 TOUCH_END 同帧双触发**（事件冒泡）→ 图鉴卡片点击会误触卡内按钮。解法：Ui.ts 模块级 `clickFrame` + `clickedThisFrame()`（比对 `director.getTotalFrames()`），`onBtn` 在 cb 前记帧号，卡片 TOUCH_END 里 `if (clickedThisFrame()) return;`。
- **Button `Transition.SCALE` 的 `target` 必须设背景子节点**，设按钮自身时 zoomScale<1 会 touchCancel。
- **EditBox `_ensureBackgroundSprite` 强制把背景 Sprite 设成 SLICED**，设完 backgroundImage 须手动改回 `Type.SIMPLE` + `SizeMode.CUSTOM` + color。
- **SpriteFrame 默认 auto trim 会裁透明边** → 16×16 精灵尺寸/锚点漂移。必须 `trimType:none` + trimX/Y=0 + width/height=raw + offset 0 + 重算 vertices（rawPosition ±8、uv `[0,16,16,16,0,0,16,0]`、nuv `[0,0,1,0,0,1,1,1]`）。像素精灵还须 `packable:false` 防动态图集渗色。
- **`Graphics.rect(x,y,w,h)` 是 +x/+y（y 向上）**，与 Canvas2D 相反，移植逐处翻转。`fill()/stroke()` 只处理新路径并推进 offset，可 clear() 后连续换 fillColor 分批 rect+fill。
- **Layout VERTICAL：`TOP_TO_BOTTOM = 1`（不是 0）**；`startPos=(verticalDirection - layoutAnchor.y)*baseHeight + sign*paddingY`；`fnPositionX` 在 `_isAlign=false`（默认）时返回 child.position.x 原值 → 只管 Y、保留 X，子节点 x=0 即水平居中；content `anchorY=1` 正确；`ResizeMode.CONTAINER` 自动改 content.height。
- **ScrollView 的 `view` 由 `content.parent` 推导**，只需设 `sv.content`。
- **WAV 5.5MB 超微信主包**：改 mp3（calm 64 / battle 48 / sfx 64 kbps）→ 32 clip 1493KB。
- **engine.json 矛盾配置**：physics-2d 开而 box2d 关；已连同 rich-text/profiler/particle-2d/video/webview/tiled-map/spine/dragon-bones 一并裁剪。`includeModules` 不是真实字段（Cocos 重序列化会丢弃），裁剪以 `modules.configs.defaultConfig.cache[m]._value` 为准。
- **`wx.setStorageSync` 裸真值判断触发 TS2774**（函数恒定义），必须 `typeof wx.setStorageSync === 'function'`。
- **core 导入路径**：GameManager 在 `assets/scripts/game/`、core 在 `assets/core/`，须 `../../core/*`（不是 `../core/*`）。**`levelOf`/`customName` 在 save.ts，不在 growth.ts**。
- **写 .scene 需 uuid 压缩，且分两种形式**：`compressUuid(uuid, min)` reserved = min ? 2 : 5。去横线 32 hex → 留前 reserved 个 → 剩余每 3 个一组（12bit V）→ `BASE64[V>>6]+BASE64[V&63]`。**编辑器 scene/prefab 用 reserved=5 → 23 字符；构建产物用 reserved=2 → 22 字符**（引擎 decodeUuid 只认 22）。GameManager `e1cec663-...` → 编辑器 `e1cecZjz45FNrpXoBbijNMP` / 构建 `e1zsZjz45FNrpXoBbijNMP`。官方 doc 示例是 minified 变体，勿当通用规则。
- **SpriteFrame 加载必须用子资产路径 `sprites/${name}/spriteFrame`**：png 主资产是 texture，meta `redirect` 指向 `@6c48a`(texture) 而非 `@f9941`(spriteFrame)，短路径按 SpriteFrame 加载失败。曾静默吞错导致战斗单位全不显示；加载失败必须 console.error。
- **`resources.meta` 必须 `userData.isBundle: true`**（bundleName resources），否则 resources 不是 bundle，resources.load 整体失败。Cocos 导入时自动补写。
- **check-cocos 自身约定错误会假通过**：曾按错误短路径约定重建资源路径验证错误代码而全绿；校验脚本的资源约定必须与运行时一致，且自身缺陷（uuid 单形式、引用不存在的 includeModules、无空守卫）会让检查崩溃而非报 FAIL。
- **Sprite.sizeMode 默认 TRIMMED：必须先设 CUSTOM 再赋 spriteFrame**（v3.8.8 sprite.ts 核实）。spriteFrame setter → `_applySpriteSize()` 在 TRIMMED 下 `setContentSize(rect)`（白图 4×4/png 16×16）；sizeMode setter 设 CUSTOM 时不做任何事，缩掉的尺寸保留。症状：UI 矩形全缩成点、Layout 行重叠、弹窗散架、单位 invisible。EditBox 的背景 Sprite 在设 backgroundImage 时才创建，无法提前设 → 之后恢复 field contentSize。H5 Canvas2D 无此语义（fillRect 直接给尺寸），属移植引入的 API 误用。
- **LSP 报 `Cannot find module 'cc'` 及连带 `Property 'node' does not exist` / `scheduleOnce does not exist` 属正常噪音**：LSP 未加载 Cocos 生成的 `temp/tsconfig.cocos.json` 与 cc 声明时即报（本机虽已装 Creator，LSP 仍可能不认）。用 `npm run check:cocos` 的类型桩检查替代，勿据此改代码。
- **仓库根 `project.config.json` 没有 game.js，不能直接用微信开发者工具打开运行**；真正的微信包是 Cocos 构建出的 `bear_cocos/build/wechatgame`。
- **startScene 持久化位置未查证**：工程只有一个 main.scene，构建面板通常自动选中，但构建时须目视确认 Start Scene。
- **微信横竖屏由 `game.json deviceOrientation` 决定**，来自构建面板 wechatgame `orientation`（落盘 `profiles/v2/packages/wechatgame.json`）。`portrait` 会让开发者工具强制竖屏裁切横屏内容；本作必须 `landscape`。改完须重建并复核产物 game.json。
- **适配策略 `settings.json screen.designResolution.policy` 枚举**（v3.8.8 `cocos/ui/view.ts` 核实）：`0=EXACT_FIT 1=NO_BORDER 2=SHOW_ALL 3=FIXED_HEIGHT 4=FIXED_WIDTH`。固定 1280×720 UI 必须 SHOW_ALL(2) 留黑边；NO_BORDER(1) 取 max 缩放会裁顶栏/底栏。**wechatgame builder 恒出 policy 1、构建面板无适配旋钮、project.json 双 false 无效** → `GameManager.onLoad` 首行 `view.setDesignResolutionSize(1280,720,ResolutionPolicy.SHOW_ALL)` 运行时强制（Canvas 监听 design-resolution-changed 自动重对齐）；check:cocos 有防回归断言。黑边色=相机 clearColor（main.scene `_color`，纯黑 (0,0,0)，用户拍板）。
- **微信 ES5 loose 转译破坏迭代器展开（已全面禁止数组展开语法）**：`[...x]` 被编译成 `[].concat(x)`，concat 不展开迭代器。已踩三处：BattleView restack/spawnWave（`t.root` undefined 报 setSiblingIndex、战斗不播，boot 抛错被 loadAll.catch 吞成 "resource load failed"）；**core/collection.ts reconcileUnlocks `[...set]`**（save.unlocked 变 [迭代器]→序列化 [{}]→图鉴熊全丢，"图鉴默认熊也没有"的根因）。**编辑器预览跑现代 JS 正常，仅微信坏** → 预览通过 ≠ 微信通过。规范：编译代码（scripts+core）一律禁 `[...x]`，Set/Map/迭代器用 `Array.from`、数组拼接用 `.concat`（battle/music 已改）；直接 `for...of` 安全（编译成 createForOfIteratorHelperLoose）。check:cocos 强制扫描 scripts+core 任何 `[...`，另校验 assets/core 与根 core 逐文件一致（忽略换行符）、profiles orientation=landscape。
- **ES2019+ 内置方法不被微信构建 polyfill**：babel 只转译语法不补方法；实测产物 `src/polyfills.bundle.js`（8.4KB）仅覆盖 Symbol/Map/includes/globalThis 等，**无 Object.fromEntries**。loader.ts 曾用 Object.fromEntries（iOS 12.0/12.1 JSC 无此方法，boot 即崩）→ 改 reduce。规范：禁 fromEntries/hasOwn/flat/flatMap/replaceAll/matchAll/.at/Promise.allSettled/any/BigInt/TextEncoder/lookbehind 正则等，check:cocos 强制扫描。ES2017 的 Object.values/entries 在微信最低 iOS 12 原生可用，安全。
- **导出前全量审计结论（2026-12-03，dist/audit.mjs + audit-battle.ts，dist 被 gitignore）**：14 个编译文件扫描，数组/调用/对象展开 0、ES2019+ 0、lookbehind 0、eval/Proxy/动态 import/顶层 await 0；localStorage 仅在 LocalStorageAdapter（createStorage 检测 wx 后不会实例化）；17 处 getComponent! 全部由 mkNode/mkRect 构造保证；AudioMgr new Node 已设 layer+addChild（AudioSource 无需 UITransform）；async loadAll 的 helper 已在产物 index.js 核实；240 场战斗（10 关×6 熊×4 等级）+ 存档 JSON 往返全过；旧包总体积 3402KB < 4096KB 限额。lvlv@11 为二章占位（见 DECISIONS 2026-12-01），非数据 bug。
- **texture meta 过滤模式必须写 `nearest`，`point` 是非法值（资产卫生问题，非精灵不可见的真根因）**：3.8.8 `TextureFilter` 枚举只有 `NONE/LINEAR/NEAREST`（`cocos/asset/assets/asset-enum.ts`，`NEAREST = Filter.POINT`），**没有 `POINT` 这个键**，`point` 是 2.x 旧称。非法值映射 undefined → library texture `base="undefined,undefined,2,2,0,0"` → 产物 `base="NaN,NaN,2,2,0,0"` → sampler 非法。确诊法：比对 texture `base` 有无 NaN/undefined（引擎自带纹理全是合法数字如 `2,2,2,2,0,0`）。修复：setup-cocos-assets.mjs 与 12 png.meta 改 `nearest`，check:cocos 断言同步。**因果更正**：`GameManager.ts:199` 与 `Ui.ts:77` 本就运行时 `setFilters(NEAREST,NEAREST)` 覆盖非法 sampler，故 base NaN 不必然导致精灵不可见——用户报显示正常时在跑的包 base 仍 NaN 且从未重导入。真正治好显示的是 `/spriteFrame` 子资产路径 + `Array.from` 修复（见 PORTING 问题 7/9）。`audit:build` 对此报 **WARN** 而非 FAIL。
- **审产物两条反直觉事实（曾据此误判）**：①ImageAsset `content={w:0,h:0}` 是 3.8.8 **正常**现象（library 里 71 个含引擎内置纹理全为 0），尺寸运行时从 native png 取，不代表未解码；②产物没有 `@6c48a.json` 单文件**不代表纹理缺失**，builder 按 `config.packs` 把同类子资产合并进打包 json（本例 `import/0b/0bd58d9e6.json` 含 12 条 cc.Texture2D）。`tools/audit-build.mjs` 已按 packs 解析。`imported:true` 无罪，删 library/temp 非必要。
- 本机无 rg 命令（用 grep 工具或 PowerShell Select-String）；GitHub raw 可访问（查证引擎源码用）。

## 8. Cocos 移植映射

详细实施记录、场景装配、布局坐标、uuid 算法与构建步骤见 docs/PORTING.md。Cocos 工程：`bear_cocos/`（与 H5 preview 平级），工具脚本在 `tools/`。**代码移植已全部完成，`npm run check:cocos` 全绿；剩余为用户侧构建与真机验证。**

| H5 现状 | Cocos 3.8.8 落地 | 进度 |
|---|---|---|
| core/ + data/ | `assets/core/`（8 文件零改动）+ `assets/resources/data/`（4 JSON，resources.load） | 已完成 |
| platform/storage | `assets/scripts/platform/storage.ts`（StorageAdapter + Local/Wx + createStorage 自动检测，typeof 探测） | 已完成 |
| preview/bearDraw SPRITES | `tools/export-sprites.mjs` → `assets/resources/sprites/` 12 PNG（nearest + trimType none + packable false） | 已完成 |
| preview/scenes | `assets/scripts/view/Background.ts`（Graphics 矢量重绘，10 biome + 云/粒子 update） | 已完成 |
| preview/battleView | `assets/scripts/view/BattleView.ts`（513 行，事件流回放 + 顿帧/震屏/溶解/fx/横幅） | 已完成 |
| preview/ui DOM | `assets/scripts/view/Ui.ts`（T token + 节点工厂 + UiKit：toast/modal/nameInput/detail/dialogue），全代码驱动无 Prefab | 已完成 |
| preview/audio WebAudio | `tools/export-audio.mjs` → 32 mp3（1493KB）+ `assets/scripts/game/AudioMgr.ts`（AudioSource/setScene/分离开关） | 已完成 |
| preview/main 循环 | `assets/scripts/game/GameManager.ts`（约 640 行，boot/farm/challenge/四屏面板/离线收益/解锁/升级/购买/改名/速度/静音；setTimeout→update(dt) 倒计时 + scheduleOnce） | 已完成 |
| index.html | `assets/main.scene`（20 对象：SceneAsset/Scene/Canvas/Camera/GameRoot+GameManager/SceneGlobals） | 已完成 |
| 微信 API 类型 | `assets/scripts/wx.d.ts`（最小声明） | 已完成 |
| 设计分辨率 | `settings/v2/packages/project.json` designResolution 1280×720 SHOW_ALL（**Canvas 无此属性**） | 已完成 |
| 引擎裁剪 | `settings/v2/packages/engine.json` 关 11 模块，includeModules 13 项 | 已完成 |
| 静态验证 | `tools/check-cocos.mjs`（5 组）+ `tools/cocos-check/`（cc.d.ts 桩 + strict tsc） | 已完成，全绿 |
| 微信构建 | landscape 横屏、主包 4MB（assets 1604KB） | **待用户构建** |
| 真机验收 | 渲染观感/音频听感/触摸/安全区/帧率/包体 | **待用户验证** |

## 9. 实施路线图

目标设计（单熊 1vN + solo、收集 20 熊、横屏左战斗右面板、M1 音乐）见 DESIGN.md / GDD.md。

- **一期（已完成）**：core 单熊 solo（hp×2.2/atk×1.3/spd×1.3）+ 波间回复 30% + collection 解锁/出战/商店数据模型 + save v2 迁移 + 测试重写 32 + preview 最小适配（图鉴 renderRoster + 单熊出战 chip，仍竖屏）。关卡敌人等级重调，chaos 默认出战通关曲线 lv 1/2/3/4/4/5/6/8/10/12（s1–s10）。运行时冒烟 14 检查通过。
- **二期（已完成）**：横屏 view 重写——左战斗 640×360 + 右 320px 标签面板（地图/图鉴/升级/设置），场景网格 160×90（P=4、地平线 20% 保留）；U1 地图节点路径+关卡预览、U2 熊详情弹窗、U3 音乐/音效分离（preview 独立设置键，core 不动）、U4 顿帧/像素溶解/boss 横幅。core/data 战斗逻辑零改动。横屏冒烟 17 检查通过，build ~50.7kb。
- **三期（已完成）**：M1 程序生成 12 loops——core/music.ts（LoopSpec×12 + 确定性旋律/贝斯生成 + getLoop），preview/audio 消费 LoopData 按 biome/battle 播放（鼓组/垫音/装饰音/长音/琶音），main setScene 接线（挂机 biome calm、挑战 battle 变体、boss 关 boss loop、boot 标题 loop）。战斗变体=同旋律提速×1.3+square+鼓组升档（boss 保持 150）。core/data 战斗逻辑零改动。music 9 单测 + 音乐冒烟 11 检查 + 回归 smoke6 17/smoke7 9 通过，build ~60.8kb。
- **Cocos 移植（代码已完成，待构建验证）**：审计用户自移植的 `bear_cocos/` 并修复 9 类问题（无 .scene / core 导入路径错 / levelOf 导入错 / 数据未加载 / 渲染·UI·音频全缺 / WAV 超包 / 精灵 linear 过滤 / engine.json 臃肿矛盾 / setTimeout）。产物：`assets/main.scene`、GameManager 完全重写（约 640 行）、Ui/Background/BattleView/AudioMgr 四组件、32 mp3（1493KB）、12 精灵 meta 修正、project.json designResolution、engine.json 裁剪、storage typeof 探测、`tools/check-cocos.mjs` + `tools/cocos-check/` 验证工具、package.json 三个新脚本。验证：41 测试 + typecheck + build 60.8kb + esbuild bundle + check:cocos 全绿。**剩余（用户侧）**：装 Cocos 3.8.8 + 微信开发者工具 → 打开 bear_cocos → 构建 wechatgame（确认 Start Scene=main.scene、AppID 填自己注册的（占位符 wxd1001b264cb4f3a2/wx6ac3f5090a6b99c5 不可上传）、orientation=Landscape）→ 微信开发者工具打开 `bear_cocos/build/wechatgame` → 真机预览验收 → 上传设体验版。详见 PORTING.md 阶段 7。
- **第一章内容重构（第四轮，六阶段）[已作废-第五轮网格探索转向]**：2026-12-03 第四轮转向「逃离蜂蜜血汗工厂」职场讽刺，主题保留但玩法第五轮彻底改网格探索，以下放置六阶段不再执行，仅留作历史参考。血汗工厂分阶段路线见下方 §9 末与 §10。

| 阶段 | 内容 | 关键风险 |
|---|---|---|
| 1 | **叙事与数据重包装**：~~先补 data 副本 drift 校验 + data 同步脚本~~（已完成，见下）；再改 bears/enemies/stages/story 文案 | 低。story speaker 必须逐字等于 bears.name。**更正：41 测试并非不断言文案——tests/core.test.ts:73/78/83/88 断言技能名（波间回复/蜂蜜疗愈/坚壁守护/暴风雪），:246-249 断言 unlockText；改这些文案须同步改测试** |
| 2 | **战斗架构改造（路线甲）**：battle.ts → `createBattle/step/cast` 交互式步进 | 高。41 测试重写 |
| 3 | **敌人特性 + 装备**：护甲/再生/boss双阶段；装备 3 槽位 | 中-高。存档版本迁移 |
| 4 | **蜂蜜库存 + 本章重置**：消耗恢复规则、重置流程 | 中 |
| 5 | **视觉荒诞混搭**：Background 叠加办公室元素 | 中 |
| 6 | **章节框架抽象**：Chapter 模板 | 中 |

- **血汗工厂网格探索重构（第五轮转向 + 第六轮主角/同伴细化，当前有效路线）**：2026-12-03 第五轮用户拍板玩法彻底改网格探索解谜，保留血汗工厂主题；第六轮细化为**独立主角 + 四同伴（只给技能不给属性）+ 升级/装备/气力**。设计真源 DESIGN.md 第 4 节，技术设计 §10。分阶段：

| 阶段 | 内容 | 验证门 |
|---|---|---|
| 0 | 设计文档定稿（本轮交付） | 用户批准 |
| 1 | **已完成 2026-12-03**：core 血汗工厂规则纯 TS（tower-types/tower/floor/progress/tower-save/solver）+ 61 单测（确定性战斗数学/移动/门禁卡/机关/楼层状态/同伴被动进度门/养成/逐层存档）+ 贪心 BFS 求解器验证 F10 可解；data/hero+companions+equips+floors(F10) 落地。详见 §10.10 | npm test 102 全绿 + typecheck + sync:cocos + check:cocos + build 全过 |
| 2 | F10 垂直切片：tileset 渲染 + 移动输入 + HUD + 战斗预览 + 楼梯。**美术已完成（29 图素 + 18 主角层 + boss10，§10.11）；视图第一轮已完成（MapView/MoveInput/TowerManager 最小驱动 + 最简 HUD + 点怪 toast 预览，§10.12）；第二轮待做（完整 HUD/技能按钮/战斗预览卡/形象面板/背包手动使用/剧情）** | check:cocos + build + 微信构建 + audit:build + DevTools |
| 3 | 主角养成（等级/经验/装备 3 槽位）+ 气力经济 + 主角默认技能 + 四同伴收集与主动技能（chaos 开局 / 强熊 F9 / 幻幻 F6 / 川宝 F5） | 同上 |
| 4 | 10 层内容 + 机关 + 10 新 Boss 精灵 + 全 tileset + 剧情 | 同上 + 真机 |
| 5 | 平衡求解器精调（含技能 X 值/气力经济/装备池）/ 打磨 / 音频复用 / 存档 / 发布准备 | 全链路 + 真机 |

- **阶段 1 前置工具（已完成 2026-12-03）**：`tools/sync-cocos.mjs`（`npm run sync:cocos`）同步 core→assets/core 与 data→assets/resources/data，按归一化内容比对避免 CRLF/LF 无谓改动，保留既有 meta uuid、清理孤儿副本；`check-cocos.mjs` 的 `checkCopy()` 对两组副本统一做 drift/缺失/孤儿校验（已负向验证）。另修 `export-sprites.mjs` 的 OUT_DIR 仍指向已废弃的 `assets/textures/sprites`（会造出无 meta 孤儿目录），改为 `assets/resources/sprites`，并把 SPRITES/encodePNG 导出 + main 守卫以便复用。
- **微信头像（已产出）**：`tools/export-icon.mjs`（`npm run icon [scale]`）复用 export-sprites 的 SPRITES 真源，输出 `store/icon-144.png`（144×144 RGBA PNG，1.0KB）。规格与取舍见 STYLE.md「商店头像」。
- **发布（放置版体验版已发布）**：用户已装微信开发者工具、已用自己的 AppID 构建上传并设体验版（放置版温馨蜂蜜森林内容），发布线闭环。**血汗工厂版可玩前暂停微信上传**，线上体验版保持不动。下次构建须在构建面板 GUI 重填真实 AppID（profiles 现为占位符 wx6ac3f5090a6b99c5，audit:build 会 FAIL）。完整流程/隐私指引文案/朋友测试清单见 PORTING.md 阶段 7-8。
- 之后：血汗工厂版体验版 → 正式上线 → Web/H5 → Steam → 移动端。

## 10. 血汗工厂技术设计（第五轮转向 + 第六轮主角/同伴细化；阶段 1 core 与阶段 2 美术/视图第一、二轮 + F11 教学层已落地）

玩法真源 DESIGN.md 第 4 节。本节是代码实施参考：数据模型、渲染、输入、布局、存档、测试、复用/废弃。**阶段 1 起 core 血汗工厂规则替换放置 battle/growth；§3-4 的放置战斗模型与 view 回放在血汗工厂版废弃。**

> **阶段 1 落地偏离（2026-12-03）**：血汗工厂 core 走**独立新文件**（tower-types / tower / floor / progress / tower-save / solver），放置 core/types/battle/growth **原样保留**，以保住现有 41 测试与冻结的 preview、现存 bear_cocos 视图不破坏；放置 core 待阶段 2 视图迁移时再废弃。终态仍是本节描述的替换。

### 10.1 数据模型（阶段 1 落在 core/tower-types.ts）

```
TowerStats { hp, hpMax, atk, def, qi, qiMax }   // 主角独有，无 spd（网格探索无行动条）；qi=气力
Special = 'first' | 'double' | 'vamp' | 'solid'   // 先攻/连击/吸血/坚固
EnemyInst { id, kind, name, hp, atk, def, special:Special[], exp }   // 按层内联实例化，kind 引用现有 5 杂兵精灵或 10 新 Boss
CompanionId = 'chaos' | 'mimi' | 'chuan' | 'huanhuan'   // 四同伴，小k/绿绿删除
Passive = 'brute' | 'push' | 'detect' | 'decode'        // 硬闯/稳推/识破/解码，已收集即常驻
SkillKind = 'damage' | 'heal' | 'shield' | 'pierce'     // 加伤/回血/护盾/破防
TowerSkillDef { id, name, owner:'hero'|CompanionId, kind:SkillKind, power:number, qiCost:number }
CompanionDef { id, name, species, personality, passive:Passive, skill:TowerSkillDef }
EquipSlot = 'weapon' | 'armor' | 'trinket'
EquipDef { id, name, slot:EquipSlot, atk?:number, def?:number, hpMax?:number, qiMax?:number }
TileType = floor|wall|doorY|doorB|doorR|tech|gate|illusion|crack|thorn|trap|conveyor|swamp|block|plate|stairsDown|stairsUp|tea|meal|coffee|armor|lunch|cardY|cardB|cardR|equip
Entity { id, kind:'enemy'|'boss'|'companion', pos:{x,y}, enemy?:EnemyInst, companionId?:CompanionId }
FloorDef {
  id:number, biome:string, name:string, w:number, h:number,   // 第二轮起尺寸可变（F10 已 31×23），视口固定 22×11（布局 F6 轮起 CELL 56；F2 轮 26×13，F 轮 26×14，UX 轮 22×15，第二轮 26×15）
  grid:string[],            // 字符行，静态图素（legend 见 10.2）
  start:{x,y},              // 本层入口 / 新档出生点
  entities:Entity[],        // 怪/Boss/待营救同伴（怪按 id 记已击败；同伴按 save.companions 判已收集）
  links:Record<string,string[]>,   // 开关坐标 "x,y" → 联动门坐标 "x,y"[]
  equips:Record<string,string>,    // 装备格坐标 "x,y" → equipId（grid 的 E 字符本身不带 id）
  bossId:string, storyPre?:string, storyPost?:string,
  tutorial?:boolean         // 教学层标志（F11）：全图点亮无迷雾、楼梯不受 bossDefeated 封锁、下行时重置进度
}
FloorState { defeated:string[], picked:string[], opened:string[], broken:string[], revealed:string[], explored:string[], pushed:Record<string,{x,y}> }   // explored = 战争迷雾已点亮格 "x,y"，永久保留（第二轮新增）
TowerSaveData {
  version:4, floor:number, pos:{x,y},   // v3→v4：FloorState 加 explored（第二轮）
  hp:number, qi:number,               // 只存当前值；hpMax/atk/def/qiMax 由 computeStats() 派生，避免双写漂移
  level:number, exp:number,
  supplies:{coffee,armor,lunch},      // 续命补给拾取累计 = 永久加成来源
  cards:{yellow,blue,red}, drinks:{tea,meal},
  equipment:Record<EquipSlot,string|null>,
  companions:CompanionId[],          // 已收集，开局 ['chaos']，第一章集齐 4
  heroName:string, appearance:Appearance, names:Record<string,string>, storySeen:string[],
  floors:Record<string,FloorState>, muted:boolean, musicOn:boolean, sfxOn:boolean,
  joystickOpacity:number   // 布局 F 轮新增、动态摇杆轮默认改 0.9：摇杆透明度，parseSave 夹 0.1~1；不升版本号（缺字段回退默认）
}
HeroDef { id, name, base{hpMax,atk,def,qiMax}, growth{hpMax,atk,atkEvery,def,defEvery,qiMax,qiEvery}, levelCap, expBase, expStep, skill, appearance }
TowerGameData { hero:HeroDef, companions:Record<id,CompanionDef>, equips:Record<id,EquipDef>, floors:Record<id,FloorDef>, skills:TowerSkillDef[] }
```

- **楼层数据磁盘分层（P1 轮起）**：`data/floors/index.json` = `{ version:1, order:[11,10,...] }`（manifest，决定加载顺序与入口层），`data/floors/f<id>.json` = **单个 FloorDef 对象**（不再是数组）。`core/floor-manifest.ts` 提供 `FloorIndex` / `FLOOR_INDEX_VERSION` / `floorFile(id)='f'+id` / `assembleFloors(index, files)`，按 order 还原成 `FloorDef[]` 后交给 `buildTowerData`（**签名不变**，preview 也 import core/loader）。`assembleFloors` 用 for 循环 push（禁展开），对重复 id / 缺文件 / id 不匹配抛错。**加一层 = 加一个 f<id>.json + index.order 加一个 id + tests 加一行 import**。运行时 `TowerGameData.floors` 仍是 `Record<id,FloorDef>`，`floorOf`/`stateOf` 按 id 取，规则层零影响。
- **属性单一真源**：`computeStats(save, data)` = 等级基础成长 + 装备加成 + 补给累计。存档只写 `hp`/`qi` 两个当前值，其余四项每次派生，杜绝「存档里的 atk 与实际不符」类漂移。
- **成长公式（初稿已落地）**：`hpMax = 300 + (lv-1)*10`；`atk = 15 + floor((lv-1)/2)`；`def = 10 + floor((lv-1)/3)`；`qiMax = 10 + floor((lv-1)/4)`；`expNeed(lv) = 20 + (lv-1)*15`；上限 20。升级补满气力、并按 hpMax 增量补当前 HP。
- **形象自定义**：`Appearance { gender:'male'|'female', fur:FurId, hair:HairId }`，FurId 8 值 / HairId 8 值（见 STYLE），SaveData.appearance 持久化，默认 = super bear 出厂组合 `{male, gold, flat}`。**只主角**可自定义。渲染走**分层合成**（身体 8 + 发型 8 + 性别 2 = 18 张 PNG，运行时叠 3 层 Sprite，见 §10.3），非预生成 128 组合。
- **canon 名不受 ≤8 字限制**：`displayName()` 对默认名直接返回 canon（`super bear` 10 字符），只有玩家自定义名走 `cleanName()`（trim + 截断 8）。
- 道具编码进 grid 字符（picked 按坐标记）；怪/Boss/同伴在 entities。**装备格例外**：grid 只标 `E`，具体件号查 `FloorDef.equips["x,y"]`。
- `FloorState` 去掉 `frozen`（绿绿静滞已删，传送带/泥沼改纯移动谜题）。`pushed` 键是重箱**原始**格坐标，值是当前格坐标；再次推动时更新同一条目，不留陈旧映射。
- 存档键新 `crazy_big_bear_tower_v1`，**SAVE_VERSION=4**（第二轮 v3→v4 加 explored；**布局 F 轮加 joystickOpacity 不升版本**，`parseSave` 用 `num(d.joystickOpacity, 0.6)` 回退，旧 v4 档自动补默认），**旧放置档 `crazy_big_bear_save_v1` 不动**（不同游戏，无迁移）。**`resetProgress` 是原地突变 `next`，只清进度字段 → joystickOpacity 天然被保留，tower.ts 无需改**。
- **`START_FLOOR = 11`**（F11 教学层为入口），`defaultSave(data, startFloor = START_FLOOR)` 带可选第二参 → 测试用 `atF10(data)` helper 直接取 F10 夹具，不必依赖楼层数组顺序。

### 10.2 图素字符 legend（grid）

```
# 墙   . 地板   > 楼梯下   < 楼梯上
1 黄门   2 蓝门   3 红门   T 密码门   G 联动门   I 幻象墙   C 裂纹墙
^ 荆棘   X 隐藏陷阱   P 重箱   O 开关   ~ 泥沼
U/D/L/R 传送带(上/下/左/右)
h 奶茶   H 大餐   a 浓咖啡(攻+2)   d 劳保护具(防+2)   l 便当零食(HP上限+50)
y/b/r 门禁卡(黄/蓝/红)   E 装备
```
怪/Boss/待营救同伴不进 grid，在 entities 列表按坐标放置。

> **legend 冲突已修（阶段 1）**：原草案用 `D/B/R` 表门、`u/d/l/r` 表传送带，与道具 `d`(劳保护具)/`l`(便当)/`r`(红卡) 撞字符。现门改数字 `1/2/3`、传送带改大写 `U/D/L/R`，**29 个字符互不重复 → 26 个 TileType**（传送带四向共用一个 type），`tests/tower.test.ts` 有全字符合法性断言。逐字符 → token → 色值映射见 STYLE.md「血汗工厂图素 token」表（阶段 2 export-tiles 的出图依据，共 29 张）。


### 10.3 渲染（tileset 精灵，TiledMap 不可用）

- **`engine.json` 已裁剪 `tiled-map` 模块**（check-cocos.mjs 强制校验 false）→ Cocos TiledMap 不可用。网格地图用 **tileset PNG 精灵**：每图素 16×16 源，scale 3.5 → 56px（F6 起；整数倍要求放宽，设备 SHOW_ALL 缩放本就非整数）。**视口固定 22×11 格 = 1232×616**（布局 F6 轮起；F2 轮 26×13 = 1248×624，F 轮 26×14 = 1248×672，UX 轮 22×15 = 1056×720，第二轮 26×15 = 1248×720），顶部另留 **96px 双行黑边**放全部 HUD（动态摇杆左半屏浮现，见 §10.4），地图本体可大于视口（F10 已 31×23 = 713 格），靠摄像机跟随 + 视口剔除呈现。
- 新工具 `tools/export-tiles.mjs`（`npm run tiles:cocos`）复用 `tools/png-meta.mjs` 的纯 Node PNG 编码器（crc32/chunk/encodePNG）+ image meta 生成（保留既有 uuid）生成图素，输出 `assets/resources/tiles/`，meta 同精灵规格（nearest + trimType none + packable false）。字符画真源 `tools/art/tiles.mjs`（29 图素 + TILE_LEGEND），主角分层真源 `tools/art/hero.mjs`（18 层，`npm run hero:cocos`）。
- 渲染为 Sprite 节点铺网格容器，**脏标记增量更新**（只重绘变化的格，避免每帧全量）。角色（熊/怪/Boss）用现有精灵管线，16×16 scale 3 与图素对齐。
- **已落地 `view/MapView.ts`（第二轮重写，UX 轮加 fx 层，布局 F 轮改视口）**：`CELL=56`、`VIEW_W=22`、`VIEW_H=11`（F6 轮放大；F2 轮 48/26/13）；新增 **`world` 容器**，`tiles`/`entities`/`hero`/`fx` 四层改为其子节点（**fx 在 hero 之后 → 特效渲染最上层且随摄像机移动**）。`render(floor,st,save,data)` 先 `updateCamera(save.pos)`，再逐格算 **`vis = isExplored(st,x,y) && inView(x,y)`**，`key = vis ? 'tile:'+tileFile(...) : 'hidden'`，非 vis 一律 `node.active=false`（**战争迷雾与视口外格视觉相同，共用一个 key**）。`buildCells(w,h)` 仅楼层尺寸变化时重建，格子建在 world 局部坐标 `(x*CELL, -y*CELL)`（左上原点、y 向下为负）且初始 `active=false`；`this.node` 的 contentSize 设为**视口** 1232×616 而非全图。
- **摄像机整格吸附（无 Mask 方案）**：`camX = clamp(pos.x - floor(VIEW_W/2), 0, gw-VIEW_W)`、`camY = clamp(pos.y - floor(VIEW_H/2), 0, gh-VIEW_H)`；**`spanX = min(gw, VIEW_W)`、`spanY = min(gh, VIEW_H)`**，`ox = -(camX + (spanX-1)/2)*CELL`、`oy = (camY + (spanY-1)/2)*CELL`；`world.setPosition(ox,oy,0)`。camX/camY 恒整数 → 整格吸附、像素锐利。26 与 14 均为偶数 → 主角水平/垂直各偏中心 +0.5 CELL（可接受，换整格吸附像素锐利）。`cellAt(lx,ly)` = `round((lx-ox)/CELL), round((oy-ly)/CELL)`；`cellCenter(p)` = `{x: p.x*CELL+ox, y: -p.y*CELL+oy}`（**map-node 空间，含 ox/oy；fx 格子局部坐标用 `(x*CELL,-y*CELL)` 不含 ox/oy，两者勿混**）。
- **小于视口的地图必须居中（F11 教学层驱动）**：原公式用固定 `VIEW_W/VIEW_H` 算偏移，地图比视口小时 camX/camY 恒 0 → 整张图贴在左上角、右下大片黑边。改用 `spanX/spanY = min(gw|gh, VIEW_W|VIEW_H)` 后：`gw ≤ VIEW_W` 时 camX=0 且 spanX=gw → 水平居中；`gw > VIEW_W` 时 spanX=VIEW_W → 退化为原跟随公式，**大地图行为逐字不变**。F11 21×11 = 1176×616 在 1232×616 视口内左右各 28px 黑边居中、上下贴满（**F6 CELL 56 / VIEW 22×11 后 21≤22、11≤11 仍一屏全见，公式无需改**）。
- **必须做视口剔除，不能只靠摄像机夹紧**：世界地图 31×23 > 视口 22×11，无 Mask 时视口外格子会溢出绘制到地图外。剔除后摄像机移动只有边界格 key 变化，脏标记增量优化仍有效。实体层同样双重剔除（`isExplored` + camX/camY 范围）。
- **实体节点池**：`entPool: Node[]` 复用节点 + `active` 开关，不用 `destroyAllChildren()`（Cocos 延迟到帧末销毁，每步重建会有一帧新旧共存 + 节点 churn）。
- **字符→图素文件映射收敛在 `core/tile-art.ts`**（`TILE_FILES` 26 项 + `CONVEYOR_FILES` 4 向 + `tileFile(floor,st,x,y)`），MapView 与 check:cocos 第 6 组共用同一真源，避免两处硬编码漂移。放 core 而非 view 的理由：可被 vitest 直接单测（7 新增），且 gate 能解析校验。
- **陷阱视觉规则必须自己判**：`core/floor.ts` 的 `tileAt()` 对陷阱语义与美术意图相反（raw `trap` 且已揭示 → 返回 `'floor'`，未揭示 → 返回 `'trap'`）。`tileFile()` 改为：raw 是 trap 时，revealed → 画 `trap`（红 X），未揭示 → 画 `floor`（隐藏）。幻象墙无需特判（未揭示 tileAt 返回 `illusion`，与 wall 同图；揭示后返回 `floor`）。
- **Background AMBIENT 本轮不可行**：29 图素全不透明自包含，铺满视口 1232×616 后背景完全被遮 → 地图外框改用纯色 `T.ink`，氛围延后（需改到顶黑边区或让图素带透明）。
- 加载路径 `tiles/${name}/spriteFrame` 子资产（同精灵坑）；Sprite 先 sizeMode=CUSTOM 再赋 spriteFrame。
- **主角形象分层合成**：主角节点下叠 3 个 Sprite 子节点（身体层 fur baked / 发型层透明 overlay / 性别细节层），按 `appearance{gender,fur,hair}` 选对应 spriteFrame；换装只换子节点 spriteFrame，不重建节点。身体 8 + 发型 8 + 性别 2 = 18 张 PNG（`assets/resources/sprites/hero/`），同精灵 meta 规格。**不用 Sprite.color 调色**（multiply tint 不能黑变白），毛色 baked 进身体 PNG。

### 10.4 输入（动态摇杆轮重写：`view/MoveInput.ts`，左半屏浮现摇杆 + 键盘，去点按）

`init(onDir: (d: Dir) => boolean, joyParent: Node)` 注册全局 `input.on` 五事件（KEY_DOWN + TOUCH_START/MOVE/END/CANCEL），`onDestroy` 全部 off。**全部走全局 input（不用 node 级 TOUCH_START），不收 map/onTap 参数**（动态摇杆轮，见 §10.23）：
- **动态摇杆（默认隐藏，左半屏指尖浮现，空心细描边）**：`buildJoystick(joyParent)` 建 base（160×160，Graphics 圆 r70，**lineWidth 2 只描边 `T.textHi` 不填充**）+ knob 子节点（56×56，Graphics 圆 r26，**lineWidth 2 描边 `T.textHi` + 微填充 `new Color(textHi.r,g,b,40)`**），**初始 `base.active=false`（隐藏）**。空心细环风格（用户参考图：细白环 + 细环微填充 knob），不再实心圆盘挡视野（胶囊安全区轮，见 §10.24）。`onTouchStart` 用 `localOf(e)`（`getUILocation` → `convertToNodeSpaceAR`）判 **`local.x < 0` → 左半屏**（mapView 居中，mv-local x<0 ⟺ 设计坐标 x<640）：`joyBase.setPosition(local.x, local.y)` 移到指尖、`active=true`、按 `joyOpacity`（默认 0.9）设 UIOpacity、记 `joyTouchId=e.getID()`、`held=true`、清 curDir/acc/repeatPaused → `applyJoy(0,0)`（knob 居中，**按下不动，须拖拽过死区才走**）。**右半屏（local.x≥0）直接 return，不浮现**。base 是 mv 末子节点 → 渲染在地图之上。
- **全局 input + 单触摸 ID 跟踪（保留固定摇杆轮的根因修复）**：旧 F 轮 node 级 TOUCH_START + 全局 MOVE/END 混合致「拖不住、单击跳位」；现全部全局 `input.on`，`onTouchMove` 仅 `held && e.getID()===joyTouchId` 才喂 `applyJoy(local - joyBase.position)`（joyBase.position 即浮现点）；`onTouchEnd/Cancel` ID 匹配才 `releaseJoy`。**显式左半屏命中 + ID 跟踪绕开节点传播与吞触摸**。
- **`applyJoy(v)`**：`dist ≤ JOY_DEAD(12)` → knob 归零 + `curDir=null`，否则 knob 夹到 `JOY_R(56)`、取主轴方向，**换向时立即 `onDir` 一次**并重置 acc/repeatPaused。
- **摇杆自动连走 `update(dt)`**：`held && curDir && !repeatPaused` 时累加 acc，`while (acc >= JOY_INTERVAL(0.18))` 发 `onDir`；**`onDir` 返回 `moved:boolean`，被挡（`!moved`）即 `repeatPaused=true; break`**（否则每 0.18s 弹一次 toast 刷屏），换向或松手清除。
- **松手消失 `releaseJoy()`**：清 held/joyTouchId/curDir/acc/repeatPaused + knob 归零 + **`joyBase.active=false`（隐藏）**。无淡出 tween（松手即藏）。**透明度 `setJoyOpacity(v)` 夹 0.1..1**，浮现时实时改 UIOpacity；`setActive(v)` 门控 playing：v=true 保持隐藏（待触摸浮现），v=false `releaseJoy()` 藏摇杆。
- **桌面方向键 / WASD**：全局 `input.on(Input.EventType.KEY_DOWN)`，用 `EventKeyboard.keyCode` 比对 `KeyCode.ARROW_*` 与 `KeyCode.KEY_A/D/S/W`（3.8.8 字母键枚举名是 `KEY_x` 不是 `x`，已查引擎源码核实）。
- **点按移动已删（固定摇杆轮起保留）**：`doTap`/`dirOf`（TowerManager）与 `onTap`/`cellAt`/`clickedThisFrame`/`TAP_MAX`/`JOY_HALF_X`（MoveInput）均无；`Pos` import 已从 TowerManager 删。撞怪仍由 `doMove` 进入时弹 `showCombatPreview`（`doMove(dir, skills?)` 中 `skills===undefined` 表示玩家移动需拦截，数组表示已确认战斗），**不支持点怪预览/点相邻格走**。`Ui.clickedThisFrame()` 仍导出但无消费者（保留无害）。
- **技能不常驻**：无 `skillRow`/`selected` 字段。技能横排点选叠加在 `showCombatPreview` 弹窗内（108×40，默认预选 `bestSkillCombo`），「进攻」先 `close()` 再 `doMove(dir, chosen)`。**无角色切换**（移动的是主角，同伴被动常驻）。
- **弹窗门控移动**：`doMove` 开头 `if (this.ui.modalActive || this.ui.dialogueActive) return false;`（`UiKit.modalActive` 由 `mask()`/`closeModal()` 维护），防摇杆按住时弹窗每 0.18s 反复重建。
- **坑**：`Component` 基类有 `start?()` 生命周期，子类私有字段命名 `start` 会触发 TS2416/TS2740/TS2345。新增 Component 子类避免用 `start`/`update`/`name`/`node`/`enabled` 作字段名（`update(dt)` 作方法允许）。`EventTouch.getID()` cc.d.ts 桩已补（固定摇杆轮，新 cc API 必须同步补桩否则 check:cocos 第二段 tsc FAIL）。

### 10.5 布局（1280×720，中心原点；布局 F2 轮起顶黑边 96px 双行；F6 轮起地图 22×11 CELL 56）

**第一轮（已废弃）**：topbar 1280×48 + mapFrame 660×660 + 常驻右面板 560×672。**第二轮（已废弃）**：全屏地图 1248×720 + 覆盖 HUD（hudL/hudR 半透明浮在地图上、左下 D-pad、右下技能排）。**UX 轮（已废弃）**：左侧栏 224px + 地图 22×15 满高。**布局 F 轮（已被 F2 修订）**：顶黑边 48px 单行 + 地图 26×14，同伴/图标/播报浮地图。用户看 F 轮截图给箭头三处移动（角色块下移左、门禁卡下移右、图标上移进黑边）→ **F2 轮改顶黑边 96px 双行 + 地图 26×13，全部 HUD 进黑边、零浮层遮地图**（question 确认「永久预留双行黑边」，因 F10 大地图铺满视口时浮层会遮地图顶行）。**F6 轮 CELL 48→56、视口 22×11 = 1232×616**（用户红框「地图可以再大一些」，question 确认保教学层一屏）。

**F2 轮实际落地坐标（TowerManager.buildRoot，中心原点；bar 子节点为 bar 局部坐标，row1 y=+24 / row2 y=-24）**：

| 节点 | 尺寸 | 位置 | 内容 |
|---|---|---|---|
| bg | 1280×720 | (0,0) | `T.ink` |
| mapView | **1232×616** | **(0,MAP_Y=-48)** | 挂 MapView + MoveInput，视口 22×11 格 @CELL 56（F6），上下各 4px 黑边，完全不被遮挡 |
| topBar | **1280×96** | **(0,312)** | 底 `T.ink` + **row1 整行 `T.bgPanel` 绿面板**（1280×48 @bar y=+24，F5 色块区分，**无画线**）；row2 纯黑（`TOP_H=96`，双行各 48） |
| ├ floorLb | w170 | (-555,+24) | 15px goldHi bold 左对齐，楼层 |
| ├ goalLb | w190 | (140,+24) | 12px green 左对齐，楼层目标（胶囊安全区轮收窄左移） |
| ├ skipBtn | 40×40 | (CAPSULE_SAFE_X-78=362,+24) | 16px「跳」，**仅 `floor.tutorial` 时 active** |
| ├ menuBtn | 40×40 | (CAPSULE_SAFE_X-30=410,+24) | 22px「≡」→ showMenu |
| ├ nameLb | w160 | (-540,-24) | 15px goldHi bold，主角名 |
| ├ statLb | w170 | (-360,-24) | 13px text，Lv/攻/防 |
| ├ hpBar+hpLb | 150×14 | (-180,-24) | 填充 `T.green` + 11px 数值叠条上 |
| ├ qiBar+qiLb | 110×10 | (-30,-24) | 填充 `T.blue` + 10px 数值叠条上 |
| ├ cardLb | w160 | (120,-24) | 12px textDim，门禁卡（胶囊安全区轮左移） |
| └ companionRow | **140×40** | **(CAPSULE_SAFE_X-80=360,-24)** | 已收集同伴 **30px 头像间距 6** 居中；**空时不显示** |
| msgLb | w1000 | **(0,-336) root 层** | 13px textHi wrap 左对齐 **outline 2 无底**，事件末 **3 行**，`showMsg` 2s 后 0.4s 淡出 |
| banner | — | (0,210) root 层 | 26px bold outline3 横幅（技能名/升级/营救/进层），tween 淡入淡出 |
| 动态摇杆 | base r70 / knob r26（160×160） | 默认隐藏，左半屏指尖浮现（map 末子节点） | 按住左半屏浮现、拖拽连走、松手即藏，**空心细描边环**，透明度默认 0.9，见 §10.4 |

**微信胶囊安全区（胶囊安全区轮，见 §10.24）**：微信原生胶囊按钮（••• ◉）固定占屏幕右上角，SHOW_ALL 换算到 bar 局部约 **x≥440、y -20..+42**（小屏机型胶囊更宽，故预留到 440）。`const CAPSULE_SAFE_X = 440`，**右簇（menuBtn/skipBtn/companionRow）全部用 `CAPSULE_SAFE_X - offset` 定位**（-30/-78/-80），goalLb 收窄 w190@140、cardLb 左移 @120，使 row1/row2 右缘 ≤430 < 440，胶囊不再盖住可点按钮与同伴头像。gate 第 9 组钉住 CAPSULE_SAFE_X 与三个 offset。

**HP/气力条实现 `mkBar(parent,w,h,x,y,fill)`**：底 `mkRect(w,h,x,y,T.ink)`；填充 `mkRect(w,h,x-w/2,y,fill)` 后设 `UITransform.anchorX=0`；`set(r)` 调 `setContentSize(clamp01(r)*w, h)` → 从左向右增长。**无需 Graphics**。

**同伴头像 `mkPortrait(parent,owner,size,x,y)`**：Sprite sizeMode 先 CUSTOM；`owner==='hero'` → `frames['hero:body-'+appearance.fur]`，否则 `frames['ent:'+companions[owner].species]`；缺帧回退 `whiteFrame()` + `T.bgCardHi`。用于 companionRow(30)、showCompanions(44)。**零新美术**（species 精灵已加载）。

**标题界面 `showTitle`**：全屏背景 Sprite `bg:title`（**现 = 用户 AI 最终 key art `title-bg.png` 960×540 linear 374KB（160 色量化）**，`bg:import` 导入，见 §10.27/§10.32；程序化 bg:hd / 160×90 像素 bg:cocos 仅回退；缺帧回退 whiteFrame+`T.bgDeep`）+ **`audio.setScene('title', false)` 起标题音乐**（§10.32）+ swallow 触摸（TOUCH_START/END `propagationStopped=true`）；**「快跑啊大熊」54 bold goldHi outline3 @210、副标题「血汗工厂」28 bold blood outline2 @160 + 静态血迹垂滴**（改名轮 §10.28、血迹轮 §10.29、加大+火星回归 §10.30）；**居中像素主角预览已删除**；**仅火星特效层**（14 火星 repeatForever + titleFx/stopTitleFx 清理；全屏警报脉冲/标题呼吸保持移除，§10.29/§10.30）；按钮 280 宽从 y=-60 起：有存档→「继续冒险」(primary,→startGame(false))+「重新开始」(→modal 确认→startGame(true))，无存档→「开始游戏」(→startGame(true))；再「玩法说明」(→showHelp)+「声音 开/关」(→toggleMute+showTitle)。末尾把 ui 三个 root `setSiblingIndex` 提到标题之上（说明弹窗可见）。`playing=false` 门控 doMove/doTap/doSkipTutorial（键盘是全局 input，吞触摸挡不住）。`startGame(fresh)` 才 exploreCurrent/persist/playing=true/销毁标题/refresh。**菜单「返回主界面」（F8-a）= persist+playing=false+closeModal+showTitle**，标题覆盖地图之上无需销毁地图。

**装备/背包/同伴/操作说明/形象/重开全走弹窗**，复用 `UiKit.detail(build, h)`：

| 弹窗 | 高度 | 内容 |
|---|---|---|
| showMenu | 584 | 标题 @225 + **7 按钮** 260×46 自 y=170 步长 54（装备/背包/同伴/操作说明/声音开关/重开本档/**返回主界面**）+ **摇杆透明度**标签 @**-204** + 30/60/90% 三预设 90×36 @y=**-244** |
| showEquip | — | 3 槽（weapon/armor/trinket）+ 加成汇总 |
| showInventory | — | 奶茶/大餐**手动使用按钮** + 补给/门禁卡展示 |
| showCompanions | — | **每行 44px 头像** + 被动 `PASSIVE_TEXT` + 主动技能 |
| showHelp | — | **9 行**说明（移动「按住左半屏浮现摇杆拖动连走 / 方向键 WASD」、技能不常驻撞怪弹窗点选、菜单 ≡ 内调摇杆透明度 + 迷雾规则 + F11 教学层全图点亮/收获不带入 F10/可跳过 + Boss 门教学层除外） |
| showCombatPreview | 460 | 怪属性 / 裸装结果 / **技能横排 108×40 点选叠加（默认预选 bestSkillCombo）+ 实时损失/可胜** / 当前气力 / 进攻（仅相邻，先 close 再 doMove）/ 返回 |

色值全复用 STYLE token，**无新色**。

### 10.6 战斗 core（确定性 + 技能可选修正，阶段 1 已落地 core/tower.ts）

`resolveCombat(stats, enemy, skills?, owned?) -> { canWin, loss, turns, qiCost, myDmg, eDmg, heal, block }`：**统一逐回合整数模拟**（普通怪也走模拟，结果与闭式公式一致，已测），无 rng。`block` 取值 `noDamage|lethal|vampStall|qi|owner`，供 UI 直接提示。

结算顺序（已定稿，避免歧义）：
1. 校验技能归属（`owned` 未含该技能 → `owner`），累加 qiCost；`qiCost > stats.qi` → `qi`。
2. `eDef = max(0, 怪防 − pierce)`；`base = max(0, 我攻 − eDef)`。
3. **坚固只减半基础输出**：`base > 0` 时 `base = max(1, floor(base/2))`；`base = 0` 时不触发 min 1（否则凭空造出伤害）。
4. `myDmg = base + damage技能power`（技能加伤在减半**之后**叠加）；`myDmg <= 0` → `noDamage`。
5. `eDmg = max(0, 怪攻 − 我防) × (连击 ? 2 : 1)`；`vampHeal = floor(eDmg × 0.5)`。**`vampHeal >= myDmg` → `vampStall`**（怪永远打不死，直接判不可战胜，不进循环）。
6. `有效HP = min(hpMax, 当前HP + heal技能power)`。**heal 是战前抬升当前 HP、上限 hpMax**（满血时放 heal 无收益，预览会如实显示 heal=0）。
7. 逐回合：先攻则开局先吃一次 eDmg；每回合我打 myDmg，怪未死则回敬 eDmg 并回 vampHeal；怪死即止。上限 10000 回合兜底。
8. `loss = max(0, loss − shield技能power)`；`canWin = loss < 有效HP`（**严格小于**，loss ≥ HP 禁止进入）。

`bestSkillCombo(stats, enemy, owned)`：枚举 owned 子集（≤10 个 → ≤1024），取**能赢且 qiCost 最小**的组合，同费取 loss 最小；裸装能赢则返回空数组。求解器与 UI「推荐技能」共用。

移动结算：**每「玩家主动一步」qi+1（上限 qiMax）**；被挡的一步不回复，**传送带/泥沼的强制滑行不回复**（避免滑行链刷气力）。撞怪结算顺序 = 扣 qiCost → 扣 loss → 记 defeated → gainExp（升级会补满气力）→ qi+1。

### 10.7 测试（tests/tower.test.ts，87 血汗工厂 / 全库 128 全绿）

已覆盖：战斗数学（普通 + 先攻/连击/吸血/坚固 + 三特殊叠加 + noDamage/vampStall/lethal）、技能四型修正与 qi/owner 拒绝、bestSkillCombo 最省费、气力随主动步恢复与上限、滑行不回复、移动/墙/边界、门禁卡消耗与缺卡阻挡、道具按坐标只拾一次、Boss 门与楼梯门、撞怪结算与升级、荆棘/陷阱（chaos 免疫、川宝揭示、只伤一次）、裂纹墙/幻象墙/密码门/重箱/开关/联动门的同伴进度门、推箱撞墙阻挡、推箱压开关开门、传送带链式滑行、泥沼冰面滑出、滑行遇墙停、同伴营救去重、装备格、致死机关 dead 标志、存档往返/损坏/版本/ hostile 字段守卫/cloneSave 深拷贝/canon 名与自定义名、**F10 31×23 与 legend 合法性**、**F10 求解器通关 + 跨次确定性**、楼梯跨层。

**第二轮新增 7 测试（`describe('tower-fog')`）**：视野公式（lv1/5/10/20 × 川宝）、exploreAround 方形 + 边界裁剪、exploreCurrent 出生点、step 点亮邻域、descend 点亮新层、explored 存档往返 + cloneSave 深拷贝、corrupt explored 守卫。

**第二轮测试抗布局变更改造**：删除 `TO_CARD` 常量；黄门/楼梯门/Boss战/技能/不可胜 5 个测试改为**直接设 `save.pos`**（不再依赖走位路径）；3 处 FloorState 夹具加 `explored`；版本断言 3→4；grid 断言 13×13→31×23；solveFloor 预算 4000→20000；solver 终点 pos {6,11}→{15,21}；tileFile stairs-down 抽查点同步。

**F11 轮新增 11 测试（`describe('tower-tutorial')`）**：F11 存在 + tutorial/bossId''/21×11/行宽 + `START_FLOOR===11` + `defaultSave(DATA).floor===11` + F10 无 tutorial；exploreCurrent 点亮全图 231 格；exploreAll 幂等 + 边界裁剪；教学怪裸装 loss319 lethal / heroStrike loss55 qi3；bestSkillCombo 推荐 `['heroStrike']`；无技能撞怪被挡且 hp 不变 / 带技能 hp245 且 exp0 不升级；教学层楼梯不被 bossAlive 挡；下行重置进度但保留身份（heroName/appearance/names/muted/musicOn/sfxOn）；skipTutorial 等效下行且不改动原 save；非教学层 / 无下层时 skipTutorial 返回 null；**F11 求解器端到端通关并落在重置后的 F10**。

**F11 轮测试夹具改造（`START_FLOOR` 10→11 的连带影响）**：`mkFloor()` 工厂默认 `id:10`，所有自定义 fixture 都是 F10 → 新增 **`const atF10 = (data = DATA) => defaultSave(data, 10)`**，约 20 处 `defaultSave(data)` 与 18 处 F10 相关的 `defaultSave(DATA)` 全部改走 helper；**楼层无关的 14 处 `defaultSave(DATA)` 保持不变**（progress/save/vision）。`FLOORS[0]` 原被当 F10 用了 5 处 → F11 前置后改为顶层常量 **`F10 = DATA.floors['10']` / `F11 = DATA.floors['11']`** 按 id 取，不再依赖数组顺序。`parseSave('{"version":2}').floor` 断言 10→11。**P1 轮夹具入口改造**：`import floorsRaw from '../data/floors.json'` 改为逐层静态 import（`data/floors/index.json` + `f11.json` + `f10.json`）→ `const FLOORS = assembleFloors(FLOOR_INDEX, { f11, f10 })`，与运行时走同一条 core 路径；`F10`/`F11` 按 id 取的写法不变。

旧放置 battle/growth/collection/sprites 32 测试与 music 9 测试**原样保留全绿**（放置 core 未动）。新美术（29 图素 + 18 主角层 + 13 精灵含 boss10）校验在 **check:cocos 第 6 组**：字符画 16×16/调色板覆盖、TILE_LEGEND 与 core/floor.ts 逐字符一致、fur/hair/gender id 与 core/tower-types.ts union 一致、60 PNG 实测 16×16、楼层 entity kind 有对应精灵、**`core/tile-art.ts` 的 TILE_FILES 覆盖全部 26 TileType + 4 传送带方向**。放 check:cocos 而非 vitest 因 tsconfig 无 allowJs，tests 引 .mjs 会破坏 typecheck。

**阶段 2 视图新增 7 测试（`describe('tile-art visual mapping')`）**：ART_FILES 29 名单、26 TileType 覆盖且并集恰为 29、隐藏/揭示陷阱视觉、幻象墙揭示前后、传送带四向、推箱原格与目标格、picked/opened/broken → floor、F10 全格可解析 + 三点抽查。

**布局 F 轮新增 1 测试 + 3 处断言（血汗工厂 86→87 / 全库 127→128）**：defaultSave `joystickOpacity===0.6`；hostile JSON `joystickOpacity:9` → 夹 1；新增 `clamps joystick opacity and defaults missing values`（缺字段 0.6 / 0→0.1 / "x"→0.6）；教学层重置测试加 `save.joystickOpacity=0.9` 并断言重置后保留（`resetProgress` 原地突变天然保留，tower.ts 未改）。

### 10.8 复用 / 废弃 / 重新引入（代码层）

**复用**：core/rng、core/music、core/save 取名链路（customName/nameFor）、platform/storage、Ui.ts（token/工厂/UiKit）、AudioMgr、export-sprites PNG 编码器、check-cocos/audit-build/sync-cocos、tests 框架、微信构建链路。**Background.ts AMBIENT 本轮未复用**（图素全不透明会遮住背景，见 §10.3）。
**废弃**：core/battle.ts、core/growth.ts（放置经济）、core/collection.ts 放置解锁逻辑（改同伴收集）、StageDef/waves、BattleView.ts、GameManager 挂机循环（**Cocos 旧入口已于 2026-12-04 物理删除**：GameManager.ts/BattleView.ts/Background.ts 各含 meta 共 6 文件删除 + main.scene 摘除组件引用，GameRoot 只剩 TowerManager；旧 core/data 与 preview 仍保留供冻结蓝本与 32 测试，见 §10.21）、preview（已冻结）、小k/绿绿数据与精灵占用。
**重新引入（血汗工厂新实现，不复用旧放置代码）**：装备 3 槽位、等级/经验成长。
**新增（阶段 1 已落地）**：core/tower-types.ts（数据模型）、core/tower.ts（战斗 + 移动/机关）、core/floor.ts（grid 解析 + 楼层状态）、core/progress.ts（等级/装备/气力/补给/技能）、core/tower-save.ts（存档 v3 + cloneSave + 取名；**第二轮升 v4**）、core/solver.ts（贪心 + BFS 求解器）、core/loader.ts 追加 `buildTowerData()`、data/hero.json、data/companions.json、data/equips.json、data/floors.json（F10；**P1 轮起拆为 data/floors/index.json + f<id>.json**）、tests/tower.test.ts。
**新增（阶段 2 美术已落地）**：tools/png-meta.mjs（共享 PNG 编码器 + image meta + 字符画校验 + 翻转/旋转）、tools/art/tiles.mjs（29 图素）、tools/art/hero.mjs（18 主角层）、tools/export-tiles.mjs、tools/export-hero.mjs、export-sprites 追加 `boss10`（F10 金牌主管）并改为写 PNG+meta。
**新增（阶段 2 视图第一轮已落地）**：core/tile-art.ts（字符→图素文件单一真源）、view/MapView.ts（网格 + 实体节点池 + 主角分层）、view/MoveInput.ts（D-pad/滑动/键盘/点格）、game/TowerManager.ts（最小驱动：加载/存档/HUD/移动结算/事件播报/重开）；core/tower-save.ts 导出 `FUR_IDS`/`HAIR_IDS`/`GENDER_IDS`（原私有 FURS/HAIRS 改名，供加载 18 层用）；tools/cocos-check/cc.d.ts 补 KeyCode/EventKeyboard/Input.EventType.KEY_DOWN|KEY_UP/UITransform.convertToNodeSpaceAR 桩。
**新增（阶段 2 视图第二轮已落地）**：core 迷雾层（`FloorState.explored` + `isExplored`/`exploreAround`/`exploreCurrent` + `visionRadius` + `VISION_BASE/PER_LEVELS/DETECT_BONUS`，存档 v3→v4）；F10 重做 31×23（`dist/gen-f10.mjs` 生成器，gitignored）；solver `seen` 改 `Record<string,boolean>` + maxNodes 600→3000；MapView 重写（world 容器 + 摄像机整格吸附 + 迷雾/视口双剔除）；TowerManager 重写（全屏覆盖 HUD + mkBar + 技能排 + 6 弹窗 + 战斗预览卡）；MoveInput `clickedThisFrame` 守卫；check-cocos 第 7 组 24 条新断言。
**新增（F11 教学层已落地）**：`FloorDef.tutorial?: boolean`；`core/floor.ts` 导出 **`exploreAll(floor,st)`**（全图 addOnce，教学层无迷雾）；`core/tower-save.ts` **`START_FLOOR` 10→11** + `defaultSave(data, startFloor = START_FLOOR)`；`core/tower.ts` 私有 **`resetProgress(next,data)`**（清 hp/qi/level/exp/supplies/cards/drinks/equipment/companions/floors/storySeen，**保留 heroName/appearance/names/muted/musicOn/sfxOn**）+ `descend` 里 `if (from.tutorial) resetProgress(...)` + `exploreCurrent` 教学层走 exploreAll + 导出 **`skipTutorial(save,data): TowerSaveData|null`** + stairsDown 门改 `if (!floor.tutorial && !bossDefeated(...))`；**`core/solver.ts` 三处改造**（见 §10.14）；`data/floors.json` 前置 F11（`dist/gen-f11.mjs` 生成器，gitignored；**P1 轮起为 index.order 前置 11 + 独立 f11.json**）；MapView `spanX/spanY` 小地图居中；TowerManager `skipBtn` + `doSkipTutorial` + 教学目标文案 + 重开/死亡/说明文案 F10→F11；check-cocos **第 8 组 28 条新断言**。
**新增（试玩 UX 反馈轮已落地）**：view/MoveInput.ts 重写（虚拟摇杆 `buildJoystick` + `update` 自动连走 + `repeatPaused`，去 D-pad/滑动，保留点按/键盘，`onDir` 返回 boolean）；view/MapView.ts `VIEW_W` 26→22 + fx 层 + `floatText`/`burst`/`lunge` 三特效；game/TowerManager.ts 左栏 224px 布局（`PANEL_W`/`MAP_X`）+ `showTitle`/`startGame`/`playing` 门控 + `mkPortrait` 同伴头像 + `renderCompanions` + 技能竖排带头像 + `banner` + `playEvents(events,use)` 特效接线 + msgLb 移地图底部；check-cocos 第 9 组 16 条 + 2 条更新。**纯视图，core/data/tests 未动，无新建组件文件。**
**新增（布局 F/F2 轮已落地）**：core/tower-types.ts + tower-save.ts 加 `joystickOpacity`（默认 0.6、夹 0.1~1、**不升版本**）；view/MoveInput.ts 重写为动态摇杆（左半屏指尖浮现 + 全局 TOUCH_MOVE/END/CANCEL + 松手 0.18s 淡出 + setJoyOpacity/setActive）；view/MapView.ts 视口 26×13；view/Ui.ts 加 `modalActive`；game/TowerManager.ts 顶黑边 96px 双行（`TOP_H=96`/`MAP_Y=-48`）+ 技能不常驻（showCombatPreview 内横排点选、默认预选推荐）+ 菜单/跳过 40×40 进黑边 row1 + 同伴/门禁卡进 row2 + `showMsg` 2s 淡出 + 菜单摇杆透明度预设 + doMove 弹窗门控与撞怪拦截；tests +1；check-cocos 第 7/8 组更新 + 第 9 组重写 26 条。**改 core → 已跑 sync:cocos（copied=2）**；无新建组件文件。
**新增（阶段 2+ 待做）**：「形象」面板（128 组合实时预览）、剧情 dialogue 接线（storyPre/storyPost）、Background 氛围方案、其余 9 Boss 精灵、F9–F1 数据、**陷阱/荆棘免疫漏洞处理**（chaos 常驻 brute 使全章陷阱无威胁，用户「先不管,后面设计」）。

### 10.9 红线继承

血汗工厂新代码全部继承 Cocos 3.8.8 红线（AGENTS.md）：禁数组展开/ES2019+ 内置、landscape+运行时 SHOW_ALL、Sprite sizeMode 先 CUSTOM、/spriteFrame 子资产路径、Graphics y 向上、assets 禁 .d.ts、改 core/data 必 sync:cocos、验证门 check:cocos+typecheck+测试+build→微信构建→audit:build→DevTools→真机。tileset 与 Boss 精灵走 export-sprites 同一管线与 meta 规格。

### 10.10 阶段 1 落地记录（2026-12-03）

**验证门全绿**：`npm test` 102 passed（放置 32 + music 9 + 魔塔 61）／`npm run typecheck` 干净／`npm run sync:cocos` copied=11 metaCreated=10 orphanRemoved=0／`npm run check:cocos` ALL CHECKS PASSED（82 metas、assets 1649KB、data 14KB、code 140KB）／`npm run build` 60.8kb 未变（preview 冻结未动）。

**F10 教学层已出（阶段 1 原稿 13×13，第二轮已重做为 31×23，见 §10.13；以下坐标为历史记录）**（data/floors.json，13×13，biome golden）：出生 (1,1)；浓咖啡 (2,2)/(2,9)、劳保护具 (10,9)、奶茶 (10,2)/(2,10)/(10,10)、黄卡 (6,5)、黄门 (6,7) 是上下半层**唯一**通道；杂兵 催命组长 wolf (4,3) 40/18/5 exp8、@所有人蝙蝠 bat (8,3) 55/20/6 exp10；Boss 金牌主管 (6,10) 120/26/10 exp30 独占楼梯口袋入口，楼梯下 (6,11)。**补给种类数量与实体数值在第二轮重做中全部保留，预算数学不变。**

**预算复核（求解器 + 单测双证）**：裸装 myDmg5/turns24/eDmg16/loss368 ≥ HP300 → 不可战胜；拾咖啡×2 + 护具×1 后 myDmg9/turns14/eDmg14/**loss182** < 300 → 可战胜，与 DESIGN 4.8 示例逐字一致。主角默认技能「奋力一击」(damage 8, qi 3) 单独即可裸装过关（myDmg13/turns10/loss144），印证「技能可作额外修正提前过关」的教学点。求解器 `solveFloor(DATA, fresh, 10, 4000)` 通关、跨次结果逐字确定。

**技能数值初稿已落地**：奋力一击 damage8/qi3、背锅护盾 shield60/qi4、下午茶回血 heal100/qi4、需求三连 damage12/qi5、精准甩锅 pierce10/qi3。装备池 6 件：订书机 weapon+4攻、机械键盘 weapon+8攻、工牌 armor+5防、工位靠垫 armor+9防、保温杯 trinket+150HP上限、降噪耳机 trinket+4气力上限。终局核算 lv20 + 补给(咖啡30/护具30/便当20) + 键盘/靠垫/保温杯 = **攻92 / 防85 / HP上限1640 / 气力14**，落在 DESIGN 4.8「攻90+/防85+/HP1600+」区间。

**阶段 1 有意偏离（已在 §10.1/10.2/10.6 注明）**：① 魔塔 core 独立新文件，放置 core 不动；② 存档只存 hp/qi，其余派生；③ legend 门改 1/2/3、传送带改 U/D/L/R 解字符冲突；④ heal 定为战前抬血上限 hpMax；⑤ 坚固只减半基础输出、技能加伤后叠加；⑥ qi 只按主动步回复、滑行不回复；⑦ 开关「踩上即永久开门」按 DESIGN 4.7 字面实现（重箱用于够不到的开关）；⑧ 下一层数据缺失时楼梯只进入不切层（阶段 1 只有 F10）。

**下一步（阶段 2 视图）**：MapView.ts / TowerManager.ts / 移动输入 → 微信构建 + audit:build + DevTools 真机验收。**第一轮已完成，见 §10.12；第二轮（全屏 + 战争迷雾）已完成，见 §10.13。**

### 10.11 阶段 2 美术落地记录（2026-12-03）

**资产**：29 图素（`assets/resources/tiles/`）+ 18 主角分层（`assets/resources/sprites/hero/`）+ 13 精灵（含新 `boss10`）= 60 PNG，全 16×16。check:cocos ALL PASSED（132 metas、11 目录、assets **1655KB** = audio 1493 + sprites 4 + tiles 3 + data 14 + code 140）。

**管线**：`tools/png-meta.mjs` 收敛 PNG 编码器 + image meta 生成（`writeImage` 保留既有 uuid，避免重导出换 uuid 断引用）+ `validateArt`（16 行×16 字符/调色板覆盖/#RRGGBB）+ `flipV/rotateCW/rotateCCW`。三个导出器（sprites/tiles/hero）先 validateArt 失败即 exit 1，再逐张写 PNG+meta。npm scripts：`sprites:cocos` / `tiles:cocos` / `hero:cocos`。

**图素设计**：全不透明自包含（道具/机关带地板底色 #3A4A3E），MapView 一格一 Sprite。幻象墙 `illusion` 与 `wall` 同图（揭示前不可辨）；`trap.png` 是揭示后碳粉黑+红 X，未揭示 MapView 画 `floor`。传送带四向由 `conveyor-u` 翻转/旋转派生，楼梯上由楼梯下翻转派生。色值全复用 STYLE token，无新色。

**主角分层**：身体 8 毛色 baked（主色+特征色+ink 眼鼻+wood-dark 脚+gold-hi 工牌挂绳），发型 8 overlay（ink 主色 + office-partition 灰小面积高光），性别 2（男粗眉 / 女睫毛+腮红）。渲染顺序 body → hair → gender。发块 row3、眉 row5、眼 row6，留出额头间隔避免发块压眼。

**目视验收**：`dist/art-sheet.mjs`（dist 被 gitignore）合成放大对照图，29 图素 + 8 发型组合 + boss10 逐一目视；首版发型全宽白边像头带、发块与眉毛连成黑杠压眼，已按上条修正后复验通过。

**有意偏离**：地板逐 biome 覆写延后阶段 4（当前通用 floor token），避免 10×2 变体资产膨胀。biome 氛围原计划靠 Background AMBIENT，第一轮发现图素全不透明会遮住背景，氛围方案一并延后（见 §10.3）。

### 10.12 阶段 2 视图第一轮落地记录（2026-12-03）

**范围**：让 F10 在 Cocos 里真正能走格子。新增 core/tile-art.ts + view/MapView.ts + view/MoveInput.ts + game/TowerManager.ts（最小驱动），场景入口切换，验证门强化，7 新单测。**右面板为最简 HUD，技能选择/完整预览卡/形象面板/背包手动使用延后第二轮。**

**入口切换（不删旧组件）**：`check-cocos.mjs` 第 1 组硬编码 GameManager 必须在 main.scene、第 3 组硬编码对 GameManager.ts 源码做 SHOW_ALL 正则 → 不能直接换入口。采用：GameRoot `_components` 由 `[6,7]` 改 `[6,7,20]`，GameManager(obj 7) `_enabled:false`，追加 obj 20 = TowerManager（`__type__:"a60a2dUV2JK2quSqEdzz9aI"`，`_enabled:true`）。**gate 只增不减**，新增 4 条断言：TowerManager meta→compressed uuid 存在、`exactly one game manager enabled`、`TowerManager is the active entry`、`legacy GameManager kept but disabled`；第 3 组加 TowerManager 的 SHOW_ALL 正则（禁用组件的 onLoad 永不执行，必须由活动入口设置）。回滚 = 翻两个 `_enabled` 布尔。

**gate 第 6 组去硬编码**：原 TILE_FILE/CONV_FILE 表在 check-cocos 里手写一份 → 改为 `parseMap()` 解析 `core/tile-art.ts`，与 MapView 共用真源；新增 TileType 覆盖校验（26 types 双向 + 4 conveyor dirs）。第 3 组 wanted 资源加 `data/hero|companions|equips|floors`。

**TowerManager 职责**：`view.setDesignResolutionSize(1280,720,SHOW_ALL)`；buildRoot（见 §10.5）；`loadJson`/`loadFrame`（运行时 `Texture2D.setFilters(NEAREST,NEAREST)` 兜底）；`tileNames()` 从 TILE_FILES+CONVEYOR_FILES 去重得 29、`entityKinds()` 从 `data.floors` 的 `e.enemy.kind` + 同伴 species 派生（**entity 的 `kind` 是实体类型 enemy/boss/companion，精灵 kind 在 `e.enemy.kind`**）；`loadAll()` 并行加载 4 JSON + 29 tiles + 18 hero 层 + entity 精灵 + audio；`boot/persist/refresh/renderHud/renderMute/toggleMute`；`blockText()` 覆盖全 9 种 BlockInfo.reason + 5 种 combat block 中文化；`doMove(dir)` → `step()` → 被挡 toast+sfx / 成功则 save=r.save → persist → refresh → playEvents → dead 弹窗；`doTap(p)` 相邻格判定 + 点怪 toast 预览；`playEvents(TowerEvent[])` 用 union 收窄（无 cast）输出末 4 行 + 对应 sfx；`confirmReset/resetSave`（只清魔塔档，放置档不受影响）。存档时机：每步 + `Game.EVENT_HIDE` + `onDestroy`。

**Cocos API 核实方式**：docs.cocos.com 的 API 页是 JS 渲染，webfetch 拿不到内容 → **直接读本机引擎源码** `C:\ProgramData\cocos\editors\Creator\3.8.8\resources\resources\3d\engine\cocos\`。已核实 `input/types/key-code.ts`（ARROW_LEFT=37/UP=38/RIGHT=39/DOWN=40、KEY_A=65/KEY_D=68/KEY_S=83/KEY_W=87）、`input/input.ts` + `event-enum.ts`（`Input.EventType.KEY_DOWN='keydown'`）、`event-keyboard.ts`（`EventKeyboard.keyCode`）、`2d/framework/ui-transform.ts`（`convertToNodeSpaceAR(worldPoint, out?)`）。

**bear_cocos 是被 typecheck 的**：`npm run check:cocos` = `node tools/check-cocos.mjs && tsc -p tools/cocos-check/tsconfig.json`，用 `tools/cocos-check/cc.d.ts` 作 `cc` 模块桩（paths 映射）。root `npm run typecheck` 只覆盖 core/data/platform/preview/tests。**新用到的 cc API 必须同步补桩**，否则 check:cocos 的 tsc 段失败。

**新组件 meta**：`npm run assets:cocos`（tools/setup-cocos-assets.mjs）给所有缺 meta 的 `.ts` 生成 typescript meta（randomUUID）→ 新建组件后跑一次拿 uuid，再用 check-cocos 的 `compressUuid(uuid,5)` 算场景 `__type__`。本轮 created=3（MapView/MoveInput/TowerManager）。

**验证门全绿**：`npm run sync:cocos` copied=2（tile-art.ts / tower-save.ts）metaCreated=1 orphanRemoved=0／`npm run assets:cocos` script metas created=3／`npm test` **109 passed**（放置 32 + music 9 + 魔塔 68）／`npm run typecheck` 干净／`npx tsc -p tools/cocos-check/tsconfig.json` 干净／`npm run check:cocos` **ALL CHECKS PASSED**（21 objects/31 refs、136 metas、11 目录、52 resource paths、assets **1678KB** = audio 1493 + sprites 4 + tiles 3 + data 14 + **code 164**）／`npm run build` **60.8kb 未变**（preview 冻结未动）。

**有意偏离**：① 入口用「保留禁用」而非删除 GameManager（gate 硬编码 + 可回滚）；② tile-art 放 core 而非 view（可单测 + gate 单一真源）；③ 陷阱视觉规则在 tile-art 自己判，不改 core/floor.ts 的 tileAt 语义（放置/求解器仍依赖原语义）；④ 实体用节点池而非每步 destroyAllChildren；⑤ Background 氛围延后；⑥ 点怪只出 toast 预览，完整预览卡延后；⑦ 本轮 step 不传 skills（F10 裸装可解已双证）；⑧ 楼梯下行 F9 数据缺失 → 只进入不切层（沿用阶段 1 偏离）。

**下一步**：① 微信构建（**GUI 重填真实 AppID**，profile 里仍是占位符 `wx6ac3f5090a6b99c5`）→ `npm run audit:build` → DevTools 跑真实产物 → 真机验收走格子；② 第二轮完整 HUD + 技能按钮 + 战斗预览卡 + 形象面板 + 背包手动使用 + 剧情接线；③ 阶段 4 F9–F1 数据 + 其余 9 Boss 精灵 + 逐层求解器验证。**第二轮的布局/迷雾/技能/弹窗部分已完成，见 §10.13；形象面板与剧情接线仍待做。**

### 10.13 阶段 2 视图第二轮落地记录（2026-12-03，全屏 + 战争迷雾）

**触发**：用户在 Cocos 跑起来后截图反馈「作为横屏 这个布局 画面太少, 游戏没有什么难度, 地图可以再大一些 并且有战争迷雾,在移动中探索地图」+「教学层可以多加一层…当前菜单过大…游戏画面需要大,这样沉浸感好」。6 个 question 锁定全部分叉（见 DECISIONS 2026-12-03 第二轮）。**本轮范围「分两步，先验画面」**：布局重构 + 摄像机跟随 + 战争迷雾 + F10 扩到 31×23 + 技能按钮常驻。**F11 教学层 / 跳过教学 / 形象面板留下一轮。**

**迷雾规则（已定稿）**：**探索过永久全亮** —— 未探索纯黑（`node.active=false`），看过就永久点亮，**无暗化三态**。保住魔塔「算清楚再走」的核心体验。视野**随成长扩大**：`visionRadius = VISION_BASE(2) + floor(level / VISION_PER_LEVELS(5)) + (有川宝 detect 被动 ? VISION_DETECT_BONUS(2) : 0)` → lv1=2、lv5=3、lv10=4、lv20=6，带川宝再 +2。**方形 Chebyshev 距离，第一版不做视线遮挡**（有意简化，墙后也点亮）。难度来源定为**探索风险为主**（迷雾 + 大地图 + 机关 + 补给分散），战斗数值预算保持宽松。

**core 改动（5 文件）**：`tower-types.ts` FloorState 加 `explored: string[]`（revealed 与 pushed 之间）；`floor.ts` `emptyFloorState` 加 `explored: []`、新增 `isExplored(st,x,y)` / `exploreAround(floor,st,pos,radius)`（双层 for −r..r，inBounds 则 addOnce）、`cloneFloorState` 加 `explored.slice()`；`progress.ts` 加 3 常量 + `visionRadius`；`tower.ts` 新增导出 **`exploreCurrent(save,data)`**（取 floorOf，`st = save.floors[key] ?? emptyFloorState()`，**写回 save.floors[key]**，调 exploreAround），在 **5 处调用**：rescue 分支 / combat 分支 / stairsDown descend / stairsUp descend / 普通移动 regenQi 后（同时覆盖 dead 分支）；`tower-save.ts` **`TOWER_SAVE_VERSION` 3→4** + `parseSave` 加 `explored: strList(o.explored)`。

**F10 重做 31×23（713 格）**：无 tsx/ts-node，只有 esbuild + vitest → 写纯 JS 生成器 **`dist/gen-f10.mjs`**（dist 已 gitignored）程序化构建 char 数组（含行宽断言 + 打印网格）→ 写 `data/floors.json`，靠 `npm test` 的 solver 测试验证可解性，**一次通过无需迭代**。关键坐标：start (1,1)、(1,2) floor、(2,2) coffee、(2,1) floor（保住 qi/pickup 三个走位测试）；黄门 (15,11) approach (15,10)、幻象 (20,11)；Boss (15,19) approach (15,18)、(15,20) floor、**stairsDown (15,21)**；e10a wolf (14,5) approach (14,4)、e10b bat (24,7)；coffee×2 (2,2)(8,8)、armor×1 (24,18)、tea×3 (14,2)(2,19)(26,14)、cardY (26,3)。竖墙 col10 rows1-9 除 (10,5)='.'/(10,9)='C'，col20 rows1-9 除 (20,3)='I'/(20,7)='.'，**row10 全通**（左右连通主通道）；row11 全墙除 (15,11)='1'/(20,11)='I' → 黄门是上下唯一通道；row17 全墙除 (8,17)/(22,17) 两缺口；Boss 口袋 rows19-21 cols13-17 围墙、顶部 (15,18) 开口；联动门房 cols24-28 rows13-15，(24,14)='G'、内 (26,14) tea、开关 (3,14)='O'、`links:{"3,14":["24,14"]}`；泥沼 (10,14)(11,14)(12,14)、传送带 (16,15)(17,15)='R'；flavor (3,8)='^'/(7,15)='X'/(27,8)='X'。**补给种类数量、实体数值全部与旧 F10 一致**，预算数学不变。

**求解器实际路径（6 轮，已验证）**：coffee(2,2) → coffee(8,8) → cardY(26,3)（armor 先试但无卡失败）→ armor(24,18)（过黄门耗卡）→ Boss 裸装可胜（coffee×2+armor×1 → loss182）→ stairs(15,21)。**mobs 与 gate 房 tea 都不会被求解器碰到**（Boss defeated 后直接走楼梯返回 solved）。性能：`seen: string[]` → **`Record<string,boolean>`**（O(1) 查重），三处 bfs `maxNodes` 600→3000。`has` 在 solver 仍被 picked/defeated/mobs 三处使用，不会变成未用导入。

**视图改动**：MapView 全文重写（world 容器 + 摄像机 + 双剔除，见 §10.3）；TowerManager 全文重写（全屏覆盖 HUD + mkBar + 技能排 + 6 弹窗 + 战斗预览卡，见 §10.5）；MoveInput 加 `clickedThisFrame` 守卫（见 §10.4）。**`cc.d.ts` 桩本轮无需补任何 API**（Node/Sprite/UITransform.anchorX/UIOpacity/Color/Button 全都已有）。**本轮无新建组件文件，无需跑 `npm run assets:cocos`**。

**gate 第 7 组（只增不减，24 条新断言）**：存档 v4 + explored strList 守卫、visionRadius + 3 常量、isExplored/exploreAround/emptyFloorState、exploreCurrent 导出 + **调用数 ≥6**（定义 + 5 分支）、FloorState.explored 声明、MapView VIEW_W/VIEW_H/CELL + 迷雾剔除 + 视口剔除 + 实体剔除 + 摄像机整格夹紧 + 节点尺寸为视口、TowerManager 全屏视口 + 5 弹窗 + skillRow/availableSkills + showCombatPreview/bestSkillCombo + boot exploreCurrent、MoveInput clickedThisFrame、F10 w===31 && h===23 + grid 行宽。gate 自身是 .mjs 可用 ES2019+，红线只约束 assets 内编译代码。

**验证门全绿**：`npm run typecheck` 干净／`npm test` **116 passed**（放置 32 + music 9 + 魔塔 **75**）1.61s／`npm run sync:cocos` copied=**7**（floor/progress/solver/tower-save/tower-types/tower/floors.json）metaCreated=0 orphanRemoved=0／`npm run check:cocos` **ALL CHECKS PASSED**（136 metas、11 目录、52 resource paths、60 PNG、assets **1690KB** = audio 1493 + sprites 4 + tiles 3 + **data 15** + **code 175**）／`npm run build` **60.8kb 未变**（preview 冻结未动）。

**有意偏离**：① 方形视野无视线遮挡（第一版简化，墙后也点亮）；② 视口剔除代替 Mask（无 Mask 时视口外格会溢出到 HUD，剔除后脏标记优化仍有效）；③ 迷雾与视口外共用 `'hidden'` key（视觉相同）；④ 26 为偶数 → 主角水平偏中心 +0.5 CELL（可接受，换取整格吸附像素锐利）；⑤ 存档 v4 不做 v3 迁移（魔塔档未发布，直接弃旧档）；⑥ F10 生成器放 dist（gitignored）而非 tools（一次性布局工具，真源是 floors.json + 测试）；⑦ **陷阱/荆棘免疫漏洞本轮不改**（chaos 开局即在队，brute 同时免疫荆棘和陷阱 → F10 放再多陷阱都伤不到玩家；已告知用户，用户答「先不管这些,后面设计」）；⑧ 楼梯下行 F9 数据缺失 → 只进入不切层（沿用阶段 1 偏离）。

**下一轮（用户已确认范围）**：① **F11 教学层** —— 小地图、无迷雾、`FloorDef.tutorial?: boolean`（**`bossDefeated` 对空 bossId 恒 false 会永久封锁楼梯，step 里必须 `if (!floor.tutorial && !bossDefeated(...))`**）、教 HP/气力/技能/目标、跳过教学按钮、`START_FLOOR` 10→11（天然契合下行，但会破坏所有 `defaultSave(DATA)` 假设 F10 的测试 → 需加 `atF10()` helper）；② **形象面板 128 组合**（分层 18 张已就绪）+ 剧情 dialogue 接线；③ 再之后微信构建（GUI 重填真实 AppID）→ audit:build → DevTools → 真机；④ 阶段 4 F9–F1 数据 + 其余 9 Boss 精灵 + 逐层求解器验证；⑤ 阶段 5 平衡精调。**① 已完成，见 §10.14。**

### 10.14 F11 教学层落地记录（2026-12-03）

**范围**：新增 F11 教学层（小地图、无迷雾、`tutorial:true`）+ `START_FLOOR` 10→11 + 跳过教学按钮 + 教学层收获不带入 F10。**形象面板与剧情接线仍留下一轮。**

**用户拍板（question）**：教学层收获**不带入 F10** —— 下行或跳过时以全新档进 F10，只保留 `heroName/appearance/names/muted/musicOn/sfxOn`。理由：保住 F10 已双证的预算数学（裸装 loss368 不可胜 → 咖啡×2+护具 loss182 可胜）与求解器断言，避免教学层白送补给把正式首层难度削平。

**F11 数据（21×11 = 231 格，biome golden，name「入职培训室」，start (1,1)，bossId ''，tutorial true，links/equips 空）**，生成器 `dist/gen-f11.mjs`（gitignored，同 F10 套路）：

```
#####################
#...................#
#...................#
#...................#
#####.###############
#...................#
#......h...l...y....#
#...................#
#################1###
#..>.....a...d......#
#####################
```

蛇形教学动线：band1(y1-3) 练移动与气力 → 下穿 **(5,4) 唯一通道**撞教学怪 → band2(y5-7) 右行拾 奶茶(7,6)/便当(11,6)/黄卡(15,6) → 黄门 **(17,8)** → band3(y9) 左行拾 咖啡(9,9)/护具(13,9) → 楼梯下 **(3,9)** → 重置进 F10。**F10 无 `<`（stairsUp）→ 下行落点回退 `tf.start=(1,1)`，且 F10 无法上行回 F11（单向）。**

**教学怪数值（强制用技能，已单测锁死）**：`e11a` 考勤蝙蝠，复用现有 **bat 精灵（无需新美术）**，pos (5,4)，**hp60 / atk21 / def13 / special[] / exp0**。hero lv1 = hp300/atk15/def10/qi10：

| 打法 | myDmg | turns | eDmg | loss | 结果 |
|---|---|---|---|---|---|
| 裸装 | 2 | 30 | 11 | **319** | ≥300 → `lethal` 不可胜 |
| 奋力一击（damage8/qi3） | 10 | 6 | 11 | **55** | <300 → 可胜，hp 300→245 |

`bestSkillCombo` 在 owned=[heroStrike(qi3), chaosShield(qi4)] 下推荐 **heroStrike**（chaosShield 也能赢：319−60=259，但费更高）→ 正好教「最省费」。**exp0 保证教学战不升级**，不污染 F10 的等级预算。**HP 教学靠这场强制掉 55 HP + 便当/奶茶回血**，不用机关演示掉血（chaos 常驻 brute 免疫荆棘+陷阱，见 §10.13 偏离⑦）。

**core 改动（4 文件）**：`tower-types.ts` FloorDef 加 `tutorial?: boolean`；`floor.ts` 新增 `exploreAll`；`tower-save.ts` `START_FLOOR=11` + `defaultSave` 可选 `startFloor`；`tower.ts` 加 `resetProgress` / descend 重置 / exploreCurrent 教学分支 / `skipTutorial` / stairsDown 门放宽，import 补 `exploreAll` 与 `DEFAULT_COMPANION`（**tower-save 只 import floor，tower import tower-save，无循环依赖**）。`resetProgress` 清 `floors={}` 后由 descend 重建 `floors[targetId]=emptyFloorState()`，再 `exploreCurrent` 点亮新层出生点。`skipTutorial` 复用 descend，非教学层或 `f.id-1` 缺失返回 null。

**solver 三处改造（本轮发现的阻塞，必须改否则 F11 判 stuck）**：

1. **mob 分支原来传 `[]` 不用技能** → 教学怪裸装不可胜 → 唯一通道被永久堵死。改为对每只 mob 先 `bestSkillCombo(stats, en, owned)` 再 `resolveCombat`，`fightEntity(..., bestCombo)`。**裸装能赢时 bestSkillCombo 返回 `[]`，行为逐字不变**；F10 求解器路径不受影响（supply 分支先于 mob，Boss  defeated 后直接走楼梯，mobs 始终碰不到）。
2. **楼梯分支原以 `bossDefeated(floor,st)` 为前置** → F11 bossId '' 恒 false，永远进不了楼梯分支。改 `const stairsOpen = bossDefeated(floor, st) || !!floor.tutorial`；且**教学层楼梯 BFS 失败时不硬返回 `stairsUnreachable`，而是 fall through 去拾补给/打怪**（非教学层保持原硬失败）。否则 round1 就会因「还没打卡/还没打怪」直接判死。
3. **楼梯 BFS 目标原只判 `pos===goal`** → 踩上楼梯立即 descend，`pos` 变成下层出生点，目标永远不成立（F10 之所以能过是因为 F9 数据缺失、descend 失败、pos 留在原地）。改为 **`s.floor !== floor.id || (s.pos.x===goal.x && s.pos.y===goal.y)`**。

**F11 求解器实际路径（已验证）**：stairs BFS 失败 → mob e11a 带 heroStrike（loss55）→ stairs 失败（无卡）→ 拾便当 → 拾黄卡 → stairs BFS 成功（过黄门、沿途拾护具/咖啡、踩 (3,9) 触发 descend）→ `save.floor=10 !== 11` → **solved**，落点 (1,1)、level1、hp300、supplies/cards 全 0。

**视图改动**：MapView `updateCamera` 引入 `spanX/spanY` 居中（见 §10.3，**大地图行为不变**）；TowerManager 加 `skipBtn`（180×40 @(0,330)，`refresh` 里按 `floor.tutorial` 开关 active）、`doSkipTutorial`（null 时 toast「当前不在教学层」）、`renderHud` 教学目标分支、boot 教学提示、showHelp 补 1 行、**重开/死亡弹窗文案 F10→F11**。**cc.d.ts 桩无需补，无新建组件文件故无需 assets:cocos。**

**gate 第 8 组（只增不减，28 条新断言）**：START_FLOOR=11 / defaultSave 可选参 / FloorDef.tutorial / exploreAll 导出 / resetProgress 定义+descend 调用+清 companions/floors+**反向断言不碰身份字段** / skipTutorial 签名 / exploreCurrent 教学分支 / stairsDown 门放宽 / MapView spanX/spanY 居中 / TowerManager skipTutorial 接线+skipBtn active+目标文案+F11 文案 / solver 三处改造 / F11 tutorial+bossId''+21×11+行宽+golden+start / 教学怪 60-21-13-exp0+位于唯一通道 / floors.json 顺序 F11→F10。

**验证门全绿**：`npm test` **127 passed**（放置 32 + music 9 + 魔塔 **86**）1.82s／`npm run typecheck` 干净／`npm run sync:cocos` copied=**6**（floor/solver/tower-save/tower-types/tower/floors.json）metaCreated=0 orphanRemoved=0／`npm run check:cocos` **ALL CHECKS PASSED**（136 metas、11 目录、52 resource paths、60 PNG、assets **1694KB** = audio 1493 + png 7 + **data 16** + **code 178**）／`npm run build` **60.8kb 未变**（preview 冻结未动）。

**有意偏离**：① 教学层收获不带入 F10（用户拍板，保预算数学）；② 教学怪 exp0（不升级，避免污染 F10 等级预算）；③ HP 教学靠强制技能战掉血而非机关（chaos brute 免疫漏洞未修）；④ 复用 bat 精灵不新增美术；⑤ F11 无 stairsUp → F10 单向不可回教学层；⑥ solver 三处改造属通用增强（未来 F9–F1 的技能门杂兵同样需要），非 F11 专用 hack；⑦ 小地图居中用 spanX/spanY 而非另建一套渲染路径（大地图公式退化等价）。

**下一轮**：① **形象面板 128 组合**（分层 18 张已就绪）+ 剧情 dialogue 接线（storyPre/storyPost）；② 微信构建（**GUI 重填真实 AppID**，profile 仍是占位符 `wx6ac3f5090a6b99c5`）→ audit:build → DevTools → 真机；③ 阶段 4 F9–F1 数据 + 其余 9 Boss 精灵 + 逐层求解器验证；④ 阶段 5 平衡精调（含陷阱免疫漏洞）。**（试玩 UX 反馈轮见 §10.15、布局 F/F2 轮见 §10.16 已插入完成；形象面板与剧情接线仍待做。）**

### 10.15 试玩 UX 反馈轮落地记录（2026-12-04）

**触发**：用户试玩后给 5 点反馈：① 操作太难受→建议摇杆；② 放技能没特效，不知道是否放出；③ 伙伴熊没头像，不知道干什么；④ 没有进入游戏菜单界面，上来直接开始太突兀；⑤ 血条挡画面看不清，布局需优化。

**question 锁定 2 分叉**：布局选「左侧栏+满高地图」（左 224px 竖栏放 HUD/同伴头像/摇杆/技能，地图 22×15 满高零遮挡，**修订第七轮「全屏地图+覆盖 HUD」**）；移动选「摇杆+点按」（摇杆按住自动连走，点怪预览/点相邻格走一步保留，**去掉滑动与 D-pad**，键盘保留）。其余 3 点按常规做：技能=飘字+技能名横幅+命中闪光；同伴=复用精灵头像进 HUD/技能钮/同伴面板；标题=开始/继续+说明+声音。

**视图改动（3 文件，纯视图）**：
- **MapView.ts**：`VIEW_W` 26→22（VIEW_H 15/CELL 48 不变）；新增 `fx` 层（world 子节点，hero 之后 → 最上层且随摄像机）；3 个公开特效方法 `floatText(p,text,color)`（16 bold outline2，代理 tween 0.6s 上升 36px 淡出）/`burst(p,color)`（Graphics lineWidth3 圆环 r6→26，0.28s 淡出）/`lunge(dir)`（heroLayer 正弦前冲 ±12px，0.14s）。**位置动画用代理对象 tween 而非 node.position tween**（沿用 Ui dialogue 写法，桩友好）。摄像机/剔除/节点池逻辑未动；移除未用 `T` 导入。
- **MoveInput.ts**（整文件重写）：常量 `TAP_MAX=16`/`JOY_R=56`/`JOY_DEAD=12`/`JOY_INTERVAL=0.18`（**`SWIPE_MIN` 删除**）；`init(map,onDir:(d)=>boolean,onTap,joyParent)`；`buildJoystick` base 160×160 Graphics 圆 r70 + knob 56×56 圆 r26；`joyVec`/`applyJoy`（死区归零、夹半径、主轴方向、换向立即 onDir）；`update(dt)` 驱动重复（被挡 `repeatPaused=true; break`）；保留键盘 + map 点按（`clickedThisFrame` 守卫保留）；onDestroy 全 off。
- **TowerManager.ts**（整文件重写）：`PANEL_W=224`/`MAP_X=112`；buildRoot 左栏布局（见 §10.5）；`mkPortrait`/`renderCompanions`（32px 头像行）/`renderSkills` 竖排（160×40 + 30px 头像）；`showTitle`/`startGame(fresh)`/`playing` 门控/`hasSave`；`banner` + `playEvents(events,use)` 特效接线（combat→burst+伤害飘字+lunge+技能名横幅，hurt/pickup→飘字，levelup/rescue/stairs→banner，break→burst）；`doMove` 返回 boolean + 记 `lastDir`；msgLb 移 root @(112,-336) outline2；showCompanions 加 44px 头像；showHelp 8 行文案更新（摇杆/技能特效）。

**gate（check-cocos.mjs）**：更新 2 条断言（`VIEW_W=22`、地图 placement `..., MAP_X, 0`）+ F11 message 26x15→22x15；**新增第 9 组「playtest UX round」16 条**（PANEL_W/MAP_X、panel 节点、buildJoystick+TOUCH_MOVE+JOY_INTERVAL、update+repeatPaused、**反向断言 `!/SWIPE_MIN/`**、onDir/doMove boolean、playing+showTitle+startGame、hasSave+继续冒险+开始游戏、mkPortrait+renderCompanions+companionRow、技能钮头像、同伴弹窗头像、MapView 三特效、banner+burst+floatText、playEvents use+技能名 join、帮助文案「左下摇杆按住连走」）。**第 7/8 组其余断言原样保留全通过**（spanX/spanY、skipBtn、F11 文案等正则不依赖被改常量）。

**验证门全绿**：`npm run check:cocos` **ALL CHECKS PASSED**（assets **1704KB** = audio 1493 + sprites 4 + tiles 3 + data 16 + **code 187**）／`npm run typecheck` 干净／`npm test` **127 passed**（魔塔 86 不变）／`npm run build` **60.8kb 未变**（preview 冻结）／移除 MapView 未用 T 导入后 `npx tsc -p tools/cocos-check/tsconfig.json` 复验 OK。

**有意偏离**：① msgLb 挤不进左栏 → 移地图底部 root 层 outline2 无底（仅遮地图最底一行局部）；② 视口宽 26→22 换 HUD 零遮挡（F11 21≤22 仍一屏全见，F10 31×23 横向滚动）；③ **零新美术**（同伴头像复用 species 精灵、特效全 tween+Graphics）；④ **无新建组件文件**（摇杆并入 MoveInput、特效并入 MapView、标题/头像并入 TowerManager）→ 无需 assets:cocos；⑤ **纯视图**（core/data/tests 未动）→ 无需 sync:cocos；⑥ cc.d.ts 桩无需补（tween/Graphics/UIOpacity/EventTouch/TOUCH_MOVE/update 全已有）；⑦ 标题层与 UiKit 弹窗层级用 setSiblingIndex 把三个 ui root 提到标题之上 + playing 标志双保险（键盘全局 input 吞触摸挡不住）。

**下一轮**：① **先验微信构建**（GUI 重填真实 AppID → audit:build → DevTools 跑 F11+F10 → 真机，**本轮改了摇杆/布局/特效，真机手感尤其需验**）；或 ② **形象面板 128 组合 + 剧情 dialogue 接线**。摇杆重复间隔 0.18s/死区 12px/半径 56px 为初值，待真机微调。**（布局 F/F2 轮已插入完成，见 §10.16。）**

### 10.16 布局 F/F2/F3/F4/F5/F6 轮落地记录（2026-12-04）

**触发**：用户看 UX 轮截图后「现在布局我还是不满意」，4 点诉求（血条利用黑边 / 摇杆保持左侧 / 技能撞怪再弹出 / 提示不阻碍视线）+ 追加「菜单缩成图标」「摇杆不框死+透明度可设置」。两轮 question 共 8 方案后选 **F：动态摇杆 + 仅顶黑边**。F 落地后用户再给截图箭头三处移动 → question 确认 **F2：顶黑边 96px 双行 + 地图 26×13**（永久预留，防 F10 浮层遮地图）。

**F 轮改动**：core/tower-types + tower-save 加 `joystickOpacity`（默认 0.6、夹 0.1~1、不升版本；resetProgress 原地突变天然保留 → tower.ts 未改）；MoveInput 整文件重写为动态摇杆（左半屏 x<640 指尖浮现 + 全局 input TOUCH_MOVE/END/CANCEL + 松手 0.18s 淡出 + setJoyOpacity/setActive）；Ui 加 `modalActive`；TowerManager 顶黑边单行 48px + 技能不常驻（showCombatPreview 460 高、技能横排 108×40 点选叠加默认预选 bestSkillCombo、实时刷新损失）+ 菜单/跳过 40×40 浮层 + 同伴浮层 + showMsg 2s 淡出 + 菜单透明度预设 + doMove 弹窗门控与撞怪拦截（`skills===undefined` 拦截、数组绕过）；MapView 26×14；tests +1；gate 第 9 组重写 24 条。

**F2 轮改动（箭头修订）**：`TOP_H` 48→96、`MAP_Y` -24→-48、topBar @(0,312)；**row1(y+24)**=floorLb(-555)/goalLb(380)/skipBtn(556)/menuBtn(604)；**row2(y-24)**=nameLb(-540)/statLb(-360)/hpBar(-180)/qiBar(-30)/cardLb(330)/companionRow(520)；同伴与图标**改挂 bar 子节点**（不再 root 浮层、不再 opacity 200）；MapView `VIEW_H` 14→13；banner @(0,270)→@(0,210)。gate 第 9 组 24→26 条（+row1/row2 坐标两条、图标断言改 bar）、第 7 组视口 26×13、第 8 组 F11 message 26×13。

**F3 轮改动（纯黑底修订）**：用户看 F2 截图红框框住第二行「名字攻击等级等等放到黑边里 和菜单按钮分开」→ question 确认「HUD 带改纯黑底」。topBar bg `T.bgPanel`→**`T.ink`**（绿面板看起来像 HUD 条而非黑边）；**x=520 加 2px `T.gold` 竖分隔线**把角色块/门禁卡与右侧菜单/同伴列分开；companionRow 200×40@(520,-24)→**140×40@(570,-24)**、头像 32/间距 8→**30/间距 6**（收进右列）；goalLb w300@380→**w280@370**（不越线）。gate 第 9 组 26→28 条（+纯黑底断言 `mkRect(bar,1280,TOP_H,0,0,T.ink,'bg')`+divider、companionRow 140/40/570）。**纯视图改动，无需 sync:cocos**。

**F4 轮改动（金横线上移）**：用户看 F3 截图在双行分界画红线「黄线移上去吧」→ edge 横线从带底缘 `y=-TOP_H/2+1` 移到 **row1/row2 分界 `y=0`**（`mkRect(bar,1280,2,0,0,T.gold,'edge')`），带底缘不再有线。gate 第 9 组 28→29 条（+分界横线断言、反向断言旧底缘位置）。

**F5 轮改动（色块代画线）**：用户看 F4 截图「不要用画线去做区分，类似于之前用颜色区分，菜单那一行不要用黑色」→ question 确认「上一行整行绿面板」。删 edge 横线与 divider 竖线；加 `mkRect(bar,1280,TOP_H/2,0,TOP_H/4,T.bgPanel,'row1bg')`（row1 整行绿面板，row2 保持纯黑）。gate 第 9 组两条改写（row1bg 断言 + 反向断言无 `T.gold,'edge'/'divider'`），仍 29 条。零新色（T.bgPanel 已有）。

**F6 轮改动（地图放大）**：用户红框框住地图区「地图可以再大一些」→ question 三方案（CELL 56 / CELL 64 / 仅视口铺满）确认 **CELL 56**（64 会破教学层一屏）。MapView `CELL` 48→56、`VIEW_W` 26→22、`VIEW_H` 13→11 → 视口 1232×616；F11 世界 1176×616 侧黑边 136→52px、上下贴满；MAP_Y=-48 不变（624-616=8 上下各 4）；msgLb -336 / banner 210 仍落地图内；摄像机/剔除/节点池公式全常量驱动无需改。gate 第 7 组视口/CELL/placement/F11 fit 四条 + 第 9 组 MAP_Y message 更新。**纯视图改动，无需 sync:cocos**；128 测试复跑全绿。

### 10.17 标题铺满背景 F7 轮（2026-12-04）

**触发**：用户「正常游戏进入应该会有一个铺满的背景图片，然后是新游戏/继续游戏/设置/工作人员等菜单；现在没有这些东西，首先需要设计一个铺满的背景图片」→ 本轮只做背景，入口菜单重组留下一轮。

**管线**：新增 `tools/export-title-bg.mjs`（`npm run bg:cocos`），程序化填 160×90 字符网格 → `encodePNG` + `writeImage` 到 **`resources/bg/title-bg.png`（新目录，dirMeta 自动）**；显示 ×8 = 1280×720。不走 `rasterize/validateArt`（那是 16×16 字符画专用）。色板全复用 T token（ink/bgDeep/bgPanel/bgCard/bgCardHi/wood/woodBtn/woodDark/lineCard/gold/goldHi/text/textDim/orange/red），**零新色**。

**构图**（源坐标）：天花板 ink y0..5 + 梁 woodDark；吊灯 ×3 @x24/80/136（绳 woodDark、罩 woodBtn、泡 goldHi y13、glow gold y14；侧灯 wood 光锥 y15..44 渐宽、中灯 woodDark 暗锥 y15..30）；砖墙 bgDeep + lineCard 砖缝 y6..62；**侧管道** woodBtn y16..18（x0..52 / x108..159，**中部留空给标题文字**）+ 阀轮 gold@x44/116 带 red 针 + 竖管 x8/152；**左右蜜罐** x14..40 / x120..146 y30..60：bgCard 体 + bgCardHi 左高光 + woodDark 右阴影/箍/腿 + **gold 液位窗 y40..52（goldHi 液面 + orange 气泡）** + red 针仪表；传送带 y63..70（woodDark 轨 + ink 带 + woodBtn 滚轮）+ **两侧蜜罐 jar ×4** @x12/36/124/148（gold 体 goldHi 盖 text 高光，中部空给按钮）；地面 ink y71..89 + 板缝 + 灯下 wood 反光 + goldHi 反光点；四周 3px ink vignette。

**接线**：`loadAll` 加 `loadFrame('bg:title', 'bg/title-bg/spriteFrame')`；`showTitle` 底从 `mkRect T.bgDeep` 改全屏 Sprite（**sizeMode CUSTOM 先于 spriteFrame**），缺帧回退 `whiteFrame()` + `T.bgDeep`。

**gate**：wanted +1（53 paths）；包体统计加 bg 目录（**1708KB** = audio 1493 + sprites 4 + tiles 3 + **bg 1** + data 16 + code 190）；第 9 组 +2 条（IHDR 160×90、loadFrame+frames 使用断言）。**验证**：bg:cocos / check:cocos ALL PASSED / typecheck / 128 测试全绿。

**下一轮**：入口菜单重组（新游戏/继续游戏/设置/工作人员）；设置项（声音/摇杆透明度/名字?）与工作人员名单内容待用户定。

**验证门全绿**：`npm run sync:cocos` copied=2（F 轮 core）／`npm test` **128 passed**（魔塔 87）／`npm run typecheck` 干净／`npm run check:cocos` **ALL CHECKS PASSED**（assets **1706KB** = audio 1493 + sprites 4 + tiles 3 + data 16 + **code 190**）／`npm run build` **60.8kb 未变**（preview 冻结）。

**有意偏离**：① F2 用「永久预留双行黑边」而非浮层（F10 铺满视口时浮层遮地图顶行）；② 地图高 14→13 换 HUD 零遮挡（用户拍板）；③ 摇杆左半屏阈值 640 用 `getUILocation()` 设计坐标（与 map 局部坐标无关，map 改尺寸不影响）；④ 撞怪拦截用 `skills===undefined` 语义而非新增 doFight 方法（保 gate 签名断言）；⑤ 零新美术、无新建组件文件、cc.d.ts 桩无需补。

**下一轮**：① 形象面板 128 组合 + 剧情 dialogue 接线（用户已选方向，被布局问题打断）；② 微信构建（GUI 重填真实 AppID）→ audit:build → DevTools → 真机（动态摇杆手感/透明度/双行黑边尤其需验）。

### 10.18 标题高清化 F8 轮（2026-12-04）

**触发**：用户两点——①「为什么不能退回主界面」；②「主界面的图片没必要像素风格，首先主角是捏脸出来的，我们只需要画出四只熊的高清和第一章最终 boss 对立的图片，要有紧迫感」。question 确认高清图来源「**AI prompt + 导入管线**」（用户侧 AI 出图，我做 prompt + 管线，现像素背景暂作占位）。

**F8-a 返回主界面**：`showMenu` items 第 7 项「返回主界面」= `this.persist(); this.playing = false; this.ui.closeModal(); this.showTitle();`。菜单弹窗 530→**584** 高（7 按钮 y=170 步长 54，末项 -154），摇杆透明度标签 -150→**-204**、三预设 -190→**-244**。showTitle 覆盖地图之上，无需销毁地图；startGame 才销毁标题进游戏。gate 第 9 组 +1 条（返回主界面正则）。

**F8-b 高清导入管线**：
- `png-meta.mjs`：`imageMeta(uuid,name,w,h,filter='nearest')` + `writeImage(outDir,name,png,w,h,filter='nearest')` 加 filter 参，默认 nearest **向后兼容**（60 精灵/图素 meta 逐字不变）。
- 新增 `tools/import-title-bg.mjs`（`npm run bg:import -- <图.png>`）：读 PNG IHDR → 校验**严格 16:9**（`w*9===h*16`）且 **≥1280×720** → `writeImage(...,'linear')` 覆盖 `resources/bg/title-bg.png`（**保留既有 uuid**，spriteFrame 子资产路径不变）→ 实测资产包体并预警（音频 1493KB + 门 2MB → 高清 PNG 宜 ≤300KB）。**绕过 rasterize/validateArt**（16×16 字符画专用）。
- `showTitle` **无需改**（仍 `loadFrame('bg:title','bg/title-bg/spriteFrame')`，sizeMode CUSTOM 把任意分辨率帧缩放进 1280×720 节点，linear 过滤平滑）。
- PROMPTS.md：新增 **v2 高清 key art 前缀**（与 v1 像素按资产类别隔离）+「标题高清 key art」模板（四同伴 chaos 棕熊/强熊 熊猫/川宝 马来熊橙胸斑/幻幻 树懒 vs F1「血汗工厂主」，紧迫感、对角对立、**主角不入画**、中央竖带留 UI 负空间）+ 台账 title-bg-hd 候选 + 变更记录。

**gate**：第 4 组 nearest 强制检查给 `resources/bg/title-bg.png.meta` 开 **linear 例外**（其余精灵仍 nearest）；第 9 组尺寸断言改「160×90 像素占位 **或** ≥1280×720 严格 16:9 高清」+ 新增 **filter 一致性**断言（HD=linear / 占位=nearest），**33 条**。包体统计已含 bg 目录（F7）。

**验证**：check:cocos ALL PASSED（138 metas、53 paths、assets **1708KB** 占位）/ typecheck 干净 / **128 测试**全绿。**导入管线双向实测**：合成 1280×720 HD → bg:import 写 linear、gate 第 4/9 组接受、包体 1712KB → bg:cocos 还原占位 → gate 复绿；负向 160×90 被导入脚本拒。**纯工具+gate+文档**（core/data/视图未动）→ 无需 sync:cocos。

**包体约束（待定决策）**：高清插画 PNG 易超 2MB 资产门（音频已 1493KB）。用户出图后需压缩（tinypng/pngquant 或降 1280×720）；若仍超，需压音频或把 title-bg 改微信子包/远程——届时再定。

**下一轮**：① 用户侧 AI 出图 → bg:import 导入 → 目视 + 微信构建验收；② 入口菜单重组（新游戏/继续游戏/设置/工作人员），设置项与工作人员名单内容待用户定；③ 形象面板 128 组合 + 剧情 dialogue 接线。

### 10.19 术语改名 + P1 地图分层轮（2026-12-04）

**触发**：用户「先做P1 但是不要再叫魔塔了换个名字血汗工厂」。两问锁定口径：①替换范围「**全部替换**」（现行文本旧词归零，玩法类型引用改「网格探索 / 网格探索解谜」）；②历史文本「**保留原词**」（DECISIONS 旧条目、DESIGN 讨论记录、TECH §10.10–§10.18 不动，只追加改名决策）。

**改名实施**：一次性脚本 `dist/rename-tower.mjs`（gitignored）按有序规则替换（先具体后兜底：`魔塔式网格探索解谜→血汗工厂网格探索解谜`、`魔塔 hallmark→网格探索 hallmark`、`经典魔塔→经典网格探索`、`魔塔版→血汗工厂版`、兜底 `魔塔→血汗工厂`），按行切分只改历史边界之前（DESIGN `## 讨论记录` / TECH `### 10.10`）。实测归零：GDD 9 / STYLE 4 / PORTING 16 / DESIGN 现行 32 / TECH 现行 20 / AGENTS 8。`dist/rename-polish.mjs` 再修 13 处兜底替换产生的冗词（「转向血汗工厂网格探索…保留血汗工厂主题」→「转向网格探索（血汗工厂主题）」等）。**TowerManager 3 处 UI 文案**：标题副标题 `魔塔网格探索`→`网格探索解谜`、重开弹窗 `清空当前魔塔进度`/`清空魔塔进度`→`血汗工厂进度`。

**代码符号保留不改**：`TowerManager` / `core/tower*.ts` / `TowerGameData` / 存档键 `crazy_big_bear_tower_v1` 一律不动——gate 大量正则绑定这些名字、`main.scene` 按压缩 uuid 引用组件、存档键改名会丢档。如需符号重构另开决策。

**P1 路线 A（运行时真分层）**：
- `data/floors.json`（149 行单数组）→ `data/floors/index.json`（`{version:1, order:[11,10]}`）+ `data/floors/f11.json` + `data/floors/f10.json`（各一个 FloorDef 对象，内容逐字搬运，4 空格缩进）。拆分脚本 `dist/split-floors.mjs`。
- 新增 **`core/floor-manifest.ts`**：`FloorIndex` / `FLOOR_INDEX_VERSION=1` / `floorFile(id)='f'+id` / `assembleFloors(index, files): FloorDef[]`。for 循环 push（**禁展开**，微信 ES5 红线），对重复 id / 缺文件 / `f.id !== id` **抛错**而非静默丢层。
- **`core/loader.ts` 的 `buildTowerData` 签名不变**（preview 也 import 它，不可移/改名/改签名）；分层只发生在加载侧。
- `TowerManager.loadAll`：`Promise.all` 第一批把 `loadJson<FloorDef[]>('data/floors')` 换成 `loadJson<FloorIndex>('data/floors/index')`；第二批按 `index.order` 并行 `loadJson<FloorDef>('data/floors/' + floorFile(id))`，回填 `files` 后 `assembleFloors(index, files)` 交给 buildTowerData。**仍全并行，无串行退化**。
- `tests/tower.test.ts`：`floorsRaw` 单 import → index + f11 + f10 三 import + `assembleFloors(FLOOR_INDEX, {f11, f10})`，与运行时同一条 core 路径。`F10`/`F11` 按 id 取、`mkData`/`atF10` 夹具全部不变，**87 测试零改断言**。
- `core/floor.ts` 的 `floorOf`/`stateOf` 按 id 取 → **规则层零影响**；preview 不 import floors → **preview 严格冻结未动**。
- `tools/sync-cocos.mjs` 与 gate `checkCopy` 的 `walk` 本就递归 → **子目录天然支持，sync 无需改**（实测 copied=4 metaCreated=4 orphanRemoved=1，旧 floors.json 副本与 meta 自动清掉）。

**gate 改造（只增不减）**：
- 第 3 组 `wanted`：`data/floors` 单路径 → 读 index 后 `data/floors/index` + 逐层 `data/floors/f<id>`（**拼接路径不被 `resources.load('字面量')` 正则收集，必须手动 add**），53→**55 paths**。
- 第 6/7/8 组 `floorsData`：由 `JSON.parse(data/floors.json)` 改为按 `floorIndex.order` 逐层读并 push 成数组 → **entityKinds / F10 31×23 / F11 教学层 / 顺序断言全部原样保留**（顺序断言措辞改「floor index ordered F11 then F10」）。
- **新增第 10 组 22 条**：monolith 已删 / index 存在 / version+order 合法 / 逐层 id 与 grid w-h 校验 + 无孤儿文件 / manifest 四个导出 / floorFile 命名约定 / assembleFloors 契约与 for-push 无展开 / 三类抛错 / buildTowerData 签名未动 / TowerManager 先 load index 再逐层并行再 assemble / 不再 load 旧 monolith / tests 逐层 import 且走同一 assemble / **旧术语零残留扫描**（assets 编译代码 + core/data/tests/tools/preview/platform，needle 用 `String.fromCharCode(0x9b54,0x5854)` 构造避免 gate 自匹配）/ 标题与重开文案已改 / 文档现行段归零且历史段保留原词 / DECISIONS 已记录「术语改名」。

**验证门全绿**：`npm run sync:cocos` copied=**4** metaCreated=**4** orphanRemoved=**1**／`npm test` **128 passed**（血汗工厂 87 不变）／`npm run typecheck` 干净／`npm run check:cocos` **ALL CHECKS PASSED**（**142 metas**、**55 paths**、13 目录、60 PNG、assets **1709KB** = audio 1493 + sprites 4 + tiles 3 + bg 1 + data 16 + **code 192**）／`npm run build` **60.8kb 未变**（preview 冻结）。

**有意偏离**：① 路线 A 而非构建期合并（路线 B 运行时仍读单文件，无实质解耦）；② manifest 只存 `order`，文件名走 `f<id>` 约定而非显式 files 映射（少一处漂移面，gate 双向校验孤儿）；③ `assembleFloors` 抛错而非返回 null（数据完整性错误必须显式失败，loadAll 已有 .catch）；④ 新 core 文件命名 `floor-manifest.ts` 而非 `floors.ts`（避免与既有 `floor.ts` 混淆）；⑤ 代码符号不随改名重构；⑥ 历史文档原词保留；⑦ 一次性脚本放 dist（gitignored）而非 tools。

**下一轮**：① 微信端到端验收（GUI 重填真实 AppID → audit:build → DevTools → 真机）；② P2 TowerManager 拆分（767→817 行单体，方案已备：TowerAssets/TowerHud/TitleScreen/CombatPopup/TowerMenus 五模块 + gate 扫描目标改造）；③ F9–F1 逐层数据（**分层后加层成本已降**）；④ 形象面板 128 组合 + 剧情 dialogue 接线。

### 10.20 旧/新入口画面与音乐重叠修复轮（2026-12-04）

**触发**：用户「重构后,音乐和画面老版本和新版本重叠了.是不是之前的版本没有清掉？」

**根因（引擎源码证实）**：Cocos 3.8.8 的 `onLoad` **不受 `_enabled` 门控**。`cocos/scene-graph/node-activator.ts` 的 `activateComp`（195–233 行）：`__preload`（200–209）与 `internalOnLoad()`（210–222）之前都没有 enabled 判断，只有 `if (comp._enabled)` 才走 `_compScheduler.enableComp`（223）→ **`_enabled:false` 只阻止 `onEnable`/`update`，`onLoad` 照跑**。EDITOR 分支（358–396）同构。

因此阶段 2 的「保留禁用」入口方案（§10.12 / DECISIONS 2026-12-03）存在潜在缺陷：`main.scene` 里 GameRoot(obj 5) 同时挂 GameManager(obj 7, `_enabled:false`) 与 TowerManager(obj 20, `_enabled:true`)，**两者的 onLoad 都执行**：

- `GameManager.onLoad` → `buildRoot()` 在**同一个 GameRoot** 上建旧放置 UI（`mkRect(root,1280,720,T.bgDeep,'bg')` + topbar 1280×48 @(0,336) + 「疯狂大熊」22px + battleFrame/battleView/battleBar…），并 `mkNode('audio').addComponent(AudioMgr)`。
- `TowerManager.onLoad` → 自己的 `buildRoot()`（bg/mapView/topBar/msgLb/UiKit）+ 另一个 `AudioMgr`。
- `AudioMgr` **单实例本身不会重叠**（一个 music AudioSource + 一个 sfx AudioSource，`playOnAwake=false`，`setScene` 先 `music.stop()` 再换 clip）→ 重叠必然来自**两个 AudioMgr 实例各播各的 loop**；画面同理来自两套 UI 叠在同一节点。
- 附带副作用：旧入口还注册 `input.on(TOUCH_START, unlockAudio)` 与 `game.on(EVENT_HIDE, persist)`，并各自 `loadAll()` 加载放置版资源。

**这不是改名/P1 轮引入的**，自阶段 2 切入口时就存在；gate 第 3 组 :145 的措辞「disabled GameManager never runs onLoad」正是这个错误假设的化石。scene 结构本身干净（无遗留旧节点），故不是「旧版本没清掉」而是「旧组件被禁用却仍在初始化」。

**修复（question 三方案选「onLoad 加 enabled 守卫」）**：

- `GameManager.onLoad` 与 `TowerManager.onLoad` **首行各加 `if (!this.enabled) return;`**（对称，回滚 = 翻两个 `_enabled` 布尔仍恰好一个活动入口）。
- 否掉方案 2「从 scene 物理移除 GameManager」：放弃布尔回滚，且 gate 第 1 组 present/enabled/GameRoot size 多条断言依赖 `gmComp`，需改写。
- 否掉方案 3「挂 `_active:false` 独立节点」：scene 结构变动大，GameRoot 尺寸断言需改指向。
- **`onDestroy` 空值安全已天然满足**：`destroyComp`（node-activator.ts:240–245）只看 `IsOnLoadCalled`，而 onLoad 已跑过 → **禁用组件的 onDestroy 仍会触发**；两处 `persist()` 首行本就是 `if (!this.save) return;`，`input.off`/`game.off` 对未注册监听是 no-op → 无需额外改动，但升为 gate 硬约束。
- 两管理器均无 `start()`/`__preload`/`onEnable`/`onDisable`；`GameManager.update` 已被 `_enabled` 门控 → 无其他漏网生命周期。

**gate 改造（只增不减）**：新增**第 11 组 3 条**——① 两管理器 onLoad 首行必须是 `if (!this.enabled) return;`，且 6 类副作用（`view.setDesignResolutionSize` / `this.buildRoot()` / `addComponent(AudioMgr)` / `input.on(` / `game.on(` / `this.loadAll()`）不得先于守卫，各自 `addComponent(AudioMgr)` 恰好 1 次，`persist()` 必须空值守卫；② 守卫对称（回滚仍恰好一个活动入口）；③ 两管理器 `node.__id__` 相同（同挂一个 GameRoot，故守卫是防双份 UI/音频的唯一屏障）。第 3 组 :145 措辞改为「the disabled GameManager self-guards onLoad」，**断言本身未削弱**。

**验证门全绿**：`npm test` **128 passed**／`npm run typecheck` 干净／`npm run check:cocos` **ALL CHECKS PASSED**（142 metas、55 paths、13 目录、60 PNG、assets **1709KB 不变**）／`npm run build` **60.8kb 未变**。只动 `assets/scripts` 两个管理器 + gate，**未动 core/data → 无需 sync:cocos**；`Component.enabled` 桩已有声明 → **cc.d.ts 无需补**；preview 不 import GameManager → **冻结未动**。

**有意偏离**：① 守卫而非物理移除（保住既有「保留禁用 + 布尔回滚」决策与 gate 只增不减）；② 对称给 TowerManager 也加守卫（当前它是 enabled，守卫冗余，但让回滚双向安全）；③ 不改 `AudioMgr` 做全局单例（根因是双入口而非音频管理器本身，改单例会掩盖问题且影响放置版回滚）；④ §10.12 历史段的错误论断按「历史保留」原则不改写，由本节更正。

**下一轮**：① **DevTools/真机确认重叠消失**（静态门抓不到运行时双实例，本轮尚未跑真实产物）；② 微信端到端验收（GUI 重填真实 AppID → audit:build）；③ P2 TowerManager 拆分（826 行单体）；④ P4 旧代码物理隔离必要性上升（本 bug 说明「保留禁用」有引擎语义陷阱，若后续再踩可考虑彻底移除）。

### 10.21 物理删除 Cocos 旧放置入口（2026-12-04，方案 A）

**触发**：§10.20 的 enabled 守卫修复（commit `8b3e5ae`）推送后，用户仍报「build 成微信小游戏后两个 UI 重叠 + 摇杆拖不住」。

**查明本机无新构建**：全 `D:\workspace` 唯一微信包 `bear_cocos/build/wechatgame-001`，`game.json` 时间 **2026-12-02 14:42**；其 `assets/main/index.js`（65075 字节）**只含 GameManager，无 TowerManager、无 `!this.enabled` 守卫** → 纯放置版旧包（115 文件，12 精灵 + 32 mp3，无 tiles/floors）。`temp/builder/log` 只有 `wechatgame2026-12-2 13-54.log`，当天无构建日志。profiles `outputName=wechatgame` 但磁盘无 `build/wechatgame` 目录，两处 appid 仍占位符。`library/.assets` 2026-12-04 23:44 已重导入守卫改动，只是没出包。用户答「另一份克隆/另一台机器构建」未给路径，跨盘搜索超时 → **那份克隆很可能没 pull `8b3e5ae`**。

**用户决策**：「完全删除老的,保留新的玩法就好」。question 锁定边界 = **方案 A「只删 Cocos 旧入口」**（否掉方案 B「连 preview 与旧 core/data 一起彻底删」）。

**依赖边界（`dist/dep-scan.mjs` + `dist/old-scan.mjs` 实测）**：

- **TowerManager** → core floor/floor-manifest/loader/progress/tower/tower-save/tile-art/tower-types + platform/storage + view/MapView/MoveInput/Ui + AudioMgr；**不引用 battle/collection/growth/save/types 与 Background/BattleView**。
- **已删 GameManager** → core battle/collection/growth/loader/save/types + storage + BattleView/Ui/AudioMgr；**BattleView** → core/types + Background；**Background** 无 core 依赖，只被 BattleView 引用。
- **preview/main.ts（冻结）** → data bears/enemies/stages/story + core battle/growth/loader/save/collection/types + storage + audio/battleView/ui；**tests/core.test.ts** 32 测试依赖 battle/collection/growth/save/types/loader。
- → 方案 A **必须保留**旧 core/data/preview/core.test.ts/build/dev；旧 core 仍编译进 Cocos 包但**无入口引用 → 永不执行 → 不重叠**。

**scene 手术（`dist/remove-legacy-entry.mjs`，一次性，已执行）**：定位 scene 索引 7（`__type__='e1cecZjz45FNrpXoBbijNMP'`, `_enabled=false`）→ 从 `$[5]._components[1]` 摘除引用 → splice 数组 → 全量 `__id__` 重映射（>idx 减 1）→ 校验无 dangling、GameRoot 只剩 UITransform + TowerManager。实测 **21→20 objects，stripped=1，remapped=13，refs=29**。删 6 文件：`GameManager.ts(.meta)`/`BattleView.ts(.meta)`/`Background.ts(.meta)`。

**gate 改写（只增不减，6 处，详见 DECISIONS 2026-12-04 删除轮条目）**：第 1 组 LEGACY_TYPES/LEGACY_FILES 必须不存在 + managerComps===1 + GameRoot 尺寸由 tmComp.node 取 + 新增 `_components.length===2`；第 3 组 SPRITES 改 import export-sprites 对象 + 反向断言旧 4 JSON 不得加载 + 新增「只有 TowerManager 可调 setDesignResolutionSize」；第 6 组删重复 import；第 11 组循环改单 TowerManager + 新增全局「AudioMgr 实例化站点恰好 1」+ 保留守卫断言（防御性）。

**验证门全绿**：`npm test` **128 passed** / `npm run typecheck` 干净 / `npm run check:cocos` **ALL PASSED**（11 组，**139 metas、52 paths、13 目录、60 PNG、assets 1649KB = audio 1493 + sprites 4 + tiles 3 + bg 1 + data 16 + code 132**；较删除前 142 metas/55 paths/1709KB/code 192KB 减 3 metas/3 paths/60KB code）/ `npm run build` **60.8kb 未变**。未动 root core/data → **无需 sync:cocos**；preview 冻结未动。

**有意偏离**：① 放弃 §10.20「守卫 + 布尔回滚」改物理删除（用户指令；守卫修复后用户仍报重叠，且本机无新构建无法证伪守卫方案，物理删除根除隐患）；② **TowerManager 的 enabled 守卫保留为防御性**（未来任何禁用组件仍须自守卫，红线 8 不变）；③ 旧 core/data/preview 保留（方案 A 边界，冻结蓝本 + 32 测试仍依赖）；④ §10.20 历史段不改写，由本节更正「保留禁用」决策已被物理删除取代。

**下一轮**：① 用户那份克隆 `git pull` 最新 commit → GUI 重填真实 AppID → 重新构建 → 打开**新目录 `build/wechatgame`**（非 wechatgame-001）→ `audit:build` → DevTools/真机重测重叠与摇杆；② **摇杆拖不住**若删旧入口后仍坏，按 `MoveInput.ts` 独立排查（`active` 由 setActive 控制、`clickedThisFrame` 抑制 tap、joyActive/held/joyBase 状态机、全局 TOUCH_MOVE 与 node 级 TOUCH_START 分工）；③ P2 TowerManager 拆分（827 行）。

### 10.22 固定摇杆轮（2026-12-05，用户摇杆反馈驱动，已落地）

**触发**：§10.21 物理删除旧入口后，用户报摇杆两点问题——「1.摇杆不能拖拽,单机就会切换位置, 2.摇杆可以固定出生位置 长按才能移动位置.」。

**question 锁定两决策**：① 摇杆交互 = **「固定左下 + 按住拖拽连续走」**（标准虚拟摇杆，常驻左下角，不再随指尖浮现；否掉「长按阈值后才走」与「长按可重新定位」）；② 点按移动 = **「去掉，只用摇杆 + 方向键」**（移除 doTap 点相邻格走一步）。

**旧动态摇杆根因（未唯一确诊）**：旧 `MoveInput.ts`（232 行）用 `this.node.on(TOUCH_START)`（node 级）+ 全局 `input.on(TOUCH_MOVE/END/CANCEL)` 混合，左半屏（`p.x < JOY_HALF_X=640`）把 joyBase 移到指尖 local 并 active。静态阅读未能唯一定位「拖不住」运行时根因（疑 node 级 TOUCH_START 传播/joyBase active 时序/吞触摸，或 doMove 返回 false 致 repeatPaused 让用户感知不连走）。**因用户本就要改设计，改为最稳健方案绕开**：全局 input 四事件（含 TOUCH_START）+ 显式命中检测 + 触摸 ID 跟踪，彻底绕开节点传播与吞触摸。

**新方案落地（`view/MoveInput.ts` 整文件重写，203 行）**：
- 常量 `JOY_R=56 / JOY_DEAD=12 / JOY_INTERVAL=0.18 / JOY_TOUCH_R=96 / JOY_MARGIN=130`；**删 TAP_MAX / JOY_HALF_X**。
- 字段删 `map/onTap/touchStart/joyActive`，新增 `joyCX/joyCY/joyTouchId`；保留 `active/joyBase/joyKnob/joyOpacity/held/curDir/acc/repeatPaused`。
- `init(onDir, joyParent)`（删 map/onTap 参数）注册全局 `input.on` KEY_DOWN + TOUCH_START/MOVE/END/CANCEL，onDestroy 全 off。
- `buildJoystick(parent)` 由 parent contentSize 算固定中心 `joyCX=-w/2+130 / joyCY=-h/2+130`（1232×616 → **-486,-178**）；base 192×192 固定，Graphics 圆 r70 + knob 56×56 圆 r26；`base.active=this.active`（mv 末子节点 → 地图之上）。
- `onTouchStart`：`!active||held` return → localOf → 距固定中心 `>96` return → 记 `joyTouchId=e.getID()`、held=true、清状态 → 立即 applyJoy。`onTouchMove`：`!held||getID()!==joyTouchId` return → applyJoy(local-固定中心)。`onTouchEnd/Cancel`：ID 匹配才 releaseJoy（无淡出 tween）。
- `applyJoy`/`update(dt)` 逻辑与旧版一致（死区归零、夹半径、主轴方向、换向立即 onDir；update 每 0.18s 重复，`!moved`→repeatPaused break）。
- import 清理：删 `Tween/tween/MapView/Pos/clickedThisFrame`。

**TowerManager 改动（802 行）**：`:187` init 改 `this.moveInput.init((d) => this.doMove(d), mv)`；**删 doTap + dirOf**（原 496-518）；删 `Pos` import；教学文案 `:385` 改「教学层：左下角摇杆按住拖动移动，撞怪弹出技能选择」；showHelp 前两行改「移动：左下角固定摇杆按住拖动连走 / 方向键 WASD」「撞怪弹出战斗预览，点选技能后进攻」（去「点怪也可预览」）。

**gate 第 9 组 7 处改写（只增不减）**：`:417` → `!/onTap|cellAt|clickedThisFrame|TAP_MAX|JOY_HALF_X/.test(miSrc) && !/private doTap/.test(tm)`「tap-to-move removed」；`:414` message「tap-enemy」→「bump-enemy」；`:460` 组标题 dynamic→**fixed joystick**；`:479` → `joyCX && joyCY && JOY_MARGIN && !JOY_HALF_X`「固定左下中心」；`:481` → `this.joyBase.active = v && joyTouchId && getID() && input.on(Input.EventType.TOUCH_START`「只在 playing 显示 + 全局 input + 单触摸 ID」；`:483` message →「fixed joystick + keys replace it」；`:492` → `/左下角固定摇杆按住拖动连走/` help copy。保留 :478 buildJoystick+TOUCH_MOVE+JOY_INTERVAL、:480 setJoyOpacity+setActive、:482 update+repeatPaused、:484 onDir/doMove boolean、:495 parseSave 夹取、:496 透明度预设。

**cc.d.ts 补桩**：`EventTouch.getID(): number`（原缺失，新 cc API 必须补桩否则 check:cocos 第二段 tsc FAIL）。

**验证门全绿**：`npm test` **128 passed** / `npm run typecheck` 干净 / `npm run check:cocos` **ALL CHECKS PASSED**（11 组，含桩 typecheck 无 TS 错误）/ `npm run build` **60.8kb 未变**。未动 root core/data → **无需 sync:cocos**；无新建组件文件 → 无需 assets:cocos；新 cc API 仅 getID（已补桩）；preview 冻结未动。

**有意偏离**：① 旧动态摇杆根因未唯一确诊即改设计（用户本就要固定摇杆，新方案绕开而非修补旧传播链）；② 去点按后撞怪预览只保留「移动进入」路径，点怪预览能力移除（用户决策「只用摇杆+方向键」）；③ `Ui.clickedThisFrame()` 保留导出无消费者（无害，不删弱）；④ §10.4 历史「布局 F 轮重写」措辞由本节更正为固定摇杆轮，§10.8/§10.10+ 历史段不改写。

**下一轮**：① 用户那份克隆 `git pull` 最新 commit → GUI 重填真实 AppID → 重新构建 → 打开**新目录 `build/wechatgame`** → `audit:build` → DevTools/真机验：重叠是否消失 + **固定摇杆能否按住拖拽连走** + 左下位置/透明度手感；② 固定摇杆真机手感微调（JOY_MARGIN 130 / JOY_TOUCH_R 96 / JOY_R 56 / JOY_DEAD 12 / JOY_INTERVAL 0.18 / 透明度 0.6 均初值）；③ P2 TowerManager 拆分（802 行）。

### 10.23 动态摇杆轮（2026-12-05，用户视野遮挡反馈 + 微信构建仍旧，已落地）

**触发**：固定摇杆轮（§10.22，commit f5deb51）后用户反馈两点——① 「我用 cocos 试了已经生效,但是 Build 成微信小游戏版本却还是老样子,摇杆不固定」；② 「摇杆非常挡视野」，要求改回**默认隐藏、按住屏幕左边在指尖自动生成透明度 90% 的摇杆、可拖拽、松手自动消失**。

**微信构建仍旧的排查（本机）**：`bear_cocos/build/` 只有 **wechatgame-001**（12-02 旧放置包），无 `build/wechatgame`；最新构建日志停在 **12-02 14:42**；`library/` 停在 **12-04 17:35**（早于 f5deb51）；appid 仍占位符 `wx6ac3f5090a6b99c5`。→ 本机无新微信构建。用户在另一份克隆/机器构建：**Cocos 预览走实时编译脚本（固定摇杆生效），微信构建产物用旧脚本**（那份克隆没 pull f5deb51 / 构建缓存未刷新 / DevTools 打开了旧目录 wechatgame-001）。**此管线问题不解决，动态摇杆改动同样不会在微信生效**，须按下方下一轮步骤干净重建。

**question 锁定**：透明度 = **「保留菜单可调，默认 90%」**（否掉「固定 90% 移除菜单设置」）。

**落地（动态浮现 + 保留固定摇杆轮的根因修复）**：
- `view/MoveInput.ts` 整文件重写（197 行）：删 `JOY_TOUCH_R/JOY_MARGIN/joyCX/joyCY`（固定中心常量/字段）；`joyOpacity` 默认 **0.9**；base 160×160 **初始 active=false（隐藏）**。`onTouchStart` 判 `local.x < 0`（左半屏，mapView 居中故 ⟺ 设计 x<640）→ `joyBase.setPosition(local)` 指尖浮现 + `active=true` + 设 opacity + 记 `joyTouchId=e.getID()` + held → `applyJoy(0,0)`（按下不动，须拖过死区）；右半屏 return。`onTouchMove` 喂 `applyJoy(local - joyBase.position)`；`releaseJoy` 清状态 + knob 归零 + **`joyBase.active=false`（松手即藏，无淡出 tween）**。`setActive(true)` 保持隐藏待触摸，`setActive(false)` releaseJoy。**全局 input 四事件 + 单触摸 ID 跟踪原样保留**（绕开旧 node 级传播/吞触摸根因）。`applyJoy`/`update` 死区 12/夹半径 56/主轴/换向立即 onDir/0.18s 重复被挡 repeatPaused 不变。
- `core/tower-save.ts`：`defaultSave` 与 `parseSave` 回退默认 **0.6→0.9**（夹 0.1..1 不变，不升存档版本）→ **sync:cocos copied=1**；`tests/tower.test.ts` 3 处断言 0.6→0.9（default save / 缺字段回退 / "x" 回退）。
- `TowerManager.ts`：教学文案 :385 与 showHelp 首行改「按住左半屏浮现摇杆拖动连走 / 方向键 WASD」。
- gate 第 9 组改写（只增不减）：:460 组标题 fixed→**dynamic joystick**；:479 → `joyBase.setPosition && active=true && active=false && !/joyCX|joyCY|JOY_MARGIN/`「默认隐藏/指尖浮现/松手藏/无固定中心」+ **新增** `local.x >= 0`「只左半屏浮现」；:481 → `!this.active || this.held && joyTouchId && getID() && input.on(TOUCH_START`「playing+未持有门控 + 全局 input + 单 ID」；:483 message dynamic；:492 help 文案 `/按住左半屏浮现摇杆拖动连走/`；:495 parseSave 默认 **0.9**。保留 buildJoystick/TOUCH_MOVE/JOY_INTERVAL/setJoyOpacity/setActive/update/repeatPaused/onDir boolean/菜单透明度预设。

**验证门全绿**：`npm test` **128 passed** / `npm run typecheck` 干净 / `npm run check:cocos` **ALL CHECKS PASSED**（11 组，含桩 typecheck）/ `npm run build` **60.8kb 未变** / `sync:cocos` **copied=1**（tower-save.ts）。动了 core → 必须 sync；无新建组件 → 无需 assets:cocos；cc.d.ts 桩无需再补（getID 上轮已补）；preview 冻结未动。

**有意偏离**：① 固定摇杆（§10.22）改回动态浮现（用户「非常挡视野」；固定常驻遮挡地图，动态只在按住时出现）；② **保留固定摇杆轮的全局 input + 单 ID 根因修复**（动态浮现不等于回到旧 F 轮的 node 级混合，拖拽可靠性不回退）；③ 透明度默认 0.6→0.9 属 core 改动（用户要 90%，保留菜单可调）；④ §10.22/§4.15 固定摇杆轮历史记录不改写，由本节取代。

**下一轮**：① **微信构建管线干净重建**（用户那份克隆 `git pull` 到最新 commit → Cocos 删 `build/wechatgame` + 清 `library/`、`temp/` 缓存强制重导入 → 构建面板填**真实 AppID** → 重新构建 → DevTools 打开**新目录 `build/wechatgame`**（非 -001）→ `npm run audit:build` → grep 产物 `assets/main/index.js` 含新代码标记如 `joyTouchId`/`local.x` 确认非旧脚本）；② DevTools/真机验动态摇杆：左半屏按住浮现、拖拽连走、松手消失、90% 透明度手感；③ 常量 JOY_R 56/JOY_DEAD 12/JOY_INTERVAL 0.18/默认透明度 0.9 待真机微调；④ P2 TowerManager 拆分（802 行）。

### 10.24 胶囊安全区 + 空心描边摇杆轮（2026-12-05，用户截图红圈驱动，已落地）

**触发**：用户真机/DevTools 截图红圈框住顶黑边右上——「这里严重挡住了 没办法操作,摇杆透明度不够,可以设计成 [参考图] 这种样子」。参考图为**空心细描边环**摇杆（细白外环 + 细环微填充 knob）。

**诊断（关键）**：红圈里的「••• ◉」深色胶囊**不是摇杆**，是**微信原生胶囊按钮**（更多/关闭），固定占屏幕右上角，盖住了顶黑边 row1 的「跳」「≡」与 row2 同伴头像 → 点不到。摇杆是另一回事（按住左半屏才浮现，截图无触摸故未显示）。摇杆「透明度不够」实为**实心填充圆盘**（base fill bgCard + knob fill woodBtn）显得不透，非 UIOpacity 数值问题。

**question 锁定两决策**：① 胶囊让位 = **「右簇左移留安全区」**（静态预留，否掉「动态读 wx.getMenuButtonBoundingClientRect」与「跳/≡ 改地图浮层」）；② 摇杆样式 = **「空心细描边环」**（base 只描边不填充、knob 细环+微填充，默认透明度 0.9 不变；否掉「降默认 0.5」与「保持实心只降透明度」）。

**落地（纯视图 + gate）**：
- `TowerManager`：新增 `const CAPSULE_SAFE_X = 440`（bar 局部，胶囊安全区左界；小屏机型胶囊换算更宽故预留到 440）。menuBtn `CAPSULE_SAFE_X-30`(=410)、skipBtn `CAPSULE_SAFE_X-78`(=362)、companionRow `CAPSULE_SAFE_X-80`(=360)；goalLb w280@370→**w190@140**、cardLb @330→**@120**。row1/row2 右缘 ≤430 < 440，胶囊区（x≥440）两行全空。
- `MoveInput.buildJoystick`：base `lineWidth 3→2`、**删 fill**（只 `strokeColor T.textHi` + `circle r70` + `stroke()`）；knob `lineWidth 3→2`、`strokeColor T.textHi`、`fillColor = new Color(textHi.r,g,b,40)`（微填充）+ `circle r26` + fill+stroke。新增 `Color` import（cc.d.ts 桩已有 r/g/b/a 构造，无需补）。空心细环不再实心挡视野。
- gate 第 9 组：`:464` cardLb/companionRow 坐标改新值 + **新增 2 条**（CAPSULE_SAFE_X=440 与三 offset、goalLb w190@140）；`:495` menuBtn/skipBtn 改 CAPSULE_SAFE_X 表达式；**新增 2 条**摇杆描边（base `\bg\.fill\(\)` 反向断言无实心 + `g.circle(0,0,70);g.stroke()`、knob `new Color(...,40)` 微填充 + lineWidth 2）。只增不减。

**验证门全绿**：**128 测试** / typecheck 干净 / check:cocos **ALL CHECKS PASSED**（11 组，含桩 typecheck，新增 4 条断言全 ok）/ build **60.8kb 未变**。纯视图 + gate（core/data 未动）→ 无需 sync:cocos；无新建组件 → 无需 assets:cocos；Color 桩已有 → cc.d.ts 无需补；preview 冻结未动。

**有意偏离**：① 胶囊安全区用**静态预留 440** 而非动态读 wx 矩形（简单稳定、无平台耦合；代价是极宽胶囊机型仍可能略碰，440 已按小屏估算留余量）；② 摇杆默认透明度保持 0.9（空心描边本身已很透，无需再降）；③ 右簇左移后 row1 中段（-470..140）留空较多，为胶囊让位的必要代价。

**下一轮**：用户另一台电脑 pull 最新 commit → 干净重建（§10.23 步骤）→ DevTools/真机验：跳/≡/同伴不再被胶囊盖、可点；摇杆空心细环观感；P2 TowerManager 拆分。

### 10.25 标题高清海报程序化落地轮（2026-12-05，用户「海报不好看/没按设计」驱动，已落地）

**触发**：用户「主页面的海报图片还是不好看 没有按照我之前说的设计 可以把主页背景图设计好了再继续下一步」。原 title-bg 为 F7 160×90 像素占位 ×8，观感差且非 PROMPTS v2 设计。

**路线（无 AI 出图工具）**：本会话无图像生成工具，改**程序化 HD 绘画**：新增 `tools/export-title-hd.mjs`（`npm run bg:hd`），1280×720 Float32 画布 + smoothstep 抗锯齿（AA 1.1）+ 椭圆/胶囊/盒图元 + 径向 glow + 旋转光锥 + 剪影并集 + 月牙轮辉光（`rim = max(0, cov(shifted)-cov)`）+ 中央负空间 mask + vignette。色板全复用 export-title-bg PALETTE hex 转 RGB，明暗用 `shade()/mix()` 派生，**不新增基础 hex**（守 STYLE 红线）。生成到 `dist/title-hd.png` 预览，read 回读目视迭代 3 轮，满意后 `npm run bg:import -- dist/title-hd.png` 安装（linear、保留 uuid）。

**构图（按 PROMPTS v2 模板）**：左下四同伴（brown 坦克/熊猫/马来熊橙胸斑/树懒持装置）向右上推进；右上 towering Boss（冠徽章+红眼+怒眉+条纹西装+金领带+袖扣+蜂蜜虹吸滴落）；对角火花 28 颗左下→右上；顶部烟囱+吊灯光锥+左右蜜罐金液位窗+红色警报光锥；中央竖带（x470..810）暗色负空间给标题/按钮；图内无字。

**可读性迭代（关键教训）**：v1 剪影用近黑 `shade(K,1.25)` 贴在暗绿背景上 = 暗_on_暗 完全不可读（熊变成黑团）。v2 改**身体 mid-tone 暖棕（`shade(B,1.5)`）+ 背后暖 glow 背光 + 强轮辉光 + 脸部（浅色口鼻+眼点）**才读得出熊；Boss 加怒眉+红眼 glow 才显凶。v3 收 AA 1.6→1.1 去模糊、条纹裁剪到腹部椭圆内（否则竖线浮在背景像笼子）、减火花/烟雾控包体。

**包体（关键）**：v2/v3 细节增多后 PNG 336~355KB 超 300KB 预算。根因 `png-meta.encodePNG` 用 **filter 0(None) + 默认 deflate**，对平滑渐变最差。改 **Paeth(filter 4) 逐行预测 + deflate level 9** → **236.7KB**（画质不变，read 回读一致）。该改动惠及所有导出器（像素图也更小），解码侧无依赖 filter 0（import/gate 只读 IHDR/meta）。安装后 assets 总 **1883KB / 2048KB**。

**落地文件**：tools/export-title-hd.mjs（新）、tools/png-meta.mjs（Paeth+level9）、package.json（+bg:hd）、bear_cocos/assets/resources/bg/title-bg.png+.meta（1280×720 linear 237KB 替换 160×90 nearest）。gate 第 4/9 组 HD 分支首次真实 exercised（minfilter linear ok）。

**验证门全绿**：128 测试 / typecheck / check:cocos ALL PASSED（11 组）/ build 60.8kb。core/data 未动 → 无需 sync:cocos；preview 冻结未动。

**有意偏离**：① 程序化 HD 为**风格化软边剪影+光效**，非 AI 厚涂笔触；无 AI 工具下的最优解，用户侧 AI 图就绪后 bg:import 覆盖并登记 PROMPTS 台账。② 分辨率取最低合规 1280×720（非 master 2560×1440）控包体。③ png-meta 压缩改 Paeth 属共享工具增强，为达 300KB 预算的最干净杠杆。

**下一轮**：形象面板 128 组合 + 弹窗摇杆门控（已获批计划）；或用户侧 AI 海报替换。

### 10.26 海报 v3 方向 + v6 占位 + 幻幻换种轮（2026-12-05，已落地）

**v4–v6 迭代**：用户「还不够好」→ v4 cel shading（`paintFigure` 高光带/阴影带/薄轮辉光取代模糊 glow）+跨步姿态+接触阴影+teal/warm 调色；用户给另一 AI 参考图拍板 **v3 art direction**（马锁狗 Boss+马头骑士+斗篷主角入画+哥特工业工厂，见 DECISIONS/PROMPTS v3 模板）→ v5 整体改构图、v6 细化獒犬宽颅垂肉/马头长口鼻立耳/熔炉尖拱窗熔橙红/烟囱降高使烟可见/雾加深。**v6 291KB 已 bg:import 安装为临时占位**（assets 1937KB/2048KB，余量 111KB）。

**最终路线（question 确认）**：程序化矢量剪影达不到参考图厚涂质感 → **用户侧 AI 出图 + bg:import 导入**；完整 prompt（v2 前缀色板行换青灰石变体 + v3 模板 + 负向）已交用户；AI 图宜 ≤400KB。

**幻幻换种 sloth→spectacled**：用户指出海报树懒不对劲（原 species id `sloth`=懒熊非树懒，prompt 误写 arboreal sloth）→「换一种看起来聪明的熊」→ **眼镜熊**（眼周奶油斑似眼镜）。改动：data/companions.json+bears.json species（bears desc 同步）、tools/export-icon.mjs LINEUP、tools/export-title-hd.mjs 第四同伴（深棕身 shade(B,1.2)+双眼奶油眼镜斑+重绘眼点+持解码装置）、PROMPTS v2/v3 模板+台账+变更记录、STYLE 阵容/四同伴/头像行、DESIGN §4.9 复用清单+同伴头像、DECISIONS +2。**零新美术**（spectacled.png 精灵已存在）；同伴 id/性格/被动/技能不动；`sloth` 仍为主角毛色选项；core 逻辑/测试/gate 无 species 硬编码 → 无需改。

**验证门**：data 改动 → sync:cocos；128 测试 / typecheck / check:cocos / build 见工作记录。store/icon-144.png 重导出（LINEUP 含 spectacled）。

**下一轮**：用户 AI 图导入验收 → 形象面板 128 组合 + 弹窗摇杆门控。

### 10.27 最终海报入库 + JPEG 管线轮（2026-12-05，已落地）

**触发**：用户第五稿（v3.3 prompt 产物）验收「这张图很不错」「就这张图了」，给本地路径 `dist/bearsbattle.jpg`。源图 **1280×720**（正好最低合规、严格 16:9）、**413.6KB**，而当时包体余量仅 **113KB**（assets 1937KB/2048KB）→ 直接导入超门。

**压缩路线**：厚涂照片级 AI 图无损 PNG 转码会膨胀，**JPEG 保质最省**。本机 **Python 3.8 + Pillow 10.4.0 可用**（ffmpeg/magick 不在 PATH）：`Image.open('dist/bearsbattle.jpg').save('dist/title-final.jpg', quality=85, optimize=True)` → **217KB**（222638B），观感无损。

**管线改造（支持 JPEG，五处）**：
- `tools/png-meta.mjs`：新增 **`imageSize(buf)`** 嗅探格式——PNG 签名读 IHDR 返回 `{w,h,ext:'png'}`；`FF D8` 扫 SOF 段（marker 0xC0..0xCF 排除 0xC4/0xC8/0xCC，跳过独立 marker 0xD8/0x01/0xD0..0xD7）返回 `{w:readUInt16BE(off+7),h:readUInt16BE(off+5),ext:'jpg'}`；否则 throw。`imageMeta(uuid,name,w,h,filter,ext)` 与 `writeImage(outDir,name,buf,w,h,filter,ext)` 加 **ext 参**：`files:['.json','.'+ext]`、`userData.hasAlpha = ext==='png'`、落 `${name}.${ext}`+`.meta` 保留既有 uuid。
- `tools/import-title-bg.mjs`：删本地 readIHDR 改用 `imageSize`；接受 PNG/JPEG；`writeImage(...,'linear',ext)`；**导入后 rmSync 删异格式旧文件+meta**（title-bg.png/.meta 或 title-bg.jpg/.meta）防 Cocos 同名路径冲突。
- `tools/export-title-bg.mjs`（bg:cocos 160×90 像素回退）：写 png 后 **rmSync 删 title-bg.jpg+.meta**，保证任一时刻只有一种格式。
- `tools/check-cocos.mjs`：import imageSize；资源解析扩展名列表加 `.jpg`；filter 扫描循环含 `.jpg.meta`；allowLinear 认 `bg/title-bg.png.meta` 或 `.jpg.meta`；第 9 组背景断言改**优先 jpg 再 png**（`bgPath = existsSync(bgJpg) ? bgJpg : bgPng`）+ 用 imageSize 取尺寸。
- **TowerManager 无需改**：加载路径 `bg/title-bg/spriteFrame` 与扩展名无关（:282）。`tools/audit-build.mjs` 只按 `sprites/` 目录名统计 native png（:62/:123），bg 不参与 → jpg 不影响审计；**微信构建后仍需跑 audit:build 实测**。

**入库**：`npm run bg:import -- dist/title-final.jpg` → `bear_cocos/assets/resources/bg/title-bg.jpg`（linear、1280×720、217KB），旧 title-bg.png+.meta 被导入脚本删除；**assets 总 1864KB / 2048KB（余量 184KB）**。

**验证门全绿**：check:cocos **ALL CHECKS PASSED**（11 组）/ **128 测试** / typecheck 干净 / build **60.9kb**。core/data 本轮未动（换种轮已 sync）→ 无需再 sync:cocos；preview 冻结未动。

**有意偏离**：① 最终图取 **JPEG q85** 而非 PNG——413.6KB 超 113KB 余量，无损转码膨胀，JPEG 为包体最优且厚涂图观感无损；② 分辨率取最低合规 1280×720（源图即此尺寸）；③ **用户验收覆盖构图规格偏离**（Boss 长外套非裸肌肉挽具/川宝蹲姿/中央工厂偏亮 UI 负空间弱于模板/身高序部分未达/幻幻圆眼镜观感），验收权在用户不再迭代；④ 台账模型/seed 用户未提供，待补。

**下一轮**：形象面板 128 组合 + 弹窗摇杆门控（已获批计划）；微信端那份克隆 pull + 删 build/wechatgame + 清 library/temp + 填真实 AppID 重建 + audit:build + DevTools/真机确认（jpg 首次进微信产物）。

### 10.28 标题改名 + 删预览 + 紧迫特效 + 音乐阴暗化轮（2026-12-05，已落地）

**触发**：用户标题截图圈除居中像素主角预览「这里可以删掉」+「主页面要有紧迫感、音乐要阴暗一些、游戏叫『快跑啊大熊-血汗工厂』」。question 两问锁定：副标题排布「主『快跑啊大熊』+副『血汗工厂』」、紧迫感「加零新美术动态特效」。

**TowerManager.showTitle 改动**：① 删 `heroPreview` 三层像素预览块（冷静像素脸与阴暗哥特背景冲突）；② 主标题改 `mkLabel(t,'快跑啊大熊',54,...)`、副标题改 `mkLabel(t,'血汗工厂',20,...)`；③ 新增紧迫特效层（bg 之后、文字/按钮之前）：全屏 `mkRect(...,T.red,'alarm')` + `opacity` 0→22→0 repeatForever 警报脉冲；14 颗 `mkRect(t,3,3,ex,-380, orange|goldHi,'ember')` 位置 tween `new Vec3(ex+drift,380,0)` 上升 + UIOpacity 淡入淡出 repeatForever（确定性模运算布点/时长/延迟，非 Math.random）；主标题 `opacity` 255→210→255 呼吸。④ 新增 `private titleFx: object[]` + `private stopTitleFx()`（索引循环 `Tween.stopAllByTarget`），在 showTitle 重建与 startGame 销毁标题前调用防 tween 泄漏。新增 import `Vec3`。

**cc 桩**：`Tween.repeatForever(embedTween?)` 补入 tools/cocos-check/cc.d.ts（引擎 3.8.8 `cocos/tween/tween.ts:685` 核实存在）；Vec3 桩已有。

**core/music.ts 阴暗化**：`LOOPS.title` 由 `{root:60,MAJOR,bpm:80,triangle,drums:light,pad:none,prog:[0,4,5,3]}` 改 `{root:57,MINOR,bpm:66,lead:'sine',long:true,pad:'wind',drums:'none',prog:[0,5,2,6]}`；`TITLE_MELODY` 重写为低音区 A3–G4（57/59/60/62/64/65/67）稀疏小调旋律，全部落在 A 自然小调音阶（root57 MINOR 音级 {0,2,3,5,7,8,10}），满足 music.test「melody/bass in scale」。

**gate（只增不减 + 改写扫描目标）**：第 9 组 +3 断言（改名+删预览 `!/疯狂大熊/ && !/heroPreview/`；紧迫特效 `'ember'/'alarm'/repeatForever/stopTitleFx`；音乐阴暗读 core/music.ts title 行 root5x/MINOR/bpm6x/sine/wind/none）；第 10 组原「网格探索解谜」副标题 needle **改写**为 `mkLabel(t,'血汗工厂',20`（副标题已不含玩法类型字样，扫描目标随改名更新，reset 弹窗断言保留）。tests/music.test.ts +1「title loop is dark」断言 bpm≤72/root≤57/sine/drums none/pad≠none/long/旋律最高≤69。

**验证门全绿**：sync:cocos copied=1（music.ts）；**129 测试** / typecheck 干净 / check:cocos **ALL CHECKS PASSED**（11 组）/ build **60.8kb**。preview 冻结未动。

**有意偏离**：① 副标题弃「网格探索解谜」字样（用户选最简两行），玩法类型仍在玩法说明/GDD；② 紧迫特效用确定性模运算布点（非随机）保证可复现；③ 标题呼吸用 UIOpacity 微脉冲而非改色/描边（保可读性）；④ 改名只改显示名与文档现行文本，代码符号/仓名/存档键保留。

**后记**：本轮特效层因预览卡死在 §10.29 整层移除；且 core/music 改动须 `npm run audio:cocos` 重生成预生成 clip 才生效（本轮遗漏，§10.29 补跑）。

**下一轮**：形象面板 128 组合 + 弹窗摇杆门控；微信端干净重建 + 真机验新标题/音乐/特效。

### 10.29 标题卡死回退 + 血红色副标题静态血迹轮（2026-12-05，已落地）

**症状与诊断链**：用户报「用 cocos 打开 直接应用卡死」。question 1 定位「点运行后游戏卡」（排除编辑器打开卡/构建卡）；question 2「动画在动但点不了」（火星/脉冲在跑、按钮点不了或极卡）→ boot 完成、jpg 背景加载成功、tween 在跑，排除资产/boot 挂起；嫌疑锁定新增 fx 层每帧开销/输入面。**排除音乐**：AudioMgr 运行时只 load/play `resources/audio/*` 预生成 AudioClip，不在运行时用 core/music 合成。loadFrame 出错也 resolve 不挂 boot；jpg meta 结构合法（uuid 保留、linear、1280×720）。另注意 loadFrame 对所有加载帧强制 NEAREST 会覆盖 HD bg 的 linear meta（历史既有行为，观感问题非卡死）。

**回退改动（TowerManager）**：删 showTitle 内 alarm/14 embers/title pulse 块、`titleFx` 字段、`stopTitleFx()` 方法及 showTitle 重建/startGame 两处调用、`Vec3` import。保留改名/删预览/海报/按钮。

**血迹效果**：新 token `blood:'#8A0F0F'` 先入 STYLE UI 色板表再进 Ui.ts T；副标题 `mkLabel(t,'血汗工厂',20,T.blood,0,160,{w:900,bold:true,outline:2})`；静态垂滴 `drips:[[-24,2,10],[-6,3,16],[14,2,7],[30,2,12]]` 索引循环 mkRect（顶 y=149，中心 y=149-h/2）+ 滴珠 3×3@(-6,131) + 溅点 2×2@(-32,138)/(22,134)，节点名 'blood'。全静态 Sprite 零 tween。

**audio:cocos 补跑**：`npm run audio:cocos` 重生成 32 clips 1.46MB（title.mp3 98KB），阴暗 title 音乐首次真正进资产。**教训：改 core/music.ts 必跑 audio:cocos，否则运行时音乐不变**。

**gate**：fx 断言改写为 `/mkLabel\(t, '血汗工厂', 20, T\.blood/ && /'blood'/ && /blood: '#8A0F0F'/（uiSrc）&& !repeatForever && !'ember' && !'alarm' && !stopTitleFx`（只增不减：断言数不变，扫描目标随回退更新）。

**验证门全绿**：129 测试 / typecheck 干净 / check:cocos ALL PASSED（11 组，audio 1493KB / assets 1864KB）/ build 60.8kb。纯视图+工具+文档，core/data 未动 → 无需 sync:cocos。

**待验**：用户重跑确认可点性恢复；若仍卡，下一嫌疑 jpg 背景/loadFrame 强制 NEAREST，继续二分。动态特效如要回归，换静态暗角或单 schedule 驱动等更安全实现并先真机验证。**（后续：用户确认不卡；火星回归后仍卡，根因定位见 §10.30。）**

### 10.30 副标题加大 + 火星回归 + repeatForever 卡死根因修复轮（2026-12-05，已落地）

**触发**：用户确认回退后不卡，要求「血色工厂字体大一些，火星特效没有了 再加上」；仅恢复火星层后用户复验「一加火星就卡住了」→ 读本机引擎源码定位根因。

**副标题加大**：「血汗工厂」20→28（bold blood outline2 不变）；血迹垂滴随字宽重排（顶 y=145，x=-34/-8/20/42，滴珠 @(-8,127)，溅点 @(-46,134)/(30,130)）。

**火星回归**：只恢复 14 颗火星层（确定性模运算布点不变），titleFx/stopTitleFx 清理恢复；全屏警报脉冲/标题呼吸保持移除。

**卡死根因（引擎源码核实）**：`tween(em).delay().to().call().repeatForever()` —— 3.8.8 `repeatForever()`（tween.ts:685）只 pop **最后一个动作**；若前面还有动作，走 `repeat(action, Number.MAX_SAFE_INTEGER)` 分支而非 RepeatForever。pop 出的是 `.call`（ActionInstant，时长 0）→ `Repeat.initWithAction`（action-interval.ts:471）：总时长 0 被 initWithDuration 置为 FLT_EPSILON，`_nextDt = 0/FLT_EPSILON = 0`；`update` 内 `while (dt > _nextDt && _total < _times)` 每轮增量 `0/FLT_EPSILON = 0` 永不推进 → **单帧执行 ~9×10^15 次循环，主线程硬卡死**。触发时机 = 首个 delay+dur（3–9s）走完进入 Repeat 时，与「火星先上升一次（动画在动）随后按钮点不了」完全吻合。警报脉冲/标题呼吸的 repeatForever pop 出的是有时长 `.to`，不会卡（但语义上只重复最后一段）——**原卡死真凶同样是火星 `.call`**。

**修复**：两条火星 tween 的 `.repeatForever()` 前加 **`.union()`**（tween.ts:434，把前面全部动作合并为单个 Sequence）→ pop 后 `_actions` 为空 → 走真 `RepeatForever` 分支（duration Infinity，step 正常重启整段）。opacity tween 同样加 union（否则只重复最后一段淡出，视觉 bug）。cc 桩补 `union(fromId?)`。

**gate**：+1 回归断言——tm 中每个 `.repeatForever()` 必须紧跟 `.union()` 之后（计数 2）；fx 断言改写为「28px 血红副标题 + 静态血迹 + 火星回归 + 无 alarm」；第 10 组副标题 needle 20→28。

**验证门全绿**：129 测试 / typecheck 干净 / check:cocos ALL PASSED（11 组）/ build 60.8kb；assets 1864KB。纯视图+桩+gate，core/data 未动 → 无需 sync:cocos。

**教训（通用）**：Cocos 3.8.8 任何含 `.call`/`.set` 瞬时动作的循环 tween 必须 `.union().repeatForever()`；repeatForever 只重复最后一个动作而非整条链。

### 10.31 真机背景缺失（packs 合并文件缺件）+ showMenu 加载期守卫（2026-12-05）

**报障一：模拟器正常、真机标题背景纯深绿**。截图背景色恰为 `T.bgDeep`，即 `showTitle` 的 `else { whiteFrame + T.bgDeep }` 回退分支 → `frames['bg:title']` 为空 → `loadFrame` 走了 error 分支（非 GPU/渲染问题）。真机 vConsole 给出决定性错误：

```
WAGame.js:1 readFile:fail no such file "assets/resources/import/08/0862c08c2.json"
```

**机制**：Cocos builder 按 `assets/resources/config.json` 的 `packs`（`{ "<哈希>": [uuid索引…] }`）把多个子资产合并进单个 `import/<前2位>/<哈希>.json`。本机 12/2 陈旧构建实测 `packs = { "0bd58d9e6": [3,4,6,2,5,7,8,9,10,12,11,13] }`，对应 `import/0b/0bd58d9e6.json` 存在。真机那份产物 `config.json` 引用了 `0862c08c2` 但该文件**未随包发出** → 依赖解析失败 → `resources.load('bg/title-bg/spriteFrame')` 报错 → `loadFrame` 吞错 `resolve()` → 绿色回退。**属构建/打包不一致，非代码缺陷**。

**逐项排除**：①jpg 本体——PIL 读出 `JPEG RGB (1280,720) progressive=None subsampling=None`（baseline，非渐进）；②meta——`ver 1.0.27 / importer image / uuid 2662d14b-7573-442d-973e-1f79c996a20d / files ['.jpg','.json']`，subMetas `@6c48a` texture（linear/linear/mipfilter none/clamp）+ `@f9941` sprite-frame（1280×720、trimType none、packable false），userData `hasAlpha:false`、`redirect @6c48a`，齐全合法；③引擎——`asset-manager/downloader.ts:263-271` 把 `.png/.jpg/.jpeg/…` 全映射到同一 `downloadImage`，`download-dom-image.ts` 用 `new ccwindow.Image()`（小游戏＝`wx.createImage()`）+ `img.src=url`，失败抛 `getError(4930,url)`，**jpg 无特殊歧视**；④git——`git ls-files` 确认 `title-bg.jpg` 与 `.meta` 均已跟踪，`git check-ignore` 无命中，已随 `0fd756b` 推送。

**修法（构建机执行）**：`git pull` → 删 `bear_cocos/build/wechatgame*` → 清 `bear_cocos/library/`、`temp/` → Cocos 重导入确认 Assets 面板有 `resources/bg/title-bg.jpg` → Build 微信小游戏 + 填**真实 AppID**（占位符 `wx6ac3f5090a6b99c5` 无法上传）→ `npm run audit:build` 须全绿 → DevTools 打开**新构建目录**（非 -001）+ 清缓存全部清除 → 预览/上传。本机只有 `wechatgame-001`（2026/12/2 14:42，早于 12/5 jpg 入库），其 `config.json` 无 bg uuid、native 下无 `*2662d14b*`，与真机产物无关。

**报障二：`MiniProgramError: Cannot read properties of undefined (reading 'muted')`，栈 `o.detail ← a.showMenu`**。根因＝**加载期菜单按钮无守卫**：`onLoad` 同步调 `buildRoot()`，其中 `menuBtn`(≡) 建好即 active 并 `onBtn(..., () => this.showMenu())`；而 `this.save` 只在 `loadAll().then()` 内赋值（`TowerManager.ts:131-139`）。真机解码 ~1.5MB mp3 + 217KB jpg + 全部精灵明显慢于模拟器，加载窗口内点 ≡ → `showMenu` 构造 items 时读 `this.save.muted`（:661）→ undefined 抛错。对照：`doMove`(:482) 与 `doSkipTutorial`(:793) 早有 `if (!this.ready || !this.playing) return`，`MoveInput.active` 默认 false，`persist` 有 `if (!this.save) return`，`unlockAudio` 有 `if (this.audio)` —— **showMenu 是唯一漏网入口**。修：首行加 `if (!this.ready) return;`。

**audit:build 增强（坑固化为门）**：①全局 packs 完整性——`Object.keys(cfg.packs)` 每个键必须在 `import/` 下有 `<哈希>.json`，缺则 FAIL 并写明真机症状 `readFile:fail no such file`；②新增 `3b. title background (HD image)` 组——源图唯一（png/jpg/jpeg）、bg spriteFrame 在包内、bg 纹理可解析、`bg/<base>/spriteFrame` bundle path 暴露、native 原图按 uuid 前缀命中 1 个；③**修正既有缺陷**——原 sprite 循环统计所有 `@f9941.json`，bg 入库后会把 bg 误计入 sprites 使 `spriteCount === names.length` 必败；现按 `sfName === bgBase` 分流（`bgCount`/`bgBad` 独立），且 bg 的 linear 采样不触发 NEAREST 补偿警告。对陈旧 -001 实跑：正确报出 bg 缺失（spriteFrame 0 / path 未暴露）+ boss10 缺失，packs 完整性 1/1 通过。

**gate**：check-cocos +1 断言——`showMenu`/`doMove`/`doSkipTutorial` 三个触摸入口均须 ready 守卫（消息写明 menuBtn 自 buildRoot 即活跃、真机慢加载窗口内点击读 undefined.muted）。

**验证门全绿**：129 测试 / typecheck 干净 / check:cocos ALL PASSED（11 组）/ build 60.8kb。纯视图+工具+gate，core/data 未动 → 无需 sync:cocos。

**教训（通用）**：①「模拟器正常真机缺图」先取真机 vConsole 原文，`readFile:fail no such file import/**/<哈希>.json` 直指 packs 合并文件缺件＝构建不一致，干净重建而非改代码；②凡 onLoad 同步建 UI 而数据异步就绪者，**每个触摸入口**都要 ready 守卫，真机加载窗口远长于模拟器。

### 10.32 PNG 量化入库 + 标题音乐 setScene + boot 加载界面（2026-12-05）

**触发**：用户新出 `dist/bearsbattle.png`（1280×720 RGB **1461KB**）要求换 PNG 重试；报标题页无音乐；要求加载界面「所有资源准备完毕了再加载」；完成后提交发布。

**体积取舍（Pillow 实测候选）**：1280×720 q256=725.1KB / q128=602.0KB；1024×576 q256=477.8KB；960×540 q256=421.5KB / **q160=373.7KB** / q192=393.3KB / q128=351.5KB；880×495 q256=357.2KB；960×540 无损 RGB=908.4KB。预算：assets 门 2048KB − 非 bg 1647KB = **401KB**；微信主包 4096KB − 陈旧包壳 3400KB（cc.js 1459 + web-adapter 100 + internal 109 + 音频 1493 + 其余）≈ **590KB**。**定 960×540 @160 色 MEDIANCUT = 373.7KB**（`dist/bgcand-q160-960.png`），目视验收带纹轻微。`npm run bg:import -- dist/bgcand-q160-960.png` → `resources/bg/title-bg.png`（linear、**uuid 2662d14b-… 保留**、rmSync 删 title-bg.jpg+.meta）→ assets **2021KB**。

**规格变更**：`import-title-bg.mjs` 下限 `w<1280||h<720` → `w<960||h<540`（16:9 校验不变）+ **新增 `buf.length > 400*1024` 拒绝**；`check-cocos.mjs` `bgHd` 改 `bgW>=960 && bgH>=540 && 16:9` + **新增 bg ≤400KB 断言**。理由见 DECISIONS：1280×720 量化 PNG 最小 602KB 超双门。

**标题音乐根因与修**：`AudioMgr` 的 `setScene(biome,battle)` 是唯一给 `music.clip` 赋值并 `apply()` 起播的入口，而它**只被 `TowerManager.refresh()`（局内）调用**；标题页 `currentKey=''`、`music.clip=null`，`apply()` 的 `this.music.clip && !playing` 条件不成立 → 静音。修：`showTitle()` 末尾加 `this.audio.setScene('title', false);`（'title' 在 MUSIC_CLIPS；`setScene` 的 fallback 'forest' 不会触发）。返回主界面/声音开关重建标题时同样起播；`startGame→refresh` 切局内 biome。微信侧 AudioSource 走 InnerAudioContext，无浏览器 autoplay 手势门槛；`unlock()`（TOUCH_START）仅置 unlocked + apply 兜底。

**加载界面实现**：新增字段 `loadingRoot/loadingLb/loadingFill/loadDone/loadTotal`。`onLoad` 在 `loadAll()` 前 `showLoading()`：`mkNode('loading', this.node, 1280, 720, 0, 0)`（buildRoot 之后创建故在 topBar 之上）+ `mkRect` ink 底 + 标题 40 goldHi + `loadingLb` 百分比 + 320×8 条（`UITransform.anchorX=0`、初始宽 0）+ TOUCH_START/END swallow。`track<T>(p)` 以 then 双回调计数（成功/失败都 bump，失败 rethrow）；`loadAll` 三段预置 `loadTotal`：起始 4（hero/companions/equips/index）→ `+= index.order.length`（层文件）→ `+= tiles.length + FUR_IDS.length + HAIR_IDS.length + GENDER_IDS.length + kinds.length + 2`（美术 + bg + audio.load）；`tileNames()/entityKinds()` 提前到 jobs 构建前。`bumpLoad()` 更新 `加载中 ${round(done/total*100)}%` 与条宽 `320*r`。`.then`：parseSave/hasSave/ready 后 `hideLoading()`（removeFromParent+destroy+置空）再 `showTitle()`；`.catch`：console.error + 遮罩文案改「资源加载失败，请重启小游戏」（不再露出可点菜单）。

**gate**：+3 断言——①showLoading/hideLoading/调用点/track/`mkNode('loading'…)`/失败文案齐全；②`this.audio.setScene('title', false);` 存在；③bg ≤400KB。尺寸断言改写 ≥960×540（16:9 与 filter 一致性断言保留）。

**验证门全绿**：129 测试 / typecheck 干净 / check:cocos ALL PASSED（11 组）/ build 60.8kb；assets 2021KB（audio 1493 + sprites 4 + tiles 3 + bg 374 + data 16 + code 131）。core/data 未动 → 无需 sync:cocos；无新 cc API → 桩无需补。

**遗留**：真机 packs 缺件（§10.31）须构建机干净重建复验；本轮 PNG/音乐/加载界面均须进真机产物验收。

