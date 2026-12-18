import { BRAND_GLYPHS, type BrandKey } from './brand-icons';

/**
 * 站内图标的单一来源。
 *
 * 全站 UI 图标都是内联 SVG：24×24 画布、`currentColor`、1.7px 描边、圆头圆角，
 * 这样深浅主题不用各准备一份，也不会像字体字符 / 系统 emoji 那样在不同设备上
 * 换一张脸。
 *
 * **两类来源，边界清楚**：
 *   1. 界面图标（导航、坞、卡片分类…）= 本文件的 `ICONS`，手写的描边路径。
 *      它们表达的是「动作 / 类别」，用同一套线重与圆头，读起来是一个家族。
 *   2. 语言 / 平台标识 = `brand-icons.ts`（由官方图标包生成），**实心填充**。
 *      它们是品牌标识，读者靠形状认出「这是 Python / 这是 Windows」；做成描边字母
 *      就失去辨识度（第一版正是这么做的，实测认不出来）。所以这一类的例外是
 *      「实心 + 品牌形状」，但颜色仍走 `currentColor`，不与主题抢色。
 *
 * 构建脚本（blog/nook）、浏览器入口（main.ts）和 Vite 的 HTML 注入共用这里的
 * 字符串。HTML 里写 `{{icon:rss}}` 即可，`replaceIcons()` 会在构建时展开；
 * 需要 class 时写 `{{icon:search:search-icon}}`。
 */
export type IconName =
  | 'pin'
  | 'doc'
  | 'tool'
  | 'code'
  | 'website'
  | 'package'
  | 'search'
  | 'tag'
  | 'rss'
  | 'sun'
  | 'moon'
  | 'sunauto'
  | 'moonauto'
  | 'menu'
  | 'indent'
  | 'home'
  | 'back'
  | 'blog'
  | 'nook'
  | 'user'
  | 'folder'
  | 'mail'
  | 'eye'
  | 'chip'
  | 'model'
  | 'book'
  | 'layers'
  | 'copy'
  | 'external'
  | 'settings'
  | 'pages';

