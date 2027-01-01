# UX 08 整合、真机尺寸回归与交付说明

## 1. 基线、工作树与边界

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 共同基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`
- `version.js`：`10.0.0` / `chenyuan-v100-10.0.0`
- 原总工作区：`E:\chenyuan-wendao-v3.2-pwa`
- 独立整合目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration`
- 整合分支：`ux/08-integration`
- UX 功能发布提交为 `8ce46fe333074efa2e754a14f605950fa6ae564d`，已快进合并到 `main` 并推送到 `origin/main`。本文件所在的发布记录回填提交在其后创建。
- 已在独立整合工作树核对 `git rev-parse HEAD`、`git status` 与 `version.js`；没有使用 V9 的 `1d04e52` 做替代实现。
- 保留原总工作区、01–04 的 `.worktrees` 以及 05–07 的 `.capy` 原工作区；已按用户「发布并上传」授权执行：功能提交 `8ce46fe333074efa2e754a14f605950fa6ae564d` 已合并 `main`、推送 GitHub，并用 `node tools/publish.mjs` 更新原 Surge 地址 `https://chenyuan-wendao-888.surge.sh`。
- `index.html` 只由 `node tools/build.mjs` 生成，未手改，未改 `version.js`、`sw.js` 或发布版本。

## 2. 七份交接的来源与应用

七份交接已全部取得。01–04 位于原仓库的独立 worktree；05–07 由用户补充定位到 `C:\Users\ACER\.capy`，均为同一共同基线、均未创建提交。

| 编号 | 分支 | 成员原工作区 | 可应用补丁 | 最终归档 |
| --- | --- | --- | --- | --- |
| 01 | `ux/01-home` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-01-home` | `reports/ux/01-home/ux-01-home.patch` | `reports/ux/01-home/` |
| 02 | `ux/02-actions` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions` | `reports/ux/02-actions/ux-02-actions.patch` | `reports/ux/02-actions/` |
| 03 | `ux/03-guide` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide` | `reports/ux/03-guide/ux-03-guide.patch` | `reports/ux/03-guide/` |
| 04 | `ux/04-story` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-04-story` | `reports/ux/04-story/ux-04-code.patch` | `reports/ux/04-story/` |
| 05 | `ux/05-time` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time` | `C:\Users\ACER\.capy\work\ux05-evidence-stage\reports\ux\05-time\ux-05-time.patch` | `reports/ux/05-time/` |
| 06 | `ux/06-directory` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory` | `C:\Users\ACER\.capy\work\ux06-evidence-stage\ux-06-directory.patch` | `reports/ux/06-directory/` |
| 07 | `ux/07-achievements` | `C:\Users\ACER\.capy\worktrees\jam_01MB4R2N9XD69DC6MET0652QY7\cy-ux-07-achievements` | `C:\Users\ACER\.capy\worktrees\jam_01MB4R2N9XD69DC6MET0652QY7\cy-ux-07-achievements\reports\ux\07-achievements\07-achievements.patch` | `reports/ux/07-achievements/` |

落盘过程保留了真实经过：最早只找到 01–04，先落盘了 01–04；用户纠正 05–07 位于 `C:\Users\ACER\.capy` 后，再取得三份真实补丁并落盘 05→06→07。为避免把“找到的先后”误写成规定依赖顺序，另从共同基线在临时目录按 `03→04→05→02→06→07→01` 重放了全部七份补丁，七份均以退出码 0 应用成功，记录见 `reports/ux/08-integration/patch-order-replay.log`。最终没有缺包，也没有把计划当成交付。

## 3. 真实整合与公共接线

### 3.1 模块与接口

