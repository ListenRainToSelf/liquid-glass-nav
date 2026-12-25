---
name: liquid-glass-nav
description: 一套「半隐藏」液态玻璃界面风格与零依赖原生 Web Component：顶部菜单空闲时只露 10px 玻璃边缘，靠近或聚焦时滑出，磁吸镜片按 1.4× 弹簧时钟跟随回弹；配常显底部 Dock、完整风格准则、设计变量与落地验收。适合把现有站点改成克制、可访问的半隐藏导航风格。
---

# 半隐藏液态玻璃导航风格 · Liquid Glass Nav

一套以**「半隐藏（Half-Hidden）」为设计理念的液态玻璃界面风格包**：顶部菜单空闲时只露出 10px 玻璃边缘，靠近或聚焦时滑出，磁吸镜片以 1.4× 弹簧时钟跟随回弹；底部 Dock 常显，作为页面里稳定的导航锚点。风格通过一个零依赖的原生 Web Component 落地，单文件即可复用。

## 风格理念：半隐藏（Half-Hidden）

半隐藏不是把东西藏起来，而是让界面停在「可感知、未完全出现」的中间态：平时只留一线材质作为邀请，不占满注意力；用户用靠近、聚焦等意图把它唤出时，再给出完整、清晰的命中区域与反馈。顶部菜单是半隐藏的「门」，底部 Dock 是常显的「锚」，两者共用一颗液态镜片，构成完整的一套风格。

### 五条风格准则

1. **留一线，不消失**：静止时顶部菜单只保留约 10px 的玻璃边缘（`--lg-peek: 10px`），让用户知道「这里可以唤出」。不要设成 0，也不要整条隐藏；边缘在页面背景上要能看见玻璃质感、高光或阴影。建议保持 6–14px。
2. **靠意图出现，不靠猜**：指针移到屏幕顶端就展开，离开后自动收回；键盘 Tab 聚焦顶栏链接时也必须展开。不要要求用户先点击一个看不见的入口，也不要用纯定时动画随机露出。
3. **半隐时克制，全显时好用**：收起态只展示一线边缘，不泄露半截文字；展开后每个链接的命中区域完整、选中态清楚、镜片归位。半隐藏只用于二级/上下文导航，主要转化按钮或关键操作不要只放在半隐藏区域里。
4. **触屏与粗指针不半隐**：`auto-hide` 只在 `(hover: hover) and (pointer: fine)` 下生效；触屏/粗指针设备保持顶栏常显，并用常显 Dock 或页面内导航托底。不能出现「只有悬停才能发现」的核心导航。
5. **动效是材质的一部分**：玻璃的层次来自模糊、渐变高光与镜片；跟随的手感来自磁吸、弹簧和速度形变（默认 1.4× 仿真时钟、60Hz 子步长、过冲约 11%）。开启 `prefers-reduced-motion: reduce` 时立即到位、不做形变，但保持全部导航功能与半隐/展开状态切换。

### 一套风格由三层组成

- **半隐藏顶栏**：`<liquid-glass-nav auto-hide label="主导航">`。空闲只露 10px 玻璃边缘，靠顶/聚焦时展开，负责页面或全站的上下文导航。
- **常显 Dock**：`<liquid-glass-dock label="快捷导航">`。图标在上、文字在下，始终可见，负责最常用的跨区跳转；与顶栏共享磁吸镜片、弹簧和液态形变。
- **材质与布局**：浅色半透明玻璃条 + 背景模糊 + 高光描边 + 磁吸镜片；页面主内容顶部预留至少 96px 空间，避免展开的顶栏遮住首屏标题。不要另外叠一条固定顶栏遮挡那 10px 边缘。

~~~css
:root {
  --lg-accent: #0078ff;
  --lg-peek: 10px;        /* 半隐藏时露出的玻璃边缘，保持在 6–14px */
  --lg-bar-blur: 12px;    /* 玻璃条背景模糊 */
  --lg-lens-blur: 10px;   /* 镜片背景模糊 */
}
~~~

半隐藏风格适用于内容优先、希望导航不长期占用注意力的桌面网页（官网、工具首页、内容社区、作品集）；不适用于触屏专用页面、结账/表单等每个操作都必须常显的场景，以及需要多级下拉菜单的导航。触屏场景只用本风格的常显版本（去掉 `auto-hide`，保留玻璃材质与 Dock）。

## 何时使用

