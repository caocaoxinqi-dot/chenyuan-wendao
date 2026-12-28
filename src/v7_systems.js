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

const SCRIPTURES = [
  { id:'taichu', name:'太初帝经', branches:['承诏','破诏'], layers:4,
    passive:'帝威如狱：受击时有几率以帝诏反震', active:'一言成法：出口成宪，短时间内压制一名对手',
    need:{ insight:12, realm:3, causal:1 }, clash:'chaos', resonance:['taichu'] },
  { id:'chaos', name:'混沌开天经', branches:['开天','归墟'], layers:5,
    passive:'混沌不灭：气血低于三成时自动回复', active:'开天一斧：以力破法，对法则类敌人造成额外伤害',
    need:{ insight:15, realm:4, causal:2 }, clash:'taichu', resonance:['xingxu','honghuang'] },
  { id:'xingchen', name:'周天星斗经', branches:['引星','摘星'], layers:3,
    passive:'星辉护体：夜间战斗获得额外闪避', active:'星斗大阵：召来星辉困住敌人',
    need:{ insight:10, realm:2, causal:0 }, clash:'wugou', resonance:['xingxu'] },
  { id:'taixu', name:'太虚道经', branches:['守虚','破虚'], layers:4,
    passive:'太虚无形：法术命中率提升', active:'一步太虚：短距离瞬移并留下残影',
    need:{ insight:13, realm:3, causal:1 }, clash:'wugou', resonance:['shikong'] },
  { id:'changsheng', name:'长生不死经', branches:['养命','夺命'], layers:4,
    passive:'生机不竭：寿元消耗减慢', active:'回光返照：濒死时恢复三成气血',
    need:{ insight:14, realm:4, causal:2 }, clash:'wugou', resonance:['huangquan'] },
  { id:'wuliang', name:'无量心经', branches:['度己','度人'], layers:3,
    passive:'心镜无尘：心魔增长减半', active:'梵音度世：安抚一名敌人，使其停止攻击',
    need:{ insight:11, realm:2, causal:0 }, clash:'changsheng', resonance:['wugou'] },
  { id:'jiwu', name:'寂灭剑典', branches:['寂灭','长生剑'], layers:5,
    passive:'剑心通明：剑类神兵威力提升', active:'一剑寂灭：对单体造成巨额伤害，战后心魔 +1',
    need:{ insight:16, realm:5, causal:2 }, clash:'wuliang', resonance:['qingming','wudao'] },
  { id:'samsara', name:'轮回宿命经', branches:['顺命','逆命'], layers:4,
    passive:'轮回不惑：因果类负面效果减半', active:'逆命一瞬：重掷一次即将失败的判定',
    need:{ insight:15, realm:4, causal:3 }, clash:'xingchen', resonance:['huangquan','shikong'] }
];
const SCRIPT_BY_ID = {};
SCRIPTURES.forEach(s => { SCRIPT_BY_ID[s.id] = s; });

