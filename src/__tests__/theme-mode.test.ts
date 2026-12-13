import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 三态主题钮（2026-12-13 晚）。
 *
 * 浅 → 深 → 跟随系统 → 浅。原来的两态钮 + 设置里一行「跟随浏览器深浅主题开关」
 * 合并成这一颗：设置行删掉，因为钮自己就是入口；而「跟随」与「手动」在配色上
 * 可能完全相同（手动深 vs 跟随·系统深），所以必须拆成两个属性：
 *   data-theme      配色（light / dark），全站颜色与钮上的日 / 月都认它
 *   data-theme-mode 来源（light / dark / auto），钮上那颗上标 A 认它
 * 四种图标 = 日 / 月 / 日+A / 月+A。A 是叠在图标右上角的元素，不替代图标。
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

  it('配色与来源分开写，四种图标才立得住', () => {
    // 两个属性一起落
    expect(theme).toContain("h.setAttribute('data-theme', theme)");
    expect(theme).toContain("h.setAttribute('data-theme-mode', next)");
    // 日 / 月只看配色 —— 它回答的就是「现在是什么颜色」
    expect(css).toContain('[data-theme="light"] .theme-toggle .sun-icon');
    expect(css).toContain('[data-theme="dark"] .theme-toggle .moon-icon');
    // A 只看来源 —— 它回答的是「这个颜色是跟随来的还是手选的」
    expect(css).toContain('[data-theme-mode="auto"] .theme-toggle .auto-icon');
  });

  it('A 是嵌在图标里的元素，四种图标而不是三种', () => {
    /* 三版错解都记在这里，因为每一版看起来都很合理：
       ① 右上角一颗 4px 实心点 —— 位置 + 形状 + 强调色 = 通知角标，读成「有消息」；
       ② 第三态整颗换成 A —— 图标没了，配色也就没了；
       ③ 图标缩小退到左下、A 挪到右上 —— 两半各自为政，看着割裂。
       正解是 A 长在图标里：图标保持 16px 居中不动，只在自己右下角挖缺口。 */
    expect(css).not.toContain('.theme-auto');
    // 图标不位移、不缩放 —— 让位交给 mask
    expect(css).not.toContain('--icon-x');
    expect(css).not.toContain('--icon-scale');
    // 缺口用 mask 挖成真透明，不是盖一块底色（钮在导航里是透明的）
    expect(css).toContain('mask-image: radial-gradient(');
    expect(css).toContain('-webkit-mask-image: radial-gradient(');
    expect(css).toContain('--knock-r: 4.8px');
    // 缺口与 A 同心，A 才正好填住那块
    expect(css).toContain('--knock-x: calc(50% + 5.5px)');
    expect(css).toContain('--knock-y: calc(50% + 5.5px)');
    expect(css).toContain('transform: translate(5.5px, 5.5px) scale(1)');
    // A 撑满 24 画布，8px 盒子下才有 6.3px 墨迹
    expect(icons).toContain('auto: ');
    expect(icons).toContain('M12 2.2 2.6 21.8');
    expect(icons).not.toContain('<text');
    expect(css).toContain('.theme-toggle .auto-icon svg');
    expect(css).toContain('stroke-width: 3.2');
    // 缺口瞬间出现，所以 A 的淡入要比图标快，否则先露一块空疮
    expect(css).toContain('opacity 0.14s ease');
  });

  it('七个页面都有第三格，不会漏页', () => {
    for (const p of PAGES) {
      const html = read(p);
      expect(html, `${p} 缺 A 格`).toContain(
        '<span class="theme-icon auto-icon">{{icon:auto}}</span>'
      );
      // 三格都排在按钮里、按 月 / 日 / A 的顺序叠：.theme-icon 是 inset:0 的层
      expect(html.indexOf('auto-icon')).toBeGreaterThan(html.indexOf('theme-icon sun-icon'));
    }
  });

  it('手动档不听系统换色，跟随时才落状态', () => {
    expect(theme).toContain("if (mode === 'auto') apply(mode, false);");
    // 配色没变的那次点击不播整页揭示（只有角标动）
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
    // 「跟随」唯一的文字出口：配色相同时只有这行分得出手动 / 自动
    expect(main).toContain("auto ? 'Auto · ' : ''");
    expect(main).toContain("document.addEventListener('themechange', updateThemeText)");
    // 文章页的 hljs 主题同理
    const post = read('blog/template/post.html');
    expect(post).toContain("document.addEventListener('themechange'");
    expect(post).not.toContain("matchMedia('(prefers-color-scheme:dark)')");
  });
});
