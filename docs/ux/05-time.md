# UX 05 · 吐纳、闭关与时间风险（交接与复现）

> 归属：05 号智能体<br>
> 基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，`version.js` 为 `10.0.0` / `chenyuan-v100-10.0.0`）<br>
> 独立工作目录：`C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time`<br>
> 分支：`ux/05-time`（从基线新建的独立 git worktree；原工作目录的 V9 检出未改动）

## 1. 本次交付文件

| 类型 | 仓库相对路径 | 绝对路径 | 用途 |
| --- | --- | --- | --- |
| 新增源码 | `src/v10_ux_time.js` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time\src\v10_ux_time.js` | `window.CYUX.time` 纯渲染模块：`cost(s)`、`batch(s,h)`、`result(s,r,h)` |
| 新增样式 | `src/styles/ux-time.css` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time\src\styles\ux-time.css` | 闭关/结果面板样式，复用 `--v10-*` 三主题变量，等待 08 登记 |
| 新增测试 | `tests/ux-05-time.test.mjs` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time\tests\ux-05-time.test.mjs` | 独立单元测试 + 临时夹具构建 + 浏览器真实时钟验证 |
| 新增文档 | `docs/ux/05-time.md` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time\docs\ux\05-time.md` | 本交接/复现文档 |
| 证据目录 | `reports/ux/05-time/`（被 `.gitignore` 忽略） | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time\reports\ux\05-time\` | 测试日志、JSON 报告、截图、补丁与证据包 |

未修改 `src/v10_ui.js`、`src/styles/manifest.json`、`index.html`、`version.js`、`sw.js`、`tools/build.mjs`。未推送、未发布。

## 2. 模块接口（供 01 接线）

`src/v10_ux_time.js` 为 IIFE，只执行 `window.CYUX = window.CYUX || {}; window.CYUX.time = Object.assign(window.CYUX.time || {}, {...})`，不覆盖其他模块；不绑定事件、不建定时器、不使用 `Math.random` / `Date.now`，不调用任何扣时或世界时钟函数，渲染也不修改状态。依赖全部在调用时从 `window` 读取。

### 2.1 `CYUX.time.cost(s)`

返回吐纳副标题纯文本：

- 读取真实 `window.V34Systems.CULT_MODES`（`gentle` 温养周天 `0.5`、`surge` 冲脉冲关 `1`、`insight` 坐忘悟道 `1.5` 个月）与 `window.V34Systems.woundSummary(s).meridianMonthsMul`。
- 当前模式取 `s.v34.mode`，未知模式按真实结算回退 `gentle`。
- 精度与 `v34_systems.js` 的 `cultivateStep` 结算一致：`+(m.months * ws.meridianMonthsMul).toFixed(3)`，文案为 `String(actualMonths)`。
- 示例：
  - `温养周天 · 每次吐纳消耗 0.5 个月`
  - `冲脉冲关 · 每次吐纳消耗 1.1 个月（经脉道伤 ×1.1）`
  - `坐忘悟道 · 每次吐纳消耗 1.8 个月（经脉道伤 ×1.2）`
- 缺少状态、缺少 `CULT_MODES`、缺少或异常 `woundSummary`、倍率非法时，统一返回 `消耗时间，增加灵气`。
- 不试运行 `cultivateStep` / `spendMonths` / `closedRetreat`，也不修改状态。

建议 01 的接线位置（`src/v10_ui.js`，当前基线行号）：

- `doCultivate()`（约 1328 行）或吐纳按钮所在 `deckHtml` / `nowbarHtml` / `overviewPanel`：把 `CYUX.time.cost(s)` 作为吐纳按钮副标题或提示文本展示。返回值是纯文本，插入 HTML 时请用现有 `esc()` 转义；若仅作 `title` / `aria-description` 也请转义属性值。示例：

```js
const timeSub = window.CYUX && window.CYUX.time && typeof window.CYUX.time.cost === 'function'
  ? window.CYUX.time.cost(s)
  : '';
// 例：toastSafe('吐纳 · ' + timeSub) 或按钮旁 <span class="v10-action-sub">' + esc(timeSub) + '</span>
```

### 2.2 `CYUX.time.batch(s, h)` 与 `CYUX.time.result(s, r, h)`

`h` 由 `src/v10_ui.js` 闭包内现有辅助函数组装：

```js
function uxTimeH(){
  return {
    esc: esc,
    fmtNum: fmtNum,
    qiMax: qiMaxSafe,
    remainYears: remainYears,
    realmName: realmName,
    panelWrap: panelWrap
  };
}
```

建议 01 在 `src/v10_ui.js` 做如下最小替换（保留旧实现作回退）：

```js
// 把原 function batchPanel(s){...} 改名为 function batchPanelLegacy(s){...}
function batchPanel(s){
  return (window.CYUX && window.CYUX.time && typeof window.CYUX.time.batch === 'function')
    ? window.CYUX.time.batch(s, uxTimeH())
    : batchPanelLegacy(s);
}