- 用户想采用「半隐藏」风格、只露一线的顶部菜单、常显液态玻璃 Dock，或一整套液态玻璃 + 半隐藏的界面语言。
- 用户想给现有顶部菜单或底部栏加入液态玻璃、镜片跟随、弹簧回弹、速度拉伸压扁或顶部自动隐藏。
- 想快速落地一个可定制、可访问、适配触屏的顶部菜单或底部 Dock，而不引入构建工具。
- 不适用：需要多级下拉菜单、现成 React/Vue 组件 API、或复杂路由框架专属封装。遇到这些情况，可把本组件作为原生元素嵌入，或另写适配层；不要为凑需求重写物理引擎。

## 组件契约（硬规则）

1. **唯一运行时文件**：目标项目里的 `ui/liquid-glass-nav.js`。组件自带全部 CSS 与 JS，不依赖外部库、字体、图片或构建步骤。
2. **源码必须原样落地**：从文末「附录：完整源码」复制，用文件写入工具写入，不要手打、压缩、转译或删节。脚本是 IIFE，自动注册 `liquid-glass-nav` 与 `liquid-glass-dock`，并暴露 `window.LiquidGlassNav`。重复加载同一脚本是安全的。
3. **只识别直接子级 `<a>`**：链接文字、图标都放进 `<a>` 内部；不要用 `<li>`、`<button>` 或包裹容器替代直接子级链接。
4. **样式隔离**：材质、镜片和横向滚动都在 Shadow DOM 内。页面侧只通过 CSS 变量（或 `::part(bar)` / `::part(lens)`）定制；不要写全局 `.bar` / `.lens` 规则去覆盖。镜片几何由 JS 驱动，优先使用变量而不是覆写镜片的 left/width/transform。
5. **保持当前物理默认值**：`stiffness=0.008`、`friction=0.90`，弹簧按 1.4× 仿真时钟推进（`LiquidGlassNav.defaults.followSpeed=1.4`），跟随与回弹耗时约为提速前的 71%，同时保留原有的过冲比例、速度形变幅度与 60Hz 子步长。顶部默认高 60px、圆角 18px、磁吸半径 40px、跟随宽度 70px；底部默认高 66px、圆角 24px、磁吸半径 24px、跟随宽度 64px。除非用户明确要求调手感，否则只通过属性微调，不要改源码常量。
6. **顶部自动隐藏只对精细指针生效**：`auto-hide` 在 `(hover: hover) and (pointer: fine)` 时为默认收起、靠顶或键盘聚焦时展开；触屏/粗指针下保持常显，这是有意行为。

## 落地步骤

1. 在目标项目创建 `ui/liquid-glass-nav.js`，内容为附录源码。
2. 在页面中引入。放在 `</body>` 前或 `<head>` 中加 `defer` 均可；子目录页面用相对路径：
   ~~~html
   <script src="ui/liquid-glass-nav.js"></script>
   <!-- html/news.html 这类子目录用 ../ui/liquid-glass-nav.js -->
   ~~~
3. 加顶部菜单。当前页链接写 `aria-current="page"`；没有可用的 aria-current 时可用 `active="链接文字 / href / 0 起始序号"`：
   ~~~html
   <liquid-glass-nav auto-hide label="主导航" snap-radius="32">
     <a href="index.html" aria-current="page">首页</a>
     <a href="html/news.html">新闻</a>
     <a href="html/circle.html">圈子</a>
     <a href="html/data.html">资源</a>
     <a href="html/times.html">胶囊</a>
     <a href="html/user.html">用户</a>
   </liquid-glass-nav>
   ~~~
4. 可选底部 Dock。图标用 `<span class="lg-icon" aria-hidden="true">◈</span>` 这样的字形，或内联 SVG（把 `class="lg-icon"` 放在 `<svg>` 上）：
   ~~~html
   <liquid-glass-dock label="快捷导航" snap-radius="32">
     <a href="#home" aria-current="page"><span class="lg-icon" aria-hidden="true">◇</span><span>首页</span></a>
     <a href="#news"><span class="lg-icon" aria-hidden="true">◈</span><span>新闻</span></a>
     <a href="#circle"><span class="lg-icon" aria-hidden="true">◎</span><span>圈子</span></a>
     <a href="#data"><span class="lg-icon" aria-hidden="true">▤</span><span>资源</span></a>
     <a href="#user"><span class="lg-icon" aria-hidden="true">◉</span><span>用户</span></a>
   </liquid-glass-dock>
   ~~~
   同一页可以同时放顶部菜单和底部 Dock；两者各自维护选中项。Dock 的链接常用于本页 `,#` 锚点；组件在点击时更新选中项，默认只根据 `aria-current`、路径或第一个链接决定初值，读屏名称优先取 `aria-label`。
