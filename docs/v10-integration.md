# 尘缘问道 10.0.0 · V10「修仙百艺与经济革命」总控接入清单 & 业务 API

> 归属：经济与百艺线（V10Craft / V10Economy / V10Estate / V10Auction）
> 本线文件：`src/v10_items.js`、`src/v10_craft.js`、`src/v10_economy.js`、`src/v10_estate.js`、`src/v9_auction.js`（末尾追加 V10Auction）、`tests/v10-craft.test.mjs`、`tests/v10-economy.test.mjs`、`docs/v10-*.md`
> 未触碰：`src/v8_world.js`、`index.html`、`version.js`、`sw.js`、`tools/build.mjs`

---

## 1. 总控接入清单（只需 3 处改动，其余自动生效）

### 1.1 `tools/build.mjs` · `MANAGED_MODS` 追加 4 个文件

在 `MANAGED_MODS` 末尾（`'v9_ui.js'` 之后）追加：

```js
  ,'v10_items.js'
  ,'v10_craft.js'
  ,'v10_economy.js'
  ,'v10_estate.js'
```

- **顺序要求**：`v10_items.js` 必须最先（纯数据表，供其余三个读取）；`v10_craft.js` / `v10_economy.js` / `v10_estate.js` 互相无加载期依赖。
- `v9_auction.js` 已在 `MANAGED_MODS` 内，**V10Auction 已追加在该文件末尾**（独立 IIFE），无需再登记新文件。
- 构建脚本自带 `filter(f => fs.existsSync(...))`，文件缺失会跳过，不会炸构建。

### 1.2 `src/v9_wire.js` · 无需修改（模块自注册）

四个模块在 boot 时会把自己 push 进 `window.V9Wire.modules`（同一数组引用），所以 `V9Wire.ensureAll(s)` / `V9Wire.tickAll(s, m)` 自动覆盖它们。已用桩验证：

```
modules: V9Hype,V10Craft,V10Economy,V10Estate,V10Auction
```

如果总控偏好显式声明，直接改 `MODULES` 也可以（模块里用 `indexOf` 去重，两处都写不会重复）：

```js
const MODULES = ['V9Hype','V9Fate','V9Sect','V9Auction','V9Arena','V9Crew','V9Secret',
                 'V10Craft','V10Economy','V10Estate','V10Auction'];
```

### 1.3 `src/v9_ui.js` · `ENTRIES` 追加 4 个入口

```js
  ['craft10',  '百艺', 'V10Craft'],
  ['econ10',   '商道', 'V10Economy'],
  ['estate10', '洞府', 'V10Estate'],
  ['auction10','鉴宝', 'V10Auction']
```

`visible(s)` 门槛（`v9_ui` 的 `entryRows` 会调用）：

| 模块 | 何时显示 |
| --- | --- |
| `V10Craft` | 灵石 ≥ 60，或已拜过职业，或炼过丹 |
| `V10Economy` | 灵石 ≥ 100，或已有交易记录 / 有商铺 |
| `V10Estate` | 灵石 ≥ 400，或已建过设施 / 有灵田 |
| `V10Auction` | 灵石 ≥ 3000，或已有声望 / 藏品 / 寄售 / 自办拍卖行 |

### 1.4 启动期需要总控知道的两件事

1. **`V10Economy.hardenV8Trade()`**：已在 `V10Economy` 的 boot 里调用，并对 `load` 与 `setTimeout` 重试（等 `window.V8Trade` 就绪）。幂等（`V8Trade.__v10Hardened` 标记）。总控在「读档完成」后再显式调一次也无害。
2. **无需新增 CSS 文件**：三个面板的样式由各模块 `ensureStyles()` 自己注入（`<style>` 节点 id：`v10CraftStyles` / `v10EconStyles` / `v10EstateStyles` / `v10AuctionStyles`）。

### 1.5 版本 / 缓存（总控）

