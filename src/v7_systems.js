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
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function seedOf(s){ return String((s && s.worldSeed) || 'seed'); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function v8SystemFactor(s, key){
  try {
    if(!s || !s.v8Build || s.v8Build.engaged !== true) return 1;
    if(window.V8Build && typeof V8Build.modifiers === 'function'){
      const m = V8Build.modifiers(s, 'system') || {};
      return clamp(Number(m[key]) || 1, 0.5, 1);
    }
  } catch(_){}
  return 1;
}
function pushHistory(list, row){
  list.push(row);
  if(list.length > 30) list.splice(0, list.length - 30);
}
function worldName(id){
  try { if(window.V7Cosmos && V7Cosmos.world){ const w = V7Cosmos.world(id); if(w) return w.name; } } catch(_){}
  return '本界';
}
function worldMods(s){
  try {
    if(window.V7Cosmos && V7Cosmos.modifiers && s && s.v7Cosmos && s.v7Cosmos.currentWorldId) return V7Cosmos.modifiers(s, s.v7Cosmos.currentWorldId);
  } catch(_){}
  return { worldId:'', dao:0, armory:0, armoryKinds:[], alchemy:0, cave:0, label:'' };
}
function isFound(s, key){
  try { return !!(window.V6Discovery && V6Discovery.isFound && V6Discovery.isFound(s, key)); } catch(_){ return false; }
}

const SCRIPTURES = [
  { id:'taichu', name:'太初帝经', branches:['承诏','破诏'], layers:4,
    passive:'帝威如狱：受击时以帝诏反震', active:'一言成法：出口成宪，短时压制一名对手',
    need:{ insight:12, realm:3, causal:1 }, clash:'chaos', resonance:['taichu'],
    layerUnlocks:['帝威初成：反震一成','诏意加身：反震三成','口含天宪：压制两息','帝诏临世：反震翻倍'] },
  { id:'chaos', name:'混沌开天经', branches:['开天','归墟'], layers:5,
    passive:'混沌不灭：气血低于三成时自动回复', active:'开天一斧：以力破法，克制法则类敌人',
    need:{ insight:15, realm:4, causal:2 }, clash:'taichu', resonance:['xingxu','honghuang'],
    layerUnlocks:['混沌皮膜：气血回复一成','开天骨：破甲一成','一斧断法：无视低阶法则','归墟身：气血回复两成','开天辟地：一斧定胜负'] },
  { id:'xingchen', name:'周天星斗经', branches:['引星','摘星'], layers:3,
    passive:'星辉护体：夜间战斗额外闪避', active:'星斗大阵：召来星辉困住敌人',
    need:{ insight:10, realm:2, causal:0 }, clash:'wugou', resonance:['xingxu'],
    layerUnlocks:['引星入体：闪避一成','星斗成阵：困敌一息','摘星换命：重伤时借星辉'] },
  { id:'taixu', name:'太虚道经', branches:['守虚','破虚'], layers:4,
    passive:'太虚无形：法术命中率提升', active:'一步太虚：短距瞬移并留下残影',
    need:{ insight:13, realm:3, causal:1 }, clash:'wugou', resonance:['shikong'],
    layerUnlocks:['虚影：命中一成','守虚：受法伤减一成','破虚：瞬移距离翻倍','太虚身：一息三影'] },
  { id:'changsheng', name:'长生不死经', branches:['养命','夺命'], layers:4,
    passive:'生机不竭：寿元消耗减慢', active:'回光返照：濒死时恢复三成气血',
    need:{ insight:14, realm:4, causal:2 }, clash:'wugou', resonance:['huangquan'],
    layerUnlocks:['养命：寿元耗减一成','续骨：气血回复两成','夺命：击杀回血一成','长生：濒死回复三成'] },
  { id:'wuliang', name:'无量心经', branches:['度己','度人'], layers:3,
    passive:'心镜无尘：心魔增长减半', active:'梵音度世：安抚一名敌人，使其停手',
    need:{ insight:11, realm:2, causal:0 }, clash:'changsheng', resonance:['wugou'],
    layerUnlocks:['心镜：心魔减一成','无尘：心魔减两成','梵音：一息止战'] },
  { id:'jiwu', name:'寂灭剑典', branches:['寂灭','长生剑'], layers:5,
    passive:'剑心通明：剑类神兵威力提升', active:'一剑寂灭：单体重创，战后心魔 +1',
    need:{ insight:16, realm:5, causal:2 }, clash:'wuliang', resonance:['qingming','wudao'],
    layerUnlocks:['剑心：剑威一成','寂灭意：破防一成','一剑：单体重创','长生活剑：出剑回气','寂灭天：一剑断法'] },
  { id:'samsara', name:'轮回宿命经', branches:['顺命','逆命'], layers:4,
    passive:'轮回不惑：因果负面效果减半', active:'逆命一瞬：重掷一次失败判定',
    need:{ insight:15, realm:4, causal:3 }, clash:'xingchen', resonance:['huangquan','shikong'],
    layerUnlocks:['顺命：因果减一成','照命：看破一次伏击','逆命：重掷一次','轮回：因果减半'] }
];
const SCRIPT_BY_ID = {};
SCRIPTURES.forEach(x => { SCRIPT_BY_ID[x.id] = x; });

const WEAPONS = [
  { id:'sword', name:'本命剑', desc:'轻快锋利，擅长连击与破甲', passive:'剑意：连击伤害 +8%', active:'断流一剑：破甲一击', cost:'气血 -4' },
  { id:'blade', name:'本命刀', desc:'势大力沉，一刀断流', passive:'刀势：首击伤害 +12%', active:'开山一刀：横扫前方', cost:'气血 -5' },
  { id:'spear', name:'本命枪', desc:'一寸长一寸强，先手压制', passive:'枪势：先手判定 +10%', active:'贯星一枪：穿透护体', cost:'气血 -4' },
  { id:'staff', name:'本命杖', desc:'适合法修，加持神通', passive:'法杖：神通威力 +10%', active:'万法归一：短时增幅帝经', cost:'心魔 +2' },
  { id:'mirror', name:'本命镜', desc:'以镜映心，擅长防御与反制', passive:'镜壁：反震一成伤害', active:'照骨镜光：照破隐匿与幻术', cost:'气血 -3' },
  { id:'bell', name:'本命铃', desc:'铃声摄魂，擅长控制', passive:'铃音：控场时间 +1 息', active:'摄魂一响：定住一名敌人', cost:'心魔 +2' }
];
const MATERIALS = [
  { id:'iron', name:'寒铁', tier:1 },
  { id:'jade', name:'紫晶髓', tier:2 },
  { id:'star', name:'星髓神铁', tier:3 },
  { id:'dragon', name:'龙纹铁骨', tier:4 }
];
const STAGES = ['开炉','祭炼','渡劫'];
const SPIRIT_NAMES = ['无名','青锋','赤霄','重明','衔烛','照夜'];

const PLANTS = [
  { id:'lingcao', name:'灵草', season:'春', yield:2, use:'丹道原料' },
  { id:'xuelian', name:'雪莲', season:'冬', yield:1, use:'疗伤丹主药' },
  { id:'chixue', name:'赤血芝', season:'夏', yield:1, use:'破境丹主药' },
  { id:'puti', name:'菩提籽', season:'秋', yield:1, use:'清心丹主药' }
];
const BEASTS = [
  { id:'fox', name:'灵狐', skill:'寻宝' },
  { id:'crane', name:'仙鹤', skill:'传信' },
  { id:'turtle', name:'玄龟', skill:'守门' },
  { id:'ape', name:'通臂猿', skill:'采药' }
];
const FACILITIES = [
  { id:'lingtian', name:'灵田', desc:'提高灵植产量' },
  { id:'yaopu', name:'药圃', desc:'提高丹药原料品质' },
  { id:'huhun', name:'护山大阵', desc:'降低盗匪与灾害损失' }
];
const RESIDENTS = [
  { id:'zhou', name:'周青囊', role:'丹师', bonus:'丹道成丹率提升' },
  { id:'lin', name:'林晚照', role:'灵植师', bonus:'灵植产量提升' },
  { id:'mo', name:'莫师傅', role:'器师', bonus:'锻造成功率提升' }
];

const RECIPES = [
  { id:'qi', name:'聚气丹', rank:1, need:{ lingcao:2 }, fire:'文火', effect:'修炼速度小幅提升' },
  { id:'heal', name:'疗伤丹', rank:1, need:{ xuelian:1, lingcao:1 }, fire:'文火', effect:'恢复气血' },
  { id:'qingxin', name:'清心丹', rank:2, need:{ puti:1, lingcao:2 }, fire:'文火', effect:'降低心魔' },
  { id:'pojie', name:'破境丹', rank:2, need:{ chixue:1, lingcao:2 }, fire:'武火', effect:'提高破境成功率' },
  { id:'yanshou', name:'延寿丹', rank:3, need:{ xuelian:2, chixue:1 }, fire:'武火', effect:'延长寿元' },
  { id:'fawu', name:'法悟丹', rank:2, need:{ puti:1, xuelian:1 }, fire:'文火', effect:'提高悟性' },
  { id:'tiansuan', name:'天算丹', rank:3, need:{ puti:2, chixue:2 }, fire:'武火', effect:'预知一次危机' },
  { id:'twin', name:'阴阳双济丹', rank:3, need:{ lingcao:3, xuelian:1, chixue:1 }, fire:'先文后武', effect:'同时恢复气血与心魔' }
];
const FIRES = ['文火','武火','先文后武','先武后文'];
const BRANCHES = ['丹道正途','丹道偏锋'];
const TOLERANCE_KINDS = ['丹毒','药抗','火毒'];
const WORLD_MATERIALS = {
  qingming:'iron', yaogu:'jade', xingxu:'star', huangquan:'jade', taichu:'jade',
  wugou:'jade', jiashi:'iron', mofa:'star', honghuang:'dragon', wudao:'dragon',
  shikong:'star', haiyang:'jade', xuwang:'jade'
};
const WORLD_HERBS = {
  lingcao:['古林道果','补天石屑','深海明珠'],
  xuelian:['深海明珠','龙涎香','菩提圣露','无垢莲籽'],
  chixue:['彼岸花种','妖血神晶','太初帝血','凶兽精血'],
  puti:['菩提圣露','无垢莲籽','虚妄镜片','真我尘']
};
const WORLD_HERB_NAMES = {
  qingming:'古林道果', yaogu:'古林道果', xingxu:'补天石屑', huangquan:'彼岸花种',
  taichu:'太初帝血', wugou:'菩提圣露', jiashi:'凶兽精血', mofa:'虚妄镜片',
  honghuang:'凶兽精血', wudao:'龙涎香', shikong:'真我尘', haiyang:'深海明珠', xuwang:'真我尘'
};
const CAVE_CLIMATE = {
  qingming:{ name:'剑意春涧', grow:{ lingcao:2, xuelian:2, chixue:3, puti:3 } },
  yaogu:{ name:'古林湿热', grow:{ lingcao:2, xuelian:4, chixue:2, puti:3 } },
  xingxu:{ name:'星尘寒夜', grow:{ lingcao:4, xuelian:4, chixue:4, puti:4 } },
  huangquan:{ name:'幽冥阴土', grow:{ lingcao:3, xuelian:4, chixue:2, puti:2 } },
  taichu:{ name:'帝气充盈', grow:{ lingcao:2, xuelian:2, chixue:2, puti:2 } },
  wugou:{ name:'佛光莲池', grow:{ lingcao:3, xuelian:3, chixue:3, puti:1 } },
  jiashi:{ name:'铁锈旱地', grow:{ lingcao:4, xuelian:4, chixue:4, puti:4 } },
  mofa:{ name:'魔力温室', grow:{ lingcao:2, xuelian:2, chixue:2, puti:2 } },
  honghuang:{ name:'蛮荒血壤', grow:{ lingcao:3, xuelian:4, chixue:1, puti:4 } },
  wudao:{ name:'山阶劲风', grow:{ lingcao:3, xuelian:3, chixue:3, puti:4 } },
  shikong:{ name:'时序错位', grow:{ lingcao:1, xuelian:1, chixue:1, puti:1 } },
  haiyang:{ name:'潮汐水府', grow:{ lingcao:2, xuelian:2, chixue:4, puti:3 } },
  xuwang:{ name:'镜中幻土', grow:{ lingcao:4, xuelian:4, chixue:4, puti:2 } }
};

function ensureDao(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v7Dao || typeof s.v7Dao !== 'object';
  let d = s.v7Dao;
  if(legacy) d = s.v7Dao = { scriptures:{}, insights:0, daoTree:[], resonance:[], backlash:0, history:[] };
  if(!d.scriptures || typeof d.scriptures !== 'object' || Array.isArray(d.scriptures)) d.scriptures = {};
  if(typeof d.insights !== 'number') d.insights = 0;
  if(!Array.isArray(d.daoTree)) d.daoTree = [];
  if(!Array.isArray(d.resonance)) d.resonance = [];
  if(typeof d.backlash !== 'number') d.backlash = 0;
  if(!d.fragments || typeof d.fragments !== 'object' || Array.isArray(d.fragments)) d.fragments = {};
  if(typeof d.charge !== 'number') d.charge = 0;
  if(typeof d.claimReady !== 'boolean') d.claimReady = false;
  if(typeof d.lastTickAt !== 'number') d.lastTickAt = 0;
  if(!Array.isArray(d.history)) d.history = [];
  if(d.history.length > 30) d.history.splice(0, d.history.length - 30);
  return d;
}
function ensureArmory(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v7Armory || typeof s.v7Armory !== 'object';
  let a = s.v7Armory;
  if(legacy) a = s.v7Armory = { blueprints:{}, materials:{}, forgeStage:0, spirit:null, affinity:0, scars:0, history:[] };
  if(!a.blueprints || typeof a.blueprints !== 'object' || Array.isArray(a.blueprints)) a.blueprints = {};
  if(!a.materials || typeof a.materials !== 'object' || Array.isArray(a.materials)) a.materials = {};
  if(typeof a.forgeStage !== 'number') a.forgeStage = 0;
  if(a.spirit !== null && typeof a.spirit !== 'object') a.spirit = null;
  if(a.spirit && typeof a.spirit.affinity !== 'number') a.spirit.affinity = 0;
  if(typeof a.affinity !== 'number') a.affinity = 0;
  if(typeof a.scars !== 'number') a.scars = 0;
  if(typeof a.heat !== 'number') a.heat = 0;
  if(typeof a.claimReady !== 'boolean') a.claimReady = false;
  if(typeof a.lastTickAt !== 'number') a.lastTickAt = 0;
  if(!Array.isArray(a.history)) a.history = [];
  if(a.history.length > 30) a.history.splice(0, a.history.length - 30);
  return a;
}
function ensureCave(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v7Cave || typeof s.v7Cave !== 'object';
  let c = s.v7Cave;
  if(legacy) c = s.v7Cave = { worldId:'', spiritVein:1, plots:[], beasts:[], residents:[], facilities:[], defense:1, history:[] };
  if(typeof c.worldId !== 'string') c.worldId = '';
  if(typeof c.spiritVein !== 'number') c.spiritVein = 1;
  if(typeof c.level !== 'number') c.level = 1;
  if(typeof c.climate !== 'string') c.climate = c.worldId ? climateOf(c.worldId).name : '';
  if(!c.lastYield || typeof c.lastYield !== 'object' || Array.isArray(c.lastYield)) c.lastYield = {};
  if(typeof c.claimReady !== 'boolean') c.claimReady = false;
  if(typeof c.lastTickAt !== 'number') c.lastTickAt = 0;
  if(typeof c.harvestCount !== 'number') c.harvestCount = 0;
  if(!c.linkedWorlds || typeof c.linkedWorlds !== 'object' || Array.isArray(c.linkedWorlds)) c.linkedWorlds = {};
  if(!Array.isArray(c.plots)) c.plots = [];
  if(c.plots.length > 6) c.plots = c.plots.slice(0, 6);
  if(!Array.isArray(c.beasts)) c.beasts = [];
  if(c.beasts.length > 4) c.beasts = c.beasts.slice(0, 4);
  if(!Array.isArray(c.residents)) c.residents = [];
  if(c.residents.length > 3) c.residents = c.residents.slice(0, 3);
  if(!Array.isArray(c.facilities)) c.facilities = [];
  if(!Array.isArray(c.history)) c.history = [];
  if(c.history.length > 30) c.history.splice(0, c.history.length - 30);
  return c;
}
function ensureAlchemy(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return null;
  const legacy = !s.v7Alchemy || typeof s.v7Alchemy !== 'object';
  let a = s.v7Alchemy;
  if(legacy) a = s.v7Alchemy = { recipes:{}, furnace:1, fire:'文火', quality:0, tolerance:{}, branch:'', history:[] };
  if(!a.recipes || typeof a.recipes !== 'object' || Array.isArray(a.recipes)) a.recipes = {};
  if(typeof a.furnace !== 'number') a.furnace = 1;
  if(FIRES.indexOf(a.fire) < 0) a.fire = '文火';
  if(typeof a.quality !== 'number') a.quality = 0;
  if(!a.tolerance || typeof a.tolerance !== 'object' || Array.isArray(a.tolerance)) a.tolerance = {};
  TOLERANCE_KINDS.forEach(k => { a.tolerance[k] = clamp(num(a.tolerance[k], 0), 0, 100); });
  if(BRANCHES.indexOf(a.branch) < 0) a.branch = '';
  if(typeof a.furnaceCharge !== 'number') a.furnaceCharge = 0;
  if(typeof a.claimReady !== 'boolean') a.claimReady = false;
  if(typeof a.danJie !== 'number') a.danJie = 0;
  if(typeof a.lastTickAt !== 'number') a.lastTickAt = 0;
  if(!Array.isArray(a.history)) a.history = [];
  if(a.history.length > 30) a.history.splice(0, a.history.length - 30);
  return a;
}
function insightOf(s){
  return Math.max(num(s && s.insight, 0), num(s && s.karma && s.karma.insight, 0));
}
function addInsight(s, n){
  if(!s) return 0;
  s.karma = s.karma || {};
  s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, insightOf(s)) + Number(n || 0)));
  s.insight = s.karma.insight;
  return s.karma.insight;
}
function causalCount(s){
  try { return s && s.v55Story && s.v55Story.causal ? Object.keys(s.v55Story.causal).length : 0; } catch(_){ return 0; }
}
function fragmentCount(s, id){
  const d = ensureDao(s);
  if(!d) return 0;
  let total = Math.max(0, Math.round(num(d.fragments[id], 0)));
  const def = SCRIPT_BY_ID[id];
  if(def) (def.resonance || []).forEach(w => { total += Math.max(0, Math.round(num(d.fragments[w], 0))); });
  return total;
}
function consumeFragment(s, id){
  const d = ensureDao(s);
  if(!d) return false;
  if(num(d.fragments[id], 0) >= 1){ d.fragments[id] = Math.max(0, Math.round(num(d.fragments[id], 0) - 1)); return true; }
  const def = SCRIPT_BY_ID[id];
  if(def){
    for(const w of (def.resonance || [])){
      if(num(d.fragments[w], 0) >= 1){ d.fragments[w] = Math.max(0, Math.round(num(d.fragments[w], 0) - 1)); return true; }
    }
  }
  return false;
}
function grantFragment(s, key, count){
  const d = ensureDao(s);
  if(!d || !key) return 0;
  const n = Math.max(1, Math.round(num(count, 1)));
  d.fragments[key] = clamp(Math.round(num(d.fragments[key], 0)) + n, 0, 99);
  return d.fragments[key];
}
function daoLearn(s, id){
  s = s || (typeof state !== 'undefined' ? state : null);
  const d = ensureDao(s);
  const def = SCRIPT_BY_ID[id];
  if(!s || !d || !def) return { ok:false, msg:'此经不存在' };
  if(d.scriptures[id]) return { ok:false, msg:'已经参悟此经' };
  if(insightOf(s) < def.need.insight) return { ok:false, msg:'悟性不足' };
  if(num(s.realm, 0) < def.need.realm) return { ok:false, msg:'境界不足' };
  if(causalCount(s) < def.need.causal) return { ok:false, msg:'因果不足' };
  if(def.clash && d.scriptures[def.clash]) return { ok:false, msg:'与已修帝经相斥' };
  d.scriptures[id] = { layer:1, branch:'', unlockedAt:nowMonth(s), marks:0 };
  d.resonance = d.resonance.concat(def.resonance || []).filter((v, i, arr) => arr.indexOf(v) === i);
  pushHistory(d.history, { kind:'learn', id, at:nowMonth(s) });
  return { ok:true, def, text:'你参悟《' + def.name + '》，第一层已通。', gains:['帝经：' + def.name, '第一层已通'], costs:['承其因果'] };
}
function daoBranch(s, id, branch){
  const d = ensureDao(s);
  const def = SCRIPT_BY_ID[id];
  const row = d && d.scriptures[id];
  if(!s || !row || !def) return { ok:false, msg:'尚未参悟此经' };
  if(row.branch) return { ok:false, msg:'已经选过分支' };
  if(def.branches.indexOf(branch) < 0) return { ok:false, msg:'此经没有这个分支' };
  row.branch = branch;
  row.marks = (row.marks || 0) + 1;
  pushHistory(d.history, { kind:'branch', id, branch, at:nowMonth(s) });
  return { ok:true, text:'你走上《' + def.name + '》「' + branch + '」一支。', gains:['分支：' + branch, '道痕 +1'], costs:['此路不可改'] };
}
function daoInsight(s, id){
  const d = ensureDao(s);
  const def = SCRIPT_BY_ID[id];
  const row = d && d.scriptures[id];
  if(!s || !row || !def) return { ok:false, msg:'尚未参悟此经' };
  const cost = 1 + Math.floor((row.layer || 1) / 2);
  const hasFragment = fragmentCount(s, id) > 0;
  const stoneCost = Math.max(0, Math.round((cost * 10 - (hasFragment ? 10 : 0)) * v8SystemFactor(s, 'insight')));
  if(num(s.stones, 0) < stoneCost) return { ok:false, msg:'灵石不足' };
  const usedFragment = hasFragment ? consumeFragment(s, id) : false;
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - stoneCost));
  d.insights = (d.insights || 0) + 1;
  row.marks = (row.marks || 0) + 1;
  const gains = ['道痕 +1'];
  const costs = stoneCost ? ['灵石 -' + stoneCost] : ['残页 -1'];
  if(usedFragment) gains.push('残页抵 10 灵石');
  if(row.marks >= 3 && row.layer < def.layers){
    row.layer = row.layer + 1;
    row.marks = 0;
    pushHistory(d.history, { kind:'layer', id, layer:row.layer, at:nowMonth(s) });
    gains.push('第 ' + row.layer + ' 层');
    return { ok:true, text:'《' + def.name + '》推到第 ' + row.layer + ' 层，威力跃升。', gains, costs, layer:row.layer };
  }
  if(row.layer >= def.layers && !row.power){
    row.power = true;
    d.daoTree.push({ id, at:nowMonth(s) });
    pushHistory(d.history, { kind:'power', id, at:nowMonth(s) });
    gains.push('神通：' + def.active.split('：')[0]);
    return { ok:true, text:'你悟出《' + def.name + '》神通，当场可动用。', gains, costs };
  }
  return { ok:true, text:'《' + def.name + '》道痕又添一道。', gains, costs };
}
function daoTick(s){
  const d = ensureDao(s);
  if(!d || !s) return 0;
  const now = nowMonth(s);
  if(d.lastTickAt === now) return 0;
  d.lastTickAt = now;
  if(d.backlash > 0) d.backlash = Math.max(0, d.backlash - 1);
  const seed = seedOf(s);
  const ids = Object.keys(d.scriptures);
  ids.forEach(id => {
    const def = SCRIPT_BY_ID[id];
    const row = d.scriptures[id];
    if(!def || !row) return;
    if(def.clash && d.scriptures[def.clash] && unit(seed, 'backlash:' + id + ':' + now) > 0.85){
      d.backlash = (d.backlash || 0) + 1;
      s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
      pushHistory(d.history, { kind:'backlash', id, at:now });
    }
    const cur = s.v7Cosmos && s.v7Cosmos.currentWorldId;
    if(cur && (def.resonance || []).indexOf(cur) >= 0){
      row.marks = (row.marks || 0) + 1;
      pushHistory(d.history, { kind:'world-mark', id, worldId:cur, at:now });
      if(row.marks >= 3 && row.layer < def.layers){
        row.layer = row.layer + 1;
        row.marks = 0;
        pushHistory(d.history, { kind:'layer', id, layer:row.layer, at:now });
      }
    }
  });
  d.charge = clamp(num(d.charge, 0) + 1, 0, 3);
  d.claimReady = d.charge >= 3;
  return 1;
}
function daoClaim(s){
  const d = ensureDao(s);
  if(!s || !d) return { ok:false, msg:'大道尚未开启' };
  if(!d.claimReady) return { ok:false, msg:'道韵未满，再等一月' };
  d.claimReady = false;
  d.charge = 0;
  d.insights = (d.insights || 0) + 1;
  const ids = Object.keys(d.scriptures);
  let id = ids[0] || '';
  if(ids.length) id = ids.slice().sort((x, y) => (d.scriptures[y].layer || 1) - (d.scriptures[x].layer || 1))[0];
  if(id && d.scriptures[id]){
    const row = d.scriptures[id];
    row.marks = (row.marks || 0) + 1;
    const def = SCRIPT_BY_ID[id];
    if(def && row.marks >= 3 && row.layer < def.layers){ row.layer += 1; row.marks = 0; }
  }
  pushHistory(d.history, { kind:'claim', id, at:nowMonth(s) });
  return { ok:true, text:'道韵凝成一道新痕，参悟次数 +1。', gains:['顿悟：道悟 +1', id ? '道痕 +1' : '心境更稳'], costs:['道韵清零'] };
}

