# UX-03 首局引导与真实抉择计数

## 基线与工作目录

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 共同基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0）
- 分支：`ux/03-guide`
- 独立工作树：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide`
- 未提交、未推送、未发布，未改动 `index.html`、`version.js`、`src/v10_ui.js`、`src/v10_wire.js`。

## 接口语义

### `V34Destiny.sceneCount(s)`

返回传入存档对象 `s` 的**本世**已成功完成的真实剧情选择数，类型为非负整数。

- 持久化位置：`s.mingTu.sceneChoice`，包含 `version`、`lifeKey`、`count` 与旧档恢复元数据。
- 只在 `V34Destiny.chooseCurrentBranch()` 的 `runTrackedChoice` 成功结算路径更新一次。
- 普通成功结算在 `lastResult` 写好之后计数；`passAway` 特殊落幕也属于一次成功选择。
- 可重复事件每成功发生一次计一次，不按事件 id 去重。
- 选项不存在、`canRun` 条件不足、结算抛错、结算回合重入均不增加。
- 重绘、读档、`tick`、写 `life` / `season` / `guide` 手札、打开面板都不会增加。
- 模块内同步重入保护会拒绝结算期间再次进入 `chooseCurrentBranch`，只让外层成功路径计一次。
- `lifeKey` 绑定轮回数、代数、本世 `v55Story.startedAt` 与 `lifeSeed`；新世 key 不同会从 0 开始。
- 计数不依赖 `s.mingTu.book.length`，因此手札 200 条截断不会丢计数。

### `V34Destiny.peekCurrentScene(s)`

只读取 `s.mingTu.active` 指向的现有场景对象；不选择下一场景、不实例化动态场景，也不调用
`currentScene()`。供引导模块判断“当前已经渲染的场景”使用。

### `CYUX.guide.text(s)`

返回当前状态下的一条纯文本引导；无需显示时返回空字符串。返回内容不含 HTML、不换行，不替玩家选择。

判断顺序：

1. `s.mortalDead`：死亡提示；关闭教学时仍保留。
2. 紧急风险：`urgent` 场景、结果页破境按钮或有效余寿不超过 3 年；关闭教学时仍保留。
3. 教学关闭或旧引导 `skipped` / `legacy`：其余状态返回空字符串。
4. `s.mingTu.lastResult`：结果页提示点“继续这段人生”。
5. 已渲染待选场景：根据真实可选项状态，提示选择、补足条件或去命途展开排期剧情。
6. 已解锁修行页且灵气圆满：提示去“修行”冲击瓶颈。
7. 普通探索：提示按自己的节奏探索，不强制新手任务。

“有没有修行页”优先看当前底栏是否渲染 `cult`，其次看 `V55Story.tabUnlocked(s, 'cult')`；
没有修行入口时不会出现“点修行”或“去修行”的文字。

`text()` 调用时才读取 `V10Core`、`V55Story`、`V34Destiny`、`qiMax` 与当前 DOM，不在模块加载时绑定。
它不会调用 `V34Destiny.currentScene()`，不会生成新场景、注册监听器或定时器。

## 旧档恢复与限制

旧档没有 `s.mingTu.sceneChoice` 时，只做保守恢复：

1. 从最新手札记录向前找本世边界：`rebirth`、`inherit`、`mig` 或标题为“人生剧本 · …”的 `life`。
2. 有边界时，只统计边界之后剩余的 `type === 'scene'` 记录。
3. 无边界时，只统计带匹配 `lifeKey` 或明确晚于 `v55Story.startedAt` 的 `scene` 记录。
4. 若当前 `v10Story.stats.choices` 更高，则取该 V10 剧情线分项计数作为下界；它只覆盖 V10 剧情线，不作为全局真实抉择数使用。
5. 在 `sceneChoice` 中写入恢复标记、来源与限制说明。

无法恢复被 200 条上限截断且没有任何独立计数依据的历史选择；旧档恢复结果可能低于真实历史，但不会把人生剧本、季节、异象、指引或因果回响当抉择。

旧引导修复：

- `firstChoice` 与 `g_book` 都调用同一个 `sceneCount`。
- `g.steps.firstChoice` 若存在但本世计数为 0，会只删除这个误标；其他步骤、`skipped`、手札、季节与因果内容不动。
- 已完成旧目标通过 `goalDone` / `doneGoals` 保留，不扣旧奖励，也不会因手札长度再次发奖。
- `g_book` 标题改为“完成 3 次真实命途抉择”，奖励数值与既有奖励发放路径未改。
- 综合“故事”成就仍使用原来的 `book + bursts + chronicle + hype` 口径，没有替换成抉择数。

## 交接

### 给 01（`src/v10_ui.js`）

在需要显示首局引导的位置调用：

```js
const hint = window.CYUX && window.CYUX.guide && typeof window.CYUX.guide.text === 'function'
  ? window.CYUX.guide.text(state)
  : '';
```

`hint` 为空时不渲染提示节点；非空时作为纯文本渲染，不要当 HTML。重绘时重新调用即可，不要为此调用
`V34Destiny.currentScene()`，也不要自行判断 `book.length` 或复制教学开关逻辑。

### 给 04

需要“本世真实剧情选择数”时只调用 `V34Destiny.sceneCount(state)`：

- 不要用 `mingTu.book.length`。
- 不要把 `v10Story.stats.choices` 当全局计数。
- 不要用 V10 成就组 `story` 的综合故事值。
- 不要在 04 侧再次递增；所有真实成功路径已由 `runTrackedChoice` 统一计数。

## 验证

独立验证（真实模块、真实点击、临时构建产物）：

```powershell
Set-Location 'E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide'
$env:UX03_REPORT_DIR=(Resolve-Path reports\ux\03-guide).Path
node tests\ux-03-guide.test.mjs 2>&1 | Tee-Object -FilePath reports\ux\03-guide\test.log
```

结果：`39 passed, 0 failed`，真实页面 `0 pageerror`。测试脚本会在系统临时目录复制 `src/`、`content/`、`tools/`，
运行 `node tools/build.mjs` 后启动页面，因此不会把临时构建产物写回工作树。

语法检查：

```powershell
node --check src\v34_destiny.js
node --check src\v5_guidance.js
node --check src\v10_ux_guide.js
node --check tests\ux-03-guide.test.mjs
```

补充回归记录：临时构建后运行 `tests/v10-story.test.mjs`，日志中的断言全部为 `PASS`，但该既有测试在当前
Playwright/Chrome 环境收尾时卡在 `browser.close()`，因此不作为“命令正常退出”的通过证据；随后已恢复原始
`index.html` 并核对无差异。`tests/v5-systems.test.mjs` 因前一条收尾阻塞未启动。

## 待联调

- 01 尚未在 `src/v10_ui.js` 接线渲染 `CYUX.guide.text(state)`，因此没有宣称整页集成通过。
- 08 尚未统一登记任何新增 CSS；本次没有新增样式。
- 未运行发布脚本，未推送，未上线。

## 证据

- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\test.log`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\result.json`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\build.log`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\01-birth.png`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\02-second-choice.png`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide\reports\ux\03-guide\v10-story.log`
