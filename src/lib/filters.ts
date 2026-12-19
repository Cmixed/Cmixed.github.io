/**
 * 列表页筛选面板的构建期渲染（博客 / 资源小窝共用）。
 *
 * 之前两个 build.ts 各自拼「全部」统计牌 + 一排 .list-chip；博客只拼标签、
 * 小窝只拼分类，资源卡上的 tags 明明存在却不可筛。这里把结构收成一份：
 *
 *   - facet 是数据：标签 / 分类 / 以后加的年份、语言都同构；
 *   - 每个 facet 自带 URL 参数名和卡片属性名；
 *   - 客户端 filters.ts 只读 DOM（data-facet / data-value / data-count），
 *     不关心博客还是小窝；
 *   - 计数只是构建期初值，客户端会按当前搜索和其他分面实时重算。
 */
import { escapeXml } from './build-utils';

export interface FilterValue {
  value: string;
  label: string;
  count: number;
  /** 可信的构建期内联 SVG（分类图标）；标签不传。 */
  icon?: string;
}

export interface FilterFacet {
  /** 客户端 state 的键，如 tag / category。 */
  key: string;
  /** 分组标题，如「标签」「分类」。 */
  label: string;
  /** URL 参数名；tag 用 tags（兼容旧的 tag），category 用 category。 */
  param: string;
  /** 卡片上的属性名；tag 是 data-tags，category 是 data-category。 */
  cardAttr: string;
  /** 已按热度 / 名称排好序，渲染不再排序。 */
  values: FilterValue[];
}

export interface FilterPanelOptions {
  facets: FilterFacet[];
  total: number;
  /** 数量单位：篇 / 个。 */
  unit: string;
  ariaLabel: string;
  /** 栏目身份图标（blog / nook），静默色，滚动到标签长尾时仍看得见是哪一页。 */
  identityIcon?: string;
}

/* 按粗估的渲染宽度判断是否要跨两列：中文字宽约 13px，ASCII 约 7.4px。
   阈值 112px：面板两列每列约 110px，减去计数(约 14px)与内边距(约 20px)后
   可用 76px —— 但短标签仍按两列排才不破坏节奏，只有真正放不下的才跨列。
   80px 那版让「大规模软件开发」(91px) 也跨整行，把两列网格打断。 */
function displayWidth(label: string): number {
  let width = 0;
  for (const char of label) {
    width += /[\u2e80-\u9fff\uf900-\ufaff]/.test(char) ? 13 : 7.4;
  }
  return width;
}

const WIDE_LABEL_WIDTH = 112;

/* 热度断层：计数降序排，从「≥2 篇」掉到「1 篇」的那道坎。
   只标一次、标在长尾第一项之前 —— 每档都标的话线比内容还多。
   构建期静态插入：它标的是「原本的长尾从哪开始」，客户端重算计数时
   不跟着动，避免筛选时标签跳来跳去。 */
const HOT_MIN_COUNT = 2;

/* 列间竖线只画在「右边这一行确实还有一枚」的 chip 上。
   跨整行的元素（长尾分界、is-wide）会强制换行，所以先按行分组再标；一行只剩
   一颗时不画，否则分面只有一项时右侧会凭空挂一条线。
   两套列数：桌面栏与手机 2 列，平板抽屉 3 列 —— 各算一份，CSS 按断点取用。 */
function gutterFlags(fullWidth: boolean[], columns: number): boolean[] {
  const flags = fullWidth.map(() => false);
  let run: number[] = [];
  const flush = () => {
    for (let i = 0; i < run.length - 1; i += 1) flags[run[i]] = true;
    run = [];
  };
  fullWidth.forEach((full, index) => {
    if (full) {
      flush();
      return;
    }
    run.push(index);
    if (run.length === columns) flush();
  });
  flush();
  return flags;
}

function renderFacet(facet: FilterFacet): string {
  const id = `facet-${escapeXml(facet.key)}`;
  let splitPlaced = false;
  type Entry = { kind: 'split' } | { kind: 'chip'; item: FilterValue };
  const entries: Entry[] = [];
  facet.values.forEach((item, index) => {
    const split =
      index > 0 && item.count < HOT_MIN_COUNT && (facet.values[0]?.count ?? 0) >= HOT_MIN_COUNT;
    if (split && !splitPlaced) {
      entries.push({ kind: 'split' });
      splitPlaced = true;
    }
    entries.push({ kind: 'chip', item });
  });

  const fullWidth = entries.map(
    (entry) => entry.kind === 'split' || displayWidth(entry.item.label) > WIDE_LABEL_WIDTH
  );
  const left2 = gutterFlags(fullWidth, 2);
  const mid3 = gutterFlags(fullWidth, 3);

  const values = entries
    .map((entry, slot) => {
      if (entry.kind === 'split') {
        return '<div class="filter-facet-split" role="separator" aria-label="热门与长尾分界"><span>长尾</span></div>';
      }
      const { item } = entry;
      const icon = item.icon
        ? `<span class="filter-value-icon" aria-hidden="true">${item.icon}</span>`
        : '';
      const wide = displayWidth(item.label) > WIDE_LABEL_WIDTH ? ' is-wide' : '';
      const gutter = `${left2[slot] ? ' is-left' : ''}${mid3[slot] ? ' is-mid' : ''}`;
      return `<button type="button" class="list-chip filter-value${wide}${gutter}" data-facet="${escapeXml(
        facet.key
      )}" data-value="${escapeXml(item.value)}" data-count="${item.count}" aria-pressed="false">
        <span class="list-chip-label">${icon}<span class="list-chip-text">${escapeXml(
          item.label
        )}</span></span>
        <span class="list-chip-count">${item.count}</span>
      </button>`;
    })
    .join('');

  return `<section class="filter-facet" data-facet="${escapeXml(
    facet.key
  )}" data-param="${escapeXml(facet.param)}" data-card-attr="${escapeXml(
    facet.cardAttr
  )}" aria-labelledby="${id}">
    <div class="filter-facet-head">
        <h3 class="filter-facet-title" id="${id}">${escapeXml(facet.label)}</h3>
        <div class="filter-facet-selected" data-selected-for="${escapeXml(facet.key)}" hidden></div>
    </div>
    <div class="filter-values">${values}</div>
  </section>`;
}

/**
 * 整个 aside 由这里输出，模板只留一个 `{{filterPanel}}` 占位。
 * 初始状态是「全部」：客户端按 URL 再点亮 active。
 */
export function renderFilterPanel(opts: FilterPanelOptions): string {
  return `<aside class="list-filters-panel" id="filterPanel" aria-label="${escapeXml(
    opts.ariaLabel
  )}" data-unit="${escapeXml(opts.unit)}">
    <div class="list-filters-head">
        <div class="list-filters-status">
            ${opts.identityIcon ? `<span class="list-filters-mark" aria-hidden="true">${opts.identityIcon}</span>` : ''}
            <span class="list-filters-count" id="filterCount" role="status" aria-live="polite"><span class="filter-count-num">${opts.total}</span><span class="filter-count-unit">${escapeXml(
              opts.unit
            )}</span></span>
            <button type="button" class="list-filters-clear" id="filterClear" hidden>清除全部</button>
        </div>
        <button type="button" class="list-filters-close" id="filterClose" aria-label="关闭筛选">&times;</button>
    </div>
    <div class="list-filters-scroll" id="filterScroll">
        <div class="filter-facets" id="filterFacets">${opts.facets
          .map((facet) => renderFacet(facet))
          .join('')}</div>
    </div>
</aside>`;
}
