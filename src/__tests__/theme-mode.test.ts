import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 四格主题开关（2026-12-18）。
 *
 * 导航右上角不再是一颗循环钮，而是**四个真按钮**，一次点击直达：
 *   浅（sun）/ 深（moon）/ 跟随·浅（sunauto）/ 跟随·深（moonauto）。
 * 状态仍是两个正交属性：
 *   data-theme      配色（light / dark），全站颜色认它
 *   data-theme-mode 来源（light / dark / auto），四格钮认它
 *
 * 前五轮都是「单钮 + 看图标猜当前态」：角标圆点 → 整颗换 A → 图标缩小 + A 占角 →
 * 挖缺口嵌 A → 环 + A。这轮把交互换成直选：选中态由一枚**滑动滑块**（.theme-thumb）
 * 表达，滑块位置由两个属性派生的 --theme-slot（0 浅 / 1 深 / 2 跟随·浅 / 3 跟随·深）
 * 决定 —— 配色没变时（手动浅 → 跟随·浅）只挪滑块就是反馈，不再需要角标。
 *
 * 跟随两格都写 auto：它们是 auto 此刻解析出的两色。auto 的结果由系统决定 ——
 * 系统是浅色时点不出「跟随·深」，所以与系统当前配色不同的那一格 disabled，
 * 系统换色时两格的可选性跟着翻转。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const read = (p: string): string => readFileSync(join(ROOT, p), 'utf-8');
const theme = read('src/client/theme.ts');
const css = read('src/style.css');
const main = read('src/main.ts');
const icons = read('src/lib/icons.ts');

/** 带主题钮的七个页面：少一个就会有一套页面没有入口。 */
const PAGES = [
  'index.html',
  'blog/index.html',
  'blog/template/post.html',
  'blog/template/404.html',
  'nook/index.html',
  'nook/template/detail.html',
  'nook/404.html',
];

