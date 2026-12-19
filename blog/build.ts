import { readFileSync, readdirSync, writeFileSync, mkdirSync, copyFileSync, statSync } from 'fs';
import { join, basename } from 'path';
import { marked } from 'marked';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { createHash } from 'crypto';
import { PeleError, render as renderDiagramSvg } from 'pele';
import {
  countAndSortNames,
  countImages,
  countWords,
  escapeXml,
  estimateReadTime,
  getGitLastModified,
  parseFrontmatter as parseFrontmatterBase,
  renderTemplate,
  toYmd,
} from '../src/lib/build-utils';
import { renderCard } from '../src/lib/card';
import { renderFilterPanel } from '../src/lib/filters';
import { cardAttribute, icon, replaceIcons } from '../src/lib/icons';

// --- Diagram pre-rendering: Mermaid source → pele → inline SVG ---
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

function escapeCode(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* pele（obsidianmd/pele）在构建期把 Mermaid 源码渲成 SVG，同步、无浏览器、无网络。
   相比原来 mmdc → PNG → AVIF 那一套：不再为每张图各出一份浅色/深色位图，
   因为 pele 的配色全挂在 `--pele-*` 自定义属性上（映射写在 post.html 的「图表」一节），
   同一份内联 SVG 随 [data-theme] 换色，也就不用两张 <img> 靠 CSS 互相隐藏。
   SVG 带 viewBox 与 width/height，图片尺寸在 HTML 里就确定，不产生 CLS。 */
const DIAGRAM_PADDING = 10;

function renderDiagram(def: string): string {
  const hash = createHash('md5').update(def).digest('hex').slice(0, 10);
  try {
    const { svg, mermaidType } = renderDiagramSvg(def, {
      // SVG 内部的 id 全是全局的：同一页多张图必须各带前缀，否则 defs/marker 互相覆盖
      idPrefix: `dg-${hash}`,
      padding: DIAGRAM_PADDING,
    });
    return `<div class="diagram-block" data-type="${escapeCode(mermaidType)}">${svg}</div>`;
  } catch (error) {
    const detail =
      error instanceof PeleError
        ? `${error.code}${error.line ? ` @${error.line}:${error.column}` : ''} ${error.message}`
        : String(error);
    console.error(`Diagram render failed (${detail}): ${def.slice(0, 80)}`);
    // 失败时退回源码块：读者看到的是能读的 Mermaid 原文，而不是一个空占位
    return `<pre><code class="language-mermaid">${escapeCode(def)}</code></pre>`;
  }
}

function renderDiagramBlocks(html: string): string {
  const placeholderRe = /<!--DIAGRAM:(\S+?)-->/g;
  if (!placeholderRe.test(html)) return html;

  const rendered = new Map<string, string>();
  let count = 0;

  const out = html.replace(placeholderRe, (_match, b64: string) => {
    let html = rendered.get(b64);
    if (html === undefined) {
      html = renderDiagram(Buffer.from(b64, 'base64').toString('utf-8'));
      rendered.set(b64, html);
      count++;
    }
    return html;
  });

  if (count > 0) console.log(`  ✓ Rendered ${count} diagram(s) as inline SVG`);
  return out;
}

interface PostInfo {
  mdPath: string;
  slug: string;
  assetsDir: string | null;
}

interface PostData {
  slug: string;
  title: string;
  date: string;
  updated: string;
  tags: string[];
  description: string;
  readTime: number;
  wordCount: number;
  imageCount: number;
  pinned: boolean;
  prev?: { slug: string; title: string } | null;
  next?: { slug: string; title: string } | null;
}

marked.use({
  breaks: true,
  renderer: {
    image({ href, title, text }: { href: string; title?: string | null; text: string }): string {
      const titleAttr = title ? ` title="${title}"` : '';
      if (text) {
        return `<figure class="blog-img-figure"><img src="${href}" alt="${text}"${titleAttr} loading="lazy" decoding="async"><figcaption>${text}</figcaption></figure>`;
      }
      return `<img src="${href}" alt="${text}"${titleAttr} loading="lazy" decoding="async">`;
    },
    link({ href, title, text }: { href: string; title?: string | null; text: string }): string {
      const isExternal = /^https?:\/\//.test(href);
      const titleAttr = title ? ` title="${title}"` : '';
      if (isExternal) {
        return `<a href="${href}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
      }
      return `<a href="${href}"${titleAttr}>${text}</a>`;
    },
    code({ text, lang }: { text: string; lang?: string; escaped?: boolean }): string {
      if (lang === 'mermaid') {
        /* 源码 base64 进注释占位，构建期再换成 SVG：渲染是同步的，但占位让
           「先跑完整性检查、后渲染」这个顺序不受影响，也让同一段图只渲一次。 */
        const b64 = Buffer.from(text.trim()).toString('base64');
        return `<!--DIAGRAM:${b64}-->`;
      }
      const langClass = lang ? ` class="language-${lang}"` : '';
      return `<pre><code${langClass}>${escapeCode(text)}</code></pre>`;
    },
  },
  extensions: [
    {
      name: 'highlight',
      level: 'inline' as const,
      start(src: string): number | undefined {
        return src.match(/==/)?.index;
      },
      tokenizer(src: string) {
        const match = src.match(/^==(.+?)==/);
        if (match) return { type: 'highlight', raw: match[0], text: match[1] };
      },
      renderer(token: unknown): string {
        return `<mark>${marked.parseInline((token as { text: string }).text, { async: false })}</mark>`;
      },
    },
  ],
});

const postsDir = join(__dirname, 'post');
const outDir = join(__dirname, '..', 'dist', 'blog');
const templatesDir = join(__dirname, 'template');

function splitIntoSections(html: string): string {
  const sectionRe = /(<h[12][\s>])/g;
  const parts: string[] = [];
  let lastEnd = 0;
  let match;
  while ((match = sectionRe.exec(html)) !== null) {
    if (match.index > lastEnd) {
      parts.push(html.slice(lastEnd, match.index));
    }
    lastEnd = match.index;
  }
  if (lastEnd < html.length) {
    parts.push(html.slice(lastEnd));
  }
  if (parts.length <= 1) return html;
  return parts.map((p) => `<section class="blog-section">${p}</section>`).join('');
}

interface PostMeta extends Record<string, unknown> {
  title?: string;
  date?: string;
  updated?: string;
  tags?: string[];
  description?: string;
  pinned?: boolean;
}

function parseFrontmatter(content: string): { meta: PostMeta; body: string } {
  return parseFrontmatterBase<PostMeta>(content);
}
export { parseFrontmatter, escapeXml };

function copyDirSync(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const srcPath = join(src, entry.name),
      destPath = join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(srcPath, destPath);
    else if (!entry.name.endsWith('.md')) copyFileSync(srcPath, destPath);
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fff]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function addImageDimensions(html: string, assetsDir: string | null): Promise<string> {
  const imgRe = /<img([^>]*?)src="([^"]*)"([^>]*)>/g;
  const matches = [...html.matchAll(imgRe)];
  if (matches.length === 0) return html;

  const results = await Promise.all(
    matches.map(async (m) => {
      const [full, before, src, after] = m;
      if (!src || src.startsWith('http') || src.startsWith('data:')) return full;
      if (before.includes('width=') || after.includes('width=')) return full;
      try {
        const imgPath = assetsDir ? join(assetsDir, src.replace(/^\.\//, '')) : src;
        const meta = await sharp(imgPath).metadata();
        if (meta.width && meta.height) {
          return `<img${before}src="${src}" width="${meta.width}" height="${meta.height}"${after}>`;
        }
      } catch {
        /* skip unreadable images */
      }
      return full;
    })
  );

  let i = 0;
  return html.replace(imgRe, () => results[i++]);
}

function discoverPosts(): PostInfo[] {
  const results: PostInfo[] = [];
  for (const entry of readdirSync(postsDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push({
        mdPath: join(postsDir, entry.name),
        slug: basename(entry.name, '.md'),
        assetsDir: null,
      });
    } else if (entry.isDirectory()) {
      const dirPath = join(postsDir, entry.name);
      const mdFiles = readdirSync(dirPath).filter((f: string) => f.endsWith('.md'));
      if (mdFiles.length > 0)
        results.push({
          mdPath: join(dirPath, mdFiles[0]),
          slug: basename(entry.name),
          assetsDir: dirPath,
        });
    }
  }
  return results;
}

async function build(): Promise<void> {
  mkdirSync(outDir, { recursive: true });

  // Process posts
  const postInfos = discoverPosts();
  const posts: PostData[] = [];
  const postHtmlMap: Map<string, { toc: string; content: string; tocCollapsed: boolean }> =
    new Map();
  const headingRe = /<h([1234])>(.*?)<\/h\1>/g;

  for (const info of postInfos) {
    const raw = readFileSync(info.mdPath, 'utf-8');
    const { meta, body } = parseFrontmatter(raw);
    const htmlMarked = (marked(body) as string)
      .replace(/<table>/g, '<div class="table-wrapper"><table>')
      .replace(/<\/table>/g, '</table></div>');
    // Pre-render Mermaid diagrams as inline SVG (themed by CSS variables)
    const htmlWithDiagrams = renderDiagramBlocks(htmlMarked);
    const htmlBase = await addImageDimensions(htmlWithDiagrams, info.assetsDir);
    const readTime = estimateReadTime(body);

    // 最后修改日期：frontmatter > 最后一次 git 提交 > 文件 mtime
    const updated =
      meta.updated || getGitLastModified(info.mdPath) || toYmd(statSync(info.mdPath).mtime);

    posts.push({
      slug: info.slug,
      title: meta.title || info.slug,
      date: meta.date || '未知日期',
      updated,
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      description: meta.description || '',
      readTime,
      wordCount: countWords(body),
      imageCount: countImages(htmlWithDiagrams),
      pinned: meta.pinned === true,
    });

    // Standalone page (rewrite ./ paths to include slug directory)
    const htmlStandalone = htmlBase.replace(/\.\/(?=[^"']*\.avif)/g, `./${info.slug}/`);

    // Collect headings and add stable IDs based on text content
    interface Heading {
      id: string;
      level: number;
      text: string;
    }
    const headings: Heading[] = [];
    const usedIds = new Map<string, number>();
    const htmlWithIds = htmlStandalone.replace(headingRe, (_match, level, text) => {
      const cleanText = text.replace(/<[^>]+>/g, '');
      let id = slugify(cleanText);
      const count = usedIds.get(id) || 0;
      usedIds.set(id, count + 1);
      if (count > 0) id += `-${count}`;
      headings.push({ id, level: Number(level), text: cleanText });
      return `<h${level} id="${id}">${text}</h${level}>`;
    });

    // Build nested TOC: h1 (top, no arrow) > h2 (arrow, collapsible) > h3 (arrow if has h4) > h4
    const tocCollapsed = headings.length > 100;
    let tocHtml = '';
    const openGroups: number[] = []; // stack of open heading levels

    function closeTo(targetLevel: number): void {
      while (openGroups.length > 0 && openGroups[openGroups.length - 1] >= targetLevel) {
        openGroups.pop();
        tocHtml += '</div></div>';
      }
    }

    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];

      if (h.level === 1) {
        closeTo(1);
        tocHtml += `<div class="toc-item toc-h1"><a href="#${h.id}" data-level="1">${h.text}</a></div>`;
      } else if (h.level === 2) {
        closeTo(2);
        const hasH3Children = i + 1 < headings.length && headings[i + 1].level >= 3;
        if (hasH3Children) {
          const collapsed = tocCollapsed ? ' collapsed' : '';
          tocHtml += `<div class="toc-group${collapsed}"><div class="toc-item"><span class="toc-arrow"></span><a href="#${h.id}" data-level="2" class="toc-link">${h.text}</a></div><div class="toc-children">`;
          openGroups.push(2);
        } else {
          tocHtml += `<div class="toc-item"><span class="toc-spacer"></span><a href="#${h.id}" data-level="2" class="toc-link">${h.text}</a></div>`;
        }
      } else if (h.level === 3) {
        closeTo(3);
        const hasChildren = i + 1 < headings.length && headings[i + 1].level === 4;
        if (hasChildren) {
          tocHtml += `<div class="toc-group collapsed"><div class="toc-item"><span class="toc-arrow"></span><a href="#${h.id}" data-level="3" class="toc-link">${h.text}</a></div><div class="toc-children">`;
          openGroups.push(3);
        } else {
          tocHtml += `<div class="toc-item"><span class="toc-spacer"></span><a href="#${h.id}" data-level="3" class="toc-link">${h.text}</a></div>`;
        }
      } else {
        // h4 — always a leaf
        tocHtml += `<div class="toc-item"><span class="toc-spacer"></span><a href="#${h.id}" data-level="4" class="toc-link">${h.text}</a></div>`;
      }
    }
    closeTo(0);

    // Prepend article title as first TOC item (scrolls to top)
    /* 用真链接而不是 `onclick` + `cursor:pointer` 的 div：
       `href="#top"` 是 HTML 规范里的魔法片段（页面没有 id="top" 时滚到文档顶部），
       键盘可聚焦、读屏会念成链接，也让 post.html 里「点目录项就收起抽屉」那段
       委托（closest('a, .toc-title')）自然覆盖到它 —— 之前它只挂了内联 onclick，
       跳转后抽屉关不掉，正是那个 bug 的来源。
       单引号写成转义的 `&#39;` 无必要：这里不用单引号拼属性。 */
    const titleText = escapeXml(meta.title || info.slug);
    tocHtml =
      `<div class="toc-item toc-title"><a href="#top"><span>${titleText}</span></a></div>` +
      tocHtml;

    postHtmlMap.set(info.slug, {
      toc: tocHtml,
      content: splitIntoSections(htmlWithIds),
      tocCollapsed,
    });

    // Copy assets
    if (info.assetsDir) {
      copyDirSync(info.assetsDir, join(outDir, info.slug));
    }
  }

  const pinned = posts
    .filter((p) => p.pinned)
    .sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime());
  const rest = posts
    .filter((p) => !p.pinned)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  posts.splice(0, posts.length, ...pinned, ...rest);

  // Add prev/next and generate final HTML
  const postTemplate = withScriptVersions(readFileSync(join(templatesDir, 'post.html'), 'utf-8'));
  for (let i = 0; i < posts.length; i++) {
    posts[i].prev =
      i < posts.length - 1 ? { slug: posts[i + 1].slug, title: posts[i + 1].title } : null;
    posts[i].next = i > 0 ? { slug: posts[i - 1].slug, title: posts[i - 1].title } : null;

    const post = posts[i];
    const { toc, content, tocCollapsed } = postHtmlMap.get(post.slug)!;

    let prevNextHtml = '';
    if (post.prev) {
      prevNextHtml += `<a class="blog-nav-post prev" href="${encodeURIComponent(post.prev.slug)}.html"><div class="blog-nav-post-label">&larr; 上一篇</div><div class="blog-nav-post-title">${escapeXml(post.prev.title)}</div></a>`;
    }
    if (post.next) {
      prevNextHtml += `<a class="blog-nav-post next" href="${encodeURIComponent(post.next.slug)}.html"><div class="blog-nav-post-label">下一篇 &rarr;</div><div class="blog-nav-post-title">${escapeXml(post.next.title)}</div></a>`;
    }

    const postHtml = renderTemplate(postTemplate, {
      slug: post.slug,
      description: escapeXml(post.description),
      descriptionHtml: post.description
        ? `<p class="blog-article-desc">${escapeXml(post.description)}</p>`
        : '',
      title: escapeXml(post.title),
      date: post.date,
      updated: post.updated,
      readTime: String(post.readTime),
      wordCount: String(post.wordCount),
      imageCount: String(post.imageCount),
      /* 文章页头部元信息：和列表卡同一口径 —— 只留「什么时候更新的 / 要读多久 / 多长」。
         去掉了「创建于」：它与「更新于」在绝大多数文章里是同一天，两段日期并排等于重复；
         发布日仍由 <meta property="article:published_time"> 和 JSON-LD 的 datePublished 携带。
         也去掉了「N 张图片」：0 张图片的稿子占多数，这一项在列表和正文里都不提供信息。
         分隔符统一成卡片用的「 · 」—— 原来那排 ASCII 竖线在中文里读起来像表格。
         空格分工是刻意的：段内一律 &nbsp;（日期 / 时长 / 字数各自不可拆），
         「 · 」前的 &nbsp; 让分隔符跟着前一段走、后面留一个普通空格 —— 断行只发生在
         这里，320px 窄屏能拆成两行而不是横向溢出，正常宽度仍是一行。 */
      articleMeta: [
        `更新于\u00a0${escapeXml(post.updated)}`,
        `阅读约\u00a0${post.readTime}\u00a0分钟`,
        `${post.wordCount}\u00a0字`,
      ].join('\u00a0· '),
      tags: post.tags.map((t) => `<span class="tag">${escapeXml(t)}</span>`).join(' '),
      /* 导航里这一簇是速览，但宽度不再写死「前三颗」：标签全量输出，
         容器随导航剩余宽度伸缩；放不下时 CSS 裁掉尾部并渐隐，title 里带完整信息。
         头部标签行仍是权威来源，导航这份只负责滚到文章底部时不用回顶。 */
      navTags: post.tags.map((t) => `<span>${escapeXml(t)}</span>`).join(''),
      navTitle: [
        post.tags.join(' · '),
        `更新于 ${post.updated}`,
        `阅读约 ${post.readTime} 分钟`,
        `${post.wordCount} 字`,
      ].join(' · '),
      keywords: escapeXml(post.tags.join(', ')),
      articleTags: post.tags
        .map((t) => `<meta property="article:tag" content="${escapeXml(t)}">`)
        .join('\n    '),
      toc,
      content,
      /* body 上常驻 `reading`（文章页的阅读版式作用域），`toc-collapsed` 按需附加。
         两者都放在同一个属性里，模板只需要一个 {{tocCollapsed}} 占位。 */
      tocCollapsed: tocCollapsed ? ' class="reading toc-collapsed"' : ' class="reading"',
      prevNext: prevNextHtml,
    });
    writeFileSync(join(outDir, `${post.slug}.html`), replaceIcons(postHtml));
  }

  const allTags = [...new Set(posts.flatMap((p) => p.tags))];
  const tagStats = countAndSortNames(posts.flatMap((p) => p.tags));

  // Generate data.json for main site blog preview
  /* `readTime` 一并导出：首页预览卡与列表页卡现在是同一个渲染器（src/lib/card.ts），
     两处都得有阅读时长这一格；早先只给列表页算，预览卡只能少一块，
     同一条文章的两种卡片会长得不一样。 */
  const dataJson = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    updated: p.updated,
    tags: p.tags,
    description: p.description,
    readTime: p.readTime,
    ...(p.pinned ? { pinned: true } : {}),
  }));
  writeFileSync(join(outDir, 'data.json'), JSON.stringify({ posts: dataJson, allTags }, null, 2));

  // Generate RSS feed
  const rssItems = posts
    .map(
      (p) => `
    <item>
        <title>${escapeXml(p.title)}</title>
        <link>https://cmixed.github.io/blog/${encodeURIComponent(p.slug)}.html</link>
        <description>${escapeXml(p.description)}</description>
        <pubDate>${new Date(p.date).toUTCString()}</pubDate>
        <guid>https://cmixed.github.io/blog/${encodeURIComponent(p.slug)}.html</guid>
    </item>`
    )
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>cmixed 博客</title>
    <link>https://cmixed.github.io/blog/</link>
    <atom:link href="https://cmixed.github.io/blog/feed.xml" rel="self" type="application/rss+xml"/>
    <description>cmixed 的技术博客 - C++、Rust、系统编程、AI 应用</description>
    <language>zh-cn</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
</channel>
</rss>`;

  writeFileSync(join(outDir, 'feed.xml'), rss);

  // Generate sitemap with blog posts
  const sitemapUrls = posts
    .map(
      (p) => `  <url>
    <loc>https://cmixed.github.io/blog/${encodeURIComponent(p.slug)}.html</loc>
    <lastmod>${p.updated}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    )
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://cmixed.github.io/blog/</loc>
    <lastmod>${posts.length > 0 ? posts[0].updated : toYmd(new Date())}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