function armoryMoves(s){
  const a = ensureArmory(s);
  const ids = a ? Object.keys(a.blueprints || {}) : [];
  const kind = ids[0] || 'sword';
  const w = WEAPONS.find(x => x.id === kind) || WEAPONS[0];
  return { kind:w.id, name:w.name, passive:w.passive, active:w.active, cost:w.cost, stage:a ? a.forgeStage : 0 };
}
function forgeChance(s, kind, materialId){
  const a = ensureArmory(s);
  const m = MATERIALS.find(x => x.id === materialId);
  if(!a || !m) return 0;
  const mod = worldMods(s);
  let bonus = (mod.armoryKinds || []).indexOf(kind) >= 0 ? num(mod.armory, 0) : 0;
  if(m.tier >= 2) bonus += (m.tier - 1) * 0.03;
  return clamp(1 - (0.25 - bonus), 0.05, 0.98);
}
function armoryForge(s, kind, materialId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const a = ensureArmory(s);
  const w = WEAPONS.find(x => x.id === kind);
  const m = MATERIALS.find(x => x.id === materialId);
  if(!s || !a || !w || !m) return { ok:false, msg:'图样或材料不对' };
  if(a.forgeStage >= 3) return { ok:false, msg:'这件神兵已经成形' };
  if(!a.materials[materialId] || a.materials[materialId] < 1) return { ok:false, msg:'材料不足' };
  const now = nowMonth(s);
  const seed = seedOf(s);
  const roll = unit(seed + '|' + now, 'forge:' + kind + ':' + materialId + ':' + a.forgeStage);
  const mod = worldMods(s);
  let bonus = (mod.armoryKinds || []).indexOf(kind) >= 0 ? num(mod.armory, 0) : 0;
  if(m.tier >= 2) bonus += (m.tier - 1) * 0.03;
  const ok = roll > (0.25 - bonus);
  a.materials[materialId] = Math.max(0, (a.materials[materialId] || 0) - 1);
  if(!ok){
    a.scars = (a.scars || 0) + 1;
    s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
    pushHistory(a.history, { kind:'fail', kindId:kind, materialId, at:now });
    return { ok:false, msg:'开炉炸响，' + m.name + '裂成两截。裂痕 +1 · 心魔 +2', costs:[m.name + ' -1', '裂痕 +1', '心魔 +2'] };
  }
  a.forgeStage = (a.forgeStage || 0) + 1;
  if(!a.blueprints[kind]) a.blueprints[kind] = { kind, materialId, startedAt:now, stage:1 };
  else a.blueprints[kind].stage = a.forgeStage;
  if(!a.spirit) a.spirit = { name:SPIRIT_NAMES[Math.floor(unit(seed, 'spirit:' + now) * SPIRIT_NAMES.length)], affinity:0 };
  a.affinity = (a.affinity || 0) + 5;
  a.spirit.affinity = a.affinity;
  a.heat = Math.min(3, num(a.heat, 0) + 1);
  pushHistory(a.history, { kind:'forge', kindId:kind, materialId, stage:a.forgeStage, at:now });
  const gains = ['神兵：' + w.name + ' · ' + STAGES[a.forgeStage - 1], '器灵：' + a.spirit.name, '亲和 +5'];
  return { ok:true, stage:STAGES[a.forgeStage - 1], text:'炉火炸亮，' + m.name + '成胎。器灵「' + a.spirit.name + '」睁眼。', gains, costs:[m.name + ' -1'] };
}
function armoryTemper(s){
  const a = ensureArmory(s);
  if(!s || !a || a.forgeStage < 1) return { ok:false, msg:'尚未开炉' };
  if(a.forgeStage >= 3) return { ok:false, msg:'神兵已渡劫' };
  const cost = Math.max(6, Math.round((20 + a.forgeStage * 20) * v8SystemFactor(s, 'forge')));
  if(num(s.stones, 0) < cost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost));
  a.affinity = (a.affinity || 0) + 10;
  if(a.spirit) a.spirit.affinity = a.affinity;
  a.heat = Math.min(3, num(a.heat, 0) + 1);
  pushHistory(a.history, { kind:'temper', at:nowMonth(s) });
  return { ok:true, text:'精血落入器纹，器灵「' + (a.spirit ? a.spirit.name : '无名') + '」亲和 +10。', gains:['器灵亲和 +10'], costs:['灵石 -' + cost] };
}
function armoryTribulation(s){
  const a = ensureArmory(s);
  if(!s || !a || a.forgeStage < 2) return { ok:false, msg:'神兵尚未祭炼圆满' };
  if(a.forgeStage >= 3) return { ok:false, msg:'神兵已经渡劫' };
  const now = nowMonth(s);
  const roll = unit(seedOf(s), 'trib:' + now);
  const mod = worldMods(s);
  let threshold = 0.6;
  const kind = Object.keys(a.blueprints || {})[0] || 'sword';
  if((mod.armoryKinds || []).indexOf(kind) >= 0) threshold -= num(mod.armory, 0) * 0.3;
  if(roll > threshold){
    a.forgeStage = 3;
    a.scars = Math.max(0, (a.scars || 0) - 1);
    a.heat = Math.min(3, num(a.heat, 0) + 1);
    pushHistory(a.history, { kind:'tribulation', at:now });
    return { ok:true, text:'器雷落下，神兵通体透亮，专属招式当场解锁。', gains:['神兵：渡劫成器', '专属招式解锁'], costs:['器雷余威'] };
  }
  a.scars = (a.scars || 0) + 1;
  s.heartDemon = clamp(num(s.heartDemon, 0) + 3, 0, 100);
  pushHistory(a.history, { kind:'tribulationFail', at:now });
  return { ok:false, msg:'器雷劈落，神兵再裂一纹。裂痕 +1 · 心魔 +3', costs:['裂痕 +1', '心魔 +3'] };
}
function armoryTick(s){
  const a = ensureArmory(s);
  if(!a || !s) return 0;
  const now = nowMonth(s);
  if(a.lastTickAt === now) return 0;
  a.lastTickAt = now;
  if(a.forgeStage > 0){
    a.heat = clamp(num(a.heat, 0) + 1, 0, 3);
    a.claimReady = a.heat >= 3;
  }
  if(a.scars > 2 && unit(seedOf(s), 'scar:' + now) > 0.8) s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
  return 1;
}
function armoryClaim(s){
  const a = ensureArmory(s);
  if(!s || !a) return { ok:false, msg:'本命器尚未开炉' };
  if(!a.claimReady) return { ok:false, msg:'炉温未满，再等一月' };
  a.claimReady = false;
  a.heat = 0;
  a.affinity = (a.affinity || 0) + 2;
  if(a.spirit) a.spirit.affinity = a.affinity;
  pushHistory(a.history, { kind:'claim', at:nowMonth(s) });
  return { ok:true, text:'炉温凝成器露，器灵亲和 +2。', gains:['器灵亲和 +2'], costs:['炉温清零'] };
}
function grantMaterial(s, id, count){
  const a = ensureArmory(s);
  if(!a || !MATERIALS.some(m => m.id === id)) return 0;
  a.materials[id] = Math.max(0, Math.round(num(a.materials[id], 0) + Math.max(1, Number(count) || 1)));
  return a.materials[id];
}