const WEAPONS = [
  { id:'sword', name:'本命剑', desc:'轻快锋利，擅长连击与破甲' },
  { id:'blade', name:'本命刀', desc:'势大力沉，一刀断流' },
  { id:'spear', name:'本命枪', desc:'一寸长一寸强，先手压制' },
  { id:'staff', name:'本命杖', desc:'适合法修，加持神通' },
  { id:'mirror', name:'本命镜', desc:'以镜映心，擅长防御与反制' },
  { id:'bell', name:'本命铃', desc:'铃声摄魂，擅长控制' }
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
  { id:'chixue', name:'赤血芝', season:'夏', yield:1, use:'突破丹主药' },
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
  if(typeof a.affinity !== 'number') a.affinity = 0;
  if(typeof a.scars !== 'number') a.scars = 0;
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
  if(!Array.isArray(a.history)) a.history = [];
  if(a.history.length > 30) a.history.splice(0, a.history.length - 30);
  return a;
}
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function pushHistory(list, row){
  list.push(row);
  if(list.length > 30) list.splice(0, list.length - 30);
}
function grantMaterial(s, id, count){
  const a = ensureArmory(s);
  if(!a || !MATERIALS.some(m => m.id === id)) return 0;
  a.materials[id] = Math.max(0, Math.round(num(a.materials[id], 0) + Math.max(1, Number(count) || 1)));
  return a.materials[id];
}
function climateOf(worldId){
  return CAVE_CLIMATE[worldId] || CAVE_CLIMATE.qingming;
}
function growMonths(worldId, plantId){
  const climate = climateOf(worldId);
  return climate.grow[plantId] || 3;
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
function causalCount(s){ try { return s && s.v55Story && s.v55Story.causal ? Object.keys(s.v55Story.causal).length : 0; } catch(_){ return 0; } }

function daoLearn(s, id){
  s = s || (typeof state !== 'undefined' ? state : null);
  const d = ensureDao(s);
  const def = SCRIPT_BY_ID[id];
  if(!s || !d || !def) return { ok:false, msg:'此经不存在' };
  if(d.scriptures[id]) return { ok:false, msg:'已经参悟此经' };
  if(insightOf(s) < def.need.insight) return { ok:false, msg:'悟性不足' };
  if((num(s.realm, 0)) < def.need.realm) return { ok:false, msg:'境界不足' };
  if(causalCount(s) < def.need.causal) return { ok:false, msg:'因果不足' };
  if(def.clash && d.scriptures[def.clash]) return { ok:false, msg:'与已修帝经相斥' };
  d.scriptures[id] = { layer:1, branch:'', unlockedAt:nowMonth(s), marks:0 };
  d.resonance = d.resonance.concat(def.resonance || []).filter((v, i, arr) => arr.indexOf(v) === i);
  pushHistory(d.history, { kind:'learn', id, at:nowMonth(s) });
  return { ok:true, def, text:'你参悟了《' + def.name + '》，第一层已通。' };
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
  return { ok:true, text:'你在《' + def.name + '》上走上「' + branch + '」一支。' };
}
function daoInsight(s, id){
  const d = ensureDao(s);
  const def = SCRIPT_BY_ID[id];
  const row = d && d.scriptures[id];
  if(!s || !row || !def) return { ok:false, msg:'尚未参悟此经' };
  const cost = 1 + Math.floor((row.layer || 1) / 2);
  if((num(s.stones, 0)) < cost * 10) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost * 10));
  d.insights = (d.insights || 0) + 1;
  row.marks = (row.marks || 0) + 1;
  if(row.marks >= 3 && row.layer < def.layers){
    row.layer = row.layer + 1;
    row.marks = 0;
    pushHistory(d.history, { kind:'layer', id, layer:row.layer, at:nowMonth(s) });
    return { ok:true, text:'《' + def.name + '》推演到第 ' + row.layer + ' 层。' };
  }
  if(row.layer >= def.layers && !row.power){
    row.power = true;
    d.daoTree.push({ id, at:nowMonth(s) });
    return { ok:true, text:'你悟出了《' + def.name + '》的神通。' };
  }
  return { ok:true, text:'你在《' + def.name + '》上又添了一道道痕。' };
}
function daoTick(s){
  const d = ensureDao(s);
  if(!d) return;
  if(d.backlash > 0) d.backlash = Math.max(0, d.backlash - 1);
  const ids = Object.keys(d.scriptures);
  ids.forEach(id => {
    const def = SCRIPT_BY_ID[id];
    const row = d.scriptures[id];
    if(def && def.clash && d.scriptures[def.clash] && unit(d, 'backlash:' + id + ':' + nowMonth(s)) > 0.85){
      d.backlash = (d.backlash || 0) + 1;
      s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
      pushHistory(d.history, { kind:'backlash', id, at:nowMonth(s) });
    }
  });
}

