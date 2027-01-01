# 《尘缘问道》UX 改版交付清单

## 1. 公共基线与最终状态

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 共同基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，`version.js` 为 `10.0.0` / `chenyuan-v100-10.0.0`）
- 最终整合目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration`
- 最终分支：`ux/08-integration`
- UX 功能发布提交：`8ce46fe333074efa2e754a14f605950fa6ae564d`，已快进合并到 `main`、推送到 `origin/main`，并发布到原 Surge 地址。发布记录回填文档提交在其后创建。
- 原总工作区：`E:\chenyuan-wendao-v3.2-pwa`
- 01–04 原工作区根：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\`；05–07 原工作区根：`C:\Users\ACER\.capy\worktrees\`。
- 01–07 全部真实取得、全部合入；没有缺失补丁。08 的整合改动已提交为 `8ce46fe333074efa2e754a14f605950fa6ae564d`、合并 `main`、推送 GitHub 并通过 `node tools/publish.mjs` 上线到 `https://chenyuan-wendao-888.surge.sh`。
- 删除文件：无。未手改 `index.html`；最终产物由 `node tools/build.mjs` 生成。

下表一行对应一位智能体。“最终整合路径”均给出实际绝对路径，并同时标注仓库相对路径。完整逐文件库存（包括全部报告、截图、日志、补丁和压缩包）见 `reports/ux/08-integration/delivery-files.md`，其中每个列出的文件均在最终工作树内实际存在。

## 2. 逐成员交付清单