function climateOf(worldId){ return CAVE_CLIMATE[worldId] || CAVE_CLIMATE.qingming; }
function growMonths(worldId, plantId){
  const climate = climateOf(worldId);
  return climate.grow[plantId] || 3;
}
function caveOpen(s, worldId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const c = ensureCave(s);
  if(!s || !c) return { ok:false, msg:'洞天尚未显化' };
  if(c.worldId) return { ok:false, msg:'已经有一处洞天' };
  c.worldId = worldId || 'qingming';
  const wd = window.V7Cosmos && V7Cosmos.world(c.worldId);
  c.spiritVein = clamp(1 + Math.floor(unit(seedOf(s), 'vein:' + c.worldId) * 3) + (wd && wd.danger === 1 ? 1 : 0), 1, 5);
  c.level = 1;
  c.climate = climateOf(c.worldId).name;
  c.linkedWorlds = c.linkedWorlds || {};
  c.linkedWorlds[c.worldId] = nowMonth(s);
  pushHistory(c.history, { kind:'open', worldId:c.worldId, at:nowMonth(s) });
  return { ok:true, text:'你在' + worldName(c.worldId) + '开辟洞天，灵脉 ' + c.spiritVein + ' 品。', gains:['洞天：' + worldName(c.worldId), '灵脉 ' + c.spiritVein + ' 品'], costs:['山灵一诺'] };
}
function caveNoteWorld(s, worldId){
  const c = ensureCave(s);
  if(!s || !c || !worldId) return { ok:false };
  if(!c.worldId){ const r = caveOpen(s, worldId); return r; }
  c.linkedWorlds = c.linkedWorlds || {};
  c.linkedWorlds[worldId] = nowMonth(s);
  return { ok:true, linked:true };
}
function cavePlant(s, plotIdx, plantId){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(plotIdx < 0 || plotIdx >= 6) return { ok:false, msg:'没有这块灵田' };
  if(c.plots[plotIdx] && c.plots[plotIdx].plantId) return { ok:false, msg:'这块田已经种下灵植' };
  const plant = PLANTS.find(p => p.id === plantId);
  if(!plant) return { ok:false, msg:'没有这种灵植' };
  const cost = Math.max(6, Math.round((20 + plantId.length) * v8SystemFactor(s, 'cave')));
  if(num(s.stones, 0) < cost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost));
  c.plots[plotIdx] = { plantId, plantedAt:nowMonth(s), ready:false, mutated:false };
  pushHistory(c.history, { kind:'plant', plot:plotIdx, plantId, at:nowMonth(s) });
  return { ok:true, text:'第 ' + (plotIdx + 1) + ' 块灵田种下' + plant.name + '，' + growMonths(c.worldId, plant.id) + ' 月成熟。', gains:[plant.name + ' ×1'], costs:['灵石 -' + cost] };
}
function caveHarvest(s, plotIdx){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  const plot = c.plots[plotIdx];
  if(!plot || !plot.plantId) return { ok:false, msg:'这块田还空着' };
  const plant = PLANTS.find(p => p.id === plot.plantId);
  if(!plant) return { ok:false, msg:'灵植已枯' };
  const growth = nowMonth(s) - (plot.plantedAt || 0);
  if(growth < growMonths(c.worldId, plant.id)) return { ok:false, msg:'还未到收获的时候' };
  let yieldN = plant.yield;
  if(c.facilities.some(f => f && f.id === 'lingtian')) yieldN += 1;
  if((c.level || 1) >= 3) yieldN += 1;
  if(plot.mutated) yieldN *= 2;
  c.plots[plotIdx] = null;
  c.harvestCount = (c.harvestCount || 0) + 1;
  c.lastYield = c.lastYield || {};
  c.lastYield[plant.id] = yieldN;
  s.bag = s.bag || {};
  s.bag[plant.id] = Math.max(0, Math.round(num(s.bag[plant.id], 0) + yieldN));
  const gains = [plant.name + ' +' + yieldN];
  if(plot.mutated) gains.push('灵植变异：产量翻倍');
  let extraMat = '';
  if(c.harvestCount % 3 === 0 && window.V7Armory && V7Armory.grantMaterial){
    const matId = plant.id === 'lingcao' ? 'iron' : (plant.id === 'xuelian' ? 'jade' : 'star');
    V7Armory.grantMaterial(s, matId, 1);
    const mdef = MATERIALS.find(m => m.id === matId);
    extraMat = (mdef ? mdef.name : matId) + ' +1';
    gains.push('灵材：' + extraMat);
  }
  pushHistory(c.history, { kind:'harvest', plot:plotIdx, plantId:plant.id, yield:yieldN, mutated:!!plot.mutated, at:nowMonth(s) });
  return { ok:true, yield:yieldN, gains, text:'收获' + plant.name + ' ×' + yieldN + (extraMat ? '，灵材 ' + extraMat : '') + '。' };
}
function caveHarvestAll(s){
  const c = ensureCave(s);
  if(!s || !c) return { ok:false, msg:'洞天尚未显化' };
  const gains = [];
  let count = 0;
  for(let i = 0; i < 6; i++){
    const plot = c.plots[i];
    if(!plot || !plot.plantId) continue;
    if(nowMonth(s) - (plot.plantedAt || 0) < growMonths(c.worldId, plot.plantId)) continue;
    const r = caveHarvest(s, i);
    if(r.ok){ count++; if(r.gains) r.gains.forEach(g => gains.push(g)); }
  }
  if(!count) return { ok:false, msg:'没有成熟灵植' };
  return { ok:true, count, gains, text:'一键收获 ' + count + ' 块灵田。' };
}
function caveAutoPlant(s, plantId){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  const id = plantId || 'lingcao';
  if(!PLANTS.some(p => p.id === id)) return { ok:false, msg:'没有这种灵植' };
  let count = 0;
  for(let i = 0; i < 6; i++){
    if(c.plots[i] && c.plots[i].plantId) continue;
    if(num(s.stones, 0) < 20 + id.length) break;
    const r = cavePlant(s, i, id);
    if(r.ok) count++;
  }
  if(!count) return { ok:false, msg:'没有空田或灵石不足' };
  return { ok:true, count, text:'一键种下 ' + count + ' 块灵田。' };
}
function caveUpgradeVein(s){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(c.spiritVein >= 5) return { ok:false, msg:'灵脉已到五品' };
  const cost = Math.max(12, Math.round(60 * Math.max(1, c.spiritVein) * v8SystemFactor(s, 'cave')));
  if(num(s.stones, 0) < cost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost));
  c.spiritVein += 1;
  c.level = clamp(num(c.level, 1) + 1, 1, 5);
  pushHistory(c.history, { kind:'vein', spiritVein:c.spiritVein, at:nowMonth(s) });
  return { ok:true, text:'灵脉升到 ' + c.spiritVein + ' 品，洞天等级 ' + c.level + '。', gains:['灵脉 +1', '洞天等级 +1'], costs:['灵石 -' + cost] };
}
function caveRecruit(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(c.residents.length >= 3) return { ok:false, msg:'住民已满' };
  const r = RESIDENTS.find(x => x.id === id);
  if(!r) return { ok:false, msg:'没有这个人' };
  if(c.residents.some(x => x.id === id)) return { ok:false, msg:'此人已在洞天' };
  c.residents.push({ id:r.id, name:r.name, role:r.role, bonus:r.bonus, level:1, at:nowMonth(s) });
  pushHistory(c.history, { kind:'recruit', id, at:nowMonth(s) });
  return { ok:true, text:r.name + '入住洞天，' + r.bonus + '。', gains:[r.name + ' · ' + r.role], costs:['洞天口粮'] };
}
function caveTame(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(c.beasts.length >= 4) return { ok:false, msg:'灵宠已满' };
  const beast = BEASTS.find(x => x.id === id);
  if(!beast) return { ok:false, msg:'没有这只灵宠' };
  if(c.beasts.some(x => x.id === id)) return { ok:false, msg:'这只灵宠已在洞天' };
  const tameCost = Math.max(12, Math.round(60 * v8SystemFactor(s, 'cave')));
  if(num(s.stones, 0) < tameCost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - tameCost));
  c.beasts.push({ id:beast.id, name:beast.name, skill:beast.skill, awakened:false, at:nowMonth(s) });
  pushHistory(c.history, { kind:'tame', id, at:nowMonth(s) });
  return { ok:true, text:beast.name + '留在洞天，' + beast.skill + '。', gains:[beast.name + ' · ' + beast.skill], costs:['灵石 -' + tameCost] };
}
function caveBuild(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  const f = FACILITIES.find(x => x.id === id);
  if(!f) return { ok:false, msg:'没有这种设施' };
  if(c.facilities.some(x => x.id === id)) return { ok:false, msg:'已经建过' };
  const buildCost = Math.max(20, Math.round(120 * v8SystemFactor(s, 'cave')));
  if(num(s.stones, 0) < buildCost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - buildCost));
  c.facilities.push({ id:f.id, name:f.name, at:nowMonth(s) });
  if(f.id === 'huhun') c.defense = (c.defense || 1) + 1;
  pushHistory(c.history, { kind:'build', id, at:nowMonth(s) });
  return { ok:true, text:'洞天建起' + f.name + '。', gains:[f.name + (f.id === 'huhun' ? ' · 防御 +1' : '')], costs:['灵石 -' + buildCost] };
}
function caveTick(s){
  const c = ensureCave(s);
  if(!c || !c.worldId || !s) return 0;
  const now = nowMonth(s);
  if(c.lastTickAt === now) return 0;
  c.lastTickAt = now;
  const seed = seedOf(s);
  c.plots.forEach((plot, idx) => {
    if(!plot || !plot.plantId) return;
    if(now - (plot.plantedAt || 0) >= growMonths(c.worldId, plot.plantId)){
      plot.ready = true;
      if(!plot.mutated && unit(seed, 'cave-mut:' + c.worldId + ':' + idx + ':' + now) > 0.9){
        plot.mutated = true;
        pushHistory(c.history, { kind:'mutate', plot:idx, plantId:plot.plantId, at:now });
      }
    }
  });
  const wd = window.V7Cosmos && V7Cosmos.world(c.worldId);
  const risk = 0.92 - Math.max(0, (wd && wd.danger || 1) - 1) * 0.012 + Math.min(2, Math.max(0, c.defense - 1)) * 0.02;
  if(unit(seed, 'cave-disaster:' + now) > risk){
    const loss = Math.max(1, 2 - (c.defense || 1));
    c.spiritVein = Math.max(1, (c.spiritVein || 1) - loss);
    pushHistory(c.history, { kind:'disaster', at:now, loss });
  }
  const theftRoll = unit(seed, 'cave-theft:' + now);
  const theftRisk = 0.95 - Math.min(4, Math.max(0, (c.defense || 1) - 1)) * 0.015;
  if(theftRoll > theftRisk){
    if((c.defense || 1) >= 3){
      s.stones = Math.max(0, Math.round(num(s.stones, 0) + 6));
      pushHistory(c.history, { kind:'repel', at:now });
    } else {
      const loss = Math.max(1, 8 - (c.defense || 1) * 2);
      s.stones = Math.max(0, Math.round(num(s.stones, 0) - loss));
      pushHistory(c.history, { kind:'theft', at:now, loss });
    }
  }
  c.beasts.forEach(beast => {
    if(beast && !beast.awakened && unit(seed, 'cave-awake:' + beast.id + ':' + now) > 0.92){
      beast.awakened = true;
      pushHistory(c.history, { kind:'awaken', id:beast.id, at:now });
    }
  });
  c.residents.forEach(res => {
    if(res && unit(seed, 'cave-break:' + res.id + ':' + now) > 0.93){
      res.level = num(res.level, 1) + 1;
      pushHistory(c.history, { kind:'resident-break', id:res.id, level:res.level, at:now });
    }
  });
  c.claimReady = true;
  return 1;
}
function caveClaim(s){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(!c.claimReady) return { ok:false, msg:'本月月俸已经领取' };
  c.claimReady = false;
  const gain = Math.max(1, Math.round(num(c.spiritVein, 1) * 2));
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + gain));
  pushHistory(c.history, { kind:'claim', at:nowMonth(s), gain });
  return { ok:true, text:'灵脉月俸入账：灵石 +' + gain + '。', gains:['灵石 +' + gain], costs:['月俸清零'] };
}

