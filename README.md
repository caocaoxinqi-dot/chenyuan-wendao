# 尘缘问道 · 红尘命途（v8.0.0 PWA）

剧情驱动的命途修仙人生游戏。纯静态、零外部运行依赖、可安装为手机竖屏 PWA，支持离线游玩与本地自动存档。

> 正式地址：<https://chenyuan-wendao-888.surge.sh/>
>
> 当前版本：`8.0.0`（build `chenyuan-v80-8.0.0`），版本号以根目录 `version.js` 为准。

## v8.0.0 核心内容

v8.0.0 在 v7.1.0 的随机剧情引擎与五大系统之上，把世界升级为「事件驱动、跨系统构筑、诸天政治与商路、群像有记忆、轮回有遗产、移动端可读」的长期修仙世界。

### 1. 动态事件链编排器

- 在随机引擎之上新增 `v8Chains` 纯 JSON 状态，把已有剧情模板、因果钩子与旧敌、宗门、诸天、洞天、丹道、神兵线索串成 3—5 折临时事件链。
- 每条链带阶段、截止月、当前目标、阻碍、代价与收束条件；选择决定下一折是升级、反杀、背叛、转线还是收束。
- 超时或放弃真实结算资源、声望、仇敌或心魔；命途页只显示正在发生的链与下一步，不恢复固定篇章目录。

### 2. 命途目标板

- 新增 `v8Objectives`：从事件链、人物线、诸天势力、洞天待收、丹道丹劫、宗门争端与拍卖订单中筛选最多 3 张真实卡。
- 每张卡显示正在发生什么、剩余月份、收益、失败代价、可采取动作与关联系统；完成、暂缓、放弃都走真实结算。
- 没有真实内容时不渲染空卡、锁定卡或「敬请期待」。

### 3. 界域政治与势力声望

- 13 个世界各保留 2—3 个势力，含 relation、reputation、wanted、identity、grudge、ally 与月度行动。
- 月度行动覆盖征税、征兵、边境冲突、悬赏、禁运、追杀、通商与政权变化；声望影响价格、事件池、通行、离界代价与可求助人物。
- 通缉触发真实追杀或盘查，势力恩怨跨世界传播；保留 13 界、26 个世界事件与 13 条法则。

### 4. 诸天商路与套利市场

- 升级诸天价格与市场：跨世界供需、库存、价差、路费、关税、仓容、损耗、运输月数与劫掠/检查风险。
- 13 界资源、洞天产出、丹道丹药、拍卖订单与宗门需求全部进入供需；声望、通缉、身份与世界事件改变报价。
- 可组织商队、押货、买保险、绕开关税、走私与临时囤货，收益与风险真实结算，并接入拍卖与宗门订单。

### 5. 诸天构筑与共鸣盘

- 新增 `v8Build`：剑修、丹修、器修、体修、符阵、御兽、因果、星象 8 种构筑标签，按已修帝经、神兵、丹道、洞天、界域与战斗流派自动评分。
- 两系统交叉或三件同源激活共鸣词条、专属招式、事件选项或折扣；转构筑需付出时间、灵石、心魔或因果代价。
- 与帝经、神兵、洞天、丹道面板和战斗流程打通。

### 6. 战斗 4.0

- 战前侦察展示界域压制/增益、帝经主动被动、神兵招式与代价、丹药与丹毒、洞天灵宠设施、对手法则与破招窗口。
- 战斗中每个系统至少有一个真实可点动作与明确代价；不同构筑对同一 Boss 有可测的胜率、伤害或生存差异。
- 战后真实结算材料、残页、通缉、因果、心魔与人物关系，失败也有可恢复后果。

### 7. 人物关系网与群像记忆

- 人物新增 faction、relation、favors、grudges、memory、alive、lastSeen、status 等纯 JSON 字段；选择写入记忆并在 3—8 月内触发回响、援手、讨债、背叛、寻仇或来投。
- 人物按月经历突破、受伤、成家、升迁、离山、寻仇、来投等节点，跨世界人物带本地身份与跨域追踪。
- 关系图谱只展示已认识的人，不显示锁定卡；死亡保护保留，不复活已死亡人物。

### 8. 轮回结算与跨世遗产

- 寿终或转世时生成此世因果账本（善恶、帝经、神兵、洞天、丹道、界域声望、未还因果、故人记忆与最大成就）。
- 只能带少量遗产入下一世（旧物、残页、道痕、因果或仇敌），且需付出代价或留下新因果。
- 上一世的善恶、声望与恩仇改变来世事件权重、人物记忆、价格、追杀与奇遇，但不绕过 0 岁开局；旧 sagas / sagaLog 只读兼容。

### 9. 已发现图鉴与知识图谱

- 基于 V6Discovery 覆盖已发现的世界、法则、帝经、神通、神兵、材料、灵植、灵宠、丹药、人物与事件模板。
- 每条显示获得途径、关联系统、已知条件、历史出现记录与可触发的下一步；支持关键词搜索与按系统、世界、境界、类型筛选。
- 未发现内容不渲染名称、锁定卡或「敬请期待」，总进度只显示数字。

### 10. 首小时闭环与移动端信息架构

- 以 390×844 为首要视口，首屏顺序为「当前局势 → 下一件值得做 → 主要选择」，面板用折叠摘要与底部固定操作。
- 「下一件值得做」从当前状态动态计算最多 3 个短目标，完成即消失，不生成固定任务列表。
- 引导玩家真实经历一次「发现 → 选择 → 代价 → 收益 → 跨系统回响」闭环；1440×900 桌面端居中无横向溢出。

### 延续的 v7.1.0 基础

