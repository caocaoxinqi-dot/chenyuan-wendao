# 《尘缘问道》V10.0 交付与验收说明

> 版本：`10.0.0` / `chenyuan-v100-10.0.0`  
> 主题：**万古仙途，诸天由我**  
> 状态：七线源码已合入并完成构建与全量验收；已发布到 GitHub `main` 与原 Surge 地址，线上版本 `10.0.0`。

## 更新公告（可直接发布）

《尘缘问道》V10.0「万古仙途，诸天由我」完成本阶段可交付版本。

- **视觉重制**：新增水墨青山、玄夜星河、魔道赤月三套主题，统一顶栏、底栏、弹窗、卡片与控件的主题层级；修复旧模块运行时样式覆盖 V10 主题的问题。
- **首页与交互**：首屏新增「此刻 / 下一步」概览，保留四个底部页签，提供批量推进、一键吐纳、常用收藏、最近使用、资源账本与人生时间轴。
- **角色成长表现**：新增七阶段原创 SVG 法相、动态山河场景、天气粒子、批量事件演出，以及可关闭的低特效/减少动态选项。
- **公共成长层**：新增三难度真实参数、200 项成就、50 条跨系统联动、六手动存档槽、自动备份、完整性检查、导入导出与失败保护。
- **七线全量玩法**：逆天改命（24 种人生、32 条剧情线、308 个剧情事件、32 种结局）、万古红尘（66 位核心人物、道侣/家族/师徒/兄弟/宿敌/跨世）、诸天远征（13 界地图、16 座副本、124 件奇藏、肉鸽秘境）、一剑开天（12 流派、120 技能、30 首领）、万宗争霸（宗门经营与战争）、富甲诸天（百艺、炼丹炼器、洞府、商道、拍卖）全部接入。

## 七个模块的实际整合情况

| 归属 | 接口 | 实际文件 | 本轮状态 |
| --- | --- | --- | --- |
| 逆天改命 | `V10Story` | `v10_story.js`、`v10_lives_data.js`、`v10_sagas_a/b/c.js`、`v10_events_data.js` | 已交付并接入 |
| 万古红尘 | `V10People` | `v10_people.js`、`v10_people_data.js` | 已交付并接入 |
| 诸天远征 | `V10Explore` | `v10_explore.js`、`v10_map_data.js`、`v10_dungeon_data.js`、`v10_treasure_data.js` | 已交付并接入 |
| 一剑开天 | `V10Combat` | `v10_combat.js`、`v10_skills_data.js`、`v10_bosses_data.js` | 已交付并接入 |
| 公共视觉与整合 | `V10Core`、`V10Wire`、`V10UI` | `v10_core.js`、`v10_wire.js`、`v10_ui.js`、`style-8-v10.css` | 已交付并接入 |
| 万宗争霸 | `V10Sect`、`V10War` | `v10_sect.js`、`v10_sect_data.js`、`v10_war.js` | 已交付并接入 |
| 富甲诸天 | `V10Craft`、`V10Economy`、`V10Estate`、`V10Items`、`V10Auction` | `v10_craft.js`、`v10_economy.js`、`v10_estate.js`、`v10_items.js`、`v9_auction.js` 末尾 `V10Auction` | 已交付并接入 |

V10 公共层实际注册 **10 个业务 API**：9 个带统一生命周期与面板的模块（Story、People、Explore、Combat、Sect、War、Craft、Economy、Estate），以及纯数据表 `V10Items`。旧模块增量已合入 `v7_plot.js`、`v9_crew.js`、`v9_secret.js`、`v9_arena.js`、`v9_auction.js`；`v9_sect.js` 保持原样，V9Sect 兼容在 `V10Sect` 内完成。

## 已交付功能数量

