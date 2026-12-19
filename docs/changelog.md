# 演进记录

> 按时间顺序追加的**过程记录**，保留当时的判断与实测数据。只追加，不改写旧条目；
> 同一处后来又被改过的，由后面的条目覆盖前者，**当前状态以 README 的速查表与
> [`design.md`](design.md) 为准**。
>
> 读早期条目时注意文中的覆盖关系：21:30 段的「导航簇 ≥1280 才显示」已被 23:05 段
> 改成**按可用空间**（博客 ≥760 / 详情页 ≥640）；22:00 段的「选中滑块实心 `--primary` + 白字」
> 已被 22:30 段换成 `--accent-fill` 磨砂青石；14:30 段的标签行顺序
> （标签 → `+N` → 数据 → 时间）已被 15:05 段改成**时间 → 数据 → 标签 → `+N`**；
> 2026-12-13 21:20 段的「设置里加跟随浏览器深浅主题」已被同日 21:38 段换成
> **三态主题钮**（那个开关连同面板里的那行都已删除）；此后第三态的标识改了六轮 ——
> 21:38 角标圆点 → 22:04 整颗换 A → 22:20 图标缩小 + A 占角 → 22:32 图标挖缺口嵌 A →
> 23:12 A 只在切进跟随时闪一次（试完即否，未落库）→ 23:52 跟随两态换成「环 + A」 →
> 12-18 22:00 把单钮拆成四格直选（试完即否，已回退）→ 22:52 A 改实心、环收细到 r=8.9 →
> 23:05 A 收进一次性过渡动画：稳定态只剩日 / 月，进自动闪一次环 + A →
> 23:15 标签图标出深浅两版，跟着网站主题切换 →
> 12-19 15:35 筛选面板加栏目身份与热度分层、平板抽屉限宽、取消分面内搜索 →
> 15:45 两列标签拉开列间距，用呼吸代替竖线 →
> 16:55 已选 chip 移到分面标题右侧，面板高度不再随选中跳动 →
> **17:20 标签列间加 1px 小竖线、宽抽屉改三列**（当前）。

## 2026-11-29 21:30 导航 / 筛选 / 浮坞统一

- **移动端筛选片改光影**：`<1280` 的 `.list-chip` 从「淡填充 + 1px 整圈描边」改成 `--chip-plate` 体 + 顶部 1px 受光；选中仍是实心 `#0f766e`（随后 22:30 段换成 `--accent-fill`）。栏顶统计不再是「—— 共 5 个 ——」的穿线文字，改成一颗居中 8px 小牌；收尾行也从两条压线改成通栏键 + 折叠箭头。**拥挤感来自 44px 胶囊里 13px 字上下各空 12px**：视觉高度收到 36px（每侧约 6px），再用透明 `::after { inset: -4px 0 }` 把点击区补回 44px，行距 0.4 → 0.55rem、统计行下边距 0.5 → 0.75rem。
- **加载时筛选栏「展开闪一下」**：`.is-tail` 原来由 `list.js` 在页面末尾才打，脚本没跑到时 24 颗标签全量铺开、随后突然收成 12 颗。现在先用 CSS 按断点收尾（12 / 8 / 6，`nth-child(n+13/9/7)`），JS 接手后 `.is-tail` 才是唯一来源；`.expanded` 规则特异性更高，展开不被挡住。拦掉 `list.js` 实测三个断点首帧可见数就是 12 / 8 / 6。
- **宽屏导航里的本页信息**：文章与资源详情页在**当时**的 ≥1280 导航中段各放一簇「标签 + 元信息」速览（文章取 `更新于 · 阅读约 · 字数`，资源取 `大小 · 日期`）。标签只取前三颗 + `+N`，11px、复用只读标签的「体 + 顶受光」；完整版仍在正文头部，当时 `<1280` 直接撤掉、不跟工具组抢宽度（23:05 段已放宽到 760 / 640）。实测 1440 下这簇宽 417.6px，与右组相距 300px+。
- **RSS 只在页脚**：四个页面的导航 RSS 图标全撤，首页 / 博客 / 资源小窝两个列表页 / 文章页 / 详情页各自在页脚放一条 `RSS 订阅` 文字链接。订阅入口是一次性动作，不值得在导航里占一个圆形热区；`<link rel="alternate">` 仍在，阅读器照旧能发现。
- **双格胶囊**：坞开关和主题钮原本都是 32px 圆形 + 同样的边框，并排像两个同义按钮。运行时把两者装进 `.nav-tools` 一条薄底胶囊（体 + 顶受光 + 中间 1px 压痕），两格各有独立 hit area；`#themeToggle` 的 id 不变，内联 click / `keys.ts` 都不用改。
- **坞内按钮与返回入口**：`.fab-dock-btn` 从「透明底 + 相邻分隔线」改成每颗自带 `--chip-veil` 薄芯 + 顶受光，hover 加深。资源详情页正文顶部的「← 返回资源列表」收进坞（新增 `back` 线稿箭头），任何滚动位置都能回列表；正文不再重复放同一个入口。
- **品牌字体**：`cmixed` / `BLOG` / `NOOK` 统一到同一条等宽字体栈，栏目入口字重 500 → 600、字距 0.06 → 0.04em；当前页仍只靠颜色与下划线，宽度不随所在页浮动。新增 `nav-meta-rss.test.ts` 钉住以上结构。

## 2026-11-29 22:00 手机展开态、排序、浮坞与弹窗标签

- **手机展开态重排**：`applyLimit()` 现在把「其他 N 个 / 收起」按钮移到所有标签之后 —— 原来它夹在前 6 颗和长尾之间，展开后一条 44px 通栏大块把整片劈成两截。按钮缩成一颗 36px 小键（`--chip-plate` + 顶受光），展开区限高 `52vh` 且只在本区滚动，不再把首屏撑满。
- **排序改光影重点**：`.list-sort` 去整圈描边改 `--chip-veil` 体 + 顶受光；选中滑块去描边改实心 `--primary` + 白字 + 顶受光（22:30 段换成 `--accent-fill` + `--accent-ink`），与筛选胶囊选中态同一画法。**手机压回一行**：标语 `min-width:0` + 省略号，排序容器去掉 `margin-left:auto`，按钮内边距 0.85→0.42rem、字号 0.78→0.72rem，并把「创建时间 / 更新时间」的「时间」包进 `.sort-time` 在 ≤640 隐藏。实测 390px 下标语 178.5px、排序 113.1px，同一基线、文档无横向溢出。
- **浮坞不再是糖葫芦**：容器圆角 999→16px、按钮 42→38px 且圆角 10px，静止时透明（玻璃仍由整条托盘给一次），只有 hover / 当前页才浮出浅键；当前页另加一道顶受光。8 颗按钮整条宽 289.9px。
- **关于 / 更新日志统一**：标题栏 `.meta-chip` 从「淡芯 + 描边」改成薄芯 + 顶受光，选中为实心青 + 白字 + 顶光（22:30 段换成 `--accent-fill` + `--accent-ink`）；季度胶囊、`.changelog-type`（分类重点）同样改实心；`.changelog-hash` 从中性描边块改中性薄芯 + 顶受光，与分类标签形成主次。新增测试覆盖这几处。

## 2026-11-29 22:30 强调色从「塑料糖片」改成磨砂青石

- **新增实心强调 token**：两套主题都定义 `--accent-solid` / `--accent-top` / `--accent-sheen` / `--accent-ink` / `--accent-fill`。原来「平涂 `--primary` + 32% 白顶光 + 纯白字」在截图里像一块发亮的糖；现在改成 180° 轻微渐变（顶只提一档）+ 12%（暗）/16%（浅）受光 + 米白字，选中仍然显眼但不再廉价。暗色底从 `#0f766e` 压到 `#11665f`（白字 6.8:1），浅色保持原深度只收顶光。
- **覆盖面**：筛选胶囊选中态、排序选中滑块、标题栏 `.meta-chip.active`、季度胶囊、`.changelog-type` 全部改用 `--accent-fill`；`.changelog-hash` 与未选中 `.meta-chip` 用薄芯 + 顶受光，形成主次。首页细线 / 光标 / 小圆点仍用 `--primary`，它们不是「块」。
- **浮坞分区**：删掉每两颗之间的 1px 线，只在最后一颗跨页按钮后面画一条两端淡出的压痕（`fab.ts` 打 `.fab-dock-page-end`，详情页把标记挪到返回按钮上）。现在整条坞只有「跨页 | 本页动作」一道缝，当前页高亮只剩一块，不再八格等亮。

## 2026-11-29 22:45 资源详情页去重与动作入坞

- **宽屏不重复**：导航中段的 `.nav-meta` 现在带「分类 + 前三颗标签 + 大小日期」（`nook/build.ts` 把分类作为首颗 `nav-meta-category`），因此**当时** ≥1280 正文头部的 `.nook-detail-meta` 整行撤掉；<1280 导航簇隐藏，正文那行仍是唯一来源（23:05 段两者一起改成 ≥640）。实测 1440 下导航簇宽 301px、正文无重复行。
- **动作按钮搬进坞**：`fab.ts` 直接把 `.nook-detail-actions a[href]` 这颗原链接改 class 后 `appendChild` 进坞，`href` / `target` / `download` 原样保留，图标按 `download` 属性选 `package` 或 `website`；标签气泡给全名。原容器在搬之前先存引用再删 —— 先 `appendChild` 再取 `parentElement` 会拿到坞本身，空壳反而留在正文（踩过一次）。正文里不再有第二个「访问网站」入口。
- **吸收博客头部设计**：顺序改成「标题 → 导语 → byline → 正文」；导语用博客同款 3px accent 竖线 + 正文色（不再是一条底边线）；byline 左标签、右元信息、`--read-rule` 收口，数字 tabular-nums。正文去掉自己的 `border-top`，避免出现两道线。详情页的下载按钮颜色同步 `--accent-fill` / `--accent-ink` / `--accent-sheen`。

## 2026-11-29 23:05 导航簇按可用空间显示

- **不再一刀切 ≥1280**：强制显示后实测博客文章页到 760px 仍有 15.4px 双侧间距、资源详情页到 640px 仍有 13.7px，原来的阈值白白浪费了导航中段。改成页面各自一个门槛：`.blog-nav .nav-meta` 在 ≤759px 撤掉，`.nook-detail-nav .nav-meta` 在 ≤639px 撤掉（博客右组还带缩进 / 目录 / 行宽三颗工具，所以门槛更高）。
- **去重阈值跟随**：资源详情正文的 `.nook-detail-meta` 改在 ≥640px 隐藏，与导航簇刚好互补 —— 任一时只看得见一处，639px 以下由正文承载。逐点实测 1280 / 1024 / 800 / 760 / 759 / 700 / 640 / 639 / 390：导航高恒 58px、无横向溢出、显示时两侧间距始终为正。

## 2026-11-30 12:45 浅色受光收敛与剩余按钮统一

- **浅色不再用高浓度纯白做受光**：`--chip-plate-sheen` 0.78 → 0.66、`--btn-sheen` 0.9 → 0.68（hover 0.95 → 0.80）、`--chip-veil-sheen` 0.60 → 0.52、`--skill-sheen` 0.85 → 0.66（hover 0.95 → 0.80），并统一带一点青调（`rgba(246,255,252,…)`）。浅底本来就亮，0.78 / 0.9 的白压在 30–49px 的小控件上是一条「白胶带」；收敛后技能胶囊的顶光 vs 体从 1.36 落到 1.15，仍在材质区间，深色不动。新增 `lit-surfaces.test.ts` 钉住「静止 ≤ 0.66 / hover ≤ 0.80 且带青」。
- **坞单独一档受光**：新增 `--dock-sheen`（浅 0.58 / 暗 0.09）与 `--dock-key-sheen`（浅 0.42 / 暗 0.07）。原先坞沿用 0.85 / 0.60，在 49px 托盘与 38px 浅键上最显白 —— 这是「浅色下载按钮上面直接是白色」的直接来源。同时 `.fab-dock-btn:hover` 从 5% 的 `--chip-veil` 提到 `--chip-veil-hover`（浅 13%），否则浅色坞上几乎读不出 hover。
- **剩余按钮统一为「体 + 顶受光」**：导航分段容器 `.nav-links`、站点速览 `.site-stats`、查看全部 `.section-more`、合作方向 `.contact-chip`、复制 / 打开 `.contact-action`、渠道图标底座 `.contact-row-icon`、hero 状态徽标 `.status-bar`、更新日志「展开更多」`.changelog-more`、移动抽屉的 52px 方块、独立使用的 `.dock-toggle` / `.theme-toggle` —— 全部撤掉 `1px solid var(--chip-border)`（或 `--border`），改薄芯 + 顶受光，hover 只加深填充、不再换描边色。导航分段的滑块也补了一道顶受光。
- 验证：`pnpm check`、`pnpm build`、253 项测试全绿；1440 / 390 实测无横向溢出，浅色下逐点复核导航、统计、查看全部、联系卡、状态条、坞与移动抽屉。

## 2026-11-30 13:45 色板统一并文档化

- **两处遗留收口**：删掉零引用的 `--alert` / `--warning`；浅色面板受光（`--mica-panel-rim/top/edge/sheen/spec/edge-b`、`--mica-light-top`、`--chrome-sheen`、`--accent-sheen`）从纯白换成同族带青白（只换色相、不动 alpha），暗色的 `--mica-panel-sheen` 也从纯白改青白。现在纯白只剩 `--mica-wash-2`（刻意中性的洗色）与实心块上的 `--accent-ink`。
- **新增 [`docs/colors.md`](colors.md)**：83 个颜色 token × 两套主题，分 10 组给出色号与用途；由 `scripts/build-color-docs.ts` 从 `style.css` 读取生成，新增 token 未归组会直接抛错。`color-docs.test.ts` 做三方比对（文档 / CSS / 404 暗色子集），并断言浅色受光不再出现纯白。
- **新增命令** `pnpm run color-docs`（`vp run color-docs` 同效）。
- **组件区最后一处游离纯白**：选中筛选胶囊的计数原写 `rgba(255,255,255,0.9)`，改为 `--accent-ink`（与标签同一支墨，层次交给 0.66rem 等宽字号）。`color-docs.test.ts` 增加一条断言：组件区不允许出现 `color: #fff` / `color: rgba(255,255,255,…)`，压在实心块上一律用 `--accent-ink`。
- 验证：`pnpm check`、`pnpm build`、260 项测试全绿。


## 2026-11-30 卡片收成一套结构，标签行重排

- **五类卡片 → 一套**：新增 `src/lib/card.ts`（`renderCard()`），主页项目 / 博客 / 资源的三处渲染入口全部改调它；`data-kind` + `data-surface` 成为唯一的差异化开关，五个旧类名与两个列表页内联样式里的卡片规则一并删除。
- **右上角角标唯一**：`cardAttribute()` 增加 `category` 档与 `fromTag` 标记 —— 资源卡只出分类图标（语言 / 平台那枚撤掉），博客借首标签时把那条从标签行摘掉。
- **标签行重排**：标签 → `+N` → 数据块（阅读时长 / 体积）→ 时间块；时间显示 `YYMM` 并用实心 accent，资源卡链接型不画体积块。
- **标签等宽 + 撤量化**：`.card-tag` 一族统一 `--font-mono`；删除 `src/lib/chip-width.ts`，CSS 里两处 `min-width: calc(var(--chip-cols) * 1em)` 与构建期的 `--chip-cols` 内联样式全部清除。
- **`clampTags()` 重写收尾逻辑**：`+N` 的宽度在第一次测量时就预留，固定尾巴先扣宽；一颗标签都放不下时让数据块退场再量一次（标签优先于度量）—— 250px 的资源卡此前会因为「先按没有 +N 的宽度算」而一颗标签都放不下。
- **`blog/data.json` 补 `readTime`**：首页预览卡与列表页卡是同一个渲染器，缺这个字段会让同一篇文章的两种卡片少一块。
- **资源列表卡的「下载 / 访问」按钮撤掉**：标签行现在收口于「标签 → 数据 → 时间」，塞一颗按钮会把这条规律打断；详情页正文与浮坞里都有常驻入口。
- **`data-tags` 补上完整标签表**：标签行会收起 + 摘掉角标借走的那颗，列表页的标签筛选与搜索改读这个属性，避免「按 C++ 筛选漏掉 C++ 卡」。
- 测试：删掉 `card-head-unify.test.ts` / `card-rhythm.test.ts`，新增 `card-system.test.ts`（30 条）钉住结构唯一、角标规则、尾部顺序、YYMM、等宽、撤量化与 `data-tags`；273 项全绿。

## 2026-11-30 15:05 时间戳移到行首，页脚重做并给浮坞让路

- **时间块从行尾挪到行首**（`时间 → 数据 → 标签 → +N`）。原因是它唯一的价值在纵向对齐：卡片左缘对齐、
  标签行右端不定长，时间放在行尾时同月的卡都显示 `2611` 却飘在不同横坐标上，读不成一列；
  移到最左后一屏卡片的时间戳落在同一条竖线上。数据块（阅读时长 / 体积）跟着前置 —— 两者都是度量而非内容。
  `.card-tag--time` / `--data` 补 `flex: 0 0 auto`，防止 nowrap 行里被压缩；`clampTags()` 只认「是不是内容标签」，
  DOM 顺序变了不用改收缩逻辑（宽度是先量后算的）。
- **页脚重做**：撤掉 1px 通栏 `border-top`，换成两端 18% 处淡出的 `::before` hairline（与坞接缝同一招）；
  版权左、入口右，`.footer-line` 宽度对的是 section 的**内容框**（896 / 1056 / 1216 三档），1440 下左缘
  与「联系」卡片的 192px 完全重合；版权走等宽字 + `tabular-nums`；首尾的点分隔删除（`.footer-dot` 顺势改名
  `.dot-sep` —— 它本来就只在速览条与联系卡里用）。五个页面的页脚结构统一为「版权 + 入口组」。
- **浮坞不再压住页脚**：坞是 `position: fixed`，滚到页底必然与页脚重叠，旧页脚只有 `padding: 2rem`，
  `RSS 订阅` 正好落在坞下面。新增 `--dock-h: 49px` / `--dock-gap: 1.75rem` 两个 token，
  页脚 `padding-bottom: calc(var(--dock-h) + var(--dock-gap) + 1.4rem)`；窄屏在 dock 的两段媒体查询里
  覆盖成 `1rem` / `42px`。实测 1440 与 390、五个页面滚到最底：页脚底边始终高于坞顶 15–22px。
- 新增 `src/__tests__/footer.test.ts`（9 条）钉住留白公式与 token、渐变分隔、三处对齐断点、五页结构一致；
  `card-system.test.ts` 的顺序断言改为「时间 → 数据 → +N 且时间在第一颗标签之前」。282 项全绿。

## 2026-11-30 15:40 资源卡的日期块兼作下载 / 访问入口

- **把撤掉的「下载 / 访问」按钮挂回日期块**：列表卡曾经有这颗按钮，卡片统一时撤掉（塞在标签行里会打断
  「时间 → 数据 → 标签」的收口），入口只剩详情页与浮坞。现在点日期直接取文件 / 开新窗，卡片别处仍是进详情页。
- **不能嵌 `<a>`**：卡片根就是链接，所以动作块是 `role="link"` + `tabindex="0"` 的 span，
  由新增的 `src/client/card-action.ts`（编进 `ui.js`）接管点击：`preventDefault` 挡掉卡片导航、
  `stopPropagation` 挡掉浮窗 / 预览开关；下载走临时 `<a download>`，网站型走 `window.open(…, 'noopener')`；
  Enter 与 Space 都响应（Space 不拦会滚页）。脚本失效时退回「进详情页」，不产生死链。
