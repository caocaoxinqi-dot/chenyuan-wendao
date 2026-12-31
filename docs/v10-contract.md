# 《尘缘问道》10.0.0 公共协作契约

> 本契约定义 V10 公共层与七线业务模块之间的最小集成边界。公共层只注册真实存在的模块；当前七线源码已全部合入，未交付模块仍必须安全缺席，不注册、不显示入口、不生成空卡。

## 1. 版本、文件与加载顺序

- 正式版本：`10.0.0` / `chenyuan-v100-10.0.0`
- 构建入口：`node tools/build.mjs`，受管理模块内联进单文件 `index.html`
- 存档基础结构仍沿用 V5 `saveSchema = 5`，V10 额外信息写入 `state.v10Core`，不破坏 V5—V9 测试与旧档读取。
- V10 受管顺序：
  1. `src/v10_core.js`
  2. `src/v10_*_data.js`（文件名排序，纯数据，不启动逻辑）
  3. 业务模块：`v10_story.js → v10_people.js → v10_explore.js → v10_combat.js → v10_sect.js → v10_war.js → v10_items.js → v10_craft.js → v10_economy.js → v10_estate.js`
  4. 其他尚未列名但匹配 `src/v10_*.js` 的非数据模块
  5. `src/v10_wire.js`
  6. `src/v10_ui.js`

业务文件由一个智能体独占。公共层只调用其公开 API，不读取内部闭包状态，不覆盖其实现。

## 2. 公共模块接口

每个业务模块挂载唯一 `window.V10Xxx`，至少提供：

```js
{
  version: '10.0.0',
  ensure(s),        // 幂等补齐、清洗与裁剪旧档状态，返回模块状态
  tick(s, now),     // 月度推进；同一 now 重复调用不得重复结算
  visible(s),       // 是否已发现/拥有可展示内容；false 时不显示入口
  panelHtml(s),     // 纯字符串 HTML；无内容返回空字符串
  openPanel(s)      // 通过公共超管弹窗打开；失败返回 false
}
```

允许附加业务 API。缺失的模块必须安全缺席：`V10Core.register/discover` 仅在 `window[apiName]` 真实存在时注册，`V10Wire` 调用前判空。

### 2.1 已纳入契约的业务接口

| 模块 | 全局 API | 状态键 | 当前对接方式 |
| --- | --- | --- | --- |
| 逆天改命 | `window.V10Story` | `s.v10Story`、`s.v10Legacy` | **已交付并接入**：人生剧本、32 条剧情线、308 个剧情事件、32 个结局、真相与蝴蝶效应 |
| 万古红尘 | `window.V10People` | `s.v10People` | **已交付并接入**：66 位核心人物、道侣九阶段、家族、师徒兄弟、宿敌与跨世情缘 |
| 诸天远征 | `window.V10Explore` | `s.v10Explore`、`s.v9Secret.run` | **已交付并接入**：13 界地图、16 座副本、124 件奇藏、肉鸽秘境、世界事件与隐藏首领 |
| 一剑开天 | `window.V10Combat` | `s.v10Combat` | **已交付并接入**：`v10_combat.js`、技能与首领数据 |
| 万宗争霸 | `window.V10Sect`、`window.V10War` | `s.v10Sect`、`s.v10War` | **已交付并接入**：宗门经营、世界演化与宗门战争 |
| 富甲诸天 | `window.V10Craft`、`window.V10Economy`、`window.V10Estate`、`window.V10Items`、`window.V10Auction` | `s.v10Craft`、`s.v10Economy`、`s.v10Estate`、`s.v10Auction` | **已交付并接入**：12 职业、炼丹炼器、洞府、13 界市场、商铺与拍卖；`V10Items` 为纯数据表，无 UI 生命周期 |