// 把原 function batchResultPanel(s, r){...} 改名为 function batchResultPanelLegacy(s, r){...}
function batchResultPanel(s, r){
  return (window.CYUX && window.CYUX.time && typeof window.CYUX.time.result === 'function')
    ? window.CYUX.time.result(s, r, uxTimeH())
    : batchResultPanelLegacy(s, r);
}
```

当前基线对应位置：`batchPanel` 约 843 行、`batchResultPanel` 约 858 行、`panelWrap` 约 755 行、`esc` 约 60 行、`fmtNum` 约 66 行、`qiMaxSafe` 约 97 行、`remainYears` 约 106 行、`realmName` 约 80 行。`panelHtml` 的 `'batch'` / `'batchResult'` 分支无需改动。

#### 闭关面板（`batch`）

- 通过 `h.panelWrap('batch', 副标题, 内容)` 返回。
- 开头固定说明：`闭关会让时间过去。想接着看故事，请回命途选一条路。`，并附「返回命途 · 继续剧情」`data-v10ui="gotoMingtu"` 入口。
- 显示当前年龄、余寿、当前境界、当前灵气、自动暂停状态（读取 `s.v10Core.settings.autoPause !== false`，与 `runBatch` 的 `C.ensure(s).settings.autoPause !== false` 同源；渲染时不做 `ensure` 写入）。自动暂停按钮复用现有 `data-v10ui="toggle" data-key="autoPause"`，由 `v10_ui.js` 既有 `setToggle` / `afterSettingChange` 处理并刷新 `batch` 面板，不新增监听。
- 打开、展开/预选、取消都不调用任何推进函数；所有选项为原生 `<details>`，`<summary>` 不带 `data-v10ui` / `data-mode`。
- 首屏推荐先展示 `1 个月`、`1 年`；`3 年`、`10 年`、`至灵气圆满`、`至突破` 收纳在 `details.ux-time-more` 中。
- 只有最终确认按钮带 `data-v10ui="batchRun"` 与 `data-mode`，六个模式完整保留：`1`、`12`、`36`、`120`、`full`、`break`。每个按钮都在对应 `<details class="ux-time-opt">` 展开内容内。
- 待选剧情：检测 `s.v55Story.pending.length > 0`、`s.mingTu.active`、`s.mingTu.lastResult` 任一存在，显示「待选剧情」提示与 `data-v10ui="gotoMingtu"` 的「返回命途 · 落笔抉择」按钮。
- 风险提示：
  - 余寿 `< 3` 年：提示每轮确认至少先结算 1 个月，即使开启自动暂停也可能在这 1 个月里坐化。
  - 余寿 `<= 0`：显示「大限已至」。
  - 灵气已满：提示目标模式仍会先结算 1 个月，再因灵气圆满停下。
  - 规则卡按 `runBatch` 真实分支说明：120 个月上限；「至灵气圆满」与「至突破」逐月推进、灵气满即停；「至突破」不会自动突破也不保证突破；自动暂停开启/关闭的真实影响；死亡风险；停下顺序 `死亡 → 境界变化 → 目标模式灵气圆满 → 新剧情 → 心魔 → 余寿不足三年`；与继续剧情的区别。
- 所有动态内容均经 `h.esc` 转义（状态缺失时用内部同规则回退转义）。

#### 结果面板（`batchResult`）

- 通过 `h.panelWrap('batchResult', 副标题, 内容)` 返回。
- 只从 `r.months`、`r.stop`、`r.reason`、`r.before`、`r.after`、`r.lines` 及当前 `s` 生成。
- 首行：`实际耗时 X 个月（约 Y 年） · 停下原因：{reason}`（`<p class="ux-time-result-first">`），下附停下类型。
- 显示结算后当前年龄与余寿；`stop === 'death'` 或 `s.mortalDead` 时隐藏「继续推进」并提示此生落幕。
- 差异项来自 `before/after`：灵石、修为、悟性、心魔、年岁（月）、境界/层数变化（含 `after.realmName` 或 `h.realmName(s)`）、联动。
- `r.lines` 最多取 12 行，逐行转义并截断 120 字。
- 操作区始终保留：
  - `data-v10ui="gotoMingtu"`（`stop === 'story'` 或存在待选剧情时为 `v10-btn primary block`，文案「前往命途 · 落笔抉择」；否则为「返回命途 · 继续剧情」；死亡时文案「返回命途」）。
  - `data-v10ui="openPanel" data-panel="ledger"`（查看账本）。
  - `data-v10ui="openPanel" data-panel="timeline"`（时间轴）。
  - 非死亡时保留 `data-v10ui="openPanel" data-panel="batch"`（继续推进）。
- 结果面板不含任何 `data-v10ui="batchRun"` / `data-mode`。

### 2.3 给 08 的样式登记

`src/styles/manifest.json` 追加（08 统一登记；本次未改仓库文件）：

```json
{ "file": "ux-time.css", "id": "uxTimeStyles" }
```

样式只使用 `.ux-time-*` 前缀与 `--v10-*` 主题变量，已在临时副本中验证可进入构建并被 `css-clean` / `pruneUnusedCss` 保留。

## 3. 给 01 的逻辑核对说明（不复制世界时钟）

本模块不实现 `runBatch`、不调用 `V3.advanceWorldTime`、不写任何结算逻辑。核对现有 `src/v10_ui.js` 后，发现以下位置/行为需要 01 知晓（本次未改动这些公共入口）：

1. **「至突破」先因灵气圆满停下**：`runBatch`（约 1354 行）中 `const goal = mode === 'full' || mode === 'break';`、`const stopFull = goal;`（约 1361–1363 行），随后每月结算后先检查 `if(stopFull && num(s.qi, 0) >= qiMaxSafe(s))`（约 1381 行）→ `stop = 'full'`。因此 `break` 与 `full` 当前都会在灵气满时停，且 `break` 不保证突破。本模块文案按此真实行为说明。若后续要改成真正「至突破」，应调整 `src/v10_ui.js` 的 `runBatch` 此处，而不是改本模块文案或复制时钟。
2. **死亡分支不弹结果面板**：`runBatch` 约 1402–1404 行在 `stop === 'death'` 时调用 `V3x.openV4DeathModal()` 并直接 `return result`，不调用 `showPanel('batchResult', result)`。本模块 `result` 已支持死亡结果（隐藏继续推进、保留命途/账本/时间轴）；若 01 希望死亡后也展示小结，可调整该分支。
3. **最后一月也会判定停下原因**：`runBatch` 在循环内先 `advanceWorldTime(1)`，随后依次判定死亡、境界变化、目标模式灵气圆满、自动暂停（新剧情/心魔/余寿），即使在计划最后 1 个月也如此。因此 1 月模式在自动暂停开启且命中条件时，`stop` 可能不是 `done`。本模块按真实顺序说明；若希望计划走完固定为 `done`，需调整 `runBatch` 循环判定位置。
4. **结果未带请求模式**：`result` 只含 `months/stop/reason/before/after/lines`，所以结果面板无法区分 `full` 与 `break`；`stop === 'full'` 的提示已统一说明「目标模式会先停在这里；至突破不会自动突破」。
5. **自动暂停开关**：`runBatch` 读取 `C.ensure(s).settings.autoPause !== false`；本模块面板读取 `s.v10Core.settings.autoPause !== false`（默认 true，与 `V10Core.defaultSettings()` 一致），并复用现有 `toggle` 动作。`setToggle('autoPause')` 后 `afterSettingChange` 已会刷新 `activePanel.kind === 'batch'`。
6. **返回命途**：`gotoMingtu` 既有实现会关闭弹窗并切到 `mingtu`；返回后 `renderMingTuPage` 会按既有逻辑把 `v55Story.pending` 的待选事件变成当前幕（不推进时间）。测试按「时间不推进」校验。

## 4. 测试与复现步骤

### 4.1 基线核对

```powershell
cd C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time
git rev-parse HEAD
# 期望 71ccb273d2712c53c5d9f69d67a494932a82aca0
git status --short
Get-Content version.js
# 期望 window.CY_VERSION = '10.0.0'; window.CY_BUILD = 'chenyuan-v100-10.0.0';
```

> 原线程工作目录初始 HEAD 为 `1d04e52`（V9.0.0），未在其上实现；已从 `origin` 取回 `71ccb273…` 并新建 `ux/05-time` worktree。

### 4.2 运行本次测试（一条命令）

```powershell
node tests/ux-05-time.test.mjs
```

测试会自动完成：

1. **静态门禁**：文件存在、IIFE/`CYUX` 扩展、不含随机/时钟/定时器/监听器、不调用扣时或世界时钟函数、CSS 使用主题变量、`build.mjs` 自动收录顺序、版本保持 `10.0.0`。
2. **独立单元测试（Node `vm`）**：装载 `src/v10_ux_time.js`，校验 `cost` 三种模式、经脉道伤倍率、真实配置引用、`toFixed(3)` 精度、失败回退、未调用扣时函数；校验 `batch`/`result` 的 `panelWrap` 参数、文案、六个 `data-mode`、`details` 结构、转义、差异/留痕/账本/时间轴/`gotoMingtu`、死亡分支、不修改状态。
3. **临时夹具集成验证**：把 `src/`、`tools/`、`content/` 与 `version.js`、`author-config.js`、`manifest.webmanifest`、图标、`sw.js` 复制到系统临时目录；**仅在临时副本**：
   - 向 `src/styles/manifest.json` 追加 `ux-time.css`；
   - 在临时 `src/v10_ui.js` 将 `batchPanel` / `batchResultPanel` 改为调用 `CYUX.time.batch` / `CYUX.time.result`（保留旧实现回退）；
   - 运行 `node tools/build.mjs` 生成临时 `index.html`；
   - 用 Playwright（默认 Edge：`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`，可用 `CHROME_PATH` 覆盖）打开临时构建页，调用真实 `CYUX.time`、真实 `V10UI.batch` / `runBatch` 与真实 `V3.advanceWorldTime`。
   - 测试夹具在构造状态时固定了无关的 `V10Story` 成长阶段/事件排期（`growthStage = 99`、`nextEventAt/nextSagaAt = 1e9`），避免测试期间成长被动临时加寿元干扰寿元边界断言；真实时钟与 `runBatch` 分支未替换。
   - 仓库内 `src/v10_ui.js`、`src/styles/manifest.json`、`index.html` 均未被测试修改；临时目录在测试结束时删除。
4. **证据输出**：`reports/ux/05-time/test-report.json` 与截图；终端日志可用 `Tee-Object` / `tee` 保存为 `reports/ux/05-time/test-output.log`。

本次实际执行（Node v24.13.1，Edge headless）：

```text
node tests/ux-05-time.test.mjs
→ UX05Time: 164 passed, 0 failed
```

### 4.3 可选：独立工作目录内临时构建验证

```powershell
cd C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time
node tools/build.mjs
# 生成临时 index.html（未含 ux-time.css 登记，仅验证源码语法/自动收录）
# 验证后恢复基线 index.html，不把构建产物纳入补丁：
git checkout -- index.html
```

实际记录见 `reports/ux/05-time/build-check.log`。

### 4.4 正式整合验证（待 01/08 接线后执行）

以下**尚未在仓库正式入口上执行**，因为 01 尚未在 `src/v10_ui.js` 调用接口、08 尚未在 `src/styles/manifest.json` 登记 `ux-time.css`：

1. 01 按第 2.2 节接线 `batchPanel` / `batchResultPanel`，并在吐纳入口展示 `CYUX.time.cost(s)`。
2. 08 在 `src/styles/manifest.json` 追加 `ux-time.css`。
3. `node tools/build.mjs`（会改写 `index.html`；由发布/总控流程处理）。
4. 运行 `node tests/ux-05-time.test.mjs`（仍会通过临时夹具验证；正式接线后可在真实页再跑 `tests/v10-acceptance.test.mjs` 等全量回归与整页截图）。
5. 重点复验：真实页面点击「批量推进」→ 展开时长 → 确认；`data-v10ui="batchRun"` 仍由现有 `onDocClick` 统一处理；自动暂停按钮刷新；`gotoMingtu` 切到命途；三主题无溢出。

## 5. 验收覆盖对照

| 验收项 | 覆盖位置（测试分组） | 结论 |
| --- | --- | --- |
| 三种吐纳（温养/冲脉/坐忘） | `[4]` 真实模块 + `[1]` 单元 | 通过：0.5 / 1 / 1.5 个月，读取 `V34Systems.CULT_MODES` |
| 经脉道伤耗时倍率 | `[4]` 真实 `woundSummary` + `[1]` 单元 | 通过：0.55 / 1.1 / 1.65 月；两道伤 1.8 月；精度 `toFixed(3)` |
| 打开/预选/取消零扣时 | `[6]` 真实点击 | 通过：打开、展开 1 月/1 年/更多/3 年、点关闭按钮，`worldMonths/ageMonths/qi/dead` 均不变 |
| 一次确认只跑一批 | `[6]` 真实点击 | 通过：确认 1 个月后 `worldMonths` 仅 +1，`ticks.lastResult === 1` |
| 1 月 / 12 月 | `[7]` 真实时钟 | 通过：`V10UI.batch('1')` +1 月；`('12')` +12 月；结果首行正确 |
| 目标提前停止 | `[7]` 真实时钟 | 通过：灵气已满时 `full` 与 `break` 均在 1 月后停于 `full`；`120` 模式 120 月上限 |
| 剧情待选 | `[5]` 面板 + `[8]` 真实时钟 | 通过：面板显示待选提示与 `gotoMingtu`；自动暂停开启时新剧情 1 月停 `story`；关闭后不拦停；点击返回命途不推进时间 |
| 自动暂停开关 | `[5]` 面板 + `[8]` 真实点击/时钟 | 通过：面板显示开启/关闭并真实切换；心魔/短寿在开启时停、关闭时按 12 月完成 |
| 短寿和死亡 | `[5]` 面板 + `[8]` 真实时钟 + `[9]` 结果 | 通过：余寿不足三年警告；开启自动暂停 1 月停 `lifespan`；关闭后 12 月存活；余寿耗尽 1 月内 `death`、`mortalDead`、死亡弹窗；死亡结果面板隐藏继续推进 |
| 结果首行/差异/留痕/转义 | `[9]` 真实面板 + `[2]` 单元 | 通过：首行「实际耗时… · 停下原因…」；账本/时间轴/`gotoMingtu`；XSS 转义；无 `batchRun` |
| 三主题与响应式 | `[10]` 真实主题/五视口 | 通过：ink/star/crimson 颜色变化，360/390/430/768/1440 无横向溢出 |
| 保留约束 | `[0]`/`[3]` | 版本 `10.0.0`；无随机/定时器/监听；不覆盖其他 `CYUX` 属性；临时夹具不改仓库公共入口 |

## 6. 证据文件（`reports/ux/05-time/`，git 忽略）

- `test-output.log`：本次完整终端输出（164 passed, 0 failed）。
- `test-report.json`：断言明细、环境、构建输出、截图清单、独立验证与临时夹具验证说明。
- `build-check.log`：独立工作目录内 `node tools/build.mjs` 临时构建记录（验证后已恢复 `index.html`）。
- 截图（临时夹具构建页，390×844 除桌面外；非正式仓库页面）：
  - `batch-panel-ink-390.png`、`batch-panel-options-390.png`、`batch-panel-rules-390.png`
  - `batch-shortlife-390.png`、`batch-pending-390.png`
  - `result-story-390.png`、`result-full-390.png`、`result-death-390.png`
  - `batch-theme-ink-390.png`、`batch-theme-star-390.png`、`batch-theme-crimson-390.png`
  - `batch-panel-360.png`、`batch-panel-desktop-1440.png`
- 补丁与证据包：`reports/ux/05-time/ux-05-time.patch`、`reports/ux/05-time/ux-05-time-evidence.zip`、`reports/ux/05-time/manifest.md`（见最终交付回复中的绝对路径）。

## 7. 待联调与已知限制

1. **01 接线**：仓库 `src/v10_ui.js` 的 `batchPanel` / `batchResultPanel` 仍为旧实现；`doCultivate` 尚未展示 `CYUX.time.cost(s)`。未接线前，正式 `index.html` 的整页测试不代表本次 UI 已上线；本次整页验证仅发生在临时接线副本。
2. **08 登记样式**：仓库 `src/styles/manifest.json` 未追加 `ux-time.css`；未登记前正式构建不会包含本次样式。
3. **临时夹具说明**：`tests/ux-05-time.test.mjs` 的浏览器部分在临时副本接线并构建；测试夹具固定了无关的 `V10Story` 成长/事件排期以稳定寿元边界；真实 `V10UI.batch`、`runBatch`、`V3.advanceWorldTime` 均未替换。正式整合后建议再跑 `tests/v10-acceptance.test.mjs` 与整页截图。
4. **`runBatch` 现有行为**：`break` 与 `full` 都受 `stopFull` 控制、先因灵气圆满停下；死亡分支不显示 `batchResult` 面板；结果对象不含请求模式。相关位置已在第 3 节列给 01，本模块未改公共逻辑。
5. **浏览器环境**：本机按 V10 交付说明使用 Edge headless（Playwright）；测试脚本支持 `CHROME_PATH` 覆盖。
6. **未执行**：未执行正式发布、未推送、未改 `version.js` / `sw.js` / `index.html`；未修改其他智能体文件。