- **预览模式要放行**：`card-preview.ts` 在捕获阶段 `stopImmediatePropagation`，若不排除 `[data-card-action]`，
  手机上开了卡片预览就再也点不动日期块。实测预览模式下点日期仍触发下载、点卡片别处仍弹预览。
- 按下位只反转渐变方向 + 下沉 1px，不换色相、不加图标 —— 时间戳是一列，靠等宽对齐。
- 帮助面板补一条附注（`.keys-help-note`）：日期标签就是动作入口。
- 测试：`card-system.test.ts` 增 9 条（标记合法 / 键盘可达 / 只挂时间块 / 构建侧 url→新窗、file→下载 /
  帮助附注）；`card-preview.test.ts` 的守卫断言同步。291 项全绿。

## 2026-11-30 16:05 页脚收紧与日期分段

- **页脚「空太多」**：左右分置之后它已经是状态条，不该留两处大呼吸。`main > section:last-child`
  的下内边距 4rem → 2.25rem（页面最后一段下面是页脚）、页脚上内边距 2.25rem → 1.15rem，
  「最后一张卡 → 页脚文字」从 100px 压到 54px；底部余量 1.4rem → 1rem（77px 坞占位不动）。
  实测三段：36 / 18 / 16px，坞顶余量 16（桌面）与 17px（390）。
- **日期「四个数字有点模糊」**：拆成 `26·11`。年 0.72 不透明度、月 600 字重、中点 0.5 ——
  四个数字连排在 12px 下会被读成一个四位数。分隔符从 `/` 换成中点：等宽斜线通高、墨量比数字重，
  一眼先看到斜杠。三段不加 margin，日期块仍在各卡片上等宽（48px）。
- 测试：`card-system.test.ts` 增「日期分三段」与 `cardDateParts`；`footer.test.ts` 更新留白断言
  并新增 `main > section:last-child` 一条。293 项全绿。

## 2026-11-30 16:40 文档校准

- **速查表**：标题从「2026-11-29 统一后的当前规则」改成「当前规则（速查，截至 2026-11-30）」，
  并补一行**页脚**（状态条、1.15rem 上内边距、下内边距 = 坞高 + 间隙 + 1rem、渐变压痕而非 `border-top`）。
- **卡片正文**：版式小节改名为「一套版式规格」并指向新的「卡片：一套结构，三种枚举」；浮窗元信息从
  「小窝是分类 · 大小 · 日期」改成 `popoverMeta()` 的真实输出（阅读约 / 体积 · 更新于）；预览模式放行的
  从「小窝下载按钮」改成 `[data-card-action]` 日期动作块；列表页小节的卡片内部顺序也按现状重写。
- **工程约定**：源文件从「十二个」改「十三个」（补 `card-action`），`ui.js` 分组同步；撤掉「筛选计数
  仍写死 `rgba(255,255,255,.9)`」的旧结论 —— 它已改 `--accent-ink`，纯白只剩 `--mica-wash-2`；
  补「卡片只有 `renderCard()` 一个入口」「卡内动作必须 `data-card-action`」两条。
- 项目结构补 `card-action.ts`、`lib/card.ts`、`build-color-docs` / `build-brand-icons` / `build-spring` /
  `quarter-summary` / `check-markdown`，`docs/` 标明 `compose/plans` 与 `compose/reports`；
  `AGENTS.md` 常用命令补 `pnpm color-docs`，约定补卡片入口与卡内动作两条。
- 校验：`vp check`、293 项测试全绿；`pnpm color-docs` 重生成与现有 `docs/colors.md` 无差异。

## 2026-11-30 17:05 页脚不再为坞预留，关掉整页过卷

- **页脚底部空一条**：宽屏下坞固定在正中、版权与入口分居两端，横向本来就让开；
  继续预留坞的占位只会在页脚下空出一条 93px 的带。`footer` 的 `padding-bottom`
  改回 1.15rem；≤768 两侧收窄后才保留让位公式（≤480 居中堆叠，不留位会被坞直接盖住）。
- **短页面页脚贴底**：列表页内容不足一屏时，页脚停在内容末尾、下面露出 body 底色
  （资源列表 1440px 空 231px）。`body` 改纵向 flex、页脚 `margin-top: auto` 吃掉剩余空间；
  不用 `main { flex: 1 }`，因为五个模板里只有主页和 404 有 `<main>`。
- **隐藏浮窗不再撑高页面**：卡片浮窗收起时由 `visibility: hidden` 改为 `display: none`
  （`allow-discrete` 保留淡入淡出），绝对定位盒子不再算进可滚动溢出 —— 资源列表少 61px、
  博客列表少 36px；代价是悬停 / 聚焦时要下一帧补量位置与 `data-scrollable`。
- **全站核对并写成规范**：五种页面 × 1440 / 1280 / 1024 / 769 / 768 / 480 / 390 / 320
  共 40 组实测：页脚底边全部贴住视口底、无一被坞遮住；≥769 时不预留，769px 最紧仍留约 8px，
  边界定在 768 / 769；窄屏两档的让位余量统一为 1rem。规则写进「页脚」一节（表格 + 代码 +
  新增按钮时先重测 769px 的提醒）。
- **坞收起时窄屏也让位收回**：`fab.ts` 的 `applyDock()` 同步 `<html data-dock-hidden>`，
  CSS 把 `padding-bottom` 收到 1.15rem；坞重新打开时属性移除，让位恢复。
- **导航被触摸板拖动**：页顶用两个手指继续往下拖时，Chromium / Safari 的弹性过卷会把整页
  连同 sticky 导航一起下沉，导航头顶露出画布色的缝。文档级加 `overscroll-behavior-y: none`，
  只保留站内 `main` / `footer` 的 6px 边界回弹。
- 测试：`footer.test.ts` 改「宽屏不预留」+「≤768 按 token 让位」+「短页面贴底」+
  「坞收起收回留白」；`card-popover.test.ts` 增「收起时 display:none」；
  `nav-drawer.test.ts` 增一条过卷断言。

## 2026-11-30 17:30 第二强调：暖色（下载 / 复制 / 资源分类）

- **新增第二强调暖色**：`--warm-*` 8 个 token × 两套主题。深色深棕做体（`#6f4a24` / `#7d5529`）、
  亮琥珀做字（`#e0b06c`，面板 7.45:1）；浅色赭石做体（`#8a5512` / `#9c621a`）、深赭做字
  （`#7a4e14`，面板 6.69:1）；实心压米黄（`#fff6e8` / `#fff9ef`，对实心 / 顶部 ≥ 4.8:1）。
- **只用三处**：文件型资源的时间块（兼下载）换暖色实心，网站型仍青绿；资源分类角标与详情
  分类标签走暖色；联系卡「复制」走暖色，「打开」不变。详情页下载坞键 `[download]` 暖色。
  导航当前页、筛选选中、焦点环、非下载时间块保持青绿 —— 暖 = 取走，青 = 去访问。
- 色板从 83 → 91 个 token、10 → 11 组；`pnpm color-docs` 重生成；`warm-accent.test.ts` 钉住
  使用边界与对比度（暖字 vs 底色 / 面板、米黄字 vs 实心 / 顶部 ≥ 4.5）。
- 文档：README 速查表新增「第二强调（暖）」一行；`docs/design.md` 新增同名一节；
  `docs/standards.md` 的视觉标准补一条。

## 2026-11-30 18:10 文章阅读页暖纸面

- **纸面**：`body.reading .blog-article::before` 向外扩一圈，深色 `--read-paper #241b16`、
  浅色 `#f6ecd8`，带暖 rim、左上光池与抬升投影；正文列宽不变（64 / 80 字不缩）。
- **纸内暖墨**：`--read-ink` / `--read-ink-dim` / `--read-muted` 换成暖色（暗 14.1 / 10.0 / 6.2:1，
  浅 13.0 / 7.3 / 5.1:1）；纸内代码（含 hljs 底色）、表头、斑马行、引用线、分隔线全部换暖；
  链接仍是 `--primary-text`，纸外的导航 / 目录 / 坞 / 页脚仍是青绿。
- 色板 91 → 98 个 token、11 → 12 组；`read-paper.test.ts` 钉住 token、对比度与作用范围。
- 文档：README 速查表新增「文章阅读页」；`design.md` 阅读一节改写；`standards.md` 补作用范围。

## 2026-11-30 18:40 联系卡三颗动作统一

- **复制 / 打开（GitHub、Gitee）统一成同一枚 30px 胶囊**：13px 内联图标 + 独立文字节点、
  同一层静息薄芯 + 顶受光。复制静息只给暖字 / 暖图标，hover 与「已复制」才上暖底；
  打开仍中性、hover 青绿 —— 三颗不再一颗实心、两颗透明。
- **图标**：新增 `copy`（两张叠纸）与 `external`（箭头出角）到 `src/lib/icons.ts`；
  按钮补 `aria-label`（复制邮箱 / 打开 GitHub、Gitee（新窗口））。
- **复制成功只改 `.contact-action-text`**：避免 `textContent` 把 svg 一起抹掉。
- 测试：`contact-card.test.ts` 增图标 / 文字节点 / aria-label / 统一尺寸与静息薄芯断言。

## 2026-11-30 19:10 按钮统一为光暗对比

- 新增「按钮：光暗对比，不靠颜色边框」到 `docs/design.md`：层级由体实度 + 字亮 + 尺寸决定，
  hover 只加深体；颜色边框只留给输入框、焦点环与代码语言角标。
- **收口按钮**：`.fab-btn`（导航图标钮）从「与导航同色的 chrome + 1px 边框」改为
  `--mica-raised` + 顶部受光；`.site-modal-close`、`.list-filters-close`、`.list-chip`
  基础样式同样撤掉 1px 边框，改「体 + 顶受光」，hover / active 只换填充与受光。
- 测试：新增 `button-material.test.ts`，钉住按钮族无彩色边框、每颗有顶受光、hover 不加边框；
  例外只留输入框、代码语言角标与排序键的透明占位。
- 文档：README 速查表、`docs/standards.md` 视觉标准、`AGENTS.md` 约束同步。

## 2026-11-30 20:00 阅读页改成森林木质，修对齐与色板突兀

- **卡片颜色统一**：文内标签从青绿贴纸改为木片（`--chip-plate: var(--warm-dim)` +
  羊皮纸字 `--read-ink-dim`）；目录从青绿玻璃改为木搁板（`--read-raised` + 暖受光），
  与纸面同族；目录当前项与文内链接仍青绿指路。
- **顶边对齐**：纸面伪元素顶部不再外扩（inset top 0），上方呼吸改由文章 `padding-top`
  提供，纸面顶边 = 目录顶边；768 / 480 两档同步。
- **去突兀**：纸面撤掉 1px 边框与抬升硬影，只留色相 + 顶部受光 / 左上光池，圆角收到 14px。
- 测试：`read-paper.test.ts` 增柔和边缘、顶边对齐、木片标签、木搁板目录断言。
- 文档：design 阅读一节、standards、AGENTS、README 速查表同步为「森林木质 scope」。

## 2026-11-30 19:00 颜色架构：色板 → 角色 → 组件

- **问题**：站点已经有 98 个颜色 token，但它们是「颜料」不是「用途」—— 组件直接写
  `var(--text-dim)` / `var(--primary)` / `var(--border)`，同一用途在不同组件可能挑到不同色号；
  404 手抄 30 多个 token、`cursor.ts` 里留了两套 RGB 常量、两个模板各有一处内联色，
  这三处旁路不跟色板走，「改一处全变」只对引用同一 token 的地方成立。
- **三层**：色板（色号）→ 角色（`--ink-1/2/3`、`--ink-accent`、`--ink-warm`、`--line`、
  `--surface-*`、`--wash-*`、`--stamp-*`、`--badge-*`、`--scrim*`，共 33 个）→ 组件。
  角色只写一次、值指向色板，主题切换靠 `var()` 惰性求值自动跟随；域与动作只覆盖角色。
  组件区 269 处直读色板全部改读角色，`body` 的底色也从 `--bg` 改 `--surface-page`。
- **暖色收窄为「取走」**：原先资源卡按 `data-kind='nook'` 整体暖化，每张卡「分类角标 +
  下载日期块」两枚暖色，页内出现「暖、暖、青、青」四段。现在角标与详情页分类标签回中性
  （分类是属性，区分靠图标），只有 `.card-tag--action[data-download='1']` 覆盖 `--stamp-*`：
  **一张卡最多一枚暖色，且它一定是可以点的那一枚**。
- **旁路收口**：新增 `scripts/inline-tokens.ts`，构建期把 `:root` 的暗色 token 与四条
  时段柔光注入 `public/404.html`（只留 `:root` + 占位标记，不再手抄）；`cursor.ts` 改读
  `--fx-*` 六个 token，并在 `data-theme` 变化时失效缓存；`post.html` 的目录遮罩改
  `var(--scrim)`，`detail.html` 只剩打印样式的固定浅灰（已注释说明）。
- **守卫**：新增 `color-architecture.test.ts`（6 条）—— 组件区不许有裸色值（mask / 阴影 /
  图片压字渐变 / 打印除外）、不许直接引用纯色板、角色值必须来自色板、组件引用的角色必须
  已定义、指针颜色必须读 token、模板与 404 不许手写颜色。`color-docs.test.ts` 的 404 一组
  改成「占位 + 注入结果与 `:root` 一致」。
- 色板新增 `--photo-ink`、`--page-scrim`、`--page-wash`、`--fx-*` 六条，`docs/colors.md`
  从 98 个 token / 12 组变成 107 个 / 13 组。
- 校验：`vp check`（86 文件格式 / 74 文件 lint+类型）、326 项测试、`pnpm run build` 全绿；
  五页 × 深浅两主题截图复核：资源页暖色只出现在文件型下载卡上，网站型与博客卡全青。

## 2026-11-30 19:20 玻璃阅读页 / 404 文案 / 资源双栏

- **阅读页不再是一张暖色纸**：`body.reading` 从「深棕 / 米黄木质书桌」改成半透明玻璃
  （`--glass-fill` 暗 `rgba(10,22,20,.72)` / 浅 `rgba(242,248,249,.62)`），
  顶部 1px 受光 + `.blog-article::after` 用 mask 挖出的 2px 渐变环（上下亮、中段淡出）
  + 向外 20px 柔光；无 border、无硬影。**不加常驻 `backdrop-filter`**：面板面积是项目卡的
  4–6 倍，背后漂移层一直在动，长文滚动每帧重栅格化太贵。
  域只覆盖角色（`--ink-*` / `--line` / `--surface-code` / `--wash-page`），不再改色板；
  文内标签 / 引用线 / 代码底回到站点青绿语义。目录改同形制玻璃。
- **404 面板与文案**：面板改用同一套 `--surface-glass` 玻璃 + 柔光边框，按钮统一
  「体 + 顶受光」；文案从「目标不存在，信号丢失 / 返回基地 / SYSTEM: PAGE_NOT_FOUND |
  STATUS: LOST_SIGNAL」改成「这条路径没有被点亮 / 回到主页 / CMIXED / 404 · 未找到该页面」。
  `scripts/inline-tokens.ts` 现在注入**色板 + 角色层两个 `:root` 块**（只取前两个，
  后面的都在 `@media` 里，注入会把窄屏覆盖当成默认值）。
- **资源小窝改固定双栏**：5 个资源用 250px 的 auto-fit 会排成 4 列、每张卡被压成小方块；
  改成 `repeat(2, minmax(0, 1fr))`，≤720px 退一栏。`narrow-overflow.test.ts` 同步断言
  0 软下界与断点，`style.css` 里两处 250px 旧注释一并改掉。
- 色板 107 → 109 token（删 `--read-paper-rim/sheen`，加 `--glass-fill/rim/sheen/glow`）。
  测试：`read-paper.test.ts` 整组重写为玻璃面板断言，`color-docs` / `narrow-overflow` 同步；
  `vp check`、325 项测试、`pnpm run build` 全绿。五页 × 深浅两主题截图复核。

### 19:25 收尾：阅读页目录撤掉等亮硬边（复核补修）

- 五页 × 深浅两主题截图复核时发现：浅色文章页左侧目录仍有一圈灰色硬线。根因不只是 `body.reading .blog-toc` 的 `0 0 0 1px var(--rim-glass)`，还有 `blog/template/post.html` 内联基础规则里没被覆盖的 `border: 1px solid var(--border)`。
- 修法：阅读态把 1px 环换成 `0 0 16px -4px var(--glow-glass)` 柔光，并用 `border-color: transparent` 抵消模板的整圈边框（保留 1px 占位，避免行宽跳动）。分层改由玻璃底 + 顶受光 + 柔光承担，与正文渐变边框同一套光影语言。
- `read-paper.test.ts` 增加三条断言（柔光存在 / 等亮环消失 / border 透明）；`docs/design.md` 的「目录是托盘」段补上「阅读态已覆盖」的标注，玻璃面板段写清当前边框规则。`vp check` 86 格式 / 74 lint+类型、325 项测试、`pnpm run build` 全绿，深浅两主题截图复核通过。

## 2026-11-30 19:45 资源页回四列 / 详情页复用阅读面板 / 收敛光晕

- **资源主页回到一行四卡**：`repeat(auto-fit, minmax(min(100%, 250px), 1fr))`，1120 内容宽下列表区 1056 → 4 × 252。删掉上一轮加的固定双栏与 720 断点（auto-fit 自己退列）。
- **根因不是列数而是容器宽度**：`.nook-page` / `.nook-detail` 都是 body 纵向 flex 的子项，`margin: 0 auto` 让它们不再 stretch，宽度退化成内容宽（1440 下分别只有 974 / 441），`--list-max` 与 `max-width` 分档形同虚设。补 `width: 100%` 后列表区 1056（4 列）、详情页 1000（既有分档）。
- **资源详情页复用博客阅读面板**：body 加 `reading`，`.nook-detail` 给 `position: relative` + `isolation`，玻璃与过渡边框由 `body.reading :is(.blog-article, .nook-detail)` 统一给；正文 / 标题 / 链接 / 代码面读 `--ink-*`、`--ink-accent`、`--surface-code`，字号与间距仍由模板决定。
- **收敛「边缘发光 / 灯带」**：删掉 `0 0 20px 0 var(--glow-glass)` 外发光；渐变环从 2px 收到 1px，并去掉 0–6% / 94–100% 的等亮平直区间，改成 0% → 42% 透明 → 58% → 100% 的平滑过渡；落地投影从 `0 28px 72px -36px` 收到 `0 24px 64px -48px`。
- **面板压暗**：`--glass-fill` 暗 0.72 → 0.66 / 浅 0.62 → 0.52，`--glass-sheen` 0.12 → 0.06 / 0.55 → 0.32（浅色顶部那层白是「背景发亮」的主因），`--glass-rim` 0.30 → 0.20 / 0.26 → 0.18，`--glass-glow` 0.18 → 0.12 / 0.14 → 0.09。
- 测试：`read-paper.test.ts` 改为断言选择器组、`--panel-inset`、1px 平滑环、无外发光、详情页复用；`narrow-overflow.test.ts` 回到 250px 软下界。`vp check` 86/74、326 项测试、build 全绿。

