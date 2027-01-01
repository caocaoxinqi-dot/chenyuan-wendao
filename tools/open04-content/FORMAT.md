# 04 内容库改写蓝图格式（作者与生成器共用）

本目录的 `*.mjs` 是**改写蓝图**，由 `tools/open-04-author.mjs` 校验并生成
`src/v10_lives_data.js`、`src/v10_sagas_a.js`、`src/v10_sagas_b.js`、
`src/v10_sagas_c.js`、`src/v10_events_data.js`。
生成的 5 个文件必须继续兼容旧 `V10Story` 与旧档：ID、旗标、结局 ID、隐藏选项、
失败路线、分支跳转全部保留；新增字段只做追加。

## 总体文风与硬规则

- 中文、手机短段落（正文 2–4 段，每段 1–3 句），有场景、有留白，不写设定说明文。
- 禁止：`叮`、`震惊全场`、`直接拿捏`、`全场震惊`、`倒吸一口凉气`、`恐怖如斯`、
  `此子`、`众人皆惊`、`不敢相信自己的眼睛`、`MutationObserver`、`归真减负`、`</script`。
- 选项先写动作：以动词开头（如「按住…」「把…」「转身…」「去…」「留下…」），
  不要以「得/失/选择/获得/接受」开头；不要用抽象得失当选项。
- 每个重要冲突：至少 **两种主动解法**（`approach` 不同，利弊不同）+ **一个退出/不介入**
  选项（`approach:'exit'`，`costs:[]`，`months:0`，不产生后续强制委托）。
  主动解法要能靠人情、证据、技艺、交易、迁徙或实力解决。
- 不写「故人又来了/旧识重逢/又找上门」除非该素材的 `requires` 或该选项的 `requires`
  明确要求此前认识该角色（`{type:'knownActor', id:'...'}` 或 `{type:'fact', id:'...'}`）。
  基础文本要把每个角色当**第一次见面**来写；后续变体才用「那位…」。
- 不编造未发生的亲属/配偶/店铺。年龄要自洽：写了「六岁」就 `ageMin >= 72`；
  「十二个月/周岁」就 `ageMax <= 24`。不确定就不写具体岁数。
- 不写「天命/帝印」等宏大词，除非该素材本来就属于那条线。
- 每条素材必须有：谁想要什么（`who`）、为什么现在（`whyNow`）、凭什么找到玩家（`whyYou`）、
  对方下一步（`nextStep`）、时间（`time`）、地点原型（`spot`）、对象（`roles`）、
  可见证据（`evidence` 至少 2 条）、拒绝/不介入的世界变化（`refuse`）。
- 每个素材至少 2 条 `variants`：一条按地点/世界（`when:{world:'qingming'}` 或
  `when:{worldType:'诡秘'}` 等），一条按年龄/时间/前置事实/关系
  （`when:{ageMin:...}`、`when:{fact:'...'}`、`when:{knownActor:'...'}`）。
  变体要真的改变局面/证据/选项后果，不是换名字；`body` 至少一句新信息。
- 每个选项：`label`（动作）、`hint`（3–6 字策略）、`approach`（见下）、
  `outcome`（≥10 字，写清实际发生了什么，不与其它选项重复）、`fx`（数值对象，可 `{}`）、
  `costs`（字符串数组，退出项为 `[]`）、可选 `requires`、`factTypes`、`followUp`。
- `approach` 取值：`favor`（人情）、`evidence`（证据）、`craft`（技艺）、`trade`（交易）、
  `migrate`（迁徙/绕开）、`strength`（实力）、`exit`（退出/不介入）。
- `fx` 可用键：`stones`、`hp`、`heart`、`insight`、`lifespan`、`good`、`atk`；数值小而有意义。
- `costs` 是给玩家看的代价短句，如 `['气血 -3','欠下人情']`；`exit` 必须为空数组。

## 条件数据（`requires` / `excludes` / `when`）

全部是**可检查、可序列化的纯数据**，禁止函数。可用条件：

```js
{ type:'world', id:'qingming' }              // 当前所在世界
{ type:'worldType', id:'诡秘' }              // 当前世界类型
{ type:'worldVisited', id:'xingxu' }         // 曾到过某界
{ type:'ageMin', value:72 }                  // 月龄下限
{ type:'ageMax', value:144 }                 // 月龄上限
{ type:'monthMin', value:12 }                // 世界月下限
{ type:'truthCount', min:1 }                 // 已得真相碎片数
{ type:'flag', id:'...' }                    // 04 内容域旗标
{ type:'notFlag', id:'...' }
{ type:'fact', id:'...' }                    // 04 已记录事实
{ type:'notFact', id:'...' }
{ type:'knownActor', id:'...' }              // 已认识某角色
{ type:'relationship', id:'...', min:20 }    // 关系值下限
{ type:'resource', key:'stones', min:20 }    // 资源下限
{ type:'lifeId', id:'xian_di_zhuan_shi' }    // 仅作来历风味，不得锁死顺序
```

