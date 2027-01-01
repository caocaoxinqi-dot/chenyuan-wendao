# 06 · 玩法总览与机缘说明（交接文档）

## 1. 基线与工作目录

- 负责智能体：06 号（玩法总览与机缘说明）
- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 基线提交：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，已从 GitHub `git fetch origin <sha>` 取回）
- 分支：`ux/06-directory`
- 独立工作目录：`C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory`
- 版本文件保持：`version.js` 仍为 `10.0.0` / `chenyuan-v100-10.0.0`
- 提交状态：未提交、未推送、未上线；变更留在工作树，补丁另行生成
- 说明：为运行测试在独立工作目录执行过 `node tools/build.mjs` 生成临时 `index.html`，交付前已恢复为基线文件，不进入补丁。

## 2. 改动文件清单

| 类型 | 仓库相对路径 | 绝对路径 | 用途 |
| --- | --- | --- | --- |
| 新增 | `src/v10_ux_directory.js` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\src\v10_ux_directory.js` | 提供 `CYUX.directory.overview(s,h)` 与 `CYUX.directory.links(s,h)`，实现玩法总览、入口发现、机缘说明与确认区 |
| 新增 | `src/styles/ux-directory.css` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\src\styles\ux-directory.css` | 目录、入口卡、机缘卡、确认区、记录列表独立样式（待 08 登记） |
| 修改 | `src/v8_ui.js` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\src\v8_ui.js` | 仅在 `window.V8UI` 导出 `pageEntries`，让 V8 入口可按真实发现条件构造 |
| 修改 | `src/v10_wire.js` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\src\v10_wire.js` | 仅调整 `entryList`：优先使用 `V8UI.pageEntries(s)`，保留 `#v8EntryStrip` DOM 回退；V8/V9 入口描述改为短句，不再输出“旧版已发现玩法” |
| 新增 | `tests/ux-06-directory.test.mjs` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\tests\ux-06-directory.test.mjs` | 06 独立验证测试（86 项断言） |
| 新增 | `docs/ux/06-directory.md` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\docs\ux\06-directory.md` | 本交接文档 |
| 新增（Git 忽略） | `reports/ux/06-directory/` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\reports\ux\06-directory\` | 日志、截图、截图脚本、补丁与证据包 |
| 删除 | 无 | — | — |

未修改：`src/v10_ui.js`（由 01 接线）、`src/styles/manifest.json`（由 08 登记 CSS）、`index.html`（已恢复基线）、`version.js`、50 条联动的门槛/收益/周期/去重逻辑。

## 3. 实现说明

### 3.1 `CYUX.directory.overview(s, h)`

- 返回 `h.panelWrap('overview', 副标题, 内容)`；所有动态内容通过 `h.esc` 转义。
- 首句：“诸天，就是玩法总览：这里收录你已经解锁的玩法，按最近使用、当前能做、全部已发现整理。”
- 结构：
  1. **最近使用**：读取 `s.v10Core.ui.recent`，只保留仍在 `V10Wire.entries(s)` 中的入口或受支持面板（`ledger/saves/codex/appearance/diagnostics/timeline/achievements/batch/links`），按稳定 ID 去重，失效/锁定/未知面板直接过滤；无记录时给出“先打开某项已解锁玩法”或“前往命途”的真实按钮。
  2. **当前能做**：使用 `V10Wire.availableLinks(s)`，按 `from`（对应玩法）分组，机缘排在玩法标题之后；每条先显示消耗、获得、条件、周期与规则说明，确认按钮折叠在 `<details>` 内。达到 12 条时明确写“单次最多列出 12 条……不是全部可促成数量”，不把截断当全量。
  3. **全部已发现**：使用 `V10Wire.entries(s)` 的真实可见入口，按 `命途/修行/人间/百艺/天下/诸天/其他` 分组，按稳定 `id` 去重；每个入口保留 `data-v10ui="entry"` 与 `data-id`，短句如“天命 · 查看本月任务”“逆天改命 · 查看人生剧本”“图鉴 · 查看已见图鉴”。
  4. **常用功能**：保留账本、存档、百科、外观、诊断、时间轴（另含成就图鉴、批量推进），全部为 `data-v10ui="openPanel"` + `data-panel`。
- 死亡态：不渲染入口与促成按钮，显示“此生已落幕”，给出时间轴/存档路径。
- 无数据态：给出 `data-v10ui="gotoMingtu"` / `data-v10ui="openPanel" data-panel="links"` 等实际可做的一步。

### 3.2 `CYUX.directory.links(s, h)`

- 返回 `h.panelWrap('links', 副标题, 内容)`。
- 保留 `V10Wire.links` 全部 50 条规则，按 `from`（对应玩法）分组；每条显示消耗、获得、条件、周期、原规则说明。
- 状态判断只读：
  - 在 `availableLinks` 前 12 条内 → “此刻可促成”；
  - `linkRuns` 已有当前周期键（`id:month`，`once` 规则为 `id`）→ “本月已触发 · 下月可再促成” / “已触发 · 仅一次”，不再给按钮；
  - 其余 → “查看条件”，绝不写“条件不足”。
- 列表外规则仍展示完整代价与条件，并允许展开确认后由现有 `V10Wire.runLink` 再校验（条件不满足时不扣资源；条件满足时可正常结算，不受 12 条截断限制）。
- 保留 `linkLogs` 近期记录：最近 10 条直接展示，更早记录折叠保留，全部不丢。
- 死亡态保留规则与记录回看，但不渲染任何 `linkRun` 按钮。

### 3.3 确认与结算

- 所有 `data-v10ui="linkRun"` 按钮都放在 `<details class="cyux-confirm">` 内，按钮本身保留 `data-v10ui="linkRun"` 与 `data-id`；卡片正文已先展示消耗/获得/条件/周期，展开确认区再次列出代价与提示。
- 不调用 `V10Wire.runLink`、不传任何强制参数、不新增事件监听；点击确认由现有 `src/v10_ui.js` 的 `[data-v10ui]` 事件委托调用 `doLinkRun(id)` → `V10Wire.runLink(s, id)`，复用现有门槛、去重、提示、存档与面板刷新。
- 打开/渲染面板不调用 `apply`、不写 `linkRuns/linkLogs`、不扣资源；同一规则连续确认两次只结算一次（现有去重键拦截第二次）。

### 3.4 入口发现

- `src/v8_ui.js` 仅导出 `pageEntries`；`V8UI.pageEntries(s)` 继续按原有真实发现条件（目标板、构筑、人物网、图鉴、轮回账）构造 `[key, label]`。
- `src/v10_wire.js` 的 `entryList` 优先读取 `V8UI.pageEntries(s)`，不再依赖 `#v8EntryStrip` 是否存在；当 `V8UI.pageEntries` 不可用时保留原 DOM 反查回退。V9 继续走 `V9UI.entryRows(s)`，V10 继续走真实注册模块。
- 未删除、未改动 `#v8EntryStrip` 与 `#v9EntryStrip`；切换页签后 V8 入口仍可由 `V10Wire.entries(s)` 发现。
- V8/V9 入口描述改为短句（如“天命 · 查看本月任务”），V10 入口保留模块自身真实描述；目录层再按稳定 ID 映射展示短句。