## 2026-11-30 20:10 第二强调换冷蓝 / 资源详情快捷键 / 详情页让出导航 / 阅读面板去边

- **第二强调从暖橙换成冷蓝**：橙色是青绿的互补色，一小块下载实心块也像警示贴；冷蓝与主色同属冷色系，靠低彩度 + 一档明度差区分「取走」。深色 `--cool-text #9ec5e8` / `--cool-solid #2d4d68`，浅色 `--cool-text #2d567a` / `--cool-solid #3f6b8e`；token 前缀 `--warm-*` → `--cool-*`，角色 `--ink-warm` / `--wash-warm*` → `--ink-cool` / `--wash-cool*`。下载日期块、复制邮箱、详情页下载坞键改用冷蓝；分类角标 / 标签保持中性，网站型、选中、导航仍青绿。
- **资源详情页加键盘快捷键**：`keys.ts` 在 `fab.ts` 把动作搬进坞之后绑定同一颗 `<a>` —— 网站型 `O` 打开，文件型 `D` 下载；同时写 `aria-keyshortcuts`，帮助面板按实际动作列出。不复制 URL，`href` / `target` / `download` 仍只有一份。
- **详情页玻璃面板让出导航**：`.nook-detail` 整盒就是面板，模板只给 `margin: 0 auto`，玻璃顶边会贴在 sticky 导航底边（实测 top 58 = nav bottom）。`body.reading .nook-detail` 补 `margin: 3rem auto`（≤768 2rem、≤480 1.5rem），与博客 `.blog-article-layout` 的 3rem 对齐，实测 1440 / 1024 / 768 / 390 顶边分别 106 / 106 / 90 / 80.5px。
- **阅读面板只剩明度**：正文 `--glass-fill` 压暗（暗 `rgba(8,16,15,.78)`、浅 `rgba(226,238,239,.62)`），目录新增更浅一档 `--glass-fill-toc`（暗 `rgba(30,44,50,.64)`、浅 `rgba(248,252,253,.72)`）；`::after` 的 1px 渐变环与所有外发光删除，`box-shadow` 清空，只保留顶部受光向下 140px 淡出。目录 `border-color: transparent` 保留占位，避免行宽跳动。
- **测试与文档**：`warm-accent.test.ts` 更名 `cool-accent.test.ts` 并改用冷蓝 token；`read-paper.test.ts` 改为「目录比正文浅」的实测合成亮度、无 `::after`、无 `box-shadow`、详情页 3rem 间距；`keys-help.test.ts` 增加 O / D 绑定断言。`docs/colors.md` 重新生成（110 token），`docs/design.md` / `README.md` / `AGENTS.md` / `docs/standards.md` 同步。`vp check`、328 项测试、`npm run build` 全绿。

## 2026-11-30 20:50 日期统一青绿 / 联系卡光影 / 阅读玻璃更透 / 更新日志哑光小牌

- **日期块只留一个色相**：卡片时间块不再按「下载 / 网站」分冷蓝与青绿 —— 日期是一列要竖着读的时间轴，一半蓝一半青会把它切成两段。现在纯信息（博客卡）用新增角色 `--stamp-soft-*`（淡青芯 + accent 字），兼动作（资源卡，点它下载 / 访问）才升到 `--stamp-fill` 实心青；下载型与网站型同一支，动作与否交给实心、指针和 hover。`.card-tag--action[data-download='1']` 的冷蓝覆盖块整体删除，冷蓝只留在复制与详情页下载坞键。
- **联系渠道卡改光影**：`.contact-row` 的 1px `--mica-chip-border` 撤掉，改 `--mica-chip` 薄青芯 + 顶部 1px 受光 + `--mica-elev-1`；hover 抬到 `--mica-elev-2`、面上提一档并上移 1px（`prefers-reduced-motion` 不动），不再换 `border-color`。三张并排不再读成一排硬框。
- **阅读玻璃更透**：正文 / 目录两档各降一次不透明度 —— 暗 `0.78 / 0.64 → 0.64 / 0.56`，浅 `0.62 / 0.72 → 0.46 / 0.64`，并删掉顶部那层多余的径向光池。原来的浓度叠在底色上像一层「脏玻璃」，降下来之后底色的绿和漂移光才透上来；正文仍比目录深一档，层级不变。
- **列表栏顶与收尾行统一成键**：`共 N 篇 · X 个标签` 两档都收成 30px、8px 圆角的统计小牌（`--chip-plate` + 顶受光，`tabular-nums`），撤掉桌面那两条压线；「其他 N 个」同样从通栏细线改成一颗薄芯键（桌面 30px、手机 36px），上下各给一栏一个起收。筛选胶囊本身不动。
- **更新日志的小牌换哑光高光**：标题栏季度按钮 `.meta-chip`、季度标题胶囊 `.changelog-quarter-chip`、行尾分类 `.changelog-type`、行首 hash `.changelog-hash` 统一改用新增 `--sheen-matte`（暗 `rgba(210,245,235,.06)` / 浅 `rgba(198,236,228,.22)`）。这些牌子只有十几像素高，原来 0.52 / 0.24 的带青白顶边在浅色下读成一条镜面亮边，就是「塑料感」的来源；哑光档只像纸面被灯照到。分类从实心青收回 `--wash-accent` 淡青芯（几十行每条都压实心，整份日志会变成一排发亮的塑料签），实心留给真正被选中的季度。
- **hash 编号改中性冷灰**：`.changelog-hash` 的底从青绿 `--chip-plate` 换成新增 `--hash-chip`（暗 `rgba(150,185,182,.08)` / 浅 `rgba(74,104,102,.07)`），与右侧青绿分类拉开；hover 只提字色，顺手删掉 `border-color` 这类无边框下的空转声明。
- **校验**：新增 `--matte-sheen` / `--hash-chip` 两个色板 token 与 `--sheen-matte` / `--hash-body` 两个角色，`docs/colors.md` 重新生成（112 token）；`card-system` / `cool-accent` / `changelog-layout` / `nav-meta-rss` / `list-filters` / `contact-card` / `read-paper` 同步断言。`vp check`、328 项测试、`npm run build` 全绿，五页 × 深浅两主题截图复核。

## 2026-11-30 21:10 日期更清楚 / 删除第二强调 / 筛选栏改行 / 资源详情相关资源 / 置顶卡强调

- **日期块提高辨识度**：年份原先 `opacity: 0.72`、月份 600，扫一列卡时「26」容易退成背景。现在年与月同为 `font-weight: 600`、字号从 12px 提到 `--chip-font`（13px，与标签同档），只让中点退到 0.55 —— 跨卡片的 `26·11` 仍是一条竖线，但年月都能直接读出来。
- **删除第二强调（冷蓝）**：色板里的 `--cool-*`、角色层的 `--ink-cool` / `--wash-cool*`、复制按钮与下载坞键的冷蓝覆盖全部删除；全站只剩青绿一套强调，动作交给图标（`copy` / `external` / `package` / `website`）、`aria-label`、`O` / `D` 与 hover。色板从 112 降到 104 token，`cool-accent.test.ts` 换成 `accent-only.test.ts`，钉住「没有 `--cool-*` 残留」。
- **筛选栏从胶囊堆改成一列行**：≥1280 托盘里的标签改成整行（左标签右计数、30px 行高、2px 行距），hover 只给淡青底，选中是淡青底 + 左侧 2px 青条，不再每颗套 999px 胶囊。行高与点击区不变，反而更宽（整行 100%）；≤1279 横排区仍保留胶囊。
- **展开键不再挪位**：`filter-panel.ts` 的 DOM 顺序改成「可见标签 → 展开/收起键 → 长尾」。键停在可见区收口处，展开时长尾从它**下面**长出来，收起时不用再找按钮；触屏 44px / 桌面 30px 热区不变。
- **资源详情加左侧「相关资源」**：≥1180 把详情页改成和博客阅读页同构的两栏，左侧 200px 托盘复用博客目录的 `--surface-glass-toc` 玻璃 + sticky，条目是「图标 + 资源名 + 分类 · 体积 / 链接」；当前页排最前并带青条与 `aria-current="page"`，其余按同分类优先、更新时间倒序，底部一条「全部资源 →」。<1180 整块收起，详情保持原单栏。
- **置顶卡强调恢复**：卡片收成唯一渲染器后 `renderCard()` 一直只输出 `class="card"`，`.card.is-pinned` 从未命中。现在按 `model.pinned` 补回 `is-pinned`：顶部 4px accent 色带常亮 0.72（普通卡静止 0.34）、整卡一圈 `--line-accent` 青缘、外侧 `0 0 26px -14px var(--glow-accent)` 淡辉光；hover 仍只改 rim / 抬升，不跳尺寸。
- **校验**：`accent-only.test.ts` 取代冷蓝测试，`card-system` / `card-head` / `contact-card` / `list-filters` / `nav-meta-rss` / `read-paper` / `nook-related` 同步；`pnpm color-docs` 重新生成（104 token），README / design / standards / AGENTS 同步。`vp check`、332 项测试、`npm run build` 全绿，博客列表（折叠 / 展开）、资源列表、资源详情深浅、首页置顶卡截图复核。

## 2026-11-30 21:30 博客文章导航的本页信息：全量标签 / 可伸缩 / 悬停预览

- **宽度不再写死**：`.nav-meta` 从「前三颗标签 + 余数」改成**全量输出**，容器 `flex: 0 1 auto` + `max-width: min(52vw, 760px)`，随导航左右两组之间的剩余宽度自由伸缩；显式去掉 `post.tags.slice(0, 3)` / `r.tags.slice(0, 3)`。
- **放不下时裁标签、不裁时间**：`.nav-meta-tags` 负责 `overflow: hidden` + 右侧 18px 渐隐，`.nav-meta-info`（更新于 / 阅读约 / 字数）`flex: 0 0 auto` 始终显示。整个 `.nav-meta` 带 `title`（完整标签 + 元信息），鼠标悬停可直接预览；`aria-label="本页信息"` 保留。
- **深色半透明底盘**：新增 `--nav-meta-bg`（暗 `rgba(2,8,8,.34)` / 浅 `rgba(8,28,26,.16)`）与角色 `--surface-nav-meta`，这一簇不再散在导航玻璃上，而是从一条更深的透明薄板上浮出来；板内仍用只读标签的「体 + 顶受光」。
- **正文不删**：博客文章头部那行标签 + 元信息**始终保留**（权威来源），导航这份只服务滚动途中；手机 ≤767 收起导航簇，正文仍在。资源详情维持 ≥640 导航 / <640 正文的互补，中间不漏一段。
- 测试：`nav-meta-rss.test.ts` 增加「不再 slice 前三颗 / 容器 flex + overflow + mask / `title` 占位 / 767 断点」断言；`color-docs` 重新生成（105 token）。`vp check`、332 项测试、`npm run build` 全绿；1440 / 1000 / 820 / 760 与深浅两主题截图复核。

## 2026-11-30 21:50 筛选不再改版式 / 导航本页信息改成搜索框同档胶囊

- **筛选只藏卡片，不改页面宽度**：根因是 `body` 为纵向 flex 时，带 `margin: 0 auto` 的页面容器会退化成 shrink-to-fit —— 博客筛到只剩「联系人」1 张卡时，`.blog-page` 从 1392 缩到 1014、列表区从 1056 缩到 678、卡片从 518 缩到 329；资源详情也会随正文长短变化（LDTools 1002 / Can I Use 1166）。现在 `.blog-page`、`.blog-article-layout`、`.nook-detail-layout` 都显式 `width: 100%`，宽度只由视口与 max-width 决定。
- **资源网格保留空轨道**：`.nook-grid` 从 `auto-fit` 改成 `auto-fill`。auto-fit 在筛到 1 个分类时会把空轨道折掉，剩下那张卡被 `1fr` 拉成整行宽；auto-fill 保留空轨道，卡片的 252×189 与 x 位置不变。首页资源预览不参与筛选，仍用 auto-fit，避免大屏多出空列。
- **导航本页信息与搜索框同档**：`.nav-meta` 改成 34px 高、999px 胶囊、左右 `clamp(.7rem, 1vw, .95rem)` 内边距 —— 之前 0.2rem 内边距让标签几乎贴着暗底边缘。标签 0.72rem、元信息 0.75rem，34px 高度下上下留白约 6px；暗底仍是 `--surface-nav-meta`（暗 0.34 / 浅 0.16），深色更暗、浅色用一档深青薄纱。
- 测试：`list-filters.test.ts` 增加页容器 `width:100%` / 资源网格 auto-fill 断言，`narrow-overflow.test.ts` 同步 auto-fill，`nav-meta-rss.test.ts` 钉住 34px / 999px / 内边距与字号。`vp check`、333 项测试、`npm run build` 全绿；1440 / 1000 / 820 / 768 与深浅两主题截图复核。

## 2026-11-30 22:05 博客文章宽屏不再重复显示正文 meta

- **同一份标签 / 阅读时长出现两次**：导航中段的 `.nav-meta` 输出标签 + 元信息，正文头部 `.blog-article-meta` 又输出一遍，首屏就能看到两行。现在 ≥768 把正文这行 `display: none`，导航那份承担宽屏的「本页信息」；≤767 导航簇收起、正文这行接回，手机端仍只有正文一处。
- 资源详情早已是 ≥640 导航 / <640 正文的互补关系，本次不动。`nav-meta-rss.test.ts` 补了一条 `@media (min-width: 768px) { .blog-article-meta { display: none } }` 断言；`vp check`、333 项测试、`npm run build` 全绿。

## 2026-11-30 22:20 资源卡 O / D 快捷键进帮助；导航标签只在溢出时渐隐

- **资源小窝列表页也能快速取资源**：卡片里的日期动作本来就承载「下载 / 访问」，之前只有详情页绑了 `O` / `D`。现在列表页（以及首页资源预览）对**当前聚焦或鼠标悬停**的资源卡生效：`O` 只开网站、`D` 只下文件，不对就不动作；没有聚焦 / 悬停也保持静默，避免下载没在看的文件。动作仍交给 `card-action.ts`，不在键盘层复制下载 / 新窗口逻辑；每颗动作 span 同步写 `aria-keyshortcuts`。
- **帮助面板**：`O` / `D` 在详情页按本页动作二选一，在资源卡列表页列出「打开聚焦的资源网站 / 下载聚焦的资源文件」，并多一条附注提示先 Tab 聚焦或悬停卡片。附注只在真的绑了这类快捷键的页面出现。
- **导航最后的标签不再永久压暗**：`.nav-meta-tags` 之前写死 `mask-image`，即使 6 颗标签全部放得下，最后 20px 也被渐隐。现在由新增的 `src/client/nav-meta.ts`（编进 `ui.js`）量 `scrollWidth / clientWidth`，只在溢出时挂 `.is-clipped` 再加 mask；窗口缩放、字体加载后重算。1440 下 `clipped: false / mask: none`，1000 / 820 下才渐隐。
- 测试：`keys-help.test.ts` / `nav-meta-rss.test.ts` 增加列表页 O / D、帮助附注与 `is-clipped` 断言。`vp check`、334 项测试、`npm run build` 全绿。

## 2026-11-30 22:35 导航信息溢出时悬停弹出完整浮窗

- **原生 title 不够用**：导航中段只裁标签区，被裁掉的标签只能靠浏览器原生 `title` 提示，延迟长、样式不可控。现在新增 `nav-meta.ts` 的浮窗：只有 `.nav-meta-tags.is-clipped` 时，鼠标悬停整簇才把 DOM 里的全部标签 + 元信息克隆进 `.nav-meta-pop`，贴在导航下缘、水平居中并夹在视口内；实色面与卡片浮窗同源（`--surface-popover` + `--mica-elev-2`），`pointer-events: none`，纯预览不抢指针。
- 模板把原来的 `title="{{navTitle}}"` 换成 `aria-label="本页信息：{{navTitle}}"`：读屏仍拿到完整信息，视觉提示交给浮窗，不再出现原生 title 与自绘浮窗双重弹出。
- 测试：`nav-meta-rss.test.ts` 增加 `aria-label`、`nav-meta-pop`、克隆全部标签与导航下缘定位断言。`vp check`、334 项测试、`npm run build` 全绿。

## 2026-11-30 22:45 导航本页信息在浅色下改回近白底盘

- 浅色模式原先给 `--surface-nav-meta` 用 `rgba(8,28,26,.16)` 的深青薄纱，压在浅色导航上读成一块灰绿暗块，和「浅色 = 面板比底色亮」的层级相反。现在浅色改成 `rgba(246,255,252,.55)` 的近白薄荷玻璃，与搜索框 / 抬升面同族；暗色仍是 `rgba(2,8,8,.34)` 的深底。
- `docs/colors.md` 重新生成，README / design 中的色值说明同步。`vp check`、334 项测试、`npm run build` 全绿；1440 / 1000 浅色与 1440 暗色截图复核。

## 2026-11-30 22:55 导航本页信息底盘收成更透的薄纱

- `--surface-nav-meta` 再降一档：暗 `rgba(2,8,8,.34) → .28`、浅 `rgba(246,255,252,.55) → .42`。保留 34px 胶囊与顶部受光作为分组和悬停热区，但不再读成一块独立色板，更接近导航玻璃本身。
- `docs/colors.md` 重新生成，README / design 的色值说明同步。`vp check`、334 项测试、`npm run build` 全绿；浅色 1440 / 1000 与暗色 1440 截图复核。

## 2026-12-05 21:10 首页两处异步区加骨架，CLS 从 0.22 压到 0.006

- **先量了再动手**：博客预览与资源预览是运行时 `fetch` 的两份 `data.json`（`blog/build.ts` / `nook/build.ts` 在 `vp build` 之后才生成，主页构建时读不到）。没有占位时两个 `grid` 初始高 0，数据到达后撑开 574 / 377px，整页 2831 → 3781。拦截 `data.json` 延迟 2.5s 实测 **CLS 0.2271**（`layout-shift` 单次 0.221，发生在 2720ms），超过 0.1 的「需改进」线。加骨架后同场景 **0.0064**；正常网络本来 0.006，持平。
- **只加两处，不是全站**：`projects.json` / `skills.json` 是 `import` 内联，模块执行即同步渲染；列表页卡片构建期直出、`list.js` 只做筛选排序。这三类加骨架都只是制造假的等待，反而把已就绪的内容先藏一帧。
- **骨架与 `.card` 同构**：同 padding / 圆角 / `--surface-card` / 三层影，内部是标题条 + 三条正文 + 两颗胶囊，高度跟着结构走；`min-height: 178px` 只兜底。实测加载中 566 / 372px，加载后 574 / 377px，差 8 / 5px。
- **延迟 400ms 淡入**：正常网络 `data.json` 在 105ms 发起、7ms 回，骨架立刻可见会闪一帧。实测快网下骨架元素恒为 `opacity: 0`、从未被看到；慢网才出现。`prefers-reduced-motion` 把过渡收到 1ms、保留延迟（减动效不该等于永远看不见）。
- **数量按真实行数**：博客固定 6（代码就是 `slice(0, 6)`）；资源按当前 5 条放 5 张。试过放 8 张 —— 3 列下变 3 行 566px，真实只有 2 行 377px，数据到达时整块往上收 189px，是另一次偏移。
- **失败不清空网格**：两个 `catch` 原来是把网格内容清空（`innerHTML` 置空），会把刚修好的偏移重做一遍；换成一行 `.sk-fail` 说明。
- 新增 `--sk-fill`（暗 `rgba(150,220,205,0.20)` / 浅 `rgba(15,118,110,0.17)`），`build-color-docs.ts` 的 `GROUPS` 加「骨架占位」分组，`docs/colors.md` 已重新生成。首版用 0.13 / 0.10 实测浅色下几乎看不见，逐档提到现在。
- `vp check`、334 项测试全绿；桌面 / 手机 / 减少动效 / 快网 / 慢网五种场景实测，横向溢出均为 0。

