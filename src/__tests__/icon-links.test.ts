import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * 图标引用的回归防线。
 *
 * 起因：b4747de 把 32px PNG favicon 换成 SVG 时删了 `*-32x32.png`，
 * 但文章模板与 404 还在引用它们 —— favicon 404，浏览器回退到旧缓存图标，
 * 「博客文章 / 小窝文章」的图标就和列表页不统一了。
 * 这里把「每个 rel=icon / apple-touch-icon 的目标必须存在」钉死。
 */
const ROOT = join(import.meta.dirname, '..', '..');
const SOURCES = [
  'index.html',
  'public/404.html',
  'blog/index.html',
  'blog/template/post.html',
  'blog/template/404.html',
  'nook/index.html',
  'nook/404.html',
  'nook/template/detail.html',
];

/** 图标链接的 href → public/ 下的实际文件（页面在站点任意深度，assets 都在根）。 */
function iconTargets(html: string): string[] {
  return [...html.matchAll(/<link\s+rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)].map(
    (match) => match[1] ?? ''
  );
}

describe('页面图标引用', () => {
  it('每个 rel=icon / apple-touch-icon 都指向 public/ 里真实存在的文件', () => {
    for (const source of SOURCES) {
      const html = readFileSync(join(ROOT, source), 'utf-8');
      const targets = iconTargets(html);
      // 每页至少要有 favicon；少了说明模板被改坏
      expect(targets.length, source).toBeGreaterThan(0);
      for (const href of targets) {
        const asset = href.replace(/^(\.\.\/|\/)*/, '').replace(/^\.\//, '');
        expect(asset.startsWith('assets/'), `${source} → ${href}`).toBe(true);
        expect(existsSync(join(ROOT, 'public', asset)), `${source} → ${href}`).toBe(true);
      }
    }
  });

  it('三枚 SVG 是同一套「墨底青线」家族，不再是透明底黑线', () => {
    for (const name of ['site', 'blog', 'nook']) {
      const svg = readFileSync(join(ROOT, 'public', 'assets', 'icons', `${name}.svg`), 'utf-8');
      expect(svg, name).toContain('viewBox="0 0 32 32"');
      expect(svg, name).toContain('linearGradient'); // 墨底渐变
      expect(svg, name).toContain('#5fd1b5'); // 受光描边
      expect(svg, name).toContain('#7fe3cc'); // 符号青线
      expect(svg, name).not.toContain('stroke="#111"');
    }
  });

  it('apple-touch-icon 是 192×192、四角不透明的 PNG', async () => {
    const sharp = (await import('sharp')).default;
    for (const file of ['site-wf-192x192.png', 'blog-192x192.png', 'nook-192x192.png']) {
      const path = join(ROOT, 'public', 'assets', 'icons', file);
      const meta = await sharp(path).metadata();
      expect(meta.width, file).toBe(192);
      expect(meta.height, file).toBe(192);
      // iOS 会把圆角外的透明像素渲染成黑块，所以左上角必须是实底
      const { data } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect(data[3], file).toBe(255);
    }
  });

  it('favicon 统一走 SVG 线稿，不再引用 32px 位图', () => {
    for (const source of SOURCES) {
      const html = readFileSync(join(ROOT, source), 'utf-8');
      expect(html, source).not.toContain('32x32');
      // rel="icon" 的主图标必须是 svg（apple-touch-icon 是 iOS 用的 PNG，另行允许）
      for (const match of html.matchAll(/<link\s+rel="icon"[^>]*>/g)) {
        expect(match[0], source).toContain('image/svg+xml');
        expect(match[0], source).toContain('.svg');
      }
    }
  });

  it('标签图标有深浅两版，每页的 data-light 都指向真实文件', () => {
    for (const source of SOURCES) {
      const html = readFileSync(join(ROOT, source), 'utf-8');
      const match = html.match(/<link\s+rel="icon"[^>]*href="([^"]+)"[^>]*data-light="([^"]+)"/);
      expect(match, source).not.toBeNull();
      const dark = match?.[1] ?? '';
      const light = match?.[2] ?? '';
      expect(dark, source).toMatch(/\.svg$/);
      expect(light, source).toMatch(/-light\.svg$/);
      expect(light, source).toBe(dark.replace(/\.svg$/, '-light.svg'));
      for (const href of [dark, light]) {
        const asset = href.replace(/^(\.\.\/|\/)*/, '').replace(/^\.\//, '');
        expect(existsSync(join(ROOT, 'public', asset)), `${source} → ${href}`).toBe(true);
      }
    }
  });

  it('三枚浅色 SVG 与深色版同构，只换底色与线色', () => {
    for (const name of ['site', 'blog', 'nook']) {
      const dark = readFileSync(join(ROOT, 'public', 'assets', 'icons', `${name}.svg`), 'utf-8');
      const light = readFileSync(
        join(ROOT, 'public', 'assets', 'icons', `${name}-light.svg`),
        'utf-8'
      );
      expect(light, name).toContain('viewBox="0 0 32 32"');
      // 几何逐字相同：只比 path 的 d，不比含颜色的 <g> 开标签
      const paths = [...dark.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
      expect(paths.length, name).toBeGreaterThan(0);
      for (const d of paths) expect(light, name).toContain(`d="${d}"`);
      expect(light, name).toContain('x="1" y="1" width="30" height="30" rx="9"');
      // 浅色 = 纸底 + 深青线，沿用 light 主题的 --primary / --primary-text
      expect(light, name).toContain('linearGradient');
      expect(light, name).toContain('#f4faf8');
      expect(light, name).toContain('#0b5f57');
      expect(light, name).not.toContain('#7fe3cc');
    }
  });

  it('主题脚本按生效配色换 favicon，并在 DOM 就绪后补一次', () => {
    const theme = readFileSync(join(ROOT, 'src/client/theme.ts'), 'utf-8');
    expect(theme).toContain('link[rel="icon"][data-light]');
    expect(theme).toContain("light.replace(/-light\\.svg$/, '.svg')");
    expect(theme).toContain("link.setAttribute('href', next)");
    // theme.js 在 <head> 同步跑，那一刻 link 可能还没解析
    expect(theme).toContain('() => applyFavicon(resolve())');
    expect(theme).toContain('applyFavicon(theme);');
  });
});
