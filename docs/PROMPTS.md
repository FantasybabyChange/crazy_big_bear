# AI 出图 Prompt 存档与素材台账

当前美术全部代码绘制（bearDraw/scenes），未启用 AI 出图；本文件先建结构，启用后严格执行。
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
封面：前缀块 + `game key art, four chibi pixel bears marching, dark forest backdrop, title space top`，尺寸按商店要求另定。

## 素材台账

出图必登记；代码绘制资产不入台账，被 AI 图替换时登记替换关系。

| 资产 ID | 类型 | prompt 版本 | 模型 | seed | 日期 | 文件路径 | 状态 |
|---|---|---|---|---|---|---|---|
| （暂无） | | | | | | | |

状态取值：候选 / 已入库 / 已替换 / 废弃。

## 约定

- 风格变化：前缀块版本 +1，同步改 STYLE.md，旧图标记"已替换"或"废弃"，不静默混用两代风格
- 每张入库图记录模型与 seed，便于复现与批量重出
- prompt 模板改动在本文件留变更记录（日期+改了什么）
