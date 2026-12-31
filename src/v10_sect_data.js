(function(){
'use strict';

const RANKS = [
  { id:'ruin', name:'破落山门', prestige:0, buildings:0, core:0, population:0, realm:0, desc:'断碑荒草间重立山门，先让宗门活过这个冬天。' },
  { id:'rank9', name:'九品宗门', prestige:20, buildings:5, core:1, population:10, realm:1, desc:'山门初成，方圆百里开始有人知道你的名号。' },
  { id:'rank8', name:'八品宗门', prestige:60, buildings:8, core:2, population:40, realm:2, desc:'弟子成列，产业与传承终于接上正轨。' },
  { id:'rank7', name:'七品宗门', prestige:140, buildings:10, core:3, population:100, realm:3, desc:'一方小宗，已能与其他势力坐上谈判桌。' },
  { id:'rank6', name:'六品宗门', prestige:280, buildings:13, core:5, population:220, realm:4, desc:'山门气象已成，长老会与各峰开始各司其职。' },
  { id:'rank5', name:'五品宗门', prestige:500, buildings:16, core:7, population:420, realm:5, desc:'州域名门，商路、军阵与传道体系缺一不可。' },
  { id:'rank4', name:'四品宗门', prestige:800, buildings:19, core:10, population:750, realm:6, desc:'一方大教，门中强者足以左右王朝更迭。' },
  { id:'rank3', name:'三品宗门', prestige:1200, buildings:22, core:13, population:1200, realm:7, desc:'天下有名，宗门外事已不再只是邻里争端。' },
  { id:'rank2', name:'二品宗门', prestige:1700, buildings:25, core:16, population:2000, realm:8, desc:'圣地之下少有敌手，诸宗遣使往来不绝。' },
  { id:'rank1', name:'一品宗门', prestige:2400, buildings:28, core:20, population:3200, realm:9, desc:'凡界绝顶，门下一言可令百宗侧目。' },
  { id:'holy', name:'圣地', prestige:3200, buildings:31, core:24, population:5000, realm:10, desc:'大道气运汇聚，山门本身便是一方修行圣地。' },
  { id:'dynasty', name:'仙朝', prestige:4200, buildings:33, core:28, population:7500, realm:11, desc:'以宗立朝，法度、军阵与传承覆盖整片界域。' },
  { id:'eternal', name:'不朽道统', prestige:5600, buildings:35, core:32, population:11000, realm:12, desc:'道统不因一代人兴衰而绝，飞升者仍自下界续火。' },
  { id:'hegemon', name:'诸天霸主', prestige:7600, buildings:37, core:36, population:16000, realm:13, desc:'诸天万界皆闻其名，宗门本身已成为一种秩序。' }
];

const ROUTES = [
  {
    id:'sword', name:'剑宗', emblem:'剑', technique:'太初剑经', alignmentHint:'正道',
    desc:'以剑立宗，弟子成长快、个人战力高，擅长斩首与突袭。',
    advantage:{ attack:0.22, defense:0.02, alchemy:0, forge:0.05, formation:0.03, trade:0, loyalty:0, growth:0.12, stability:0 },
    unique:{ action:'sword_trial', name:'问剑崖试炼', desc:'让核心弟子在剑意压力下破境，胜者获得剑骨与贡献。', cost:{ stones:20, supplies:8 } },
    specialBuilding:'sword_cliff',
    specialDisciple:{ name:'叶孤鸿', talent:'先天剑骨', root:'金灵根', personality:'孤傲', goal:'问剑诸天', potential:88 },
    routeEvent:'evt_sword_cliff'
  },
  {
    id:'alchemy', name:'丹宗', emblem:'丹', technique:'九转丹经', alignmentHint:'中立',
    desc:'丹火不熄，丹药与灵草产量高，战争伤亡可被丹药大幅挽回。',
    advantage:{ attack:0.04, defense:0.06, alchemy:0.28, forge:0.02, formation:0.02, trade:0.05, loyalty:0.04, growth:0.05, stability:0.03 },
    unique:{ action:'refine_batch', name:'开炉炼丹', desc:'消耗灵草炼制丹药，可留作月俸或战争补给。', cost:{ herbs:10, supplies:5 } },
    specialBuilding:'alchemy_pavilion',
    specialDisciple:{ name:'苏青囊', talent:'天生丹心', root:'木火双灵根', personality:'温和', goal:'炼出九转还魂丹', potential:86 },
    routeEvent:'evt_alchemy_furnace'
  },
  {
    id:'demon', name:'魔宗', emblem:'魔', technique:'血煞天魔录', alignmentHint:'魔道',
    desc:'进境迅猛、威慑极强，但内部野心与叛乱风险也更高。',
    advantage:{ attack:0.18, defense:0.04, alchemy:0.05, forge:0.06, formation:0.02, trade:0.02, loyalty:-0.06, growth:0.18, stability:-0.08 },
    unique:{ action:'blood_ritual', name:'血煞祭典', desc:'以资源换取短期战力，代价是忠诚与正道声望下降。', cost:{ supplies:14, pills:2 } },
    specialBuilding:'blood_altar',
    specialDisciple:{ name:'殷无咎', talent:'天魔血脉', root:'暗灵根', personality:'桀骜', goal:'以魔证道', potential:90 },
    routeEvent:'evt_demon_altar'
  },
  {
    id:'buddhist', name:'佛门', emblem:'禅', technique:'大悲菩提经', alignmentHint:'正道',
    desc:'戒律与愿力稳固人心，弟子忠诚、宗门稳定与外交信誉突出。',
    advantage:{ attack:0.03, defense:0.12, alchemy:0.08, forge:0, formation:0.08, trade:0.02, loyalty:0.16, growth:0.02, stability:0.14 },
    unique:{ action:'sermon', name:'讲经度化', desc:'化解派系怨气并提升忠诚，有机会收服迷途强者。', cost:{ supplies:8, contribution:10 } },
    specialBuilding:'bodhi_hall',
    specialDisciple:{ name:'无尘', talent:'菩提慧根', root:'佛骨', personality:'慈悲', goal:'度尽宗门心魔', potential:85 },
    routeEvent:'evt_bodhi_sermon'
  },
  {
    id:'beast', name:'御兽宗', emblem:'兽', technique:'万灵契典', alignmentHint:'中立',
    desc:'灵兽提供侦查、骑战与领地守卫，远征消耗更低。',
    advantage:{ attack:0.10, defense:0.10, alchemy:0.03, forge:0.02, formation:0.05, trade:0.04, loyalty:0.03, growth:0.08, stability:0.02 },
    unique:{ action:'tame_beast', name:'万兽契灵', desc:'捕捉并契约灵兽，获得持续侦查与守山战力。', cost:{ supplies:12, herbs:6 } },
    specialBuilding:'beast_plain',
    specialDisciple:{ name:'阿离', talent:'万兽亲和', root:'木灵根', personality:'直率', goal:'寻回上古龙裔', potential:84 },
    routeEvent:'evt_beast_tide'
  },
  {
    id:'forge', name:'炼器宗', emblem:'器', technique:'天工开物诀', alignmentHint:'中立',
    desc:'矿产利用与装备供给出众，守城和持久战优势明显。',
    advantage:{ attack:0.09, defense:0.14, alchemy:0.02, forge:0.28, formation:0.06, trade:0.04, loyalty:0.02, growth:0.04, stability:0.03 },
    unique:{ action:'craft_armament', name:'开炉铸兵', desc:'将矿石炼成军械，提升山门防御与下一场战争战力。', cost:{ ore:12, supplies:6 } },
    specialBuilding:'heaven_forge',
    specialDisciple:{ name:'公输衡', talent:'天工器感', root:'火灵根', personality:'执拗', goal:'铸出仙器', potential:87 },
    routeEvent:'evt_heaven_forge'
  },
  {
    id:'array', name:'阵法宗', emblem:'阵', technique:'周天万象阵', alignmentHint:'中立',
    desc:'护山与战场布阵最强，能以少胜多，但扩张速度较慢。',
    advantage:{ attack:0.04, defense:0.24, alchemy:0.02, forge:0.04, formation:0.30, trade:0.02, loyalty:0.04, growth:0.03, stability:0.08 },
    unique:{ action:'drill_formation', name:'周天演阵', desc:'推演护山阵图，提高防御并布置下一场战争的阵法。', cost:{ stones:18, supplies:8 } },
    specialBuilding:'array_eye',
    specialDisciple:{ name:'洛玄机', talent:'先天阵心', root:'水灵根', personality:'谨慎', goal:'布下诸天周天阵', potential:89 },
    routeEvent:'evt_array_eye'
  },
  {
    id:'merchant', name:'商道宗门', emblem:'商', technique:'万界商道经', alignmentHint:'中立',
    desc:'商路、灵石与资源转化效率最高，可用财富换取盟友与时间。',
    advantage:{ attack:0.03, defense:0.05, alchemy:0.04, forge:0.04, formation:0.03, trade:0.30, loyalty:0.02, growth:0.04, stability:0.05 },
    unique:{ action:'trade_mission', name:'诸天行商', desc:'派商队套利并调整诸天供需，带回灵石与稀缺材料。', cost:{ stones:25, supplies:6 } },
    specialBuilding:'trade_port',
    specialDisciple:{ name:'钱九思', talent:'商道天眼', root:'金灵根', personality:'圆滑', goal:'买下诸天第一条商路', potential:82 },
    routeEvent:'evt_trade_port'
  },
  {
    id:'hidden', name:'隐世仙门', emblem:'隐', technique:'太上忘情篇', alignmentHint:'隐世',
    desc:'山门隐蔽、突破率高，少受外敌窥探，适合精耕核心弟子。',
    advantage:{ attack:0.06, defense:0.12, alchemy:0.08, forge:0.03, formation:0.12, trade:0.01, loyalty:0.08, growth:0.14, stability:0.12 },
    unique:{ action:'seclusion', name:'洞天闭关', desc:'开启山门秘境，让核心弟子静修突破并降低外界注意。', cost:{ stones:15, supplies:10 } },
    specialBuilding:'cloud_cave',
    specialDisciple:{ name:'云栖', talent:'先天道体', root:'混沌灵根', personality:'淡泊', goal:'飞升前留下完整道统', potential:92 },
    routeEvent:'evt_cloud_cave'
  },
  {
    id:'comprehensive', name:'综合仙宗', emblem:'道', technique:'万象归元经', alignmentHint:'中立',
    desc:'诸道兼修，没有明显短板，可根据局势切换经营与战争重心。',
    advantage:{ attack:0.07, defense:0.08, alchemy:0.07, forge:0.07, formation:0.07, trade:0.07, loyalty:0.06, growth:0.07, stability:0.06 },
    unique:{ action:'grand_forum', name:'万法论道', desc:'举办诸道论坛，平衡派系、吸引人才并积累宗门声望。', cost:{ stones:20, contribution:15 } },
    specialBuilding:'myriad_dao_terrace',
    specialDisciple:{ name:'顾长安', talent:'万法通明', root:'五行灵根', personality:'稳重', goal:'让宗门成为诸天共主', potential:86 },
    routeEvent:'evt_myriad_forum'
  }
];

const ALIGNMENTS = [
  { id:'righteous', name:'正道', desc:'外交信誉高，名门更愿结盟；魔道势力更难亲近。', relation:{ orthodox:12, demon:-12 }, stability:3, loyalty:2 },
  { id:'neutral', name:'中立', desc:'不预设立场，资源交换与临时结盟更容易。', relation:{ orthodox:0, demon:0 }, stability:1, trade:0.04 },
  { id:'demonic', name:'魔道', desc:'威慑与掠夺收益高，但盟友信任与内部稳定更差。', relation:{ orthodox:-15, demon:12 }, attack:0.06, stability:-5, loyalty:-2 },
  { id:'secluded', name:'隐世', desc:'山门更难被发现，外敌入侵与刺杀概率降低。', relation:{ orthodox:2, demon:-2 }, defense:0.08, raidReduction:0.25, trade:-0.04 },
  { id:'hegemon', name:'霸道', desc:'扩张与附庸效率更高，但外交关系持续恶化。', relation:{ orthodox:-6, demon:-4 }, attack:0.08, vassal:0.12, stability:-2 }
];

const SITES = [
  { id:'qingfeng', name:'青峰岭', vein:3, land:16, desc:'灵脉平稳、土地适中，无额外短板。', bonus:{}, risk:0 },
  { id:'duanren', name:'断刃峡', vein:2, land:14, desc:'金气锋锐，剑修与炼器收益高，但灵田贫瘠。', bonus:{ attack:0.06, forge:0.08, field:-0.08 }, risk:0.02 },
  { id:'huichun', name:'回春谷', vein:3, land:18, desc:'水土丰沃，灵田与药园兴旺，防御地形一般。', bonus:{ alchemy:0.08, field:0.12, defense:-0.03 }, risk:0 },
  { id:'chiyan', name:'赤炎岭', vein:4, land:13, desc:'地火充沛，炼器丹房高产，但建筑更易损坏。', bonus:{ forge:0.12, alchemy:0.06, condition:-0.04 }, risk:0.03 },
  { id:'hanjiang', name:'寒江岛', vein:4, land:15, desc:'水脉环绕，防御与贸易便利，扩张土地较少。', bonus:{ defense:0.08, trade:0.06 }, risk:0.01 },
  { id:'wanshou', name:'万兽原', vein:2, land:20, desc:'土地辽阔，适合御兽与广纳弟子，强敌也更容易窥伺。', bonus:{ beast:0.12, population:0.08, defense:-0.04 }, risk:0.05 },
  { id:'xingluo', name:'星落原', vein:5, land:15, desc:'天外星辉滋养灵脉，突破率高，但远离凡俗商路。', bonus:{ growth:0.10, trade:-0.06 }, risk:0.02 },
  { id:'wuwang', name:'雾妄泽', vein:3, land:17, desc:'迷雾遮蔽山门，情报与隐世优势明显，弟子易生心魔。', bonus:{ intel:0.12, raidReduction:0.18, stability:-0.04 }, risk:0.02 },
  { id:'gudao', name:'古岛遗墟', vein:5, land:14, desc:'上古洞天遗脉，奇遇极多，也会引来窥探者。', bonus:{ growth:0.08, prestige:0.08, risk:0.06 }, risk:0.06 },
  { id:'taixu', name:'太虚云海', vein:4, land:18, desc:'云海浮岛，飞舟与传送阵效率极高，陆路补给较慢。', bonus:{ airship:0.15, teleport:0.15, supplies:-0.05 }, risk:0.02 }
];

const RECRUIT_STANDARDS = [
  { id:'elite', name:'宁缺毋滥', desc:'只收潜力 70 以上的苗子，人数少但成材率高。', minPotential:70, cost:1.6, growth:0.18, loyalty:8, yield:0.55 },
  { id:'balanced', name:'有教无类', desc:'潜力 35 以上皆可入门，稳步扩充人口。', minPotential:35, cost:1, growth:0.05, loyalty:3, yield:1 },
  { id:'broad', name:'广纳门徒', desc:'潜力 15 以上即可入门，人数最多、资源消耗更高。', minPotential:15, cost:0.65, growth:-0.03, loyalty:-2, yield:1.45 },
  { id:'talent', name:'唯才是举', desc:'潜力 55 以上可入门，重视竞争与贡献。', minPotential:55, cost:1.25, growth:0.12, loyalty:-3, yield:0.85 },
  { id:'hardship', name:'苦修磨砺', desc:'不看灵根只看心性，前期慢、后期忠诚与韧性极高。', minPotential:25, cost:0.8, growth:0.08, loyalty:12, yield:0.9 }
];

const BADGES = ['剑','丹','魔','禅','兽','器','阵','商','隐','道','星','月','山','云','火','莲'];
const TITLES = ['开山祖师','守山真人','问道宗主','万法掌教','镇界天尊','太上门主','幕后老祖','诸天共主'];
const MOTTOS = [
  '大道同行，宗门不弃一人。',
  '剑在人在，道心不折。',
  '以众生为薪，炼不朽道统。',
  '有教无类，唯道是尊。',
  '山门可破，传承不绝。',
  '以商通万界，以义聚人心。',
  '静守洞天，待时而动。',
  '万法归一，天下共主。'
];
const ROOTS = ['金灵根','木灵根','水灵根','火灵根','土灵根','冰灵根','雷灵根','风灵根','五行灵根','暗灵根','混沌灵根','佛骨','剑骨','残缺灵根'];
const TALENTS = ['天生剑骨','丹心通明','阵法灵觉','天工器感','万兽亲和','商道天眼','过目不忘','大器晚成','天生道体','命格贵不可言','霉运缠身','噬灵体'];
const PERSONALITIES = ['温和','刚直','孤傲','圆滑','谨慎','桀骜','淡泊','执拗','慈悲','好胜','多疑','豁达'];
const DISCIPLE_GOALS = ['成为宗主','问剑诸天','丹道通神','炼出仙器','布下周天阵','富甲万界','飞升上界','让宗门不再受欺','找到失散亲人','建立自己的势力','守住山门','成为万古第一'];
const OFFICES = ['大长老','传功长老','执法长老','外务长老','丹器长老','护山长老','财政长老','情报长老'];

function building(id, name, category, route, land, maxLevel, cost, upkeep, req, production, specialEvents, extra){
  return Object.assign({
    id, name, category, route:route || '', land, maxLevel,
    cost:{ stones:cost[0], supplies:cost[1], contribution:cost[2] || 0 },
    upkeep:{ stones:upkeep[0], supplies:upkeep[1] },
    req:{ rank:req[0] || 0, buildings:req[1] || [] },
    production:production || {},
    specialEvents:specialEvents || [],
    desc:''
  }, extra || {});
}

const BUILDINGS = [
  building('main_hall','宗门大殿','核心','',3,6,[90,30,10],[4,2],[0,[]],{ contribution:2, prestige:2, stability:1 },['evt_council_open','evt_master_missing'],{ desc:'宗门中枢，决定山门等级、议事席位与政令效率。', unique:true }),
  building('quarters','弟子居所','民生','',2,6,[35,12,0],[1,1],[0,[]],{ population:18, loyalty:1 },['evt_quarters_fire'],{ desc:'决定可容纳弟子数；人口超过居所容量会引发不满。', effect:{ populationCap:18 } }),
  building('field','灵田','产业','',2,6,[30,8,0],[1,1],[0,[]],{ herbs:6, supplies:5 },['evt_field_blight'],{ desc:'稳定产出灵草与口粮，是丹房和千人宗门的基础。' }),
  building('mine','矿场','产业','',2,6,[38,10,0],[2,1],[1,['main_hall']],{ ore:6, stones:3 },['evt_mine_collapse'],{ desc:'产出矿石与灵石，易成为敌宗袭击目标。' }),
  building('vein','灵脉','核心','',2,5,[80,24,15],[4,2],[1,['main_hall']],{ stones:5, cultivation:0.05 },['evt_vein_dry'],{ desc:'可开发灵脉品阶，为所有建筑与弟子修炼提供倍率。', effect:{ veinGrade:1 } }),
  building('scripture','藏经阁','传承','',2,6,[65,18,10],[3,2],[1,['main_hall']],{ research:3, growth:0.04, prestige:1 },['evt_scripture_theft'],{ desc:'收藏功法并降低失窃损失，提升核心弟子突破率。' }),
  building('lecture','传功殿','传承','',2,6,[55,16,8],[2,1],[1,['scripture']],{ growth:0.07, loyalty:1, contribution:2 },['evt_lecture_dispute'],{ desc:'长老授业之地，提升普通弟子均修与核心培养效率。' }),
  building('alchemy','炼丹房','产业','',2,6,[50,14,0],[2,2],[1,['field']],{ pills:3, alchemy:0.08 },['evt_alchemy_furnace'],{ desc:'把灵草炼成丹药；丹药可用于月俸、疗伤和战争补给。' }),
  building('forge','炼器阁','产业','',2,6,[52,16,0],[2,2],[1,['mine']],{ ore:2, forge:0.08, defense:1 },['evt_forge_burst'],{ desc:'提升军械品质和守山防御，持久战中降低损耗。' }),
  building('trial','试炼塔','培养','',2,5,[58,18,8],[2,2],[2,['arena']],{ growth:0.08, contribution:2 },['evt_trial_break'],{ desc:'分层试炼核心弟子，可触发越级突破与心魔考验。' }),
  building('array','护山大阵','防御','',2,6,[75,22,12],[4,3],[2,['main_hall']],{ defense:16 },['evt_array_crack'],{ desc:'大幅提升山门防御，战争中可抵消突袭与斩首。', effect:{ defense:16 } }),
  building('mission','任务堂','治理','',1,6,[42,10,4],[2,1],[1,['main_hall']],{ contribution:4, stones:2, influence:1 },['evt_mission_fraud'],{ desc:'发布宗门任务，稳定产出贡献与历练机会。' }),
  building('law','执法堂','治理','',1,5,[48,12,8],[2,1],[2,['mission']],{ stability:2, corruption:-1 },['evt_law_injustice'],{ desc:'压制腐败与私斗，但执法过严会损伤忠诚。' }),
  building('treasury','宗门宝库','核心','',2,6,[70,20,10],[3,2],[2,['main_hall']],{ stones:2, defense:2 },['evt_treasury_theft'],{ desc:'提高资源上限与战利品保留率，降低被劫损失。' }),
  building('auction','拍卖行','外务','',2,5,[72,20,8],[3,2],[3,['treasury','diplomacy_hall']],{ stones:5, influence:2 },['evt_auction_fake'],{ desc:'举办宗门拍卖，吸引散修与商会并调整诸天供需。' }),
  building('intel','情报阁','外务','',1,6,[54,14,8],[2,2],[2,['main_hall']],{ intel:0.10, influence:1 },['evt_spy_exposed'],{ desc:'提升战争侦察等级、预警刺杀与识别叛徒。', effect:{ intel:1 } }),
  building('teleport','传送阵','外务','',2,6,[85,26,15],[5,4],[4,['array','diplomacy_hall']],{ trade:0.06, defense:4 },['evt_teleport_instability'],{ desc:'缩短远征与商路时间，战争中可快速回援。' }),
  building('stele','悟道碑','传承','',1,6,[68,18,12],[2,2],[3,['lecture']],{ growth:0.06, research:3 },['evt_stele_awaken'],{ desc:'记录历代宗主感悟，提升突破与悟道事件概率。' }),
  building('ancestor','祖师祠堂','传承','',1,5,[64,16,10],[2,1],[3,['main_hall']],{ stability:2, loyalty:1, prestige:1 },['evt_ancestor_awake'],{ desc:'供奉祖师，危机时可能唤醒祖师残念救场。' }),
  building('forbidden','禁地','特殊','',3,4,[82,24,14],[4,3],[4,['array']],{ research:4, growth:0.04, risk:2 },['evt_forbidden_breach'],{ desc:'高风险高回报，藏有禁忌功法与未知机缘，也可能释放灾厄。', effect:{ risk:2 } }),
  building('immortal_pool','仙池','特殊','',2,5,[95,28,18],[5,3],[5,['vein','forbidden']],{ growth:0.08, pills:1, prestige:2 },['evt_pool_vision'],{ desc:'汇聚灵液，洗涤灵根并提高高阶弟子突破率。' }),
  building('demon_tower','镇魔塔','特殊','',2,5,[78,22,12],[3,3],[3,['array','law']],{ defense:8, stability:2 },['evt_demon_escape'],{ desc:'镇压魔灾与魔修俘虏，失守会触发大规模魔灾事件。' }),
  building('airship','飞舟港口','外务','',2,5,[90,28,12],[4,3],[4,['forge','mission']],{ trade:0.08, supplies:2, attack:0.03 },['evt_airship_storm'],{ desc:'降低跨域远征补给消耗，并开辟远海商路。' }),
  building('beast','灵兽园','培养','',2,5,[56,16,0],[2,2],[2,['field']],{ defense:4, intel:0.04 },['evt_beast_escape'],{ desc:'饲养灵兽，提升侦查与守山；御兽宗可发挥完整威力。' }),
  building('medical','药王殿','民生','',2,5,[58,16,4],[2,2],[2,['alchemy']],{ population:4, loyalty:2 },['evt_plague'],{ desc:'降低战争伤亡与疫病损失，按月恢复弟子健康。' }),
  building('kitchen','膳堂','民生','',1,5,[28,8,0],[1,1],[0,[]],{ population:6, supplies:2, loyalty:1 },['evt_food_scandal'],{ desc:'以较低成本供养大量弟子，缺粮时最先受到影响。' }),
  building('arena','演武场','培养','',2,5,[46,14,0],[2,1],[1,['main_hall']],{ contribution:2, growth:0.04, prestige:1 },['evt_arena_duel'],{ desc:'举办大比与演武，提升实战能力并发现可培养的普通弟子。' }),
  building('diplomacy_hall','万邦馆','外务','',2,5,[66,18,10],[3,2],[2,['main_hall']],{ influence:2, trade:0.04 },['evt_envoy_insult'],{ desc:'接待诸宗使节，解锁更高效的外交与联姻。' }),
  building('sword_cliff','试剑崖','专属','sword',2,6,[62,18,10],[2,2],[1,['arena']],{ attack:0.08, growth:0.06 },['evt_sword_cliff'],{ desc:'剑宗专属：问剑试炼，产出剑道核心弟子并强化斩首战。' }),
  building('alchemy_pavilion','丹霞鼎楼','专属','alchemy',2,6,[64,18,10],[3,3],[1,['alchemy']],{ pills:4, alchemy:0.10 },['evt_alchemy_furnace'],{ desc:'丹宗专属：批量炼丹，战争后可救治重伤长老。' }),
  building('blood_altar','血煞祭坛','专属','demon',2,6,[60,20,8],[3,3],[1,['main_hall']],{ attack:0.10, growth:0.05, stability:-1 },['evt_demon_altar'],{ desc:'魔宗专属：以资源换取战力，并可能引发弟子心魔。' }),
  building('bodhi_hall','菩提禅院','专属','buddhist',2,6,[62,16,10],[2,2],[1,['lecture']],{ loyalty:0.10, stability:4 },['evt_bodhi_sermon'],{ desc:'佛门专属：讲经化解派系冲突，提高忠诚并收服迷途者。' }),
  building('beast_plain','万兽原','专属','beast',3,6,[66,18,8],[3,3],[1,['beast']],{ defense:8, intel:0.08, attack:0.04 },['evt_beast_tide'],{ desc:'御兽宗专属：培育兽群，战争中获得侦查与骑战优势。' }),
  building('heaven_forge','天工炉','专属','forge',2,6,[68,20,10],[3,3],[1,['forge']],{ forge:0.12, defense:10 },['evt_heaven_forge'],{ desc:'炼器宗专属：铸造镇宗军械，强化守城与装备供给。' }),
  building('array_eye','周天阵眼','专属','array',2,6,[70,22,12],[4,4],[1,['array']],{ defense:20, formation:0.12 },['evt_array_eye'],{ desc:'阵法宗专属：让护山阵可在战争中主动反制突袭。' }),
  building('trade_port','诸天商港','专属','merchant',3,6,[72,22,10],[4,4],[1,['diplomacy_hall']],{ stones:10, trade:0.14 },['evt_trade_port'],{ desc:'商道宗门专属：扩大贸易额，并用商路影响外交关系。' }),
  building('cloud_cave','云隐洞天','专属','hidden',2,6,[70,20,12],[3,3],[1,['forbidden']],{ growth:0.12, defense:8 },['evt_cloud_cave'],{ desc:'隐世仙门专属：闭关洞天，提高突破率并遮蔽山门。' }),
  building('myriad_dao_terrace','万法台','专属','comprehensive',2,6,[64,18,10],[3,3],[1,['main_hall']],{ growth:0.07, research:3, influence:2 },['evt_myriad_forum'],{ desc:'综合仙宗专属：万法论道，平衡各派并吸引百家客卿。' })
];

const BUILDING_COMBOS = [
  { id:'pill_resonance', name:'丹道共鸣', buildings:['field','alchemy','medical'], bonus:{ alchemy:0.18, pills:0.18, loyalty:2 }, desc:'灵田供药、丹房成丹、药王殿救人，丹药链效率大增。' },
  { id:'earth_fire', name:'地火熔炉', buildings:['mine','vein','forge'], bonus:{ forge:0.18, ore:0.15, defense:4 }, desc:'矿脉与灵脉共养地火，炼器产量与军械品质提升。' },
  { id:'mountain_lock', name:'山门锁界', buildings:['array','teleport','diplomacy_hall'], bonus:{ defense:0.16, intel:0.10 }, desc:'阵眼、传送与万邦馆互为犄角，外敌难进、援军易至。' },
  { id:'dao_chain', name:'传道相生', buildings:['scripture','lecture','stele'], bonus:{ growth:0.16, research:0.16 }, desc:'藏经、传功、悟道碑组成完整传承链，核心突破更快。' },
  { id:'great_market', name:'万商云集', buildings:['mission','auction','trade_port'], bonus:{ trade:0.18, stones:0.14, influence:2 }, desc:'任务堂聚客、拍卖行定价、商港通万界，财富与影响力齐涨。' },
  { id:'iron_order', name:'铁律演武', buildings:['trial','arena','law'], bonus:{ attack:0.10, stability:4, corruption:-2 }, desc:'试炼与演武产出强者，执法堂维持秩序。' },
  { id:'spirit_ward', name:'万灵镇守', buildings:['beast','beast_plain','demon_tower'], bonus:{ defense:0.18, intel:0.12 }, desc:'灵兽巡山、镇魔塔压制邪祟，守山能力显著提升。' },
  { id:'immortal_grace', name:'仙缘不绝', buildings:['ancestor','immortal_pool','forbidden'], bonus:{ growth:0.12, prestige:0.10 }, desc:'祖师余荫与仙池灵液滋养禁地，奇遇与突破概率提高。' },
  { id:'settled_home', name:'安居乐业', buildings:['quarters','kitchen','medical'], bonus:{ population:0.18, loyalty:4, stability:3 }, desc:'居所、膳堂、药王殿形成稳定民生，可承载数千弟子。' },
  { id:'swift_legion', name:'兵贵神速', buildings:['airship','teleport','intel'], bonus:{ attack:0.12, supplies:0.12 }, desc:'情报、飞舟与传送阵联动，远征补给与先手优势提升。' }
];

const GOVERNANCE = [
  { id:'autocracy', name:'独裁统治', desc:'宗主一言而决，执行力最高，但腐败与叛乱风险会随权力集中上升。', modifiers:{ output:0.12, stability:-4, loyalty:-3, corruption:4, rebellion:10, growth:0.02 } },
  { id:'council', name:'长老议事', desc:'重大事务由长老会表决，稳定与合法性高，决策速度略慢。', modifiers:{ output:-0.03, stability:10, loyalty:5, corruption:-2, rebellion:-12, growth:0.03 } },
  { id:'strength', name:'实力为尊', desc:'强者上位、资源向天才倾斜，人才成长快，但普通弟子忠诚偏低。', modifiers:{ output:0.04, stability:-2, loyalty:-7, corruption:1, rebellion:5, growth:0.16 } },
  { id:'merit', name:'贡献制度', desc:'以任务与贡献分配资源，公平透明，产出和人才积极性最均衡。', modifiers:{ output:0.08, stability:5, loyalty:4, corruption:-5, rebellion:-8, growth:0.08 } },
  { id:'benevolence', name:'仁义治理', desc:'轻徭薄赋、护短恤弱，忠诚和外交声誉高，但扩张与战备较慢。', modifiers:{ output:-0.05, stability:8, loyalty:14, corruption:-3, rebellion:-15, growth:0.02, diplomacy:0.10 } }
];

const ULTIMATE_GOALS = [
  { id:'unify_mortal', name:'一统凡界', desc:'令凡界诸宗俯首，建立由你的宗门主导的统一秩序。', metric:'vassals', target:6, extra:{ rank:10, territory:20 }, projectCost:{ stones:80, supplies:20, influence:12 }, reward:{ prestige:500, influence:100, title:'凡界共主' } },
  { id:'immortal_dynasty', name:'建立仙朝', desc:'以宗立朝，让法度与传承覆盖整片界域。', metric:'population', target:5000, extra:{ rank:11, stability:70, main_hall:5 }, projectCost:{ stones:100, supplies:30, influence:15 }, reward:{ prestige:650, influence:140, title:'仙朝道主' } },
  { id:'rule_demon', name:'统御魔道', desc:'以力与契约束诸魔，令魔道不再只是破坏与掠夺。', metric:'demonSubjects', target:4, extra:{ rank:9, influence:160 }, projectCost:{ stones:85, supplies:24, pills:12 }, reward:{ prestige:520, attack:0.12, title:'万魔共主' } },
  { id:'first_holy', name:'成为诸天第一圣地', desc:'让诸天万界公认你的山门为第一圣地。', metric:'prestige', target:800, extra:{ rank:10, coreRealm:10, coreCount:3 }, projectCost:{ stones:110, supplies:32, influence:18 }, reward:{ prestige:800, influence:180, title:'诸天第一圣地' } },
  { id:'myriad_alliance', name:'建立万界联盟', desc:'以盟约而非单纯征服，联合诸天共抗大劫。', metric:'alliances', target:5, extra:{ worlds:3, influence:220 }, projectCost:{ stones:95, supplies:26, influence:20 }, reward:{ prestige:650, influence:220, title:'万界盟主' } },
  { id:'eternal_lineage', name:'创立不朽道统', desc:'让道统跨越飞升与轮回，历代皆有传人续火。', metric:'ascended', target:2, extra:{ rank:11, legacyBuildings:4 }, projectCost:{ stones:120, supplies:35, contribution:30 }, reward:{ prestige:800, influence:160, title:'不朽道统' } },
  { id:'challenge_heaven', name:'挑战天庭', desc:'集结宗门与诸天盟友，叩问上界既定秩序。', metric:'crossWorldWins', target:2, extra:{ rank:12, ascended:3, power:1200 }, projectCost:{ stones:150, supplies:45, influence:25 }, reward:{ prestige:1200, influence:260, title:'叩天者' } },
  { id:'new_order', name:'建立全新的修仙秩序', desc:'终结宗门彼此吞食的旧秩序，建立诸天议会与共同法度。', metric:'councilPassed', target:2, extra:{ rank:12, alliances:6, vassals:6, prestige:1200 }, projectCost:{ stones:180, supplies:50, influence:30 }, reward:{ prestige:1800, influence:320, title:'新秩序开创者' } }
];

const WORLD_TYPES = [
  { id:'sect', name:'宗门', power:420, territory:3, wealth:1.0, growth:1.0, aggression:0.45, building:0.9, talent:0.8, stability:0.0, trait:'开宗立派，重视功法与弟子传承' },
  { id:'empire', name:'皇朝', power:620, territory:7, wealth:1.25, growth:0.8, aggression:0.55, building:0.8, talent:0.7, stability:0.08, trait:'疆域辽阔，擅长征兵与资源调度' },
  { id:'clan', name:'修仙世家', power:360, territory:2, wealth:0.95, growth:0.9, aggression:0.35, building:0.7, talent:1.0, stability:0.05, trait:'血脉传承稳定，天才密度高' },
  { id:'demon_cult', name:'魔教', power:520, territory:3, wealth:0.9, growth:1.15, aggression:0.85, building:0.6, talent:0.85, stability:-0.12, trait:'扩张迅猛，内斗与背叛频繁' },
  { id:'chamber', name:'商会', power:300, territory:2, wealth:1.65, growth:0.85, aggression:0.22, building:1.1, talent:0.55, stability:0.04, trait:'富可敌国，善用契约与雇佣兵' },
  { id:'yao', name:'妖族', power:500, territory:5, wealth:0.7, growth:0.9, aggression:0.58, building:0.55, talent:0.8, stability:-0.02, trait:'血脉强横，领土与兽群规模大' },
  { id:'holy_land', name:'隐世圣地', power:700, territory:2, wealth:1.0, growth:0.7, aggression:0.15, building:1.2, talent:1.15, stability:0.12, trait:'底蕴深厚，极少出手却难以撼动' },
  { id:'loose_alliance', name:'散修联盟', power:340, territory:2, wealth:0.75, growth:1.1, aggression:0.32, building:0.55, talent:0.9, stability:-0.05, trait:'聚散无常，人数与变数极多' }
];

const FACTION_NAMES = {
  sect:['青冥剑宗','太华道宗','赤霄门','玄霜阁','流云宗','万木谷','金乌宗','沧澜派','天音寺','九霄宫','归元宗','星河剑门'],
  empire:['大炎皇朝','北苍王朝','云汉帝朝','玄魏皇朝','南离帝国','赤明皇朝','天朔王朝','青阳帝朝','大景皇朝','东陵帝国','北冥皇朝','太乾王朝'],
  clan:['云梦苏家','陇西李家','清河崔氏','陈郡谢氏','琅琊王氏','北地萧氏','南疆姜家','东海敖氏','西陵卫家','太原温氏','上谷白家','庐江周氏'],
  demon_cult:['血煞魔宗','合欢魔教','白骨圣教','幽冥殿','万毒教','黑莲魔宗','九幽门','赤月魔教','噬魂谷','玄阴教','血河宗','无面魔宫'],
  chamber:['万宝商会','四海商盟','金玉楼','星槎商号','通玄阁','百川商会','九鼎商行','天机阁','云帆商会','聚宝楼','万象商盟','长河商号'],
  yao:['青丘狐族','万妖岭','赤鳞龙宫','白泽古族','黑风狼庭','羽民国','玄龟岛','金翅鹏族','百目妖庭','古藤灵族','雷泽蛟族','南荒兽盟'],
  holy_land:['太初圣地','瑶池圣地','须弥山','玄黄观','无始道宫','紫霄圣地','天外天','蓬莱仙岛','昆仑墟','不周山门','归墟书院','太虚圣境'],
  loose_alliance:['南域散修盟','四海游侠盟','万岛散盟','北荒行者会','天南散修会','星野游盟','九城散修盟','沧海客盟','古路行者会','边荒散修盟','白鹿游盟','长风散盟']
};

const WORLD_FACTIONS = [];
Object.keys(FACTION_NAMES).forEach((typeId, typeIndex) => {
  const profile = WORLD_TYPES.find(row => row.id === typeId);
  const names = FACTION_NAMES[typeId];
  names.forEach((name, index) => {
    const seq = typeIndex * names.length + index + 1;
    const id = 'f' + String(seq).padStart(3, '0');
    const worlds = ['qingming','yaogu','xingxu','huangquan','taichu','wugou','jiashi','mofa','honghuang','wudao','shikong','haiyang','xuwang'];
    const route = ROUTES[(seq * 3 + typeIndex) % ROUTES.length].id;
    const variance = ((seq * 37 + typeIndex * 53) % 71) / 100;
    const power = Math.round(profile.power * (0.72 + variance) + index * 14);
    const territory = Math.max(1, Math.round(profile.territory * (0.75 + ((seq * 19) % 45) / 100)));
    const wealth = Math.round(180 * profile.wealth * (0.7 + ((seq * 23) % 65) / 100));
    const stability = Math.round(clamp(58 + profile.stability * 100 + ((seq * 11) % 17) - 8, 20, 90));
    WORLD_FACTIONS.push({
      id, name, type:typeId, typeName:profile.name, worldId:worlds[(seq + typeIndex) % worlds.length],
      route, power, territory, wealth, population:Math.round(power * (1.1 + (seq % 5) * 0.18)),
      talent:Math.round(30 + profile.talent * 35 + ((seq * 17) % 23)),
      stability, ambition:Math.round(35 + profile.aggression * 55 + ((seq * 13) % 15)),
      buildingLevel:Math.round(1 + profile.building * 3 + ((seq * 7) % 3)),
      aggression:profile.aggression, growth:profile.growth, building:profile.building, wealthFactor:profile.wealth,
      trait:profile.trait, alive:true, foundedAt:0, lastAct:0, overlordId:'', vassalIds:[], allies:[], enemies:[],
      relations:{}, warsWon:0, warsLost:0, splitFrom:'', successorId:'', fallenAt:0
    });
  });
});

function future(after, title, text, effects, flag){
  return { after, title, text, effects:effects || {}, flag:flag || '' };
}
function opt(id, label, text, effects, delayed, flag){
  return { id, label, text, effects:effects || {}, future:delayed || [], flag:flag || '' };
}
function ev(id, title, category, text, options, extra){
  return Object.assign({ id, title, category, text, weight:10, minRank:0, route:'', options }, extra || {});
}

const SECT_EVENTS = [
  ev('evt_elder_corruption','长老贪污','政治','账房连续三月对不上数，执法长老却坚持封存账册。有人看见二长老的亲信半夜抬走宗门灵石。',[
    opt('audit','彻查到底','你封账、搜魂、当众核验。二长老一系被拔起，短期人心震荡，但宗门从此知道账本不是摆设。',{ corruption:-18, stability:-6, legitimacy:4, stones:35, loyalty:-2 },[future(8,'贪腐余党反扑','被革职的执事暗中串联，试图在宗门大会发难。',{ stability:-6, rebellionRisk:10, influence:-4 },'corruption_backlash')],'strict_audit'),
    opt('trade','压下查账','你收下二长老的孝敬，令其补齐明账。风波暂平，却让更多人相信权力可以标价。',{ stones:25, corruption:8, stability:2, legitimacy:-3 },[future(12,'效仿者出现','几位管事开始照葫芦画瓢，宗门库房出现第二本暗账。',{ corruption:10, stones:-20 },'corruption_spread')]),
    opt('reform','改账分权','你不急着抓人，改设三账互核与轮值库管，把贪腐空间从制度上切掉。',{ corruption:-10, stability:2, influence:3, supplies:-6 },[future(10,'新制见效','三账互核第一次挡下一笔假账，门中开始习惯按章办事。',{ corruption:-5, legitimacy:5 },'accounting_reform')])
  ]),
  ev('evt_disciple_wronged','弟子蒙冤','内门','一名外门弟子被指偷学禁术，证据只有半枚玉简。他跪在执法堂外，始终不肯认罪。',[
    opt('retrial','公开复审','你让传功长老与执法堂对质，查出玉简被人调包。冤案平反，也得罪了急于结案的一系。',{ loyalty:8, stability:3, legitimacy:4, prestige:2 },[future(6,'被揭穿者结党','丢脸的执事转而投靠守旧派，暗中阻挠你的新令。',{ stability:-3, factionInfluence:6 },'wronged_retrial')]),
    opt('exile','逐出山门','你不愿为一介外门弟子耗费时间，命人将其逐出。真相后来浮出水面，门中议论久久不散。',{ stability:1, loyalty:-6, prestige:-2 },[future(9,'真相回山','被逐弟子带着真正的窃经者回到山门，要求一个说法。',{ prestige:-4, legitimacy:-5, loyalty:-3 },'wronged_exile')]),
    opt('compensate','先补偿再查','你给弟子治伤并暂缓处罚，责令执法堂限期查清。处置不完美，却让底层看见宗主愿意听人说话。',{ loyalty:4, stability:1, stones:-10 },[future(5,'迟来的清白','查案结果公布，宗门补发清白文书。',{ legitimacy:3, loyalty:2 },'wronged_compensation')])
  ]),
  ev('evt_scripture_theft','功法失窃','传承','藏经阁第三层少了一页镇宗功法，守阁弟子只记得半夜有一阵异香。外门开始传言，窃贼就在长老之中。',[
    opt('seal','封山搜阁','你封锁山门逐人查验，找回残页却耽误了外务与商队。',{ contribution:6, stability:-3, supplies:-8, research:2 },[future(7,'窃贼报复','真正窃贼趁乱毁掉另一册孤本，留下挑衅印记。',{ research:-4, prestige:-3 },'scripture_seal')]),
    opt('bait','设饵钓贼','你放出假残页，引窃贼再次出手。若成，可顺藤摸瓜；若败，宗门颜面尽失。',{ research:2, influence:2 },[future(4,'钓贼收网','假残页上留有追踪印记，窃贼身份浮出水面。',{ contribution:8, loyalty:3, stability:2 },'scripture_bait')]),
    opt('copy','公开抄录','你干脆将残页公开给内门抄录，让偷一页再无意义，同时加强藏经阁禁制。',{ prestige:3, research:3, loyalty:2, supplies:-5 },[future(8,'百家争鸣','公开抄录引来几位散修投奔，宗门多了新功法思路。',{ growth:0.04, influence:4, candidate:1 },'scripture_open')])
  ]),
  ev('evt_ancestor_awake','祖师苏醒','传承','祖师祠堂的魂灯无风自燃，一道苍老声音从牌位后传出：“谁把山门经营成了这副样子？”',[
    opt('listen','恭听训诫','祖师残念指出宗门根基的漏洞，并留下半篇失传口诀。',{ prestige:8, research:4, loyalty:3, legitimacy:4 },[future(10,'祖师余荫','祠堂香火更盛，低阶弟子突破时更少走火入魔。',{ growth:0.05, stability:3 },'ancestor_blessing')]),
    opt('ask','请祖师出手','你请祖师残念为宗门挡下一次劫难，但残念也因此提前消散。',{ defense:12, stability:6, prestige:5 },[future(12,'祠堂沉寂','祖师气息彻底散去，祠堂只剩一盏长明灯。',{ defense:-6, legitimacy:-2 },'ancestor_spent')]),
    opt('hide','封锁消息','你担心长老借祖师之名夺权，命人封住祠堂。消息还是走漏，门中开始怀疑你的正统性。',{ stability:-3, legitimacy:-5, influence:1 },[future(7,'正统之争','有人声称得到祖师托梦，要求重开长老会。',{ stability:-5, rebellionRisk:8 },'ancestor_dispute')])
  ]),
  ev('evt_traitor_lurking','叛徒潜伏','政治','情报阁截到一封没有落款的密信，收信地址指向敌宗。信上提到的宗门布防，只有内门以上知道。',[
    opt('spy','反向喂假情报','你不急着抓人，把假布防交给几名可疑者。半月后，敌宗果然按假情报调动。',{ influence:5, intel:0.08, stability:1 },[future(5,'假情报奏效','敌宗在错误山口扑空，宗门趁机拿下边境一处矿点。',{ stones:25, territory:1, prestige:3 },'traitor_fake')]),
    opt('purge','宁错杀不放过','你按名册清洗可疑者，叛徒确实落网，但几位无辜弟子也被迫离山。',{ corruption:-4, stability:-5, loyalty:-8, intel:0.04 },[future(8,'无辜者旧怨','被逐弟子在外成立小派，公开与山门划清界限。',{ prestige:-4, influence:-3 },'traitor_purge')]),
    opt('open','当众摊牌','你把密信放到宗门大会桌上，让所有人互相审视。有人主动认罪，也有人从此不敢再进议事殿。',{ legitimacy:3, stability:-2, loyalty:2 },[future(6,'议事殿冷场','长老们发言变得谨慎，宗门决策更慢，却少了暗箱操作。',{ stability:2, corruption:-4, output:-0.03 },'traitor_open')])
  ]),
  ev('evt_saint_attacked','圣子遇袭','弟子','圣子在山门外遭蒙面人伏击，护道长老重伤。刺客身上带着一枚不属于本宗的令牌。',[
    opt('hunt','全宗追杀','你下令封路搜山，凶手被逼入禁地，最终只带回半具尸体与一枚暗令。',{ loyalty:5, prestige:4, supplies:-10 },[future(7,'幕后黑手','暗令指向一个表面友好的邻宗，门中主战派要求立刻报复。',{ influence:3, rebellionRisk:2 },'saint_hunt')]),
    opt('protect','雪藏圣子','你把圣子转入隐世洞天，对外宣称其闭关。宗门暂时安稳，圣子却对不能堂堂正正出战耿耿于怀。',{ stability:3, loyalty:2, growth:0.03 },[future(9,'圣子出关','圣子在洞天中破境，要求亲自带队讨回公道。',{ prestige:5, attack:0.04 },'saint_return')]),
    opt('bargain','借机谈判','你拿刺客令牌与邻宗交涉，换来一笔赔偿和一份互不侵犯契。',{ stones:35, influence:4, prestige:-2 },[future(8,'盟约裂缝','邻宗在边境增兵，互不侵犯契开始变得脆弱。',{ stability:-2, relation:-8 },'saint_bargain')])
  ]),
  ev('evt_council_open','宗门大会','政治','又到宗门大会。各峰长老带着自己的账本、弟子名册与不满，准备在议事殿上争一个高低。',[
    opt('reform','议新制','你借大会推动新政，将资源与任务挂钩。支持者欢呼，旧派脸色铁青。',{ legitimacy:4, stability:-3, corruption:-5, output:0.05 },[future(8,'旧派反扑','旧派在长老会提出不信任案，要求恢复旧例。',{ stability:-4, rebellionRisk:6 },'council_reform')]),
    opt('unity','调和各峰','你暂不碰旧制，只把各峰最急的诉求排入日程。山门气氛缓和，但真正的难题仍在。',{ stability:6, loyalty:3, output:-0.02 },[future(10,'难题积压','被搁置的灵脉分配问题再次爆发，且比上次更大。',{ stability:-5, corruption:4 },'council_unity')]),
    opt('power','立威散会','你当场撤掉两名反对最激烈的长老，宣布大会结束。无人再敢争辩，也无人再敢说真话。',{ stability:2, legitimacy:-3, corruption:5, loyalty:-4 },[future(7,'沉默的反对','几名长老暗中串联，准备在关键时刻让你无人可用。',{ rebellionRisk:10, influence:-4 },'council_power')])
  ]),
  ev('evt_vein_dry','灵脉枯竭','灾变','山门灵脉一夜之间淡了三分，灵田减产、丹炉熄火。阵法师说，这不是自然衰减。',[
    opt('repair','投入重金续脉','你调集灵石与阵材，请阵法长老强行续脉。灵脉稳住，库房却空了一截。',{ stones:-45, supplies:-12, veinQuality:1, stability:2 },[future(12,'灵脉回春','续脉阵开始反哺灵气，灵田与修炼速度回升。',{ veinQuality:1, growth:0.04 },'vein_repaired')]),
    opt('ration','限量供灵','你关闭外门灵田，把灵脉优先供给核心弟子与丹房。核心保住，底层怨声渐起。',{ loyalty:-6, stability:-2, pills:2, research:2 },[future(8,'外门请愿','外门弟子联名请求恢复灵田供灵，否则将集体离山。',{ loyalty:-4, population:-40 },'vein_ration')]),
    opt('find','寻找新脉','你派弟子与客卿四处勘探，发现一条地底支脉。支脉不稳，却足以解燃眉之急。',{ supplies:-8, influence:2 },[future(5,'支脉现世','地底支脉被接引上山，灵脉品质回升。',{ veinQuality:1, stones:15 },'vein_found')])
  ]),
  ev('evt_genius_contest','天才争夺','外交','两名天骄同时出现在山门：一个来自破落世家，一个被大宗追捕。两人只肯拜入能护住自己的宗门。',[
    opt('both','两个都收','你同时收下两人，并对外宣布宗门护短。大宗震怒，山门却赢得年轻散修的拥戴。',{ stones:-30, influence:5, candidate:2, loyalty:3 },[future(8,'大宗施压','被拒的大宗联合几家势力，要求你交出其中一人。',{ relation:-12, stability:-2 },'genius_both')]),
    opt('one','只收一人','你选择潜力更高的那个，把另一个礼送出境。选择务实，却让另一人记下了被放弃的滋味。',{ candidate:1, prestige:2, influence:1 },[future(9,'被弃者成名','被送走的少年在外成名，带着新势力回来谈条件。',{ influence:3, relation:-4 },'genius_one')]),
    opt('test','设局试心','你让两人参加同一场宗门试炼，以表现决定去留。最终一人留下，另一人成为客卿。',{ contribution:6, stability:2, candidate:1, influence:2 },[future(6,'客卿转投','留下的客卿在宗门危难时带来一支外援。',{ defense:8, allianceOffer:1 },'genius_test')])
  ]),
  ev('evt_foreign_invasion','外敌入侵','战争','邻宗联军越过界碑，声称要“清剿邪修”。先锋已到山门外三十里，战书措辞客气，刀却磨得雪亮。',[
    opt('fight','正面迎战','你点齐弟子与护山阵，准备在阵前让对方知道山门不是软柿子。',{ stability:2, supplies:-12, attack:0.04 },[future(4,'阵前决战','双方先锋在断碑谷相遇，胜负将决定接下来数年的边界。',{ warOpportunity:1, prestige:3 },'invasion_fight')]),
    opt('talk','请盟约调停','你向交好的势力求援，以商路与灵石换取调停。联军暂时退去，欠下的人情却要还。',{ stones:-35, influence:-3, stability:4 },[future(8,'调停代价','调停者要求宗门开放一处矿场作为回报。',{ stones:-20, influence:2 },'invasion_talk')]),
    opt('trap','诱敌入阵','你故意放开山门，把联军先锋引入护山阵。若阵法运转无误，这一战足以立威。',{ defense:6, supplies:-8 },[future(3,'阵中伏兵','联军先锋陷入阵中，宗门以少胜多。',{ prestige:6, territory:1, attack:0.03 },'invasion_trap')])
  ]),
  ev('evt_master_missing','宗主失踪','政治','宗主外出论道后音讯全无，魂灯忽明忽暗。长老会连夜封锁消息，各派系已经开始争夺主持大局的名分。',[
    opt('regent','立摄政','你推举一位德高望重的长老摄政，自己继续追查宗主下落。宗门暂时稳住，权力却出现裂缝。',{ stability:5, legitimacy:2, influence:-2 },[future(8,'摄政坐大','摄政长老逐渐掌握实权，开始安插自己的人。',{ corruption:5, factionInfluence:8 },'master_regent')]),
    opt('search','亲自寻主','你带精锐沿宗主最后出现的商路追查，发现一处被抹去的传送坐标。',{ supplies:-12, influence:3, intel:0.06 },[future(5,'宗主归来','宗主被找到，带回一份关于敌宗密谋的证据。',{ prestige:5, stability:4, intel:0.04 },'master_found')]),
    opt('secret','秘不发丧','你压下所有消息，以宗主名义继续发令。短期无人敢动，长期却让继任问题更加尖锐。',{ stability:3, legitimacy:-2, corruption:3 },[future(10,'名分反噬','几位长老拿出宗主手令，质疑你矫诏专权。',{ stability:-6, rebellionRisk:10 },'master_secret')])
  ]),
  ev('evt_rebellion_open','宗门分裂','叛乱','执法堂外聚集了数百名弟子，几名长老公开要求重选宗主。有人喊改革，有人只想趁乱分家。',[
    opt('suppress','铁血压下','你调护山弟子封锁山门，先拿下带头者。叛乱平息得很快，血迹却留在石阶上。',{ stability:-4, loyalty:-8, rebellionRisk:-25, legitimacy:-2 },[future(9,'暗流未息','被压下的派系转入地下，等待下一次机会。',{ rebellionRisk:8, corruption:4 },'rebellion_suppressed')]),
    opt('negotiate','开议事会','你让各派推代表进殿，公开谈资源、继承与长老席位。过程吵闹，却把刀放回了鞘里。',{ stability:5, legitimacy:4, loyalty:4, influence:-3, rebellionRisk:-18 },[future(7,'分权协议','新议事规则落地，长老会获得更大话语权。',{ stability:4, corruption:-2 },'rebellion_negotiated')]),
    opt('split','允许分家','你允许不愿留下的弟子与长老另立别院，带走一部分产业。宗门瘦了一圈，却保住了根本。',{ population:0, land:1, loyalty:2, stability:2, rebellionRisk:-20 },[future(8,'别院来使','分出去的别院在外站稳脚跟，派人回来谈互不侵犯。',{ influence:2, relation:4 },'rebellion_split')])
  ]),
  ev('evt_core_betrayal','亲传投敌','弟子','一名亲传弟子带着半卷功法连夜下山，投奔了与你素有旧怨的势力。他留下了拜师帖，也留下了一封道歉信。',[
    opt('pursue','追杀叛徒','你派执法长老追捕，逼他在边境交出功法。人没有带回来，功法却追回大半。',{ supplies:-8, prestige:2, intel:0.03 },[future(7,'叛徒反咬','叛徒在敌宗站稳脚跟，公开讲述宗门旧事。',{ prestige:-3, relation:-6 },'betray_pursue')]),
    opt('reflection','反省师门','你压下追杀令，先查他为何出走。查到最后，发现是某位长老长期克扣他的月俸。',{ loyalty:5, corruption:-6, stability:2 },[future(8,'月俸新规','宗门改革月俸发放，年轻弟子对山门重新有了期待。',{ loyalty:4, corruption:-3 },'betray_reflect')]),
    opt('bounty','悬赏换回','你以资源与功法为筹码，托中间人把他“请”回来。人回来了，心却未必回来。',{ stones:-25, influence:2, loyalty:1 },[future(6,'带刺的归来','叛徒在宗门大会上公开质问旧案，逼你当众表态。',{ legitimacy:2, stability:-2 },'betray_return')])
  ]),
  ev('evt_core_return','危难归来','弟子','山门被围的第三夜，一名早已离山的旧徒带着一队散修叩门。他没有要求宽恕，只说：“我回来还师门一命。”',[
    opt('open','开门迎归','你亲自打开山门，把旧徒迎进议事殿。山门守军士气大振，旧徒也重新领了弟子牌。',{ defense:10, loyalty:6, prestige:3 },[future(10,'旧徒扎根','旧徒在宗门危难后留下，成为护山一脉的骨干。',{ defense:6, loyalty:3, coreCandidate:1 },'return_open')]),
    opt('test','阵前验心','你让他带一队人守最危险的山口，用行动而不是言语证明自己。',{ defense:6, contribution:4 },[future(6,'血战山口','旧徒守住山口，带回敌军旗号与一名俘虏。',{ prestige:4, intel:0.05 },'return_test')]),
    opt('refuse','拒之门外','你不愿在危难时赌人心，命人给他一笔盘缠后关上山门。危机过后，这道门也再没为他开过。',{ stability:1, loyalty:-3 },[future(9,'旧徒远走','旧徒在外自立门户，与山门保持距离。',{ influence:-2, relation:-2 },'return_refuse')])
  ]),
  ev('evt_destiny_child','天命之子','奇遇','一个衣衫褴褛的少年在山门外坐了七天七夜。他没有灵根测试牌，却能让周围的枯草重新抽芽。',[
    opt('accept','收入门下','你亲自为他主持入门礼。少年资质惊人，也很快引来各方注意。',{ candidate:1, prestige:2, influence:2, supplies:-5 },[future(8,'各方来抢','邻宗与商会同时派人来谈这名少年的归属，条件一个比一个高。',{ relation:-4, influence:4 },'destiny_accept')]),
    opt('protect','秘密培养','你把他送入隐世洞天，不记名册、不见外客。宗门少了一个可以炫耀的天才，多了一张底牌。',{ growth:0.03, intel:0.03 },[future(12,'天命出关','少年在洞天中破境，愿意为宗门做一件大事。',{ coreCandidate:1, prestige:5 },'destiny_secret')]),
    opt('observe','先做杂役','你让他从杂役做起，观察心性。少年没有抱怨，反而把藏经阁的残卷整理得井井有条。',{ contribution:8, loyalty:4, research:2 },[future(6,'杂役悟道','少年在整理残卷时悟出一门失传功法。',{ research:5, candidate:1 },'destiny_observe')])
  ]),
  ev('evt_discarded_genius','废柴天才','奇遇','一名被大宗逐出的少年倒在石阶下，身上带着“灵根尽毁”的判词。可你一眼看出，他的经脉只是被强行封住了。',[
    opt('heal','为他解封','你耗费丹药与灵脉为他解封。少年醒来后没有大哭，只把一枚旧弟子牌放在你案前。',{ pills:-3, stones:-15, candidate:1, loyalty:4 },[future(10,'废柴扬名','少年在宗门大比上一鸣惊人，昔日大宗派人来“认领”。',{ prestige:6, relation:-8, candidate:1 },'discard_heal')]),
    opt('train','留在外门','你把他交给外门教习，不特殊照顾，也不让他再被赶走。',{ loyalty:3, contribution:4, candidate:1 },[future(8,'外门第一','少年从外门一步步打进内门，成为底层弟子口中的例子。',{ loyalty:4, growth:0.03 },'discard_train')]),
    opt('use','送入试炼塔','你让他直接进试炼塔，以生死压力逼出潜力。结果难料，但无论成败都能得到答案。',{ supplies:-5, contribution:3 },[future(4,'塔中回声','试炼塔传来破境异象，少年带着一身伤爬了出来。',{ candidate:1, prestige:3, growth:0.03 },'discard_trial')])
  ]),
  ev('evt_recruit_fair','招募大会','弟子','山门开山门收徒，附近城镇的年轻人挤满了石阶。有人带着灵根玉，有人只带着一双磨破的草鞋。',[
    opt('standard','按标准录取','你坚持宗门收徒标准，不因热闹而放宽。来者少了一些，新弟子的心气却更稳。',{ population:24, contribution:3, supplies:-5 },[future(7,'新徒入门','这一批弟子完成第一轮考核，外门风气明显改善。',{ loyalty:3, growth:0.02 },'recruit_standard')]),
    opt('open','广开山门','你下令凡愿苦修者皆可入门。山门热闹非凡，居所与粮仓立刻吃紧。',{ population:48, supplies:-12, loyalty:2, stability:-2 },[future(6,'居所告急','新弟子与老弟子争抢居所，扩建居所成了迫在眉睫的事。',{ stability:-4, loyalty:-2 },'recruit_open')]),
    opt('talent','只看天赋','你只留下天赋最高的几人，其余全部劝返。精兵路线让资源更集中，也让落选者心生怨气。',{ candidate:2, population:6, influence:-1 },[future(8,'落选者聚众','落选者在山下成立小团体，专门与宗门商队作对。',{ stones:-12, influence:-2 },'recruit_talent')])
  ]),
  ev('evt_inner_assessment','内门考核','弟子','内门考核将决定谁能进入藏经阁二层。几名有背景的弟子提前拿到了考题，普通弟子在廊下低声议论。',[
    opt('fair','重出考题','你连夜换题，并让执法堂全程监考。成绩出来后，真正有本事的人站到了前面。',{ loyalty:5, contribution:4, stability:2 },[future(6,'落选者不服','几位有背景的弟子要求复核，甚至请来长老施压。',{ stability:-2, corruption:2 },'assess_fair')]),
    opt('pardon','既往不咎','你承认旧考题，但加设一轮实战复试。会做题的人未必会打，会打的人也未必会写。',{ growth:0.03, contribution:3, influence:2 },[future(8,'实战派崛起','实战复试中杀出的几名弟子，后来成了任务堂骨干。',{ loyalty:3, attack:0.03 },'assess_pardon')]),
    opt('quiet','睁一只眼闭一只眼','你不想得罪长老，让考核照旧进行。结果出来，门中第一次公开谈论“出身比努力重要”。',{ stability:1, loyalty:-6, corruption:4 },[future(9,'寒门离心','一批普通弟子在外门结社，要求改革考核。',{ rebellionRisk:6, loyalty:-2 },'assess_quiet')])
  ]),
  ev('evt_inheritance_duel','亲传争夺','弟子','两位最有希望成为亲传的弟子在演武场相遇。一个出身名门，一个从杂役一步步爬上来，谁也不肯让位。',[
    opt('duel','公开对决','你允许两人当众一战，胜者得亲传之位，败者也得尊重。',{ contribution:5, prestige:2, stability:1 },[future(5,'亲传落定','胜者接下亲传玉牌，败者主动申请外派历练。',{ coreRole:'真传', loyalty:2 },'inherit_duel')]),
    opt('both','并立双亲传','你打破旧例，设两位亲传分别掌管传功与外务。资源多分了一份，纷争也暂时平息。',{ supplies:-6, influence:3, stability:2 },[future(8,'双亲传争权','两位亲传在长老会上针锋相对，逼你选边。',{ stability:-3, corruption:2 },'inherit_both')]),
    opt('test','以外务定胜负','你给两人各派一件难事：一个查账，一个剿匪。谁能办成，谁就接亲传。',{ contribution:6, intel:0.04, influence:2 },[future(6,'外务见真章','剿匪者带回敌宗暗线，查账者揪出库房漏洞。',{ contribution:6, corruption:-4 },'inherit_test')])
  ]),
  ev('evt_chief_election','首席选举','弟子','首席弟子空缺，内门弟子联名要求公选。几位长老却认为首席应由他们指定，否则“弟子会骑到长老头上”。',[
    opt('elect','一人一票','你顶住长老压力，让内门弟子一人一票选举首席。投票结果出乎许多人意料。',{ legitimacy:4, loyalty:6, stability:-2 },[future(7,'首席履职','新首席在任务堂推行轮值制，底层弟子第一次有了话语权。',{ contribution:4, corruption:-3 },'chief_elect')]),
    opt('appoint','长老指定','你让长老会推举首席，效率很高，弟子却把这次选举看作一场表演。',{ stability:3, loyalty:-4, corruption:2 },[future(8,'弟子请愿','内门弟子递交联名书，要求下届首席必须公选。',{ loyalty:-2, stability:-2 },'chief_appoint')]),
    opt('contest','以任务积分竞选','你把选举改成三个月任务积分赛，谁能让最多弟子受益谁当选。',{ contribution:6, growth:0.03, influence:2 },[future(9,'积分赛落幕','一名不起眼的外门弟子凭任务积分逆袭当选。',{ loyalty:4, prestige:3 },'chief_contest')])
  ]),
  ev('evt_saint_selection','圣子圣女','弟子','宗门需要一位对外代表年轻一代的圣子或圣女。有人推荐天赋最高的，有人推荐最会说话的。',[
    opt('power','立最强者为圣','你选天赋与战力最高者，让他以实力堵住所有质疑。',{ prestige:4, attack:0.03, growth:0.02 },[future(8,'圣子立威','圣子在外挑战成名强者，连胜三场，宗门声望大涨。',{ prestige:6, influence:4 },'saint_power')]),
    opt('heart','立最得人心者','你选忠诚与口碑最好的弟子。他没有惊艳天赋，却让门中上下都愿意听他说话。',{ loyalty:6, stability:4, influence:2 },[future(10,'圣子巡山','圣子走遍各峰，把底层诉求带回议事殿。',{ loyalty:4, corruption:-3 },'saint_heart')]),
    opt('dual','设圣子圣女','你同时设立圣子与圣女，各掌内外事务。宗门气象一新，也多了两条竞争线。',{ influence:4, prestige:3, supplies:-5 },[future(7,'双圣之争','圣子与圣女在外务上意见相左，门中开始押注。',{ stability:-2, contribution:3 },'saint_dual')])
  ]),
  ev('evt_elder_vacancy','长老空缺','政治','一位长老寿元将尽，留下空席。三名候补各有拥趸：一个能打，一个会算账，一个最得底层弟子爱戴。',[
    opt('strong','选能打者','你让最能打的人接任护山长老。山门安全更有保障，议事殿却少了一个会算账的人。',{ defense:8, attack:0.03, stability:1 },[future(8,'防务见功','新长老重整巡山，拦下一支潜入山门的探子。',{ intel:0.05, defense:4 },'elder_strong')]),
    opt('merit','选会算账者','你让最会算账的人掌管财政。库房很快充盈，军中却有人嫌他克扣军需。',{ stones:30, corruption:-4, attack:-0.02 },[future(7,'军需不满','护山弟子抱怨军械老旧，要求增加防务开支。',{ supplies:-6, stability:-2 },'elder_merit')]),
    opt('heart','选得人心者','你让最受弟子爱戴的人进入长老会。底层士气高涨，老派却觉得他不懂规矩。',{ loyalty:6, stability:2, legitimacy:2 },[future(8,'新长老立规','新长老在长老会提出弟子申诉制度，引发激烈争论。',{ loyalty:4, corruption:-2, stability:-1 },'elder_heart')])
  ]),
  ev('evt_faction_feud','派系火并','政治','传功派与外务派在膳堂大打出手，起因只是一句“你们只会花钱”。两派弟子越聚越多，眼看要动法器。',[
    opt('mediate','各打五十大板','你把两派首领叫到议事殿，罚俸、赔礼、当众握手。事情压下去了，账却各自记着。',{ stability:3, loyalty:1, stones:8 },[future(7,'旧怨再起','两派在任务分配上再次争执，这次连长老也卷入。',{ stability:-3, corruption:2 },'feud_mediate')]),
    opt('split','划清职责','你重新划定两派职责：传功派管教学，外务派管商路，互不越界。',{ stability:5, output:0.04, influence:2 },[future(9,'职责见效','两派各守一摊，宗门效率明显提高。',{ output:0.04, contribution:4 },'feud_split')]),
    opt('punish','重罚挑头者','你当众重罚挑头者，甚至逐出一人。无人再敢公开斗殴，暗地里的结党却更深。',{ stability:2, loyalty:-4, corruption:3 },[future(8,'暗党成形','被逐者在外串联，宗门外务连续出错。',{ influence:-3, intel:-0.03 },'feud_punish')])
  ]),
  ev('evt_corruption_ring','贪腐窝案','政治','任务堂、库房与执法堂同时被查出假账，涉案者从管事一直连到一位长老。更麻烦的是，他们彼此并不知情。',[
    opt('break','分案击破','你不搞一锅端，而是把三案拆开，先策反最弱的一环。证据链很快闭合。',{ corruption:-16, contribution:6, stability:1 },[future(8,'退赃入库','追回的灵石与物资重新入库，宗门财政缓了一口气。',{ stones:40, supplies:12 },'ring_break')]),
    opt('amnesty','限时退赃','你放出话：三日之内退赃者不究。库房收回大半，却有真正的主犯趁机脱身。',{ stones:28, corruption:-6, legitimacy:-2 },[future(9,'主犯外逃','脱身的主犯带走一份宗门布防图，投奔了敌宗。',{ intel:-0.04, relation:-5 },'ring_amnesty')]),
    opt('public','公审立威','你把案子摆到山门广场公审，弟子围观、长老旁听。公正与否，所有人都看在眼里。',{ legitimacy:5, corruption:-10, stability:-2, prestige:2 },[future(7,'公审余波','被牵连的家族派人说情，也有人在暗中记恨。',{ influence:-2, rebellionRisk:4 },'ring_public')])
  ]),
  ev('evt_coup_plot','政变密谋','政治','情报阁截到一份名单：几名长老、一位峰主与外部势力约定，在下一次宗门大典上逼你退位。',[
    opt('arrest','先发制人','你在大典前夜拿下名单上的人。政变没有发生，山门却从此多了一层猜疑。',{ stability:-3, loyalty:-3, rebellionRisk:-20, legitimacy:2 },[future(10,'清洗后遗症','一批中坚长老空缺，宗门日常运转明显变慢。',{ output:-0.04, stability:-2 },'coup_arrest')]),
    opt('counter','将计就计','你假装不知，在大典上布下反制。主谋当众暴露，你借机收拢人心。',{ legitimacy:5, influence:4, stability:3 },[future(8,'主谋余党','漏网者逃往邻宗，带走了部分宗门情报。',{ intel:-0.03, relation:-6 },'coup_counter')]),
    opt('reconcile','私下摊牌','你单独约见主谋，把名单放在桌上，却给他一个体面退出的机会。',{ stability:5, corruption:2, influence:2 },[future(9,'退而不休','主谋交出部分权力，却在暗中继续影响旧部。',{ factionInfluence:6, corruption:3 },'coup_reconcile')])
  ]),
  ev('evt_heir_dispute','继承之争','政治','宗主之位继承人选未定，两位最有力的候选人各自拉拢长老。门中开始流传“站队要趁早”。',[
    opt('law','明立继承法','你当众定下继承法：贤能、功勋、血裔与长老推举各有权重。规则未必完美，却让争夺有了边界。',{ stability:5, legitimacy:4, loyalty:2 },[future(9,'继承法落地','第一次按新法推举继承人，过程仍有争执，但无人再提私斗。',{ stability:4, corruption:-2 },'heir_law')]),
    opt('choose','直接指定','你指定其中一人为继承人。另一方表面接受，暗中开始经营自己的班底。',{ stability:2, loyalty:-2, influence:2 },[future(8,'落选者出走','落选者带着一批追随者离开山门，另立别院。',{ population:-30, influence:-2 },'heir_choose')]),
    opt('delay','暂不表态','你说“再看几年”，把问题留给时间。两位候选人更加用力地证明自己，宗门也因此充满火药味。',{ contribution:4, stability:-2 },[future(7,'逼宫','长老会联名要求限期确定继承人，否则将自行推举。',{ stability:-5, rebellionRisk:8 },'heir_delay')])
  ]),
  ev('evt_governance_reform','改制风波','政治','你提出改变宗门治理制度。支持者说这是中兴之举，反对者说祖制不可轻动。议事殿从早吵到晚。',[
    opt('push','强推新制','你以宗主令强行推行新制。反对者被压下去，新制度很快开始运转。',{ stability:-4, output:0.05, corruption:-4 },[future(8,'新制磨合','新制度在磨合中暴露漏洞，需要一次补丁。',{ stability:-2, output:0.03 },'reform_push')]),
    opt('pilot','先在一峰试行','你选一峰试行新制，约定一年后复盘。观望者少了些，反对者也保留了几分体面。',{ stability:3, influence:2, contribution:4 },[future(10,'试行结果','试行峰产出与忠诚双升，其他峰开始主动要求跟进。',{ output:0.04, loyalty:2 },'reform_pilot')]),
    opt('withdraw','收回成命','你见反对声太大，暂时收回改制。宗门恢复平静，支持改革的人却感到失望。',{ stability:5, legitimacy:-2, loyalty:-2 },[future(9,'改革派离心','一批年轻长老开始私下讨论另立门户。',{ rebellionRisk:5, influence:-2 },'reform_withdraw')])
  ]),
  ev('evt_old_guard','元老逼宫','政治','几位开山元老联名求见，话里话外只有一个意思：宗门是大家一起打下来的，不该由你一个人说了算。',[
    opt('respect','尊为太上','你给元老们加尊号、设供奉，却不给实权。面子给足，里子未让。',{ stability:4, loyalty:2, stones:-15 },[future(8,'供奉干政','供奉们在长老会外另设小会，遇事总要插一脚。',{ stability:-3, corruption:2 },'guard_respect')]),
    opt('challenge','公开论功','你把宗门历年功勋摊开，让所有人评理。年轻弟子站到了你这边，元老却觉得受辱。',{ legitimacy:4, loyalty:3, stability:-2 },[future(7,'元老退隐','几位元老称病不出，宗门失去一批经验丰富的老手。',{ research:-3, stability:-2 },'guard_challenge')]),
    opt('share','让出部分权柄','你让元老进入长老会并掌一块实权。权力稳固了，你的命令却不再能出议事殿。',{ stability:6, influence:-3, output:-0.02 },[future(9,'双头议事','长老会与宗主令开始互相牵制，重要事务常常拖延。',{ output:-0.03, stability:2 },'guard_share')])
  ]),
  ev('evt_merit_dispute','功勋争议','政治','一次大战的功劳簿上，前线弟子与后勤管事各执一词。若处理不好，下一场仗就没人愿意冲在前面。',[
    opt('verify','逐项核验','你让情报阁与执法堂共同核验，按实际贡献重排功勋。过程繁琐，结果服众。',{ contribution:5, loyalty:4, stability:2, supplies:-4 },[future(7,'功勋入档','新功勋制度被写入宗门法度，后来者有了明确预期。',{ loyalty:3, corruption:-3 },'merit_verify')]),
    opt('split','文武分榜','你设战功榜与后勤榜，各奖其功。争议平息，两个榜单却开始互相攀比。',{ contribution:4, stability:2, output:0.03 },[future(8,'榜单之争','两榜弟子为争第一开始抢任务，宗门任务量激增。',{ contribution:5, stability:-1 },'merit_split')]),
    opt('favor','偏向前线','你重赏前线，压下后勤的不满。前线士气大涨，后方却开始消极怠工。',{ attack:0.04, loyalty:2, supplies:-8, output:-0.03 },[future(6,'后勤断档','下一场行动中补给迟到，前线第一次尝到后方怠工的苦。',{ supplies:-10, attack:-0.02 },'merit_favor')])
  ]),
  ev('evt_corvee_revolt','徭役哗变','治理','扩建山门需要大量人手，外门弟子连续劳作了三个月。今夜，一群人放下了锄头。',[
    opt('raise','加钱加粮','你下令补发月俸与口粮，工期延后半月。弟子重新拿起工具，库房却见了底。',{ stones:-25, supplies:-10, loyalty:4, stability:2 },[future(6,'工期延后','山门扩建慢了半拍，却没有人再抱怨。',{ land:1, stability:2 },'corvee_raise')]),
    opt('force','强令复工','你派执法堂驱散人群，工期保住了，怨气也留在了每个人心里。',{ stability:-2, loyalty:-7, rebellionRisk:8, land:1 },[future(8,'消极抵抗','外门弟子开始用最慢的速度干活，工程质量明显下降。',{ condition:-8, loyalty:-3 },'corvee_force')]),
    opt('volunteer','改为志愿轮值','你取消强制劳役，改成自愿报名、以贡献换资源。人手少了，效率却高了。',{ contribution:4, loyalty:3, output:0.02 },[future(7,'轮值见效','轮值弟子主动改良工具，扩建工程反而提前完成。',{ land:1, supplies:5 },'corvee_volunteer')])
  ]),
  ev('evt_treasury_theft','宝库失窃','产业','宗门宝库少了三成灵石，库门却没有任何撬痕。看守跪在地上，只说自己昨夜闻到一股甜香。',[
    opt('lock','换锁换人','你换掉全部库管，重设禁制。宝库稳住了，老库管却带着一肚子委屈离开。',{ stones:-10, corruption:-5, stability:1 },[future(7,'旧库管申诉','老库管在外散布宗门刻薄的名声，招来一些非议。',{ prestige:-2, influence:-2 },'treasury_lock')]),
    opt('trace','设局追踪','你不动声色，在灵石上做了暗记。几日后，暗记出现在山下黑市。',{ intel:0.05, influence:2 },[future(4,'黑市追赃','执法堂顺着暗记追回大半赃款，还牵出一条外敌暗线。',{ stones:35, intel:0.04 },'treasury_trace')]),
    opt('rebuild','重建库房','你不急着追赃，先把宝库迁到护山大阵核心，重做账册与钥匙制度。',{ stones:-30, corruption:-8, defense:4 },[future(10,'新库落成','新宝库在敌宗偷袭中纹丝不动，守住了宗门根基。',{ defense:6, prestige:2 },'treasury_rebuild')])
  ]),
  ev('evt_auction_fake','拍卖赝品','外务','宗门拍卖行拍出一件“上古仙器”，买家回去一验，是件做旧法器。买家带着人马堵在了山门口。',[
    opt('refund','双倍赔偿','你当场认赔，并公开处罚鉴宝师。宗门亏了一笔，拍卖行的招牌却保住了。',{ stones:-40, prestige:3, influence:3, corruption:-4 },[future(8,'信誉回流','那名买家后来带来一位大主顾，拍行生意比从前更好。',{ stones:30, influence:4 },'auction_refund')]),
    opt('dispute','据理力争','你拿出拍卖契约，坚持“离柜不认”。买家愤然离去，拍卖行从此多了一条霸王条款的名声。',{ stones:15, prestige:-4, influence:-3 },[future(9,'商路受阻','几家商会联合抵制宗门拍卖行，外务收入下降。',{ trade:-0.05, stones:-15 },'auction_dispute')]),
    opt('investigate','追查造假链','你扣下鉴宝师审问，顺藤摸瓜查出一条专门伪造古宝的暗线。',{ intel:0.05, contribution:5 },[future(6,'造假链落网','造假团伙被端，宗门追回一批赃物并赢得几家商会的感激。',{ stones:25, influence:4 },'auction_investigate')])
  ]),
  ev('evt_spy_exposed','细作落网','外务','情报阁抓到一个混入外门的细作。他嘴很硬，却不知道自己的上线早已把接头暗号写在给他的药包里。',[
    opt('turn','策反细作','你留他一命，让他继续给敌宗送假消息。双面间谍比死人多值钱。',{ intel:0.08, influence:3 },[future(5,'假消息奏效','敌宗按假消息调动，扑向一座空矿。',{ stones:20, territory:1 },'spy_turn')]),
    opt('public','公审细作','你把细作押到山门示众，宣读其罪行。弟子们拍手称快，敌宗却因此换了暗线。',{ prestige:3, loyalty:2, intel:-0.03 },[future(7,'暗线断联','旧暗线被弃，情报阁不得不重新布线。',{ intel:-0.02, supplies:-5 },'spy_public')]),
    opt('bait','放长线','你故意放他逃走，让人一路尾随。敌宗以为捡回一条狗，实际带回了一根钉子。',{ supplies:-4, intel:0.04 },[future(4,'反跟踪','尾随者摸到敌宗一处秘密据点，宗门掌握先手。',{ intel:0.06, influence:3 },'spy_bait')])
  ]),
  ev('evt_envoy_insult','使节受辱','外交','你派出的使节在邻宗宴席上被当众羞辱，对方还扣下了礼单。消息传回，山门上下群情激愤。',[
    opt('firm','强硬交涉','你召回使节、封锁商路，并公开要求对方道歉。对方嘴上强硬，私下却开始找中间人。',{ influence:2, relation:-10, trade:-0.03 },[future(6,'对方服软','邻宗送来赔礼，但两家梁子已经结下。',{ stones:18, relation:6, prestige:2 },'envoy_firm')]),
    opt('patient','暂忍一口气','你把羞辱记在账上，继续维持商路。宗门得了实惠，门中却有人说你软。',{ stones:15, trade:0.02, loyalty:-2, prestige:-2 },[future(8,'旧账翻出','对方误以为你软弱，在边境得寸进尺。',{ relation:-8, territory:-1 },'envoy_patient')]),
    opt('marriage','以联姻化干戈','你提出联姻与互市，把一场羞辱变成一桩交易。对方答应了，但联姻对象未必真心。',{ stones:-20, relation:12, influence:2 },[future(10,'联姻回响','联姻一方在敌宗内部为你说话，关键时刻递来一份情报。',{ intel:0.04, relation:8 },'envoy_marriage')])
  ]),
  ev('evt_alliance_test','盟约考验','外交','盟友被第三家势力围攻，遣使求援。按盟约你该出兵，可宗门东线也正吃紧。',[
    opt('help','发兵救援','你抽调精锐驰援，帮盟友守住山门。东线因此空虚，盟友却把你当成了真朋友。',{ supplies:-14, relation:20, influence:5 },[future(8,'盟约加固','盟友在诸宗会议上公开支持你，两家关系更近一层。',{ influence:6, alliance:1 },'alliance_help')]),
    opt('fund','出钱不出人','你送去灵石与丹药，不派主力。盟友收下东西，嘴上感谢，心里却记了一笔。',{ stones:-25, relation:6, influence:2 },[future(7,'盟约裂缝','盟友在另一场谈判中绕开了你，令你错失一次分利。',{ relation:-8, influence:-3 },'alliance_fund')]),
    opt('refuse','拒绝出兵','你以宗门自身难保为由拒绝。盟约没有立刻破裂，但双方都知道它已经名存实亡。',{ relation:-18, influence:-2, stability:1 },[future(9,'背盟传闻','诸宗开始议论你不守盟约，新的结盟更难谈成。',{ influence:-4, relation:-6 },'alliance_refuse')])
  ]),
  ev('evt_vassal_revolt','附庸反叛','外交','你的附庸在缴纳岁贡时突然扣下三成，还扣留了宗门使者。对方说：“山高路远，宗主的手伸不到这里。”',[
    opt('send','派兵问罪','你派出一支远征队直逼附庸山门。对方没想到你来得这么快，态度立刻软了下来。',{ supplies:-10, stability:2 },[future(4,'附庸认错','附庸补缴岁贡并交出挑头者，但边境仍需驻军。',{ stones:30, relation:5, supplies:-5 },'vassal_send')]),
    opt('cut','断商路','你下令封锁附庸商路，不加兵。几个月后，对方城镇先撑不住了。',{ trade:-0.03, influence:2 },[future(6,'附庸求和','附庸派使者来谈恢复商路，愿意补缴并降低姿态。',{ stones:22, relation:6 },'vassal_cut')]),
    opt('accept','暂减岁贡','你同意暂减岁贡，换取对方继续名义臣服。其他附庸听说后，也开始试探你的底线。',{ stones:-10, relation:6, influence:-2 },[future(8,'效仿者','另一个附庸跟着要求减贡，附庸体系开始松动。',{ stones:-12, influence:-3 },'vassal_accept')])
  ]),
  ev('evt_marriage_proposal','联姻求亲','外交','一家势力遣使求亲，愿以一处灵矿为聘。联姻能换来盟友，也可能把宗门卷入对方的继承纷争。',[
    opt('accept','答应联姻','你选了门中一位身份合适的弟子或长老，定下婚约。灵矿到手，婚约也把两家绑在了一起。',{ stones:35, relation:16, influence:3 },[future(10,'亲家求援','联姻对方陷入内乱，要求你履行亲家义务。',{ supplies:-8, relation:8 },'marriage_accept')]),
    opt('decline','婉拒求亲','你以弟子婚姻不可强求为由婉拒，并送上回礼。对方没有翻脸，但关系止步于此。',{ stones:-8, relation:-3, loyalty:2 },[future(8,'另结新亲','对方转而与你的竞争对手联姻，边境压力上升。',{ relation:-8, defense:-3 },'marriage_decline')]),
    opt('negotiate','改为互市盟约','你把婚约改成互市与互助条款，不绑婚姻，只绑利益。对方考虑后答应。',{ influence:3, trade:0.04, relation:8 },[future(7,'互市繁荣','两家商路打通，宗门灵石收入稳定增长。',{ stones:20, trade:0.03 },'marriage_trade')])
  ]),
  ev('evt_tribute_dispute','贡品争端','外交','又到纳贡之日，几家小势力送来的贡品成色一年不如一年。更让人恼火的是，他们开始在背后议论你贪得无厌。',[
    opt('strict','按约验贡','你派使者逐一验货，不合格者退回重送。贡品质量上去了，小势力也开始寻找新的靠山。',{ stones:22, relation:-6, influence:2 },[future(8,'小势力串联','几家小势力暗中结盟，准备在下次纳贡时集体讨价还价。',{ relation:-8, influence:-2 },'tribute_strict')]),
    opt('reduce','减贡安民','你主动降低岁贡，换取小势力在战时出兵相助。库房少了一笔收入，山门外却多了几支盟军。',{ stones:-15, relation:12, influence:4 },[future(9,'盟军来援','边境冲突中，受惠的小势力主动派来援军。',{ defense:8, relation:6 },'tribute_reduce')]),
    opt('exchange','以工代贡','你允许小势力以修路、采矿、运送物资代替部分贡品。账面收入没变，实际收益更高。',{ supplies:12, stones:8, relation:6, contribution:4 },[future(7,'山道贯通','新修的山道让商队与军队都走得更快。',{ trade:0.04, defense:3 },'tribute_exchange')])
  ]),
  ev('evt_trade_boom','商路暴富','产业','一条新商路突然火了，宗门商队带回的灵石比往常多出数倍。有人开始眼红，也有人担心这是对手设的局。',[
    opt('expand','趁机扩张','你加派商队、扩建仓房，把利润继续滚大。短期暴富，也让宗门成了众矢之的。',{ stones:45, trade:0.08, influence:3 },[future(7,'盗匪盯上','新商路引来大批盗匪，商队损失惨重。',{ stones:-25, supplies:-8 },'trade_expand')]),
    opt('save','囤货稳价','你把利润换成粮食、丹药与矿石，不急着扩张。账面没那么好看，家底却厚了。',{ supplies:20, pills:3, ore:10, stones:20 },[future(8,'灾年稳盘','一场灾荒席卷周边，宗门靠囤货稳住人心。',{ population:30, loyalty:4 },'trade_save')]),
    opt('share','让利结盟','你把部分利润让给沿线小势力，换取商路安全与政治支持。',{ stones:20, influence:6, relation:8 },[future(9,'商路共治','沿线势力组成护商队，商路从此少了许多麻烦。',{ trade:0.06, influence:4 },'trade_share')])
  ]),
  ev('evt_trade_sabotage','商路破坏','产业','三支商队在同一条山道失踪，货物与人都没有回来。现场只找到几枚不属于盗匪的制式箭镞。',[
    opt('guard','派兵护商','你加派护山弟子随行，商路成本上升，安全也上去了。',{ supplies:-8, trade:0.02, stability:1 },[future(6,'护商见效','护商队击退伏击者，商路重新畅通。',{ stones:18, trade:0.03 },'sabotage_guard')]),
    opt('route','改走暗线','你放弃旧道，另辟一条隐蔽路线。绕路费时，却避开了敌人视线。',{ supplies:-5, intel:0.04, trade:0.01 },[future(8,'暗线转正','新商路逐渐成熟，沿线小势力开始靠拢。',{ stones:20, influence:3 },'sabotage_route')]),
    opt('bait','设伏反杀','你让商队故意按原路出发，精锐藏在货箱与山崖之间。',{ supplies:-6 },[future(4,'伏击得手','伏击者反被包围，宗门缴获一批制式军械。',{ ore:10, intel:0.05, prestige:3 },'sabotage_bait')])
  ]),
  ev('evt_border_skirmish','边境摩擦','战争','宗门与邻宗在边境山口发生小规模冲突，双方各有伤亡。谁先退，谁就丢面子；谁先加码，谁就可能点燃大战。',[
    opt('firm','增兵边境','你增派弟子与阵法师进驻山口。邻宗见状也增兵，双方隔着界碑对峙。',{ supplies:-8, defense:4 },[future(5,'边境对峙','对峙升级为一场真正的战争，双方都已没有退路。',{ warOpportunity:1, relation:-12 },'skirmish_firm')]),
    opt('talk','派人谈判','你派使节划清巡逻边界，约定互不越界。争议暂缓，山口却仍没有真正安宁。',{ influence:2, relation:5, stability:1 },[future(9,'旧界再争','邻宗换了一位强硬的新主事，旧协议被重新拿出来挑刺。',{ relation:-6 },'skirmish_talk')]),
    opt('ambush','夜间夺点','你派精锐趁夜拿下山口制高点。邻宗丢了面子，也丢了地利。',{ supplies:-6, territory:1, prestige:2 },[future(7,'邻宗报复','邻宗联合附近势力，准备夺回山口。',{ relation:-14, defense:-3 },'skirmish_ambush')])
  ]),
  ev('evt_resource_war','资源争夺','战争','一条新发现的灵矿脉横跨两家边界。矿脉太肥，谁都不肯让；矿脉太深，谁单独挖都要伤筋动骨。',[
    opt('claim','宣示主权','你抢先立碑驻军，把矿脉划入宗门版图。邻宗不会善罢甘休。',{ territory:1, ore:8, relation:-12 },[future(6,'矿脉冲突','邻宗在矿脉另一端增兵，双方摩擦不断。',{ warOpportunity:1, stability:-2 },'resource_claim')]),
    opt('share','合作开采','你提出共同开采、按比例分成。少拿一些，却省下一场战争。',{ ore:6, stones:10, relation:8, influence:2 },[future(10,'共矿生变','邻宗内部有人反对合作，要求独占矿脉。',{ relation:-8 },'resource_share')]),
    opt('sell','拍卖开采权','你把开采权拿出来拍卖，让几家势力竞价。宗门不挖矿，只收钱。',{ stones:40, influence:4, ore:-2 },[future(8,'得标者坐大','拍下开采权的商会借矿脉扩张，开始插手边境事务。',{ influence:-2, relation:-4 },'resource_sell')])
  ]),
  ev('evt_holy_land_claim','圣地之争','战争','一处上古圣地开启，入口恰好位于你与另一家大宗都宣称拥有的地界。圣地里传出大道钟声，谁都不愿退。',[
    opt('enter','抢先入圣','你派核心弟子抢先进入圣地，占住一处道台。先手是拿到了，退路也被对方堵住。',{ supplies:-10, prestige:4 },[future(4,'圣地试炼','弟子在圣地中遭遇守护者，胜则得传承，败则损兵折将。',{ research:5, prestige:4 },'holy_enter')]),
    opt('ally','联合探索','你提议两家共同探索，按所得分配。对方表面答应，暗中仍留了一手。',{ influence:3, relation:5, supplies:-6 },[future(7,'分宝生隙','圣地宝物分配不均，两家弟子在出口发生冲突。',{ relation:-8, stability:-1 },'holy_ally')]),
    opt('block','封锁入口','你封住圣地入口，不让任何人进入。圣地暂时归你掌控，大道钟声却在夜里越来越急。',{ territory:1, defense:4, influence:-2 },[future(8,'圣地异动','被封的圣地传来剧烈震动，似乎有东西正在醒来。',{ stability:-3, research:3 },'holy_block')])
  ]),
  ev('evt_demon_tide','魔灾来袭','战争','镇魔塔北面的天空变成暗红色，成群魔物从地脉裂口涌出。附近几个村庄已经燃起大火，求援信一封接一封送来。',[
    opt('defend','出兵镇魔','你点齐弟子与灵兽驰援，在裂口外筑起防线。伤亡不小，但宗门赢得了周边民心。',{ supplies:-16, loyalty:4, prestige:5, influence:4 },[future(8,'魔灾退潮','魔物退去，幸存村庄自发为宗门立碑。',{ population:25, prestige:4, influence:4 },'demon_defend')]),
    opt('seal','封堵裂口','你集中阵法师封堵地脉裂口，不主动追击魔物。裂口暂时封住，周边仍有零散魔物。',{ supplies:-10, defense:6, research:3 },[future(9,'裂口复涌','封堵阵出现裂缝，魔物再次聚集。',{ defense:-3, stability:-2 },'demon_seal')]),
    opt('harvest','猎魔取核','你组织猎魔队专门猎杀高阶魔物，取魔核炼药。收益很高，风险也很高。',{ pills:4, ore:6, attack:0.03, loyalty:-2 },[future(6,'猎魔反噬','一支猎魔队被高阶魔物伏击，伤亡惨重。',{ supplies:-8, stability:-3 },'demon_harvest')])
  ]),
  ev('evt_demon_altar','血祭反噬','特殊','血煞祭坛在夜里自行亮起，祭纹像活物一样爬满石壁。参与过血祭的弟子开始做同一个梦。',[
    opt('seal','封坛净化','你请佛门或阵法师净化祭坛，暂时封住血祭。战力提升停了，门中却少了些诡异。',{ stability:5, loyalty:3, attack:-0.03, corruption:-2 },[future(8,'祭坛沉寂','祭坛不再自行亮起，门中关于血祭的议论渐渐平息。',{ stability:3 },'altar_seal')]),
    opt('use','继续血祭','你决定利用祭坛力量，以资源换取短期战力。弟子们敬畏你，也更加害怕你。',{ attack:0.08, supplies:-10, loyalty:-4, corruption:3 },[future(7,'血祭反噬','几名弟子在修炼中失控，宗门不得不封锁一峰。',{ stability:-5, loyalty:-4, population:-15 },'altar_use')]),
    opt('study','研究祭纹','你让阵法师与丹师共同研究祭坛，把危险力量拆成可控法门。',{ research:4, intel:0.04, supplies:-6 },[future(10,'祭纹成阵','研究团队从祭纹中悟出一套新阵，战力与防御小幅提升。',{ attack:0.03, defense:4 },'altar_study')])
  ]),
  ev('evt_beast_tide','兽潮','战争','山外兽群突然暴动，成群灵兽朝宗门方向迁徙。它们不是在攻击，而是在逃命，但惊慌的兽群同样能踏平山门。',[
    opt('herd','引导兽群','你让御兽弟子与灵兽园合力引导兽群改道，避免正面冲突。',{ supplies:-6, loyalty:2, intel:0.03 },[future(6,'兽群报恩','被引导的兽群在数月后带回一批灵药与矿石。',{ herbs:10, ore:8 },'beast_herd')]),
    opt('tame','趁机契约','你派御兽弟子在兽潮中寻找可契约的幼兽。风险很大，机会也很大。',{ supplies:-10, defense:4 },[future(5,'幼兽认主','几头幼兽成功认主，灵兽园多了新的血脉。',{ defense:6, attack:0.03 },'beast_tame')]),
    opt('kill','猎杀驱散','你下令猎杀冲入山门的兽群，以血肉换取资源。兽潮退了，周边山林却从此记恨宗门。',{ ore:8, supplies:10, influence:-3 },[future(9,'兽群复仇','幸存的兽群在夜里袭击宗门矿场。',{ stones:-15, defense:-3 },'beast_kill')])
  ]),
  ev('evt_plague','瘟疫','民生','外门居所突然爆发怪病，患者高热不退、灵力涣散。药王殿说，这不是普通风寒，像是有人故意投毒。',[
    opt('treat','全力救治','你封住病区，调集丹药与灵草全力救治。丹药消耗很大，人心却稳住了。',{ pills:-4, herbs:-8, loyalty:5, stability:3 },[future(8,'疫后余生','病区解除封锁，幸存弟子对宗门更加归心。',{ loyalty:4, population:12 },'plague_treat')]),
    opt('isolate','封锁病区','你把病区隔离在外，防止扩散。疫情控制住了，被隔离的弟子却觉得自己被抛弃。',{ stability:4, loyalty:-5, population:-18 },[future(7,'隔离怨气','病区幸存者要求宗门给一个说法。',{ loyalty:-3, stability:-2 },'plague_isolate')]),
    opt('trace','追查毒源','你让情报阁与药王殿联手追查毒源，发现是外敌收买的伙夫所为。',{ intel:0.05, contribution:4 },[future(5,'毒源落网','投毒者被擒，宗门顺藤摸瓜端掉一处暗桩。',{ intel:0.04, prestige:2 },'plague_trace')])
  ]),
  ev('evt_famine','粮荒','民生','连续两季歉收，膳堂的粥越来越稀。外门弟子开始偷偷下山挖野菜，内门也出现了囤粮的传言。',[
    opt('buy','高价买粮','你派商队高价从外地买粮，勉强填上缺口。库房空了，人心暂时稳住。',{ stones:-35, supplies:12, loyalty:3 },[future(7,'粮价回落','新粮上市，宗门财政慢慢缓过来。',{ supplies:8, stones:10 },'famine_buy')]),
    opt('ration','定量配给','你下令全宗定量，宗主与长老同吃一锅粥。弟子们嘴上不说，心里记住了。',{ loyalty:5, stability:3, supplies:4 },[future(8,'配给后遗症','长期定量让弟子体质下降，修炼进度变慢。',{ growth:-0.03, population:-8 },'famine_ration')]),
    opt('hunt','开山屯田','你开放禁地边缘与灵田，组织弟子屯田、狩猎，自力更生。',{ supplies:8, population:10, loyalty:2, land:1 },[future(9,'新田成片','新开灵田开始产出，宗门粮食压力减轻。',{ supplies:10, field:0.05 },'famine_hunt')])
  ]),
  ev('evt_field_blight','灵田虫灾','产业','灵田里爬满了一种会吸食灵气的黑虫。老农说，这种虫子只在灵气紊乱时出现，背后可能有人动了灵脉。',[
    opt('burn','焚烧病田','你下令烧掉受污染灵田，保住其余地块。虫子没了，这一季收成也没了。',{ supplies:-8, herbs:-6, stability:1 },[future(6,'新苗破土','烧过的土地反而更肥沃，新一季灵草长势喜人。',{ herbs:8, supplies:4 },'blight_burn')]),
    opt('cure','调配驱虫药','你让丹房与灵田弟子联手配药，保住大半灵田。',{ herbs:3, supplies:-4, research:2 },[future(7,'驱虫成方','驱虫方被记入宗门农书，以后虫灾损失更小。',{ herbs:6, supplies:5 },'blight_cure')]),
    opt('find','查灵脉紊乱','你让阵法师检查灵脉，发现有人在地下埋了扰乱灵气的阵钉。',{ intel:0.04, contribution:4 },[future(5,'阵钉现形','阵钉被拔除，灵脉恢复平稳，宗门顺藤摸瓜查到内鬼。',{ veinQuality:1, corruption:-3 },'blight_find')])
  ]),
  ev('evt_mine_collapse','矿难','产业','矿场深处传来闷响，一段坑道塌了。十几名弟子被困井下，矿脉也出现了裂缝。',[
    opt('rescue','全力救人','你调集护山弟子与阵法师掘开坑道，把人一个个背出来。矿场停了一阵，宗门却没有人被放弃。',{ stones:-15, loyalty:6, stability:2, ore:-4 },[future(8,'矿场复工','矿场重新加固后复工，弟子们干活时更愿意听宗门安排。',{ ore:6, loyalty:2 },'mine_rescue')]),
    opt('seal','封井止损','你封住塌方坑道，保住主矿脉。被困者没能全部救出，这件事成了门中一道疤。',{ ore:4, loyalty:-6, stability:-2 },[future(9,'矿难旧账','遇难弟子家属在宗门大会外请愿，要求追责。',{ stability:-4, legitimacy:-3 },'mine_seal')]),
    opt('survey','重测矿脉','你暂停采矿，请阵法师重新测绘地脉。矿场停工，但避免了更大的塌方。',{ stones:-10, ore:-2, research:3 },[future(7,'新矿道','新矿道绕开裂缝，产量比以前更稳。',{ ore:8, stones:10 },'mine_survey')])
  ]),
  ev('evt_forge_burst','炸炉','产业','炼器阁一声巨响，炉盖飞上屋顶。炼器师满脸乌黑地爬出来，手里却攥着一块从未见过的金属。',[
    opt('reward','重赏炼器师','你重赏闯祸的炼器师，让他继续研究。众人觉得你偏心，炼器师却憋着一股劲。',{ stones:-12, ore:4, forge:0.04 },[future(8,'异金成器','炼器师用异金打造出一件镇宗法器。',{ defense:6, prestige:3 },'forge_reward')]),
    opt('safe','停产检修','你下令停产检修，所有炉子逐一检查。产量暂时下降，事故也少了。',{ ore:-2, supplies:-4, stability:2 },[future(7,'安全新规','炼器阁立下新规，此后炸炉事故明显减少。',{ forge:0.03, condition:5 },'forge_safe')]),
    opt('sell','卖掉异金','你把异金卖给商会，换回一笔灵石。炼器师很失望，商会却记住了宗门的新货。',{ stones:35, influence:2, forge:-0.02 },[future(9,'异金流失','异金在别家被炼成神兵，反过来压了宗门一头。',{ attack:-0.02, prestige:-2 },'forge_sell')])
  ]),
  ev('evt_alchemy_furnace','丹炉异火','产业','丹房主炉突然燃起青色异火，一炉普通丹药竟凝出三枚上品。丹师说，异火认主，也可能会噬主。',[
    opt('keep','留下异火','你把异火留在宗门主炉，派专人看护。丹药品质提升，丹房也多了几分危险。',{ pills:3, alchemy:0.06, condition:-4 },[future(8,'异火稳定','丹师掌握控火之法，丹房产量稳定上升。',{ pills:3, alchemy:0.04 },'furnace_keep')]),
    opt('seal','封存异火','你命人把异火封进寒玉匣，留待日后研究。眼下少了些产量，却避免了失控。',{ research:3, stability:2 },[future(10,'异火再燃','寒玉匣出现裂纹，异火再次蠢蠢欲动。',{ alchemy:0.05, condition:-3 },'furnace_seal')]),
    opt('share','分火给丹师','你把异火分给几位丹师各自培育。丹房热闹起来，竞争也激烈起来。',{ pills:2, alchemy:0.04, contribution:4 },[future(7,'丹师分派','几位丹师因异火归属争执，丹房分成两派。',{ stability:-2, corruption:2 },'furnace_share')])
  ]),
  ev('evt_array_crack','护山大阵裂痕','防御','护山大阵在夜里发出刺耳嗡鸣，阵纹上多了一道细如发丝的裂痕。阵法师说，不修也能撑，但下一次袭击未必。',[
    opt('repair','立刻修补','你调集灵石与阵材连夜修补，裂痕消失，库房少了一笔。',{ stones:-25, supplies:-8, defense:4 },[future(8,'阵法加固','修补处比原来更坚固，山门防御小幅提升。',{ defense:5 },'array_repair')]),
    opt('upgrade','借机升级','你把修补变成升级，重排阵眼、增加杀阵。花钱更多，护山能力也更强。',{ stones:-45, supplies:-12, defense:10, research:3 },[future(10,'新阵运转','新阵在演练中挡下三波强攻，弟子信心大增。',{ defense:6, stability:3 },'array_upgrade')]),
    opt('ignore','暂缓修补','你决定先省下资源。几天后，一名外门弟子在阵纹旁捡到一块不属于宗门的阵盘。',{ supplies:4, intel:0.02 },[future(5,'阵盘追踪','阵盘上残留的气息指向一处敌宗暗桩。',{ intel:0.04, relation:-5 },'array_ignore')])
  ]),
  ev('evt_array_eye','阵眼失衡','特殊','周天阵眼忽然偏向一侧，山门内的灵气像潮水一样往禁地涌。阵法师说，阵眼被某种东西吸引了。',[
    opt('stabilize','稳住阵眼','你让阵法师强行稳住阵眼，暂时切断灵气异动。',{ supplies:-8, defense:4, stability:2 },[future(7,'阵眼复稳','阵眼恢复平衡，禁地方向的异动也停了。',{ defense:4, stability:2 },'eye_stable')]),
    opt('follow','顺灵气探查','你带人顺着灵气流向禁地，发现一处从未记录的洞窟。',{ supplies:-6, research:4 },[future(5,'洞窟奇遇','洞窟中留有一篇上古阵图。',{ research:5, defense:5 },'eye_follow')]),
    opt('shutdown','关闭阵眼','你关闭阵眼，山门暂时失去大阵庇护，但避免了未知风险。',{ defense:-6, stability:1 },[future(8,'重开阵眼','阵眼重新开启，需要更多灵石与阵材。',{ stones:-15, defense:6 },'eye_shutdown')])
  ]),
  ev('evt_teleport_instability','传送阵乱流','外务','传送阵连续两次把人送到错误坐标，第三次干脆吐出一名浑身是血的陌生修士。他说自己来自另一界。',[
    opt('save','救下异界来客','你让药王殿救治来客。他醒来后，带来一份关于上界的只言片语。',{ pills:-2, research:4, influence:3 },[future(9,'异界回礼','来客留下坐标与一枚信物，日后可能成为跨世盟友。',{ worlds:1, influence:5 },'teleport_save')]),
    opt('close','关闭传送阵','你封闭传送阵，逐一检查坐标。外务慢了，安全稳了。',{ supplies:-6, trade:-0.03, stability:2 },[future(8,'重开航线','传送阵修复后，宗门重新打通一条跨域商路。',{ trade:0.05, stones:15 },'teleport_close')]),
    opt('study','研究乱流','你让阵法师研究乱流，试图掌握跨界定点。研究很危险，也可能打开新世界。',{ research:4, supplies:-8 },[future(6,'坐标锁定','研究团队锁定一处稳定坐标，宗门第一次拥有跨界通道。',{ worlds:1, teleport:0.08 },'teleport_study')])
  ]),
  ev('evt_airship_storm','飞舟风暴','外务','飞舟在云海上遭遇百年不遇的雷暴，船体受损，导航失灵。船上载着宗门的重要货物与几名弟子。',[
    opt('turn','返航避险','你命令飞舟返航，货物损失一部分，人保住了。',{ supplies:-8, stones:-12, loyalty:3 },[future(7,'船匠改进','船匠根据损伤改进飞舟结构，之后抗风能力更强。',{ trade:0.03, defense:2 },'airship_turn')]),
    opt('push','强行穿越','你让飞舟顶着雷暴前进。赌赢了，货物准时抵达；赌输了，船毁人亡。',{ supplies:-5 },[future(4,'雷暴之后','飞舟冲出风暴，货物虽损却保住了大半。',{ stones:25, influence:3 },'airship_push')]),
    opt('rescue','就近迫降','你命令飞舟在最近岛屿迫降，派人救援。弟子安全了，货物却耽搁了。',{ supplies:-6, loyalty:4, trade:-0.02 },[future(6,'岛民结缘','岛上散修帮助修船，宗门多了一条海上商路。',{ trade:0.04, influence:3 },'airship_rescue')])
  ]),
  ev('evt_beast_escape','灵兽逃逸','培养','灵兽园有几头灵兽咬断锁链逃入后山。它们带走了灵兽园的气味，也引来了山外的猎妖人。',[
    opt('recall','召回灵兽','你让御兽弟子带着食物与灵兽喜欢的灵草进山召回。',{ herbs:-4, defense:4 },[future(6,'灵兽归园','逃逸灵兽被重新驯服，还带回一窝幼崽。',{ defense:6, beast:0.05 },'beast_recall')]),
    opt('hunt','猎捕逃兽','你派弟子搜山猎捕，防止灵兽伤人。灵兽被抓回，野性也更重了。',{ supplies:-5, ore:3 },[future(8,'野性难驯','被抓回的灵兽频频冲撞围栏，灵兽园需要加固。',{ stones:-10, defense:-2 },'beast_hunt')]),
    opt('open','放归山林','你干脆打开园门，让不愿留下的灵兽回归山林。灵兽园空了，后山却多了一群记情的灵兽。',{ defense:-3, loyalty:2, influence:2 },[future(10,'后山兽群','后山兽群在宗门遇袭时主动示警。',{ defense:8, intel:0.04 },'beast_open')])
  ]),
  ev('evt_trial_break','试炼塔失控','培养','试炼塔第三层的幻阵突然反转，把试炼者困在了自己的心魔里。塔外的人能听见里面有人在喊你的名字。',[
    opt('enter','亲自入塔','你亲自进入幻阵，把被困弟子一个个带出来。你受了些伤，弟子们却记住了宗主的背影。',{ hp:-8, loyalty:8, prestige:3 },[future(9,'心魔试炼','经历心魔的弟子心境更稳，突破率提高。',{ growth:0.05, stability:3 },'trial_enter')]),
    opt('seal','封塔检修','你封住试炼塔，让阵法师检修。试炼暂停，危险也暂时被封住。',{ supplies:-5, defense:2 },[future(8,'重开试炼','试炼塔重新开放，新增了更安全的观照阵。',{ growth:0.04, stability:2 },'trial_seal')]),
    opt('use','借机炼心','你不急着救人，让被困弟子自行破幻。有人破境，也有人崩溃。',{ contribution:4, growth:0.03, loyalty:-3 },[future(7,'破幻者','破幻弟子成为内门骨干，但有人对宗门的冷硬心生隔阂。',{ loyalty:2, stability:-2 },'trial_use')])
  ]),
  ev('evt_forbidden_breach','禁地破封','特殊','禁地最深处的封印裂开一道缝，黑色雾气顺着石阶往上爬。守禁弟子说，雾里有东西在叫他的名字。',[
    opt('seal','重新封印','你调集阵法师与长老重新加固封印，消耗大量资源。',{ stones:-30, supplies:-12, stability:3 },[future(10,'封印稳固','新封印稳住了禁地，里面暂时没了动静。',{ stability:3, research:2 },'forbidden_seal')]),
    opt('explore','带人探禁','你带精锐进入禁地探查，发现里面封着一座上古洞府。',{ supplies:-10, research:4 },[future(6,'洞府传承','探禁队带回一门上古功法和一批灵材。',{ research:6, prestige:4 },'forbidden_explore')]),
    opt('evacuate','撤离禁地','你下令撤离禁地周边弟子，放弃部分设施。人保住了，禁地却彻底失控。',{ population:-10, land:-1, stability:-3 },[future(8,'禁地异变','禁地中传出兽吼，宗门不得不再次组织封堵。',{ supplies:-10, defense:-4 },'forbidden_evacuate')])
  ]),
  ev('evt_pool_vision','仙池幻境','奇遇','仙池水面浮出一座从未见过的城池，池边弟子看久了，竟有人开始说自己是城里的人。',[
    opt('drink','饮下池水','你让核心弟子饮下稀释后的池水。有人看见前世，有人看见未来。',{ pills:2, research:4, growth:0.03 },[future(8,'前世回响','一名弟子在幻境中看见宗门未来的一场大劫。',{ intel:0.05, stability:2 },'pool_drink')]),
    opt('record','记录幻象','你让传功长老把众人看到的画面记录下来，编成图册。',{ research:3, contribution:4 },[future(7,'幻象成书','图册成为宗门重要典籍，后来者从中悟出功法。',{ research:5, prestige:2 },'pool_record')]),
    opt('guard','封锁仙池','你封住仙池，不许弟子靠近。幻象消失了，池水的灵气也淡了一些。',{ stability:3, growth:-0.02 },[future(9,'仙池沉寂','仙池变成一潭普通灵泉，只有少数人知道它曾经的异象。',{ pills:1, research:2 },'pool_guard')])
  ]),
  ev('evt_demon_escape','镇魔塔松动','特殊','镇魔塔底层传来撞击声，封印锁链一根接一根崩断。塔外值守弟子说，里面关着的东西在笑。',[
    opt('reinforce','加固镇魔塔','你调集阵法师与灵石加固封印，暂时压住躁动。',{ stones:-25, supplies:-10, stability:3 },[future(9,'塔下低语','封印稳住了，塔底仍会偶尔传出低语。',{ stability:1, research:2 },'demon_reinforce')]),
    opt('purge','入塔诛魔','你带长老入塔诛杀逃出的魔物，以战止乱。',{ supplies:-8, attack:0.03, prestige:3 },[future(7,'魔核入库','诛魔队带回魔核与一件残破法器。',{ pills:2, research:3 },'demon_purge')]),
    opt('evacuate','撤空塔周','你疏散镇魔塔周边弟子，放弃外层封锁。魔物暂时被困在塔内，宗门却失去了对禁地的控制。',{ stability:-4, defense:-5, land:-1 },[future(8,'魔物破塔','魔物冲出镇魔塔，在宗门后山引发一场混乱。',{ population:-20, stability:-5, supplies:-8 },'demon_evacuate')])
  ]),
  ev('evt_stele_awaken','悟道碑显字','传承','悟道碑在雨后浮出几行古字，字迹不属于任何已知功法。围观的弟子中，有一人当场入定。',[
    opt('copy','拓印研究','你让传功长老拓印古字，组织弟子参悟。',{ research:4, growth:0.03 },[future(8,'古字成篇','古字拼出一篇残缺道经，藏经阁又多了一门传承。',{ research:5, prestige:2 },'stele_copy')]),
    opt('protect','保护入定者','你命人守住入定弟子，不让任何人打扰。三日后，他醒来时已是另一副气象。',{ loyalty:3, growth:0.04 },[future(7,'入定者出关','入定弟子破境成功，成为传功殿新的讲经人。',{ growth:0.04, candidate:1 },'stele_protect')]),
    opt('erase','抹去古字','你觉得古字来路不明，命人将其磨去。石碑恢复平静，门中却有人觉得可惜。',{ stability:2, research:-2 },[future(9,'石碑再显','几年后，古字在另一场雨中重新浮现。',{ research:3, stability:1 },'stele_erase')])
  ]),
  ev('evt_lecture_dispute','传功争执','传承','两位长老在传功殿为“先修心还是先修力”争得面红耳赤，台下弟子也分成两派。',[
    opt('debate','公开论道','你让两位长老各带一队弟子公开论道，以实际成果分高下。',{ contribution:5, growth:0.03, influence:2 },[future(8,'论道结果','两队弟子在试炼中各有胜负，传功殿多了两套教法。',{ growth:0.05, research:2 },'lecture_debate')]),
    opt('merge','合编教材','你命两人合编一本兼顾心性与实战的教材。过程痛苦，成果却更完整。',{ research:4, growth:0.03, supplies:-4 },[future(10,'新教材推行','新教材在内门推广，弟子突破时更少走极端。',{ growth:0.04, stability:2 },'lecture_merge')]),
    opt('choose','支持一方','你公开支持其中一位长老。争论结束了，另一位长老却带着弟子另立讲席。',{ growth:0.03, stability:-2, factionInfluence:4 },[future(7,'讲席分裂','两套教法各成派系，弟子选边站队。',{ stability:-3, loyalty:-2 },'lecture_choose')])
  ]),
  ev('evt_quarters_fire','居所火灾','民生','弟子居所半夜起火，火借风势烧了三排屋子。有人说是油灯倒了，也有人说看见黑影翻墙。',[
    opt('rebuild','重建居所','你调集物资重建居所，先安置受灾弟子。库房紧了，人心稳了。',{ stones:-20, supplies:-8, loyalty:4 },[future(8,'新居落成','新居所更宽敞，还加了防火阵纹。',{ population:24, loyalty:2 },'quarters_rebuild')]),
    opt('investigate','追查纵火','你让情报阁追查火因，发现一名外门弟子与敌宗暗线有接触。',{ intel:0.05, contribution:4 },[future(5,'纵火案破','纵火者被擒，宗门顺藤摸瓜查出一处暗桩。',{ intel:0.04, stability:2 },'quarters_fire')]),
    opt('crowd','临时安置','你把受灾弟子安排进内门空房，先度过难关。内门弟子有些不满，外门弟子却感到温暖。',{ loyalty:3, stability:-2, population:-6 },[future(7,'居所紧张','居所容量更加吃紧，扩建势在必行。',{ stability:-2 },'quarters_crowd')])
  ]),
  ev('evt_food_scandal','膳堂丑闻','民生','膳堂被曝用劣质灵米冒充上品，几名管事从中吃了回扣。弟子们端着碗站在膳堂门口，谁也不肯先吃。',[
    opt('replace','撤换管事','你撤掉全部涉事管事，重新采购灵米。伙食立刻变好，采购成本也上去了。',{ stones:-15, corruption:-6, loyalty:4 },[future(8,'新膳堂','新管事把账目贴在墙上，膳堂再没出过丑闻。',{ loyalty:3, corruption:-3 },'food_replace')]),
    opt('punish','公开罚俸','你当众罚没涉事者半年月俸，并要求他们向弟子道歉。',{ corruption:-4, loyalty:2, stability:2 },[future(7,'旧习难改','被罚管事在采购中做手脚，伙食又悄悄变差。',{ loyalty:-3, corruption:3 },'food_punish')]),
    opt('garden','自建菜园','你干脆在灵田边开出一片菜园，让膳堂自给自足。',{ supplies:6, land:1, loyalty:2 },[future(9,'菜园丰收','菜园丰收，膳堂伙食改善，还省下一笔采购费。',{ supplies:8, stones:8 },'food_garden')])
  ]),
  ev('evt_arena_duel','演武生死斗','培养','演武场两名弟子签下生死状，要为一次旧怨当众决斗。台下弟子越聚越多，有人已经开起了盘口。',[
    opt('allow','允许对决','你允许两人在长老监督下对决，生死各安天命。',{ contribution:4, prestige:2, loyalty:-2 },[future(6,'胜者成名','胜者成为演武场新的标杆，败者一系却记下了仇。',{ attack:0.03, stability:-2 },'arena_allow')]),
    opt('stop','禁止私斗','你撕掉生死状，把两人罚去扫山门。弟子们觉得扫兴，门规却立住了。',{ stability:3, loyalty:2 },[future(8,'门规入心','此后私斗明显减少，演武场改用点到为止的规则。',{ stability:3 },'arena_stop')]),
    opt('team','改为团体赛','你把私斗改成两队团体赛，把火气引到训练上。',{ contribution:5, growth:0.03, attack:0.02 },[future(7,'团体赛流行','宗门内部团体赛成了常态，弟子之间的配合明显变好。',{ attack:0.03, defense:3 },'arena_team')])
  ]),
  ev('evt_mission_fraud','任务冒领','治理','任务堂查出有人冒领已取消的任务奖励，金额不大，但牵涉到一名颇受喜爱的执事。',[
    opt('strict','依规追责','你按门规追回奖励并撤掉执事职务。门中有人说你不近人情，任务堂的账却清楚了。',{ corruption:-5, stability:1, loyalty:-2 },[future(8,'任务新规','任务堂上线双签核验，冒领漏洞被堵住。',{ corruption:-4, contribution:3 },'mission_strict')]),
    opt('repay','令其补还','你让执事补还灵石并在任务堂做杂役抵过。人留下了，脸也丢了。',{ stones:10, corruption:-3, loyalty:2 },[future(7,'执事改过','执事在杂役中摸清任务堂漏洞，提出一套新流程。',{ contribution:5, corruption:-2 },'mission_repay')]),
    opt('ignore','轻轻放过','你不想为一点小钱伤人心，只让执事写一份检讨。',{ corruption:4, stability:1 },[future(9,'冒领成风','几个月后，任务堂出现更大的冒领案。',{ stones:-18, corruption:5 },'mission_ignore')])
  ]),
  ev('evt_law_injustice','执法冤案','治理','执法堂为震慑私斗，重判了一名只是旁观的弟子。判决一出，外门弟子议论纷纷。',[
    opt('retrial','复审改判','你要求执法堂重审，最终改判并公开道歉。执法堂丢了面子，门规却更让人信服。',{ legitimacy:4, loyalty:4, stability:1 },[future(8,'执法改革','执法堂增设复核程序，冤案明显减少。',{ corruption:-3, stability:3 },'law_retrial')]),
    opt('support','维持原判','你支持执法堂的严判，认为乱世需重典。私斗少了，弟子们却开始绕着执法堂走。',{ stability:3, loyalty:-5 },[future(9,'沉默的恐惧','弟子遇事不再报案，宗门暗处的私斗反而更多。',{ stability:-3, corruption:3 },'law_support')]),
    opt('fine','罚执法长老','你罚执法长老半年俸禄，令其重新学习门规。执法堂有所收敛，也记下了这次难堪。',{ stones:6, corruption:-2, stability:1 },[future(7,'执法收手','执法堂变得谨慎，遇事更愿意先查后判。',{ legitimacy:2, stability:2 },'law_fine')])
  ]),
  ev('evt_sword_cliff','问剑崖异象','特殊','试剑崖石壁自行裂开，一道剑意冲霄而起。山门外路过的剑修纷纷驻足，有人当场拔剑。',[
    opt('open','开放问剑','你允许宗门弟子与外来剑修登崖问剑，胜者可得剑意洗礼。',{ prestige:5, influence:3, contribution:4 },[future(7,'剑修云集','一批剑修留在宗门做客卿，剑道氛围更浓。',{ attack:0.05, candidate:1 },'sword_open')]),
    opt('close','封崖独参','你把剑意封在崖内，只让核心弟子参悟。外人不满，核心弟子却得到极大好处。',{ growth:0.05, attack:0.04, influence:-2 },[future(9,'剑意入体','参悟成功的弟子破境，剑道战力大幅提升。',{ attack:0.06, coreCandidate:1 },'sword_close')]),
    opt('record','刻录剑痕','你让传功长老把剑痕拓下，收入藏经阁。剑意渐散，传承却留了下来。',{ research:4, attack:0.03 },[future(8,'剑经成册','拓本成为宗门剑修必修课，后来者少走许多弯路。',{ growth:0.04, research:3 },'sword_record')])
  ]),
  ev('evt_heaven_forge','天工炉认主','特殊','天工炉在无人添火时自行升温，炉壁浮现一行古篆。炼器师说，炉子在等一个能承受它的人。',[
    opt('test','让弟子试炉','你让几名核心弟子轮流试炉，最终一人被炉火认可。',{ ore:-4, forge:0.05 },[future(7,'神兵出世','被认可的弟子炼出一件镇宗神兵，宗门战力提升。',{ defense:6, attack:0.04, prestige:3 },'forge_test')]),
    opt('seal','封炉温养','你不急着开炉，命人以地火慢慢温养，等待更合适的主人。',{ supplies:-6, research:3 },[future(10,'炉灵苏醒','天工炉中诞生微弱炉灵，此后炼器成功率更高。',{ forge:0.08 },'forge_seal')]),
    opt('sell','出售炉火','你把炉火分出一缕卖给商会，换回灵石。炉子暗了下去，炼器师很不甘心。',{ stones:35, forge:-0.03 },[future(8,'炉火外流','买走炉火的商会炼出神兵，反过来抢了宗门生意。',{ trade:-0.03, prestige:-2 },'forge_sell_fire')])
  ]),
  ev('evt_trade_port','商港风暴','特殊','诸天商港的界门忽然关闭，十几艘商船堵在港口。商会要求宗门赔偿，散修则在码头闹事。',[
    opt('mediate','开仓平乱','你打开宗门仓房，先给滞留商船补给，再派执法弟子维持秩序。',{ supplies:-10, influence:4, stones:10 },[future(8,'商港复通','界门重新打开，滞留商船带来一波消费与好评。',{ stones:25, influence:4 },'port_mediate')]),
    opt('force','强行开界','你让阵法师强行打开界门。商港恢复得快，阵基也受了损伤。',{ supplies:-6, trade:0.04, condition:-6 },[future(7,'阵基维修','阵基需要大修，宗门花了一笔灵石。',{ stones:-20, defense:2 },'port_force')]),
    opt('close','暂时封港','你封港排查，防止敌宗细作混入。商路停了一阵，安全稳了。',{ trade:-0.04, intel:0.05, stability:2 },[future(9,'商路重开','排查结束，商港重新开放，还揪出两名细作。',{ trade:0.04, intel:0.04 },'port_close')])
  ]),
  ev('evt_cloud_cave','洞天洞开','特殊','云隐洞天深处传来钟声，一扇从未出现的石门缓缓打开。门内灵气浓得几乎凝成水雾。',[
    opt('enter','入洞天探索','你带核心弟子进入石门，里面是一片无主灵田与一座残破丹房。',{ supplies:-8, herbs:8, research:3 },[future(8,'洞天扎根','宗门在洞天内建立别院，多出一块稳定灵田。',{ land:1, herbs:6, growth:0.03 },'cave_enter')]),
    opt('seal','封存洞天','你封住石门，只留一道观察阵。洞天暂时安全，机缘也留在里面。',{ stability:2, research:2 },[future(10,'洞天再开','观察阵记录到洞天深处有东西在移动。',{ research:4, intel:0.03 },'cave_seal')]),
    opt('invite','邀客共探','你邀请交好势力共同探索洞天，换取资源与盟约。',{ influence:5, relation:8, herbs:4 },[future(7,'共探生隙','客方在洞天中私藏一株灵药，双方发生争执。',{ relation:-6, herbs:-2 },'cave_invite')])
  ]),
  ev('evt_myriad_forum','万法论道','特殊','万法台开启，诸道修士云集。有人来求道，有人来踢馆，也有人只想看看你的宗门值不值得投靠。',[
    opt('host','大办论坛','你广邀诸宗，公开论道。花费不小，宗门声望却传遍四方。',{ stones:-20, supplies:-8, prestige:6, influence:5 },[future(8,'论坛余波','几名散修与一位落魄长老决定留下，宗门人才更盛。',{ candidate:2, research:4 },'forum_host')]),
    opt('quiet','闭门论道','你只让本宗弟子参加，把论坛变成内部交流会。外界少了热闹，内部传承更扎实。',{ research:4, growth:0.04, contribution:5 },[future(7,'闭门成果','论道中整理出几套新教法，内门弟子进步明显。',{ growth:0.05, research:3 },'forum_quiet')]),
    opt('challenge','设擂迎战','你在万法台设擂，欢迎各方挑战。宗门赢了面子，也可能结下仇家。',{ prestige:4, attack:0.03 },[future(6,'擂台余波','败者中有人不服，约你数月后再战。',{ relation:-4, prestige:2 },'forum_challenge')])
  ]),
  ev('evt_bodhi_sermon','菩提夜讲','特殊','菩提禅院夜半开讲，一名犯过错的弟子在台下痛哭。他的哭声引来了更多心里有结的人。',[
    opt('listen','让弟子自省','你让所有人留下听完这场夜讲，不追究谁哭过、谁有错。',{ loyalty:6, stability:4, corruption:-3 },[future(9,'心结解开','几名曾参与派系争斗的弟子主动认错，门中气氛缓和。',{ stability:4, loyalty:3 },'bodhi_listen')]),
    opt('public','公开忏悔','你让犯错的弟子在讲台下公开忏悔，以示宗门不纵恶。',{ legitimacy:3, loyalty:2, stability:1 },[future(7,'忏悔之后','被点名的弟子抬不起头，另一些人却因此更加敬畏戒律。',{ stability:2, loyalty:-1 },'bodhi_public')]),
    opt('silent','不闻不问','你没有去禅院，也没有阻止夜讲。第二天，菩提树下多了一封无名信。',{ research:2, stability:1 },[future(8,'无名信','信中提到一桩被掩盖的旧案，指向一位长老。',{ corruption:-2, intel:0.03 },'bodhi_silent')])
  ]),
  ev('evt_adventure_realm','秘境奇遇','奇遇','宗门后山的一处枯井突然喷出灵雾，雾气里隐约可见另一片天地。几名弟子说，井底有钟声。',[
    opt('send','派核心弟子入内','你派核心弟子带足补给下井探索，约定三月为期。',{ supplies:-8, contribution:3 },[future(4,'秘境归来','弟子带回一株灵药与半张残图。',{ herbs:8, research:4, candidate:1 },'adventure_realm')]),
    opt('guard','封井守候','你派护山弟子守住枯井，不许弟子贸然进入。',{ defense:3, stability:2 },[future(7,'井中异响','枯井每到月圆便传出钟声，宗门决定派人下去看看。',{ research:3, supplies:-4 },'adventure_guard')]),
    opt('sell','把消息卖给商会','你把秘境消息卖给商会，换回灵石。商会派人探索，宗门只收过路费。',{ stones:30, influence:2 },[future(8,'商会发现','商会从秘境中带回大量灵材，宗门只分到一小杯羹。',{ stones:15, trade:0.03 },'adventure_sell')])
  ]),
  ev('evt_adventure_ruin','上古遗府','奇遇','一场山洪冲开半座古墓，墓碑上刻着与你宗门功法相近的文字。墓门半开，里面没有腐气，只有药香。',[
    opt('explore','组织探索','你组织长老与核心弟子进入遗府，沿途破解机关。',{ supplies:-10, research:3 },[future(5,'遗府主室','探索队打开主室，得到一门残缺功法与一炉古丹。',{ research:5, pills:3, prestige:3 },'ruin_explore')]),
    opt('ally','请盟友同探','你把消息告诉盟友，邀请对方共同探索，所得平分。',{ relation:10, influence:3, supplies:-6 },[future(7,'分宝不均','双方在遗府中发现一件至宝，分配方案引发争执。',{ relation:-8, stones:15 },'ruin_ally')]),
    opt('seal','上报大宗','你把遗府消息上报给大宗，换取庇护与赏赐。遗府归大宗，宗门得了名声与灵石。',{ stones:25, relation:10, prestige:-2 },[future(9,'大宗来人','大宗派来一位长老常驻宗门，名义上协助，实则监视。',{ influence:-3, intel:0.02 },'ruin_report')])
  ]),
  ev('evt_adventure_teacher','神秘客卿','奇遇','一位自称“路过”的老修士在山门外摆摊，专卖没人看得懂的旧书。他收摊时，把一本残卷留在了石阶上。',[
    opt('hire','礼聘客卿','你以长老礼遇请老修士留下讲学。他不肯入籍，只答应暂住三年。',{ stones:-15, research:4, growth:0.03 },[future(8,'客卿讲学','老修士的课让几名弟子突破瓶颈，宗门传承更厚。',{ growth:0.05, research:4 },'teacher_hire')]),
    opt('buy','买下旧书','你把摊上旧书全部买下，收入藏经阁。书里真假参半，却有几页确实有用。',{ stones:-10, research:3 },[future(7,'旧书成典','藏经阁整理旧书，发现一篇失传丹方。',{ research:4, pills:2 },'teacher_buy')]),
    opt('test','派人试探','你让情报阁查老修士的底。查到的结果让你吃惊：他曾是上界某宗长老。',{ intel:0.05, influence:2 },[future(6,'上界旧事','老修士留下一枚上界信物，说日后可凭此找他。',{ research:3, worlds:1 },'teacher_test')])
  ]),
  ev('evt_adventure_meteor','天降陨星','奇遇','一颗赤红陨星落在宗门后山，砸出一个冒着星火的大坑。陨星周围的空间有些扭曲，靠近的弟子听见了奇怪的低语。',[
    opt('harvest','开采陨星','你组织弟子开采陨星，得到一批星髓与奇异金属。',{ ore:12, supplies:-5, research:3 },[future(8,'星髓成器','炼器阁用星髓打造出一批新军械。',{ defense:5, attack:0.03 },'meteor_harvest')]),
    opt('study','研究星纹','你让阵法师与传功长老研究陨星表面的星纹。',{ research:5, supplies:-4 },[future(7,'星纹成阵','星纹被刻入护山大阵，阵法多了一层变化。',{ defense:6, formation:0.05 },'meteor_study')]),
    opt('guard','封锁陨坑','你封锁陨坑，不许弟子靠近。陨星的能量慢慢散去，只剩一块普通天外铁。',{ stability:2, ore:4 },[future(9,'星火余烬','陨坑深处仍有星火跳动，似乎在等待下一次开启。',{ research:2, intel:0.02 },'meteor_guard')])
  ]),
  ev('evt_ascension_trial','飞升雷劫','传承','宗门上空乌云汇聚，一名核心弟子引来飞升雷劫。成则宗门多一位上界靠山，败则百年修行化为灰烬。',[
    opt('aid','全宗护法','你开启护山大阵，组织长老为弟子分担雷劫。宗门资源消耗巨大，渡劫成功率大增。',{ supplies:-18, stones:-20, prestige:4 },[future(6,'飞升成功','弟子渡过雷劫，在上界留下宗门道标。',{ ascended:1, prestige:8, influence:5 },'ascension_aid')]),
    opt('watch','任其自渡','你不插手，让弟子独自面对雷劫。渡劫者心志更坚，成则根基更稳。',{ prestige:2 },[future(6,'雷劫落定','弟子独自渡过雷劫，临行前把本命法器留给了宗门。',{ ascended:1, defense:5, prestige:5 },'ascension_watch')]),
    opt('delay','强压雷劫','你命阵法师暂时压下雷劫，让弟子再准备几年。天劫被压住了，弟子的道心却出现裂痕。',{ stability:2, growth:-0.02 },[future(10,'雷劫再至','被压下的雷劫卷土重来，声势比上次更大。',{ supplies:-10, prestige:2 },'ascension_delay')])
  ]),
  ev('evt_ascended_backfeed','上界回馈','传承','上界降下一道金光，落在祖师祠堂前。金光中有一枚玉匣，匣上刻着飞升弟子的名字。',[
    opt('open','开启玉匣','你打开玉匣，里面是一枚上界灵丹与一封手书。',{ pills:4, research:4, prestige:3 },[future(10,'上界道标','玉匣中的道标与宗门大阵共鸣，飞升通道更稳。',{ growth:0.04, ascended:1 },'backfeed_open')]),
    opt('enshrine','供奉玉匣','你把玉匣供在祖师祠堂，让所有弟子都能看见飞升者的回馈。',{ loyalty:5, stability:4, prestige:4 },[future(9,'香火愿力','弟子修行更有盼头，宗门凝聚力提升。',{ loyalty:4, stability:3 },'backfeed_enshrine')]),
    opt('study','研究金光','你让阵法师研究金光中的上界法则，试图复制其力量。',{ research:5, supplies:-5 },[future(8,'法则碎片','研究团队提炼出一枚法则碎片，可用于护山大阵。',{ defense:8, research:3 },'backfeed_study')])
  ]),
  ev('evt_upper_branch','上界分宗','传承','飞升弟子从上界传回消息：上界宗门林立，若能立下一座分宗，下界道统便有了落脚之处。',[
    opt('found','建立上界分宗','你调集资源与信物，命飞升弟子在上界立下分宗。下界供奉有了去处，上界也多了一面旗。',{ stones:-45, supplies:-15, influence:8 },[future(9,'分宗传讯','上界分宗站稳脚跟，传回一批下界稀缺的灵材。',{ worlds:1, ascended:1, research:5 },'branch_found')]),
    opt('wait','暂缓立宗','你认为时机未到，让飞升弟子先在上界积累人脉。',{ research:3, influence:2 },[future(10,'上界来信','飞升弟子在上界结识一位大人物，愿意为宗门引荐。',{ influence:6, worlds:1 },'branch_wait')]),
    opt('ally','依附大宗','你让飞升弟子先依附上界大宗，换取庇护。分宗未立，道统先有了靠山。',{ relation:8, influence:3 },[future(9,'寄人篱下','上界大宗要求分宗改换门庭，引发下界弟子不满。',{ prestige:-3, stability:-2 },'branch_ally')])
  ]),
  ev('evt_cross_world_war','跨世战争','战争','界门另一端传来战鼓。另一个世界的势力循着灵脉而来，要求你交出宗门灵脉的使用权。',[
    opt('fight','跨界迎战','你点齐精锐，通过界门主动迎战。跨世作战消耗巨大，胜利的回报也同样惊人。',{ supplies:-20, attack:0.04 },[future(4,'跨世战局','双方在界门之外摆开战场，胜负将决定灵脉归属。',{ warOpportunity:1, crossWorld:1 },'cross_fight')]),
    opt('fortify','封界固守','你关闭界门、加固护山大阵，先把战火挡在门外。',{ defense:10, supplies:-10, stability:3 },[future(8,'界门松动','界门被对方从另一侧撞击，封闭阵出现裂纹。',{ defense:-4, stability:-2 },'cross_fortify')]),
    opt('trade','以灵脉换和平','你与来者谈判，以灵脉部分使用权换取停战与商路。宗门少了一部分收入，却避免了战争。',{ supplies:8, stones:-10, relation:8 },[future(9,'异界商路','界门成为商路，异界灵材流入宗门。',{ trade:0.06, research:4 },'cross_trade')])
  ]),
  ev('evt_heavenly_council','诸天议会','超后期','诸天议会发来请柬，邀请宗门派代表前往议事。议席上坐着诸天最强势力的使者，议题是重定界门秩序。',[
    opt('attend','出席议会','你派重臣出席，在议席上为宗门争取界门通行与灵脉份额。',{ influence:8, prestige:4, supplies:-8 },[future(9,'议会决议','议会通过新界门公约，宗门获得一席常任席位。',{ influence:10, councilPassed:1, worlds:1 },'council_attend')]),
    opt('alliance','联合同盟提案','你联合盟友，在议会中提出共同开发界门的方案。',{ influence:6, relation:8 },[future(8,'联盟议席','诸宗接受共同开发方案，联盟影响力扩大。',{ influence:8, alliances:1 },'council_alliance')]),
    opt('boycott','拒绝出席','你拒绝出席，表示不接受上界安排的秩序。宗门保住了自主，却被排除在议会之外。',{ stability:2, prestige:-3, influence:-5 },[future(10,'议会制裁','议会通过针对宗门的限制令，界门通行变得更加困难。',{ trade:-0.05, relation:-8 },'council_boycott')])
  ]),
  ev('evt_past_life_echo','前世宗门余响','传承','你在梦中看见一座熟悉的山门，匾额上的字被风雨磨去了一半。醒来时，枕边多了一枚旧弟子牌。',[
    opt('remember','追忆前世','你循着旧弟子牌上的纹路，找到了前世宗门的线索。',{ research:4, influence:2 },[future(8,'旧山门现','前世的宗门遗址出现在舆图上，等待你回去看看。',{ pastSect:1, worlds:1 },'past_echo_remember')]),
    opt('ignore','放下旧梦','你把弟子牌收进箱底，不再追究。前世已远，今生才是眼前。',{ stability:2 },[future(12,'旧牌轻响','箱底传来轻响，弟子牌上的字迹重新亮起。',{ pastSect:1, research:2 },'past_echo_ignore')]),
    opt('study','研究弟子牌','你把弟子牌交给传功长老研究，发现其中封存着一缕精纯愿力。',{ research:3, growth:0.03 },[future(9,'愿力入碑','愿力被引入悟道碑，宗门传承多了一层底蕴。',{ research:4, prestige:2 },'past_echo_study')])
  ]),
  ev('past_life_return','重入前世山门','传承','你站在前世亲手立起的山门前。守门弟子不认识你，却觉得你身上的气息与祖师祠堂里的画像很像。',[
    opt('join','以弟子身份入山','你压住身份，从外门弟子做起。旧日传承仍在，你可以重新把它带上巅峰。',{ loyalty:4, contribution:6, growth:0.04 },[future(8,'旧脉相认','祖师祠堂的魂灯认出你的气息，门中长老开始注意你。',{ legitimacy:5, influence:4 },'past_return_join')]),
    opt('reveal','表明前世身份','你站在山门广场，报出前世名号。有人震惊，有人怀疑，也有人立刻跪下。',{ influence:5, legitimacy:3, stability:-2 },[future(7,'身份风波','门中分成认祖与质疑两派，前世旧部开始寻找你。',{ factionInfluence:6, stability:-3 },'past_return_reveal')]),
    opt('secret','暗中观察','你不急着相认，先以客卿身份住下，看看自己不在时宗门变成了什么样。',{ intel:0.05, research:3 },[future(9,'旧部来寻','前世旧部在暗中认出你，带来一份宗门近况密报。',{ influence:4, intel:0.04 },'past_return_secret')])
  ]),
  ev('ashes_reborn','废墟重立','传承','前世宗门只剩半截山门与一块断碑。你拂去碑上的灰，发现下面还压着一枚未熄的火种。',[
    opt('rebuild','重立山门','你在废墟上重新立起山门，沿用旧名，也接下旧日因果。',{ stability:4, prestige:2, land:1 },[future(10,'旧火重燃','断碑下的火种重新燃起，山门灵气渐渐恢复。',{ veinQuality:1, loyalty:4 },'ashes_rebuild')]),
    opt('new','另起新名','你不沿用旧名，只在断碑旁立一块新碑。前世已尽，今生另开一脉。',{ research:3, influence:2 },[future(9,'新旧之争','旧宗遗民找上门来，要求你承认旧宗正统。',{ legitimacy:3, stability:-2 },'ashes_new')]),
    opt('grave','先葬旧人','你先为前世宗门立冢，安葬遗骨，再谈重建。',{ loyalty:6, stability:3, stones:-10 },[future(8,'旧人托梦','冢前出现一封信，写着旧宗未竟的心愿。',{ research:3, pastSect:1 },'ashes_grave')])
  ]),
  ev('evt_world_changed','闭关后的天下','世界','你闭关多年，出关时山门外的界碑已经换了三次主人。旧盟友有的飞升，有的灭亡，新的势力正在崛起。',[
    opt('survey','重绘天下图','你派情报阁重走诸域，把新的势力分布绘成舆图。',{ intel:0.06, influence:3, supplies:-6 },[future(7,'新图入手','新舆图标出几处无主灵脉与旧盟遗址。',{ research:3, stones:15, worlds:1 },'world_survey')]),
    opt('ally','寻找旧盟后人','你派人寻找旧盟友的后人，延续当年的盟约。',{ influence:4, relation:8 },[future(8,'旧盟回信','旧盟后人带着信物来访，愿意重建盟约。',{ alliance:1, influence:4 },'world_ally')]),
    opt('expand','抢占先机','你趁旧势力真空，迅速派弟子占据边境无主之地。',{ territory:2, supplies:-10, relation:-4 },[future(7,'新土初定','新领地开始产出资源，也引来邻宗窥探。',{ stones:18, defense:-2 },'world_expand')])
  ]),
  ev('evt_low_rank_adventure','小宗逆袭','奇遇','宗门尚在破落山门，却有一支商队误打误撞带来一位受伤的老修士。他愿意用一篇功法换一碗热粥。',[
    opt('help','以礼相待','你让弟子腾出最好的屋子，请药王殿为他治伤。老修士临走前留下了一卷手札。',{ supplies:-5, research:4, prestige:2 },[future(6,'手札显效','手札中记载着一门适合小宗起步的功法，弟子修行明显加快。',{ growth:0.06, research:3 },'low_help')]),
    opt('trade','交换功法','你与老修士做了一笔公平交易：宗门出药，他出功法。',{ herbs:-4, research:3, growth:0.02 },[future(7,'功法落地','新功法在宗门传开，几名弟子因此突破。',{ growth:0.04, candidate:1 },'low_trade')]),
    opt('send','送他离开','你怕惹麻烦，给了些干粮便送他下山。老修士没有生气，只留下一句“日后有缘”。',{ supplies:2, stability:1 },[future(12,'有缘再见','老修士在别处成名，托人送来一封信与一份谢礼。',{ research:2, stones:15 },'low_send')])
  ]),
  ev('evt_succession_crisis','退位风波','政治','你提出退位或退居幕后，几位继承候选人却都不服气。长老会要求你收回成命，弟子们则在等一个明确信号。',[
    opt('clear','当众传位','你当众把宗主印交给继承人，自己退居太上长老。仪式清楚，争议暂时压住。',{ stability:4, legitimacy:4, influence:-2 },[future(9,'新主立威','新宗主第一次独立处理大事，门中开始适应新的号令。',{ stability:3, loyalty:2 },'succession_clear')]),
    opt('regent','退居幕后','你不公开传位，只在幕后指点继承人。宗门表面平稳，暗地里仍有不少人猜测真正掌权者是谁。',{ stability:2, corruption:3, influence:3 },[future(8,'幕后干政','新宗主不满被遥控，要求你彻底放手。',{ stability:-3, legitimacy:-2 },'succession_regent')]),
    opt('cancel','暂不退位','你收回退位打算，继续亲自主政。门中松了一口气，继承问题却再次被搁置。',{ stability:3, loyalty:1 },[future(10,'继承再起','下一次宗门大会，继承问题又被摆上台面。',{ stability:-2, rebellionRisk:4 },'succession_cancel')])
  ]),
  ev('evt_corruption_amnesty','大赦争议','政治','为缓和社会矛盾，有人提议大赦轻罪弟子与欠债附庸。执法堂坚决反对，认为这会毁掉宗门法度。',[
    opt('amnesty','颁布大赦','你大赦轻罪者，换取底层与附庸的支持。宗门气氛缓和，执法堂却觉得被架空。',{ loyalty:5, influence:3, corruption:5, stability:2 },[future(8,'法度松弛','一些人把大赦当成纵容，宗门轻罪案件增多。',{ corruption:5, stability:-2 },'amnesty_yes')]),
    opt('limited','有限赦免','你只赦免因饥荒、徭役获罪的底层弟子，不赦贪腐与背叛。',{ loyalty:4, legitimacy:3, corruption:-2 },[future(9,'民心回暖','受赦弟子主动回到任务堂效力，宗门基层恢复活力。',{ contribution:4, loyalty:3 },'amnesty_limited')]),
    opt('reject','拒绝大赦','你支持执法堂，认为法度不可轻废。秩序保住了，底层的不满也留了下来。',{ stability:2, corruption:-3, loyalty:-4 },[future(8,'底层怨气','外门弟子开始私下串联，要求宗门减免劳役。',{ rebellionRisk:5, loyalty:-2 },'amnesty_no')])
  ])
];

function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }

window.V10SectData = {
  version:'10.0.0', RANKS, ROUTES, ALIGNMENTS, SITES, RECRUIT_STANDARDS, BADGES, TITLES, MOTTOS,
  ROOTS, TALENTS, PERSONALITIES, DISCIPLE_GOALS, OFFICES, BUILDINGS, BUILDING_COMBOS, GOVERNANCE,
  ULTIMATE_GOALS, WORLD_TYPES, WORLD_FACTIONS, SECT_EVENTS
};
})();