const ICONS: Record<IconName, string> = {
  // 置顶：图钉线稿（帽 + 身 + 针），和全站其它图标同一套描边。
  // 原来是 Material 的实心 push_pin —— 在所有线稿里像一块贴纸，12px 下也糊成一坨黑。
  pin: '<path d="M7.8 4.6h8.4"/><path d="M9.6 4.6v5l-2.8 3.2v2.4h10.4v-2.4L14.4 9.6v-5"/><path d="M12 15.2v4.2"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  code: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  website:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  package:
    '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  // 搜索跟其它图标一样走描边：原来那颗实心 Material 路径在导航里是唯一的实心，
  // 和 RSS / 标签 / 主题混排时像是从另一套图标里借来的。
  search: '<circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.3 4.3"/>',
  // 标签保留 lucide 的直角 + 尖角轮廓（圆角化后反而认不出是标签）；
  // 孔洞改成实心点并往内挪一格：描边圆在 14px 下糊成一团，贴着左上角也显得偏
  tag: '<path d="M20.59 13.41 12 22 3 13V4h9l8.59 8.59a2 2 0 0 1 0 2.82Z"/><circle cx="7.8" cy="8.2" r="1.9" fill="currentColor" stroke="none"/>',
  // RSS：点落在两条弧的圆心上（5,19），半径给到 2.4 —— 16px 下直径还有 3.2px，
  // 不会再缩成一颗看不清的灰粒；再大就会压到内弧上
  rss: '<path d="M5 10.4a8.6 8.6 0 0 1 8.6 8.6"/><path d="M5 5a14 14 0 0 1 14 14"/><circle cx="5" cy="19" r="2.4" fill="currentColor" stroke="none"/>',
  // 太阳：八条等长射线，收敛到 r=5.9→7.7，小尺寸下不会散成碎点
  sun: '<circle cx="12" cy="12" r="3.9"/><path d="M12 2.4v1.9M12 19.7v1.9M2.4 12h1.9M19.7 12h1.9M5.2 5.2l1.35 1.35M17.45 17.45l1.35 1.35M18.8 5.2l-1.35 1.35M6.55 17.45 5.2 18.8"/>',
  // 月亮：更饱满的月牙，缺口朝右上
  moon: '<path d="M20.4 14.6A8.7 8.7 0 1 1 9.4 3.6a6.9 6.9 0 0 0 11 11Z"/>',
  /* 跟随系统：**细环 + 实心 A**，同心的一枚图形。
     环读作「系统代管」，环里的 A 读作「自动」；闭环 = 日轮（浅），右上开口的环
     = 月牙（深），与 `moon` 开口同向。手动两态画光源本身，跟随两态画代管状态。

     跟随深为什么不沿用月牙：月牙的内弧总经过中心 —— 外圆 r=10、内圆 r=8、圆心
     偏 6 单位时，内弧距中心只剩 2 单位，而读成字母的 A 包围圆 r≈6。几何上放不下，
     所以跟随两态的外壳统一用环，深浅写在环的完整度上。

     为什么 A 改用实心：18px 下 A 高 11.2 单位（8.4px），描边 A 的字腔只剩 1px、
     又被自身 1.7 单位线宽吃掉，DPR12 采样实测是一颗楔形；实心的笔画 1.5 单位、
     字腔 2.4 单位（1.8px），1x 下字腔完整。环因此收细到 1.45 —— 整圈长曲线等宽
     时比短笔画重一档。外环外径 8.9 + 0.725 = 9.625，与 `sun` 射线外径 9.6 齐平。

     A 画成路径而不是 SVG 的 text：那要等字体加载，字重又随平台变。 */
  sunauto:
    '<circle cx="12" cy="12" r="8.9" stroke-width="1.45"/><path d="M12 6.4 7.4 17.6h2.2l1.1-2.6h2.6l1.1 2.6h2.2L12 6.4Zm0 3.6 1.05 2.4h-2.1L12 10Z" fill="currentColor" stroke="none"/>',
  /* 缺口环：pathLength 归一到 100，dasharray 切掉 26%（约 94°）；
     rotate(-30) 把缺口转到右上，round 线帽收出月牙的两个尖。 */
  moonauto:
    '<circle cx="12" cy="12" r="8.9" stroke-width="1.45" pathLength="100" stroke-dasharray="74 26" transform="rotate(-30 12 12)"/><path d="M12 6.4 7.4 17.6h2.2l1.1-2.6h2.6l1.1 2.6h2.2L12 6.4Zm0 3.6 1.05 2.4h-2.1L12 10Z" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  indent:
    '<polyline points="3 8 7 12 3 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>',
  /* 三个栏目图标与两处 favicon 同构 —— 房子带拱门 / 折角稿纸 / 等距收纳盒。
     内容统一落在 4.6~19.4 的方框内：blog 原先只有 9.6px 宽，在坞里比邻座瘦一圈。
     fab.ts 里还留着逐字相同的副本（客户端脚本走 esbuild transform 字符串拼接、
     不能 import），由 fab-dock.test.ts 钉住不许漂移 —— 改这里必须同步那边。 */
  home: '<path d="M4.6 11.8 12 4.6l7.4 7.2"/><path d="M6.9 10.4v9h10.2v-9"/><path d="M10.4 19.4v-3.4a1.6 1.6 0 0 1 3.2 0v3.4"/>',
  // 返回上一级：只画箭头不写文字，坞内气泡标签会给出「返回资源列表」全名。
  back: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  blog: '<path d="M4.6 4.6h9.2l5.6 5.6v9.2H4.6Z"/><path d="M13.8 4.6v5.6h5.6"/><path d="M8.4 13.4h7.2M8.4 16.6h5"/>',
  nook: '<path d="M12 4.6 19.4 8.6v6.8L12 19.4 4.6 15.4V8.6Z"/><path d="M4.6 8.6 12 12.6l7.4-4M12 12.6v6.8"/>',
  /** 关于：单人半身像（头 + 肩），比「信息 i」更贴近「这个人是谁」。 */
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M5.2 20.2a6.8 6.8 0 0 1 13.6 0"/>',
  /** 项目：打开的文件夹。比 <> 更稳 —— <> 已经有 code 图标在用。 */
  folder:
    '<path d="M3.6 7.2a2 2 0 0 1 2-2h3.1l2 2.2h6.1a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.6a2 2 0 0 1-2-2Z"/><path d="M3.6 11.2h16.2"/>',
  /** 联系：信封（封口 V 折）。 */
  mail: '<rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2.2"/><path d="m4.4 7.4 7.6 5.4 7.6-5.4"/>',
  /** 卡片预览：一只眼睛（看完整内容）。长边收进 4.6~19.4，扁是眼睛自己的形状。 */
  eye: '<path d="M4.6 12S7.7 6.4 12 6.4 19.4 12 19.4 12 16.3 17.6 12 17.6 4.6 12 4.6 12Z"/><circle cx="12" cy="12" r="2.4"/>',
  /* --- 卡片右上角的「语义兜底」 ---
     这四颗是 2026-11-29 补的：在那之前，凡是认不出品牌的语言标签（Assembly / LLM /
     软件 / EBNF）统统落到 `tag`，同一屏里四张卡右上角是同一个标签轮廓 —— 图形没有
     提供任何区分，读起来像「缺图」。补的不是装饰，是让每一种技术名词都有自己的形。
     线宽、圆头、24 画布与其余界面图标完全一致，不新增例外。 */
  /** 芯片：汇编 / 底层 / CPU。方框 + 八条引脚，16px 下仍是一个实心轮廓。 */
  chip: '<rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2"/><path d="M10 3.6v3.6M14 3.6v3.6M10 16.8v3.6M14 16.8v3.6M3.6 10h3.6M3.6 14h3.6M16.8 10h3.6M16.8 14h3.6"/>',
  /** 模型：三层节点连成的一张网。LLM / AI / 推理。 */
  model:
    '<circle cx="6" cy="7" r="2.1"/><circle cx="6" cy="17" r="2.1"/><circle cx="18" cy="12" r="2.1"/><path d="m7.9 8 8.2 3.2M7.9 16l8.2-3.2"/>',
  /** 书：翻开的双页。读书笔记 / 学习记录。 */
  book: '<path d="M12 6.6C10.4 5.1 8.3 4.5 4.2 4.5v12.9c3.9 0 6 .6 7.8 2.1 1.8-1.5 3.9-2.1 7.8-2.1V4.5c-4.1 0-6.2.6-7.8 2.1Z"/><path d="M12 6.6v12.9"/>',
  /** 层：三层堆叠。工程 / 架构 / 分层设计。 */
  layers:
    '<path d="m12 3.4 7.8 4.3L12 12 4.2 7.7Z"/><path d="m4.2 12 7.8 4.3 7.8-4.3"/><path d="m4.2 16.3 7.8 4.3 7.8-4.3"/>',
  // 联系卡的动作键：复制（两张叠纸）与「打开 / 新窗口」（箭头出角）。
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  external: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  /* 导航设置：三条滑杆；与 fab.ts 的副本逐字相同（客户端脚本不能 import）。 */
  settings:
    '<path d="M4.6 7h7.2"/><path d="M17.2 7h2.2"/><circle cx="14.6" cy="7" r="2.2"/><path d="M4.6 12h2.2"/><path d="M12 12h7.4"/><circle cx="9.4" cy="12" r="2.2"/><path d="M4.6 17h7.2"/><path d="M17.2 17h2.2"/><circle cx="14.6" cy="17" r="2.2"/>',
  /* 坞内页面入口：两张叠起来的页面。 */
  pages:
    '<rect x="4.6" y="5.6" width="9.8" height="13" rx="1.8"/><path d="M7.8 3.6h9.4a2 2 0 0 1 2 2v10.8"/>',
};

