/* 05 号线 · 十三界自由旅行与世界演变 · 静态数据（纯 JSON，可序列化） */
(function(){
'use strict';

const BIRTH_REGIONS = {
  qingshi:{ id:'qingshi', name:'青石镇', legacyLocId:'qingshi', terrain:'河谷', note:'青石城外的河谷小镇，石磨声慢。' },
  linhe:{ id:'linhe', name:'临河渡', legacyLocId:'qingxi', terrain:'水岸', note:'渡口旧风灯终夜不灭，属青溪水岸一带。' },
  heishan:{ id:'heishan', name:'黑山坳', legacyLocId:'zhulin', terrain:'山坳', note:'青竹山脉西麓的山坳，松脂与冷土常年不散。' },
  luoyan:{ id:'luoyan', name:'落雁关', legacyLocId:'qingshi', terrain:'边关', note:'青石城北的旧关隘，号角声隔着土墙传来。' },
  wudong:{ id:'wudong', name:'雾洞寨', legacyLocId:'buzhai', terrain:'山寨', note:'南疆百蛊寨外围的木楼小寨。' },
  baiyan:{ id:'baiyan', name:'白盐滩', legacyLocId:'tinglan', terrain:'盐滩', note:'听澜港外的盐滩，盐车碾过碎石吱呀作响。' },
  qinghe:{ id:'qinghe', name:'清河集', legacyLocId:'wushi', terrain:'集市', note:'散修雾市外围的早集，石桥头有一间旧茶铺。' },
  zhulin:{ id:'zhulin', name:'竹溪坞', legacyLocId:'zhulin', terrain:'竹坞', note:'青竹山脉里的竹坞，屋后只有一条竹桥。' },
  chishui:{ id:'chishui', name:'赤水驿', legacyLocId:'huangsha', terrain:'驿道', note:'黄沙古道起点的旧驿站。' },
  yunmeng:{ id:'yunmeng', name:'云梦泽', legacyLocId:'qingxi', terrain:'泽畔', note:'青溪下游的泽畔渔棚，水鸟低鸣。' },
  xuepo:{ id:'xuepo', name:'雪坡村', legacyLocId:'xuanbing', terrain:'雪原', note:'北原玄冰城外的雪坡小村。' },
  gucheng:{ id:'gucheng', name:'古陈城', legacyLocId:'luojing', terrain:'旧城', note:'洛京神都南郊的旧城，铜钉黑漆门犹在。' }
};

const LEGACY_WORLD_LOC = {
  qingming:'gujian', yaogu:'wanyao', xingxu:'xingxu', huangquan:'huangquan', taichu:'tianshu',
  wugou:'leiyin', jiashi:'wushi', mofa:'tianshu', honghuang:'wanyao', wudao:'taiyi',
  shikong:'xingxu', haiyang:'tinglan', xuwang:'wushi'
};

const LEGACY_TO_WORLD = {
  gujian:{ worldId:'qingming', locId:'qm_battlefield' },
  taiyi:{ worldId:'qingming', locId:'qm_city' },
  wanyao:{ worldId:'yaogu', locId:'yg_wild' },
  yaoting:{ worldId:'yaogu', locId:'yg_sect' },
  xingxu:{ worldId:'xingxu', locId:'xx_battlefield' },
  huangquan:{ worldId:'huangquan', locId:'hq_abyss' },
  youminghe:{ worldId:'huangquan', locId:'hq_city' },
  tianshu:{ worldId:'taichu', locId:'tc_city' },
  luojing:{ worldId:'taichu', locId:'tc_sect' },
  leiyin:{ worldId:'wugou', locId:'wg_sect' },
  wushi:{ worldId:'jiashi', locId:'js_market' },
  wudong:{ worldId:'yaogu', locId:'yg_city' },
  tinglan:{ worldId:'haiyang', locId:'hy_city' },
  xuanbing:{ worldId:'xingxu', locId:'xx_wild' },
  zhulin:{ worldId:'wugou', locId:'wg_wild' }
};

const ACCESS_METHODS = {
  guide:{ id:'guide', name:'请引路人', months:1, stones:6, riskDelta:0, desc:'花 6 灵石请一位熟悉此地的引路人，多走 1 月，避开大半暗险。' },
  escort:{ id:'escort', name:'随队护送', months:2, stones:2, riskDelta:0, desc:'跟着商队或巡队同行，多走 2 月、付 2 灵石照应，风险不增。' },
  craft:{ id:'craft', name:'凭技艺通行', months:0, stones:0, riskDelta:0, desc:'凭此界法则技艺（淬器/凭证/渡引等）获得通行资格，不额外耗时耗资。' },
  relation:{ id:'relation', name:'凭人情通行', months:0, stones:0, riskDelta:0, desc:'此界人情已足（敬意 ≥ 2），当地人愿意为你作保。' },
  force:{ id:'force', name:'硬闯', months:0, stones:0, riskDelta:2, desc:'不找门路直接闯入：风险 +2，途中气血损耗加重，重伤时不可硬闯。' }
};

const WORLD_META = {
  qingming: {
    importance:5, legacyLocId:'gujian', regionName:'青冥山域',
    lawMechanic: {
      id:'swordTemper', name:'借剑意淬器', action:'借剑意淬器', months:1, maxLevel:3,
      resKey:'swordIntent', resName:'剑意',
      desc:'在剑炉边引一缕无主剑意淬炼器物。剑意足时，青冥行路不再刮骨，断锋古路也会认你。',
      effectDesc:'每级使青冥剑界行路气血损耗 -1（最低 0）；2 级起可走「断锋古路」；亦可作为青冥高危之地的「技艺」通行凭证。',
      costBag:'青冥剑髓'
    },
    livelihoods: [
      { id:'qm_grind', name:'剑炉磨剑', whereTypes:['仙城','宗门遗址','黑市'], months:1, desc:'替剑炉磨砺新剑，听剑鸣辨锋，攒下剑意与灵石。', stones:9, res:'青冥剑髓', resQty:1 },
      { id:'qm_sweep', name:'替剑冢扫碑', whereTypes:['远古战场','禁地'], months:1, desc:'替守冢人清扫断碑，抄下旧剑名，换一顿热饭与剑意。', stones:6, res:'断锋寒铁', resQty:1 }
    ],
    conflict: {
      id:'qm_forge', name:'剑炉与守冢之争', startTension:46,
      desc:'剑炉要取断锋寒铁重铸名剑，守冢剑灵却认定断剑是先祖遗骨，半步不让。',
      sides:[ { id:'forge', name:'剑宗剑炉', desc:'要矿要火，盼重铸名剑。' }, { id:'tomb', name:'守冢剑灵', desc:'守碑守骨，不许再动断剑。' } ],
      actions:[
        { id:'mediate', name:'摆酒调停', desc:'请两方到剑城茶肆坐下，把话摊开说。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替剑炉说话', desc:'劝守冢让出三成废铁，剑炉替守冢重修碑亭。', months:1, tension:8, side:'forge', respect:1, prosperity:4 },
        { id:'sideB', name:'替守冢守碑', desc:'帮守冢把断剑登记入册，劝剑炉改用寒铁矿脉。', months:1, tension:8, side:'tomb', respect:1, prosperity:2 }
      ]
    },
    crises:[
      { id:'sword_echo', name:'万剑反噬', desc:'古剑齐鸣，剑意冲垮坊市，断锋寒铁矿道塌陷。', locTypes:['仙城','荒野','宗门遗址'], prosperityLoss:24, dangerDelta:1, closeChance:0.4 },
      { id:'forge_crack', name:'剑炉炸膛', desc:'炉火失控，半条街的屋檐都被剑光削平。', locTypes:['仙城','黑市'], prosperityLoss:18, dangerDelta:1, closeChance:0.3 }
    ],
    newsSources:['剑宗传讯','过路剑修','驿报']
  },
  yaogu: {
    importance:4, legacyLocId:'wanyao', regionName:'万妖古林',
    lawMechanic: {
      id:'migrationCorridor', name:'谈迁徙通道', action:'谈迁徙通道', months:2, maxLevel:2,
      resKey:'respect', resName:'妖庭敬意',
      desc:'与妖庭和白鹿君一脉谈出一条兽群迁徙通道。谈成后古林妖瘴不再侵心，兽迁古道可通。',
      effectDesc:'1 级起：万妖古界行路心魔损耗 -1（最低 0），开启「兽迁古道」；2 级：兽潮灾损减半，可作为万妖高危之地的「技艺」凭证。',
      costBag:'古林道果'
    },
    livelihoods: [
      { id:'yg_guide', name:'替猎队引兽', whereTypes:['仙城','荒野'], months:1, desc:'替古林猎队辨认兽踪、引开凶兽，按规矩分一份灵石与妖庭敬意。', stones:8, res:'妖血神晶', resQty:1 },
      { id:'yg_herb', name:'采古林药', whereTypes:['荒野','灵脉'], months:1, desc:'在古林边缘采药，替妖城药铺凑齐一篓道果。', stones:7, res:'古林道果', resQty:1 }
    ],
    conflict: {
      id:'yg_hunt', name:'猎场与兽迁之争', startTension:48,
      desc:'妖庭猎队要把古林猎场再往外扩十里，白鹿君一脉却要留出兽群迁徙的旧道。',
      sides:[ { id:'hunt', name:'妖庭猎队', desc:'要猎场要收成，认血脉强弱。' }, { id:'deer', name:'白鹿君一脉', desc:'要留兽道，护幼兽过冬。' } ],
      actions:[
        { id:'mediate', name:'请两方共议兽道', desc:'把旧兽道与新猎场划开，各退一步。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替猎队划猎场', desc:'帮猎队立界桩，猎获归妖庭。', months:1, tension:8, side:'hunt', respect:1, prosperity:4 },
        { id:'sideB', name:'替白鹿守兽道', desc:'帮白鹿君一脉在兽道口插青枝为记。', months:1, tension:8, side:'deer', respect:1, prosperity:2 }
      ]
    },
    crises:[
      { id:'beast_tide', name:'兽潮过境', desc:'凶兽成群冲出古林，沿途灵脉与妖城都受冲击。', locTypes:['荒野','灵脉','仙城'], prosperityLoss:26, dangerDelta:1, closeChance:0.4 },
      { id:'miasma_bloom', name:'妖瘴倒灌', desc:'古林紫雾漫进妖城，弱小的妖族幼崽先病倒。', locTypes:['仙城','荒野','黑市'], prosperityLoss:16, dangerDelta:1, closeChance:0.25 }
    ],
    newsSources:['妖城耳语','猎队口信','商队']
  },
  xingxu: {
    importance:4, legacyLocId:'xingxu', regionName:'星墟碎陆',
    lawMechanic: {
      id:'starCalibrated', name:'校准星盘', action:'校准星盘', months:1, maxLevel:2,
      resKey:'starDust', resName:'星砂',
      desc:'用观星台的残盘校准时序与星轨。星盘校准后，星墟行路耗时缩短，星塔航道不再绕远。',
      effectDesc:'每级使星墟残界内行路耗时 -1（最低 1 月）；1 级起开启「校准星路」；亦可作为星墟高危之地的「技艺」凭证。',
      costBag:'陨星核'
    },
    livelihoods: [
      { id:'xx_salvage', name:'拾星骸', whereTypes:['仙城','荒野'], months:1, desc:'在陨星荒原捡拾碎星与废星骸，卖给观星者营地。', stones:9, res:'星髓神铁', resQty:1 },
      { id:'xx_observe', name:'替观星台抄星轨', whereTypes:['宗门遗址','观星台'], months:1, desc:'替观星者记录星轨偏移，换一份口粮与星砂。', stones:7, res:'陨星核', resQty:1 }
    ],
    conflict: {
      id:'xx_lane', name:'星路航道之争', startTension:44,
      desc:'观星者残部要保住观星台的静默航道，星骸贩子却想把碎星航道挖开卖废铁。',
      sides:[ { id:'watcher', name:'观星者残部', desc:'守星盘，求航道安稳。' }, { id:'scrapper', name:'星骸贩子', desc:'拆星骸，认现钱。' } ],
      actions:[
        { id:'mediate', name:'划出禁拆星域', desc:'让贩子只在碎星海作业，观星台保留主航道。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替观星者守盘', desc:'帮观星者把星盘搬进更深的穹顶。', months:1, tension:8, side:'watcher', respect:1, prosperity:2 },
        { id:'sideB', name:'替星骸贩子找矿', desc:'替贩子标出几处无主星骸，换一笔抽成。', months:1, tension:8, side:'scrapper', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'star_storm', name:'星暴', desc:'星辉风暴扫过碎陆，观星台的天线被吹断。', locTypes:['仙城','观星台','荒野'], prosperityLoss:22, dangerDelta:1, closeChance:0.4 },
      { id:'gravity_tide', name:'引力乱流', desc:'碎陆忽然互相拉扯，几处栈桥被扯离原位。', locTypes:['荒野','深渊','远古战场'], prosperityLoss:20, dangerDelta:2, closeChance:0.45 }
    ],
    newsSources:['星盘讯息','商队','观星者传讯']
  },
  huangquan: {
    importance:4, legacyLocId:'huangquan', regionName:'幽冥渡口',
    lawMechanic: {
      id:'ferryPact', name:'认渡口旧约', action:'认渡口旧约', months:1, maxLevel:2,
      resKey:'ferryCredit', resName:'渡引',
      desc:'在奈何古渡认下一段旧约，替无主纸船点灯。渡口认了你的名字，阴气便不再重压。',
      effectDesc:'1 级起：幽冥黄泉界行路气血损耗 -1、心魔 -1（最低 0），开启「潮汐渡」；2 级：渡口可为你作保，作为黄泉高危之地的「技艺」凭证。',
      costBag:'黄泉幽晶'
    },
    livelihoods: [
      { id:'hq_ferryman', name:'替渡口撑船', whereTypes:['仙城','古渡'], months:1, desc:'替摆渡人撑几趟纸船，收一点灵石与渡引。', stones:8, res:'黄泉幽晶', resQty:1 },
      { id:'hq_scribe', name:'抄旧账', whereTypes:['宗门遗址','黑市'], months:1, desc:'替旧祠判官誊抄旧账，字里行间都是未还的人情。', stones:7, res:'彼岸花种', resQty:1 }
    ],
    conflict: {
      id:'hq_debt', name:'旧约与私渡之争', startTension:50,
      desc:'渡主旧祠要按旧约收渡资，无灯黑市却私开不记名的黑渡，旧账越撕越乱。',
      sides:[ { id:'ferry', name:'渡主旧祠', desc:'认旧约，一笔记一笔。' }, { id:'black', name:'无灯黑市', desc:'只认现钱，不问来路。' } ],
      actions:[
        { id:'mediate', name:'重订渡约', desc:'把旧约与新渡并成一本账，抽成修渡口。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替旧祠查私渡', desc:'帮判官封了两条黑渡船。', months:1, tension:8, side:'ferry', respect:1, prosperity:2 },
        { id:'sideB', name:'替黑市护黑渡', desc:'替黑渡望风，抽一份过路钱。', months:1, tension:8, side:'black', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'ghost_army', name:'阴兵巡夜', desc:'阴兵列阵过境，沿途活人避让不及，鬼市被迫闭市。', locTypes:['仙城','古渡','荒野'], prosperityLoss:24, dangerDelta:2, closeChance:0.45 },
      { id:'river_flood', name:'忘川涨水', desc:'忘川倒灌，纸船成片漂散，旧账泡成一团墨。', locTypes:['古渡','荒野','黑市'], prosperityLoss:18, dangerDelta:1, closeChance:0.35 }
    ],
    newsSources:['渡口风闻','纸船口信','黑市耳语']
  },
  taichu: {
    importance:4, legacyLocId:'tianshu', regionName:'太初帝域',
    lawMechanic: {
      id:'decreeRead', name:'读残诏', action:'读残诏', months:1, maxLevel:2,
      resKey:'decreeShard', resName:'诏文',
      desc:'在帝庭旧宫的石阶上读半片残诏，借一缕帝威护身。读懂后残诏压身不再伤你，帝道也会为你让路。',
      effectDesc:'每级使太初帝界行路气血损耗 -1（最低 0）；1 级起开启「帝诏古道」；2 级可作为太初高危之地的「技艺」凭证。',
      costBag:'残诏金简'
    },
    livelihoods: [
      { id:'tc_copy', name:'拓残诏', whereTypes:['仙城','荒野'], months:1, desc:'替旧书铺拓印残诏，一字一句都是旧朝律令。', stones:9, res:'残诏金简', resQty:1 },
      { id:'tc_tomb', name:'替帝陵守灵', whereTypes:['远古战场','禁地'], months:1, desc:'替帝陵守灵添灯，换一份帝血与诏文。', stones:7, res:'太初帝血', resQty:1 }
    ],
    conflict: {
      id:'tc_tomb', name:'守诏者与拓诏遗民之争', startTension:46,
      desc:'守诏者不许任何人带走残诏，拓诏遗民却要靠拓印残诏换粮过冬。',
      sides:[ { id:'guard', name:'守诏者', desc:'诏不出陵，一字不流。' }, { id:'folk', name:'拓诏遗民', desc:'拓诏换粮，只求活命。' } ],
      actions:[
        { id:'mediate', name:'立拓诏旧例', desc:'许遗民每月拓三张，抄本归守诏者封存。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替守诏者封碑', desc:'帮守诏者把残碑移回旧宫。', months:1, tension:8, side:'guard', respect:1, prosperity:2 },
        { id:'sideB', name:'替遗民拓诏', desc:'替遗民多拓几张残诏，换他们过冬的粮。', months:1, tension:8, side:'folk', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'decree_storm', name:'残诏风暴', desc:'残诏碎光席卷荒原，半座旧宫的匾额被掀落。', locTypes:['仙城','荒野','宗门遗址'], prosperityLoss:24, dangerDelta:1, closeChance:0.4 },
      { id:'imperial_press', name:'帝威压城', desc:'帝影在城头显形，满城人跪伏难起，商路断绝。', locTypes:['仙城','帝台','禁地'], prosperityLoss:20, dangerDelta:2, closeChance:0.35 }
    ],
    newsSources:['驿报','旧宫传讯','商队']
  },
  wugou: {
    importance:3, legacyLocId:'leiyin', regionName:'无垢莲域',
    lawMechanic: {
      id:'sutraClear', name:'听经洗心', action:'听经洗心', months:1, maxLevel:2,
      resKey:'sutraMerit', resName:'经功',
      desc:'在莲池边听完一卷经，替佛塔抄一页经。心尘被洗去，莲海潮路也认你的经声。',
      effectDesc:'每级使休整时心魔多降 2；1 级起开启「莲池潮路」与「梵音古道」；2 级可作为无垢高危之地的「技艺」凭证。',
      costBag:'菩提圣露'
    },
    livelihoods: [
      { id:'wg_copy', name:'抄经换斋', whereTypes:['仙城','宗门遗址'], months:1, desc:'替佛城经堂抄一卷经，换一顿素斋与经功。', stones:8, res:'菩提圣露', resQty:1 },
      { id:'wg_lotus', name:'采莲', whereTypes:['荒野','佛塔','灵脉'], months:1, desc:'替莲池采莲蓬，换莲籽与一点经功。', stones:6, res:'无垢莲籽', resQty:1 }
    ],
    conflict: {
      id:'wg_incense', name:'莲池戒律与黑市香火之争', startTension:42,
      desc:'莲池戒律不许佛城背后卖破戒物，尘心黑市却养活了半城穷苦人。',
      sides:[ { id:'precept', name:'莲池戒律院', desc:'守戒，清正香火。' }, { id:'market', name:'尘心黑市', desc:'讨生活，不问戒律。' } ],
      actions:[
        { id:'mediate', name:'设济贫香火账', desc:'让黑市抽一成香火钱修莲池义仓。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替戒律院清市', desc:'帮戒律院劝退几家破戒摊。', months:1, tension:8, side:'precept', respect:1, prosperity:2 },
        { id:'sideB', name:'替黑市求情', desc:'替穷苦摊主向戒律院求一条活路。', months:1, tension:8, side:'market', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'sand_question', name:'问心沙暴', desc:'梵音卷着黄沙压城，心尘重的人当场迷了路。', locTypes:['仙城','荒野','佛塔'], prosperityLoss:20, dangerDelta:1, closeChance:0.3 },
      { id:'plague_herb', name:'时疫', desc:'莲城外三村同时发热，药材一时紧俏。', locTypes:['仙城','荒野','黑市'], prosperityLoss:22, dangerDelta:1, closeChance:0.3 }
    ],
    newsSources:['梵音传讯','香客口信','商队']
  },
  jiashi: {
    importance:5, legacyLocId:'wushi', regionName:'机甲残域',
    lawMechanic: {
      id:'credential', name:'修复通行凭证', action:'修复通行凭证', months:2, maxLevel:2,
      resKey:'coreParts', resName:'机巧零件',
      desc:'收集废甲零件，在信号塔下重写一张通行凭证。凭证有效时，巡逻机甲不再扫射，禁械区的闸门也肯为你打开。',
      effectDesc:'1 级起：机甲残界行路气血损耗归零，开启「凭证栈道」「机武旧道」；2 级：凭证可保你通过禁械区，并作为机甲高危之地的「技艺」凭证。',
      costBag:'机巧核心'
    },
    livelihoods: [
      { id:'js_scrap', name:'拆解废甲', whereTypes:['仙城','荒野'], months:1, desc:'拆解报废机甲，挑出还能用的核心与零件。', stones:10, res:'机巧核心', resQty:1 },
      { id:'js_repair', name:'修信号塔', whereTypes:['宗门遗址','信号塔'], months:1, desc:'替信号塔换一段线缆，换灵石与寒晶装甲。', stones:8, res:'寒晶装甲', resQty:1 }
    ],
    conflict: {
      id:'js_number', name:'军团编号与商队通行权之争', startTension:48,
      desc:'残存军团要求人人验编号，废铁商队却要自由进出；一张凭证，两边都不肯松手。',
      sides:[ { id:'legion', name:'残存军团', desc:'认编号，守闸门。' }, { id:'caravan', name:'废铁商队', desc:'认货认钱，不认编号。' } ],
      actions:[
        { id:'mediate', name:'重编商队通行号', desc:'给商队编临时号，军团按月核验。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替军团查黑号', desc:'帮军团查封几张伪造凭证。', months:1, tension:8, side:'legion', respect:1, prosperity:2 },
        { id:'sideB', name:'替商队修旧号', desc:'替商队把旧号修得能过闸机。', months:1, tension:8, side:'caravan', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'drone_riot', name:'失控机群', desc:'巡逻机群忽然集体失控，据点外围的栈桥被炮火打断。', locTypes:['仙城','荒野','宗门遗址'], prosperityLoss:24, dangerDelta:2, closeChance:0.4 },
      { id:'furnace_leak', name:'熔炉泄露', desc:'旧厂排渣口堵死，熔炉热浪把半条街烤得发白。', locTypes:['仙城','深渊','黑市'], prosperityLoss:20, dangerDelta:1, closeChance:0.35 }
    ],
    newsSources:['塔台电波','商队','拾荒者口信']
  },
  mofa: {
    importance:4, legacyLocId:'tianshu', regionName:'浮空学院',
    lawMechanic: {
      id:'contract', name:'订立言灵契约', action:'订立言灵契约', months:1, maxLevel:2,
      resKey:'quillInk', resName:'契约墨',
      desc:'在星塔下写一份措辞严谨的言灵契约：许愿必付代价，但契约会替你挡掉沿途的临时索价。',
      effectDesc:'契约有效期内（24 月）：魔法学院行路不再被临时记名索价；1 级起开启「契约捷径」；2 级可作为学院高危之地的「技艺」凭证。',
      costBag:'契约羊皮'
    },
    livelihoods: [
      { id:'mf_copy', name:'抄录契约', whereTypes:['仙城','宗门遗址'], months:1, desc:'替星塔抄录旧契约，一字之差就是一条命。', stones:9, res:'契约羊皮', resQty:1 },
      { id:'mf_tutor', name:'代写书谜', whereTypes:['黑市','观星台'], months:1, desc:'替书商写谜面，换魔晶与一点契约墨。', stones:7, res:'魔晶', resQty:1 }
    ],
    conflict: {
      id:'mf_book', name:'星塔议会与禁书管理员之争', startTension:44,
      desc:'星塔要把禁书锁进高层，管理员却认为禁书该让肯付代价的人读。',
      sides:[ { id:'tower', name:'星塔议会', desc:'锁书，守规矩。' }, { id:'keeper', name:'禁书管理员', desc:'借书可以，拿记忆来换。' } ],
      actions:[
        { id:'mediate', name:'立借阅契', desc:'许人立契借书，逾期以记忆抵债，双方各退一步。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替议会封书库', desc:'帮议会把禁书库的封印重画一遍。', months:1, tension:8, side:'tower', respect:1, prosperity:2 },
        { id:'sideB', name:'替管理员抄目录', desc:'帮管理员把禁书目录抄全，免得借错。', months:1, tension:8, side:'keeper', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'contract_backlash', name:'契约反噬', desc:'城中旧契约同时反噬，半条浮空街的招牌都开始说胡话。', locTypes:['仙城','黑市','宗门遗址'], prosperityLoss:22, dangerDelta:1, closeChance:0.4 },
      { id:'island_fall', name:'浮岛坠落', desc:'一座失控浮岛擦过学院城墙，碎石砸断了栈道。', locTypes:['仙城','荒野','观星台'], prosperityLoss:20, dangerDelta:2, closeChance:0.35 }
    ],
    newsSources:['星塔传讯','书灵口信','商队']
  },
  honghuang: {
    importance:3, legacyLocId:'wanyao', regionName:'洪荒兽域',
    lawMechanic: {
      id:'beastPath', name:'筑补天兽道', action:'筑补天兽道', months:2, maxLevel:2,
      resKey:'butianDust', resName:'补天石屑',
      desc:'用补天石屑在凶兽荒原筑一道矮墙兽道，把兽群引开。墙成后血煞伤不到你，兽道也成了一条生路。',
      effectDesc:'每级使洪荒凶界行路气血损耗 -1（最低 0）；1 级起开启「补天兽道」；2 级起兽潮灾损减半，并作为洪荒高危之地的「技艺」凭证。',
      costBag:'补天石屑'
    },
    livelihoods: [
      { id:'hh_hunt', name:'猎兽换骨', whereTypes:['仙城','荒野'], months:1, desc:'随猎队猎一头落单凶兽，换精血与补天石屑。', stones:9, res:'凶兽精血', resQty:1 },
      { id:'hh_mason', name:'采补天石', whereTypes:['宗门遗址','祭坛'], months:1, desc:'在旧坛边采补天残石，磨成石屑换粮。', stones:8, res:'补天石屑', resQty:1 }
    ],
    conflict: {
      id:'hh_beast', name:'补天遗族与猎队之争', startTension:50,
      desc:'补天遗族要留出兽道让兽群过冬，猎队却要在荒原上再开三处猎场。',
      sides:[ { id:'tribe', name:'补天遗族', desc:'补天筑墙，留兽道。' }, { id:'hunt', name:'荒原猎队', desc:'靠山吃山，猎兽换粮。' } ],
      actions:[
        { id:'mediate', name:'划兽道与猎场', desc:'让猎队只在兽道外设套，遗族替猎队补墙。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替遗族筑墙', desc:'帮遗族抬石补墙，挡住兽群。', months:1, tension:8, side:'tribe', respect:1, prosperity:2 },
        { id:'sideB', name:'替猎队设套', desc:'帮猎队在荒原外沿布套索。', months:1, tension:8, side:'hunt', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'blood_storm', name:'血煞风暴', desc:'血煞卷过荒原，补天石墙被吹开一道口子。', locTypes:['仙城','荒野','远古战场'], prosperityLoss:24, dangerDelta:2, closeChance:0.4 },
      { id:'beast_trample', name:'兽群踩踏', desc:'受惊的兽群踏过荒原，沿途棚屋尽毁。', locTypes:['荒野','灵脉','祭坛'], prosperityLoss:22, dangerDelta:1, closeChance:0.4 }
    ],
    newsSources:['猎队口信','遗族传话','商队']
  },
  wudao: {
    importance:3, legacyLocId:'taiyi', regionName:'天阶武域',
    lawMechanic: {
      id:'wuRank', name:'登阶拓碑', action:'登阶拓碑', months:1, maxLevel:3,
      resKey:'wuTier', resName:'武阶',
      desc:'在天阶演武场接三招、拓一页碑。武阶越高，天阶重压越轻，工钱也越厚。',
      effectDesc:'每级使武道天阶行路气血损耗 -1（最低 0），做工多得 2 灵石；2 级起可作为武道高危之地的「技艺」凭证。',
      costBag:'武道碑拓'
    },
    livelihoods: [
      { id:'wd_spar', name:'擂台陪练', whereTypes:['仙城','演武场'], months:1, desc:'在演武场给外门弟子当陪练，挨几拳换灵石与武阶。', stones:9, res:'武道碑拓', resQty:1 },
      { id:'wd_rub', name:'拓碑', whereTypes:['宗门遗址','远古战场'], months:1, desc:'替武盟拓印旧碑，换龙纹铁骨与武阶。', stones:8, res:'龙纹铁骨', resQty:1 }
    ],
    conflict: {
      id:'wd_ring', name:'武盟与守擂人之争', startTension:42,
      desc:'武盟要把擂台改成收门票的试炼场，守擂人却坚持天阶不认出身、不收门票。',
      sides:[ { id:'league', name:'武盟', desc:'立规矩，收门票。' }, { id:'keeper', name:'天阶守擂人', desc:'拳脚说话，不收钱。' } ],
      actions:[
        { id:'mediate', name:'留一条免费石阶', desc:'门票归武盟，每月留三日免费开擂。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替武盟立账', desc:'帮武盟把擂台账目理清。', months:1, tension:8, side:'league', respect:1, prosperity:4 },
        { id:'sideB', name:'替守擂人守阶', desc:'帮守擂人把免费石阶扫出来。', months:1, tension:8, side:'keeper', respect:1, prosperity:2 }
      ]
    },
    crises:[
      { id:'ring_fire', name:'擂台失火', desc:'演武场擂台忽然起火，半边看台烧成焦木。', locTypes:['仙城','演武场','黑市'], prosperityLoss:20, dangerDelta:1, closeChance:0.3 },
      { id:'bone_wind', name:'断骨劲风', desc:'荒原上刮起断骨劲风，栈道木桩被连根拔起。', locTypes:['荒野','深渊','宗门遗址'], prosperityLoss:22, dangerDelta:1, closeChance:0.4 }
    ],
    newsSources:['武盟传讯','擂台下注声','商队']
  },
  shikong: {
    importance:4, legacyLocId:'xingxu', regionName:'时之裂隙',
    lawMechanic: {
      id:'timeAnchor', name:'校准时序锚点', action:'校准时序锚点', months:1, maxLevel:2,
      resKey:'timeSand', resName:'时砂',
      desc:'在逆命裂隙边钉下一枚时序锚点，让错乱的光阴有一处可以靠岸。锚点稳了，赶路不再被时间打结。',
      effectDesc:'每级使时之裂隙内行路耗时 -1（最低 1 月）；1 级起开启「时镜旧道」；2 级可作为时空高危之地的「技艺」凭证。',
      costBag:'时砂'
    },
    livelihoods: [
      { id:'sk_time', name:'替驿站报时', whereTypes:['仙城','时空裂隙'], months:1, desc:'替时序驿站敲钟报时，收灵石与时砂。', stones:9, res:'时砂', resQty:1 },
      { id:'sk_mend', name:'修补旧钟', whereTypes:['宗门遗址','黑市'], months:1, desc:'替守时者修旧钟，换逆命针与时砂。', stones:7, res:'逆命针', resQty:1 }
    ],
    conflict: {
      id:'sk_clock', name:'守时者与逆时贩子之争', startTension:46,
      desc:'守时者要钟声准时，逆时贩子却把时间倒着卖，弄得驿站一天过两遍。',
      sides:[ { id:'keeper', name:'守时者', desc:'时序向前，钟声为准。' }, { id:'trader', name:'逆时贩子', desc:'时间倒着卖，价高者得。' } ],
      actions:[
        { id:'mediate', name:'划出逆时黑市时辰', desc:'许贩子每旬倒流一个时辰，其余时辰归驿站。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替守时者校钟', desc:'帮守时者把旧钟拨准。', months:1, tension:8, side:'keeper', respect:1, prosperity:2 },
        { id:'sideB', name:'替贩子望风', desc:'替逆时贩子把倒流的时辰记下来。', months:1, tension:8, side:'trader', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'time_backflow', name:'时序倒灌', desc:'整条街的光阴忽然倒流，刚修好的屋檐又变回断梁。', locTypes:['仙城','时空裂隙','荒野'], prosperityLoss:24, dangerDelta:1, closeChance:0.4 },
      { id:'chrono_eddy', name:'时序乱流', desc:'乱流卷过驿站，几段栈道被折进不同的时辰里。', locTypes:['荒野','宗门遗址','深渊'], prosperityLoss:20, dangerDelta:2, closeChance:0.4 }
    ],
    newsSources:['驿站钟声','逆时贩子口信','商队']
  },
  haiyang: {
    importance:3, legacyLocId:'tinglan', regionName:'深海潮域',
    lawMechanic: {
      id:'tideRoute', name:'观潮借路', action:'观潮借路', months:1, maxLevel:2,
      resKey:'tidePearl', resName:'潮珠',
      desc:'在潮汐之眼观一次潮，记住潮水让路的方向。潮路认你，水压便不再碾骨，海路也短了一程。',
      effectDesc:'每级使深海古殿行路气血损耗 -1（最低 0），海路耗时 -1（最低 1 月）；1 级起开启「潮汐渡」；2 级可作为深海高危之地的「技艺」凭证。',
      costBag:'深海明珠'
    },
    livelihoods: [
      { id:'hy_dive', name:'采珠', whereTypes:['仙城','荒野'], months:1, desc:'在沉船荒礁边采珠，换深海明珠与潮珠。', stones:9, res:'深海明珠', resQty:1 },
      { id:'hy_boat', name:'修船', whereTypes:['宗门遗址','黑市'], months:1, desc:'替听潮海城修船，换龙涎香与潮珠。', stones:7, res:'龙涎香', resQty:1 }
    ],
    conflict: {
      id:'hy_tide', name:'古殿祭司与潮汐卫之争', startTension:44,
      desc:'古殿祭司要按旧例献祭开殿，潮汐卫却要封住海眼，免得潮水吞了海城。',
      sides:[ { id:'priest', name:'古殿祭司', desc:'献祭开殿，认血认潮。' }, { id:'guard', name:'潮汐卫', desc:'封海眼，护海城。' } ],
      actions:[
        { id:'mediate', name:'定开殿潮期', desc:'只在朔望低潮时开殿，潮汐卫负责巡堤。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替祭司备祭', desc:'帮祭司备好开殿的祭品。', months:1, tension:8, side:'priest', respect:1, prosperity:2 },
        { id:'sideB', name:'替潮汐卫巡堤', desc:'帮潮汐卫加固海堤。', months:1, tension:8, side:'guard', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'tsunami', name:'海啸', desc:'海眼翻涌，巨浪越过海堤，码头船板撞成一团。', locTypes:['仙城','荒野','潮眼'], prosperityLoss:24, dangerDelta:1, closeChance:0.4 },
      { id:'sunken_tide', name:'沉船潮', desc:'暗礁间卡着的沉船被潮水推上浅滩，也带来了不该上岸的东西。', locTypes:['荒野','黑市','宗门遗址'], prosperityLoss:18, dangerDelta:1, closeChance:0.3 }
    ],
    newsSources:['码头号子','海商口信','商队']
  },
  xuwang: {
    importance:4, legacyLocId:'wushi', regionName:'虚妄镜域',
    lawMechanic: {
      id:'mirrorAnchor', name:'照心定本我', action:'照心定本我', months:1, maxLevel:2,
      resKey:'trueDust', resName:'真我尘',
      desc:'在照心镜湖边坐下，看清镜中那个最想要也最害怕的自己。本我定了，镜影便乱不了你的心。',
      effectDesc:'1 级起：虚妄之镜行路心魔损耗归零，开启「忘川镜路」；2 级：辨镜更准，作为虚妄高危之地的「技艺」凭证。',
      costBag:'真我尘'
    },
    livelihoods: [
      { id:'xw_mask', name:'替人辨镜', whereTypes:['仙城','黑市'], months:1, desc:'替镜城人辨认镜中真假，换虚妄镜片与真我尘。', stones:9, res:'虚妄镜片', resQty:1 },
      { id:'xw_write', name:'代写镜中信', whereTypes:['宗门遗址','隐藏洞府'], months:1, desc:'替守镜人代写镜中回信，换真我尘。', stones:7, res:'真我尘', resQty:1 }
    ],
    conflict: {
      id:'xw_true', name:'守镜人与镜中影之争', startTension:48,
      desc:'守镜人要封住镜心禁地，镜中影却想借禁地走到镜外，换一个真正的名字。',
      sides:[ { id:'keeper', name:'守镜人', desc:'封镜，守真。' }, { id:'shadow', name:'镜中影', desc:'出镜，求真名。' } ],
      actions:[
        { id:'mediate', name:'许镜影一条归路', desc:'让镜影每月出镜一个时辰，守镜人替它记名。', months:1, tension:-14, prosperity:3 },
        { id:'sideA', name:'替守镜人封禁地', desc:'帮守镜人重画镜心封印。', months:1, tension:8, side:'keeper', respect:1, prosperity:2 },
        { id:'sideB', name:'替镜影记名', desc:'替镜影把名字写在镜湖边的石上。', months:1, tension:8, side:'shadow', respect:1, prosperity:4 }
      ]
    },
    crises:[
      { id:'mirror_tide', name:'镜潮', desc:'镜湖倒影漫上岸，满街行人认不出自己的脸。', locTypes:['仙城','镜湖','荒野'], prosperityLoss:22, dangerDelta:1, closeChance:0.35 },
      { id:'truth_flip', name:'真假颠倒', desc:'镜中影走到街上，真人反被关进镜里，坊市一时大乱。', locTypes:['仙城','黑市','宗门遗址'], prosperityLoss:20, dangerDelta:2, closeChance:0.4 }
    ],
    newsSources:['镜中低语','守镜人传讯','商队']
  }
};

/* 跨界路线：from/to 均为 [worldId, locId]，全部落在 117 个地点内。
   req.lawsAll / req.lawsAny 为世界法则条件；workable 表示可随商队帮工抵路费；
   alt 表示同起讫的替代走法；requiresEscort 表示必须有人护送/帮工。 */
const CROSS_ROUTES = [
  { id:'cr_qm_yg', name:'青妖古道', kind:'商路', from:['qingming','qm_city'], to:['yaogu','yg_city'], months:2, stones:8, risk:2, workable:true, importance:5,
    desc:'从青冥剑城往南，沿旧驿道过界碑入万妖古林。商队常走，路面算稳。', req:{} },
  { id:'cr_qm_yg_work', name:'青妖古道·随队帮工', kind:'商路', from:['qingming','qm_city'], to:['yaogu','yg_city'], months:4, stones:0, risk:2, workable:true, requiresEscort:true, importance:4,
    desc:'没钱付路资？替商队扛货、喂牲口，多走两月抵路费。', req:{ escortOnly:true } },
  { id:'cr_qm_yg_spring', name:'灵泉密道', kind:'密道', from:['qingming','qm_spring'], to:['yaogu','yg_spring'], months:3, stones:0, risk:3, importance:3,
    desc:'洗剑灵池与妖月灵泉之间有一条古泉脉，剑意或兽道认路的人才找得到。', req:{ lawsAny:[{ worldId:'qingming', key:'swordTemper', min:1 }, { worldId:'yaogu', key:'migrationCorridor', min:1 }] } },
  { id:'cr_qm_wd', name:'剑武渡', kind:'官道', from:['qingming','qm_city'], to:['wudao','wd_city'], months:2, stones:10, risk:2, workable:true, importance:4,
    desc:'剑城与武城隔一条大渡，渡船每日两班，武盟与剑宗各收一份过路钱。', req:{} },
  { id:'cr_qm_wd_ancient', name:'断锋古路', kind:'古路', from:['qingming','qm_spring'], to:['wudao','wd_arena'], months:2, stones:0, risk:3, importance:3,
    desc:'断锋荒原尽头的古石阶直通千阶演武场，剑意不足者走上去会被古剑意刮骨。', req:{ lawsAll:[{ worldId:'qingming', key:'swordTemper', min:2 }] } },
  { id:'cr_qm_js', name:'旧界门·剑甲', kind:'界门', from:['qingming','qm_city'], to:['jiashi','js_city'], months:3, stones:15, risk:3, workable:true, importance:5,
    desc:'一扇半埋在废铁里的旧界门，过门要验编号；没编号的，多塞几块灵石也能混过去。', req:{} },
  { id:'cr_qm_js_escort', name:'剑甲商队护道', kind:'商路', from:['qingming','qm_city'], to:['jiashi','js_city'], months:4, stones:4, risk:2, workable:true, requiresEscort:true, importance:4,
    desc:'跟着废铁商队穿过旧界门，路上要帮着抬货、应付巡逻机。', req:{ escortOnly:true } },
  { id:'cr_yg_hh', name:'妖荒猎道', kind:'商路', from:['yaogu','yg_city'], to:['honghuang','hh_city'], months:2, stones:12, risk:3, workable:true, importance:4,
    desc:'从白鹿妖城往西，穿过猎道进洪荒兽域，沿途兽吼不断。', req:{} },
  { id:'cr_yg_hh_migrate', name:'兽迁古道', kind:'古路', from:['yaogu','yg_wild'], to:['honghuang','hh_wild'], months:2, stones:0, risk:2, importance:3,
    desc:'谈成迁徙通道后，古林兽群会替行人让路；没谈成前这条道只认兽蹄。', req:{ lawsAll:[{ worldId:'yaogu', key:'migrationCorridor', min:1 }] } },
  { id:'cr_yg_wg', name:'梵妖渡', kind:'商路', from:['yaogu','yg_city'], to:['wugou','wg_city'], months:3, stones:12, risk:2, workable:true, importance:4,
    desc:'一条横跨古林与莲域的旧渡，妖城与佛城各设一处渡口。', req:{} },
  { id:'cr_wg_hy', name:'莲海潮音', kind:'海路', from:['wugou','wg_city'], to:['haiyang','hy_city'], months:3, stones:14, risk:2, workable:true, importance:4,
    desc:'从无垢莲城顺潮出海，听潮海城的码头就在潮声尽头。', req:{} },
  { id:'cr_wg_hy_lotus', name:'莲池潮路', kind:'密道', from:['wugou','wg_pagoda'], to:['haiyang','hy_tide'], months:2, stones:4, risk:2, importance:3,
    desc:'舍利佛塔下的暗渠直通潮汐之眼，经声能压住水压。', req:{ lawsAll:[{ worldId:'wugou', key:'sutraClear', min:1 }] } },
  { id:'cr_wg_hy_sea', name:'莲海商船', kind:'海路', from:['wugou','wg_city'], to:['haiyang','hy_city'], months:4, stones:10, risk:2, workable:true, importance:3,
    desc:'跟着莲域商船走外海，慢是慢些，胜在船大稳当。', req:{} },
  { id:'cr_hy_hq', name:'黄泉潮路', kind:'海路', from:['haiyang','hy_city'], to:['huangquan','hq_city'], months:3, stones:16, risk:3, workable:true, importance:4,
    desc:'退潮时海眼会露出一条黑水古道，直通黄泉鬼市。', req:{} },
  { id:'cr_hy_hq_tide', name:'潮汐渡', kind:'密道', from:['haiyang','hy_tide'], to:['huangquan','hq_ferry'], months:2, stones:6, risk:2, importance:3,
    desc:'潮汐之眼与奈何古渡之间有一条潮汐渡，观潮或认渡约的人能走。', req:{ lawsAny:[{ worldId:'haiyang', key:'tideRoute', min:1 }, { worldId:'huangquan', key:'ferryPact', min:1 }] } },
  { id:'cr_hq_xw', name:'镜冥渡', kind:'古渡', from:['huangquan','hq_city'], to:['xuwang','xw_city'], months:3, stones:18, risk:3, workable:true, importance:4,
    desc:'黄泉鬼市外的黑水渡船，渡资不便宜，船夫从不回头看客人的脸。', req:{} },
  { id:'cr_hq_xw_true', name:'忘川镜路', kind:'古路', from:['huangquan','hq_ferry'], to:['xuwang','xw_lake'], months:2, stones:0, risk:2, importance:3,
    desc:'忘川水面与照心镜湖原是一体两面，认清本我的人能踏水而过。', req:{ lawsAll:[{ worldId:'xuwang', key:'mirrorAnchor', min:1 }] } },
  { id:'cr_xw_sk', name:'镜时回廊', kind:'古路', from:['xuwang','xw_city'], to:['shikong','sk_city'], months:3, stones:16, risk:3, workable:true, importance:4,
    desc:'镜城尽头的旧回廊，每走七步就能看见一刻钟前的自己。', req:{} },
  { id:'cr_xw_sk_anchor', name:'时镜旧道', kind:'密道', from:['xuwang','xw_lake'], to:['shikong','sk_rift'], months:2, stones:4, risk:2, importance:3,
    desc:'照心镜湖底有一段旧时栈道，时序锚点稳住的人才不会走回昨天。', req:{ lawsAll:[{ worldId:'shikong', key:'timeAnchor', min:1 }] } },
  { id:'cr_sk_mf', name:'时隙契约道', kind:'界门', from:['shikong','sk_city'], to:['mofa','mf_city'], months:3, stones:16, risk:3, workable:true, importance:4,
    desc:'时序驿站外的界门通向浮空学院，过门时星塔会记下你的名字。', req:{} },
  { id:'cr_sk_mf_contract', name:'契约捷径', kind:'密道', from:['shikong','sk_rift'], to:['mofa','mf_observatory'], months:2, stones:6, risk:2, importance:3,
    desc:'逆命裂隙与星轨观测台之间有一条契约捷径，持契约者不会被索价。', req:{ lawsAll:[{ worldId:'mofa', key:'contract', min:1 }] } },
  { id:'cr_mf_xx', name:'星塔航道', kind:'星路', from:['mofa','mf_city'], to:['xingxu','xx_city'], months:3, stones:14, risk:2, workable:true, importance:4,
    desc:'从浮空学院放一艘星舟，沿旧星图驶向星墟碎陆。', req:{} },
  { id:'cr_mf_xx_calibrated', name:'校准星路', kind:'星路', from:['mofa','mf_observatory'], to:['xingxu','xx_observatory'], months:2, stones:8, risk:2, importance:3,
    desc:'星轨观测台与天枢观星台原是一对，星盘校准后可以互相落点。', req:{ lawsAll:[{ worldId:'xingxu', key:'starCalibrated', min:1 }] } },
  { id:'cr_xx_js', name:'星轨机甲航道', kind:'星路', from:['xingxu','xx_city'], to:['jiashi','js_city'], months:3, stones:20, risk:3, workable:true, importance:4,
    desc:'星墟的旧航道一直通到机甲残界，航道上有失控的巡逻机在飘。', req:{} },
  { id:'cr_xx_js_credential', name:'凭证栈道', kind:'界门', from:['xingxu','xx_observatory'], to:['jiashi','js_tower'], months:2, stones:6, risk:2, importance:3,
    desc:'天轨信号塔与观星台之间有短程栈道，持机甲通行凭证可免扫描。', req:{ lawsAll:[{ worldId:'jiashi', key:'credential', min:1 }] } },
  { id:'cr_js_wd', name:'武械栈道', kind:'商路', from:['jiashi','js_city'], to:['wudao','wd_city'], months:2, stones:12, risk:2, workable:true, importance:4,
    desc:'废铁商队把机甲零件运往天阶武城，回程捎上武盟的伤药。', req:{} },
  { id:'cr_js_wd_cred', name:'机武旧道', kind:'密道', from:['jiashi','js_tower'], to:['wudao','wd_arena'], months:2, stones:4, risk:2, importance:3,
    desc:'信号塔阴影里的旧检修道直通千阶演武场，凭证能打开闸门。', req:{ lawsAll:[{ worldId:'jiashi', key:'credential', min:1 }] } },
  { id:'cr_wd_tc', name:'天阶帝道', kind:'官道', from:['wudao','wd_city'], to:['taichu','tc_city'], months:3, stones:18, risk:3, workable:true, importance:4,
    desc:'从天阶武城沿旧官道进太初帝域，城门校尉只认帝诏或灵石。', req:{} },
  { id:'cr_wd_tc_decree', name:'帝诏古道', kind:'古路', from:['wudao','wd_arena'], to:['taichu','tc_platform'], months:2, stones:6, risk:2, importance:3,
    desc:'演武场碑林后有一段古御道直通太初帝台，读懂残诏者不会被帝威压伏。', req:{ lawsAll:[{ worldId:'taichu', key:'decreeRead', min:1 }] } },
  { id:'cr_tc_hh', name:'补天帝道', kind:'官道', from:['taichu','tc_city'], to:['honghuang','hh_city'], months:3, stones:20, risk:3, workable:true, importance:4,
    desc:'帝城西门的旧官道通往洪荒补天遗城，沿途残诏与兽骨混在一起。', req:{} },
  { id:'cr_tc_hh_path', name:'补天兽道', kind:'密道', from:['taichu','tc_platform'], to:['honghuang','hh_altar'], months:2, stones:6, risk:2, importance:3,
    desc:'太初帝台后的补天兽道，只有筑过兽道的人知道哪段墙能过。', req:{ lawsAll:[{ worldId:'honghuang', key:'beastPath', min:1 }] } },
  { id:'cr_tc_wg', name:'梵帝旧道', kind:'官道', from:['taichu','tc_city'], to:['wugou','wg_city'], months:3, stones:18, risk:3, workable:true, importance:4,
    desc:'旧朝驿道穿过残诏荒原，一路走到无垢莲城。', req:{} },
  { id:'cr_tc_wg_sutra', name:'梵音古道', kind:'古路', from:['taichu','tc_platform'], to:['wugou','wg_pagoda'], months:2, stones:6, risk:2, importance:3,
    desc:'帝台与舍利佛塔之间有一条听经古道，经功够的人走得安稳。', req:{ lawsAll:[{ worldId:'wugou', key:'sutraClear', min:1 }] } }
];

const ROUTE_KIND_META = {
  '官道':{ glyph:'道', desc:'官府与商旅常走的正经大路。' },
  '商路':{ glyph:'商', desc:'商队往来的路线，可随队帮工抵路费。' },
  '海路':{ glyph:'海', desc:'沿潮汐往来的水路，耗时随潮路变化。' },
  '界门':{ glyph:'门', desc:'连接两界的旧界门，需验凭证或交过路钱。' },
  '古渡':{ glyph:'渡', desc:'摆渡亡魂与行客的古渡。' },
  '密道':{ glyph:'密', desc:'少有人知的密道，需法则技艺或引路。' },
  '古路':{ glyph:'古', desc:'上古遗留的道路，法则认路才走得通。' },
  '星路':{ glyph:'星', desc:'悬在碎陆与星海之间的航道。' },
  '乡路':{ glyph:'乡', desc:'界内相邻地点之间的常路。' }
};

const NEWS_SOURCE_META = {
  '驿报':{ reliability:0.82 }, '剑宗传讯':{ reliability:0.74 }, '过路剑修':{ reliability:0.58 },
  '妖城耳语':{ reliability:0.52 }, '猎队口信':{ reliability:0.6 }, '星盘讯息':{ reliability:0.78 },
  '观星者传讯':{ reliability:0.72 }, '渡口风闻':{ reliability:0.56 }, '纸船口信':{ reliability:0.45 },
  '黑市耳语':{ reliability:0.5 }, '旧宫传讯':{ reliability:0.68 }, '梵音传讯':{ reliability:0.66 },
  '香客口信':{ reliability:0.54 }, '塔台电波':{ reliability:0.8 }, '拾荒者口信':{ reliability:0.55 },
  '星塔传讯':{ reliability:0.76 }, '书灵口信':{ reliability:0.5 }, '遗族传话':{ reliability:0.62 },
  '武盟传讯':{ reliability:0.7 }, '擂台下注声':{ reliability:0.46 }, '驿站钟声':{ reliability:0.72 },
  '逆时贩子口信':{ reliability:0.44 }, '码头号子':{ reliability:0.52 }, '海商口信':{ reliability:0.6 },
  '镜中低语':{ reliability:0.42 }, '守镜人传讯':{ reliability:0.7 }, '商队':{ reliability:0.6 }
};

window.V10Open05Data = {
  version:'10.0.0',
  BIRTH_REGIONS,
  LEGACY_WORLD_LOC,
  LEGACY_TO_WORLD,
  ACCESS_METHODS,
  WORLD_META,
  CROSS_ROUTES,
  ROUTE_KIND_META,
  NEWS_SOURCE_META
};
})();
