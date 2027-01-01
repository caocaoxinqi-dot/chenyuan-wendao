# UX 01 命途首页与响应式布局交接

## 基线与工作区

- 仓库：`caocaoxinqi-dot/chenyuan-wendao`
- 基线提交：`71ccb273d2712c53c5d9f69d67a494932a82aca0`（V10.0.0，`version.js` 为 `10.0.0` / `chenyuan-v100-10.0.0`）
- 分支：`ux/01-home`
- 独立工作树：`E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-01-home`
- 未创建提交、未推送、未上线；交付前未改动 `index.html`、`version.js`、`sw.js` 或其他责任人源码。
- 基线已从 GitHub `origin/main` 核对；不是 V9 的 `1d04e52`。

## 职责范围

仅修改以下职责文件：

- `src/v10_ui.js`
- `src/styles/style-8-v10.css`
- `tests/ux-01-home.test.mjs`
- `docs/ux/01-home.md`
- `reports/ux/01-home/`（Git 忽略的截图、日志与证据）

## 实现摘要

- `#brandSub` 缩为“姓名 · 境界”单行省略；`#v10NowBar` 改为“年龄 · 地点 · 日期 + 一句行动提示”，移除“此刻/下一步”双行、吐纳按钮及重复入口。
- 命途首页顺序为提示、标题、正文、如何选择、选项、常用操作、次要资料。手机一栏，角色状态大卡不占首屏；桌面 1024px 起两栏。
- 1440px 实测主栏 680px、侧栏 320px；1024px 实测主栏 639px、侧栏 297px；1023px 以下回到单栏。两栏规则用 `body.v10-ux-home` / `body.v10-ux-result` 限定，切到其他页面会移除类并恢复原 640px 主栏约束。
- 结果页把 `.v6-change-box` 与 `.v6-result-actions` 移到正文前；没有真实变化时显示“此折无数值变化，但命途已向前”，不伪造数值。
- 手札、人生剧本、详细属性、法相、山河历法收纳进可展开区；保留 `#v4ChoiceBox`、`.v6-result-actions`、`.v53-goal-bar` 等原锚点。
- 常用操作改由 `#v10ActionsMount` 页面内挂载。旧 `#appShell > #v10Dock` 浮条会被清理；其他页面内容区可自行挂载，不会被误删。
- `V10UI.refresh`、`renderRestore` 与完整 `renderGame` 保留 `appMain.scrollTop`、焦点描述和折叠状态；页面签名变化时先还原原节点再重建，公共 ID 始终只有一份。
- 保留水墨、朱印、三主题；命途页弱化重复山形。三主题的提示、选项、常用操作、折叠标题与结果变化标题均按 4.5:1 文字对比度覆盖。

## CYUX 接线

- 只读辅助对象固定为 `{ esc, fmtNum, qiMax, remainYears, realmName, ageLabel, locName, dateLabel, panelWrap }`，并已冻结。
- 02：优先调用 `CYUX.actions.html(s,h)`；初始、切页、死亡与主内容就位后调用 `CYUX.actions.sync(s)`。重复刷新不重写已有 `#v10Dock`，未交付时走安全回退。
- 03：命途提示与玩法总览安全回退使用 `CYUX.guide.text(s)`，纯文本转义；遵循现有 onboarding 开关，关闭后不再调用 guide。
- 04：保留 `#v4ChoiceBox`、`.v6-result-actions` 等原锚点。
- 05–07：`directory.overview`、`directory.links`、`time.batch`、`time.result`、`achievements.panel` 均接收完整 `panelWrap`；标题统一为“玩法总览 / 机缘详情 / 闭关过月 / 闭关小结 / 成就图鉴”。
- `runBatch` 的真实结果对象原样传入 `time.result`；未复制结算函数，保留 `doCultivate`、`doLinkRun`、`openEntry` 与 `runBatch` 原业务入口。

## 可复现验证

为避免临时构建产物污染独立工作树，本次把工作树复制到临时副本后构建、测试：

```powershell
$src = 'E:\chenyuan-wendao-v3.2-pwa\.worktrees\ux-01-home'
$tmp = 'E:\chenyuan-wendao-v3.2-pwa\.ux01-build'
# 排除 .git、reports、node_modules 后复制到 $tmp
Set-Location $tmp
node tools/build.mjs
node tests/ux-01-home.test.mjs
```

工作树内静态检查：

```powershell
Set-Location $src
node --check src/v10_ui.js
node --check tests/ux-01-home.test.mjs
git diff --check
```

本次实际结果：

- `node --check src/v10_ui.js`：通过
- `node --check tests/ux-01-home.test.mjs`：通过
- `git diff --check`：通过
- `node tools/build.mjs`（临时副本）：`Built index.html: 2353967 bytes (2.24 MB), 2 inline scripts verified`
- `node tests/ux-01-home.test.mjs`（临时副本）：`UX01Home: 75 passed, 0 failed`
- 浏览器实测：390×844 首屏首个选项完整可见；1440×900 主栏 680、侧栏 320；1024px 双栏；1023px 单栏；三主题、结果页、反复弹窗、继续人生、切页与死亡同步分支均无 pageerror、无外部请求。

## 独立验证与整合验证边界

- 独立验证：真实 `v10_ui.js` 在未提供 `window.CYUX` 时使用安全回退，覆盖出生页、结果页、三主题、响应式、焦点/滚动/展开保护、反复弹窗与继续人生。
- 接口验证：测试夹具注入 `window.CYUX`，验证 02–07 约定的 `actions`、`guide`、`time`、`directory`、`achievements` 调用、转义、真实 `runBatch` 结果与同步时机。
- 尚未完成整合验证：基线中没有 02–07 交付模块；夹具通过不等于真实模块整页接通。08 合入后必须在同一构建中再跑整页测试。
- 本次未运行全仓回归；`tests/v10-acceptance.test.mjs` 仍含旧版“此刻/下一步”和悬浮坞断言，与本次体验改版目标冲突，应由 08/总控在整合时更新，未修改该文件。
- 本次没有改动 Service Worker；安全回退整页无外部请求，构建通过，但没有把“未联网重载”列为已执行测试。

## 证据

- 截图与结构化日志：`reports/ux/01-home/`
- 可应用补丁：`reports/ux/01-home/ux-01-home.patch`
- 证据包：`reports/ux/01-home-evidence.zip`

## 待联调

1. 02 合入真实 `CYUX.actions` 后，确认宽屏侧栏与手机选项后挂载点、`sync` 在初始/切页/死亡的回调。
2. 03 合入真实 guide 后，确认总览与命途文案一致，onboarding 关闭时不显示新手引导。
3. 05–07 合入真实 panelWrap 后，确认五个统一标题、关闭返回机制与真实闭关结果对象。
4. 08 更新旧验收断言，完成真实模块整页构建与发布前回归；保持 V10 基线、三主题、老存档与按经历解锁。