function brewPlan(s, recipe){
  const bag = s.bag || {};
  const base = {}, use = {}, lack = [];
  Object.keys(recipe.need || {}).forEach(k => {
    const need = Math.max(0, Math.round(num(recipe.need[k], 0)));
    const have = Math.max(0, Math.round(num(bag[k], 0)));
    const direct = Math.min(need, have);
    if(direct) base[k] = direct;
    let left = need - direct;
    if(left > 0){
      const subs = WORLD_HERBS[k] || [];
      for(const sub of subs){
        if(left <= 0) break;
        const subHave = Math.max(0, Math.round(num(bag[sub], 0) - num(use[sub], 0)));
        if(subHave <= 0) continue;
        const take = Math.min(left, subHave);
        use[sub] = (use[sub] || 0) + take;
        left -= take;
      }
    }
    if(left > 0) lack.push(k);
  });
  return { base, use, lack };
}
function alchemyLearn(s, id){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  const r = RECIPES.find(x => x.id === id);
  if(!r) return { ok:false, msg:'没有这张丹方' };
  if(a.recipes[id]) return { ok:false, msg:'已经学会' };
  a.recipes[id] = { learnedAt:nowMonth(s), crafts:0, best:0 };
  pushHistory(a.history, { kind:'learn', id, at:nowMonth(s) });
  return { ok:true, recipe:r, text:'学会' + r.name + '丹方。', gains:['丹方：' + r.name], costs:['记下火候'] };
}
function grantWorldHerb(s, worldId){
  const herb = WORLD_HERB_NAMES[worldId];
  if(!s || !herb) return '';
  s.bag = s.bag || {};
  s.bag[herb] = Math.max(0, Math.round(num(s.bag[herb], 0) + 1));
  return herb;
}
function grantRecipe(s, id){
  return alchemyLearn(s, id);
}
function crewAlchemyBonus(s){
  try { if(window.V9Crew && typeof V9Crew.support === 'function') return clamp(num((V9Crew.support(s) || {}).alchemy, 0), 0, 0.2); } catch(_){}
  return 0;
}
function alchemyBrew(s, id, fire){
  s = s || (typeof state !== 'undefined' ? state : null);
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  const r = RECIPES.find(x => x.id === id);
  if(!r) return { ok:false, msg:'没有这张丹方' };
  if(!a.recipes[id]) return { ok:false, msg:'尚未学会此方' };
  if(FIRES.indexOf(fire) < 0) return { ok:false, msg:'没有这种火候' };
  const plan = brewPlan(s, r);
  if(plan.lack.length) return { ok:false, msg:'原料不足' };
  Object.keys(plan.base).forEach(k => { s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) - plan.base[k])); });
  Object.keys(plan.use).forEach(k => { s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) - plan.use[k])); });
  const now = nowMonth(s);
  const seed = seedOf(s);
  const roll = unit(seed + '|' + now, 'brew:' + id + ':' + fire);
  const fireOk = fire === r.fire || (fire === '先文后武' && r.fire === '文火') || (fire === '先武后文' && r.fire === '武火');
  const mod = worldMods(s);
  const crewBonus = crewAlchemyBonus(s);
  const threshold = clamp((fireOk ? 0.2 : 0.6) - num(mod.alchemy, 0) * 0.4 - (1 - v8SystemFactor(s, 'brew')) * 0.25 - crewBonus * 0.5, 0.08, 0.8);
  const success = roll > threshold;
  a.fire = fire;
  a.recipes[id].crafts = (a.recipes[id].crafts || 0) + 1;
  const tol = TOLERANCE_KINDS[Math.floor(unit(seed, 'tol:' + now) * TOLERANCE_KINDS.length)];
  a.tolerance[tol] = clamp((a.tolerance[tol] || 0) + (success ? 1 : 2), 0, 100);
  if(success){
    const quality = Math.min(5, 1 + Math.floor(roll * 3) + (crewBonus > 0 ? 1 : 0));
    a.quality = Math.max(a.quality || 0, quality);
    a.recipes[id].best = Math.max(a.recipes[id].best || 0, quality);
    s.bag = s.bag || {};
    s.bag[id + 'Pill'] = Math.max(0, Math.round(num(s.bag[id + 'Pill'], 0) + quality));
    const gains = [r.name + ' ×' + quality, '丹品 ' + quality + ' 档'];
    const costs = [];
    if(r.rank >= 3){
      a.danJie = (a.danJie || 0) + 1;
      s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
      costs.push('丹劫余威：心魔 +1');
      gains.push('渡过丹劫 ' + a.danJie + ' 次');
    }
    pushHistory(a.history, { kind:'brew', id, fire, quality, at:now });
    return { ok:true, quality, text:'炉盖震开，' + r.name + '成丹 ' + quality + ' 枚，丹香压过焦味。', gains, costs };
  }
  pushHistory(a.history, { kind:'fail', id, fire, at:now });
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - 6));
  s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
  if((a.furnace || 1) > 1) a.furnace = Math.max(1, Math.round(num(a.furnace, 1) - 1));
  return { ok:false, msg:'炸炉了，炉火反噬。气血 -6 · 心魔 +1', costs:['气血 -6', '心魔 +1', '材料全损'] };
}
function alchemyChooseBranch(s, branch){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  if(a.branch) return { ok:false, msg:'已经选过丹道分支' };
  if(BRANCHES.indexOf(branch) < 0) return { ok:false, msg:'没有这条丹道' };
  a.branch = branch;
  pushHistory(a.history, { kind:'branch', branch, at:nowMonth(s) });
  return { ok:true, text:'你走上「' + branch + '」。', gains:['丹道：' + branch], costs:['此路不可改'] };
}
function alchemyUse(s, id){
  const a = ensureAlchemy(s);
  const r = RECIPES.find(x => x.id === id);
  if(!s || !a || !r) return { ok:false, msg:'没有这味丹' };
  const key = id + 'Pill';
  if(num(s.bag && s.bag[key], 0) < 1) return { ok:false, msg:'手边没有这味丹' };
  s.bag[key] = Math.max(0, Math.round(num(s.bag[key], 0) - 1));
  if(id === 'heal') s.hp = Math.max(1, Math.min(100, Math.round(num(s.hp, 100) + 18)));
  else if(id === 'qingxin') s.heartDemon = clamp(num(s.heartDemon, 0) - 6, 0, 100);
  else if(id === 'yanshou') s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0) + 1));
  else if(id === 'fawu') addInsight(s, 2);
  else if(id === 'twin'){ s.hp = Math.min(100, Math.round(num(s.hp, 100) + 10)); s.heartDemon = clamp(num(s.heartDemon, 0) - 4, 0, 100); }
  else if(id === 'qi'){ try { if(typeof addQi === 'function' && typeof qiMax === 'function') addQi(Math.round(qiMax() * 0.08)); } catch(_){} addInsight(s, 1); }
  else if(id === 'pojie'){ s.flags = s.flags || {}; s.flags.alchemyBreakthrough = 1; }
  else if(id === 'tiansuan'){ s.flags = s.flags || {}; s.flags.alchemyOmen = 1; }
  a.tolerance['丹毒'] = clamp(num(a.tolerance['丹毒'], 0) + 1, 0, 100);
  if(s.heartDemon > 50) s.heartDemon = clamp(s.heartDemon + 1, 0, 100);
  pushHistory(a.history, { kind:'use', id, at:nowMonth(s) });
  return { ok:true, text:'你服下' + r.name + '，药力散开，丹毒添一分。', gains:[r.effect], costs:['丹毒 +1'] };
}
function alchemyTick(s){
  const a = ensureAlchemy(s);
  if(!a || !s) return 0;
  const now = nowMonth(s);
  if(a.lastTickAt === now) return 0;
  a.lastTickAt = now;
  a.furnaceCharge = clamp(num(a.furnaceCharge, 0) + 1, 0, 3);
  a.claimReady = a.furnaceCharge >= 3;
  const total = Object.keys(a.tolerance).reduce((sum, k) => sum + (a.tolerance[k] || 0), 0);
  if(total > 60) s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
  return 1;
}
function alchemyClaim(s){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹炉尚未点燃' };
  if(!a.claimReady) return { ok:false, msg:'炉温未满，再等一月' };
  a.claimReady = false;
  a.furnaceCharge = 0;
  s.bag = s.bag || {};
  s.bag.lingcao = Math.max(0, Math.round(num(s.bag.lingcao, 0) + 1));
  pushHistory(a.history, { kind:'claim', at:nowMonth(s) });
  return { ok:true, text:'炉壁凝出一滴灵露，化作灵草一株。', gains:['灵草 +1'], costs:['炉温清零'] };
}
function alchemyBrewAll(s, fire){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  const results = [];
  const gains = [], costs = [];
  let count = 0;
  for(const r of RECIPES){
    if(!a.recipes[r.id]) continue;
    const useFire = FIRES.indexOf(fire) >= 0 ? fire : r.fire;
    const plan = brewPlan(s, r);
    if(plan.lack.length) continue;
    const res = alchemyBrew(s, r.id, useFire);
    results.push({ id:r.id, ok:!!res.ok, quality:res.quality || 0 });
    if(res.gains) res.gains.forEach(g => gains.push(g));
    if(res.costs) res.costs.forEach(g => costs.push(g));
    count++;
    if(count >= 4) break;
  }
  if(!count) return { ok:false, msg:'没有可炼的丹方或原料不足' };
  return { ok:true, count, results, gains, costs, text:'连炼 ' + count + ' 炉，成丹 ' + results.filter(x => x.ok).length + ' 炉。' };
}

