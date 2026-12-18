/* 主题初始化 / 切换。这个文件在 <head> 里同步执行：
   必须在首帧之前把 data-theme、data-daylight 定下来，否则会闪。
   源码用 TS 写（受 tsc 检查），构建时由 scripts/client-scripts.ts 编译成 dist/theme.js。

   两个状态轴（2026-12-18 起）：
     - `data-theme`      实际生效的配色（light / dark）—— 全站颜色认它
     - `data-theme-mode` 这个配色从哪来（light / dark / auto）—— 钮上亮哪一格认它
   导航右上角是**四格直选**（一次点击直达，不再循环）：
     - 手动两格（浅 / 深）直接写 mode；
     - 跟随两格都写 auto —— 它们是 auto 此刻解析出的两色，只有与系统当前配色相同的那
       一格可选，另一格 disabled：auto 的结果由系统决定，点不出与系统相反的那一格。
   设置面板里不再有「跟随系统」那一行：四格钮自己就是入口。 */
(() => {
  const h = document.documentElement;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');

  // 早期版本提供过「手动降级动效」开关，现已移除；清掉遗留的开关状态，
  // 避免旧访客的 localStorage 里留无用键。动效统一完整播放，
  // 仅当系统级 prefers-reduced-motion 生效时由 CSS 降级。
  try {
    localStorage.removeItem('a11y-reduced-motion');
  } catch {
    // 隐私模式等场景下 localStorage 不可用，忽略即可
  }

  type Mode = 'light' | 'dark' | 'auto';
  const MODE_KEY = 'themeMode';
  const isMode = (v: string | null): v is Mode => v === 'light' || v === 'dark' || v === 'auto';

  /** 首次读状态，顺带吃掉两代旧存储形态，读完立刻落成新键并清掉旧键。
   *
   *  1) 更早：只有 `theme`（手选过就写它；系统换色会覆盖，但语义上仍是手选）
   *  2) 上一版：`themeFollow` = 'on' | 'off' + `theme`
   *  两代都还原成「用户当时看到的那套颜色」，不要把他手选过的配色悄悄丢回跟随 ——
   *  升级后第一眼必须还是原来那套，否则会以为设置被重置了。
   *  迁移结果直接写进 `themeMode`：只删旧键不写新键的话，下次加载三键皆空会被
   *  判成默认（跟随），手选过的深色就丢了。 */
  function readMode(): Mode {
    try {
      const fresh = localStorage.getItem(MODE_KEY);
      if (isMode(fresh)) return fresh;
      const follow = localStorage.getItem('themeFollow');
      const legacy = localStorage.getItem('theme');
      let migrated: Mode | null = null;
      if (follow === 'off') migrated = legacy === 'light' ? 'light' : 'dark';
      else if (follow === 'on') migrated = 'auto';
      else if (legacy === 'light' || legacy === 'dark') migrated = legacy;
      if (!migrated) return 'auto';
      localStorage.setItem(MODE_KEY, migrated);
      localStorage.removeItem('themeFollow');
      localStorage.removeItem('theme');
      return migrated;
    } catch {
      // 隐私模式 / 站点数据被禁：按默认（跟随）走
    }
    return 'auto';
  }

  let mode: Mode = readMode();

  /** 某个状态下该显示哪一套配色。跟随时由媒体查询决定，手动态就是它自己。 */
  function colourFor(m: Mode): 'light' | 'dark' {
    if (m !== 'auto') return m;
    return systemDark.matches ? 'dark' : 'light';
  }

  /** 当前生效的配色。 */
  function resolve(): 'light' | 'dark' {
    return colourFor(mode);
  }

  /** 把四格的选中态与可用性写回 DOM。
   *  - `aria-pressed`：此刻生效的是哪一格（mode × 实际解析出的配色）
   *  - `disabled`：两格「跟随」里，与系统当前配色不同的那一格不可选 —— auto 的结果由
   *    系统决定，系统是浅色时点不出「跟随 · 深」。系统换色时两格的可选性跟着翻转。 */
  function syncToggle(): void {
    const group = document.getElementById('themeToggle');
    if (!group) return;
    const sys: 'light' | 'dark' = systemDark.matches ? 'dark' : 'light';
    const active = mode === 'auto' ? `auto-${resolve()}` : mode;
    for (const el of group.querySelectorAll<HTMLButtonElement>('.theme-opt')) {
      const set = el.dataset.set;
      if (set !== 'light' && set !== 'dark' && set !== 'auto') continue;
      const when: 'light' | 'dark' = el.dataset.when === 'dark' ? 'dark' : 'light';
      const key = set === 'auto' ? `auto-${when}` : set;
      el.setAttribute('aria-pressed', String(key === active));
      if (set === 'auto') el.disabled = when !== sys;
    }
  }

  /** 过渡进行中短暂锁住指针：View Transition 抓到半帧中间态时不会被第二次点击打乱。 */
  function lock(): void {
    const body = document.body;
    if (!body) return;
    body.classList.add('theme-transitioning');
    setTimeout(() => body.classList.remove('theme-transitioning'), 300);
  }

  /** 落状态。两个属性永远一起写：颜色与来源分开，才不会出现「配色是深的、
   *  钮上亮着浅的那格」。 */
  function apply(next: Mode, persist = true): void {
    mode = next;
    const theme = resolve();
    h.setAttribute('data-theme', theme);
    h.setAttribute('data-theme-mode', next);
    syncToggle();
    if (persist) {
      try {
        localStorage.setItem(MODE_KEY, next);
      } catch {
        // 隐私模式等场景下 localStorage 不可用，忽略即可
      }
    }
    /* 只广播「结果 + 来源」：页脚那行 © … · Dark 与文章页的代码高亮都跟着这里走，
       它们不该自己听媒体查询 —— 跟随时系统怎么变，由本文件统一决定。 */
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme, mode: next } }));
  }

  apply(mode, false);
  /* 本脚本在 <head> 同步执行，那一刻 #themeToggle 还没被解析出来，
     上面这一句只能落属性、写不到四格的 aria-pressed / disabled。按钮出现后补一次 ——
     否则读屏用户听到的是四颗都不分选中、且「跟随」两格都能点的按钮。 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncToggle, { once: true });
  } else {
    syncToggle();
  }
  systemDark.addEventListener('change', () => {
    // 只看「是不是跟随」：手动档不该被系统换色打断
    if (mode === 'auto') apply(mode, false);
    // 自动两格的可选性也要翻转（手动档下同样在变）
    else syncToggle();
  });

  // 时段柔光：按本地时间给背景加一层极淡的色相偏移（CSS 里按 html[data-daylight] 取色）。
  // 只在这里设一次，之后完全静态，没有任何每帧开销。本脚本在 <head> 同步执行，
  // 所以首帧之前就已生效，不会闪。
  const hour = new Date().getHours();
  const daylight =
    hour < 6 ? 'night' : hour < 9 ? 'dawn' : hour < 17 ? 'day' : hour < 20 ? 'dusk' : 'night';
  h.setAttribute('data-daylight', daylight);

  // 导航玻璃掠光：只在切主题时扫一次（CSS 里 nav::after 的 nav-sheen 动画）。
  // 先移除属性并强制回流，确保同名动画能重新播放。
  // 现在它只在「没有 View Transition」的浏览器里当回落（见下面的 go）。
  let sheenTimer: ReturnType<typeof setTimeout> | null = null;
  function playSheen(): void {
    if (sheenTimer) clearTimeout(sheenTimer);
    h.removeAttribute('data-sheen');
    // 强制回流，确保同名动画能重新播（getBoundingClientRect 同效，且不会被
    // no-meaningless-void-operator 判成无意义表达式）
    h.getBoundingClientRect();
    h.setAttribute('data-sheen', '');
    sheenTimer = setTimeout(() => {
      h.removeAttribute('data-sheen');
      sheenTimer = null;
    }, 1300);
  }

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canViewTransition = typeof document.startViewTransition === 'function';

  // 圆形揭示：新主题从「你按下的那一格」处铺满整页，比一条掠光更直觉。
  // 圆心/半径由那一格的位置算出来（半径取到最远的那个角，保证铺满）。
  // 揭示期间要临时挂 html.vt：View Transition 抓「新快照」是在下一帧，
  // 如果 body/nav 的 background 过渡正在跑，新快照抓到的是过渡起点（旧颜色），
  // 揭示出来就什么都没变 —— 这条是让整个效果成立的关键。
  function reveal(origin: Element | null, next: Mode): void {
    let x = innerWidth;
    let y = 0;
    if (origin) {
      const r = origin.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    h.style.setProperty('--vt-x', x + 'px');
    h.style.setProperty('--vt-y', y + 'px');
    h.style.setProperty('--vt-r', radius + 'px');
    h.classList.add('vt');
    const vt = document.startViewTransition(() => {
      apply(next);
    });
    vt.finished
      .finally(() => {
        h.classList.remove('vt');
      })
      .catch(() => {
        // 过渡被跳过（快速连点 / 页面被切走）时会 reject，这里只需要保证 vt 类被摘掉
        h.classList.remove('vt');
      });
  }

  /** 切到指定态：四格按钮与快捷键共用这一条路。
   *  只有配色真的会变才播整页揭示；配色没变（手动浅 → 跟随·浅）时滑块挪一格就是反馈。 */
  function go(next: Mode, origin: Element | null): string {
    if (next === mode) return resolve();
    lock();
    const recolour = resolve() !== colourFor(next);
    if (recolour && canViewTransition && !reduceMotion.matches) {
      try {
        reveal(origin, next);
      } catch {
        // 个别实现对 startViewTransition 的支持不完整（调用即抛），
        // 这时必须保证「主题切了」这件事仍然发生，再补上掠光回落。
        apply(next);
        playSheen();
      }
    } else {
      apply(next);
      // 系统级「降低动效」时不播掠光；没有 View Transition 的浏览器用它当回落
      if (recolour && !reduceMotion.matches) playSheen();
    }
    return resolve();
  }

  /* 四格直选：一次点击直达。事件委托挂在 document 上：本脚本在 <head> 跑，
     那时按钮还没解析出来。 */
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const opt = target?.closest?.('.theme-opt') as HTMLButtonElement | null;
    if (!opt || opt.disabled) return;
    const set = opt.dataset.set;
    if (set !== 'light' && set !== 'dark' && set !== 'auto') return;
    go(set, opt);
  });

  /* 键盘 T（keys.js）按固定顺序轮转：浅 → 深 → 跟随 → 浅。
     不必再像单钮循环那样按系统色旋转 —— 每次都落在一格实心按钮上，滑块一定挪格，
     不存在「点了没反应」的那条边。起点取当前亮着的那格，揭示圆心跟着它。 */
  const CYCLE: Record<Mode, Mode> = { light: 'dark', dark: 'auto', auto: 'light' };
  window.toggleTheme = (): string => {
    const origin = document.querySelector('.theme-opt[aria-pressed="true"]');
    return go(CYCLE[mode], origin);
  };
})();

export {};