## 2026-12-05 21:50 文章页撤掉区块虚拟化，文档高度不再一路长高

- **问题不是渲染速度，是高度估算**。`.blog-section` 原本 `content-visibility: auto` + `contain-intrinsic-size: auto 1000px`（上一版注释里已经写了「占位偏小会让滚动条跳」，800 提到 1000 就是那次修）。但一篇长文的章节实测 7k–80k px，1000px 的占位小了 8–80 倍：文档高度在滚动中从 43264 涨到 158716（2.7 倍），滚到第 4 章时一次跳 +80592px，滚动条跟着跑。滚动全程实测 CLS **0.6555**（首屏只有 0.0007，不滚压根看不出来）。
- **撤掉后**：高度全程恒定 158592px，最长那篇 CLS → **0.3539**，带图那篇 0.1897 → **0.0006**，资源详情 0.0004 不变。TOC 锚点跳转仍准确（点击后目标标题落在 top 90px）。
- **性能没吃亏**：domInteractive 反而更早（143 / 64ms vs 220 / 132ms），RecalcStyle 18 → 23ms，layout 两次互有高低（124 / 96 vs 153 / 71），都在噪声内。6 个章节内部结构简单，虚拟化省下的绘制抵不过它自己的高度重算。
- **踩到一个坑**：第一版把声明从模板里删掉，以为会落回「默认可见」—— 实际是落回**全局 `section { content-visibility: auto; contain-intrinsic-size: auto 500px }`**，章节照样虚拟化，`computed` 仍是 `auto`、`intrinsicComputed` 变成 500px、h0 仍是 43264。必须在内联 `.blog-section` 里显式写 `content-visibility: visible`（同一份 `<style>` 在 `<link>` 之后，特异性同为 0,1,0，才能压住全局 `section`）。
- **剩下 0.354 全部来自目录**：按 `layout-shift` 的 `e.sources` 逐个核对，29 次偏移无一例外是 `.toc-group` / `.toc-item`；快滚（860px/45ms）与常速（500px/300ms）都是 0.654（全篇滚完的累计），与速度无关。但 `.md-body` 的文档内位置恒为 284px —— 动的只有右侧托盘内部，正文那一行不跳。要压这 0.65 得改目录展开方式（全展开 / 脱离文档流），属于交互决策，本轮没动。
- 附带核实：60 张文章配图全部带 `width` / `height`，属性比例与渲染一致（累计偏差 −3124px，是 `max-width: 100%` 的等比缩小），**图片不是偏移源**；首屏 4 张加载、滚动后 51 张全部完成，图片总高前后不变（27066 → 27066）。
- 新增 `src/__tests__/article-virtualization.test.ts` 钉住：`.blog-section` 必须显式 `visible`、不得再出现 `contain-intrinsic-size: auto \d{3,4}px`、全局 `section` 的虚拟化与 `#about` 的 opt-out 不能被顺手删。`vp check`、344 项测试、`npm run build` 全绿。

## 2026-12-05 22:05 CLS 基线、全局 section 撤虚拟化、两道护栏

- **首页藏着一处 240px 的漂移**。`pnpm check:cls`（新脚本）第一次跑就抓出来了：`#contact` 用 `contain-intrinsic-size: auto 600px` 单独保留虚拟化，实测高度差 240px，滚动过去文档就长高 240px、滚动条自己跑。这个差在首屏 CLS（0.0068）里看不出来，只有量「滚动全程文档高度的变化」才现形。
- **全局 `section { content-visibility: auto; auto 500px }` 一并撤掉**。首页 6 个区块里 4 个早已逐个 opt-out、`.hero` 在首屏必然渲染 —— 全局 auto 实际只剩 `#contact` 这一个副作用。各区块的显式 `visible` 保留，作为「有人把 auto 加回来」时的兜底。现在全站只剩一处虚拟化：`.site-modal-body .readme-sec`（README 浮窗，1.2 万像素切 14 节、550px 是短节均值、跳转前有 `.is-measuring` 展开量高）。
- **新增 `scripts/check-cls.ts`（`pnpm check:cls`）**：自带 `node:http` 静态服务 + headless Chromium，逐页滚到底，收集 `layout-shift` 的 `value` / `sources` 与滚动途中的 `scrollHeight`。判定两条：**drift 必须为 0**、**剔除目录后的 CLS ≤ 0.1**。目录（`.toc-*`）的收放是渐进披露的设计行为，稳定贡献 0.35–0.65，算进阈值会让它失去意义 —— 所以单独剔除并打印。
- **新增 `src/__tests__/cls-guard.test.ts`（7 项）**：静态扫 `style.css` 与全部模板内联样式，白名单外的 `content-visibility: auto` 直接失败；auto 必须配 `contain-intrinsic-size`；模板内联一律不许虚拟化；`#about` / `#projects` / `#blog-preview` / `#nook-preview` 必须仍显式 `visible`；`blog/build.ts` 补图片宽高的后处理与 `loading="lazy"` 不许删；dist 存在时抽查每张 `<img>` 都带 width/height。**反向验证过**：把 `.blog-section` 的 auto 加回模板，立刻两条失败。
- **实测（`pnpm check:cls`，1280×900）**：首页 0.0015 / 博客列表 0.0005 / 文章 0.6559（剔除目录 0.0007）/ 文章 0.4547（剔除目录 0.0007）/ 资源 0.0005，**全部页面 drift = 0**。
- `docs/design.md` 新增「CLS 基线」一节（基线表 + 三类诱因 + 两道护栏 + 为什么不全站虚拟化）；README 与 AGENTS 的命令表补上 `check:cls`。`vp check`、351 项测试、`npm run build` 全绿。

## 2026-12-05 22:45 阅读页的间距统一成一条呼吸线，目录吸顶不再上跳 26px

- **问题**：内容离导航下沿的距离被写成了三个数 —— 布局 `padding: 3rem`（48px）、目录 `top: 80px`（吸顶后 22px）、标题 `scroll-margin-top: 90px`（锚点落地 32px）。滚动一开始目录托盘就在导航下面**上跳 26px**，点目录跳转又换一种间距；同时默认态目录顶边 106px + 卡片 `100vh - 100px = 800px`，**下沿被推出视口 6px**（906 > 900）。
- **改法**：新增 `--read-gap`（`style.css: :root`，默认 3rem；≤768 2rem、≤480 1.5rem、≥1920 4rem、≥2560 5rem），五处消费同一个值：布局顶部内边距、`.blog-toc` 的 sticky top、`.nook-related` 的 sticky top、`body.reading .md-body :is(h2,h3,h4,h5)` 的 scroll-margin、`body.reading .nook-detail` 的 margin。吸顶 top 写成 `calc(var(--nav-h) + var(--read-gap))` 后**等于自然位置**，目录粘住的那一刻一点都不动。
- **高度上限跟着改**：`max-height: calc(100dvh - var(--nav-h) - var(--read-gap) - 1.5rem)`（原 `100vh - 100px` 是按 80px 顶边估的），目录下沿回到视口内 24px。
- **实测**：1280×900 / 1440×600 / 1024×768 / 2600×1400 四档，默认 48 / 滚到 600 仍 48 / 滚到 1500 仍 48 / 锚点落地 48；资源详情页侧栏托盘 48/48；390 宽（根字号 15px）下 22.5 与 `scroll-margin` 80.5 对齐；横向溢出全为 0。`pnpm check:cls` 全页 drift 0、非目录 CLS ≤ 0.0007 不变。
- **护栏**：新增 `src/__tests__/reading-rhythm.test.ts`（6 项），钉「三处读同一个 calc」「不许再写死 `top: 80px`」「上限从吸顶后的顶边算」「`--read-gap` 只在 style.css 定义一次且四个断点都有覆盖」「共享的 90px 不许被顺手改掉」。反向验证：把 `top` 改回 80px 立刻挂两条。`read-paper.test.ts` 里固定 `margin: 3rem auto` 的那条同步改成 token。

## 2026-12-09 16:00 第三方依赖全部升到最新：Vite+ 1.9 / Vite 8 / Vitest 5.1 / TS 7 / Mermaid 12 / Puppeteer 26

- **14 个包升到 latest**（`pnpm outdated` 现为空）：`vite-plus` 1.3.0 → **1.9.0**、Vite core（catalog 里的 `vite`）1.3.0 → **8.4.0**、`vitest` 5.0.5 → **5.1.2**、`typescript` 6.0.3 → **7.0.2**、`mermaid` 11.17.2 → **12.4.1**、`@mermaid-js/mermaid-cli` 11.17.0 → **12.2.0**、`puppeteer` 25.10.0 → **26.0.0**，以及 `marked` / `sharp` / `simple-icons` / `markdownlint` / `tsx` / `@types/node` / `@iconify-json/logos` 的补丁版。
- **Vite 8 的一处迁移**：`css.devSourcemap` 已废弃，报 `The css.devSourcemap option is deprecated`，改成 `dev.sourcemap.css: false`；`css.transformer: lightningcss` 与 `build.rolldownOptions` 在 8.x 仍然有效，无需改。
- **新 lint 规则命中两处**：oxlint 1.96 新增 `no-meaningless-void-operator`，正好命中 `void el.offsetWidth` 这种强制回流写法（`src/client/fab.ts` 的内容层回弹、`src/client/theme.ts` 的导航掠光）。改成 `getBoundingClientRect()` —— 读一次几何量同样触发回流，而调用表达式不会被判成无意义表达式，动画重播行为不变。
- **实测与升级前逐项相同**：`vp check` 全绿、**357 项测试**全过、`npm run build` 通过；`check:cls` 的 docH 与 CLS 完全一致（首页 0.0015 / 文章非目录 0.0007 / 全页 drift 0）；产物 `index.js` 38.93 kB（gzip 15.29）、`index.css` 96.79 kB（gzip 19.29）与升级前同值。测试耗时从约 3s 降到 1.16s，构建 234ms，dev 启动 269–309ms。
- **Mermaid 12 重渲染的 4 张图与旧图同量级**（275–380px 宽；缓存里 8 月的旧图为 282–466px），图形完整、深/浅两套主题色正常，AVIF 各 2.6–4.1 kB。
- **TS 7 只用于 `tsc --noEmit`**：`pnpm typecheck` 零输出通过；`vp check` 的类型检查走 oxlint 的 typeAware，与 TS 版本无关。

## 2026-12-09 16:30 图表换成 pele：构建期出内联 SVG，浅深色共用一份

- **整条 `mmdc` 流水线撤掉**。原来每张图要 `execFile` 起一次 `mmdc`（内部再起 Chromium），浅色 / 深色各渲一遍 PNG，`sharp` 转 AVIF 落 `dist/blog/mermaid/`，另有 `blog/mermaid-cache/<hash>.json` 按源码 hash 跳过重渲染。现在换成 `pele@1.13.0` 的 `render()`：零依赖、全同步、**单张 0.5–5ms**，构建日志从「Rendered 4 mermaid diagram(s) as AVIF」变成「Rendered 4 diagram(s) as inline SVG」。
- **为什么是内联 SVG**：pele 的配色全挂在 `--pele-*` 自定义属性上，只有内联才能跟着 `[data-theme]` 换色。原来那套「两张 `<img>` 按主题互相 `display:none`」的代价是**两张都得下载、其中一张永远用不上**；现在一张图一份 DOM，两份配色由变量切换，`post.html` 里那六条 `.mermaid-img-*` 规则整块删除。
- **体积**：4 张图合计 8.8 KB 标注、gzip **1.4 KB**（四张同构，压缩率极高；单张 gzip 819–897 B），对比原来 8 个 AVIF（2.6–4.1 KB / 张，共约 24 KB）。SVG 自带 `viewBox` + `width` / `height`，尺寸在 HTML 里就定死 —— `check:cls` 实测文章页 docH 158716 → 158442，全程 drift 仍为 0、非目录 CLS 仍 0.0007。
- **依赖反而少了一层**：`@mermaid-js/mermaid-cli` + `mermaid` 移除，连带 **173 个传递依赖**（Chromium 下载、puppeteer 的 peer 群）一起消失。**顺带暴露一个隐性依赖**：`blog/build-hljs.ts` 一直 `import 'highlight.js/lib/core'`，而 `highlight.js` 从来不是直接依赖 —— 它是 `mermaid-cli` 的传递依赖，靠 pnpm 提升才解析得到。移除 mermaid 后 `pnpm blog` 立刻报 `Could not resolve "highlight.js/lib/core"`，于是把 `highlight.js@11.12.0` 显式写进 devDependencies（之前升依赖时没暴露，是因为那棵树还在）。
- **配色只在 `post.html` 映射一次**：`--pele-bg` ← `--bg-card`（**不用 `transparent`**：序列图备注框、边标签垫底都直接铺它，透明会透上正文笔画）、`--pele-fg` ← `--text`、`--pele-muted` / `--pele-line` ← `--text-dim`、`--pele-surface` ← `--bg-secondary`、`--pele-border` ← `--text-muted`、`--pele-accent` ← `--accent-solid`。**不设 `--pele-font`**：不写时 pele 沿用容器字体，图里的字与正文同一个字体栈；写死一份反而会让两者分家。
- **两个约束写进 `docs/standards.md`**：① 边标签在 **200px 处硬换行**且不可配置 —— 那篇文章里两条长标签改成 `<<uses-in-interface>><br/>（在接口中使用）`，图宽从 405px 收到 349px，断点也落在语义上；② SVG 内部 id 是全局的，同一页多张图必须带前缀，`renderDiagram()` 传 `idPrefix: dg-<源码 md5 前 10 位>`，否则第二张图的 `defs` / `marker` 会覆盖第一张。
- **失败不吞内容**：捕获 `PeleError` 并打印 `code @行:列 + 说明`，那一段退回 `<pre><code class="language-mermaid">` 源码块，读者看到可读原文而不是空占位。
- **校验**：`vp check` 全绿、**366 项测试**全过（含新增 9 项）、`pnpm build` 通过；`pnpm check:cls` 首页 0.0018 / 博客列表 0 / 文章（非目录）0.0007 / 资源 0.0005，**全部 drift 0**。深浅两主题逐块截图核对：节点填充、描边、箭头、角标在 `#0c1714` 与 `#d0e2db` 两种底上都可读；角标沿用代码块语言角标那一档材质，内容取渲染器报出的图种（`data-type="classDiagram"`）。
- **护栏**：新增 `src/__tests__/diagram-render.test.ts`（9 项），钉住「不许跑回 mmdc / mermaid-cache」「`pele` 必须是直接依赖」「每张图带独立 `idPrefix`」「失败退回源码块」「角标取 `attr(data-type)`」「`mermaid-img` 那套切换规则不许复活」「`--pele-*` 只能指向站点 token、且不写死 `--pele-font`」，以及有 `dist` 时抽查每条内联 SVG 都带 `width`/`height`/`viewBox`、整页 id 无重复。**反向验证过**：把 `--pele-fg` 改成 `#ffffff`、把 `idPrefix` 改成常量，各自立刻挂一条。

## 2026-12-09 18:40 图片流水线重写：构建只查不写，存量 8.1MB → 3.8MB

- **起因是一个空转**：`blog/post` 下 0 个 png、103 个 avif，而 `optimize-images.ts` 还挂在 `pnpm build` 里，每次构建都递归扫一遍目录、什么都不做（0.28s）。更麻烦的是它**只认 png**：源图若是 jpg / webp 就静默跳过，正文引 `.avif` 上线直接 404，构建期没有任何信号。
- **拆成三个模式**：默认（源图 → 同名 `.avif`，增量、比源图旧才重转）、`--check`（只查不写，有漏转就 exit 1）、`--recompress`（存量重编码，省不到 8% 跳过）。`pnpm build` 里换成 `--check`：**构建不再往工作树写文件**（本地跑完 `git status` 不再变脏），漏转仍然在构建时就停，报错文案分「缺少 `.avif`」与「`.avif` 比源图旧」两种，直接告诉人敲哪条命令。新增 `pnpm check:images` 作为手动入口。
- **参数来自实测，不是拍的**。3 张 350–375KB 文字截图，PSNR 以原图为参考：q80/effort4 −56%（42.4dB）、**q75/effort6 −62~65%（41.5–42.4dB）**、q70/effort6 −69%（40.5dB）、q60/effort6 −78%（38.3dB，3x 最近邻放大后字边发软）。取 q75：比 q70 多 5–6% 体积换回约 1dB，720px 显示宽下目视无差异。
- **一个被数据推翻的直觉**：上一轮我建议「把过宽的图缩到 1440 能省 40–60%」，实测 28 张宽 >1440 的图缩到 1440 只省 **272KB（3%）**。存量 8.09MB 之所以大，是因为当初的编码参数（effort 低），不是尺寸。1440 上限保留，但定位改成「防未来丢进 3000px 巨图」，不再宣称省体积。
- **存量迁移**：`--recompress` 跑一次，103 张里 93 张重编码、10 张已达标跳过，**8283KB → 3915KB（−53%）**；均值 80KB → 38KB，最大 375KB → 145KB，>150KB 的图 19 张 → 0 张。再跑一次 103 张全跳过（幂等门槛生效）。抽两张目视对比（书页文字截图、Windows 设置界面截图）在 720px 显示宽下与旧图无差异。
- **尺寸变化不引入 CLS**：`<img>` 的 `width`/`height` 是构建期从 metadata 读的，重建即同步（抽查 2053×1234 → 1440×866 那张，产物里正是 `1440` / `866`）；`pnpm check:cls` 全页 **drift 仍 0**，非目录 CLS 仍 0.0007。
- **边界**：nook 不纳入扫描 —— `nook/build.ts` 只拷 `r.file` 这一张下载文件，正文同目录的图不会进 `dist/`，加进 `ROOTS` 只会制造「已支持」的假象。已写进 `docs/standards.md` 的「图片」条。
- **护栏**：新增 `src/__tests__/image-pipeline.test.ts`（8 项），钉住「`build` 必须走 `--check`」「源图四种扩展名」「`MAX_WIDTH = 1440` + `withoutEnlargement`」「编码参数单一来源（`.avif(` 只出现一次）」「`MIN_GAIN` 幂等门槛」「仓库里不许有未转源图」「正文不许直接引用 png/jpg」「正文引用的 `.avif` 必须存在」。**反向验证过**：把 build 链改回裸调用、丢一个未转的 png 进 `blog/post`，各自立刻挂一条。
- **校验**：`vp check` 全绿、**373 项测试**全过、`pnpm build` 通过（构建链已换成 `--check`，通过说明仓库里没有漏转的源图）。

## 2026-12-09 19:20 浮动大纲：右缘一条短横导轨