`requires`/`excludes` 是数组；`when` 是对象，支持键：`world`（字符串或数组）、
`worldNot`、`worldType`、`ageMin`、`ageMax`、`monthMin`、`season`
（`spring/summer/autumn/winter`）、`fact`、`notFact`、`knownActor`、`notKnownActor`、
`lifeId`、`truthCount`、`flag`。`when` 里任一键不满足即不匹配。

## 剧情线蓝图（sagas-a/b/c.mjs）

`export default [saga, ...]`。每个 saga：

```js
{
  id:'saga_xian_di', name:'帝魂蒙尘', style:'悲壮', lifeId:'xian_di_zhuan_shi', prefix:'xd',
  summary:'……', // 50–90 字，新的因果摘要，不写七幕流水账
  cast:[{name:'玄澈', role:'天枢仙君'}, {name:'阿蘅', role:'守灯婢女'}],
  tags:['主线','仙庭','旧部'],
  stages:[
    {
      title:'雪夜帝纹', kind:'origin', tags:['origin','main','童年'],
      text:'……\n\n……', // 2–4 短段，≥30 字，全局唯一；自洽，不假设玩家玩过上一幕
      speaker:'阿蘅', say:'……', // 关键对白，可展开；全局唯一
      who:'……', whyNow:'……', whyYou:'……', nextStep:'……',
      time:'六岁雪夜', spot:'home',
      evidence:['……','……'],
      refuse:'……',
      roles:[{id:'aheng', name:'阿蘅', role:'守灯婢女'}],
      requires:[], excludes:[], cooldown:6,
      variants:[
        { id:'v_world', when:{world:'qingming'}, body:'……' },
        { id:'v_state', when:{ageMin:180}, body:'……', choices:{ '0':{ label:'……', outcome:'……' } } }
      ],
      choices:[
        { label:'按住梁上帝纹，承下这段旧因', hint:'承下帝因', approach:'strength', outcome:'……', fx:{insight:2,heart:1}, costs:['心魔 +1'] },
        { label:'把帝纹压回骨血，装作受惊的孩子', hint:'暂避天机', approach:'favor', outcome:'……', fx:{hp:-2,heart:1}, costs:['气血 -2'] },
        { label:'熄了帝纹，任寒气侵入经脉，转身离开', hint:'不沾旧因', approach:'exit', outcome:'……', fx:{}, costs:[], months:0 }
      ]
    }
    // 共 7 幕：s1..s7 由生成器补 id
  ],
  endings:[
    { endingId:'end_xian_di_gui_lai', title:'帝座重开', text:'……' },
    { endingId:'end_du_duan_wan_gu', title:'万道退避', text:'……' },
    { endingId:'end_yi_shen_he_dao', title:'散帝归道', text:'……' }
  ],
  failEnding:{ endingId:'end_wan_gu_gu_xing', title:'雪夜孤魂', text:'……' }
}
```

生成器自动补全的旧结构（作者不要手写这些字段）：

- 阶段 id：`s1`…`s7`。
- s1 选项 0：`flags:{<prefix>_a:true}`；选项 1：`flags:{<prefix>_b:true}`。
- s2 必须有 4 个选项：前 3 个可见（2 主动 + 1 退出），第 4 个 `hidden:true`；
  生成器补 `req:{flag:'<prefix>_a'}`、`next:'s5'`、`flags:{<prefix>_h:true}`，
  新内容条件默认 `requires:[{type:'truthCount',min:1}]`（可在该选项写 `requires` 覆盖）。
- 失败阶段（默认 s4；`saga_zong_men`、`saga_bu_yi` 为 s5）有 4 个可见选项：
  前 3 个为 2 主动 + 1 退出，第 4 个标 `fail:true`（有代价的冒险/误判，不是退出），
  生成器保留 `fail:true` 并让旧运行时的失败路线直达 `failEnding`。
- 其余阶段 3 个可见选项：2 主动 + 1 退出（s7 的选项 0/1 会被补 `w0`/`w1` 旗标，
  选项 2 为退出）。
- `endings[0]` 对应 `a+w0` 路线，`endings[1]` 对应 `b` 路线，`endings[2]` 为兜底；
  真相线（`saga_tian_ji`、`saga_lun_hui`、`saga_tian_dao`）生成器自动插入隐藏结局
  `end_po_ju_zhe`（条件 `truthsAll + <prefix>_h`）。