- 分级剧情节奏：小事 / 普通 / 重要 / 爽点四档；连续小事 ≤2、每 3 次推进至少 1 次爽点、每 10 次至少 1 次阶段爽点、同型爽点不连发。
- 13 个可穿行世界与五大系统：帝经神通、极道神兵、洞天福地、丹道万药、跨系统联动。
- 长线修行（飞升仙界十六境、永恒纪元、寿元自在、亲友长生赐福）、人生记录（章回体小说、人生卷轴海报）、自愿赞赏与存档能力继续保留。

### 状态与兼容

- 新增状态全部为纯 JSON：`v8Chains`、`v8Objectives`、`v8Politics`、`v8Trade`、`v8Build`、`v8Combat`、`v8Bonds`、`v8Legacy`、`v8Codex`、`v8Flow`；旧档惰性补齐，历史数组有上限，同 seed + 同状态 + 同选择可复现。
- 不新增底栏页签，不恢复固定篇章、序章或任务列表；保持 0 岁开局与自由探索。


## 直接开玩

- **本地直接打开**：双击根目录 `index.html`（或 `双击开始游戏.bat`），无需安装或启动服务器，存档保存在本机浏览器。
- **PWA 离线与安装**：Service Worker 需要 HTTP/HTTPS 环境。在项目根目录启动任意静态服务器：

```powershell
python -m http.server 8765 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8765/index.html
```

- **线上访问**：<https://chenyuan-wendao-888.surge.sh/>，手机上可添加到主屏幕。

## 开发与构建

源码位于 `src/`，构建时合并、压缩并内联为单文件 `index.html`。

```powershell
node tools/build.mjs
```

`tools/build.mjs` 会把受管理的源码块写回 `index.html`，并用 `vm.Script` 校验所有内联脚本语法。修改 `src/` 后必须重新执行构建，不要只改 `index.html`。

主要源码模块：

- `src/v8_world.js`：十项 v8 状态、动态事件链、目标板、界域政治、商路、构筑、战斗 4.0、关系网、轮回、图鉴与首小时闭环。
- `src/v8_ui.js`：v8 入口条、目标板、图鉴搜索筛选、战斗弹层与面板注入。
- `src/v7_plot.js`：分级剧情模板、节奏状态与命途页。
- `src/v7_cosmos.js`：13 界数据、穿行、压制与当地市场。
- `src/v7_systems.js`：帝经神通、极道神兵、洞天福地、丹道万药与跨系统回流。
- `src/v6_*.js`：出身、宗门、皇朝、拍卖、论道、秘境与发现系统。
- `src/v5_chronicle.js` / `src/v5_story.js` / `src/v5_talents.js`：事件池、主线、天赋与因果回响。
- `src/v5_save_manager.js`：IndexedDB/本地镜像存档、备份与导入导出。
- `src/v34_destiny.js` / `src/v34_systems.js` / `src/v34_ui.js`：核心人生流程、深化玩法与书卷界面。
- `src/v33_eternal.js` / `src/v33_saga.js`：仙界长线、小说、海报与赞赏配置。

## 文案与平衡检查

```powershell
node tools/lint-content.mjs     # 事件文案与 V7 剧情模板检查
node tools/check-v7-plot.mjs    # 仅检查 v7_plot.js 数据
node tools/simulate.mjs         # 1000 世自动玩家平衡模拟，输出到 reports/
```

事件作者手册见 `docs/events-authoring.md`。

## 自动化测试

浏览器测试依赖本机 Chrome（默认 `C:/Program Files/Google/Chrome/Application/chrome.exe`，可用环境变量 `CHROME_PATH` 覆盖）与 `E:/npm-global/node_modules/playwright`。测试脚本自带随机端口静态服务器，通常无需手动开服务器。

当前版本重点回归：

```powershell
node tests/v80-world.test.mjs    # 十项 v8 状态、事件链、商路、政治、构筑、战斗、轮回、图鉴与跨链
node tests/v80-ui.test.mjs       # 390×844 首屏、注入、图鉴交互、战斗弹层与桌面居中
```

v7.1 系统回归：

```powershell
node tests/v71-pacing.test.mjs
node tests/v71-six.test.mjs
node tests/v71-ui.test.mjs
```

v7.0 系统回归：

```powershell
node tests/v70-worlds.test.mjs
node tests/v70-dao.test.mjs
node tests/v70-armory.test.mjs
node tests/v70-cave.test.mjs
node tests/v70-alchemy.test.mjs
node tests/v70-plot.test.mjs
node tests/v70-narrative.test.mjs
node tests/v70-ui.test.mjs
```

更早版本回归（按需执行）：

```powershell
node tests/v60-ui.test.mjs
node tests/v58-narrative.test.mjs
node tests/v5-chronicle.test.mjs
node tests/v33.test.mjs
node tests/v33-click.e2e.mjs
node tests/v33-reward.test.mjs
```

## 发布

```powershell
node tools/publish.mjs   # 或双击 一键更新网址.bat
```

发布脚本只复制 `index.html`、`200.html`、`version.js`、`sw.js`、`manifest.webmanifest`、图标与 `author-config.js` 到 `publish/`，再上传到原 Surge 地址。`.deploy/` 与 `.backup/` 已在 `.gitignore` 中排除，不入库。

发布前请确认：`version.js` 版本号、`sw.js` 缓存名、`index.html` 已重新构建，且目标版本测试通过。`sw.js` 对页面导航、`version.js` 与 `author-config.js` 采用网络优先、离线回退缓存。

## 键盘快捷键

- `1`–`4`：切换当前可用的页签。
- `/`：打开功能总目录。
- `Space`：在已开启修行的修行页手动吐纳一次。
- `Esc`：关闭当前非战斗弹窗。输入框聚焦时快捷键不会触发。