${sitemapUrls}
</urlset>`;

  writeFileSync(join(outDir, 'sitemap.xml'), sitemap);

  // Generate static blog list page
  const indexTemplate = withScriptVersions(readFileSync(join(__dirname, 'index.html'), 'utf-8'));
  /* 筛选栏由 src/lib/filters.ts 统一渲染：标签分面，客户端负责多选 /
     实时计数 / URL 状态；模板只留 {{filterPanel}} 一个占位。 */
  const filterPanel = renderFilterPanel({
    facets: [
      {
        key: 'tag',
        label: '标签',
        param: 'tags',
        cardAttr: 'data-tags',
        values: tagStats.map((t) => ({ value: t.name, label: t.name, count: t.count })),
      },
    ],
    total: posts.length,
    unit: '篇',
    ariaLabel: '标签筛选',
    identityIcon: icon('blog'),
  });
  const postsHtml = posts
    .map((p) => {
      // 客户端搜索的匹配源：标题 + 摘要 + 标签（仅元数据，不含正文）
      const searchKey = [p.title, p.description, ...p.tags].join(' ').toLowerCase();
      /* 博客没有独立的技术栈字段，角标只能借首个标签；借了就从标签行里摘掉，
         否则「C++ 图标 + C++ 标签」在同一张卡上出现两次。 */
      const attr = cardAttribute({ tags: p.tags, withLabel: false });
      /* 卡片只留两段元信息，且都做成了标签行尾部的块：
         **要读多久** + **什么时候更新的（YYMM）**。
         原来一行五段（阅读 / 创建 / 更新 / 字数 / 图片数），12.8px 的字挤成一条灰带：
         扫视时读不出主次，而且「0 张图片」对一个列表页来说不提供任何信息。
         字数与图片数仍然在文章页的元信息里，那里才是需要它们的地方。 */
      return renderCard({
        kind: 'blog',
        surface: 'list',
        href: `./${encodeURIComponent(p.slug)}.html`,
        title: p.title,
        desc: p.description,
        tags: p.tags,
        attr,
        consumedTag: attr?.fromTag ? p.tags[0] : null,
        pinned: p.pinned,
        readTime: p.readTime,
        updated: p.updated,
        data: {
          'data-date': p.date,
          'data-updated': p.updated,
          'data-search': searchKey,
        },
      });
    })
    .join('');
  const indexHtml = replaceIcons(
    indexTemplate.replace('{{filterPanel}}', filterPanel).replace('{{posts}}', postsHtml)
  );
  writeFileSync(join(outDir, 'index.html'), indexHtml);

  // Generate blog 404 page
  const notFoundTemplate = readFileSync(join(templatesDir, '404.html'), 'utf-8');
  writeFileSync(join(outDir, '404.html'), replaceIcons(notFoundTemplate));

  // Copy main CSS
  const cssDir = join(__dirname, '..', 'dist', 'assets');
  const cssFiles = readdirSync(cssDir).filter((f: string) => f.endsWith('.css'));
  if (cssFiles.length > 0)
    writeFileSync(join(outDir, 'style.css'), readFileSync(join(cssDir, cssFiles[0]), 'utf-8'));

  // Copy vendor scripts (self-hosted highlight.js)
  const vendorDir = join(__dirname, 'vendor');
  if (statSync(vendorDir).isDirectory()) {
    copyDirSync(vendorDir, join(outDir, 'vendor'));
  }

  console.log(`✓ ${posts.length} posts, ${allTags.length} tags, RSS feed, 404 page`);
}

// Only run build when executed directly, not when imported
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
