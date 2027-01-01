# 07 · 成就图鉴与成长目标（交接文档）

## 1. 范围与基线

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，`version.js` 为 `10.0.0` / `chenyuan-v100-10.0.0`）
- 分支：`ux/07-achievements`
- 独立工作目录：`C:/Users/ACER/.capy/worktrees/jam_01MB4R2N9XD69DC6MET0652QY7/cy-ux-07-achievements`
- 仅新增／修改本人职责文件：
  - `src/v10_ux_achievements.js`（新增）
  - `src/styles/ux-achievements.css`（新增）
  - `tests/ux-07-achievements.test.mjs`（新增）
  - `docs/ux/07-achievements.md`（新增）
  - `reports/ux/07-achievements/`（证据目录，Git 忽略，另行打包）
- 未改动：`src/v10_core.js`、`src/v10_ui.js`、`src/v10_wire.js`、`index.html`、`version.js`、`src/styles/manifest.json` 等公共入口；未提交、未推送、未上线。

## 2. 提供给 01 / 08 的接口

### 2.1 模块导出

`src/v10_ux_achievements.js` 使用 IIFE，按 `window.CYUX = window.CYUX || {}` 扩展，只写入自己的 `achievements` 属性（与已有同名对象合并，不覆盖其他 `CYUX.*` 模块）：

```js
window.CYUX.achievements = {
  version: '1.0.0',
  panel: function(s, h){ ... }
};
```

`panel(s, h)` 为纯渲染函数，不读写 DOM、不设定时器、不发奖、不调用 `checkAchievements`、不写存档。每次调用只读取传入状态 `s` 与 `window.V10Core.achievementList(s, { all:true })`、`window.V10Core.achievementGroups(s)`，无模块级状态缓存。模块加载时仅安装 1 个带幂等守卫的 Space `keyup` 委托（见 3.2），面板打开/关闭不会重复绑定。

### 2.2 01 接线方式（`src/v10_ui.js`）

`h` 需要传入两个辅助函数（与 `v10_ui.js` 现有内部实现完全一致）：

- `h.panelWrap(kind, subtitle, inner)`：即 `v10_ui.js` 的 `panelWrap`
- `h.esc(text)`：即 `v10_ui.js` 的 `esc`

建议 01 将 `achievementsPanel(s)` 改为优先调用新模块，并保留旧实现兜底：

```js
function achievementsPanel(s){
  const X = window.CYUX && window.CYUX.achievements;
  if(X && typeof X.panel === 'function'){
    return X.panel(s, { panelWrap:panelWrap, esc:esc });
  }
  // 原有 achievementsPanel 实现保留兜底
}
```

返回值已经是完整的 `panelWrap('achievements', 副标题, 内容)` 结果，01 不需要再包一层。打开与反复查看均由 01 现有 `showPanel('achievements')` 驱动，不新增事件监听。

### 2.3 08 样式登记

- `tools/build.mjs` 会自动把 `src/v10_*.js` 作为额外模块收录，`src/v10_ux_achievements.js` 已自动排在 `v10_wire.js`、`v10_ui.js` 之前，无需手工登记 JS。
- `src/styles/ux-achievements.css` 需要 08 统一登记到 `src/styles/manifest.json`（例如 `{ "file": "ux-achievements.css", "id": "uxAchievements" }`，具体 id 按 08 约定），否则构建产物不会包含该样式。
- 样式全部使用 `.cyux-ach-*` 前缀与 V10 主题变量（`--v10-*`），兼容 `ink` / `star` / `crimson` 三主题；无外部字体、图片、网络请求。

## 3. 实现要点

### 3.1 信息结构

1. 开头固定文案：`成就会随经历自动记录，无需领取。`
2. 总进度横幅：真实 `unlocked / 200`、百分比、进度条（`role="progressbar"`，只含总进度，不含隐藏信息）。
3. 下个目标：从 `achievementList` 中优先挑「非隐藏、未解锁、阈值有效」的目标：
   - 优先尚未达门槛的候选；若「岁月」的下一可见目标在 12 个月内，优先用「再过 N 个月」表达（`N = threshold - value`，`value` 来自核心按实际 `worldMonths` 计算的当前值）。
   - 其余用最小剩余差值、再按十卷顺序与条目顺序稳定排序。
   - 若没有未达门槛的可见目标，才回退到「已达门槛、等待自动记录」的可见目标。
   - 候选为空但仍有未解锁隐藏项：显示 `还有隐藏成就待发现`。
   - 全部 200 项解锁：显示 `全部圆满`。
   - 综合指标卷（修行／战斗／财富／人物／宗门／探索／百艺／故事／传承）在目标卡与展开分组中展示「来源／本卷口径」，说明综合值折算方式，不把综合值写成胜场、人数或选择次数。