function fromAux(s, source, payload){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s) return { ok:false, gains:[], costs:[] };
  payload = payload || {};
  const gains = [], costs = [];
  const n = Math.max(1, Math.round(num(payload.count, 1)));
  const label = String(source || payload.source || '旧缘');
  const fragment = payload.fragment || payload.scripture;
  if(fragment && isFound(s, 'dao') && window.V7Dao && V7Dao.grantFragment){
    V7Dao.grantFragment(s, fragment, n);
    gains.push('帝经残页：' + fragment + ' +' + n);
  }
  if(payload.recipe && isFound(s, 'alchemy') && window.V7Alchemy && V7Alchemy.grantRecipe){
    const r = V7Alchemy.grantRecipe(s, payload.recipe);
    if(r && r.ok) gains.push('丹方：' + (r.recipe ? r.recipe.name : payload.recipe));
  }
  if(payload.material && isFound(s, 'armory') && window.V7Armory && V7Armory.grantMaterial){
    const total = V7Armory.grantMaterial(s, payload.material, n);
    if(total) gains.push('灵材：' + payload.material + ' +' + n);
  }
  if(payload.herb && isFound(s, 'alchemy')){
    s.bag = s.bag || {};
    s.bag[payload.herb] = Math.max(0, Math.round(num(s.bag[payload.herb], 0) + n));
    gains.push('灵药：' + payload.herb + ' +' + n);
  }
  if(payload.stones){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + Number(payload.stones)));
    gains.push('灵石 ' + (Number(payload.stones) > 0 ? '+' : '') + payload.stones);
  }
  return { ok:gains.length > 0, source:label, gains, costs };
}

