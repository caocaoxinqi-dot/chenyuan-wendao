# 尘缘问道 · 事件作者手册

本手册说明如何在不改 JavaScript 的前提下，为《尘缘问道》新增「五域奇遇」事件。

## 1. 文件位置与打包方式

- 所有事件放在 `content/events/*.json`，每个文件是一个 **JSON 数组**。
- `node tools/build.mjs` 会读取全部 JSON，做内容校验后打包进 `index.html` 的 `window.CY_CONTENT.events`。
- 游戏启动时由 `loadExternalAtlas()` 载入；无需修改 `src/v5_chronicle.js`。

## 2. 单条事件结构

```json
{
  "id": "dahuang_example_01",
  "region": "dahuang",
  "title": "荒原上的旧碑",
  "text": "你在大荒深处遇见一块半埋的黄沙里的石碑……（不少于 24 字）",
  "weight": 10,
  "season": "autumn",
  "realmMin": 0,
  "realmMax": 3,
  "remainMax": 10,
  "tags": ["body"],
  "loc": ["dahuang_1"],
  "upgrade": "再次遇见时，旧碑上的裂纹似乎又深了一分。",
  "safe": {
    "key": "safe",
    "label": "蹲下身，把碑文拓下来",
    "sub": "稳妥 · 耗时 1 月",
    "text": "结果正文（不少于 24 字）……",
    "r": { "st": 30, "ins": 1, "qi": 0.08 }
  },
  "bold": {
    "key": "bold",
    "label": "以灵力震开石碑，看看底下压着什么",
    "sub": "凶险 · 耗时 2 月",
    "text": "结果正文（不少于 24 字）……",
    "r": { "st": 80, "heart": 3, "bag": { "jade": 1 } }
  }
}
```

### 必填字段

| 字段 | 说明 |
| --- | --- |
| `id` | 全局唯一，建议 `区域_主题_序号` |
| `region` | `dahuang` / `sanqian` / `beidou` / `forbidden` / `xianyu` 之一 |
| `title` | 事件标题，至少 2 字 |
| `text` | 事件正文，至少 24 字 |
| `safe` / `bold` | 两个选择，均需 `label`（≥4 字）、`text`（≥24 字）、`r` 奖励对象 |

### 可选字段（上下文匹配）

| 字段 | 作用 |
| --- | --- |
| `weight` | 基础权重，默认 10 |
| `season` | `spring` / `summer` / `autumn` / `winter`，命中季节权重 ×1.8 |
| `realmMin` / `realmMax` | 境界区间；低于 `realmMin` 权重 ×0.12，高于 `realmMax` 权重 ×0.4 |
| `remainMax` | 余寿不超过该年数时权重 ×2.2（临近寿尽事件） |
| `tags` | 天赋 tag 命中权重 ×1.9（如 `body` / `gugu` / `fire`） |
| `loc` | 当前地点 id 命中权重 ×2.6 |
| `upgrade` | 再次遇见时的「旧事再临」开场 |
| `noNpc` | 设为 `true` 时不追加「故人重逢」选项 |

### 奖励对象 `r`

支持：`st`（灵石）、`qi`（修为比例）、`ins`（悟性）、`good`（善缘）、`heart`（心魔）、
`life`（寿元年数）、`curse`（岁月诅咒月数）、`atk` / `hp`（永久攻防）、`ess`（宝术精元）、
`bag`（物品 `{key: 数量}`）、`unlock`（解锁玩法 id）、`wound`（道伤 `{name, desc, penalty}`）。

数值范围由 `tools/build.mjs` 校验：`|st| ≤ 5000`、`|life| ≤ 100`、`|heart| ≤ 40`。

## 3. 内容 lint

运行：

```bash
node tools/lint-content.mjs
```

会被拦下的写法：

- 模板结算句：`你选择了「…」`、`事情逐渐明朗`、`新的线索指向下一处`
- 斜杠拼接：`目标伏诛/事情办妥`
- 过短正文（< 24 字）
- 重复正文
- 缺少 `id` / `region` / `title`，或选择结构不完整
- 奖励越界

## 4. 冷却与多世变体

- **已读冷却**：同一事件 18 个月内再次抽取，权重 ×0.04；累计 2 次以上再 ×0.5。
- **多世重游**：上一世遇过的事件，新一世首次再遇会随机加上「【再世重游】」开场与收束，
  文案取自 `LIFE_REVISIT_OPENINGS` / `LIFE_REVISIT_ENDINGS`，由事件 id + 人生 id 做种子。
- 已读记录存放在 `v5plus.atlas.seen[id].lastAt`，跨世记录存放在 `v5plus.meta.seenEvents[id]`。

## 5. 推荐工作流

1. 新建 `content/events/my_story.json`，写入数组。
2. `node tools/lint-content.mjs` 自查。
3. `node tools/build.mjs` 打包。
4. `node tests/v5-chronicle.test.mjs` 跑回归（含事件池数量与重复率断言）。