- **要的是 gogoga-outline 的那套手感**：静止是一列等长短横（正在读的那节带强调色），指针扫过时按高斯衰减伸长成波峰（10 → 26px，σ = 30px），停住 420ms 把完整大纲在左侧展开，面板打开后导轨变成它的滚动条。它是 Obsidian 插件、没有可复用的 Web 代码，所以只搬行为，不含任何依赖。
- **一份脚本、三个作用域**：`src/client/outline.ts` 编进 `ui.js`，主页读 `<main data-outline>` 的 `section`（名字取 `.section-heading`），两个阅读页读正文容器的 `h2/h3/h4`。导轨 DOM 由脚本造 —— 三个页面各有模板与构建脚本，写进模板等于复制三份。
- **导轨不能是 `<nav>`**。站点把全局导航规则挂在不带类名的 `nav` 上，第一版用 `<nav class="outline-rail">` 实测被拉成 **1440×58** 的第二条导航栏（短横全跑到左边，扫右缘毫无反应），改成 `<div role="navigation">`。
- **不做的两件事**：不做底板（只有短横与浮层吃指针，正文那一条照样能选字），不用玻璃（预览卡与面板压在正文上，`--surface-popover` 实色，与卡片浮窗同一条理由）。容器宽度钉成 `base + extra`，否则波峰一变宽、锚在 `right: 100%` 的浮层就跟着抖。
- **目录托盘打开时不出导轨**：托盘是完整大纲，导轨是它的收起态，同一屏不开两个出口。实测关掉托盘后正文列宽 1232 → 992，导轨落进新让出的 32px 安全带；1024 档 hit 区离正文 2px、无横向溢出。
- **两个闸门**：标题 < 3 或页面 < 1.6 屏都不出。资源详情页因此**现在没有导轨** —— 五篇详情各 2–4 个 `h2`、文档高 900–1199px（1.0–1.3 屏），一屏读完挂导轨只是噪音；内容长起来会自动出现。判据在 `load` 而非 `DOMContentLoaded` 上量，后者字体图片未撑开，同一页能差半屏。
- **落点补了一条规则**：`[data-outline] :is(h2, h3, h4)` 的 `scroll-margin-top` 走 `calc(var(--nav-h) + var(--read-gap))`。实测点第 3 道短横，标题落在 106px = 58 + 48，与目录吸顶、面板顶边同一个数。
- **两处踩坑**：① 导轨被 `display: none`（目录托盘打开）时 `measure()` 量到全 0，关掉托盘后波峰毫无反应 —— 加 `ResizeObserver` 在显隐 / 断点变化后重量；② 停留计时一开始每帧都重置，扫过永远不会开面板 —— 只有位移 > 3px 才重置，且鼠标停住时补一次 arm。
- **护栏**：新增 `src/__tests__/outline-rail.test.ts`（11 项），钉住「导轨不是 `<nav>`」「只进 `ui.js`」「三个模板各带 `data-outline`」「浮层必须实色」「波峰只由 `--grow` 表达」「托盘打开 / ≤1023 / 打印都不出现」「触屏直接返回」「落点读呼吸线」「两个闸门的常量」。**反向验证过**：把导轨改回 `make('nav', …)`、把面板换成 `--surface-glass`，各自立刻挂一条。
- **校验**：`vp check` 全绿、**385 项测试**全过、`pnpm build` 通过；`node` 侧的 DOM 核对（阴影不可见，用几何代替肉眼）：首页 5 格 / 文章 16 格、预览卡 240×61、面板 250×145、Esc 收起后焦点回导轨、390px 整条不出现。

## 2026-12-09 19:35 大纲改成「左托盘 + 右导轨」并存

- **第一版判断偏了**：把导轨当成「目录托盘的收起态」，用 `body.reading.toc-open` 把两者做成互斥 —— 托盘开着就隐藏导轨。实际上两者回答的不是同一个问题：托盘是**可读的大纲**（层级 / 展开箭头 / 可关闭 / 占一列），导轨是**位置指示器**（不占地 / 不提供关闭入口 / 一列短横告诉你读到第几节）。所以改成**左侧托盘默认展开、右侧导轨常驻**，托盘可关、导轨不可关。
- **顺带修掉一个会压字的位置**：第一版在 ≥1280 把 `right` 挪到 14px（想让它别像贴纸）。但正文栏是居中的、右缘到视口右缘的距离随视口变（1024 是 32px、1440 是 76px、2560 是 620px），1280 + 托盘展开时正文右缘在 1248，14px 的短横从 1240 起，**正好压住 8px 正文**。现在钉死 4px，不分断点。
- **七档实测**（1024 / 1180 / 1280 / 1352 / 1440 / 1920 / 2560，托盘全开）：短横左缘到正文文字右缘的间距 3 / 11 / 5 / 13 / 57 / 289 / 601px，全部为正、`scrollWidth` 无横向溢出。超宽屏那个 601px 是「像 minimap 一样贴窗边」的必然代价 —— 要贴着正文走得把 `--toc-w` / `--read-cols` 那套布局常量复制过来，为几十像素多一份同步负担，不值，已写进 `design.md`。
- **闸门保留**：标题 < 3 或页面 < 1.6 屏仍不出导轨（资源详情页当前五篇都是 1.0–1.3 屏，因此不显示）。
- **护栏改写**：`outline-rail.test.ts` 里「托盘打开时不出导轨」那条换成「与托盘并存」——断言 CSS 里**不许**再出现 `body.reading.toc-open … .outline-rail` 的隐藏规则，并且全文件只有两条 `display: none`（≤1023px 与打印），数量固定为 2。
- **校验**：`vp check` 全绿、385 项测试全过、`pnpm build` 通过。


## 2026-12-09 20:05 导航设置、右侧导轨归位与文档漂移

- **导航右组收成「设置 + 主题」**：主页原来的五个本页锚点（关于 / 项目 / 博客 / 资源 / 联系）与移动端汉堡抽屉一起删除。右侧浮动大纲已经回答「读到哪一节」，坞回答「去哪一页 / 回顶回底」，导航再放一排图标是同一件事说第三遍，390px 一行也松了。搜索 / 筛选 / 缩进 / 目录这些本页工具仍在列表页 / 文章页导航里，随后才是设置 + 主题。区块标题前的小图标保留滚动联动，`initSectionSpy` 收成只点亮图标的 `initSectionIcons`，区块坐标只在尺寸变化时量。
- **设置面板**（`.nav-settings`）：设置钮（三条滑杆）打开一块 `role="dialog"` 浮层，三行 `role="switch"` —— 显示导航坞（`dock`）、显示置顶标记（`pins`）、显示坞内页面入口（`dockPages`）。面板挂在 `<body>` 上、fixed 定位到导航下沿之外（导航有 `overflow-x: clip`，放进去会被裁），Esc / 点外部 / 再点设置钮都能收起，`aria-expanded` / `aria-checked` 同步。`dockPages` 关掉时 `.fab-dock-page` 整组 `display: none`，详情页的「返回资源列表」也归入这一组；置顶仍只藏 📌，顶部 accent 色带不受影响。
- **浮动大纲归位**：不再钉在视口右缘 4px（会盖住 10px 的浮层滚动条，1440 下离正文 46px）。`position()` 读正文 / 区块内容框的右缘，把短横放到它外侧 10px：1440 正文右缘 1364、导轨 1374–1400；1920 正文 1612、导轨 1622–1648；2560 正文 1940、导轨 1950–1976。1024 / 1280 只剩 32px 安全带，导轨收成 16px 短横、退到 14px 下限（1024：正文 992、导轨 994–1010、滚动条 1014）。目录托盘开合只改 `body` class，另挂 `MutationObserver(body.class)` 补一次重量。面板滚动条并入弹窗 / 代码块 / 表格那组 `--scrollbar-*`（`scrollbar-width: thin`），不再露出系统灰条。
- **大纲是首次交互才建的**：load 之后等第一次 `scroll` / `pointermove`，最多 1.2s 兜底；不再在 load 后立刻造 30 多个按钮并量一次正文几何。滚动时用缓存的 `itemTops` 与 `scrollY` 比较，不再每帧逐项 `getBoundingClientRect`。配套把文章页 highlight.js 改成空闲帧分片高亮（每帧至少一块、每次约 8ms），Puppeteer 4× CPU 下 `load` 墙钟 **407ms → 264ms**，load 后长任务 **2 条（约 113 + 128ms）→ 1 条（97ms）**；1× 下滚动全程 60fps（p50 16.7ms）。
- **关于本站 / 更新日志改成右侧浮动导轨**：`#siteModalActions` 从标题行横排胶囊改成与页面大纲同源的 `.outline-dashes` + `.outline-panel`，绝对定位在 `<dialog>` 内、右侧 10px、垂直居中；悬停 / 聚焦展开完整目录，默认收起。短横在 DOM 里排在关闭钮之后，`showModal()` 的初始焦点落在关闭钮而不是第一道短横（否则一打开就是展开态）。正文在 `.has-rail` 时右内边距加到 `3.1rem`（实测 49.6px），短横不压字；≤600px 变成标题行下面的横向胶囊条，标签用 `::after { content: attr(aria-label) }` 画在按钮上。
- **关于本站收全部 `##` 节**：`renderAboutHtml()` 不再维护 5 个标题的白名单，`wrapSections()` 把 h1 留给整篇标题、所有 h2 进导轨（当前 13 节）。README 以后加一节会自动出现，不用再改 `ABOUT_NAV`。季度导轨仍列全部季度，未渲染的季度由 `ensureQuarter()` 补齐后再跳。
- **文档漂移**：README / `docs/standards.md` 的 TypeScript 版本从 6 改为实际的 **7**；`public/404.html` 的暗色 token 说明从「手抄」改为构建期 `inline-tokens.ts` 注入；颜色 token 数统一为 **106**（`docs/colors.md` 实际行数，此前 standards 写 83、design 写 105）。
- **校验**：`npx vp check` 全绿；`npx vp test run` **45 个文件 / 382 项**全过；`npm run build` 通过；`pnpm check:cls` 首页 0.0016 / 博客列表 0 / 文章非目录 0.0007 / 资源 0，全部 `drift 0`。新增 `nav-settings.test.ts`（6 项）与 `modal-rail.test.ts`（5 项），删掉已不存在功能的 `nav-segmented.test.ts` / `nav-drawer.test.ts`；`outline-rail.test.ts` 补了位置、滚动缓存、首次交互创建三条。

## 2026-12-09 20:20 弹窗标题栏右对齐与导轨选中态

- **标题栏改成一条线**：`关于本站 / 更新日志` 的标题仍在左，`README 更新于` / `共 624 条提交 · 显示最近 80 条` 这类小字移到关闭钮左侧、右对齐。`.site-modal-heading` 改成 `display:flex; align-items:baseline; gap:1.25rem`，`.site-modal-sub` 用 `margin-left:auto` + `text-overflow:ellipsis`；标题栏内边距略收（0.95rem / 0.8rem），标题字号提到 1.05rem。≤600px 仍是同一行，放不下时省略号收尾，不再把标题挤成两行。
- **大纲选中态去掉「只露一条前缘」**：`.outline-row.is-active` 不再用 `inset 2px 0 0 var(--line-accent)`，改成整行 `--wash-accent` 淡青底 + accent 字 + 哑光顶受光；hover / crest 用更浅的 `--chip-veil-hover`，与选中态区分。弹窗导轨的 `.outline-row.active` 同步同一套。当前短横再长半档（`base + extra × 0.55`）、高 2.5px、加一道 8px 的 `--glow-accent` 辉光 —— 右侧仍然是「在，但不吵」的一列短横。
- **校验**：`npx vp check` 全绿、`npx vp test run` **45 文件 / 384 项**全过、`npm run build` 通过；390px 弹窗标题栏实测标题 / 元信息 / 关闭同处一行，文档无横向溢出。

## 2026-12-09 21:15 季度总结改用 TOML

- **只迁 `quarter-summaries`**：`src/data/quarter-summaries.json` → `src/data/quarter-summaries.toml`。它是人工长文本、只在构建期由 Node 读取，用 TOML 换来注释与更清楚的分段（`[defaults.inProgress]`、`["26Q3"]`），不引入前端解析器。
- **projects / skills 保持 JSON**：两份仍是 Vite 原生 `import`，保留 `resolveJsonModule` 的类型推导；`dist/blog/data.json` / `dist/nook/data.json` 是浏览器运行时 JSON，也不动。`docs/standards.md` 新增「数据格式分层」这条规则。
- **实现**：`smol-toml@1.9.1` 作为 devDependency；`scripts/site-meta.ts` 的 `readSummaryArchive()` 从 `JSON.parse` 换成 `parseToml`，路径与错误提示一起改成 `.toml`；不需要 Vite 插件，因为这份数据不进前端包。
- **校验**：迁移时先用 `smol-toml` 解析 TOML 并与旧 JSON 做逐字段深比较，确认值完全一致；`npx vp check` 全绿、`npx vp test run` **45 文件 / 384 项**全过、`npm run build` 通过；生成的 `site-commits.json` 仍包含 `26Q3` / `26Q2` 两份总结与「本季度进行中」公告。

## 2026-12-09 21:35 scripts 工具链收口

- **共享 CSS token 提取**：新增 `scripts/css-root.ts`，按花括号深度取 `:root` 块；`inline-tokens.ts` 与 `og-image.ts` 不再各写一份（`og-image` 原来的 `indexOf('\n}')` 遇到嵌套块会截断）。`build-color-docs.ts` 仍按 token 分组生成，不强行复用。
- **生成器可检查、无变化不写盘**：`build-color-docs` / `build-spring` / `build-brand-icons` / `build-site-icons` 都支持 `--check`；内容一致时跳过写入并打印「已是最新」。`pnpm color-docs --check`、`pnpm spring --check`、`pnpm brand-icons --check`、`pnpm icons --check` 已验证通过。
- **图片转换有界并发**：`optimize-images.ts` 的转换 / 重编码改成 2 路并发（`mapLimit`），避免逐张 `await` 时 CPU 闲着；日志仍按输入顺序汇总，`--check` 行为不变。
- **小修**：`check-cls.ts` 的用法注释从并不存在的 `pnpm cls` / `--ci` 改成实际的 `pnpm check:cls`；`site-meta.ts` 头的体积注释更新为 38KB / 83KB；`readSummaryArchive()` 读取 TOML 失败时打一条 `console.warn`，不再静默当成空存档。
- **`docs/colors.md` 的 404 说明**同步改为「构建期由 `inline-tokens.ts` 注入」，不再说手抄暗色子集。
- **校验**：`npx vp check` 全绿；`npx vp test run` **46 文件 / 387 项**全过（新增 `css-root.test.ts` 3 项）；`npm run build` 通过；四个生成器的 `--check` 全部「已是最新」。

## 2026-12-09 21:45 指针特效从 canvas 改为「一束光」

- **从零重写 `src/client/cursor.ts`**：删掉全屏 canvas、`clearRect`、脏矩形和每帧径向渐变，改成 fixed DOM 小元素，只写 `transform` / `opacity`，移动交给合成器。
- **四层一个隐喻**：`.fx-core` 光核（跟随最快）+ `.fx-afterglow` 余晖（更大更淡、慢半拍）+ `.fx-streak` 速度尾迹（> `0.35 px/ms` 才出现，80ms 无移动收掉）+ `.fx-pulse` 点击脉冲（WAAPI 520ms 播完即删，最多 3 个）。不再维护 canvas 尾迹 / 波纹数组。
- **卡片受光改成独立覆盖层**：`renderCard()` 统一输出 `.card-glare` + `.card-glare-dot`，固定尺寸高光团只移动 `transform`，不写 `--mx/--my`，也不重绘卡片那几层背景图；旧的 `--glare` / `--mica-glare-*` 和背景图层一起删除。
- **深浅各一套，但不是两套脚本**：暗色 `--fx-core/after/pulse/streak/surface` 走薄荷 / accent 青，浅色走深青「墨」色；脚本不读 `data-theme`，颜色全部由 CSS 消费。新增 `--fx-*-size` 尺寸 token，浅色光核 / 脉冲更小。
- **降级**：触屏只保留点击脉冲，CSS 把光核 / 余晖 / 尾迹藏掉；`prefers-reduced-motion` 下脚本直接不启动，`.fx` 也 `display: none`；`public/404.html` 同步了新的 DOM 层样式并删掉旧 canvas 规则。
- **校验**：`npx vp check` 全绿；`npx vp test run` **47 文件 / 392 项**全过（新增 `cursor-fx.test.ts` 5 项）；`npm run build` 通过；`pnpm color-docs --check` 110 个 token 已同步；404 页实测 `canvas=0`、`.fx-core` 正常创建、无控制台错误。

## 2026-12-09 21:55 修正速度尾迹的指针锚点

- **现象**：快速移动时 `.fx-streak` 与鼠标尾部错位。原因是元素用 `translate3d(midX, midY)` 定位时，`midX` 已经扣掉半条长度，但元素自身中心还停在 `midX + 宽度/2`，等于整条线以指针为中心向两侧展开（还会向前探出半条）。
- **修正**：`.fx-streak` 用 `margin-left: calc(var(--fx-streak-len) / -2)`、`margin-top: -1px` 先把元素中心移到原点；JS 继续把中心放在「指针后方半条」的位置，右端因此落在指针上。尾迹长度同时收到 96px、最大不透明度收到 0.45，避免像一条脱离指针的直线。
- **护栏**：`cursor-fx.test.ts` 增加 `STREAK_LEN / 2` 与 `margin-left: calc(...)` 两条断言。

## 2026-12-09 22:15 列表筛选重构为分面工作台

- **一份构建期结构**：新增 `src/lib/filters.ts`，用 `renderFilterPanel()` 输出状态行 / 已选摘要 / facet / 值按钮；博客和小窝不再各自拼「全部」统计牌和一排 chip。博客保留「标签」，小窝补上「分类 + 标签」两个分面。
- **一份客户端状态**：新增 `src/client/filters.ts`（编进 `list.js`），统一做分面内多选 OR、分面间 AND、实时计数、URL、已选 chip、清除全部和 `aria-pressed`。搜索仍归 `search.ts`，筛选只提供 `matches()`，卡片显隐不会有两套 `display` 打架。
- **计数与 URL**：分面计数按当前搜索 + 其他分面重算，0 的非选中项禁用；URL 写 `?tags=a,b` / `?category=code`，旧 `?tag=` 仍可打开，`?q=` / `?sort=` 原样保留。`#filterCount` 是 `aria-live` 的当前结果数。
- **去掉长尾折叠**：删除 `.is-tail` / `.list-chip-more` / `.list-chip-all` / `--filters-visible` 和 `nth-child` 首帧防线；当前项始终在 DOM 中可见，深链到冷门标签不会再被藏起来。
- **桌面 / 窄屏**：≥1280 仍是 240px 左侧托盘，每个 facet 一节；facet 内多时出现「搜索标签」，行是 30px 整行键，选中是整行 `--wash-accent` + accent 字，不再画左侧 2px 青条。≤1279 不再把几十个标签铺在列表上方，改由坞里的「筛选」按钮打开不透明底部 sheet，遮罩 / Esc / 关闭 / 焦点归位沿用 `filter-panel.ts`。`#filterToggle` 在窄屏恢复显示，`data-filtered` 小圆点继续表示有筛选。
- **清理**：删除两份列表页内联筛选脚本、旧 `.list-filters` 布局 / 长尾规则和 `list-chip-all` 特例；`filter-panel.ts` 只保留开关 / 焦点 / 滚动渐隐。
- **校验**：`npx vp check` 全绿；`npx vp test run` **47 文件 / 387 项**全过（`list-filters.test.ts` 重写为 8 项）；`npm run build` 通过；`pnpm check:cls` 博客列表 0.0000、资源列表 0.0003、文章非目录 0.0007；深链 / 多选 / 搜索叠加 / 清除 / Esc / 窄屏 sheet 均已实测。

