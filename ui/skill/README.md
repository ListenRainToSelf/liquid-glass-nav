# 液态玻璃导航 · Skill 包

这个目录是「半隐藏液态玻璃导航风格」在 Skill Hub 中的源文件与可迁移备份；`SKILL.md` 同时包含半隐藏风格准则、整包落地清单与零依赖组件源码。

- Skill ID：`liquid-glass-nav`
- 标题：半隐藏液态玻璃导航风格
- Skill Hub 版本：`1.0.7`（组件源码 v1.0.0）
- 状态：已安装；`mode: auto`，`scope: global`，标签：UI 组件 / Web Component / 液态玻璃 / 前端 / 动效
- 市场：`market_list` 中可见，`installed: true`，`installedVersion: 1.0.7`

## 文件

| 文件 | 用途 |
| --- | --- |
| `SKILL.md` | 实际发布内容。中文使用说明 + 文末内嵌完整 `ui/liquid-glass-nav.js` 源码，因此自包含、可跨项目使用。|
| `SKILL.template.md` | 说明文档模板；`{{COMPONENT_SOURCE}}` 是源码占位符。|
| `build-skill.mjs` | 生成器：读取组件和模板，写出 `SKILL.md` 与 `market-entry.json`，打印源码/提示词 SHA-256。|
| `market-entry.json` | Skill 市场条目数据；`data.prompt` 与 `SKILL.md` 正文一致。|
| `liquid-glass-nav-1.0.7.zcode.zip` | 通过 Skill Hub `export_zcode` 生成的 ZCode 兼容备份包（manifest、README、完整 `SKILL.md`）。|

## 怎么用

- 在 Skill Hub 左侧「Skill 市场」中找到「液态玻璃导航组件」，点击安装/使用（当前已经安装）。
- 输入 `/liquid-glass-nav` 显式调用；或在要求给网页添加液态玻璃导航 / Dock 时由 agent 自动发现并加载。
- 加载后，agent 按说明把 `SKILL.md` 文末的源码写入目标项目的 `ui/liquid-glass-nav.js`，再用 `<liquid-glass-nav>` / `<liquid-glass-dock>` 接入并验收。

## 修改与再发布

1. 修改 `ui/liquid-glass-nav.js` 或 `SKILL.template.md`；如有新行为，同步更新模板中的验收清单/变量表。
2. 修改 `build-skill.mjs` 里的 `meta.version`（以及源码头部的组件版本，若组件也有变更）。
3. 运行 `node ui/skill/build-skill.mjs`。
4. 通过 `skill_hub_manage` 的 `update` 把新的正文与版本写入 `liquid-glass-nav`，再从 `market-entry.json` 同步市场条目。

当前本机 Skill 存储：`C:\Users\Administrator\.dsh\skill-hub\state.json`。
当前本机市场条目文件：`F:\DSH工作区\插件制作\skill-hub\lib\imported-market-liquid-glass.js`，由 `lib\imported-market.js` 合并到目录中；升级/重装 Skill Hub 插件可能覆盖这项本地登记，届时按 `market-entry.json` 重新登记即可，Skill 本身的提示词仍保存在 Skill Hub 存储中。
