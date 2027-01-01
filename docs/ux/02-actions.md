# 02 · 常用操作改版交接

## 基线与工作区

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 独立工作目录：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions`
- 分支：`ux/02-actions`
- 共同基线：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0）
- 版本文件：`version.js` 为 `10.0.0` / `chenyuan-v100-10.0.0`
- 未使用 V9 提交 `1d04e52`；未修改主工作区中的其他智能体改动；未推送、未发布、未修改 `index.html`。

## 变更文件

| 文件 | 用途 |
| --- | --- |
| `src/v10_ux_actions.js` | 新增 `CYUX.actions.html(s,h)` 与 `CYUX.actions.sync(s)`，只生成行内操作区并同步真实导航状态。 |
| `src/styles/ux-actions.css` | 行内操作区布局、手机两列、单页签命途标记、安全区、弹窗和提示层处理。 |
| `tests/ux-02-actions.test.mjs` | 独立模块契约、真实构建加载、三视口命中、读档刷新和事件分发测试。 |
| `docs/ux/02-actions.md` | 本交接文档。 |
| `reports/ux/02-actions/` | 测试日志、报告 JSON、三视口截图（该目录被 Git 忽略，需单独取证据包）。 |

## 接口与实现

### `CYUX.actions.html(s,h)`

- 返回唯一 `id="v10Dock"`、`role="region"`、`aria-label="常用操作"` 的行内 `<section>`。
- 四个原生 `button type="button"`，保留 `data-v10ui`：
  - `cultivate`：`吐纳一次` / `消耗时间，增加灵气`
  - `batch`：`闭关过月` / `先选时长`
  - `overview`：`玩法总览` / `查看已解锁玩法`
  - `achievements`：`成就图鉴` / `达成后自动记录`
- 首项副文案优先调用 `CYUX.time.cost(s)`；返回值支持字符串、数字或 `{ short, text, label, months, days }`。缺失、异常或空值时回退通用说明。
- 动态值使用本地转义函数或传入的 `h.esc`；不写 `innerHTML`，不创建导航 DOM，不绑定点击监听，不执行业务动作。
- 角色未创建或 `mortalDead` 时返回隐藏区块；`sync` 也会再次同步隐藏、禁用和 `aria-hidden`。

### `CYUX.actions.sync(s)`

- 只读取真实 `#bottomNav [data-nav]` 与角色 `created` / `mortalDead` 状态，不读取或改写 `currentTab`、`tabUnlocked`、`v55Tabs`、`data-nav`、`aria-current` 或解锁规则。
- 模式：
  - `off`：未创建角色或没有真实页签。
  - `single`：只有真实 `mingtu` 页签，`#bottomNav` 退出固定底栏，成为页面上方的行内“命途”标记。
  - `multi`：两个及以上真实页签，只保留真实 `#bottomNav` 这一条固定主导航。
- 测量实际导航遮挡高度并写入 `--cyux-nav-height`，同时记录 `--cyux-viewport-height`、`--cyux-keyboard-inset`。
- 监听 `resize`、`orientationchange`、`visualViewport.resize` 各一次；不使用 `setInterval` / `setTimeout`，不重复绑定业务点击监听。
- 弹窗打开时仅让背景中的真实导航和操作区不参与命中，不添加页面空白拦截层。
- 不创建第二套导航，不更改发布版本、离线构建、三主题或经济规则。

### 样式边界

- `#v10Dock.cyux-actions` 为 `position: static !important`，没有 fixed/absolute 悬浮胶囊，也没有默认高亮“修炼”。
- 手机为两列；桌面由 01 的 `#v10ActionsMount` 放入右栏。
- 主副文案完整显示，按钮最小触控高度为 62px（短屏 56px），宽度不小于 44px。
- `toast`、`#v4JumpChoices` 和主滚动区留白消费实际导航高度与键盘安全区；含跳转提示的 `.v4-page` 会临时解除动画变换，避免 fixed 提示被内容容器当作包含块。
- 三主题沿用 `--v10-*` 变量并带 fallback，不引入网络资源。

## 独立验证

### 已执行命令

```powershell
Set-Location 'E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions'
node --check src/v10_ux_actions.js
node --check tests/ux-02-actions.test.mjs
node tests/ux-02-actions.test.mjs
```

### 结果

- 语法检查通过。
- 测试结果：`77 passed, 0 failed`。
- 测试使用真实默认 `node tools/build.mjs` 临时产物加载模块，并额外做 `CY_PAYLOAD=0` 临时构建核对模块顺序；没有在仓库内生成或提交临时构建文件。
- 覆盖：单页签、两/三/四页签、部分解锁、读档、死亡、弹窗、toast、跳到选项提示、横竖屏、360×800、390×844、1440×900 的完整滚入与 `elementFromPoint` 中心/四边命中、三个查看入口不改时间、吐纳只调用一次现有 `cultivateStep`、刷新后唯一导航与唯一 Dock。
- 页面错误：`0 pageerror`；无未捕获脚本错误。

### 独立验证与整合验证的区别

- 本次是**独立验证**：测试在真实默认构建页面上加载 `CYUX.actions`，但操作区挂载点 `#v10ActionsMount` 由测试夹具按 01 约定创建；`src/styles/ux-actions.css` 由测试临时 `addStyleTag` 注入，因为 08 尚未把它登记到 `src/styles/manifest.json`。
- 本次**不是整页整合验证**：没有修改 `src/v10_ui.js`、`src/styles/manifest.json` 或 `index.html`，也没有声称 01 已完成调用、08 已完成 CSS 登记。整页联调通过后需另跑整合回归。

## 复现步骤

```powershell
Set-Location 'E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions'
node --check src/v10_ux_actions.js
node --check tests/ux-02-actions.test.mjs
node tests/ux-02-actions.test.mjs
```

测试会自动复制项目到系统临时目录并运行 `tools/build.mjs`，报告写入：

- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\actions-report.json`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\actions-test.log`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\build-default.log`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\build-inline.log`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\fixture-360x800.png`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\fixture-390x844.png`
- `E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\fixture-1440x900.png`

需要单独保留报告时，可设置 `UX02_REPORT_DIR` 指向工作区外目录后再运行测试。

## 待联调项

1. **01 号**：在 `src/v10_ui.js` 中调用 `CYUX.actions.html(s,h)`，把返回内容挂到 `#v10ActionsMount`；手机放入内容列，桌面放入右栏；在渲染、导航状态变化、读档、死亡和弹窗状态变化后调用 `CYUX.actions.sync(s)`。保留现有 `[data-v10ui]` 单次事件分发，不新增业务监听。
2. **08 号**：把 `src/styles/ux-actions.css` 登记到 `src/styles/manifest.json`，并按项目发布/离线缓存流程确认新样式随包发布。
3. **时间模块**：由对应模块提供 `CYUX.time.cost(s)`；未提供时本模块已回退通用副文案，不会阻塞启动。
4. **整合验证**：01/08 接线后重新跑真实整页，重点确认 `#v10ActionsMount` 在桌面右栏、单页签命途标记、toast/跳转提示、弹窗、横竖屏和死亡页的最终组合效果。

## 补丁与证据

- 可应用补丁：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\ux-02-actions.patch`
- 证据包：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-02-actions\reports\ux\02-actions\ux-02-actions-evidence.zip`

补丁只包含本职责的源码、样式、测试和文档变更；`reports/`、临时构建文件和其他工作区修改不进入补丁。
