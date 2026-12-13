/* 主题初始化 / 切换。这个文件在 <head> 里同步执行：
   必须在首帧之前把 data-theme、data-daylight 定下来，否则会闪。
   源码用 TS 写（受 tsc 检查），构建时由 scripts/client-scripts.ts 编译成 dist/theme.js。 */
(() => {
  const h = document.documentElement;
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  /* 「跟随浏览器深浅主题」默认开，设置面板里可以关（`railDismiss` 之后第二件
     由偏好决定的行为）。取反存：没有这个键就是跟随 —— 开关上线之前的老访客
     本来就在跟随系统，不该因为这段代码而停在某一套配色上。 */
  const FOLLOW_KEY = 'themeFollow';
  let follow = true;
  let stored: string | null = null;
  try {
    follow = localStorage.getItem(FOLLOW_KEY) !== 'off';
    stored = localStorage.getItem('theme');
  } catch {
    // 隐私模式 / 站点数据被禁：两处都按默认走（跟随系统）
  }
  // 早期版本提供过「手动降级动效」开关，现已移除；清掉遗留的开关状态，
  // 避免旧访客的 localStorage 里留无用键。动效统一完整播放，
  // 仅当系统级 prefers-reduced-motion 生效时由 CSS 降级。
  try {
    localStorage.removeItem('a11y-reduced-motion');
  } catch {
    // 隐私模式等场景下 localStorage 不可用，忽略即可
  }

  /** 屏上正在生效的主题。属性由本脚本在首帧前写入，读不到才按 :root 的暗色兜底。 */
  function current(): string {
    return h.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  /** 该显示哪一套：跟随时由媒体查询决定，关掉之后只看手动选择。 */
  function resolve(): string {
    if (follow) return systemDark.matches ? 'dark' : 'light';
    return stored === 'light' ? 'light' : 'dark';
  }

  /* 两套来源都落成**显式属性**：暗色也写 'dark'，不再用「没有属性」表示暗色。
     否则「跟随」一关，「没选过」与「选了暗色」就分不出来 —— 前者要跟系统，
     后者不该动。CSS 侧没有依赖空值的选择器（只有 `[data-theme="light"]` 覆盖
     与 `[data-theme="dark"]` 的图片规则），显式写 'dark' 渲染结果不变。 */
  function applyTheme(t: string, persist = true): void {
    h.setAttribute('data-theme', t);
    if (persist) {
      stored = t;
      try {
        localStorage.setItem('theme', t);
      } catch {
        // 隐私模式等场景下 localStorage 不可用，忽略即可
      }
    }
    /* 只广播「结果是哪一套」：页脚那行 © Dark / Light 在 main.ts 里跟着改，
       它不该再自己听媒体查询 —— 关掉跟随之后，系统怎么变都与页面无关。 */
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: t, follow } }));
  }

  /** 开关「跟随」：打开立刻回到系统的深浅，关掉则停在当前这套并记成手动选择。 */
  function setFollow(on: boolean): void {
    if (follow === on) return;
    follow = on;
    h.dataset.themeFollow = on ? 'on' : 'off';
    try {
      localStorage.setItem(FOLLOW_KEY, on ? 'on' : 'off');
    } catch {
      // 同上
    }
    /* 关掉时重画的还是当前那一套（值不变、不会有过渡），但会把它写进
       localStorage['theme'] —— 下次打开浏览器不必再问系统。 */
    applyTheme(on ? resolve() : current(), !on);
    document.dispatchEvent(new CustomEvent('themefollowchange', { detail: { follow } }));
  }

  h.dataset.themeFollow = follow ? 'on' : 'off';
  h.setAttribute('data-theme', resolve());
  systemDark.addEventListener('change', () => {
    // 关掉跟随之后，系统怎么变都不关页面的事
    if (!follow) return;
    applyTheme(resolve(), false);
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

  // 圆形揭示：新主题从「你按下的那个开关」处铺满整页，比一条掠光更直觉。
  // 圆心/半径由开关的位置算出来（半径取到最远的那个角，保证铺满）。
  // 揭示期间要临时挂 html.vt：View Transition 抓「新快照」是在下一帧，
  // 如果 body/nav 的 background 过渡正在跑，新快照抓到的是过渡起点（旧颜色），
  // 揭示出来就什么都没变 —— 这条是让整个效果成立的关键。
  function reveal(btn: Element | null, t: string): void {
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
      applyTheme(t);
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

  /** 设置面板（`fab.ts`，另一个 bundle）唯一的入口：读状态、改状态。
   *  两个脚本没有共享模块，`<html data-theme-follow>` 是给「初始那一帧」用的，
   *  运行时改值必须走这里 —— 否则媒体查询那条听不到开关的变化。 */
  window.themeFollow = { get: () => follow, set: setFollow };

  window.toggleTheme = (): string => {
    // 当前主题读「实际生效」的那个属性：它在首帧前就被写成显式值，
    // 不再靠「没有属性 = 暗色」推断（那套写法在跟随关闭后就分不清来源了）。
    const base = current();
    const t = base === 'dark' ? 'light' : 'dark';
    /* 手动切换 = 明确的个人选择，跟随系统随之关掉（设置面板那一行同步变成关）。
       不关的话，下一次系统切深浅会把刚选好的这一套直接抹掉。 */
    if (follow) setFollow(false);
    if (canViewTransition && !reduceMotion.matches) {
      try {
        reveal(document.getElementById('themeToggle'), t);
      } catch {
        // 个别实现对 startViewTransition 的支持不完整（调用即抛），
        // 这时必须保证「主题切了」这件事仍然发生，再补上掠光回落。
        applyTheme(t);
        playSheen();
      }
    } else {
      applyTheme(t);
      // 系统级「降低动效」时不播掠光；没有 View Transition 的浏览器用它当回落
      if (!reduceMotion.matches) playSheen();
    }
    return t;
  };
})();

export {};