`V10Story` 已实际存在 `ensure/tick/visible/panelHtml/openPanel/cardHtml/buildScene/resolveChoice/resolveStage/resolveEvent/resolveButterfly/startSaga/addTruth/addButterfly/recordEnding/checkEndings/breakDao/onPlotResolved` 等；`V10People` 已实际存在 `ensure/tick/visible/panelHtml/openPanel/meetBond/bondProbe/bondJourney/bondTrust/bondReconcile/bondConfess/bondForm/bondLifeDeath/foundFamily/tryChild/nextGeneration/masterTrial/trainDisciple/graduateDisciple/swearBrother/rivalDuel/triggerCross/advanceCross/onCrewInteract` 等；`V10Explore` 已实际存在 `ensure/tick/visible/panelHtml/openPanel/enterWorld/scoutLocation/travelTo/exploreLocation/enterDungeon/dungeonChoose/acquireTreasure/assembleMap/excavateMap/spawnEvent/eventAction/challengeHiddenBoss` 等；`V10Craft`、`V10Economy`、`V10Estate` 分别提供百艺、商道与洞府 API；`V10Combat`、`V10Sect`、`V10War` 继续提供战斗、宗门与战争 API。各模块的状态键与旧档兼容由各自 `ensure(s)` 负责。

模块样式使用独立 `<style>` 节点：`v10StoryStyles`、`v10PeopleStyles`、`v10ExploreStyles`。公共主题使用 `v10Styles`，业务模块不得复用该 ID，否则构建后注入会被跳过。

## 3. `V10Core`

### 3.1 状态 `s.v10Core`

```text
s.v10Core = {
  schema, version, difficulty, settings, ui, counters, claims, processed,
  logs, tx, sources, linkRuns, linkLogs, diagnostics, migration, ticks, runtime
}
```

- 纯 JSON：不得存函数、DOM、Promise、循环引用。
- `settings`：主题、难度、节奏、文字速度、低特效、演出、音效、音量、自动暂停与自动装备。
- `claims`：一次性奖励/事件键，防重复领取。
- `processed`：事件去重键，带数量上限。
- `logs`：游戏日志（上限 160）。
- `tx`：资源原子结算记录（上限 80），记录来源、前值、变化与撤销状态。
- `sources`：按资源类型累计流入/流出，供资源来源查询。
- `linkRuns/linkLogs`：跨系统联动触发与回响记录，均有上限。
- `diagnostics`：最近未捕获错误、体检与修复统计。
- `migration`：旧档迁移来源、目标与“原始数据保留”标记。

### 3.2 核心 API

```text
ensure(s), migrate(raw), audit(s), repair(s), diagnostics(s)
applySettings(s, patch), difficultyParams(s), scale(s, kind, value), marketFactors(s)
hash/unit/randInt/pick(s, key, ...)                  // 确定性随机
claim(s, key), hasClaim(s, key)
tx/canApply/reward/cost/undo(s, ...)                 // 原子资源结算与撤销
on/off/emit(s, type, payload, opts)                  // 幂等跨模块事件
register/discover/modules/moduleApi/visible/open      // 真实模块注册与入口
ensureModules(s), tickModules(s, month)
guard(label, fn, fallback), log(s, kind, text, ref)
```

### 3.3 结算规则

- `tx` 先整体校验再整体写入；非有限数、负数库存、超出安全上限时拒绝整笔，不允许“扣了一半”。
- 难度倍率：`reward/cost/risk/growth/enemy/marketBuy/marketSell`；逍遥、标准、争锋为三档真实参数。
- 难度已接入真实玩法：`v34_systems.js` 的常规修炼与批量闭关读取 `growth`，`v10_combat.js` 读取 `enemy/reward`，`v10_war.js` 读取 `enemy`，`v8_world.js` 商路读取 `marketBuy/marketSell`。
- `undo` 只逆向尚未撤销的结算，并再次校验下限；资源流水保留审计痕迹。
- 奖励领取必须用 `claim(key)` 或模块自己的幂等键；月度推进必须记录 `lastTick/lastMonth`，同一月重入不重复发奖。

### 3.4 事件约定

- 事件名：`域:动作`，如 `plot:resolved`、`auction:settled`、`v10sect:promoted`。
- `emit(s, type, payload, { dedupeKey, source, text, log })` 返回 `{ ok, applied, duplicate, results, event }`。
- 同一个 `dedupeKey` 只执行一次；正在执行的同名事件再次进入会被判定为循环并记录诊断。
- 监听器异常只隔离当前监听器，不使整条主流程崩溃。
- 事件监听只做“派生回响”，原模块的奖励与扣费仍在原模块完成，禁止在监听器里重复发同一笔奖励。

