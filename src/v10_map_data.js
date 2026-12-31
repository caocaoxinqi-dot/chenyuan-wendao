(function(){
'use strict';
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|v10map|' + String(key)) / 4294967296; }

const CORE_TYPES = ['仙城','禁地','荒野','宗门遗址','黑市','深渊','远古战场','隐藏洞府'];
const ENV = {
  qingming:{ id:'qingming', name:'青冥剑界', glyph:'剑', color:'#2f5d7c', danger:1, type:'修仙',
    law:'剑为骨，意斩界。剑意不足者拔剑即伤。',
    rule:'剑意蚀骨', ruleDesc:'每行一程受剑意刮骨，气血 -1；剑类遗物与剑心通明套可减轻。',
    moveHp:1, heartPerMove:0, timeCost:1, stoneBonus:0.05, lootBonus:0.06, enemyPower:1.0,
    resources:['青冥剑髓','断锋寒铁'], hazards:['游荡剑傀','禁地剑灵','深渊剑煞'], lootBias:'遗物', rewardItem:'cur_qingming_jing' },
  yaogu:{ id:'yaogu', name:'万妖古界', glyph:'妖', color:'#5c6b2f', danger:2, type:'妖族',
    law:'血脉为尊，弱者只配做饵。',
    rule:'妖瘴侵心', ruleDesc:'古林妖瘴缠身，每行一程气血 -1、心魔 +1；清心类宝物可抵御。',
    moveHp:1, heartPerMove:1, timeCost:1, stoneBonus:0.1, lootBonus:0.08, enemyPower:1.05,
    resources:['妖血神晶','古林道果'], hazards:['妖庭巡猎','千年树妖','血藤缠身'], lootBias:'奇物', rewardItem:'cur_yaoyue_ling' },
  xingxu:{ id:'xingxu', name:'星墟残界', glyph:'星', color:'#3d3f73', danger:2, type:'科技',
    law:'引力错乱，星辰为薪。走错一步就坠入星海。',
    rule:'引力错乱', ruleDesc:'星路难行，每次赶路耗时 2 月；星象宝物可缩短星路。',
    moveHp:0, heartPerMove:0, timeCost:2, stoneBonus:0.15, lootBonus:0.1, enemyPower:1.05,
    resources:['星髓神铁','陨星核'], hazards:['星骸巨神','引力乱流','坠星火'], lootBias:'遗物', rewardItem:'cur_xingpan' },
  huangquan:{ id:'huangquan', name:'幽冥黄泉界', glyph:'冥', color:'#5a3b4a', danger:3, type:'诡秘',
    law:'生死有账，渡口认约。借来的命要还。',
    rule:'生死有账', ruleDesc:'阴气侵体，每行一程气血 -2、心魔 +1；渡魂类宝物可压阴气。',
    moveHp:2, heartPerMove:1, timeCost:1, stoneBonus:0.12, lootBonus:0.12, enemyPower:1.1,
    resources:['黄泉幽晶','彼岸花种'], hazards:['黄泉阴差','忘川水鬼','阴兵巡夜'], lootBias:'传承', rewardItem:'cur_huangquan_yin' },
  taichu:{ id:'taichu', name:'太初帝界', glyph:'帝', color:'#7a5a22', danger:3, type:'神话',
    law:'帝威如狱，一言成法。残诏仍在四方回荡。',
    rule:'帝威如狱', ruleDesc:'残诏压身，每行一程气血 -1，界内敌势更盛；帝诏类宝物可借帝威。',
    moveHp:1, heartPerMove:0, timeCost:1, stoneBonus:0.2, lootBonus:0.14, enemyPower:1.15,
    resources:['太初帝血','残诏金简'], hazards:['守诏者','帝威反噬','残诏禁卫'], lootBias:'传承', rewardItem:'cur_dizhao_jian' },
  wugou:{ id:'wugou', name:'无垢佛界', glyph:'佛', color:'#8a6a2b', danger:2, type:'神域',
    law:'因果如镜，梵音度世。心尘未净者见沙。',
    rule:'梵音洗心', ruleDesc:'佛光压制杀伐，界内战斗敌势 +5%；休整时心魔额外 -4，气血多回一成。',
    moveHp:0, heartPerMove:0, timeCost:1, stoneBonus:0.08, lootBonus:0.08, enemyPower:1.05,
    resources:['菩提圣露','无垢莲籽'], hazards:['无相心魔','护法金身','问心幻境'], lootBias:'奇物', rewardItem:'cur_puti_zhu' },
  jiashi:{ id:'jiashi', name:'机甲残界', glyph:'甲', color:'#4a5a66', danger:2, type:'科技机甲',
    law:'钢铁为躯，算力为神。机甲只认编号。',
    rule:'钢铁禁区', ruleDesc:'巡逻机甲扫射，每行一程气血 -1；机甲类钥匙与宝物可骗过扫描。',
    moveHp:1, heartPerMove:0, timeCost:1, stoneBonus:0.12, lootBonus:0.08, enemyPower:1.05,
    resources:['寒晶装甲','机巧核心'], hazards:['巡逻机甲','自动炮塔','失控无人机'], lootBias:'神秘钥匙', rewardItem:'cur_jijia_xin' },
  mofa:{ id:'mofa', name:'浮空魔法学院', glyph:'法', color:'#5b4a8a', danger:1, type:'魔法',
    law:'言灵成律，契约高于血脉。许愿必付代价。',
    rule:'言灵契约', ruleDesc:'每行一程可能被契约记名；契约类宝物可免代价，界内奇遇与藏宝图更多。',
    moveHp:0, heartPerMove:0, timeCost:1, stoneBonus:0.1, lootBonus:0.12, enemyPower:1.0,
    resources:['魔晶','契约羊皮'], hazards:['星塔执法者','失控魔像','言灵反噬'], lootBias:'藏宝图', rewardItem:'cur_qiyue_bi' },
  honghuang:{ id:'honghuang', name:'洪荒凶界', glyph:'荒', color:'#6b3f2a', danger:3, type:'洪荒',
    law:'力量即道理，凶兽不与人讲价。',
    rule:'凶兽血煞', ruleDesc:'凶煞扑面，每行一程气血 -2；界内战斗敌势 +10%，但猎获与材料翻倍。',
    moveHp:2, heartPerMove:0, timeCost:1, stoneBonus:0.18, lootBonus:0.15, enemyPower:1.1,
    resources:['凶兽精血','补天石屑'], hazards:['洪荒凶兽','血煞风暴','兽群踩踏'], lootBias:'遗物', rewardItem:'cur_buxie_gu' },
  wudao:{ id:'wudao', name:'武道天阶', glyph:'武', color:'#8a3b2a', danger:1, type:'武道',
    law:'拳脚即真理，天阶不认出身。登几阶，天下认几阶。',
    rule:'天阶重压', ruleDesc:'天阶压身，每行一程气血 -1；武碑拓印收益更高，战斗收获更多灵石。',
    moveHp:1, heartPerMove:0, timeCost:1, stoneBonus:0.12, lootBonus:0.06, enemyPower:1.0,
    resources:['龙纹铁骨','武道碑拓'], hazards:['天阶守擂人','武盟追兵','断骨劲风'], lootBias:'传承', rewardItem:'cur_wudao_bei' },
  shikong:{ id:'shikong', name:'时之裂隙', glyph:'时', color:'#3f6b6b', danger:3, type:'时空',
    rule:'时序错位', ruleDesc:'时间在此打结，每次赶路耗时 2 月；时砂类宝物可回溯一次失误，奇遇更易出现。',
    law:'时间在此打结。走得越快，老得越慢。',
    moveHp:0, heartPerMove:0, timeCost:2, stoneBonus:0.16, lootBonus:0.14, enemyPower:1.1,
    resources:['时砂','逆命针'], hazards:['守时者','时序乱流','旧我残影'], lootBias:'藏宝图', rewardItem:'cur_shisha_ping' },
  haiyang:{ id:'haiyang', name:'深海古殿', glyph:'海', color:'#2a4f6b', danger:2, type:'海洋神域',
    law:'潮汐有信，深海无光。古殿认血不认人。',
    rule:'潮汐水压', ruleDesc:'水压碾骨，每行一程气血 -1；水系灵药与珍珠收益更高，避水类钥匙可减伤。',
    moveHp:1, heartPerMove:0, timeCost:1, stoneBonus:0.12, lootBonus:0.1, enemyPower:1.05,
    resources:['深海明珠','龙涎香'], hazards:['潮汐卫','深海蛟鲨','古殿水鬼'], lootBias:'奇物', rewardItem:'cur_haihun_zhu' },
  xuwang:{ id:'xuwang', name:'虚妄之镜', glyph:'镜', color:'#6a5a7a', danger:3, type:'诡秘',
    law:'镜中映出你想要的一生。待久难辨真假。',
    rule:'镜心迷障', ruleDesc:'镜影惑心，每行一程心魔 +1；斩心类宝物可免疫，镜中宝箱真假难辨。',
    moveHp:0, heartPerMove:1, timeCost:1, stoneBonus:0.14, lootBonus:0.14, enemyPower:1.1,
    resources:['虚妄镜片','真我尘'], hazards:['镜中影','守镜人','真假幻境'], lootBias:'神秘钥匙', rewardItem:'cur_xuwang_jing' }
};

const RAW = {
  qingming:{ prefix:'qm', special:{ key:'spring', name:'洗剑灵池', type:'灵脉', danger:2, resource:'青冥剑髓', hazard:'池底剑影', desc:'剑修洗剑养意的灵池，池水能照出剑心瑕疵。' }, locs:[
    ['city','青冥剑城','仙城',1,true,'青冥剑髓','城卫盘查','飞剑如虹的剑修仙城，城门悬着万柄认主古剑。',''],
    ['wild','断锋荒原','荒野',2,false,'断锋寒铁','游荡剑傀','断剑插满赤土，风过时万刃齐鸣。',''],
    ['sect','万剑宗遗址','宗门遗址',3,false,'青冥剑髓','残阵剑意','剑宗山门只剩半座试剑台，碑上剑痕仍能伤人。',''],
    ['market','剑影黑市','黑市',2,false,'断锋寒铁','黑市剑客','夜里才开的地下剑市，赃剑与残页都敢摆上桌。',''],
    ['forbidden','葬剑禁地','禁地',4,false,'青冥剑髓','禁地剑灵','历代剑主埋剑之地，踏入者先受万剑问心。','d_wanjian'],
    ['abyss','无底剑渊','深渊',5,false,'断锋寒铁','深渊剑煞','深渊里倒悬着无数断剑，剑气像潮水一样往上涌。',''],
    ['battlefield','古剑战场','远古战场',4,false,'青冥剑髓','古剑残魂','上古剑修陨落之处，残剑至今还在自行厮杀。',''],
    ['hidden','剑心洞府','隐藏洞府',3,false,'青冥剑髓','守府剑灵','藏在剑鸣崖后的洞府，只有听懂剑鸣的人找得到门。','']
  ]},
  yaogu:{ prefix:'yg', special:{ key:'spring', name:'妖月灵泉', type:'灵脉', danger:2, resource:'古林道果', hazard:'泉中妖影', desc:'月圆时泉水泛银光，妖族幼崽在此饮泉开智。' }, locs:[
    ['city','白鹿妖城','仙城',1,true,'妖血神晶','妖卫盘问','白鹿君坐镇的妖城，街边摊贩卖的是带血灵晶。',''],
    ['wild','古林猎场','荒野',2,false,'古林道果','古林猎妖','古木遮天，猎场里分不清谁是猎人谁是饵。',''],
    ['sect','妖庭旧殿','宗门遗址',3,false,'妖血神晶','旧殿妖灵','妖庭迁都后留下的旧殿，柱上还刻着百妖盟誓。',''],
    ['market','兽骨黑市','黑市',2,false,'妖血神晶','兽骨贩子','兽骨搭成的黑市，妖族与人修在这里只认灵石。',''],
    ['forbidden','万妖禁谷','禁地',4,false,'古林道果','禁谷妖王','妖王闭关的禁谷，谷口白骨堆成了路标。',''],
    ['abyss','血藤深渊','深渊',5,false,'妖血神晶','血藤绞杀','血藤从渊底伸上来，像有生命一样拖人下去。','d_xuechi'],
    ['battlefield','百兽古战场','远古战场',4,false,'妖血神晶','百兽残魂','上古妖庭与凶兽搏杀之地，兽吼至今未散。',''],
    ['hidden','白鹿洞府','隐藏洞府',3,false,'古林道果','守府白鹿','白鹿君得道前的洞府，只有心怀善意者能入。','']
  ]},
  xingxu:{ prefix:'xx', special:{ key:'observatory', name:'天枢观星台', type:'观星台', danger:2, resource:'陨星核', hazard:'星轨乱流', desc:'观星者残部留下的高台，能借星轨看清界域路线。' }, locs:[
    ['city','观星者营地','仙城',1,true,'陨星核','星尘辐射','观星者残部最后的营地，穹顶刻满迁徙星图。',''],
    ['wild','陨星荒原','荒野',2,false,'星髓神铁','坠星余火','陨星碎片铺满荒原，夜里会自己发出低鸣。',''],
    ['sect','星轨观测站','宗门遗址',3,false,'陨星核','失控星仪','残破观测站里，星仪还在固执地追着一颗死星。',''],
    ['market','星骸黑市','黑市',2,false,'星髓神铁','星骸贩子','拆星骸卖零件的黑市，摊主都戴着防辐射面罩。',''],
    ['forbidden','坠星禁域','禁地',4,false,'陨星核','坠星火雨','禁域里常年下着火雨，每一滴都能烧穿法器。',''],
    ['abyss','引力深渊','深渊',5,false,'星髓神铁','引力撕扯','深渊把光都吸弯了，靠近时连影子都会被拉长。','d_xingxu'],
    ['battlefield','星神古战场','远古战场',4,false,'陨星核','星神残念','星骸巨神与古仙搏杀后留下的碎陆战场。',''],
    ['hidden','星核洞府','隐藏洞府',3,false,'星髓神铁','守府星灵','藏在一颗半熄星核里的洞府，入口随时间漂移。','']
  ]},
  huangquan:{ prefix:'hq', special:{ key:'ferry', name:'奈何古渡', type:'古渡', danger:3, resource:'黄泉幽晶', hazard:'渡口阴风', desc:'黄泉唯一的渡口，纸船与魂灯在黑色河面上排队。' }, locs:[
    ['city','黄泉鬼市','仙城',1,true,'黄泉幽晶','阴差巡查','阴阳交界的鬼市，活人用灵石，死人用执念交易。',''],
    ['wild','彼岸花原','荒野',2,false,'彼岸花种','花海迷魂','彼岸花开成海，花香会把活人的魂引出体外。',''],
    ['sect','渡主旧祠','宗门遗址',3,false,'黄泉幽晶','旧祠判官','上一任渡主留下的祠堂，案上旧账还没合上。','d_lunhui'],
    ['market','无灯黑市','黑市',2,false,'彼岸花种','无灯鬼商','没有灯的黑市，买主全靠摸黑认货，真假各安天命。',''],
    ['forbidden','轮回禁地','禁地',4,false,'黄泉幽晶','轮回幻象','禁地里能看见自己每一世的死法，看多了就回不去。',''],
    ['abyss','忘川深渊','深渊',5,false,'彼岸花种','忘川水鬼','忘川水在渊底倒流，落水者会忘记自己的名字。',''],
    ['battlefield','阴兵古战场','远古战场',4,false,'黄泉幽晶','阴兵残阵','阴兵至今还在列阵，等一个永远不会来的军令。',''],
    ['hidden','渡魂洞府','隐藏洞府',3,false,'彼岸花种','守府魂灯','摆渡人藏私的洞府，灯下压着半张旧船契。','']
  ]},
  taichu:{ prefix:'tc', special:{ key:'platform', name:'太初帝台', type:'帝台', danger:3, resource:'太初帝血', hazard:'帝威压顶', desc:'太初仙帝登台封禅之处，石阶上还留着万仙跪痕。' }, locs:[
    ['city','太初帝城','仙城',1,true,'太初帝血','帝卫盘查','帝庭残念守着的旧都，城门匾额只剩半个帝字。',''],
    ['wild','残诏荒原','荒野',2,false,'残诏金简','残诏风刃','荒原上飘着碎诏，每一片都写着半句律令。',''],
    ['sect','帝庭旧宫','宗门遗址',3,false,'太初帝血','守宫帝傀','帝庭旧宫空悬半空，玉阶尽头还亮着一盏长明灯。',''],
    ['market','玉阶黑市','黑市',2,false,'残诏金简','黑市诏贩','旧宫脚下的黑市，连帝庭旧物都敢论斤卖。',''],
    ['forbidden','葬仙禁地','禁地',4,false,'太初帝血','葬仙残阵','仙帝亲手封禁的葬仙之地，棺中仙骸仍有威压。','d_zangxian'],
    ['abyss','帝陵深渊','深渊',5,false,'残诏金简','帝陵守灵','帝陵地宫深处的裂缝，帝血化作暗河在下面流。',''],
    ['battlefield','万仙古战场','远古战场',4,false,'太初帝血','万仙残魂','万仙陨落之战场，残兵与帝诏碎片埋了满山。','d_xiandi'],
    ['hidden','帝诏洞府','隐藏洞府',3,false,'残诏金简','守诏金灵','藏在残诏后的洞府，据说只有读懂诏文的人能进。','']
  ]},
  wugou:{ prefix:'wg', special:{ key:'pagoda', name:'舍利佛塔', type:'佛塔', danger:2, resource:'菩提圣露', hazard:'塔中梵音', desc:'七层佛塔供着一枚古佛舍利，塔铃声能洗净心魔。' }, locs:[
    ['city','无垢莲城','仙城',1,true,'菩提圣露','莲池戒律','莲池环绕的佛城，街上僧人与散修同桌吃素面。',''],
    ['wild','梵音荒原','荒野',2,false,'无垢莲籽','荒原梵音','风吹过荒原会带起梵音，听久了会忘记自己要去哪。',''],
    ['sect','古佛遗址','宗门遗址',3,false,'菩提圣露','残佛金身','古佛坐化之地，断壁上还留着半卷经文。',''],
    ['market','尘心黑市','黑市',2,false,'无垢莲籽','黑市僧侣','佛城背面的黑市，卖的是破戒之物与旧年香火。',''],
    ['forbidden','问心禁地','禁地',4,false,'菩提圣露','问心古佛','踏入禁地先被古佛问心，答错一句便见心魔。',''],
    ['abyss','无明深渊','深渊',5,false,'无垢莲籽','无明业火','深渊里烧着无明业火，照见的全是人心暗处。',''],
    ['battlefield','护法古战场','远古战场',4,false,'菩提圣露','护法残魂','古佛护法战死之处，金刚残躯还守着半截佛幡。',''],
    ['hidden','莲池洞府','隐藏洞府',3,false,'无垢莲籽','守池莲灵','莲池水底的洞府，池心那朵白莲永远不谢。','d_wugou']
  ]},
  jiashi:{ prefix:'js', special:{ key:'tower', name:'天轨信号塔', type:'信号塔', danger:2, resource:'机巧核心', hazard:'塔顶电浆', desc:'残存军团的中继塔，塔顶蓝光能短暂骗过巡逻机甲。' }, locs:[
    ['city','铁壁据点','仙城',1,true,'机巧核心','据点安检','军团残部与废铁商队共居的据点，进门先验编号。',''],
    ['wild','废铁荒原','荒野',2,false,'寒晶装甲','废铁拾荒者','报废机甲堆成山，拾荒者为了块好核心能拼命。',''],
    ['sect','军团旧厂','宗门遗址',3,false,'机巧核心','守厂机兵','军团旧厂流水线还在转，造出来的机兵却已失控。','d_jijia'],
    ['market','黑匣黑市','黑市',2,false,'寒晶装甲','黑匣贩子','黑匣黑市只收硬通货，买卖双方都戴着屏蔽面罩。',''],
    ['forbidden','禁械区','禁地',4,false,'机巧核心','禁械机群','禁械区的机群见活物就开火，地面埋着电磁雷。',''],
    ['abyss','熔炉深渊','深渊',5,false,'寒晶装甲','熔炉炉心','旧厂排渣形成的熔炉深渊，渊底炉心至今未熄。',''],
    ['battlefield','钢骸古战场','远古战场',4,false,'机巧核心','钢骸残兵','机甲军团覆灭之地，钢骸残兵还在执行最后命令。',''],
    ['hidden','零号机库','隐藏洞府',3,false,'寒晶装甲','零号守卫','编号零号的原型机库，入口藏在信号塔阴影里。','']
  ]},
  mofa:{ prefix:'mf', special:{ key:'observatory', name:'星轨观测台', type:'观星台', danger:2, resource:'契约羊皮', hazard:'星塔监视', desc:'学院最高处的观测台，星轨每转一格就能看见一条新契约。' }, locs:[
    ['city','星塔浮城','仙城',1,true,'契约羊皮','星塔门禁','悬空而建的魔法学院城，飞毯与书灵在塔间穿梭。',''],
    ['wild','失控浮岛','荒野',2,false,'魔晶','失控魔像','实验失控后飘走的浮岛，岛上魔像还在重复旧指令。',''],
    ['sect','旧星塔遗址','宗门遗址',3,false,'契约羊皮','游荡书灵','初代星塔崩塌后的遗址，禁书库入口就压在废墟下。','d_jinshu'],
    ['market','禁书黑市','黑市',2,false,'魔晶','禁书贩子','黑市只做夜里生意，禁书与契约卷轴都盖着黑布。',''],
    ['forbidden','言灵禁地','禁地',4,false,'契约羊皮','言灵反噬','禁地里每句话都会成真，法师进去前都要封住嘴。',''],
    ['abyss','星渊','深渊',5,false,'魔晶','星渊回响','浮空城下的星渊，掉下去的法师会被星辉慢慢擦掉。',''],
    ['battlefield','法师古战场','远古战场',4,false,'契约羊皮','古法残咒','古法师团战之地，残咒还在半空自动吟唱。',''],
    ['hidden','禁书洞府','隐藏洞府',3,false,'魔晶','守书人','初代院长藏禁书的洞府，只有答对书谜才开门。','']
  ]},
  honghuang:{ prefix:'hh', special:{ key:'altar', name:'补天祭坛', type:'祭坛', danger:3, resource:'凶兽精血', hazard:'祭坛兽吼', desc:'补天遗族留下的祭坛，坛心石屑能补器物裂痕。' }, locs:[
    ['city','补天遗城','仙城',1,true,'补天石屑','遗族盘问','补天遗族后裔的小城，城墙用补天残石垒得极高。',''],
    ['wild','凶兽荒原','荒野',2,false,'凶兽精血','凶兽群','荒原上兽群横行，连草木都长着倒刺。',''],
    ['sect','补天旧坛','宗门遗址',3,false,'补天石屑','旧坛兽灵','补天遗族祭祀旧址，坛上兽骨摆成了星图。',''],
    ['market','骨角黑市','黑市',2,false,'凶兽精血','骨角贩子','用兽骨搭棚的黑市，空气里全是血腥和烈酒味。',''],
    ['forbidden','洪荒兽巢','禁地',4,false,'凶兽精血','巢中兽王','凶兽产卵的禁地，巢边白骨堆得比山还高。','d_shouchao'],
    ['abyss','血煞深渊','深渊',5,false,'补天石屑','血煞兽潮','渊底血煞翻涌，每隔几年就会掀起一场兽潮。',''],
    ['battlefield','凶神古战场','远古战场',4,false,'凶兽精血','凶神残躯','古凶神陨落之地，残躯至今还在缓慢呼吸。',''],
    ['hidden','补天洞府','隐藏洞府',3,false,'补天石屑','守府石灵','遗族大能藏身的洞府，石壁上刻着补天秘法。','']
  ]},
  wudao:{ prefix:'wd', special:{ key:'arena', name:'千阶演武场', type:'演武场', danger:2, resource:'武道碑拓', hazard:'擂台煞气', desc:'武盟立下的千阶擂台，连胜者能把名字刻上碑顶。' }, locs:[
    ['city','天阶武城','仙城',1,true,'武道碑拓','武盟盘查','武城不认出身只认拳头，街上随处可见切磋的人。',''],
    ['wild','试炼荒原','荒野',2,false,'龙纹铁骨','荒原悍匪','武修试炼之地，石锁与断枪扔得满野都是。',''],
    ['sect','武盟旧馆','宗门遗址',3,false,'武道碑拓','旧馆武痴','武盟分馆旧址，馆主残念还在等一个能接三招的人。',''],
    ['market','铁骨黑市','黑市',2,false,'龙纹铁骨','黑市拳师','铁骨黑市卖伤药也卖黑拳票，输了的人自己爬出去。',''],
    ['forbidden','天阶禁地','禁地',4,false,'武道碑拓','禁地守擂人','天阶禁地只有一条石阶，每上一阶都要接一拳。',''],
    ['abyss','断骨深渊','深渊',5,false,'龙纹铁骨','断骨煞风','深渊里煞风如刀，掉下去的人骨头都会被吹散。',''],
    ['battlefield','拳宗古战场','远古战场',4,false,'武道碑拓','拳宗残意','古拳宗覆灭之地，残存拳意还在地上砸出深坑。','d_wudao'],
    ['hidden','武圣洞府','隐藏洞府',3,false,'龙纹铁骨','守府武灵','武圣坐化洞府，洞门是一块重逾万斤的试炼石。','']
  ]},
  shikong:{ prefix:'sk', special:{ key:'rift', name:'逆命裂隙', type:'时空裂隙', danger:3, resource:'时砂', hazard:'时序逆流', desc:'裂隙里能看见一刻钟前的自己，逆命针就藏在乱流里。' }, locs:[
    ['city','时序驿站','仙城',1,true,'时砂','时间税','建在时间夹缝里的驿站，住一晚要付一天寿元作房钱。',''],
    ['wild','错时荒原','荒野',2,false,'逆命针','错时幻影','荒原上昼夜颠倒，走三步可能回到原点。',''],
    ['sect','守时者旧塔','宗门遗址',3,false,'时砂','旧塔钟灵','守时者留下的钟塔，钟声一响就会偷走一刻光阴。',''],
    ['market','逆时黑市','黑市',2,false,'逆命针','逆时贩子','只在时间倒流时开张的黑市，买完东西可能忘了付钱。',''],
    ['forbidden','时序禁地','禁地',4,false,'时砂','时序守卫','禁地里时间被切成一段一段，走错一步就会老去。',''],
    ['abyss','时间长河','深渊',5,false,'逆命针','长河摆渡','时间汇成的长河，河面漂着无数个可能的自己。','d_shijian'],
    ['battlefield','时战古战场','远古战场',4,false,'时砂','时战残影','古时修在时间夹缝中大战，胜负至今还没分出。',''],
    ['hidden','刹那洞府','隐藏洞府',3,false,'逆命针','守府时灵','藏在一刹那里的洞府，错过一息就要再等百年。','']
  ]},
  haiyang:{ prefix:'hy', special:{ key:'tide', name:'潮汐之眼', type:'潮眼', danger:2, resource:'深海明珠', hazard:'潮眼漩涡', desc:'古殿潮汐的源头，潮眼转动时整片海域都会让路。' }, locs:[
    ['city','听潮海城','仙城',1,true,'深海明珠','海城税吏','东海最大的海城，码头酒肆里全是出海寻宝的散修。',''],
    ['wild','沉船荒礁','荒野',2,false,'龙涎香','沉船水鬼','暗礁间卡着无数沉船，船舱里的宝箱多半带着诅咒。',''],
    ['sect','古殿旧祭坛','宗门遗址',3,false,'深海明珠','祭坛潮卫','古殿废弃的祭坛，潮水退去时能看见半截龙纹。',''],
    ['market','暗潮黑市','黑市',2,false,'龙涎香','暗潮贩子','退潮时才露出的黑市，卖的是沉船货与海族禁物。',''],
    ['forbidden','海眼禁地','禁地',4,false,'深海明珠','海眼守兽','海眼外围的禁地，水流像墙一样立着不倒。',''],
    ['abyss','归墟深渊','深渊',5,false,'龙涎香','归墟巨兽','万水归墟之处，渊底巨兽翻身就能掀起海啸。','d_guiXu'],
    ['battlefield','海神古战场','远古战场',4,false,'深海明珠','海神残兵','海神与深海巨兽搏杀之地，残破神兵沉了满海沟。',''],
    ['hidden','龙宫洞府','隐藏洞府',3,false,'龙涎香','守宫龙灵','上古龙宫藏宝的洞府，门口盘着一条石龙。','d_longgong']
  ]},
  xuwang:{ prefix:'xw', special:{ key:'lake', name:'照心镜湖', type:'镜湖', danger:2, resource:'真我尘', hazard:'镜湖幻象', desc:'湖面平得像一面镜子，低头能看见另一个自己。' }, locs:[
    ['city','镜城','仙城',1,true,'真我尘','守镜人盘查','人人戴着半张面具的镜城，街上的倒影比行人还多。',''],
    ['wild','碎镜荒原','荒野',2,false,'虚妄镜片','碎镜残影','大地像打碎的镜子，每一片都映着不同的天空。',''],
    ['sect','守镜人旧居','宗门遗址',3,false,'真我尘','守镜残念','守镜人居住过的旧院，每扇窗都对着另一扇窗。',''],
    ['market','幻面黑市','黑市',2,false,'虚妄镜片','幻面贩子','卖面具也卖身份的黑市，没人知道摊主真容。',''],
    ['forbidden','镜心禁地','禁地',4,false,'真我尘','镜心幻境','禁地中央悬着一面巨镜，照出你最想要也最怕的一生。',''],
    ['abyss','千镜深渊','深渊',5,false,'虚妄镜片','千镜残影','深渊由千万面镜子叠成，每一层都有一个不同的你。','d_jinggong'],
    ['battlefield','镜战古战场','远古战场',4,false,'真我尘','镜战残影','古修与镜中影大战之地，战场至今还在重复当日厮杀。',''],
    ['hidden','本我洞府','隐藏洞府',3,false,'虚妄镜片','守府本我','藏在照心镜湖倒影里的洞府，只有认清本我的人能进。','']
  ]}
};

const SLOTS = [[14,16],[50,13],[86,17],[11,45],[50,47],[89,45],[15,77],[50,80],[85,76]];

function buildWorld(env){
  const raw = RAW[env.id];
  if(!raw) return null;
  const prefix = raw.prefix;
  const all = raw.locs.map(row => ({ key:row[0], name:row[1], type:row[2], danger:row[3], portal:row[4], resource:row[5], hazard:row[6], desc:row[7], dungeonId:row[8] || '' }));
  all.push({ key:raw.special.key, name:raw.special.name, type:raw.special.type, danger:raw.special.danger, portal:true, resource:raw.special.resource, hazard:raw.special.hazard, desc:raw.special.desc, dungeonId:'' });
  const locations = all.map((row, i) => {
    const slot = SLOTS[i % SLOTS.length];
    const jx = Math.round((unit(env.id, 'jx:' + i) - 0.5) * 5);
    const jy = Math.round((unit(env.id, 'jy:' + i) - 0.5) * 4);
    return {
      id:prefix + '_' + row.key, key:row.key, name:row.name, type:row.type,
      x:Math.max(7, Math.min(93, slot[0] + jx)), y:Math.max(7, Math.min(92, slot[1] + jy)),
      danger:row.danger, portal:row.portal === true, resource:row.resource, hazard:row.hazard,
      desc:row.desc, dungeonId:row.dungeonId || '',
      hidden:row.type === '隐藏洞府', eventSpot:row.type === '禁地' || row.type === '深渊' || row.type === '远古战场' || row.type === '荒野',
      core:true, links:[]
    };
  });
  const byId = {};
  locations.forEach(l => { byId[l.id] = l; });
  for(let i = 0; i < locations.length; i++){
    const a = locations[i];
    const set = {};
    set[locations[(i + 1) % locations.length].id] = true;
    set[locations[(i + locations.length - 1) % locations.length].id] = true;
    const near = locations.filter(l => l.id !== a.id).map(l => ({ id:l.id, d:(l.x - a.x) * (l.x - a.x) + (l.y - a.y) * (l.y - a.y) })).sort((p, q) => p.d - q.d);
    for(let k = 0; k < 2 && k < near.length; k++) set[near[k].id] = true;
    a.links = Object.keys(set).sort();
  }
  locations.forEach(a => {
    a.links.forEach(id => { if(byId[id] && byId[id].links.indexOf(a.id) < 0) byId[id].links.push(a.id); });
  });
  locations.forEach(a => { a.links.sort(); });
  return {
    id:env.id, name:env.name, glyph:env.glyph, color:env.color, danger:env.danger, type:env.type,
    law:env.law, rule:env.rule, ruleDesc:env.ruleDesc,
    moveHp:env.moveHp, heartPerMove:env.heartPerMove, timeCost:env.timeCost,
    stoneBonus:env.stoneBonus, lootBonus:env.lootBonus, enemyPower:env.enemyPower,
    resources:env.resources.slice(), hazards:env.hazards.slice(), lootBias:env.lootBias,
    rewardItem:env.rewardItem, locations
  };
}

const WORLDS = {};
Object.keys(ENV).forEach(id => { WORLDS[id] = buildWorld(ENV[id]); });

window.V10MapData = {
  version:'10.0.0',
  CORE_TYPES,
  worldIds:Object.keys(WORLDS),
  worlds:WORLDS,
  env:ENV,
  world(id){ return WORLDS[id] || null; },
  location(worldId, locId){ const w = WORLDS[worldId]; if(!w) return null; return w.locations.find(x => x.id === locId) || null; },
  findLocation(locId){ const ids = Object.keys(WORLDS); for(let i = 0; i < ids.length; i++){ const w = WORLDS[ids[i]]; const l = w.locations.find(x => x.id === locId); if(l) return { world:w, location:l }; } return null; }
};
})();