4. 最近达成：取已解锁记录中最大 `unlockedAt` 的同月全部记录；同月多条时显示「第 N 月 · 同月达成 N 项」，条目只标「同月达成」，不编号、不虚构先后；单条显示「第 N 月达成」；无记录显示「尚无达成记录」；`unlockedAt <= 0` 显示「达成时间未记录」。
5. 十卷图鉴：10 个原生 `<details>` 分组，每组 20 项全部渲染（共 200 项），默认展开推荐目标所在卷（无推荐时展开首卷）。
   - 未解锁隐藏项只渲染 `？？？` + `隐藏成就 · 达成后显化`，不带标题、条件、阈值、进度条、`title` tooltip、隐藏 id 或任何隐藏数据属性。
   - 已解锁隐藏项与普通已解锁项完全一样展示标题、条件、达成月份。
   - 分组标题优先取下一个未解锁的**非隐藏**项；只剩隐藏项时写 `还有隐藏成就待发现`；整卷 20 项全解锁写 `此卷已圆满`。完全忽略核心 `achievementGroups().next`（它可能指向隐藏项）。

### 3.2 安全与纪律

- 所有动态文本（标题、条件、月份、数值、分组名、来源说明、aria 数值等）经 `h.esc` 转义；无 `innerHTML`、无内联事件。
- 不使用 `setInterval` / `setTimeout` / `Math.random` / `Date.now` / `fetch` / `localStorage`。
- 键盘：折叠依赖原生 `<details>/<summary>`（Tab 聚焦、Enter 原生切换）。现有 `v34_ui.js` 的全局 V4 Space 监听会在 `window` 捕获阶段拦截模态框内 Space 默认行为，因此模块加载时安装**唯一 1 组**带幂等守卫（`window.__cyuxAchSpaceBound`）的 `keydown`（捕获，检测 Space 是否到达 document）+ `keyup`（冒泡，仅在 keydown 未到达 document 且焦点位于 `.cyux-ach details.cyux-ach-group > summary` 时切换当前 `<details>`）委托：不读写存档状态、不重复绑定、不影响面板外任何按键；非 V4 环境下原生 Space 正常生效，委托自动跳过不双触发。
- 不修改成就 ID、门槛、进度公式、解锁逻辑与跨世继承；不调用 `checkAchievements`、`claim`、`tx`、`reward`、`cost`、`log`。
- 无领取按钮、无每日任务、无红点；面板内无 `<button>`。
- 十卷折叠使用原生 `<details>/<summary>`，天然支持键盘 Enter/Space 与 `:focus-visible`；CSS 处理 320px 小屏、长文本换行、三主题对比度与 `prefers-reduced-motion`。

## 4. 可复现验证步骤

### 4.1 环境

- Windows 10/11，Node v24.13.1
- Playwright：`tests/v60-helpers.mjs` 已通过 `E:/npm-global/node_modules/playwright` 引用；浏览器使用 `C:/Program Files/Google/Chrome/Application/chrome.exe`（可用 `CHROME_PATH` 覆盖）
- 无需 `npm install`（仓库无 package.json / node_modules）

### 4.2 独立验证（未接线；测试夹具提供与 v10_ui 等价的 `panelWrap`/`esc`）

在独立工作目录执行：

```bash
cd C:/Users/ACER/.capy/worktrees/jam_01MB4R2N9XD69DC6MET0652QY7/cy-ux-07-achievements
mkdir -p reports/ux/07-achievements
node tests/ux-07-achievements.test.mjs 2>&1 | tee reports/ux/07-achievements/test-independent.log
```