## 2026-12-09 22:32 筛选标签改两列索引

- **问题**：桌面 240px 托盘里每个标签独占一行，24 个标签要 24 行，标签和右缘计数之间空出一大段；只缩窄栏宽省不了纵向高度。
- **修正**：值区在 ≥1280 改成 **两列 grid**、30px 行高，24 个标签约 12–13 行；短标签两列并排，`大规模软件开发` / `clang-format` 这类长标签由构建期 `displayWidth()` 估算宽度、加 `.is-wide` 跨两列，计数紧跟文字，不截断。
- **保持不变**：栏宽仍是 240px（没有用缩窄换空间），卡片宽度不变；窄屏 sheet 仍是单列 44px 触控行；选中仍是整格淡青 + accent 字。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 388 项**全过（新增两列 / is-wide 断言）；`npm run build` 通过；`pnpm check:cls` 资源列表 0.0003、博客列表 0.0000。


## 2026-12-09 22:35 精简筛选头部

- **问题**：facet 标题「标签」下面又出现全宽「搜索标签」输入框，两个词重复；状态行「共 8 篇」字号与颜色都退在背景里，像一行说明而不是当前结果。
- **修正**：`filter-facet-head` 把「标签」和搜索框放到同一行，placeholder 改成「搜索…」，`aria-label` 仍保留「搜索标签」；搜索框省掉一整行高度。状态行改成数字强调的「8 篇」（数字 1.02rem / 600，单位 0.7rem / 弱化），头部分隔线收口；清除全部仍只在有筛选时出现。
- **客户端**：`#filterCount` 的内部结构改为 `.filter-count-num` + `.filter-count-unit`，`filters.ts` 只更新这两个节点，不覆盖整个状态行。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 388 项**全过（筛选测试新增数字 / placeholder / 同行标题断言）；`npm run build` 通过；桌面 `8 篇`、窄屏 sheet 均已实测。

## 2026-12-09 22:40 修正窄屏搜索展开的导航首行

- **现象**：窄屏点搜索后，导航变成「首行 + 搜索行」两行，首行收缩到右组的 38px，左组 logo 和右侧设置 / 主题胶囊整体贴到导航顶部，和展开前的 58px 居中位置错开。
- **修正**：`nav.search-open` 保留 `align-content: flex-start`，并给首行的 `.blog-nav-left / .blog-nav-right`（小窝对应 `.nook-*`）显式 `min-height: var(--nav-h)`。搜索展开时首行仍是 58px，左组 / 右组垂直位置不动；搜索行从 58px 之后开始，不再贴着右组底边。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 389 项**全过（导航测试新增首行高度断言）；`npm run build` 通过；481 / 390 / 360 / 320px 实测右组与搜索行右缘对齐，导航无横向溢出。


## 2026-12-09 22:45 窄屏筛选 sheet 也改两列

- **问题**：桌面已经两列，窄屏 sheet 仍是一列 44px，24 个标签在 390px 里要滚很长；同一套分面在两个断点的密度不一致。
- **修正**：`.filter-values` 的两列 grid 从 `@media (min-width: 1280px)` 提到基础规则。窄屏 sheet 每列约 166px，行高仍是 44px 触控档；长标签 `is-wide` 继续跨两列，计数在内。窄屏 sheet 用 `grid` 后不再有单列长列表。
- **保持不变**：桌面 30px 行高、窄屏 44px 行高；选中整格淡青 + accent 字；长标签不截断。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 389 项**全过（筛选测试改为两列基础规则 + 窄屏 44px 断言）；`npm run build` 通过；390px sheet 实测 `grid-template-columns: 166px 166px`，内部滚动。

## 2026-12-09 22:52 窄屏保留浮动大纲

- **问题**：`@media (max-width: 1023px)` 直接把整条 `.outline-rail` 设为 `display: none`，所以桌面窗口一缩到窄屏、右侧导轨就彻底消失；它不是被内容挤掉，也不是脚本没启动。
- **修正**：≤1023px 不再隐藏，只把短横收成 16px（`--outline-base: 8px` / `--outline-extra: 8px`），仍贴着正文右缘；鼠标设备缩到手机宽度也能看到。只有打印继续 `display: none`。
- **保持不变**：触屏仍由目录抽屉接管（`outline.ts` 的 `(hover: none)` 短路），因为导轨的三拍交互依赖 hover；导轨与左侧目录托盘继续并存。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 389 项**全过（大纲测试改为「只有打印隐藏 + ≤1023 收成 16px」）；`npm run build` 通过；1023 / 900 / 800 / 768 / 767 / 600 / 481 / 390px 实测导轨均创建，窄屏 16px 短横不压正文卡片。


## 2026-12-09 22:56 设置面板增加右侧大纲开关

- **新增**：站点设置第四行「显示右侧大纲」，`data-setting="outline"` / `role="switch"`，状态写 `localStorage['outline']`，默认开。
- **作用**：关掉时 `<html>` 挂 `data-outline-hidden`，CSS 把 `.outline-rail` 整条 `display: none`；重新打开立即恢复，不需要刷新。弹窗内的 `.site-modal-actions` 导轨不在这个开关范围内。
- **图标**：设置行用三条右对齐短横的内联 SVG（`outline`），和页面右缘导轨同一形态；无字符依赖。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 390 项**全过（设置测试新增第 4 行 / localStorage / `data-outline-hidden` 断言）；`npm run build` 通过；实测关闭 → 导轨 `display:none`、刷新后仍关、再开恢复。


## 2026-12-09 23:02 触屏增加右侧大纲手柄

- **问题**：电脑缩窄能看到导轨，手机仍没有 —— 因为 `outline.ts` 在 `matchMedia('(hover: none)')` 下直接返回，触屏根本不创建导轨。
- **修正**：触屏不再短路。导轨加 `.is-touch`，隐藏短横，右侧只留一颗 24×48px 的三横手柄（`.outline-trigger`）；点击打开完整面板，面板行至少 44px，点行跳转，点手柄 / 点外面 / Esc 收起。桌面 hover 版本完全不变。
- **保留**：设置面板「显示右侧大纲」继续控制整条导轨（含手柄），`localStorage['outline']` 生效；触屏的左侧目录抽屉不受影响。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 390 项**全过（大纲测试新增触屏手柄 / 44px 行断言）；`npm run build` 通过；390px 触屏实测手柄 24×48、短横 `display:none`、面板 16 行、点行跳转。


## 2026-12-09 23:12 大纲面板支持标题搜索

- **新增**：浮动大纲面板顶部加「搜索标题」输入框（`.outline-search-input`）；按当前标题文本即时过滤 `.outline-row`，不匹配的行隐藏，全部不匹配时显示「没有匹配的标题」。
- **行为**：搜索只影响面板显示，不改大纲数据与当前章节；关闭面板时清空查询，下次打开恢复全量；触屏 / 桌面共用同一套输入，触屏输入 40px / 16px 防 iOS 放大。
- **末点**：触屏不再渲染短横列表，改为 `.outline-trigger` 手柄，旧短横末尾的伪元素点一并消失；`.outline-dashes::after` 也显式 `content: none` 兜底。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 391 项**全过（大纲测试新增搜索输入 / 行隐藏断言）；`npm run build` 通过；390px 触屏实测输入「配置」筛出 4 行、无匹配显示空态。


## 2026-12-09 23:18 搜索移到文章页 dock

- **撤销**：大纲面板里的 `.outline-search-input` 搜索框（丑、且与目录搜索重复）整段移除；触屏恢复短横列表，点短横直接跳转，18px 触屏命中高度；末尾不挂伪元素点（`.outline-dashes::after { content: none }`）。
- **新增**：文章阅读页 dock 的 `#tocSearchToggle`（放大镜）。点击打开左侧目录并聚焦 `#tocSearchInput`，按当前目录标题即时过滤成结果列表；点结果跳转，手机点结果收起抽屉；关闭目录清空查询，不改目录展开状态。结果区 `.toc-search-results` 与空态 `.toc-search-empty` 在 `blog/template/post.html`。
- **验证**：`npx vp check` 通过；`npx vp test run` **47 文件 / 394 项**全过（新增 `article-search.test.ts` 4 项）；`npm run build` 通过；390px 触屏实测 dock 搜索键打开目录、聚焦输入框、输入「配置」得到 4 条结果。

## 2026-12-10 13:45 大纲：点得中了、首页不再空、触屏也出胶囊

- **修 · 点不中中间的标题**：面板打开后指针进到面板里就不再重算波峰。`paint()` 会按「离指针最近的短横」滚面板，而指针在面板里移动时那个「最近」一路在变 —— 面板自己滚，行从指针底下溜走，松手点到的是邻居。越靠中部被滚得越远。判据 `open && panel.contains(event.target)` 直接返回。实测点「4. 注释规范与文档生成（Doxygen）」，落点 106px、高亮就是它。
- **修 · 高亮跑后面**：三处。① 滚到底认最后一节（最后几节永远越不过 32% 那条线）；② 文档高度一变就重量 `itemTops` —— 首页三节带 `content-visibility: auto` + 500px 占位，边滚边长高，缓存坐标全偏后；③ 手机另听 `visualViewport.resize`（地址栏伸缩不动 `window.resize`）。
- **修 · 点哪亮哪**：`jump()` 之后钉住那一格，只认 `wheel` / `touchmove` / 滚动键解锁，3s 兜底。此前点「4. 注释规范…」会亮「4.1」—— 落点 106px，而判定线在 288px。
- **改 · 一格之间不再有缝**：`gap: 0`，短横自己撑满 16px（触屏 22 / 紧凑 9），视觉线仍 2px 居中。原来「8px 线 + 8px 缝」的那条缝不吃指针，指针落在缝里 `pointermove` 根本不触发 —— 波峰断在缝上、停留计时也不启动，面板扫到一半不展开。26 格 × 16px = 416px。
- **加 · 首页再采一层**：五个大节之外采 `.about-facts dt` / `.about-skills-label` / `.contact-row-label` 作二级格。实测 12 格、面板 12 行 324px（原来是五行两个字的词），预览卡也有摘要可念。卡片网格不采 —— 运行时按接口渲染，采它会随网络快慢变卦。
- **加 · 触屏出导轨**：不再只有桌面有。触屏视觉线 14px、整格 22px、格数收到 12（24 格 × 22px = 528px，在 667px 的屏上会顶进导航与底部坞，溢出那半截连高亮一起看不见）。`.is-narrow` 必须一并点名：手机一定是窄档，它的 `8 + 8` 特异性更高，不写会把加宽盖掉。
- **加 · 紧凑档**：格数 × 单格高超过视口七成时挂 `.is-compact`（格高 16 → 9）。判据用数学推算而不是实测 —— 改档会改变导轨高度，以高度为判据会跟 `ResizeObserver` 打成来回。
- **验证**：`npx vp check` 通过（102 文件格式 / 91 文件 lint + 类型）；`npx vp test run` **48 文件 / 399 项**全过（大纲 20 项）；`npm run build` 通过；`npm run check:cls` 全页 drift 0、非目录 CLS ≤ 0.0016。实测：首页滚动 0/15/35/55/75/95% 期望与高亮全对；触屏 390×844 点第 4 格 → `activeDash 3`、`activeRow 领域`、导轨 284–560 不溢出；文章 1440 面板 16 行、点中部行落点 106px。

## 2026-12-10 14:05 胶囊的外观：加厚、当前更长、已读段亮一档

- **加厚**：静止线 2px → 3px（触屏 4px），当前节 2.5 → 4px（触屏 5px），波峰随 `--grow` 再加 1.5px。2px 在 1x 屏上就是两个像素，读成「一根发丝」而不是「一枚键」；3px 起两端才立得住 `border-radius: 999px` 的圆头，10:3 的比例才像胶囊。
- **当前更醒目**：长度从「半档」提到「四分之三档」（10 → 22px）。半档是 18px，与波峰最宽的 26px 太接近，一眼分不出「当前」和「指针下」；拉开之后当前是一枚偏长的实心键，波峰是一条被拉亮的线。辉光同时从 8px 收到 6px —— 3px 粗的线配 8px 光晕会糊成一团。
- **已读段亮一档**：新增 `is-read`，只换明度不换色相（`--ink-3` → `--ink-2`）、不透明度抬到 0.72。滚动时这道明暗分界一路往上走，比「一格青 + 一列灰」更能读出进度。用 `opacity: max(0.72, calc(0.5 + var(--grow) * 0.5))` 而不是写死，波峰扫过已读段照样提亮到 1。整条导轨仍只有当前节一处带色相。
- **静止底提亮**：不透明度 0.45 → 0.5 —— 加厚之后 0.45 在亮色主题的近白底上会糊成一片浅灰，仍读不出「这里有一格」。
- **不动布局**：线在 16px（触屏 22px）的行内居中，厚度变化不推动任何东西。
- **验证**：`npx vp check` 通过；`npx vp test run` **48 文件 / 400 项**全过（大纲 21 项，新增「胶囊分三段明度」）；`npm run build` 通过；`npm run check:cls` 全页 drift 0。实测：桌面静止 10×3 / 当前 22×4 / 波峰 26×4.5（衰减 22×4.1、15×3.5）；触屏 14×4 / 18.5×5 / 20×5.5；滚到 35% 时 16 格里 4 格 `is-read`（opacity 0.72、`#3f5656`），滚到 100% 时 15 格。

## 2026-12-10 14:22 弹窗胶囊条跟着高亮自己滚

- **问题**：≤600px 时弹窗导轨是一条横排胶囊（`overflow-x: auto`，13 条章节名 817px 宽、可视 362px）。滚动正文只换 `active` 底色、条子不动，读到「内容维护」「License」这些靠后的节时高亮在屏幕右缘之外 —— 看到的只有「有高亮逻辑、没有高亮」。
- **修法**：`syncAboutTabs()` / `syncQuarterTabs()` 命中当前项时调 `revealChip()`，按 chip 与容器的 rect 差算 `scrollLeft`，两侧各留 12px。**不用 `scrollIntoView`** —— 它会连带滚动祖先，弹窗正文跟着跳一下（`scrollToSection` 踩过同一个坑）。
- **不动桌面**：竖排导轨的可滚距离是 `scrollWidth - clientWidth = 0`（实测 26 / 26），函数第一行返回。
- **边界**：胶囊比可视区还宽时只左对齐，否则「左边不够」与「右边超出」每帧互相触发、条子左右弹。
- **验证**：`npx vp check` 通过；`npx vp test run` **48 文件 / 401 项**全过（`modal-rail.test.ts` 新增 1 项，钉住 revealChip / 不用 scrollIntoView / 两处调用 / 竖向早退）；`npm run build` 通过。实测 430×800：「关于本站」滚到 0 / 25 / 50 / 75 / 100%，高亮依次 技术栈 / 设计说明 / 设计说明 / 构建 / License，`scrollLeft` 0 → 21 → 455，`insideLeft` 与 `insideRight` 全程 true；1100×800 桌面 `scrollLeft` 恒 0。

## 2026-12-10 16:10 弹窗面板够不着：补一块 hover 桥

- **问题**：面板 `right: 100%` + `margin-right: 10px`，与短横之间留下 6px 既不属于短横也不属于面板的死区。指针一进去，`.site-modal-actions:hover` 就断了，面板立刻 `visibility: hidden` —— 比指针快一步。移动快、事件稀疏时能「跳」过去，移动慢就停在死区里，于是表现成「有时候能移到面板上，有时候还没到就消失」。
- **实测**：短横右缘 975 / 导轨左缘 953 / 面板右缘 947。逐像素向左，954 还是 `visible/auto`，952 就成了 `hidden/none`，之后 950 / 948 / 946 一路进不去。
- **修法**：`.site-modal-actions::before` 铺一块 `right: 100%; width: 12px; pointer-events: auto` 的透明命中区。页面大纲那条是 JS 的 180ms 宽限计时器（`outline.ts` 的 `CLOSE_MS`）补的同一座桥，弹窗是纯 CSS 悬停，只能靠命中区。
- **宽度取 12px**：比实测的 6px 宽一档 —— 宁可让它在面板底下叠 6px（面板在 DOM 里更靠后、在上层，不影响命中），也不要换个字号或缩放之后又露出一条缝。
- **不挡正文**：桥落在 `.site-modal-body` 的 `padding-right: 3.1rem` 里。
- **验证**：`npx vp check` 通过；`npx vp test run` **48 文件 / 402 项**全过（`modal-rail.test.ts` 新增 1 项钉住这块桥）；`npm run build` 通过。实测 1100×800：逐像素从 974 到 930 全程 `visible/auto`；悬停 → 进面板 → 回短横 → 再进面板四次穿越全程不消失；点面板第二行跳到 26Q2（scrollTop 25525）；指针移到正文后 `hidden/none` 正常收起。

## 2026-12-10 16:16 弹窗面板：鼠标点完收起、焦点还给短横

- **改**：鼠标点面板里的一行跳转后，面板收起、焦点还给当前那颗短横（`dismissRail()`）。
- **为什么不能只 `focus()`**：面板靠 `:focus-within` 撑开，焦点从行挪回短横后依然「在导轨里」，面板会继续挂在正文上。所以同时挂一道 `is-dismissed`，展开条件写成 `:not(.is-dismissed):hover` / `:not(.is-dismissed):focus-within`。
- **怎么解除**：`pointerenter`（指针重新进导轨）或键盘方向键——都不该让鼠标点击留下的一笔把键盘用户挡在外面。
- **顺手修掉的老问题**：Esc 之前只是把焦点从行退回短横，面板并没有收起（同一个 `:focus-within`）。现在 Esc 走 `dismissRail()`，收起 + 焦点回短横一次做完。
- **`preventScroll`**：短横常在视口中部，默认的 `focus()` 滚动对齐会把弹窗正文挪一下。
- **验证**：`npx vp check` 通过；`npx vp test run` **48 文件 / 403 项**全过（`modal-rail.test.ts` 新增 1 项，键盘那条改成钉 `dismissRail`）；`npm run build` 通过。实测 1100×800：悬停→`visible`；点第二行→`is-dismissed` / `hidden` / 焦点 `outline-dash active`（26Q2）；指针移回短横→类被摘掉、`visible`；`ArrowDown` 与 `ArrowRight` 全程可用；`Esc`→`hidden` 且焦点回短横。

## 2026-12-10 16:35 两个弹窗都能点完收起，并给这行为一个开关

- **两个弹窗共用一条通路**：关于本站走 `[data-target]`、更新日志走 `[data-quarter]`，都在 `#siteModalActions` 的同一个 click 委托里收尾，所以上一轮加进 `dismissRail()` 的收起行为本来就同时覆盖两个弹窗。这一轮把它明确下来并补了护栏，不必各写一套。
- **新增设置行 `railDismiss`「点完目录就收起」**（默认开，`localStorage['railDismiss']`）：关掉之后点一条只跳转、面板留着，可以接着点下一节；焦点留在那一行上，键盘 ↓ 能继续走。
- **跨 bundle 只靠 `<html>` 属性**：`fab.ts` 与 `main.ts` 是两个入口，没有共享模块。开关状态写成 `document.documentElement.toggleAttribute('data-rail-stay-open', !on)`，`main.ts` 读它决定要不要收起。**取反存**是刻意的 —— 没有属性 = 收起，与脚本没跑起来时的旧行为一致，这段代码出问题也不会悄悄把行为翻面。
- **Esc 不受开关约束**：`dismissRail(force = false)`，Esc 传 `true`。否则关掉开关后面板在键盘上就没有出口了 —— 收起是明确的键盘意图，不该被一个「鼠标习惯」的偏好堵住。
- **图标**：新增 `collapse`（面板边缘 + 向左折的箭头），与「显示右侧大纲」那颗三条右对齐短横区分开。
- **验证**：`npx vp check` 通过；`npx vp test run` **48 文件 / 405 项**全过（`modal-rail.test.ts` 新增「开关放行鼠标点击、Esc 照收」；`nav-settings.test.ts` 由四行改五行并钉住属性写法）；`npm run build` 通过。实测 1100×800：
  - 开关关：点「主要特性」→ `dismissed:false` / `panel:visible` / 焦点 `outline-row active` / 高亮跟到「主要特性」；按 Esc → `dismissed:true` / `hidden` / 焦点回 `outline-dash active`。更新日志同理（点 `26Q4` → 面板仍开、焦点在行；Esc 收起）。
  - 开关开：点第二行 → `dismissed:true` / `hidden` / 焦点回短横，与上一轮一致。

