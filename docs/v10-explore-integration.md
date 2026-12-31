# V10.0 开放世界探索资料片 · 接入说明

## 交付范围

| 文件 | 说明 |
| --- | --- |
| `src/v10_map_data.js` | 13 界地图数据，每界 9 个地点，共 117 个地点；含连通路线、坐标、界域环境规则、资源与险情。`window.V10MapData` |
| `src/v10_dungeon_data.js` | 16 座特色大型副本，每座 4 关 × 2 选项，独立机制、剧情、首领与隐藏通关条件。`window.V10DungeonData` |
| `src/v10_treasure_data.js` | 124 件奇藏（奇物/遗物/藏宝图/神秘钥匙/古代传承）、8 套套装、12 张藏宝图与 12 把钥匙。`window.V10TreasureData` |
| `src/v10_explore.js` | 探索引擎、UI 渲染、点击委托与 `window.V10Explore` API。 |
| `src/v9_secret.js` | 保留 V9Secret 9.0.0 原有 API 与返回语义，接入 V10 地图入口、肉鸽秘境地牢化与结算联动。 |
| `tests/v10-explore.test.mjs` | 端到端验收测试（Playwright + 真实 DOM 点击 + localStorage 读档）。 |

不修改 `index.html`、`tools/build.mjs`、`src/v9_ui.js` 或其他模块文件。

## 构建接入（按顺序加入模块）

当前 `index.html` 为既有构建产物，尚未包含 V10 文件。发布构建时，在 `tools/build.mjs` 的 `MANAGED_MODS` 中、`v9_secret.js` 之前按以下顺序加入四个 V10 模块即可（数据文件只依赖 `window`，`v10_explore.js` 运行时才读取 V9Secret 与数据文件）：

```js
const MANAGED_MODS = [
  // ...
  'v10_map_data.js',
  'v10_dungeon_data.js',
  'v10_treasure_data.js',
  'v9_secret.js',
  'v10_explore.js',
  'v9_wire.js',
  'v9_ui.js'
].filter(f => fs.existsSync(path.join(root, 'src', f)));
```

`src/v10_explore.js` 会在加载时注入 `#v10Styles`，并在 `document` 上注册捕获阶段的 `[data-v10]` 点击委托；`openPanel` 使用现有 `window.openModal`，不新增公共 UI 组件。`tick` 已由 `V9Secret.tick` 调用，并在存在 `V55Clock` 时额外注册为 `age` 阶段回调。

### 可选：V9UI 入口

V9Secret 面板底部已自带「打开诸天探索地图」按钮（`data-v10="openWorld"`），因此不改 `v9_ui.js` 也能从秘境面板进入 V10 地图。如果希望九界面板也直接出现探索入口，可在 `src/v9_ui.js` 的 `ENTRIES` 中追加一项：

```js
['explore', '探索', 'V10Explore']
```

对应渲染逻辑可调用 `V10Explore.openPanel('map')`；入口显隐可用 `V10Explore.visible(state)` 判断。该改动由 UI 模块负责人决定，V10 模块本身不依赖它。

## 状态与兼容

- 所有 V10 状态保存在 `state.v10Explore`，纯 JSON，无函数、无循环引用、无 `Math.random` / `Date.now`。
- 旧存档无需迁移脚本：`V10Explore.ensure(state)` 惰性补齐缺失字段，不修改灵石、气血、悟性、年龄、境界、V9Secret 等既有字段；旧 V9Secret 存档可继续进入原有秘境流程。
- 肉鸽秘境运行态沿用 `state.v9Secret.run`，并附加 `map`、`abilities`、`ally`、`pending`、`flags`、`path` 等纯 JSON 字段；旧字段与 `V9Secret.explore/seize/inherit/leave/useRelic/rank` 语义保持兼容。
- 数组均有上限（`CAP`）：探索历史 100、日志 80、世界变迁 12、事件历史 40、副本历史 40、秘境历史 40、奇藏顺序 240；`v9Secret` 仍为开启 4、宝物 40、历史 60。
- 所有随机基于 `hash/unit(seed, key)`，同 seed 同状态结果一致；同月重复 `tick` 返回 0，不重复刷出事件。
- 不发起任何外部网络请求，可离线运行。

## `window.V10Explore` API

- 基础：`version`、`ensure(s)`、`tick(s, now)`、`visible(s)`、`discover(s, source)`、`panelHtml(s, tab)`（也支持 `panelHtml(tab)`）、`openPanel(tab)`。
- 地图：`worldIds()`、`worldDef(id)`、`worldProgress(s, wid)`、`enterWorld(s, wid)`、`scoutLocation(s, locId)`、`travelTo(s, locId)`、`exploreLocation(s, locId, 'safe'|'bold')`、`activatePortal(s, locId)`、`teleportTo(s, locId)`、`restAt(s, locId)`、`blackMarketBuy(s, kind)`、`claimWorldReward(s, wid)`、`discoverLocation(s, wid, locId, source)`。
- 肉鸽秘境：`buildSecretRun`、`moveSecret`、`secretExplore`、`secretRivalAction`、`betraySecret`、`retreatSecret`、`onSecretFinish`、`seizeBonus`、`secretRunHtml`、`availableSecretNodes`。
- 副本：`enterDungeon`、`dungeonChoose`、`dungeonBoss(s, 'fight'|'hidden')`、`dungeonRetreat`、`hiddenReady`。
- 奇藏：`bonuses`、`setProgress`、`acquireTreasure`、`acquireFragment`、`assembleMap`、`solveMap`、`excavateMap`、`identifyTreasure`、`learnInheritance`、`sellTreasure`、`claimSetReward`、`useKey`、`hasKey`。
- 事件与挑战：`spawnEvent`、`eventAction(s, eventId, 'participate'|'observe'|'stop'|'profit')`、`claimLegacySite`、`towerStart/towerStep/towerRetreat`、`escapeStart/escapeStep/escapeRetreat`、`survivalStart/survivalStep/survivalRetreat`、`challengeHiddenBoss(s, bossId, 'fight'|'smart')`、`checkAchievements`、`claimAchievement`。
- 数据常量：`MAP`、`DUNGEON`、`TREASURE`、`EVENT_DEFS`、`HIDDEN_BOSSES`、`ACH_DEFS`、`SECRET_ABILITIES`。

## 面板页签

`openPanel(tab)` 支持 `map`、`secret`、`dungeon`、`treasure`、`events`、`challenge`、`achieve`；390×844 竖屏下地图节点、秘境节点、页签和主要按钮均为 44px 以上可点击区域，面板内部横向滚动仅用于界域/页签切换，不产生页面级横向溢出。

## 验收测试

```bash
node tests/v10-explore.test.mjs
```

测试在现有 `index.html` 启动新档后依次注入：

```js
['v10_map_data.js', 'v10_dungeon_data.js', 'v10_treasure_data.js', 'v9_secret.js', 'v10_explore.js']
```

覆盖：数据规模与连通性、静态无随机/无外链扫描、旧档惰性补齐与上限、13 界地图 API 与真实 DOM 点击、肉鸽秘境完整通关/失败/撤离/夺宝/背叛/中途 localStorage 重载恢复、16 座副本普通通关/失败/撤离/全部隐藏通关、120+ 奇藏鉴定/套装/藏宝图/钥匙/传承、7 类世界事件动作与自然结束后的真实地图变化、试炼塔/逃生/生存/隐藏首领/成就、重复结算与防刷检查、同 seed 确定性、390×844 无横向溢出与 0 pageerror。
