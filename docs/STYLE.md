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
- **Cocos 侧（已落地）**：`tools/export-sprites.mjs` 导出 12 张 16×16 PNG 到 `bear_cocos/assets/resources/sprites/`；meta 必须 `minfilter/magfilter: "nearest"` + `mipfilter: "none"`（**3.8.8 无 `POINT` 枚举键，写 `point` 会致精灵全不可见**）+ **`trimType:none`**（trimX/Y=0、width/height=raw、offset 0、vertices 重算）+ **`packable:false`**（防动态图集渗色）。默认 auto trim 会裁透明边导致尺寸/锚点漂移。运行时再 `setFilters(NEAREST,NEAREST)` 双保险。改精灵后重跑导出 + `npm run assets:cocos` + `npm run check:cocos`。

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
| orange | #FF8C00 | 暴击飘字 |
| red | #EF5350 | 低血条 |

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

## UI 规格

圆角 ≤6px（按钮 4、卡片 6）；硬阴影 0 3px 0 深色，按下 translateY(2px) 阴影减到 1px；描边 2-3px solid 深色；不用渐变与模糊。

Cocos 侧（已落地，`Ui.ts`）：无 CSS，硬阴影用**双层矩形错位**或 **Label 描边（outline）**替代；圆角用 Graphics roundRect 或直角+描边近似；按下反馈用 Button `Transition.SCALE`（target 必须设背景子节点，设自身会 touchCancel）。token 表 T 与本文件色板逐项对齐，新颜色先入本表再进 T。

## 音频规格

芯片音乐，`core/music.ts` 程序生成 12 loops + `preview/audio.ts` WebAudio 播放（M1 已落地）：
- 10 biome loop（调式/速度/乐器见 DESIGN.md M1 映射表）：forest C96 triangle / thicket G100 装饰音 / river F92 流水垫 / mist Am80 稀疏长音 / outpost D多利亚104 军鼓 / swamp Em76 气泡垫 / thorns B弗里几亚108 不协和装饰 / cliff D88 风声垫 / hive E弗里几亚120 密集方波琶音 / golden C112 sine 钟琴高音
- boss loop：Am150 square 主 + 全鼓组；title loop：C80 手写主题旋律（boot 开场对话期间播）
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

不用 emoji；状态用文字（已完成/待验证）；剧情语气轻松冒险童话，熊性格见 data/story.json。
