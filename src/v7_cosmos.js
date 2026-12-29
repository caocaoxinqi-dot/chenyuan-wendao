(function(){
'use strict';
function h01(s, key){
  let h = 2166136261 >>> 0;
  const str = String((s && s.worldSeed) || 'seed') + '|v7cosmos|' + String(key || '');
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

const WORLDS = [
  { id:'qingming', name:'青冥剑界', glyph:'剑', color:'#2f5d7c', danger:1, type:'修仙',
    law:'剑为骨，意斩界。剑意不足者拔剑即伤。',
    suppress:'境界压制：灵力减半，非剑修功法威力下降两成。',
    boost:'增益：剑意立誓可借万剑，剑类神兵成长加快。',
    firstEdge:'帝经一转，万剑倒戈，先得青冥剑髓。',
    factions:['青冥剑宗','守冢剑灵'], resources:['青冥剑髓','断锋寒铁'],
    events:[
      { id:'wenbei', name:'万剑碑林问剑', desc:'剑碑逼你留名，剑宗弟子等你出丑。', choices:[{label:'以意刻名', cost:'剑意反噬'},{label:'拓碑压价', cost:'得罪剑宗'}] },
      { id:'duanjian', name:'断锋天堑拾剑', desc:'无主古剑悬在天堑，取剑要接旧怨。', choices:[{label:'强取古剑', cost:'旧怨缠身'},{label:'以剑髓换剑', cost:'花掉灵石'}] }
    ],
    timeFlow:1, exitCost:'离界时剑意反噬，心魔 +2，气血 -8' },
  { id:'yaogu', name:'万妖古界', glyph:'妖', color:'#5c6b2f', danger:2, type:'妖族',
    law:'血脉为尊，弱者只配做饵。',
    suppress:'境界压制：人族吐纳效率下降四成。',
    boost:'增益：妖族血脉与灵宠在此界收益翻倍。',
    firstEdge:'灵宠先嗅到古林道果，你先手夺下一枚。',
    factions:['妖庭','白鹿君一脉'], resources:['妖血神晶','古林道果'],
    events:[
      { id:'xueqi', name:'妖庭换血契', desc:'妖庭要一滴心头血，换一句通行承诺。', choices:[{label:'放血立契', cost:'气血受损'},{label:'以灵草换契', cost:'失去灵草'}] },
      { id:'daoguo', name:'古林夺道果', desc:'道果将熟，妖庭守卫已经合围。', choices:[{label:'强夺道果', cost:'妖庭追杀'},{label:'借妖月压价', cost:'欠下妖情'}] }
    ],
    timeFlow:1.5, exitCost:'离界时血脉躁动，心魔 +3，耗时一月' },
  { id:'xingxu', name:'星墟残界', glyph:'星', color:'#3d3f73', danger:2, type:'科技',
    law:'引力错乱，星辰为薪。走错一步就坠入星海。',
    suppress:'境界压制：科技造物失灵三成，符阵消耗翻倍。',
    boost:'增益：星髓可强神兵器骨，炼器收益翻倍。',
    firstEdge:'器灵先认出星髓，炉火当场认主。',
    factions:['观星者残部','星骸巨神'], resources:['星髓神铁','陨星核'],
    events:[
      { id:'yinxing', name:'引星入体', desc:'星辉灼脉，成则道基生辉，败则经脉结霜。', choices:[{label:'引星入体', cost:'星辉灼脉'},{label:'借器灵引星', cost:'器灵受损'}] },
      { id:'xinghai', name:'陨星海捞核', desc:'半熄星核悬在碎陆边，星骸正在靠近。', choices:[{label:'强撬星核', cost:'星骸追杀'},{label:'套价换核', cost:'花掉灵石'}] }
    ],
    timeFlow:0.6, exitCost:'离界时星辉灼脉，气血 -12，悟性 -1' },
  { id:'huangquan', name:'幽冥黄泉界', glyph:'冥', color:'#5a3b4a', danger:3, type:'诡秘',
    law:'生死有账，渡口认约。借来的命要还。',
    suppress:'境界压制：阳世功法折损五成，寿元流逝加倍。',
    boost:'增益：因果类神通威力翻倍，可读亡魂记忆。',
    firstEdge:'轮回经自行护体，你先读懂一段旧约。',
    factions:['黄泉渡主','无灯渡口'], resources:['黄泉幽晶','彼岸花种'],
    events:[
      { id:'renyue', name:'认下旧约', desc:'旧契浮出你的名字，摆渡人催你按印。', choices:[{label:'认约换船', cost:'背上因果'},{label:'撕约硬闯', cost:'渡主翻脸'}] },
      { id:'zhechuan', name:'折一只纸船', desc:'纸船能渡魂，船头灯已经将熄。', choices:[{label:'以血点灯', cost:'气血受损'},{label:'夺船渡因果', cost:'纸船不回'}] }
    ],
    timeFlow:2, exitCost:'离界时折寿一年，心魔 +4' },
  { id:'taichu', name:'太初帝界', glyph:'帝', color:'#7a5a22', danger:3, type:'神话',
    law:'帝威如狱，一言成法。残诏仍在四方回荡。',
    suppress:'境界压制：帝诏压身，低境者行动迟缓。',
    boost:'增益：帝经残页在此界自行显字，参悟翻倍。',
    firstEdge:'帝经与残诏共鸣，残页先入你袖。',
    factions:['帝庭残念','守诏者'], resources:['太初帝血','残诏金简'],
    events:[
      { id:'chengdi', name:'承帝威', desc:'万仙台下残诏压顶，守诏者等你跪下。', choices:[{label:'站着读诏', cost:'帝威反噬'},{label:'跪接残诏', cost:'欠帝庭因果'}] },
      { id:'podizuo', name:'破帝座', desc:'玉阶尽头帝座残影抬手，命你退下。', choices:[{label:'一步踏碎', cost:'帝诏追杀'},{label:'以经换座', cost:'耗掉悟性'}] }
    ],
    timeFlow:1.2, exitCost:'离界时帝诏反噬，心魔 +5，道伤一重' },
  { id:'wugou', name:'无垢佛界', glyph:'佛', color:'#8a6a2b', danger:2, type:'神域',
    law:'因果如镜，梵音度世。心尘未净者见沙。',
    suppress:'境界压制：杀伐神通被压，出手即招心魔。',
    boost:'增益：丹道与医术成丹率翻倍，心魔可洗。',
    firstEdge:'丹炉得佛光，你先取一勺菩提圣露。',
    factions:['无相古佛','扫地僧团'], resources:['菩提圣露','无垢莲籽'],
    events:[
      { id:'wenxin', name:'听经问心', desc:'莲池经声压住心魔，也照出旧错。', choices:[{label:'听完一卷经', cost:'错过宝物'},{label:'以丹换经', cost:'失去丹药'}] },
      { id:'sheli', name:'夺舍利', desc:'舍利浮在莲池中央，僧团低头不拦。', choices:[{label:'伸手取利', cost:'因果记名'},{label:'以丹换利', cost:'失去丹药'}] }
    ],
    timeFlow:0.8, exitCost:'离界时因果清算，灵石 -200，心魔 +2' },
  { id:'jiashi', name:'机甲残界', glyph:'甲', color:'#4a5a66', danger:2, type:'科技机甲',
    law:'钢铁为躯，算力为神。机甲只认编号。',
    suppress:'境界压制：肉身境界折损三成，御空即被击落。',
    boost:'增益：炼器与机关术收益翻倍，可拆机甲取材。',
    firstEdge:'本命器反控核心，巡逻机甲先让路。',
    factions:['残存军团','废铁商队'], resources:['寒晶装甲','机巧核心'],
    events:[
      { id:'bianhao', name:'冒充军团编号', desc:'巡逻机甲举枪要编号，军团在远处看着。', choices:[{label:'报假编号', cost:'被军团标记'},{label:'亮神兵硬闯', cost:'引来追兵'}] },
      { id:'chaijia', name:'拆解巡逻机甲', desc:'机甲换岗，动力核心还亮着蓝光。', choices:[{label:'强拆核心', cost:'军团通缉'},{label:'向商队买核', cost:'花掉灵石'}] }
    ],
    timeFlow:1, exitCost:'离界时被标记为敌，声望 -6，心魔 +1' },
  { id:'mofa', name:'浮空魔法学院', glyph:'法', color:'#5b4a8a', danger:1, type:'魔法',
    law:'言灵成律，契约高于血脉。许愿必付代价。',
    suppress:'境界压制：东土功法被视为旁门，威力下降三成。',
    boost:'增益：悟性可折法力，神通悟出速度翻倍。',
    firstEdge:'你反读誓约，星塔先熄了一盏灯。',
    factions:['星塔议会','禁书管理员'], resources:['魔晶','契约羊皮'],
    events:[
      { id:'yanling', name:'言灵试炼', desc:'星塔要你念誓换法力，法师都在等你开口。', choices:[{label:'许愿换力', cost:'欠下契约'},{label:'反用誓约', cost:'契约反噬'}] },
      { id:'jinshu', name:'禁书库借阅', desc:'管理员把禁书推来，逾期要拿记忆抵债。', choices:[{label:'立契借书', cost:'记忆抵债'},{label:'当场压价', cost:'得罪管理员'}] }
    ],
    timeFlow:1.4, exitCost:'离界时契约反噬，悟性 -1，灵石 -120' },
  { id:'honghuang', name:'洪荒凶界', glyph:'荒', color:'#6b3f2a', danger:3, type:'洪荒',
    law:'力量即道理，凶兽不与人讲价。',
    suppress:'境界压制：非炼体气血上限下降两成，伤势难愈。',
    boost:'增益：炼体与血脉突飞猛进，凶兽血可淬体。',
    firstEdge:'洞天灵兽先闻到兽血，替你咬开一条路。',
    factions:['凶兽群','补天遗族'], resources:['凶兽精血','补天石屑'],
    events:[
      { id:'xueZhan', name:'凶兽血战', desc:'独角凶兽拦路，退一步就是死。', choices:[{label:'正面硬撼', cost:'重伤'},{label:'灵兽夹击', cost:'灵宠受伤'}] },
      { id:'butian', name:'补天遗族试炼', desc:'三枚骨牌摆下，过一道才翻下一枚。', choices:[{label:'接三道试炼', cost:'重伤'},{label:'只接一道', cost:'错过石液'}] }
    ],
    timeFlow:2.2, exitCost:'离界时旧伤复发，气血 -20，寿元 -1 年' },
  { id:'wudao', name:'武道天阶', glyph:'武', color:'#8a3b2a', danger:1, type:'武道',
    law:'拳脚即真理，天阶不认出身。登几阶，天下认几阶。',
    suppress:'境界压制：法术与符箓被削七成，只能靠肉身兵刃。',
    boost:'增益：武技与兵刃招式悟出翻倍，战力直接提升。',
    firstEdge:'本命器先认天阶，守擂人让你先上三阶。',
    factions:['天阶守擂人','武盟'], resources:['龙纹铁骨','武道碑拓'],
    events:[
      { id:'dengjie', name:'登天阶', desc:'守擂人横枪拦在阶顶，笑你撑不过三招。', choices:[{label:'再战一场', cost:'筋骨受损'},{label:'请教枪法', cost:'输了半阶'}] },
      { id:'beiti', name:'拓武道碑', desc:'碑上招式只显半刻，武盟弟子盯着你的手。', choices:[{label:'强行拓碑', cost:'武盟追杀'},{label:'以铁骨换拓', cost:'失去寒铁'}] }
    ],
    timeFlow:1.8, exitCost:'离界时筋骨酸痛，气血 -10，耗时一月' },
  { id:'shikong', name:'时之裂隙', glyph:'时', color:'#3f6b6b', danger:3, type:'时空',
    law:'时间在此打结。走得越快，老得越慢。',
    suppress:'境界压制：寿元在隙内冻结，出隙一次结算。',
    boost:'增益：可回看旧局，修正一次旧因果。',
    firstEdge:'你借时差先看一步，逆命针先落半寸。',
    factions:['守时者','迷途者'], resources:['时砂','逆命针'],
    events:[
      { id:'huikan', name:'回看旧局', desc:'裂隙重演当年一幕，漏掉的一步就在眼前。', choices:[{label:'改那一步', cost:'另一段因果裂开'},{label:'只看不改', cost:'错过旧局真相'}] },
      { id:'niming', name:'逆命一针', desc:'逆命针能缝旧约，代价是另一段当场断。', choices:[{label:'缝住旧约', cost:'旧友遗忘你'},{label:'折断逆命针', cost:'裂隙记恨'}] }
    ],
    timeFlow:0.2, exitCost:'离界时时间反冲，寿元结算，心魔 +3' },
  { id:'haiyang', name:'深海古殿', glyph:'海', color:'#2a4f6b', danger:2, type:'海洋神域',
    law:'潮汐有信，深海无光。古殿认血不认人。',
    suppress:'境界压制：火系神通熄灭，御剑被水压折断。',
    boost:'增益：水系功法与丹道威力翻倍，海底灵药随手可采。',
    firstEdge:'丹炉得潮气，你先采到一株深海灵药。',
    factions:['古殿祭司','潮汐卫'], resources:['深海明珠','龙涎香'],
    events:[
      { id:'jisi', name:'古殿献祭', desc:'祭坛要带血之物，潮水已经漫到脚踝。', choices:[{label:'放血开殿', cost:'气血受损'},{label:'押旧物开殿', cost:'失去旧物'}] },
      { id:'caiyao', name:'海底采药', desc:'海沟灵药将熟，水压会把骨头压响。', choices:[{label:'强采灵药', cost:'水压伤身'},{label:'以丹换药', cost:'失去丹药'}] }
    ],
    timeFlow:1.1, exitCost:'离界时寒气入体，气血 -14' },
  { id:'xuwang', name:'虚妄之镜', glyph:'镜', color:'#6a5a7a', danger:3, type:'诡秘',
    law:'镜中映出你想要的一生。待久难辨真假。',
    suppress:'境界压制：道心不稳者入镜即迷，心魔三月加一。',
    boost:'增益：可斩镜中心魔，斩落后心魔上限下降。',
    firstEdge:'你一拳碎镜，守镜人先退半步。',
    factions:['镜中影','守镜人'], resources:['虚妄镜片','真我尘'],
    events:[
      { id:'jianxin', name:'直面镜中人', desc:'镜中你功法大成，伸手要换你的人生。', choices:[{label:'谈条件', cost:'心神不稳'},{label:'打碎镜面', cost:'心魔反噬'}] },
      { id:'posui', name:'击碎虚妄', desc:'镜宫逼你认命，守镜人在旁等你点头。', choices:[{label:'再碎一镜', cost:'神魂震荡'},{label:'收镜离开', cost:'镜宫记恨'}] }
    ],
    timeFlow:0.5, exitCost:'离界时神魂震荡，心魔 +6' }
];
const BY_ID = {};
WORLDS.forEach(w => { BY_ID[w.id] = w; });
const WORLD_MATERIALS = {
  qingming:'iron', yaogu:'jade', xingxu:'star', huangquan:'jade', taichu:'jade',
  wugou:'jade', jiashi:'iron', mofa:'star', honghuang:'dragon', wudao:'dragon',
  shikong:'star', haiyang:'jade', xuwang:'jade'
};
const BOOST_WEAPONS = {
  qingming:['sword'], yaogu:['blade'], xingxu:['spear','bell'], huangquan:['mirror','bell'],
  taichu:['staff'], wugou:['staff','mirror'], jiashi:['spear','blade'], mofa:['staff','mirror'],
  honghuang:['blade','spear'], wudao:['blade','spear','sword'], shikong:['mirror'],
  haiyang:['staff','bell'], xuwang:['mirror']
};
const LAW_MODS = {
  qingming:{ dao:0.04, armory:0.12, armoryKinds:['sword'], alchemy:-0.04, cave:0.05, label:'剑意助器' },
  yaogu:{ dao:-0.02, armory:-0.02, armoryKinds:['blade'], alchemy:0.04, cave:0.12, label:'妖血养田' },
  xingxu:{ dao:0.06, armory:0.12, armoryKinds:['spear','bell'], alchemy:-0.05, cave:0.0, label:'星髓强器' },
  huangquan:{ dao:0.08, armory:-0.05, armoryKinds:['mirror'], alchemy:0.05, cave:-0.08, label:'幽冥阴土' },
  taichu:{ dao:0.12, armory:0.04, armoryKinds:['staff'], alchemy:0.02, cave:0.05, label:'帝气显经' },
  wugou:{ dao:0.03, armory:-0.04, armoryKinds:['mirror','staff'], alchemy:0.12, cave:0.08, label:'佛光炼丹' },
  jiashi:{ dao:0.0, armory:0.12, armoryKinds:['spear','blade'], alchemy:-0.03, cave:-0.05, label:'机巧炼器' },
  mofa:{ dao:0.08, armory:-0.02, armoryKinds:['staff','mirror'], alchemy:0.04, cave:0.02, label:'言灵助悟' },
  honghuang:{ dao:0.02, armory:0.05, armoryKinds:['blade','spear'], alchemy:-0.04, cave:0.1, label:'血壤催灵' },
  wudao:{ dao:0.03, armory:0.12, armoryKinds:['blade','spear','sword'], alchemy:-0.04, cave:0.03, label:'武意淬兵' },
  shikong:{ dao:0.08, armory:-0.02, armoryKinds:['mirror'], alchemy:0.03, cave:0.15, label:'时序催生' },
  haiyang:{ dao:0.02, armory:-0.04, armoryKinds:['staff','bell'], alchemy:0.1, cave:0.08, label:'潮汐润药' },
  xuwang:{ dao:0.1, armory:-0.02, armoryKinds:['mirror'], alchemy:-0.02, cave:-0.08, label:'镜心照道' }
};
const RESOURCE_VALUE = {
  '青冥剑髓':35, '断锋寒铁':30, '妖血神晶':45, '古林道果':30, '星髓神铁':50, '陨星核':60,
  '黄泉幽晶':45, '彼岸花种':40, '太初帝血':70, '残诏金简':80, '菩提圣露':50, '无垢莲籽':40,
  '寒晶装甲':50, '机巧核心':70, '魔晶':45, '契约羊皮':40, '凶兽精血':50, '补天石屑':60,
  '龙纹铁骨':55, '武道碑拓':45, '时砂':70, '逆命针':80, '深海明珠':45, '龙涎香':50,
  '虚妄镜片':60, '真我尘':75
};

function ensure(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v7Cosmos || typeof s.v7Cosmos !== 'object';
  let w = s.v7Cosmos;
  if(legacy) w = s.v7Cosmos = { currentWorldId:null, visited:{}, routes:[], localIdentity:{}, worldFlags:{}, history:[], unlocked:false };
  if(typeof w.unlocked !== 'boolean') w.unlocked = false;
  if(w.currentWorldId !== null && typeof w.currentWorldId !== 'string') w.currentWorldId = null;
  if(!w.visited || typeof w.visited !== 'object' || Array.isArray(w.visited)) w.visited = {};
  if(!Array.isArray(w.routes)) w.routes = [];
  if(!w.localIdentity || typeof w.localIdentity !== 'object' || Array.isArray(w.localIdentity)) w.localIdentity = {};
  if(!w.worldFlags || typeof w.worldFlags !== 'object' || Array.isArray(w.worldFlags)) w.worldFlags = {};
  if(!Array.isArray(w.history)) w.history = [];
  if(w.market !== undefined && (!w.market || typeof w.market !== 'object' || Array.isArray(w.market))) w.market = null;
  Object.keys(w.visited).forEach(id => {
    const row = w.visited[id] && typeof w.visited[id] === 'object' ? w.visited[id] : (w.visited[id] = {});
    if(typeof row.identity !== 'string') row.identity = (w.localIdentity[id] && w.localIdentity[id].name) || '外来者';
    if(typeof row.reputation !== 'number') row.reputation = (w.localIdentity[id] && w.localIdentity[id].reputation) || 0;
    if(typeof row.wanted !== 'number') row.wanted = 0;
    if(typeof row.priceMod !== 'number') row.priceMod = 1;
    if(typeof row.climate !== 'string') row.climate = '';
    if(!row.resources || typeof row.resources !== 'object' || Array.isArray(row.resources)) row.resources = {};
    if(typeof row.law !== 'string') row.law = (BY_ID[id] && BY_ID[id].law) || '';
  });
  Object.keys(w.localIdentity).forEach(id => {
    const row = w.localIdentity[id] && typeof w.localIdentity[id] === 'object' ? w.localIdentity[id] : (w.localIdentity[id] = {});
    if(typeof row.name !== 'string') row.name = '外来者';
    if(typeof row.reputation !== 'number') row.reputation = 0;
  });
  if(w.routes.length > 12) w.routes = w.routes.slice(-12);
  if(w.history.length > 30) w.history.splice(0, w.history.length - 30);
  return w;
}
function world(id){ return BY_ID[id] || null; }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function realmOf(s){ return clamp(Math.round(num(s && s.realm, 0)), 0, 15); }
function modifiers(s, worldId){
  const id = worldId || (s && s.v7Cosmos && s.v7Cosmos.currentWorldId) || '';
  const row = LAW_MODS[id] || { dao:0, armory:0, armoryKinds:[], alchemy:0, cave:0, label:'无界域加成' };
  return { worldId:id, dao:row.dao || 0, armory:row.armory || 0, armoryKinds:(row.armoryKinds || []).slice(), alchemy:row.alchemy || 0, cave:row.cave || 0, label:row.label || '' };
}
function canReverse(s, def){
  const dao = s && s.v7Dao;
  if(dao){
    if(Array.isArray(dao.resonance) && dao.resonance.indexOf(def.id) >= 0) return true;
    const scriptures = dao.scriptures || {};
    if(Object.keys(scriptures).some(id => scriptures[id] && (scriptures[id].power || Number(scriptures[id].layer) >= 3))) return true;
  }
  const arm = s && s.v7Armory;
  if(arm && Number(arm.forgeStage) >= 2){
    const kinds = Object.keys(arm.blueprints || {});
    if(kinds.some(k => (BOOST_WEAPONS[def.id] || []).indexOf(k) >= 0)) return true;
  }
  const alchemy = s && s.v7Alchemy;
  if(alchemy && (Number(alchemy.quality) >= 2 || alchemy.branch) && ['wugou','haiyang','taichu','mofa'].indexOf(def.id) >= 0) return true;
  return false;
}
function suppressionOf(s, def){
  const gap = def.danger * 2 - realmOf(s);
  if(gap <= 0) return { gap:0, reverse:false, text:def.suppress };
  if(canReverse(s, def)) return { gap:0, reverse:true, text:'法则反用：' + def.name + '的压制被帝经、神兵或丹道倒卷。' };
  return { gap:Math.max(0, gap), reverse:false, text:def.suppress };
}
function applySuppression(s, def){
  const row = suppressionOf(s, def);
  if(row.reverse) return ['法则反用：' + def.name + '压制倒卷'];
  if(row.gap <= 0) return [];
  const heart = Math.min(6, row.gap);
  s.heartDemon = clamp(num(s.heartDemon, 0) + heart, 0, 100);
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - row.gap * 4));
  return ['境界压制：' + def.name + ' · 心魔 +' + heart + ' · 气血 -' + (row.gap * 4)];
}
function applyBoost(s, def, gains){
  const tags = (s.v7Dao && s.v7Dao.resonance) || [];
  const match = tags.some(t => String(t) === def.id);
  if(match){ gains.push('界域共鸣：' + def.type + ' · 收益翻倍'); return 2; }
  const arm = s.v7Armory;
  const kinds = arm && arm.forgeStage > 0 ? Object.keys(arm.blueprints || {}) : [];
  const weapon = kinds.find(k => (BOOST_WEAPONS[def.id] || []).indexOf(k) >= 0);
  if(weapon){ gains.push('神兵共鸣：' + def.name + ' · 收益翻倍'); return 2; }
  return 1;
}
function addHistory(w, row){
  w.history.push(row);
  if(w.history.length > 30) w.history.splice(0, w.history.length - 30);
}
function grantDaoFragment(s, worldId, count){
  try {
    if(window.V7Dao && V7Dao.grantFragment) return V7Dao.grantFragment(s, worldId, count || 1);
    if(window.V7Dao && V7Dao.ensure){ const d = V7Dao.ensure(s); d.fragments = d.fragments || {}; d.fragments[worldId] = (d.fragments[worldId] || 0) + (count || 1); return d.fragments[worldId]; }
  } catch(_){}
  return 0;
}
function grantWorldHerb(s, worldId){
  try {
    if(window.V7Alchemy && V7Alchemy.grantWorldHerb) return V7Alchemy.grantWorldHerb(s, worldId);
    const map = { qingming:'古林道果', yaogu:'古林道果', xingxu:'补天石屑', huangquan:'彼岸花种', taichu:'太初帝血', wugou:'菩提圣露', jiashi:'凶兽精血', mofa:'虚妄镜片', honghuang:'凶兽精血', wudao:'龙涎香', shikong:'真我尘', haiyang:'深海明珠', xuwang:'真我尘' };
    const herb = map[worldId];
    if(!herb) return '';
    s.bag = s.bag || {};
    s.bag[herb] = Math.max(0, Math.round(num(s.bag[herb], 0) + 1));
    return herb;
  } catch(_){ return ''; }
}
function noteCaveWorld(s, worldId){
  try {
    if(!window.V6Discovery || !V6Discovery.isFound(s, 'cave') || !window.V7Cave) return;
    const c = V7Cave.ensure(s);
    if(!c.worldId) V7Cave.open(s, worldId);
    else if(V7Cave.noteWorld) V7Cave.noteWorld(s, worldId);
  } catch(_){}
}
function basePriceOf(s, worldId, resource){
  const w = ensure(s);
  const row = w && w.visited && w.visited[worldId];
  const base = RESOURCE_VALUE[resource] || 30;
  const rep = row ? num(row.reputation, 0) : 0;
  const wanted = row ? num(row.wanted, 0) : 0;
  const mod = row ? num(row.priceMod, 1) : 1;
  const price = base * mod * (1 + Math.min(0.6, rep * 0.015) - Math.min(0.45, wanted * 0.08));
  return Math.max(8, Math.round(price));
}
function priceOf(s, worldId, resource){
  try {
    if(window.V8Trade && V8Trade.quote){
      const q = V8Trade.quote(s, worldId, resource);
      if(q && q.low) return Math.max(1, Math.round((q.low + q.high) / 2));
    }
  } catch(_){}
  return basePriceOf(s, worldId, resource);
}
function sellResource(s, worldId, resource){
  const w = ensure(s);
  if(!w || !resource) return { ok:false, msg:'没有可兑现的资源' };
  const have = Math.max(0, Math.round(num(s.bag && s.bag[resource], 0)));
  if(have < 1) return { ok:false, msg:'背包里没有这种界域资源' };
  const price = priceOf(s, worldId, resource);
  s.bag[resource] = have - 1;
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + price));
  const row = w.visited[worldId] || (w.visited[worldId] = { firstAt:nowMonth(s), lastAt:nowMonth(s), visits:0, identity:'外来者', reputation:0, resources:{}, law:(BY_ID[worldId] && BY_ID[worldId].law) || '', wanted:0, priceMod:1, climate:'' });
  row.priceMod = clamp(num(row.priceMod, 1) - 0.04, 0.7, 1.6);
  try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, worldId, resource, 1, -1, '散售'); } catch(_){}
  addHistory(w, { kind:'sell', worldId, resource, at:nowMonth(s), price });
  return { ok:true, price, text:'你带出' + resource + '，在' + ((BY_ID[worldId] && BY_ID[worldId].name) || '界外') + '兑得 ' + price + ' 灵石。' };
}
function tick(s, month){
  const w = ensure(s);
  if(!w) return 0;
  const now = Math.max(1, Math.round(Number(month) || num(s && s.worldMonths, 1)));
  if(!w.market || now > num(w.market.month, 0)){
    const wi = Math.floor(h01(s, 'market-world:' + now) * WORLDS.length) % WORLDS.length;
    const def = WORLDS[wi];
    const ri = Math.floor(h01(s, 'market-res:' + now) * def.resources.length) % def.resources.length;
    const res = def.resources[ri];
    const bonus = 10 + Math.floor(h01(s, 'market-bonus:' + now) * 26);
    w.market = { month:now, worldId:def.id, resource:res, bonus, price:Math.round((RESOURCE_VALUE[res] || 30) * (1 + bonus / 100)), ready:true };
    return 1;
  }
  return 0;
}
function claimMarket(s){
  const w = ensure(s);
  if(!w || !w.market || !w.market.ready) return { ok:false, msg:'本月行情已经兑现' };
  const m = w.market;
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + num(m.price, 0)));
  m.ready = false;
  try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, m.worldId, m.resource, -1, 2, '行情兑现'); } catch(_){}
  addHistory(w, { kind:'market', worldId:m.worldId, resource:m.resource, at:nowMonth(s), price:m.price });
  return { ok:true, price:m.price, text:'本月行情兑现：' + m.resource + ' +' + m.price + ' 灵石。' };
}
function startJourney(s, worldId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const w = ensure(s);
  const def = BY_ID[worldId];
  if(!s || !w || !def) return { ok:false, msg:'此界尚未显化' };
  if(!w.unlocked) return { ok:false, msg:'界门尚未开启' };
  if(w.active && !w.active.done) return { ok:false, msg:'上一段穿行尚未结束' };
  let politicsGate = { ok:true, costs:[] };
  try { if(window.V8Politics && V8Politics.entryGate) politicsGate = V8Politics.entryGate(s, worldId); } catch(_){}
  if(politicsGate && politicsGate.ok === false) return { ok:false, msg:politicsGate.msg || '势力封了界门' };
  const now = nowMonth(s);
  const sup = applySuppression(s, def);
  if(politicsGate && politicsGate.costs) politicsGate.costs.forEach(x => sup.push(x));
  const gains = [];
  const mult = applyBoost(s, def, gains);
  const prev = w.visited[worldId];
  const first = !prev || num(prev.visits, 0) === 0;
  if(!w.visited[worldId]){
    w.visited[worldId] = { firstAt:now, lastAt:now, visits:0, identity:'外来者', reputation:0, resources:{}, law:def.law, wanted:0, priceMod:1, climate:'' };
  }
  const row = w.visited[worldId];
  row.lastAt = now;
  row.visits = num(row.visits, 0) + 1;
  row.law = def.law;
  row.climate = climateName(def.id);
  if(!w.localIdentity[worldId]) w.localIdentity[worldId] = { name:'外来者', reputation:0 };
  row.identity = w.localIdentity[worldId].name || '外来者';
  row.reputation = num(w.localIdentity[worldId].reputation, 0);
  if(w.routes.indexOf(worldId) < 0) w.routes.push(worldId);
  if(w.routes.length > 12) w.routes = w.routes.slice(-12);
  w.active = { worldId, step:0, startedAt:now, months:0, done:false, path:[], events:def.events.map(e => e.id), mult };
  w.currentWorldId = worldId;
  try {
    if(window.V8Politics && V8Politics.onEnter){
      const extra = V8Politics.onEnter(s, worldId, w.active);
      if(extra && extra.length) extra.forEach(x => sup.push(x));
    }
  } catch(_){}
  let eventIds = def.events.map(e => e.id);
  try {
    if(window.V8Politics){
      const pw = V8Politics.ensure(s).worlds[worldId];
      const pf = pw && pw.factions ? pw.factions.slice().sort((a, b) => (num(b.relation, 0) + num(b.reputation, 0)) - (num(a.relation, 0) + num(a.reputation, 0)))[0] : null;
      if(pf && pf.wanted >= 4 && eventIds.length > 1 && eventIds[0] !== def.events[0].id) eventIds = eventIds.slice().reverse();
      else if(pf && (pf.reputation >= 8 || pf.relation >= 10) && eventIds.length > 1) eventIds = eventIds.slice().reverse();
    }
  } catch(_){}
  w.active.events = eventIds;
  if(first){
    gains.push('先手：' + def.firstEdge);
    const firstStones = 10 + def.danger * 10;
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + firstStones));
    gains.push('灵石 +' + firstStones);
    grantDaoFragment(s, worldId, 1);
    gains.push('帝经残页：' + def.name + ' +1');
    const herb = grantWorldHerb(s, worldId);
    if(herb) gains.push('诸天灵药：' + herb + ' +1');
    noteCaveWorld(s, worldId);
  }
  addHistory(w, { kind:'enter', worldId, at:now, first, text:'踏入' + def.name + (first ? '，得先手。' : '。') });
  return { ok:true, world:def, active:w.active, gains, costs:sup, first };
}
function climateName(worldId){
  try { if(window.V7Cave && V7Cave.climateOf) return V7Cave.climateOf(worldId).name || ''; } catch(_){}
  const map = { qingming:'剑意春涧', yaogu:'古林湿热', xingxu:'星尘寒夜', huangquan:'幽冥阴土', taichu:'帝气充盈', wugou:'佛光莲池', jiashi:'铁锈旱地', mofa:'魔力温室', honghuang:'蛮荒血壤', wudao:'山阶劲风', shikong:'时序错位', haiyang:'潮汐水府', xuwang:'镜中幻土' };
  return map[worldId] || '';
}
function currentEvent(s){
  const w = ensure(s);
  if(!w || !w.active || w.active.done) return null;
  const def = BY_ID[w.active.worldId];
  const ev = def && def.events[w.active.step];
  return ev ? { def, ev, step:w.active.step } : null;
}
function shortText(s){
  return [...String(s || '')].slice(0, 50).join('');
}
function choose(s, idx){
  s = s || (typeof state !== 'undefined' ? state : null);
  const w = ensure(s);
  if(!s || !w || !w.active || w.active.done) return { ok:false, msg:'这段穿行已经结束' };
  const def = BY_ID[w.active.worldId];
  const ev = def.events[w.active.step];
  if(!ev) return { ok:false, msg:'此界已无事可做' };
  const choice = clamp(Math.round(num(idx, 0)), 0, 1);
  const now = nowMonth(s);
  const row = w.visited[def.id] || (w.visited[def.id] = { firstAt:now, lastAt:now, visits:1, identity:'外来者', reputation:0, resources:{}, law:def.law, wanted:0, priceMod:1, climate:climateName(def.id) });
  const wanted = num(row.wanted, 0);
  const mods = modifiers(s, def.id);
  const roll = h01(s, 'cosmos:' + def.id + ':' + w.active.step + ':' + choice + ':' + w.active.startedAt);
  const good = roll + (choice === 0 ? -Math.min(0.2, wanted * 0.045) : 0.05) + mods.armory * 0.05 > (choice === 0 ? 0.34 : 0.38);
  const months = Math.max(1, Math.round(def.timeFlow * (1 + (roll > 0.6 ? 1 : 0))));
  const gains = [];
  const costs = [];
  const mult = w.active.mult || 1;
  const res = def.resources[choice % def.resources.length];
  if(good){
    const baseStones = choice === 0 ? (20 + def.danger * 25) : (35 + def.danger * 35);
    const stones = Math.round(baseStones * mult);
    s.stones = Math.max(0, Math.round(num(s.stones, 0)) + stones);
    gains.push('灵石 +' + stones);
    s.bag = s.bag || {};
    s.bag[res] = Math.max(0, Math.round(num(s.bag[res], 0) + 1));
    row.resources[res] = Math.max(0, Math.round(num(row.resources[res], 0) + 1));
    gains.push('界域资源：' + res + ' +1');
    const mat = WORLD_MATERIALS[def.id];
    if(mat && window.V7Armory && V7Armory.grantMaterial){
      try {
        V7Armory.grantMaterial(s, mat, 1);
        const mdef = (V7Armory.MATERIALS || []).find(x => x.id === mat);
        gains.push('可锻器材：' + (mdef ? mdef.name : mat) + ' +1');
      } catch(_){}
    }
    const frag = grantDaoFragment(s, def.id, 1);
    if(frag) gains.push('帝经残页：' + def.name + ' +1');
    const herb = grantWorldHerb(s, def.id);
    if(herb) gains.push('诸天灵药：' + herb + ' +1');
    noteCaveWorld(s, def.id);
    const rep = choice === 0 ? (2 + def.danger) : (1 + def.danger);
    w.localIdentity[def.id] = w.localIdentity[def.id] || { name:'外来者', reputation:0 };
    w.localIdentity[def.id].reputation = Math.max(0, num(w.localIdentity[def.id].reputation, 0) + rep);
    row.reputation = w.localIdentity[def.id].reputation;
    gains.push('当地声望 +' + rep);
    if(choice === 0 && def.danger >= 2){
      row.wanted = Math.min(9, wanted + 1);
      gains.push('通缉 +1');
    } else if(choice === 1){
      row.priceMod = clamp(num(row.priceMod, 1) + 0.06, 0.7, 1.6);
    }
  } else {
    const heart = 1 + def.danger;
    s.heartDemon = clamp(num(s.heartDemon, 0) + heart, 0, 100);
    costs.push('心魔 +' + heart);
    const hpLoss = def.danger * 3;
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - hpLoss));
    costs.push('气血 -' + hpLoss);
    if(choice === 0) row.wanted = Math.min(9, wanted + 1);
  }
  w.active.path.push(ev.id);
  w.active.step = w.active.step + 1;
  w.active.months = num(w.active.months, 0) + months;
  s.worldMonths = now + months;
  row.lastAt = s.worldMonths;
  w.worldFlags[def.id + ':' + ev.id] = good ? 1 : 0;
  try {
    if(window.V8Politics && V8Politics.onChoice){
      const politicalCosts = V8Politics.onChoice(s, def.id, choice, { ok:true, gains });
      if(politicalCosts && politicalCosts.length) politicalCosts.forEach(x => costs.push(x));
    }
  } catch(_){}
  let text = good
    ? (choice === 0 ? '你当场夺下' + res + '，' + def.factions[0] + '记住了你的脸。' : '你借' + def.factions[0] + '的规矩压价，带走' + res + '。')
    : def.factions[0] + '反手压制，你带伤退走。';
  addHistory(w, { kind:'event', worldId:def.id, eventId:ev.id, at:s.worldMonths, good, choice, text:shortText(text) });
  if(w.active.step >= def.events.length){
    w.active.done = true;
    const exit = applyExitCost(s, def, gains, costs);
    text = shortText(text + '界门合拢，离界代价已扣。');
    return { ok:true, done:true, def, gains, costs:costs.concat(exit), text };
  }
  return { ok:true, done:false, def, gains, costs, text:shortText(text) };
}
function subInsight(s, n){
  s.karma = s.karma || {};
  s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, 0) + Number(n || 0)));
  s.insight = s.karma.insight;
}
function applyExitCost(s, def, gains, costs){
  const out = [];
  const w = ensure(s);
  const row = w && w.visited && w.visited[def.id];
  if(def.id === 'qingming'){
    s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100); s.hp = Math.max(1, Math.round(num(s.hp, 100) - 8));
    out.push('剑意反噬 · 心魔 +2 · 气血 -8');
  } else if(def.id === 'yaogu'){
    s.heartDemon = clamp(num(s.heartDemon, 0) + 3, 0, 100); s.worldMonths = num(s.worldMonths, 1) + 1;
    out.push('血脉躁动 · 心魔 +3 · 耗时一月');
  } else if(def.id === 'xingxu'){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 12)); subInsight(s, -1);
    out.push('星辉灼脉 · 气血 -12 · 悟性 -1');
  } else if(def.id === 'huangquan'){
    s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0) - 1)); s.heartDemon = clamp(num(s.heartDemon, 0) + 4, 0, 100);
    out.push('折寿一年 · 心魔 +4');
  } else if(def.id === 'taichu'){
    s.heartDemon = clamp(num(s.heartDemon, 0) + 5, 0, 100);
    try { if(window.V7Dao && V7Dao.ensure) V7Dao.ensure(s).backlash = num(V7Dao.ensure(s).backlash, 0) + 1; } catch(_){}
    out.push('帝诏反噬 · 心魔 +5 · 道伤一重');
  } else if(def.id === 'wugou'){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 200)); s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
    out.push('因果清算 · 灵石 -200 · 心魔 +2');
  } else if(def.id === 'jiashi'){
    if(row){ row.reputation = Math.max(0, Math.round(num(row.reputation, 0) - 6)); if(w.localIdentity[def.id]) w.localIdentity[def.id].reputation = row.reputation; }
    s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
    out.push('军团敌视 · 声望 -6 · 心魔 +1');
  } else if(def.id === 'mofa'){
    subInsight(s, -1); s.stones = Math.max(0, Math.round(num(s.stones, 0) - 120));
    out.push('契约反噬 · 悟性 -1 · 灵石 -120');
  } else if(def.id === 'honghuang'){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 20)); s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0) - 1));
    out.push('旧伤复发 · 气血 -20 · 寿元 -1 年');
  } else if(def.id === 'wudao'){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 10)); s.worldMonths = num(s.worldMonths, 1) + 1;
    out.push('筋骨酸痛 · 气血 -10 · 耗时一月');
  } else if(def.id === 'shikong'){
    s.heartDemon = clamp(num(s.heartDemon, 0) + 3, 0, 100);
    out.push('时间反冲 · 心魔 +3');
  } else if(def.id === 'haiyang'){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 14));
    out.push('寒气入体 · 气血 -14');
  } else if(def.id === 'xuwang'){
    s.heartDemon = clamp(num(s.heartDemon, 0) + 6, 0, 100);
    out.push('神魂震荡 · 心魔 +6');
  } else {
    s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
    out.push('界域余波 · 心魔 +2');
  }
  if(w){ w.active = null; w.currentWorldId = null; }
  return out;
}
function leave(s){
  const w = ensure(s);
  if(!w || !w.active) return { ok:false, msg:'你不在任何界域之中' };
  const def = BY_ID[w.active.worldId];
  const gains = [], costs = [];
  const politicalCosts = [];
  try {
    if(window.V8Politics && V8Politics.exitCost){
      const political = V8Politics.exitCost(s, def.id);
      if(political && political.length) political.forEach(x => politicalCosts.push(x));
    }
  } catch(_){}
  const exit = applyExitCost(s, def, gains, costs);
  addHistory(w, { kind:'leave', worldId:def.id, at:nowMonth(s), text:'离开' + def.name });
  return { ok:true, def, gains, costs:politicalCosts.concat(exit) };
}
function firstJourney(s, idx){
  const w = ensure(s);
  if(!w) return null;
  w.unlocked = true;
  const def = WORLDS[idx === 1 ? 1 : 0];
  const res = startJourney(s, def.id);
  if(res.ok && w.active) choose(s, 0);
  return res;
}
function tierLabel(d){ return d === 1 ? '低危' : d === 2 ? '中危' : '高危'; }
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return '';
  const w = ensure(s);
  const E = esc;
  const activeDef = w.active ? BY_ID[w.active.worldId] : null;
  const curId = activeDef ? activeDef.id : (w.currentWorldId || (w.routes.length ? w.routes[w.routes.length - 1] : ''));
  const curDef = curId ? BY_ID[curId] : null;
  const curEvent = currentEvent(s);
  const market = w.market && w.market.ready ? w.market : null;
  const nextGain = curEvent
    ? curEvent.def.resources.map(E).join('、') + ' · 器材 · 残页 · 灵药'
    : (curDef ? curDef.resources.map(E).join('、') + ' · 先手资源' : '启程后先得界域资源、器材与残页');
  const summary = '<div class="v5plus-card" id="v7CosmosSummary" style="margin-bottom:9px;padding:10px 11px">' +
    '<div class="v5plus-card-head"><b>当前世界 · ' + E(curDef ? curDef.name : '界门之外') + '</b><span style="font-size:11px;color:#8a6a2b">' + (curDef ? E(tierLabel(curDef.danger)) + ' · ' + E(curDef.type) : '尚未启程') + '</span></div>' +
    (curDef
      ? '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">法则：' + E(curDef.law) + '</div>' +
        '<div style="font-size:11.5px;line-height:1.6;color:#7b7062">压制：' + E(curDef.suppress) + '</div>' +
        '<div style="font-size:11.5px;line-height:1.6;color:#3e6b58">增益：' + E(curDef.boost) + '</div>' +
        '<div style="font-size:11.5px;line-height:1.6;color:#6d4c12">下一步能拿：' + nextGain + '</div>' +
        '<div style="font-size:11.5px;line-height:1.6;color:#8a3b2a">离开代价：' + E(curDef.exitCost) + '</div>'
      : '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">选一界启程。首次到达有先手优势，带出的资源会受声望与通缉影响。</div>') +
    '</div>';
  let v8Summary = '';
  try {
    if(curId && window.V8Politics && V8Politics.summaryHtml){
      v8Summary = '<div id="v7CosmosV8Summary" class="v5plus-card" style="margin-bottom:9px;padding:8px 10px">' +
        V8Politics.summaryHtml(s, curId, true) +
        '<div style="display:flex;gap:7px;margin-top:7px"><button type="button" data-v7cosmos="politics" style="flex:1;min-height:44px;border:1px solid #d8cfbf;background:#fffaf0;color:#5f4a2b;border-radius:9px;font-weight:600">势力册</button>' +
        '<button type="button" data-v7cosmos="trade" style="flex:1;min-height:44px;border:1px solid #b8c9bf;background:#f7fbf8;color:#315d4e;border-radius:9px;font-weight:600">商路与仓位</button></div></div>';
    }
  } catch(_){}
  const marketHtml = market
    ? '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>本月行情</b><span style="font-size:11px;color:#3e6b58">可兑现 +' + E(market.bonus) + '%</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">' + E((BY_ID[market.worldId] || {}).name || '') + ' · ' + E(market.resource) + ' · ' + E(market.price) + ' 灵石</div>' +
      '<button type="button" data-v7cosmos="claimMarket" style="min-height:44px;margin-top:5px;padding:0 14px;border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:9px;font-weight:600">兑现本月行情</button></div>'
    : '';
  const activeHtml = w.active ? (() => {
    const def = BY_ID[w.active.worldId];
    const cur = currentEvent(s);
    const choiceHtml = cur ? cur.ev.choices.map((c, i) =>
      '<button type="button" class="v6-choice-btn" data-v7cosmos="pick" data-i="' + i + '" style="min-height:44px;margin-top:6px"><b>' + E(c.label) + '</b><small>代价：' + E(c.cost) + '</small></button>'
    ).join('') : '';
    return '<div class="v5plus-card" id="v7CosmosActive" style="margin-bottom:9px;padding:10px 11px"><div class="v5plus-card-head"><b>正在穿行 · ' + E(def.name) + '</b><span style="font-size:11px;color:#8a6a2b">第 ' + (w.active.step + 1) + ' 站 / ' + def.events.length + '</span></div>' +
      '<div style="font-size:12px;line-height:1.65;color:#3b3328">' + (cur ? E(cur.ev.desc) : '此界已走完，界门已经合拢。') + '</div>' +
      choiceHtml +
      '<button type="button" class="v6-btn" data-v7cosmos="leave" style="min-height:44px;margin-top:8px">离开此界（' + E(def.exitCost) + '）</button></div>';
  })() : '';
  const rows = WORLDS.map(def => {
    const visited = w.visited[def.id];
    const ident = w.localIdentity[def.id];
    const active = w.active && w.active.worldId === def.id;
    const price = def.resources.map(r => E(r) + ' ' + priceOf(s, def.id, r) + ' 石').join(' · ');
    return '<div data-v7world="' + E(def.id) + '" style="padding:9px 0;border-top:1px solid #f0ebe1">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13.5px;color:' + E(def.color) + '">' + E(def.name) + '</b>' +
        '<span style="font-size:10.5px;color:#8a6a2b">' + E(tierLabel(def.danger)) + ' · ' + E(def.type) + '</span>' +
      '</div>' +
      '<div style="font-size:11.5px;line-height:1.55;color:#5e5344;margin-top:2px">法则：' + E(def.law) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#3e6b58">增益：' + E(def.boost) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#6d4c12">可得：' + price + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#8a3b2a">离界：' + E(def.exitCost) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:5px">' +
        '<span style="font-size:10.5px;color:#968a78">' + (visited ? '已入 ' + visited.visits + ' 次 · 声望 ' + (ident && ident.reputation || 0) + ' · 通缉 ' + (visited.wanted || 0) : '尚未踏入') + '</span>' +
        '<button type="button" data-v7cosmos="go" data-id="' + E(def.id) + '" ' + (active ? 'disabled' : '') + ' style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:9px;font-size:11.5px;font-weight:600;padding:5px 12px;min-height:44px">' + (active ? '穿行中' : '启程') + '</button>' +
      '</div></div>';
  }).join('');
  return '<div id="v7CosmosPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>诸天界门 · 万界穿行</b><span style="font-size:11px;color:#8a6a2b">已访 ' + Object.keys(w.visited).length + ' / ' + WORLDS.length + ' 界</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">穿界夺资源，带出改价，惹势力就接追杀。每次穿行两站，每站两选。</div></div>' +
    summary + v8Summary + activeHtml + marketHtml +
    '<div class="v5plus-card" style="padding:9px 10px"><div class="v5plus-card-head"><b>' + WORLDS.length + ' 界</b><span style="font-size:11px;color:#8a6a2b">三档危险度</span></div>' + rows + '</div>' +
    '</div>';
}
function openPanel(){
  const s = typeof state !== 'undefined' ? state : null;
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天界门 · 万界穿行</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起界门</button></div>', false);
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v7cosmos]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  const act = el.dataset.v7cosmos;
  if(act === 'go'){
    const r = startJourney(s, el.dataset.id);
    if(!r.ok){ try { if(typeof toast === 'function') toast(r.msg || '界门未开'); } catch(_){} return; }
    openPanel();
    return;
  }
  if(act === 'pick'){
    const r = choose(s, Number(el.dataset.i) || 0);
    if(r.ok && r.text){ try { if(typeof toast === 'function') toast(r.text); } catch(_){} }
    openPanel();
    return;
  }
  if(act === 'leave'){
    const r = leave(s);
    if(r.ok && r.costs && r.costs.length){ try { if(typeof toast === 'function') toast(r.costs.join(' · ')); } catch(_){} }
    openPanel();
    return;
  }
  if(act === 'claimMarket'){
    const r = claimMarket(s);
    if(r.ok && r.text){ try { if(typeof toast === 'function') toast(r.text); } catch(_){} }
    openPanel();
    return;
  }
  if(act === 'politics'){
    try { if(window.V8Politics && V8Politics.openPanel && V8Politics.openPanel()) return; } catch(_){}
    return;
  }
  if(act === 'trade'){
    try { if(window.V8Trade && V8Trade.openPanel && V8Trade.openPanel()) return; } catch(_){}
    try { if(typeof toast === 'function') toast('先探明一处以上界域，商路才会显出来'); } catch(_){}
  }
}
function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created){ ensure(s); tick(s, s.worldMonths); } }, 'v7-cosmos-tick'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V7Cosmos = {
  version:'8.0.0', WORLDS, BY_ID, ensure, world, worlds(){ return WORLDS.slice(); },
  startJourney, choose, leave, currentEvent, firstJourney, panelHtml, openPanel, tick, claimMarket, sellResource, priceOf, basePriceOf,
  dangerTiers(){ return [1,2,3]; }, applySuppression, suppressionOf, modifiers, canReverse
};
})();
