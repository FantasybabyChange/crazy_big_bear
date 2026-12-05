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

负向提示（高清专用）：`pixel art, 8-bit, 16-bit, sprite, tile, chibi, kawaii, cute, cartoon, flat cel shading, clean line art, vector art, panels, triptych, vertical strips, seams, text, words, letters, watermark, logo, signature, frame, border, white background, low detail, deformed, extra limbs`（2026-12-05 删 blurry——与有意雾化冲突；加卡通/扁平/竖缝族防二稿退化）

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

### 标题高清 key art v2（F8，四同伴 vs 第一章最终 Boss；**主体已被 v3 取代，见下**）

用途：标题界面铺满背景 `resources/bg/title-bg`（jpg/png，替换 F7 160×90 像素占位）。主角是玩家捏脸化身，**不入画**；画面只画四同伴与第一章最终 Boss「血汗工厂主」（F1，HP600/攻80/防40，先攻+吸血）的对立，**要有紧迫感**。

```
{v2 前缀块} epic confrontation key art for a honey-sweatshop escape game,
LEFT lower third: four animal companions bracing and advancing together toward the upper right —
  a stocky rugged brown bear (chaos, tank, guarding shield-like stance),
  a stalwart steady panda (qiangxiong, calm determined push-forward),
  a clever alert sun bear with a bright orange chest patch (chuanbao, agile scouting pose),
  a smart-looking spectacled bear (Tremarctos ornatus, dark brown fur, cream spectacle markings around the eyes like glasses) holding a small decoding gadget (huanhuan, dreamy half-lidded, tech-savvy),
RIGHT upper two thirds: the towering final boss "sweatshop factory overlord" (血汗工厂主) —
  a huge bloated menacing bear-industrialist in an expensive pinstripe suit, honey-gold cufflinks and crown-like badge,
  predatory first-strike pose, draining/lifesteal motif (honey siphoned from workers), looming over the companions,
  factory smokestacks and honey vats behind him,
URGENCY: rotating alarm red light, flying sparks, dripping golden honey, steam, dynamic diagonal tension from lower-left to upper-right,
  four small companions against the giant boss, last-chance escape mood,
CENTER vertical band kept darker and atmospheric (shadow/smoke) as negative space for overlaid title text and menu buttons,
brightest action and glow on the left/right flanks and along the diagonal, not behind the center text column
```

输出规格：**16:9，master 2560×1440（或 1920×1080）**；导入 `npm run bg:import -- <图.png|jpg>`（校验 ≥1280×720 且严格 16:9，写 **linear** 过滤 meta、保留 uuid，绕过 16×16 字符画校验；**PNG/JPEG 均接受**，按源格式落 `title-bg.png` 或 `title-bg.jpg` 并删除异格式旧文件+meta 防同名冲突）。
**包体约束**：音频已占 ~1493KB、资产门 2MB → 标题图宜 ≤300KB。**厚涂照片级 AI 图优先 JPEG**（无损 PNG 转码会膨胀）：本机 Python+Pillow 可用，`Image.open(src).save(dst, quality=85, optimize=True)` 实测 1280×720 厚涂图 413.6KB→217KB 画质无损观感；PNG 路线用 tinypng/pngquant 或降 1280×720。超出需先压音频或改微信子包（待定决策）。导入脚本会实测包体并预警。
**UI 安全区**（引擎叠加文字，图内不画任何字）：标题「快跑啊大熊」上中部（图高 ~17–28%）、副标题「血汗工厂」其下、按钮列下中部（~58–88%）→ 中央留暗色负空间（**居中像素主角预览已删除**，改名轮）；四同伴左下、Boss 右上，对立沿对角线，亮部/火花放两侧与对角线而非中央文字区。
风格默认 2D 厚涂 + 职场黑色幽默 + 电影光效，**可调**（用户未锁定细分风格）。四同伴特征锚定 STYLE.md「主角与同伴性格」与 DESIGN.md 4.2–4.3。