function armoryForge(s, kind, materialId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const a = ensureArmory(s);
  const w = WEAPONS.find(x => x.id === kind);
  const m = MATERIALS.find(x => x.id === materialId);
  if(!s || !a || !w || !m) return { ok:false, msg:'图样或材料不对' };
  if(a.forgeStage >= 3) return { ok:false, msg:'这件神兵已经成形' };
  if(!a.materials[materialId] || a.materials[materialId] < 1) return { ok:false, msg:'材料不足' };
  const roll = unit(s.worldSeed + '|' + nowMonth(s), 'forge:' + kind + ':' + materialId + ':' + a.forgeStage);
  a.materials[materialId] = Math.max(0, (a.materials[materialId] || 0) - 1);
  const ok = roll > 0.25;
  if(!ok){
    a.scars = (a.scars || 0) + 1;
    s.heartDemon = clamp(num(s.heartDemon, 0) + 2, 0, 100);
    pushHistory(a.history, { kind:'fail', kindId:kind, materialId, at:nowMonth(s) });
    return { ok:false, msg:'开炉失败，神兵裂了一道纹。' };
  }
  a.forgeStage = (a.forgeStage || 0) + 1;
  if(!a.blueprints[kind]) a.blueprints[kind] = { kind, materialId, startedAt:nowMonth(s), stage:1 };
  else a.blueprints[kind].stage = a.forgeStage;
  if(!a.spirit) a.spirit = { name:SPIRIT_NAMES[Math.floor(unit(s.worldSeed, 'spirit:' + nowMonth(s)) * SPIRIT_NAMES.length)], affinity:0 };
  a.affinity = (a.affinity || 0) + 5;
  pushHistory(a.history, { kind:'forge', kindId:kind, materialId, stage:a.forgeStage, at:nowMonth(s) });
  return { ok:true, stage:STAGES[a.forgeStage - 1], text:'神兵走过「' + STAGES[a.forgeStage - 1] + '」一关，器灵「' + a.spirit.name + '」与你更近了一步。' };
}
function armoryTemper(s){
  const a = ensureArmory(s);
  if(!s || !a || a.forgeStage < 1) return { ok:false, msg:'尚未开炉' };
  if(a.forgeStage >= 3) return { ok:false, msg:'神兵已渡劫' };
  const cost = 20 + a.forgeStage * 20;
  if(num(s.stones, 0) < cost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost));
  a.affinity = (a.affinity || 0) + 10;
  if(a.spirit) a.spirit.affinity = a.affinity;
  pushHistory(a.history, { kind:'temper', at:nowMonth(s) });
  return { ok:true, text:'你以自身精血温养神兵，器灵「' + (a.spirit ? a.spirit.name : '无名') + '」的亲和提升了。' };
}
function armoryTribulation(s){
  const a = ensureArmory(s);
  if(!s || !a || a.forgeStage < 2) return { ok:false, msg:'神兵尚未祭炼圆满' };
  if(a.forgeStage >= 3) return { ok:false, msg:'神兵已经渡劫' };
  const roll = unit(s.worldSeed, 'trib:' + nowMonth(s));
  if(roll > 0.6){
    a.forgeStage = 3;
    a.scars = Math.max(0, (a.scars || 0) - 1);
    pushHistory(a.history, { kind:'tribulation', at:nowMonth(s) });
    return { ok:true, text:'器雷落下，神兵通体透亮，器灵与你心意相通。' };
  }
  a.scars = (a.scars || 0) + 1;
  s.heartDemon = clamp(num(s.heartDemon, 0) + 3, 0, 100);
  pushHistory(a.history, { kind:'tribulationFail', at:nowMonth(s) });
  return { ok:false, msg:'器雷落下，神兵裂了一道新纹。' };
}
function armoryTick(s){
  const a = ensureArmory(s);
  if(!a) return;
  if(a.scars > 2 && unit(s.worldSeed, 'scar:' + nowMonth(s)) > 0.8) s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
}