## 2026-12-13 21:20 设置里加「跟随浏览器深浅主题」，默认开

> **已被同日 21:38 段取代**：那一行开关连同 `window.themeFollow` 桥、`themefollowchange`
> 事件全部删除，「跟随」成了主题钮的第三个档位。下文保留当时的两态 + 开关形态与推理依据。

- **原先其实一直在跟**：`theme.js` 的媒体查询监听无条件写 `data-theme`，手选过的主题也会被下一次系统换色抹掉。所以这一项不是新能力，而是把那条监听收进开关（`localStorage['themeFollow']`，取反存，默认跟随）。
- **两条来源落成一个显式属性**：跟随时取系统，关掉后只认 `localStorage['theme']`，都写 `data-theme="dark" | "light"`。旧写法用「没有属性」表示暗色（`:root` 就是暗色），跟随一关就分不清「没选过」与「选了暗色」；CSS 侧没有依赖空值的选择器，显式写 `dark` 渲染结果不变。
- **手动切深浅自动关掉跟随**：`toggleTheme()` 里先 `setFollow(false)`。否则下一次系统换色就把刚选的那套抹了，用户会觉得「这开关不管用」。关掉时停在当前配色并把值写进 `localStorage['theme']`；重新打开立刻取系统深浅，不必等下一次切换。
- **跨 bundle 一个口子**：`window.themeFollow.get()/.set()` + `<html data-theme-follow>`。设置面板（`fab.ts`）不自己读 `prefers-color-scheme` —— 两边各读一份会分裂成「开关说关、页面还在跟」。
- **广播**：落主题后派发 `themechange`（页脚 `© 2026 · Dark` 原来自己听媒体查询，关掉跟随后会与实际配色对不上）、开关变化后派发 `themefollowchange`（面板那行据回读，手动切主题时自动翻成关）。
- **顺手修面板高度**：六行 401px，640×360 的横屏手机只剩 294px，最后两行（「右侧大纲」「点完目录就收起」）会被切在视口外。`positionSettings()` 按剩余高度写 `max-height`，超出在面板内部滚；`nav-settings` 一并进内部滚动条那组 thin 条皮肤。
- **验证**：`npx vp check` 通过；`npx vp test run` **49 文件 / 409 项**全过（新增 `theme-follow.test.ts` 4 项：默认跟随 / 关掉后不听系统 / 手切自动关并广播 / 显式属性；`nav-settings.test.ts` 改「六行」）；`npm run build` 通过；`check:cls` 全页 drift 0、非目录 ≤ 0.0016。实测（1100×800，`emulateMediaFeatures` 切系统）：
  - 系统暗 → `dark`；转浅 → `light`（跟随中，页脚同步 Light）；
  - 关掉跟随 → `themeFollow:off` / `data-rail` 无关 / `stored:light`；系统再转暗仍 `light`；
  - 手切主题 → `dark` 且 `follow:off`；系统转浅仍 `dark`；
  - 重新打开跟随（系统浅）→ 立刻 `light`；刷新后保持；清空 localStorage 后点主题钮 → 切到 `light` 且 `follow` 自动变 `off`。

## 2026-12-13 21:38 主题钮改成三态：跟随 / 浅 / 深，设置里那行撤掉

> **第三格的标识已被同日 22:04 段换掉**：当时的「日 / 月 + 右上角 4px 圆点」读起来像
> 通知角标，现在改成日 / 月 / A 三格图标。下文的三态循环、两个属性、存储迁移仍然有效。

- **上一轮那条开关是个多余的第二入口**：同一个决定（用不用系统配色）在钮和面板两处维护，就必然有「点了钮、面板那行才跟着翻」的同步问题。这一轮把「跟随」本身变成第三态，删掉 `themeFollow` 那行、`window.themeFollow` 桥和 `themefollowchange` 事件，面板回到五行。
- **两个属性分工**：`data-theme` 仍是生效配色（`light` / `dark`），新增 `data-theme-mode` 记来源（`light` / `dark` / `auto`）。必须分开 ——「手动深色」和「跟随 · 系统深色」画面完全一样，只靠一个属性分不出来，而钮的第四种外观（深色 + 圆点）正需要这个区别。
- **用户直觉就是四种外观**：三态 × 两种配色 = 四个画面，两个带圆点（跟随浅 / 跟随深）、两个不带（手动浅 / 手动深）。圆点 4px，落在图标右上 19% 处，用 `--ink-accent`，`scale(0.4)` + 透明度渐入；能压到 4px 是因为它与图标同色，只做标记不与笔画抢注意力。
- **鸽笼原理**：3 态 2 色，循环里必有一次换态不换色。第一版用固定的 `NEXT` 顺序（跟随→浅→深→跟随），首帧「跟随 · 浅」点一下到「手动浅」，画面纹丝不动 —— 无头实测 `① 首帧 theme light` / `② 手动浅 theme light` 当场抓到。改成按当前系统配色旋转循环：系统浅走 跟随→深→浅→跟随，系统深走 跟随→浅→深→跟随，把那次不换色挪到第三步（回到跟随），而不是压在每个人的第一次点击上。
- **不换色就不放动效**：`recolour = resolve() !== colourFor(next)` 为假时跳过整段 circular reveal 与掠光，只翻图标与圆点；否则会出现一圈「什么也没变」的扩散。
- **手动态不听系统**：`prefers-color-scheme` 的 change 监听里加 `if (mode === 'auto')`，手选过之后系统换色不再打断。
- **`aria-label` 写下一步、并说清「手动」**：`切换主题：当前跟随系统 · 浅色，点击手动深色`。首版写成「点击浅色」，出现了「当前跟随系统 · 浅色，点击浅色」这种自相矛盾的读屏文本。钮上没有可见文字，这个标签是唯一的文字出口。
- **`DOMContentLoaded` 补一次同步**：`<head>` 里的脚本跑时 `#themeToggle` 还不存在，`syncToggle()` 找不到元素就跳过，`aria-label` 会留在模板里的静态「切换主题」；迁移过的老用户刷新后正好撞上这条。
- **存储迁移**：两代旧键（只有 `theme`；`themeFollow` + `theme`）都还原成「用户当时看到的那套颜色」，随即写 `themeMode`、删旧键。全新访客不写键，「未选择」保持默认跟随。
- **页脚是唯一的文字出口**：`© 2026 cmixed · Auto · Light` —— 跟随时才多 `Auto · ` 前缀，两个属性一起读，比钮上的圆点更适合截图与排查。
- **验证**：`npx vp check` 通过；`npx vp test run` **49 文件 / 413 项**全过（`theme-follow.test.ts` 换成 `theme-mode.test.ts` 8 项；`nav-settings.test.ts` 回到「五行」并钉住面板里不再有 `themeFollow`）；`npm run build` 通过；`check:cls` 全页 drift 0、非目录 ≤ 0.0016。无头实测（1100×800，`emulateMediaFeatures` 切系统）：
  - 系统浅：跟随（亮、圆点 `opacity 1`、页脚 `Auto · Light`）→ 点一下深（换色）→ 点一下浅（换色）→ 点一下回跟随（配色不变、圆点亮起）；
  - 系统深：首帧就是暗色 + 圆点；一次点击 → 手动浅（换色）→ 手动深 → 跟随；
  - 手动态切系统：配色不动、圆点始终 `0`；切回跟随 → 立刻取系统值；
  - 迁移：`themeFollow=off` + `theme=dark` → `themeMode=dark` 且两个旧键已删；只有 `theme=light` → `light`；全新访客无键 → `auto`。

## 2026-12-13 22:04 主题钮的第三格改成字母 A，角标圆点撤掉

> **已被同日 22:20 段修正**：那一版让 A 顶替了图标，结果「跟随 · 浅 / 深」只剩一颗 A、
> 读不出配色。现在 A 叠在图标右上角，四种图标并存。下文关于「角标走不通」的论证仍然成立。

- **问题不在颜色，在形状**：上一版在图标右上角放一颗 4px 实心点表示「跟随系统」。这个位置 + 实心圆点 + 强调色，正好是通知角标的通用画法，读起来是「有新消息」。角标这条路本身也走不通，量一下就清楚：

  | 钮 | 图标 | 图标之外剩下的可见空间 |
  | --- | --- | --- |
  | 32px 圆钮 | 16px 居中 | 约 5px 一圈，50% 圆角再切掉四角 |

  5px 里放不进任何可读的字母（7px 的 A 在 1x 屏上就糊了），放得进去的只剩一颗实心点 —— 也就是说「角标」这个位置只能放点，而点只能被读成通知。**结论：状态必须由图标本身承担**，不能在图标外面加东西。
- **第三态整颗换成字母 A（Auto）**：日 / 月 / A 三格同位置交叉，一个图标只回答一个问题 —— 现在在哪个模式。资料上这是主流画法（Tailwind 文档的 sun / moon / monitor 三图标同一思路；Material 的 `brightness_auto` 也是用字母 A 表示「自动」）。
- **A 画成路径而不是 SVG 文字**：文字要等字体加载、字重随平台漂，而这里是「一眼认出来」的位置。`auto: '<path d="M12 4.6 5.8 19.4M12 4.6 18.2 19.4M8.2 14.2H15.8"/>'` —— 起止撑满 4.6~19.4（与 `home` / `nook` 同一个方框），横杠落在 65% 处。实测 `getBBox()` 12.4×14.8 单位，16px 显示下墨迹约 9.7×11.3px，与月亮墨迹的 11.3px 高对齐。
- **只有 A 不旋转**：日从左侧转进来、月从右侧（±150° + 缩到 0.35），A 只做 `scale(0.55)` → `1`。字形转 150° 读起来像渲染出错。
- **图标改由 `data-theme-mode` 决定**：原来「谁上台」看 `data-theme`（配色），现在看来源。`data-theme` 仍管全站颜色。两个属性各管一件事，CSS 里不再有 `[data-theme="light"] ... .sun-icon` 这种写法。
- **丢掉了「跟随 · 当前配色」这一层信息**：钮上只写模式，不写颜色。配色在页面上本来就看得见，页脚 `© 2026 cmixed · Auto · Light` 仍把两者一起写出来，`aria-label` 也照旧读「当前跟随系统 · 浅色」。这是 32px 钮必须付的代价 —— 想同时挂两个信号，就只能挂一颗会被误读成通知的点。
- **补一处兜底**：三格默认全在台下，脚本没跑起来（没有 `data-theme-mode`）时钮会空着。`:root:not([data-theme-mode]) .theme-toggle .moon-icon` 退回暗色那格 —— `:root` 本来就是暗色。
- **验证**：`npx vp check` 通过；`npx vp test run` **49 文件 / 414 项**全过（`theme-mode.test.ts` 新增「第三格是字母 A，不是角标圆点」：钉住 CSS 里没有 `.theme-auto`、`icons.ts` 里有 `auto: ` 且不含 `<text>`、三格共用交叉动画而 A 不旋转、兜底选择器存在）；`npm run build` 通过；`check:cls` 全页 drift 0、非目录 ≤ 0.0015。无头实测（1100×800，DPR2）：
  - 系统浅 · 全新访客：`theme=light` / `mode=auto` / 只 `auto-icon` 可见（opacity 1，另两格 0）/ 页脚 `Auto · Light` / aria `当前跟随系统 · 浅色，点击手动深色`；
  - 连点三次：`light→dark`（换月亮）→ `dark→light`（换太阳）→ `light→auto`（换 A，配色不变）；
  - 系统深 · 全新访客：`dark/auto` 只显 A；连点三次 浅日 → 深月 → 跟随 A；
  - 三格墨迹尺寸：A 12.4×14.8、月 17×17、日 19.2×19.2（单位），A 与月在高度上对齐。

## 2026-12-13 22:20 A 改成叠在图标上的上标，四种图标

> **布局已被同日 22:32 段否掉**：那一版让图标缩到 11px 退左下、A 占右上，两半割裂。
> 现在图标不动，A 嵌进图标自己右下角的缺口里。下文关于「四种图标」与「A 不能用
> SVG 文字」的判断仍然有效。

- **上一版方向错了**：第三态整颗换成一个 A，图标就让位消失了 —— 结果「跟随 · 浅」与「跟随 · 深」都只剩一颗 A，配色读不出来。正解是**两者同时在场**：图标说配色，A 说来源。
- **四种图标**：☀ / ☾ / ☀+A / ☾+A。`data-theme` 决定日还是月（它就是配色），`data-theme-mode === 'auto'` 决定 A 出不出现、图标要不要让位。
- **A 没法平着塞，所以让图标退让**：32px 圆钮里图标 16px、外面只剩约 5px 一圈（50% 圆角再切四角），字母放不进去。改成自动态**图标缩到 11px 退到左下，A 11px 占右上**：

  | 元素 | 尺寸 | 中心 | 中心到最远角 |
  | --- | --- | --- | --- |
  | 图标（自动） | 11px | (10.5, 21.5) | 15.58 |
  | 上标 A | 11px | (21.5, 10.5) | 15.56 |

  圆半径 16，两者沿 45° 对角、中心距 15.56 —— 不裁剪、不重叠，这是 32px 圆里 A 的最大尺寸（墨迹 5.7×6.8px）。要更大只能加宽按钮，会破坏「全站只有它是正圆」。
- **让位交给三个变量**：`--icon-x / --icon-y / --icon-scale` 默认 `0 / 0 / 1`，`[data-theme-mode="auto"] .theme-toggle` 改写成 `-5.5px / 5.5px / 0.69`。日 / 月 / A 只读变量 —— 否则四种状态要写十二条 `transform` 规则。
- **A 的线宽补偿**：图标 2.2，A 用 2.6 —— 同线宽在 11px 盒子里只剩 1.0px，会比缩小的图标先糊。
- **A 不旋转**：日 / 月 ±150° 转进转出，字形转 150° 像渲染出错，A 只 `scale(0.5)` → `1` 淡入。
- **验证**：`npx vp check` 通过；`npx vp test run` **49 文件 / 414 项**全过；`npm run build` 通过；`check:cls` 全页 drift 0。无头实测（DPR4，等过渡收敛后量稳态）：

  | 状态 | 可见 | 图标 | 最远角 | A | 最远角 | 裁剪 | 重叠 |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | 手动浅 | 日 | 16×16 @ (16,16) | 11.31 | 隐 | — | 否 | — |
  | 手动深 | 月 | 16×16 @ (16,16) | 11.31 | 隐 | — | 否 | — |
  | 跟随·浅 | 日 + A | 11×11 @ (10.5,21.5) | 15.58 | 11×11 @ (21.5,10.5) | 15.56 | 否 | 否 |
  | 跟随·深 | 月 + A | 11×11 @ (10.5,21.5) | 15.58 | 11×11 @ (21.5,10.5) | 15.56 | 否 | 否 |

## 2026-12-13 22:32 A 改成图标自己身上挖一块，嵌进去

> 已被同日 23:52 段**整体推翻**：18px 里 A 的存在与日月的射线互斥，跟随两态改成「环 + A」。下文保留当时的缺口几何与像素实测。

- **上一版还是割裂**：图标缩到 11px 退左下、A 挪到右上，两半各占一角、互不相干，图标还白小了一号。嘉哥的原话是「A 直接成为原本图标中的一小块元素」。
- **改法**：图标 16px 居中，**一个像素都不缩不挪**；只在右下角用 `mask` 挖掉一块（圆心 (21.5,21.5)、半径 4.8px），A 填在缺口里。缺口中心正是图标右下象限的中心，所以「盖掉四分之一」是字面意义上的。
- **缺口必须是真透明**：钮在导航里是透明的（玻璃底），填一块 `--surface-raised` 的圆会变成看得见的补丁，悬停换 `--wash-accent` 时再露一次。`mask-image: radial-gradient(...)` 挖真空洞，`-webkit-mask-image` 同写一份，半径留 0.4px 软边防锯齿。
- **缺口够不着核心**：离钮心 7.78px，减去太阳核心半径 2.6 还剩 5.18 > 4.8，所以太阳的中心圆与其余射线都完整，只吃掉 45° 射线的外段。
- **A 的几何**：盒子 8px 与缺口同心，撑满 24 画布（2.6–21.4），横杠 67%（y=15.4）。实测墨迹 **7.38×7.63px**、面积 19.68px² —— 占图标墨迹 53.09px² 的 37%，按盒子算正好是 16×16 的四分之一。
- **线宽 3.2**（图标 2.2）：两者不在同一缩放级别，折算后 A 实际 1.07px、图标 1.47px。
- **淡入要比缺口快**：mask 是瞬间生效的，A 若按图标的 0.26s 淡入，中间会先露一块空疮 —— 所以 A 的 opacity 只给 0.14s，transform 仍走 spring。
- **像素级验证**（DPR16，把钮底与笔画色钉死再量）：
  - 太阳：手动 53.09px² / 跟随 49.28px² —— 只掉了 3.81px²，就是那条 45° 射线的外段；
  - 月亮：手动 56.20px² / 跟随 41.61px²（月牙右下本来就占得多，掉 14.59px²）；
  - **A 与剩余图标墨迹的交集 = 0 px²**（两态各自单独渲染后取交），字母没有任何一条笔画压在图标线上。
- **验证**：`npx vp check` 通过；`npx vp test run` **49 文件 / 414 项**全过；`npm run build` 通过；`check:cls` 全页 drift 0。
- 这一版没改 DOM 结构（七个页面的 `<span class="theme-icon auto-icon">{{icon:auto}}</span>` 沿用），只动 `style.css` 与 `icons.ts` 里的 `auto` 路径。

## 2026-12-13 23:52 跟随两态换成「环 + A」：闭环 = 浅，缺口环 = 深

