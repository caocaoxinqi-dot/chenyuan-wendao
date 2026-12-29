# 尘缘问道 9.0.0 · 协作契约（v9-contract）

> 本文件是 v9 多智能体协作的唯一接口约定；与任务卡冲突时以本文件为准。
> 需求全文见 `docs/v9-prompt.md`。

## 0. 版本与基线

- 目标版本：`9.0.0` / `chenyuan-v90-9.0.0`
- 基线：main `c61400b`（v8.0.0）
- 构建：`node tools/build.mjs` → 单文件 `index.html`

## 1. 角色、分支与目录

| 角色 | 智能体 | 分支 | 目录 | 负责 |
| --- | --- | --- | --- | --- |
| 总控 | 软泥怪（Codex） | main | E:\chenyuan-wendao-v3.2-pwa | 契约、脚手架、v9Crew、v9Secret、接线、build、全量回归、截图、发布 |
| 实现 A | 黑泥怪（opencode） | feat/v9-a | E:\cy-v9-a | 文风爽文化、v9Hype、v9Fate |
| 实现 B | 硬泥怪（codebuddy） | feat/v9-b | E:\cy-v9-b | v9Sect、v9Auction、v9Arena |
| 审查 | 灰泥怪（Claude） | feat/v9-qa | E:\cy-v9-qa | tests/v9-acceptance.test.mjs、审查 |

## 2. 文件归属（一个文件只有一个 owner）

**总控**：`index.html`、`version.js`、`sw.js`、`tools/build.mjs`、`tools/shots-v90.mjs`、`src/v8_world.js`、`src/v8_ui.js`、`src/v9_wire.js`、`src/v9_ui.js`、`src/v9_crew.js`、`src/v9_secret.js`、`tests/v9-crew.test.mjs`、`tests/v9-secret.test.mjs`、`docs/v9-prompt.md`、`docs/v9-contract.md`

**实现 A**：`src/v7_plot.js`、`src/v9_hype.js`、`src/v9_fate.js`、`tools/lint-content.mjs`、`tests/v9-style.test.mjs`、`tests/v9-fate.test.mjs`

**实现 B**：`src/v9_sect.js`、`src/v9_auction.js`、`src/v9_arena.js`、`tests/v9-sect.test.mjs`、`tests/v9-auction.test.mjs`、`tests/v9-arena.test.mjs`

**审查**：`tests/v9-acceptance.test.mjs`

## 3. 模块统一形状

每个 `src/v9_*.js` 是一个 IIFE，加载时挂 `window.V9Xxx`：

```js
(function(){
'use strict';
function ensure(s){ /* 惰性补齐 + 数组上限 */ return s.v9Xxx; }
function tick(s, now){ /* 月度推进，幂等 */ }
function visible(s){ /* 玩家是否已发现该系统 */ }
function panelHtml(s){ /* 弹层内容 HTML */ }
function openPanel(){ /* window.openModal(html, false) */ }
window.V9Xxx = { version:'9.0.0', ensure, tick, visible, panelHtml, openPanel /* + 业务 API */ };
})();
```

- 状态键：`s.v9Hype` / `s.v9Fate` / `s.v9Sect` / `s.v9Auction` / `s.v9Arena` / `s.v9Crew` / `s.v9Secret`，全部纯 JSON（`JSON.parse(JSON.stringify(x))` 可还原）。
- `ensure(s)`：旧档惰性补齐缺失字段；历史数组裁剪到上限；不得依赖外部资源。
- `tick(s, now)`：月度推进；内部记录 lastTick 月份，保证**同一个月重复调用不重复结算**（幂等）。
- `visible(s)`：boolean；未发现时不显示入口（未提供时 `v9_ui` 默认按 true 处理，请尽量提供）。
- `panelHtml(s)` / `openPanel()`：用 `window.openModal(html, false)`；class 复用 v8（`v8-modal-body`、`v8-btn`、`v8-card`、`v8-note`、`v8-meta`、`v8-entry-btn` 等）。
- 随机：一律 `hash(seed + '|' + key)` / `unit(seed, key)`（可复制 `src/v8_world.js` 顶部实现）；**禁止** `Math.random` / `Date.now` 决定存档内容。
- 跨系统：可调用 `window.V8World` / `V8Combat` / `V8Bonds` / `V8Trade` / `V8Politics` 等既有 API；调用前判空。