function caveOpen(s, worldId){
  s = s || (typeof state !== 'undefined' ? state : null);
  const c = ensureCave(s);
  if(!s || !c) return { ok:false, msg:'洞天尚未显化' };
  if(c.worldId) return { ok:false, msg:'已经有一处洞天' };
  c.worldId = worldId || 'qingming';
  const wd = window.V7Cosmos && V7Cosmos.world(c.worldId);
  c.spiritVein = clamp(1 + Math.floor(unit(s.worldSeed, 'vein:' + c.worldId) * 3) + (wd && wd.danger === 1 ? 1 : 0), 1, 5);
  pushHistory(c.history, { kind:'open', worldId:c.worldId, at:nowMonth(s) });
  return { ok:true, text:'你在' + ((window.V7Cosmos && V7Cosmos.world(c.worldId)) || {name:'青冥剑界'}).name + '开辟了一处洞天。' };
}
function cavePlant(s, plotIdx, plantId){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(plotIdx < 0 || plotIdx >= 6) return { ok:false, msg:'没有这块灵田' };
  const plant = PLANTS.find(p => p.id === plantId);
  if(!plant) return { ok:false, msg:'没有这种灵植' };
  const cost = 20 + plantId.length;
  if(num(s.stones, 0) < cost) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - cost));
  c.plots[plotIdx] = { plantId, plantedAt:nowMonth(s), ready:false };
  pushHistory(c.history, { kind:'plant', plot:plotIdx, plantId, at:nowMonth(s) });
  return { ok:true, text:'你在第 ' + (plotIdx + 1) + ' 块灵田种下了' + plant.name + '。' };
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
  c.plots[plotIdx] = null;
  s.bag = s.bag || {};
  s.bag[plant.id] = Math.max(0, Math.round(num(s.bag[plant.id], 0) + plant.yield));
  pushHistory(c.history, { kind:'harvest', plot:plotIdx, plantId:plant.id, at:nowMonth(s) });
  return { ok:true, text:'你收获了一茬' + plant.name + '。' };
}
function caveRecruit(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(c.residents.length >= 3) return { ok:false, msg:'住民已满' };
  const r = RESIDENTS.find(x => x.id === id);
  if(!r) return { ok:false, msg:'没有这个人' };
  if(c.residents.some(x => x.id === id)) return { ok:false, msg:'此人已在洞天' };
  c.residents.push({ id:r.id, name:r.name, role:r.role, bonus:r.bonus, at:nowMonth(s) });
  pushHistory(c.history, { kind:'recruit', id, at:nowMonth(s) });
  return { ok:true, text:r.name + '在洞天住下了，' + r.bonus + '。' };
}
function caveTame(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  if(c.beasts.length >= 4) return { ok:false, msg:'灵宠已满' };
  const beast = BEASTS.find(x => x.id === id);
  if(!beast) return { ok:false, msg:'没有这只灵宠' };
  if(c.beasts.some(x => x.id === id)) return { ok:false, msg:'这只灵宠已在洞天' };
  if(num(s.stones, 0) < 60) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - 60));
  c.beasts.push({ id:beast.id, name:beast.name, skill:beast.skill, at:nowMonth(s) });
  pushHistory(c.history, { kind:'tame', id, at:nowMonth(s) });
  return { ok:true, text:beast.name + '留在洞天，' + beast.skill + '。' };
}
function caveBuild(s, id){
  const c = ensureCave(s);
  if(!s || !c || !c.worldId) return { ok:false, msg:'尚未开辟洞天' };
  const f = FACILITIES.find(x => x.id === id);
  if(!f) return { ok:false, msg:'没有这种设施' };
  if(c.facilities.some(x => x.id === id)) return { ok:false, msg:'已经建过' };
  if(num(s.stones, 0) < 120) return { ok:false, msg:'灵石不足' };
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - 120));
  c.facilities.push({ id:f.id, name:f.name, at:nowMonth(s) });
  if(f.id === 'huhun') c.defense = (c.defense || 1) + 1;
  pushHistory(c.history, { kind:'build', id, at:nowMonth(s) });
  return { ok:true, text:'洞天建起了' + f.name + '。' };
}
function caveTick(s){
  const c = ensureCave(s);
  if(!c || !c.worldId) return;
  c.plots.forEach((plot, idx) => {
    if(!plot || !plot.plantId) return;
    if(nowMonth(s) - (plot.plantedAt || 0) >= growMonths(c.worldId, plot.plantId)) plot.ready = true;
  });
  const wd = window.V7Cosmos && V7Cosmos.world(c.worldId);
  const risk = 0.92 - Math.max(0, (wd && wd.danger || 1) - 1) * 0.012 + Math.min(2, Math.max(0, c.defense - 1)) * 0.02;
  if(unit(s.worldSeed, 'cave-disaster:' + nowMonth(s)) > risk){
    const loss = Math.max(1, 2 - (c.defense || 1));
    c.spiritVein = Math.max(1, (c.spiritVein || 1) - loss);
    pushHistory(c.history, { kind:'disaster', at:nowMonth(s), loss });
  }
}

