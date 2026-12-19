# cmixed-homepage

个人主页，集成了技术博客与资源小窝 —— 纯静态、零框架，构建产物直接部署到 GitHub Pages。

在线访问：<https://cmixed.github.io>

| 页面 | 内容 |
| --- | --- |
| 主页 `/` | 关于（含技能）、项目、博客 / 资源预览、联系方式 |
| 博客 `/blog/` | Markdown 文章、目录、代码高亮、Mermaid、标签筛选、实时搜索、RSS |
| 资源小窝 `/nook/` | `code` / `doc` / `tool` / `website` 四类资源的下载或外链，详情页支持 Markdown 正文 |
| 404 | 主站、博客、资源各一套，与正文共用同一套导航与材质 |

## 技术栈

- **工具链 / 命令**：Vite+（`vp` CLI，统一 Vite 8 / Rolldown / Oxlint / Oxfmt / Vitest）；全站命令以 `vp` 为准
- **包管理器**：pnpm 12（`vp install` 在底层调用；`packageManager: pnpm@12.14.0`）
- **运行时**：Node ≥ 22.18（CI 使用 24）
- **语言**：TypeScript 7；前端零框架，无运行时依赖
- **样式**：原生 CSS，深色 / 浅色双主题，无预处理器
- **Markdown**：marked（自定义扩展，支持 `==高亮==` 语法）
- **数据**：主页项目 / 技能用 JSON（Vite 原生 import）；季度总结用 TOML（`smol-toml`，仅构建期读取）
- **图表**：pele（`mermaid` 代码块在构建期渲染成内联 SVG，配色跟随主题变量）
- **图片处理**：sharp（PNG → AVIF 转换）
- **语法高亮**：highlight.js（按需构建，仅包含实际使用的语言）
- **测试**：Vitest（由 Vite+ 提供）
- **Lint / 格式化**：Oxlint + Oxfmt（由 Vite+ 提供）

## 主要特性

- 前端零框架：原生 DOM API + Canvas 实现全部交互，无运行时依赖，产物只有 HTML / CSS / 少量 JS
- 自定义 Markdown 博客引擎：目录（长文自动折叠）、代码高亮、Mermaid、阅读时长与字数统计、置顶、上一篇 / 下一篇、RSS、标签筛选
- 自定义资源下载中心（nook）：分类 + 标签筛选、置顶、文件下载或外链访问、详情页 Markdown 正文
- 博客与资源列表支持实时搜索（标题 / 摘要 / 标签 / 分类），可与多选标签 / 分类筛选叠加；文章阅读页的 dock 搜索键打开目录并按标题过滤；索引在构建时写进列表项的 `data-search`，纯前端、无后端
- 图片 AVIF 优先：构建脚本把文章图片转成 AVIF；图表（`mermaid` 代码块）在构建时渲染成内联 SVG —— 不占图片请求、浅深色共用同一份 DOM，运行时零渲染开销
- 深色 / 浅色主题切换（localStorage 持久化）：主题钮是**三态** —— 跟随系统 / 手动浅 / 手动深，点一次换下一态；钮上稳定态只有两枚图标（☀ / ☾），不管来源是手动还是跟随；另两枚「细环 + 实心 A」（闭环 = 浅、右上开口的环 = 深）只在进入跟随的那一刻闪一次做过渡，A 用实心才在 18px 下留住字腔，动画结束即收回，所以「配色 + 来源」一眼都在；跟随时听 `prefers-color-scheme`，选过手动态之后不再被系统换色覆盖；浏览器标签图标也有深浅两版（同构几何、只换底色与线色），跟着同一套配色切换
- 全站导航栏统一：主页、博客列表 / 文章、资源列表 / 详情、三套 404 页共用同一套 58px 高的 sticky 导航（同一材质层、同一内边距断点）；导航左组写 URL slug 的大写形态（BLOG / NOOK），中文全称（个人博客 / 资源小窝）沉在底部坞的标签与 `aria-label`；右组只留设置与主题，设置面板管坞 / 置顶标记 / 坞内页面入口 / 右侧大纲的显隐，以及弹窗导轨「点完是否立即收起」（深浅不占面板里的行，交给主题钮的三态）；极窄屏（≤360px）自动让位
- 可访问性与动效降级：语义化标签与 aria 标注（主题开关 / 搜索 / 搜索清除 / 设置 / 弹窗导轨都有可读名称）、键盘可达；动效统一完整播放（不再提供站内「降级动效」开关），仅在系统开启 `prefers-reduced-motion` 时降级 —— 漂移、掠光、指针特效层全部停掉（`src/client/cursor.ts` 直接不启动），hero 打字机也不再逐字循环、直接显示首句（CSS 管不到 JS 定时器，`main.ts` 里单独短路）；系统开启 `prefers-reduced-transparency` 时则整体退回不透明表面并隐藏全部光效层
- 完整 SEO：OpenGraph、JSON-LD 结构化数据、各区块 Sitemap 与 RSS
- 页脚带两个悬浮框：**关于本站**（渲染 `README.md`）与**更新日志**（渲染 git 提交记录），内容在构建期定型、用原生 `<dialog>`，材质与卡片完全同源；跳转点是右侧浮动导轨（悬停 / 聚焦展开完整目录），关于本站列全部 `##` 节、更新日志列季度
- 底部居中的导航坞（跨页三颗 + 上下跳转 + 本页工具）与滚动条全站一套：前者由 `src/client/fab.ts` 在主页、博客、资源小窝注入，图标是内联 SVG；后者按深浅主题换色，整页是一条不占布局的浮层条（`src/client/scrollbar.ts`），弹窗正文 / 代码块 / 表格是同形制的系统 thin 条，都不再出现系统灰条或轨道槽；顶部不再有阅读进度条（右侧滚动条 + 区块标题图标已经给出位置感）
- GitHub Actions 自动执行 `vp check` + `vp test`、`vp run build` 并部署到 GitHub Pages

