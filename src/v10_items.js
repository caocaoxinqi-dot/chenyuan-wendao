/* 尘缘问道 V10.0 · 修仙百艺与经济革命 —— 纯数据表（无副作用，可单独被测试加载） */
(function(){
'use strict';
const I = { version: '10.0.0' };
function N(v, d){ v = Number(v); return isFinite(v) ? v : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function pad2(n){ return (n < 10 ? '0' : '') + n; }
I.N = N; I.clamp = clamp;

/* ══════════════ 一、职业等级 ══════════════ */
I.RANKS = ['学徒','匠师','大师','宗师','圣师','仙师','道匠','天工'];
I.RANK_XP = [0, 120, 420, 1100, 2600, 6000, 12000, 24000];
I.rankOf = function(xp){
  xp = Math.max(0, N(xp, 0));
  let lv = 0;
  for(let i = 0; i < I.RANK_XP.length; i++) if(xp >= I.RANK_XP[i]) lv = i;
  return lv;
};
I.nextRankXp = function(xp){
  const lv = I.rankOf(xp);
  return lv >= I.RANK_XP.length - 1 ? null : I.RANK_XP[lv + 1];
};

/* ══════════════ 二、十二生活职业 ══════════════
   skills: [名称, 解锁等级, 效果键, 数值, 说明] */
I.PROFS = [
  { id:'alch', name:'炼丹师', glyph:'丹', tag:'丹道',
    talents:[['丹火亲和','成丹率 +5%',{success:.05}],['药性通晓','炼丹省料 10%',{cost:.1}]],
    skills:[
      ['稳火诀',0,'success',.03,'成丹率 +3%'],
      ['药性辨识',1,'cost',.05,'炼丹省料 5%'],
      ['二段火',2,'quality',.05,'成丹品级 +5%'],
      ['一炉双丹',3,'double',.08,'成丹时 8% 概率双倍产出'],
      ['提纯术',4,'quality',.08,'成丹品级 +8%'],
      ['丹方推演',5,'fragLuck',.15,'残方推演成功率 +15%'],
      ['控温大师',5,'success',.06,'成丹率 +6%'],
      ['丹纹天成',6,'quality',.12,'成丹品级 +12%'],
      ['异火同修',6,'flame',.10,'异火威力 +10%'],
      ['丹道宗师',7,'success',.10,'成丹率 +10%，品级 +10%']
    ] },
  { id:'forge', name:'炼器师', glyph:'器', tag:'器道',
    talents:[['铁骨','打造成功率 +5%',{forgeRate:.05}],['器心通明','词条数值 +10%',{affixRoll:.10}]],
    skills:[
      ['淬火术',0,'forgeRate',.03,'打造成功率 +3%'],
      ['铭纹',1,'affixRoll',.05,'词条数值 +5%'],
      ['镶嵌师',2,'socketMax',1,'装备孔位 +1'],
      ['重铸精通',3,'recast',.10,'重铸保底概率 +10%'],
      ['熔炼回收',4,'smeltYield',.10,'熔炼回收 +10%'],
      ['器灵低语',5,'awakenRate',.08,'器灵觉醒率 +8%'],
      ['升阶术',5,'ascendSave',.10,'升阶省料 10%'],
      ['百炼成钢',6,'forgeRate',.06,'打造成功率 +6%'],
      ['神兵共鸣',6,'fateWeapon',.12,'本命神兵加成 +12%'],
      ['万器归宗',7,'forgeRate',.10,'打造成功率 +10%，词条 +10%']
    ] },
  { id:'array', name:'阵法师', glyph:'阵', tag:'阵道',
    talents:[['天眼通阵','阵法威力 +8%',{arrayPower:.08}],['地脉亲和','洞府灵气 +10%',{arrayQi:.10}]],
    skills:[
      ['基础阵纹',0,'arrayPower',.03,'阵法威力 +3%'],
      ['困阵',1,'arrayCap',1,'可同时布置阵法 +1'],
      ['聚灵阵',2,'arrayQi',.06,'洞府灵气产出 +6%'],
      ['护山阵',3,'defense',.06,'洞府防御 +6%'],
      ['杀阵',4,'arrayPower',.06,'阵法威力 +6%'],
      ['阵心',5,'arrayPower',.08,'阵法威力 +8%'],
      ['移形换位',5,'dodge',.02,'战斗闪避 +2%'],
      ['万阵归一',6,'arrayPower',.10,'阵法威力 +10%'],
      ['天地大阵',6,'arrayCap',1,'可同时布置阵法 +1'],
      ['阵道宗师',7,'arrayPower',.12,'阵法威力 +12%']
    ] },
  { id:'talis', name:'符箓师', glyph:'符', tag:'符道',
    talents:[['朱砂灵笔','制符成功率 +6%',{talisSuccess:.06}],['一笔成符','符箓威力 +10%',{talisPower:.10}]],
    skills:[
      ['清水符',0,'talisSuccess',.03,'制符成功率 +3%'],
      ['火球符',1,'talisPower',.05,'符箓威力 +5%'],
      ['金刚符',2,'talisPower',.05,'符箓威力 +5%'],
      ['轻身符',3,'dodge',.02,'战斗闪避 +2%'],
      ['雷符',4,'talisPower',.08,'符箓威力 +8%'],
      ['符阵',5,'talisPower',.08,'符箓威力 +8%'],
      ['替身符',4,'dodge',.02,'战斗闪避 +2%'],
      ['五行符',6,'talisPower',.08,'符箓威力 +8%'],
      ['万符归宗',6,'talisPower',.10,'符箓威力 +10%'],
      ['符道宗师',7,'talisPower',.12,'符箓威力 +12%']
    ] },
  { id:'herb', name:'灵植师', glyph:'植', tag:'灵植',
    talents:[['草木有心','灵植产量 +10%',{herbYield:.10}],['时雨','灵植生长 +8%',{herbGrowth:.08}]],
    skills:[
      ['播种术',0,'herbYield',.05,'灵植产量 +5%'],
      ['催熟',1,'herbGrowth',.05,'灵植生长速度 +5%'],
      ['嫁接',2,'herbMutation',.05,'灵植变异率 +5%'],
      ['灵肥',3,'herbYield',.06,'灵植产量 +6%'],
      ['育种',4,'herbMutation',.06,'灵植变异率 +6%'],
      ['杂交精通',5,'herbCross',.10,'杂交成功率 +10%'],
      ['灵田法',5,'herbYield',.08,'灵植产量 +8%'],
      ['药园大师',6,'herbQuality',.10,'灵植品质 +10%'],
      ['灵泉灌溉',5,'herbGrowth',.08,'灵植生长速度 +8%'],
      ['灵植宗师',7,'herbYield',.10,'灵植产量 +10%']
    ] },
  { id:'beast', name:'御兽师', glyph:'兽', tag:'御兽',
    talents:[['兽语','驯服成功率 +6%',{beastTame:.06}],['血契','灵兽战力 +8%',{beastPower:.08}]],
    skills:[
      ['喂食',0,'beastTame',.03,'驯服成功率 +3%'],
      ['兽栏打理',1,'beastProduce',.05,'灵兽产出 +5%'],
      ['血脉辨识',2,'beastBreed',.05,'繁育成功率 +5%'],
      ['驯服术',3,'beastTame',.05,'驯服成功率 +5%'],
      ['合击',4,'beastPower',.06,'灵兽战力 +6%'],
      ['血脉觉醒',5,'beastAwake',.08,'血脉觉醒率 +8%'],
      ['兽王威压',5,'beastPower',.08,'灵兽战力 +8%'],
      ['兽语通灵',4,'beastTame',.06,'驯服成功率 +6%'],
      ['万兽朝宗',6,'beastPower',.10,'灵兽战力 +10%'],
      ['御兽宗师',7,'beastPower',.12,'灵兽战力 +12%']
    ] },
  { id:'appraise', name:'鉴宝师', glyph:'鉴', tag:'鉴宝',
    talents:[['火眼金睛','鉴定准确 +8%',{appraiseAcc:.08}],['捡漏','鉴宝幸运 +8%',{appraiseLuck:.08}]],
    skills:[
      ['辨伪',0,'appraiseAcc',.04,'鉴定准确 +4%'],
      ['估价',1,'appraiseAcc',.04,'鉴定准确 +4%'],
      ['听声',2,'appraiseLuck',.04,'鉴宝幸运 +4%'],
      ['识纹',3,'appraiseAcc',.06,'鉴定准确 +6%'],
      ['赌石',4,'appraiseLuck',.06,'鉴宝幸运 +6%'],
      ['破妄',2,'appraiseLuck',.04,'鉴宝幸运 +4%'],
      ['宝光识珍',5,'appraiseAcc',.06,'鉴定准确 +6%'],
      ['鉴宝宗师',5,'appraiseAcc',.08,'鉴定准确 +8%'],
      ['古卷解读',6,'scrollRead',.10,'古卷解读成功率 +10%'],
      ['天眸',7,'appraiseAcc',.10,'鉴定准确 +10%']
    ] },
  { id:'cook', name:'灵厨师', glyph:'膳', tag:'灵膳',
    talents:[['妙手调味','灵膳效果 +8%',{cookPower:.08}],['火候天授','灵膳持续时间 +10%',{cookDur:.10}]],
    skills:[
      ['家常小炒',0,'cookPower',.03,'灵膳效果 +3%'],
      ['灵米饭',1,'cookPower',.04,'灵膳效果 +4%'],
      ['灵酒酿',2,'cookDur',.05,'灵膳持续时间 +5%'],
      ['药膳',3,'cookPower',.06,'灵膳效果 +6%'],
      ['百味宴',4,'cookPower',.07,'灵膳效果 +7%'],
      ['人参宴',5,'cookDur',.08,'灵膳持续时间 +8%'],
      ['灵茶烹制',2,'cookPower',.04,'灵膳效果 +4%'],
      ['火候掌控',4,'cookDur',.06,'灵膳持续时间 +6%'],
      ['百草入膳',5,'cookPower',.06,'灵膳效果 +6%'],
      ['灵膳宗师',7,'cookPower',.10,'灵膳效果 +10%']
    ] },
  { id:'puppet', name:'傀儡师', glyph:'傀', tag:'傀儡',
    talents:[['巧手','傀儡战力 +8%',{puppetPower:.08}],['机关术','傀儡数量 +1',{puppetCap:1}]],
    skills:[
      ['木偶术',0,'puppetPower',.04,'傀儡战力 +4%'],
      ['机关臂',1,'puppetPower',.04,'傀儡战力 +4%'],
      ['铜人',2,'puppetPower',.05,'傀儡战力 +5%'],
      ['傀儡线',3,'puppetPower',.06,'傀儡战力 +6%'],
      ['自爆',4,'puppetPower',.07,'傀儡战力 +7%'],
      ['机关连锁',2,'puppetPower',.05,'傀儡战力 +5%'],
      ['傀儡替身',4,'puppetCap',1,'可操控傀儡 +1'],
      ['机关术精通',5,'puppetPower',.07,'傀儡战力 +7%'],
      ['机关兽',5,'puppetCap',1,'可操控傀儡 +1'],
      ['傀儡宗师',7,'puppetPower',.10,'傀儡战力 +10%']
    ] },
  { id:'mine', name:'寻矿师', glyph:'矿', tag:'寻矿',
    talents:[['识矿脉','采矿产量 +10%',{mineYield:.10}],['探金眼','稀有矿概率 +8%',{mineRare:.08}]],
    skills:[
      ['探脉',0,'mineYield',.05,'采矿产量 +5%'],
      ['开山',1,'mineYield',.05,'采矿产量 +5%'],
      ['淘沙',2,'mineRare',.05,'稀有矿概率 +5%'],
      ['矿洞加固',3,'mineYield',.06,'采矿产量 +6%'],
      ['寻龙',4,'mineRare',.06,'稀有矿概率 +6%'],
      ['点石成金',5,'mineRare',.08,'稀有矿概率 +8%'],
      ['矿道大师',6,'mineYield',.08,'采矿产量 +8%'],
      ['矿脉勘探',2,'mineYield',.05,'采矿产量 +5%'],
      ['精炼矿石',4,'mineRare',.05,'稀有矿概率 +5%'],
      ['寻矿宗师',7,'mineYield',.10,'采矿产量 +10%']
    ] },
  { id:'trade', name:'商道修士', glyph:'商', tag:'商道',
    talents:[['茶肆人脉','进货价 -8%',{tradeBuy:.08}],['三寸不烂','售价 +8%',{tradeSell:.08}]],
    skills:[
      ['讨价还价',0,'tradeBuy',.03,'进货价 -3%'],
      ['估价术',1,'tradeSell',.03,'售价 +3%'],
      ['行商',2,'tradeSell',.04,'售价 +4%'],
      ['议价',3,'tradeBuy',.05,'进货价 -5%'],
      ['商路打听',4,'tradeRisk',.05,'走私被查概率 -5%'],
      ['垄断者',5,'tradeSell',.06,'售价 +6%'],
      ['仓储管理',2,'tradeBuy',.04,'进货价 -4%'],
      ['商队组织',4,'tradeRisk',.05,'走私被查概率 -5%'],
      ['跨界贸易',5,'tradeSell',.05,'售价 +5%'],
      ['商道宗师',7,'tradeSell',.08,'售价 +8%']
    ] },
  { id:'fate', name:'天机师', glyph:'机', tag:'天机',
    talents:[['天机感应','奇遇概率 +8%',{fateEncounter:.08}],['避祸','吉凶意外 -8%',{fateDodge:.08}]],
    skills:[
      ['观气',0,'fateFortune',.04,'运势 +4%'],
      ['卜卦',1,'fateEncounter',.04,'奇遇概率 +4%'],
      ['推演',2,'fateFortune',.05,'运势 +5%'],
      ['趋吉避凶',3,'fateDodge',.05,'吉凶意外 -5%'],
      ['窥天机',4,'fateEncounter',.06,'奇遇概率 +6%'],
      ['改命',5,'fateFortune',.08,'运势 +8%'],
      ['风水望气',2,'fateFortune',.04,'运势 +4%'],
      ['星象推演',4,'fateEncounter',.05,'奇遇概率 +5%'],
      ['因果倒转',5,'fateDodge',.06,'吉凶意外 -6%'],
      ['天机宗师',7,'fateFortune',.10,'运势 +10%']
    ] }
];
I.PROF_BY_ID = {};
I.PROFS.forEach(function(p){ I.PROF_BY_ID[p.id] = p; });

/* 多职业联动：两条职业线同时达到一定等级后的被动加成 */
I.COMBOS = [
  { id:'c1', a:'herb', b:'alch', minLv:2, name:'药植同源', desc:'炼丹省料 8%', e:{cost:.08} },
  { id:'c2', a:'mine', b:'forge', minLv:2, name:'矿火相生', desc:'打造成功率 +6%', e:{forgeRate:.06} },
  { id:'c3', a:'alch', b:'trade', minLv:3, name:'丹商双绝', desc:'丹药类商品售价 +8%', e:{tradeSell:.08} },
  { id:'c4', a:'forge', b:'array', minLv:3, name:'器阵合一', desc:'阵法威力 +5%', e:{arrayPower:.05} },
  { id:'c5', a:'talis', b:'array', minLv:3, name:'符阵合璧', desc:'符箓威力 +6%', e:{talisPower:.06} },
  { id:'c6', a:'beast', b:'herb', minLv:3, name:'兽肥田沃', desc:'灵植产量 +5%', e:{herbYield:.05} },
  { id:'c7', a:'cook', b:'herb', minLv:3, name:'灵膳入味', desc:'灵膳效果 +6%', e:{cookPower:.06} },
  { id:'c8', a:'appraise', b:'trade', minLv:3, name:'鉴商一体', desc:'鉴宝准确 +5%', e:{appraiseAcc:.05} },
  { id:'c9', a:'puppet', b:'forge', minLv:3, name:'机关巧匠', desc:'傀儡战力 +6%', e:{puppetPower:.06} },
  { id:'c10', a:'fate', b:'appraise', minLv:3, name:'天机神鉴', desc:'鉴宝准确 +6%', e:{appraiseAcc:.06} },
  { id:'c11', a:'mine', b:'trade', minLv:3, name:'矿商联营', desc:'进货价 -6%', e:{tradeBuy:.06} },
  { id:'c12', a:'alch', b:'beast', minLv:3, name:'兽丹同炉', desc:'灵兽战力 +5%', e:{beastPower:.05} }
];

/* 职业专属订单：每个职业 4 个订单模板（周期递减） */
I.ORDERS = {
  alch:  [ { n:'丹药代炼', need:3, pay:[80,160], xp:40 }, { n:'宗门丹药供奉', need:6, pay:[220,420], xp:90 }, { n:'丹药竞拍会', need:10, pay:[560,900], xp:180 } ],
  forge: [ { n:'兵器代工', need:2, pay:[120,220], xp:50 }, { n:'器坊大订', need:5, pay:[320,560], xp:120 }, { n:'神兵订单', need:8, pay:[800,1500], xp:240 } ],
  array: [ { n:'布阵', need:1, pay:[100,200], xp:50 }, { n:'护山大阵', need:3, pay:[400,700], xp:130 }, { n:'仙阵', need:5, pay:[1000,1800], xp:260 } ],
  talis: [ { n:'制符', need:3, pay:[70,150], xp:35 }, { n:'符箓急单', need:8, pay:[260,480], xp:100 }, { n:'符阵大作', need:14, pay:[700,1200], xp:200 } ],
  herb:  [ { n:'灵草供药', need:5, pay:[60,130], xp:30 }, { n:'药园赶工', need:12, pay:[240,420], xp:90 }, { n:'灵植大丰收', need:20, pay:[600,1000], xp:180 } ],
  beast: [ { n:'驯兽', need:2, pay:[90,180], xp:45 }, { n:'灵兽代养', need:5, pay:[300,520], xp:110 }, { n:'兽潮镇压', need:8, pay:[760,1400], xp:230 } ],
  appraise: [ { n:'鉴宝', need:2, pay:[80,160], xp:40 }, { n:'赌石大会', need:5, pay:[280,520], xp:110 }, { n:'古宝鉴定', need:8, pay:[700,1300], xp:220 } ],
  cook:  [ { n:'灵膳', need:3, pay:[60,140], xp:30 }, { n:'宴席', need:8, pay:[220,420], xp:95 }, { n:'百味盛宴', need:14, pay:[560,980], xp:190 } ],
  puppet: [ { n:'制作傀儡', need:2, pay:[110,210], xp:50 }, { n:'机关阵', need:5, pay:[360,640], xp:125 }, { n:'傀儡军', need:8, pay:[860,1500], xp:250 } ],
  mine:  [ { n:'交矿', need:5, pay:[60,130], xp:30 }, { n:'稀有矿订单', need:10, pay:[260,460], xp:95 }, { n:'矿脉开发', need:18, pay:[620,1050], xp:185 } ],
  trade: [ { n:'跑商', need:3, pay:[100,200], xp:40 }, { n:'商路开拓', need:8, pay:[340,600], xp:115 }, { n:'商贸巨单', need:14, pay:[820,1400], xp:230 } ],
  fate:  [ { n:'卜算', need:1, pay:[80,160], xp:40 }, { n:'天机推演', need:3, pay:[280,500], xp:110 }, { n:'改命大法', need:6, pay:[720,1300], xp:225 } ]
};

/* ══════════════ 三、炼材（48 种） ══════════════ */
const MAT_NAMES = [
  ['青灵草','铁线藤','露水花','赤砂','粗铁矿'],
  ['血参','玉髓芝','紫苏叶','寒铁砂','丹砂'],
  ['龙须草','玉露花','乌骨参','玄铁矿','火磷石'],
  ['千年灵芝','冰心莲','紫晶髓','星陨铁','地心火乳'],
  ['九叶龙涎草','血玉参','玄冰莲','雷击木心','太岁肉'],
  ['万年龙血芝','太阴月华露','太阳真火砂','混沌石','玄黄气'],
  ['悟道茶','天心草','紫霄神雷木','太虚玉','鸿蒙紫气'],
  ['大罗仙草','九转回魂花','先天灵根','造化玉髓','混元金晶'],
  ['太初道莲','开天青莲','造化青莲','鸿蒙道果','世界之种']
];
const MATS = [];
for(let ti = 0; ti < MAT_NAMES.length; ti++){
  for(let k = 0; k < MAT_NAMES[ti].length; k++){
    MATS.push({ id:'m' + pad2(MATS.length + 1), name:MAT_NAMES[ti][k], tier:ti + 1,
      price:Math.round(8 * Math.pow(2.9, ti)) });
  }
}
MATS.push({ id:'m46', name:'兽魂晶', tier:5, price:640 });
MATS.push({ id:'m47', name:'机关核心', tier:5, price:700 });
MATS.push({ id:'m48', name:'灵蚕丝', tier:4, price:260 });
I.MATS = MATS;
I.MAT_BY_ID = {};
MATS.forEach(function(m){ I.MAT_BY_ID[m.id] = m; });
I.matsOfTier = function(t){ return MATS.filter(function(m){ return m.tier === t; }); };

/* ══════════════ 四、丹药（108 种 = 12 类 × 9 阶） ══════════════ */
I.PILL_TYPES = [
  ['qi','修炼'],['break','突破'],['heal','疗伤'],['life','寿元'],
  ['buff','强化'],['cleanse','解毒'],['aux','辅助'],['special','特殊'],
  ['mutant','变异'],['beast','兽丹'],['soul','神魂'],['fate','天机']
];
I.PILL_TYPE_NAME = {};
I.PILL_TYPES.forEach(function(t){ I.PILL_TYPE_NAME[t[0]] = t[1]; });

const PILL_NAMES = {
  qi:      ['聚气散','培元丹','凝元丹','蕴灵丹','紫府丹','太清蕴灵丹','九转玄元丹','混元一气丹','大罗道源丹'],
  break:   ['破障丹','冲关散','开脉丹','破境丹','筑基真丹','凝婴宝丹','化神金丸','问鼎仙丹','渡劫天命丹'],
  heal:    ['止血散','回春丹','续骨膏','生肌丹','九花玉露丸','续命金丹','涅槃再生丹','天香续命丹','造化回天丹'],
  life:    ['延年丹','益寿散','驻颜丹','续寿丹','龟龄丹','千岁丹','万寿丹','长生丹','与天同寿丹'],
  buff:    ['壮骨丹','淬体丹','力量丹','金钟丹','龙虎丹','金刚不坏丹','战神丹','天王法体丹','不灭金身丹'],
  cleanse: ['清心散','解毒丹','祛毒丸','净髓丹','化毒丹','百毒不侵丹','洗髓丹','净世丹','万毒不侵丹'],
  aux:     ['明目丹','凝神丹','醒神丹','回灵丹','静心丹','通慧丹','冥想丹','观微丹','天机澄明丹'],
  special: ['隐身丹','易容丹','龟息丹','避水丹','御风丹','化形丹','分身丹','遁空丹','通天彻地丹'],
  mutant:  ['异·赤霞丹','异·紫府丹','异·龙血丹','异·雷纹丹','异·凤髓丹','异·玄冥丹','异·混沌丹','异·噬灵丹','异·道纹仙丹'],
  beast:   ['引兽丹','驯兽丹','兽魂丹','血脉丹','觉醒丹','化形兽丹','妖王丹','圣兽丹','太古兽丹'],
  soul:    ['养魂丹','壮魂丹','凝魂丹','铸魄丹','洗魂丹','神魂丹','阳神丹','阴神丹','不灭神魂丹'],
  fate:    ['卜算丹','观星丹','窥天丹','改命丹','逆命丹','天机丹','因果丹','轮回丹','天命丹']
};

function pillEffect(t, g){
  const R = Math.round;
  switch(t){
    case 'qi':      return { qi: R(18 * Math.pow(2.7, g - 1)) };
    case 'break':   return { breakBonus: R((0.04 + 0.015 * g) * 100) / 100 };
    case 'heal':    return { hp: R(30 * Math.pow(2.2, g - 1)) };
    case 'life':    return { lifeMonths: 6 * g };
    case 'buff':    return { atk: 2 + 2 * g, def: 1 + g, dur: 12 + 6 * g };
    case 'cleanse': return { cleanse: 12 * g, toxCut: R(g * 5) / 100 };
    case 'aux':     return { insight: g, qi: 8 * g };
    case 'special': return { dodge: R(g * 2) / 100, luck: g, dur: 6 + g };
    case 'mutant':  return { qi: R(40 * Math.pow(2.6, g - 1)), hp: 20 * g, mutation: g };
    case 'beast':   return { beastPower: R(g * 2) / 100, qi: 15 * g };
    case 'soul':    return { insight: 2 * g, soul: g };
    default:        return { fortune: g, luck: R(g) / 100 };
  }
}

function effText(e){
  const out = [];
  if(e.qi) out.push('修为 +' + e.qi);
  if(e.hp) out.push('疗伤 ' + e.hp);
  if(e.insight) out.push('悟性 +' + e.insight);
  if(e.lifeMonths) out.push('寿元 +' + e.lifeMonths + ' 月');
  if(e.breakBonus) out.push('破境成功率 +' + Math.round(e.breakBonus * 100) + '%');
  if(e.atk || e.def) out.push('攻 +' + (e.atk || 0) + ' 防 +' + (e.def || 0) + '（' + e.dur + ' 月）');
  if(e.cleanse) out.push('解毒 ' + e.cleanse);
  if(e.toxCut) out.push('丹毒 +' + e.toxCut);
  if(e.beastPower) out.push('灵兽战力 +' + Math.round(e.beastPower * 100) + '%');
  if(e.soul) out.push('神魂 +' + e.soul);
  if(e.fortune) out.push('运势 +' + e.fortune);
  if(e.dodge) out.push('闪避 +' + Math.round(e.dodge * 100) + '%（' + e.dur + ' 月）');
  if(e.luck) out.push('幸运 +' + e.luck);
  if(e.mutation) out.push('异变强度 ' + e.mutation);
  return out.join('，');
}
I.effText = effText;

const PILLS = [];
let fragLeft = 62;
I.PILL_TYPES.forEach(function(pt){
  const t = pt[0];
  for(let g = 1; g <= 9; g++){
    const names = PILL_NAMES[t];
    const mats = I.matsOfTier(g);
    const rec = { mat:[[mats[0].id, 2 + g], [mats[1].id, 1 + Math.floor(g / 2)]], stones:20 * g * g,
      fire:Math.min(5, Math.ceil(g / 2)), furnace:Math.min(8, Math.ceil(g / 3)) };
    let fragReq = 0;
    if(g >= 4 && fragLeft > 0){ fragReq = 2 + Math.ceil(g / 2); fragLeft--; }
    const eff = pillEffect(t, g);
    PILLS.push({
      id:'p' + pad2(PILLS.length + 1), name:names[g - 1], type:t, typeName:I.PILL_TYPE_NAME[t],
      grade:g, effect:eff, recipe:rec, frag:fragReq,
      tox:g, tol:Math.ceil(g * 0.8),
      price:Math.round((40 + 30 * g) * Math.pow(2.15, g - 1)),
      xp:6 + g * 4, desc:effText(eff)
    });
  }
});
I.PILLS = PILLS;
I.PILL_BY_ID = {};
PILLS.forEach(function(p){ I.PILL_BY_ID[p.id] = p; });
I.FRAG_COUNT = PILLS.filter(function(p){ return p.frag > 0; }).length;

/* ══════════════ 五、丹炉（8）与异火（12） ══════════════ */
I.FURNACES = [
  { id:'f1', name:'粗陶炉', grade:1, success:0, qty:1, price:0, maxGrade:3 },
  { id:'f2', name:'青铜丹炉', grade:2, success:.03, qty:1, price:2600, maxGrade:4 },
  { id:'f3', name:'玄铁丹炉', grade:3, success:.05, qty:2, price:9800, maxGrade:5 },
  { id:'f4', name:'赤铜药鼎', grade:4, success:.07, qty:2, price:32000, maxGrade:6 },
  { id:'f5', name:'紫金八卦炉', grade:5, success:.09, qty:3, price:120000, maxGrade:7 },
  { id:'f6', name:'九龙神火鼎', grade:6, success:.12, qty:3, price:460000, maxGrade:8 },
  { id:'f7', name:'太乙玄天炉', grade:7, success:.15, qty:4, price:1800000, maxGrade:9 },
  { id:'f8', name:'造化虚空鼎', grade:8, success:.20, qty:5, price:7600000, maxGrade:9 }
];
I.FURNACE_BY_ID = {};
I.FURNACES.forEach(function(f){ I.FURNACE_BY_ID[f.id] = f; });

I.FLAMES = [
  { id:'fl1', name:'凡火', grade:1, success:0, quality:0, price:0 },
  { id:'fl2', name:'灯火', grade:1, success:.01, quality:.01, price:1200 },
  { id:'fl3', name:'青炎', grade:2, success:.02, quality:.02, price:5200 },
  { id:'fl4', name:'地心火', grade:3, success:.03, quality:.03, price:21000 },
  { id:'fl5', name:'赤凰真火', grade:4, success:.04, quality:.05, price:88000 },
  { id:'fl6', name:'九幽鬼火', grade:5, success:.05, quality:.06, price:330000 },
  { id:'fl7', name:'太阴寒焰', grade:5, success:.05, quality:.07, price:520000 },
  { id:'fl8', name:'南明离火', grade:6, success:.06, quality:.08, price:1100000 },
  { id:'fl9', name:'太阳真火', grade:6, success:.07, quality:.09, price:1900000 },
  { id:'fl10', name:'紫霄神雷火', grade:7, success:.08, quality:.11, price:4200000 },
  { id:'fl11', name:'混沌天火', grade:7, success:.10, quality:.13, price:9800000 },
  { id:'fl12', name:'红莲业火', grade:8, success:.12, quality:.16, price:26000000 }
];
I.FLAME_BY_ID = {};
I.FLAMES.forEach(function(f){ I.FLAME_BY_ID[f.id] = f; });

/* ══════════════ 六、装备部位（10） ══════════════ */
I.SLOTS = [
  { id:'weapon', name:'武器' }, { id:'helm', name:'头盔' }, { id:'robe', name:'衣袍' },
  { id:'bracer', name:'护腕' }, { id:'boots', name:'鞋履' }, { id:'ring', name:'戒指' },
  { id:'neck', name:'项链' }, { id:'jade', name:'玉佩' }, { id:'talisman', name:'护身法宝' },
  { id:'fate', name:'本命神兵' }
];
I.SLOT_NAME = {};
I.SLOTS.forEach(function(s){ I.SLOT_NAME[s.id] = s.name; });

const EQ_STD_NAMES = {
  weapon:  ['柴刀','铁剑','精钢剑','寒铁长剑','玄铁重剑','灵纹法剑','紫电神剑','赤霄仙剑','太虚道剑'],
  helm:    ['布巾','皮帽','铁盔','玄铁盔','灵纹头冠','紫金冠','凤翅天盔','太虚道冠','混元一气冠'],
  robe:    ['粗布衣','皮甲','铁甲','玄铁战袍','灵纹法衣','紫霞道袍','星月仙衣','太虚法袍','混沌道衣'],
  bracer:  ['布护腕','皮护腕','铁护腕','玄铁护臂','灵纹护臂','紫金臂环','星陨护手','太虚护腕','混元道印'],
  boots:   ['草鞋','布靴','皮靴','铁履','灵纹踏云靴','紫金步云靴','追风神行靴','太虚道履','混沌遁天靴'],
  ring:    ['木戒','铜戒','银戒','玄铁指环','灵纹戒','紫金戒','星月宝戒','太虚戒指','混元道环'],
  neck:    ['木珠','兽牙项链','铜链','玄铁坠','灵纹玉坠','紫金项圈','星辰项链','太虚道坠','混元珠链'],
  jade:    ['木牌','石佩','玉玦','玄铁佩','灵纹玉佩','紫金玉牌','星月玉佩','太虚道佩','混元玉璧'],
  talisman:['纸符','木符','铜镜','玄铁小印','灵纹法印','紫金葫芦','七宝玲珑塔','太虚宝鉴','造化玉碟'],
  fate:    ['凡铁胚','精铁兵胚','寒铁兵胚','玄铁兵胚','灵纹兵胚','紫电兵胚','星辰兵胚','太虚兵胚','混元兵胚']
};

function stdStats(slot, g){
  const f = Math.round(Math.pow(1.55, g - 1));
  switch(slot){
    case 'weapon':   return { atk:4 * f, crit:Math.round(5 * g) / 100 };
    case 'helm':     return { def:2 * f, hp:20 * f };
    case 'robe':     return { def:3 * f, hp:30 * f };
    case 'bracer':   return { atk:1 * f, def:1 * f };
    case 'boots':    return { def:1 * f, speed:2 * f, dodge:Math.round(4 * g) / 100 };
    case 'ring':     return { atk:2 * f, mp:8 * f };
    case 'neck':     return { hp:25 * f, mp:10 * f };
    case 'jade':     return { def:2 * f, hp:15 * f, resist:Math.round(3 * g) / 100 };
    case 'talisman': return { def:3 * f, hp:20 * f, dodge:Math.round(3 * g) / 100 };
    default:         return { atk:3 * f, def:2 * f, pen:Math.round(4 * g) / 100 };
  }
}
I.stdStats = stdStats;

/* 标准装备：10 部位 × 9 阶 = 90 件 */
const EQUIPS = [];
I.SLOTS.forEach(function(sl){
  for(let g = 1; g <= 9; g++){
    EQUIPS.push({
      id:'e' + pad2(EQUIPS.length + 1) + g, name:EQ_STD_NAMES[sl.id][g - 1], slot:sl.id, grade:g,
      stats:stdStats(sl.id, g), price:Math.round(150 * Math.pow(3, g - 1)),
      kind:'std', mech:null, proc:null,
      desc:I.SLOT_NAME[sl.id] + ' · ' + g + ' 阶'
    });
  }
});
I.EQ_STD_COUNT = EQUIPS.length;

/* 特殊机制装备（40 件，10 种独立机制 × 4） */
I.MECHS = {
  soulGrowth:  { name:'噬魂成长', desc:'每次战斗胜利吸收敌人残魂，永久提升攻击', max:100 },
  deathGuard:  { name:'濒死护主', desc:'气血将尽时自动触发一次护盾，冷却 12 个月', max:3 },
  mimic:       { name:'复刻招式', desc:'记录敌人最强招式，下次战斗复刻其部分威力', max:3 },
  thunderVault:{ name:'储雷', desc:'储存雷劫之力，可一次性释放', max:9 },
  samsara:     { name:'轮回不灭', desc:'身死轮回时保留部分能力与成长', max:1 },
  leech:       { name:'吸髓', desc:'造成伤害的百分比转化为气血', max:5 },
  reflect:     { name:'反震', desc:'受到伤害时按比例反弹给敌人', max:5 },
  blink:       { name:'遁行', desc:'闪避后下一次攻击必定命中且增伤', max:5 },
  beastCall:   { name:'唤兽', desc:'战斗开始召来灵兽助战', max:5 },
  luckSteal:   { name:'天禄', desc:'战利品与灵石掉落增加', max:5 }
};
I.SPECIAL_EQUIPS = [
  ['噬魂魔剑','weapon',5,'soulGrowth',1.0], ['九幽噬魂刀','weapon',6,'soulGrowth',1.3],
  ['万魂幡','talisman',6,'soulGrowth',1.2], ['吞天噬灵剑','weapon',8,'soulGrowth',1.8],
  ['护心玉佩','jade',2,'deathGuard',1], ['白玉替死符','talisman',3,'deathGuard',1],
  ['太虚护身符','jade',5,'deathGuard',2], ['不死鸟羽衣','robe',6,'deathGuard',2],
  ['造化古镜','talisman',4,'mimic',1], ['问心镜','talisman',3,'mimic',1],
  ['天机镜','talisman',6,'mimic',2], ['周天星斗镜','talisman',8,'mimic',3],
  ['雷劫神甲','robe',5,'thunderVault',3], ['引雷珠','neck',4,'thunderVault',2],
  ['紫霄雷印','talisman',6,'thunderVault',4], ['九天应元雷甲','robe',8,'thunderVault',6],
  ['轮回本命剑','fate',6,'samsara',1], ['往生本命刀','fate',7,'samsara',1],
  ['三生本命珠','fate',5,'samsara',1], ['不灭本命灯','fate',8,'samsara',1],
  ['血魔手甲','bracer',5,'leech',2], ['饮血魔刀','weapon',4,'leech',2],
  ['噬血珠','ring',5,'leech',3], ['化血神针','weapon',6,'leech',4],
  ['荆棘重甲','robe',4,'reflect',2], ['反震护腕','bracer',3,'reflect',1],
  ['镜花水月袍','robe',6,'reflect',3], ['玄武重盾','talisman',5,'reflect',3],
  ['风雷靴','boots',4,'blink',2], ['踏星履','boots',6,'blink',3],
  ['虚空遁靴','boots',8,'blink',4], ['缩地成寸靴','boots',5,'blink',2],
  ['万兽令','talisman',5,'beastCall',2], ['御兽铃','neck',4,'beastCall',1],
  ['驭灵环','ring',6,'beastCall',3], ['兽王印','talisman',7,'beastCall',4],
  ['聚宝盆','talisman',4,'luckSteal',2], ['招财进宝戒','ring',3,'luckSteal',1],
  ['天禄玉扳指','ring',6,'luckSteal',3], ['貔貅玉坠','neck',5,'luckSteal',2]
].map(function(row, i){
  const stats = stdStats(row[1], row[2]);
  Object.keys(stats).forEach(function(k){ stats[k] = Math.round(stats[k] * 1.15); });
  return { id:'s' + pad2(i + 1), name:row[0], slot:row[1], grade:row[2], mech:row[3], mp:row[4],
    stats:stats, price:Math.round(600 * Math.pow(3, row[2] - 1)), kind:'special', proc:null,
    desc:I.MECHS[row[3]].name + ' · ' + I.MECHS[row[3]].desc };
});
EQUIPS.push.apply(EQUIPS, I.SPECIAL_EQUIPS);

/* 名器（60 件）：10 部位 × 6 阶（4~9），带一条成型特效 */
I.PROCS = {
  fire:['烈焰附伤', 0.05], ice:['寒霜减速', 0.04], thunder:['雷击麻痹', 0.04], wind:['身法提速', 0.03],
  blood:['嗜血回气', 0.03], guard:['铁壁减伤', 0.05], luck:['天赐福缘', 0.05], qi:['真元回复', 0.05],
  crit:['致命一击', 0.03], pen:['破甲穿防', 0.04]
};
const PROC_KEYS = Object.keys(I.PROCS);
const FAMOUS_NAMES = {
  weapon:  ['赤霄剑','龙渊剑','干将剑','莫邪剑','轩辕剑','诛仙剑'],
  helm:    ['紫金冠','凤翅冠','九龙冠','星辰冠','太乙冠','混元冠'],
  robe:    ['紫霞衣','星月袍','八卦道袍','太极法衣','太清仙衣','鸿蒙道袍'],
  bracer:  ['玄铁臂','紫金臂','星陨手甲','龙鳞护手','太乙护腕','混元臂环'],
  boots:   ['追风靴','踏云靴','神行靴','星移靴','太乙履','鸿蒙履'],
  ring:    ['紫金戒','星辰戒','储物戒','灵纹宝戒','太乙戒','混元戒'],
  neck:    ['紫金坠','星辰坠','龙牙项链','灵玉珠链','太乙坠','混元链'],
  jade:    ['紫金佩','星辰佩','龙纹玉佩','灵玉护符','太乙玉','混元璧'],
  talisman:['紫金葫芦','玲珑塔','乾坤袋','照妖镜','太乙宝鉴','混元图'],
  fate:    ['星辰兵胚','紫霄兵胚','龙渊兵胚','太乙兵胚','混元兵胚','鸿蒙兵胚']
};
let fi = 0;
I.SLOTS.forEach(function(sl){
  for(let k = 0; k < 6; k++){
    const g = 4 + k;
    const stats = stdStats(sl.id, g);
    Object.keys(stats).forEach(function(sk){ stats[sk] = Math.round(stats[sk] * 1.35); });
    const pk = PROC_KEYS[(fi * 7 + k) % PROC_KEYS.length];
    EQUIPS.push({ id:'f' + pad2(fi + 1), name:FAMOUS_NAMES[sl.id][k], slot:sl.id, grade:g, stats:stats,
      price:Math.round(900 * Math.pow(3, g - 1)), kind:'famous', mech:null,
      proc:{ key:pk, v:Math.round(I.PROCS[pk][1] * (1 + g * 0.15) * 1000) / 1000 },
      desc:I.PROCS[pk][0] + ' ' + Math.round(I.PROCS[pk][1] * (1 + g * 0.15) * 1000) / 10 + '%' });
    fi++;
  }
});
I.EQUIPS = EQUIPS;
I.EQUIP_BY_ID = {};
EQUIPS.forEach(function(e){ I.EQUIP_BY_ID[e.id] = e; });
I.EQ_COUNTS = {
  std:EQUIPS.filter(function(e){ return e.kind === 'std'; }).length,
  special:EQUIPS.filter(function(e){ return e.kind === 'special'; }).length,
  famous:EQUIPS.filter(function(e){ return e.kind === 'famous'; }).length
};

/* ══════════════ 七、词条（107 条） ══════════════ */
const AFFIX_FAMILIES = [
  ['atkPct','锋锐','攻击'], ['defPct','坚壁','防御'], ['hpPct','厚土','气血'], ['mpPct','灵泉','灵力'],
  ['crit','破军','暴击'], ['critDmg','致命','暴伤'], ['dodge','飘忽','闪避'], ['hit','天眼','命中'],
  ['speed','疾风','身法'], ['pen','裂甲','破防'], ['lifesteal','嗜血','吸血'], ['resist','玄甲','抗性'],
  ['luck','福缘','幸运'], ['qiRecover','归元','回灵'], ['toxRes','清心','抗毒']
];
const AFFIX_TIERS = ['微','小','中','大','极','绝','天'];
const AFFIXES = [];
AFFIX_FAMILIES.forEach(function(fam, fi2){
  for(let t = 0; t < 7; t++){
    const v = Math.round(Math.pow(1.62, t) * 100) / 100;
    AFFIXES.push({ id:'a' + pad2(AFFIXES.length + 1), key:fam[0], name:fam[1] + '·' + AFFIX_TIERS[t],
      tier:t + 1, v:v, desc:fam[2] + ' +' + v + '%' });
  }
});
AFFIXES.push({ id:'a' + pad2(AFFIXES.length + 1), key:'allStats', name:'器灵·通神', tier:7, v:5, desc:'全属性 +5%' });
AFFIXES.push({ id:'a' + pad2(AFFIXES.length + 1), key:'qualityUp', name:'道韵·天成', tier:7, v:10, desc:'炼物品级 +10%' });
I.AFFIXES = AFFIXES;
I.AFFIX_BY_ID = {};
AFFIXES.forEach(function(a){ I.AFFIX_BY_ID[a.id] = a; });
I.AFFIX_COUNT = AFFIXES.length;

/* ══════════════ 八、套装（30 套） ══════════════ */
const SET_DEFS = [
  ['青莲剑歌', ['weapon','robe','boots'], { atk:.08 }, { crit:.05 }],
  ['紫霞道装', ['helm','robe','bracer'], { def:.10 }, { hp:.10 }],
  ['星辰战甲', ['helm','robe','boots'], { def:.08 }, { hp:.12 }],
  ['龙渊剑意', ['weapon','ring','fate'], { atk:.10 }, { pen:.06 }],
  ['太乙玄甲', ['helm','robe','jade'], { def:.12 }, { resist:.08 }],
  ['混元神装', ['helm','robe','boots','talisman'], { def:.12 }, { hp:.15 }],
  ['凤鸣九天', ['helm','robe','boots'], { dodge:.05 }, { speed:.10 }],
  ['玄冥鬼装', ['weapon','robe','ring'], { atk:.09 }, { lifesteal:.05 }],
  ['九幽噬魂', ['weapon','ring','talisman'], { atk:.12 }, { crit:.06 }],
  ['天机算命', ['ring','neck','jade'], { luck:.12 }, { insight:.08 }],
  ['万兽朝宗', ['neck','talisman','ring'], { hp:.12 }, { beastPower:.10 }],
  ['药王谷', ['helm','ring','neck'], { hp:.10 }, { toxRes:.15 }],
  ['丹心妙手', ['ring','neck','jade'], { mp:.12 }, { insight:.10 }],
  ['剑修三绝', ['weapon','ring','boots'], { atk:.08 }, { speed:.08 }],
  ['体修三宝', ['helm','bracer','jade'], { hp:.14 }, { def:.08 }],
  ['法修三宝', ['robe','neck','talisman'], { mp:.14 }, { def:.08 }],
  ['商道通天', ['ring','neck','boots'], { luck:.15 }, { tradeSell:.08 }],
  ['傀儡机关', ['bracer','talisman','ring'], { def:.10 }, { puppetPower:.10 }],
  ['灵植田园', ['helm','robe','bracer'], { hp:.08 }, { herbYield:.12 }],
  ['矿脉寻龙', ['bracer','boots','talisman'], { def:.09 }, { mineYield:.12 }],
  ['符箓天师', ['talisman','robe','helm'], { mp:.10 }, { talisPower:.12 }],
  ['阵法宗师', ['helm','bracer','jade'], { def:.10 }, { arrayPower:.12 }],
  ['灵厨百味', ['helm','neck','ring'], { hp:.09 }, { cookPower:.12 }],
  ['鉴宝天瞳', ['ring','neck','jade'], { luck:.10 }, { appraiseAcc:.12 }],
  ['雷劫神装', ['helm','robe','talisman'], { def:.10 }, { resist:.10 }],
  ['轮回本命', ['fate','ring','jade'], { atk:.10 }, { samsara:.10 }],
  ['御兽灵环', ['neck','ring','talisman'], { hp:.10 }, { beastTame:.12 }],
  ['天骄霸装', ['weapon','helm','robe','boots'], { atk:.12 }, { def:.12 }],
  ['诸天商旅', ['ring','neck','boots','jade'], { luck:.18 }, { tradeBuy:.10 }],
  ['长生道装', ['helm','robe','neck','jade'], { hp:.20 }, { lifeBonus:.10 }]
];
I.SETS = SET_DEFS.map(function(row, i){
  return { id:'set' + pad2(i + 1), name:row[0], slots:row[1], piece:2,
    bonus:row[2], bonus3:row[3], desc:row[1].length + ' 件：' + JSON.stringify(row[2]) + '；' + row[1].length + ' 件：' + JSON.stringify(row[3]) };
});
I.SET_BY_ID = {};
I.SETS.forEach(function(s){ I.SET_BY_ID[s.id] = s; });

/* ══════════════ 九、灵植（90 种 = 9 阶 × 10） ══════════════ */
const PLANT_NAMES = [
  ['青灵草','铁线藤','露水花','白芷','黄芪','田七','甘草','车前子','蒲公英','艾草'],
  ['血参','玉髓芝','紫苏','当归','何首乌','灵芝','茯苓','玄参','丹参','白芍'],
  ['龙须草','玉露花','乌骨参','灵参','紫丹参','血灵芝','金线莲','七叶一枝花','天麻','锁阳'],
  ['千年灵芝','冰心莲','紫晶芝','九节菖蒲','雪莲','石斛','肉苁蓉','冬虫夏草','沉香芝','龙血竭'],
  ['九叶龙涎草','血玉参','玄冰莲','太岁','血菩提','人参果','灵芝王','续断草','还魂草','紫金丹参'],
  ['万年龙血芝','太阴月华露','太阳真火草','混沌灵根','玄黄参','地仙草','九转还魂花','天香豆蔻','紫府金莲','赤炎灵参'],
  ['悟道茶','天心草','紫霄雷木','太虚玉芝','鸿蒙紫参','大道青莲','万佛朝宗莲','星辰道果','太阴神芝','太阳神草'],
  ['大罗仙草','九转回魂花','先天灵根','造化玉露','混元金参','古神血芝','太初道苗','鸿蒙仙莲','星辰圣果','阴阳神参'],
  ['太初道莲','开天青莲','造化青莲','鸿蒙道果','世界之种','混沌神莲','大道之果','永恒仙根','轮回道果','盘古神根']
];
const CLIMATES = ['温','寒','炎','灵','阴','阳','风','雷','混沌'];
const PLANTS = [];
for(let ti = 0; ti < 9; ti++){
  const mats = I.matsOfTier(ti + 1);
  for(let k = 0; k < 10; k++){
    const tier = ti + 1;
    PLANTS.push({
      id:'pl' + pad2(PLANTS.length + 1), name:PLANT_NAMES[ti][k], tier:tier,
      months:Math.max(1, Math.round(tier * 1.6 + (k % 3))),
      climate:CLIMATES[(ti + k) % CLIMATES.length],
      mat:mats[k % mats.length].id, qty:1 + Math.floor(tier / 3) + (k % 2),
      seed:Math.round(5 * Math.pow(2.6, ti)) + k,
      xp:2 + tier * 2
    });
  }
}
I.PLANTS = PLANTS;
I.PLANT_BY_ID = {};
PLANTS.forEach(function(p){ I.PLANT_BY_ID[p.id] = p; });

/* ══════════════ 十、灵兽（40 种） ══════════════ */
const BEAST_DEFS = [
  ['灰毛兔',1,'土'],['灵羽鸡',1,'风'],['山野狼',1,'土'],['石甲虫',1,'土'],['铜皮猪',2,'土'],
  ['赤焰狐',2,'火'],['铁背狼',2,'土'],['青纹蛇',2,'毒'],['云雀',2,'风'],['黑风熊',3,'风'],
  ['火麟兽',3,'火'],['寒潭蛟',3,'冰'],['金翅雀',3,'金'],['岩甲犀',3,'土'],['灵猿',4,'木'],
  ['紫电豹',4,'雷'],['玄冰蟒',4,'冰'],['三尾灵狐',4,'灵'],['铁羽雕',4,'风'],['五色鹿',5,'木'],
  ['雷纹虎',5,'雷'],['火凤雏',5,'火'],['蛟龙',5,'水'],['花斑豹',5,'风'],['九尾天狐',6,'灵'],
  ['赤金狮',6,'金'],['寒冰凤凰',6,'冰'],['玄龟',6,'水'],['白泽',7,'灵'],['麒麟',7,'火'],
  ['火麒麟',7,'火'],['雷龙',7,'雷'],['应龙',8,'水'],['凤凰',8,'火'],['饕餮',8,'暗'],
  ['穷奇',8,'风'],['真龙',9,'龙'],['太初神凰',9,'火'],['混沌兽',9,'混沌'],['太古神兽',9,'混沌']
];
const BEAST_TRAITS = {
  '土':'厚土：防御 +5%', '风':'疾风：身法 +5%', '火':'烈焰：攻击 +5%', '冰':'寒霜：控制 +5%',
  '毒':'蚀骨：持续伤害 +5%', '金':'金刚：破防 +5%', '木':'生机：回复 +5%', '灵':'通灵：幸运 +5%',
  '雷':'雷霆：暴击 +5%', '水':'柔波：闪避 +5%', '暗':'暗影：爆发 +5%', '龙':'龙威：全属性 +5%',
  '混沌':'混沌：无视抗性 +5%'
};
I.BEASTS = BEAST_DEFS.map(function(row, i){
  const tier = row[1];
  return {
    id:'b' + pad2(i + 1), name:row[0], tier:tier, trait:row[2], traitDesc:BEAST_TRAITS[row[2]] || '',
    power:Math.round(12 * Math.pow(1.9, tier - 1)), produce:'m' + pad2(Math.min(45, tier * 5)),
    produceQty:1 + Math.floor(tier / 3), months:2 + tier,
    eggCost:Math.round(40 * Math.pow(2.5, tier - 1)), breedAt:6 + tier * 2
  };
});
I.BEAST_BY_ID = {};
I.BEASTS.forEach(function(b){ I.BEAST_BY_ID[b.id] = b; });

/* ══════════════ 十一、洞府设施（12 座） ══════════════ */
I.FACILITIES = [
  { id:'field',   name:'灵田',     desc:'种植灵植，产出炼材',           cost:600,  upkeep:12, maxLv:9, boost:'灵植产量' },
  { id:'garden',  name:'药园',     desc:'专育灵药，提升品质与变异率',   cost:1200, upkeep:20, maxLv:9, boost:'灵植品质' },
  { id:'spring',  name:'灵泉',     desc:'滋养洞府灵气，加速万物生长',   cost:1500, upkeep:24, maxLv:9, boost:'灵气产出' },
  { id:'pen',     name:'兽栏',     desc:'驯养灵兽，繁育血脉',           cost:1400, upkeep:22, maxLv:9, boost:'灵兽产出' },
  { id:'mine',    name:'矿洞',     desc:'自动开采矿石，偶得稀有矿',     cost:1100, upkeep:18, maxLv:9, boost:'矿石产出' },
  { id:'pond',    name:'鱼塘',     desc:'养灵鱼，产出灵食与鱼宝',       cost:700,  upkeep:10, maxLv:9, boost:'灵食产出' },
  { id:'orchard', name:'果园',     desc:'灵果树，产出灵果与灵酒原料',   cost:800,  upkeep:12, maxLv:9, boost:'灵果产出' },
  { id:'winery',  name:'酿酒坊',   desc:'酿造灵酒，可售卖或自饮',       cost:1300, upkeep:16, maxLv:9, boost:'灵酒产出' },
  { id:'alchRoom',name:'炼丹房',   desc:'提升炼丹成功率与品级',         cost:1800, upkeep:26, maxLv:9, boost:'炼丹成功率' },
  { id:'forgeRoom',name:'炼器房',  desc:'提升炼器成功率与词条',         cost:1800, upkeep:26, maxLv:9, boost:'炼器成功率' },
  { id:'array',   name:'聚灵阵',   desc:'汇聚天地灵气，全面增产',       cost:2400, upkeep:34, maxLv:9, boost:'全产出' },
  { id:'steward', name:'洞府管家', desc:'雇佣管事，自动收菜与照看',     cost:3000, upkeep:60, maxLv:9, boost:'自动生产' }
];
I.FACILITY_BY_ID = {};
I.FACILITIES.forEach(function(f){ I.FACILITY_BY_ID[f.id] = f; });

/* ══════════════ 十二、十三世界与 138 种商品 ══════════════ */
I.WORLDS = [
  { id:'qingming',  name:'青冥剑界',     cat:'兵器', produce:['weapon','ore'],       consume:['pills','food'],       pop:30 },
  { id:'yaogu',     name:'万妖古界',     cat:'灵兽', produce:['beast','herb'],       consume:['weapon','talisman'],  pop:14 },
  { id:'xingxu',    name:'星墟残界',     cat:'矿石', produce:['ore','puppet'],       consume:['pills','wine'],       pop:11 },
  { id:'huangquan', name:'幽冥黄泉界',   cat:'阴物', produce:['herb','talisman'],    consume:['pills','food'],       pop:17 },
  { id:'taichu',    name:'太初帝界',     cat:'古籍', produce:['book','talisman'],    consume:['weapon','wine'],      pop:34 },
  { id:'wugou',     name:'无垢佛界',     cat:'灵食', produce:['food','book'],        consume:['pills','beast'],      pop:23 },
  { id:'jiashi',    name:'机甲残界',     cat:'傀儡', produce:['puppet','cloth'],     consume:['ore','wine'],         pop:18 },
  { id:'mofa',      name:'浮空魔法学院', cat:'符箓', produce:['talisman','book'],    consume:['cloth','ore'],        pop:26 },
  { id:'honghuang', name:'洪荒凶界',     cat:'灵材', produce:['herb','beast'],       consume:['weapon','pills'],     pop:9 },
  { id:'wudao',     name:'武道天阶',     cat:'灵食', produce:['food','wine'],        consume:['weapon','pills'],     pop:21 },
  { id:'shikong',   name:'时之裂隙',     cat:'奇珍', produce:['rare','book'],        consume:['puppet','talisman'],  pop:8 },
  { id:'haiyang',   name:'深海古殿',     cat:'奇珍', produce:['rare','beast'],       consume:['cloth','food'],       pop:13 },
  { id:'xuwang',    name:'虚妄之镜',     cat:'奇珍', produce:['rare','talisman'],    consume:['wine','book'],        pop:10 }
];
I.WORLD_BY_ID = {};
I.WORLDS.forEach(function(w){ I.WORLD_BY_ID[w.id] = w; });

const GOOD_CATS = {
  pills:  ['丹药', ['聚气丹','回春丹','破障丹','解毒丹','养神丹','壮骨丹','延寿丹','洗髓丹','凝元丹','悟道丹','九转金丹','仙灵丹']],
  weapon: ['兵器', ['铁剑','精钢刀','寒铁枪','玄铁戟','灵纹剑','烈焰刀','雷光锤','星辰戟','紫电剑','赤霄刀','破军斧']],
  talisman:['符箓', ['火球符','水箭符','土盾符','金刃符','雷符','隐身符','传送符','治疗符','招财符','镇魔符','万剑符']],
  herb:   ['灵材', ['青灵草','血参','灵芝','紫晶髓','玄铁','雷击木','龙涎','血玉','冰心莲','悟道茶','太初道莲','世界之种']],
  food:   ['灵食', ['灵米','灵茶','灵果','灵蜜','灵面','酱肉','鱼脍','灵蔬','灵糕','灵粥','百味宴']],
  beast:  ['灵兽', ['灵兔','灵狐','玄龟','白鹤','金翅雀','紫电豹','雷纹虎','九尾天狐','麒麟','凤凰','真龙']],
  ore:    ['矿石', ['粗铁矿','寒铁矿','玄铁矿','星陨铁','赤铜','赤金','太虚玉','混沌石','玄黄气','混元金晶','鸿蒙紫气','世界石']],
  wine:   ['灵酒', ['米酒','灵果酒','竹叶青','百草酿','猴儿酒','醉仙酿','千日醉','玄冰酿','龙血酒','仙酿','琼浆','玉液']],
  cloth:  ['织物', ['粗布','麻布','灵蚕丝','云锦','天蚕丝','以锦','流云纱','星光纱','霓裳缎','天罗锦','霞光织','仙衣纱']],
  puppet: ['傀儡', ['木傀','铜傀','铁傀','傀儡甲士','机关兽','傀儡战将','傀儡骑士','傀儡统领','机关巨像','机关神将','傀儡王者']],
  book:   ['古籍', ['残卷','符书','丹经','阵图','器谱','剑诀','道藏','古文拓本','宇宙真解','太古经','天机秘卷']],
  rare:   ['奇珍', ['星核','月华石','阳炎玉','雷种','风灵珠','海魂珠','时光沙','虚空石','轮回印','混沌珠','世界之心','太初气息']]
};
const GOOD_KEYS = Object.keys(GOOD_CATS);
const GOODS = [];
GOOD_KEYS.forEach(function(ck){
  const cat = GOOD_CATS[ck];
  cat[1].forEach(function(nm, i){
    const tier = i + 1;
    GOODS.push({ id:'g' + pad3(GOODS.length + 1), name:nm, cat:ck, catName:cat[0], tier:tier,
      base:Math.round((10 + 6 * tier) * Math.pow(2.05, tier - 1)) });
  });
});
function pad3(n){ return (n < 10 ? '00' : n < 100 ? '0' : '') + n; }
I.GOODS = GOODS;
I.GOOD_BY_ID = {};
GOODS.forEach(function(g){ I.GOOD_BY_ID[g.id] = g; });
I.GOOD_COUNT = GOODS.length;

/* ══════════════ 十三、八类商铺 / 十二竞争对手 / 百件拍品 ══════════════ */
I.SHOPS = [
  { id:'pill',   name:'丹药铺', desc:'售卖丹药，客源稳定',        cost:8000,  upkeep:120, cat:'pills',   rep:0 },
  { id:'weapon', name:'兵器铺', desc:'售卖兵器，单价高',          cost:12000, upkeep:160, cat:'weapon',  rep:0 },
  { id:'beast',  name:'灵兽店', desc:'售卖灵兽，需兽栏供应',      cost:15000, upkeep:200, cat:'beast',   rep:0 },
  { id:'talis',  name:'符箓店', desc:'售卖符箓，走量快',          cost:7000,  upkeep:110, cat:'talisman',rep:0 },
  { id:'grocery',name:'杂货铺', desc:'日用百货，薄利多销',        cost:5000,  upkeep:80,  cat:'food',    rep:0 },
  { id:'tavern', name:'酒楼',   desc:'灵酒灵食，人气即财气',      cost:9000,  upkeep:130, cat:'wine',    rep:0 },
  { id:'auction',name:'拍卖行', desc:'抽佣盈利，需声望支撑',      cost:30000, upkeep:320, cat:'rare',    rep:20 },
  { id:'chamber',name:'商会',   desc:'跨界连锁，可开分店',        cost:60000, upkeep:600, cat:'herb',    rep:40 }
];
I.SHOP_BY_ID = {};
I.SHOPS.forEach(function(s){ I.SHOP_BY_ID[s.id] = s; });

I.RIVALS = [
  ['万宝楼·钱通','精明', 120000, 0.35], ['天工阁·欧冶','傲慢', 260000, 0.4],
  ['丹鼎宗·赤阳','豪爽', 180000, 0.3], ['药王谷·孙思','谨慎', 150000, 0.25],
  ['四海商行·沈万','狡诈', 320000, 0.5], ['幽冥鬼市·阴九','阴狠', 210000, 0.55],
  ['星陨工坊·铁狼','激进', 240000, 0.45], ['灵植山庄·花弄影','优雅', 90000, 0.2],
  ['万兽山庄·虎王','霸道', 280000, 0.4], ['天机阁·算无遗','冷静', 400000, 0.3],
  ['琉璃宝阁·金满堂','投机', 350000, 0.5], ['散修联盟·李逍遥','随性', 60000, 0.15]
].map(function(r, i){
  return { id:'r' + pad2(i + 1), name:r[0], personality:r[1], wealth:r[2], aggr:r[3], wealth0:r[2] };
});

const LOT_NAMES = ['残破古剑','无名丹炉','破旧玉简','上古铜镜','灵纹玉佩','妖丹','星辰铁','古老符箓',
  '神秘木盒','神秘石匣','古修士洞府图','藏宝图残页','化神修士手札','残缺阵法图','魔道玉简','仙家果核',
  '万年灵乳','五彩灵石','雷击木心','神秘兽卵'];
I.LOTS = [];
for(let i = 0; i < 100; i++){
  const grade = 1 + (i % 9);
  const nm = LOT_NAMES[i % LOT_NAMES.length];
  I.LOTS.push({
    id:'lot' + pad3(i + 1), name:nm + (i >= 20 ? '·' + ['甲','乙','丙','丁','戊'][i % 5] : ''),
    kind:i % 5 === 0 ? 'relic' : (i % 5 === 1 ? 'stone' : (i % 5 === 2 ? 'scroll' : (i % 5 === 3 ? 'antique' : 'treasure'))),
    grade:grade, value:Math.round(300 * Math.pow(2.1, grade - 1) * (0.7 + ((i * 37) % 60) / 100)),
    hidden:grade >= 5
  });
}
I.LOT_BY_ID = {};
I.LOTS.forEach(function(l){ I.LOT_BY_ID[l.id] = l; });


/* 套装归属：每件器物按部位与序号归入一套（保证套装可收集） */
I.EQUIP_SET = {};
I.EQUIPS.forEach(function(e, i){
  const fit = I.SETS.filter(function(st){ return st.slots.indexOf(e.slot) >= 0; });
  if(fit.length) I.EQUIP_SET[e.id] = fit[i % fit.length].id;
});
I.setOfEquip = function(id){ return I.SET_BY_ID[I.EQUIP_SET[id]] || null; };

/* ══════════════ 十四、凡人生计 / 产业 / 跨系统产业链 ══════════════ */
I.QUALITY_NAMES = ['下品','中品','上品','极品','仙品'];
I.QUALITY_MUL = [0.75, 1, 1.3, 1.7, 2.2];

/* 零资产也能做的短工：一次耗时一月，报酬随界域人口与难度浮动，当月只结算一次 */
I.JOBS = [
  { id:'stall', name:'摆摊', months:1, pay:[10,22], prof:'trade', xp:8, risk:0, item:null,
    desc:'在坊市支个小摊，卖些零碎杂货，赚一份辛苦钱。' },
  { id:'farm', name:'务农', months:1, pay:[9,18], prof:'herb', xp:10, risk:0, item:{ id:'m01', qty:1 },
    desc:'替田庄帮工，管一顿饭，还能识些灵草。' },
  { id:'handicraft', name:'手艺活', months:1, pay:[14,28], prof:'forge', xp:10, risk:0, item:{ id:'m05', qty:1 },
    desc:'替铁匠铺打下手，边做边学，顺走一块粗料。' },
  { id:'escort', name:'押运', months:1, pay:[22,44], prof:'trade', xp:12, risk:0.12, item:null,
    desc:'跟一趟短途押运，遇劫会折损部分工钱。' }
];

/* 玩家可选择的长期生计（可暂停、清算退出、重新起步） */
I.VENTURES = [
  { id:'workshop', name:'工坊', cost:1200, upkeep:40, maxLv:3,
    desc:'开一间小工坊，承接定制法器与药铺供药，可开自动制作。' },
  { id:'transport', name:'运输队', cost:1800, hireCost:2200, upkeep:50, maxLv:3,
    desc:'养灵兽或雇车马，承接跨界押运，按运力接单。' },
  { id:'tradehouse', name:'跨界商号', cost:4000, upkeep:80, maxLv:3,
    desc:'开商号做跨界买卖，商号越大运费议价与订单门路越多。' },
  { id:'selfsufficient', name:'长期自给', cost:0, upkeep:0, maxLv:1,
    desc:'守住一亩灵田与兽栏，自种自用，灾荒时也能撑住。' }
];

/* 至少三条跨系统产业链：原料来源 → 品质/工时 → 失败补救 → 成品用途与需求方 */
I.CHAINS = [
  { id:'herb_pill', name:'灵田—药铺供药',
    desc:'洞府灵田种药，采收得灵材，开炉炼丹，再供给药铺、灾民或自服。',
    source:{ facility:'field', plants:['pl01','pl02','pl03','pl11','pl12'], mats:['m01','m02','m03','m04','m05'] },
    craft:{ kind:'brew', pill:'p01', batchMax:9, fire:1, furnace:1 },
    quality:{ stage:'pill', names:I.QUALITY_NAMES, bonus:'丹炉/异火/药园/炼丹房' },
    failure:{ code:'failed', remedy:'retry', note:'炸炉耗料，可补料重炼；残渣可低价卖给回收铺' },
    uses:['自服','药铺供药','寄售拍卖','救灾施药','履约交付'],
    demand:{ cat:'pills', worlds:['qingming','huangquan','wugou','wudao','honghuang'] } },
  { id:'ore_forge', name:'矿洞—定制法器',
    desc:'矿洞与界市收矿，炼成炼材，开炉打造法器，交付定制订单或自用。',
    source:{ facility:'mine', mats:['m05','m09','m14','m19','m24','m29'], oreGoods:['g069','g070','g071','g072','g073','g074'] },
    craft:{ kind:'forge', equips:['e011','e022','e033','e044','e101','e112'], tierMax:4 },
    quality:{ stage:'equip', names:['普通','精良','上乘','天工'], bonus:'炼器房/炼器等级/词条' },
    failure:{ code:'failed', remedy:'salvage', note:'炼废可回收四成炼材，再补料重铸' },
    uses:['穿戴自用','定制交付','寄售拍卖','赠礼'],
    demand:{ cat:'weapon', worlds:['qingming','taichu','wudao','honghuang','yaogu'] } },
  { id:'beast_caravan', name:'灵兽—跨界运力',
    desc:'兽栏培育灵兽，收其产出，或让灵兽驮货降低跨界运费与风险。',
    source:{ facility:'pen', beasts:['b01','b02','b03','b04','b05'], produce:['m05','m10','m15','m20','m25'] },
    craft:{ kind:'breed', months:2 },
    quality:{ stage:'beast', names:I.QUALITY_NAMES, bonus:'兽栏等级/血脉觉醒/御兽等级' },
    failure:{ code:'breed_failed', remedy:'retry', note:'繁育失败可补料再育，或先喂养提升等级' },
    uses:['自用运力','跨界押运','卖兽/卖产出','商号合伙'],
    demand:{ cat:'beast', worlds:['qingming','xingxu','taichu','wudao','mofa','shikong'] } }
];

/* 界市矿石商品 → 可入炉的炼材（按阶对应，真实转换而非复制） */
I.ORE_GOOD_TO_MAT = {
  g069:'m05', g070:'m09', g071:'m14', g072:'m19',
  g073:'m04', g074:'m24', g075:'m15', g076:'m34', g077:'m25', g078:'m29'
};
I.matForOreGood = function(gid){
  const g = I.GOOD_BY_ID[gid];
  if(!g || g.cat !== 'ore') return null;
  const mapped = I.ORE_GOOD_TO_MAT[gid];
  if(mapped && I.MAT_BY_ID[mapped]) return I.MAT_BY_ID[mapped];
  const tier = Math.max(1, Math.min(9, g.tier));
  const list = I.matsOfTier(tier);
  return list.length ? list[0] : null;
};
I.goodsOfCat = function(cat){ return GOODS.filter(function(g){ return g.cat === cat; }); };

window.V10Items = I;
window.V10 = window.V10 || {};
window.V10.items = I;
})();
