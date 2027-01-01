# UX-04 · 剧情选择与结算反馈

## 目标

读完一段故事，就能权衡得失，选完能说出发生了什么。

## 工作目录与基线

- 工作目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-04-story`
- 分支：`ux/04-story`
- 基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，已核对 `git rev-parse HEAD`）
- 创建方式：`git worktree add .worktrees\ux-04-story -b ux/04-story 71ccb273...`（主仓库保持干净，保留原有修改）

## 职责文件

| 文件 | 作用 |
| --- | --- |
| `src/v34_ui.js` | 改造 `renderMingTuPage`、`goalBarHtml`、`setupChoiceJump` 及新增辅助函数 |
| `src/styles/ux-story.css` | 新增：选择/结算排版样式 |
| `src/styles/manifest.json` | 登记 `ux-story.css`，让 `build.mjs` 装配 |
| `tests/ux-04-story.test.mjs` | 新增：整合验证测试 |

`activeNavTabs`、`renderNav` 及其余页面业务未改动；`data-page`、`#v4ChoiceBox`、`data-v4="chooseScene"`、原筛选顺序、`data-idx`、`canRun`、`continueLife`、`goBreakNow`、解锁入口、死亡分支全部保留。

## 主要改动

### 1. 待选页

- 当前事件为大标题（`.v4-scroll-title`），正文自然分段（`proseHtml`）。
- 岔路标题改为「你要怎么做？」，去掉「岔路在前」。
- 选项**先显示行动**（`label`），再显示结构化「得 / 失 / 耗时」芯片；只有 `sub` 的原文完整展示在副文本区。
- **三个选项等权**：移除第一项 `primary-choice` 假推荐。
- 禁用项：有 `canRunNote` 时写出具体原因，否则保持「条件尚不足」。
- 折数：优先用 03 的 `V34Destiny.sceneCount(state)`，未提供时回退为 `mingTu.book` 中 `type==='scene'` 的记录数；待选页显示「已完成数 + 1」，无法可靠判断时省略序号。

### 2. 结算页

- 先给概览块「所做 / 历时 / 所得 / 新去处」，仅使用 `lastResult` 真实字段（`choice`、`months`、`gains`、`nextId`），不重复预告。
- `months` 为 0 或缺失时显示「事发即落」，不凭空补数字。
- 「继续这段人生」用 `continue` 类加大按钮，容易找到；破境（`goBreakNow`）与死亡分支文案原样保留。

### 3. 手札与折叠

- 手札标题改为「命途手札 · 共 N 条记录」，不再写「落笔 N 笔」。
- 手札、剧本（`V57Saga` / `V7Plot`）仍用 `<details>` 折叠，保留原有注入锚点。
- 保留四时与山河历览入口（`goalBarHtml`），收短状态区。

### 4. 跳转签

- `setupChoiceJump` 逻辑不变；`#v4JumpChoices` 用 `max-width` 限制，长故事跳转提示不盖住选项。

### 5. 连点防护

- `chooseScene` 分支：已有 `lastResult` 时拒绝再选；点击成功后立即禁用按钮，防止同步连点重复结算。

## 实现约束

- 未改写任何剧情权重、奖励或存档逻辑；未触碰 `v6_origin.js`、`v34_destiny.js` 的返回值。
- 未新增全局定时器、未重复监听；动态内容经 `E()` 转义。
- 未手改 `index.html`、未改发布版本、不推送不上线。

## 可复现步骤

```powershell
cd E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-04-story

# 1. 构建（生成临时 index.html，仅用于本地测试）
node tools/build.mjs

# 2. 运行整合验证测试
node tests/ux-04-story.test.mjs
```

## 测试结果

- 命令：`node tests/ux-04-story.test.mjs`
- 结果：**44 通过 / 0 失败**
- 日志：`reports\ux\04-story\ux-04-run.log`、`reports\ux\04-story\ux-04-story.log`
- 截图：`reports\ux\04-story\ux-04-choice.png`、`ux-04-result.png`、`ux-04-second-choice.png`、`ux-04-final.png`

覆盖：三条出生路线首折、长文本分段、缺失字段、0 个月、禁用项、解锁、破境、死亡分支、连点；以及「第 1 折选择 → 第 1 折结算 → 第 2 折待选」全流程，并用同一存档核对选择未错位、无额外结算（时间只前进一次）。

## 独立验证 vs 整合验证

- **独立验证**：本次测试通过 `node tools/build.mjs` 生成临时产物，用 Playwright 打开真实构建页面、调用真实 `V34Destiny` / `renderGame` 模块，属整合级验证（真实页面 + 真实模块 + 夹具场景）。
- **未接线项**：03 的 `V34Destiny.sceneCount(state)` 在当前基线尚未交付，本次实现按约定走保守回退（`type==='scene'` 记录数）；一旦 03 接线，序号会自动优先采用 `sceneCount`，无需改本代码。

## 待联调项

- 03 的 `V34Destiny.sceneCount(state)` 交付后联调序号口径，确认折数与 03 完全一致。
- 全页整页回归（首页/修行/人间/行囊与 01/02/03 的边界）由整合方（08）统筹，本智能体仅负责剧情选择与结算区域。
