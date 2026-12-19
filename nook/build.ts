import { readFileSync, readdirSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';
import {
  countAndSortNames,
  parseFrontmatter as parseFrontmatterBase,
  escapeXml,
  getGitLastModified,
} from '../src/lib/build-utils';
import { renderCard } from '../src/lib/card';
import { renderFilterPanel } from '../src/lib/filters';
import { cardAttribute, categoryIcon, icon, pinBadge, replaceIcons } from '../src/lib/icons';
import { marked } from 'marked';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/* 产物脚本是固定文件名，浏览器/CDN 按 URL 缓存 —— 改了内容、用户拿到的还是旧版。
   这里读 dist 里已经写好的文件算一个短 hash，拼成 ?v=，与主页那边（vite 插件）
   用的是同一套算法。 */
function scriptVersion(name: string): string {
  try {
    const file = join(__dirname, '..', 'dist', `${name}.js`);
    return createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8);
  } catch {
    return '0';
  }
}

function withScriptVersions(html: string): string {
  return html.replace(
    /(\.\.\/)(theme|cursor|ui|list)\.js/g,
    (_m, prefix: string, n: string) => `${prefix}${n}.js?v=${scriptVersion(n)}`
  );
}

const filesDir = join(__dirname, 'file');
const outDir = join(__dirname, '..', 'dist', 'nook');

interface ResourceData {
  id: string;
  title: string;
  category: string;
  file: string | null;
  url: string;
  pin: boolean;
  size: string;
  date: string;
  /** 最后更新时间：frontmatter 的 updated，没写就等同创建时间（排序用） */
  updated: string;
  tags: string[];
  /** 运行平台（Windows / Web …）。与 tags 分开：它决定卡片右上角那颗图标 */
  platform: string;
  /** 实现语言（C++ …）。多数资源没有，留空即按平台 → 首个标签回退 */
  language: string;
  description: string;
  body: string;
  dirPath: string;
}

interface ResourceMeta extends Record<string, unknown> {
  title?: string;
  category?: string;
  file?: string;
  url?: string;
  pin?: boolean | string;
  date?: string;
  updated?: string;
  tags?: string[];
  platform?: string;
  language?: string;
  description?: string;
}

function parseFrontmatter(content: string): { meta: ResourceMeta; body: string } {
  return parseFrontmatterBase<ResourceMeta>(content);
}

const CATEGORY_NAMES: Record<string, string> = {
  doc: '文档',
  tool: '工具',
  code: '代码',
  website: '网站',
};