## 设计说明

全站共用 `src/style.css` 里的一套 token 与材质；页面级内联样式只负责布局，颜色与材质都从 token 取。本表只列**当前生效的规则**；每条规则为什么这么定、实测数据与被否掉的方案，见 [`docs/design.md`](docs/design.md)。

### 当前规则（速查，截至 2026-12-09）

2026-11-29 统一了全站的光影语言、导航簇与浮坞，2026-11-30 又把卡片收成一套结构、页脚收紧，统一了日期色相、联系卡光影与列表统计牌，并删除第二强调、给资源详情补上相关资源侧栏；2026-12-09 撤掉导航右组五个锚点、把坞 / 置顶 / 页面入口收进设置面板，把两个弹窗的跳转点改成右侧浮动导轨，并把列表筛选重构成共享的分面工作台。**当前生效的规则集中在本表**；历史判断与实测过程见 [`docs/changelog.md`](docs/changelog.md)，旧结论以本表与 [`docs/design.md`](docs/design.md) 为准。

| 部位 | 当前规则 | 关键 token / 阈值 |
| --- | --- | --- |
| 小标签、胶囊、按钮 | 「体 + 顶部 1px 受光」，**不画整圈描边**；层级靠体实度 + 字亮 + 尺寸，hover 只加深体；颜色边框只留给输入框 / 焦点环 | `--chip-plate` / `--chip-veil` / `--skill-fill` / `--btn-sheen` 与各自的 `*-sheen` |
| 浅色受光 | 不再用高浓度纯白：静止 ≤ 0.66、hover ≤ 0.80，且带青调（浅底本来就亮，0.78 / 0.9 在 30–49px 的控件上会读成白胶带）；更新日志的 hash / 分类 / 季度小牌再降一档哑光 | `--chip-plate-sheen` 0.52 / `--btn-sheen` 0.50 / `--chip-veil-sheen` 0.42 / `--skill-sheen` 0.52 / `--dock-key-sheen` 0.38 / `--matte-sheen` 0.22 |
| 选中 / 高亮态 | 轻微上下渐变的实心底 + 弱顶受光 + 米白字，不再是平涂青加 32% 白光 | `--accent-fill` / `--accent-ink` / `--accent-sheen`（暗色底 `#11665f`） |
| 强调色 | **全站只保留一套青绿**：选中、导航、日期动作、复制、下载都走青绿 / 中性；动作靠图标、文案与 hover 区分，不再维护第二强调色 | `--accent-fill` / `--ink-accent` / `--stamp-*` |
| 文章阅读页 | **半透明玻璃 scope**：正文取更暗的 `--surface-glass`、目录取更浅的 `--surface-glass-toc`，只靠明度分层；顶部受光向下淡出，边缘不发光、不描边、不投硬影；域只覆盖角色，列宽不变，详情页面板自行让出导航间距；scope 外导航 / 坞 / 页脚仍青绿 | `--glass-*` / `--surface-glass` / `--surface-glass-toc` |
| 列表筛选栏 | 分面工作台：博客按标签，资源小窝按分类 + 标签；分面内多选 OR、分面间 AND，计数随搜索 / 其他分面实时更新，URL 同步（旧 `?tag=` 兼容），状态行数字强调（`8 篇`）、已选 chip 贴在分面标题右侧（最多两枚 + `+N`，选中不改面板高度），加「清除全部」。桌面 ≥1280 左侧 240px 托盘、值区索引网格（桌面 / 手机两列，平板宽抽屉三列；超长标签才跨整行），列间 10px 沟正中一条 1px 淡竖线（只画在右边还有一枚的行），计数前挂栏目图标、热度断层处一条淡线；分面内不再自带搜索，找标签与找内容都归导航搜索；≤1279 由坞里的「筛选」打开定宽 560px 的底部 sheet（≥496px 视口三列、以下两列，44px 触控行，平板不再铺满全屏）；当前项常显，无长尾折叠。筛选只藏卡片，页容器 `width:100%`、资源网格 `auto-fill` 保留空轨道 | `src/lib/filters.ts` / `src/client/filters.ts` / `#filterPanel` / `#filterToggle` |
| 导航中段本页信息 | 博客文章页 ≥768、资源详情页 ≥640；与搜索框同档的 34px 胶囊 + 半透明底盘 `--surface-nav-meta`（暗 0.28 / 浅 0.42，薄纱）。标签全量、容器随剩余宽度伸缩，放不下只裁标签区（更新于 / 阅读时长 / 字数始终显示），溢出时悬停整簇弹出完整标签 + 元信息浮窗；标签 0.72rem / 元信息 0.75rem。博客 ≥768 正文头部 meta 撤掉、避免与导航重复，≤767 导航收起、正文接回；资源详情 ≥640 导航 / <640 正文互补 | `.nav-meta` / `.nav-meta-tags` / `.nav-meta-info` / `.nook-detail-meta` |
| RSS | 只在页脚文字链接，四个页面导航里的圆形图标全撤 | `<link rel="alternate">` 仍保留，阅读器照旧能发现 |
| 导航右组 | 主页**只留设置 + 主题**（五个本页锚点与移动端抽屉已撤）；列表 / 文章 / 详情页仍是本页工具 + 设置 + 主题。区块标题前的小图标仍跟着滚动点亮；设置钮管「显示坞 / 显示置顶标记 / 显示坞内页面入口 / 显示右侧大纲 / 点完目录就收起」五行，深浅改由主题钮的三态承担（跟随时是「环 + A」，见上文主题钮一条） | `.nav-tools` / `.settings-toggle` / `.nav-settings` / `.settings-row` |
| 底部导航坞 | 16px 浅托盘 + 38px / 10px 图标格，静止透明、hover 与当前页才浮出浅键；只有「跨页 \| 本页动作」一道压痕；浅色托盘顶光 0.58、浅键 0.42；设置里可单独收起跨页三颗 + 详情页返回键 | `.fab-group` / `.fab-dock-btn` / `.fab-dock-page` / `.fab-dock-page-end` / `--dock-sheen` / `--dock-key-sheen` |
| 资源详情页 | 返回列表与「访问网站 / 下载」都进坞，正文不再重复；下载与网站共用青绿 hover；`O` 打开网站 / `D` 下载文件；头部按博客的「标题 → 导语 → byline → 正文」收口；宽屏左侧加一块「相关资源」托盘（复用博客目录玻璃，当前项青条，同分类优先） | `back` / `website` / `package` 图标 / `.nook-related` |
| 品牌字 | `cmixed` / `BLOG` / `NOOK` 同一条等宽字体栈，栏目入口 600 / 0.04em | `--nav-logo-font` |
| 关于本站 / 更新日志 | 标题栏不再放横排胶囊：跳转点收成右侧浮动导轨（短横 + 悬停 / 聚焦展开完整目录），更新日志列季度、关于本站列 README 全部 `##` 节；**鼠标点完一行面板收起、焦点回短横**（Esc 同样收起且不受开关约束），设置里的「点完目录就收起」可以关掉这个行为；标题居左、更新于 / 提交数小字贴关闭钮左侧右对齐；季度胶囊、分类标签、hash 仍「体 + 哑光受光」 | `.site-modal-actions` / `.outline-dash` / `.outline-panel` / `.is-dismissed` / `.changelog-quarter-group` / `.changelog-type` / `.changelog-hash` |
| 卡片结构 | 只剩一套 `.card`：`data-kind`（home / blog / nook）× `data-surface`（preview / list）决定特化，由 `src/lib/card.ts` 一处渲染 | `.card` / `.card-head` / `.card-desc` / `.card-tags` |
| 卡片标签行 | **时间块 → 数据块（阅读时长 / 体积）→ 标签 → +N**；时间块固定在行首、显示 `YY·MM`（`26·11`，跨卡片竖向对齐成一列），年与月同为 600、字号与标签同档；**资源卡的时间块兼作下载 / 访问入口**：纯信息用淡青 `--stamp-soft-*`，兼动作才升到实心青 `--stamp-fill`；全部标签等宽，宽度不再量化 | `.card-tag` / `--time` / `--data` / `--more` / `--action` |
| 置顶卡 | 渲染器补回 `is-pinned` 类：顶部 accent 色带常亮 0.72、一圈 1px 青缘、外侧一层淡辉光；hover 仍只改 rim / 抬升，不跳尺寸 | `.card.is-pinned` / `--card-rim-pin` / `--card-glow` |
| 右上角角标 | 一张卡只有一枚：项目 = 语言 / 平台（带版本），资源 = 分类（中性图标），博客 = 借首标签；**借了就从标签行摘掉** | `.card-attr` / `.card-attr--category` / `cardAttribute().fromTag` |
| 整页滚动 | 文档级过卷关闭：触摸板在页顶 / 页底继续外拖，不会把整页连同 sticky 导航一起拖动；边界回弹只留站内 `main` / `footer` 的 6px | `html { overscroll-behavior-y: none }` |
| 页脚 | **全站五页共用一条规则**：状态条而不是第二个内容区，一行字左右分置，上下内边距各 1.15rem；**永远是文档最后一行**（body 纵向 flex + `margin-top: auto`，收起浮窗 `display: none` 不撑高）；**宽屏不为坞预留**（坞在正中、文字在两侧），≤768 才按坞高 + 间隙 + 1rem 让位（坞收起时同样收回）；分隔是渐变 `::before` 压痕，不是 `border-top` | `--dock-h` / `--dock-gap` / `html[data-dock-hidden]` / `footer` 的 padding 与 `body` flex 规则 |
| 指针特效 | 一束光：光核 + 余晖 + 速度尾迹 + 点击脉冲，全部 DOM `transform` / `opacity`；卡片受光走独立覆盖层，不再重绘卡片背景；深浅各一套 `--fx-*` token | `.fx-core` / `.fx-afterglow` / `.fx-streak` / `.fx-pulse` / `.card-glare` / `--fx-*` |
| 文章标题搜索 | 文章阅读页 dock 新增搜索键 `#tocSearchToggle`：打开左侧目录并聚焦 `#tocSearchInput`，按当前目录标题即时过滤成结果列表；点结果跳转，手机点结果后收起抽屉；不改目录原有展开状态 | `.toc-search-results` / `#tocSearchToggle` / `#tocSearchInput` |
| 浮动大纲 | 右侧一条短横导轨（`outline.ts` 编进 `ui.js`）：贴着正文 / 区块内容框右缘 10px，**避开右侧 10px 滚动条**（窄桌面收成 16px 短横、退到 4px 下限）；一格一个标题、当前节强调色（10×3 的圆头小棒 → 当前 22×4），**已读段亮一档、不换色相**；指针扫过高斯衰减伸长（宽 10→26、厚 3→4.5），停住 420ms 展开完整大纲，面板滚动条与弹窗 / 代码块共用同一套皮肤。**一格就是一条短横的 hit 区，中间没有缝**（`gap: 0`，16px 一格）—— 缝会吞掉 `pointermove`；面板里移动不重算波峰，`jump` 后钉住那一格到用户真滚。只做导轨不做底板，浮层实色；**与左侧目录托盘并存**；≤1023px 收成 16px 短横，**触屏也出**（14px 线 / 22px 格 / 12 格），仅打印与设置开关让它隐藏；标题 < 3 或页面 < 1.6 屏也不出；首页除五个大节外再采一层二级格（实测 12 格）；首次滚动 / 指针移动才创建，最多等 1.2s | `--outline-base` / `--outline-extra` / `--outline-right` / `--grow` / `.outline-rail` / `.is-compact` / `[data-outline]` |