说明：
- 测试用 `tests/v60-helpers.mjs` 的 `openGame` / `startFresh` 打开当前工作目录的真实 `index.html` 与真实 `V10Core` 状态。
- 若当前 `index.html` 尚未包含新模块（未构建或基线构建），测试自动注入 `src/v10_ux_achievements.js` 源文件；同时注入 `src/styles/ux-achievements.css` 进行主题／小屏／键盘验证。
- `h.panelWrap` / `h.esc` 在测试夹具中按 `src/v10_ui.js` 现有实现逐字复刻；这属于**独立验证**，不等于 01 接线后的整页验证。
- 测试夹具只通过真实 `V10Core.checkAchievements`（真实解锁路径）或向 `state.v10Core.achievements` 写入合法 `{ at, group }` 记录来构造 0 条／普通进度／只剩隐藏／刚解锁隐藏／全部完成等状态；不修改核心公式或解锁逻辑。
- 小屏长文本用例会在页面内临时替换 `V10Core.achievementList`/`achievementGroups` 返回超长标题/条件与 XSS 载荷（测完立即恢复原函数），仅用于验证换行与 `h.esc` 转义，不写入任何源码或存档。

### 4.3 构建验证（临时产物，不改发布版本）

```bash
cd C:/Users/ACER/.capy/worktrees/jam_01MB4R2N9XD69DC6MET0652QY7/cy-ux-07-achievements
cp index.html reports/ux/07-achievements/index.baseline.html
node tools/build.mjs 2>&1 | tee reports/ux/07-achievements/build.log
cp index.html reports/ux/07-achievements/index.built.html
node tests/ux-07-achievements.test.mjs 2>&1 | tee reports/ux/07-achievements/test-built.log
cp reports/ux/07-achievements/index.baseline.html index.html
git status --short
```

预期：
- `build.log` 显示构建成功且无语法错误；构建自动收录 `v10_ux_achievements.js`。
- `test-built.log` 首段打印「模块来源: built-index.html」，全部断言通过。
- 恢复 `index.html` 后 `git status --short` 只出现本人新增文件（`reports/` 被忽略）。

### 4.4 整合验证（需 01 接线、08 登记 CSS 后执行）

本交付**未**修改 `src/v10_ui.js` 与 `src/styles/manifest.json`，因此尚未进行整页接线验证。合并后由 01/08 执行：

```bash
node tools/build.mjs
node tests/ux-07-achievements.test.mjs
node tests/v10-acceptance.test.mjs
```

并在页面中实际打开「成就图鉴」面板确认：`V10UI.showPanel('achievements')` 调用新面板、CSS 进入构建、三主题/存档/转世回归通过。

## 5. 测试覆盖清单（`tests/ux-07-achievements.test.mjs`）

- `[0]` 静态门禁：新增文件、IIFE、`window.CYUX` 扩展不覆盖、无定时器/监听/发奖/校验调用/网络/DOM 写操作、CSS 三主题/焦点/小屏/减少动态。
- `[1]` 0 条记录：真实 0/200、空状态、近期目标「再过 2 个月」（第 1 月 → 第 3 月）、200 项+20 隐藏占位、无按钮/无领取/无每日任务、无 tooltip 属性、无隐藏名/条件泄露、重复渲染 HTML 一致、state 全量 JSON 不变、`checkAchievements`/`claim`/`tx`/`reward`/`cost`/`log` 调用次数均为 0。
- `[2]` 普通进度：第 4 月真实解锁 11 项、11/200 与 5.5%、目标「半载风雨 · 再过 2 个月」；改为第 5 月后动态变为「再过 1 个月」；同月解锁 10 项只显示「同月达成」不编号。
- `[3]` 某卷只剩隐藏项（核心 `next` 指向隐藏项）与全部只剩隐藏项：显示「还有隐藏成就待发现」、18/20 与 180/200、20 个占位、0 个隐藏进度条、全 DOM/ARIA/属性/分组内均不出现未解锁隐藏名/条件/阈值；推荐不指向隐藏项。
- `[4]` 整卷圆满（岁月 6000 月真实解锁 20/20，含 2 项隐藏）与刚解锁隐藏项（故事 780 月真实解锁 `story_19`，`story_20` 仍锁定）：已达成隐藏项在详情/最近达成正常展示，剩余隐藏仍不泄露；故事卷展示综合值来源「不是选择次数」。
- `[5]` 全部完成：200/200、100%、全部圆满、十卷均「此卷已圆满」、20 项隐藏全部正常展示、0 占位、同月达成 10 项隐藏不虚构顺序。
- `[6]` 读档与转世：真实 `V10Wire.save.save/load` 恢复 11/200 与第 4 月目标；同一模块连续渲染不同状态无缓存串档；真实 `V34Systems.reincarnateV4` 转世后成就（含第 50 月隐藏项）保留、总进度不丢、打开面板不改记录、剩余隐藏不泄露。
- `[7]` 三主题：`ink/star/crimson` 下底色、文字色、横幅渐变、目标卡、已达成边框均真实不同；标题/目标正文/来源/锁定条件/进度/卷摘要/口径/已达成标题等主要文字对比度均 ≥ 4.5；输出三张主题截图。
- `[8]` 320px 小屏长文本：超长标题/条件/卷名正常换行不越界、无横向滚动、XSS 载荷经 `h.esc` 转义未执行。
- `[9]` 键盘：Tab 聚焦 summary、Enter/Space 折叠、`:focus-visible` 可见轮廓、逐卷键盘展开后 10 卷全开且 200 项全部可见。
- `[10]` 浏览器运行期间无 `pageerror`。