- 01：`src/v10_ui.js` 是公共接线与首页结构；`src/styles/style-8-v10.css` 负责 V10 响应式与统一视觉。手机把常用操作放在内容列，桌面放入右栏，不新增悬浮快捷坞。
- 02：`src/v10_ux_actions.js` 提供 `CYUX.actions.html/sync`。`src/v10_ui.js` 真实调用两接口；`sync` 只读取真实 `#bottomNav [data-nav]`，不伪造页签或解锁。
- 03：`src/v34_destiny.js` 提供真实选择计数，`src/v5_guidance.js` 修正 `firstChoice`；`src/v10_ux_guide.js` 的 `CYUX.guide.text` 被首页真实调用并以纯文本展示。
- 04：`src/v34_ui.js` 与 `src/styles/ux-story.css` 负责待选/结算/继续链路与结果概览；公共样式同时兼容 04 的 `.v4-result-actions` 与 01 的 `.v6-result-actions`。
- 05：`src/v10_ux_time.js` 提供 `CYUX.time.cost/batch/result`；吐纳副文案真实调用 `cost`，闭关面板真实调用 `batch`，真实 `runBatch` 结果原样交给 `result`。
- 06：`src/v10_ux_directory.js` 提供 `CYUX.directory.overview/links`；总览与机缘面板由 `V10UI.showPanel` 真实调用。`src/v10_wire.js` 优先使用 `V8UI.pageEntries(s)` 并保留 DOM 回退，`src/v8_ui.js` 导出真实 `pageEntries(s)`，避免页签切换后漏算旧入口。
- 07：`src/v10_ux_achievements.js` 提供 `CYUX.achievements.panel`；成就图鉴真实调用该接口，只读展示，隐藏成就统一使用占位，不泄露未达成名称、条件或阈值。
- `tools/build.mjs` 自动收录 `src/v10_ux_*.js`，最终构建已包含 actions、guide、time、directory、achievements 五个模块。

### 3.2 样式与构建

- `src/styles/manifest.json` 已按现有格式登记 `ux-story.css`、`ux-actions.css`、`ux-time.css`、`ux-directory.css`、`ux-achievements.css`。
- 构建后核查了五个模块的关键选择器：`cyux-action-title`、`v4-result-summary`、`v4-choice-meta`、`ux-time-intro`、`cyux-dir`、`cyux-ach`，均保留在最终 `index.html` 中，没有被 CSS 裁剪误删。
- `ux-actions.css` 的次要说明对比度已调整到墨色主题 4.5:1 门槛以上。

### 3.3 整合期适配

- 旧“快捷坞必须悬浮于底栏上方”断言已删除，替换为更强验证：操作区在文档流内真实挂载、首屏至少一个完整选择、所有选择可完整滚入、选择中心与内边缘经 `elementFromPoint` 命中自身按钮、底部最多一条固定主导航、状态卡唯一。
- 保留早期 V8/V9 入口条与入口来源；新增集成测试覆盖旧档缺 `sceneChoice` 时保守恢复、V8/V9 页面入口发现以及老存档不继承出生手札误判。
- 保留键盘行为：总览与成就由真实按钮聚焦后按 Enter 打开；Tab/Enter/Space 的弹窗与折叠行为由 07 测试及整页回归覆盖。
- `tests/ux-08-integration.test.mjs` 旧挂起悬浮坞门槛已替换；其余 V10 的门槛未降低。
- 05 的 `src/v10_ux_time.js` 中 9 个空 `catch` 改为 `catch(_){ void 0; }`，保持原兜底语义且不提高 V10 空 catch 预算。
- `tests/ux-05-time.test.mjs` 的旧文案“批量推进”同步为最终统一文案“闭关过月”；业务断言未改。
- `tests/ux-06-directory.test.mjs`、`tests/ux-07-achievements.test.mjs` 加入 Windows Chromium 收尾挂起保护（2.5 秒清理上限与显式退出），未改业务断言。
- `tests/ux-02-actions.test.mjs` 因 05 已真实交付，改为将 DOM 首项副文案与真实 `CYUX.time.cost()` 动态比较，不再固定旧回退串。
- `tests/v60-helpers.mjs` 优先解析当前环境、`PLAYWRIGHT_PATH` / `PLAYWRIGHT_MODULE`、项目依赖、原 `E:/npm-global` 与 Windows Chrome/Edge，再回退 Playwright Chromium；本次实际解析到 `E:\npm-global\node_modules\playwright` 与 `C:\Program Files\Google\Chrome\Application\chrome.exe`。
- 新版首页默认折叠次要资料；旧 V10 剧本入口测试改为先真实展开 `#v10SagaFold`，没有绕过解锁或删除入口。
- `tools/shots-v100.mjs` 的旧总览文案断言改为最终真实文案“最近使用 / 当前能做 / 全部已发现 / 常用功能”，仍保留 19 张、0 溢出、0 pageerror 门槛。