| 编号 | 分支 | 提交或补丁 | 文件级改动 | 成员原工作区 | 最终整合目录实际绝对路径（相对路径） | 测试结果 | 截图与证据 | 遗留问题 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | `ux/01-home` | 无提交；原交接补丁 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-01-home\reports\ux\01-home\ux-01-home.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\01-home\ux-01-home.patch` | 改 `src/v10_ui.js`、`src/styles/style-8-v10.css`；增 `tests/ux-01-home.test.mjs`、`docs/ux/01-home.md`、`reports/ux/01-home/` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-01-home` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ui.js`（`src/v10_ui.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\style-8-v10.css`（`src/styles/style-8-v10.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-01-home.test.mjs`（`tests/ux-01-home.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\01-home.md`（`docs/ux/01-home.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\01-home\`（`reports/ux/01-home/`） | 原独立 75/0；最终复跑 75 通过 / 0 失败 | `reports/ux/01-home/01-birth-390x844-ink.png`、`02-theme-{ink,star,crimson}-390x844.png`、`03-home-1440x900.png`、`04-home-expanded-1440x900.png`、`05-other-page-1440x900.png`、`06-result-390x844.png`、`07-result-1440x900.png`、`result.json`、`test-run.txt`、`ux-01-home.patch`、`01-home-evidence.zip` | 原独立状态缺 02–07 的边界已由 08 整页补齐；无剩余遗留 |
| 02 | `ux/02-actions` | 无提交；原交接 `reports/ux/02-actions/ux-02-actions.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\02-actions\ux-02-actions.patch` | 增 `src/v10_ux_actions.js`、`src/styles/ux-actions.css`、`tests/ux-02-actions.test.mjs`、`docs/ux/02-actions.md`、`reports/ux/02-actions/` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_actions.js`（`src/v10_ux_actions.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-actions.css`（`src/styles/ux-actions.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-02-actions.test.mjs`（`tests/ux-02-actions.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\02-actions.md`（`docs/ux/02-actions.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\02-actions\`（`reports/ux/02-actions/`） | 原独立 77/0；最终复跑 77 通过 / 0 失败 | `reports/ux/02-actions/fixture-360x800.png`、`fixture-390x844.png`、`fixture-1440x900.png`、`actions-report.json`、`actions-test.log`、`build-default.log`、`build-inline.log`、`evidence-manifest.txt`、`ux-02-actions.patch`、`ux-02-actions-evidence.zip` | 原本等待 05 的真实耗时已由 05 交付；08 已将测试改为动态核对真实 `CYUX.time.cost()`；无剩余遗留 |
| 03 | `ux/03-guide` | 无提交；原交接 `reports/ux/03-guide/ux-03-guide.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\03-guide\ux-03-guide.patch` | 改 `src/v34_destiny.js`、`src/v5_guidance.js`；增 `src/v10_ux_guide.js`、`tests/ux-03-guide.test.mjs`、`docs/ux/03-guide.md`、`reports/ux/03-guide/` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-03-guide` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v34_destiny.js`（`src/v34_destiny.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v5_guidance.js`（`src/v5_guidance.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_guide.js`（`src/v10_ux_guide.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-03-guide.test.mjs`（`tests/ux-03-guide.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\03-guide.md`（`docs/ux/03-guide.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\03-guide\`（`reports/ux/03-guide/`） | 原独立 39/0；最终复跑 39 通过 / 0 失败 | `reports/ux/03-guide/01-birth.png`、`02-second-choice.png`、`build.log`、`build-worktree.log`、`git-state.txt`、`README.txt`、`result.json`、`test.log`、`v10-story.log`、`ux-03-guide.patch`、`ux-03-guide-evidence.zip` | 原独立等待 01 接线的边界已由 08 整页补齐；无剩余遗留 |
| 04 | `ux/04-story` | 无提交；原交接 `reports/ux/04-story/ux-04-code.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\04-story\ux-04-code.patch` | 改 `src/v34_ui.js`、`src/styles/manifest.json`；增 `src/styles/ux-story.css`、`tests/ux-04-story.test.mjs`、`docs/ux/04-story.md`、`reports/ux/04-story/` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-04-story` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v34_ui.js`（`src/v34_ui.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\manifest.json`（`src/styles/manifest.json`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-story.css`（`src/styles/ux-story.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-04-story.test.mjs`（`tests/ux-04-story.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\04-story.md`（`docs/ux/04-story.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\04-story\`（`reports/ux/04-story/`） | 原独立 44/0；最终复跑 44 通过 / 0 失败 | `reports/ux/04-story/ux-04-choice.png`、`ux-04-result.png`、`ux-04-second-choice.png`、`ux-04-final.png`、`ux-04-run.log`、`ux-04-run-final.log`、`ux-04-story.log`、`ux-04-code.patch`、`ux-04-story-evidence.zip` | 原改动的 `manifest.json` 上下文已由 08 合并为最终 13 条样式登记；无剩余遗留 |
| 05 | `ux/05-time` | 无提交；原补丁 `C:\Users\ACER\.capy\work\ux05-evidence-stage\reports\ux\05-time\ux-05-time.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\05-time\ux-05-time.patch` | 增 `src/v10_ux_time.js`、`src/styles/ux-time.css`、`tests/ux-05-time.test.mjs`、`docs/ux/05-time.md`、`reports/ux/05-time/` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZ6GBBQH27SXJVNVFDYY7\cy-ux-05-time` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_time.js`（`src/v10_ux_time.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-time.css`（`src/styles/ux-time.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-05-time.test.mjs`（`tests/ux-05-time.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\05-time.md`（`docs/ux/05-time.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\05-time\`（`reports/ux/05-time/`） | 原独立 164/0；最终复跑 164 通过 / 0 失败 | `reports/ux/05-time/` 的 13 张截图（`batch-panel-*.png`、`result-*.png` 等）、`test-output.log`、`test-report.json`、`build-check.log`、`manifest.md`、`ux-05-time.patch`、`ux-05-time-evidence.zip` | 原独立待 01 接线、08 登记已补齐；08 只把 9 个空 catch 改为显式 `void 0` 并同步禁用旧“批量推进”测试文案；无剩余遗留 |
| 06 | `ux/06-directory` | 无提交；原补丁 `C:\Users\ACER\.capy\work\ux06-evidence-stage\ux-06-directory.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\06-directory\ux-06-directory.patch` | 改 `src/v10_wire.js`、`src/v8_ui.js`；增 `src/v10_ux_directory.js`、`src/styles/ux-directory.css`、`tests/ux-06-directory.test.mjs`、`docs/ux/06-directory.md`、`reports/ux/06-directory/` | `C:\Users\ACER\.capy\worktrees\jam_01MB4QZZSP9PQEB4Y3TZ991Q4M\cy-ux-06-directory` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_wire.js`（`src/v10_wire.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v8_ui.js`（`src/v8_ui.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_directory.js`（`src/v10_ux_directory.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-directory.css`（`src/styles/ux-directory.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-06-directory.test.mjs`（`tests/ux-06-directory.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\06-directory.md`（`docs/ux/06-directory.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\06-directory\`（`reports/ux/06-directory/`） | 原独立 86/0；最终复跑 86 通过 / 0 失败 | `reports/ux/06-directory/overview-{new,rich-top,rich-all,star,crimson,dead}.png`、`links-{rich-top,rich-confirm,dead}.png`、`test.log`、`regression-*.log`、`capture.log`、`capture-ux06.mjs`、`ux-06-directory.patch`、`ux-06-directory-evidence.zip` | 原独立等待 01 面板接线与 08 CSS 登记已补齐；08 给 Windows Chromium 收尾加 2.5 秒上限并更新总览截图断言，不改业务断言；无剩余遗留 |
| 07 | `ux/07-achievements` | 无提交；原补丁 `C:\Users\ACER\.capy\worktrees\jam_01MB4R2N9XD69DC6MET0652QY7\cy-ux-07-achievements\reports\ux\07-achievements\07-achievements.patch`，最终归档 `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\07-achievements\07-achievements.patch` | 增 `src/v10_ux_achievements.js`、`src/styles/ux-achievements.css`、`tests/ux-07-achievements.test.mjs`、`docs/ux/07-achievements.md`、`reports/ux/07-achievements/` | `C:\Users\ACER\.capy\worktrees\jam_01MB4R2N9XD69DC6MET0652QY7\cy-ux-07-achievements` | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_achievements.js`（`src/v10_ux_achievements.js`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-achievements.css`（`src/styles/ux-achievements.css`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-07-achievements.test.mjs`（`tests/ux-07-achievements.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\07-achievements.md`（`docs/ux/07-achievements.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\07-achievements\`（`reports/ux/07-achievements/`） | 原独立 80/0、临时构建页 80/0；最终整页复跑 80 通过 / 0 失败 | `reports/ux/07-achievements/01-empty-top.png`、`02-hidden-only.png`、`02-hidden-placeholders.png`、`03-all-complete.png`、`theme-{ink,star,crimson}.png`、`small-longtext.png`、`keyboard-open.png`、`EVIDENCE.md`、`build.log`、`test-independent.log`、`test-built.log`、`07-achievements.patch`、`07-achievements-evidence.zip` | 原独立等待 01 接线与 08 CSS 登记已补齐；08 给 Windows Chromium 收尾加 2.5 秒上限，不改业务断言；无剩余遗留 |
| 08 | `ux/08-integration` | 功能提交 `8ce46fe333074efa2e754a14f605950fa6ae564d`；发布记录回填文档提交在其后创建 | 见下方“08 最终工作树文件”与 `reports/ux/08-integration/delivery-files.md` | 原总工作区 `E:\chenyuan-wendao-v3.2-pwa`；整合目录见左 | `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\08-integration.md`（`docs/ux/08-integration.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\manifest.md`（`docs/ux/manifest.md`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-08-integration.test.mjs`（`tests/ux-08-integration.test.mjs`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\`（`reports/ux/08-integration/`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\index.html`（`index.html`）<br>`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux-08-integration-delivery.zip`（`reports/ux-08-integration-delivery.zip`） | `ux-08-integration` 74/0；V10 acceptance 111/0；stage8 16/0；story 67/0；V80 UI 25/0；V9 acceptance 70/0；全部门槛 0 失败、0 未运行 | `reports/ux/08-integration/before/`、`after/`、`viewports/`、`shots-v100/`、各命令日志、`integration-evidence.json`、`delivery-files.md`、`reports/ux-08-integration-delivery.zip` | 无缺失补丁；已提交、已合并 main、已推送并已上线 |