## 6. 实际验证结果

以下为本机实际运行结果（详见 `reports/ux/07-achievements/` 日志与截图；目录被 Git 忽略，已另行打包为 zip）：

- **独立验证**（`test-independent.log`，命令 `node tests/ux-07-achievements.test.mjs`，模块来源 `src/v10_ux_achievements.js (injected fixture)` + 注入 CSS）：`UX07Achievements: 80 passed, 0 failed`，退出码 0。
- **临时构建**（`build.log`，命令 `node tools/build.mjs`）：`Built index.html: 2345284 bytes (2.24 MB), 2 inline scripts verified, delta -12.8% smaller, core pruned 171/323`，退出码 0；构建自动收录 `v10_ux_achievements.js`。
- **构建产物验证**（`test-built.log`，同一测试命令，模块来源 `built-index.html`）：`UX07Achievements: 80 passed, 0 failed`，退出码 0。
- 构建后已用备份恢复 `index.html`，`git status --short` 仅显示 4 个新增文件，未改发布版本。
- **未进行的验证**：未接线 `src/v10_ui.js`、未登记 `src/styles/manifest.json`，因此 `V10UI.showPanel('achievements')` 整页入口仍走旧面板；上述测试直接调用 `CYUX.achievements.panel(s, h)`（`h.panelWrap`/`h.esc` 为与 `v10_ui.js` 等价的夹具实现）并在页面注入 CSS，属于独立验证与构建产物模块验证，**不是**整页接线验证。整页回归需 01/08 合并后执行 4.4。
- 截图（390×844，除小屏外）：`01-empty-top.png`（0/200）、`02-hidden-only.png`（某卷只剩隐藏项）、`02-hidden-placeholders.png`（隐藏占位）、`03-all-complete.png`（200/200 全部圆满）、`theme-ink.png`、`theme-star.png`、`theme-crimson.png`、`small-longtext.png`（320px 长文本与转义）、`keyboard-open.png`（键盘展开）。

## 7. 待联调项

1. **01 号**：在 `src/v10_ui.js` 的 `achievementsPanel(s)` 中调用 `window.CYUX.achievements.panel(s, { panelWrap:panelWrap, esc:esc })`，保留旧实现兜底；确认不新增监听／定时器，面板刷新沿用 `showPanel`/`refreshActivePanel`。
2. **08 号**：将 `src/styles/ux-achievements.css` 登记进 `src/styles/manifest.json`，再构建确认样式进入 `#cyStyles`；确认 `tools/build.mjs` 的 `pruneUnusedCss` 未误删 `.cyux-ach-*`（JS 源码语料包含类名，正常应保留）。
3. **整合回归**：接线并登记 CSS 后执行 4.4 的命令，重点复跑 `tests/v10-acceptance.test.mjs` 的成就/存档/转世/三主题段，并在真实整页中打开成就面板截图留档。
4. **发布**：由整合负责人决定版本号与发布节奏；本分支未改 `version.js`、`index.html`、`sw.js`。

## 8. 交付包

- 可应用补丁（仅 4 个本人负责文件，已通过 `git apply --check --cached`）：
  `C:/Users/ACER/.capy/worktrees/jam_01MB4R2N9XD69DC6MET0652QY7/cy-ux-07-achievements/reports/ux/07-achievements/07-achievements.patch`
- 证据包（zip，含补丁、交接文档副本、日志与 9 张截图）：
  `C:/Users/ACER/.capy/worktrees/jam_01MB4R2N9XD69DC6MET0652QY7/cy-ux-07-achievements/reports/ux/07-achievements/07-achievements-evidence.zip`
- 补丁与证据目录均位于 Git 忽略的 `reports/` 下（不进入仓库提交）；应用补丁后按 4.4 执行接线后的整页回归。
