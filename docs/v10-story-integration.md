# V10.0 剧情革命 · 总控接入说明

## 新增内容统计

| 内容 | 数量 | 说明 |
| --- | --- | --- |
| 特殊人生剧本 | 24 种 | 每种含专属能力、4 段成长路线、宿敌与台词、≥2 个关联结局、专属事件 |
| 连续剧情线 | 32 条 | 24 条人生线 + 8 条经典通用线（退婚逆袭、宗门覆灭、夺舍反杀、仙魔大战、师尊背叛、天道骗局、诸天围杀、布衣天子） |
| 剧情线阶段（幕） | 224 幕 | 每条线 7 阶段（满足 6–15 阶段要求），每幕 ≥3 选项，含分支跳转、隐藏选项、失败路线、角色对白 |
| 独立剧情事件 | 84 则 | 24 则人生专属 + 60 则诸天通用；五文风：悲壮、热血、幽默、悬疑、温情 |
| 原创剧情事件总数 | 308 个 | 224 幕 + 84 则独立事件（≥300） |
| 重大人生结局 | 32 种 | 含隐藏结局「破局者」及独断万古、以身合道、举世皆敌、凡人终老、魔主降世、逆伐天道等 |
| 真相碎片 / 终极真相 | 7 枚 + 1 段 | 天道非天、仙帝为囚、轮回为炉、诸天是墓、执棋之人、蝴蝶改命、破局之问 |
| 蝴蝶效应 | 19 条 | 跨数年/数十年/数百年/轮回；含 9 条跨世携带；8 个 v7 模板选项映射（含 120 年、100 年回响） |

## 文件清单

- `src/v10_lives_data.js`：人生、结局、真相、蝴蝶效应、v7 映射数据（写入 `window.V10Data`）
- `src/v10_sagas_a.js`：人生线 1–12
- `src/v10_sagas_b.js`：人生线 13–24
- `src/v10_sagas_c.js`：经典通用线 25–32
- `src/v10_events_data.js`：84 则独立事件
- `src/v10_story.js`：运行时 `window.V10Story`
- `src/v7_plot.js`：已接入 3 处钩子（`resolve` 末尾 `V10Story.onPlotResolved`、`mingtuHtml` 追加 `V10Story.cardHtml`、`tick` 末尾 `V10Story.tick`）
- `tests/v10-story.test.mjs`：自动化测试（67 项断言；未构建时自动注入 6 个源文件，已构建时直接测试内置版本）

## 总控接入步骤

1. 在 `tools/build.mjs` 的 `MANAGED_MODS` 中，把以下 6 个文件加入（建议放在 `v7_plot.js` 之后、`v7_cosmos.js` 之前或之后均可）：
   - `v10_lives_data.js`
   - `v10_sagas_a.js`
   - `v10_sagas_b.js`
   - `v10_sagas_c.js`
   - `v10_events_data.js`
   - `v10_story.js`
2. 运行 `node tools/build.mjs` 重新生成 `index.html`。本次未改动 `version.js`、`sw.js`、公共 UI 或模板；若正式发布需要刷新离线缓存版本号，由总控按既有发布流程处理。
3. 运行 `node tests/v10-story.test.mjs` 与既有回归（如 `tests/v70-plot.test.mjs`）。

已在临时副本中验证：加入上述 6 个文件后构建成功（`index.html` 约 1.80 MB），内置 payload 加载后 `window.V10Story` 可用、创角下拉 25 个选项、选中人生进入首幕后正常推进、面板与命途卡片正常、0 pageerror；`tests/v10-story.test.mjs` 在内置构建上同样 67 passed / 0 failed。

## 运行时接口（`window.V10Story`）

- 生命周期：`ensure(s)`、`tick(s, month)`、`visible(s)`、`panelHtml(s)`、`openPanel()`、`cardHtml(s)`
- 场景与结算：`buildScene(s, meta, ev)`、`resolveChoice`、`resolveStage`、`resolveEvent`、`resolveButterfly`
- 剧情线：`startSaga(s, sagaId)`、`currentLife`、`currentSaga`、`currentStage`
- 人生与转世：`selectLife/setPendingLife`、`getPendingLife`、`clearPendingLife`、`reincarnateWithLife`
- 因果与结局：`checkReq`、`addTruth`、`addButterfly`、`recordEnding`、`checkEndings`、`truthUnlocked`、`canBreakDao`、`breakDao`
- v7 联动：`onPlotResolved(s, tplId, choiceIdx, gains, costs)`
- 统计字段：`lifeCount=24`、`sagaCount=32`、`stageCount=224`、`standaloneCount=84`、`eventCount=308`、`endingCount=32`、`truthCount=7`、`butterflyCount=19`、`version='10.0.0'`

## 状态字段

- `state.v10Story`（当前世）：`lifeId`、`flags`、`saga`、`current`、`growthStage`、`growthDone`、`stats`、`history`、`seenEventIds`、`truthsFound` 等
- `state.v10Legacy`（跨世）：`truths`、`endings`、`butterflies`、`sagasDone`、`livesPlayed`、`worldFlags`、`endingCounts`、`seenEvents`、`ultimateUnlocked`

旧档（无 `v10Story`/`v10Legacy`）在 `ensure`/`tick` 时自动补齐；年龄 ≥60 月时从所属人生线第 3 幕开始。所有随机由世界种子与状态哈希决定，不依赖 `Math.random` 抽人生/排期；全部数据本地内置，可离线运行。

## 关键机制

- 人生线：新档/转世按剧本自动开启专属剧情线；每幕有 3 个常规解法、1 个隐藏选项（需前置旗标）、失败路线与多结局。
- 经典线：人生线收束后可从面板手动开启，或由 `tick` 在 `nextSagaAt` 自动接续。
- 隐藏结局：3 条真相线（天机盲者、轮回摆渡人、天道骗局）在集齐 7 枚真相并走隐藏线时触发「破局者」；集齐 7 枚真相后也可在面板点「以七枚真相 · 撕页破局」直接触发。
- 蝴蝶效应：选择带 `butterfly` 的选项或触发 v7 映射后进入 `v10Legacy.butterflies`；到期当月由 `tick` 转为待回响场景，结算后记录 `resolved` 与结局文本；跨世条目在转世后保留到期时间。
- 人生落幕：`V10Story` 在启动时包装 `V34Destiny.checkV4Lifespan` 与 `V3.openV4DeathModal`，寿尽时自动结算「凡人终老 / 逆伐天道 / 魔主降世 / 破局者」等落幕结局；转世前也会兜底结算，避免漏记。