function alchemyLearn(s, id){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  const r = RECIPES.find(x => x.id === id);
  if(!r) return { ok:false, msg:'没有这张丹方' };
  if(a.recipes[id]) return { ok:false, msg:'已经学会' };
  a.recipes[id] = { learnedAt:nowMonth(s), crafts:0, best:0 };
  pushHistory(a.history, { kind:'learn', id, at:nowMonth(s) });
  return { ok:true, text:'你学会了' + r.name + '的丹方。' };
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
  const roll = unit(s.worldSeed + '|' + nowMonth(s), 'brew:' + id + ':' + fire);
  const fireOk = fire === r.fire || (fire === '先文后武' && r.fire === '文火') || (fire === '先武后文' && r.fire === '武火');
  const success = fireOk ? roll > 0.2 : roll > 0.6;
  a.fire = fire;
  a.recipes[id].crafts = (a.recipes[id].crafts || 0) + 1;
  const tol = TOLERANCE_KINDS[Math.floor(unit(s.worldSeed, 'tol:' + nowMonth(s)) * TOLERANCE_KINDS.length)];
  a.tolerance[tol] = clamp((a.tolerance[tol] || 0) + (success ? 1 : 2), 0, 100);
  if(success){
    const quality = 1 + Math.floor(roll * 3);
    a.quality = Math.max(a.quality || 0, quality);
    a.recipes[id].best = Math.max(a.recipes[id].best || 0, quality);
    s.bag = s.bag || {};
    s.bag[id + 'Pill'] = Math.max(0, Math.round(num(s.bag[id + 'Pill'], 0) + quality));
    pushHistory(a.history, { kind:'brew', id, fire, quality, at:nowMonth(s) });
    return { ok:true, quality, text:'一炉' + r.name + '成丹，成丹 ' + quality + ' 枚。' };
  }
  pushHistory(a.history, { kind:'fail', id, fire, at:nowMonth(s) });
  s.hp = Math.max(1, Math.round(num(s.hp, 100) - 6));
  return { ok:false, msg:'炸炉了，炉火反噬，气血 -6。' };
}
function alchemyChooseBranch(s, branch){
  const a = ensureAlchemy(s);
  if(!s || !a) return { ok:false, msg:'丹道尚未入门' };
  if(a.branch) return { ok:false, msg:'已经选过丹道分支' };
  if(BRANCHES.indexOf(branch) < 0) return { ok:false, msg:'没有这条丹道' };
  a.branch = branch;
  pushHistory(a.history, { kind:'branch', branch, at:nowMonth(s) });
  return { ok:true, text:'你走上了「' + branch + '」。' };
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
  return { ok:true, text:'你服下' + r.name + '，药力散开，丹毒也添了一分。', gains:[r.effect], costs:['丹毒 +1'] };
}
function alchemyTick(s){
  const a = ensureAlchemy(s);
  if(!a) return;
  const total = Object.keys(a.tolerance).reduce((sum, k) => sum + (a.tolerance[k] || 0), 0);
  if(total > 60) s.heartDemon = clamp(num(s.heartDemon, 0) + 1, 0, 100);
}