- `version.js`：`10.0.0`
- `sw.js`：缓存代号建议 `chenyuan-v100-10.0.0`
- `index.html`：由 `node tools/build.mjs` 重新生成

---

## 2. 与 `src/v8_world.js` 的关系（本线不改该文件）

`V8Trade.buy()` 原逻辑**不校验库存为 0 与数量合法性**（零库存仍可成交、非整数可成交）。V10Economy 用**运行时包装**补齐：

```js
V10Economy.hardenV8Trade()
// V8Trade.buy(s, worldId, resource, qty)：数量非法拒绝、stock<=0 拒绝、qty>stock 拒绝
// V8Trade.sell(s, worldId, resource, qty)：数量非法拒绝、库存不足拒绝
// 原函数用闭包保留并转调，不改 v8_world.js 一行
```

若总控愿意在 `v8_world.js` 里直接加固（可选，我未改）：

```js
// src/v8_world.js · tradeBuy() 开头
const stockNow = Number(w && w.stock && w.stock[res] || 0);
if(!Number.isFinite(qty) || qty < 1 || Math.floor(qty) !== qty) return { ok:false, msg:'数量不合法' };
if(stockNow <= 0) return { ok:false, msg:'此界此货已断市' };
if(qty > stockNow) return { ok:false, msg:'市面只有 ' + stockNow + ' 件' };
```

（与 `hardenV8Trade` 内已生效的逻辑等价；写进 v8 可省掉运行时包装，**不是必须**。）

---

## 3. 存档（纯 JSON，旧档兼容）

| 状态键 | 内容 |
| --- | --- |
| `s.v10Craft` | `prof`（12 职业熟练度/天赋/订单）、`alch`（丹方/丹炉/异火/丹毒/抗药/自动）、`forge`（器物/装备位/方案/锁/藏）、`enc`（奇遇）、`stats` |
| `s.v10Economy` | `diff`、`worlds`（13 界 stock/demand/warehouse/event/war/crisis/license/tariff）、`cargo`、`contracts`、`orders`、`shops`、`rivals`、`ledger`、`news`、`wealthLog`、`ach` |
| `s.v10Estate` | `fac`（12 设施等级）、`plots`、`seeds`、`beasts`、`workers`、`deco`、`visitors`、`seclusion`、`stats` |
| `s.v10Auction` | `consign`、`owned`、`black`、`board`、`log`、`rep`、`invite`、`host`、`session`、`stats` |

- 全部 `JSON.parse(JSON.stringify(state))` 可无损还原（测试已断言 `ensure → tick → 读档再 ensure` 一致）。
- `ensure(s)` 对缺字段惰性补默认值：旧档（无任何 `v10*` 字段）可直接进入，无需迁移脚本。
- 随机全部走 `hash(seed + '|' + key)`（种子取 `s.worldSeed` / `s.v6Life.seed` / `s.name`），**不使用 `Math.random` / `Date.now`**，同档同月结果可复现。
- 月度推进 `tick(s, now)` 幂等：`e.lastTick >= now` 直接 return 0，不重复结算。

---

## 4. 业务 API

### 4.0 适配层（总控可覆盖，不需要改我的文件）

| 适配器 | 提供 |
| --- | --- |
| `window.V10.api`（V10Craft） | `money / addMoney / bag / addBag / takeBag / qiCap / addQi / addInsight / attach(patch)` |
| `window.V10.econApi`（V10Economy） | `money / addMoney / bag / addBag / takeBag / attach(patch)` |
| `window.V10.estateApi`（V10Estate） | 同上 |
| `window.V10.items`（数据表） | 与 `window.V10Items` 同引用 |

默认实现直接读写 `s.stones` 与 `s.bag[key]`（与 v3 内核一致）。若总控的货币/背包字段不同，调用 `V10.api.attach({ money, addMoney, bag, addBag, takeBag })` 覆盖即可，三个模块都读 `window.V10.*Api`。

---

### 4.1 `window.V10Craft`（69 个导出）