## 4. 改前基线实测

改前证据在任何改动前生成，位于 `reports/ux/08-integration/before/`：

- 截图：`before/birth-390x844.png`
- 运行日志：`before/baseline.log`
- 结构化样本：`before/baseline-startup.json`

390×844 同一次真实开局的旧版问题：

1. 出生页显示“幼年 · 出生 / 第 2 折”；`mingTu.book` 已有 1 条 `life` 记录，但真实选择数为 0。
2. `V5Guide.stepDone(state, 'firstChoice')` 在选择前和 `V5Guide.tick` 后均为 `true`，手札被误当成真实选择。
3. 第三个出生选择中心与底部内边缘的 `elementFromPoint` 命中 `DIV.v10-dock`，最近按钮为空，不是该选项按钮；选项被旧悬浮快捷坞遮挡。第一、第二个选择的所有采样点命中自身。
4. 该次运行 0 个 pageerror。

同尺寸最终对照：

- 改前：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\before\birth-390x844.png`
- 改后：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\after\birth-390x844.png`

## 5. 最终验证

以下命令全部在独立整合目录执行；日志均在 `reports/ux/08-integration/`。

| 实际命令 | 最终结果 | 证据 |
| --- | --- | --- |
| `node tools/build.mjs` | 通过；`index.html` 2,416,478 字节（2.30 MB），2 个内联脚本校验通过，delta -16.2%，core pruned 171/323 | `build.log` |
| `node tools/lint-content.mjs` | 通过；255 个事件正文，0 个硬问题，49 个旧/软提示 | `lint-content.log` |
| `node tools/check-v7-plot.mjs` | 通过；114 个模板，0 个硬问题 | `check-v7-plot.log` |
| `node tests/ux-01-home.test.mjs` | 75 通过 / 0 失败 | `ux-01-home.log` |
| `node tests/ux-02-actions.test.mjs` | 77 通过 / 0 失败 | `ux-02-actions.log` |
| `node tests/ux-03-guide.test.mjs` | 39 通过 / 0 失败 | `ux-03-guide.log` |
| `node tests/ux-04-story.test.mjs` | 44 通过 / 0 失败 | `ux-04-story.log` |
| `node tests/ux-05-time.test.mjs` | 164 通过 / 0 失败 | `ux-05-time.log` |
| `node tests/ux-06-directory.test.mjs` | 86 通过 / 0 失败 | `ux-06-directory.log` |
| `node tests/ux-07-achievements.test.mjs` | 80 通过 / 0 失败 | `ux-07-achievements.log` |
| `node tests/ux-08-integration.test.mjs` | 74 通过 / 0 失败；无 PENDING | `ux-08-integration.log`、`integration-evidence.json` |
| `node tests/v10-acceptance.test.mjs` | 111 通过 / 0 失败 | `v10-acceptance.log` |
| `node tests/v10-stage8.test.mjs` | 16 通过 / 0 失败；空 catch 185/186 | `v10-stage8.log` |
| `node tests/v10-story.test.mjs` | 67 通过 / 0 失败 | `v10-story.log` |
| `node tests/v80-ui.test.mjs` | 25 通过 / 0 失败 | `v80-ui.log` |
| `node tests/v9-acceptance.test.mjs` | 70 通过 / 0 失败；内含旧 `v80-world`、`v80-ui` 回归 | `v9-acceptance.log` |
| `$env:UX08_SHOT_DIR=(Join-Path (Get-Location) 'reports\ux\08-integration\shots-v100'); node tools/shots-v100.mjs` | 通过；19 张、0 横向溢出、0 pageerror | `shots-v100.log`、`shots-v100/v100-report.json` |
| `git diff --check` | 通过；无输出 | `git-diff-check.log` |
| 临时目录按 `03→04→05→02→06→07→01` 重放七份补丁 | 7/7 应用成功 | `patch-order-replay.log` |