/** 全部图标根元素统一走描边（fill: none）；置顶也从实心改回线稿。
    唯一例外是跟随主题两枚里的字母 A —— 18px 下描边 A 的字腔会被自己的线宽填满，
    只有实心能读成字母（与品牌标识改用实心的理由同类，见 icons.test.ts）。 */
const ICON_NAMES = new Set<string>(Object.keys(ICONS));

const CATEGORY_ICONS: Record<string, IconName> = {
  doc: 'doc',
  tool: 'tool',
  code: 'code',
  website: 'website',
};

/**
 * 认不出品牌的技术标签 → 语义图标。键是标签原文（与 frontmatter / 资源数据里写的一致）。
 *
 * 只收「能稳定指向某一种形」的词；认不出来的仍然回落到 `tag`，不硬凑 ——
 * 兜底图标存在的意思就是「这是个标签，但我不知道它属于哪一类」。
 * 加词之前先问一句：这个形能不能让人在 16px 下不看 title 也猜个大概。
 */
const TAG_ICONS: Record<string, IconName> = {
  Assembly: 'chip',
  assembly: 'chip',
  x86: 'chip',
  汇编: 'chip',
  底层: 'chip',
  LLM: 'model',
  AI: 'model',
  模型: 'model',
  机器学习: 'model',
  软件工程: 'layers',
  工程化: 'layers',
  架构: 'layers',
  读书笔记: 'book',
  笔记: 'book',
  学习: 'book',
  软件: 'package',
  工具: 'tool',
  PC工具: 'tool',
  开发工具: 'tool',
  开发环境: 'tool',
  文档: 'doc',
  规范: 'doc',
  网站: 'website',
  EBNF: 'code',
  语法: 'code',
};

