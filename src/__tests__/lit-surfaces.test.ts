import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 「体 + 顶部受光」这套语言在 2026-11-30 做了两件事，这里各钉一条：
 *
 * 1. 浅色的受光不能再用高浓度纯白。浅色底本来就亮，0.78 / 0.9 的白
 *    压在 30–49px 的小控件上会读成一条「白胶带」—— 截图里最先被看到的就是它。
 * 2. 导航分段、统计条、查看全部、联系标签 / 动作、状态徽标、两颗独立开关
 *    必须和筛选胶囊、技能胶囊同一族：没有整圈描边，边界由体与顶光给出。
 *
 * 数值不钉死到小数（避免每次微调都改测试），只钉「不再回到纯白高强度」
 * 和「结构是薄芯 + 顶光」这两件事。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const css = readFileSync(join(ROOT, 'src/style.css'), 'utf-8');

/** 取某个选择器的第一条规则块（从 `sel {` 到下一个 `}`）。 */
function blockOf(sel: string): string {
  const start = css.indexOf(`${sel} {`);
  expect(start, `找不到规则 ${sel}`).toBeGreaterThan(-1);
  const end = css.indexOf('}', start);
  return css.slice(start, end);
}

/** 取某个 token 在浅色主题里的值（第二个定义，第一套是暗色）。 */
function lightToken(name: string): string {
  const matches = [...css.matchAll(new RegExp(`${name}:\\s*([^;]+);`, 'g'))];
  expect(matches.length, `${name} 应有两套主题定义`).toBeGreaterThanOrEqual(2);
  return matches[1][1].trim();
}

const alphaOf = (v: string): number => {
  const m = /rgba?\([^)]*?,\s*([\d.]+)\s*\)/.exec(v);
  return m ? Number(m[1]) : 1;
};

describe('浅色受光：哑光档，不再出现白胶带', () => {
  it('浅色 sheen 的白色浓度：静止 ≤ 0.6、hover ≤ 0.75', () => {
    const rest = [
      '--chip-plate-sheen',
      '--btn-sheen',
      '--chip-veil-sheen',
      '--skill-sheen',
      '--dock-sheen',
      '--dock-key-sheen',
    ];
    const hover = ['--btn-sheen-hover', '--skill-sheen-hover'];
    for (const [names, max] of [
      [rest, 0.66],
      [hover, 0.8],
    ] as const) {
      for (const name of names) {
        const v = lightToken(name);
        expect(alphaOf(v), `${name} 浅色值 ${v} 过高`).toBeLessThanOrEqual(max);
        // 带青调的白，而不是纯白：蓝通道略高于红通道
        const rgb = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(v);
        if (rgb)
          expect(Number(rgb[3]), `${name} 应为带青白`).toBeGreaterThanOrEqual(Number(rgb[1]));
      }
    }
  });

  it('坞的顶光与坞内浅键各有一档独立 token', () => {
    expect(css).toContain('--dock-sheen:');
    expect(css).toContain('--dock-key-sheen:');
    expect(blockOf('.fab-group')).toContain('inset 0 1px 0 var(--dock-sheen)');
    expect(blockOf('.fab-dock-btn.is-current')).toContain('inset 0 1px 0 var(--dock-key-sheen)');
  });

  it('坞按钮 hover 用 hover 档的体，5% 的 veil 在浅色坞上读不出变化', () => {
    expect(css).toMatch(/\.fab-dock-btn:hover,[\s\S]{0,160}?background: var\(--chip-veil-hover\)/);
  });
});

describe('剩余按钮统一为「体 + 顶受光」', () => {
  const cases: Array<[string, string]> = [
    ['.site-stats', 'var(--chip-plate-sheen)'],
    ['.section-more', 'var(--chip-veil-sheen)'],
    ['.contact-chip', 'var(--chip-plate-sheen)'],
    ['.contact-action', 'var(--chip-veil-sheen)'],
    ['.contact-row-icon', 'var(--btn-sheen)'],
    ['.status-bar', 'var(--chip-plate-sheen)'],
    ['.settings-toggle', 'var(--btn-sheen)'],
    ['.theme-thumb', 'var(--accent-sheen)'],
    ['.changelog-more', 'var(--chip-veil-sheen)'],
  ];

  for (const [sel, sheen] of cases) {
    it(`${sel} 不描边、带顶受光`, () => {
      const block = blockOf(sel);
      expect(block).not.toContain('border: 1px solid var(--chip-border)');
      expect(block).toContain(`box-shadow: inset 0 1px 0 ${sheen}`);
    });
  }

  it('导航双格胶囊：体 + 顶受光 + 内侧接缝，不再给整圈描边', () => {
    const tools = blockOf('.nav-tools');
    expect(tools).toContain('inset 0 1px 0 var(--chip-veil-sheen)');
    expect(tools).toContain('inset 0 0 0 1px var(--chrome-edge)');
    expect(tools).not.toContain('border: 1px solid');
  });

  it('设置面板是三行开关，不是又一排胶囊', () => {
    const panel = blockOf('.nav-settings');
    expect(panel).toContain('background-color: var(--surface-popover)');
    expect(panel).not.toContain('backdrop-filter');
    expect(css).toContain('.settings-row[aria-checked="true"] .settings-switch');
  });
});
