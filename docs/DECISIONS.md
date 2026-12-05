# 决策日志

口头反馈与选型沉淀于此，新会话先读本文件再动玩法/范围。日期为决策确认日。

| 日期 | 决策 | 背景 |
|---|---|---|
| 2026-12-01 | 玩法放置/自动战斗，4 熊组队自动推图 | 用户选型 |
| 2026-12-01 | 技术栈 Cocos Creator 3.8 LTS + TS；先做 H5 预览 | 本机未装 Cocos/微信开发者工具 |
| 2026-12-01 | core/data 纯 TS 与引擎解耦；战斗模拟输出事件流、view 回放 | 降低移植成本 |
| 2026-12-01 | 名字默认固定、可自定义 ≤8 字、留空恢复默认，全程无随机命名 | 用户明确要求"不要随机" |
| 2026-12-01 | 美术改泰拉瑞亚式像素风，替换初版圆润可爱矢量 | 用户反馈"画风太幼稚" |
| 2026-12-01 | 加芯片音乐 BGM + 音效，静音开关存档 | 用户反馈"没有音乐" |
| 2026-12-01 | 6 熊种类外观各异，阵容卡显示种类标签 | 用户反馈"熊的特点不明显" |
| 2026-12-01 | 10 关各配 biome 场景 | 用户反馈"场景比较单一" |
| 2026-12-01 | 场景地平线移到画面上部、下方整片战场 | 修复像素熊"悬空"观感 |
| 2026-12-01 | 发布走微信小游戏而非小程序 web-view | 个人主体不允许 web-view |
| 2026-12-01 | 个人主体免费无内购；内购需企业+软著+版号，MVP 不碰 | 资质约束 |
| 2026-12-01 | 朋友试玩用体验版（免审核），上传后即可生成链接/二维码 | 用户朋友案例对照 |
| 2026-12-01 | 包体三层：主包 4MB / 分包总 30MB / 远程资源不限；远程配置改数值免提审 | 用户担心 4MB 限制内容 |
| 2026-12-01 | dev 服务器绑 0.0.0.0:5173 | 用户反馈局域网 IP 访问不到 |
| 2026-12-01 | 文档最小集 GDD/STYLE/DECISIONS/PROMPTS + AGENTS.md；色板代码收敛延后 | 用户选择 |
| 2026-12-01 | 多平台发布顺序：微信 → Web → Steam → 移动端 | 按边际成本与资质难度排序 |
| 2026-12-01 | Steam 走国际版、个人主体，买断或免费+DLC | 免版号；放置类在 Steam 有成熟受众 |
| 2026-12-01 | 建 docs/DESIGN.md 作为 UI/内容/音乐详细设计讨论区 | 用户发起详细设计讨论；结论沉淀回 GDD/STYLE/DECISIONS |
| 2026-12-01 | UI 只做横屏，放弃竖屏，全平台统一 | 用户决策；微信可设 landscape，Steam 天然横屏 |
| 2026-12-01 | 核心循环改单熊闯关+收集所有熊，替换 4 熊组队 | 用户决策；战斗形式/解锁途径/熊数量待第二轮讨论 |
| 2026-12-01 | 音乐路线 M1：程序生成 12 loops（10 biome+boss+标题） | 用户选择；零素材风格统一 |
| 2026-12-01 | 单熊战斗 1vN 波次 + solo 强化 | 第二轮；保留波次结构，数值重调 |
| 2026-12-01 | 熊解锁混合：里程碑解锁 + 稀有熊金币购买 | 第二轮；两条目标线 |
| 2026-12-01 | 横屏布局左战斗右面板（标签面板） | 第二轮 |
| 2026-12-01 | 熊总数 20+ 长线，收集为核心卖点 | 第二轮；阵容构成待第三轮 |
| 2026-12-01 | 阵容现实种+幻想混合，开局只给 4 只熊 | 第三轮；其余现实种与幻想熊走里程碑/商店 |
| 2026-12-01 | 波间回复 30% 最大生命 | 第三轮 |
| 2026-12-01 | 章节顺序：二章雪山、三章沙漠、四章机械遗迹 | 第三轮；元素递进 |
| 2026-12-01 | 新增 docs/TECH.md 技术栈与代码实现维护文档 | 用户要求；模块职责/战斗模型/扩展指南/已知坑/Cocos 映射 |
| 2026-12-01 | 熊 id/名字个人化（chaos/川宝/强熊/幻幻/绿绿/小k），save 默认阵容与测试同步到新 id | 用户改 bears.json 后确认同步；默认阵容 chaos/chuan/mimi/huanhuan；story.json 说话人已同步（大壮→chaos、阿蛮→川宝、蜜蜜→强熊、灰灰→幻幻） |
| 2026-12-01 | 一期落地：core 单熊 solo + 波间回复 30% + collection 解锁/出战/商店模型 + save v2 + 32 测试 + preview 图鉴适配（横屏留二期）；TECH/GDD 已同步 | 用户批准"做吧"；运行时冒烟 14 检查通过 |
| 2026-12-01 | save v2：team→activeBear+unlocked；SAVE_KEY 保留 _v1 保住存量 localStorage；migrateV1 取 team[0] 为出战熊 | 破坏性变更升 version 并写迁移 |
| 2026-12-01 | 关卡数值重调：只调 stages 敌人等级不动 base，chaos 默认出战通关曲线 lv1/2/3/4/4/5/6/8/10/12 | 单熊 solo 平衡探针；单 boss 波比多敌波易的倒挂已修正 |
| 2026-12-01 | 熊解锁配置：chaos/chuan/mimi/huanhuan 初始 + smallK 第8关 + lvlv 第11关里程碑；商店购买框架已实现（data 暂无商店熊） | 收集两条线：里程碑 + 金币购买 |
| 2026-12-01 | 二期落地：横屏左战斗 640×360 + 右 320px 标签面板（地图/图鉴/升级/设置），场景网格 160×90，U1-U4 全部并入；core/data 战斗逻辑零改动；横屏冒烟 17 检查通过 | 用户选"开始二期横屏重写"；战斗常驻左侧，切标签不停挂机 |
| 2026-12-01 | U3 音频偏好存 preview 独立键 crazy_big_bear_settings_v1（musicOn/sfxOn），不进 core SaveData；总静音/速度仍在 save | core 零改动约束；音乐/音效分离开关 |
| 2026-12-01 | U4 手感基线：暴击顿帧 60ms / 技能伤害 40ms、死亡像素溶解 ~330ms、wolfking BOSS 横幅 | 像素风打击感；只冻结 clock 与事件推进，精灵动画仍更新 |
| 2026-12-01 | 图鉴交互改为卡片点击→熊详情弹窗（U2：设定/属性成长/solo/技能），保留快捷"设为出战" | 养成决策信息前置；U5 桌面双栏被全横屏方案取代 |
| 2026-12-01 | 布局改铺满视口（去 max-width 1000 居中）+ 战斗画布 ResizeObserver 等比放大 + 面板 clamp(300,26vw,400) 全高 + 字号上调 | 用户 iPad Pro 13 反馈"横屏没法玩"（窄居中大死区/画布小/字小）；smoke7 iPad 9 检查通过 |
| 2026-12-01 | 沉浸感改造：画布动态宽高比铺满左列去 letterbox；地平线 40%+主体≈25% 画幅+中前景道具；视差云/草浪/水闪/biome 粒子/暴击震屏；TICK 240→420 放慢+攻击三段曲线/弹道/冲击火花/knockback/技能环盾泡治疗光 | 用户反馈"比例没沉浸感像放 PPT"+"打斗太快、攻击效果过于固定"；smoke6/7 全绿 |
| 2026-12-01 | 敌人槽位改 2×2 网格（0.66/0.84W, 0.52/0.80H）+ 敌人半径降 0.085H | 精灵放大后旧竖排槽互相重叠/名字被盖/顶进天空；用户截图指出 |
| 2026-12-01 | 放弃铺满视口，改整游戏固定 16:9 舞台（1280×720）scale 适配居中 letterbox，PC/手机横屏同比例；竖屏 rotate-hint | 用户决策"没必要铺满屏幕，保持 pc 手机横屏比例一致"；舞台比例恒定故战斗铺满左列即全设备同构图 |
| 2026-12-01 | 三期 M1 落地：core/music.ts 程序生成 12 loops（10 biome+boss+title，确定性 mulberry32），preview/audio 消费 LoopData 按 biome/battle 播放；战斗变体=同旋律提速×1.3+square+鼓组升档，boss 关直接 boss loop（保持 150），boot 开场播 title | M1 路线已定；零素材风格统一；music 9 单测+音乐冒烟 11+回归 smoke6/7 全绿，build 60.8kb |
| 2026-12-03 | 发布路线确认走 Cocos Creator 3.8 LTS（跳过纯 TS 直接适配方案） | 用户选择；与 DECISIONS 技术栈决策一致；后续多端导出更方便 |
| 2026-12-03 | Cocos 项目创建于 bear_cocos/（与 H5 preview 平级），Empty 2D 模板 | 实际路径 D:\workspace\myself\crazy_big_bear\bear_cocos |
| 2026-12-03 | 精灵图用 tools/export-sprites.mjs 从字符画批量导出 12 张 16×16 PNG | 可重复运行，改动精灵后重新生成 |
| 2026-12-03 | 音乐用 tools/export-music.mjs 离线渲染 12 loops WAV（22050Hz 单声道） | 先 WAV 后续可转 OGG；Cocos AudioSource 直接播放 |
| 2026-12-03 | 存储适配用 createStorage() 自动检测微信环境，WxStorageAdapter + LocalStorageAdapter 共存 | 接口不变，H5 和微信共用 core 逻辑 |
| 2026-12-03 | 音频改离线 mp3（calm 64kbps / battle 48kbps / sfx 64kbps），32 clip 共 1493KB，取代原 WAV 方案 | WAV 5.5MB 超微信主包 4MB；tools/export-audio.mjs 用 lamejs 编码，命名 forest.mp3 / forest_battle.mp3 / sfx_hit.mp3 |
| 2026-12-03 | battle 变体与 10 音效也离线渲染/合成（不只 12 calm loop） | export-music.mjs 改为可复用模块；AudioMgr 直接播 clip，不在运行时合成 |
| 2026-12-03 | 资源重组进 assets/resources/（audio/data/sprites），走 resources.load 而非 ts import JSON | Cocos 构建对 resources 目录有明确打包规则；48 条引用路径由 check-cocos 校验 |
| 2026-12-03 | UI 全代码驱动（Ui.ts 节点工厂 + UiKit），不做 Prefab | 移植成本低于逐屏搭 Prefab；token 表 T 引 STYLE.md，Label 描边替代 CSS 硬阴影 |
| 2026-12-03 | 精灵用离线 PNG + nearest 过滤 + trimType none + packable false，不做运行时 Texture2D 烘焙 | 默认 auto trim 裁透明边致尺寸/锚点漂移；动态图集会渗色；vertices 须重算 |
| 2026-12-03 | 场景背景用 Graphics 矢量重绘移植 scenes.ts（方案 a），不用 TiledMap/动态纹理 | Graphics.rect 是 y 向上，与 Canvas2D 相反须逐处翻转；10 biome + 环境动效在 update(dt) 推进 |
| 2026-12-03 | 设计分辨率写 settings/v2/packages/project.json（1280×720，fitWidth/fitHeight 均 false = SHOW_ALL） | cc.Canvas 无 _designResolution 属性（v3.8.8 源码核实）；原计划写 Canvas 是错的 |
| 2026-12-03 | engine.json 裁剪：关 rich-text/physics-2d/box2d/profiler/particle-2d/video/webview/tiled-map/spine/dragon-bones，includeModules 收敛 13 项 | 2D 像素用不到 3D 物理与骨骼动画；同时修掉 physics-2d 开而 box2d 关的矛盾配置 |
| 2026-12-03 | 新增 npm run check:cocos（tools/check-cocos.mjs 5 组静态校验 + tools/cocos-check/cc.d.ts 桩 strict 类型检查） | 本机无 Cocos，无法端到端验证；静态校验 scene/设置/资源引用/meta/体积 + 真类型检查是最强替代手段 |
| 2026-12-03 | wx 能力探测改 typeof wx.setStorageSync === 'function' | 裸真值判断触发 TS2774（函数恒定义） |
| 2026-12-03 | Button CLICK 冒泡冲突用帧号守卫 clickedThisFrame() 解决；Transition.SCALE 的 target 设背景子节点 | CLICK 与父节点 TOUCH_END 同帧双触发致卡片误触；target 设自身 zoomScale<1 会 touchCancel |
| 2026-12-03 | H5 的 setTimeout 全改 Cocos 机制：挂机间隔用 update(dt) farmDelay 倒计时，一次性延迟用 scheduleOnce | 组件生命周期内可控，避免场景切换后定时器泄漏 |
| 2026-12-03 | assets/core 与 assets/resources/data 是根 core/data 的逐字副本，改真源须两边同步 | 保持 core 零 cc/零 DOM 与 41 单测在工程外跑；同步后跑 assets:cocos + check:cocos |
| 2026-12-03 | wx.d.ts 从 assets/scripts/ 移到 bear_cocos/types/（assets 外） | assets/ 内的 .d.ts 全局声明阻塞 Cocos 编译链，报 "Script compilation fails"；tsc 通过但 Cocos 编译器不认 |
| 2026-12-03 | platform/storage.ts 的 wx 引用改 (globalThis as any).wx 安全访问 | 移除 wx.d.ts 后裸 wx 引用报找不到类型；运行时 typeof 探测不受影响 |
| 2026-12-03 | Ui.ts mkNode/mkScroll 的 getComponent(UITransform) 改 ?? addComponent(UITransform) | new Node() 从不自动挂 UITransform（node.ts:1652 源码核实），! 断言导致 setContentSize 空引用崩 |
| 2026-12-03 | 精灵加载改显式子资产路径 sprites/${name}/spriteFrame，失败 console.error 不吞错 | png 主资产是 texture，短路径命中 redirect(@6c48a) 致 SpriteFrame 加载失败，战斗单位全不显示 |
| 2026-12-03 | 删除孤儿 bear_cocos/types/wx.d.ts（用户确认） | storage.ts 已走 (globalThis as any).wx，无任何 tsconfig 引用该文件 |
| 2026-12-03 | check-cocos 修复：uuid 接受 23/22 字符双形式+空守卫、模块检查只看 cache._value、sprite 路径按 /spriteFrame 约定校验；新增 isBundle/禁 .d.ts/mkNode 防回归检查 | 校验器自身约定错误导致假通过且崩溃；编辑器场景 uuid 是 reserved=5 的 23 字符形式 |
| 2026-12-03 | Sprite 先设 sizeMode=CUSTOM 再赋 spriteFrame（mkRect/portrait/makeUnit）；EditBox 设 backgroundImage 后恢复 field contentSize | 默认 TRIMMED 在赋 spriteFrame 时把节点 contentSize 重置为图片 rect（白图 4×4/精灵 16×16），后设 CUSTOM 不恢复 → UI 矩形全缩成点、地图行重叠、战斗单位缩成小点 |
| 2026-12-03 | preview 冻结（仅作蓝本与 core 冒烟），视图单写 bear_cocos | 视图层是 Canvas2D 与 cc 两套 API 实现，双份维护成本翻倍且行为漂移；core 改动仍可 npm run dev 验证 |
| 2026-12-03 | 路线确认 Cocos 多端，本机装 Creator 3.8.8，编辑器预览即浏览器 | H5 直转小游戏可行但 Android 需 WebView 壳；Cocos 原生覆盖微信/Web/Android/Steam；本机装消除 tsc 全绿≠Cocos 编译通过的盲区 |
| 2026-12-03 | 微信构建设备方向设 Landscape（写入 game.json deviceOrientation=landscape） | 用户报"微信开发工具不能横屏"；根因 profiles/wechatgame.json orientation=portrait 写进 game.json，小游戏靠它定横竖屏 |
| 2026-12-03 | 屏幕适配须 SHOW_ALL（policy 2）留黑边，固定 1280×720 UI 不可裁切 | 引擎 v3.8.8 view.ts 枚举核实 0=EXACT_FIT/1=NO_BORDER/2=SHOW_ALL/3=FIXED_HEIGHT/4=FIXED_WIDTH；产物 policy 1=NO_BORDER 取 max 缩放会裁顶栏/侧栏，重建后须验证 policy=2 |
| 2026-12-03 | [已推翻，见本日末条] bear_cocos 入库策略：build/ 保留跟踪跨机分享微信包，temp/profiles/library 取消跟踪并 .gitignore 忽略 | 用户选择；消除编辑器运行时 git 噪音；横屏结果体现在被跟踪的 build/game.json，跨机仍一致 |
| 2026-12-03 | 运行时强制 SHOW_ALL：GameManager.onLoad 首行 view.setDesignResolutionSize(1280,720,ResolutionPolicy.SHOW_ALL) | 真机横屏"铺太满看不完"=NO_BORDER 裁切；wechatgame builder 恒出 policy 1 且无适配旋钮，project.json 双 false 无效；运行时覆盖确定性强、全平台一致；check:cocos 加防回归 |
| 2026-12-03 | 禁用 Map 迭代器展开 `[...map.values()]`/`[...map]`，改 Array.from | 微信 ES5 loose 转译把展开变成 [].concat(iterator)，不展开迭代器 → restack/spawnWave 拿到迭代器对象报 setSiblingIndex undefined、整场战斗不播（预览正常仅微信坏）；check:cocos 加防回归 |
| 2026-12-03 | SHOW_ALL 黑边用纯黑：main.scene 相机 _color 改 (0,0,0)，其余不变 | 用户拍板；黑边色=相机 clearColor，原 #1B2A20 深绿；STYLE bg-deep 仍是 body 背景 token 不动 |
| 2026-12-03 | 严格按 Cocos 3.8.8 标准开发（红线入 game/AGENTS.md）：编译代码全面禁数组展开 `[...x]`，Set/Map 用 Array.from、数组用 concat；check:cocos 强制 + core 副本 drift 校验 + orientation 校验 | 用户拍板"不要再出现不一致问题"；微信 ES5 loose 转译改变展开语义，预览通过 ≠ 微信通过 |
| 2026-12-03 | 修 core/collection.ts reconcileUnlocks `[...set]`→Array.from(set)；battle/music 数组展开改 concat，同步 assets/core | 同类 ES5 转译 bug：微信上 save.unlocked 变 [迭代器]→序列化 [{}]→图鉴熊全丢（"图鉴默认熊也没有"的根因之一）；预览正常 |
| 2026-12-03 | 导出前全量审计：loader.ts Object.fromEntries→reduce（ES2019 内置不被 polyfill）；check:cocos 新增 ES2019+ 内置/lookbehind 正则扫描；240 场战斗冒烟+存档往返全过 | 用户要求"万无一失"再导出；babel 只转语法不补方法，polyfills.bundle 实测仅 Symbol/Map/includes/globalThis；lvlv@11 为二章占位属预期（DECISIONS 2026-12-01） |
| 2026-12-03 | [因果已更正，见本日末条] texture meta 过滤模式 `point`→`nearest`（生成器 + 12 png.meta + check:cocos 断言） | 3.8.8 TextureFilter 只有 NONE/LINEAR/NEAREST，无 POINT；`point` 是 2.x 旧称→映射 undefined→texture base="NaN,NaN,..."→sampler 非法；属资产卫生修复，运行时 setFilters 已兜底 |
| 2026-12-03 | 推翻前一条误判：ImageAsset w:0,h:0 属正常、产物无 @6c48a 单文件属 packs 合并，imported:true 无罪 | library 71 个 ImageAsset（含引擎内置）全 w:0,h:0；12 条 Texture2D 实为 config.packs 指向 import/0b/0bd58d9e6.json；删 library/temp 非必要 |
| 2026-12-03 | 新增构建产物门禁 `npm run audit:build`（tools/audit-build.mjs），验收以微信开发者工具跑真实产物为准，编辑器预览只作开发期参考 | 用户问"能否让预览与导出完全一致"：两套运行时（live asset-db+现代 JS vs 序列化 bundle+babel ES5）不可能 100% 一致；可行方案=产物审计+ES5 安全子集+真实产物验收。脚本自动选最新 wechatgame* 包，可传目录名覆盖 |
| 2026-12-03 | check:cocos orientation 校验放宽为 /^landscape/（接受 landscapeRight/Left） | 编辑器 GUI 实设 landscapeRight，外部改 profiles 会被编辑器覆盖；横屏方向以 GUI 为准 |
| 2026-12-03 | 恢复 Cocos 标准忽略 build/，构建产物不入库（推翻本日早先「build/ 保留跟踪」决策）：.gitignore 还原 d6fb94c 原样、219 文件 git rm --cached（磁盘保留）、删过期 build/wechatgame 包 | 用户指令「按照之前的设计不要把 build 托管到 git」；原始设计本就忽略 build/，346b02d「add build and temp」是偏离；产物可由本机构建复现，入库只增噪音与体积 |
| 2026-12-03 | 快游戏签名私钥（bear_cocos/tools/package-private-keys/ 2 个 .key）与根 project.private.config.json 取消跟踪 + .gitignore 忽略，删磁盘 2 个 .key；git 历史保留不清理 | 仓库 public 但 0 fork/0 star、全库无引用、微信小游戏路线不用该签名机制、Cocos 可重新生成；用户选择只止血不 force push 清历史 |
| 2026-12-03 | 更正精灵不可见的因果归因：真正治好显示的是 /spriteFrame 子资产路径修复 + Array.from 修复；meta `point`→`nearest` 属资产卫生修复，非可见 bug 的 cure | GameManager.ts:199 与 Ui.ts:77 本就运行时 setFilters(NEAREST,NEAREST) 覆盖 meta 非法 sampler；用户在跑的 wechatgame-001 包 texture base 仍 NaN 却显示正常，且 library 自我改 meta 后从未重导入 |
| 2026-12-03 | audit:build 修正：NaN/undefined sampler 由 FAIL 降为 WARN（运行时兜底），新增 Cocos 内置占位 AppID 检测为 FAIL | 假警报会一直红着挡上传；占位 appid wx6ac3f5090a6b99c5（app.asar 内 wechatgame/oppo-mini-game 共用默认值）与 wxd1001b264cb4f3a2 无法上传体验版，是真阻塞项 |
| 2026-12-03 | 第一章主题转向「逃离蜂蜜血汗工厂」：职场讽刺黑色幽默，领导变沿途 boss 与怪物，一路逃生找出路，收集熊与装备，最终战胜最大 boss 离厂 | 用户提出趣味性太少故事性太差；诊断根因是「玩家全程没做过真正的选择」+「故事与玩法零耦合」，非内容量问题；此转向兑现标题「疯狂」（996 把熊逼疯）、给反派动机、让收集=救同事、章节可扩展、打工人受众共鸣 |
| 2026-12-03 | 现有资产重新包装而非重做：熊→工种（chaos 后端/川宝产品/强熊 HR/幻幻摸鱼老油条/小k 实习/绿绿运维）、敌人→领导层级、biome→厂区、故事骨架逐句改写 | id/species/role/base/skill.effect/unlock/waves/reward 全部不动，12 精灵零美术成本；金色蜂蜜=老板锁顶层的剩余价值、苦味迷雾=过劳怨气、黑熊卫士=被 PUA 老员工 |
| 2026-12-03 | chaos 保留原默认名（不改「大壮」） | 用户拍板；story.json 现有 speaker "chaos" 不用动，改名机制天然对齐（speaker 必须逐字等于 bears.name，GameManager.ts:282-283） |
| 2026-12-03 | 视觉走荒诞混搭：保留现有自然场景 + 叠加办公室元素（工位/日光灯/打卡机/传送带） | 用户拍板；Background.ts 改动最小，超现实感更「疯狂」；纯办公室需全室内矢量重绘成本高 |
| 2026-12-03 | 蜂蜜库存硬压力：归零=被抓回工位=本章重置；**摸鱼恢复/加班消耗**（挂机与离线恢复，挑战消耗，失败额外消耗） | 用户拍板；解掉硬压力与 GDD「离线有收益」的矛盾——硬压力只落在主动推进，离线永远正收益；造出「库存低时继续冲还是回去摸鱼」的宏观决策点 |
| 2026-12-03 | 重置粒度：关卡进度回本章第 1 关，保留熊/装备/等级/金币，库存回满；已通关可花少量库存跳过 | 用户拍板；跳过是配套必做，否则反复重打前几关变成纯惩罚劳动导致流失 |
| 2026-12-03 | 第一章新系统全上：装备（3 槽位 9-12 件办公用品，领导掉落+金币购买，无强化）+ 敌人特性（护甲/再生/boss 双阶段，召唤留第二章）+ 手动技能时机 | 用户多选拍板；装备给金币第二个 sink；召唤需 core 动态增员改动最大故延后 |
| 2026-12-03 | 战斗架构走路线甲交互式步进：core 改 createBattle/step/cast，view 驱动状态；**双模并存**保留 simulateBattle 作挂机/离线纯函数结算 | 现状是预计算事件流回放（BattleView.ts:364-366），战斗开打前已结束，手动介入须改架构；路线乙 rng 序列变致血条跳变、路线丙不增深度；双模保住放置定位与 core 解耦红线 |
| 2026-12-03 | 手动介入形式=技能时机，且必须是可选加速器非通关必需：蓄满就绪点击释放，不点 3 次行动后自动放，x2/x4 阈值同比缩短，挂机完全自动 | 让 6 熊技能差异第一次被玩家感知→收集有意义；若介入成为必需则碎片化放置用户被迫盯屏幕，与 GDD 冲突 |
| 2026-12-03 | 章节不定总数，只做 Chapter 可扩展模板（biomeSet 章内轮换/stages/guardian/memoryFragment/exitCondition/pressure）；C1 加第二章优先级下调 | 用户拍板；加章=填模板不写新系统；biome 章内轮换使第二章可复用 3-4 旧 biome+1 新，素材成本大降；先重构第一章验证方向再扩 |
| 2026-12-03 | 第一章重构分六阶段：1 叙事数据重包装 → 2 战斗架构+手动介入 → 3 敌人特性+装备 → 4 库存+重置 → 5 视觉混搭 → 6 章节框架抽象 | 阶段 1 低风险先验调性，再投入阶段 2 大重构；阶段 3 涉及 SaveData 扩字段与旧档迁移 |
| 2026-12-03 | 发布顺序：先发旧内容（温馨蜂蜜森林版）体验版给朋友测技术稳定性，新设计并行落实文档 | 用户拍板；用户已申请到 AppID，微信开发者工具尚未安装是 critical path；现有 build/wechatgame-001 是占位 appid 旧包不能直接上传，必须重新构建 |
| 2026-12-03 | 本轮只落实文档，data 文案与 core 机制不动 | 用户「先落实文档」；DESIGN 第 2 节重写、GDD 重写、STYLE 加办公室 token、PORTING 补发布流程与测试清单、TECH §9 换六阶段路线图 |
| 2026-12-03 | 补齐阶段 1 两个工具缺口：`npm run sync:cocos` 同步 core+data 副本，check:cocos 的 checkCopy 对两组统一做 drift/缺失/孤儿校验 | 用户选「补阶段 1 两个工具缺口」；data 副本此前无校验，改 data 忘同步会全绿但微信包用旧数据。同步按归一化内容比对，避免 CRLF/LF 无谓改动；已负向验证能抓 drift |
| 2026-12-03 | 修 export-sprites.mjs 的 OUT_DIR 指向已废弃的 assets/textures/sprites，改为 assets/resources/sprites；SPRITES/encodePNG 导出 + main 守卫 | 原路径会造出无 meta 的孤儿目录使 check:cocos 失败；导出真源供头像脚本复用，避免第三份精灵字符画 |
| 2026-12-03 | 微信头像 144×144 PNG：四只初始熊 2×2，gold-hi 平涂底 + ink 1 源像素硬描边 + 3px 外框，scale=4 铺满 | 用户要求「四只不同小熊合照、立马被吸引」；STYLE 禁渐变/软阴影故用硬描边；scale=3 与 4 按真实显示尺寸 64/48 降采样实测对比后定 4（3 在小尺寸退化成黄底小点）；色板全复用现有 token |
| 2026-12-03 | 放置版体验版已成功发布（用户自行构建上传设体验版），发布线闭环；工作树干净已推送 origin/main | 用户告知；线上体验版保持不动 |
| 2026-12-03 | **玩法第五轮彻底转向魔塔式网格探索解谜**，放弃放置/离线收益；保留血汗工厂主题 | 用户提出初始 4 熊特长不同、第一章从十层下到一层每层一个 Boss、沿路收集熊升级属性、每层地图玩法不同（找机关/解密）；问答确认彻底改魔塔 |
| 2026-12-03 | 四熊可切换，特长=探索能力；**队伍共享 HP/攻/防**，宝石统一升级，四熊差异在能力不在数值 [第六轮推翻：改独立主角+四同伴，同伴不给属性] | 用户确认共享属性；chaos 硬闯/强熊 稳推/川宝 识破/幻幻 解码；切换=解谜钥匙，伤害预算数学干净 |
| 2026-12-03 | 四熊性格更新：chaos 血厚敦实/强熊 稳定老实/川宝 机智变化多/幻幻 沉迷做梦技术好 | 用户定（川宝从旧「暴躁」改机智、幻幻从旧「摸鱼老油条」改技术好）；工种身份保留作叙事包装 |
| 2026-12-03 | 10 层下行倒序复用现有 10 biome（F10 golden→F1 forest），每层独特机关玩法，每层 Boss 守住下行楼梯 | 10 biome 音乐/色板/AMBIENT 全复用；机关：荆棘/陷阱/裂纹墙/幻象墙/密码门/重箱/开关/联动门/传送带/泥沼/钥匙门 |
| 2026-12-03 | **Boss 全部新增 10 个精灵**（不用配色变体），走 export-sprites 字符画管线 | 用户拍板；杂兵复用现有 5 精灵改职场名；~~小k/绿绿营救熊精灵已存在直接复用~~ [第六轮删除小k/绿绿，四同伴精灵复用 brown/panda/sun/sloth] |
| 2026-12-03 | v1 砍装备 3 槽位/蜂蜜库存压力/本章重置，回归经典魔塔（钥匙/宝石/药水/HP 资源管理）[第六轮推翻装备部分：装备重新引入] | 用户确认；HP 本身即硬资源；魔塔精髓是简洁可预算 |
| 2026-12-03 | 战斗确定性无随机：我伤=max(0,攻-怪防)，回合=ceil(怪血/我伤)，我受伤=(回合-1)×max(0,怪攻-我防)；特殊先攻/连击/吸血/坚固逐回合模拟 | 魔塔 hallmark 战前可精确预算；根治旧放置「玩家无真决策」根因 |
| 2026-12-03 | 渲染走 tileset PNG 精灵（**tiled-map 模块已裁剪不可用**），新工具 export-tiles 复用 export-sprites PNG 编码器；13×13 @48px | engine.json 裁剪约束；左地图 624×624 右面板 560；移动输入全新实现（D-pad/滑动/键盘） |
| 2026-12-03 | 存档重写 version 3 新键 crazy_big_bear_tower_v1，逐层状态持久；旧放置档不动无迁移 | 不同游戏；魔塔版可玩前暂停微信上传，线上体验版不动 |
| 2026-12-03 | 魔塔分阶段：0 文档定稿→1 core 规则+单测+求解器→2 F10 垂直切片+微信验证→3 四熊切换+营救→4 10 层+10Boss+全 tileset+剧情→5 平衡打磨发布 [第六轮改阶段 3 为主角养成+气力+同伴收集] | 本轮只定文档与计划不动代码；旧放置六阶段标记作废 |
| 2026-12-03 | 更正 TECH.md 旧论断「41 测试不断言文案」：实测 tests/core.test.ts:73/78/83/88 断言技能名、:246-249 断言 unlockText | 阶段 1 研究核实；改这些文案须同步改测试 |
| 2026-12-03 | **第六轮：独立新主角 + 四同伴**。主角是玩家化身（默认名「super bear」，可自定义 ≤8 字），要逃出血汗工厂；chaos/川宝/强熊/幻幻 是同事/同伴 | 用户提出「默认玩法是一只熊=主角」；网格上移动的就是主角，**不切换角色**；主角形象新增精灵（见下条） |
| 2026-12-03 | **同伴只提供技能与探索被动，不提供任何属性**；属性是主角自己的 | 用户明确「四只默认熊只提供能力和帮助，不提供默认属性」；推翻第五轮「队伍共享属性」 |
| 2026-12-03 | **小k/绿绿删除**，精灵 spectacled/polar 释放（可作主角或后续章节熊） | 用户「小K 和绿绿去掉」；连带取消绿绿「静滞」克制，传送带/泥沼改纯移动路径谜题 |
| 2026-12-03 | **开局 1 只同伴（chaos），随剧情营救其余 3 只，第一章集齐 4 只** | 用户「默认只有一只熊同伴，后续随剧情推动慢慢收集所有熊帮助主角完成第一章」+「第一章只集齐四只熊」 |
| 2026-12-03 | 同伴收集顺序对齐楼层机关需求：chaos 开局（F7 荆棘）/ 强熊 F9（F8 推箱）/ 幻幻 F6（F5 密码门）/ 川宝 F5（F4 陷阱·F2 幻象） | 下行 F10→F1 必须先拿到能力才能过后面的机关；未收集同伴被动不可用=楼层进度门，这是收集的意义 |
| 2026-12-03 | 已收集同伴的**探索被动全部常驻生效**（硬闯/稳推/识破/解码），不再切换 | 被动是解谜钥匙，常驻避免反复切换的操作负担；主动技能才需撞怪前点选 |
| 2026-12-03 | **主角养成 = 升级 + 装备 + 气力**（推翻第五轮「砍装备」） | 用户确认；属性 = 等级基础成长 + 装备加成 + 续命补给永久加成；等级靠击败敌人/Boss 得经验，第一章上限初稿 20 |
| 2026-12-03 | 装备 3 槽位（武器+攻 / 防具+防 / 饰品+HP或气力），楼层拾取/Boss 掉落，办公用品主题 | 魔塔新实现，**不复用旧放置 growth.ts**；旧放置装备设计（金币购买/趣味特效）作废 |
| 2026-12-03 | **气力用来释放技能**：主角默认技能「奋力一击」+ 四同伴各一个主动技能；上限 base 10 随等级提升，**每移动一格 +1**，技能耗 2-5 | 用户「气力用来释放技能，主角有默认技能，不同的熊提供不同的技能」；气力随移动恢复→探索与战斗的资源循环 |
| 2026-12-03 | 技能形式 = **主动耗气力 + 保留探索被动**；四型确定性修正：加伤/回血/护盾/破防 | 用户确认；chaos 背锅护盾 / 强熊 下午茶回血 / 川宝 需求三连 / 幻幻 精准甩锅 |
| 2026-12-03 | 战斗结合 = **确定性预算 + 技能可选修正**，撞怪前可叠加多技能，预览实时反映修正后预算 | 保住魔塔 hallmark「算清楚再走」；技能是可选加速器非通关必需，气力不足不可放 |
| 2026-12-03 | **宝石改职场续命补给**：浓咖啡/功能饮料（攻+2）、劳保护具/安全帽（防+2）、便当/零食（HP上限+50 并回满该 50） | 用户「宝石这个设定对加班逃离感觉关联不大，换个设定替换」→ 确认职场续命补给；数值与预算数学不变 |
| 2026-12-03 | 药水改奶茶/快乐水（+100）、大餐/下午茶（+300）；**钥匙改门禁卡**（黄/蓝/红权限） | 贴合工厂主题的轻量重命名；金色蜂蜜保留作顶层剧情麦高芬，不作普通拾取 |
| 2026-12-03 | 第六轮仍只改文档不动代码；7 文档 + all_agent\game\AGENTS.md 同步 | DESIGN 第 4 节重写 4.1–4.10、GDD 重写、TECH §9 阶段表与 §10 数据模型/legend/输入/布局/战斗/测试/复用、STYLE 图素 token、PORTING 包体、DECISIONS 追加 |
| 2026-12-03 | **主角默认名「super bear」**（可自定义 ≤8 字，留空恢复默认） | 用户拍板（替代我拟的「大熊」）；canon 默认名不受自定义 ≤8 字限制，nameInput 校验只约束玩家自定义 |
| 2026-12-03 | **主角形象新增精灵**（不复用 black/polar），走 export-sprites 字符画管线，16×16 scale 3，过 tests sprites 组 | 用户拍板；后细化为**分层合成 18 张**（身体 8/发型 8/性别 2，见下条），精灵总数 12 现有 + 18 主角层 + 10 Boss = 40；像素稿阶段 2 出，毛色全复用现有熊色板不引入新颜色；spectacled/polar 仍释放留后续章节 |
| 2026-12-03 | **A vs B  deliberation 后拍板保留 A（固定主角+同伴技能）**，不推翻第六轮 | 用户问「一只主角配一堆熊技能 vs 一堆熊里选一只做主角哪个好玩」；结论：魔塔灵魂=单一化身确定性算账+逃生代入+个人开发平衡可控，A 更契合；B 独立属性版平衡爆炸且稀释算账、B 共享属性版（=第五轮）熊沦为钥匙卡角色感弱；收集欲用「同伴收集+后续章节解锁可玩熊」满足，不推翻第一章 |
| 2026-12-03 | **主角形象自定义系统（第六轮后新增）**：性别 2 × 毛色 8 × 发型 8 = 128 组合，**只主角可自定义**，四同伴固定形象 | 用户要求「选择性别/皮肤颜色/发型的组合，两个性别多种皮肤多种发型」；熊的「皮肤」=毛色、「发型」=头毛造型，性别靠眼部像素细节；毛色 8 全复用现有熊色板 token（棕/黑/白/奶油/深棕/灰棕/眼镜棕/金）不引入新颜色；发型 8（平头/呆毛/短刺/中分/长发/丸子头/卷毛/莫西干） |
| 2026-12-03 | 形象精灵走**分层合成**（身体 8 + 发型 8 + 性别 2 = 18 张 16×16 PNG，运行时叠 3 层 Sprite），非预生成 128 组合 | 用户拍板；Cocos Sprite.color 是 multiply tint 不能黑变白故每毛色 baked 一张身体；包体 +~4KB，加选项只加一层资产不乘；SaveData 加 appearance{gender,fur,hair}，阶段 2/3 加「形象」面板实时预览 |
| 2026-12-03 | **阶段 1 已落地**：core 魔塔规则纯 TS + 61 单测 + F10 自动求解器；验证门全绿（102 测试 = 放置 32 + music 9 + 魔塔 61 / typecheck / sync:cocos copied=11 metaCreated=10 / check:cocos ALL PASSED 82 metas assets 1649KB / build 60.8kb 未变） | 用户指令「然后我们开始 2」= 执行阶段 1；preview 冻结未动，放置 core 零改动 |
| 2026-12-03 | 魔塔 core 走**独立新文件**：tower-types/floor/progress/tower-save/tower/solver + loader.buildTowerData；放置 core/types/battle/growth/collection/music 一律不动 | 保住 41 放置测试 + 冻结 preview + 现存 bear_cocos 视图；两套规则并存，阶段 2 起视图切魔塔 |
| 2026-12-03 | 魔塔存档**只存 hp/qi**，攻/防/HP上限/气力上限全部 computeStats 派生（等级 + 补给 + 装备）；version 3 新键 crazy_big_bear_tower_v1，逐字段守卫 + try/catch 重置 | 派生量不入库避免双源漂移；旧放置档不动无迁移 |
| 2026-12-03 | **legend 字符冲突修正**：门改 `1/2/3`、传送带改大写 `U/D/L/R`（原 TECH §10.2 草案 D/B/R + u/d/l/r 撞道具 d 护具 / l 便当 / r 红卡）；29 字符互不重复 → 26 TileType + 全字符合法性断言 | 阶段 1 实施发现草案 bug；STYLE 图素 token 表已补 legend 映射列与 6 个机关 token（全复用现有色值无新色） |
| 2026-12-03 | **成长公式落地**：hpMax=300+(lv-1)×10 / atk=15+floor((lv-1)/2) / def=10+floor((lv-1)/3) / qiMax=10+floor((lv-1)/4) / expNeed(lv)=20+(lv-1)×15 / levelCap 20；升级补满 qi + 按 hpMax 增量补当前 HP | 阶段 1 定稿；lv20+全补给+键盘/靠垫/保温杯 = 攻92/防85/HP上限1640/气力14，落在 DESIGN「攻90+/防85+/HP1600+」 |
| 2026-12-03 | **技能数值初稿落地**：奋力一击 damage8/qi3、背锅护盾 shield60/qi4、下午茶 heal100/qi4、需求三连 damage12/qi5、精准甩锅 pierce10/qi3；撞怪前可叠加多技能，bestSkillCombo 取最省血组合 | 阶段 1 定稿，阶段 3/5 精调；技能是可选加速器非通关必需 |
| 2026-12-03 | heal 语义定为**战前抬血上限 hpMax**（满血释放无收益）；坚固只减半基础输出、技能加伤在减半后叠加，base=0 不触发 min1 | 阶段 1 实施决策，已单测；避免「回血技能在满血时白耗气力」与「坚固把技能加伤也砍半」两处歧义 |
| 2026-12-03 | **qi 只按玩家主动步 +1**：被挡不回复、传送带/泥沼强制滑行不回复 | 防「原地撞墙刷气力」与「滑行白嫖气力」两个漏洞；DESIGN 4.4「每移动一格+1」按主动步解释 |
| 2026-12-03 | 开关 plate「**踩上即永久开门**」按 DESIGN 4.7 字面实现；重箱用于够不到的开关 | 阶段 1 实施决策；重箱二次推动的 pushed 键必须是**原始格坐标**（更新同一条目），否则 blockMovedTo 把空格误判为 block |
| 2026-12-03 | **装备池 6 件落地**：订书机+4攻 / 机械键盘+8攻 / 工牌+5防 / 工位靠垫+9防 / 保温杯+150HP上限 / 降噪耳机+4气力上限；3 槽位 weapon/armor/trinket 可替换 | 阶段 1 最小池，阶段 3/4 扩充；办公用品主题，楼层拾取/Boss 掉落 |
| 2026-12-03 | **F10 教学层 13×13 布局落地**［**已被第七轮 31×23 重做取代，见下方第七轮条目；本行为历史记录**］：黄卡(6,5)→黄门(6,7) 是上下半层唯一通道，Boss 金牌主管(6,10) 独占楼梯口袋入口，楼梯下(6,11)；咖啡(2,2)/(2,9)、护具(10,9)、奶茶(10,2)/(2,10)/(10,10) | 预算复核与 DESIGN 4.8 逐字一致：裸装 loss368≥300 不可胜 / 咖啡×2+护具 loss182<300 可胜 / 奋力一击单独裸装 loss144 可胜；Boss exp30 升 2 级故战后 hp=128。**重做后补给种类数量与实体数值全保留，预算数学不变** |
| 2026-12-03 | **求解器 = BFS 最短路 + 贪心优先级**（Boss 已死→走楼梯 / 收补给 / 打 Boss / 打最省血杂兵 / 收奶茶大餐 / stuck）；BFS 用无技能 step 展开会顺路打怪，故求解器测试只断言 solved/补给/位置/确定性，精确预算交 resolveCombat 单测 | 阶段 1 实施发现：求解器终局 hp/level 不固定，不能拿它断言精确数学 |
| 2026-12-03 | 奶茶/大餐**进背包库存手动使用**（非拾取即喝）；下一层数据缺失时楼梯只进入不切层（阶段 1 只有 F10） | 库存是魔塔资源管理决策点；阶段 4 补齐 F9–F1 后自然切层 |
| 2026-12-03 | displayName 修正：**canon 默认名不受 ≤8 字限制**（super bear 10 字符），只有玩家自定义名走 cleanName 截断 | 阶段 1 实施发现原实现把默认名截成「super be」；与 DECISIONS 2026-12-03「canon 默认名不受限制」条对齐 |
| 2026-12-03 | **阶段 2 美术资产落地**：29 图素 + 主角分层 18 + F10 Boss `boss10`，共 60 PNG（assets 1655KB）；新增 tools/png-meta.mjs / art/tiles.mjs / art/hero.mjs / export-tiles.mjs / export-hero.mjs，npm scripts tiles:cocos / hero:cocos / sprites:cocos | 用户选「先出美术资产」；png-meta 共享 PNG 编码器 + image meta 生成（保留既有 uuid）+ 字符画校验 + 翻转/旋转 |
| 2026-12-03 | export-sprites 改为**写 PNG + meta**（原先只写 PNG，新增精灵会造无 meta 孤儿使 check:cocos FAIL）；编码器移入 png-meta 共享，encodePNG 从 export-sprites re-export 保 export-icon 兼容 | 阶段 2 实施发现管线缺口 |
| 2026-12-03 | 图素**全 16×16 不透明自包含**（道具/机关带地板底色），MapView 一格一 Sprite 无需叠层；幻象墙与墙同图、trap.png 是揭示后样子（未揭示 MapView 画 floor） | 简化渲染与脏标记增量更新；「识破」被动靠换图兑现而非叠层 |
| 2026-12-03 | 传送带四向 / 楼梯上下由 up / down 图**翻转/旋转派生**，不手画四份 | 保证箭头方向一致、改一处全向同步 |
| 2026-12-03 | 发型高光改 **office-partition 灰小面积点缀**（刺尖/丸子顶/呆毛尖），发块落 row3、眉 row5、眼 row6；渲染顺序 **body → hair → gender** | 目视验收发现原全宽 office-light 白边像头带、发块与眉毛连成黑杠压住眼睛；灰高光保黑毛上发型可辨；性别层最后画不被长发遮 |
| 2026-12-03 | 新美术校验放 **check:cocos 第 6 组**而非 vitest：16×16/调色板/legend 与 core/floor.ts 逐字符一致/fur-hair-gender id 与 core union 一致/PNG 实测尺寸/楼层 entity kind 有精灵 | tsconfig 无 allowJs，tests 引 .mjs 会破坏 typecheck；check:cocos 本就是必跑门，等效覆盖 |
| 2026-12-03 | 地板逐 biome 覆写**延后阶段 4**：当前 floor 用通用 token #3A4A3E | 避免 10 biome × 2 变体资产膨胀；F10 垂直切片先验渲染链路。biome 氛围原计划靠 Background AMBIENT，视图第一轮发现不可行（见下条），一并延后 |
| 2026-12-03 | **阶段 2 美术已提交 `0874b46`（未 push）**：29 图素 + 18 主角层 + boss10 + png-meta 共享管线 + 美术完整性门 | 用户拍板「只提交不 push」；提交后工作树干净，13 个旧 sprite meta 重写后 git 无 diff（writeImage 输出与原文件逐字一致） |
| 2026-12-03 | **阶段 2 视图第一轮已落地**：core/tile-art.ts + view/MapView.ts + view/MoveInput.ts + game/TowerManager.ts（最小驱动），F10 在 Cocos 里可走格子；验证门全绿（109 测试 / check:cocos ALL PASSED 136 metas assets 1678KB / typecheck / build 60.8kb 未变） | 用户选「先做 MapView + 移动输入」；右面板本轮为最简 HUD，完整 HUD/技能按钮/战斗预览卡/形象面板/背包手动使用延后第二轮 |
| 2026-12-03 | 场景入口切换用**保留禁用**而非删除 GameManager：GameRoot `_components=[6,7,20]`，GameManager `_enabled:false`、TowerManager `_enabled:true`；check:cocos **只增不减**（新增 4 条断言 + TowerManager SHOW_ALL 正则） | gate 第 1 组硬编码 GameManager 必须在场景、第 3 组硬编码对其源码做 SHOW_ALL 正则，直接换入口会 FAIL；保留可回滚（翻两个布尔），且不削弱既有门 |
| 2026-12-03 | **字符→图素文件映射收敛到 `core/tile-art.ts`**（TILE_FILES 26 + CONVEYOR_FILES 4 + tileFile()），MapView 与 check:cocos 第 6 组共用真源，gate 改为解析该文件而非硬编码表 | 放 core 而非 view：可被 vitest 直接单测（7 新增）+ gate 能解析校验，避免两处硬编码漂移 |
| 2026-12-03 | **陷阱视觉规则在 tile-art 自己判**：raw trap 时 revealed→画 trap（红 X）、未揭示→画 floor；不改 core/floor.ts 的 tileAt 语义 | tileAt 对陷阱语义与美术意图相反（揭示后返回 floor、未揭示返回 trap），求解器/放置仍依赖原语义；幻象墙无需特判（tileAt 天然正确） |
| 2026-12-03 | 实体渲染用**节点池 + active 开关**（MapView.entPool），不用每步 destroyAllChildren | Cocos destroyAllChildren 延迟到帧末销毁，每步重建会有一帧新旧共存 + 节点 churn |
| 2026-12-03 | **Background AMBIENT 本轮不复用**，地图外框改纯色 T.ink，氛围方案延后 | 29 图素全不透明自包含，铺满 624×624 后背景完全被遮；需改到面板区或让图素带透明才可行 |
| 2026-12-03 | 点怪**只出 toast 预览不结算**（previewCombat），完整战斗预览卡 + 技能按钮多选叠加延后第二轮；本轮 step 不传 skills［**第二轮已落地 showCombatPreview 弹窗 + 技能排，本行为历史记录**］ | 走格子必须有最小驱动，但完整 HUD 工作量大；F10 裸装可解已由求解器 + 单测双证，不阻塞验收 |
| 2026-12-03 | core/tower-save.ts 导出 **FUR_IDS / HAIR_IDS / GENDER_IDS**（原私有 FURS/HAIRS 改名） | TowerManager 加载 18 主角层需要 id 列表，避免在视图层再抄一份 union |
| 2026-12-03 | **Cocos API 核实改读本机引擎源码**（C:\ProgramData\cocos\editors\Creator\3.8.8\...\engine\cocos\），不靠 docs.cocos.com | 官方 API 页是 JS 渲染，webfetch 拿不到内容；已核实 KeyCode.ARROW_*/KEY_A|D|S|W、Input.EventType.KEY_DOWN、EventKeyboard.keyCode、UITransform.convertToNodeSpaceAR |
| 2026-12-03 | **bear_cocos 的 scripts+core 是被 typecheck 的**（check:cocos 第二段 tsc -p tools/cocos-check，cc.d.ts 作桩）；新用到的 cc API 必须同步补桩 | 本轮补 KeyCode/EventKeyboard/Input.EventType.KEY_DOWN\|KEY_UP/convertToNodeSpaceAR；root typecheck 只覆盖 core/data/platform/preview/tests |
| 2026-12-03 | Component 子类**禁用 start/update/name/node/enabled 作私有字段名**（MoveInput 触摸起点改名 touchStart） | Component 基类有 start?() 生命周期，同名私有字段触发 TS2416/TS2740/TS2345 |
| 2026-12-03 | **第七轮：地图改摄像机跟随 + 超大地图**（非一屏看全），视口固定 **26×15 格 = 1248×720**，F10 从 13×13 扩到 **31×23 = 713 格** | 用户截图反馈「作为横屏 这个布局 画面太少…地图可以再大一些」；F9–F1 尺寸递增 27×21→31×23（阶段 4） |
| 2026-12-03 | **战争迷雾 = 探索过永久全亮**：未探索纯黑，看过就永久点亮，**无暗化三态** | 用户选「探索过永久全亮」；保住魔塔「算清楚再走」——已看过区域必须能反复核算预算，暗化三态会破坏确定性算账 |
| 2026-12-03 | **视野随成长扩大**：`半径 = VISION_BASE(2) + floor(lv / VISION_PER_LEVELS(5)) + (川宝 detect ? VISION_DETECT_BONUS(2) : 0)` → lv1=2 / lv5=3 / lv10=4 / lv20=6，带川宝再+2 | 用户选「随成长扩大」；成长不只加属性也加探索能力，与同伴被动形成第二条进度轴 |
| 2026-12-03 | 视野用**方形 Chebyshev 距离，第一版不做视线遮挡**（墙后也点亮） | 有意简化：圆形/射线遮挡需逐格 LOS 计算且与「永久全亮」叠加后体验收益不明；后续可升级，已记入 DESIGN 4.11 开放问题 |
| 2026-12-03 | **难度来源 = 探索风险为主**（迷雾 + 大地图 + 机关 + 补给分散），**战斗数值预算保持宽松** | 用户选「探索风险为主」；不靠堆怪攻怪防制造难度，保住「算得清就能过」的魔塔手感 |
| 2026-12-03 | **HUD 改全屏地图 + 覆盖式**：左上角色 HUD / 右上楼层+门禁卡+菜单 / 左下 D-pad / 右下技能排 / 底部事件播报；**装备/背包/同伴/说明/形象/重开全走弹窗**，取消常驻右面板 560×672 与 topbar | 用户「当前菜单过大，可以参考大多横屏游戏怎么调出装备属性栏,操作说明栏等. 游戏画面需要大,这样沉浸感好」 |
| 2026-12-03 | **本轮范围「分两步，先验画面」**：布局重构 + 摄像机跟随 + 战争迷雾 + F10 扩 31×23 + 技能按钮常驻；**F11 教学层 / 跳过教学 / 形象面板留下一轮** | 用户选「分两步，先验画面」；先让用户在 Cocos 里确认画面与沉浸感，再投教学层与形象面板工作量 |
| 2026-12-03 | **新增 F11 教学层**（小地图、无迷雾、`tutorial:true`、教 HP/气力/技能/目标、可跳过），`START_FLOOR` 10→11［**已落地，见下方 F11 轮各条**］ | 用户「教学层可以多加一层,普通教学结束后直接去下一层开始游戏,教学层可以跳过. 教学层主要教玩法和目标」 |
| 2026-12-03 | **陷阱/荆棘免疫漏洞本轮不改**（chaos 的 brute 同时免疫荆棘+陷阱，且 chaos 开局即在队 → 全章陷阱无威胁） | 已告知用户，用户答「先不管这些,后面设计」；候选解法记入 DESIGN 4.10（brute 只免荆棘 / 陷阱改扣气力或强制位移 / chaos 改 F7 收集） |
| 2026-12-03 | **存档 v3→v4**：FloorState 加 `explored: string[]`，parseSave 加 `explored: strList(o.explored)` 守卫；**不做 v3 迁移** | 魔塔档未发布，旧档直接弃；单层全探索约 5.7KB、10 层约 60KB，远低于微信单 key 10MB |
| 2026-12-03 | `exploreCurrent(save,data)` 在 **5 处调用**：rescue / combat / stairsDown descend / stairsUp descend / 普通移动 regenQi 后（覆盖 dead 分支）；boot 与 resetSave 也各调一次 | 任何改变 pos 或换层的分支都必须点亮，否则迷雾与实际位置不一致；写回 `save.floors[key]`（空层先建 emptyFloorState） |
| 2026-12-03 | **视口剔除代替 Mask**：`vis = isExplored && inView`，非 vis 一律 `node.active=false`，cellKeys 用 `'hidden'` 统一表示 | 世界 31×23 > 视口 26×15，无 Mask 时视口外格会溢出绘制到 HUD 上；迷雾与视口外视觉相同故共用 key，摄像机移动只有边界格 key 变化，脏标记优化仍有效 |
| 2026-12-03 | **摄像机整格吸附**：`camX=clamp(pos.x-floor(VIEW_W/2),0,gw-VIEW_W)`、`camY` 同理；`ox=-(camX+(VIEW_W-1)/2)*CELL`、`oy=(camY+(VIEW_H-1)/2)*CELL`，world.setPosition(ox,oy) | camX/camY 恒整数 → 像素锐利不糊；26 偶数致主角水平偏中心 +0.5 CELL（可接受），15 奇数垂直精确居中 |
| 2026-12-03 | **MoveInput.onTouchEnd 加 `if (clickedThisFrame()) return;`** 守卫 | 全屏布局下 HUD 按钮浮在地图之上，同一次点击会同时触发按钮与地图 tap；Ui.onBtn 在 CLICK 时记 director.getTotalFrames()，HUD 先派发 → 同帧守卫生效 |
| 2026-12-03 | HP/气力条用 **`mkBar` + `UITransform.anchorX=0` + setContentSize**，不用 Graphics | 底 T.ink + 填充从左向右增长，文字 Label 后加渲染在条上；比 Graphics 每帧重绘省，且无需补 cc.d.ts 桩 |
| 2026-12-03 | **F10 布局用纯 JS 生成器 `dist/gen-f10.mjs`**（gitignored）程序化建 char 数组 + 行宽断言 → 写 data/floors.json，靠 npm test 的 solver 测试验可解性 | 项目无 tsx/ts-node 只有 esbuild+vitest；生成器是一次性布局工具，真源是 floors.json + 测试，故放 dist 而非 tools；本轮一次通过无需迭代 |
| 2026-12-03 | **F10 重做保留补给种类数量与实体数值**（咖啡×2 / 护具×1 / 奶茶×3 / 黄卡×1 / wolf+bat / Boss 120-26-10），只改坐标与墙体拓扑 | 预算数学不变（裸装 loss368 不可胜 → 咖啡×2+护具 loss182 可胜），避免重做布局连带重调数值；row11 全墙只留黄门(15,11)+幻象(20,11) 保住「黄门是上下唯一通道」 |
| 2026-12-03 | solver `seen: string[]` → **`Record<string,boolean>`**（O(1) 查重），三处 bfs `maxNodes` 600→3000 | 713 格 + 多轮贪心使 O(n) indexOf 查重成为瓶颈；`has` 仍被 picked/defeated/mobs 三处使用不会变未用导入 |
| 2026-12-03 | **5 个布局相关测试改为直接设 `save.pos`**（黄门/楼梯门/Boss战/技能/不可胜），删 TO_CARD 常量；solveFloor 预算 4000→20000 | 抗布局变更：走位路径断言会随每次重做地图而碎，直接设 pos 只测规则本身 |
| 2026-12-03 | **check:cocos 新增第 7 组 24 条断言（只增不减）**：存档 v4+explored 守卫 / visionRadius+3 常量 / isExplored+exploreAround / exploreCurrent 导出+调用数≥6 / MapView 视口+双剔除+摄像机夹紧 / TowerManager 全屏+5 弹窗+技能排+预览卡 / MoveInput 守卫 / F10 31×23+行宽 | 防回归：迷雾与全屏布局是本轮核心，必须进门；gate 自身是 .mjs 可用 ES2019+，红线只约束 assets 内编译代码 |
| 2026-12-03 | **阶段 2 视图第二轮验证门全绿**：116 测试（放置 32 + music 9 + 魔塔 **75**）/ typecheck 干净 / sync:cocos copied=7 / check:cocos ALL PASSED（136 metas、assets **1690KB** = audio 1493 + sprites 4 + tiles 3 + data 15 + code 175）/ build **60.8kb 未变** | preview 严格冻结；**cc.d.ts 桩本轮无需补**（Node/Sprite/anchorX/UIOpacity/Color/Button 全已有）；**无新建组件文件故无需 assets:cocos** |
| 2026-12-03 | **阶段 2 视图第二轮已提交 `f12715b`（未 push）**：全屏地图 + 战争迷雾 + 摄像机跟随 + F10 扩 31×23 + 技能排 + 6 弹窗 + 第 7 组 24 断言 + 6 文档回写（25 文件 823+/240−） | 用户拍板「只提交不 push，然后做 F11 教学层」；本地领先 origin/main 3 个 commit（`0874b46`/`2146fc8`/`f12715b`） |
| 2026-12-03 | **F11 教学层收获不带入 F10**（用户 question 拍板）：下行或跳过时 `resetProgress` 重置 hp/qi/等级/经验/补给/门禁卡/背包/装备/同伴/逐层状态/剧情已读，**只保留 heroName/appearance/names/muted/musicOn/sfxOn** | 保住 F10 已双证的预算数学（裸装 loss368 不可胜 → 咖啡×2+护具 loss182 可胜）与求解器断言；教学层白送补给会削平正式首层难度 |
| 2026-12-03 | **F11「入职培训室」21×11 = 231 格**，biome golden、start(1,1)、`bossId:''`、`tutorial:true`、links/equips 空；蛇形三带动线，生成器 `dist/gen-f11.mjs`（gitignored，同 F10 套路） | 小地图必须小于视口 26×15 才能一屏看全（教学层不该有探索压力）；band1 练移动/气力 → (5,4) 唯一通道撞教学怪 → band2 拾奶茶/便当/黄卡 → 黄门(17,8) → band3 拾咖啡/护具 → 楼梯下(3,9) |
| 2026-12-03 | **教学怪「考勤蝙蝠」e11a (5,4)：hp60 / atk21 / def13 / special[] / exp0，复用现有 bat 精灵（零新美术）** | 数值反推强制用技能：hero lv1(300/15/10) 裸装 myDmg2/turns30/loss**319**≥300 → lethal 不可胜；奋力一击 myDmg10/turns6/loss**55** → 可胜(hp245)。放在两带之间唯一通道 → 绕不过，必须学会点技能 |
| 2026-12-03 | **教学怪 exp0**（不给经验） | 保证教学战不升级，避免污染 F10 的等级/经验预算与求解器断言；`gainExp(save,data,0)` 安全（while 不触发，末尾只做 hp clamp） |
| 2026-12-03 | **HP 教学靠强制技能战掉 55 HP + 便当/奶茶回血**，不用荆棘/陷阱演示掉血 | chaos 开局即在队且 brute 同时免疫荆棘+陷阱（漏洞用户「先不管,后面设计」）→ F11 放机关也伤不到玩家，无法演示 HP 消耗 |
| 2026-12-03 | `bestSkillCombo` 在教学怪上推荐 **奋力一击(qi3)** 而非背锅护盾(qi4) | 护盾也能赢（319−60=259<300）但费更高；「最省费」正是要教的决策习惯，与 F10「技能可作额外修正提前过关」教学点一致 |
| 2026-12-03 | **`FloorDef.tutorial?: boolean`** 作为教学层唯一标志，驱动三处分支：exploreCurrent 全图点亮 / stairsDown 跳过 boss 门 / descend 重置进度 | 不用「bossId 为空」隐式推断（未来可能有非教学的无 Boss 层）；显式标志可被 gate 正则校验、可被求解器识别 |
| 2026-12-03 | **`core/floor.ts` 导出 `exploreAll(floor,st)`**（双层 for 全图 addOnce），教学层 exploreCurrent 走它而非 exploreAround | 教学层无迷雾 = 全图永久点亮；复用 addOnce 保证幂等，且与 explored 存档字段同一真源 |
| 2026-12-03 | **`START_FLOOR` 10→11 + `defaultSave(data, startFloor = START_FLOOR)` 可选第二参** | 天然契合下行；可选参让测试用 `atF10(data)` 直接取 F10 夹具，不必依赖楼层数组顺序，也不必给每个 fixture 补 F11 |
| 2026-12-03 | **`skipTutorial(save,data): TowerSaveData \| null`** 复用 descend，非教学层或 `f.id-1` 缺失返回 null；TowerManager 侧 null 时 toast「当前不在教学层」 | 跳过与正常下行必须走同一条重置路径，避免两套逻辑漂移；返回新 save 而非原地改，便于测试断言原 save 未被污染 |
| 2026-12-03 | **测试加 `atF10()` helper + 顶层 `F10/F11 = DATA.floors['10'\|'11']` 按 id 取**；约 20 处 `defaultSave(data)` + 18 处 F10 相关 `defaultSave(DATA)` 改走 helper，**楼层无关 14 处保持不变**；`FLOORS[0]` 原被当 F10 用 5 处全部改按 id | `mkFloor()` 工厂默认 `id:10`，F11 前置后 `FLOORS[0]` 变成 F11 会静默测错层；按 id 取抗数组顺序变更 |
| 2026-12-03 | **solver 三处改造（本轮发现的阻塞，不改则 F11 判 stuck）**：① mob 分支改用 `bestSkillCombo`（原传 `[]`）；② `stairsOpen = bossDefeated \|\| !!floor.tutorial`，且教学层楼梯 BFS 失败时 **fall through 去拾补给/打怪**而非硬返回 stairsUnreachable；③ 楼梯 BFS 目标改 `s.floor !== floor.id \|\| pos===goal` | ① 教学怪裸装不可胜会堵死唯一通道；② F11 bossId'' 使 bossDefeated 恒 false，且 round1 还没打卡/打怪时楼梯必然不可达；③ 踩楼梯立即 descend 使 pos 目标永不成立（F10 能过是因 F9 数据缺失 descend 失败）。**属通用增强**：未来 F9–F1 的技能门杂兵同样需要；裸装能赢时 bestSkillCombo 返回 `[]`，F10 路径逐字不变 |
| 2026-12-03 | **MapView 小地图居中用 `spanX/spanY = min(gw\|gh, VIEW_W\|VIEW_H)`** 替换偏移公式里的固定视口尺寸 | 原公式在地图小于视口时 camX/camY 恒 0 → 整张图贴左上角、右下大片黑边；改后 gw≤VIEW_W 时居中，gw>VIEW_W 时 spanX=VIEW_W **退化为原公式，大地图行为逐字不变**，无需另建渲染路径 |
| 2026-12-03 | **跳过教学按钮 180×40 @(0,330) 顶部中央**，`refresh` 里按 `floor.tutorial` 开关 `node.active` | hudR 300×96 已被楼层/门禁卡/菜单占满；F11 地图 1008×528 居中后顶部中央是空白黑边，放这里不遮地图也不挤 HUD |
| 2026-12-03 | **重开/死亡弹窗/操作说明文案 F10→F11**，showHelp 补「F11 教学层全图点亮，收获不带入 F10，可随时跳过」+ Boss 门注明教学层除外 | `defaultSave` 现在落 F11，旧文案会误导玩家；gate 加正则断言防文案回退 |
| 2026-12-03 | **F10 无 `<`（stairsUp）→ 从 F11 下行落点回退 `tf.start=(1,1)`，且 F10 无法上行回 F11（单向）** | 教学层是一次性入口，重置后不该能回去刷补给；descend 的 `findTile(tf,'stairsUp')` 为空时本就有 start 回退分支，无需改 core |
| 2026-12-03 | **check:cocos 新增第 8 组 28 条断言（只增不减）**：START_FLOOR/defaultSave 可选参/FloorDef.tutorial/exploreAll/resetProgress（含**反向断言不碰身份字段**）/skipTutorial 签名/exploreCurrent 教学分支/stairsDown 门/MapView spanX-spanY/TowerManager 接线+文案/solver 三处/F11 数据+教学怪数值+唯一通道/floors.json 顺序 | 防回归：教学层重置与 solver 改造是本轮核心且易被后续楼层设计破坏；gate 自身是 .mjs 可用 ES2019+，红线只约束 assets 内编译代码 |
| 2026-12-03 | **F11 轮验证门全绿**：**127 测试**（放置 32 + music 9 + 魔塔 **86**）/ typecheck 干净 / sync:cocos copied=**6** / check:cocos ALL PASSED（136 metas、assets **1694KB** = audio 1493 + png 7 + **data 16** + **code 178**）/ build **60.8kb 未变** | preview 严格冻结；cc.d.ts 桩无需补、无新建组件文件故无需 assets:cocos；F10 求解器断言（coffee×2/armor×1/pos(15,21)/boss loss=）全部原样通过，证明 solver 改造无副作用 |
| 2026-12-04 | **布局修订：左侧栏 224px + 地图 22×15 满高**（推翻第七轮「全屏地图 + 覆盖 HUD」）。左栏放 HUD/同伴头像/技能竖排/菜单/跳过/摇杆，地图 1056×720 @MAP_X=112 完全不被遮挡 | 用户试玩反馈「血条挡画面看不清内容,布局还需要优化」；question 选「左侧栏+满高地图」。视口宽 26→22（F11 21×11 仍一屏全见，F10 31×23 横向滚动），换来 HUD 零遮挡 |
| 2026-12-04 | **移动改虚拟摇杆**（左栏底部，按住 0.18s 间隔自动连走，被挡即暂停重复防 toast 刷屏），**去掉滑动与 D-pad 按钮**；保留点按（点怪预览/点相邻格走）与桌面方向键 WASD | 用户「操作太难受:建议切换成摇杆」；question 选「摇杆+点按」。摇杆主导连续移动，点按保留精确单步与战斗预览入口 |
| 2026-12-04 | **`doMove` 返回 `boolean`（moved）**，摇杆 `onDir` 据此暂停自动重复；`MoveInput.update(dt)` 驱动重复，`repeatPaused` 被挡置位、换向/松手清除 | 摇杆连走撞墙/打不过时若继续重复会每 0.18s 弹一次 toast；返回 moved 让输入层自行停步，无需 TowerManager 反向通知 |
| 2026-12-04 | **新增标题界面**：`playing` 标志门控 gameplay，`showTitle` 全屏覆盖（swallow 触摸），有存档→「继续冒险」+「重新开始」(确认)，无存档→「开始游戏」，另「玩法说明」「声音开关」；`startGame(fresh)` 才 refresh 进游戏 | 用户「没有进入游戏菜单界面,上来直接开始太突兀了」。标题层在 UiKit roots 之下（setSiblingIndex 把 toast/modal/dialogue 提到标题之上，说明弹窗可覆盖标题） |
| 2026-12-04 | **同伴头像复用现有 species 精灵**（chaos=brown/强熊=panda/川宝=sun/幻幻=sloth），主角技能钮用 hero body 层；进 HUD 同伴行(32px)、技能钮左侧(30px)、同伴弹窗(44px) | 用户「伙伴熊没有头像,不知道干什么的」。零新美术，`mkPortrait(owner)` 按 owner 取 `ent:species` 或 `hero:body-fur`，缺帧回退 whiteFrame+bgCardHi |
| 2026-12-04 | **技能/战斗特效（零新美术，全 tween+Graphics）**：MapView 加 fx 层（world 子节点，随摄像机）+ `floatText`(飘字上升淡出)/`burst`(Graphics 命中环扩散)/`lunge`(主角正弦前冲)；TowerManager `banner`(屏幕空间技能名/升级/营救/进层横幅)。combat→burst+伤害飘字+lunge+技能名横幅，hurt/pickup→飘字 | 用户「放技能没有特效,根本不知道技能是否放出」。`playEvents(events, use)` 接收本轮所用技能，横幅显示技能名；伤害/拾取飘字锚定格子，命中环与主角前冲给出即时反馈 |
| 2026-12-04 | **MapView `VIEW_W` 26→22**，新增 fx 层与 floatText/burst/lunge；摄像机 spanX/spanY 居中公式不变（VIEW_W 是变量，大地图退化等价） | 左栏布局连带；小地图居中逻辑无需改，F11 21≤22 仍居中 |
| 2026-12-04 | **msgLb 事件播报移到地图底部**（root 层 @(112,-336)，w1000，13px textHi **outline 2 无底**），不再占左栏 | 左栏竖向空间被 HUD/同伴/技能/菜单/跳过/摇杆占满；播报是瞬态文本，描边保证压在图素上可读，仅遮地图最底一行局部 |
| 2026-12-04 | **check:cocos 更新 2 条断言（VIEW_W=22 / 地图 placement MAP_X）+ 新增第 9 组 16 条**（左栏/摇杆/update 重复/去滑动/doMove boolean/标题 playing/继续开始/头像 mkPortrait/技能钮头像/同伴弹窗头像/MapView 三特效/banner/playEvents use/帮助文案） | 只增不减；第 7/8 组原样保留（spanX/spanY、skipBtn、F11 文案等正则不依赖被改常量） |
| 2026-12-04 | **UX 轮验证门全绿**：**127 测试**（魔塔 86 不变）/ typecheck 干净 / check:cocos ALL PASSED（assets **1704KB** = audio 1493 + png 7 + data 16 + **code 187**）/ build **60.8kb 未变** | **纯视图改动**（core/data/tests 未动）→ 无需 sync:cocos；无新建组件文件（摇杆/特效/标题全并入现有 MoveInput/MapView/TowerManager）→ 无需 assets:cocos；cc.d.ts 桩无需补（tween/Graphics/UIOpacity/EventTouch/TOUCH_MOVE/update 全已有） |
| 2026-12-04 | **布局第四轮修订：方案 F 动态摇杆 + 仅顶黑边**（推翻 UX 轮左栏 224px；**单行黑边/浮层部分已被同日 F2 修订，见末行**）。地图 26×14 = 1248×672 全宽 @(0,-24)，顶黑边 topBar 1280×48 @(0,336) 放全部 HUD；无底黑边，同伴头像/菜单/跳过/播报均为地图浮层 | 用户看 UX 轮截图后「现在布局我还是不满意」：血条利用黑边、摇杆保持左侧（双手玩手机习惯）、技能撞怪再弹出、提示不阻碍视线；两轮 question 共 8 方案后选「F：动态摇杆+仅顶黑边」 |
| 2026-12-04 | **动态摇杆**：左半屏（UI x<640）任意位置按下摇杆在指尖浮现（无固定槽位），拖出节点边界靠全局 input TOUCH_MOVE/END 跟踪，松手 0.18s 淡出；右半屏保留点按（点怪预览/点相邻格走）；键盘 WASD 不变 | 用户「摇杆不需要框死 是不是更好」；主流手游做法，摇杆不永久占用任何格子 |
| 2026-12-04 | **摇杆透明度可设置**：save v4 新增 `joystickOpacity`（默认 0.6，parseSave 夹 0.1..1，旧档回退不升版本号），菜单弹窗预设 30/60/90%；resetProgress 原地突变天然保留 | 用户「透明度可以设置最好」；MoveInput.setJoyOpacity 实时应用 |
| 2026-12-04 | **技能不常驻**：删 skillRow/selected/toggleSkill；`doMove(dir)`（无 skills 参）先查目标格，有怪 → 弹战斗预览并 return false；弹窗内技能可点选叠加（bestSkillCombo 推荐组合预选），结果行实时更新，「进攻」以 chosen 数组执行（绕过拦截） | 用户「技能可以碰撞怪物再弹出」；摇杆撞怪与点怪统一收敛到同一弹窗，战斗决策集中 |
| 2026-12-04 | **菜单/跳过收成 40×40 图标**（F 轮浮地图 ≡ @(604,284)、跳 @(556,284)；**F2 轮移进顶黑边 row1 @(bar 604/556,+24)**，跳过仅教学层 active）；同伴头像行 F 轮浮地图右上 @(420,284) opacity 200、**F2 轮移进顶黑边 row2 @(bar 520,-24)**，空时不再显示文字 | 用户「菜单按钮玩的时候缩小成一个图标」；方案 F 无左栏，右手拇指够得到图标 |
| 2026-12-04 | **事件播报浮地图底行并淡出**：msgLb @(0,-336) w1000 outline2，`showMsg` 置 opacity 255 → 2s 后 0.4s 淡出（Tween.stopAllByTarget 防叠加）；仅有事件时显示，不再每步写「移动」 | 用户「提示参考别的游戏放更合理位置,不阻碍视线」；瞬态播报不永久占地图 |
| 2026-12-04 | **UiKit.modalActive 门控**：mask() 置 true / closeModal 置 false，doMove 在弹窗/对话期间忽略一切移动（摇杆 repeat 因 return false 暂停） | 防弹窗打开时摇杆仍按住反复触发战斗弹窗；「进攻」先 close 再 doMove 不受影响 |
| 2026-12-04 | **布局 F 轮验证门全绿**：**128 测试**（+1 透明度夹取）/ typecheck 干净 / sync:cocos copied=2 / check:cocos ALL PASSED（第 9 组重写 24 条 + 第 7 组视口/placement/技能断言更新，assets **1706KB** = code **190**）/ build **60.8kb 未变** | 本轮动 core（save 字段）→ 必须 sync:cocos；无新 cc API（Tween/UIOpacity 桩已有）；零新美术 |
| 2026-12-04 | **布局 F2（箭头修订）：顶黑边 96px 双行 + 地图 26×13**（修订同日 F 的单行 48px + 浮层）。topBar 1280×96 @(0,312)：row1(y+24)=楼层/目标/跳/≡ 图标；row2(y-24)=左角色块(名/Lv攻防/HP/气力)、右门禁卡+同伴头像；mapView 1248×624 @(0,-48)，banner @(0,210) | 用户看 F 轮截图画箭头三处移动（角色块下移左、门禁卡下移右、图标上移进黑边）；question 确认「永久预留双行黑边」——F10 大地图铺满视口时浮层会遮地图顶行，违背「血条不挡画面」 |
| 2026-12-04 | **F2 验证门全绿**：128 测试 / typecheck 干净 / check:cocos ALL PASSED（第 9 组 26 条：TOP_H=96/MAP_Y=-48/topBar@312/row1 row2 坐标/图标进 bar；第 7 组视口 26×13；assets **1706KB** code **190**）/ build **60.8kb 未变** | 纯视图+gate 改动（core 未再动）→ 无需 sync:cocos；MapView VIEW_H 14→13 |
| 2026-12-04 | **布局 F3：顶黑边纯黑底 + 竖分隔线**（修订 F2 的绿面板底）。topBar bg `T.bgPanel`→`T.ink`；x=520 加 2px `T.gold` 竖分隔线；同伴头像 30px/间距 6 收进右列（companionRow 140×40 @570,-24）；goalLb w280@370 不越线；门禁卡留分隔线左 | 用户看 F2 截图「名字攻击等级等等放到黑边里 和菜单按钮分开」；question 确认「HUD 带改纯黑底」——绿面板看起来像 HUD 条而非黑边，角色块要与菜单列视觉分离 |
| 2026-12-04 | **F3 验证门全绿**：128 测试 / check:cocos ALL PASSED（第 9 组 +2 条：纯黑底+分隔线、同伴右列；28 条）/ build 60.8kb 未变 | 纯视图+gate；零新色（T.ink/T.gold 已有） |
| 2026-12-04 | **布局 F4：金横线上移到 row1/row2 分界**（bar 局部 y=0，原带底缘 y=-47 移除）。`mkRect(bar,1280,2,0,0,T.gold,'edge')`；gate 第 9 组 +1 条（29 条） | 用户看 F3 截图画红线在双行分界处「黄线移上去吧」——横线分隔楼层/目标行与角色块行，带底缘不再需要线 |
| 2026-12-04 | **布局 F5：色块代画线**（修订 F3 竖线/F4 横线）。删 edge/divider 两矩形；row1 整行加 `T.bgPanel` 绿面板底（1280×48 @bar y=+24），row2 保持纯黑；gate 第 9 组两条改写仍 29 条 | 用户「不要用画线去做区分，类似于之前用颜色区分，菜单那一行不要用黑色」；question 确认上一行整行绿面板——色块分界比金线柔和，菜单行恢复 F2 时期面板色 |
| 2026-12-04 | **布局 F6：地图放大 CELL 48→56、视口 26×13→22×11 = 1232×616**。F11 世界 1176×616 侧黑边 136→52px、上下贴满，仍一屏全见；F10 滚动范围略增；MAP_Y=-48 不变；gate 第 7/9 组数字更新；128 测试复跑全绿 | 用户红框框地图区「地图可以再大一些」；question 三方案选 CELL 56——64 像素整倍但视口 20×9 破教学层一屏，仅铺满视口放大感太弱；3.5 倍像素不均匀但设备 SHOW_ALL 缩放本就非整数 |
| 2026-12-04 | **F7 标题铺满背景**：新增 tools/export-title-bg.mjs（`npm run bg:cocos`）程序化 160×90 工厂夜班像素场景 ×8 铺满 1280×720，resources/bg 新目录；showTitle 底改 Sprite（缺帧回退 T.bgDeep）；色板零新色；gate +2 条、包体 **1708KB**；128 测试/typecheck 全绿 | 用户「正常进入应有铺满背景图，然后新游戏/继续/设置/工作人员菜单；先设计背景」；入口菜单重组留下一轮 |
| 2026-12-04 | **F8-a 菜单新增第 7 项「返回主界面」**：`persist() → playing=false → ui.closeModal() → showTitle()`；菜单弹窗 530→**584** 高、摇杆透明度标签 -150→**-204**、三预设 -190→**-244**（7 按钮 y=170 步长 54，末项 -154）；gate 第 9 组 +1 条 | 用户「为什么不能退回主界面」——标题层只在 startGame 时销毁，游戏内无回路；返回只需存档+落 playing+关弹窗+重建标题（showTitle 覆盖地图之上，无需销毁地图） |
| 2026-12-04 | **F8-b 标题图改高清非像素**：question 确认「AI prompt + 导入管线」——PROMPTS.md 新增 v2 高清前缀 + 四同伴 vs 第一章最终 Boss「血汗工厂主」对立模板（紧迫感、主角捏脸**不入画**、中央留 UI 负空间）；新增 `tools/import-title-bg.mjs`（`npm run bg:import -- <图.png>`，校验严格 16:9 且 ≥1280×720 → **linear** 过滤 meta、保留 uuid、实测包体预警）；png-meta `imageMeta/writeImage` 加 filter 参（默认 nearest 向后兼容）；gate 第 4 组 bg/title-bg 开 linear 例外、第 9 组尺寸断言改「160×90 占位 **或** ≥1280×720 16:9 高清」+ filter 一致性（33 条）；**F7 160×90 像素背景降为占位**，用户出图后导入替换 | 用户「主界面图片没必要像素风格，主角是捏脸出来的，只需画四只熊高清和第一章最终 boss 对立、要有紧迫感」；高清插画走用户侧 AI 出图 + 导入管线（非程序化像素）；linear 过滤防高清非整倍缩放锯齿 |
| 2026-12-04 | **F8 验证门全绿 + 导入管线双向实测**：128 测试 / typecheck 干净 / check:cocos ALL PASSED（138 metas、53 paths、assets **1708KB** 占位不变）；合成 1280×720 HD → bg:import 写 linear、gate 第 4/9 组接受、包体 1712KB → bg:cocos 还原 160×90 占位 → gate 复绿；负向测试 160×90 被导入脚本拒（<1280×720） | 纯工具+gate+文档改动（core/data/视图未动）→ 无需 sync:cocos；png-meta filter 参向后兼容，60 精灵/图素 meta 逐字不变；**包体约束**：音频 1493KB + 资产门 2MB → 高清 PNG 宜 ≤300KB，超出需压音频或改子包（待定） |
| 2026-12-04 | **术语改名：全局不再称「魔塔」，本作统一称「血汗工厂」**，玩法类型引用改「网格探索 / 网格探索解谜」。question 确认口径「全部替换」：现行文本中旧词归零（GDD 9 / STYLE 4 / PORTING 16 / DESIGN 现行 32 / TECH 现行 20 / AGENTS 8 / TowerManager UI 文案 3） | 用户「先做P1 但是不要再叫魔塔了换个名字血汗工厂」；旧词是外部作品名，本作有自己的主题与身份，避免长期借用他作名称 |
| 2026-12-04 | **历史文本保留原词不改写**：DECISIONS 全部旧条目、DESIGN「## 讨论记录」（541 行起）、TECH §10.10–§10.18（527 行起）一律不动，只改现行/前瞻段；本条改名决策追加在 DECISIONS 末尾 | question 确认「保留历史原词」；决策日志与落地记录是当时语境的事实记录，改写会让历史失真、也无法追溯转向过程 |
| 2026-12-04 | **代码符号不随改名重构**：`TowerManager` / `core/tower*.ts` / `TowerGameData` / 存档键 `crazy_big_bear_tower_v1` 全部保留 | gate 大量正则绑定这些名字、`main.scene` 按压缩 uuid 引用组件、存档键改名会丢档；符号重构收益低风险高，如需做另开决策 |
| 2026-12-04 | **P1 地图分层走路线 A（运行时真分层）**：`data/floors.json` 单数组拆为 `data/floors/index.json`（manifest）+ `data/floors/f<id>.json`（每层一个 FloorDef 对象）；新增 `core/floor-manifest.ts` 提供 `FloorIndex` / `FLOOR_INDEX_VERSION=1` / `floorFile(id)` / `assembleFloors(index, files)` | 用户「先做P1」；单层文件让加层=加一个 JSON + index 加一个 id，避免单数组越堆越大、diff 噪声与合并冲突；路线 B（构建期合并）被否，因运行时仍读单文件、无实质解耦 |
| 2026-12-04 | **`buildTowerData(hero, companions, equips, floors: FloorDef[])` 签名保持不变**，分层只发生在加载侧：TowerManager 先 load index → 并行 load 各层 → `assembleFloors` 还原数组；tests 改逐层静态 import + 同一 assemble 路径 | `core/loader.ts` 同时被冻结的 preview import，不可移/改名/改签名；`core/floor.ts` 的 `floorOf`/`stateOf` 按 id 取，分层对运行时规则零影响 |
| 2026-12-04 | **`assembleFloors` 用 for 循环 push（禁展开），并对重复 id / 缺文件 / id 不匹配抛错**；`floorFile(id) = 'f' + id` 是 loader/tests/gate 共用的唯一命名约定 | Cocos 3.8.8 红线（微信 ES5 loose 转译不展开迭代器）；静默丢层会让求解器与门禁断言假绿，必须显式失败 |
| 2026-12-04 | **check:cocos 新增第 10 组 22 条（只增不减）**：分层结构（monolith 已删/index 版本与 order/逐层 id 与 grid w-h/无孤儿文件）+ manifest 契约 + TowerManager 与 tests 加载路径 + **旧术语零残留扫描**（assets 编译代码 + core/data/tests/tools/preview/platform，needle 用 charCode 构造避免 gate 自匹配）+ 文档现行段归零且历史段保留 + DECISIONS 已记录改名 | 第 3 组 wanted 改读 index 逐层 add（55 paths）、第 6/7/8 组 floorsData 改由 index 组装（顺序断言语义不变）；术语与分层都属长期约束，必须进门禁防回退 |
| 2026-12-04 | **P1 + 改名轮验证门全绿**：**128 测试**（血汗工厂 87 不变）/ typecheck 干净 / sync:cocos copied=**4** metaCreated=**4** orphanRemoved=**1** / check:cocos ALL PASSED（**142 metas**、**55 paths**、13 目录、assets **1709KB**）/ build **60.8kb 未变** | 动了 core（新增 floor-manifest）与 data（分层）→ 必须 sync:cocos；`core/floor-manifest.ts` 非组件 → 无需 assets:cocos；无新 cc API → 桩无需补；preview 严格冻结未动（不 import floors） |
| 2026-12-04 | **修复旧/新入口画面与音乐双份重叠**：`GameManager.onLoad` 与 `TowerManager.onLoad` 首行各加 `if (!this.enabled) return;`。question 三方案选「onLoad 加 enabled 守卫」，否掉「从 scene 物理移除 GameManager」与「挂 `_active:false` 独立节点」 | 用户「重构后音乐和画面老版本和新版本重叠了，是不是之前的版本没有清掉」；根因是 **3.8.8 的 onLoad 不受 `_enabled` 门控**（引擎 node-activator.ts:210-222 调 internalOnLoad 前无 enabled 判断，只有 onEnable/update 被门控 :223），阶段 2「保留禁用」方案误以为禁用即不执行 → 旧 GameManager 仍在同一 GameRoot 上 buildRoot + 建第二个 AudioMgr。守卫方案最小改动、保住「翻两个布尔回滚」、gate 只增不减 |
| 2026-12-04 | **`persist()` 的 `if (!this.save) return;` 空值守卫升为硬约束**：`onDestroy` 对禁用组件仍会触发（`destroyComp` 只看 `IsOnLoadCalled`，node-activator.ts:244，而 onLoad 已跑过故标志已置位） | 守卫 onLoad 后 storage/save 均未初始化，onDestroy→persist 若无空值判断会崩；两处现有实现已满足，gate 第 11 组新增断言防回退 |
| 2026-12-04 | **check:cocos 新增第 11 组 3 条（只增不减）**：两管理器 onLoad 首行必须是 enabled 守卫且 6 类副作用（setDesignResolutionSize/buildRoot/addComponent(AudioMgr)/input.on/game.on/loadAll）不得先于守卫、各只允许 1 个 AudioMgr、persist 必须空值守卫；守卫对称（回滚仍恰好一个活动入口）；两管理器同挂一个 GameRoot 节点 | 静态门抓不到运行时双实例，必须把「禁用≠不执行」钉进门禁；同时修正第 3 组 :145 的错误措辞「disabled GameManager never runs onLoad」，断言本身未削弱 |
| 2026-12-04 | **重叠修复轮验证门全绿**：**128 测试** / typecheck 干净 / check:cocos ALL PASSED（142 metas、55 paths、assets **1709KB 不变**）/ build **60.8kb 未变** | 只动 assets/scripts 两个管理器 + gate，未动 core/data → 无需 sync:cocos；`Component.enabled` 桩已有声明 → cc.d.ts 无需补；preview 不 import GameManager → 冻结未动。**运行时重叠是否消失仍需 DevTools/真机确认** |
| 2026-12-04 | **放弃「保留禁用 + 布尔回滚」，物理删除 Cocos 旧放置入口**：删 `GameManager.ts`/`BattleView.ts`/`Background.ts`（各含 .meta，共 6 文件）+ 从 main.scene 摘除 GameManager 组件引用（**21→20 objects**，GameRoot 只剩 UITransform + TowerManager）。question 确认删除边界 = **方案 A「只删 Cocos 旧入口」**，否掉方案 B「连 preview 与旧 core/data 一起彻底删」 | 用户「完全删除老的,保留新的玩法就好」；enabled 守卫修复（8b3e5ae）推送后用户仍报「build 成微信小游戏后两个 UI 重叠 + 摇杆拖不住」，查明**本机根本没有新构建**（唯一微信包 wechatgame-001 是 2026-12-02 纯放置版旧包，index.js 只含 GameManager、无 TowerManager/无守卫），用户「另一份克隆/另一台机器」构建很可能没 pull 8b3e5ae；物理删除根除双入口隐患，不再依赖布尔回滚 |
| 2026-12-04 | **方案 A 保留边界**：`core/battle\|collection\|growth\|save\|types`、`data/bears\|enemies\|stages\|story.json`、`preview/`（冻结）、`tests/core.test.ts`（32 测试）、`npm run build`（esbuild preview/main.ts）与 `npm run dev` 全部保留 | 依赖扫描（dist/dep-scan.mjs + old-scan.mjs）证实 preview/main.ts 与 core.test.ts 仍 import 这些旧 core/data；TowerManager 不引用 battle/collection/growth/save/types 与 Background/BattleView；旧 core 仍被 Cocos 编译进包但**无入口引用 → 永不执行 → 不重叠**。方案 B 会破坏冻结的 preview 与 32 测试，收益低 |
| 2026-12-04 | **check:cocos 第 1/3/6/11 组改写（只增不减，全部改写非删弱）**：第 1 组 gmComp 块 → LEGACY_TYPES（两压缩 uuid 硬编码）+ LEGACY_FILES 三文件及 meta **必须不存在** + scene 不得再现旧 uuid + managerComps.length===1 + GameRoot 尺寸改由 tmComp.node 取 + **新增** rootNode._components.length===2；第 3 组 GameManager SPRITES 正则 → import export-sprites.mjs 的 SPRITES **对象**（Object.keys）+ 删旧 4 JSON wanted 改**新增反向断言**「assets 代码不得加载 bears/enemies/stages/story」+ **新增**「全 assets/scripts 只有 TowerManager 可调 setDesignResolutionSize」；第 6 组删重复 SPRITES import；第 11 组循环改 [['TowerManager',tm]] + **新增全局**「addComponent(AudioMgr) 站点恰好 1」+ 保留 TowerManager 守卫断言（防御性） | 旧入口物理删除后原「present/enabled/同节点」断言失去对象，必须改写扫描目标而非删弱；反向断言（旧文件/旧 JSON/旧 uuid 不得存在）比原正向断言更强 |
| 2026-12-04 | **删除轮验证门全绿**：**128 测试** / typecheck 干净 / check:cocos ALL PASSED（11 组，**139 metas、52 paths、assets 1649KB、code 132KB**，较删除前 142/55/1709KB/192KB 减 3 metas/3 paths/60KB code）/ build **60.8kb 未变** | 只删 assets/scripts 三组件 + scene 手术 + gate 改写，未动 root core/data → 无需 sync:cocos；preview 冻结未动 → build 60.8kb 不变；core.test.ts 32 测试不依赖被删文件 → 128 不变；60 PNG/13 目录/音频 1493KB 不变。**重叠/摇杆是否修复仍需用户那份克隆 pull 最新 commit 后重新构建 + DevTools/真机确认** |
| 2026-12-05 | **固定摇杆轮：摇杆交互改「固定左下 + 按住拖拽连续走」**（标准虚拟摇杆常驻左下角，不再随指尖浮现）。question 否掉「长按阈值后才走」与「长按可重新定位」 | 用户「1.摇杆不能拖拽,单机就会切换位置, 2.摇杆可以固定出生位置 长按才能移动位置.」；旧动态摇杆左半屏指尖浮现 + node 级 TOUCH_START/全局 MOVE 混合，拖拽时手指拖出 mapView 边界/传播被吞致「拖不住、单击跳位」，固定常驻 + 全局 input 最稳健 |
| 2026-12-05 | **点按移动去掉，只用摇杆 + 方向键**：删 TowerManager `doTap`/`dirOf` 与 `Pos` import、MoveInput `onTap`/`cellAt`/`clickedThisFrame`/`TAP_MAX`/`JOY_HALF_X`；撞怪预览只保留「移动进入」路径，点怪预览/点相邻格走移除 | question 确认「去掉，只用摇杆 + 方向键」；固定摇杆已覆盖移动，点按是旧动态摇杆右半屏的配套，去点按消除「单击就切换位置」的误触来源 |
| 2026-12-05 | **MoveInput 整文件重写（203 行）绕开旧传播链**：全局 `input.on` 四触摸事件（含 TOUCH_START）+ 显式命中检测（距固定中心 > `JOY_TOUCH_R=96` 不触发）+ 单触摸 ID 跟踪（`EventTouch.getID()`）；固定中心由 mapView contentSize 算 `joyCX=-w/2+JOY_MARGIN(130)`/`joyCY=-h/2+130`（1232×616 → **-486,-178**），base 192×192 常驻、仅 playing 显示、松手 `releaseJoy` 复位 knob **无淡出 tween**；`applyJoy`/`update` 死区 12/夹半径 56/主轴方向/换向立即 onDir/0.18s 重复被挡 repeatPaused 逻辑不变 | 旧动态摇杆根因静态阅读未唯一确诊（疑 node 级 TOUCH_START 传播/joyBase active 时序/吞触摸，或 doMove false 致 repeatPaused），用户本就要改设计 → 改最稳健方案绕开而非修补旧链；全局 input + ID 跟踪彻底避开节点传播与多指泄漏 |
| 2026-12-05 | **check:cocos 第 9 组 7 处改写（只增不减）+ cc.d.ts 补 `EventTouch.getID()`**：`:417` 反向断言 `!/onTap\|cellAt\|clickedThisFrame\|TAP_MAX\|JOY_HALF_X/` + `!/private doTap/`；`:414` tap-enemy→bump-enemy；`:460` 组标题 dynamic→fixed joystick；`:479` `joyCX&&joyCY&&JOY_MARGIN&&!JOY_HALF_X`；`:481` `joyBase.active=v&&joyTouchId&&getID()&&input.on(TOUCH_START`；`:483` message fixed joystick+keys；`:492` `/左下角固定摇杆按住拖动连走/`。保留 buildJoystick/TOUCH_MOVE/JOY_INTERVAL/setJoyOpacity/setActive/update/repeatPaused/onDir boolean/parseSave 夹取/透明度预设 | 点按删除后原 tap 断言失去对象，改写为反向断言（点按路径零残留）比原正向更强；固定中心/全局 input/单 ID/help 文案钉进门禁防回退；新 cc API getID 必须补桩否则 check:cocos 第二段 tsc FAIL |
| 2026-12-05 | **固定摇杆轮验证门全绿**：**128 测试** / typecheck 干净 / check:cocos **ALL CHECKS PASSED**（11 组，含桩 typecheck 无 TS 错误）/ build **60.8kb 未变** | 只动 assets/scripts 两文件（MoveInput 重写 + TowerManager 删 doTap/改 init/文案）+ gate + cc.d.ts 桩，未动 root core/data → 无需 sync:cocos；无新建组件 → 无需 assets:cocos；preview 冻结未动。**固定摇杆能否按住拖拽连走 + 左下位置/透明度手感仍需用户克隆 pull 后重新构建 + DevTools/真机确认**；常量 JOY_MARGIN 130/JOY_TOUCH_R 96/JOY_R 56/JOY_DEAD 12/JOY_INTERVAL 0.18/透明度 0.6 均初值待微调 |
| 2026-12-05 | **动态摇杆轮：摇杆改回「默认隐藏 + 左半屏指尖浮现 + 拖拽连走 + 松手即藏」**，透明度 question 锁定「**保留菜单可调，默认 90%**」（否掉「固定 90%、移除菜单透明度项」） | 用户「cocos 中还有个问题:摇杆非常挡视野,解决方案:可以隐藏摇杆,当按住屏幕左边自动生成一个透明度 90% 的摇杆然后可以拖拽,手松掉后摇杆自动消失」；4.15 固定常驻左下虽解决拖拽，但 base 192×192 常驻遮挡地图视野，浮现式只在操作瞬间出现、松手即消失，视野零常驻占用 |
| 2026-12-05 | **保留 4.15 的全局 input + 单触摸 ID 根因修复，不回退旧 F 轮 node 级混合**：`input.on` KEY_DOWN + TOUCH_START/MOVE/END/CANCEL、`joyTouchId` + `EventTouch.getID()` 跟踪、onDestroy 全 off 原样保留；只把「固定中心 + 命中半径」换成「左半屏阈值 + 指尖定位」 | 旧动态摇杆「拖不住、单击跳位」的根因是 node 级 TOUCH_START 传播/吞触摸 + 多指泄漏，与「浮现 vs 固定」无关；回退旧链会重新引入已修好的 bug，浮现式必须建立在全局 input 之上 |
| 2026-12-05 | **左半屏判定用 `local.x < 0`（mv-local），不用 JOY_HALF_X**；`joyBase.setPosition(local)` 把中心对在指尖（`Ui.mkNode` anchor 默认 0.5）；TOUCH_MOVE 向量 = `local - joyBase.position`；`releaseJoy` 新增 `joyBase.active=false`（**松手即藏，无淡出 tween**）；`setActive(v)` 把 playing 门控与可见性解耦；浮现即 `applyJoy(0,0)` → **按下本身不移动，必须拖过死区才走**；删 JOY_TOUCH_R/JOY_MARGIN/joyCX/joyCY，base 160×160（r70）+ knob 56×56（r26） | mapView 1232 宽居中于 1280 设计宽 → mv-local x<0 等价设计坐标 x<640（屏幕中线），且 gate :417 反向断言禁 JOY_HALF_X 一词；mv 固定不滚动（滚动在 world.setPosition），joyBase 是 mv 末子节点故渲染在地图之上；无淡出符合用户「手松掉后摇杆自动消失」 |
| 2026-12-05 | **透明度默认 0.6→0.9 属 core 改动**：`core/tower-save.ts` defaultSave + parseSave 回退两处改 0.9（夹取 0.1..1 不变，**不升存档版本**）→ 必须 sync:cocos（copied=1）+ gate :495 断言改 0.9 + `tests/tower.test.ts` 3 处断言改 0.9（:626/:670/:672；:671 的 0→0.1 不动） | 用户要 90% 透明度；默认值在 core 而非视图，改它触发 sync/gate/tests 三处连带，首轮跑测试因漏改断言 2 failed，改完 128 全绿；不升版本因缺字段回退默认即可，旧档读到的 0.6 仍合法 |
| 2026-12-05 | **check:cocos 第 9 组 6 改 1 增（只增不减）**：`:460` 组标题 fixed→**dynamic joystick**；`:479` → `joyBase.setPosition && active=true && active=false && !/joyCX\|joyCY\|JOY_MARGIN/`（默认隐藏/指尖浮现/松手藏/无固定中心）；**紧随新增** `/local\.x >= 0/`（只左半屏浮现，右半屏忽略）；`:481` → `!this.active\|\|this.held && joyTouchId && getID() && input.on(TOUCH_START`；`:483` message→dynamic joystick+keys；`:492` → `/按住左半屏浮现摇杆拖动连走/`；`:495` parseSave 默认 **0.9**。保留 :417 点按零残留反向断言 + buildJoystick/TOUCH_MOVE/JOY_INTERVAL/setJoyOpacity/setActive/update/repeatPaused/onDir boolean/透明度预设 | 固定中心断言失去对象，改写为「浮现/隐藏/左半屏」正向 + 「无固定中心」反向，比原断言更强；新增右半屏忽略断言防回退；透明度默认值钉进门禁 |
| 2026-12-05 | **微信构建仍旧 = 管线问题（本机实测确诊）**：`build/` 只有 `wechatgame-001`（12-02 纯放置旧包）、`temp/builder/log` 最新只有 12-02 日志、`library/` mtime 12-04 17:35 早于 f5deb51（12-05 10:30）、profiles appid 仍占位符 `wx6ac3f5090a6b99c5` → **本机根本没有新微信构建**。干净重建步骤：用户那份克隆 `git pull` 到最新 commit → Cocos 删 `build/wechatgame` + 清 `library/`、`temp/` 缓存强制重导入 → 构建面板填**真实 AppID** → 重新构建 → DevTools 打开**新目录 `build/wechatgame`**（非 -001）→ `npm run audit:build` → grep 产物 `assets/main/index.js` 含 `joyTouchId`/`local.x` 确认非旧脚本 | 用户「我用 cocos 试了已经生效,但是 Build 成微信小游戏版本却还是老样子,摇杆不固定」；Cocos 预览走实时编译脚本（所以固定摇杆生效），微信构建产物用旧脚本（那份克隆没 pull f5deb51 / 构建缓存未刷新 / DevTools 打开了旧目录）；**此管线问题不解决，动态摇杆改动同样不会在微信生效**，与代码无关 |
| 2026-12-05 | **动态摇杆轮验证门全绿**：sync:cocos copied=**1**（tower-save.ts，unchanged=25）/ **128 测试**（修 3 处断言后复绿）/ typecheck 干净 / check:cocos **ALL CHECKS PASSED**（11 组，含桩 typecheck）/ build **60.8kb 未变**（assets **1647KB** = audio 1493 + sprites 4 + tiles 3 + bg 1 + data 16 + **code 130**） | 动了 core（tower-save 默认值）→ 必须 sync:cocos；无新建组件 → 无需 assets:cocos；cc.d.ts 无需再补（getID 上一轮已补）；preview 冻结未动。**有意偏离**：弹窗打开时左半屏仍会浮现摇杆盖在弹窗上（doMove 被 modalActive 门控故不移动，与旧 F 轮一致，本轮未处理可后续 refine）；动态浮现/拖拽/松手消失 + 透明度 0.9 手感仍需用户克隆 pull 后干净重建 + DevTools/真机确认，常量 JOY_R 56/JOY_DEAD 12/JOY_INTERVAL 0.18/左半屏阈值=屏幕中线 均初值待微调 |
| 2026-12-05 | **胶囊安全区轮：红圈「••• ◉」确诊为微信原生胶囊按钮（非摇杆）**，它盖住顶黑边 row1「跳」「≡」与 row2 同伴头像致点不到；摇杆「透明度不够」实为实心填充圆盘显得不透（非 UIOpacity 数值问题） | 用户截图红圈 +「这里严重挡住了 没办法操作,摇杆透明度不够」；微信胶囊固定占屏幕右上角，SHOW_ALL 换算到 bar 局部约 x≥440、y -20..+42，原右簇（≡604/跳556/同伴570）正落在胶囊区 |
| 2026-12-05 | **胶囊让位 = 右簇左移留静态安全区**：新增 `const CAPSULE_SAFE_X = 440`，menuBtn/skipBtn/companionRow 改 `CAPSULE_SAFE_X-30/-78/-80`（410/362/360），goalLb w280@370→w190@140、cardLb@330→@120，row1/row2 右缘 ≤430 空出胶囊区。question 否掉「动态读 wx.getMenuButtonBoundingClientRect」与「跳/≡ 改地图浮层」 | 静态预留简单稳定、无 wx API 耦合与平台分支；440 已按小屏机型（胶囊换算更宽）估算留余量；右簇用 CAPSULE_SAFE_X-offset 表达式定位使未来编辑自动保持安全区，gate 钉住 |
| 2026-12-05 | **摇杆改空心细描边环（参考图风格）**：base lineWidth 3→2、**删 fill** 只描边 `T.textHi`；knob lineWidth 3→2、描边 `T.textHi` + 微填充 `new Color(textHi.r,g,b,40)`；默认透明度保持 0.9。question 否掉「降默认 0.5」与「保持实心只降透明度」 | 用户「可以设计成 [参考图] 这种样子」= 细白外环 + 细环微填充 knob；实心圆盘（base fill bgCard + knob fill woodBtn）是「挡视野/不透」根因，改空心描边后即使 0.9 不透明度也只见细环；新增 Color import（cc.d.ts 桩已有 r/g/b/a 构造无需补） |
| 2026-12-05 | **gate 第 9 组 +4 条 + 坐标断言改写（只增不减）**：新增 CAPSULE_SAFE_X=440 与三 offset、goalLb w190@140、base 无实心（`\bg\.fill\(\)` 反向 + `g.circle(0,0,70);g.stroke()`）、knob `new Color(...,40)` 微填充 + lineWidth 2；:464 cardLb/companionRow 与 :495 menuBtn/skipBtn 改新坐标/CAPSULE_SAFE_X 表达式 | 胶囊安全区与空心描边属长期约束须进门禁防回退；反向断言「base 不得 fill」比原正向更强；`\b` 词界防 `g.fill` 误匹配 `kg.fill` |
| 2026-12-05 | **胶囊安全区轮验证门全绿**：**128 测试** / typecheck 干净 / check:cocos **ALL CHECKS PASSED**（11 组，新增 4 条断言全 ok）/ build **60.8kb 未变** | 纯视图（TowerManager 坐标 + MoveInput 描边）+ gate，core/data 未动 → 无需 sync:cocos；无新建组件 → 无需 assets:cocos；Color 桩已有 → cc.d.ts 无需补；preview 冻结未动。**跳/≡/同伴可点 + 空心摇杆观感仍需用户另一台电脑 pull + 干净重建 + DevTools/真机确认** |