- 公共源码：`v10_core.js`、`v10_wire.js`、`v10_ui.js` 与 V10 样式层；主题 3 套、创角难度 3 档、法相阶段 7 个、手动存档槽 6 个、全局成就 200 项、跨系统联动 50 条。
- 逆天改命：24 种特殊人生剧本、32 条连续剧情线（224 幕）、84 则独立剧情事件（合计 308 个）、32 种重大结局、7 枚真相碎片 + 1 段终极真相、19 条蝴蝶效应。
- 万古红尘：66 位核心人物、24 位可结缘人物、90 个专属人物事件、12 段跨世情感故事、216 段九阶段专属故事；覆盖道侣、家族、师徒、兄弟、宿敌与跨世情缘。
- 诸天远征：13 界 × 9 地点共 117 个地点、16 座特色副本、124 件奇藏、8 套套装、12 张藏宝图、12 把钥匙、24 件古代传承、7 类世界事件、18 项成就、10 种秘境能力、13 位隐藏首领。
- 富甲诸天：12 种生活职业、120 门职业技能、24 项职业天赋、12 条职业联动、108 种丹药、62 张残缺丹方、48 种炼丹材料、8 种丹炉、12 种异火、10 个装备部位、190 件装备、107 条有效词条、30 套套装、10 种特殊触发、90 种灵植、40 种灵兽、12 项洞府设施、5 种装饰、5 类雇员、13 界市场、138 种商品、8 类商铺、12 名竞争对手、100 件拍品、5 种竞拍者性格、3 档经济难度、4 种经营策略。
- 战斗：12 流派、120 门技能、30 名首领、五重渡劫、手动/自动/快速结算与战斗恢复。
- 宗门：10 条路线、38 种建筑、90 个事件、96 个势力、8 个终极目标、14 个品阶。
- 战争：8 类目标、7 种阵势、8 种战术、6 类亲自参战与多种胜败处置。
- 既有内容：255 个事件正文、114 个 V7 剧情模板，并保留 V5—V9 的有效玩法与存档路径。

## 自动化验收

| 检查 | 结果 |
| --- | --- |
| `node tools/build.mjs` | 通过，生成 `index.html`，两个内联脚本通过 `vm.Script` 校验；core 裁剪 171/323 |
| `node tools/lint-content.mjs` | 255 个事件正文，0 个硬模板问题，49 条软/历史警告 |
| `node tools/check-v7-plot.mjs` | 114 个模板（35 小、20 爽点、12 诸天爽点），0 个硬问题，均长 64.6 字 |
| 全量测试 | 57 个测试脚本全部通过，0 失败，累计 1886 条断言通过 |
| V10 专项 | Acceptance 102、Combat 46、Craft 72、Economy 87、Explore 99、People 108、Sect 13、Stage8 16、Story 67、War 14，共 624 条断言通过 |
| 1000 世模拟 | 0 错误 / 0 停滞 / 0 滚雪球 / 0 异常；跑商账本已隔离 V9 被动收入 |
| V10 截图 | `tools/shots-v100.mjs` 覆盖 5 个视口与 3 套主题，0 横向溢出、0 pageerror |
| PWA / 离线 | Service Worker 缓存 `chenyuan-v100-10.0.0`，断网启动通过 |

说明：全量测试在 Windows 上以 Edge 通过 `CHROME_PATH` 执行；本机 Chrome 进程在退出时会挂起，因此不用于本轮浏览器验收。V10 Acceptance 覆盖 `360×800`、`390×844`、`430×932`、`768×1024`、`1440×900` 五个视口。完整命令与逐项结论见 `docs/v10-test-report.md`。

## 1000 世模拟

模拟样本 1000 世，覆盖随机 334 / 贪心 333 / 最优 333，三种难度为逍遥 334 / 标准 333 / 争锋 333，并覆盖多出身与多天赋。结论以本轮生成的 `reports/balance.md` / `reports/balance.json` 为准：0 错误、0 停滞、0 滚雪球、0 异常；V10 战斗/联动/宗门建设/宗门战争均覆盖 1000/1000 世。

跑商经济对照全部通过：同城倒手 -1264、无脑固定路线 -1419、无脑刷订单 -542（6.7% 正、月均 -2.26）、smart 策略 +7383（月均 +30.76、期末 p90/p50 1.098）。跑商对照已固定世界种子并隔离 `V10Story` 年度被动与成长收益；本轮进一步改为独立交易账本，只记录买卖与订单交付现金流，并在交易和赶路后把可用灵石复位为“初始 2000 + 跑商盈亏”，彻底剔除 V9 宗门月俸、班底分红、过期机缘等被动收入对利润和本金的影响，详见 `docs/v10-test-report.md` 第 7 节。

## 体积与性能记录

- 正式单文件 `index.html`：**2,338,936 bytes**（约 2.23 MiB）。
- gzip 体积：**1,657,961 bytes**；brotli 体积：**1,638,867 bytes**。
- `index.html` SHA-256：`1DD02E7C1DF0904BBA8DFC00C03316633F105C8F0A9967D1A59D93320AE080F2`。
- V9 旧档迁移通过：原始姓名、灵石、年龄、背包不变；非法迁移抛错且不覆盖原始对象。
- 新模块状态保持纯 JSON，月度 tick 同月幂等，确定性随机不依赖 `Math.random` / `Date.now`。

## 本轮额外修复