function truncateText(text: string, maxLen: number): string {
  const clean = text
    .replace(/[#*`[\]()>!-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen) + '...';
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0);
  return `${size} ${units[i]}`;
}

function discoverResources(): ResourceData[] {
  const results: ResourceData[] = [];
  const categories = ['doc', 'tool', 'code', 'website'];

  for (const category of categories) {
    const categoryDir = join(filesDir, category);
    try {
      statSync(categoryDir);
    } catch {
      continue;
    }

    for (const entry of readdirSync(categoryDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dirPath = join(categoryDir, entry.name);
      const mdPath = join(dirPath, 'index.md');

      try {
        statSync(mdPath);
      } catch {
        continue;
      }

      const raw = readFileSync(mdPath, 'utf-8');
      const { meta, body } = parseFrontmatter(raw);
      const description = (meta.description as string) || truncateText(body, 120);
      const resourceUrl = (meta.url as string) || '';
      const isPinned = meta.pin === true || meta.pin === 'true';

      let filePath: string | null = null;
      let fileSize = '';
      // 日期：frontmatter > 最后一次 git 提交 > 资源文件/正文 mtime
      let resourceDate = meta.date || getGitLastModified(mdPath) || '';
      if (meta.file) {
        try {
          const fileStat = statSync(join(dirPath, meta.file));
          filePath = meta.file;
          fileSize = formatFileSize(fileStat.size);
          if (!resourceDate) {
            resourceDate = fileStat.mtime.toISOString().slice(0, 10);
          }
        } catch {
          console.warn(`  ⚠ File not found: ${entry.name}/${meta.file}`);
        }
      } else if (resourceUrl) {
        fileSize = '外部链接';
      }
      if (!resourceDate) {
        try {
          const mdStat = statSync(mdPath);
          resourceDate = mdStat.mtime.toISOString().slice(0, 10);
        } catch {
          resourceDate = '';
        }
      }

      results.push({
        id: entry.name,
        title: meta.title || entry.name,
        category: meta.category || category,
        file: filePath,
        url: resourceUrl,
        pin: isPinned,
        size: fileSize,
        date: resourceDate,
        updated: meta.updated || resourceDate,
        tags: Array.isArray(meta.tags) ? meta.tags : [],
        platform: typeof meta.platform === 'string' ? meta.platform : '',
        language: typeof meta.language === 'string' ? meta.language : '',
        description,
        body,
        dirPath,
      });
    }
  }

  results.sort((a, b) => {
    if (a.pin !== b.pin) return a.pin ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
  return results;
}

// 栏顶这一行既是面板的说明、也是「全部」复位动作：共 N 个 · X 个分类。
// 统计从页头副标题搬上来，页头只剩标语；保留 .list-chip 类给筛选脚本绑状态。
// aria-label 补一个动作说明：「共 5 个 · 4 个分类」单看不像一个可点的按钮。
function renderResources(resources: ResourceData[]): string {
  if (resources.length === 0) {
    return `<div class="nook-empty"><div class="nook-empty-icon">${icon('package')}</div><p>暂无资源</p></div>`;
  }

  return resources
    .map((r) => {
      const catName = CATEGORY_NAMES[r.category] || r.category;
      // 客户端搜索的匹配源：标题 + 摘要 + 分类 + 语言 / 平台 + 标签
      const searchKey = [
        r.title,
        r.description,
        r.category,
        catName,
        r.language,
        r.platform,
        ...r.tags,
      ]
        .join(' ')
        .toLowerCase();

      return renderCard({
        kind: 'nook',
        surface: 'list',
        href: `${encodeURIComponent(r.id)}.html`,
        title: r.title,
        desc: r.description,
        tags: r.tags,
        /* 右上角只画分类图标 —— 语言 / 平台早先并排在这里，右上角是两个方块；
           分类不是标签，所以标签一条不少。 */
        attr: cardAttribute({ category: r.category, categoryName: catName, withLabel: false }),
        pinned: r.pin,
        /* 体积块只对「真的能下」的资源有意义：数据里链接型资源的 size 写的是
           「外部链接」，分类却可能是 tool（比如「连点器」官网），
           所以判据是「有没有 url / size 是不是占位文案」，而不是只看 category。 */
        size: r.url || r.size === '外部链接' ? '' : r.size,
        updated: r.updated || r.date,
        /* 日期块就是这颗资源的动作入口（列表卡上的「下载 / 访问」按钮已撤，
           功能搬到了日期上）：网站型开新窗，文件型走 download，两者都没有就
           只留纯日期、点击回到详情页。 */
        action: r.url
          ? { href: r.url, label: `访问网站：${r.title}`, external: true }
          : r.file
            ? {
                href: `file/${encodeURIComponent(r.id)}/${encodeURIComponent(r.file)}`,
                label: `下载 ${r.file}`,
                download: true,
              }
            : undefined,
        data: {
          'data-category': r.category,
          'data-date': r.date,
          'data-updated': r.updated,
          'data-search': searchKey,
        },
      });
    })
    .join('');
}

function renderDetailPage(r: ResourceData, all: ResourceData[]): string {
  const catIcon = categoryIcon(r.category);
  const catName = CATEGORY_NAMES[r.category] || r.category;
  const tags = r.tags.map((t) => `<span class="card-tag">${escapeXml(t)}</span>`).join('');
  const metaParts = [];
  if (r.size) metaParts.push(escapeXml(r.size));
  if (r.date) metaParts.push(escapeXml(r.date));
  const metaStr = metaParts.join(' · ');
  let downloadBtn: string;
  if (r.url) {
    downloadBtn = `<a href="${escapeXml(r.url)}" class="nook-detail-download nook-btn-website" target="_blank" rel="noopener">访问网站 →</a>`;
  } else if (r.file) {
    downloadBtn = `<a href="file/${encodeURIComponent(r.id)}/${encodeURIComponent(r.file)}" class="nook-detail-download" download>下载 ${escapeXml(r.file)}</a>`;
  } else {
    downloadBtn = `<span class="nook-detail-download" style="opacity:0.5;cursor:not-allowed">文件缺失</span>`;
  }
  const content = marked.parse(r.body, { async: false });
  const descriptionHtml = r.description
    ? `<p class="nook-detail-desc">${escapeXml(r.description)}</p>`
    : '';

  /* 左侧「相关资源」：当前这条排最前并标成当前页，其次是同分类，再按更新时间倒序。
     它复用博客文章页的目录托盘，只是条目从「正文标题」换成「资源名称 + 分类 / 体积」，
     读者在详情页里仍能横向切换其余资源，不再只能退回列表。 */
  const relatedOrder = [...all].sort((a, b) => {
    const rank = (item: ResourceData): number =>
      item.id === r.id ? 0 : item.category === r.category ? 1 : 2;
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return (b.updated || b.date).localeCompare(a.updated || a.date);
  });
  const relatedHtml = relatedOrder
    .map((item) => {
      const isCurrent = item.id === r.id;
      const cat = CATEGORY_NAMES[item.category] || item.category;
      const size = item.url ? '链接' : item.size;
      const meta = size ? `${escapeXml(cat)} · ${escapeXml(size)}` : escapeXml(cat);
      const body = `<span class="nook-related-icon">${categoryIcon(item.category)}</span>
                <span class="nook-related-body"><span class="nook-related-name">${escapeXml(item.title)}</span><span class="nook-related-meta">${meta}</span></span>`;
      return isCurrent
        ? `<span class="nook-related-item is-current" aria-current="page">${body}</span>`
        : `<a class="nook-related-item" href="${encodeURIComponent(item.id)}.html">${body}</a>`;
    })
    .join('');

  const tpl = withScriptVersions(readFileSync(join(__dirname, 'template', 'detail.html'), 'utf-8'));
  const pinMark = r.pin ? pinBadge() : '';
  return replaceIcons(
    tpl
      .replace('{{titleHtml}}', pinMark + escapeXml(r.title))
      .replace(/\{\{title\}\}/g, escapeXml(r.title))
      .replace('{{description}}', escapeXml(r.description))
      .replace('{{slug}}', encodeURIComponent(r.id))
      .replace('{{categoryIcon}}', catIcon)
      .replace('{{categoryName}}', catName)
      .replace('{{size}}', metaStr)
      .replace('{{navMeta}}', metaStr)
      .replace(
        '{{navTags}}',
        [
          // 分类也进导航簇：≥640 时正文头部的分类 / 标签 / 大小日期整行都撤掉，
          // 导航里必须带着同样三样信息，不能只留标签和日期。
          `<span class="nav-meta-category">${escapeXml(catName)}</span>`,
          ...r.tags.map((t) => `<span>${escapeXml(t)}</span>`),
        ].join('')
      )
      .replace('{{navTitle}}', escapeXml([catName, ...r.tags, metaStr].filter(Boolean).join(' · ')))
      .replace('{{tags}}', tags)
      .replace('{{downloadBtn}}', downloadBtn)
      .replace('{{descriptionHtml}}', descriptionHtml)
      .replace('{{content}}', content)
      .replace('{{related}}', relatedHtml)
  );
}

async function build(): Promise<void> {
  mkdirSync(outDir, { recursive: true });

  const resources = discoverResources();
  const categories = [...new Set(resources.map((r) => r.category))];
  const categoryStats = countAndSortNames(resources.map((r) => r.category));
  const tagStats = countAndSortNames(resources.flatMap((r) => r.tags));

  const filterPanel = renderFilterPanel({
    facets: [
      {
        key: 'category',
        label: '分类',
        param: 'category',
        cardAttr: 'data-category',
        values: categoryStats.map(({ name, count }) => ({
          value: name,
          label: CATEGORY_NAMES[name] || name,
          count,
          icon: categoryIcon(name),
        })),
      },
      {
        key: 'tag',
        label: '标签',
        param: 'tags',
        cardAttr: 'data-tags',
        values: tagStats.map(({ name, count }) => ({ value: name, label: name, count })),
      },
    ],
    total: resources.length,
    unit: '个',
    ariaLabel: '资源筛选',
    identityIcon: icon('nook'),
  });
  const resourcesHtml = renderResources(resources);

  const template = withScriptVersions(readFileSync(join(__dirname, 'index.html'), 'utf-8'));
  const html = replaceIcons(
    template.replace('{{filterPanel}}', filterPanel).replace('{{resources}}', resourcesHtml)
  );
  writeFileSync(join(outDir, 'index.html'), html);

  // Generate detail pages
  for (const r of resources) {
    const detailHtml = renderDetailPage(r, resources);
    writeFileSync(join(outDir, `${r.id}.html`), detailHtml);
  }

  // Copy 404 page
  const notFoundSrc = join(__dirname, '404.html');
  try {
    statSync(notFoundSrc);
    writeFileSync(join(outDir, '404.html'), replaceIcons(readFileSync(notFoundSrc, 'utf-8')));
  } catch {
    // 404 page is optional
  }

  // Copy main CSS from Vite output
  const cssDir = join(__dirname, '..', 'dist', 'assets');
  try {
    const cssFiles = readdirSync(cssDir).filter((f: string) => f.endsWith('.css'));
    if (cssFiles.length > 0) {
      writeFileSync(join(outDir, 'style.css'), readFileSync(join(cssDir, cssFiles[0]), 'utf-8'));
    }
  } catch {
    console.warn('  ⚠ Could not copy CSS from dist/assets/');
  }

  // Copy resource files
  for (const r of resources) {
    if (!r.file) continue;
    const srcFile = join(r.dirPath, r.file);
    const destDir = join(outDir, 'file', r.id);
    mkdirSync(destDir, { recursive: true });
    try {
      copyFileSync(srcFile, join(destDir, r.file));
    } catch {
      console.warn(`  ⚠ Failed to copy: ${r.id}/${r.file}`);
    }
  }

  // Generate data.json
  const dataJson = resources.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    file: r.file,
    url: r.url,
    pin: r.pin,
    size: r.size,
    date: r.date,
    updated: r.updated,
    tags: r.tags,
    /* platform / language 必须一起带上：首页的资源预览卡读的就是这份 JSON，
       漏掉它们会让首页那边全部回退到「首个标签」，而列表页（构建期直出）却正确 ——
       同一个资源在两处显示不同的右上角属性。 */
    platform: r.platform,
    language: r.language,
    description: r.description,
  }));
  writeFileSync(
    join(outDir, 'data.json'),
    JSON.stringify({ resources: dataJson, categories }, null, 2)
  );

  // Generate RSS feed
  const rssItems = resources
    .sort((a, b) => {
      if (a.pin !== b.pin) return a.pin ? -1 : 1;
      return b.date.localeCompare(a.date);
    })
    .map(
      (r) => `
    <item>
        <title>${escapeXml(r.title)}</title>
        <link>https://cmixed.github.io/nook/${encodeURIComponent(r.id)}.html</link>
        <description>${escapeXml(r.description)}</description>
        <pubDate>${new Date(r.date).toUTCString()}</pubDate>
        <guid>https://cmixed.github.io/nook/${encodeURIComponent(r.id)}.html</guid>
    </item>`
    )
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>cmixed 资源小窝</title>
    <link>https://cmixed.github.io/nook/</link>
    <atom:link href="https://cmixed.github.io/nook/feed.xml" rel="self" type="application/rss+xml"/>
    <description>实用工具、文档与代码资源</description>
    <language>zh-cn</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
</channel>
</rss>`;

  writeFileSync(join(outDir, 'feed.xml'), rss);

  // Generate sitemap. The root /sitemap.xml is an index that references this file.
  const buildDate = new Date().toISOString().slice(0, 10);
  const latestUpdated = resources.reduce(
    (latest, r) => (r.updated > latest ? r.updated : latest),
    buildDate
  );
  const sitemapUrls = resources
    .map(
      (r) => `  <url>
    <loc>https://cmixed.github.io/nook/${encodeURIComponent(r.id)}.html</loc>
    <lastmod>${r.updated || buildDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    )
    .join('\n');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://cmixed.github.io/nook/</loc>
    <lastmod>${latestUpdated}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
${sitemapUrls}
</urlset>`;
  writeFileSync(join(outDir, 'sitemap.xml'), sitemap);

  console.log(
    `✓ ${resources.length} resources, ${categories.length} categories, RSS feed, sitemap`
  );
}

// Only run build when executed directly, not when imported
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