## 3. 08 最终工作树文件

### 3.1 已跟踪文件的修改（17 个）

- `index.html` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\index.html`：最终离线单文件构建产物，仅由 `node tools/build.mjs` 生成。
- `src/styles/manifest.json` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\manifest.json`：登记五份 UX 样式。
- `src/styles/style-8-v10.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\style-8-v10.css`：01 首页响应式与结果/操作区兼容样式。
- `src/v10_ui.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ui.js`：01 公共接线，真实调用 actions/guide/time/directory/achievements 并保留回退。
- `src/v10_wire.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_wire.js`：06 真实入口发现，优先 `V8UI.pageEntries(s)`。
- `src/v34_destiny.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v34_destiny.js`：03 本世真实选择计数与场景读取。
- `src/v34_ui.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v34_ui.js`：04 待选、结算、继续与连点防护。
- `src/v5_guidance.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v5_guidance.js`：03 修正 `firstChoice` 与真实引导步。
- `src/v8_ui.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v8_ui.js`：06 导出真实 `pageEntries(s)`。
- `tests/v10-acceptance.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v10-acceptance.test.mjs`：08 整合后验收门槛，替换旧悬浮坞等冲突断言。
- `tests/v10-stage8.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v10-stage8.test.mjs`：08 空 catch 统计口径随显式兜底更新，不提高门槛。
- `tests/v10-story.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v10-story.test.mjs`：08 适配折叠后的剧本入口测试。
- `tests/v60-helpers.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v60-helpers.mjs`：08 浏览器解析兼容、清理挂起与共享夹具增强。
- `tests/v80-ui.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v80-ui.test.mjs`：08 兼容新版公共 UI 的旧入口回归。
- `tests/v80-world.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v80-world.test.mjs`：08 兼容新版公共 UI 的世界回归。
- `tests/v9-acceptance.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\v9-acceptance.test.mjs`：08 V9 老入口与旧测试兼容回归。
- `tools/shots-v100.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tools\shots-v100.mjs`：08 最终截图矩阵，更新为真实总览文案并保留 19 张/0 溢出门槛。