## 4. `V10Wire`

- `ensureAll(s)`：依次触发 V8/V9/V10 各真实模块的 `ensure`，并调用已有模块合法迁移入口。
- `tickAll(s, month)`：全局 `v10Core.ticks.lastMonth` 幂等门禁；内部调用 V8/V9/V10 模块；某模块抛错仅记录诊断，不重复计月。
- `registerModules()`：扫描真实存在的 V10 API 并注册；不创建占位对象。
- `entries(s)` / `openEntry(s, id)` / `openHub(s)`：统一聚合 V8、V9、V10 的真实可见入口。
- `links` / `availableLinks(s)` / `runLink(s, id)`：50 条可自动化验证的跨系统机缘；每条含触发条件、真实数据变化、幂等键与反馈。
- `save`：多存档槽、手动保存、完整性检查、迁移与异常恢复；任何失败不覆盖当前原始数据。
- 事件包装只安装一次（`__v10Wrapped`），防止重复绑定和重复发奖。

## 5. `V10UI`

- 主题：`ink` 水墨青山、`star` 玄夜星河、`crimson` 魔道赤月；切换写入 `v10Core.settings.theme`。
- 命途首页：身份/境界/所在/当前事由顶栏与世界栏直接给出；首屏不增加拥挤按钮。
- 底部仍保留原有四个页签；快捷操作和生活入口由浮动操作坞、主题按钮、统一诸天入口承担。
- 角色可视化根据年龄、境界、流派、装备、宗门、气运生成原创内联 SVG；外观是否显示、光环、法宝、法相、粒子和称号均可个性化与关闭。
- 场景层按世界/地点/月份/种子确定性变化昼夜、天气、季节与粒子；低特效或减少动态偏好下停止持续动画。
- 重大演出：突破/渡劫/神兵/稀有天赋/隐藏秘境/强敌/宗门晋升/道侣/家族/飞升/仙帝/转世；全部可跳过，可关闭。
- 音频为 WebAudio 即时合成的原创提示音，无外部音乐或音频文件。
- 新手引导、百科、属性解释、资源来源、最近使用、收藏、情境推荐和推进暂停都读取真实游戏状态。

## 6. 旧模块桥接

- V8：`V8World/V8UI/V8Trade/V8Politics/V8Bonds/V8Build/V8Legacy/V8Codex/V8Flow`。
- V9：`V9Wire/V9UI/V9Hype/V9Fate/V9Sect/V9Auction/V9Arena/V9Crew/V9Secret`。
- 旧事件：V8 的剧情落定经 V9 接线后继续广播到 V10 事件；V55Clock 的阶段注册带唯一 id，重复调用不会添加第二条。
- 存档：V5Save 的 `migrate/import/restore` 保留原语义；V10 包装层在迁移前为当前状态留快照，失败时当前状态不变。
- 死亡门禁：`mortalDead=true` 时，V10 入口、面板、联动、残留按钮与月度推进统一关闭；`V10Combat`、`V10Sect`、`V10War`、`V10Story`、`V10People`、`V10Explore`、`V10Craft`、`V10Economy`、`V10Estate` 的写操作返回 `{ ok:false, dead:true }`，不得继续结算。`V10Story.checkEndings` 不包裹，因为死亡结局检查本身需要在死亡后调用。
- 数值门禁：`V10Core.tx` 对 `NaN` / `Infinity` 整笔拒绝，不得静默转换为 0 或产生部分写入。

## 7. 验收门禁

1. `node tools/build.mjs`
2. `node tools/lint-content.mjs`
3. `node tools/check-v7-plot.mjs`
4. `node tools/simulate.mjs`
5. V9 与 V10 全量相关测试，其中必须包含 `tests/v10-acceptance.test.mjs`
6. 浏览器视口：`360×800`、`390×844`、`430×932`、`768×1024`、`1440×900`
7. 1000 世模拟、存档迁移、跨系统联动、离线 PWA 与资源体积报告

当前七线已全部交付；以后若新增业务模块，未交付时验收必须明确标记“未交付/未接入”，不得用模拟接口、假数据或空面板冒充完成。