**现源（2026-12-05 定稿）**：`resources/bg/title-bg.jpg` = **用户侧 AI 第五稿（v3.3 prompt 产物）**，1280×720 linear **217KB**（源图 413.6KB 经 Pillow q85 重压），已 `bg:import` 入库替换程序化占位，assets 1864KB/2048KB。构图见下 v3 模板；用户验收覆盖的规格偏离见 DECISIONS 2026-12-05。

**程序化回退（非现源）**：无 AI 出图工具时用 `npm run bg:hd`（tools/export-title-hd.mjs）程序化绘制 1280×720 HD（cel shading+剪影+背光/轮辉光+对角火花+暗角+左下雾带，色板锚定 STYLE token 不新增基础 hex），再 `bg:import` 导入；`npm run bg:cocos` 出 160×90 像素占位（×8 铺满）为最低回退。**两者均会清除异格式 title-bg 文件**，保证任一时刻只有一种格式。程序化为风格化软边剪影+光效（非 AI 厚涂笔触），仅作回退不再迭代。可读性要点：角色身体须 mid-tone 暖棕+背光+轮辉光+脸部（暗_on_暗不可读）；Boss 加怒眉+红眼 glow 显凶；条纹裁剪到躯干内。

### 标题高清 key art v3 构图模板（2026-12-05 用户参考图方向，取代 v2 主体；沿用 v2 前缀）

**方向变更（用户参考图拍板）**：Boss 改为**马锁狗**（肌肉獒犬/狗头工业家，锁链+尖刺挽具、双手提红色发光灯笼），不再是熊资本家；旁侧加**马头骑士守卫**（板甲+剑）；**主角带斗篷入画**（兜帽遮脸、不需看清长相、持杖/矛），取代 v2「主角不入画」；四熊用**游戏设定同伴**（chaos 棕熊/强熊 熊猫/川宝 马来熊/幻幻 眼镜熊，2026-12-05 用户拍板换种）；环境改**哥特工业工厂**（左苔石拱墙+火把、中央烟囱红黑烟+尖拱窗熔橙光+齿轮+栈桥工人剪影+熔炉口、右 elevated 铁平台+控制面板+吊链+大齿轮、雾+火星）。色板：desaturated 青灰石+苔绿+熔橙/炉红+蜜金点缀，teal-shadow/orange-highlight 电影调色。**最终图 = 用户侧 AI 第五稿（v3.3 产物）已 bg:import 入库为 `title-bg.jpg`（1280×720 linear 217KB）**；程序化 v6 曾按此构图绘制作临时占位，现仅回退。

```
{v2 前缀块}
gritty dark-fantasy concept art, textured thick-brush brushwork, dramatic low-key night lighting — the only light sources are torches, furnace glow and lanterns, heavy shadows and chiaroscuro,
one single continuous seamless painting, smooth gradual transitions everywhere,
epic gothic-industrial confrontation key art,
LEFT lower third: a hooded cloaked protagonist (face hidden in shadow, cloak and hood, staff/spear) leading four bear companions, the five figures form ONE tight compact huddle close together, shoulders and bodies overlapping, advancing as a single group in a shallow wedge — no gaps between them, not a spread-out horizontal lineup, their legs and feet hidden inside thick drifting fog so no ground is visible,
  a stalwart steady panda with a hammer (qiangxiong), the TALLEST bear, about 1.2 times the height of each of the other three,
  a stocky rugged brown bear with axe and shield (chaos, tank),
  a clever alert sun bear with a bright orange chest patch, bow and spear (chuanbao, scout),
  an Andean bear (Tremarctos ornatus) with dark brown fur and natural cream fur patches around its eyes, holding a small decoding gadget (huanhuan, dreamy half-lidded),
  the brown bear, the sun bear and the Andean bear are all adult bears of exactly the same height as each other, their head-tops on one same horizontal level, clearly below the panda's head-top,
  the whole left group sits deeper in the fog: softer focus, hazier edges, muted contrast compared with the sharply lit boss side,
  mossy gothic stone arch wall with burning torches behind them,
RIGHT upper two thirds on an elevated iron platform: the towering final boss "ma-suo-gou", a huge muscular mastiff dog-headed industrialist in chains and spiked harness holding two red-glowing lanterns, predatory looming pose, sharply lit by his own lanterns;
  beside him an armored horse-headed knight guard with plate armor and sword;
  hanging chains with hooks, control panel with dials, giant gears and pipes below the platform,
CENTER: gothic factory complex receding into mist — smokestacks belching red-black smoke, pointed-arch windows glowing molten orange, gears, catwalks with tiny worker silhouettes, furnace openings, misty chasm below;
  the middle of the frame stays dim and quiet under soft fog so overlaid title text and buttons remain readable, its darkness blending gradually into both flanks with no visible boundary,
URGENCY: drifting embers, fog banks, diagonal tension from lower-left to upper-right, small heroes against the giant boss, last-chance escape mood,
cinematic teal-shadow / orange-highlight grade, vignette
```

