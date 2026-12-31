(function(){
'use strict';
function mk(id, name, category, rarity, desc, effect, setId){
  const row = { id, name, category, rarity, desc, effect:effect || {} };
  if(setId) row.setId = setId;
  return row;
}
const CURIOS = [
  mk('cur_jianhun_deng','剑魂灯','奇物',3,'灯芯封着一缕古剑魂，夜里会自己指向剑冢。',{ find:0.04, combat:0.02 },'set_jianxin'),
  mk('cur_jianying_shi','剑影石','奇物',2,'石中有一道不动的剑影，握久了出剑会快半分。',{ combat:0.04 },'set_jianxin'),
  mk('cur_danlu_huo','丹炉火种','奇物',3,'一缕永不熄灭的丹火，能温养药性。',{ alchemy:0.06, heal:0.03 },'set_danhuo'),
  mk('cur_baicao_ding','百草鼎','奇物',3,'小鼎里永远飘着百草香，入药可多出一成药力。',{ alchemy:0.05, explore:0.02 },'set_danhuo'),
  mk('cur_xingchui','星穹锤','奇物',4,'锤头嵌着一颗星核，敲铁时火星会排成星轨。',{ armory:0.06, combat:0.02 },'set_xingqiong'),
  mk('cur_tianji_xiang','天机匣','奇物',3,'匣中机关会自己推演器物裂纹，炼器时格外顺手。',{ armory:0.05, find:0.03 },'set_xingqiong'),
  mk('cur_wangchuan_zhou','忘川舟','奇物',3,'巴掌大的纸舟，放在水边能稳住三魂七魄。',{ dangerReduce:0.04, explore:0.02 },'set_huangquan'),
  mk('cur_bianhua_zan','彼岸簪','奇物',3,'簪头一朵彼岸花，阴气越重开得越艳。',{ explore:0.04, cult:0.03 },'set_huangquan'),
  mk('cur_diyin','太初帝印','奇物',4,'残缺帝印，印面只剩半个「初」字，仍带帝威。',{ combat:0.04, cult:0.04 },'set_taichu'),
  mk('cur_taichu_zhong','太初钟','奇物',4,'小钟一响，四周残诏会短暂安静下来。',{ combat:0.03, dangerReduce:0.03 },'set_taichu'),
  mk('cur_jubaopen','聚宝盆','奇物',3,'盆底刻着「取之有度」，放进去的灵石会自己生息。',{ economy:0.08 },'set_shangdao'),
  mk('cur_qiankun_dai','乾坤袋','奇物',3,'袋口永远比看上去深，装宝不占地。',{ explore:0.04, economy:0.04 },'set_shangdao'),
  mk('cur_yuling_di','御灵笛','奇物',3,'笛声能让凶兽短暂把你当成同类。',{ combat:0.03, explore:0.03 },'set_shouhun'),
  mk('cur_baishou_tu','百兽图','奇物',3,'图上百兽会随你所在界域变换姿态，指出兽群弱点。',{ find:0.03, explore:0.03 },'set_shouhun'),
  mk('cur_shisha_lou','时砂漏','奇物',4,'漏中时砂倒流时，能看见三步之后的危机。',{ explore:0.04, dangerReduce:0.03 },'set_shikong'),
  mk('cur_shikong_suo','时空梭','奇物',4,'梭身只有手指长，却能在时间缝隙里穿行一息。',{ dangerReduce:0.03, find:0.03 },'set_shikong'),
  mk('cur_qingming_jing','青冥镜','奇物',3,'镜面泛青，能照见剑意与藏宝的微光。',{ find:0.04, combat:0.02 }),
  mk('cur_duanfeng_he','断锋盒','奇物',2,'盒中收着半截断锋，开盒时寒光一闪。',{ armory:0.04, combat:0.02 }),
  mk('cur_yaoyue_ling','妖月铃','奇物',3,'月圆时铃声清脆，能安抚古林妖气。',{ explore:0.04, find:0.03 }),
  mk('cur_bailu_jiao','白鹿角','奇物',3,'白鹿褪下的旧角，磨粉入药可安神。',{ heal:0.05, cult:0.03 }),
  mk('cur_xingpan','星盘','奇物',3,'星盘指针永远指向最近的藏宝地。',{ explore:0.05, find:0.03 }),
  mk('cur_yunxing_shi','陨星石','奇物',3,'温热的陨星碎片，可作炼器引子。',{ armory:0.05, combat:0.02 }),
  mk('cur_huangquan_yin','黄泉印','奇物',4,'印面刻着「生人勿近」，阴差见了会绕路。',{ dangerReduce:0.05, cult:0.03 }),
  mk('cur_bianhua_zhong','彼岸钟','奇物',3,'钟声一响，心魔会短暂失声。',{ cult:0.04, heal:0.03 }),
  mk('cur_dizhao_jian','帝诏简','奇物',4,'半枚玉简，读之可借一缕帝诏余威。',{ cult:0.05, combat:0.02 }),
  mk('cur_taiyi_zhui','太一坠','奇物',3,'坠子贴身佩戴，走路时会自己避开险地。',{ dangerReduce:0.04, explore:0.03 }),
  mk('cur_puti_zhu','菩提珠','奇物',3,'菩提子串成的手串，握在手里心绪自平。',{ heal:0.05, cult:0.04 }),
  mk('cur_wugou_lian','无垢莲','奇物',3,'一朵不染尘埃的白莲，能净化心魔。',{ heal:0.06, dangerReduce:0.02 }),
  mk('cur_jijia_xin','机甲心','奇物',4,'小型机甲核心，能辅助计算炼器火候。',{ armory:0.05, combat:0.03 }),
  mk('cur_hanjing_jia','寒晶甲片','奇物',3,'一片寒晶装甲，贴在衣内可挡水压与煞气。',{ dangerReduce:0.05, combat:0.01 }),
  mk('cur_mofa_bi','魔纹笔','奇物',3,'笔尖能自动补全残缺符纹，炼药画符都好用。',{ alchemy:0.05, explore:0.03 }),
  mk('cur_qiyue_bi','契约笔','奇物',3,'写契约时笔尖会提醒你漏掉的条款。',{ economy:0.05, explore:0.03 }),
  mk('cur_buxie_gu','补天骨','奇物',4,'一块温润的补天遗骨，能缓慢修补暗伤。',{ combat:0.03, heal:0.04 }),
  mk('cur_xiongshou_ya','凶兽牙','奇物',2,'凶兽换下的犬牙，磨尖后能破护体罡气。',{ combat:0.05 }),
  mk('cur_longwen_ding','龙纹鼎','奇物',4,'鼎身盘着龙纹，炼器炼丹都能借一丝龙气。',{ armory:0.06, alchemy:0.03 }),
  mk('cur_wudao_bei','武道杯','奇物',3,'武盟试炼的奖杯，杯底刻着半篇拳理。',{ combat:0.04, cult:0.02 }),
  mk('cur_shisha_ping','时砂瓶','奇物',3,'瓶中时砂会随危险临近而变热。',{ explore:0.05, dangerReduce:0.02 }),
  mk('cur_niming_deng','逆命灯','奇物',4,'灯花爆响时，能替你挡下一次必死之局。',{ dangerReduce:0.04, find:0.03 }),
  mk('cur_haihun_zhu','海魂珠','奇物',3,'珠中封着一缕海魂，入水时能辨方向。',{ explore:0.04, heal:0.03 }),
  mk('cur_longxian_xiang','龙涎香囊','奇物',3,'香囊里的龙涎香能安神定魄。',{ alchemy:0.04, heal:0.03 }),
  mk('cur_xuwang_jing','虚妄镜','奇物',4,'小镜能照出幻象背后的真形。',{ find:0.05, combat:0.02 }),
  mk('cur_zhenwo_sha','真我砂','奇物',4,'一撮不会流动的砂，握紧时能想起自己是谁。',{ cult:0.04, dangerReduce:0.03 }),
  mk('cur_liuli_huo','琉璃火','奇物',4,'琉璃色的火苗，能烧去药材里的杂毒。',{ alchemy:0.06, combat:0.01 }),
  mk('cur_pojun_shi','破军石','奇物',3,'破军星碎片，握之出拳带杀伐气。',{ combat:0.05, find:0.02 })
];
const RELICS = [
  mk('rel_duanjian_pei','断剑佩','遗物',3,'古剑修贴身玉佩，断口处仍有剑意流转。',{ combat:0.05, insight:1 },'set_jianxin'),
  mk('rel_yaowang_chu','药王锄','遗物',3,'药王采药用的旧锄，锄过之处灵草更盛。',{ alchemy:0.05, explore:0.03 },'set_danhuo'),
  mk('rel_xinglu_han','星炉寒铁','遗物',4,'星炉里淬过的寒铁，炼器时能稳住器胚。',{ armory:0.06, combat:0.02 },'set_xingqiong'),
  mk('rel_duhun_deng','渡魂灯','遗物',3,'旧时渡口引魂的灯，灯光能压住阴气。',{ dangerReduce:0.05, cult:0.03 },'set_huangquan'),
  mk('rel_canzhao_bi','残诏璧','遗物',4,'刻着半篇帝诏的玉璧，参悟时能听见帝音。',{ cult:0.04, combat:0.03 },'set_taichu'),
  mk('rel_suanpan','无字算盘','遗物',3,'算盘无字，拨动时却能算出买卖盈亏。',{ economy:0.06, find:0.02 },'set_shangdao'),
  mk('rel_shouhun_shi','兽魂石','遗物',3,'石中封着一缕兽魂，遇险时会低吼示警。',{ combat:0.04, explore:0.03 },'set_shouhun'),
  mk('rel_niming_zhen','逆命针','遗物',4,'一枚逆时针走的细针，能缝住一线生机。',{ explore:0.03, dangerReduce:0.04 },'set_shikong'),
  mk('rel_qingming_jianhe','剑匣残盖','遗物',3,'古剑匣的残盖，盖上刻着养剑口诀。',{ combat:0.04, armory:0.02 }),
  mk('rel_wangjian_bei','望剑碑','遗物',3,'万剑碑林的旧拓碑，碑意能磨砺剑心。',{ combat:0.03, cult:0.03 }),
  mk('rel_yaozu_xueyu','妖族血玉','遗物',3,'妖族古血凝成的玉，贴身佩戴气血渐旺。',{ explore:0.04, heal:0.03 }),
  mk('rel_baishou_guguan','百兽骨冠','遗物',3,'百兽头骨磨成的冠，戴上后能听懂兽吼。',{ combat:0.03, explore:0.04 }),
  mk('rel_xinghai_luo','星海罗盘','遗物',4,'罗盘上刻着星海航路，指针从不乱转。',{ explore:0.05, find:0.04 }),
  mk('rel_yunxing_he','陨星核','遗物',4,'半熄的陨星核，是炼器师梦寐以求的星髓。',{ armory:0.05, combat:0.02 }),
  mk('rel_wangchuan_ling','忘川令','遗物',3,'渡主旧令，能叫停一次忘川潮汐。',{ dangerReduce:0.05, cult:0.03 }),
  mk('rel_huangquan_deng','黄泉灯','遗物',3,'黄泉路上引魂的灯，灯芯能照出暗处藏宝。',{ dangerReduce:0.04, find:0.03 }),
  mk('rel_diyu_gui','帝玺残角','遗物',4,'帝玺缺了一角，残角上仍有镇压气运的帝威。',{ cult:0.05, combat:0.02 }),
  mk('rel_wanshi_bei','万世碑','遗物',4,'刻着历代仙帝名讳的石碑碎片，读之如闻史音。',{ cult:0.04, explore:0.02 }),
  mk('rel_sheli_zi','舍利子','遗物',4,'古佛坐化留下的舍利，能疗伤净心。',{ heal:0.06, cult:0.03 }),
  mk('rel_puti_shu','菩提树皮','遗物',3,'菩提古树褪下的一块树皮，纹路如经文。',{ heal:0.04, dangerReduce:0.03 }),
  mk('rel_jijia_bi','机甲臂','遗物',3,'残存动力的机甲臂，拆解后能得机巧零件。',{ combat:0.04, armory:0.04 }),
  mk('rel_linghao_ka','零号卡','遗物',4,'零号原型机的权限卡，卡面只有一个「零」字。',{ armory:0.05, find:0.02 }),
  mk('rel_jinshu_ye','禁书页','遗物',4,'从禁书上撕下的一页，字迹会随时间变化。',{ cult:0.05, find:0.03 }),
  mk('rel_xingta_hui','星塔徽','遗物',3,'初代星塔的学徒徽章，能感应魔法遗迹。',{ explore:0.03, alchemy:0.04 }),
  mk('rel_butian_shi','补天石','遗物',4,'补天遗石，能补器物也能补人身暗伤。',{ dangerReduce:0.04, heal:0.04 }),
  mk('rel_shouwang_gu','兽王骨','遗物',4,'兽王腿骨，沉重如铁，握之生勇。',{ combat:0.05, explore:0.02 }),
  mk('rel_longjin','龙筋','遗物',4,'古龙龙筋，坚韧异常，可作神兵弦索。',{ combat:0.04, armory:0.03 }),
  mk('rel_wubei','武碑拓','遗物',3,'武道碑拓片，拳意藏在墨痕里。',{ combat:0.05, cult:0.02 }),
  mk('rel_shiguang_sha','时光砂','遗物',4,'装在琉璃瓶里的时光砂，倒转时能窥见片刻未来。',{ explore:0.05, dangerReduce:0.02 }),
  mk('rel_niming_jian','逆命剪','遗物',4,'能剪断一缕因果的旧剪，剪刃已有些卷口。',{ dangerReduce:0.05, find:0.02 }),
  mk('rel_jiaoren_lei','鲛人泪','遗物',3,'鲛人落泪凝成的珠子，市价极高。',{ economy:0.06, heal:0.03 }),
  mk('rel_longzhu_sui','龙珠碎','遗物',4,'龙珠碎片，蕴含精纯水灵与龙气。',{ explore:0.05, cult:0.03 })
];
const MAPS = [
  { id:'map_qingming', name:'青冥藏剑图', worldId:'qingming', hiddenLoc:'qm_hidden', treasureItem:'rel_qingming_jianhe', treasureStones:60,
    desc:'残图绘着剑鸣崖后的暗门，四片残页拼合后才能看出入口。',
    puzzle:{ question:'青冥剑冢四阵，第一阵问什么？', options:['问剑','问心','问天','问地'], answer:1 } },
  { id:'map_yaogu', name:'妖庭秘库图', worldId:'yaogu', hiddenLoc:'yg_hidden', treasureItem:'rel_yaozu_xueyu', treasureStones:60,
    desc:'妖庭旧库的兽皮图，边角画着一只白鹿。',
    puzzle:{ question:'白鹿君得道前的洞府，守门者是谁？', options:['妖庭护卫','古林树妖','守府白鹿','血藤妖王'], answer:2 } },
  { id:'map_xingxu', name:'星海沉舟图', worldId:'xingxu', hiddenLoc:'xx_hidden', treasureItem:'rel_xinghai_luo', treasureStones:70,
    desc:'星图碎片拼出沉舟航线，终点指向一颗半熄星核。',
    puzzle:{ question:'天枢观星台刻着的星轨，以哪颗星为先？', options:['摇光','玉衡','开阳','天枢'], answer:3 } },
  { id:'map_huangquan', name:'黄泉渡魂图', worldId:'huangquan', hiddenLoc:'hq_hidden', treasureItem:'rel_wangchuan_ling', treasureStones:70,
    desc:'纸船折痕里藏着渡口暗图，画着一盏不灭魂灯。',
    puzzle:{ question:'奈何古渡摆渡人第三问，渡人者如何答？', options:['为宝物上船','为渡人过河','为长生渡河','为复仇渡河'], answer:1 } },
  { id:'map_taichu', name:'帝陵残诏图', worldId:'taichu', hiddenLoc:'tc_hidden', treasureItem:'rel_diyu_gui', treasureStones:80,
    desc:'残诏背面绘着帝台地宫，诏文缺字处正是入口。',
    puzzle:{ question:'太初帝台石阶，登台者应如何走？', options:['踏碎玉阶','御剑直上','一步一拜','倒行逆施'], answer:2 } },
  { id:'map_wugou', name:'莲池舍利图', worldId:'wugou', hiddenLoc:'wg_hidden', treasureItem:'rel_sheli_zi', treasureStones:70,
    desc:'贝叶经夹层里的莲池图，池心白莲永不凋谢。',
    puzzle:{ question:'十二品莲台照心，应当如何照？', options:['用衣袖遮镜','打碎镜面','闭眼不看','坦然照见本心'], answer:3 } },
  { id:'map_jiashi', name:'零号机库图', worldId:'jiashi', hiddenLoc:'js_hidden', treasureItem:'rel_linghao_ka', treasureStones:70,
    desc:'电路板背面刻着机库坐标，入口藏在信号塔阴影下。',
    puzzle:{ question:'军团编号规则里，零号代表什么？', options:['量产机','原型机','废弃机','运输机'], answer:1 } },
  { id:'map_mofa', name:'禁书密室图', worldId:'mofa', hiddenLoc:'mf_hidden', treasureItem:'rel_jinshu_ye', treasureStones:75,
    desc:'空白书页遇水显字，画出星塔废墟下的密室。',
    puzzle:{ question:'星塔禁书库四规，借书之后要怎样？', options:['借书可烧','借书可撕','借书可卖','借书必还'], answer:3 } },
  { id:'map_honghuang', name:'补天遗藏图', worldId:'honghuang', hiddenLoc:'hh_hidden', treasureItem:'rel_butian_shi', treasureStones:80,
    desc:'兽皮卷上沾着补天石粉，图心画着一座石府。',
    puzzle:{ question:'兽巢石阵缺口，当以何物补之？', options:['凶兽精血','寒晶装甲','补天石屑','星髓神铁'], answer:2 } },
  { id:'map_wudao', name:'武圣碑林图', worldId:'wudao', hiddenLoc:'wd_hidden', treasureItem:'rel_wubei', treasureStones:70,
    desc:'碑拓残片拼成一张洞府图，图中石门上刻着拳印。',
    puzzle:{ question:'武道天梯收拳阶，最后一拳应当如何？', options:['全力打到他服','留一线收拳藏锋','连打三十拳','转身就走'], answer:1 } },
  { id:'map_shikong', name:'刹那宝藏图', worldId:'shikong', hiddenLoc:'sk_hidden', treasureItem:'rel_shiguang_sha', treasureStones:80,
    desc:'图上的线条会在不同时辰错位，只有一刹那能看清全貌。',
    puzzle:{ question:'时间长河四渡，应当先做什么？', options:['回到过去改命','追问未来','在当下下锚','顺流而下'], answer:2 } },
  { id:'map_haiyang', name:'龙宫沉宝图', worldId:'haiyang', hiddenLoc:'hy_hidden', treasureItem:'rel_longzhu_sui', treasureStones:80,
    desc:'海图以龙鳞为纸，潮水退去时显出龙宫侧门。',
    puzzle:{ question:'归墟海眼定海台，定海者先定什么？', options:['先定神针','先定潮汐','先定巨兽','先定己心'], answer:3 } }
];
const KEYS = [
  { id:'key_bishui', name:'避水珠钥', desc:'龙宫至宝，持之可避水压。', opens:{ type:'dungeon', id:'d_longgong', desc:'开启上古龙宫隐藏路线' } },
  { id:'key_xingtu', name:'星图钥', desc:'星轨凝成的钥匙，能点亮正确星位。', opens:{ type:'dungeon', id:'d_xingxu', desc:'开启太虚星墟隐藏路线' } },
  { id:'key_linghao', name:'零号密钥', desc:'零号原型机的权限密钥。', opens:{ type:'dungeon', id:'d_jijia', desc:'开启机甲兵工厂隐藏路线' } },
  { id:'key_dinghai', name:'定海针', desc:'上古海神遗物，可镇海眼。', opens:{ type:'dungeon', id:'d_guiXu', desc:'开启归墟海眼隐藏路线' } },
  { id:'key_qingming', name:'青冥剑钥', desc:'刻着剑纹的古钥，能开葬剑禁地暗门。', opens:{ type:'loc', worldId:'qingming', locId:'qm_forbidden', desc:'开启葬剑禁地暗门' } },
  { id:'key_huangquan', name:'黄泉渡钥', desc:'摆渡人旧钥，能开奈何古渡暗闸。', opens:{ type:'loc', worldId:'huangquan', locId:'hq_ferry', desc:'开启奈何古渡暗闸' } },
  { id:'key_taichu', name:'太初诏钥', desc:'帝诏凝成的玉钥，能开帝陵深渊侧门。', opens:{ type:'loc', worldId:'taichu', locId:'tc_abyss', desc:'开启帝陵深渊侧门' } },
  { id:'key_wugou', name:'菩提心钥', desc:'菩提木雕成的心形钥，能开莲池洞府水门。', opens:{ type:'loc', worldId:'wugou', locId:'wg_hidden', desc:'开启莲池洞府水门' } },
  { id:'key_mofa', name:'禁书签钥', desc:'书签形状的银钥，能开禁书洞府密格。', opens:{ type:'loc', worldId:'mofa', locId:'mf_hidden', desc:'开启禁书洞府密格' } },
  { id:'key_xuwang', name:'照心镜钥', desc:'镜面凝成的钥，能开本我洞府倒影门。', opens:{ type:'loc', worldId:'xuwang', locId:'xw_hidden', desc:'开启本我洞府倒影门' } },
  { id:'key_haigu', name:'海眼镇钥', desc:'沉重如礁石的镇钥，能开归墟深渊暗流门。', opens:{ type:'loc', worldId:'haiyang', locId:'hy_abyss', desc:'开启归墟深渊暗流门' } },
  { id:'key_shikong', name:'刹那钥', desc:'只在刹那显形的钥，能开时间长河旧渡。', opens:{ type:'loc', worldId:'shikong', locId:'sk_abyss', desc:'开启时间长河旧渡' } }
];
const LEGACIES = [
  mk('leg_taichu_jing','太初帝经残章','古代传承',5,'太初帝经的残章，字里藏着帝诏真意。',{ cult:0.04, combat:0.02, insight:3, daoFragment:'taichu' }),
  mk('leg_chaos_jue','混沌开天诀','古代传承',5,'混沌中开天辟地的古老法诀。',{ combat:0.05, insight:3, daoFragment:'chaos' }),
  mk('leg_xingchen_pian','周天星斗篇','古代传承',4,'引星入体的星修法门。',{ explore:0.03, insight:2, daoFragment:'xingchen' }),
  mk('leg_taixu_lu','太虚道录','古代传承',4,'一步太虚的遁法残录。',{ dangerReduce:0.03, insight:2, daoFragment:'taixu' }),
  mk('leg_changsheng_ji','长生不死记','古代传承',5,'记载长生秘术的古卷。',{ heal:0.05, insight:2, daoFragment:'changsheng', herb:'xuelian' }),
  mk('leg_wuliang_yin','无量心印','古代传承',4,'佛门心印，能定心魔。',{ cult:0.03, insight:2, daoFragment:'wuliang', heart:-8 }),
  mk('leg_jiwu_jian','寂灭剑谱','古代传承',5,'一剑寂灭的剑道残谱。',{ combat:0.05, insight:3, daoFragment:'jiwu' }),
  mk('leg_lunhui_quan','轮回宿命卷','古代传承',5,'记载六道轮回的古卷。',{ dangerReduce:0.03, insight:3, daoFragment:'samsara' }),
  mk('leg_jianxin_jue','剑心诀','古代传承',4,'养剑先养心的口诀。',{ combat:0.04, insight:2, armoryMaterial:'star' }),
  mk('leg_danhuo_jue','丹火诀','古代传承',4,'控火炼丹的秘法。',{ alchemy:0.05, insight:2, recipe:'tiansuan' }),
  mk('leg_xinglu_pu','星炉谱','古代传承',4,'以星辉淬炼神兵的图谱。',{ armory:0.05, insight:2, armoryMaterial:'star', armoryMaterialCount:2 }),
  mk('leg_shangdao_jing','商道经','古代传承',3,'行商诸天的古经。',{ economy:0.06, insight:1, stones:80 }),
  mk('leg_yuling_shu','御灵术','古代传承',3,'与灵兽沟通的秘术。',{ combat:0.03, explore:0.04, herb:'puti' }),
  mk('leg_niming_shu','逆命术','古代传承',4,'逆天改命的禁术残篇。',{ dangerReduce:0.04, insight:2, stones:40 }),
  mk('leg_wangchuan_lu','忘川录','古代传承',4,'渡主手记，记着忘川旧事。',{ dangerReduce:0.03, insight:1, heart:-8 }),
  mk('leg_puti_ji','菩提偈','古代传承',4,'古佛留下的四句偈语。',{ heal:0.06, cult:0.03, heart:-12 }),
  mk('leg_jijia_xinjing','机甲心经','古代传承',4,'人机合一的军团秘典。',{ armory:0.04, combat:0.03, armoryMaterial:'iron', armoryMaterialCount:2 }),
  mk('leg_jinshu_zhai','禁书摘','古代传承',4,'从禁书上抄下的危险摘录。',{ cult:0.05, insight:4, heart:2 }),
  mk('leg_butian_jing','补天经','古代传承',5,'补天遗族的镇族经文。',{ heal:0.05, insight:2, armoryMaterial:'dragon' }),
  mk('leg_wudao_jing','武道真经','古代传承',4,'古拳宗的炼体真经。',{ combat:0.05, insight:1, armoryMaterial:'iron' }),
  mk('leg_shikong_lue','时空略','古代传承',4,'守时者推演时间的札记。',{ explore:0.05, dangerReduce:0.03, insight:1 }),
  mk('leg_longgong_dian','龙宫典','古代传承',4,'龙宫珍藏的水府典籍。',{ economy:0.05, explore:0.03, herb:'xuelian' }),
  mk('leg_xuwang_jing','虚妄经','古代传承',4,'守镜人斩心魔的经文。',{ dangerReduce:0.04, combat:0.02, heart:-10 }),
  mk('leg_wangu_jianpu','万古剑谱','古代传承',5,'万古剑主留下的完整剑谱。',{ combat:0.06, insight:2, armoryMaterial:'star' })
];

const ITEMS = [];
CURIOS.forEach(x => ITEMS.push(x));
RELICS.forEach(x => ITEMS.push(x));
MAPS.forEach(m => {
  ITEMS.push(mk(m.id, m.name, '藏宝图', 3, m.desc, { explore:0.03, find:0.02 }));
});
KEYS.forEach(k => {
  const row = mk(k.id, k.name, '神秘钥匙', 3, k.desc, {});
  row.opens = k.opens;
  ITEMS.push(row);
});
LEGACIES.forEach(x => ITEMS.push(x));

const SETS = [
  { id:'set_jianxin', name:'剑心通明套', desc:'断剑佩、剑魂灯与剑影石共鸣，剑意自成。', pieces:['rel_duanjian_pei','cur_jianhun_deng','cur_jianying_shi'], bonus:{ combat:0.12, find:0.05 }, bonusDesc:'战斗 +12%，寻宝 +5%', reward:{ stones:80, insight:1 } },
  { id:'set_danhuo', name:'丹火不灭套', desc:'药王锄、丹炉火种与百草鼎同炉，丹火长明。', pieces:['rel_yaowang_chu','cur_danlu_huo','cur_baicao_ding'], bonus:{ alchemy:0.25, heal:0.15 }, bonusDesc:'炼丹 +25%，休整疗伤 +15%', reward:{ stones:60, insight:1 } },
  { id:'set_xingqiong', name:'星穹铸兵套', desc:'星炉寒铁、星穹锤与天机匣相合，炉火通神。', pieces:['rel_xinglu_han','cur_xingchui','cur_tianji_xiang'], bonus:{ armory:0.25, combat:0.06 }, bonusDesc:'神兵 +25%，战斗 +6%', reward:{ stones:60, insight:1 } },
  { id:'set_huangquan', name:'黄泉渡魂套', desc:'渡魂灯、忘川舟与彼岸簪护住三魂七魄。', pieces:['rel_duhun_deng','cur_wangchuan_zhou','cur_bianhua_zan'], bonus:{ dangerReduce:0.15, explore:0.10 }, bonusDesc:'减伤 15%，探索 +10%', reward:{ stones:80, insight:1 } },
  { id:'set_taichu', name:'太初帝诏套', desc:'残诏璧、太初帝印与太初钟同鸣，帝威加身。', pieces:['rel_canzhao_bi','cur_diyin','cur_taichu_zhong'], bonus:{ combat:0.10, cult:0.15 }, bonusDesc:'战斗 +10%，修炼 +15%', reward:{ stones:80, insight:2 } },
  { id:'set_shangdao', name:'商道聚宝套', desc:'无字算盘、聚宝盆与乾坤袋聚财有道。', pieces:['rel_suanpan','cur_jubaopen','cur_qiankun_dai'], bonus:{ economy:0.25, explore:0.05 }, bonusDesc:'经济 +25%，探索 +5%', reward:{ stones:120, insight:1 } },
  { id:'set_shouhun', name:'兽魂御灵套', desc:'兽魂石、御灵笛与百兽图通灵御兽。', pieces:['rel_shouhun_shi','cur_yuling_di','cur_baishou_tu'], bonus:{ combat:0.08, explore:0.08 }, bonusDesc:'战斗 +8%，探索 +8%', reward:{ stones:70, insight:1 } },
  { id:'set_shikong', name:'时空逆命套', desc:'逆命针、时砂漏与时空梭穿行时序。', pieces:['rel_niming_zhen','cur_shisha_lou','cur_shikong_suo'], bonus:{ explore:0.12, dangerReduce:0.10, find:0.08 }, bonusDesc:'探索 +12%，减伤 10%，寻宝 +8%', reward:{ stones:80, insight:2 } }
];

const ITEM_BY_ID = {};
ITEMS.forEach(x => { ITEM_BY_ID[x.id] = x; });
const MAP_BY_ID = {};
MAPS.forEach(m => {
  m.fragments = ['残片·壹','残片·贰','残片·叁','残片·肆'].map((s, i) => ({ index:i, name:m.name + s }));
  m.itemId = m.id;
  MAP_BY_ID[m.id] = m;
});
const SET_BY_ID = {};
SETS.forEach(s => { SET_BY_ID[s.id] = s; });
const KEY_BY_ID = {};
KEYS.forEach(k => { KEY_BY_ID[k.id] = k; });

window.V10TreasureData = {
  version:'10.0.0',
  items:ITEMS,
  sets:SETS,
  maps:MAPS,
  keys:KEYS,
  legacies:LEGACIES,
  item(id){ return ITEM_BY_ID[id] || null; },
  map(id){ return MAP_BY_ID[id] || null; },
  set(id){ return SET_BY_ID[id] || null; },
  key(id){ return KEY_BY_ID[id] || null; },
  categories(){ return ['奇物','遗物','藏宝图','神秘钥匙','古代传承']; }
};
})();