- **被打回的是几何，不是画法**：22:32 那一版把 A 嵌进图标的右下缺口，1x 下读不成字母；同轮试的「A 只在切进跟随时闪一次」也否了 —— 静止态没有 A，钮就又说不清「跟着系统」。嘉哥这一轮的要求是「重构这四个图标，要美观」，判断标准从「怎么加」变成「四枚各自成立」。
- **先量出来再改**：沿 22:32 的思路（日月轮廓不动、中心塞一颗 A）重新渲染四枚，1x 采样后发现 A 的字腔只剩 **1.9px**、被 1.65px 的描边吃掉，实际渲染是一颗**实心三角**；`moonauto` 墨量 **110.66px²**，比 `moon` 的 70.91px² **重 57%**，而且月牙内弧已经在压 A 的腿。
- **根因是半径对不上**，与配色、线宽、横杠位置都无关：18px 里 A 要读成字母，至少要 10 个单位高（7.5px）、字腔留 3 个单位 —— A 的包围圆 **r≈6.2**；`sun` 的射线从 **r=5.9** 起、`moon` 的内弧压到 **r≈4.9**。**日月任何一条射线或弧都落在 A 的包围圆里**，两者不可能同时成立；把图标放大到 20px 也一样，比例不随尺寸变。这就是前五版怎么调都割裂的原因。
- **定案**：跟随两态不复用日月轮廓。环在外（r 8.9~10.5，外径 19.4 单位 = 14.6px，落在站内图标惯用的 4.6~19.4 框内），A 独占环内（脚离环 1.8 单位 = 1.35px）—— 两圈各占各的，谁也不补谁。配色落在环的**完整度**上：闭环 = 日轮（浅），`stroke-dasharray="74 26"` + `pathLength="100"` 切出约 94° 的环 = 月牙（深），`rotate(-30 12 12)` 把缺口转到右上与 `moon` 同向，`stroke-linecap="round"` 让断口收成月牙的两个尖。
- **A 只有一条路径**：顶点 y=6.8、脚 y=16.7（高 9.9 单位 = 7.4px）、横杠 y=13.4；两枚跟随图标共用同一条（`theme-mode.test.ts` 钉住出现次数为 2），换的只是外面的环。线宽环 1.8、A 1.85 —— 环是整圈长曲线，等宽时比一小段线重一档，所以比相邻界面图标的 2.2 收一档；A 身量小，相对留粗 0.05 保字腔。
- **分量实测**（DPR16，钮底钉纯黑、图标钉纯白，只数圆钮内的墨）：`sun` **66.8px²**、`moon` **71.0px²**、`sunauto` **89.3px²**、`moonauto` **74.6px²**。跟随深比手动深只重 5%；跟随浅重 34%，但环是 30 单位长的连续曲线，等面积看起来比一小把短线轻，实测两者在导航里分量相当。
- **1x 与 2x 的差别记在这里**：A 的字腔 1x 只有 1px（形状可辨、字母勉强），2x 是 2px（清楚）。所以跟随态不能只靠图形 —— 页脚 `Auto · ` 前缀与 `aria-label` 仍是文字出口。
- **顺带清掉上一轮的临时设施**：`@property --knock-r`、`theme-knock` / `theme-auto-mark` 两段 keyframes、`data-theme-intro` 门控、`--knock-x/--knock-y` 全部删除（`theme.ts` 回到 22:32 时的版本），`theme-mode.test.ts` 里对应的反向断言保留，防止它们再被加回去。
- **DOM 没变**：七个页面仍是四枚 `<span class="theme-icon xxx-icon">{{icon:xxx}}</span>`，只改 `icons.ts` 的两条路径与 `style.css` 的注释。
- **验证**：`npx vp check` 通过（103 文件格式、92 文件 lint/类型）；`npx vp test run` **49 文件 / 414 项**全过；`npm run build` 通过（8 篇 / 26 标签 / 5 资源）；`check:cls` 全页 drift 0、非目录 CLS ≤ 0.0016。无头实测（1200×700、DPR2，真点三次）：跟随·浅 → 手动深 → 手动浅 → 跟随·浅，每一步 `data-theme` / `data-theme-mode` / 亮起的图标三者一致，钮仍是 32px。

## 2026-12-18 22:52 回退四格开关；跟随两态改成「细环 + 实心 A」

- **先纠结构**：22:00 那版把主题钮拆成四格直选（浅 / 深 / 跟随·浅 / 跟随·深），嘉哥指出理解错了 —— 要的仍是**一个循环按钮**，四枚图标只是它的四种外观。已把七个模板、`theme.ts`、`main.ts`、`style.css`、三处测试全部回退到单钮版本，导航右组回到「设置 + 32px 圆钮」。这次只重构图标本身，不动交互。
- **诊断上一版环 + A**：方向对（月牙内弧在数学上穿过中心，装不下可读的 A，跟随深只能用环），错在执行。描边 A 在 18px 下字腔只剩 **1px**，被自身 1.7 单位线宽填满，DPR12 采样实测是一颗楔形；环 r=9.7 的外径 10.6 单位比 `sun` 射线外径 9.6 还大，看着松。
- **候选实测**（同一张页面、18px、DPR12 超采样到 1x，纯黑底纯白图）：A 环9.7 + 描边A9.9 → 字腔全糊、墨量 85.6；B 环8.9 + 描边A11 → 仍糊、80.0；**C 环8.9(1.45) + 实心A11.2 → 字腔完整、66.2**；D 环9.3 + 实心A12 → 清楚但偏重、72.2。取 C。
- **定案**：A 用实心路径，顶点 y=6.4、脚 y=17.6（高 11.2 单位 = 8.4px），笔画约 1.5 单位、字腔约 2.4 单位（1.8px）；环收细到 r=8.9 / 线宽 1.45，外径 9.625 与太阳射线外径 9.6 齐平；跟随深仍用 `stroke-dasharray="74 26"` + `rotate(-30 12 12)` 切出右上缺口，与 `moon` 开口同向。两枚跟随图标**共用同一条 A 路径**，只换外壳。
- **分量**：`sun` 47.4 / `moon` 57.5 / `sunauto` 66.2 / `moonauto` 55.6 px²（DPR12）。跟随深比手动深还轻，跟随浅重一档 —— 这档差来自闭环比缺口环多 26% 弧长，是完整度本身，不是叠加物。
- **全站图标规范开一个明说的例外**：根元素仍统一 `fill="none"` + 1.7 描边，只有跟随两枚内部的字母 A 实心（`icons.test.ts` 注释与 `icons.ts` 顶部注释都已写明），理由与品牌标识相同：小尺寸下描边字母认不出来。
- **`theme-mode.test.ts` 钉住**：A 路径出现次数为 2、带 `fill="currentColor" stroke="none"`、旧描边路径与 `r="9.7"` 环不许回来；七页四枚图标、单钮循环、配色与来源双属性等旧断言全部保留。
- **验证**：`npx vp check` 通过（103 文件格式 / 92 文件 lint 类型）；`npx vp test run` 49 文件 / 414 项全过；`npm run build` 通过；`check:cls` drift 0、非目录 CLS ≤ 0.0016。无头真点（1200×800、DPR12）：跟随·浅 → 手动深 → 手动浅 → 跟随·浅，系统转深后自动落到跟随·深，四步 `data-theme` / `data-theme-mode` / 亮起的图标三者一致，按钮恒 32px，跟随深那枚 A 的字腔在 1x 下完整可见。

## 2026-12-18 23:05 A 收进一次性过渡：稳定态只剩日 / 月

- **需求**：嘉哥给了明确流程 —— 「浅色 → 自动深色 → 深色」「深色 → 自动深色 → 深色」，中间的 A 是过渡动画，最终显示与普通手动态相同的图标。选 B：点击进自动与系统换色都播。
- **先否掉一条路**：整页 View Transition 会把主题钮快照成 old / new 两张静态图（否则 `html.vt * { transition: none }` 会把钮里的动画一起掐掉），A 的闪现根本看不见。所以进自动这一条边不播 VT，改用导航掠光做整页的轻反馈，按钮动画成为主角；其余边仍按 `recolour` 决定要不要揭示。
- **门控**：`data-theme-intro="light|dark"` 由 `theme.ts` 写入、480ms 后移除。值是要亮的那枚 A 的配色，CSS 靠它选 `sunauto` / `moonauto`。不用 `[data-theme-mode="auto"]` 当门控 —— 那是持久状态，挂上去每次刷新、每次系统换色都会重播。
- **两处触发**：点进自动（`intro = next === 'auto' && !reduceMotion.matches`）、自动态下系统换色（回调里先 `apply(mode, false)` 再 `playAutoIntro(to)`）。后者才是「自动」真正发生的时刻，不播的话用户完全看不到它在做什么。降低动效时两处都不写属性，CSS 里再兜一层 `animation: none`。
- **三段动画**：目标图标走 `theme-handoff`（1 → 0.55 淡出 → 末段落位），A 走 `theme-auto-flash`（展开 → 停约 285ms → 收回），非目标图标按在台下。两段的 `0% / 100%` 恰好等于各自静态值，属性撤掉那一帧没有跳变。总长 460ms，与整页揭示同量级。
- **无头采样抓到并修掉的坑**：系统换色会同时改 `data-theme`，旧图标的 opacity transition 正在往 1 跑，前约 100ms 两枚普通图标一起亮。给非目标图标补 `transition: none` 后消失。
- **稳定态简化**：亮哪一枚只看 `data-theme`，不再看 `data-theme-mode`。于是「跟随 · 系统深」与「手动深」静态外观完全一致 —— 取舍是模式只能靠页脚 `Auto · ` 与 aria-label 说明，图标不再硬挤一个 1x 下读不清的字母。这也让 22:52 之前七版「让 A 常驻」的尝试彻底退场。
- **无头实测**（1200×800、DPR1，逐帧读 computed opacity）：进自动 `moon 1 → moonauto 1（t=110/250）→ moon 1（t=580，门控已撤）`；系统转浅 `sun 1 → sunauto 1（t=250）→ sun 1（t=590）`；降低动效换色不写门控、直接落到目标图标。全程没有两枚同亮。
- **验证**：`npx vp check` 通过（103 文件格式 / 92 文件 lint 类型）；`npx vp test run` 49 文件 / 415 项全过（新增「进入自动时闪一次 A」一组）；`npm run build` 通过；`check:cls` drift 0、非目录 CLS ≤ 0.0016。

## 2026-12-18 23:15 标签图标出深浅两版，跟着网站主题切换

- **需求**：嘉哥要求浏览器标签图标做深色 / 浅色两版，跟随网站主题切换 —— 不是跟随系统，是跟随 `data-theme`，所以 `<link media="(prefers-color-scheme)">` 那条路不能用（手动档会被系统带偏）。
- **两版同构**：新增 `site-light.svg` / `blog-light.svg` / `nook-light.svg`，几何 path 与深色版逐字相同，只换配色：墨底渐变 → 纸底 `#f4faf8 → #e2f0ec`，亮青线 `#7fe3cc` → 深青线 `#0b5f57`（light 主题的 `--primary-text`），边线 `#0f766e`。在浅色标签栏里不会出现深块配淡线的低对比。
- **模板只加一个属性**：八页的 `<link rel="icon">` 加 `data-light="…/*-light.svg"`。深色路径不重复写 —— `theme.ts` 的 `applyFavicon()` 把浅色路径去掉 `-light` 就是深色版；八页各自的相对深度（`assets/…` / `../assets/…` / `/assets/…`）也原样保留。
- **首帧**：`theme.js` 在 `<head>` 同步跑，那一刻 `<link rel=icon>` 常常还没解析。`apply()` 里能换就换，`DOMContentLoaded` 再补一次；之后每次 `apply()` 自动对齐，手动切换 / 系统换色 / 跟随三态都覆盖。
- **边界**：`apple-touch-icon` 仍是深色 SVG 生成的 192×192 PNG（`pnpm icons --check` 三枚全过）；`public/404.html` 不加载主题脚本，保持深色版，不假装会切。
- **回归防线**（`icon-links.test.ts` 从 4 项增到 7 项）：八页 `data-light` 指向真实文件、且与 href 只差 `-light`；三枚浅版与深版 path 逐字相同且换成纸底深青；`theme.ts` 的 `applyFavicon` 有 DOMContentLoaded 补位。
- **无头实测**：首页跟随·深 → 手动浅 → 手动深 → 跟随·深 → 系统转浅，五步 href 与 `data-theme` 全程一致；八个构建产物页的深浅两版图标 fetch 全部 200，静态 404 保持 `site.svg`。
- **验证**：`npx vp check` 通过；`npx vp test run` 49 文件 / 418 项全过；`npm run build`、`check:cls`（drift 0）、`build-site-icons --check` 全绿。

## 2026-12-19 15:35 筛选面板：栏目身份、热度分层、平板限宽、统一搜索

- **栏目身份**：嘉哥指出两页标签池除「篇 / 个」外几乎一模一样，滚到长尾时无从分辨在哪一页。在 `renderFilterPanel` 计数行前加一枚 14px 栏目图标（博客折角稿纸 / 小窝收纳盒），`--ink-3` 静默色、`aria-hidden`。关键在位置：`.list-filters-head` 不在 `.list-filters-scroll` 里，滚到底部时它是唯一还在的身份锚点；分面标题会跟着滚走。
- **热度分层**：标签按 count 降序，实际分布是 3×1、2×2、1×23。逐标签画线会把 30px 行切成碎片，只在「≥2 → 1」那一处插一条跨两列的淡线（标「长尾」）—— 热门三枚与长尾 23 枚之间一个停靠点。这条线是构建期静态结构，客户端重算 count 时不跟着动：它标的是「原本的长尾从哪开始」，不是实时热点，避免筛选时标签跳来跳去。
- **先修布局节奏**：`is-wide` 阈值 80 → 112px。80px 那版让「大规模软件开发」(91px) 也跨整行，把两列网格打断；收窄后它回到两列，只有真正放不下的才跨行。两列节奏不断比加任何分割线都有效。
- **平板限宽**：截图里 1100px 抽屉 `left/right: 0.5rem` 铺满全屏，两列标签各 500px、计数被推到两端、行高虚高。改成 `width: min(560px, calc(100% - 1rem))` + `translateX(-50%)` 居中。无头实测三档：1100/768 面板宽 560、chip 宽 258，390 手机档面板 375、chip 166，三档都无横向溢出且分界线/栏目图标都在。
- **取消分面内搜索**：导航搜索过滤卡片（`data-search`：标题+摘要+标签），标签池搜索只隐藏标签按钮（`button.hidden`）—— 职责不同但同名，用户视角就是两个搜索框互相干扰。删掉标签池搜索的 DOM / 客户端分支 / CSS，找标签与找内容都归导航搜索。26 个标签已按热度排序 + 一条长尾分界，扫读成本很低。
- **验证**：`npx vp check` 通过（103 文件格式 / 92 文件 lint 类型）；`npx vp test run` 49 文件 / 422 项全过（list-filters 从 10 项增到 13 项）；`npm run build`、`check:cls`（drift 0）全绿。

## 2026-12-19 15:45 两列标签拉开列间距，用呼吸代替竖线

- **量出来的问题**：默认 `gap: 2px` 时，左列数字的右边缘到右列标签的左边缘只有 **22.8px**（约 1.75 个中文字宽）。同一行里标签与数字是 `space-between` 拉开的大空白，两列之间却这么窄，读起来像「1 代码规范」连成一组。
- **不画竖线**：这两列按计数降序流式排列，是一个连续列表，不是两栏表格。竖线既伪装结构，又会劈开选中态的整行 `--wash-accent` 底色。嘉哥问「要不要微弱分割」，答案是**用空间分组，不用线**。
- **做法**：`.filter-values` 的 `gap: 2px` 拆成 `column-gap: 10px` / `row-gap: 2px`。无头实测 1100px 档数字到下一标签 **22.8 → 30.8px**、390px 档 **29.5px**；chip 宽只从 258 收到 254（手机 166 → 162），两档都无横向溢出。行距保持 2px，两列仍是连续块。
- **验证**：`npx vp check` 通过；`npx vp test run` 49 文件 / 423 项全过（新增「列间距与行距分离」一条）；`npm run build`、`check:cls`（drift 0）全绿。

## 2026-12-19 16:55 已选 chip 移到分面标题右侧，选中不再撑高面板

- **问题**：嘉哥指出选中标签时「上下宽度会变动」。无头实测桌面 1440 从 **550 → 587.6px（+37.6）**。两处来源：面板顶部那行 `.list-filters-selected` 选中才出现（chip 21.9px + 0.7rem 间距 = 33.1px），以及「清除全部」从 hidden 出现把头部从 26.1 撑到 30.6px（+4.5）。平板 / 手机因 sheet 本身定高看不出跳动，头部其实同样在变。
- **第二问**：那枚 chip 没必要独占一行，放到「标签」标题右侧即可。这顺带修了归属：小窝有「分类 + 标签」两个分面，原来顶部一行把所有已选混在一起，现在各自回到自己的标题旁。
- **定案**：构建期在每个 `.filter-facet-head` 里放一个 `.filter-facet-selected` 槽（按分面 key 索引）；客户端 `updateSelected()` 按分面原始顺序填 chip，选中先后不改变位置，抽掉一枚时余下不换位。点击委托从已删掉的那行改挂在整个 panel 上。槽与 chip 都不换行：最多两枚，再多折成 `+N`（`title` / `aria-label` 列出余下项）。
- **锁高**：`.list-filters-head` 锁 31px（含「清除全部」出现的情况），`.filter-facet-head` 锁 20px、触屏 24px；chip 18px / 24px。三档无头实测 1440 / 1100 / 390 在选中 0 / 1 / 2 / 3 项时 `panelH`、`headH`、`facetHeadH` 全部恒定；chip 与标题同一行、右对齐、无裁切、无横向溢出；点 chip 能移除并同步 URL。
- **取舍**：chip 现在在滚动区内，滚到长尾时会跟着滚走 —— 但头部仍有实时计数与「清除全部」，身份与状态不丢。这是「chip 贴着分面标题」这个位置的必然结果。
- **验证**：`vp check`、49 文件 / 424 项测试、`npm run build`、`check:cls`（drift 0）全绿。

## 2026-12-19 17:20 标签列间加 1px 小竖线，平板抽屉改三列

- **两问**：① 导航（坞）里「页面入口 | 操作」之间那条 1px 小竖线，能不能用在两列标签之间；② 平板抽屉里两列标签各 250px 太疏，一行能不能多放几颗。
- **列线**：沿用导航 / 坞那条压痕 —— 1px 宽、两端淡出、高度 46%（30px 行约 14px、44px 触控行约 20px），落在 10px 列沟正中（`right: -5.5px`），不碰两边各自的选中底色，所以不是把流式列表变成表格线。只在「这一行右边还有下一颗」时画：构建期 `gutterFlags()` 先把跨整行的元素（长尾分界、`is-wide`）当换行，按行分组后给非行尾 chip 打 `.is-left`（2 列）/ `.is-mid`（3 列）；一行只剩一颗（如分面只有一项）不画线。两类同时挂在一颗上是常态，默认 2 列先关 `is-mid` 再开 `is-left`、3 列断点反过来写，靠书写顺序取胜。
- **三列**：面板宽 = `min(560px, 100% - 1rem)`，视口 ≥496px 时可用宽 ≥480px，故断点取 496–1279 用三列。实测 chip 宽：1100 / 600 三列 166、496 三列 139、495 两列 213、390 两列 162；「大规模软件开发」(91px) 在三列下完整显示不截断。桌面 240px 栏仍两列（chip 102，长标签照旧省略），手机两列（chip 162）。
- **实测**：1440 / 1100 / 600 / 390 与 496 / 495 边界上，竖线数量与「每行颗数 − 1」逐行相符（1440：12/12、1100：17/17、390：12/12），无横向溢出。
- **教训**：一条 `::after` 同时挂 `.is-left.is-mid` 两颗类时，默认的 `is-mid { display:none }` 会把 2 列该显示的线一起灭掉（实测 1440 只剩 4/12 条）；display 的开关必须靠两条同特异性规则的先后顺序，不能先合并选择器再单独关一类。
- **验证**：`vp check`、49 文件 / 425 项测试、`npm run build`、`check:cls`（drift 0）全绿。