**通用**：`ensure(s)` `tick(s, now)` `visible(s)` `panelHtml(s)` `openPanel()` `stat(s)`

**十二职业**

| API | 说明 |
| --- | --- |
| `learnProf(s, profId)` | 拜师学艺（一次性消耗，12 个职业 id 见 `V10Items.PROFS`） |
| `train(s, id, xp)` | 给某职业加熟练度（自动升阶：学徒→匠师→大师→宗师→圣师→仙师→道匠→天工） |
| `chooseTalent(s, id, idx)` | 选该职业的天赋（每职业 2 选 1） |
| `levelOf(s, id)` | 该职业当前阶位（0–7，未拜师返回 -1） |
| `skillsOf(s, id)` | 该职业已解锁的技能列表（按阶位解锁，每职业 10 项） |
| `bonusMap(s)` / `bonusOf(s, key)` | 汇总全部职业加成（含联动、天赋、技能），如 `bonusOf(s,'success')` |
| `activeCombos(s)` | 已激活的职业联动（12 条，如灵植+炼丹、鉴宝+商道…） |
| `orders(s)` / `acceptOrder(s, profId)` / `finishOrder(s)` | 专属订单：生成 / 接单 / 交付（返灵石+熟练度+声望） |

**炼丹**

| API | 说明 |
| --- | --- |
| `brew(s, pillId, opts)` | **手动/快捷炼丹**。`opts = { heat:[1..5,...], batch:1..9, quick:boolean, sub:{原药材id:替代药材id} }`。`heat` 是每炉火候序列（偏离丹方 `recipe.fire` 会掉成功率）；`quick:true` 用自动火候；`sub` 用药性更高的同系药材按双倍数量替代。返回 `{ok, qty, quality, grade, mutated, tribulation, msg}` |
| `brewBatch(s, pillId, n)` | 批量炼制（走快捷模式，最多 99 炉） |
| `toggleAuto(s, pillId)` | 自动炼丹开关（月度 `tick` 里自动补炼，消耗药材与灵石） |
| `learnRecipe(s, pillId)` / `addFrag(s, pillId, n)` / `repairFrag(s, pillId)` | 丹方收集 / 加残页 / 修复残缺丹方（`FRAG_COUNT = 62` 张可修） |
| `setFurnace(s, id)` / `addFurnace(s, id)` | 换 / 得丹炉（8 尊，品质影响成功率与批量上限） |
| `setFlame(s, id)` / `addFlame(s, id)` | 换 / 收服异火（12 种，加成成功率与变异率） |
| `createRecipe(s, a, b)` | 自创丹方（两枚已有丹药推演） |
| `fuse(s, a, b)` | 丹药融合（得融合丹，含变异） |
| `take(s, pillId, n)` | 服用：结算药效 + 丹毒 + 抗药性（耐药后同丹效果递减） |
| `costOf(s, pillId, batch)` / `subOptions(s, matId)` / `pillOf(s, id)` | 成本预览 / 可替代药材 / 查丹方数据 |

**炼器**