5. 用实际浏览器打开页面验收，至少确认：
   - 初始顶部只在屏幕上沿露出 10px 边缘；鼠标移到屏幕顶端时整条滑下，移开后滑回。打开顶栏可以用 `getState()` 和元素位置确认。
   - 半隐藏风格完整落地：空闲只露约 10px 玻璃边缘且质感可见；靠近、键盘聚焦、离开、触屏四种状态分别符合上面五条准则，展开的顶栏不遮住首屏标题。
  - hover 不同链接，镜片在链接中心间移动并最终回正；快速跨多个链接时 `scaleX > 1`（上限 1.5）、`scaleY < 1`（下限 0.85），停下后两者回到 1。
   - 默认跟随已提速 1.4×：指针从静止快速移到另一个链接时，跟随/回弹的整体耗时约为提速前的 71%，过冲幅度和形变上下限保持不变。
   - 点击链接后 normal anchor 跳转/滚动仍有效，且对应链接变成唯一 `aria-current="page"` 并派发一次 `liquid-glass-change`。
   - 仅用 Tab 聚焦被收起的顶栏链接时，顶栏展开且镜片跟随；焦点移出后收起。
   - 在浏览器模拟 `prefers-reduced-motion: reduce` 时，镜片立即到位且没有变形。
   - 约 390px 宽视口下页面没有横向溢出，顶栏和 Dock 在视口内，内容超出时仅在栏内横向滚动。
   - 控制台无运行时错误；`node --check ui/liquid-glass-nav.js` 通过。

## 配置速查

### 属性

| 属性 | 值 / 默认 | 说明 |
| --- | --- | --- |
| `placement` | `top`（默认）/ `bottom` | 只在 `<liquid-glass-nav>` 上选择形态。`<liquid-glass-dock>` 始终是底部形态。|
| `auto-hide` | 布尔，默认关 | 仅顶部 + 精细指针生效；加在 `<liquid-glass-nav>` 上。|
| `active` | 无 | 选中项的序号（0 开始）、`href`、可见文字或 `aria-label`。外部修改该属性会静默更新；组件内部点击不会回写该属性。|
| `label` | `主导航` / `快捷导航` | 内部 `<nav>` 的 `aria-label`。|
| `snap-radius` | 顶部 40，底部 24（px） | 指针到链接中心的距离 ≤ 此值时磁吸；`0` 表示不磁吸，镜片只跟随指针。|
| `follow-width` | 顶部 70，底部 64（px） | 未磁吸时跟随指针的镜片宽度。|
| `stiffness` | `0.008` | 弹簧刚度，合法范围 0.0005–0.5。越大越快。|
| `friction` | `0.90` | 摩擦/阻尼，合法范围 0 ≤ f < 1。越大停得越慢、滑行越久。|

补充：`<liquid-glass-nav placement="bottom">` 与 `<liquid-glass-dock>` 等价；底部形态会自动套用下面的 Dock 默认值。`active` 与属性同名：若外部需要持续控制选中项，请在每次状态变化时把新值写回属性；内部点击后的选中项通过 `activeIndex` 或事件读取。`stiffness` / `friction` 超出范围或非法时回退默认值。`LiquidGlassNav.defaults.followSpeed=1.4` 是弹簧仿真时钟的默认倍速（不是属性）：1.4 表示比原时钟快 1.4 倍，它只压缩时间、不改变刚度/阻尼比例和形变幅度。

### CSS 变量

设置位置：写在组件元素的行内 `style`、页面样式里的 `liquid-glass-nav { ... }`，或能被组件继承的 `:root`。组件不在 `:host` 上声明这些变量的默认值，因此 `:root` 的覆盖可以穿透继承。示例：

~~~css
:root {
  --lg-accent: #6d5dfc;
  --lg-radius: 20px;
  --lg-bar-bg: rgba(255, 255, 255, 0.30);
  --lg-lens-bg: rgba(255, 255, 255, 0.44);
}
liquid-glass-dock {
  --lg-height: 72px;
  --lg-offset-bottom: 16px;
  --lg-accent: #48d7ff;
}
~~~

**材质与颜色**