**标题专用负向追加**（接全局高清负向之后）：`round eyeglasses, glasses, spectacles, eyeglasses, ground plane, visible feet, daylight, bright ambient light, spread-out lineup, wide gaps between figures`

**v3.1 措辞修订（2026-12-05，用户二稿仍不满意后诊断）**：① 原「CENTER vertical band kept darker」被模型画成**硬边竖条三联画**（二稿三道竖缝）→ 改「中央渐暗雾面、与两侧无可见边界」+ 负向加 panels/triptych/vertical strips/seams；② 正向里的否定句（NOT literal round eyeglasses / NO visible ground plane）反召唤被否定概念（眼镜又画出来）→ 否定全部移负向，正向只写肯定描述；③ 「HEIGHT RULE:」等图表式措辞诱导出**扁平卡通 cel 风**（二稿丢厚涂）→ 改自然语言（a head taller / equal stature）+ 风格词前置 gritty low-key + 负向加 cartoon/flat cel shading/clean line art/vector art；④ 全局负向 `blurry` 与左组雾化自相矛盾 → 删；⑤ 光照未锁夜景 → 二稿亮_daylight 平光 → 前缀后追加 low-key night、唯一光源火把/炉光/灯笼。

## 素材台账

出图必登记；代码绘制资产不入台账，被 AI 图替换时登记替换关系。

| 资产 ID | 类型 | prompt 版本 | 模型 | seed | 日期 | 文件路径 | 状态 |
|---|---|---|---|---|---|---|---|
| title-bg-hd | 标题 key art | v3.3（2026-12-05 参考图方向：马锁狗 Boss+马头骑士+斗篷主角+四同伴抱团+哥特工厂夜景；v2 主体已取代） | 待补（用户侧 AI） | 待补 | 2026-12-05 | bear_cocos/assets/resources/bg/title-bg.jpg | **已入库**（用户第五稿验收「这张图很不错」定为最终 key art；源 dist/bearsbattle.jpg 1280×720 413.6KB → Pillow q85 重压 dist/title-final.jpg 217KB → bg:import 落 linear jpg，替换程序化 HD v6 占位 title-bg.png（代码绘制不入台账），assets 1864KB/2048KB 余量 184KB）。**用户验收覆盖规格偏离**：Boss 穿长外套（非裸肌肉挽具）、川宝蹲姿、中央工厂偏亮（UI 负空间弱于模板）、身高序仍部分未达、幻幻仍带圆眼镜观感——不再迭代。模型/seed 待用户补 |

状态取值：候选 / 已入库 / 已替换 / 废弃。

## 约定

- 风格变化：前缀块版本 +1，同步改 STYLE.md，旧图标记"已替换"或"废弃"，不静默混用两代风格
- 每张入库图记录模型与 seed，便于复现与批量重出
- prompt 模板改动在本文件留变更记录（日期+改了什么）

## 变更记录