function panelShell(title, inner){
  return '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + inner + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起</button></div>';
}
function openModal(html){ if(window.openModal) window.openModal(html, false); }
function btn(attrs, label, primary){
  return '<button type="button" ' + attrs + ' style="min-height:44px;margin:4px 6px 4px 0;padding:0 12px;border:1px solid ' + (primary ? '#b88a4a' : '#d9c9ad') + ';background:' + (primary ? '#fff8ea' : '#fffdf7') + ';color:#4a3922;border-radius:10px;font-size:12px;font-weight:600;line-height:1.2">' + esc(label) + '</button>';
}
function daoPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'dao')) return '';
  const d = ensureDao(s);
  const E = esc;
  const learned = Object.keys(d.scriptures).length;
  const rows = SCRIPTURES.slice().sort((a, b) => (d.scriptures[b.id] ? 1 : 0) - (d.scriptures[a.id] ? 1 : 0)).map(def => {
    const row = d.scriptures[def.id];
    const isLearned = !!row;
    const frag = fragmentCount(s, def.id);
    const layer = row ? row.layer : 1;
    const nextIndex = row ? Math.min(def.layers - 1, row.layer) : 0;
    const next = def.layerUnlocks && def.layerUnlocks[nextIndex] || '下一层：威力跃升';
    const cost = Math.round(10 * (1 + Math.floor((row ? row.layer : 1) / 2)) * v8SystemFactor(s, 'insight'));
    const status = isLearned ? '第 ' + row.layer + ' / ' + def.layers + ' 层 · ' + (row.branch || '未选分支') + (row.power ? ' · 神通已悟' : '') : '未参悟';
    let actions = '';
    if(!isLearned) actions += btn('data-v7daoact="learn" data-id="' + E(def.id) + '"', '参悟 · 悟性 ' + def.need.insight, true);
    if(isLearned && !row.branch) actions += def.branches.map(b => btn('data-v7daoact="branch" data-id="' + E(def.id) + '" data-branch="' + E(b) + '"', '分支：' + b, false)).join('');
    if(isLearned) actions += btn('data-v7daoact="insight" data-id="' + E(def.id) + '"', '推演道痕 · ' + (frag ? '残页抵十石' : '灵石 ' + cost), true);
    return '<div data-v7dao="' + E(def.id) + '" style="padding:9px 0;border-top:1px solid #efe5d2">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font-family:\'Songti SC\',\'STSong\',SimSun,serif;font-size:14px;color:#3b3328">' + E(def.name) + '</b>' +
        '<span style="font-size:11px;color:#8a6a2b">' + E(status) + '</span></div>' +
      '<div style="font-size:11.5px;line-height:1.6;color:#6d6050">' + E(def.passive) + ' · ' + E(def.active) + '</div>' +
      '<div style="font-size:11px;line-height:1.55;color:#3e6b58">下一层：' + E(next) + ' · 残页 ' + frag + ' · 推演道痕 · 相斥 ' + E((SCRIPT_BY_ID[def.clash] || {}).name || '无') + '</div>' +
      (actions ? '<div>' + actions + '</div>' : '') +
    '</div>';
  }).join('');
  const claim = d.claimReady ? btn('data-v7daoact="claim"', '领取顿悟 · 道痕 +1', true) : '<span style="font-size:11px;color:#8a6a2b">道韵 ' + d.charge + ' / 3 · 每月自动 +1</span>';
  return '<div id="v7DaoPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:10px 11px"><div class="v5plus-card-head"><b>帝经神通 · 大道树</b><span style="font-size:11px;color:#8a6a2b">已修 ' + learned + ' 部 · 悟性 ' + insightOf(s) + ' · 因果 ' + causalCount(s) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">共鸣：' + E(d.resonance.join('、') || '尚无') + ' · 反噬 ' + d.backlash + ' · 道悟 ' + d.insights + '</div>' +
    '<div style="margin-top:4px">' + claim + '</div></div>' +
    '<div class="v5plus-card" style="padding:9px 11px">' + rows + '</div></div>';
}
function armoryPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'armory')) return '';
  const a = ensureArmory(s);
  const E = esc;
  const move = armoryMoves(s);
  const stageName = a.forgeStage ? STAGES[a.forgeStage - 1] : '未开炉';
  let nextLine = '下一阶：开炉 · 选一种材料 · 成功率 ' + Math.round(forgeChance(s, 'sword', 'iron') * 100) + '%';
  if(a.forgeStage === 1) nextLine = '下一阶：祭炼 · 灵石 ' + (20 + a.forgeStage * 20) + ' · 亲和 +10 · 成功率 100%';
  if(a.forgeStage === 2) nextLine = '下一阶：渡劫 · 成功率 ' + Math.round((1 - 0.6) * 100) + '% · 败则裂痕 +1';
  if(a.forgeStage >= 3) nextLine = '神兵已渡劫 · 专属招式完全解锁 · 成功率 100%';
  const matHtml = MATERIALS.map(m => E(m.name) + ' ' + (a.materials[m.id] || 0)).join(' · ');
  const claim = a.claimReady ? btn('data-v7armoryact="claim"', '领取器露 · 亲和 +2', true) : '<span style="font-size:11px;color:#8a6a2b">炉温 ' + (a.heat || 0) + ' / 3 · 每月自动 +1</span>';
  const weaponRows = WEAPONS.map(w => {
    const mats = ['iron'].concat(MATERIALS.filter(m => m.id !== 'iron' && (a.materials[m.id] || 0) > 0).map(m => m.id));
    return '<div style="padding:7px 0;border-top:1px solid #efe5d2">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13px;color:#3b3328">' + E(w.name) + '</b><span style="font-size:11px;color:#8a6a2b">' + E(w.passive) + '</span></div>' +
      '<div style="font-size:11px;line-height:1.55;color:#6d6050">主动：' + E(w.active) + ' · 代价：' + E(w.cost) + '</div>' +
      '<div>' + mats.map(id => { const m = MATERIALS.find(x => x.id === id); return btn('data-v7armoryact="forge" data-kind="' + E(w.id) + '" data-material="' + E(id) + '"', '开炉 · ' + E(m.name) + '（' + Math.round(forgeChance(s, w.id, id) * 100) + '%）', id === 'iron'); }).join('') + '</div>' +
    '</div>';
  }).join('');
  return '<div id="v7ArmoryPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:10px 11px"><div class="v5plus-card-head"><b>极道神兵 · 本命器</b><span style="font-size:11px;color:#8a6a2b">' + E(stageName) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">器灵：' + E(a.spirit ? a.spirit.name : '未醒') + ' · 亲和 ' + E(a.affinity) + ' · 裂痕 ' + E(a.scars) + ' · 器形 ' + E(move.name) + '</div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#3e6b58">' + E(nextLine) + '</div>' +
    '<div style="font-size:11px;line-height:1.6;color:#6d6050">材料：' + matHtml + '</div>' +
    '<div style="margin-top:4px">' + claim + '</div></div>' +
    '<div class="v5plus-card" style="padding:9px 11px"><div style="display:flex;gap:6px;flex-wrap:wrap">' +
      btn('data-v7armoryact="temper"', '温养器灵 · 灵石 ' + Math.max(6, Math.round((20 + Math.max(1, a.forgeStage) * 20) * v8SystemFactor(s, 'forge'))), true) +
      btn('data-v7armoryact="tribulation"', '引器雷渡劫', false) +
    '</div>' + weaponRows + '</div></div>';
}
function cavePanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'cave')) return '';
  const c = ensureCave(s);
  const E = esc;
  const currentWorld = s.v7Cosmos && s.v7Cosmos.currentWorldId ? s.v7Cosmos.currentWorldId : 'qingming';
  const world = c.worldId || currentWorld;
  const climate = climateOf(world);
  const caveFactor = v8SystemFactor(s, 'cave');
  const plantCost = Math.max(6, Math.round((20 + 'lingcao'.length) * caveFactor));
  const veinCost = Math.max(12, Math.round(60 * Math.max(1, c.spiritVein) * caveFactor));
  const tameCost = Math.max(12, Math.round(60 * caveFactor));
  const buildCost = Math.max(20, Math.round(120 * caveFactor));
  const readyCount = c.plots.filter(p => p && p.plantId && p.ready).length;
  const claim = c.claimReady ? btn('data-v7caveact="claim"', '领取灵脉月俸 · 灵石 +' + (c.spiritVein * 2), true) : '<span style="font-size:11px;color:#8a6a2b">月俸待下月</span>';
  const plotHtml = [0,1,2,3,4,5].map(i => {
    const plot = c.plots[i];
    const plant = plot && PLANTS.find(p => p.id === plot.plantId);
    const grow = plant ? growMonths(c.worldId, plant.id) : 0;
    const state = plant ? (plot.ready ? '可收获' + (plot.mutated ? ' · 变异' : '') : '生长中 ' + Math.max(0, grow - (nowMonth(s) - (plot.plantedAt || 0))) + ' 月') : '空';
    return '<div style="padding:5px 0;border-top:1px solid #efe5d2;font-size:11.5px;color:#5e5344">第 ' + (i + 1) + ' 块：' + (plant ? E(plant.name) + ' · ' + state : '空') +
      (plant && plot.ready ? btn('data-v7caveact="harvest" data-i="' + i + '"', '收获', true) : '') +
      (!plant ? btn('data-v7caveact="plant" data-i="' + i + '" data-plant="lingcao"', '种灵草 · 灵石 ' + plantCost, false) : '') +
    '</div>';
  }).join('');
  const nextFacility = FACILITIES.find(f => !c.facilities.some(x => x.id === f.id));
  const climateWorlds = Object.keys(c.linkedWorlds || {}).map(id => worldName(id)).join('、');
  return '<div id="v7CavePanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:10px 11px"><div class="v5plus-card-head"><b>洞天福地 · 万灵经营</b><span style="font-size:11px;color:#8a6a2b">' + E(c.worldId ? worldName(c.worldId) : '尚未选址') + ' · 灵脉 ' + E(c.spiritVein) + ' 品</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">气候：' + E(climate.name) + ' · 等级 ' + E(c.level) + ' · 防御 ' + E(c.defense) + ' · 灵田 ' + c.plots.filter(Boolean).length + ' / 6 · 灵宠 ' + c.beasts.length + ' · 住民 ' + c.residents.length + '</div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#3e6b58">本月产出：' + (Object.keys(c.lastYield || {}).length ? E(Object.keys(c.lastYield).map(k => k + '×' + c.lastYield[k]).join('、')) : '待收获') + ' · 下一设施：' + E(nextFacility ? nextFacility.name + '（' + buildCost + ' 石）' : '已齐全') + '</div>' +
    '<div style="font-size:11px;line-height:1.55;color:#6d6050">界门气候联动：' + E(climateWorlds || '尚无') + ' · 成熟 ' + growMonths(world, 'lingcao') + ' 月</div>' +
    (c.worldId ? '' : btn('data-v7caveact="open"', '在' + E(worldName(currentWorld)) + '开辟洞天', true)) +
    '<div style="margin-top:4px">' + claim + '</div></div>' +
    (c.worldId ? '<div class="v5plus-card" style="padding:9px 11px">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        btn('data-v7caveact="autoPlant" data-plant="lingcao"', '一键安排 · 种满灵草', true) +
        btn('data-v7caveact="harvestAll"', '一键收获' + (readyCount ? '（' + readyCount + '）' : ''), readyCount > 0) +
        btn('data-v7caveact="upgrade"', '升级灵脉 · 灵石 ' + veinCost, false) +
      '</div>' +
      '<b style="font-size:12.5px;color:#3b3328">六块灵田</b>' + plotHtml +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">住民</b> ' + RESIDENTS.map(r => btn('data-v7caveact="recruit" data-id="' + E(r.id) + '"', r.name + ' · ' + r.role, false)).join('') + '</div>' +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">灵宠</b> ' + BEASTS.map(b => btn('data-v7caveact="tame" data-id="' + E(b.id) + '"', b.name + ' · ' + tameCost + ' 石', false)).join('') + '</div>' +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">设施</b> ' + FACILITIES.map(f => btn('data-v7caveact="build" data-id="' + E(f.id) + '"', f.name + ' · ' + buildCost + ' 石', false)).join('') + '</div>' +
    '</div>' : '') +
    '</div>';
}
function alchemyPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'alchemy')) return '';
  const a = ensureAlchemy(s);
  const E = esc;
  const learned = RECIPES.filter(r => a.recipes[r.id]);
  const next = RECIPES.find(r => !a.recipes[r.id]);
  const claim = a.claimReady ? btn('data-v7alchemyact="claim"', '领取炉露 · 灵草 +1', true) : '<span style="font-size:11px;color:#8a6a2b">炉温 ' + (a.furnaceCharge || 0) + ' / 3 · 每月自动 +1</span>';
  const rows = RECIPES.map(r => {
    const isLearned = !!a.recipes[r.id];
    const pills = Math.max(0, Math.round(num(s.bag && s.bag[r.id + 'Pill'], 0)));
    const plan = brewPlan(s, r);
    const rate = isLearned ? (plan.lack.length ? 0 : 80) : 0;
    return '<div data-v7recipe="' + E(r.id) + '" style="padding:7px 0;border-top:1px solid #efe5d2">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:13px;color:#3b3328">' + E(r.name) + '</b><span style="font-size:11px;color:#8a6a2b">' + (isLearned ? '已学 · 最高 ' + (a.recipes[r.id].best || 0) + ' 品 · 成丹约 ' + rate + '%' : '未学 · ' + r.rank + ' 阶') + '</span></div>' +
      '<div style="font-size:11px;line-height:1.55;color:#6d6050">' + E(r.effect) + ' · 火候 ' + E(r.fire) + ' · 丹劫 ' + (r.rank >= 3 ? '有' : '无') + '</div>' +
      (isLearned ? btn('data-v7alchemyact="brew" data-id="' + E(r.id) + '" data-fire="' + E(r.fire) + '"', '开炉 · ' + r.fire + '（' + rate + '%）', true) : btn('data-v7alchemyact="learn" data-id="' + E(r.id) + '"', '学方', true)) +
      (pills > 0 ? btn('data-v7alchemyact="use" data-id="' + E(r.id) + '"', '服用 ×' + pills, false) : '') +
    '</div>';
  }).join('');
  return '<div id="v7AlchemyPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:10px 11px"><div class="v5plus-card-head"><b>丹道万药 · 归一炉</b><span style="font-size:11px;color:#8a6a2b">炉 ' + E(a.furnace) + ' · 火 ' + E(a.fire) + ' · 丹劫 ' + E(a.danJie) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">已会 ' + learned.length + ' / ' + RECIPES.length + ' 方 · 丹品 ' + E(a.quality) + ' · 丹毒 ' + E(a.tolerance['丹毒'] || 0) + ' · 药抗 ' + E(a.tolerance['药抗'] || 0) + ' · 火毒 ' + E(a.tolerance['火毒'] || 0) + '</div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#3e6b58">下一张：' + E(next ? next.name + ' · ' + next.fire + ' · ' + next.effect : '丹方已齐') + ' · 分支：' + E(a.branch || '未选') + '</div>' +
    (a.branch ? '' : '<div>' + BRANCHES.map(b => btn('data-v7alchemyact="branch" data-branch="' + E(b) + '"', b, false)).join('') + '</div>') +
    '<div style="margin-top:4px">' + claim + btn('data-v7alchemyact="brewAll"', '一键连炼已学丹方', false) + '</div></div>' +
    '<div class="v5plus-card" style="padding:9px 11px">' + rows + '</div></div>';
}
function openDao(){ if(!guard('dao')) return false; openModal(panelShell('帝经神通 · 大道树', daoPanel(state))); return true; }
function openArmory(){ if(!guard('armory')) return false; openModal(panelShell('极道神兵 · 本命器', armoryPanel(state))); return true; }
function openCave(){ if(!guard('cave')) return false; openModal(panelShell('洞天福地 · 万灵经营', cavePanel(state))); return true; }
function openAlchemy(){ if(!guard('alchemy')) return false; openModal(panelShell('丹道万药 · 归一炉', alchemyPanel(state))); return true; }
function guard(key){
  const s = typeof state !== 'undefined' ? state : null;
  return !!(s && window.V6Discovery && V6Discovery.isFound(s, key));
}
function rerender(){
  try {
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    if(!sheet) return;
    const body = sheet.querySelector('.modal-body');
    if(!body) return;
    const top = body.scrollTop;
    if(body.querySelector('#v7DaoPanel')) body.innerHTML = daoPanel(state);
    else if(body.querySelector('#v7ArmoryPanel')) body.innerHTML = armoryPanel(state);
    else if(body.querySelector('#v7CavePanel')) body.innerHTML = cavePanel(state);
    else if(body.querySelector('#v7AlchemyPanel')) body.innerHTML = alchemyPanel(state);
    body.scrollTop = top;
  } catch(_){}
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v7daoact],[data-v7armoryact],[data-v7caveact],[data-v7alchemyact]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = typeof state !== 'undefined' ? state : null;
  if(!s) return;
  let r = null;
  if(el.dataset.v7daoact){
    const id = el.dataset.id;
    if(el.dataset.v7daoact === 'learn') r = daoLearn(s, id);
    else if(el.dataset.v7daoact === 'branch') r = daoBranch(s, id, el.dataset.branch);
    else if(el.dataset.v7daoact === 'claim') r = daoClaim(s);
    else r = daoInsight(s, id);
  } else if(el.dataset.v7armoryact){
    if(el.dataset.v7armoryact === 'forge') r = armoryForge(s, el.dataset.kind, el.dataset.material);
    else if(el.dataset.v7armoryact === 'temper') r = armoryTemper(s);
    else if(el.dataset.v7armoryact === 'claim') r = armoryClaim(s);
    else r = armoryTribulation(s);
  } else if(el.dataset.v7caveact){
    const act = el.dataset.v7caveact;
    if(act === 'open') r = caveOpen(s, (s.v7Cosmos && s.v7Cosmos.currentWorldId) || 'qingming');
    else if(act === 'plant') r = cavePlant(s, Number(el.dataset.i) || 0, el.dataset.plant);
    else if(act === 'harvest') r = caveHarvest(s, Number(el.dataset.i) || 0);
    else if(act === 'recruit') r = caveRecruit(s, el.dataset.id);
    else if(act === 'tame') r = caveTame(s, el.dataset.id);
    else if(act === 'build') r = caveBuild(s, el.dataset.id);
    else if(act === 'upgrade') r = caveUpgradeVein(s);
    else if(act === 'autoPlant') r = caveAutoPlant(s, el.dataset.plant);
    else if(act === 'harvestAll') r = caveHarvestAll(s);
    else r = caveClaim(s);
  } else if(el.dataset.v7alchemyact){
    const act = el.dataset.v7alchemyact;
    if(act === 'learn') r = alchemyLearn(s, el.dataset.id);
    else if(act === 'brew') r = alchemyBrew(s, el.dataset.id, el.dataset.fire);
    else if(act === 'use') r = alchemyUse(s, el.dataset.id);
    else if(act === 'branch') r = alchemyChooseBranch(s, el.dataset.branch);
    else if(act === 'brewAll') r = alchemyBrewAll(s);
    else r = alchemyClaim(s);
  }
  if(r && r.msg){ try { if(typeof toast === 'function') toast(r.msg); } catch(_){} }
  else if(r && r.text){ try { if(typeof toast === 'function') toast(r.text); } catch(_){} }
  rerender();
}
function tickAll(s){
  daoTick(s); armoryTick(s); caveTick(s); alchemyTick(s);
}
function boot(){
  document.addEventListener('click', handleClick, true);
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try { V55Clock.registerStage('age', function(ctx){ const s = ctx && ctx.s; if(s && s.created) tickAll(s); }, 'v7-systems-tick'); } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V7Cross = { version:'8.0.0', fromAux };
window.V7Dao = { version:'8.0.0', SCRIPTURES, ensure:ensureDao, learn:daoLearn, branch:daoBranch, insight:daoInsight, tick:daoTick, claim:daoClaim, grantFragment, fragmentCount, panelHtml:daoPanel, openPanel:openDao };
window.V7Armory = { version:'8.0.0', WEAPONS, MATERIALS, STAGES, ensure:ensureArmory, forge:armoryForge, temper:armoryTemper, tribulation:armoryTribulation, claim:armoryClaim, moves:armoryMoves, forgeChance, grantMaterial, tick:armoryTick, panelHtml:armoryPanel, openPanel:openArmory };
window.V7Cave = { version:'8.0.0', PLANTS, BEASTS, FACILITIES, RESIDENTS, ensure:ensureCave, open:caveOpen, noteWorld:caveNoteWorld, plant:cavePlant, harvest:caveHarvest, harvestAll:caveHarvestAll, autoPlant:caveAutoPlant, upgradeVein:caveUpgradeVein, claim:caveClaim, recruit:caveRecruit, tame:caveTame, build:caveBuild, climateOf, growMonths, tick:caveTick, panelHtml:cavePanel, openPanel:openCave };
window.V7Alchemy = { version:'8.0.0', RECIPES, FIRES, BRANCHES, TOLERANCE_KINDS, ensure:ensureAlchemy, learn:alchemyLearn, brew:alchemyBrew, brewAll:alchemyBrewAll, use:alchemyUse, chooseBranch:alchemyChooseBranch, claim:alchemyClaim, grantWorldHerb, grantRecipe, brewPlan, tick:alchemyTick, panelHtml:alchemyPanel, openPanel:openAlchemy };
})();