### 3.5 约束遵守

- 原生 JS、IIFE、`window.CYUX = window.CYUX || {}` 扩展 `window.CYUX.directory`（`Object.assign` 不覆盖已有属性）。
- 调用时读取 `window.V10Wire` 等依赖；无 DOM 监听、无全局定时器、无 `Math.random`/`Date.now`、无 `NaN`/`Infinity` 字面量、无空 `catch`。
- 不新增假数据；入口、可促成列表、规则、记录全部来自现有状态与真实模块。
- 未改动经济规则、未绕开解锁、未改 0 岁自由开局、三主题、旧档与离线能力。

## 4. 待联调项

1. **01 号接线（`src/v10_ui.js`）**：在 `overviewPanel(s)` / `linksPanel(s)` 中调用 `CYUX.directory.overview(s, { panelWrap, esc })` / `CYUX.directory.links(s, { panelWrap, esc })`，替换现有旧实现；旧 `overviewPanel` 中的“N 个真实入口”文案会随接线移除。`tools/build.mjs` 已自动把 `src/v10_ux_directory.js` 排在 `v10_wire.js`、`v10_ui.js` 之前加载，无需改构建顺序。
2. **08 号登记样式**：把 `src/styles/ux-directory.css` 加入 `src/styles/manifest.json`（建议 id：`uxDirectoryStyles`，避免与现有 `v10Styles` 冲突）；当前构建尚未包含该 CSS，截图与布局验证是通过 `reports/ux/06-directory/capture-ux06.mjs` 手动注入 CSS 完成的。
3. **整合后复验**：01/08 合并后需重跑 `node tools/build.mjs`、`node tests/ux-06-directory.test.mjs`，并补一次真正从 `V10UI.showPanel('overview'/'links')` 打开整页面的联调测试与截图。
4. **规则元数据维护**：`src/v10_ux_directory.js` 的 `LINK_FACTS` 与当前 50 条规则逐条对应，仅用于展示；若后续版本调整联动规则，需同步更新该说明表（本次未改任何规则数值）。

## 5. 独立验证与整合验证边界

- **已完成（独立验证）**：
  - 直接调用真实模块 `V10Wire.entries`、`V10Wire.availableLinks`、`V10Wire.runLink`、`V8UI.pageEntries`、`V9UI.entryRows`、`V10Core` 与各业务模块。
  - 通过临时夹具 `window.openModal(CYUX.directory.overview/links(...))` 把面板 HTML 放入真实弹窗，复用现有 `src/v10_ui.js` 的 `[data-v10ui]` 点击委托与 `V10Wire` 校验/反馈，验证入口打开、关闭返回、确认结算、去重。
  - 截图为临时夹具注入 CSS 后的独立预览，不是 01 接线后的整页面板截图。