| API | 说明 |
| --- | --- |
| `forgeItem(s, equipId, opts)` | 打造（`opts.quality` 可指定品质档；默认按熟练度掷） |
| `enhance(s, uid, useProtect)` | 强化 +1（失败会掉级；`useProtect` 用保护符） |
| `refineItem(s, uid)` | 精炼（洗基础属性档位） |
| `socketGem(s, uid, affixId)` / `addGem(s, affixId, n)` / `socketPrice(s, uid)` | 镶嵌词条宝石 |
| `enchantItem(s, uid, key)` | 附魔（词条键） |
| `rerollItem(s, uid)` / `recastItem(s, uid)` | 洗练 / 重铸 |
| `smeltItem(s, uid)` | 熔炼分解（返材料） |
| `ascendItem(s, uid)` | 升阶（品阶 +1，需同阶料） |
| `awakenSpirit(s, uid)` | 器灵觉醒 |
| `equipItem(s, uid)` / `unequip(s, slot)` | 穿戴 / 脱下（10 个部位） |
| `compareItem(s, uid)` / `autoEquip(s)` | 属性对比 / 一键装备（按 `itemPower` 最优） |
| `toggleLock(s, uid)` / `toggleFav(s, uid)` | 锁定（防误分解）/ 收藏 |
| `decompose(s, filter)` | 批量分解（`filter = 'all' | 'common' | ...`，锁定与收藏跳过） |
| `savePlan(s, name)` / `loadPlan(s, name)` / `delPlan(s, name)` | 装备方案保存 / 载入 / 删除 |
| `itemStats(it)` / `itemPower(it)` / `itemQualityName(q)` / `procOf(it)` / `activeSets(s)` | 单件属性 / 战力评分 / 品质名 / 特效 / 已激活套装 |

**战斗接入（第四智能体用）**

| API | 说明 |
| --- | --- |
| `combatStats(s)` | 返回 `{ stats:{atk,def,hp,mp,crit,dodge,speed,pen,resist,...}, affix, setBonus, mechs:[{mech,mp,name,uid}], procs:[{key,v,name,uid}], sets:[setId], power }`。`stats` 可直接叠加到战斗面板；`mechs` 是 40 件特殊装备的独立机制（噬魂成长 / 濒死护主 / 储雷 / 古镜模仿…） |
| `onBattleWin(s, info)` | 战后回调：`info={power}` → 噬魂魔剑按战力成长（永久加攻） |
| `onLethal(s)` | 濒死回调：护身玉佩类（`deathGuard`）抵挡一次致命伤，12 个月 CD |
| `storeThunder(s, n)` / `releaseThunder(s)` | 雷劫储雷 / 放雷（`thunderVault` 神甲；`releaseThunder` 返回 `{damage}`） |
| `mimicRecord(s, text)` | 古镜记录敌人招式名（战斗中命中后调用） |
| `grantEquip(s, baseId, q)` | 发放一件成品装备（`V10Auction` 残器修复、外部奖励用） |

**职业奇遇**：`refreshEncounters(s, now)` `resolveEncounter(s, idx)`

---

### 4.2 `window.V10Economy`（45 个导出）

**通用**：`ensure(s)` `tick(s, now)` `visible(s)` `panelHtml(s)` `openPanel()` `DIFF` `STRATEGY`

**市场（13 界 × 138 商品）**

| API | 说明 |
| --- | --- |
| `quote(s, wid, gid)` | 报价：`{ mid, buy, sell, stock, demand, tax, share }`（含关税与垄断占比） |
| `buy(s, wid, gid, qty)` | 逐件撮合买入：买多抬价、库存耗尽即止、自动缩量、数量非法拒绝；返回 `{ok, qty, cost, avg, msg}` |
| `sell(s, wid, gid, qty)` | 逐件撮合卖出：卖多压价、超量拒绝；返回 `{ok, qty, gain, avg, msg}` |
| `midPrice(s, wid, gid)` `stockOf(...)` `demandOf(...)` `monopolyShare(...)` | 单点查询 |
| `integrity(s)` | 账目完整性校验 / 修复（负库存、负货舱、越界归零），返回 `{ok, fixed, issues}` |

**商路 / 订单 / 许可**

| API | 说明 |
| --- | --- |
| `ship(s, from, to, gid, qty, opts)` | 发商队。`opts={guard, express, insure, smuggle, hoard}`（护送降风险、加急提速加价、投保失货赔 60% 货值、走私高风险免税、`hoard` 运抵该界入库用于交长单）；非 `hoard` 到岸自动按当前价抛售。返回 `{ok, contract, months, risk, fee, msg}` |
| `shipFee(s, from, to, gid, qty, opts)` / `distance(a,b)` | 运费预览 / 界间距离 |
| `genOrders(s, now)` / `acceptOrder(s, id)` / `deliverOrder(s, c)` | 长期订单（每 3 月刷新 3 张，溢价 115%–150%，逾期扣信誉）。**交货只认该界仓库的货**：须 `ship(..., {hoard:true})` 运抵入库，货舱里的货不算（堵免运费套利，详见 `docs/v10-economy-report.md` §五 #4） |
| `buyLicense(s, wid)` / `licenseCost(wid)` | 贸易许可证：该界关税减半 |