回归断言分散在 `nav-meta-rss.test.ts`、`fab-dock.test.ts`、`changelog-layout.test.ts`、`list-filters.test.ts` 等文件。**改任何一处视觉，除了在 [`docs/changelog.md`](docs/changelog.md) 末尾追加演进记录，还要回头修订 [`docs/design.md`](docs/design.md) 里描述当前状态的段落；本表有变化时同步本表** —— 只追加日志会让正文停在旧版本，后来者照旧结论改代码就会踩坑。

## 项目结构

```text
├── src/
│   ├── main.ts          # 主站交互：主题接线、导航、搜索、项目与技能渲染、悬浮框（页脚 + 首页入口）
│   ├── client/          # 全站共用的经典脚本源码（TS）：theme / cursor / search / sort / filter-panel / fab / scrollbar / keys / caret / focus-scroll / card-popover / card-preview / card-action / outline
│   ├── style.css        # 全站样式、Mica Alt 材质与 Markdown 正文排版（.md-body，token 的唯一来源）
│   ├── data/            # projects.json / skills.json / quarter-summaries.toml（主页卡片与季度总结的内容源）
│   ├── __tests__/       # 单测：构建工具、图标、站点元数据、技能与项目 id 的一致性，以及导航 / 筛选 / 浮坞 / 弹窗材质的回归（nav-meta-rss.test.ts、fab-dock.test.ts、changelog-layout.test.ts 等）
│   └── lib/             # 卡片渲染 card.ts、构建工具（front-matter / 模板 / 日期 / git）与图标单一来源 icons.ts
├── blog/
│   ├── post/            # Markdown 文章（可在同目录放 asset/ 图片）
│   ├── template/        # 文章页、博客 404 模板
│   ├── index.html       # 博客列表页骨架（筛选项与卡片由 build.ts 注入）
│   ├── build.ts         # 生成列表、文章页、RSS、sitemap 与供主页用的 data.json
│   ├── build-hljs.ts    # 按实际用到的语言裁剪 highlight.js
│   ├── vendor/          # 裁出来的 highlight.js 与明暗两套主题（自托管，不进打包图）
├── nook/
│   ├── file/            # 资源：<category>/<slug>/index.md（+ 附带文件）
│   ├── template/        # 详情页模板
│   ├── index.html       # 资源列表页骨架（分类 / 标签筛选同上）
│   ├── 404.html         # 小窝自己的 404 页
│   └── build.ts         # 生成列表、详情页、RSS、sitemap 与 data.json
├── public/              # 原样拷到站点根 —— 这里的目录结构就是 URL 结构
│   ├── 404.html         #   /404.html（GitHub Pages 只认这个路径，挪走就没有自定义 404）
│   ├── robots.txt       #   /robots.txt（爬虫只读根目录）
│   ├── sitemap.xml      #   /sitemap.xml（sitemap index，由 robots.txt 声明）
│   ├── sitemap-pages.xml #  /sitemap-pages.xml（首页等静态页）
│   └── assets/          #   站内引用的图：og-image.png / icons/ / 签名 / 头像
├── scripts/             # 构建期脚本：都由 vp 调起，不进前端打包图
│   ├── optimize-images.ts   # 源图（png / jpg / webp）→ AVIF；`--check` 只查不写，`--recompress` 重编码存量
│   ├── client-scripts.ts    # src/client/*.ts → dist/{theme,cursor,ui,list}.js（固定文件名，按共用场景分组）
│   ├── icon-tokens.ts       # HTML 里的 {{icon:…}} → 内联 SVG（首页 Vite 入口）
│   ├── site-meta.ts         # README + git log → dist/site-about.json / site-commits.json（页脚两个悬浮框）
│   ├── build-color-docs.ts  # style.css 的颜色 token → docs/colors.md（新增 token 未归组会报错）
│   ├── inline-tokens.ts     # 把暗色 token 注入 public/404.html（那一页不加载 style.css）
│   ├── build-brand-icons.ts # 语言 / 平台品牌图标 → src/lib/brand-icons.ts
│   ├── build-spring.ts      # 弹簧曲线采样成 CSS linear()，写回 style.css 标记区
│   ├── quarter-summary.ts   # 季度总结缺口检查（只列素材，不生成正文）
│   ├── check-markdown.ts    # markdownlint 包装（build 前跑一次 --strict）
│   ├── check-cls.ts         # 起本地服务 + headless Chromium 滚完全页，量真实 CLS 与文档高度漂移
│   └── og-image.ts          # 生成分享卡 public/assets/og-image.png
├── docs/                # standards.md 工程标准 / design.md 当前设计 / changelog.md 演进记录 / colors.md 色板（生成）+ compose/（归档）
├── index.html           # 主站入口
├── vite.config.ts       # 多页构建、HTML 入口、插件注册（client-scripts / site-meta）
└── tsconfig.json        # 源码一律 TS：vp check / tsc 覆盖 src、blog、nook、scripts
```

