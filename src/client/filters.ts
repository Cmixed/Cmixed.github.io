/**
 * 列表页筛选（博客 / 资源小窝共用）。
 *
 * 结构由构建期 src/lib/filters.ts 输出，这里只做四件事：
 *   1. 从 URL 读分面状态（tag / category 可多选；旧 ?tag= 仍兼容）；
 *   2. 按「分面之间 AND、分面内 OR」匹配卡片；
 *   3. 按当前搜索和其他分面实时重算每个值的计数；
 *   4. 把状态写回 URL、active 行、已选 chip 与结果数。
 *
 * 不直接显示 / 隐藏卡片：可见性由 search.ts 统一处理（它把 extraFilter 叠加
 * 到搜索上），本文件只提供 matches()。这样搜索、筛选、排序不会各自写一套
 * display，也不会打架。
 *
 * 页面初始化顺序：
 *   const search = window.initListSearch({ ..., extraFilter: (c) => filters?.matches(c) ?? true });
 *   const filters = window.initListFilters({ ..., matchesQuery: (c) => search.matches(c) });
 *   search.refresh();
 */
(() => {
  interface Facet {
    key: string;
    param: string;
    cardAttr: string;
    values: Set<string>;
    buttons: HTMLButtonElement[];
  }

  function splitValues(raw: string | null): string[] {
    return (raw || '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }

  function cardValues(card: HTMLElement, facet: Facet): Set<string> {
    const raw = card.getAttribute(facet.cardAttr) || '';
    return new Set(raw.split(/\s+/).filter(Boolean));
  }

  function initListFilters(opts: ListFiltersOptions): ListFilters {
    const panel = document.getElementById(opts.panelId ?? 'filterPanel');
    const cards = Array.from(document.querySelectorAll<HTMLElement>(opts.cardSelector));
    if (!panel || cards.length === 0) {
      return { matches: () => true, refresh: () => {}, clear: () => {} };
    }

    const countEl = document.getElementById('filterCount');
    const clearEl = document.getElementById('filterClear') as HTMLButtonElement | null;
    const toggleEl = document.getElementById(opts.toggleId ?? 'filterToggle');
    const unit = panel.dataset.unit || '篇';
    const matchesQuery = opts.matchesQuery ?? (() => true);

    /* 卡片 × 分面的取值只读一次；排序会移动 DOM，但节点引用不变。 */
    const valuesByCard = new Map<HTMLElement, Map<string, Set<string>>>();

    const facets: Facet[] = [];
    /* 已选 chip 挂在各自分面的标题右侧 —— 原来面板顶部那一行会在选中时
       凭空多出 33px，把整个托盘撑高。标题行高度恒定，chip 再出现也不动版式。 */
    const selectedBoxes = new Map<string, HTMLElement>();
    panel.querySelectorAll<HTMLElement>('.filter-facet[data-facet]').forEach((section) => {
      const key = section.dataset.facet || '';
      if (!key) return;
      const box = section.querySelector<HTMLElement>('.filter-facet-selected');
      if (box) selectedBoxes.set(key, box);
      const buttons = Array.from(section.querySelectorAll<HTMLButtonElement>('.filter-value'));
      const values = new Set(buttons.map((b) => b.dataset.value || '').filter(Boolean));
      facets.push({
        key,
        param: section.dataset.param || key,
        cardAttr: section.dataset.cardAttr || `data-${key}`,
        values,
        buttons,
      });
    });

    for (const card of cards) {
      const byFacet = new Map<string, Set<string>>();
      for (const facet of facets) byFacet.set(facet.key, cardValues(card, facet));
      valuesByCard.set(card, byFacet);
    }

    /** 当前选中的值：facet key → Set(value)。 */
    const state = new Map<string, Set<string>>();
    for (const facet of facets) state.set(facet.key, new Set());

    function setUrlState(): void {
      const params = new URLSearchParams(location.search);
      for (const facet of facets) {
        const selected = state.get(facet.key) ?? new Set<string>();
        params.delete(facet.param);
        if (facet.key === 'tag') params.delete('tag');
        if (facet.param !== facet.key) params.delete(facet.key);
        if (selected.size) params.set(facet.param, [...selected].join(','));
      }
      const qs = params.toString();
      history.pushState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }

    function readUrlState(): void {
      const params = new URLSearchParams(location.search);
      for (const facet of facets) {
        const raw =
          params.get(facet.param) ??
          (facet.key === 'tag' ? params.get('tag') : null) ??
          params.get(facet.key);
        const selected = new Set(splitValues(raw).filter((v) => facet.values.has(v)));
        state.set(facet.key, selected);
      }
    }

    function matchesFacet(card: HTMLElement, facet: Facet): boolean {
      const selected = state.get(facet.key);
      if (!selected || selected.size === 0) return true;
      const own = valuesByCard.get(card)?.get(facet.key);
      if (!own) return false;
      for (const value of selected) if (own.has(value)) return true;
      return false;
    }

    function matches(card: HTMLElement): boolean {
      for (const facet of facets) if (!matchesFacet(card, facet)) return false;
      return true;
    }

    function matchesOtherFacets(card: HTMLElement, skip: string): boolean {
      for (const facet of facets) {
        if (facet.key !== skip && !matchesFacet(card, facet)) return false;
      }
      return true;
    }

    function matchesAll(card: HTMLElement): boolean {
      return matches(card) && matchesQuery(card);
    }

    function labelOf(button: HTMLButtonElement): string {
      return button.querySelector('.list-chip-text')?.textContent?.trim() || '';
    }

    /* 分面标题右侧只放得下两枚小 chip，再多折成 +N —— 绝不换行，
       否则「选中 → 标题行长高」会把刚修掉的跳动又带回来。 */
    const MAX_VISIBLE_CHIPS = 2;

    function labelOfValue(facet: Facet, value: string): string {
      const source = facet.buttons.find((b) => b.dataset.value === value);
      return source ? labelOf(source) : value;
    }

    function updateSelected(): void {
      let total = 0;
      for (const facet of facets) {
        const box = selectedBoxes.get(facet.key);
        if (!box) continue;
        box.textContent = '';
        const selected = state.get(facet.key) ?? new Set<string>();
        /* 按分面原始顺序出 chip：点选先后不改变位置，抽掉一枚时余下不换位。 */
        const values = facet.buttons
          .map((button) => button.dataset.value || '')
          .filter((value) => selected.has(value));
        total += values.length;
        for (const value of values.slice(0, MAX_VISIBLE_CHIPS)) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'filter-selected-chip';
          chip.dataset.removeFacet = facet.key;
          chip.dataset.removeValue = value;
          chip.setAttribute('aria-label', `移除筛选：${labelOfValue(facet, value)}`);
          const text = document.createElement('span');
          text.className = 'filter-selected-label';
          text.textContent = labelOfValue(facet, value);
          chip.appendChild(text);
          const close = document.createElement('span');
          close.className = 'filter-selected-x';
          close.setAttribute('aria-hidden', 'true');
          close.textContent = '×';
          chip.appendChild(close);
          box.appendChild(chip);
        }
        if (values.length > MAX_VISIBLE_CHIPS) {
          const rest = values.slice(MAX_VISIBLE_CHIPS).map((v) => labelOfValue(facet, v));
          const more = document.createElement('span');
          more.className = 'filter-selected-more';
          more.textContent = `+${rest.length}`;
          more.title = rest.join('、');
          more.setAttribute('aria-label', `另有 ${rest.join('、')} 已选`);
          box.appendChild(more);
        }
        box.hidden = values.length === 0;
      }
      if (clearEl) clearEl.hidden = total === 0;
      toggleEl?.toggleAttribute('data-filtered', total > 0);
    }

    function updateCounts(): void {
      for (const facet of facets) {
        for (const button of facet.buttons) {
          const value = button.dataset.value || '';
          const active = state.get(facet.key)?.has(value) ?? false;
          let count = 0;
          for (const card of cards) {
            if (!matchesQuery(card)) continue;
            if (!matchesOtherFacets(card, facet.key)) continue;
            if (valuesByCard.get(card)?.get(facet.key)?.has(value)) count += 1;
          }
          const countNode = button.querySelector('.list-chip-count');
          if (countNode) countNode.textContent = String(count);
          button.dataset.count = String(count);
          button.classList.toggle('is-empty', count === 0 && !active);
          button.disabled = count === 0 && !active;
        }
      }
    }

    function updateButtons(): void {
      for (const facet of facets) {
        const selected = state.get(facet.key);
        for (const button of facet.buttons) {
          const on = selected?.has(button.dataset.value || '') ?? false;
          button.classList.toggle('active', on);
          button.setAttribute('aria-pressed', String(on));
        }
      }
    }

    function updateStatus(): void {
      if (!countEl) return;
      let visible = 0;
      for (const card of cards) if (matchesAll(card)) visible += 1;
      const numEl = countEl.querySelector('.filter-count-num');
      const unitEl = countEl.querySelector('.filter-count-unit');
      if (numEl && unitEl) {
        numEl.textContent = String(visible);
        unitEl.textContent = unit;
      } else {
        countEl.textContent = `${visible} ${unit}`;
      }
    }

    function refresh(): void {
      updateButtons();
      updateCounts();
      updateSelected();
      updateStatus();
    }

    function applyState(): void {
      setUrlState();
      refresh();
      opts.onChange?.();
    }

    function toggle(facetKey: string, value: string): void {
      const selected = state.get(facetKey);
      if (!selected) return;
      if (selected.has(value)) selected.delete(value);
      else selected.add(value);
      applyState();
    }

    for (const facet of facets) {
      for (const button of facet.buttons) {
        button.addEventListener('click', () => {
          if (button.disabled) return;
          toggle(facet.key, button.dataset.value || '');
        });
      }
    }

    /* chip 现在分散在每个分面的标题里，统一在面板上委托。 */
    panel.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const chip = target.closest<HTMLElement>('[data-remove-facet]');
      if (!chip) return;
      const facetKey = chip.dataset.removeFacet || '';
      const value = chip.dataset.removeValue || '';
      const selected = state.get(facetKey);
      if (!selected) return;
      selected.delete(value);
      applyState();
    });

    clearEl?.addEventListener('click', () => {
      for (const facet of facets) state.get(facet.key)?.clear();
      applyState();
    });

    window.addEventListener('popstate', () => {
      readUrlState();
      refresh();
      opts.onChange?.();
    });

    readUrlState();
    refresh();

    return {
      matches,
      refresh,
      clear: () => {
        for (const facet of facets) state.get(facet.key)?.clear();
        applyState();
      },
    };
  }

  window.initListFilters = initListFilters;
})();

interface ListFiltersOptions {
  panelId?: string;
  toggleId?: string;
  cardSelector: string;
  /** 当前搜索的匹配器；用于计算分面计数和结果数。 */
  matchesQuery?: (card: HTMLElement) => boolean;
  /** 状态变化后通知页面（通常是 search.refresh）。 */
  onChange?: () => void;
}

interface ListFilters {
  matches: (card: HTMLElement) => boolean;
  refresh: () => void;
  clear: () => void;
}

declare global {
  interface Window {
    initListFilters: (opts: ListFiltersOptions) => ListFilters;
  }
}

export {};