function panelShell(title, inner){
  return '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v5plus-modal-body">' + inner + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-close="1">收起</button></div>';
}
function openModal(html){
  if(window.openModal) window.openModal(html, false);
}
function daoPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'dao')) return '';
  const d = ensureDao(s);
  const E = esc;
  const rows = SCRIPTURES.map(def => {
    const row = d.scriptures[def.id];
    const learned = !!row;
    return '<div data-v7dao="' + E(def.id) + '" style="padding:8px 0;border-top:1px solid #f0ebe1">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">' +
        '<b style="font-size:13px;color:#3b3328">' + E(def.name) + '</b>' +
        '<span style="font-size:10.5px;color:#8a6a2b">' + (learned ? '第 ' + row.layer + ' 层 · ' + (row.branch || '未选分支') : '未参悟') + '</span>' +
      '</div>' +
      '<div style="font-size:11px;line-height:1.55;color:#7b7062">' + E(def.passive) + ' · ' + E(def.active) + '</div>' +
      (learned ? '' : '<button type="button" data-v7daoact="learn" data-id="' + E(def.id) + '" style="margin-top:4px;min-height:32px">参悟</button>') +
      (learned && !row.branch ? '<div style="margin-top:4px">' + def.branches.map((b, i) => '<button type="button" data-v7daoact="branch" data-id="' + E(def.id) + '" data-branch="' + E(b) + '" style="min-height:30px;margin-right:6px">' + E(b) + '</button>').join('') + '</div>' : '') +
      (learned ? '<button type="button" data-v7daoact="insight" data-id="' + E(def.id) + '" style="margin-top:4px;min-height:30px">推演道痕</button>' : '') +
      '</div>';
  }).join('');
  return '<div id="v7DaoPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>帝经神通 · 大道树</b><span style="font-size:11px;color:#8a6a2b">悟性 ' + E(insightOf(s)) + ' · 因果 ' + E(causalCount(s)) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">参悟残页，选择分支，积累道痕，悟出神通。帝经之间会相斥，也会共鸣。</div></div>' +
    '<div class="v5plus-card" style="padding:9px 10px">' + rows + '</div></div>';
}
function armoryPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'armory')) return '';
  const a = ensureArmory(s);
  const E = esc;
  return '<div id="v7ArmoryPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>极道神兵 · 本命器</b><span style="font-size:11px;color:#8a6a2b">' + E(STAGES[a.forgeStage] || '未开炉') + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">器灵：' + E(a.spirit ? a.spirit.name : '未醒') + ' · 亲和 ' + E(a.affinity) + ' · 裂痕 ' + E(a.scars) + '</div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">材料：' + MATERIALS.map(m => E(m.name) + ' ' + (a.materials[m.id] || 0)).join(' · ') + '</div></div>' +
    '<div class="v5plus-card" style="padding:9px 10px">' +
      WEAPONS.map(w => '<button type="button" data-v7armoryact="forge" data-kind="' + E(w.id) + '" data-material="iron" style="min-height:34px;margin-bottom:6px">' + E(w.name) + ' · 以寒铁开炉</button>').join('') +
      '<button type="button" data-v7armoryact="temper" style="min-height:34px;margin-bottom:6px">温养器灵</button>' +
      '<button type="button" data-v7armoryact="tribulation" style="min-height:34px;margin-bottom:6px">引器雷渡劫</button>' +
    '</div></div>';
}
function cavePanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'cave')) return '';
  const c = ensureCave(s);
  const E = esc;
  const currentWorld = s.v7Cosmos && s.v7Cosmos.currentWorldId ? s.v7Cosmos.currentWorldId : 'qingming';
  const worldName = c.worldId ? ((window.V7Cosmos && V7Cosmos.world(c.worldId)) || {name:'本界'}).name : '尚未选址';
  const climate = c.worldId ? climateOf(c.worldId) : climateOf(currentWorld);
  return '<div id="v7CavePanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>洞天福地 · 万灵经营</b><span style="font-size:11px;color:#8a6a2b">' + E(worldName) + ' · 灵脉 ' + E(c.spiritVein) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">气候：' + E(climate.name) + ' · 灵田 ' + c.plots.filter(Boolean).length + ' / 6 · 灵宠 ' + c.beasts.length + ' · 住民 ' + c.residents.length + ' · 防御 ' + E(c.defense) + '</div>' +
    (c.worldId ? '' : '<button type="button" data-v7caveact="open" style="min-height:34px">在' + E(((window.V7Cosmos && V7Cosmos.world(currentWorld)) || {name:'青冥剑界'}).name) + '开辟洞天</button>') +
    '</div>' +
    (c.worldId ? '<div class="v5plus-card" style="padding:9px 10px">' +
      '<b style="font-size:12.5px;color:#3b3328">六块灵田</b>' +
      [0,1,2,3,4,5].map(i => {
        const plot = c.plots[i];
        const plant = plot && PLANTS.find(p => p.id === plot.plantId);
        const grow = plant ? growMonths(c.worldId, plant.id) : 0;
        return '<div style="padding:5px 0;border-top:1px solid #f0ebe1;font-size:11.5px;color:#5e5344">第 ' + (i + 1) + ' 块：' + (plant ? E(plant.name) + (plot.ready ? ' · 可收获' : ' · 生长中（' + grow + ' 月）') : '空') +
          (plant && plot.ready ? ' <button type="button" data-v7caveact="harvest" data-i="' + i + '" style="min-height:26px">收获</button>' : '') +
          (!plant ? ' <button type="button" data-v7caveact="plant" data-i="' + i + '" data-plant="lingcao" style="min-height:26px">种灵草</button>' : '') +
          '</div>';
      }).join('') +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">住民</b> ' +
      RESIDENTS.map(r => '<button type="button" data-v7caveact="recruit" data-id="' + E(r.id) + '" style="min-height:28px;margin-right:4px">' + E(r.name) + '</button>').join('') + '</div>' +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">灵宠</b> ' +
      BEASTS.map(b => '<button type="button" data-v7caveact="tame" data-id="' + E(b.id) + '" style="min-height:28px;margin-right:4px">' + E(b.name) + '</button>').join('') + '</div>' +
      '<div style="margin-top:6px"><b style="font-size:12.5px;color:#3b3328">设施</b> ' +
      FACILITIES.map(f => '<button type="button" data-v7caveact="build" data-id="' + E(f.id) + '" style="min-height:28px;margin-right:4px">' + E(f.name) + '</button>').join('') + '</div>' +
    '</div>' : '') +
    '</div>';
}
function alchemyPanel(s){
  if(!s || !window.V6Discovery || !V6Discovery.isFound(s, 'alchemy')) return '';
  const a = ensureAlchemy(s);
  const E = esc;
  return '<div id="v7AlchemyPanel" style="font-size:12px;line-height:1.65;color:#3b3328">' +
    '<div class="v5plus-card" style="margin-bottom:9px;padding:9px 10px"><div class="v5plus-card-head"><b>丹道万药 · 归一炉</b><span style="font-size:11px;color:#8a6a2b">炉 ' + E(a.furnace) + ' · 火 ' + E(a.fire) + '</span></div>' +
    '<div style="font-size:11.5px;line-height:1.6;color:#5e5344">丹毒：' + E(a.tolerance['丹毒'] || 0) + ' · 药抗：' + E(a.tolerance['药抗'] || 0) + ' · 火毒：' + E(a.tolerance['火毒'] || 0) + '</div>' +
    (a.branch ? '<div style="font-size:11.5px;color:#3e6b58;margin-top:4px">已入「' + E(a.branch) + '」</div>' : '<div style="margin-top:4px">' + BRANCHES.map(b => '<button type="button" data-v7alchemyact="branch" data-branch="' + E(b) + '" style="min-height:28px;margin-right:4px">' + E(b) + '</button>').join('') + '</div>') +
    '</div>' +
    '<div class="v5plus-card" style="padding:9px 10px">' + RECIPES.map(r => {
      const learned = !!a.recipes[r.id];
      const pills = Math.max(0, Math.round(num(s.bag && s.bag[r.id + 'Pill'], 0)));
      return '<div data-v7recipe="' + E(r.id) + '" style="padding:6px 0;border-top:1px solid #f0ebe1">' +
        '<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:12.5px;color:#3b3328">' + E(r.name) + '</b><span style="font-size:10.5px;color:#8a6a2b">' + (learned ? '已学 · 最高 ' + (a.recipes[r.id].best || 0) + ' 品' : '未学') + '</span></div>' +
        '<div style="font-size:11px;color:#7b7062">' + E(r.effect) + ' · 火候 ' + E(r.fire) + '</div>' +
        (learned ? '<button type="button" data-v7alchemyact="brew" data-id="' + E(r.id) + '" data-fire="' + E(r.fire) + '" style="min-height:30px">开炉</button>' : '<button type="button" data-v7alchemyact="learn" data-id="' + E(r.id) + '" style="min-height:30px">学方</button>') +
        (pills > 0 ? ' <button type="button" data-v7alchemyact="use" data-id="' + E(r.id) + '" style="min-height:30px">服用 ×' + pills + '</button>' : '') +
      '</div>';
    }).join('') + '</div></div>';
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
    else r = daoInsight(s, id);
  } else if(el.dataset.v7armoryact){
    if(el.dataset.v7armoryact === 'forge') r = armoryForge(s, el.dataset.kind, el.dataset.material);
    else if(el.dataset.v7armoryact === 'temper') r = armoryTemper(s);
    else r = armoryTribulation(s);
  } else if(el.dataset.v7caveact){
    if(el.dataset.v7caveact === 'open') r = caveOpen(s, (s.v7Cosmos && s.v7Cosmos.currentWorldId) || 'qingming');
    else if(el.dataset.v7caveact === 'plant') r = cavePlant(s, Number(el.dataset.i) || 0, el.dataset.plant);
    else if(el.dataset.v7caveact === 'harvest') r = caveHarvest(s, Number(el.dataset.i) || 0);
    else if(el.dataset.v7caveact === 'recruit') r = caveRecruit(s, el.dataset.id);
    else if(el.dataset.v7caveact === 'tame') r = caveTame(s, el.dataset.id);
    else r = caveBuild(s, el.dataset.id);
  } else if(el.dataset.v7alchemyact){
    if(el.dataset.v7alchemyact === 'learn') r = alchemyLearn(s, el.dataset.id);
    else if(el.dataset.v7alchemyact === 'brew') r = alchemyBrew(s, el.dataset.id, el.dataset.fire);
    else if(el.dataset.v7alchemyact === 'use') r = alchemyUse(s, el.dataset.id);
    else r = alchemyChooseBranch(s, el.dataset.branch);
  }
  if(r && r.msg) { try { if(typeof toast === 'function') toast(r.msg); } catch(_){} }
  else if(r && r.text) { try { if(typeof toast === 'function') toast(r.text); } catch(_){} }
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