- 所有 `endings[].endingId` 与 `failEnding.endingId` 必须与旧数据完全一致；顺序也一致。
- `cast` 名字/角色保留旧数据；`name`、`lifeId`、`style` 保留旧数据。

## 独立事件蓝图（events.mjs）

`export default [event, ...]`，必须正好 84 条，ID 与旧 `src/v10_events_data.js` 一致。

```js
{
  id:'ev_life_xian_di', lifeId:'xian_di_zhuan_shi', title:'帝火照壁', style:'悲壮',
  tier:'important', cat:'人生', age:[0,999999],
  kind:'clue', tags:['人生','仙庭','旧物'],
  text:'……\n\n……', // ≥30 字，全局唯一
  speaker:'', say:'', // 可选；有就全局唯一
  who:'……', whyNow:'……', whyYou:'……', nextStep:'……',
  time:'……', spot:'temple',
  evidence:['……','……'], refuse:'……',
  roles:[{id:'...', name:'...', role:'...'}],
  requires:[], excludes:[], cooldown:12,
  variants:[
    { id:'v_world', when:{world:'qingming'}, body:'……' },
    { id:'v_state', when:{ageMin:180}, body:'……' }
  ],
  choices:[
    // 3 个可见选项：2 主动 + 1 退出；第 4 个 hidden:true（真相线，生成器补 req:{truthCount:1}）
    { label:'……', hint:'……', approach:'evidence', outcome:'……', fx:{insight:1}, costs:['……'] },
    { label:'……', hint:'……', approach:'favor', outcome:'……', fx:{good:4}, costs:['……'] },
    { label:'转身离开，不碰这桩事', hint:'不介入', approach:'exit', outcome:'……', fx:{}, costs:[], months:0 },
    { label:'……', hint:'……', approach:'craft', outcome:'……', fx:{insight:2}, costs:['……'], hidden:true }
  ]
}
```

- 保留旧 `id`、`lifeId`（人生专属 24 条必须保留绑定）、`style`、`tier`、`cat`、`age`
  （可按文本微调，但必须是 `[min,max]` 月龄）；保留旧选项上的 `butterfly` 字段
  （如有）并挂到合适的选项上；保留 `hidden` 选项的真相条件（生成器补
  `req:{truthCount:1}`，如旧数据不同可写 `req` 覆盖）。
- 84 条标题/正文全局唯一（与 224 幕也不重复）。
- 人生专属事件必须与该人生来历相关，但写成可独立遇见的因果场景，不要求先玩过该人生线。

## 人生/结局/真相/蝴蝶蓝图（lives.mjs）

```js
export default {
  lives:[ { id, name, epithet, style, difficulty, tags, sagaId, opening, truthHint,
            ability:{ id, name, desc, mods:{...} }, // mods 数值保留旧值，desc 重写
            growth:[ { ageYears, name, desc, fx:{...} }, ... ], // 4 条，ageYears 保留
            nemesis:{ name, title, desc, lines:['...','...'] }, // name/title 保留
            endings:['end_...', ...] } // ID 与顺序保留
  ],
  endings:[ { id, name, grade, style, truth, cond, text, hidden? } ], // 32 条，id/name/grade/style/truth/cond 保留；text 重写
  truths:[ { id, order, name, hint, text } ], // 7 条，id/order/name 保留；hint/text 可精修
  butterflies:[ { id, title, kind, style, delayMonths, crossLife, text, choices:[{label,hint,outcome,fx,flags?,worldFlags?,truth?}] } ], // 19 条；id/title/kind/delayMonths/crossLife 必须保留
  ultimateTruth:'……',
  plotButterflies:{ ... } // 原样保留
}
```

- `end_fan_ren_zhong_lao` 的正文**不得**编造配偶、子女或铺子；改成不依赖未发生事实的平凡终老。
- 其它结局/蝴蝶也不得凭空写玩家一定娶妻/开店/有孙儿；用「若你曾…」或只写可验证的结果。
- 蝴蝶效应保留 `id/title/kind/delayMonths/crossLife` 与 3 个选项结构；`text` 和
  `outcome` 重写成清楚、有场景、无「叮/震惊」的文本；`truth`/`worldFlags` 保留。
- `bf_saved_child` 标题保持「幼年救下的孩子」、`delayMonths:1440`、`crossLife:true`；
  `bf_spared_enemy` 标题保持「放走的敌人」、`delayMonths:1200`、`crossLife:true`。

## 自检

作者完成后运行：

```bash
node tools/open-04-blueprint-check.mjs tools/open04-content/<file>.mjs
```

必须 0 错误再结束。
