import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 按钮材质：光暗对比，不靠颜色边框（2026-11-30）。
 *
 * 所有按钮统一「体 + 顶部 1px 受光」：层级由体实度、字亮与尺寸决定，
 * hover 只加深体；整圈 1px 颜色边框会把按钮读成「框」，也更硬。
 * 这一组断言防止任何一颗按钮悄悄退回 border 方案。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const css = readFileSync(join(ROOT, 'src', 'style.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const flat = css.replace(/\s+/g, ' ');

function rule(selector: string, marker?: string): string {
  // 必须是「独立选择器」：`.nook-nav .fab-btn {` 这类后代规则不算，否则会取到错的那条。
  // marker 用来跳过媒体查询里的同名补丁（它们会先于基础规则出现）。
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blocks: string[] = [];
  for (const match of flat.matchAll(new RegExp(`(?:^|[};] )${escaped} \\{`, 'g'))) {
    const start = match.index + match[0].length - selector.length - 2;
    blocks.push(flat.slice(start, flat.indexOf('}', start)));
  }
  const found = marker ? blocks.find((block) => block.includes(marker)) : blocks[0];
  if (!found) throw new Error(`找不到独立选择器 ${selector}`);
  return found;
}

/** `.list-chip` 在媒体查询里先有一条只改 min-height 的补丁，取带 999px 圆角的基础规则。 */
function buttonRule(selector: string): string {
  return selector === '.list-chip' ? rule(selector, 'border-radius: 999px') : rule(selector);
}

const BUTTONS = [
  '.btn',
  '.btn-quiet',
  '.btn-strong',
  '.section-more',
  '.contact-action',
  '.theme-toggle',
  '.settings-toggle',
  '.fab-btn',
  '.site-modal-close',
  '.list-filters-close',
  '.list-chip',
];

describe('按钮材质', () => {
  it('按钮族没有整圈颜色边框，也没有靠 border-color 表达状态', () => {
    for (const selector of BUTTONS) {
      const body = buttonRule(selector);
      expect(body, selector).not.toMatch(/border:\s*1px\s+solid\s+(?!transparent)/);
      expect(body, selector).not.toContain('border-color: var(--line-accent)');
    }
  });

  it('每颗按钮都有「体 + 顶部 1px 受光」', () => {
    // .btn-strong 与 .btn 同元素，受光由 .btn 提供
    for (const selector of BUTTONS.filter((s) => s !== '.btn-strong')) {
      expect(buttonRule(selector), selector).toContain('box-shadow: inset 0 1px 0');
    }
  });

  it('hover 只换体 / 字色，不新增或加深边框', () => {
    const hovers = [
      '.btn:hover',
      '.btn-quiet:hover',
      '.contact-action:hover',
      '.section-more:hover',
      '.fab-btn:hover, .fab-btn:focus-visible',
      '.site-modal-close:hover',
      '.list-filters-close:hover, .list-filters-close:focus-visible',
      '.list-chip:hover',
    ];
    for (const selector of hovers) {
      const body = rule(selector);
      expect(body, selector).not.toMatch(/border(-color)?:/);
    }
  });

  it('只给输入框、代码语言角标与排序键的透明占位留 border', () => {
    expect(rule('.search-bar')).toContain('border: 1px solid var(--line)');
    expect(rule('.code-block-lang')).toMatch(/border:\s*1px solid/);
    expect(rule('.list-sort-btn')).toContain('border: 1px solid transparent');
  });
});