- 2026-12-05 最终图入库 + JPEG 管线（用户第五稿验收通过并给 dist/bearsbattle.jpg）：源 1280×720 413.6KB 超包体余量 113KB → Pillow q85 重压 217KB（厚涂照片级图 JPEG 优于无损 PNG）；`bg:import` 扩展接受 **PNG/JPEG**（png-meta 新增 `imageSize` 嗅探 PNG IHDR / JPEG SOF，`imageMeta/writeImage` 加 ext 参、hasAlpha 按 ext），导入后删异格式旧文件+meta；`bg:cocos` 回退写 png 后删 jpg；gate 资源解析/filter 扫描/allowLinear/第 9 组尺寸四处支持 jpg。台账 title-bg-hd 改**已入库**（title-bg.jpg，模型/seed 待补）；v2 模板标记主体已取代；现源/回退段重写。详见 TECH §10.27、DECISIONS。
- 2026-12-05 v3.3 身高序强化（用户四稿「布局已经不错 但是熊的身高不对」）：四稿仍按物种刻板印象画成 brown>panda>sun>Andean 递减阶梯；改 **panda 列首位**+1.2× 比例+「三熊头顶同一水平线、明确低于熊猫头顶」+「all adult bears」正向措辞（禁 cub 否定句）。布局（抱团/雾/无缝/夜景）四稿已获用户认可，不动。
- 2026-12-05 v3.2 站位+眼镜复发修订（用户三稿「熊的站位不对呀离得也太远了」）：左组改 **ONE tight compact huddle**（肩身重叠、浅楔形推进、禁横排散列）；幻幻英文改 **Andean bear**（"spectacled bear" 词面反召唤真眼镜，三稿仍画圆眼镜）；标题负向加 glasses/spectacles/eyeglasses/spread-out lineup/wide gaps。
- 2026-12-05 v3.1 措辞修订（用户二稿「还是不满意 你看看是不是 Prompts 哪里不合理」）：诊断五条（硬边竖条三联画/正向否定反召唤/图表式措辞诱导扁平卡通/负向 blurry 自相矛盾/光照未锁夜景），模板改自然语言+风格前置+无缝渐变中央暗区，全局高清负向删 blurry 加卡通/扁平/竖缝族，标题专用负向追加 round eyeglasses/ground plane/visible feet/daylight。详见 v3 模板下修订注。
- 2026-12-05 左组去地面+雾化（用户「五只熊不用站在地面上,这块可以再模糊一些」）：v3 模板删 rocky stone ledge，改五身影从雾中浮现、脚部溶入雾、无可见地面；左组整体 soft/hazy 景深模糊弱于 Boss 侧；程序化占位加左下雾带遮脚部/岩台。
- 2026-12-05 身高序+眼镜斑修正（用户看 AI 初稿「幻幻还需要高一点 除了强熊最高 其他三只熊要差不多高」）：v3 模板加 HEIGHT RULE（panda 最高，brown/sun/spectacled 等高并肩、不矮化不蹲缩）；幻幻眼镜斑改 **natural cream spectacle FUR markings — NOT literal round eyeglasses**（初稿画成真圆眼镜偏卡通）；程序化生成器身高同步 152/170/150/150。
- 2026-12-05 幻幻换种 sloth→spectacled（用户「要那种看起来聪明的，不要树懒」）：原 id `sloth`=懒熊非树懒，prompt 误写 arboreal sloth 致出图错误；现改**眼镜熊**（眼周奶油斑似眼镜=聪明相），复用现有 spectacled 精灵零新美术。v2/v3 模板英文改 "spectacled bear (Tremarctos ornatus, cream spectacle markings like glasses)"；data/companions+bears、export-icon LINEUP、export-title-hd 同步；`sloth` 仍保留为主角毛色选项。
- 2026-12-04 F8：新增高清 key art 前缀块 v2（标题/宣传专用，与 v1 像素按资产类别隔离）+「标题高清 key art」模板（四同伴 vs 血汗工厂主、紧迫感、主角不入画、中央留 UI 负空间、16:9 ≥1280×720）+ 导入管线 `npm run bg:import`（linear 过滤、保留 uuid、尺寸/比例校验、包体预警）；台账登记 title-bg-hd 候选；F7 160×90 像素背景降为占位。同步 STYLE.md 标题段、TECH §10.18、DECISIONS。
