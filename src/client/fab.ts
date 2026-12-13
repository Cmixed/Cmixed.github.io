/**
 * 底部居中的导航坞：主页 / 博客 / 资源小窝 / 回到顶部 / 直达底部 /
 * 首行缩进 / 目录 / 筛选 / 卡片预览 / 帮助。
 *
 * 分工：导航栏管「本页哪一节」（右组五个锚点，与区块标题一一对应），
 * 坞管「跨页入口 + 上下跳转 + 本页开关」。跨页三颗放在坞里而不在导航栏 ——
 * 导航栏左组那两个中文词（个人博客 / 资源小窝）读得比图形快，坞这一侧用图标；
 * 两处不重复表达同一件事，但窄屏收起抽屉时仍有跨页通路。
 * 上下跳转每页都有（回顶 / 回底成对）；首行缩进与目录只在博客文章页，筛选只在
 * 博客 / 小窝列表页，卡片预览只在「有卡片 + 无 hover」的设备上显示。
 * 深浅模式**不在坞内**：它留在导航栏最右端（见下方注释）。
 *
 * 承载页面：主页、博客（列表 + 文章）、资源小窝（列表 + 详情）。由页面统一
 * `<script defer src="…/ui.js">` 引入；markup 由脚本注入，页面里不再各存一份 div。
 * 坞内按钮用独立 class .fab-dock-btn，不复用 .fab-btn —— 后者还挂在列表页导航的
 * 「搜索 / 筛选」上，改它的尺寸会把导航一起改掉。
 * （缩进与目录原本也是 .fab-btn，搬进坞时摘掉换成 .fab-dock-btn，见下方注释。）
 *
 * 跨页三颗的 href 按当前目录推算，不写死站点根：GitHub Pages 用户站点挂在根，
 * 但同样的产物放到项目路径下也能用。dir 只有 '/'、'/blog/'、'/nook/' 三种取值。
 *
 * 常驻显示，不再随滚动淡入：显隐交给导航栏右上角的设置面板，状态存 localStorage，
 * 默认开。设置按钮插在主题钮之前 —— 各页模板不用各写一份。
 *
 * 首行缩进、目录、筛选是「借」不是「另建」：文章页导航里原本就有
 * #indentToggle / #tocToggle，列表页有 #filterToggle，内联脚本与 filter-panel.ts
 * 都按 id 找人（切 body.indent / body.toc-open / html.filters-open）、自己也切
 * .active。移到坞里，监听器跟着节点走，一处都不用改；再补 .fab-dock-btn，
 * 尺寸 / 分隔线 / 焦点环就和邻座完全一致。
 *
 * 借来的钮必须能还：坞一关，它们回填导航栏原位（导航在 ≤480px 本来就把缩进
 * 撤掉让位，回填后那条规则继续生效）。搬走前在原位插一条注释锚点，回填时插到
 * 它后面；锚点一直留着，反复开关也不会越积越多。回填同时把类名还原（补回
 * .fab-btn）并把坞内气泡标签收起。
 *
 * 深浅模式不进坞：它留在导航栏最右端，位置与样式一点没动 —— theme.js 的圆形
 * 揭示圆心、keys.js 的 aria-keyshortcuts、各页内联绑定全都不受影响。
 *
 * 图标用内联 SVG 而不是字符：系统字体缺字时会把 U+2302（⌂）画成方框，
 * 和主题色只靠 currentColor 联系，深浅色切换不用另写一套。
 * 源码用 TS 写（受 tsc 检查），构建时由 scripts/client-scripts.ts 编译成 dist/ui.js。
 */
