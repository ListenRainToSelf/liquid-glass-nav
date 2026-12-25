/*!
 * Liquid Glass Nav v1.0.1
 * 零依赖原生 Web Component：顶部液态玻璃导航 / 底部液态玻璃 Dock
 *
 * 快速使用：
 *   <script src="ui/liquid-glass-nav.js"></script>
 *   <liquid-glass-nav auto-hide> ...普通 <a> 链接... </liquid-glass-nav>
 *   <liquid-glass-dock> ...普通 <a> 链接... </liquid-glass-dock>
 *
 * 说明：项目里原先散落在 style.css / header.css / header.js 的玻璃材质、
 * 鼠标吸附、弹簧跟随和液体形变，都集中在这一个文件里。
 */
(function (global) {
  'use strict';

  if (global.LiquidGlassNav && global.LiquidGlassNav.Element) return;

  var VERSION = '1.0.1';
  var STEP_MS = 1000 / 60;
  var DEFAULTS = Object.freeze({
    stiffness: 0.008,
    friction: 0.90,
    // 弹簧仿真时钟倍速：1.4 = 沿用原物理参数，但跟随/回弹整体快约 1.4 倍
    followSpeed: 1.4,
    snapRadius: 40,
    dockSnapRadius: 24,
    followWidth: 70,
    dockFollowWidth: 64
  });

  var clamp = function (value, min, max) {
    return Math.max(min, Math.min(max, value));
  };

  var normalizeText = function (value) {
    return String(value == null ? '' : value).replace(/[ \t\r\n]+/g, ' ').trim();
  };

  var reducedMotionQuery = global.matchMedia
    ? global.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  var finePointerQuery = global.matchMedia
    ? global.matchMedia('(hover: hover) and (pointer: fine)')
    : null;

  var CSS_TEXT = `
    :host {
      position: fixed;
      top: 0;
      left: 50%;
      z-index: var(--lg-z, 1000);
      display: block;
      box-sizing: border-box;
      width: max-content;
      max-width: var(--lg-max-width, calc(100vw - 24px));
      font-family: inherit;
      line-height: 1.5;
      color: var(--lg-text, #222);
      transform: translateX(-50%);
      transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    /* 顶部菜单：默认只露出一点边缘，指针靠近顶端时整条滑下 */
    :host(.lg-auto-hide) {
      transform: translate(-50%, calc(-100% + var(--lg-peek, 10px)));
    }

    :host(.lg-auto-hide.lg-open) {
      transform: translateX(-50%);
    }

    .bar {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      column-gap: var(--lg-item-gap, 16px);
      height: var(--lg-height, 60px);
      min-width: min(var(--lg-min-width, 320px), calc(100vw - 24px));
      margin: 0;
      padding: 0 var(--lg-padding-x, 32px);
      background: var(--lg-bar-bg, rgba(255, 255, 255, 0.15));
      border: 1px solid var(--lg-bar-border, rgba(255, 255, 255, 0.18));
      border-radius: var(--lg-radius, 18px);
      box-shadow: var(--lg-bar-shadow, 0 2px 12px 0 rgba(173, 216, 251, 0.18));
      -webkit-backdrop-filter: blur(var(--lg-bar-blur, 12px)) saturate(var(--lg-bar-saturation, 180%));
      backdrop-filter: blur(var(--lg-bar-blur, 12px)) saturate(var(--lg-bar-saturation, 180%));
      transition: box-shadow 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }

    .bar::-webkit-scrollbar {
      display: none;
    }

    :host(:hover) .bar,
    :host(:focus-within) .bar {
      box-shadow: var(--lg-bar-shadow-hover, 0 4px 32px 0 rgba(173, 216, 251, 0.5));
    }

    .lens {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
      box-sizing: border-box;
      width: 0;
      height: var(--lg-lens-height, 40px);
      pointer-events: none;
      background: var(--lg-lens-bg, rgba(255, 255, 255, 0.25));
      border: 1px solid var(--lg-lens-border, rgba(255, 255, 255, 0.18));
      border-radius: 20px / 12px;
      box-shadow: var(--lg-lens-shadow, 0 2px 16px 0 rgba(31, 38, 135, 0.18));
      -webkit-backdrop-filter: blur(var(--lg-lens-blur, 10px)) saturate(var(--lg-lens-saturation, 180%));
      backdrop-filter: blur(var(--lg-lens-blur, 10px)) saturate(var(--lg-lens-saturation, 180%));
      opacity: 0;
      transition: opacity 0.15s ease;
      will-change: left, top, width, transform;
    }

    :host(.lg-ready) .lens {
      opacity: 1;
    }

    :host(.lg-empty) {
      display: none;
    }

    :host(.lg-empty) .lens {
      opacity: 0;
    }

    ::slotted(a) {
      position: relative;
      z-index: 2;
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      margin: 0;
      padding: 8px 16px;
      border-radius: var(--lg-item-radius, 14px);
      color: var(--lg-text, #222);
      font-family: inherit;
      font-size: var(--lg-font-size, 1.2rem);
      font-weight: var(--lg-font-weight, 500);
      line-height: 1.5;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      transition: color 0.2s ease;
      -webkit-user-select: none;
      user-select: none;
    }

    ::slotted(a:hover),
    ::slotted(a:focus-visible),
    ::slotted(a[aria-current="page"]),
    ::slotted(a.lg-active) {
      color: var(--lg-accent, #0078ff);
    }

    ::slotted(a:focus-visible) {
      outline: 2px solid var(--lg-accent, #0078ff);
      outline-offset: 2px;
    }

    ::slotted(.lg-icon) {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      width: 1.2em;
      height: 1.2em;
    }

    /* ---------- 底部 Dock 形态：短的胶囊形底栏，图标在上、文字在下 ---------- */
    :host([placement="bottom"]),
    :host(liquid-glass-dock) {
      top: auto;
      bottom: calc(var(--lg-offset-bottom, 24px) + env(safe-area-inset-bottom, 0px));
      transform: translateX(-50%);
    }

    :host([placement="bottom"]) .bar,
    :host(liquid-glass-dock) .bar {
      height: var(--lg-height, 66px);
      min-width: var(--lg-min-width, 0px);
      column-gap: var(--lg-item-gap, 4px);
      padding: 0 var(--lg-padding-x, 12px);
      background: var(--lg-bar-bg, rgba(255, 255, 255, 0.18));
      border-radius: var(--lg-radius, 24px);
      box-shadow: var(--lg-bar-shadow, 0 12px 36px rgba(54, 72, 120, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.5));
    }

    :host([placement="bottom"]):hover .bar,
    :host(liquid-glass-dock):hover .bar,
    :host([placement="bottom"]):focus-within .bar,
    :host(liquid-glass-dock):focus-within .bar {
      box-shadow: var(--lg-bar-shadow-hover, 0 16px 44px rgba(54, 72, 120, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }

    :host([placement="bottom"]) .lens,
    :host(liquid-glass-dock) .lens {
      height: var(--lg-lens-height, 52px);
      background: var(--lg-lens-bg, rgba(255, 255, 255, 0.34));
      border-color: var(--lg-lens-border, rgba(255, 255, 255, 0.24));
      border-radius: 26px / 15.6px;
      box-shadow: var(--lg-lens-shadow, 0 6px 20px rgba(31, 38, 135, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.45));
    }

    :host([placement="bottom"]) ::slotted(a),
    :host(liquid-glass-dock) ::slotted(a) {
      flex-direction: column;
      gap: 3px;
      min-width: 64px;
      min-height: 52px;
      padding: 6px 14px 5px;
      border-radius: var(--lg-item-radius, 18px);
      font-size: var(--lg-font-size, 13px);
      font-weight: var(--lg-font-weight, 600);
      line-height: 1.2;
      letter-spacing: 0.01em;
    }

    :host([placement="bottom"]) ::slotted(.lg-icon),
    :host(liquid-glass-dock) ::slotted(.lg-icon) {
      width: 22px;
      height: 22px;
    }

    /* ---------- 无障碍与降级 ---------- */
    @media (prefers-reduced-motion: reduce) {
      :host,
      .bar,
      ::slotted(a),
      .lens {
        transition: none;
      }
    }

    @media (prefers-contrast: more) {
      .bar {
        background: rgba(255, 255, 255, 0.86);
        border-color: rgba(20, 30, 50, 0.4);
      }

      .lens {
        background: rgba(255, 255, 255, 0.66);
        border-color: rgba(20, 30, 50, 0.3);
      }
    }

    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .bar {
        background: rgba(240, 246, 253, 0.92);
      }

      .lens {
        background: rgba(255, 255, 255, 0.72);
      }

      :host([placement="bottom"]) .bar,
      :host(liquid-glass-dock) .bar {
        background: rgba(236, 243, 252, 0.95);
      }
    }
  `;

  /**
   * 液态玻璃的弹簧引擎。与原 header.js 保持一致：
   *   v = v * friction + (target - value) * stiffness
   *   value += v
   * 三个轴（x / y / width）各自独立，共用同一个弹簧参数。
   * @param {{stiffness?: number, friction?: number}} [options]
   */
  function createLensSpring(options) {
    options = options || {};
    var stiffness = Number(options.stiffness);
    var friction = Number(options.friction);

    var engine = {
      stiffness: Number.isFinite(stiffness) && stiffness > 0 ? stiffness : DEFAULTS.stiffness,
      friction: Number.isFinite(friction) && friction >= 0 && friction < 1 ? friction : DEFAULTS.friction,
      state: { x: 0, y: 0, w: 0, vx: 0, vy: 0, vw: 0 },
      target: { x: 0, y: 0, w: 0 }
    };

    engine.setTarget = function (x, y, w) {
      engine.target.x = x;
      engine.target.y = y;
      engine.target.w = w;
      return engine;
    };

    engine.snap = function (x, y, w) {
      engine.setTarget(x, y, w);
      engine.settle();
      return engine;
    };

    engine.step = function () {
      var s = engine.state;
      var t = engine.target;
      var dx = t.x - s.x;
      var dy = t.y - s.y;
      var dw = t.w - s.w;
      s.vx = s.vx * engine.friction + dx * engine.stiffness;
      s.vy = s.vy * engine.friction + dy * engine.stiffness;
      s.vw = s.vw * engine.friction + dw * engine.stiffness;
      s.x += s.vx;
      s.y += s.vy;
      s.w += s.vw;
    };

    engine.settle = function () {
      var s = engine.state;
      var t = engine.target;
      s.x = t.x;
      s.y = t.y;
      s.w = t.w;
      s.vx = 0;
      s.vy = 0;
      s.vw = 0;
      return engine;
    };

    // 原实现：速度越大，横向拉伸越多、纵向压扁越多
    engine.deformation = function () {
      var s = engine.state;
      var speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
      return {
        speed: speed,
        scaleX: 1 + Math.min(speed / 20, 0.5),
        scaleY: 1 - Math.min(speed / 40, 0.15)
      };
    };

    engine.isAtRest = function (positionEpsilon, velocityEpsilon) {
      var s = engine.state;
      var t = engine.target;
      var pe = positionEpsilon == null ? 0.04 : positionEpsilon;
      var ve = velocityEpsilon == null ? 0.03 : velocityEpsilon;
      return Math.abs(t.x - s.x) < pe &&
        Math.abs(t.y - s.y) < pe &&
        Math.abs(t.w - s.w) < pe &&
        Math.abs(s.vx) < ve &&
        Math.abs(s.vy) < ve &&
        Math.abs(s.vw) < ve;
    };

    return engine;
  }

  function labelOf(link) {
    return normalizeText(link.getAttribute('aria-label') || link.textContent);
  }

  class LiquidGlassNavElement extends HTMLElement {
    static get observedAttributes() {
      return ['placement', 'active', 'auto-hide', 'label', 'snap-radius', 'follow-width', 'stiffness', 'friction'];
    }

    static get placement() {
      return 'top';
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML =
        '<style>' + CSS_TEXT + '</style>' +
        '<nav class="bar" part="bar" aria-label="主导航">' +
          '<slot></slot>' +
          '<div class="lens" part="lens" aria-hidden="true"></div>' +
        '</nav>';

      this._bar = this.shadowRoot.querySelector('.bar');
      this._slot = this.shadowRoot.querySelector('slot');
      this._lens = this.shadowRoot.querySelector('.lens');
      this._spring = createLensSpring();

      this._links = [];
      this._connected = false;
      this._settled = true;
      this._activeIndex = -1;
      this._activeEl = null;
      this._hoverIndex = -1;
      this._lastPointer = null;
      this._lensH = 40;
      this._rafId = 0;
      this._lastTime = 0;
      this._acc = 0;
      this._focusTimer = 0;
      this._ro = null;
      this._reduced = false;
      this._finePointer = true;
      this._placement = 'top';
      this._syncingPlacement = false;

      // 绑定一次，保证 add/removeEventListener 能对应上
      this._tick = this._tick.bind(this);
      this._onSlotChange = this._onSlotChange.bind(this);
      this._onPointerEnter = this._onPointerEnter.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerLeave = this._onPointerLeave.bind(this);
      this._onClick = this._onClick.bind(this);
      this._onFocusIn = this._onFocusIn.bind(this);
      this._onFocusOut = this._onFocusOut.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onEnvChange = this._onEnvChange.bind(this);
    }

    // ------------------------------------------------------------------ 生命周期

    connectedCallback() {
      if (this._connected) return;
      this._connected = true;

      this._readEnvironment();
      this._applyPlacement();
      this._applyPhysicsAttrs();
      this._syncItems();

      this.addEventListener('pointerenter', this._onPointerEnter);
      this.addEventListener('pointermove', this._onPointerMove);
      this.addEventListener('pointerleave', this._onPointerLeave);
      this.addEventListener('pointercancel', this._onPointerLeave);
      this.addEventListener('click', this._onClick);
      this.addEventListener('focusin', this._onFocusIn);
      this.addEventListener('focusout', this._onFocusOut);
      this._slot.addEventListener('slotchange', this._onSlotChange);
      global.addEventListener('resize', this._onResize, { passive: true });

      if (reducedMotionQuery) reducedMotionQuery.addEventListener('change', this._onEnvChange);
      if (finePointerQuery) finePointerQuery.addEventListener('change', this._onEnvChange);

      if (typeof global.ResizeObserver === 'function') {
        this._ro = new global.ResizeObserver(this._onResize);
        this._ro.observe(this._bar);
      }

      this._updateAutoHide();

      var initialIndex = this._initialIndex();
      this._setActiveIndex(initialIndex, { silent: true, animate: false, immediate: true });
      this._refreshNow();
      this.classList.add('lg-ready');

      var self = this;
      global.requestAnimationFrame(function () {
        if (self._connected) self._refreshNow();
      });

      if (global.document.fonts && global.document.fonts.ready && global.document.fonts.ready.then) {
        global.document.fonts.ready.then(function () {
          if (self._connected) self._refreshNow();
        });
      }
    }

    disconnectedCallback() {
      this._connected = false;
      this._stopLoop();
      global.clearTimeout(this._focusTimer);
      this._focusTimer = 0;

      this.removeEventListener('pointerenter', this._onPointerEnter);
      this.removeEventListener('pointermove', this._onPointerMove);
      this.removeEventListener('pointerleave', this._onPointerLeave);
      this.removeEventListener('pointercancel', this._onPointerLeave);
      this.removeEventListener('click', this._onClick);
      this.removeEventListener('focusin', this._onFocusIn);
      this.removeEventListener('focusout', this._onFocusOut);
      this._slot.removeEventListener('slotchange', this._onSlotChange);
      global.removeEventListener('resize', this._onResize);

      if (reducedMotionQuery) reducedMotionQuery.removeEventListener('change', this._onEnvChange);
      if (finePointerQuery) finePointerQuery.removeEventListener('change', this._onEnvChange);

      if (this._ro) {
        this._ro.disconnect();
        this._ro = null;
      }
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._connected || this._syncingPlacement) return;

      if (name === 'placement') {
        this._applyPlacement();
        this._updateAutoHide();
        this._refreshNow();
      } else if (name === 'active') {
        var index = newValue == null ? -1 : this._resolveTarget(newValue);
        if (index < 0) index = this._defaultIndex();
        this._setActiveIndex(index, { silent: true, animate: true, immediate: false });
      } else if (name === 'auto-hide') {
        this._updateAutoHide();
        this._refreshNow();
      } else if (name === 'label') {
        this._updateLabel();
      } else if (name === 'snap-radius' || name === 'follow-width' || name === 'stiffness' || name === 'friction') {
        this._applyPhysicsAttrs();
      }
    }

    // ------------------------------------------------------------------ 公开 API

    /**
     * 把当前项切换到指定链接。
     * @param {number|string|Element} target 序号 / 索引字符串 / href / 链接文字 / <a> 元素
     * @param {{silent?: boolean, animate?: boolean, immediate?: boolean}} [options]
     * @returns {boolean} 是否成功解析到某个链接
     */
    setActive(target, options) {
      var index = this._resolveTarget(target);
      if (index < 0) return false;
      this._setActiveIndex(index, Object.assign({ silent: false, animate: true, immediate: false }, options || {}));
      return true;
    }

    /** 字体加载、容器尺寸变化或外部布局变化后，手动重新对齐镜片（会立即归位）。 */
    refresh() {
      this._refreshNow();
      return this;
    }

    /** 读取物理状态，主要用于调试、测试或自定义动效。 */
    getState() {
      var s = this._spring.state;
      var d = this._reduced ? { scaleX: 1, scaleY: 1 } : this._spring.deformation();
      return {
        placement: this._placement,
        activeIndex: this._activeIndex,
        hoverIndex: this._hoverIndex,
        settled: this._settled,
        reducedMotion: this._reduced,
        stiffness: this._spring.stiffness,
        friction: this._spring.friction,
        followSpeed: DEFAULTS.followSpeed,
        x: s.x,
        y: s.y,
        width: s.w,
        vx: s.vx,
        vy: s.vy,
        vw: s.vw,
        scaleX: d.scaleX,
        scaleY: d.scaleY
      };
    }

    get activeIndex() {
      return this._activeIndex;
    }

    get placement() {
      return this._placement;
    }

    // ------------------------------------------------------------------ 属性 / 环境

    _readEnvironment() {
      this._reduced = !!(reducedMotionQuery && reducedMotionQuery.matches);
      this._finePointer = finePointerQuery ? finePointerQuery.matches : true;
    }

    _onEnvChange() {
      this._readEnvironment();
      if (this._reduced) this._finishMotion();
      this._updateAutoHide();
      if (this._connected) this._refreshNow();
    }

    _applyPlacement() {
      var attr = this.getAttribute('placement');
      var placement;
      if (this.localName === 'liquid-glass-dock') {
        placement = 'bottom';
      } else if (attr === 'top' || attr === 'bottom') {
        placement = attr;
      } else {
        placement = this.constructor.placement === 'bottom' ? 'bottom' : 'top';
      }
      this._placement = placement;

      if (placement === 'bottom' && attr !== 'bottom') {
        this._syncingPlacement = true;
        this.setAttribute('placement', 'bottom');
        this._syncingPlacement = false;
      }
      this._updateLabel();
    }

    _updateLabel() {
      var fallback = this._placement === 'bottom' ? '快捷导航' : '主导航';
      this._bar.setAttribute('aria-label', this.getAttribute('label') || fallback);
    }

    _applyPhysicsAttrs() {
      var stiffness = parseFloat(this.getAttribute('stiffness'));
      var friction = parseFloat(this.getAttribute('friction'));
      this._spring.stiffness = Number.isFinite(stiffness) && stiffness > 0
        ? clamp(stiffness, 0.0005, 0.5)
        : DEFAULTS.stiffness;
      this._spring.friction = Number.isFinite(friction) && friction >= 0 && friction < 1
        ? friction
        : DEFAULTS.friction;
    }

    _readCssPx(name, fallback) {
      var raw = global.getComputedStyle(this).getPropertyValue(name);
      var value = parseFloat(raw);
      return Number.isFinite(value) ? value : fallback;
    }

    _snapRadius() {
      var raw = parseFloat(this.getAttribute('snap-radius'));
      var fallback = this._placement === 'bottom' ? DEFAULTS.dockSnapRadius : DEFAULTS.snapRadius;
      return Number.isFinite(raw) && raw >= 0 ? raw : fallback;
    }

    _followWidth() {
      var raw = parseFloat(this.getAttribute('follow-width'));
      if (Number.isFinite(raw) && raw > 0) return raw;
      var fallback = this._placement === 'bottom' ? DEFAULTS.dockFollowWidth : DEFAULTS.followWidth;
      return this._readCssPx('--lg-follow-width', fallback);
    }

    _wantsAutoHide() {
      return this._placement === 'top' && this.hasAttribute('auto-hide') && this._finePointer;
    }

    _updateAutoHide() {
      var auto = this._wantsAutoHide();
      this.classList.toggle('lg-auto-hide', auto);
      // 不禁用自动隐藏时始终视为展开状态；启用后默认收起，指针靠近顶部再展开
      if (auto) this.classList.remove('lg-open');
      else this.classList.add('lg-open');
    }

    _setOpen(open) {
      if (this._wantsAutoHide()) this.classList.toggle('lg-open', !!open);
      else this.classList.add('lg-open');
    }

    // ------------------------------------------------------------------ 结构与默认项

    _syncItems() {
      var links = [];
      for (var i = 0; i < this.children.length; i++) {
        if (this.children[i].tagName === 'A') links.push(this.children[i]);
      }
      this._links = links;
    }

    _activeLink() {
      if (this._activeIndex >= 0 && this._links[this._activeIndex]) return this._links[this._activeIndex];
      return null;
    }

    _normalizePath(value) {
      var path = String(value || '/');
      try {
        path = decodeURIComponent(path);
      } catch (error) {
        // 保留原样即可
      }
      path = path.split('//').join('/');
      if (global.location.protocol === 'file:') path = path.toLowerCase();
      if (path === '/index.html') return '/';
      if (path.slice(-11) === '/index.html') path = path.slice(0, -11);
      while (path.length > 1 && path.charAt(path.length - 1) === '/') path = path.slice(0, -1);
      return path || '/';
    }

    _defaultIndex() {
      var count = this._links.length;
      if (!count) return -1;

      // 1. 页面里明确写出的 aria-current="page" / .lg-active
      for (var i = 0; i < count; i++) {
        var candidate = this._links[i];
        if (candidate.getAttribute('aria-current') === 'page' || candidate.classList.contains('lg-active')) return i;
      }

      // 2. 按当前 URL 路径匹配（纯 #锚点 不参与，避免同页链接全部命中）
      var currentPath = this._normalizePath(global.location.pathname);
      for (var j = 0; j < count; j++) {
        var href = this._links[j].getAttribute('href');
        if (!href || href.charAt(0) === '#' || href.charAt(0) === '?') continue;
        try {
          var url = new URL(href, global.location.href);
          if (url.origin === global.location.origin && this._normalizePath(url.pathname) === currentPath) return j;
        } catch (error) {
          // 忽略无法解析的 href
        }
      }

      // 3. 兼容原项目：页面标题包含“新闻 / 圈子 / 资源…”时对应高亮
      var title = normalizeText(global.document.title);
      if (title) {
        for (var k = 0; k < count; k++) {
          var label = labelOf(this._links[k]);
          if (label && title.indexOf(label) !== -1) return k;
        }
      }

      return 0;
    }

    _initialIndex() {
      var index = -1;
      if (this.hasAttribute('active')) index = this._resolveTarget(this.getAttribute('active'));
      if (index < 0) index = this._defaultIndex();
      return index;
    }

    _resolveTarget(target) {
      if (target == null) return -1;
      if (typeof target === 'number') {
        return Math.floor(target) === target && target >= 0 && target < this._links.length ? target : -1;
      }
      if (typeof target !== 'string') {
        return this._links.indexOf(target);
      }

      var raw = target.trim();
      if (!raw) return -1;
      if (/^[0-9]+$/.test(raw)) {
        var number = parseInt(raw, 10);
        return number >= 0 && number < this._links.length ? number : -1;
      }

      var i;
      for (i = 0; i < this._links.length; i++) {
        if ((this._links[i].getAttribute('href') || '') === raw) return i;
      }

      // 支持传入站内路径或带 hash 的链接
      var targetUrl = null;
      try {
        targetUrl = new URL(raw, global.location.href);
      } catch (error) {
        // 不是 URL，继续按文字匹配
      }
      if (targetUrl) {
        for (i = 0; i < this._links.length; i++) {
          var href = this._links[i].getAttribute('href');
          if (!href) continue;
          try {
            var linkUrl = new URL(href, global.location.href);
            if (linkUrl.origin === targetUrl.origin &&
                linkUrl.pathname === targetUrl.pathname &&
                linkUrl.hash === targetUrl.hash) return i;
          } catch (error) {
            // 忽略无法解析的 href
          }
        }
      }

      // 按可见文字 / aria-label 匹配：先精确，再包含
      var wanted = normalizeText(raw);
      var partial = -1;
      for (i = 0; i < this._links.length; i++) {
        var label = labelOf(this._links[i]);
        if (label === wanted) return i;
        if (partial === -1 && label && (label.indexOf(wanted) !== -1 || wanted.indexOf(label) !== -1)) partial = i;
      }
      return partial;
    }

    _onSlotChange() {
      var previous = this._activeEl;
      this._syncItems();
      var index = previous ? this._links.indexOf(previous) : -1;
      if (index < 0) index = this._initialIndex();
      this._hoverIndex = -1;
      this._setActiveIndex(index, { silent: true, animate: false, immediate: true });
      this._refreshNow();
    }

    _setActiveIndex(index, options) {
      options = options || {};
      var count = this._links.length;
      if (count === 0) {
        index = -1;
      } else if (typeof index !== 'number' || Math.floor(index) !== index || index < 0 || index >= count) {
        index = 0;
      }

      var next = index >= 0 ? this._links[index] : null;
      var changed = next !== this._activeEl || index !== this._activeIndex;

      for (var i = 0; i < count; i++) {
        if (i === index) this._links[i].setAttribute('aria-current', 'page');
        else if (this._links[i].getAttribute('aria-current') === 'page') this._links[i].removeAttribute('aria-current');
      }

      this._activeIndex = index;
      this._activeEl = next;
      this._hoverIndex = -1;
      this.classList.toggle('lg-empty', !next);

      if (this._connected) {
        this._measure();
        if (next) {
          var immediate = !!(options.immediate || !options.animate || this._reduced);
          this._anchorToLink(next, immediate);
        } else {
          this._stopLoop();
        }
        this.classList.add('lg-ready');
      }

      if (changed && !options.silent) {
        this.dispatchEvent(new CustomEvent('liquid-glass-change', {
          bubbles: true,
          composed: true,
          detail: {
            index: index,
            link: next,
            href: next ? (next.getAttribute('href') || '') : '',
            label: next ? labelOf(next) : ''
          }
        }));
      }
      return changed;
    }

    // ------------------------------------------------------------------ 几何与物理

    _measure() {
      var fallback = this._placement === 'bottom' ? 52 : 40;
      var desired = this._readCssPx('--lg-lens-height', fallback);
      var maxHeight = Math.max(24, this._bar.clientHeight - 8);
      this._lensH = clamp(desired, 24, maxHeight);
    }

    _anchorToLink(link, immediate) {
      if (!link) return;
      var bar = this._bar;
      var barRect = bar.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      var minWidth = this._readCssPx('--lg-lens-min-width', this._placement === 'bottom' ? 44 : 70);
      var width = Math.max(linkRect.width, minWidth);
      var x = linkRect.left - barRect.left - bar.clientLeft + bar.scrollLeft + (linkRect.width - width) / 2;
      var y = (bar.clientHeight - this._lensH) / 2;
      this._setLensTarget(x, y, width, immediate);
    }

    _setLensTarget(x, y, width, immediate) {
      var maxX = Math.max(0, this._bar.scrollWidth - width);
      this._spring.setTarget(clamp(x, 0, maxX), y, width);
      if (immediate || this._reduced) {
        this._finishMotion();
      } else {
        this._startLoop();
      }
    }

    _startLoop() {
      if (this._rafId || !this._connected || this._reduced) return;
      this._settled = false;
      if (!this._lastTime) this._lastTime = global.performance.now();
      this._rafId = global.requestAnimationFrame(this._tick);
    }

    _stopLoop() {
      if (this._rafId) global.cancelAnimationFrame(this._rafId);
      this._rafId = 0;
      this._lastTime = 0;
      this._acc = 0;
    }

    _finishMotion() {
      this._stopLoop();
      this._spring.settle();
      this._renderLens();
      this._settled = true;
    }

    _tick(now) {
      this._rafId = 0;
      if (!this._connected) return;
      if (this._reduced) {
        this._finishMotion();
        return;
      }

      // 固定 60Hz 子步长：120Hz / 144Hz 屏幕上的手感与 60Hz 一致
      var elapsed = now - this._lastTime;
      if (!(elapsed >= 0)) elapsed = 0;
      if (elapsed > 100) elapsed = 100;
      this._lastTime = now;
      // 用 1.4× 仿真时钟推进：每步弹簧方程不变，跟随和回弹的耗时约为原版 1/1.4
      this._acc += elapsed * DEFAULTS.followSpeed;

      var steps = 0;
      while (this._acc >= STEP_MS && steps < 6) {
        this._spring.step();
        this._acc -= STEP_MS;
        steps += 1;
      }
      if (steps === 6) this._acc = 0;

      this._renderLens();

      if (this._spring.isAtRest(0.04, 0.03)) {
        this._finishMotion();
        return;
      }
      this._rafId = global.requestAnimationFrame(this._tick);
    }

    _renderLens() {
      var state = this._spring.state;
      var deformation = this._reduced ? { scaleX: 1, scaleY: 1 } : this._spring.deformation();
      var height = this._lensH;
      var maxX = Math.max(0, this._bar.scrollWidth - state.w);
      var left = clamp(state.x, 0, maxX);
      var style = this._lens.style;

      style.left = left + 'px';
      style.top = state.y + 'px';
      style.width = state.w + 'px';
      style.height = height + 'px';
      style.transform = 'scaleX(' + deformation.scaleX + ') scaleY(' + deformation.scaleY + ')';
      // 原实现：20 * scaleY / 12 * scaleX（镜片高 40 时），这里按镜片高度等比例推广到底部 Dock
      style.borderRadius = ((height / 2) * deformation.scaleY) + 'px / ' + ((height * 0.3) * deformation.scaleX) + 'px';
    }

    _refreshNow() {
      if (!this._connected) return;
      this._measure();
      var target = this._hoverIndex >= 0 && this._links[this._hoverIndex]
        ? this._links[this._hoverIndex]
        : this._activeLink();
      if (!target) {
        this.classList.add('lg-empty');
        this.classList.remove('lg-ready');
        this._stopLoop();
        return;
      }
      this.classList.remove('lg-empty');
      this._anchorToLink(target, true);
      this.classList.add('lg-ready');
    }

    // ------------------------------------------------------------------ 指针 / 键盘 / 焦点

    _snapIndexAt(clientX, clientY) {
      var radius = this._snapRadius();
      var best = -1;
      var bestDistance = Infinity;

      for (var i = 0; i < this._links.length; i++) {
        var rect = this._links[i].getBoundingClientRect();
        // 沿用原 header.js 的“到链接中心点的距离小于 snapRadius”规则
        var dx = clientX - (rect.left + rect.width / 2);
        var dy = clientY - (rect.top + rect.height / 2);
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= radius && distance < bestDistance) {
          best = i;
          bestDistance = distance;
        }
      }
      return best;
    }

    _linkFromEvent(event) {
      var path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
      for (var i = 0; i < path.length; i++) {
        if (this._links.indexOf(path[i]) !== -1) return path[i];
      }
      return null;
    }

    _onPointerEnter(event) {
      if (event.pointerType === 'touch') return;
      this._setOpen(true);
    }

    _onPointerMove(event) {
      if (event.pointerType !== 'mouse' || !this._connected) return;
      if (this._wantsAutoHide() && !this.classList.contains('lg-open')) this._setOpen(true);

      var x = event.clientX;
      var y = event.clientY;
      this._lastPointer = { x: x, y: y };

      var snapIndex = this._snapIndexAt(x, y);
      if (snapIndex !== -1) {
        this._hoverIndex = snapIndex;
        this._anchorToLink(this._links[snapIndex], this._reduced);
        return;
      }

      this._hoverIndex = -1;
      if (this._reduced) {
        var active = this._activeLink();
        if (active) this._anchorToLink(active, true);
        return;
      }

      var bar = this._bar;
      var barRect = bar.getBoundingClientRect();
      var width = this._followWidth();
      var pointerX = x - barRect.left - bar.clientLeft + bar.scrollLeft - width / 2;
      var pointerY = (bar.clientHeight - this._lensH) / 2;
      this._setLensTarget(pointerX, pointerY, width, false);
    }

    _onPointerLeave(event) {
      if (event.pointerType === 'touch') return;
      this._lastPointer = null;
      this._hoverIndex = -1;

      var focused = global.document.activeElement;
      var focusInside = !!(focused && this.contains(focused));
      if (!focusInside) this._setOpen(false);

      var active = this._activeLink();
      if (active) this._anchorToLink(active, this._reduced);
    }

    _onClick(event) {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var link = this._linkFromEvent(event);
      if (!link) return;
      if (link.hasAttribute('download')) return;
      var target = (link.getAttribute('target') || '').toLowerCase();
      if (target && target !== '_self') return;

      var index = this._links.indexOf(link);
      if (index !== -1) {
        this._setActiveIndex(index, { silent: false, animate: true, immediate: false });
      }
    }

    _onFocusIn(event) {
      this._setOpen(true);
      var link = this._linkFromEvent(event);
      if (!link) return;
      var index = this._links.indexOf(link);
      if (index === -1) return;
      this._hoverIndex = -1;
      this._anchorToLink(link, this._reduced);
    }

    _onFocusOut() {
      var self = this;
      global.clearTimeout(this._focusTimer);
      this._focusTimer = global.setTimeout(function () {
        if (!self._connected) return;
        var focused = global.document.activeElement;
        if (focused && self.contains(focused)) return;

        self._hoverIndex = -1;
        self._setOpen(false);
        var active = self._activeLink();
        if (active) self._anchorToLink(active, self._reduced);
      }, 0);
    }

    _onResize() {
      if (this._connected) this._refreshNow();
    }
  }

  function define(tagName, options) {
    if (!tagName || tagName.indexOf('-') === -1) {
      throw new Error('LiquidGlassNav: 自定义标签名必须包含连字符，例如 my-glass-nav');
    }
    if (global.customElements.get(tagName)) return global.customElements.get(tagName);

    var placement = options && options.placement === 'bottom' ? 'bottom' : 'top';
    class CustomLiquidGlassNav extends LiquidGlassNavElement {
      static get placement() {
        return placement;
      }
    }
    global.customElements.define(tagName, CustomLiquidGlassNav);
    return CustomLiquidGlassNav;
  }

  if (global.customElements) {
    if (!global.customElements.get('liquid-glass-nav')) {
      global.customElements.define('liquid-glass-nav', LiquidGlassNavElement);
    }
    if (!global.customElements.get('liquid-glass-dock')) {
      class LiquidGlassDockElement extends LiquidGlassNavElement {
        static get placement() {
          return 'bottom';
        }
      }
      global.customElements.define('liquid-glass-dock', LiquidGlassDockElement);
    }
  }

  global.LiquidGlassNav = {
    version: VERSION,
    defaults: DEFAULTS,
    Element: LiquidGlassNavElement,
    define: define,
    createLensSpring: createLensSpring
  };
})(window);