/** 标签的文字兜底：先按原文查表，查不到再用 tag。 */
export function tagIcon(tag: string): IconName {
  return TAG_ICONS[tag] ?? 'tag';
}

/* 置顶标记已改为 emoji（见 pinBadge），不再需要裁紧的视窗常量。 */

export function icon(name: IconName, className?: string, viewBox = '0 0 24 24'): string {
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

/** 小窝分类图标；未知分类回落到「包裹」，不再出现 emoji 兜底。 */
export function categoryIcon(category: string, className?: string): string {
  return icon(CATEGORY_ICONS[category] ?? 'package', className);
}

/**
 * 品牌标识（语言 / 平台）。与 `icon()` 的差别只有一处：**实心填充**。
 *
 * 品牌形状本身就是实心色块（Python 的蛇、C++ 的圆环、Windows 的四格），
 * 转成描边会立刻失去辨识度。所以这里 `fill: currentColor` + `stroke: none`，
 * 颜色仍跟着主题走，不会在青绿页面里蹦出蓝红紫。
 * viewBox 用各自的原生值（Windows 是 256×256，其余 24×24），不强行归一。
 */
export function brandIcon(key: BrandKey, className?: string): string {
  const glyph = BRAND_GLYPHS[key];
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} viewBox="${glyph.viewBox}" fill="currentColor" stroke="none" aria-hidden="true" focusable="false">${glyph.body}</svg>`;
}

/* ===== 置顶标记 =====
   2026-11-20 按要求从「方框 + 线稿图钉」改成 emoji 📌，并且移到卡片标题**最前面**。
   这确实和文档里「不用 emoji：彩色字形跨平台不一致、不跟 currentColor / 主题走」
   那条约定相反 —— 那次是为了让图标语言统一，这次是为了让置顶在标题行里一眼可见：
   原来是右上角一个小方框，标题单行省略之后它离标题反而更远。
   代价是 Windows / macOS / Android 各画一枚略不同的图钉；接受这个代价，
   因为它的作用是「扫一眼知道这条被置顶」，不需要和线稿图标同构。
   显隐由导航栏那颗开关控制（`html[data-pin-hidden] .pin-mark`），
   关掉之后置顶仍然靠卡片顶部的 accent 色带表达，不会失去信息。 */
export function pinBadge(): string {
  return `<span class="pin-mark" role="img" aria-label="置顶">📌</span>`;
}

/* ===== 语言 / 平台 → 品牌标识 =====
   两处数据来源都写成自由字符串（frontmatter 的 `language: C++`、projects.json 的
   `"language": "C++23"`），所以这里按**归一化前缀**匹配，并把剩下的版本号单独摘出来：
   `C++23` → 图标 cpp + 文字「23」。数据侧因此不用为每个版本各写一条映射。

   **映射表与素材表是两层**：这里认得十来种语言（「知识」），而 `brand-icons.ts` 只生成
   当前用到的（「素材」，体积考量见该脚本）。认得但没生成 glyph 时 `hit()` 返回 null，
   调用方回退到标签 —— 不会渲染一个空盒子。加一门语言因此是两步：映射加分支（若还不认得）、
   脚本 SOURCES 加一行并重跑。 */
function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

/** 把品牌名收窄成「确实有 glyph」的 key；没有就返回 null 交给回退。 */
function hit(key: string, version = ''): { key: BrandKey; version: string } | null {
  return key in BRAND_GLYPHS ? { key: key as BrandKey, version } : null;
}

/** 语言名 → 品牌图标 + 版本后缀。`C` 单独一次精确判断，否则 `css` 会被前缀误命中。 */
export function languageBrand(name: string | undefined): { key: BrandKey; version: string } | null {
  if (!name) return null;
  const v = normalize(name);
  // 版本号 = 品牌名之后剩下的数字 / 点号。`C++23` → '23'，`Python3.12` → '3.12'
  const tail = (re: RegExp): string => name.replace(re, '').replace(/[^0-9.]/g, '');

  if (v === 'c' || v.startsWith('c++') || v.startsWith('cpp')) {
    return hit('cpp', tail(/^[\s]*c\+\+|^[\s]*cpp|^[\s]*c(?![a-z])/i));
  }
  if (v.startsWith('python') || v === 'py') return hit('python', tail(/^python|^py/i));
  if (v.startsWith('rust') || v === 'rs') return hit('rust', tail(/^rust|^rs/i));
  if (v.startsWith('typescript') || v === 'ts') return hit('typescript', tail(/^typescript|^ts/i));
  if (v.startsWith('javascript') || v === 'js' || v.startsWith('node')) {
    return hit('javascript', tail(/^javascript|^js|^node(\.?js)?/i));
  }
  if (v === 'go' || v.startsWith('golang')) return hit('go', tail(/^golang|^go/i));
  if (v.startsWith('bash') || v.startsWith('shell')) return hit('bash');
  if (v.startsWith('cmake')) return hit('cmake');
  /* git 归在「语言 / 工具链」这一类里不是因为它是语言，而是因为它是**可识别的
     技术栈名**，出现在博客标签的首位（`[Git, 提交规范, 开发工具]`）。
     归一化只认 `git` 开头：`github` 会一起命中，那是同一家的标识，语义上也对。 */
  if (v.startsWith('git')) return hit('git');
  return null;
}

/** 平台名 → 品牌图标。 */
export function platformBrand(name: string | undefined): BrandKey | null {
  if (!name) return null;
  const v = normalize(name);
  const key = ((): string | null => {
    if (v.startsWith('windows') || v === 'win') return 'windows';
    if (v.startsWith('linux')) return 'linux';
    if (v.startsWith('macos') || v === 'mac' || v.startsWith('darwin') || v === 'osx')
      return 'macos';
    if (v === 'web' || v.startsWith('浏览器') || v.startsWith('前端') || v.startsWith('browser'))
      return 'web';
    return null;
  })();
  return key && key in BRAND_GLYPHS ? (key as BrandKey) : null;
}

/** 卡片右上角属性。图标可能是品牌标识（实心）或界面图标（描边）。 */
export interface CardAttr {
  /** 品牌标识；`null` 表示这一条是回退到标签，用界面图标 `fallbackIcon` */
  brand: BrandKey | null;
  fallbackIcon: IconName;
  /** 全称（语言名 / 平台名 / 分类名 / 首个标签）。纯图标时它仍要留着做 title 与读屏名 */
  text: string;
  /** 图标后要画的短文字（只有版本号，如 '23'）；空串则不画 */
  label: string;
  kind: 'language' | 'platform' | 'category' | 'tag';
  /**
   * 这条角标是**借用首个标签**得来的（只有博客卡会这样）。
   * 卡片渲染时要把那条标签从标签行里去掉 —— 角标的通用标签图标画的就是它，
   * 否则「C++ 图标 + C++ 标签」在同一张卡上出现两次。
   */
  fromTag?: boolean;
}

/**
 * 算出卡片右上角该显示哪一条属性。**一张卡只有一个角标。**
 *
 * 优先级：分类（资源卡）→ 语言 → 平台 → **首个标签里能认出的语言 / 平台** → 通用标签图标。
 * - **项目卡**：图标 + 只画版本号。`C++23` 读作「C++ 的标志 + 23」，
 *   品牌已在图标里，再把 `C++` 写成字是重复。没有版本号的语言（Python / Rust）
 *   就只剩图标 —— 这也是它们本来就该有的样子。角标来自 `language` 字段，
 *   不占用任何标签，所以标签照样从第一条开始画。
 * - **资源卡**：只出**分类**图标（文档 / 工具 / 代码 / 网站）。早先这里同时画
 *   「语言 / 平台」与「分类」两枚，右上角是两个方块；语言信息在详情页有，
 *   卡片上留一枚说明「这是什么类型」就够。
 * - **博客卡**：没有独立字段，只能借首个标签；借了就打 `fromTag`，
 *   渲染时把那条标签摘掉，避免角标与标签重复。
 *
 * 第三档是 2026-11-20 补的：博客没有 `language` / `platform` 字段，它的技术栈
 * 只写在标签里（`tags: [C++, 代码规范]`）。早先这里直接跳到第四档，于是
 * 「C++ API 设计」这张卡右上角画的是通用的标签轮廓，而它明明有 C++ 的品牌标识。
 */
export function cardAttribute(opts: {
  language?: string;
  platform?: string;
  tags?: string[];
  /** 资源卡分类（`doc` / `tool` / `code` / `website`）与它的中文名 */
  category?: string;
  categoryName?: string;
  withLabel: boolean;
}): CardAttr | null {
  if (opts.category) {
    return {
      brand: null,
      fallbackIcon: CATEGORY_ICONS[opts.category] ?? 'package',
      text: opts.categoryName ?? opts.category,
      label: '',
      kind: 'category',
    };
  }
  const lang = languageBrand(opts.language);
  if (lang) {
    return {
      brand: lang.key,
      fallbackIcon: 'code',
      text: opts.language ?? '',
      // 只有项目卡画文字，且只画版本号
      label: opts.withLabel ? lang.version : '',
      kind: 'language',
    };
  }
  const plat = platformBrand(opts.platform);
  if (plat) {
    return {
      brand: plat,
      fallbackIcon: 'website',
      text: opts.platform ?? '',
      // 平台名本身就是全称（没有版本概念），项目卡上原样显示
      label: opts.withLabel ? (opts.platform ?? '') : '',
      kind: 'platform',
    };
  }
  const first = opts.tags?.[0];
  if (first) {
    /* 首个标签可能就是个技术栈名（博客的 tags 大多如此）。认得出来就出品牌图标，
       认不出来（`PC工具` / `代码规范` 这类）才退到通用标签图标。 */
    const tagLang = languageBrand(first);
    if (tagLang) {
      return {
        brand: tagLang.key,
        fallbackIcon: 'code',
        text: first,
        label: opts.withLabel ? tagLang.version : '',
        kind: 'language',
        fromTag: true,
      };
    }
    const tagPlat = platformBrand(first);
    if (tagPlat) {
      return {
        brand: tagPlat,
        fallbackIcon: 'website',
        text: first,
        label: opts.withLabel ? first : '',
        kind: 'platform',
        fromTag: true,
      };
    }
    return {
      brand: null,
      fallbackIcon: tagIcon(first),
      text: first,
      label: opts.withLabel ? first : '',
      kind: 'tag',
      fromTag: true,
    };
  }
  return null;
}

/** 右上角那颗属性的 HTML。图标后只画 `label`，全称始终进 title / aria-label。 */
export function cardAttrBadge(attr: CardAttr): string {
  const full = escapeAttr(attr.text);
  const glyph =
    attr.brand !== null ? brandIcon(attr.brand, 'card-attr-glyph') : icon(attr.fallbackIcon);
  const label = attr.label ? `<span class="card-attr-text">${escapeAttr(attr.label)}</span>` : '';
  return `<span class="card-attr card-attr--${attr.kind}" title="${full}" aria-label="${full}">${glyph}${label}</span>`;
}

/** 属性值来自数据文件，可能含引号，进属性前必须转义。 */
function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ICON_TOKEN = /\{\{icon:([a-z]+)(?::([a-z0-9-]+))?\}\}/g;

/** 把 HTML 里的 `{{icon:name}}` / `{{icon:name:class}}` 展开成内联 SVG。 */
export function replaceIcons(html: string): string {
  return html.replace(ICON_TOKEN, (token, name: string, className?: string) => {
    if (!ICON_NAMES.has(name)) return token;
    return icon(name as IconName, className);
  });
}