### 3.2 新增文件（28 个，另有报告目录）

- `src/styles/ux-achievements.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-achievements.css`：07 成就三主题、焦点与小屏样式。
- `src/styles/ux-actions.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-actions.css`：02 行内常用操作样式。
- `src/styles/ux-directory.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-directory.css`：06 总览与机缘样式。
- `src/styles/ux-story.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-story.css`：04 剧情待选与结果样式。
- `src/styles/ux-time.css` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\styles\ux-time.css`：05 吐纳、闭关与结果样式。
- `src/v10_ux_achievements.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_achievements.js`：07 只读成就图鉴模块。
- `src/v10_ux_actions.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_actions.js`：02 `CYUX.actions` 模块。
- `src/v10_ux_directory.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_directory.js`：06 `CYUX.directory` 模块。
- `src/v10_ux_guide.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_guide.js`：03 `CYUX.guide` 新手文本模块。
- `src/v10_ux_time.js` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\src\v10_ux_time.js`：05 `CYUX.time` 耗时、闭关与结果模块。
- `tests/ux-01-home.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-01-home.test.mjs`：01 首页独立/整合门禁，75 项。
- `tests/ux-02-actions.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-02-actions.test.mjs`：02 实际点击与可操作性门禁，77 项。
- `tests/ux-03-guide.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-03-guide.test.mjs`：03 首局计数与引导门禁，39 项。
- `tests/ux-04-story.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-04-story.test.mjs`：04 折数、结果与继续链路门禁，44 项。
- `tests/ux-05-time.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-05-time.test.mjs`：05 时间风险、取消与结算门禁，164 项。
- `tests/ux-06-directory.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-06-directory.test.mjs`：06 真实入口、分组、联动与只读门禁，86 项。
- `tests/ux-07-achievements.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-07-achievements.test.mjs`：07 进度、隐藏、三主题、键盘与转世门禁，80 项。
- `tests/ux-08-integration.test.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-08-integration.test.mjs`：08 五视口、真实点击、接线、老档、三主题、转世/死亡与离线验收，74 项。
- `tools/ux-08-baseline.mjs` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tools\ux-08-baseline.mjs`：改前真实开局采样脚本，产出三处旧版问题证据。
- `docs/ux/01-home.md` 至 `docs/ux/07-achievements.md` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\01-home.md` 等：七位成员交接与复现文档。
- `docs/ux/08-integration.md` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\08-integration.md`：本整合交付说明。
- `docs/ux/manifest.md` / `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\manifest.md`：本逐成员清单。

### 3.3 删除文件

无。旧悬浮坞断言被替换而不是删除功能；旧 V8/V9 入口、老存档与三主题均保留。

## 4. 实际测试与不变量

- 全部实际命令、通过/失败/未运行结果、五视口与功能覆盖见 `docs/ux/08-integration.md` 第 5 节和 `reports/ux/08-integration/*.log`。
- 最终结果：构建、内容 lint、剧情检查、01–08 的 `tests/ux-*.test.mjs`、V10 acceptance、stage8、V10 story、V80 UI、V9 acceptance、19 张截图、`git diff --check` 与七补丁顺序重放全部通过；失败 0，未运行 0。
- 最终构建：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\index.html`，2,416,478 字节。
- 最终交付包：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux-08-integration-delivery.zip`，归档全部 `reports/ux/`（七份补丁、成员证据包、截图、日志、报告与全文件库存）。
- 约束保持：0 岁自由开局、按经历解锁的命途/修行/人间/行囊、老存档、三主题、离线能力、原生 JS、动态转义、无额外全局定时器、无重复监听、不绕开解锁、不改经济平衡、版本号不变。

## 5. 最终核对路径

- 整合说明：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\08-integration.md`
- 逐成员清单：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\docs\ux\manifest.md`
- 整合验收测试：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\tests\ux-08-integration.test.mjs`
- 最终报告目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\`
- 全文件库存：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux\08-integration\delivery-files.md`
- 最终构建：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\index.html`
- 最终交付包：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-08-integration\reports\ux-08-integration-delivery.zip`

清单内的成员文件均已在最终整合目录核实存在；`reports/ux/08-integration/delivery-files.md` 对报告目录逐文件列出相对路径、绝对路径与用途。
