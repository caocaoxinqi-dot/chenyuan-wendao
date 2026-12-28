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
    law:'剑为骨，意斩界。万剑有灵，认意不认人，剑意不足者拔剑即遭反噬。',
    suppress:'境界压制：入界后灵力运转减半，剑修以外功法威力下降两成。',
    boost:'增益：以剑意立誓者可借万剑之力，剑类神兵成长加快。',
    factions:['青冥剑宗','守冢剑灵'], resources:['青冥剑髓','断锋寒铁'],
    events:[
      { id:'wenbei', name:'万剑碑林问剑', desc:'把名字刻上剑碑，向此界剑意讨一句话。' },
      { id:'duanjian', name:'断锋天堑拾剑', desc:'深渊两岸插满无主古剑，取一柄便要接下它的旧怨。' }
    ],
    timeFlow:1, exitCost:'离界时剑意反噬，心魔 +2，气血 -8' },
  { id:'yaogu', name:'万妖古界', glyph:'妖', color:'#5c6b2f', danger:2, type:'妖族',
    law:'弱肉强食，血脉为尊。古林里每一片叶子都记着谁曾在这里输过。',
    suppress:'境界压制：人族修士在古界灵气稀薄，吐纳效率下降四成。',
    boost:'增益：妖族血脉或灵宠在此界如鱼得水，驯兽与炼体收益翻倍。',
    factions:['妖庭','白鹿君一脉'], resources:['妖血神晶','古林道果'],
    events:[
      { id:'xueqi', name:'妖庭换血契', desc:'以一滴心头血换妖庭一句承诺，成则百妖让路。' },
      { id:'daoguo', name:'古林夺道果', desc:'趁妖月当空摘走将熟的道果，妖庭的怒火会跟着你走出古界。' }
    ],
    timeFlow:1.5, exitCost:'离界时血脉躁动，心魔 +3，需静养一月' },
  { id:'xingxu', name:'星墟残界', glyph:'星', color:'#3d3f73', danger:2, type:'科技',
    law:'引力错乱，星辰为薪。碎陆悬在虚空，走错一步便坠入无底星海。',
    suppress:'境界压制：科技造物在此界失灵三成，符箓与阵法消耗翻倍。',
    boost:'增益：星髓可强化神兵器骨，机巧类百艺在此界收益翻倍。',
    factions:['观星者残部','星骸巨神'], resources:['星髓神铁','陨星核'],
    events:[
      { id:'yinxing', name:'引星入体', desc:'把星辉引入经脉，成则道基生辉，败则经脉结霜。' },
      { id:'xinghai', name:'陨星海捞核', desc:'撬开半熄的星核，把残存本源攥进掌心。' }
    ],
    timeFlow:0.6, exitCost:'离界时星辉灼脉，气血 -12，悟性 -1' },
  { id:'huangquan', name:'幽冥黄泉界', glyph:'冥', color:'#5a3b4a', danger:3, type:'诡秘',
    law:'生死有账，渡口认约。借来的命要还，欠下的债要清，纸船渡魂不渡活人。',
    suppress:'境界压制：阳世功法在此界折损五成，寿元流逝加倍。',
    boost:'增益：因果类神通在此界威力翻倍，可读取亡魂记忆。',
    factions:['黄泉渡主','无灯渡口'], resources:['黄泉幽晶','彼岸花种'],
    events:[
      { id:'renyue', name:'认下旧约', desc:'把手按在旧契上，替一段没人认领的旧账画押。' },
      { id:'zhechuan', name:'折一只纸船', desc:'照旧例折船渡魂，船能过去，人未必能全身而退。' }
    ],
    timeFlow:2, exitCost:'离界时折寿三月，心魔 +4' },
  { id:'taichu', name:'太初帝界', glyph:'帝', color:'#7a5a22', danger:3, type:'神话',
    law:'帝威如狱，一言成法。帝庭废墟之上，残存的帝诏仍在四方回荡。',
    suppress:'境界压制：帝诏压身，低于化神者行动迟缓，法术吟唱加倍。',
    boost:'增益：帝经残页在此界可自行显字，参悟速度翻倍。',
    factions:['帝庭残念','守诏者'], resources:['太初帝血','残诏金简'],
    events:[
      { id:'chengdi', name:'承帝威', desc:'在万仙台下接一道残诏，借帝威压过四方残念。' },
      { id:'podizuo', name:'破帝座', desc:'不跪不拜，径直走上玉阶，把帝座上的残影打碎。' }
    ],
    timeFlow:1.2, exitCost:'离界时帝诏反噬，心魔 +5，道伤一重' },
  { id:'wugou', name:'无垢佛界', glyph:'佛', color:'#8a6a2b', danger:2, type:'神域',
    law:'因果如镜，梵音度世。心有尘者入界见沙，心无尘者入界见莲。',
    suppress:'境界压制：杀伐神通在此界被压制，出手即招心魔。',
    boost:'增益：丹道与医术在此界成丹率翻倍，心魔可被洗去。',
    factions:['无相古佛','扫地僧团'], resources:['菩提圣露','无垢莲籽'],
    events:[
      { id:'wenxin', name:'听经问心', desc:'在莲池边坐下来，听完一卷经，也看清自己心里的尘。' },
      { id:'sheli', name:'夺舍利', desc:'伸手取走莲池中央那颗舍利，佛界不会拦你，因果会。' }
    ],
    timeFlow:0.8, exitCost:'离界时因果清算，灵石 -200，心魔 +2' },
  { id:'jiashi', name:'机甲残界', glyph:'甲', color:'#4a5a66', danger:2, type:'科技机甲',
    law:'钢铁为躯，算力为神。残破机甲仍按千年前的军令巡逻，不认修士只认编号。',
    suppress:'境界压制：肉身境界在此界折损三成，御空飞行被击落。',
    boost:'增益：炼器与机关术在此界收益翻倍，可拆解机甲取材。',
    factions:['残存军团','废铁商队'], resources:['寒晶装甲','机巧核心'],
    events:[
      { id:'bianhao', name:'冒充军团编号', desc:'报出一串千年前的编号，让巡逻机甲把你当作归队士兵。' },
      { id:'chaijia', name:'拆解巡逻机甲', desc:'趁换岗时拆走一台机甲的动力核心，军团会记住你。' }
    ],
    timeFlow:1, exitCost:'离界时被标记为敌，名望 -6，道伤一重' },
  { id:'mofa', name:'浮空魔法学院', glyph:'法', color:'#5b4a8a', danger:1, type:'魔法',
    law:'言灵成律，契约高于血脉。许下的每个愿望都要用等价的东西交换。',
    suppress:'境界压制：东土功法在此界被视为旁门，威力下降三成。',
    boost:'增益：悟性在此界折算为法力，神通悟出速度翻倍。',
    factions:['星塔议会','禁书管理员'], resources:['魔晶','契约羊皮'],
    events:[
      { id:'yanling', name:'言灵试炼', desc:'在星塔下念出一句誓言，塔会判定你能否承担它的代价。' },
      { id:'jinshu', name:'禁书库借阅', desc:'与管理员立契借阅禁书，逾期不还便要拿记忆抵债。' }
    ],
    timeFlow:1.4, exitCost:'离界时契约反噬，悟性 -1，灵石 -120' },
  { id:'honghuang', name:'洪荒凶界', glyph:'荒', color:'#6b3f2a', danger:3, type:'洪荒',
    law:'力量即道理，凶兽不与人讲价。弱者的名字不配被记住。',
    suppress:'境界压制：非炼体修士气血上限下降两成，伤势难愈。',
    boost:'增益：炼体与血脉在此界突飞猛进，凶兽血可淬体。',
    factions:['凶兽群','补天遗族'], resources:['凶兽精血','补天石屑'],
    events:[
      { id:'xueZhan', name:'凶兽血战', desc:'与一头独角凶兽正面撞上，退一步就是死。' },
      { id:'butian', name:'补天遗族试炼', desc:'接下遗族的三道试炼，换取一滴补天石液。' }
    ],
    timeFlow:2.2, exitCost:'离界时旧伤复发，气血 -20，寿元 -1 年' },
  { id:'wudao', name:'武道天阶', glyph:'武', color:'#8a3b2a', danger:1, type:'武道',
    law:'拳脚即真理，天阶不认出身。登上第几阶，天下便认你第几。',
    suppress:'境界压制：法术与符箓在此界被削去七成，只能靠肉身与兵刃。',
    boost:'增益：武技与兵刃招式在此界悟出速度翻倍，战力直接提升。',
    factions:['天阶守擂人','武盟'], resources:['龙纹铁骨','武道碑拓'],
    events:[
      { id:'dengjie', name:'登天阶', desc:'一步一阶向上打，每胜一场，名望与肉身都涨一分。' },
      { id:'beiti', name:'拓武道碑', desc:'把武道碑上的招式拓下来，拓完便会被人盯上。' }
    ],
    timeFlow:1.8, exitCost:'离界时筋骨酸痛，气血 -10，需静养半月' },
  { id:'shikong', name:'时之裂隙', glyph:'时', color:'#3f6b6b', danger:3, type:'时空',
    law:'时间在此处打结。走得越快，老得越慢；停得越久，世界越往前跑。',
    suppress:'境界压制：寿元在裂隙内不增不减，出隙时一次性结算。',
    boost:'增益：可在此界回看自己的过去，修正一次旧选择留下的因果。',
    factions:['守时者','迷途者'], resources:['时砂','逆命针'],
    events:[
      { id:'huikan', name:'回看旧局', desc:'站在裂隙边缘重看当年那一幕，看清自己漏掉了什么。' },
      { id:'niming', name:'逆命一针', desc:'用逆命针缝住一段将断的因果，代价是另一段因果裂开。' }
    ],
    timeFlow:0.2, exitCost:'离界时时间反冲，寿元结算，心魔 +3' },
  { id:'haiyang', name:'深海古殿', glyph:'海', color:'#2a4f6b', danger:2, type:'海洋神域',
    law:'潮汐有信，深海无光。古殿里的东西认血不认人，也不认岁月。',
    suppress:'境界压制：火系神通在深海熄灭，御剑飞行被水压折断。',
    boost:'增益：水系功法与丹道在此界威力翻倍，海底灵药随手可采。',
    factions:['古殿祭司','潮汐卫'], resources:['深海明珠','龙涎香'],
    events:[
      { id:'jisi', name:'古殿献祭', desc:'在祭坛上放下一件带血的东西，换古殿开门。' },
      { id:'caiyao', name:'海底采药', desc:'潜入海沟采一株深海灵药，水压会把骨头压响。' }
    ],
    timeFlow:1.1, exitCost:'离界时寒气入体，气血 -14，需饮烈酒驱寒' },
  { id:'xuwang', name:'虚妄之镜', glyph:'镜', color:'#6a5a7a', danger:3, type:'诡秘',
    law:'镜中映出的是你想要的一生。待得越久，越分不清哪边才是真的。',
    suppress:'境界压制：道心不稳者入镜即迷失，心魔每三月加一点。',
    boost:'增益：可直面心魔并将其斩落，斩落后心魔上限下降。',
    factions:['镜中影','守镜人'], resources:['虚妄镜片','真我尘'],
    events:[
      { id:'jianxin', name:'直面镜中人', desc:'与镜中那个更完美的自己对话，问它愿不愿意交换人生。' },
      { id:'posui', name:'击碎虚妄', desc:'一拳打碎镜面，把虚假的可能全部留在镜子里。' }
    ],
    timeFlow:0.5, exitCost:'离界时神魂震荡，心魔 +6，需闭关一月' }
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
  Object.keys(w.visited).forEach(id => {
    const row = w.visited[id] && typeof w.visited[id] === 'object' ? w.visited[id] : (w.visited[id] = {});
    if(typeof row.identity !== 'string') row.identity = (w.localIdentity[id] && w.localIdentity[id].name) || '外来者';
    if(typeof row.reputation !== 'number') row.reputation = (w.localIdentity[id] && w.localIdentity[id].reputation) || 0;
    if(!row.resources || typeof row.resources !== 'object' || Array.isArray(row.resources)) row.resources = {};
    if(typeof row.law !== 'string') row.law = (BY_ID[id] && BY_ID[id].law) || '';
  });
  if(w.routes.length > 12) w.routes = w.routes.slice(-12);
  if(w.history.length > 30) w.history.splice(0, w.history.length - 30);
  return w;
}
function world(id){ return BY_ID[id] || null; }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }

