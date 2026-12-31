# 《尘缘问道》V10.0 整合报告

> 版本：`10.0.0` / `chenyuan-v100-10.0.0`  
> 结论：**七线源码已全部合入并完成构建与全量回归**；已提交推送至 GitHub `main`，并发布到原 Surge 地址。

## 1. 七线整合结果

| 业务线 | 公开 API | 实际源码 | 旧模块增量 | 状态 |
| --- | --- | --- | --- | --- |
| 逆天改命 | `V10Story` | `v10_lives_data.js`、`v10_sagas_a/b/c.js`、`v10_events_data.js`、`v10_story.js` | `src/v7_plot.js` 三处钩子（落定、卡片、tick） | 已合入 |
| 万古红尘 | `V10People` | `v10_people_data.js`、`v10_people.js` | `src/v9_crew.js` | 已合入 |
| 诸天远征 | `V10Explore` | `v10_map_data.js`、`v10_dungeon_data.js`、`v10_treasure_data.js`、`v10_explore.js` | `src/v9_secret.js` | 已合入 |
| 一剑开天 | `V10Combat` | `v10_combat.js`、`v10_skills_data.js`、`v10_bosses_data.js` | `src/v9_arena.js` | 已合入 |
| 万宗争霸 | `V10Sect`、`V10War` | `v10_sect.js`、`v10_sect_data.js`、`v10_war.js` | 通过 `V10Sect.syncCompat` / `V10Wire` 兼容 `V9Sect`，`src/v9_sect.js` 未改 | 已合入 |
| 富甲诸天 | `V10Craft`、`V10Economy`、`V10Estate`、`V10Items`、`V10Auction` | `v10_items.js`、`v10_craft.js`、`v10_economy.js`、`v10_estate.js`、`v9_auction.js` 末尾 `V10Auction` | `src/v9_auction.js` | 已合入（来自 `v10-economy-feat.patch`） |
| 公共层 | `V10Core`、`V10Wire`、`V10UI` | `v10_core.js`、`v10_wire.js`、`v10_ui.js`、`styles/style-8-v10.css` | `v5_save_manager.js` 等既有桥接 | 已合入 |

`V10Core` 现在注册 10 个业务 API：`V10Story`、`V10People`、`V10Explore`、`V10Combat`、`V10Sect`、`V10War`、`V10Craft`、`V10Economy`、`V10Estate`、`V10Items`。其中前 9 个提供统一生命周期与面板，`V10Items` 是纯数据表（无 `ensure/tick/visible/panelHtml/openPanel`）。

## 2. 源码来源与合入方式

- 逆天改命、万古红尘、诸天远征：从本地智能体工作树取得源码与测试，合入主工作树；同时保留各自的数据文件与接入说明。
- 富甲诸天：应用用户提供的 `v10-economy-feat.patch`，包含 `v10_items.js`、`v10_craft.js`、`v10_economy.js`、`v10_estate.js`、`v9_auction.js` 增量、两份测试与报告。
- 一剑开天、万宗争霸、公共层：沿用仓库内已有的 V10 实现。
- 旧模块增量：实际修改 `v7_plot.js`、`v9_crew.js`、`v9_secret.js`、`v9_arena.js`、`v9_auction.js`；`v9_sect.js` 保持原样，V9Sect 兼容在 `V10Sect` 内完成。
- 已执行 `git commit` / `git push`；可合并补丁与静态资源包仍在 `reports/` 生成。

## 3. 整合中修复的关键问题

- **开局误触人生**：`V10Story.ensure` 在剧本尚未选定（`v55Story.startedAt` 未设置）时不再自动创建随机人生，避免 `V10UI` / `V10Wire` 提前消耗用户选择。
- **构建顺序**：`tools/build.mjs` 的 `V10_DATA_MODS` 纳入 `v10_sagas_a/b/c.js`，确保剧情线数据先于 `v10_story.js` 加载。
- **样式 ID 冲突**：Story/People/Explore 原先共用 `#v10Styles`，构建后基础主题占用了该 ID，三套模块样式被跳过，探索地图节点退回默认按钮宽度。现改为 `v10StoryStyles` / `v10PeopleStyles` / `v10ExploreStyles`。
- **死亡门禁扩展**：`V10Wire` 的 `DEAD_GUARDS` 覆盖 Story、People、Explore、Craft、Economy、Estate；`V10Story.checkEndings` 保留可调用，以处理死亡结局。
- **随机场景对象泄漏**：`V34Destiny.SCENES` 的生成对象改为有界保留并回收；`v53-freedom` 不再需要 `--max-old-space-size`，连续 200 场景仅保留 60 个生成对象。
- **难度收益取整**：`V34Systems.gainForOnce` 先取整基础收益再乘难度成长倍率，避免低境界时标准与争锋被取整成同一数值。
- **测试基线更新**：`v53-freedom` 与 `v54-world` 的体积预算统一为 2.5 MiB；`v10-acceptance` 改为断言七线全部存在并已注册；`v53` 跑商盈亏按逐笔 `profit` 计算，避免 V10 月度经营收入混入同城倒卖测试。

## 4. 测试与模拟结论

- 全量回归：**57 个测试脚本全部通过，0 失败，累计 1886 条断言通过**；逐脚本结果见 `reports/v10-full-regression.json`，原始日志见 `reports/v10-full-regression.log`。
- V10 专项：Acceptance 102、Combat 46、Craft 72、Economy 87、Explore 99、People 108、Sect 13、Stage8 16、Story 67、War 14，共 624 条断言通过。
- 1000 世模拟：0 错误、0 停滞、0 滚雪球、0 异常；V10 战斗/联动/宗门建设/宗门战争均覆盖 1000/1000 世。跑商对照已改为独立交易账本，买入/卖出/订单交付按实际现金流记账并隔离 V9 宗门月俸、班底分红等被动收入；同城 -1264、固定路线 -1419、无脑刷订单 -542、smart 月均 30.76，全部阈值通过。详见 `reports/balance.md` / `reports/balance.json` 与 `docs/v10-test-report.md` 第 7 节。
- 截图：`tools/shots-v100.mjs` 覆盖 5 个视口与 3 套主题，0 横向溢出、0 pageerror；记录见 `shots/v100-report.json`。

## 5. 交付边界

- 七线源码、构建产物、测试、文档、模拟报告与截图均已在本地工作树。
- 已提交 Git、推送 `origin/main` 并执行 `tools/publish.mjs`；线上站点已更新为 `10.0.0`。
- 可合并交付物：`reports/v10-working-tree.patch`、`reports/v10-deliverable-10.0.0.zip`、`reports/v10-deliverable-manifest.md`。