**商铺**

| API | 说明 |
| --- | --- |
| `openShop(s, type, wid, name)` | 开铺（8 类：pill / weapon / beast / talis / grocery / tavern / auction / chamber，最多 12 家） |
| `restock(s, id, budget)` | 自动进货（扣本记 `shop.cogs`） |
| `hireStaff(s, id, role)` / `trainStaff(s, id, i)` | 招人（clerk / manager / appraiser / guard 等）/ 培养员工 |
| `setStrategy(s, id, st)` | 经营策略：`balanced 稳健 / cheap 薄利 / premium 高端 / hoard 囤积` |
| `setShopPrice(s, id, mark)` | 自定义售价倍率 |
| `upgradeShop(s, id)` | 店铺升级 / 分店扩张 |
| `sellToShop(s, id, gid, qty)` | 把自己的货铺进自家店 |
| `espionage(s, id)` | 商业间谍（成则涨品牌，败则掉声望） |
| `params(s)` / `setDifficulty(s, d)` | 难度经济参数：`casual / standard / challenge` |

**财富 / 成就 / 账本**

| API | 说明 |
| --- | --- |
| `wealthOf(s)` | 身家 = 灵石 + 货舱 + 在途商队（含 `hoard` 在途）+ 各界仓 + 商铺估值（含品牌溢价与店内铺货） |
| `ranking(s)` / `rankOf(s)` | 诸天财富榜（12 位对手 + 你） |
| `checkAchievements(s)` | 商业传奇成就 |
| `ledger(s, kind, text)` / `news(s, text)` | 账本 / 商界新闻 |
| `grantGood(s, gid, n)` | 发放商品到货舱（外部奖励用） |
| `sellPriceAt(s, wid, gid)` | 该界即时卖价 |
| `hardenV8Trade()` | 运行时加固 V8Trade（见 §2） |
| `setTab(t)` | 切面板页签：`market / cargo / shop / wealth`（UI 状态，返回当前页签） |

---

### 4.3 `window.V10Estate`（39 个导出）

**通用**：`ensure(s)` `tick(s, now)` `visible(s)` `panelHtml(s)` `openPanel()` `DECO` `ROLES`

| API | 说明 |
| --- | --- |
| `build(s, facId)` | 扩建 12 座设施：`field(600) garden(1200) spring(1500) pen(1400) mine(1100) pond(700) orchard(800) winery(1300) alchRoom(1800) forgeRoom(1800) array(2400) steward(3000)` |
| `addSeed(s, id, n)` / `seedPrice(s, id)` / `plant(s, id)` | 购种 / 播种（90 种灵植） |
| `harvest(s, idx)` / `harvestAll(s)` | 采收（品质变异、杂交产物） |
| `cross(s, a, b)` | 灵植杂交（得新种/变异种） |
| `setClimate(s, mode)` / `nourish(s, ...)` | 特殊环境（灵气/气候）+ 滋养 |
| `buyBeast(s, id)` / `collectBeast(s, i)` / `breedBeast(s, a, b)` / `awakenBeast(s, i)` / `feedBeast(s, i)` | 40 种灵兽：购入 / 收产物 / 繁育 / 血脉觉醒 / 喂养 |
| `hire(s, role)` / `fireWorker(s, i)` / `trainWorker(s, i)` | 雇佣（5 类：管家 steward / 护卫 guard / 园丁 gardener / 炼丹师 alchemist / 工匠 smith）→ 自动生产 |
| `decorate(s, id)` | 装饰 5 种（青石棋台 / 灵泉灯 / 聚灵匾 / 镇宅符阵 / 观景廊）→ 灵气 + 防御 + 访客频次 |
| `rollVisitor(s, now)` / `resolveVisitor(s, i)` | 访客事件（含特殊访客） |
| `seclusion(s)` / `secludeAscend(s)` | 隐居道行累积 / 隐居飞升 |
| `auraPerMonth(s)` `defenseOf(s)` `upkeepOf(s)` `facLv(s, id)` `plotCap(s)` `beastCap(s)` `growthBonus(s)` `yieldBonus(s)` | 查询面板数值 |
| `grantSeed(s, plantId, n)` | 发种子（外部奖励用） |