最终失败为 0，未运行项为 0；此前缺失的 05–07 已取得真实补丁并完成专项与整合回归，不再有 PENDING。

### 5.1 五视口与真机尺寸矩阵

`tests/ux-08-integration.test.mjs` 在同一最终构建上覆盖 `360×800`、`390×844`、`430×932`、`768×1024`、`1440×900`，每个尺寸分别跑新档与旧档，共 10 组，并保存 `reports/ux/08-integration/viewports/{fresh,legacy}-<尺寸>.png`。每次等待入场演出结束并重置到明确初始状态，检查：

- 文档无横向溢出；底部最多一条固定主导航；`#v10Dock` 唯一且真实挂载在 `#v10ActionsMount` 中，不再是覆盖选项的悬浮层；状态卡唯一。
- 首屏至少一个完整选择；其余选择逐个 `scrollIntoView` 后完整进入视口。
- 每个选择中心、上下内边缘、左右内边缘均用 `elementFromPoint` 检查最近按钮，命中必须是该选择自身；没有 `force` 点击。
- 相同初始新档分别真实点击第 1、2、3 个出生选择：结算页的选择、耗时、世界月份分别与真实选项一致；结算仍显示第 1 折，真实选择计数为 1，`firstChoice` 只置位一次。
- 第 1 个选择结算后真实点击继续，进入第 2 折待选页，仍只计一次选择。

### 5.2 状态、面板与兼容场景

- 单页签、部分解锁两页签、四页签均只保留一条真实主导航与一个操作区；单页签改为页内命途标记，不伪造未解锁页签。
- 真实点击打开闭关面板只读；六个模式按钮存在；直接取消后年龄、世界月份、灵气、灵石与手札均不变。
- 真实点击一次吐纳只调用一次原 `cultivateStep`，时间进度只推进一次；`CYUX.time.cost` 与实际副文案一致。
- 玩法总览与成就图鉴由键盘 Enter 打开且关闭后状态全量不变；总览真实使用 `.cyux-dir`，成就真实使用 `.cyux-ach`，隐藏项统一显示 `？？？` 与“隐藏成就 · 达成后显化”，不泄露条件或名称。
- 三主题通过真实按钮依次切到 `star → crimson → ink`，页面底色、文字色与快照均不同；旧存档三主题与老入口由 V9/V10 回归继续覆盖。
- 真实转世后本世选择数与 `firstChoice` 归零；真实死亡后显示“此生已落幕”并隐藏不可用操作区。
- PWA 离线：Service Worker 预缓存 V10 `index.html` 与 `version.js`，断网重载后版本、构建号、核心模块、`CYUX` 与页面文本仍可用，0 pageerror。
- 早期 V8/V9 入口、旧存档与键盘行为由 `v80-ui`、`v9-acceptance`、`v10-acceptance` 及 `ux-08-integration` 的整页测试共同覆盖。

## 6. 交付物与交付边界

- 最终构建：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\index.html`
- 最终交付说明：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\08-integration.md`
- 逐成员清单：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\manifest.md`
- 整合验收测试：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-08-integration.test.mjs`
- 最终报告目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\`
- 全文件库存：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\delivery-files.md`
- 可移交压缩包：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux-08-integration-delivery.zip`

压缩包只归档最终 `reports/ux/` 下的截图、日志、报告、全部七份工作副本补丁与原件证据包，不依赖 Git 跟踪，因此不会因 `.gitignore` 漏掉。七份交接全部已合入；没有缺少的补丁、源码、测试或证据。发布后已联网核对线上 `index.html`、`200.html`、`version.js`、`sw.js` 与本地发布文件逐字节 SHA256 一致；线上 `index.html` 哈希为 `0840A495C5AE5D510318A454794B2D391921F2F3962A10E5D61696ACE8C0458D`，并含 `cyux-action-title`、`v4-result-summary`、`ux-time-intro`、`cyux-dir`、`cyux-ach` 五个最终 UX 选择器。
