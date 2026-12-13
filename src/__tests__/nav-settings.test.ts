import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 导航右组收口（2026-12-09）。
 *
 * 主页原来的五个本页锚点（关于 / 项目 / 博客 / 资源 / 联系）与移动端抽屉一起撤掉：
 * 右侧目录导轨和底部坞已经承担「跳到哪一节 / 去哪一页」，导航右组只留设置与主题。
 * 设置面板把四件事收进一块：坞显隐、置顶标记显隐、坞内页面入口显隐、右侧大纲显隐。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const read = (p: string): string => readFileSync(join(ROOT, p), 'utf-8');
const html = read('index.html');
const css = read('src/style.css');
const main = read('src/main.ts');
const fab = read('src/client/fab.ts');

describe('导航右组', () => {
  it('五个本页锚点与移动端抽屉已经移除，只留设置 + 主题', () => {
    expect(html).not.toContain('class="nav-links"');
    expect(html).not.toContain('class="hamburger"');
    expect(html).not.toContain('data-section-link');
    expect(html).toContain('id="themeToggle"');
    expect(html.match(/class="nav-right"/g)?.length).toBe(1);
    // 区块标题前的图标仍在，滚动联动改由 initSectionIcons 负责
    expect(main).toContain('function initSectionIcons');
    expect(main).not.toContain('setNavOpen');
    expect(main).not.toContain('hamburger');
  });

  it('导航抽屉 / 旧胶囊的样式与脚本不再残留', () => {
    expect(css).not.toContain('.nav-links');
    expect(css).not.toContain('.nav-icon-link');
    expect(css).not.toContain('.hamburger');
    expect(css).not.toContain('body.nav-open');
    // 滑块坐标只服务那五个锚点，已随锚点一起删除
    expect(main).not.toContain('--slider-x');
    expect(main).not.toContain('--slider-w');
  });

  it('设置按钮是唯一入口，装进设置 + 主题的双格胶囊', () => {
    expect(fab).toContain("settingsToggle.className = 'settings-toggle'");
    expect(fab).toContain("settingsToggle.id = 'settingsToggle'");
    expect(fab).toContain("navTools.className = 'nav-tools'");
    expect(fab).toContain('navTools.appendChild(settingsToggle)');
    expect(fab).toContain('navTools.appendChild(themeToggle)');
    expect(fab).toContain("settingsToggle.setAttribute('aria-haspopup', 'dialog')");
    expect(fab).toContain("settingsToggle.setAttribute('aria-controls', 'siteSettings')");
    expect(css).toContain('.nav-tools .settings-toggle');
  });

  it('设置面板是六行 role=switch，状态写回 localStorage', () => {
    expect(fab).toContain("settingsPanel.className = 'nav-settings'");
    expect(fab).toContain('role="switch"');
    for (const key of ['themeFollow', 'dock', 'pins', 'dockPages', 'outline', 'railDismiss']) {
      expect(fab).toContain(`data-setting="${key}"`);
    }
    expect(fab).toContain('localStorage.getItem(DOCK_KEY)');
    expect(fab).toContain('localStorage.getItem(PIN_KEY)');
    expect(fab).toContain('localStorage.getItem(DOCK_PAGES_KEY)');
    expect(fab).toContain('localStorage.getItem(OUTLINE_KEY)');
    expect(fab).toContain('localStorage.getItem(RAIL_DISMISS_KEY)');
    expect(fab).toContain("setAttribute('aria-checked', String(on))");
    // 三行是按钮，键盘 Enter / Space 天然可用；Esc 收起并把焦点还给设置钮
    expect(fab).toContain("event.key === 'Escape'");
    expect(fab).toContain('settingsToggle.focus()');
    // 点面板外收起；面板是 fixed，挂在 body 上，不被 nav 的 overflow-x: clip 裁掉
    expect(fab).toContain("document.addEventListener('pointerdown'");
    expect(fab).toContain('settingsPanel.contains(target)');
    expect(fab).toContain('document.body.append(settingsPanel)');
    expect(fab).toContain('settingsPanel.style.top');
    expect(fab).toContain("settingsToggle.closest('nav')");
  });

  it('坞内页面入口可单独隐藏，详情页返回键归入同一组', () => {
    expect(fab).toContain("className = 'fab-dock-btn fab-dock-page'");
    expect(fab).toContain("toggleAttribute('data-dock-pages-hidden', !show)");
    expect(css).toContain('html[data-dock-pages-hidden] .fab-dock-page');
    expect(css).toContain('display: none');
  });

  it('置顶设置只藏图钉，顶部色带仍保留', () => {
    expect(fab).toContain("toggleAttribute('data-pin-hidden', !show)");
    expect(css).toContain('html[data-pin-hidden] .pin-mark');
    expect(css).toContain('.card.is-pinned::before');
  });

  it('右侧大纲开关只藏页面导轨，不影响弹窗内导轨', () => {
    expect(fab).toContain("toggleAttribute('data-outline-hidden', !show)");
    expect(fab).toContain("const OUTLINE_KEY = 'outline'");
    expect(css).toContain('html[data-outline-hidden] .outline-rail');
    expect(css).not.toContain('html[data-outline-hidden] .site-modal-actions');
  });

  it('点完收起开关：跨 bundle 只靠 <html> 属性通信', () => {
    /* fab.ts 与 main.ts 是两个入口，没有共享模块。开关状态走属性，
       取值取反存：没有属性 = 收起（脚本没跑起来时行为与旧版一致）。 */
    expect(fab).toContain("const RAIL_DISMISS_KEY = 'railDismiss'");
    expect(fab).toContain("toggleAttribute('data-rail-stay-open', !on)");
    expect(main).toContain("hasAttribute('data-rail-stay-open')");
    // 初始状态必须在第一个弹窗打开之前落好（紧跟其余四行的 apply 之后）
    expect(fab).toMatch(
      /applyOutline\(outlineOn\);[\s\S]{0,240}applyRailDismiss\(railDismissOn\);/
    );
  });
});
