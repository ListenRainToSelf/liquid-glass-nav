# 半隐藏液态玻璃导航 · Liquid Glass Nav

一套以 **「半隐藏（Half-Hidden）」** 为设计理念的液态玻璃界面风格，以及落地这套风格的零依赖原生 Web Component。

顶部菜单空闲时只露出 10px 玻璃边缘，靠近屏幕顶端或键盘聚焦时整条滑出，离开后自动收回；底部 Dock 常显，作为页面稳定的导航锚点。两者共用一颗液态镜片：磁吸、跟随、拉伸、压扁、回弹。

## 风格准则

1. **留一线，不消失**：静止时只露约 10px 的玻璃边缘作为邀请（`--lg-peek: 10px`），不要整条藏掉。
2. **靠意图出现**：指针靠近顶端、键盘聚焦时展开，离开后收回；不需要点击看不见的入口。
3. **半隐时克制，全显时好用**：收起态只露一线，展开后命中区域完整、选中态清楚。
4. **触屏与粗指针不半隐**：`auto-hide` 仅在精细指针设备生效，触屏下顶栏常显，并可用常显 Dock 托底。
5. **动效是材质的一部分**：玻璃模糊、渐变高光、磁吸镜片与弹簧形变；默认跟随按 **1.4× 仿真时钟**推进，整体快约 40%，并支持 `prefers-reduced-motion`。

完整风格说明、设计变量、组件契约与验收清单见 [Skill 指南](ui/skill/SKILL.md)。

## 本地预览

直接打开 [ui/demo.html](ui/demo.html)，或在项目根目录启动静态服务器：

```powershell
python -m http.server 8765 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8765/ui/demo.html
```

演示页包含顶部半隐藏菜单、底部 Dock、LIVE TUNING 实时调参（弹簧刚度 / 阻尼摩擦 / 磁吸半径）和复制即用的接入代码。

## 快速接入

```html
<script src="ui/liquid-glass-nav.js"></script>

<!-- 半隐藏顶栏：空闲只露 10px，靠近顶端或键盘聚焦时展开 -->
<liquid-glass-nav auto-hide label="主导航" snap-radius="32">
  <a href="index.html" aria-current="page">首页</a>
  <a href="news.html">新闻</a>
  <a href="about.html">关于</a>
</liquid-glass-nav>

<!-- 常显 Dock：图标在上、文字在下 -->
<liquid-glass-dock label="快捷导航">
  <a href="#home" aria-current="page"><span class="lg-icon" aria-hidden="true">⌂</span><span>首页</span></a>
  <a href="#news"><span class="lg-icon" aria-hidden="true">◈</span><span>新闻</span></a>
</liquid-glass-dock>
```

组件是单文件 IIFE，自动注册 `<liquid-glass-nav>` 和 `<liquid-glass-dock>`；支持 `active`、`auto-hide`、`snap-radius`、`follow-width`、`stiffness`、`friction`、`setActive()`、`refresh()`、`getState()` 与 `liquid-glass-change` 事件。

## 项目结构

```text
├─ index.html / html/          # 站点页面，已接入新导航
├─ css/                        # 站点原有样式
├─ ui/
│  ├─ liquid-glass-nav.js      # 零依赖 Web Component（v1.0.1）
│  └─ demo.html                # 功能演示、调参面板与接入代码
└─ ui/skill/
   ├─ SKILL.md                 # 完整 Skill：半隐藏风格准则 + 组件源码
   ├─ SKILL.template.md        # 文档模板
   ├─ build-skill.mjs          # 从组件源码生成 Skill 与市场条目
   ├─ market-entry.json        # Skill 市场元数据
   ├─ README.md                # Skill 包说明
   └─ liquid-glass-nav-1.0.7.zcode.zip  # ZCode 兼容备份包
```

## Skill 包

- Skill Hub ID：`liquid-glass-nav`（标题：**半隐藏液态玻璃导航风格**，版本 `1.0.7`）
- 调用：输入 `/liquid-glass-nav`，或在需要“半隐藏导航 / 液态玻璃 Dock / 这套风格”时自动加载。
- 包内附完整组件源码、半隐藏五条准则与三层组成、CSS 变量表、属性/API 事件、落地步骤与验收清单；导出包可跨机器迁移。
- 修改源码或模板后执行 `node ui/skill/build-skill.mjs` 重新生成 `SKILL.md` 和 `market-entry.json`。

## 已验证

- 桌面无头 Edge 全量回归：**206/206** 通过（演示页 + 6 个站点页面，1440×1000）。
- 390×844 粗指针移动端：**30/30** 通过（顶栏常显、五项完整可见、Dock 24px 底边距、无整页横向溢出）。
- 跟随速度 A/B 实测：到达 90% 位移 **433.3ms → 300.0ms**（快 **1.444×**），完全收敛 **2483.2ms → 1766.6ms**（快 **1.406×**），过冲 11.09% 与形变上下限保持。

## 核心参数

| 参数 | 默认 | 说明 |
| --- | --- | --- |
| `auto-hide` | 关（演示页开启） | 仅顶部 + 精细指针生效；触屏下自动常显 |
| `--lg-peek` | `10px` | 半隐藏时露出的玻璃边缘 |
| `stiffness` / `friction` | `0.008` / `0.90` | 弹簧刚度 / 阻尼；越大越硬，越大拖得越久 |
| `LiquidGlassNav.defaults.followSpeed` | `1.4` | 弹簧仿真时钟倍速（只压时间，不改形变比例） |
| `snap-radius` | 顶部 40 / 底部 24 | 指针到链接中心的磁吸范围，`0` 为纯跟随 |

更多细节请直接阅读 [ui/skill/SKILL.md](ui/skill/SKILL.md)。