- **未完成（整合验证）**：`src/v10_ui.js` 尚未接线、CSS 尚未进入 manifest，因此未声称已通过整页 `V10UI.showPanel` 集成测试；此项列为待联调项。
- **未运行范围**：未运行与本职责无关的其余业务单测（战斗、商路、宗门、人物等独立测试文件）；已运行上表列出的 06 测试与相关回归，全部通过。

## 6. 可复现步骤

```powershell
cd "C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory"

# 1) 生成临时构建产物（index.html 不入补丁）
node tools/build.mjs

# 2) 运行 06 独立测试（86 项）
node tests/ux-06-directory.test.mjs

# 3) 运行相关回归（可选，按需）
node tests/v10-stage8.test.mjs
node tests/v80-ui.test.mjs
node tests/v10-acceptance.test.mjs
node tests/v9-acceptance.test.mjs

# 4) 生成独立截图（CSS 通过 page.addStyleTag 注入，模拟 08 登记后的样式）
node reports/ux/06-directory/capture-ux06.mjs

# 5) 恢复临时构建产物（测试完成后）
git show HEAD:index.html > index.html
```

说明：`tests/ux-06-directory.test.mjs` 与截图脚本依赖 `index.html` 已由 `node tools/build.mjs` 重新生成；测试脚本使用 `tests/v60-helpers.mjs` 的 Playwright 与 `tools/test-server.mjs`，需要本机 Chrome（`C:/Program Files/Google/Chrome/Application/chrome.exe`）。

## 7. 实际测试命令与结果

| 命令 | 结果 | 日志 |
| --- | --- | --- |
| `node tools/build.mjs` | 成功：`Built index.html: 2347612 bytes (2.24 MB), 2 inline scripts verified, delta -12.9% smaller, core pruned 171/323` | — |
| `node tests/ux-06-directory.test.mjs` | **86 passed, 0 failed** | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\reports\ux\06-directory\test.log` |
| `node tests/v10-stage8.test.mjs` | 16 passed, 0 failed（V10 源码无 NaN/Infinity、无 Math.random/Date.now、空 catch 未新增，死亡门禁正常） | `...\reports\ux\06-directory\regression-v10-stage8.log` |
| `node tests/v80-ui.test.mjs` | 25 passed, 0 failed（V8 入口条与面板回归） | `...\reports\ux\06-directory\regression-v80-ui.log` |
| `node tests/v10-acceptance.test.mjs` | 102 passed, 0 failed（含 50 条联动、旧档迁移、三主题、PWA 离线） | `...\reports\ux\06-directory\regression-v10-acceptance.log` |
| `node tests/v9-acceptance.test.mjs` | 70 passed, 0 failed（V9 入口与旧测试回归） | `...\reports\ux\06-directory\regression-v9-acceptance.log` |
| `node reports/ux/06-directory/capture-ux06.mjs` | 成功：0 pageerror；390×844 下总览/机缘无横向溢出；入口卡/最近芯片/确认 summary/确认按钮高度均 ≥44px（`entryHeights` 44/77、`summaryHeight` 44、`visibleBtnHeight` 44） | `...\reports\ux\06-directory\capture.log` |

06 测试覆盖场景：新档、丰富旧档、不同页签（bag/cult/renjian）、无机缘、超过 12 条、失效最近项、死亡态、XSS 转义、V8/V9/V10 各一个入口打开/关闭/返回、同条规则双击只结算一次、打开面板不消费资源。

## 8. 截图与证据文件

目录：`C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\reports\ux\06-directory\`

- `overview-new.png`：新档玩法总览（0 岁）
- `overview-rich-top.png`：丰富旧档总览顶部（最近使用、当前能做）
- `overview-rich-all.png`：丰富旧档全部已发现入口
- `links-rich-top.png`：机缘说明顶部（当前可促成、最近促成）
- `links-rich-confirm.png`：秘境令换拍卖情报的消耗/获得/条件/周期与展开确认区
- `links-dead.png`：死亡态机缘说明
- `overview-dead.png`：死亡态玩法总览
- `overview-star.png` / `overview-crimson.png`：玄夜星河 / 魔道赤月主题
- `test.log`、`regression-*.log`、`capture.log`：测试与截图日志
- `capture-ux06.mjs`：截图/布局复现脚本（Git 忽略，随证据包交付）
- `ux-06-directory.patch`：仅含 06 职责文件的可应用补丁（Git 忽略目录中的交付副本）
- `ux-06-directory-evidence.zip`：证据包（补丁、文档、日志、截图）

## 9. 补丁与证据包

- 可应用补丁：`C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\reports\ux\06-directory\ux-06-directory.patch`
- 证据包：`C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory\reports\ux\06-directory\ux-06-directory-evidence.zip`
- 应用方式：在基线 `71ccb273d2712c53c5d9f69d67a494932a82aca0` 的工作树执行 `git apply <补丁路径>`。
