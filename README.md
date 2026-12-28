# 尘缘问道 · 红尘命途（v7.1.0 PWA）

剧情驱动的命途修仙人生游戏。纯静态、零外部运行依赖、可安装为手机竖屏 PWA，支持离线游玩与本地自动存档。

> 正式地址：<https://chenyuan-wendao-888.surge.sh/>
>
> 当前版本：`7.1.0`（build `chenyuan-v71-7.1.0`），版本号以根目录 `version.js` 为准。

## v7.1.0 核心内容

### 1. 分级剧情节奏

命途事件按篇幅和权重分为四档：

| 档位 | 篇幅 | 选择数 | 定位 |
| --- | --- | --- | --- |
| 小事 | 20–45 字 | 2 | 轻量日常与微选择 |
| 普通 | 50–90 字 | 2–3 | 带得失的常规遭遇 |
| 重要 | 100–160 字 | 3 | 有前情与后果的阶段事件 |
| 爽点 | 120–180 字 | 3 | 高压反转与高回报时刻 |

抽取带节奏约束：连续小事不超过 2 次；任意连续 3 次推进至少出现 1 次爽点；每 10 次至少出现 1 次阶段大爽点；同一爽点类型不会在短间隔内重复。命途页只保留当前选择与「眼下之事」，不再固定展示整世篇章。

### 2. 诸天界门与万界穿行

- **13 个可穿行世界**：青冥剑界、万妖古界、星墟残界、幽冥黄泉界、太初帝界、无垢佛界、机甲残界、浮空魔法学院、洪荒凶界、武道天阶、时之裂隙、深海古殿、虚妄之镜。
- 每个世界有独立危险度、界面压制、穿行代价、当地事件与特产；离界前会提示代价与下一步可得。
- 世界产出可回流到神兵、帝经、洞天与丹道，不是孤立副本。

### 3. 五大修仙系统

- **帝经神通**：太初帝经、混沌开天经、周天星斗经等 8 部帝经，含分支、层数、共鸣与反噬；通过残页参悟，用悟性推演道痕。
- **极道神兵**：6 类本命器（剑、刀、枪、杖、镜、铃），开炉、祭炼、渡劫三阶段；包含器灵、亲和、裂痕与锻造失败风险。
- **洞天福地**：六块灵田可种植灵草、雪莲、赤血芝、菩提籽；可驯养灵兽、招募居民、建造灵田/药圃/护山大阵，并受气候与灵脉影响。
- **丹道万药**：8 张丹方、四种火候、正途/偏锋分支；成丹与炸炉并存，需平衡丹毒、药抗、火毒。
- **跨系统联动**：界门、洞天、丹道、神兵、帝经、拍卖与宗门之间存在双向产出链；测试覆盖 11 条联动链与四条界门回流。

### 4. 延续的长线与存档能力

- **长线修行**：飞升仙界十六境、永恒纪元、寿元自在、亲友长生赐福；成长线不设硬上限。
- **人生记录**：章回体小说生成、国风人生卷轴海报、分享文案。
- **自愿赞赏**：无强制广告、无内购；作者可在游戏内生成并替换 `author-config.js`，详见根目录 `赞赏与推广实操指南.md`。
- **存档**：IndexedDB 主存 + `localStorage` 镜像，三槽轮换备份与关键节点快照；支持导出/导入与坏档拦截。
- **节奏建议**：游戏已内置命途指引，可在首次进入时按引导熟悉系统，也可跳过。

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
node tests/v71-pacing.test.mjs   # 分级节奏、保底与不重复约束
node tests/v71-six.test.mjs      # 六项系统、防重复结算与跨系统联动
node tests/v71-ui.test.mjs       # 390×844 首屏、触控高度、滚动与桌面适配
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
