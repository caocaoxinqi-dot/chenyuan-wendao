/* V3.1 模块一：万象江湖十项新方向数据表（命格星象、雅居风水、论道赌约、跑商、灵宠、藏宝、梦境、话本、灵植、悬赏风云榜） */
(function(){
'use strict';
const V3 = window.V3 || (window.V3 = {});
const escH = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtWan = n => { n=Number(n)||0; const a=Math.abs(n); if(a>=1e8)return (n/1e8).toFixed(2)+'亿'; if(a>=1e4)return (n/1e4).toFixed(1)+'万'; return String(Math.round(n)); };

const MINGGE_DEFS = [
  {id:'tianyi',name:'天乙贵人',rarity:'上格',glyph:'贵',poem:'紫微垂照处，逢凶自化夷。',desc:'贵人缘深厚，更易得人信赖与秘方灵感。',buff:{luck:12,craftAdd:.03,favorMul:.25}},
  {id:'qisha',name:'七杀朝斗',rarity:'凶贵格',glyph:'杀',poem:'杀星临命，百战成钢。',desc:'攻伐凌厉，然锋芒太盛，杀伐时心魔易起。',buff:{atkMul:.12,luck:-3}},
  {id:'tanlang',name:'贪狼入命',rarity:'中格',glyph:'贪',poem:'贪狼逐利，酒色财气皆文章。',desc:'嗅觉敏锐，市井买卖与寻幽探宝更易得手。',buff:{tradeMul:.12,treasureMul:.2}},
  {id:'ziwei',name:'紫微帝星',rarity:'极格',glyph:'帝',poem:'紫微居垣，群曜拱卫。',desc:'天生威仪，攻守兼备，名望与礼遇相随。',buff:{atkMul:.07,defMul:.07,fameMul:.2}},
  {id:'guchen',name:'孤辰寡宿',rarity:'偏格',glyph:'孤',poem:'孤云独鹤，世外清修。',desc:'耐得住寂寞，静修与钻研百艺自有进境。',buff:{qiMul:.06,craftAdd:.04}},
  {id:'huagai',name:'华盖临身',rarity:'文格',glyph:'文',poem:'华盖覆顶，近道文章。',desc:'悟性近玄，炼丹画符与梦境感应更胜一筹。',buff:{craftAdd:.08,dreamBoost:1}},
  {id:'pojun',name:'破军陷阵',rarity:'将格',glyph:'破',poem:'破军所到之处，摧城拔寨。',desc:'攻强守弱，一往无前。',buff:{atkMul:.16,defMul:-.06}},
  {id:'tianji',name:'天机巧星',rarity:'智格',glyph:'机',poem:'机巧藏心，洞幽烛微。',desc:'心思缜密，堪舆藏宝与投料配比常能窥见玄机。',buff:{craftAdd:.05,surveyHint:1}},
  {id:'fude',name:'福德深厚',rarity:'福格',glyph:'福',poem:'厚德载福，岁月静好。',desc:'气血充盈，根基扎实，灾厄面前多一分底气。',buff:{hpMul:.12,defMul:.05,luck:6}},
  {id:'jiesha',name:'劫煞夺魄',rarity:'险格',glyph:'劫',poem:'劫煞临凡，火中取栗。',desc:'富贵险中求，战利品与灵石收获更丰厚。',buff:{atkMul:.06,stoneMul:.22}}
];

const SKY_OMENS = [
  {id:'ziwei',name:'紫微临凡',glyph:'星',desc:'帝星高悬，天下名士辈出，人心向正，修炼亦有清辉相助。',buffText:'灵气修炼效率 +4%，论道辩经气场更稳',qiMul:.04,atkMul:0,craftAdd:.02,debateBonus:1},
  {id:'huoxing',name:'荧惑守心',glyph:'炎',desc:'赤星犯阙，古来兵戈与恩怨多发之兆，江湖争斗愈烈。',buffText:'攻击 +8%，旅行更易遇争斗；心魔易感',qiMul:0,atkMul:.08,craftAdd:0,conflict:1},
  {id:'yueshi',name:'月蚀之夜',glyph:'蚀',desc:'蟾光暂晦，幽影潜行，邪修与鬼物蠢蠢欲动。',buffText:'画符与炼丹稳火 +4%，心魔增长略快',qiMul:0,atkMul:.03,craftAdd:.04,demon:1},
  {id:'lingchao',name:'灵潮望月',glyph:'潮',desc:'天地灵机如海潮拍岸，望月吐纳一日千里。',buffText:'修炼灵气效率 +12%（限时星象）',qiMul:.12,atkMul:0,craftAdd:.03},
  {id:'wenchang',name:'文昌高照',glyph:'昌',desc:'文曲星明，坊间诗会论道频起，匠人与丹师皆思如泉涌。',buffText:'自由投料成功率 +10%，论道牌力 +1',qiMul:0,atkMul:0,craftAdd:.1,debateBonus:1},
  {id:'shaji',name:'白虎衔尸',glyph:'煞',desc:'肃杀之气西来，妖兽躁动，然险中亦有横财。',buffText:'战斗与冒险灵石收益提升，凶险之地危机四伏',qiMul:0,atkMul:.05,craftAdd:0,stoneMul:.2},
  {id:'ganlin',name:'甘露润物',glyph:'霖',desc:'九天甘霖普降，草木疯长，灵兽灵性大增。',buffText:'灵植生长提速、灵宠更易成长，炼丹药效温和',qiMul:.03,atkMul:0,craftAdd:.04,gardenBoost:.35},
  {id:'pinghe',name:'风平海晏',glyph:'宁',desc:'四海无波，坊市车马如织，正宜经商或游历山水。',buffText:'跑商买卖价格更平稳，风险事件略少',qiMul:.02,atkMul:0,craftAdd:.02,calm:1}
];

const FURNISH_DEFS = [
  {id:'putuan',name:'青玉蒲团',glyph:'团',elem:'木',price:180,desc:'温润青玉雕成云纹蒲团，久坐不麻。',buffText:'修炼灵气 +3%',buff:{qiMul:.03}},
  {id:'chal u'.replace(' ',''),name:'紫砂松风茶炉',glyph:'茶',elem:'火',price:220,desc:'红泥小火炉上烹雪煮茶，满室生香。',buffText:'闲情收益提升，炼丹成功率 +3%',buff:{craftAdd:.03,leisure:1}},
  {id:'jianjia',name:'古剑兵器架',glyph:'剑',elem:'金',price:260,desc:'陈列刀剑，寒光凛凛，暗藏肃杀剑意。',buffText:'攻击 +4%',buff:{atkMul:.04}},
  {id:'qipan',name:'楸枰星罗棋盘',glyph:'弈',elem:'土',price:200,desc:'十九路楸枰如周天星宿，落子闻松风。',buffText:'闲情悟道更佳，命格推演添运',buff:{luck:4,leisure:1}},
  {id:'lingquan',name:'灵泉涌泉眼',glyph:'泉',elem:'水',price:420,desc:'引地脉灵泉入洞，水汽氤氲滋润万物。',buffText:'灵植生长加速，心魔渐消',buff:{garden:.2,heartEase:1}},
  {id:'shujia',name:'藏经紫檀架',glyph:'书',elem:'木',price:300,desc:'架上道藏百家杂陈，随手翻阅皆有心得。',buffText:'炼丹画符成功率 +4%，梦境启示更明',buff:{craftAdd:.04,dreamBoost:1}},
  {id:'xianglu',name:'紫铜博山香炉',glyph:'香',elem:'火',price:240,desc:'篆香袅袅如云山，安神定魄去浮躁。',buffText:'心魔滋生减缓，修炼灵气 +2%',buff:{qiMul:.02,heartEase:1}},
  {id:'jinshan',name:'微缩金山盆景',glyph:'山',elem:'金',price:380,desc:'金山银峰错落，暗合藏风聚气之势。',buffText:'气血上限 +6%，跑商添彩头',buff:{hpMul:.06,tradeMul:.06}}
];

const TRADE_GOODS = [
  {id:'lingcha',name:'云雾灵茶',unit:'饼',base:28,elem:'木',desc:'清神醒脑，南方茶山所产，北地价高。',reg:{mortal:.95,central:1.0,eastsea:1.08,nanjiang:.7,beiyuan:1.5,west:1.35,qinghuang:.85,centralWest:1.2}},
  {id:'chouduan',name:'天蚕丝法衣料',unit:'匹',base:75,elem:'木',desc:'轻薄坚韧，坊市绣娘与仙城贵妇争相求购。',reg:{mortal:.85,central:1.05,eastsea:1.1,beiyuan:1.35,west:1.2,qinghuang:1.1,nanjiang:.8}},
  {id:'zhusha_k',name:'上等辰州朱砂',unit:'匣',base:42,elem:'火',desc:'画符炼丹皆需，各地丹鼎房常年收购。',reg:{central:1.15,mortal:1.05,nanjiang:.72,eastsea:1.12,beiyuan:1.28,west:1.1,qinghuang:.9}},
  {id:'linggu',name:'灵谷香米',unit:'石',base:16,elem:'土',desc:'凡人王朝与仙家灵厨的主粮，兵荒时价格飞涨。',reg:{mortal:.75,central:1.0,beiyuan:1.35,west:1.25,nanjiang:1.15,qinghuang:1.2,eastsea:1.05}},
  {id:'shoupi',name:'灵兽皮毛',unit:'张',base:55,elem:'木',desc:'青荒与北原猎户手中易得，仙城与佛国销路极好。',reg:{qinghuang:.7,beiyuan:.68,nanjiang:.82,central:1.32,mortal:1.2,eastsea:1.22,west:1.18}},
  {id:'yaodan_m',name:'妖丹原石',unit:'枚',base:130,elem:'火',desc:'炼丹硬通货，南疆与东海产地便宜，中原溢价高。',reg:{nanjiang:.74,eastsea:.82,qinghuang:.86,central:1.28,beiyuan:1.15,west:1.2,mortal:1.25}},
  {id:'zhenzhu',name:'深海夜明珠蚌珠',unit:'颗',base:160,elem:'水',desc:'东海渔人采自深海，内陆王公贵族愿出重金。',reg:{eastsea:.62,mortal:1.15,central:1.3,beiyuan:1.48,west:1.42,nanjiang:1.12,qinghuang:1.2}},
  {id:'xiangliao',name:'西域龙涎香料',unit:'盒',base:95,elem:'火',desc:'佛国香料与熏香，越过沙漠商路后身价倍增。',reg:{west:.68,central:1.22,mortal:1.18,eastsea:1.25,beiyuan:1.3,nanjiang:.95,qinghuang:1.05}},
  {id:'han tie'.replace(' ',''),name:'北原寒铁锭',unit:'锭',base:88,elem:'金',desc:'北原冰原特产精铁，铸剑师的心头好。',reg:{beiyuan:.65,central:1.28,mortal:1.2,qinghuang:1.12,nanjiang:1.3,eastsea:1.15,west:1.08}},
  {id:'yinsha',name:'幽冥阴砂石',unit:'袋',base:110,elem:'水',desc:'黄泉裂隙所出阴寒之石，魔宫与鬼修重金求购。',reg:{youming:.65,central:1.22,west:1.28,beiyuan:1.12,mortal:1.35,eastsea:1.2,nanjiang:1.1}},
  {id:'penglai_licao',name:'蓬莱灵芝仙草',unit:'株',base:210,elem:'木',desc:'海外仙岛灵药，中原与西域药商趋之若鹜。',reg:{eastsea:.7,central:1.3,mortal:1.32,west:1.28,beiyuan:1.38,nanjiang:1.05,qinghuang:1.0}},
  {id:'xingmu',name:'天外陨星木',unit:'块',base:320,elem:'金',desc:'天外星墟偶落的星木，炼器大师愿一掷千金。',reg:{tianwai:.62,central:1.35,mortal:1.4,beiyuan:1.32,west:1.3,eastsea:1.25,qinghuang:1.2}}
];

const PET_SPECIES = [
  {id:'lang',name:'青风狼',glyph:'狼',price:180,baseAtk:14,elem:'风',skill:'疾风扑击',passiveText:'出战时攻击 +5%，每回合概率扑咬敌寇',locHints:['zhulin','gujian','huangsha'],color:'green'},
  {id:'hu',name:'赤火狐',glyph:'狐',price:260,baseAtk:18,elem:'火',skill:'赤焰灵袭',passiveText:'出战时暴击与攻击提升，喷吐狐火伤敌',locHints:['wanyao','danxia','wushi'],color:'red'},
  {id:'gui',name:'玄甲灵龟',glyph:'龟',price:240,baseAtk:9,elem:'水',skill:'玄甲护主',passiveText:'出战时防御提升，常为主人撑起护体灵盾',locHints:['tinglan','xuanbing','hanyuan'],color:'ink'},
  {id:'he',name:'碧羽灵鹤',glyph:'鹤',price:300,baseAtk:12,elem:'风',skill:'鹤唳清心',passiveText:'出战时灵力回复与修炼灵气效率提升',locHints:['taiyi','penglai','tianshu'],color:'green'},
  {id:'shu',name:'吞金寻宝鼠',glyph:'鼠',price:160,baseAtk:7,elem:'金',skill:'觅宝嗅觉',passiveText:'战斗与探索后更易发现额外灵石和材料',locHints:['wushi','luojing','huangsha'],color:'gold'},
  {id:'yuan',name:'灵木猿',glyph:'猿',price:200,baseAtk:13,elem:'木',skill:'灵猿掷果',passiveText:'灵植园长势更佳，出战时投掷灵果伤敌',locHints:['wanyao','zhulin','buzhai'],color:'green'},
  {id:'mao',name:'幽冥影猫',glyph:'影',price:320,baseAtk:22,elem:'幽',skill:'暗影蚀魂',passiveText:'出战时攻击可观，夜间与险地杀伤力更强',locHints:['youminghe','huangquan','xiuluo'],color:'red'},
  {id:'qilin',name:'小麒麟',glyph:'麟',price:1880,baseAtk:32,elem:'瑞',skill:'祥瑞雷泽',passiveText:'瑞兽呈祥，攻防气血与炼丹皆有小成加成',locHints:['xingxu','xianyun','leiyin'],color:'gold'}
];

const TREASURE_KINDS = [
  {id:'hermit',name:'前辈坐化遗藏',poemHint:'背山面水处，松鹤守孤坟',surveys:['南麓向阳、紧邻溪流的土坡','北坡风口、寸草不生的乱石岗','绝巅云海之上的孤松崖顶'],surveyIdx:0,rewardMult:1.0},
  {id:'sword',name:'古剑仙封存剑冢',poemHint:'金戈藏于坎水，剑气指向西方',surveys:['东侧竹林下的古井旁','西侧临水断崖的凹洞内','正南集市牌楼的地底'],surveyIdx:1,rewardMult:1.25},
  {id:'ship',name:'沉没宝船遗骸',poemHint:'潮汐退尽，双礁如门夹碧湾',surveys:['外海深水无风带的暗礁','海湾内侧两片礁石夹峙的浅滩','高山湖泊的湖心小岛'],surveyIdx:1,rewardMult:1.15},
  {id:'vault',name:'上古丹宗秘库',poemHint:'三足鼎立之地，朱雀守着玄武门',surveys:['形如三足香炉的山坳正北缺口','平坦四方麦田的中央','东北雷火焚烧过的焦土'],surveyIdx:0,rewardMult:1.4}
];
const WUXING_ARR = ['金','木','水','火','土'];
const WUXING_SHENG = {金:'水',水:'木',木:'火',火:'土',土:'金'};

const DREAM_SCENES = [
  {key:'pastLord',title:'前世回响 · 仙门残灯',icon:'灯',text:'烛火青白，你梦见自己高坐云端仙门，殿下三千弟子俯首。一位白眉老者递来半卷残经叹道：“道友，当年你执着于飞升，可曾后悔？”',choices:[
    {label:'接过残经静心参悟',desc:'修为提升当前上限 30%，获得 1 枚前世记忆碎片',fx:{qiPct:.3,frag:1}},
    {label:'答「昨日种种，皆成今我」',desc:'道心澄明，心魔降低 12 点，散修口碑提升',fx:{heart:-12,repWanderer:4}},
    {label:'吹灭残灯，醒来便好',desc:'不惊不扰，恢复全部精力并获得少许灵石',fx:{energy:100,stones:80}}]},
  {key:'futureSelf',title:'太虚一瞥 · 未来道影',icon:'镜',text:'云海镜湖中映出一个模样与你相仿、却威压如渊的身影。那“未来的你”只说了四个字：“勿忘初心。”镜湖深处泛起金色涟漪。',choices:[
    {label:'凝视镜湖参悟气机',desc:'当前修为 +25%，灵气运转更圆融',fx:{qiPct:.25}},
    {label:'追问一场即将到来的机缘',desc:'自动验明一条未决传闻的真伪（梦中启示）',fx:{revealRumor:true}},
    {label:'向镜中人讨一份护身造化',desc:'气血上限永久微调并恢复满气血，得星髓砂',fx:{healFull:true,mat:'xingzhu',matN:2}}]},
  {key:'goldenBook',title:'无字天书 · 月下翻卷',icon:'书',text:'月光凝成一本无字古书，书页哗哗作响，每一页都是天地法则的纹路。你伸手触碰，指尖传来温润的暖意。',choices:[
    {label:'以神识描摹丹道篇',desc:'炼丹熟练度提升，并随机获得 3 份药性素材',fx:{craftExp:'dan',mats:3}},
    {label:'以神识描摹炼器画符篇',desc:'炼器与画符熟练度同时提升',fx:{craftExp:'qifu'}},
    {label:'合上书页，枕月而眠',desc:'心魔 -8，恢复精力，得一缕清梦好运',fx:{heart:-8,energy:100,luck:6}}]},
  {key:'seaFairy',title:'海上仙山 · 蓬莱钓鳌',icon:'鳌',text:'你化作一介渔翁坐在孤舟之上，海面烟波浩渺。一位骑鲸仙人邀你对酌，笑问：“世间最难得之物是什么？”',choices:[
    {label:'答「知己与真心」',desc:'与在世好友或道侣的情谊加深，默契增长',fx:{favorAll:8,partnerBond:true}},
    {label:'答「逍遥与自在」',desc:'道心向逍遥自在倾斜，灵石随缘而得',fx:{dao:'逍遥自在',stones:120}},
    {label:'答「长生与大道」',desc:'修为 +35%，但心中平添 4 点心魔执念',fx:{qiPct:.35,heart:4}}]},
  {key:'bloodMirror',title:'心魔幻渊 · 旧日阴影',icon:'渊',text:'梦里重回你做过的那些两难抉择，无数双眼睛在暗处看着你。一个声音低语：“你走的路，究竟是对是错？”',choices:[
    {label:'坦然面对，一一铭记',desc:'接纳过往，道心更坚（厚德载物），心魔 -15',fx:{heart:-15,dao:'厚德载物'}},
    {label:'挥剑斩碎幻象',desc:'以杀止念，道心向杀伐果断转变，攻击感悟 +20% 修为',fx:{dao:'杀伐果断',qiPct:.2,heart:2}},
    {label:'不问对错，拂袖而去',desc:'道心向太上忘情或逍遥转变，心魔 -6',fx:{dao:'逍遥自在',heart:-6}}]}
];

const CROP_DEFS = [
  {id:'qingling_miao',name:'青灵草苗',matId:'qingling',months:4,seedPrice:18,glyph:'草',desc:'最常见的基础灵草，炼丹稳火调和少不了它。'},
  {id:'ganlu_miao',name:'甘露灵藤',matId:'ganlu',months:5,seedPrice:26,glyph:'藤',desc:'藤尖凝结甘露，是极佳的药引素材。'},
  {id:'huozao_miao',name:'火灵枣苗',matId:'huozao',months:6,seedPrice:32,glyph:'枣',desc:'果熟时鲜红似火，性温热，补益阳气。'},
  {id:'hansui_miao',name:'寒髓花苗',matId:'hansui',months:7,seedPrice:38,glyph:'莲',desc:'花瓣凝结寒髓，性寒，可制清心解毒灵丹。'},
  {id:'xuezhi_miao',name:'赤血芝菌棒',matId:'xuezhi',months:8,seedPrice:46,glyph:'芝',desc:'生于腐木赤芝，气血药性醇厚。'},
  {id:'yuehua_miao',name:'月华昙花',matId:'yuehua',months:9,seedPrice:58,glyph:'昙',desc:'只在月夜绽放，采集月华凝露。'},
  {id:'longxue_miao',name:'龙血藤根',matId:'longxueguo',months:11,seedPrice:85,glyph:'龙',desc:'藤汁如龙血，结出珍稀龙血果，价值不菲。'},
  {id:'xingzhu_miao',name:'星髓砂晶簇',matId:'xingzhu',months:12,seedPrice:95,glyph:'星',desc:'并非凡植，乃星髓晶簇伴生灵土，可收获星髓砂。'}
];

const DEBATE_TOPICS = [
  {id:'tiandao',title:'天道究竟无情还是有情？',a:'天道无情，圣人当效法天地不徇私',b:'天道有情，生生不息方为大仁',c:'天道无亲常与善人，重在自修'},
  {id:'mogong',title:'魔功可否用来济世？',a:'功法无正邪，用之正则正',b:'魔功蚀心，不可不慎，当封禁',c:'力量终归为末，持剑之心为本'},
  {id:'jianshou',title:'剑修当先练剑还是先修心？',a:'剑未利而先言心，不过空谈',b:'心剑合一，心不正则剑易邪',c:'剑心互证，行走江湖自见分晓'},
  {id:'chang sheng'.replace(' ',''),title:'长生久视与红尘烟火孰重？',a:'朝闻道夕死可矣，长生是道基',b:'若无红尘牵绊，长生只是孤坟',c:'春有百花秋有月，活在当下即可'},
  {id:'yaoren',title:'妖族与人族能否真正共存？',a:'非我族类其心必异，当划界而治',b:'万物有灵皆有道性，可订盟共存',c:'强者为尊，共存需以实力为后盾'},
  {id:'dandao',title:'丹道重在灵药还是重在火候？',a:'巧妇难为无米炊，主药药性为王',b:'无根水不沸，火候引子才是灵魂',c:'君臣佐使各司其职，平衡最难得'}
];

const DEBATE_CARDS = [
  {id:'ren',name:'仁者爱人',power:4,beats:'wei',motto:'以德服人，春风化雨'},
  {id:'wei',name:'威势服众',power:5,beats:'ji',motto:'大势如雷霆，荡平异议'},
  {id:'ji',name:'机锋巧辩',power:4,beats:'ren',motto:'四两拨千斤，直指逻辑破绽'},
  {id:'qing',name:'至情动天',power:5,beats:'kong',motto:'以自身亲历动情晓理'},
  {id:'kong',name:'空性寂照',power:3,beats:'jian',motto:'本来无一物，何处惹尘埃'},
  {id:'jian',name:'剑心通明',power:6,beats:'ren',motto:'一剑破万法，道在剑锋上'}
];

const BOUNTY_TEMPLATE_NAMES = [
  {title:'黑风岭劫道邪修',faction:'wanderer',crime:'拦路劫掠过往商客'},
  {title:'血衣堂叛逃执事',faction:'demon',crime:'以邪法祭炼生人精血'},
  {title:'盗掘古墓的摸金邪徒',faction:'none',crime:'毁人祖坟、贩卖陪葬冥器'},
  {title:'纵火烧山的妖修狂徒',faction:'demonRace',crime:'为夺灵草纵火焚毁整片山林'},
  {title:'假冒仙门行骗的骗子',faction:'none',crime:'兜售假丹假药致多人走火入魔'}
];

V3.v31d = {MINGGE_DEFS,SKY_OMENS,FURNISH_DEFS,TRADE_GOODS,PET_SPECIES,TREASURE_KINDS,WUXING_ARR,WUXING_SHENG,DREAM_SCENES,CROP_DEFS,DEBATE_TOPICS,DEBATE_CARDS,BOUNTY_TEMPLATE_NAMES,escH,fmtWan};
})();
