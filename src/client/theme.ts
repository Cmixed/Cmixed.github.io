/* 主题初始化 / 切换。这个文件在 <head> 里同步执行：
   必须在首帧之前把 data-theme、data-daylight 定下来，否则会闪。
   源码用 TS 写（受 tsc 检查），构建时由 scripts/client-scripts.ts 编译成 dist/theme.js。

   三态（2026-12-13 晚）：浅 → 深 → 跟随系统 → 浅。
   状态拆成两个属性：
     - `data-theme`      实际生效的配色（light / dark）—— 图标静态外观全靠它
     - `data-theme-mode` 这个配色从哪来（light / dark / auto）—— 页脚与 aria-label 认它
   12-18 起「跟随」不再有静态角标：稳定态与手动态长得一样，只在进入自动的那一下
   闪一枚 A（data-theme-intro 门控的一次性动画）。
   设置面板里不再有「跟随系统」那一行：三态钮自己就是入口。 */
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

  /** 屏上正在生效的主题。属性由本脚本在首帧前写入，读不到才按 :root 的暗色兜底。 */
  function current(): 'light' | 'dark' {
    return h.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  /** 某个状态下该显示哪一套配色。跟随时由媒体查询决定，手动态就是它自己。 */
  function colourFor(m: Mode): 'light' | 'dark' {
    if (m !== 'auto') return m;
    return systemDark.matches ? 'dark' : 'light';
  }

  /** 当前生效的配色。 */
  function resolve(): 'light' | 'dark' {
    return colourFor(mode);
  }

  /* 三态两色（浅 / 深 / 跟随），按鸽巢原理必然有一条边「点了不变色」。
     关键是别让那条边落在第一次点击上（新访客默认在跟随，一上来就点空会以为钮坏了）。
     所以循环的起点按系统色旋转 —— 从跟随出发先切到「当前色的相反色」：
       系统浅：跟随 → 深 → 浅 → 跟随
       系统深：跟随 → 浅 → 深 → 跟随
     连点前两下必然换色，第三下是「回到跟随」：若系统色恰等于当前色，不变也符合
     预期（用户本来就是回来跟随的）。三态全可达，且闭环。 */
  function nextMode(): Mode {
    const sys: 'light' | 'dark' = systemDark.matches ? 'dark' : 'light';
    if (mode === 'auto') return sys === 'light' ? 'dark' : 'light';
    if (mode === 'light') return sys === 'light' ? 'auto' : 'dark';
    return sys === 'dark' ? 'auto' : 'light';
  }

  const WORD: Record<'light' | 'dark', string> = { light: '浅色', dark: '深色' };

  /** 钮上的一句话：当前是什么、点一下会变成什么。
   *
   *  三态钮没有文字标签，aria-label 是唯一的完整说明，必须写到「下一步」。
   *  自动态要说「改为手动浅色」而不是「切到浅色」：当系统本来就是浅色时，
   *  点完颜色并不变（3 个态只有 2 种颜色，这条边避不开），变的是来源 ——
   *  文案照实说，才不会读出一句自相矛盾的话。 */
  function label(next: Mode): string {
    const now = current();
    const from = mode === 'auto' ? `跟随系统 · ${WORD[now]}` : WORD[now];
    const to = next === 'auto' ? '跟随系统深浅' : `手动${WORD[next]}`;
    return `切换主题：当前${from}，点击${to}`;
  }

  function syncToggle(): void {
    const btn = document.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-label', label(nextMode()));
  }

  /** 标签图标跟着生效配色换版。浅色路径由模板写在 data-light 上，去掉 -light
   *  就是深色路径 —— 模板只需加一个属性，八页各自的路径深度也跟着保留。
   *  theme.js 在 <head> 同步跑，那一刻 <link rel=icon> 可能还没解析，所以
   *  DOMContentLoaded 再补一次；之后每次 apply() 都会重新对齐。 */
  function applyFavicon(theme: 'light' | 'dark'): void {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][data-light]');
    const light = link?.dataset.light;
    if (!link || !light) return;
    const dark = light.replace(/-light\.svg$/, '.svg');
    const next = theme === 'light' ? light : dark;
    if (link.getAttribute('href') !== next) link.setAttribute('href', next);
  }

  /** 落状态。两个属性永远一起写：颜色与来源分开，页脚那行 `Auto · ` 才不会
   *  与生效配色对不上。 */
  function apply(next: Mode, persist = true): void {
    mode = next;
    const theme = resolve();
    h.setAttribute('data-theme', theme);
    h.setAttribute('data-theme-mode', next);
    syncToggle();
    applyFavicon(theme);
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
     上面这一句只能落属性、写不到 aria-label。按钮出现后补一次 ——
     否则读屏用户听到的是模板里那句静态的「切换主题」，没有当前态。 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncToggle, { once: true });
    document.addEventListener('DOMContentLoaded', () => applyFavicon(resolve()), { once: true });
  } else {
    syncToggle();
    applyFavicon(resolve());
  }
  systemDark.addEventListener('change', () => {
    // 只看「是不是跟随」：手动档不该被系统换色打断
    if (mode !== 'auto') return;
    const to = resolve();
    apply(mode, false);
    // 自动态真正「发生」的时刻是系统换色，不只是点击的那一下
    if (!reduceMotion.matches) playAutoIntro(to);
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
  // 现在它只在「没有 View Transition」的浏览器里当回落（见下面的 toggleTheme）。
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

  /* 进入自动时亮一次 A，然后收回 —— A 是「确认」，不是状态标识。
     属性名带配色，CSS 靠它选 sunauto / moonauto；480ms 后移除，所以刷新页面、
     或从自动切出去再切回来，都能重新播。 */
  const INTRO_MS = 480;
  let introTimer: ReturnType<typeof setTimeout> | null = null;
  function playAutoIntro(colour: 'light' | 'dark'): void {
    if (introTimer) clearTimeout(introTimer);
    h.removeAttribute('data-theme-intro');
    // 强制回流：同名动画不重排一次不会从头播
    h.getBoundingClientRect();
    h.setAttribute('data-theme-intro', colour);
    introTimer = setTimeout(() => {
      h.removeAttribute('data-theme-intro');
      introTimer = null;
    }, INTRO_MS);
  }

  // 圆形揭示：新主题从「你按下的那个开关」处铺满整页，比一条掠光更直觉。
  // 圆心/半径由开关的位置算出来（半径取到最远的那个角，保证铺满）。
  // 揭示期间要临时挂 html.vt：View Transition 抓「新快照」是在下一帧，
  // 如果 body/nav 的 background 过渡正在跑，新快照抓到的是过渡起点（旧颜色），
  // 揭示出来就什么都没变 —— 这条是让整个效果成立的关键。
  function reveal(btn: Element | null, next: Mode): void {
    let x = innerWidth;
    let y = 0;
    if (btn) {
      const r = btn.getBoundingClientRect();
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

  window.toggleTheme = (): string => {
    const next = nextMode();
    /* 进自动的那一下要让按钮自己演三段（浅 → A深 → 深）。整页 VT 会把钮
       快照成 old/new 两张静态图，A 的闪现根本看不见 —— 所以这一条边不播
       VT，只让导航掠光做整页的轻反馈，按钮动画成为主角。 */
    const intro = next === 'auto' && !reduceMotion.matches;
    /* 其余边只有当配色真的会变才播整页揭示：颜色没动却全屏刷一下，会让人
       以为点错了。 */
    const recolour = resolve() !== colourFor(next);
    if (recolour && !intro && canViewTransition && !reduceMotion.matches) {
      try {
        reveal(document.getElementById('themeToggle'), next);
      } catch {
        // 个别实现对 startViewTransition 的支持不完整（调用即抛），
        // 这时必须保证「主题切了」这件事仍然发生，再补上掠光回落。
        apply(next);
        playSheen();
      }
    } else {
      apply(next);
      if (intro) playAutoIntro(colourFor(next));
      // 系统级「降低动效」时不播掠光；没有 View Transition 的浏览器用它当回落
      else if (recolour && !reduceMotion.matches) playSheen();
    }
    return resolve();
  };
})();

export {};
