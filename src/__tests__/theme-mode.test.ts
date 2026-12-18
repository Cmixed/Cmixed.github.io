import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 三态主题钮（2026-12-13 晚）。
 *
 * 浅 → 深 → 跟随系统 → 浅。原来的两态钮 + 设置里一行「跟随浏览器深浅主题开关」
 * 合并成这一颗：设置行删掉，因为钮自己就是入口。状态拆成两个属性：
 *   data-theme      配色（light / dark）—— 稳定态只靠它选 sun / moon
 *   data-theme-mode 来源（light / dark / auto）—— 页脚与 aria-label 认它
 *
 * 四枚图标：sun / moon 是稳定态，sunauto / moonauto（环 + A）只在「进入自动」
 * 时闪一次。流程：浅 → 自动深 → 深；深 → 自动深 → 深。A 是确认，不是标识 ——
 * 静态的自动态与手动态长得一样，模式靠页脚 `Auto · ` 和 aria-label 说明。
 *
 * 前五轮都试过让 A 和日月的轮廓共处一个稳定图形（角标圆点 / 角上叠 A / 挖缺口
 * 嵌 A / 圆核换成 A / 月牙环抱 A），全部失败，原因是几何：18px 里 A 要读成字母
 * 就得占满整个图标，日月任何一条射线或弧都落在它的包围圆里。改成一次性过渡后，
 * A 不必长期可读，环 + A 才终于能作为一个完整图形短暂露面。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const read = (p: string): string => readFileSync(join(ROOT, p), 'utf-8');
const theme = read('src/client/theme.ts');
const css = read('src/style.css');
const fab = read('src/client/fab.ts');
const main = read('src/main.ts');
const icons = read('src/lib/icons.ts');

/** 带主题钮的七个页面：少一个就会有一套页面停在两态上。 */
const PAGES = [
  'index.html',
  'blog/index.html',
  'blog/template/post.html',
  'blog/template/404.html',
  'nook/index.html',
  'nook/template/detail.html',
  'nook/404.html',
];