(() => {
  /* 站内图标的统一语言（与 src/lib/icons.ts 同一规格）：24×24 画布、内容落在
     4.6~19.4 的方框内、1.7px 描边、圆头圆角、currentColor。扁 / 窄形状（眼睛、
     图钉）保留自然比例，只把长边收进这个方框 —— 强行拉满会把图钉画成铲子。
     home / blog / nook / pin 在 icons.ts 各有一份逐字相同的副本（构建是 esbuild
     transform 字符串拼接、不能 import），由 fab-dock.test.ts 钉住不许漂移。 */
  const ICONS = {
    home: '<path d="M4.6 11.8 12 4.6l7.4 7.2"/><path d="M6.9 10.4v9h10.2v-9"/><path d="M10.4 19.4v-3.4a1.6 1.6 0 0 1 3.2 0v3.4"/>',
    blog: '<path d="M4.6 4.6h9.2l5.6 5.6v9.2H4.6Z"/><path d="M13.8 4.6v5.6h5.6"/><path d="M8.4 13.4h7.2M8.4 16.6h5"/>',
    nook: '<path d="M12 4.6 19.4 8.6v6.8L12 19.4 4.6 15.4V8.6Z"/><path d="M4.6 8.6 12 12.6l7.4-4M12 12.6v6.8"/>',
    // 资源详情页的「返回列表」，与 icons.ts 同一份路径（见上方的副本约定）
    back: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    website:
      '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    package:
      '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    /* 到顶 / 到底：横线是终点，箭头指向它。两枚严格镜像（y → 24 - y）——
       线 y=4.6 / 19.4，尖 y=8.4 / 15.6，间距都是 3.8px。 */
    up: '<path d="M4.6 4.6h14.8"/><path d="M12 19.4V8.4"/><path d="m6.4 14 5.6-5.6 5.6 5.6"/>',
    down: '<path d="M4.6 19.4h14.8"/><path d="M12 4.6v11"/><path d="m6.4 10 5.6 5.6 5.6-5.6"/>',
    /* 帮助：圆圈 + 问号，和快捷键帮助面板（keys.js 的 F1 / ?）同一件事。
       坞里最后一颗，用「?」比文字更省宽度，标签气泡补全称。 */
    help: '<circle cx="12" cy="12" r="7.4"/><path d="M9.5 9.6a2.6 2.6 0 0 1 5 1c0 1.7-2.5 1.9-2.5 3.5"/><path d="M12 17.4h.01"/>',
    /* 设置面板里的「显示导航坞」行：一块屏幕 + 底部一条胶囊，指向「这条坞」。 */
    dock: '<rect x="4.6" y="4.6" width="14.8" height="14.8" rx="2.2"/><rect x="8.4" y="15.2" width="7.2" height="2.4" rx="1.2"/>',
    /* 置顶开关：线稿图钉（帽 + 身 + 针）。卡片上是 📌，设置行里仍用线稿 ——
       与旁边的坞 / 页面图标并列，emoji 的彩度会从这里跳出来。 */
    pin: '<path d="M7.8 4.6h8.4"/><path d="M9.6 4.6v5l-2.8 3.2v2.4h10.4v-2.4L14.4 9.6v-5"/><path d="M12 15.2v4.2"/>',
    /* 设置：三条滑杆。比齿轮更轻，16px 下也不会糊成一圈齿。 */
    settings:
      '<path d="M4.6 7h7.2"/><path d="M17.2 7h2.2"/><circle cx="14.6" cy="7" r="2.2"/><path d="M4.6 12h2.2"/><path d="M12 12h7.4"/><circle cx="9.4" cy="12" r="2.2"/><path d="M4.6 17h7.2"/><path d="M17.2 17h2.2"/><circle cx="14.6" cy="17" r="2.2"/>',
    /* 页面入口：两张叠起来的页面（后一张露出右上角）。 */
    pages:
      '<rect x="4.6" y="5.6" width="9.8" height="13" rx="1.8"/><path d="M7.8 3.6h9.4a2 2 0 0 1 2 2v10.8"/>',
    /* 右侧大纲：三条右对齐的短横，和页面右缘的导轨同一形态。 */
    outline: '<path d="M12.6 7h6.8"/><path d="M15.2 12h4.2"/><path d="M17.4 17h2"/>',
    /* 点完收起：面板边缘 + 向左折的箭头，读成「把这块收回去」。 */
    collapse:
      '<path d="M19.2 5.4v13.2"/><path d="M14.4 12H4.8"/><path d="m9.6 7.2-4.8 4.8 4.8 4.8"/>',
    /* 跟随系统：一个圆，右半边实心 —— 「一半明一半暗」，和主题钮的月/日不重复。 */
    auto: '<circle cx="12" cy="12" r="7.6"/><path d="M12 4.4a7.6 7.6 0 0 1 0 15.2Z" fill="currentColor" stroke="none"/>',
  } as const;

  type IconName = keyof typeof ICONS;

  function svg(name: IconName): string {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`
    );
  }

  /* 与 src/lib/spring.ts 同一组参数（构建期由 scripts/build-spring.ts 生成）。
     esbuild 这里只做 transform 不做 bundle，没法 import，靠测试钉住两处一致：
     ζ 0.85 有约 0.6% 的一次过冲，肉眼是「到边界轻轻一顿」，不是振荡。 */
  const SPRING = { zeta: 0.85, omega: 18 } as const;

  let lastY = window.scrollY;
  let lastT = performance.now();
  /** 松手瞬间的速度（px/ms）—— spring 的初值，这一项只能在运行时拿到 */
  let velocity = 0;

  function trackVelocity(): void {
    const now = performance.now();
    const y = window.scrollY;
    const dt = now - lastT;
    if (dt > 0) velocity = (y - lastY) / dt;
    lastY = y;
    lastT = now;
  }
  window.addEventListener('scroll', trackVelocity, { passive: true });

  // 系统要求减少动效时，跳转改成瞬移，别逼着前庭敏感的人看一段长滚动
  function reducedMotion(): boolean {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * 弹簧滚动。
   *
   * scrollTop 不是合成属性，WAAPI 也动不了它，只能逐帧写 —— 但每帧只有一次
   * 解析式求值和一次 scrollTo，不读布局、不碰别的属性，主线程成本可以忽略。
   * u(t) 是归一化到 [0,1] 的位移；ζ<1 时中后段会略过 1，边界那一下回弹就是它。
   */
  /* 每一段程序化滚动递增一次序号；延迟校准用「自己那次」的序号判断是否还该继续。
     没有它，连点「直达底部」再点「回到顶部」时，前者 1s 后那次补滚会回来抢
     scrollTo，页面停在不该停的地方 —— 实测就是「点回顶没反应」。 */
  let navSeq = 0;
  /** 正在跑的动画的中止函数：新跳转必须先掐掉旧的，否则两段动画逐帧互相覆盖 */
  let runningStop: ((interrupted?: boolean) => void) | null = null;

  function springScrollTo(target: number): void {
    // 中止上一段（算「被新动作打断」，会让旧校准失效）
    if (runningStop) runningStop();
    navSeq += 1;

    if (reducedMotion()) {
      window.scrollTo(0, target);
      return;
    }
    const start = window.scrollY;
    const distance = target - start;
    // 点击那一刻的速度才是「松手速度」；动画跑起来之后 velocity 会被自己的滚动覆盖
    const startVelocity = velocity;
    if (Math.abs(distance) < 2) {
      bounceAtEdge(target);
      return;
    }
    // 初速度换算成「每秒走完几个行程」，夹一下：滚轮一格的爆冲不该让页面飞出去
    const v0 = Math.max(-1.4, Math.min(1.4, (startVelocity * 1000) / Math.abs(distance)));
    const t0 = performance.now();
    const { zeta, omega } = SPRING;
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    let raf = 0;
    let done = false;

    /* interrupted 区分两种收尾：用户自己滚/按方向键打断（true，需让校准失效）
       和动画正常走到终点（false，不能误伤刚发起的校准）。 */
    const stop = (interrupted = true): void => {
      if (done) return;
      done = true;
      if (interrupted) navSeq += 1;
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onInterrupt);
      window.removeEventListener('touchstart', onInterrupt);
      window.removeEventListener('keydown', onInterrupt);
      if (runningStop === stop) runningStop = null;
    };
    /* stop 带参数，不能直接当 EventListener（签名对不上），包一层零参的。
       事件触发即「用户自己动了手」，一律算打断。 */
    const onInterrupt = (): void => stop();
    runningStop = stop;
    window.addEventListener('wheel', onInterrupt, { passive: true });
    window.addEventListener('touchstart', onInterrupt, { passive: true });
    window.addEventListener('keydown', onInterrupt);

    const step = (): void => {
      if (done) return;
      const t = (performance.now() - t0) / 1000;
      const e = Math.exp(-zeta * omega * t);
      const u = 1 - e * (Math.cos(wd * t) + ((zeta * omega - v0) / wd) * Math.sin(wd * t));
      window.scrollTo(0, start + u * distance);
      // 收敛就收手：等满 1.1s 会在目标位置空转，滚动事件也跟着多响几百帧
      if (Math.abs(1 - u) < 0.002 || t >= 0.9) {
        window.scrollTo(0, target);
        stop(false);
        bounceAtEdge(target);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /**
   * 到底时的一次轻回弹：内容层上移 6px 再弹回。
   *
   * 不给 html 加 transform —— 那会把整页连同 fixed 的导航、浮动按钮一起位移，
   * 视口边缘露出画布底色，「黑一块」就是这么来的。只动 main / footer，
   * 露出来的仍是 body 的页面底色。顶部不做：内容下移会在导航下方拉出一条空条，
   * 观感收益远不如底部。
   */
  function bounceAtEdge(target: number): void {
    if (reducedMotion()) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (target < max - 1) return;
    playEdge();
  }

  let edgeAt = 0;

  /** 内容层 6px 回弹；520ms 内只播一次，别连发。 */
  function playEdge(): void {
    const now = performance.now();
    if (now - edgeAt < 520) return;
    edgeAt = now;
    const layers = Array.from(document.querySelectorAll<HTMLElement>('main, footer'));
    for (const el of layers) el.classList.remove('edge-bounce');
    // 读一次几何量强制回流：不回流的话，同一个动画类在移除后立刻加回不会重播。
    // 用 getBoundingClientRect 而不是 `void el.offsetWidth` —— 后者会被
    // oxlint 的 no-meaningless-void-operator 判成无意义表达式。
    document.body.getBoundingClientRect();
    for (const el of layers) el.classList.add('edge-bounce');
    window.setTimeout(() => {
      for (const el of layers) el.classList.remove('edge-bounce');
    }, 320);
  }

  /**
   * 手势滚到边界后还继续滚：也压一下再回弹。
   *
   * 之前只有点浮动按钮才有阻尼，用户自己滑到顶 / 底什么都没有 —— 那才是最常用的路径。
   * 用方向的「反向」判断，而不是看滚动了多少：到边界后 scrollY 已经不动了，
   * 只能从 wheel / touch 的方向知道用户还在往外推。
   */
  function edgeOnGesture(delta: number): void {
    if (reducedMotion() || delta === 0) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    // 只有底部：顶部继续往外推时什么都不做（见 bounceAtEdge 的说明）
    if (window.scrollY >= max - 1 && delta > 0) playEdge();
  }

  window.addEventListener('wheel', (event) => edgeOnGesture(event.deltaY), { passive: true });

  let touchY = 0;
  window.addEventListener(
    'touchstart',
    (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      // 手指往上滑 = 内容向上滚 = delta 为正，与 wheel 的 deltaY 同向
      edgeOnGesture(touchY - y);
      touchY = y;
    },
    { passive: true }
  );

  /**
   * 直达底部。
   *
   * 目标高度要现算：页面在滚动中可能继续变长（图片解码、预览卡 fetch 回来、
   * 小窝列表插入），点下去那一刻的 scrollHeight 未必是终点。所以滚到底之后
   * 再校准 —— 只补两次，且已经到位就不再动，避免长页面里反复重启动画。
   */
  function scrollToBottom(): void {
    const bottom = (): number => document.documentElement.scrollHeight - window.innerHeight;
    springScrollTo(bottom());
    // 自己这一代的序号：期间用户点了别的跳转（navSeq 变了）就放弃校准
    let seq = navSeq;
    let passes = 0;
    const settle = (): void => {
      if (seq !== navSeq || passes >= 2) return;
      passes += 1;
      const max = bottom();
      // 已经贴底就收手；弹簧本身会调 bounceAtEdge，不用再补一次回弹
      if (window.scrollY >= max - 2) return;
      springScrollTo(max);
      seq = navSeq;
      window.setTimeout(settle, 1000);
    };
    window.setTimeout(settle, 1000);
  }

  function actionButton(label: string, name: IconName, onClick: () => void): HTMLButtonElement {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'fab-dock-btn';
    el.title = label;
    el.setAttribute('aria-label', label);
    // 标签同时写进 DOM：桌面 hover 时用 CSS 弹出气泡，键盘聚焦可读，
    // 屏幕阅读器也靠 aria-label 得到同样的名字。
    el.innerHTML = svg(name) + `<span class="fab-dock-label">${label}</span>`;
    el.addEventListener('click', onClick);
    return el;
  }

  const group = document.createElement('div');
  group.className = 'fab-group';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '站点导航');

  /* ===== 跨页三颗 =====
     主页 / 博客 / 资源小窝。导航栏左组用的是文字（那两个中文词读得比图形快），
     坞这一侧用图标 —— 两处不重复表达同一件事，但都留了入口，窄屏收起抽屉时
     仍有跨页通路。
     href 按当前目录推算、不写死站点根：主页用 'blog/' / 'nook/'，子页用 '../'
     或 './'，产物挂到项目路径下也能用。dir 只有 '/'、'/blog/'、'/nook/' 三种取值。 */
  const dir = new URL('.', location.href).pathname;
  const section: 'home' | 'blog' | 'nook' =
    dir === '/blog/' ? 'blog' : dir === '/nook/' ? 'nook' : 'home';

  /* 标签写中文全称，不写导航里那个 URL slug —— 这是有意分开的两层：
     导航栏左组（常驻可见）说 blog / nook，与地址栏同形、也省宽度；
     坞里的标签只出现在 hover 气泡和 aria-label 上，那里没有宽度压力，
     给完整名字更有用（读屏用户听到的是「个人博客」而不是一个英文单词）。
     三个入口统一这条规则，所以主页是「主页」而非「home」。 */
  const pages: Array<{ key: typeof section; label: string; icon: IconName; href: string }> = [
    { key: 'home', label: '主页', icon: 'home', href: section === 'home' ? './' : '../' },
    {
      key: 'blog',
      label: '个人博客',
      icon: 'blog',
      href: section === 'home' ? 'blog/' : section === 'blog' ? './' : '../blog/',
    },
    {
      key: 'nook',
      label: '资源小窝',
      icon: 'nook',
      href: section === 'home' ? 'nook/' : section === 'nook' ? './' : '../nook/',
    },
  ];

  for (const page of pages) {
    const link = document.createElement('a');
    link.className = 'fab-dock-btn fab-dock-page';
    link.href = page.href;
    link.title = page.label;
    link.setAttribute('aria-label', page.label);
    if (page.key === section) {
      link.classList.add('is-current');
      // 当前页的链接可点（刷新用），但语义上标出来给辅助技术
      link.setAttribute('aria-current', 'page');
    }
    link.innerHTML = svg(page.icon) + `<span class="fab-dock-label">${page.label}</span>`;
    group.appendChild(link);
  }

  /* 浮坞里的分区只有一处：跨页入口 | 本页动作。
     原来每两颗之间都画一条线，加上 hover / 当前态的亮块，一整条像被切成八格；
     现在只在这一颗后面压一道极淡的缝。 */
  const pageEnd = group.lastElementChild as HTMLElement | null;
  pageEnd?.classList.add('fab-dock-page-end');

  /* 资源详情页的「返回资源列表」原来挂在正文顶部：读完一页想回列表得先滚回顶。
     收进坞之后，任何滚动位置都能一键返回；正文顶部不再重复放同一个入口。 */
  if (section === 'nook' && document.querySelector('.nook-detail')) {
    const back = document.createElement('a');
    back.className = 'fab-dock-btn fab-dock-page';
    back.href = './';
    back.title = '返回资源列表';
    back.setAttribute('aria-label', '返回资源列表');
    back.innerHTML = svg('back') + '<span class="fab-dock-label">返回资源列表</span>';
    group.appendChild(back);
    pageEnd?.classList.remove('fab-dock-page-end');
    back.classList.add('fab-dock-page-end');
  }

  /* 资源详情页的「访问网站 / 下载」移动进坞：任何滚动位置都能打开资源，
     正文头部也不再占一块实心按钮。直接搬原 <a>，href / target / download
     原样保留，只换图标与坞内 class —— 不为同一个动作再造一份数据。 */
  const resourceAction = document.querySelector<HTMLAnchorElement>('.nook-detail-actions a[href]');
  if (resourceAction) {
    // 先记下原容器：appendChild 会把 <a> 的 parentElement 改成坞，
    // 那时再调 parentElement.remove() 删的就是坞本身，空壳反而留在正文里。
    const actionsBox = resourceAction.parentElement;
    const label = resourceAction.textContent?.trim().replace(/\s*→\s*$/, '') || '打开资源';
    const icon: IconName = resourceAction.hasAttribute('download') ? 'package' : 'website';
    resourceAction.className = 'fab-dock-btn';
    resourceAction.title = label;
    resourceAction.setAttribute('aria-label', label);
    resourceAction.innerHTML = svg(icon) + `<span class="fab-dock-label">${label}</span>`;
    group.appendChild(resourceAction);
    actionsBox?.remove();
  }

  group.appendChild(
    actionButton('回到顶部', 'up', () => {
      springScrollTo(0);
    })
  );

  /* 回顶 / 回底成对：只有回顶的话，长文读到一半想直接看结尾就只能一路滑。 */
  group.appendChild(actionButton('直达底部', 'down', scrollToBottom));

  /* 深浅模式不再入坞：它留在导航栏、并且固定在最右。
     页面上散落的内联 click 绑定（列表 / 文章 / 404 页）、theme.js 的揭示圆心、
     keys.js 的 aria-keyshortcuts 都按 #themeToggle 找人 —— 保持原位就一行都不用改。
     这里只负责两件事：拿到它的父容器（设置钮要插在它前面），以及确保它在末尾。 */
  const themeToggle = document.getElementById('themeToggle');
  const navRight =
    themeToggle?.parentElement ??
    document.querySelector<HTMLElement>(
      '.nav-right, .blog-nav-right, .nook-nav-right, .nook-detail-nav-right'
    );

  /* ===== 设置按钮 =====
     导航栏右上角只留两颗工具：设置（本段）与主题（各页模板里原有的 #themeToggle）。
     坞显隐、置顶标记显隐、坞内页面入口显隐都收进这一块，不再各占一颗按钮。
     设置面板挂在 <body> 上（不放进 nav）：导航有 overflow-x: clip，浮层会被裁掉；
     面板是 fixed 定位，打开时按设置钮的 rect 贴到它下方。 */
  const settingsToggle = document.createElement('button');
  settingsToggle.type = 'button';
  settingsToggle.className = 'settings-toggle';
  settingsToggle.id = 'settingsToggle';
  settingsToggle.innerHTML = svg('settings');
  settingsToggle.setAttribute('aria-haspopup', 'dialog');
  settingsToggle.setAttribute('aria-expanded', 'false');
  settingsToggle.setAttribute('aria-controls', 'siteSettings');
  settingsToggle.setAttribute('aria-label', '打开站点设置');
  settingsToggle.title = '站点设置';

  if (themeToggle) {
    navRight?.insertBefore(settingsToggle, themeToggle);
    if (navRight && navRight.lastElementChild !== themeToggle) {
      navRight.appendChild(themeToggle);
    }
  } else {
    navRight?.appendChild(settingsToggle);
  }

  const settingsPanel = document.createElement('div');
  settingsPanel.className = 'nav-settings';
  settingsPanel.id = 'siteSettings';
  settingsPanel.hidden = true;
  settingsPanel.setAttribute('role', 'dialog');
  settingsPanel.setAttribute('aria-label', '站点设置');
  settingsPanel.innerHTML = `
    <div class="nav-settings-title">站点设置</div>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="themeFollow">
      <span class="settings-row-icon">${svg('auto')}</span>
      <span class="settings-row-text"><span class="settings-row-label">跟随浏览器深浅主题</span><span class="settings-row-hint">系统切换深浅色时页面跟着变；手动点主题钮会自动关掉</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="dock">
      <span class="settings-row-icon">${svg('dock')}</span>
      <span class="settings-row-text"><span class="settings-row-label">显示导航坞</span><span class="settings-row-hint">底部居中的跨页入口与本页工具</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="pins">
      <span class="settings-row-icon">${svg('pin')}</span>
      <span class="settings-row-text"><span class="settings-row-label">显示置顶标记</span><span class="settings-row-hint">卡片标题前的图钉；顶部色带仍保留</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="dockPages">
      <span class="settings-row-icon">${svg('pages')}</span>
      <span class="settings-row-text"><span class="settings-row-label">显示坞内页面入口</span><span class="settings-row-hint">主页 / 个人博客 / 资源小窝三颗</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="outline">
      <span class="settings-row-icon">${svg('outline')}</span>
      <span class="settings-row-text"><span class="settings-row-label">显示右侧大纲</span><span class="settings-row-hint">页面右侧的浮动目录条</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>
    <button type="button" class="settings-row" role="switch" aria-checked="true" data-setting="railDismiss">
      <span class="settings-row-icon">${svg('collapse')}</span>
      <span class="settings-row-text"><span class="settings-row-label">点完目录就收起</span><span class="settings-row-hint">弹窗右侧大纲点一条后关上，焦点回到短横</span></span>
      <span class="settings-switch" aria-hidden="true"></span>
    </button>`;
  document.body.append(settingsPanel);

  const DOCK_KEY = 'dock';
  const PIN_KEY = 'pins';
  const DOCK_PAGES_KEY = 'dockPages';
  const OUTLINE_KEY = 'outline';
  const RAIL_DISMISS_KEY = 'railDismiss';
  function setRow(key: string, on: boolean): void {
    settingsPanel
      .querySelector<HTMLElement>(`.settings-row[data-setting="${key}"]`)
      ?.setAttribute('aria-checked', String(on));
  }

  /* 「跟随浏览器深浅」的状态活在 theme.js 里（它在 <head> 跑，是首帧前唯一知道
     系统偏好的那个脚本）。这里只调它的口子，不自己读 prefers-color-scheme ——
     两边各读一份，关掉跟随后就会出现「开关说关、页面还在跟系统」的分裂。 */
  const themeFollow = window.themeFollow;
  setRow('themeFollow', themeFollow?.get() ?? true);
  /* 主题钮 / T 键手动切深浅时，theme.js 会把跟随关掉并广播。面板正开着的话
     那一行要立刻跟着变，否则用户会以为开关点了个寂寞。 */
  document.addEventListener('themefollowchange', () => {
    setRow('themeFollow', themeFollow?.get() ?? false);
  });

  function positionSettings(): void {
    const box = settingsToggle.getBoundingClientRect();
    const nav = settingsToggle.closest('nav');
    /* 面板要落在导航下沿之外：按钮只有 32px，居中时底边比 58px 的导航矮 13px，
       直接贴按钮会让面板压住导航的最后 5px。 */
    const below = Math.max(box.bottom, nav?.getBoundingClientRect().bottom ?? 0);
    settingsPanel.style.top = `${Math.round(below + 8)}px`;
    /* 面板高度跟着行数长：六行 401px，640×360 的横屏手机只剩 294px 可用。
       上限按「落位之后到视口底还有多少」算，超出的部分由 CSS 的 overflow-y
       在面板内部滚 —— 不能让它顶出视口，最后两行恰恰是最少用到的两个开关。 */
    settingsPanel.style.maxHeight = `${Math.max(180, Math.round(window.innerHeight - below - 20))}px`;
    /* 右对齐设置钮，并夹在视口内：窄屏面板可能比按钮到右缘的距离宽。 */
    const right = Math.max(8, Math.round(window.innerWidth - box.right));
    settingsPanel.style.right = `${right}px`;
  }

  function closeSettings(returnFocus = false): void {
    if (settingsPanel.hidden) return;
    settingsPanel.hidden = true;
    settingsToggle.setAttribute('aria-expanded', 'false');
    settingsToggle.setAttribute('aria-label', '打开站点设置');
    if (returnFocus) settingsToggle.focus();
  }

  function openSettings(): void {
    if (!settingsPanel.hidden) return;
    positionSettings();
    settingsPanel.hidden = false;
    settingsToggle.setAttribute('aria-expanded', 'true');
    settingsToggle.setAttribute('aria-label', '关闭站点设置');
    settingsPanel.querySelector<HTMLElement>('.settings-row')?.focus({ preventScroll: true });
  }

  settingsToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    if (settingsPanel.hidden) openSettings();
    else closeSettings();
  });

  document.addEventListener('pointerdown', (event) => {
    if (settingsPanel.hidden) return;
    const target = event.target;
    if (
      target instanceof Node &&
      (settingsPanel.contains(target) || settingsToggle.contains(target))
    ) {
      return;
    }
    closeSettings();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !settingsPanel.hidden) {
      event.preventDefault();
      closeSettings(true);
    }
  });

  window.addEventListener('resize', () => {
    if (!settingsPanel.hidden) positionSettings();
  });

  /* ===== 设置项 ===== */
  function applyDock(on: boolean): void {
    // 借来的按钮跟着坞走：开就搬进来，关就回填导航栏
    if (on) moveToDock();
    else moveHome();
    group.classList.toggle('is-off', !on);
    group.toggleAttribute('inert', !on);
    // 页脚底部固定留了坞的占位（style.css 的 footer padding）；坞收起后
    // 那段留白没有东西填补，页脚会读成「浮在半空」。属性给 CSS 收回留白。
    document.documentElement.toggleAttribute('data-dock-hidden', !on);
    setRow('dock', on);
  }

  function applyPins(show: boolean): void {
    document.documentElement.toggleAttribute('data-pin-hidden', !show);
    setRow('pins', show);
  }

  function applyDockPages(show: boolean): void {
    document.documentElement.toggleAttribute('data-dock-pages-hidden', !show);
    setRow('dockPages', show);
  }

  function applyOutline(show: boolean): void {
    document.documentElement.toggleAttribute('data-outline-hidden', !show);
    setRow('outline', show);
  }

  /* 弹窗导轨点完一条是否立即收起。属性取反存的：`data-rail-stay-open` 在，
     就表示「保持展开」。默认没有这个属性 —— 与脚本没跑起来时一致，
     旧行为（点完还开着）不会因为这段代码出错而悄悄变回来。
     它是给 main.ts 读的（`dismissRail()`）：两个 bundle 之间只靠 <html> 上的
     属性通信，没有共享模块。 */
  function applyRailDismiss(on: boolean): void {
    document.documentElement.toggleAttribute('data-rail-stay-open', !on);
    setRow('railDismiss', on);
  }

  let dockOn = true;
  let pinsOn = true;
  let dockPagesOn = true;
  let outlineOn = true;
  let railDismissOn = true;
  try {
    dockOn = localStorage.getItem(DOCK_KEY) !== 'off';
    pinsOn = localStorage.getItem(PIN_KEY) !== 'off';
    dockPagesOn = localStorage.getItem(DOCK_PAGES_KEY) !== 'off';
    outlineOn = localStorage.getItem(OUTLINE_KEY) !== 'off';
    railDismissOn = localStorage.getItem(RAIL_DISMISS_KEY) !== 'off';
  } catch {
    // 隐私模式下 localStorage 不可用，按默认显示处理
  }
  settingsPanel.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const row = target.closest<HTMLElement>('.settings-row');
    const key = row?.dataset.setting;
    if (!row || !key) return;
    const next = row.getAttribute('aria-checked') !== 'true';
    row.setAttribute('aria-checked', String(next));
    if (key === 'themeFollow') {
      /* 真正生效的是 theme.js：它写完会广播，上面那个监听再把行读回来 ——
         中途被拒（不支持、脚本没加载）时行也不会停在谎言上。 */
      themeFollow?.set(next);
      setRow('themeFollow', themeFollow?.get() ?? next);
      return;
    }
    if (key === 'dock') {
      dockOn = next;
      applyDock(dockOn);
      try {
        localStorage.setItem(DOCK_KEY, dockOn ? 'on' : 'off');
      } catch {
        // 写不进去不影响本次会话
      }
      return;
    }
    if (key === 'pins') {
      pinsOn = next;
      applyPins(pinsOn);
      try {
        localStorage.setItem(PIN_KEY, pinsOn ? 'on' : 'off');
      } catch {
        // 同上
      }
      return;
    }
    if (key === 'dockPages') {
      dockPagesOn = next;
      applyDockPages(dockPagesOn);
      try {
        localStorage.setItem(DOCK_PAGES_KEY, dockPagesOn ? 'on' : 'off');
      } catch {
        // 同上
      }
      return;
    }
    if (key === 'outline') {
      outlineOn = next;
      applyOutline(outlineOn);
      try {
        localStorage.setItem(OUTLINE_KEY, outlineOn ? 'on' : 'off');
      } catch {
        // 同上
      }
      return;
    }
    if (key === 'railDismiss') {
      railDismissOn = next;
      applyRailDismiss(railDismissOn);
      try {
        localStorage.setItem(RAIL_DISMISS_KEY, railDismissOn ? 'on' : 'off');
      } catch {
        // 同上
      }
    }
  });

  /* ===== 设置 + 主题：一枚双格胶囊 =====
     两格仍各有独立 hit area：视觉上融合，语义上没有合并。
     #themeToggle 的 id 和父节点里的位置都不变（内联 click / keys.ts 按 id 找人）。 */
  const navTools = document.createElement('div');
  navTools.className = 'nav-tools';
  if (
    navRight &&
    settingsToggle.parentElement === navRight &&
    themeToggle?.parentElement === navRight
  ) {
    navRight.insertBefore(navTools, settingsToggle);
    navTools.appendChild(settingsToggle);
    navTools.appendChild(themeToggle);
  }

  /* 帮助放坞最右：复用 keys.js 的快捷键面板（? / F1），点一下就开。
     fab.ts 在 ui.js 里先于 keys.ts 跑，但回调要等到点击时才执行，那时
     window.siteKeys 已经挂上了。
     先建它再搬下面两颗：它是坞内的插入锚点（insertBefore(helpBtn)）。 */
  const helpBtn = actionButton('帮助', 'help', () => {
    window.siteKeys?.toggleHelp();
  });
  group.appendChild(helpBtn);

  /* ===== 借来的按钮：坞关掉时回填导航栏 =====
     首行缩进 / 目录本来就活在文章页导航里，坞只是借用。坞一关，它们回原位 ——
     导航栏在极窄屏（≤480px）本来就把缩进撤掉让位，回填后那条规则继续生效，
     而坞开着的期间极窄屏也能切缩进（坞是独立胶囊，不跟导航抢宽度）。
     做法：搬走之前先在原位插一条注释锚点，回填时插到锚点之后；锚点一直留着，
     反复开关不会越积越多（一条 el 只对应一条锚点）。 */
  interface Borrowed {
    el: HTMLElement;
    /** 导航栏里的原位标记（注释节点，不渲染、不改布局） */
    anchor: Comment;
    /** 坞内气泡标签，回填时收起 —— 它是绝对定位，留在导航钮里会飘在按钮上方 */
    label: HTMLElement;
    /** 回填时要补回的类（两者原本都是 .fab-btn） */
    restoreClass: string | null;
  }
  const borrowed: Borrowed[] = [];

  function borrow(el: HTMLElement, name: string, restoreClass: string | null): void {
    const parent = el.parentNode;
    if (!parent) return;
    const anchor = document.createComment('dock-home');
    parent.insertBefore(anchor, el);
    const label = document.createElement('span');
    label.className = 'fab-dock-label';
    label.textContent = name;
    el.appendChild(label);
    borrowed.push({ el, anchor, label, restoreClass });
  }

  /* 首行缩进与目录是文章页导航里的两颗内容开关，坞把它们借过来。
     内联脚本按 id 找人（#indentToggle 切 body.indent、#tocToggle 切 body.toc-open），
     DOM 移动不丢监听器；.active 也由内联脚本自己切，坞里补一条同色规则即可。
     只有博客文章页有这两个元素 —— 别的页坞里自然少两颗，顺序不受影响。
     顺序照抄导航里的书写顺序（缩进在前、目录在后），换到坞里认的还是同一套。 */
  const indentToggle = document.getElementById('indentToggle');
  if (indentToggle) {
    indentToggle.setAttribute('aria-label', '首行缩进');
    borrow(indentToggle, '首行缩进', 'fab-btn');
  }

  const tocToggle = document.getElementById('tocToggle');
  if (tocToggle) {
    tocToggle.setAttribute('aria-label', '目录');
    borrow(tocToggle, '目录', 'fab-btn');
  }

  /* 文章页的标题搜索：模板里的 #tocSearchToggle 打开目录并把焦点送进
     #tocSearchInput；和目录一样，坞只是借用，不改内联监听器。 */
  const tocSearchToggle = document.getElementById('tocSearchToggle');
  if (tocSearchToggle) {
    tocSearchToggle.setAttribute('aria-label', '搜索本文标题');
    borrow(tocSearchToggle, '搜索', 'fab-btn');
  }

  /* 搜索与筛选是列表页导航里的两颗「找到内容」工具，坞把它们借过来。
     顺序照抄导航里的书写顺序（搜索在前、筛选在后），换到坞里认的还是同一套。

     搜索那颗（#searchToggle）：list.js 早于 ui.js 执行并按 id 绑定 ——
     点它会把搜索面板展开、把焦点送进输入框（手机上导航变成两行）。
     DOM 移动不丢监听器，所以坞里点它的行为与导航里那颗完全一致。
     `data-active`（已有关键词）小圆点也由 search.ts 自己切。

     桌面上原本这颗是隐藏的（搜索框常驻在导航里，用不着按钮），但坞里留着它
     仍然有用：点一下直接把光标送进输入框，省掉「挪到右上角再点一下」。
     显隐由 CSS 的 `.fab-group #searchToggle` 单独放开，见 style.css。

     筛选那颗（#filterToggle）：博客叫「标签」、小窝叫「分类」，两页的 title
     各自写着，所以标签文案取按钮自己的 title，不用分叉。
     ≤1279px 时 CSS 仍把 #filterToggle 隐藏（标签区在列表上方常显，开关没意义），
     那条规则进了坞照样生效 —— 手机上不会多出一颗无用的按钮。 */
  const searchToggle = document.getElementById('searchToggle');
  if (searchToggle) {
    borrow(searchToggle, '搜索', 'fab-btn');
  }

  const filterToggle = document.getElementById('filterToggle');
  if (filterToggle) {
    borrow(filterToggle, filterToggle.title || '筛选', 'fab-btn');
  }

  /** 搬进坞：按 borrowed 的顺序插在帮助之前（缩进 → 目录 → 搜索 → 筛选 → 帮助） */
  function moveToDock(): void {
    for (const item of borrowed) {
      item.el.classList.remove('fab-btn');
      item.el.classList.add('fab-dock-btn');
      item.label.hidden = false;
      group.insertBefore(item.el, helpBtn);
    }
  }

  /** 回填原位：还原类名与外观，标签收起 */
  function moveHome(): void {
    for (const item of borrowed) {
      item.el.classList.remove('fab-dock-btn');
      if (item.restoreClass) item.el.classList.add(item.restoreClass);
      item.label.hidden = true;
      // 坞初始就是关的：元素从没离开原位，锚点后面就是它自己，跳过即可
      if (item.el.previousSibling === item.anchor) continue;
      item.anchor.parentNode?.insertBefore(item.el, item.anchor.nextSibling);
    }
  }

  document.body.appendChild(group);

  /* 初始化放在最后：applyDock 会调用 moveToDock，而它依赖已经建好的 helpBtn
     与 borrowed 列表。设置面板的位置在打开时才量，这里不碰几何。 */
  applyDock(dockOn);
  applyPins(pinsOn);
  applyDockPages(dockPagesOn);
  applyOutline(outlineOn);
  /* 这个开关只有 main.ts 会读（`dismissRail()`），但属性必须在用户打开第一个
     弹窗之前就落好，否则第一次点目录还是老行为。 */
  applyRailDismiss(railDismissOn);
})();