describe('四格主题开关', () => {
  it('七个页面都是四格直选：浅 / 深 / 跟随·浅 / 跟随·深', () => {
    for (const p of PAGES) {
      const html = read(p);
      expect(html, `${p} 缺容器`).toContain(
        '<div class="theme-switch" id="themeToggle" role="group" aria-label="主题">'
      );
      expect(html, `${p} 缺滑块`).toContain('<span class="theme-thumb" aria-hidden="true"></span>');
      // 顺序：浅 < 深 < 跟随·浅 < 跟随·深，与 --theme-slot 0~3 一一对应
      const order = [
        html.indexOf('data-set="light"'),
        html.indexOf('data-set="dark"'),
        html.indexOf('data-when="light"'),
        html.indexOf('data-when="dark"'),
      ];
      expect(
        order.every((i) => i > -1),
        `${p} 四格不全`
      ).toBe(true);
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const icon of ['sun', 'moon', 'sunauto', 'moonauto']) {
        expect(html, `${p} 缺 ${icon}`).toContain(`{{icon:${icon}}}`);
      }
      // 点击由 theme.js 统一委托；模板里内联的循环脚本已经撤掉
      expect(html, `${p} 还留着内联循环`).not.toContain(
        "getElementById('themeToggle').addEventListener"
      );
    }
  });

  it('两个属性一起写，四格各对应一个组合', () => {
    expect(theme).toContain("h.setAttribute('data-theme', theme)");
    expect(theme).toContain("h.setAttribute('data-theme-mode', next)");
    expect(css).toContain(':root { --theme-slot: 1; }');
    expect(css).toContain('[data-theme="light"][data-theme-mode="light"] { --theme-slot: 0; }');
    expect(css).toContain('[data-theme="dark"][data-theme-mode="dark"] { --theme-slot: 1; }');
    expect(css).toContain('[data-theme="light"][data-theme-mode="auto"] { --theme-slot: 2; }');
    expect(css).toContain('[data-theme="dark"][data-theme-mode="auto"] { --theme-slot: 3; }');
  });

  it('选中态是一枚滑动滑块，不是图标换脸', () => {
    expect(css).toContain('transform: translateX(calc(var(--theme-slot)');
    expect(css).toContain('transition: transform 0.46s var(--spring-press);');
    // 实心渐变 + 顶受光，与全站选中态同一族
    expect(css).toContain('background: var(--accent-fill);');
    expect(css).toContain('box-shadow: inset 0 1px 0 var(--accent-sheen);');
    // 选中格的字色压在滑块上（属性组合，首帧前就生效，不等 JS）
    expect(css).toContain(
      '[data-theme="light"][data-theme-mode="light"] .theme-opt[data-set="light"],'
    );
    expect(css).toContain('color: var(--accent-ink);');
    // 单钮时代的交叉淡入 / 视图过渡命名 / 旧选择器都清掉
    expect(css).not.toContain('.theme-toggle');
    expect(css).not.toContain('view-transition-name: theme-toggle');
    expect(css).not.toContain('@keyframes toggle-in');
    expect(css).not.toContain('@keyframes toggle-out');
  });

  it('跟随两格：与系统同色的那格可选，另一格 disabled', () => {
    expect(theme).toContain("const active = mode === 'auto' ? `auto-${resolve()}` : mode;");
    expect(theme).toContain("el.setAttribute('aria-pressed', String(key === active));");
    expect(theme).toContain("if (set === 'auto') el.disabled = when !== sys;");
    // 系统换色：自动档落状态，手动档也要翻转可选性
    expect(theme).toContain("if (mode === 'auto') apply(mode, false);");
    expect(theme).toContain('else syncToggle();');
    expect(css).toContain('.theme-opt:disabled');
    // 选中格压着滑块，hover 不再叠一层底
    expect(css).toContain('.theme-opt:not([aria-pressed="true"]):hover');
    // 两枚跟随图标仍是「环 + A」：闭环 = 浅，缺口环 = 深
    expect(icons).toMatch(/sunauto:\s*'<circle cx="12" cy="12" r="9\.7"/);
    expect(icons).toContain('stroke-dasharray="74 26"');
  });

  it('一点直达：事件委托 + 同态早退；快捷键 T 固定轮转', () => {
    expect(theme).toContain("target?.closest?.('.theme-opt')");
    expect(theme).toContain("document.addEventListener('click', (event) => {");
    expect(theme).toContain('if (next === mode) return resolve();');
    expect(theme).toContain(
      "const CYCLE: Record<Mode, Mode> = { light: 'dark', dark: 'auto', auto: 'light' };"
    );
    expect(theme).toContain('window.toggleTheme = (): string => {');
    // 单钮时代的循环 / 轮转文案已删
    expect(theme).not.toContain('function nextMode');
    expect(theme).not.toContain('function label(');
  });

  it('配色没变不播整页揭示；圆心是被按下的那一格', () => {
    expect(theme).toContain('const recolour = resolve() !== colourFor(next);');
    expect(theme).toContain('function reveal(origin: Element | null, next: Mode): void');
    expect(theme).toContain('reveal(origin, next);');
    expect(theme).toContain('go(set, opt);');
  });

  it('按钮晚于脚本出现，选中态与可选性在 DOM 就绪后补写', () => {
    // theme.js 在 <head> 同步跑，那一刻四格还不存在
    expect(theme).toContain(
      "document.addEventListener('DOMContentLoaded', syncToggle, { once: true });"
    );
    expect(theme).toContain('function syncToggle(): void');
  });

  it('主页入口不再自己绑主题钮，点击锁移到 theme.js', () => {
    expect(main).not.toContain("getElementById('themeToggle')");
    expect(main).not.toContain('theme-transitioning');
    expect(theme).toContain("body.classList.add('theme-transitioning')");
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

  it('设置面板回到五行，不再有跟随开关', () => {
    const fab = read('src/client/fab.ts');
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