| 变量 | 默认（顶部 / 底部） | 用途 |
| --- | --- | --- |
| `--lg-accent` | `#0078ff` | hover / 焦点 / 当前项文字与焦点描边。|
| `--lg-text` | `#222` | 链接与宿主文字颜色。|
| `--lg-z` | `1000` | 固定定位层级。|
| `--lg-max-width` | `calc(100vw - 24px)` | 宿主最大宽度。|
| `--lg-bar-bg` | `rgba(255,255,255,.15)` / `rgba(255,255,255,.18)` | 玻璃条底色。|
| `--lg-bar-border` | `rgba(255,255,255,.18)` | 玻璃条描边。|
| `--lg-bar-blur` | `12px` | 玻璃条背景模糊。|
| `--lg-bar-saturation` | `180` | 玻璃条背景饱和度。|
| `--lg-bar-shadow` | 顶部 `0 2px 12px rgba(173,216,251,.18)`；底部见源码 | 玻璃条阴影。|
| `--lg-bar-shadow-hover` | 顶部 `0 4px 32px rgba(173,216,251,.5)`；底部见源码 | hover / 内部焦点时阴影。|
| `--lg-lens-bg` | `rgba(255,255,255,.25)` / `rgba(255,255,255,.34)` | 镜片底色。|
| `--lg-lens-border` | `rgba(255,255,255,.18)` / `rgba(255,255,255,.24)` | 镜片描边。|
| `--lg-lens-blur` | `10px` | 镜片背景模糊。|
| `--lg-lens-saturation` | `180` | 镜片背景饱和度。|
| `--lg-lens-shadow` | 顶部 `0 2px 16px rgba(31,38,135,.18)`；底部见源码 | 镜片阴影。|

**尺寸与间距**

| 变量 | 默认（顶部 / 底部） | 用途 |
| --- | --- | --- |
| `--lg-height` | `60px` / `66px` | 玻璃条高度。|
| `--lg-radius` | `18px` / `24px` | 玻璃条圆角。|
| `--lg-padding-x` | `32px` / `12px` | 玻璃条左右内边距。|
| `--lg-item-gap` | `16px` / `4px` | 链接间距。|
| `--lg-item-radius` | `14px` / `18px` | 链接圆角。|
| `--lg-font-size` | `1.2rem` / `13px` | 链接字号。|
| `--lg-font-weight` | `500` / `600` | 链接字重。|
| `--lg-min-width` | `320px` / `0px` | 玻璃条最小宽度。|
| `--lg-lens-height` | `40px` / `52px` | 镜片高度。|
| `--lg-lens-min-width` | `70px` / `44px` | 磁吸到链接时镜片的最小宽度（链接更宽时取链接宽度）。|
| `--lg-follow-width` | `70px` / `64px` | 自由跟随时镜片宽度；`follow-width` 属性可覆盖。|
| `--lg-peek` | `10px` | 顶部自动收起时在屏幕上沿露出的高度。|
| `--lg-offset-bottom` | `24px` | 底部离视口底部的距离（另加 `safe-area-inset-bottom`）。|

**可访问性与降级**：组件自动处理 `prefers-reduced-motion`（立即到位、不形变、关闭过渡）、`prefers-contrast: more`（更高对比度底色）以及不支持 `backdrop-filter` 的浏览器（更实的浅色底）。触屏或粗指针下自动隐藏被禁用。

## JS API 与事件

~~~js
const nav = document.querySelector('liquid-glass-nav');

// target 可以是序号（0 开始）、href、可见文字/aria-label 或 <a> 元素
nav.setActive('新闻');
nav.setActive(2, { silent: true, animate: false });
// setActive 返回是否解析到链接；silent 只抑制事件，animate:false 直接到位，immediate:true 也立即到位

nav.refresh();      // 字体加载/容器尺寸/外部布局变化后重新测量并立即归位（返回 this）
nav.activeIndex;    // 当前选中项序号

nav.addEventListener('liquid-glass-change', (event) => {
  const { index, link, href, label } = event.detail;
  console.log(index, href, label, link);
});
~~~

