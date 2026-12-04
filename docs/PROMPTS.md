# AI 出图 Prompt 存档与素材台账

精灵/图素/敌人仍全部代码绘制（16×16 字符画管线，v1 像素前缀）；**标题高清 key art 自 F8 启用 AI 出图**（v2 前缀，prompt 已写、待用户侧出图后 `npm run bg:import` 导入）。两代风格按资产类别隔离，不混用。
风格 token 唯一事实源是 STYLE.md，前缀块与其同步修改。

## 风格前缀块 v1

任何出图 prompt 开头整段粘贴：

```
pixel art in the style of Terraria, 16x16 sprite grid, limited palette (max 6 colors),
hard pixel edges, no anti-aliasing, no gradients, no soft shadows, no blur,
transparent background, chibi but rugged animal proportions,
earthy browns and greens with warm gold accents (#C9A227, #F5C542),
dark wood UI tones (#3A2B1E, #4A3B28)
```

负向提示（通用）：`smooth, vector, rounded cute style, gradient, glow, 3d render, photo, text, watermark`

## 高清 key art 前缀块 v2（标题/宣传图专用，F8 启用）

仅用于标题界面铺满背景与商店宣传封面等全屏 key art；16×16 精灵/图素/敌人仍用 v1 像素前缀。v2 允许渐变/软阴影/厚涂/电影光效（v1 禁止），色板仍锚定 STYLE.md token。

任何高清 key art prompt 开头整段粘贴：

```
high-detail 2D digital painting, semi-stylized rugged animal characters, dramatic cinematic lighting,
dynamic action composition, painterly thick-brush texture, rich gradients and soft shadows allowed,
dark honey-factory palette: deep greens (#1B2A20, #233629), wood browns (#3A2B1E, #4A3B28),
warm honey gold (#C9A227, #F5C542), alarm red (#EF5350) and orange (#FF8C00) accents, cream highlights (#E8D5A3),
full-bleed 16:9 illustration, dark vignette edges, NO text, NO watermark, NO logo, NO border/frame
```

负向提示（高清专用）：`pixel art, 8-bit, 16-bit, sprite, tile, chibi, kawaii, cute, text, words, letters, watermark, logo, signature, frame, border, white background, low detail, blurry, deformed, extra limbs`

## 模板

### 熊种类精灵

```
{前缀块} front-facing bear sprite, species: {种类英文}, distinguishing mark: {特征，如 orange chest patch},
palette: {STYLE.md 该种类主色+特征色}, 16x16 pixels, single sprite centered
```

输出规格：16×16 PNG 透明底；入库前缩放到整数倍检查硬边。

### 敌人精灵

同熊模板，species 换敌人 kind，特征色引 STYLE.md 敌人表（如 wolfking 加 gold crown）。

### 场景背景

```
{前缀块} side-view battle background, 105x80 pixel grid, horizon at row 16,
sky bands top 16 rows, full walkable field below, biome: {biome},
sky colors {起→止}, ground edge/field {两色}, sparse pixel trees/props at horizon only
```

输出规格：420×320 PNG（P=4）；地平线以下不得放遮挡物。

### UI 图标 / 宣传封面

图标：`{前缀块} single icon, {对象}, 16x16, palette from UI tokens`。
封面：全屏高清 key art 用 **v2 前缀**（见下「标题高清 key art」），尺寸按商店要求另定；像素风小封面仍可用 v1。

### 标题高清 key art（F8，四同伴 vs 第一章最终 Boss）

用途：标题界面铺满背景 `resources/bg/title-bg.png`（替换 F7 160×90 像素占位）。主角是玩家捏脸化身，**不入画**；画面只画四同伴与第一章最终 Boss「血汗工厂主」（F1，HP600/攻80/防40，先攻+吸血）的对立，**要有紧迫感**。

```
{v2 前缀块} epic confrontation key art for a honey-sweatshop escape game,
LEFT lower third: four animal companions bracing and advancing together toward the upper right —
  a stocky rugged brown bear (chaos, tank, guarding shield-like stance),
  a stalwart steady panda (qiangxiong, calm determined push-forward),
  a clever alert sun bear with a bright orange chest patch (chuanbao, agile scouting pose),
  a dreamy half-lidded sloth holding a small decoding gadget (huanhuan, tech-savvy),
RIGHT upper two thirds: the towering final boss "sweatshop factory overlord" (血汗工厂主) —
  a huge bloated menacing bear-industrialist in an expensive pinstripe suit, honey-gold cufflinks and crown-like badge,
  predatory first-strike pose, draining/lifesteal motif (honey siphoned from workers), looming over the companions,
  factory smokestacks and honey vats behind him,
URGENCY: rotating alarm red light, flying sparks, dripping golden honey, steam, dynamic diagonal tension from lower-left to upper-right,
  four small companions against the giant boss, last-chance escape mood,
CENTER vertical band kept darker and atmospheric (shadow/smoke) as negative space for overlaid title text and menu buttons,
brightest action and glow on the left/right flanks and along the diagonal, not behind the center text column
```

输出规格：**16:9，master 2560×1440（或 1920×1080）**；导入 `npm run bg:import -- <图.png>`（校验 ≥1280×720 且严格 16:9，写 **linear** 过滤 meta、保留 uuid，绕过 16×16 字符画校验）。
**包体约束**：音频已占 ~1493KB、资产门 2MB → 标题 PNG 宜压到 ≤300KB（tinypng/pngquant，或降到 1280×720）；超出需先压音频或改微信子包（待定决策）。导入脚本会实测包体并预警。
**UI 安全区**（引擎叠加文字，图内不画任何字）：标题「疯狂大熊」上中部（图高 ~17–28%）、主角预览正中（~42%）、按钮列下中部（~58–88%）→ 中央竖带留暗色负空间；四同伴左下、Boss 右上，对立沿对角线，亮部/火花放两侧与对角线而非中央文字区。
风格默认 2D 厚涂 + 职场黑色幽默 + 电影光效，**可调**（用户未锁定细分风格）。四同伴特征锚定 STYLE.md「主角与同伴性格」与 DESIGN.md 4.2–4.3。

## 素材台账

出图必登记；代码绘制资产不入台账，被 AI 图替换时登记替换关系。

| 资产 ID | 类型 | prompt 版本 | 模型 | seed | 日期 | 文件路径 | 状态 |
|---|---|---|---|---|---|---|---|
| title-bg-hd | 标题 key art | v2 | 待定（用户侧 AI） | 待定 | 2026-12-04 | bear_cocos/assets/resources/bg/title-bg.png | 候选（prompt 已写，待用户出图后 bg:import 导入；现 160×90 像素占位由 bg:cocos 生成，导入后在此登记替换关系） |

状态取值：候选 / 已入库 / 已替换 / 废弃。

## 约定

- 风格变化：前缀块版本 +1，同步改 STYLE.md，旧图标记"已替换"或"废弃"，不静默混用两代风格
- 每张入库图记录模型与 seed，便于复现与批量重出
- prompt 模板改动在本文件留变更记录（日期+改了什么）

## 变更记录

- 2026-12-04 F8：新增高清 key art 前缀块 v2（标题/宣传专用，与 v1 像素按资产类别隔离）+「标题高清 key art」模板（四同伴 vs 血汗工厂主、紧迫感、主角不入画、中央留 UI 负空间、16:9 ≥1280×720）+ 导入管线 `npm run bg:import`（linear 过滤、保留 uuid、尺寸/比例校验、包体预警）；台账登记 title-bg-hd 候选；F7 160×90 像素背景降为占位。同步 STYLE.md 标题段、TECH §10.18、DECISIONS。