function realmOf(s){ return clamp(Math.round(num(s && s.realm, 0)), 0, 15); }
function suppressionOf(s, def){
  const gap = def.danger * 2 - realmOf(s);
  return { gap:Math.max(0, gap), text:def.suppress };
}
function applySuppression(s, def){
  const row = suppressionOf(s, def);
  if(row.gap <= 0) return [];
  const heart = Math.min(6, row.gap);
  s.heartDemon = clamp((num(s.heartDemon, 0)) + heart, 0, 100);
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
function startJourney(s, worldId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const w = ensure(s);
  const def = BY_ID[worldId];
  if(!s || !w || !def) return { ok:false, msg:'此界尚未显化' };
  if(!w.unlocked) return { ok:false, msg:'界门尚未开启' };
  if(w.active && !w.active.done) return { ok:false, msg:'上一段穿行尚未结束' };
  const now = nowMonth(s);
  const sup = applySuppression(s, def);
  const gains = [];
  const mult = applyBoost(s, def, gains);
  w.active = {
    worldId, step:0, startedAt:now, months:0, done:false, path:[],
    events:def.events.map(e => e.id), mult
  };
  w.currentWorldId = worldId;
  if(!w.visited[worldId]) w.visited[worldId] = { firstAt:now, lastAt:now, visits:0, identity:'外来者', reputation:0, resources:{}, law:def.law };
  w.visited[worldId].lastAt = now;
  w.visited[worldId].visits = (w.visited[worldId].visits || 0) + 1;
  if(!w.localIdentity[worldId]) w.localIdentity[worldId] = { name:'外来者', reputation:0 };
  w.visited[worldId].identity = w.localIdentity[worldId].name;
  w.visited[worldId].reputation = w.localIdentity[worldId].reputation || 0;
  w.visited[worldId].law = def.law;
  if(w.routes.indexOf(worldId) < 0) w.routes.push(worldId);
  if(w.routes.length > 12) w.routes = w.routes.slice(-12);
  addHistory(w, { kind:'enter', worldId, at:now, text:'踏入' + def.name });
  s.worldMonths = now;
  return { ok:true, world:def, active:w.active, gains, costs:sup };
}
function currentEvent(s){
  const w = ensure(s);
  if(!w || !w.active || w.active.done) return null;
  const def = BY_ID[w.active.worldId];
  const ev = def && def.events[w.active.step];
  return ev ? { def, ev, step:w.active.step } : null;
}
function choose(s, idx){
  s = s || (typeof state !== 'undefined' ? state : null);
  const w = ensure(s);
  if(!s || !w || !w.active || w.active.done) return { ok:false, msg:'这段穿行已经结束' };
  const def = BY_ID[w.active.worldId];
  const ev = def.events[w.active.step];
  if(!ev) return { ok:false, msg:'此界已无事可做' };
  const now = nowMonth(s);
  const roll = h01(s, 'cosmos:' + def.id + ':' + w.active.step + ':' + idx + ':' + w.active.startedAt);
  const gains = [];
  const costs = [];
  const mult = w.active.mult || 1;
  const months = Math.max(1, Math.round(def.timeFlow * (1 + (roll > 0.6 ? 1 : 0))));
  const good = roll > 0.35;
  if(good){
    const stones = Math.round((20 + def.danger * 30) * mult);
    s.stones = Math.max(0, Math.round(num(s.stones, 0)) + stones);
    gains.push('灵石 +' + stones);
    const res = def.resources[idx % def.resources.length];
    s.bag = s.bag || {};
    s.bag[res] = Math.max(0, Math.round(num(s.bag[res], 0) + 1));
    gains.push('界域资源：' + res + ' +1');
    w.visited[def.id].resources[res] = Math.max(0, Math.round(num(w.visited[def.id].resources[res], 0) + 1));
    const mat = WORLD_MATERIALS[def.id];
    if(mat && window.V7Armory && V7Armory.grantMaterial){
      try {
        V7Armory.grantMaterial(s, mat, 1);
        const mdef = (V7Armory.MATERIALS || []).find(x => x.id === mat);
        gains.push('可锻器材：' + (mdef ? mdef.name : mat) + ' +1');
      } catch(_){}
    }
    const rep = 2 + def.danger;
    w.localIdentity[def.id].reputation = (w.localIdentity[def.id].reputation || 0) + rep;
    w.visited[def.id].reputation = w.localIdentity[def.id].reputation;
    w.visited[def.id].identity = w.localIdentity[def.id].name;
    gains.push('当地声望 +' + rep);
  } else {
    const heart = 1 + def.danger;
    s.heartDemon = clamp(num(s.heartDemon, 0) + heart, 0, 100);
    costs.push('心魔 +' + heart);
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - def.danger * 3));
    costs.push('气血 -' + (def.danger * 3));
  }
  w.active.path.push(ev.id);
  w.active.step = w.active.step + 1;
  w.active.months = (w.active.months || 0) + months;
  s.worldMonths = now + months;
  w.visited[def.id].lastAt = s.worldMonths;
  w.worldFlags[def.id + ':' + ev.id] = good ? 1 : 0;
  addHistory(w, { kind:'event', worldId:def.id, eventId:ev.id, at:s.worldMonths, good, text:def.name + ' · ' + ev.name });
  if(w.active.step >= def.events.length){
    w.active.done = true;
    const exit = applyExitCost(s, def, gains, costs);
    return { ok:true, done:true, def, gains, costs:costs.concat(exit), text:good ? ev.desc + '。你办成了这件事，界门在你身后重新亮起。' : ev.desc + '。事情没有办成，你带着一身伤退回界门。' };
  }
  return { ok:true, done:false, def, gains, costs, text:good ? ev.desc + '。此界法则在你身上留下第一道印记。' : ev.desc + '。压制比预想更重，你只能先退一步。' };
}
function applyExitCost(s, def, gains, costs){
  const out = [];
  if(def.id === 'huangquan'){ s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0)) - 1); out.push('折寿一年'); }
  else if(def.id === 'taichu'){ s.heartDemon = clamp(num(s.heartDemon, 0) + 5, 0, 100); out.push('帝诏反噬 · 心魔 +5'); }
  else if(def.id === 'xuwang'){ s.heartDemon = clamp(num(s.heartDemon, 0) + 6, 0, 100); out.push('神魂震荡 · 心魔 +6'); }
  else if(def.id === 'honghuang'){ s.hp = Math.max(1, Math.round(num(s.hp, 100) - 20)); out.push('旧伤复发 · 气血 -20'); }
  else if(def.id === 'wugou'){ s.stones = Math.max(0, Math.round(num(s.stones, 0)) - 200); out.push('因果清算 · 灵石 -200'); }
  else { s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100); out.push('界域余波 · 心魔 +2'); }
  const w = ensure(s);
  w.active = null;
  w.currentWorldId = null;
  return out;
}
function leave(s){
  const w = ensure(s);
  if(!w || !w.active) return { ok:false, msg:'你不在任何界域之中' };
  const def = BY_ID[w.active.worldId];
  const gains = [], costs = [];
  const exit = applyExitCost(s, def, gains, costs);
  addHistory(w, { kind:'leave', worldId:def.id, at:nowMonth(s), text:'离开' + def.name });
  return { ok:true, def, gains, costs:exit };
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
function tick(s, month){
  const w = ensure(s);
  if(!w) return;
  if(!w.active) return;
}
function panelHtml(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'worlds')) return '';
  const w = ensure(s);
  const E = esc;
  const rows = WORLDS.map(def => {
    const visited = w.visited[def.id];
    const ident = w.localIdentity[def.id];
    const tier = def.danger === 1 ? '低危' : def.danger === 2 ? '中危' : '高危';
    const active = w.active && w.active.worldId === def.id;
    return '<div data-v7world="' + E(def.id) + '" style="padding:9px 0;border-top:1px solid #f0ebe1">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:13.5px;color:' + E(def.color) + '">' + E(def.name) + '</b>' +
        '<span style="font-size:10.5px;color:#8a6a2b">' + E(tier) + ' · ' + E(def.type) + '</span>' +
      '</div>' +
      '<div style="font-size:11.5px;line-height:1.55;color:#5e5344;margin-top:2px">法则：' + E(def.law) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">' + E(def.suppress) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#3e6b58">' + E(def.boost) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">资源：' + def.resources.map(E).join('、') + ' · 时流 ×' + E(def.timeFlow) + '</div>' +
      '<div style="font-size:11px;line-height:1.5;color:#7b7062">离开代价：' + E(def.exitCost) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:5px">' +
        '<span style="font-size:10.5px;color:#968a78">' + (visited ? '已入 ' + visited.visits + ' 次 · 当地声望 ' + (ident && ident.reputation || 0) : '尚未踏入') + '</span>' +
        '<button type="button" data-v7cosmos="go" data-id="' + E(def.id) + '" ' + (active ? 'disabled' : '') + ' style="border:1px solid #d9b76d;background:#fffaf0;color:#6d4c12;border-radius:8px;font-size:11.5px;font-weight:600;padding:5px 10px;min-height:32px">' + (active ? '穿行中' : '启程') + '</button>' +
      '</div></div>';
  }).join('');
  const activeHtml = w.active ? (() => {
    const def = BY_ID[w.active.worldId];
    const cur = currentEvent(s);
    return '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>正在穿行 · ' + E(def.name) + '</b><span style="font-size:11px;color:#8a6a2b">第 ' + (w.active.step + 1) + ' 站</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">' + (cur ? E(cur.ev.desc) : '此界已走完，可以离开。') + '</div>' +
      '<div style="margin-top:6px">' +
        (cur ? '<button type="button" class="v6-btn primary" data-v7cosmos="pick" data-i="0" style="min-height:40px">按此界法则行事</button>' : '') +
        '<button type="button" class="v6-btn" data-v7cosmos="leave" style="min-height:40px;margin-top:6px">离开此界</button>' +
      '</div></div>';
  })() : '';
  return '<div id="v7CosmosPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>诸天界门 · 万界穿行</b><span style="font-size:11px;color:#8a6a2b">已访 ' + Object.keys(w.visited).length + ' / ' + WORLDS.length + ' 界</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">诸界各有法则、压制与增益。入境先看危险度，再决定带什么、舍什么。</div></div>' +
    activeHtml +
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
    if(r.ok && r.text){ try { if(typeof toast === 'function') toast(r.text.slice(0, 60)); } catch(_){} }
    openPanel();
    return;
  }
  if(act === 'leave'){
    const r = leave(s);
    if(r.ok && r.costs && r.costs.length){ try { if(typeof toast === 'function') toast(r.costs.join(' · ')); } catch(_){} }
    openPanel();
  }
}
function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created) ensure(s); }, 'v7-cosmos-tick'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V7Cosmos = {
  version:'7.0.0', WORLDS, BY_ID, ensure, world, worlds(){ return WORLDS.slice(); },
  startJourney, choose, leave, currentEvent, firstJourney, panelHtml, openPanel, tick,
  dangerTiers(){ return [1,2,3]; }, applySuppression
};
})();