- 只有选中项发生变化时才派发 `liquid-glass-change`；事件 `bubbles` 且 `composed`，可以从 `document` 上统一监听。点击已经是当前项的链接不会派发；`silent: true` 的 `setActive` 也不会派发。
- 修饰键点击（Ctrl/Cmd/Shift/Alt）、非主键、`target`、`download` 链接以及已被其他监听器 `preventDefault()` 的点击不改变选中项。
- **SPA 路由**：在链接自身的 click 监听器里 `preventDefault()` 后，调用 `nav.setActive(link)`（因为组件会忽略已 preventDefault 的点击）。可以在 `liquid-glass-change` 里执行路由切换，但不要依赖它来取消默认跳转。
- **动态项**：直接增删 `<a>` 子元素后，slotchange 会自动重新同步与测量；如布局还有异步变化，再调用 `refresh()`。
- 测试/调试用 `nav.getState()`：返回 `placement、activeIndex、hoverIndex、settled、reducedMotion、stiffness、friction、followSpeed、x、y、width、vx、vy、vw、scaleX、scaleY`。`x`、`y`、`width` 是相对玻璃条内容区的像素目标/当前值，`scaleX`、`scaleY` 是当前形变。
- 高级：`LiquidGlassNav.version`、`LiquidGlassNav.defaults`、`LiquidGlassNav.createLensSpring({ stiffness, friction })`；`LiquidGlassNav.define('my-glass-bar', { placement: 'bottom' })` 可注册同一组件的自定义标签（标签名必须含连字符，已注册同名标签时返回 false）。

## 调色与手感

- **调色**：优先改 `--lg-accent`、`--lg-bar-bg`、`--lg-bar-border`、`--lg-lens-bg`、`--lg-bar-shadow-hover`。在浅色/彩色背景上，玻璃需要背景光斑或渐变承托才能显现；给页面主体加柔和的彩色光斑或渐变，避免把导航放到纯白死背景上后抱怨“看不清玻璃”。不要为了显色把背景模糊调得很大；默认 12px/10px 已足够。
- **手感**：跟随/回弹时钟默认已是 1.4×（`LiquidGlassNav.defaults.followSpeed`）；先用 `stiffness` 调相对速度与弹性，再用 `friction` 调拖尾与过冲幅度，先保持默认值，只做小幅调整。增大 `snap-radius` 会让磁吸范围更大，设为 `0` 可切到纯指针跟随。调整后确认镜片最终仍回正、宽度仍匹配链接，并用 `getState()` 验证。
- **尺寸**：底部 Dock 链接自带最小宽度 64px、最小高度 52px 与上下排列（图标在上、文字在下），改高宽时同步检查窄屏是否溢出。顶部栏在链接过多/屏幕过窄时会在栏内横向滚动；不要用 `overflow:hidden` 在页面级裁掉它。想让顶部菜单在 390px 宽度一次显示全部项，可在页面的窄屏媒体查询里给组件设置紧凑变量：`--lg-height:54px; --lg-min-width:0px; --lg-padding-x:10px; --lg-item-gap:2px; --lg-font-size:14px; --lg-lens-height:38px`（这组值适合 2–4 个汉字的 5 个链接，其他内容按需微调并在窄屏实测）。
- **图标**：`<span class="lg-icon">` 或内联 SVG 加 `class="lg-icon"`；Dock 中自动变成 22×22 的图标位。纯图标链接请加 `aria-label`，但 `aria-current` 仍由组件维护。
- **不要叠加旧实现**：如果目标项目里已有旧的 header 脚本（例如原模板的 `js/header.js`、`css/header.css`），迁移时移除它们和旧头部标记，只保留本组件与卡片板的 `.glass` 样式；两套玻璃同时运行会出现重复镜片。

## 常见故障排查

| 现象 | 检查 |
| --- | --- |
| 顶部导航完全看不到 | 是否加了 `auto-hide`（它默认只露 10px 边缘，不是整条常显）；鼠标到屏幕顶端或 Tab 聚焦查看。触屏媒体查询下应常显。|
| 链接不触发镜片 / 不选中 | 链接是否是组件的直接 `<a>` 子元素；点击是否已被其他监听器 preventDefault 而未调用 `setActive`；检查 `href` 与 `aria-current`。|
| 当前项高亮错了 | 去掉其他链接残留的 `aria-current` / `.lg-active`；多页站点显式写 `aria-current="page"`；Dock 的纯 # 锚点默认取第一个链接，需要时用 `active` 或 `setActive` 指定。|
| 窄屏横向滚动条出现在整页 | 确认宿主 `max-width` 生效（默认 `calc(100vw - 24px)`），不要把玻璃条放到带固定宽度的旧容器里；不要在组件外强行设 `width:100vw`。|
| 改了 CSS 变量没生效 | 变量名拼写（`--lg-` 前缀）；把覆盖写在组件自身、其祖先或 `:root`；外部普通选择器不能穿透 Shadow DOM，但变量会继承。|
| 低端/无 backdrop-filter 浏览器发白 | 这是降级底色，正常；可显式设置 `--lg-bar-bg` 让降级更符合品牌。|

## 附录：完整源码（`ui/liquid-glass-nav.js`）

将下面代码原样写入目标文件：

~~~javascript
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
~~~