- 修复 `tools/css-clean.mjs` 用 `split(',')` 误切 `:is(...)` 选择器的问题：改为括号/属性/引号感知的顶层逗号拆分，恢复 V10 深色主题兼容规则在构建产物中的有效性。
- 修复旧模块运行时追加 `!important` 浅色样式覆盖 V10 主题的问题，补充页面、弹窗、卡片、按钮与输入框的高特异性主题护栏。
- 修复宗门面板的 `.v10-hero` 类名碰撞，避免宗门标题在深色主题下继承浅色法相文字；补齐战斗面板在深色弹窗中的章节标题对比度。
- 修复 `V34Destiny.SCENES` 随机场景对象无限滞留：生成对象有界保留，离开活动队列即回收，并增加 200 场景回归断言。
- 修复 Story/People/Explore 三个模块共用 `#v10Styles` 导致构建后模块样式被跳过的整合问题，改为独立样式 ID。
- 增加死亡状态统一门禁：Combat、Sect、War、Story、People、Explore、Craft、Economy、Estate 的写操作、面板、入口、联动与残留按钮在 `mortalDead` 后全部阻断；`V10Story.checkEndings` 保留可调用。
- `V10Core.tx` 对 `NaN` / `Infinity` 整笔拒绝，不再静默当作 0。
- `V34Systems.gainForOnce` 先取整基础收益再乘难度成长倍率，避免低境界时标准与争锋被取整成同一数值。
- 跑商对照模拟 `tools/simulate.mjs` 固定世界种子 `trade-sim-<i>`，隔离 `V10Story` 年度被动与成长收益，并改为独立交易账本：只记录买卖/订单现金流，交易和赶路后复位跑商本金，剔除 V9 宗门月俸、班底分红、过期机缘等被动收入。
- 修复开场副标题残留 `6.0`，更新为 `10.0 · 万古仙途，诸天由我`。

## 已知限制

- 内容检查保留 49 条软/历史警告、V7 剧情检查保留 35 条 minor 级别提示，本轮未将其隐藏或算作通过项。
- 本机 Chrome 进程在 `browser.close()` 时可能挂起，浏览器验收统一使用 `CHROME_PATH` 指向 Edge；这属于本机测试环境问题，不是游戏逻辑失败。

## 正式发布操作与本次记录

本轮已获发布授权并完成发布：Git 提交推送至 `origin/main`，`node tools/publish.mjs` 更新原 Surge 地址；线上 `version.js`、`sw.js`、`index.html` 哈希与本地一致，线上冒烟无 pageerror。后续发布仍不得通过删除旧存档或更换站点 URL 来操作。

```powershell
node tools/build.mjs
node tools/lint-content.mjs
node tools/check-v7-plot.mjs
node tools/simulate.mjs

$env:CHROME_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
Get-ChildItem tests -Filter '*.test.mjs' | Sort-Object Name | ForEach-Object {
  node $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "测试失败：$($_.Name)" }
}
node tools/shots-v100.mjs

# 仅在确认版本与测试后、且用户明确要求发布时：
node tools/publish.mjs
```

发布脚本沿用原有 Surge 地址并保留原分享链接；发布后应核对线上 `version.js`、`sw.js` 与 `index.html` 的版本、体积或哈希。

## 交付文件

- 可游玩单文件：`index.html`
- 版本与 PWA：`version.js`、`sw.js`、`manifest.webmanifest`
- V10 源码：`src/v10_*.js`、`src/styles/style-8-v10.css`
- 协作契约与专项报告：`docs/v10-contract.md`、`docs/v10-combat-report.md`、`docs/v10-story-integration.md`、`docs/v10-explore-integration.md`、`docs/v10-economy-report.md`、`docs/v10-integration.md`、`docs/v10-test-report.md`、`docs/v10-integration-report.md`、本文件
- 自动化测试：`tests/v10-acceptance.test.mjs`、`tests/v10-combat.test.mjs`、`tests/v10-craft.test.mjs`、`tests/v10-economy.test.mjs`、`tests/v10-explore.test.mjs`、`tests/v10-people.test.mjs`、`tests/v10-sect.test.mjs`、`tests/v10-stage8.test.mjs`、`tests/v10-story.test.mjs`、`tests/v10-war.test.mjs` 及全部 57 个测试脚本
- 截图：`shots/v100-*.png`（19 张）与 `shots/v100-report.json`
- 模拟与回归：`reports/balance.md`、`reports/balance.json`、`reports/v10-full-regression.log`、`reports/v10-full-regression.json`
- 可合并补丁：`reports/v10-working-tree.patch`
- 静态资源包：`reports/v10-deliverable-10.0.0.zip`
- 交付清单与哈希：`reports/v10-deliverable-manifest.md`