---

### 4.4 `window.V10Auction`（30 个导出，附在 `src/v9_auction.js` 末尾）

**通用**：`ensure(s)` `tick(s, now)` `visible(s)` `panelHtml(s)` `openPanel()` `PERSONAS` `KIND_NAME`

| API | 说明 |
| --- | --- |
| `accuracy(s)` | 鉴宝准确度（鉴宝师等级 + 声望，0.20–0.97），决定估值误差带 |
| `boardLots(s)` / `appraiseLot(s, i)` | 本月拍场 8 件（每月轮换）/ 鉴定（给出**带误差**的估值区间，不是真值） |
| `openLot(s, i)` / `bidOpen(s, i, ...)` / `passOpen(s, i)` | 公开竞价（8 轮，5 种性格 NPC 按 aggr/budget/mood 加价）/ 放弃 |
| `sealBid(s, i, ...)` | 暗标（一匣定输赢） |
| `ownLot(s, i)` / `appraiseOwned(s)` | 收入珍藏 / 再鉴定 |
| `cutStone(s, uid)` | 赌石（倍率 0.02–6.5，与准确度相关） |
| `restoreRelic(s, uid)` | 残破神器修复（耗价 25%，成功发特殊装备 → `V10Craft.grantEquip`） |
| `readScroll(s, uid)` | 神秘古卷解读（发丹方残页） |
| `consignItem(s, gid, price)` / `consignLot(s, uid, price)` / `cancelConsign(s, id)` | 寄售（上限 6 件，3 月期，成交抽佣 8%–10%，流拍退回） |
| `barter(s, uid, lotId)` | 以物换物（出价 ≥ 估值的 80% 才谈） |
| `buyInvite()` | 买贵宾请柬（grade≥6 的拍品要请柬） |
| `blackOffers(s)` / `buyBlack(s, i)` | 地下黑市（6 件，有赝品风险，买定离手） |
| `hostAuction(s)` / `hostInfo(s)` / `hostCollect(s)` | 玩家自办拍卖会（需声望 ≥ 30，3 月期，抽佣） |

---

## 5. 验收自查（本线）

| 项 | 结果 |
| --- | --- |
| `node tests/v10-craft.test.mjs` | **72 passed / 0 failed** |
| `node tests/v10-economy.test.mjs` | **87 passed / 0 failed**（含 100 局 × 60 月长期模拟，约 48s） |
| 语法检查 | `node --check` 五个 src 文件全部通过 |
| 旧档兼容 | `ensure()` 后 `JSON.parse(JSON.stringify)` 一致（两套测试均有断言） |
| 防漏洞 | 零库存/负库存/超量/非整数/同上界买卖套利/重复结算 全部有断言 |

---

## 6. 待总控处理的遗留项

1. 把 4 个文件写进 `tools/build.mjs` 后重新出包，并跑现有 `tests/` 全量回归（本线测试不依赖浏览器，可直接 `node`）。
2. 可选的 `v8_world.js` 加固补丁见 §2。
3. `v9_ui.js` 入口 4 条（§1.3）。若不想进命途入口条，也可以只在 `V10Craft` 面板里互相跳转（模块内部有交叉跳转按钮）。
