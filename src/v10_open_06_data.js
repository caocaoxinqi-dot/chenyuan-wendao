(function(){
'use strict';
/* 06 人物自主生活 · 静态模板与旧人物适配表
   这里只放可追溯的设定，不写运行时状态。 */

const LIFECYCLE = {
  resident:'常驻',
  traveling:'远行',
  secluded:'闭关',
  missing:'失联',
  retired:'退出江湖',
  dead:'离世',
  reincarnated:'转世新身'
};

const TRACKS = {
  core:'核心人物',
  resident:'普通居民',
  kin:'亲属',
  companion:'同伴',
  master:'师徒',
  rival:'竞争者'
};

const RELATION_KEYS = ['trust','debt','interest','wariness'];

/* 只补充“怎么活”的缺口；姓名、年龄、宗门等仍以 v10_people_data.js 为准。
   want 不是一次性任务，goal 才是长期目标。 */
const CORE_LIFE = {
  su_wanyue:{ want:'守住剑冢，不让最后一脉断在自己手里', job:'剑冢守剑人', home:'古剑冢', assets:'断剑、剑冢旧籍、月下剑阵', duty:'看守封印与剑碑', bounds:'不离剑冢太久，不替宗门做违心之事', sources:['剑冢执事','巡山弟子','传剑旧友'], mobility:0.12, risk:0.45, heirChance:0.2 },
  shen_ningshuang:{ want:'让门规重新立得住，也让自己不再替旧案遮掩', job:'太一剑宗执法长老', home:'太一剑宗', assets:'执法堂卷宗、戒律玉牌、两名亲随执事', duty:'审案、巡山、约束门中天骄', bounds:'不可徇私，不可私自离宗超过一季', sources:['执法堂书吏','守山弟子','各峰长老'], mobility:0.28, risk:0.45, heirChance:0.25 },
  bai_qingge:{ want:'炼出能救时疫的药，而不是只出名', job:'丹霞丹师', home:'丹霞丹鼎阁', assets:'药庐、半炉药引、往来药农', duty:'照看疫村与药庐', bounds:'不会拿人命试药，不肯把药方卖给豪强', sources:['采药人','病家','丹阁同门'], mobility:0.35, risk:0.65, heirChance:0.15 },
  luo_hongyi:{ want:'摆脱魔宫血咒，自己决定跟谁站在一起', job:'魔宫叛逃者/游侠', home:'幽冥血河裂隙', assets:'血河旧令、几名愿跟她走的人', duty:'护住跟她叛出来的人', bounds:'不滥杀无辜，不愿再受人命令', sources:['血河船夫','叛逃旧部','黑市耳目'], mobility:0.7, risk:0.75, heirChance:0.08 },
  gu_qingluo:{ want:'让百蛊寨被当成能救人的地方，而不是邪祟', job:'蛊女/寨中医者', home:'南疆百蛊寨', assets:'母蛊、瘴林药圃、寨中少年', duty:'替寨民解蛊、守瘴林边界', bounds:'不拿活人养蛊，不弃寨中老幼', sources:['寨中猎户','采药女','过路商队'], mobility:0.24, risk:0.55, heirChance:0.2 },
  yun_qiluo:{ want:'开一家谁也不敢欺客的商行，先把欠债还清', job:'雾市阵法师/账房', home:'散修雾市', assets:'算盘、三份商契、一间小铺面', duty:'守着商行和欠债的期限', bounds:'不做黑心买卖，但会优先算自己的账', sources:['雾市牙人','商队伙计','债主信使'], mobility:0.55, risk:0.35, heirChance:0.1 },
  xie_zhixue:{ want:'把被删去的经义找回来，哪怕真相会伤到师门', job:'小雷音讲经师', home:'西域小雷音', assets:'残经、抄经纸、两位知情的沙弥', duty:'护经、讲经、照看寺中学僧', bounds:'不妄语，不拿佛门清誉换私利', sources:['沙弥','香客','游方僧'], mobility:0.2, risk:0.4, heirChance:0.18 },
  lin_wanqing:{ want:'守住北境边关，也让敌国遗孤有活路', job:'大胤边军女将', home:'洛京神都/北境', assets:'边军旧部、一封未发出的军报、藏起的孩子', duty:'守城、护民、向军中交代', bounds:'不能公开违军令，不能丢下百姓', sources:['斥候','军中书吏','边城百姓'], mobility:0.62, risk:0.72, heirChance:0.12 },
  ye_tingxue:{ want:'把兄长的船和人一起带回岸上', job:'听澜港船长', home:'听澜港', assets:'一条旧船、海图、几名水手', duty:'对船上的伙计和失踪的兄长负责', bounds:'不肯弃船，不肯拿别人的命换自己的路', sources:['码头脚夫','水手','海商'], mobility:0.78, risk:0.68, heirChance:0.08 },
  jiang_ruoli:{ want:'重建被灭的旧宗门，又不变成另一个旧宗门', job:'流亡宗门继承人', home:'旧宗门遗址', assets:'残破令牌、旧部名册、一处暗仓', duty:'替死去的同门收尸与续香火', bounds:'不拿无辜者祭旗，不肯向仇人低头', sources:['流亡旧部','废墟拾荒者','同情她的散修'], mobility:0.6, risk:0.7, heirChance:0.1 },
  wen_ruyu:{ want:'在乱世里维持一间不收黑心钱的医馆', job:'城中医者', home:'青石城', assets:'药柜、两名学徒、街坊口碑', duty:'照看病人与学徒', bounds:'不拒穷人，不替权贵做假证', sources:['街坊','药商','巡城差役'], mobility:0.2, risk:0.38, heirChance:0.18 },
  lu_xueyi:{ want:'查明师门旧案，不让师父背着骂名死去', job:'游历剑修', home:'雪岭旧观', assets:'师父旧剑、半卷证词、一处借住的草庐', duty:'替师父翻案、照看旧观', bounds:'不滥杀，不拿无辜者做证人', sources:['旧观香火','江湖线人','同门遗属'], mobility:0.65, risk:0.55, heirChance:0.1 }
};

/* 普通居民不是每人都建完整档案；用少量可复用的“生活模板”生成，
   且只在需要出现时落到 person 状态里。 */
const RESIDENT_TEMPLATES = [
  { id:'res_qingshi_herbalist', name:'许青禾', track:'resident', job:'青石城药铺伙计', home:'青石城', want:'攒够钱盘下药铺后间，让母亲不再替人浆洗', duty:'照看药铺与母亲', assets:'药柜钥匙、每月二十枚灵石', bounds:'不敢惹官差，也不肯卖假药', sources:['药铺掌柜','街坊','采药人'], mobility:0.28, risk:0.3 },
  { id:'res_luojing_courier', name:'陆拾遗', track:'resident', job:'洛京驿卒', home:'洛京神都', want:'把失散的妹妹从北境接回来', duty:'送信与照看老驿丞', assets:'驿路路引、一匹老马', bounds:'不私拆公函，不误军报', sources:['驿丞','往来商旅','北境军属'], mobility:0.68, risk:0.4 },
  { id:'res_wushi_appraiser', name:'阿蛮', track:'resident', job:'雾市估价伙计', home:'散修雾市', want:'学会看阵盘，不再被人拿假货糊弄', duty:'替掌柜守摊与记账', assets:'一只旧算盘、半间摊位', bounds:'不替假货作保，不偷看客人底细', sources:['雾市牙人','阵法师','过路散修'], mobility:0.4, risk:0.32 },
  { id:'res_taiyi_scribe', name:'陈小满', track:'resident', job:'太一剑宗外门抄经人', home:'太一剑宗', want:'有朝一日凭自己的字入内门', duty:'替执法堂抄卷与送信', assets:'抄经笔、外门腰牌', bounds:'不偷看封卷，不冒认内门弟子', sources:['外门执事','送信弟子','藏书阁'], mobility:0.22, risk:0.25 },
  { id:'res_beijing_scout', name:'韩小虎', track:'resident', job:'北境斥候', home:'北境边城', want:'把父亲留下的镖旗重新立起来', duty:'巡边、照看军中旧部', assets:'旧镖旗、短刀、一条熟路', bounds:'不弃同袍，不拿军情换钱', sources:['军中斥候','边城百姓','旧镖局伙计'], mobility:0.72, risk:0.7 },
  { id:'res_nanjiang_hunter', name:'石头', track:'resident', job:'南疆猎户', home:'南疆百蛊寨', want:'学会辨认瘴气，不再让妹妹进山送命', duty:'照看妹妹与寨中猎队', assets:'猎弓、避瘴香囊', bounds:'不猎幼兽，不带外人进瘴林深处', sources:['猎队','寨老','采药女'], mobility:0.5, risk:0.55 },
  { id:'res_danxia_porter', name:'周二丫', track:'resident', job:'丹霞山脚挑药人', home:'丹霞山脚', want:'让弟弟去私塾读书', duty:'替药庐挑药、照看弟弟', assets:'一辆旧独轮车、药庐欠条', bounds:'不偷药，不替人试不明药性', sources:['药农','药庐伙计','山脚脚夫'], mobility:0.45, risk:0.42 },
  { id:'res_tinglan_dockhand', name:'阿策', track:'resident', job:'听澜港码头记账', home:'听澜港', want:'弄清父母当年那艘船为何没回来', duty:'照看码头旧账与一位老船工', assets:'半本旧账、码头人情', bounds:'不做假账，不拿海难消息骗钱', sources:['码头脚夫','老船工','海商'], mobility:0.5, risk:0.38 }
];

/* 远方人物按“时间差”简化：不逐月模拟每个居民，只在跨过一个阶段时更新。 */
const FAR_UPDATE_MONTHS = 12;
const MAX_LIVE_PEOPLE = 120;
const MAX_EVIDENCE = 40;
const MAX_RELATION_EVENTS = 16;
const MAX_RUMORS = 20;
const MAX_TRAVEL_EVENTS = 30;
const MAX_LEDGER = 12;
const STAGE_YEARS = [0, 1, 3, 5, 10, 20, 40];

const ACT_COSTS = {
  invite:{ months:1, stones:0 },
  aid:{ months:2, stones:20 },
  commission:{ months:1, stones:0 },
  cooperate:{ months:2, stones:0 },
  refuse:{ months:0, stones:0 },
  farewell:{ months:0, stones:0 },
  reunite:{ months:1, stones:0 },
  reconcile:{ months:1, stones:10 },
  sever:{ months:0, stones:0 },
  gift:{ months:0, stones:20 },
  visit:{ months:1, stones:0 },
  ask_master:{ months:1, stones:30 },
  take_student:{ months:3, stones:0 },
  help_business:{ months:2, stones:15 },
  join_party:{ months:2, stones:0 },
  trade:{ months:1, stones:0 },
  shelter:{ months:2, stones:10 },
  rescue:{ months:1, stones:0 },
  feud:{ months:0, stones:0 },
  migrate:{ months:3, stones:40 },
  retire:{ months:0, stones:0 },
  inherit:{ months:0, stones:0 }
};

const DOMAIN_VERSION = '10.0.0-open06';

const FACT_TYPES = {
  moved:'people.moved',
  debt:'people.debt',
  aided:'people.aided',
  died:'people.died'
};

const VISIBLE_FACTS = [
  'relation','lastSeen','where','status','publicGoal','job','need','recent','evidence','rumor','offers','memory'
];

const STATUS_BY_LIFECYCLE = {
  resident:'还在原处',
  traveling:'已离乡远行',
  secluded:'闭关不出',
  missing:'失去消息',
  retired:'退出江湖',
  dead:'已经离世',
  reincarnated:'换了身份'
};

const KNOWLEDGE_SOURCES = {
  met:'当面相识',
  helped:'受你援手',
  helped_you:'曾救过你',
  worked:'共事一场',
  family:'亲族往来',
  master:'师门传承',
  rumor:'听来的消息',
  letter:'有人传信',
  evidence:'留下证据',
  witness:'亲眼所见'
};

window.V10Open06Data = {
  version:DOMAIN_VERSION,
  LIFECYCLE, TRACKS, RELATION_KEYS, CORE_LIFE, RESIDENT_TEMPLATES,
  FAR_UPDATE_MONTHS, MAX_LIVE_PEOPLE, MAX_EVIDENCE, MAX_RELATION_EVENTS,
  MAX_RUMORS, MAX_TRAVEL_EVENTS, MAX_LEDGER, STAGE_YEARS, ACT_COSTS,
  FACT_TYPES, VISIBLE_FACTS, STATUS_BY_LIFECYCLE, KNOWLEDGE_SOURCES
};
})();