window.V7Dao = { version:'7.0.0', SCRIPTURES, ensure:ensureDao, learn:daoLearn, branch:daoBranch, insight:daoInsight, tick:daoTick, panelHtml:daoPanel, openPanel:openDao };
window.V7Armory = { version:'7.0.0', WEAPONS, MATERIALS, STAGES, ensure:ensureArmory, forge:armoryForge, temper:armoryTemper, tribulation:armoryTribulation, grantMaterial, tick:armoryTick, panelHtml:armoryPanel, openPanel:openArmory };
window.V7Cave = { version:'7.0.0', PLANTS, BEASTS, FACILITIES, RESIDENTS, ensure:ensureCave, open:caveOpen, plant:cavePlant, harvest:caveHarvest, recruit:caveRecruit, tame:caveTame, build:caveBuild, climateOf, growMonths, tick:caveTick, panelHtml:cavePanel, openPanel:openCave };
window.V7Alchemy = { version:'7.0.0', RECIPES, FIRES, BRANCHES, TOLERANCE_KINDS, ensure:ensureAlchemy, learn:alchemyLearn, brew:alchemyBrew, use:alchemyUse, chooseBranch:alchemyChooseBranch, tick:alchemyTick, panelHtml:alchemyPanel, openPanel:openAlchemy };
})();
