import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 「跟随浏览器深浅主题」开关（2026-12-13）。
 *
 * 默认开。原来的行为是「有 localStorage['theme'] 就用手动的，没有就跟系统」，
 * 但媒体查询那条监听**不管有没有手选**都会覆盖 data-theme —— 也就是说手动切换
 * 只能生效到下一次系统换色为止。加了开关之后要守住三条：
 *   1. 关掉跟随，系统怎么变都不许再动 data-theme；
 *   2. 手动切深浅 = 明确的个人选择，跟随自动关掉（否则下一次系统换色就把它抹了）；
 *   3. 状态跨 bundle 只走 window.themeFollow + <html data-theme-follow>，
 *      设置面板不自己读 prefers-color-scheme。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const read = (p: string): string => readFileSync(join(ROOT, p), 'utf-8');
const theme = read('src/client/theme.ts');
const fab = read('src/client/fab.ts');
const main = read('src/main.ts');

describe('跟随浏览器深浅主题', () => {
  it('默认跟随：没有 themeFollow 这个键就是开', () => {
    expect(theme).toContain("const FOLLOW_KEY = 'themeFollow'");
    expect(theme).toContain("localStorage.getItem(FOLLOW_KEY) !== 'off'");
    // 首帧前落好属性，设置面板打开时读到的就是真值
    expect(theme).toContain("h.dataset.themeFollow = follow ? 'on' : 'off'");
  });

  it('关掉之后，系统换色不再改页面', () => {
    const listener = theme.slice(theme.indexOf('systemDark.addEventListener'));
    expect(listener.slice(0, 160)).toContain('if (!follow) return;');
  });

  it('手动切深浅会自动关掉跟随，并广播给设置面板', () => {
    const toggle = theme.slice(theme.indexOf('window.toggleTheme'));
    expect(toggle).toContain('if (follow) setFollow(false);');
    expect(theme).toContain("document.dispatchEvent(new CustomEvent('themefollowchange'");
    // 设置面板据此把那一行读回来
    expect(fab).toContain("document.addEventListener('themefollowchange'");
    expect(fab).toContain('themeFollow?.set(next)');
    // 面板不自己读媒体查询 —— 两边各读一份就会出现「开关说关、页面还在跟系统」
    expect(fab).not.toContain("matchMedia('(prefers-color-scheme");
  });

  it('主题始终落成显式属性，来源可分', () => {
    /* 旧写法用「没有 data-theme」表示暗色（:root 就是暗色）。跟随一关，
       「没选过」与「选了暗色」就分不出来，所以两条来源都写显式值。 */
    expect(theme).toContain("h.setAttribute('data-theme', resolve())");
    expect(theme).not.toContain("h.getAttribute('data-theme') ||");
    expect(main).toContain("addEventListener('themechange'");
    expect(main).not.toContain("addEventListener('change', (e) => {\n  updateThemeText");
  });
});