构建产物 `dist/` 不提交，结构大致是：

```text
dist/
├── index.html            # 主站
├── site-about.json       # 「关于本站」内容（README 渲染结果，构建期生成）
├── site-commits.json     # 「更新日志」内容（git 提交记录，构建期生成）
├── theme.js              # 四个固定文件名的经典脚本（不进打包图）
├── cursor.js             # 仅 public/404.html 这个独立页用
├── ui.js                 # cursor + fab + scrollbar + card-popover + card-preview + card-action + keys + caret + focus-scroll，全站主页面共用
├── list.js               # search + sort + filter-panel，博客 / 资源小窝列表页共用
├── assets/               # 打包后的 CSS / JS，外加 public/assets 原样拷来的图
├── blog/                 # 列表页、文章页、data.json、feed.xml、sitemap.xml、vendor/
├── nook/                 # 列表页、详情页、data.json、feed.xml、sitemap.xml
├── 404.html              # 来自 public/404.html
├── robots.txt
├── sitemap-pages.xml     # 首页等静态页
└── sitemap.xml           # sitemap index（pages / blog / nook）
```

`public/` 不是素材仓库，它的目录结构就是站点 URL 结构。所以只把**路径被约定死的**文件留在根目录（`404.html` 是 GitHub Pages 的约定，`robots.txt` / `sitemap.xml` 是爬虫的约定，`sitemap-pages.xml` 是 sitemap index 的子项），其余按用途收进 `assets/`：换目录就等于换 URL，而约定路径一挪就失效。