describe('三态主题钮', () => {
  it('循环随系统色旋转：前两次点击必定换色', () => {
    /* 三态两色，必有一条「点了不变色」的边。它只能落在第三次（回到跟随）——
       落在第一次的话，新访客默认在跟随、一上来就点空，会以为钮坏了。 */
    expect(theme).toContain('function nextMode(): Mode');
    expect(theme).toContain("if (mode === 'auto') return sys === 'light' ? 'dark' : 'light';");
    expect(theme).toContain("if (mode === 'light') return sys === 'light' ? 'auto' : 'dark';");
    expect(theme).toContain("return sys === 'dark' ? 'auto' : 'light';");
    expect(theme).toContain('const next = nextMode();');
    // 自动态的下一步必须与当前配色不同
    expect(theme).not.toContain('const NEXT: Record<Mode, Mode>');
  });

  it('配色与来源分开写，稳定态只看配色', () => {
    // 两个属性一起落
    expect(theme).toContain("h.setAttribute('data-theme', theme)");
    expect(theme).toContain("h.setAttribute('data-theme-mode', next)");
    // 稳定态亮哪一枚只认配色，不再认来源 —— 自动深与手动深外观一致
    expect(css).toContain('[data-theme="light"] .theme-toggle .sun-icon');
    expect(css).toContain('[data-theme="dark"] .theme-toggle .moon-icon');
    expect(css).not.toContain('[data-theme="light"][data-theme-mode="light"]');
    expect(css).not.toContain('[data-theme="dark"][data-theme-mode="auto"]');
  });

  it('进入自动时闪一次 A：点击与系统换色都播', () => {
    /* A 的一次性门控。挂在 [data-theme-mode="auto"] 上的话，每次刷新、每次系统
       换色都会重播，所以必须用独立属性 + 定时器撤掉。 */
    expect(theme).toContain('const INTRO_MS = 480');
    expect(theme).toContain("h.setAttribute('data-theme-intro', colour)");
    expect(theme).toContain("h.removeAttribute('data-theme-intro')");
    // 两处触发：点进自动、自动态下系统换色
    expect(theme).toContain('if (intro) playAutoIntro(colourFor(next));');
    expect(theme).toContain('if (!reduceMotion.matches) playAutoIntro(to);');
    // 进自动时让按钮自己演三段，不播整页 VT —— VT 会把钮快照成两张静态图
    expect(theme).toContain("const intro = next === 'auto' && !reduceMotion.matches;");
    expect(theme).toContain('recolour && !intro && canViewTransition');
    expect(theme).toContain('else if (recolour && !reduceMotion.matches) playSheen();');
    // CSS：门控值 = A 的配色；目标图标退场再落位，A 在中间展开，非目标按在台下
    expect(css).toContain('[data-theme-intro="dark"] .theme-toggle .moonauto-icon,');
    expect(css).toContain('[data-theme-intro="light"] .theme-toggle .sunauto-icon {');
    expect(css).toContain('animation: theme-handoff 460ms');
    expect(css).toContain('animation: theme-auto-flash 460ms');
    expect(css).toMatch(/@keyframes theme-auto-flash\s*\{[\s\S]*?100%\s*\{\s*opacity: 0;/);
    expect(css).toContain('[data-theme-intro] .theme-toggle .theme-icon { animation: none; }');
  });

  it('A 是图标的中心，不是叠加物', () => {
    /* 四版错解都记在这里，因为每一版看起来都很合理：
       ① 右上角一颗 4px 实心点 —— 位置 + 形状 + 强调色 = 通知角标，读成「有消息」；
       ② 第三态整颗换成 A —— 图标没了，配色也就没了；
       ③ 图标缩到 11px 退左下、A 占右上 —— 两半各占一角，看着割裂；
       ④ 图标右下角挖缺口嵌 A —— 仍然是「图标缺一块 + 补一块」，观感是补丁。
       正解：A 就是图标自己的中心，与外圈同心，四枚图标各是一个完整图形。

       26-12-18 补第五版错解：把 A 画成描边路径。18px 下 A 的字腔只剩 1px，
       又被自身 1.7 单位线宽吃掉，DPR12 采样实测渲染成楔形 —— 不是审美问题，
       是像素不够。改成实心后字腔 1.8px，1x 下完整可读。 */
    // 角标 / 让位 / 挖洞这三套机制都该清干净
    expect(css).not.toContain('.theme-auto');
    expect(css).not.toContain('--icon-x');
    expect(css).not.toContain('--icon-scale');
    expect(css).not.toContain('--knock-r');
    expect(css).not.toContain('theme-knock');
    expect(css).not.toContain('.auto-icon');
    // 两枚带 A 的图标：环 + A，同一个 A、只换环
    expect(icons).toContain('sunauto:');
    expect(icons).toContain('moonauto:');
    expect(icons).not.toContain('auto: ');
    // A 画成路径而不是 SVG 文字（那要等字体、字重随平台变）
    expect(icons).not.toContain('<text');
    // A 实心：11.2 单位高、字腔 2.4 单位；两枚图标里是同一条路径
    const aPath = 'M12 6.4 7.4 17.6h2.2l1.1-2.6h2.6l1.1 2.6h2.2L12 6.4Zm0 3.6 1.05 2.4h-2.1L12 10Z';
    expect(icons.match(new RegExp(aPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))).toHaveLength(
      2
    );
    expect(icons).toContain(`${aPath}" fill="currentColor" stroke="none"`);
    // 旧的描边 A 不许回来
    expect(icons).not.toContain('M12 6.8 8 16.7M12 6.8 16 16.7');
    // 环收细到 1.45，外径 9.625 与 sun 的射线外径 9.6 齐平
    expect(icons).toMatch(/sunauto:\s*'<circle cx="12" cy="12" r="8\.9" stroke-width="1\.45"/);
    expect(icons).not.toContain('r="9.7" stroke-width="1.8"');
    // 浅 = 闭环，深 = 缺口环（dasharray 切出缺口，round 线帽收尖）
    expect(icons).toContain('stroke-dasharray="74 26"');
    // 带 A 的两枚只缩放不转 —— 字形转 150° 读起来像渲染出错
    expect(css).toContain('.theme-toggle .sunauto-icon,');
    expect(css).toContain('transform: scale(0.55);');
    // 图标 18px：A 才有 8.4px 的可见高度，也与相邻的设置钮同尺寸
    expect(css).toContain('width: 18px;');
  });

  it('七个页面都有四枚图标，不会漏页', () => {
    for (const p of PAGES) {
      const html = read(p);
      expect(html, `${p} 缺 sunauto`).toContain(
        '<span class="theme-icon sunauto-icon">{{icon:sunauto}}</span>'
      );
      expect(html, `${p} 缺 moonauto`).toContain(
        '<span class="theme-icon moonauto-icon">{{icon:moonauto}}</span>'
      );
      // 四枚都是 .theme-icon（inset:0 的层），顺序不影响 —— 任意时刻只有一枚可见
      expect(html.indexOf('sunauto-icon')).toBeGreaterThan(html.indexOf('theme-icon sun-icon'));
      expect(html.indexOf('moonauto-icon')).toBeGreaterThan(html.indexOf('sunauto-icon'));
    }
  });

  it('手动档不听系统换色，跟随时才落状态', () => {
    expect(theme).toContain("if (mode !== 'auto') return;");
    expect(theme).toContain('apply(mode, false);');
    // 配色没变的那次点击不播整页揭示（按钮自己的动画就是反馈）
    expect(theme).toContain('const recolour = resolve() !== colourFor(next);');
  });

  it('老存储形态还原成「当时看到的那套颜色」，并清掉旧键', () => {
    // 上一版：themeFollow='off' → 手动，取值看 theme
    expect(theme).toContain(
      "if (follow === 'off') migrated = legacy === 'light' ? 'light' : 'dark';"
    );
    // 更早：只有 theme 有值就是手选（不能被悄悄丢回跟随）
    expect(theme).toContain("else if (legacy === 'light' || legacy === 'dark') migrated = legacy;");
    expect(theme).toContain("const MODE_KEY = 'themeMode'");
    // 迁移结果必须立刻落成新键：只删旧键会让下次加载三键皆空、手选被丢
    expect(theme).toContain('localStorage.setItem(MODE_KEY, migrated);');
    expect(theme).toContain("localStorage.removeItem('themeFollow')");
    expect(theme).toContain("localStorage.removeItem('theme')");
  });

  it('按钮晚于脚本出现，aria-label 要在 DOM 就绪后补写', () => {
    // theme.js 在 <head> 同步跑，那一刻 #themeToggle 还不存在
    expect(theme).toContain("document.addEventListener('DOMContentLoaded', syncToggle");
    // 文案不许出现「切到浅色」这种与当前态矛盾的说法（自动态要说「改为手动」）
    expect(theme).toContain('`手动${WORD[next]}`');
  });

  it('设置面板回到五行，不再有跟随开关', () => {
    expect(fab).not.toContain('data-setting="themeFollow"');
    expect(fab).not.toContain('themeFollow');
    for (const key of ['dock', 'pins', 'dockPages', 'outline', 'railDismiss']) {
      expect(fab).toContain(`data-setting="${key}"`);
    }
  });

  it('页脚与代码高亮都跟着广播，不各听媒体查询', () => {
    // 配色相同时（手动深 vs 跟随 · 系统深）页脚那行 `Auto · ` 是二次确认
    expect(main).toContain("auto ? 'Auto · ' : ''");
    expect(main).toContain("document.addEventListener('themechange', updateThemeText)");
    // 文章页的 hljs 主题同理
    const post = read('blog/template/post.html');
    expect(post).toContain("document.addEventListener('themechange'");
    expect(post).not.toContain("matchMedia('(prefers-color-scheme:dark)')");
  });
});
