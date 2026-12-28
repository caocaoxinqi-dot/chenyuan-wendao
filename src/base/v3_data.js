/* V3 模块一：静态世界数据、种子随机与 V3 默认字段 */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});

function hashSeed(input){
  const str=String(input==null?'':input);let h=2166136261>>>0;
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
  return h>>>0||1;
}
function makeRng(seed){let a=hashSeed(seed);return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function pick(arr,rng){return arr[Math.floor((rng?rng():Math.random())*arr.length)%arr.length];}
function intBetween(rng,a,b){return a+Math.floor((rng?rng():Math.random())*(b-a+1));}
function escH(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

const ORIGINS_V3=[
  {id:'farm',name:'农家子',desc:'生于乡野，筋骨踏实，知人间疾苦',perk:'气血 +30、防御 +3，初始带草药与灵苗',hp:30,atk:1,def:3,mp:0,crit:0,qi:1.04,stones:35,bag:{herb:8,healPill:3,qiPill:2},startLoc:'qingxi',age:17,standing:{wanderer:8,righteous:3},factionRel:{dynasty:5},startIdentities:[],eventTitle:'青溪晨曦',eventText:'你替家中收完最后一担灵谷，在山神庙前捡到半卷残诀。离乡或留下种地，皆由你心。'},
  {id:'prince',name:'落魄皇族',desc:'王朝倾覆后的遗脉，熟知朝堂与权谋',perk:'初始灵石 +180、灵力 +18，王朝关系 +15',hp:10,atk:2,def:1,mp:18,crit:.02,qi:1.06,stones:180,bag:{qiPill:4,mpPill:2,foundationPill:1},startLoc:'luojing',age:20,standing:{dynasty:15,righteous:4,wanderer:-5},factionRel:{dynasty:20,wanderer:-5},startIdentities:[],eventTitle:'故都残玺',eventText:'旧臣寻来，奉上最后一方王府私印，愿助你重建门庭。收下是因果，拒绝也是自由。'},
  {id:'demonOut',name:'魔门弃徒',desc:'被魔宫逐出门墙，身怀半部禁法与旧怨',perk:'攻击 +9、修炼 +20%，初始修无相天魔策，魔道凶名初显',hp:0,atk:9,def:-2,mp:8,crit:.06,qi:1.2,stones:50,bag:{qiPill:4,bodyPill:1},techniques:['wuxiang'],startLoc:'youminghe',age:21,standing:{demonic:12,righteous:-15,demonExposure:12},factionRel:{demon:-35,sword:-8},startIdentities:['assassin'],eventTitle:'逐出师门的雪夜',eventText:'魔宫长老命你亲手交出天魔策下卷换一条生路。你怀里那枚刻着旧师门暗纹的令牌，去是留、还或毁？'},
  {id:'yaoling',name:'妖族幼崽',desc:'南疆妖庭流落人世的血脉，天生亲近万灵',perk:'气血 +20、攻击 +5，妖族态度 +25，初始自带猎妖方向以外的异类羁绊',hp:20,atk:5,def:1,mp:6,crit:.04,qi:1.12,stones:30,bag:{core:3,healPill:2},startLoc:'buzhai',age:16,standing:{demonRace:25,demon:6,righteous:-6},factionRel:{demonRace:28,wanderer:5,sword:-10},startIdentities:[],eventTitle:'山林的呼唤',eventText:'你耳后的妖纹在人前隐隐发烫。南疆传来古妖王的号角，而山下的炊烟也有一种陌生的温暖。'},
  {id:'reborn',name:'转世大能',desc:'昔日渡劫大能一缕残魂重入红尘，悟性惊人',perk:'修炼 +28%、灵力 +35、悟性 +10，知晓一处天外秘藏',hp:15,atk:5,def:2,mp:35,crit:.05,qi:1.28,stones:90,bag:{qiPill:5,foundationPill:2},startLoc:'tianshu',age:18,standing:{righteous:5,wanderer:5},factionRel:{sword:5,alchemy:5},startIdentities:[],eventTitle:'前世一星灯火',eventText:'你于梦中记起天外星墟的一处残破洞府。记忆未必完整，但足够让你在红尘中少走许多弯路。'},
  {id:'servant',name:'宗门杂役',desc:'在仙门外门挑水劈柴三载，根基勤勉、人缘广结',perk:'防御 +5、修炼 +12%，与剑宗略有渊源，善炼丹杂务',hp:15,atk:2,def:5,mp:5,crit:0,qi:1.12,stones:40,bag:{herb:6,qiPill:3},startLoc:'danxia',age:19,standing:{wanderer:6,righteous:2},factionRel:{sword:12,alchemy:10},startIdentities:[],eventTitle:'杂役房里的旧丹方',eventText:'管事长老离山未归，丹房留下一柜子无人整理的废丹和药材。是照章归还，还是偷偷揣摩药性？'},
  {id:'merchant',name:'商贾之子',desc:'行商万里之家出身，算盘精熟、消息灵通',perk:'初始灵石 +320、修炼 +5%，坊市经商与传闻渠道更顺',hp:5,atk:1,def:2,mp:5,crit:.01,qi:1.05,stones:320,bag:{qiPill:3,healPill:3,jade:2},startLoc:'wushi',age:20,standing:{wanderer:10},factionRel:{wanderer:15},startIdentities:['merchant'],eventTitle:'第一桶金',eventText:'父亲给你一支商队与一句话：「灵石能买法器，却买不来别人真心记你一分。」如何花这笔钱，全看你自己。'}
];
const LEGACY_ORIGINS_V3=[
  {id:'orphan',name:'山村孤儿',desc:'体魄坚韧，自幼识得百草',perk:'气血上限 +25、防御 +3',hp:25,atk:0,def:3,mp:0,crit:0,qi:1,stones:45,bag:{herb:5,healPill:2},startLoc:'qingshi',age:17,standing:{},factionRel:{},startIdentities:[],legacyOnly:true},
  {id:'scholar',name:'书香门第',desc:'博览群书，悟性远超常人',perk:'修炼效率 +15%、灵石 +120',hp:0,atk:0,def:0,mp:10,crit:0,qi:1.15,stones:150,bag:{mpPill:2},startLoc:'qingshi',age:18,standing:{},factionRel:{},startIdentities:[],legacyOnly:true},
  {id:'hunter',name:'山林猎户',desc:'弓马娴熟，临危不乱',perk:'攻击 +5、暴击率 +6%',hp:10,atk:5,def:1,mp:0,crit:.06,qi:1,stones:65,bag:{ore:3},startLoc:'zhulin',age:20,standing:{},factionRel:{},startIdentities:[],legacyOnly:true},
  {id:'fallen',name:'没落仙族',desc:'祖上曾出过金丹真人',perk:'灵力上限 +30、初始丹药丰厚',hp:0,atk:2,def:0,mp:30,crit:.02,qi:1.05,stones:90,bag:{qiPill:4,foundationPill:1},startLoc:'tianshu',age:18,standing:{},factionRel:{},startIdentities:[],legacyOnly:true}
];
const ALL_ORIGINS_V3=[...ORIGINS_V3,...LEGACY_ORIGINS_V3];
// 原地替换 ORIGINS，确保旧档 originId 仍能解析
ORIGINS.splice(0,ORIGINS.length,...ALL_ORIGINS_V3);

const REGIONS_V3=[
  {id:'mortal',name:'凡间城池',desc:'烟火红尘、王朝郡县与江湖帮会',tone:'#7a6240'},
  {id:'central',name:'中州仙域',desc:'仙城林立、四宗汇聚、坊市繁盛',tone:'#365347'},
  {id:'qinghuang',name:'青荒山脉',desc:'莽莽十万大山，古剑冢与灵药共生',tone:'#4d6b45'},
  {id:'eastsea',name:'东海群岛',desc:'万顷碧波、海市蜃楼与归墟海眼',tone:'#346b78'},
  {id:'nanjiang',name:'南疆妖域',desc:'瘴疠密林、百蛊苗寨与妖王庭',tone:'#7b4b36'},
  {id:'beiyuan',name:'北原冰原',desc:'万里玄冰、极夜极光与寒渊古龙',tone:'#567383'},
  {id:'west',name:'西域佛魔土',desc:'黄沙梵音与修罗魔土只隔一线',tone:'#9c712e'},
  {id:'youming',name:'幽冥裂隙',desc:'阴司裂口、血河倒悬，凶险莫测',tone:'#6b3d52'},
  {id:'tianwai',name:'天外遗迹',desc:'破碎星墟与远古秘境，乱流横行',tone:'#5a4f7d'},
  {id:'immortal',name:'仙界云海',desc:'并非遥不可及的终点，只是云上的另一处人间',tone:'#8b6d3f'}
];

const LOCATIONS_V3=[
  {id:'qingshi',name:'青石城',region:'mortal',x:34,y:58,danger:1,terrain:'city',faction:'dynasty',mapId:0,drop:'herb',enemies:['山道剪径客','低阶妖狼','地痞散修'],features:['tavern','sect','dynasty'],desc:'灰瓦青墙的凡间大城，城隍庙前的茶摊消息最灵通。'},
  {id:'qingxi',name:'青溪村',region:'mortal',x:24,y:66,danger:1,terrain:'plain',faction:'none',mapId:0,drop:'herb',enemies:['田鼠精','偷鸡黄鼬妖','山野毛贼'],features:['teach','hermit'],desc:'溪水绕竹篱而过的小村，日子缓慢，适合教书隐居或安睡。'},
  {id:'luojing',name:'洛京神都',region:'mortal',x:46,y:52,danger:2,terrain:'city',faction:'dynasty',mapId:1,drop:'herb',enemies:['御林叛卒','江湖剑客','宫中妖道'],features:['tavern','dynasty','auction'],desc:'大胤王朝国都，朱雀大街尽头连着皇宫与供奉府。'},
  {id:'huangsha',name:'黄沙古道',region:'mortal',x:20,y:44,danger:3,terrain:'desert',faction:'none',mapId:1,drop:'ore',enemies:['马贼喽啰','沙狼','劫镖武修'],features:['bandit','ruin'],desc:'商队西行必经之路，黄沙下埋着前朝驿站与不少白骨。'},
  {id:'tianshu',name:'天枢仙城',region:'central',x:55,y:40,danger:3,terrain:'city',faction:'wanderer',mapId:2,drop:'jade',enemies:['擂台挑衅者','夺宝散修','傀儡守卫'],features:['tavern','auction','market','immortalEntry'],desc:'中州第一仙城，飞剑如织，拍卖行与万法楼彻夜灯火通明。'},
  {id:'taiyi',name:'太一剑宗山门',region:'central',x:63,y:29,danger:4,terrain:'mountain',faction:'sword',mapId:2,drop:'ore',enemies:['剑宗守山弟子','外门剑傀','试剑灵猿'],features:['sect','sword'],desc:'万剑插云，钟声一响百里皆闻。非剑修也可上山论剑或挂单。'},
  {id:'danxia',name:'丹霞丹鼎阁',region:'central',x:45,y:32,danger:3,terrain:'mountain',faction:'alchemy',mapId:2,drop:'herb',enemies:['盗药灵猴','走火丹傀','采药劫修'],features:['sect','alchemy'],desc:'漫山赤霞如霞锦，地火常年不熄，百草香气弥漫山谷。'},
  {id:'wushi',name:'散修雾市',region:'central',x:51,y:49,danger:3,terrain:'city',faction:'wanderer',mapId:1,drop:'ore',enemies:['黑市打手','卖假药的骗子','蒙面劫修'],features:['tavern','market','bandit','black'],desc:'只在子夜开市的雾中街肆，神通功法、来路不明的古物皆可在此出手。'},
  {id:'zhulin',name:'青竹山脉',region:'qinghuang',x:31,y:38,danger:2,terrain:'forest',faction:'none',mapId:0,drop:'herb',enemies:['青竹蛇妖','山魈','食人花精'],features:['hermit'],desc:'翠竹千顷、灵泉遍布，你最初吐纳修行时常来的地方。'},
  {id:'gujian',name:'古剑冢',region:'qinghuang',x:26,y:28,danger:5,terrain:'mountain',faction:'sword',mapId:2,drop:'ore',enemies:['剑冢残魂','锈剑尸傀','守墓剑灵'],features:['ruin','sword'],desc:'上古剑仙埋剑之地，万柄断剑插满荒坡，月圆之夜剑鸣不止。'},
  {id:'wanyao',name:'万妖古林',region:'qinghuang',x:18,y:31,danger:6,terrain:'miasma',faction:'demonRace',mapId:3,drop:'core',enemies:['千年树妖','九尾妖狐','赤瞳虎妖'],features:['miasma','hunt'],desc:'古木遮天蔽日，妖气与瘴气交织，猎妖人与亡命之徒在此讨生活。'},
  {id:'tinglan',name:'东海听澜港',region:'eastsea',x:76,y:52,danger:3,terrain:'coast',faction:'wanderer',mapId:1,drop:'herb',enemies:['海盗散修','海蛇精','码头恶霸'],features:['tavern','port','market'],desc:'帆樯如林的东海第一大港，可雇船出海，也可在酒肆听海外奇闻。'},
  {id:'penglai',name:'蓬莱迷雾岛',region:'eastsea',x:88,y:42,danger:6,terrain:'sea',faction:'none',mapId:3,drop:'jade',enemies:['海岛鲛人','迷雾蜃妖','蓬莱守药人'],features:['sea','ruin'],desc:'终年被海雾遮掩的仙岛，有人说见过不死药，也有人一去不回。'},
  {id:'gui xu'.replace(' ',''),name:'归墟海眼',region:'eastsea',x:94,y:62,danger:8,terrain:'sea',faction:'none',mapId:5,drop:'core',enemies:['深海蛟鲨','归墟漩涡灵','化形海魔'],features:['sea','rift'],desc:'东海尽头吞噬万水的巨大海眼，水压足以碾碎寻常法宝。'},
  {id:'buzhai',name:'南疆百蛊寨',region:'nanjiang',x:39,y:78,danger:5,terrain:'miasma',faction:'demonRace',mapId:3,drop:'herb',enemies:['蛊虫群','苗寨护法','瘴林毒蛛'],features:['miasma','sect'],desc:'吊脚楼错落山间，寨中人人养蛊，外人须懂规矩方能换得药材。'},
  {id:'yaoting',name:'九黎妖王庭',region:'nanjiang',x:53,y:83,danger:8,terrain:'forest',faction:'demonRace',mapId:4,drop:'core',enemies:['妖王亲卫','白鹿大妖','赤炎狼王'],features:['hunt'],desc:'南疆妖族共主之地，人修至此若无妖族朋友引路，极易被视为入侵。'},
  {id:'xuanbing',name:'北原玄冰城',region:'beiyuan',x:50,y:13,danger:4,terrain:'ice',faction:'dynasty',mapId:3,drop:'ore',enemies:['冰原雪匪','玄冰狼妖','北境逃兵'],features:['tavern','dynasty'],desc:'冰砖垒成的边城，烈酒与玄铁是这里最硬的通货。'},
  {id:'hanyuan',name:'万年寒渊',region:'beiyuan',x:67,y:9,danger:8,terrain:'ice',faction:'none',mapId:5,drop:'jade',enemies:['冰魄精怪','深渊寒蛟','冻土尸王'],features:['ice','ruin'],desc:'北原极深处永不封冻的幽蓝深潭，传说潭底沉睡着上古冰凰。'},
  {id:'leiyin',name:'西域小雷音',region:'west',x:11,y:22,danger:5,terrain:'desert',faction:'buddha',mapId:4,drop:'herb',enemies:['苦行僧武痴','沙暴魔蝎','假佛祖信徒'],features:['sect','hermit'],desc:'大漠中的金色佛寺群，梵音阵阵，既有高僧讲经，也有心魔暗伏。'},
  {id:'xiuluo',name:'修罗魔土',region:'west',x:10,y:34,danger:8,terrain:'miasma',faction:'demon',mapId:5,drop:'blood',enemies:['修罗血卫','魔宫执法者','噬魂魔修'],features:['miasma'],desc:'赤地千里、血月当空，魔修在此以杀证道，正邪立场在此毫无意义。'},
  {id:'youminghe',name:'幽冥血河裂隙',region:'youming',x:72,y:71,danger:8,terrain:'rift',faction:'demon',mapId:5,drop:'blood',enemies:['血河怨灵','幽冥魔宫弟子','夜叉恶鬼'],features:['miasma','rift'],desc:'大地裂开的一道紫黑伤口，阴气森森，幽冥魔宫总坛便隐匿其侧。'},
  {id:'huangquan',name:'黄泉鬼门关',region:'youming',x:81,y:83,danger:10,terrain:'rift',faction:'demon',mapId:7,drop:'core',enemies:['鬼门关判官','千年尸皇','黄泉摆渡邪魔'],features:['rift'],desc:'传说阴阳交界的绝境，无数传说都止于这座斑驳的关门之前。'},
  {id:'xingxu',name:'天外星墟遗迹',region:'tianwai',x:79,y:22,danger:9,terrain:'void',faction:'none',mapId:6,drop:'jade',enemies:['星墟石灵','虚空掠食者','古仙残念'],features:['void','ruin'],desc:'悬浮于九天之上的破碎星辰大陆，引力错乱，远古传承随处可见却步步危机。'},
  {id:'xianyun',name:'仙界云海残垣',region:'immortal',x:91,y:16,danger:9,terrain:'void',faction:'none',mapId:6,drop:'jade',enemies:['天河仙灵','星舟残魂','堕天仙将'],features:['void','immortal'],desc:'自上古仙战遗留于云海之上的残垣。仙界不是最后一关，只是天地间又一片可自由往来的山河。'}
];

// 30 种带药性/材性标签的素材
const MATS_V3=[
  {id:'qingling',name:'青灵草',elem:'木',yy:'阳',temp:'平',toxic:0,spirit:2,role:'主药',price:4,glyph:'草'},
  {id:'xuezhi',name:'赤血芝',elem:'火',yy:'阳',temp:'温',toxic:1,spirit:3,role:'主药',price:9,glyph:'芝'},
  {id:'hansui',name:'寒髓花',elem:'水',yy:'阴',temp:'寒',toxic:0,spirit:4,role:'主药',price:12,glyph:'寒'},
  {id:'jinshen',name:'金髓参',elem:'金',yy:'阳',temp:'温',toxic:0,spirit:4,role:'主药',price:14,glyph:'参'},
  {id:'tulingzhi',name:'厚土灵芝',elem:'土',yy:'阴',temp:'平',toxic:0,spirit:4,role:'主药',price:13,glyph:'灵',detox:2},
  {id:'youminghua',name:'幽冥花',elem:'水',yy:'阴',temp:'寒',toxic:3,spirit:6,role:'主药',price:28,glyph:'幽'},
  {id:'longxueguo',name:'龙血果',elem:'火',yy:'阳',temp:'热',toxic:2,spirit:7,role:'主药',price:38,glyph:'龙'},
  {id:'yaodan',name:'妖丹粉',elem:'土',yy:'阳',temp:'温',toxic:1,spirit:4,role:'主药',price:18,glyph:'丹'},
  {id:'leizhu',name:'雷竹心',elem:'木',yy:'阳',temp:'热',toxic:1,spirit:5,role:'主材',price:24,glyph:'霆'},
  {id:'xingzhu',name:'星髓砂',elem:'金',yy:'阴',temp:'凉',toxic:0,spirit:7,role:'主材',price:35,glyph:'星'},
  {id:'xuantie',name:'玄铁精',elem:'金',yy:'阳',temp:'平',toxic:0,spirit:3,role:'主材',price:8,glyph:'铁'},
  {id:'hantie',name:'寒铁母',elem:'金',yy:'阴',temp:'寒',toxic:0,spirit:5,role:'主材',price:19,glyph:'锭'},
  {id:'chitong',name:'赤铜精',elem:'金',yy:'阳',temp:'热',toxic:0,spirit:3,role:'主材',price:7,glyph:'铜'},
  {id:'yunmu',name:'云母片',elem:'土',yy:'阴',temp:'平',toxic:0,spirit:2,role:'辅材',price:5,glyph:'云'},
  {id:'yuehua',name:'月华露',elem:'水',yy:'阴',temp:'凉',toxic:0,spirit:5,role:'辅药',price:18,glyph:'露',harmonize:2},
  {id:'yangyan',name:'阳炎晶',elem:'火',yy:'阳',temp:'热',toxic:1,spirit:5,role:'辅药',price:20,glyph:'炎'},
  {id:'fengling',name:'风灵絮',elem:'木',yy:'阳',temp:'平',toxic:0,spirit:3,role:'辅药',price:8,glyph:'风'},
  {id:'guling',name:'骨灵珠',elem:'土',yy:'阴',temp:'寒',toxic:2,spirit:5,role:'辅材',price:16,glyph:'骨'},
  {id:'mosha',name:'魔煞晶',elem:'火',yy:'阴',temp:'寒',toxic:4,spirit:7,role:'辅材',price:32,glyph:'煞'},
  {id:'puti',name:'菩提子',elem:'木',yy:'阳',temp:'平',toxic:0,spirit:6,role:'辅药',price:30,glyph:'菩',detox:2,harmonize:1},
  {id:'wugen',name:'无根水',elem:'水',yy:'阴',temp:'平',toxic:0,spirit:2,role:'引子',price:3,glyph:'雨',stabilize:3},
  {id:'dixin',name:'地心炭',elem:'火',yy:'阳',temp:'热',toxic:0,spirit:2,role:'引子',price:4,glyph:'炭',stabilize:2},
  {id:'ganlu',name:'甘露引',elem:'水',yy:'阴',temp:'凉',toxic:0,spirit:3,role:'引子',price:7,glyph:'甘',stabilize:3,detox:3,harmonize:1},
  {id:'zhusha',name:'朱砂粉',elem:'火',yy:'阳',temp:'温',toxic:1,spirit:3,role:'引子',price:5,glyph:'砂',stabilize:1},
  {id:'fuzhi',name:'百年符纸',elem:'木',yy:'阳',temp:'平',toxic:0,spirit:2,role:'辅材',price:4,glyph:'符'},
  {id:'xingsha',name:'星砂引',elem:'金',yy:'阴',temp:'平',toxic:0,spirit:5,role:'引子',price:20,glyph:'辰',stabilize:3},
  {id:'qingsui',name:'青木髓',elem:'木',yy:'阳',temp:'平',toxic:0,spirit:4,role:'引子',price:11,glyph:'髓',stabilize:2,harmonize:1},
  {id:'duchang',name:'断肠草',elem:'木',yy:'阴',temp:'寒',toxic:5,spirit:5,role:'主药',price:13,glyph:'毒'},
  {id:'huozao',name:'火灵枣',elem:'火',yy:'阳',temp:'温',toxic:0,spirit:3,role:'辅药',price:6,glyph:'枣'},
  {id:'jingpo',name:'晶珀粉',elem:'土',yy:'阳',temp:'平',toxic:0,spirit:4,role:'辅材',price:15,glyph:'珀',stabilize:1}
];

const IDENTITIES_V3=[
  {id:'wanderer',name:'浪迹散修',metric:'travels',levels:[3,12,30],desc:'四海为家，鞋底磨穿也自在',passive:'旅行耗时与历练精力消耗降低',cost:'无宗门庇护加成'},
  {id:'hunter',name:'猎妖人',metric:'beastKills',metricLabel:'斩妖',levels:[4,14,35],desc:'刀口舔血、专猎妖兽为生',passive:'攻击提升，对妖域与妖物更为致命',cost:'妖族态度可能随之下降'},
  {id:'alchemist',name:'炼丹师',metric:'craftsPill',levels:[2,6,15],desc:'炉火纯青，丹香满袖',passive:'投料炼丹成功率与成丹品质提升',cost:'研究新方常需耗费珍稀药材'},
  {id:'smith',name:'炼器师',metric:'craftsEquip',levels:[2,6,15],desc:'千锤百炼，点铁成金',passive:'炼器成功率与成品属性提升',cost:'消耗矿石较多'},
  {id:'talismancer',name:'符箓师',metric:'craftsTalisman',levels:[2,6,15],desc:'一笔朱砂，调动天地灵机',passive:'画符成功率与符箓战斗加成提升',cost:'符纸朱砂开销不小'},
  {id:'merchant',name:'坊市商人',metric:'soldValue',levels:[100,400,1200],desc:'低买高卖，童叟无欺或漫天要价',passive:'坊市买卖折扣加深，自创丹药更易售出',cost:'账目往来惹眼，偶尔被劫修盯上'},
  {id:'tombraider',name:'摸金盗墓人',metric:'tombs',levels:[2,6,14],desc:'寻龙分金，专探古陵遗迹',passive:'遗迹与古墓收益提高，易发现暗室',cost:'常沾阴气，心魔值更易浮动'},
  {id:'assassin',name:'暗夜刺客',metric:'assassinations',levels:[2,5,12],desc:'十步杀一人，千里不留行',passive:'首战伤害提高，可执行刺杀与潜入行动',cost:'魔道凶名与恶名积累更快'},
  {id:'dynastyEnvoy',name:'王朝供奉',metric:'dynastyMerit',levels:[10,35,80],desc:'受王朝敕封，食君之禄',passive:'每年领取王朝俸禄，王朝势力对你更为礼遇',cost:'王朝大战时可能收到征召（可拒绝）'},
  {id:'elder',name:'宗门长老',metric:'sectMerit',levels:[40,100,200],desc:'一方宗门的中流砥柱',passive:'每年宗门俸禄与贡献奖励，修炼略增',cost:'宗门敌对势力会把你视作眼中钉'},
  {id:'banditChief',name:'山贼魁首',metric:'robberies',levels:[2,6,14],desc:'占山为王，号令绿林',passive:'定期收到山寨进项，劫掠收益提高',cost:'正道声望受损，正道宗门敌意上升'},
  {id:'teacher',name:'教书隐士',metric:'teachings',levels:[2,5,10],desc:'竹窗茅舍，传道授业亦是修行',passive:'修炼效率与悟性增长提升，心魔更难滋生',cost:'俗务缠身，需分出时间'}
];

const FACTIONS_V3=[
  {id:'sword',name:'剑宗',type:'正道仙门',power:78},
  {id:'alchemy',name:'丹鼎阁',type:'丹道仙门',power:70},
  {id:'wanderer',name:'散修盟',type:'江湖联盟',power:64},
  {id:'demon',name:'幽冥魔宫',type:'魔道巨擘',power:75},
  {id:'dynasty',name:'大胤王朝',type:'凡间皇朝',power:68},
  {id:'demonRace',name:'南疆妖庭',type:'妖族势力',power:72},
  {id:'buddha',name:'西域佛国',type:'佛门净土',power:61}
];

const PERSONALITIES_V3=['重义','阴狠','孤傲','贪财','护短','偏执','淡泊'];
const PERSONALITY_TRAITS={
  '重义':{giftLike:['丹药','灵石'],favorGift:14,desc:'滴水之恩涌泉相报，最恨背信弃义'},
  '阴狠':{giftLike:['功法','毒物'],favorGift:9,desc:'睚眦必报，利益当前容易反目'},
  '孤傲':{giftLike:['剑器','功法'],favorGift:8,desc:'眼高于顶，唯有实力与风骨能令其折服'},
  '贪财':{giftLike:['灵石','丹药'],favorGift:18,desc:'灵石开道最好说话，见利也可能忘义'},
  '护短':{giftLike:['法宝','丹药'],favorGift:12,desc:'极重亲疏，你若伤其亲朋必来寻仇'},
  '偏执':{giftLike:['功法','秘闻'],favorGift:10,desc:'认定之事九牛不回，爱憎都极深'},
  '淡泊':{giftLike:['清茶','山野'],favorGift:7,desc:'看淡名利，喜欢清净与高谈阔论'}
};

const RUMOR_KINDS_V3=[
  {id:'swordBirth',name:'古剑出世',tags:['古剑','异宝'],cred:['确有剑光冲霄','多名散修目睹']},
  {id:'secretOpen',name:'秘境将开',tags:['秘境','遗迹'],cred:['宗门已张贴告示','天机阁推演所得']},
  {id:'elderPass',name:'长老坐化',tags:['洞府','坐化'],cred:['守墓弟子证实','山中灵气溃散']},
  {id:'auction',name:'坊市拍卖',tags:['坊市','拍卖'],cred:['拍卖行正式请帖','百晓生玉简']},
  {id:'beastTide',name:'妖兽潮',tags:['妖潮','凶险'],cred:['边城急报','猎妖队传讯']},
  {id:'evilTrace',name:'邪修踪迹',tags:['邪修','恩怨'],cred:['幸存者口述','魔气残留探查']},
  {id:'caveRift',name:'洞天裂缝',tags:['洞天','灵气'],cred:['有修士误入后脱出','星象异动推演']},
  {id:'demonRelic',name:'上古魔藏',tags:['魔藏','隐秘'],cred:['黑市私下流传','魔门叛徒密信']}
];

const DAO_HEARTS_V3={
  '太上忘情':{desc:'斩断牵绊、澄澈如琉璃，雷劫心魔难侵',qi:.0,atk:1.05,def:1.04,crit:.02,trib:.06},
  '逍遥自在':{desc:'来去由心、不为外物所役，灵气自然随身',qi:.08,atk:1.02,def:1.02,crit:0,trib:.03},
  '杀伐果断':{desc:'剑心通明、出手无滞，攻伐一往无前',qi:.02,atk:1.1,def:.98,crit:.04,trib:.03},
  '厚德载物':{desc:'慈悲济世、道基宽厚，气血绵长',qi:.04,atk:1.0,def:1.09,crit:0,trib:.05}
};

const LEGEND_FLAVORS_V3=[
  '山巅残碑记载的一段古修士生平，非有缘人不可解',
  '当地茶肆老人口耳相传的旧事，牵连着一件失落法器',
  '只有特定月相才会显现的一处小秘境，里面的镇守者仍在沉睡',
  '一位隐居前辈留下的考验，他并不在意挑战者出身与先后',
  '野外修士偶然撞见的异象，附近村民亦有着各自说法',
  '某派遗失多年的山门典籍，流落民间已不知几手'
];

const DEFAULT_RULES_V3={qiDensity:1,talentDensity:1,conflictRate:1,lifespanFlow:1,resourceRichness:1};

function createWorldFactionState(){
  const out={};FACTIONS_V3.forEach(f=>{out[f.id]={id:f.id,name:f.name,power:f.power,prestige:f.power+intBetween(null,-4,4),ally:[],atWar:[],trend:0};});return out;
}
function createDefaultCraftMats(){const m={};MATS_V3.forEach(x=>{m[x.id]=x.role==='引子'?5:4;});return m;}
function createV3Defaults(){
  return {
    version:3,worldSeed:'',rules:{...DEFAULT_RULES_V3},
    worldMonths:1,ageMonths:18*12,currentLoc:'qingshi',homeLoc:'qingshi',freeCardCollapsed:false,lifeWish:'',
    rumors:[],rumorArchive:[],nextRumorSeq:1,
    chronicle:[],worldTrend:{lingchao:0,mozai:0,summary:'天下灵气平稳，各方势力相安无事。'},worldFactions:createWorldFactionState(),
    npcs:[],nextNpcSeq:1,npcInitialized:false,deceasedNpcIds:[],ancestry:[],
    partners:[],disciples:[],mortalDead:false,generation:1,
    standing:{righteous:0,demonic:0,wanderer:5,demonRace:0,dynasty:0,demonExposure:0},
    factionRel:{sword:0,alchemy:0,wanderer:0,demon:0,dynasty:0,demonRace:0,buddha:0},
    demonBuffUntil:0,demonConceal:true,heartDemon:10,daoHeart:{type:'未定',score:0},lifeDeeds:[],
    identities:{},identityStats:{travels:0,beastKills:0,craftsPill:0,craftsEquip:0,craftsTalisman:0,soldPills:0,soldValue:0,tombs:0,assassinations:0,robberies:0,teachings:0,dynastyMerit:0,sectMerit:0},identityHistory:[],
    craftMats:createDefaultCraftMats(),craftSkill:{dan:{lv:1,exp:0},qi:{lv:1,exp:0},fu:{lv:1,exp:0}},customRecipes:[],customItems:[],customEquipTemplates:{},customSeq:1,
    talismanBuffs:{atk:0,def:0,turns:0},worldLegendsDone:[],dynastyWar:false,pendingDraft:null,lastDraftYear:0,lastSalaryYear:0,lastSectSalaryYear:0,lastBanditYear:0,
    notifiedEndings:[],availableEndings:[],roadEvent:null,heartTrialDone:false,lastHeartTrialText:'',customPillBattleUsed:false
  };
}

V3.data={ORIGINS_V3,LEGACY_ORIGINS_V3,ALL_ORIGINS_V3,REGIONS_V3,LOCATIONS_V3,MATS_V3,IDENTITIES_V3,FACTIONS_V3,PERSONALITIES_V3,PERSONALITY_TRAITS,RUMOR_KINDS_V3,DAO_HEARTS_V3,LEGEND_FLAVORS_V3,DEFAULT_RULES_V3};
V3.util={hashSeed,makeRng,pick,intBetween,escH,createDefaultCraftMats,createWorldFactionState};
V3.createV3Defaults=createV3Defaults;
})();