## 4. 接线（总控负责）

- `tools/build.mjs` 的 `MANAGED_MODS` 已加入（顺序在 v8 之后）：`v9_hype.js` → `v9_fate.js` → `v9_sect.js` → `v9_auction.js` → `v9_arena.js` → `v9_crew.js` → `v9_secret.js` → `v9_wire.js` → `v9_ui.js`（文件不存在时构建会自动跳过）。
- `src/v9_wire.js`：`V9Wire.ensureAll(s)` / `V9Wire.tickAll(s, month)` / `V9Wire.onPlotResolved(...)`；已注册 `V55Clock` 的 `age` 阶段（id `v9-world-tick`），并包装 `V8World.onPlotResolved`。
- `src/v9_ui.js`：命途页入口条 `#v9EntryStrip`（**不新增底栏页签**）。

## 5. 各模块接口（最小契约）

### V9Hype（包 A）
```text
ensure(s), onHype(s, kind, tier, text), tick(s, now), value(s), combo(s), spend(s, n), panelHtml(s), openPanel(), visible(s)
状态 s.v9Hype = { value, combo, comboTtl, lastHypeAt, recent:[], bursts:[], titles:[], history:[], seq }
```

### V9Fate（包 A）
```text
ensure(s), tick(s, now), sign(s), taskList(s), doTask(s,id), draw(s, times), shopList(s), buy(s,id), titles(s), panelHtml(s), openPanel(), visible(s)
状态 s.v9Fate = { points, streak, lastSignMonth, tasks:[], drawCount, pity, shop:{month,items}, titles:[], achievements:[], history:[], seq }
```

### V9Sect（包 B）
```text
ensure(s), tick(s, now), promote(s), tournamentInfo(s), enterTournament(s), defend(s, rivalId), recruit(s, opt), upgradeFacility(s, id), panelHtml(s), openPanel(), visible(s)
状态 s.v9Sect = { rank, title, contribution, prestige, disciples:[], facilities:{}, tournament:null, wars:[], rivals:[], history:[], seq }
```

### V9Auction（包 B）
```text
ensure(s), tick(s, now), nextAuction(s), enter(s, box), lotList(s), appraise(s, lotId), bid(s, lotId, amount), buyout(s, lotId), blackMarket(s), settle(s), panelHtml(s), openPanel(), visible(s)
状态 s.v9Auction = { tier, invites, box, lots:[], bids:{}, reputation, luck, appraisal:{}, history:[], seq }
```

### V9Arena（包 B）
```text
ensure(s), tick(s, now), board(s), challenge(s, targetId), tournament(s), bet(s, opt), titles(s), panelHtml(s), openPanel(), visible(s)
状态 s.v9Arena = { rank, points, wins, losses, streak, season, challenges:[], bets:{}, titles:[], history:[], seq }
```

### V9Crew（总控）
```text
ensure(s), tick(s, now), list(s), gift(s,id), recruit(s,id), confess(s,id), rescue(s,id), panelHtml(s), openPanel(), visible(s)
状态 s.v9Crew = { reds:[], followers:[], disciples:[], favor, jealousy, history:[], seq }
```

### V9Secret（总控）
```text
ensure(s), tick(s, now), openList(s), enter(s,id), explore(s,id), seize(s,id), inherit(s,id), rank(s), panelHtml(s), openPanel(), visible(s)
状态 s.v9Secret = { open:[], tokens, luck, relics:[], rivals:[], rank, history:[], seq }
```

## 6. 测试与提交

- 可以在自己的 worktree 里 `node tools/build.mjs` 生成本地 `index.html` 再跑测试；**提交前必须 `git checkout -- index.html`**（`index.html` 由总控统一构建）。
- 只跑自己的专项测试 + 相关旧测试；不要 push。
- 不改别人的文件、不碰 `version.js` / `sw.js` / `tools/build.mjs`。
- 提交前缀：`feat(v9-a): ...` / `feat(v9-b): ...` / `test(v9): ...`。

## 7. 验收命令（总控合并后）

```powershell
node tools/build.mjs
node tools/lint-content.mjs
node tools/check-v7-plot.mjs
node tests/v9-*.test.mjs
node tests/*.test.mjs
node tools/shots-v90.mjs
```
