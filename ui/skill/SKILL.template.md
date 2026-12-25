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
{{COMPONENT_SOURCE}}
~~~