`blog/` 与 `nook/` 里只有页面自己的产物；四个脚本都在站点根，模板用 `../ui.js` 或 `/ui.js` 引用。以前每个子目录还会复制一份同名脚本，但没有任何页面引用它们 —— 现在只保留 `style.css` 这一份真正被 `href="style.css"` 用到的副本。

## 本地运行

环境要求：Node ≥ 22.18，以及全局安装的 Vite+（提供 `vp`，安装方式见 [viteplus.dev](https://viteplus.dev/guide/)）。`vp` 只是启动器，真正的工具链来自项目内锁定的 `vite-plus`，所以连装依赖也交给它，不需要单独记 pnpm 的命令：

```bash
# 安装依赖（内部调用 pnpm，尊重 pnpm-lock.yaml）
# prepare 会顺便把 git 钩子接上，不用再手动做一步
vp install

# 启动开发服务器
vp dev
```

`prepare` 脚本（`vp hooks enable --hooks-dir .husky`）在每次安装依赖后自动执行，所以新克隆只需装依赖、钩子就用上了。它做两件事：在 `.husky/_` 生成 git 钩子分发器（该目录自我忽略，不进仓库），并把 `core.hooksPath` 指向它（写在本地 `.git/config`，不随仓库分发）。

钩子由 `.husky/pre-commit` 定义，分发器会先把 `node_modules/.bin` 加进 `PATH`，所以它用的是项目内锁定的 `vp`，即使没装全局 Vite+ 也能跑。需要临时跳过用 `git commit --no-verify`；如果安装时用了 `--ignore-scripts`，手动补一次 `vp hooks enable --hooks-dir .husky` 即可。

### 在 VS Code 里跑测试（WSL）

命令行 `vp test` 不受影响；这里说的是 VS Code 的「测试」面板。它在扩展宿主里 `createServer().listen(0)` 起一个 WebSocket 服务 —— 不带 host 时 Node 只绑 IPv6 的 `::` —— 再让 worker 连 `ws://localhost:PORT`。WSL 生成的 `/etc/hosts` 通常只有 `127.0.0.1 localhost`（`::1` 绑在 `ip6-localhost`），于是 `localhost` 只解析到 127.0.0.1，连不上只监听 `::` 的服务：worker 报 `ECONNREFUSED`、退出码 1，扩展显示「could not load any config」。

`.vscode/vitest-localhost-ipv6.mjs` 是一个 preload：解析 `localhost` 时补一条 `::1`，Node 20+ 的 Happy Eyeballs 会在 IPv4 失败后自动回退。`.vscode/settings.json` 用 `vitest.nodeExecArgs`（`--import`，项目要求 Node ≥ 22.18，够新）把它挂到扩展拉起的 Node 上，只影响扩展的 worker，不改系统、也不影响 `vp test`。改完需要重载窗口（`Developer: Reload Window`），`nodeExecArgs` 只在扩展激活时读取。

永久方案是不用 preload：在 `/etc/wsl.conf` 写 `[network]` / `generateHosts = false`，自己维护 `/etc/hosts`（加 `::1 localhost`），然后 `wsl --shutdown` 重启。代价是每次改 hosts 要 root，而且整份 hosts 都得自己管；preload 不需要权限，也不会被 WSL 下次启动覆盖。

## 构建

```bash
vp run build
```

构建顺序：图片优化（PNG → AVIF）→ Vite 主站（含 `src/client/*.ts` → `dist/*.js`）→ highlight.js 裁剪 → 博客 → 资源小窝。产物输出到 `dist/`（主站 `index.html`、`blog/`、`nook/`、`assets/`），可直接静态托管。

## 内容维护

### 博客

文章放在 `blog/post/`，文件名或目录名就是 URL（中文会做 URL 编码，例如 `C++ API设计.md` → `/blog/C++ API设计.html`）；带图片时用目录形式 `blog/post/<slug>/<slug>.md` + `asset/`。

front-matter 写在文件开头：

```markdown
---
title: 文章标题
date: 2026-10-20
tags: [标签1, 标签2]
description: 列表页与搜索用的摘要
pinned: false
---
```

- 正文支持 `==高亮==`、表格、代码块、Mermaid（`mermaid` 代码块）
- 图片放 `asset/`，源文件可以是 png / jpg / jpeg / webp；`vp run optimize-images` 转成同名 `.avif`（q75 / effort 6，宽超过 1440 会等比缩到 1440），正文引用 `.avif` 即可。`vp run build` 不会代转，只跑 `check:images` —— 忘了转会直接构建失败
- 构建自动产出：列表页、文章页、上一篇 / 下一篇、`feed.xml`、`sitemap.xml`，以及主页预览用的 `data.json`

### 资源小窝

资源放在 `nook/file/<category>/<slug>/index.md`，`category` 取 `code` / `doc` / `tool` / `website` 之一；`nook/file/_template/index.md` 是可复制的模板。

```markdown
---
title: 资源名称
category: tool
description: 一句话描述
date: 2026-10-20
updated: 2026-10-25
file: example.zip       # 下载类资源；外链类改用 url
pin: false
tags: [标签1, 标签2]
---

这里是资源的详细说明，支持 Markdown 正文。
```

`file` 与 `url` 二选一；文件大小在构建时自动读取并显示。`date` 是创建时间（不写就取 git 最后提交 / 文件 mtime），`updated` 是更新时间、列表的「更新时间」排序读它（不写就等同创建时间）。

## 可用命令

**唯一入口是 `vp`。** 自带命令（`dev` / `check` / `test` / `fmt`…）直接 `vp <命令>`；需要多步串联的流程用 `vp run <script>`（可简写为 `vpr <script>`），跑的就是 `package.json` 里的同名脚本。

| 命令 | 说明 |
| ------ | ------ |
| `vp install` | 安装依赖（内部调用 pnpm，尊重 `pnpm-lock.yaml`） |
| `vp dev` | 启动开发服务器 |
| `vp run build` | 完整构建：图片优化 + 主站 + 博客 + 资源小窝 |
| `vp preview` | 预览构建产物 |
| `vp run blog` | 仅构建博客（含 highlight.js 裁剪） |
| `vp run nook` | 仅构建资源小窝 |
| `vp check` | 格式 + Lint + 类型检查 |
| `vp check --fix` | 自动修复格式与 lint 问题 |
| `vp run check:md` | 报告文章 Markdown 告警（markdownlint，规则见 `.markdownlint-cli2.jsonc`） |
| `vp run check:md:fix` | 自动修复可修复的 Markdown 告警（补齐括号内空格等） |
| `vp lint` | Oxlint 检查（`vp lint --fix` 自动修复） |
| `vp fmt` | Oxfmt 格式化（`vp fmt --check` 只检查不写入） |
| `vp run typecheck` | TypeScript 类型检查（`typecheck:watch` 监听） |
| `vp test` | 运行测试（`vp test watch` 监听模式） |
| `vp run optimize-images` | 源图（png / jpg / jpeg / webp）→ 同名 `.avif`，增量：已有且不比源图旧就跳过 |
| `vp run check:images` | 只查不写：有源图没转成 `.avif`（或比源图旧）就失败。`build` 里跑的是这个 |
| `vp run og-image` | 重新生成分享卡 `public/assets/og-image.png` |
| `vp run color-docs` | 从 `style.css` 重新生成 `docs/colors.md`（改色后必跑） |
| `vp run check:cls` | **构建后**量真实 CLS：滚完全页，报每页 CLS 与「滚动中文档高度的变化」 |

> **`vp build` 只跑 Vite。** 博客页、小窝页、highlight.js 裁剪是 `package.json` 里 `build` 脚本的后继步骤，所以整站构建必须用 **`vp run build`**；直接敲 `vp build` 会得到一个没有文章页和小窝页的 `dist/`。

> **文章 Markdown 由 `vp test` 守住。** `src/__tests__/markdown-articles.test.ts` 会用同一份配置检查博客、资源小窝与 README，pre-commit 和 CI 因此不需要额外的 Markdown 步骤；`check:md` 只负责人工报告与自动修复。构建脚本（`build` / `blog` / `nook`）仍会先跑一次 `check:md --strict` 做快速失败，紧急发布可用 `SKIP_MD_CHECK=1` 跳过。

## 工程约定

完整标准见 [`docs/standards.md`](docs/standards.md)；这里只列四条最容易踩的：

- **源码一律 TypeScript**：`src/`、`blog/`、`nook/`、`scripts/` 都在 `vp check` 内；`blog/vendor/highlight.min.js` 是生成物，属于唯一例外。
- **单一来源**：卡片只经 `src/lib/card.ts` 的 `renderCard()`，图标只来自 `src/lib/icons.ts`，材质与颜色只在 `src/style.css`；模板与组件不写第二份。
- **客户端脚本是固定文件名的经典脚本**：`src/client/*.ts` 由 `scripts/client-scripts.ts` 编成 `theme/cursor/ui/list.js`，不能有顶层 `import` / `export`。
- **动界面同时验证深浅两套主题**：颜色、边框、阴影全走 token；无头浏览器恒报 `hover: none`，桌面 hover 分支要注入样式或看真机。

## 兼容性

- 目标浏览器：近两年的 Chrome / Edge / Firefox / Safari（桌面与移动端）
- 渐进增强：不支持 `startViewTransition` 时用导航掠光代替圆形揭示；不支持 `backdrop-filter` 时退回近似不透明面板
- 系统偏好：`prefers-reduced-motion` 停掉漂移 / 掠光 / 指针特效；`prefers-reduced-transparency` 退回不透明表面并隐藏光效层

## 文档地图

| 文件 | 内容 | 什么时候读 |
| --- | --- | --- |
| [`AGENTS.md`](AGENTS.md) | AI / 协作者硬规则与命令入口 | 动手前先读 |
| [`docs/standards.md`](docs/standards.md) | 工程、视觉、内容、文档与交付标准 | 改代码 / 评审 / 交付 |
| [`docs/design.md`](docs/design.md) | 当前设计说明：每条规则的现状、理由与实测 | 改视觉 / 交互 |
| [`docs/changelog.md`](docs/changelog.md) | 按时间追加的演进记录（历史） | 查「为什么变成现在这样」 |
| [`docs/colors.md`](docs/colors.md) | 颜色 token 色板（脚本生成，勿手改） | 改颜色前后 |
| `docs/compose/**` | 一次性的计划与报告（归档） | 追溯历史任务 |

优先级：`AGENTS.md` > `docs/standards.md` > `docs/design.md` > `docs/changelog.md` > `docs/compose/**`。

## 部署

推送 `main` 分支后，GitHub Actions 使用 [`setup-vp`](https://github.com/voidzero-dev/setup-vp) 自动执行：

1. **check**：`vp check` → `vp test`
2. **build**：`vp run build`（图片优化 + 主站 + 博客 + 资源小窝）
3. **deploy**：部署到 GitHub Pages

## License

[MIT](LICENSE)
