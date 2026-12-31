(function(){
'use strict';
/* 《尘缘问道》V10.0 人物生态与情感资料片
   独立人生 / 深度道侣 / 血脉家族 / 师徒兄弟 / 宿敌与跨世情缘
   对外接口：window.V10People */
const DATA = (typeof window !== 'undefined' && window.V10PeopleData) || null;
if(!DATA || !Array.isArray(DATA.NPC_DATA)){
  window.V10People = { version:'10.0.0', error:'missing-data', ensure:function(){ return null; }, tick:function(){ return 0; }, visible:function(){ return false; }, panelHtml:function(){ return ''; }, openPanel:function(){ return false; } };
  return;
}
const VERSION = '10.0.0';
const STAGES = DATA.BOND_STAGES;
const NPCS = DATA.NPC_DATA;
const NPC_BY_ID = {};
const ROMANCE_BY_ID = {};
const OTHER_NPCS = [];
NPCS.forEach(function(n){ NPC_BY_ID[n.id] = n; if(n.romance) ROMANCE_BY_ID[n.id] = n; else OTHER_NPCS.push(n); });
const EVENTS = DATA.EVENTS;
const EVENT_BY_ID = {};
const EVENTS_BY_NPC = {};
EVENTS.forEach(function(e){ EVENT_BY_ID[e.id] = e; (EVENTS_BY_NPC[e.npc] || (EVENTS_BY_NPC[e.npc] = [])).push(e); });
const CROSS = DATA.CROSS_STORIES;
const CROSS_BY_ID = {};
CROSS.forEach(function(c){ CROSS_BY_ID[c.id] = c; });
const RULES_BY_ID = {};
DATA.FAMILY_RULES.forEach(function(r){ RULES_BY_ID[r.id] = r; });
const CAP = {
  npcHistory:6, history:80, bonds:24, bondHistory:8, letters:24,
  familyMembers:24, familyHistory:30, familyAlliances:6, struggles:6,
  disciples:8, masterHistory:30, brothers:5, rivals:8, rivalHistory:6,
  eventsDone:180, actionRolls:6
};
const TALENT_RATE = { '天骄':1.8, '上佳':1.4, '中平':1.0, '凡骨':0.7 };
const VALUE_ANSWERS = {
  '剑道':'以剑证道，问鼎绝巅', '苍生':'护佑苍生，不负此心', '自由':'逍遥天地，不受拘束',
  '家族':'光耀门楣，护持亲族', '真相':'穷究真相，虽死无悔', '复仇':'雪尽旧恨，快意恩仇',
  '丹道':'丹火济世，炉中求真', '秩序':'立规守序，镇守一方', '逍遥':'纵情山水，自在无拘',
  '权谋':'执棋天下，掌控局势', '情义':'重情守义，生死不负', '求知':'格物求知，明理见性'
};
const VALUE_LIST = Object.keys(VALUE_ANSWERS);
const FOCI = ['修炼','读书','历练','丹道'];

function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function unit(seed, key){ return hash(String(seed) + '|v10people|' + String(key)) / 4294967296; }
function hInt(seed, key, n){ return hash(String(seed) + '|v10people|' + String(key)) % Math.max(1, n); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function round1(n){ return Math.round(n * 10) / 10; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]; }); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function pushCap(list, row, max){ if(!Array.isArray(list)) return list; list.push(row); if(list.length > max) list.splice(0, list.length - max); return list; }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pick(seed, key, list){ return list[hInt(seed, key, list.length) % list.length]; }
function safe(fn, fallback){ try { return fn(); } catch(_){ return fallback; } }
function log(s, x, tag, text){
  if(!x) return;
  pushCap(x.history, { at:nowMonth(s), tag:String(tag || '人物'), text:String(text || '').slice(0, 110) }, CAP.history);
}
function logNpc(s, dyn, tag, text){
  if(!dyn) return;
  pushCap(dyn.history, { at:nowMonth(s), tag:String(tag || '经历'), text:String(text || '').slice(0, 90) }, CAP.npcHistory);
}
function addInsight(s, n){
  n = Math.round(num(n, 0));
  if(!n) return 0;
  if(s.karma && typeof s.karma === 'object') s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, 0) + n));
  if(s.v34 && typeof s.v34 === 'object') s.v34.insight = clamp(Math.round(num(s.v34.insight, 0) + n), 0, 60);
  if(typeof s.insight === 'number') s.insight = Math.max(0, Math.round(s.insight + n));
  if(!s.karma && !s.v34 && typeof s.insight !== 'number') s.insight = Math.max(0, n);
  return n;
}
function addStones(s, n){
  n = Math.round(num(n, 0));
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + n));
  return n;
}
function maxHpOf(s){
  const base = num(s.maxHp, 0) || num(s.hpMax, 0) || num(s.stats && s.stats.maxHp, 0) || 100;
  return Math.max(100, Math.round(base));
}
function playerPower(s){
  return Math.round(20 + num(s.realm, 0) * 25 + num(s.layer, 1) * 3 + num(s.permaAtk, 0) * 2);
}
function isAdultPlayer(s){ return num(s && s.ageMonths, 0) >= 216; }

/* ==================== 数据访问与默认状态 ==================== */
function defaultFamily(){
  return {
    founded:0, name:'', gen:1, prestige:0, land:0, rules:['zhongnuo'], heir:'', head:'m_head',
    seq:0, tension:0, childAt:0, foundedAt:0, lastPrestige:0, headBloodline:'', headTalent:'',
    headConstitution:'', headPersonality:[], members:[], alliances:[], struggles:[], history:[]
  };
}
function defaultState(s){
  const now = nowMonth(s);
  const reinc = Math.max(0, Math.round(num(s && s.reincarnations, 0)));
  const lifeNo = reinc + 1;
  return {
    v:1, startMonth:now, lastTick:0, lifeNo:lifeNo, seq:0,
    known:{}, npcs:{}, bonds:{}, letters:[], eventsDone:{},
    family:defaultFamily(),
    master:{ disciples:[], mantle:'', history:[] },
    brothers:[], rivals:[],
    cross:{ lifeNo:lifeNo, rolledLife:0, seenReinc:reinc, stories:{} },
    history:[], flags:{}
  };
}
function npcDefaultDyn(def){
  return { alive:1, realm:def.realm, exp:0, master:'', allies:[], faction:def.faction, status:'', history:[], hp:100, known:0, danger:0, founded:'', goalDone:0 };
}
function npcDynOf(x, id){
  const def = NPC_BY_ID[id];
  if(!def) return null;
  const d = x.npcs[id];
  if(d && typeof d === 'object'){
    const base = npcDefaultDyn(def);
    return {
      alive:d.alive !== 0, realm:Math.max(0, Math.min(9, Math.round(num(d.realm, def.realm)))), exp:Math.max(0, num(d.exp, 0)),
      master:String(d.master || ''), allies:arr(d.allies).slice(0, 3), faction:String(d.faction || def.faction),
      status:String(d.status || ''), history:arr(d.history), hp:clamp(num(d.hp, 100), 0, 100), known:d.known ? 1 : 0,
      danger:d.danger ? 1 : 0, founded:String(d.founded || ''), goalDone:d.goalDone ? 1 : 0, deathAt:num(d.deathAt, 0), _stored:true
    };
  }
  return npcDefaultDyn(def);
}
function ensureNpcDyn(s, x, id){
  const def = NPC_BY_ID[id];
  if(!def) return null;
  let d = x.npcs[id];
  if(!d || typeof d !== 'object'){
    d = x.npcs[id] = npcDefaultDyn(def);
  }
  return d;
}
function npcAgeMonths(s, x, def, now){
  return Math.max(0, Math.round(num(def.age, 20) * 12 + Math.max(0, now - num(x.startMonth, now))));
}
function npcAgeYears(s, x, def, now){ return Math.floor(npcAgeMonths(s, x, def, now) / 12); }
function npcRealm(x, id){ const d = npcDynOf(x, id); return d ? d.realm : NPC_BY_ID[id].realm; }
function npcPower(x, id){
  const def = NPC_BY_ID[id];
  if(!def) return 0;
  const d = npcDynOf(x, id);
  if(!d || !d.alive) return 0;
  return round1(20 + d.realm * 25 + (DATA.TALENT_BONUS[def.talent] || 1) * 3 + d.exp * 0.4 + d.allies.length * 4 + (d.master ? 2 : 0) + (d.founded ? 4 : 0));
}
function npcLifespan(def){
  if(def.lifespan) return def.lifespan;
  return 85 + num(def.realm, 0) * 22 + (def.talent === '天骄' ? 25 : def.talent === '上佳' ? 12 : 0);
}
function bothAdults(s, x, def, now){
  if(!isAdultPlayer(s)) return false;
  if(!def || !def.romance) return false;
  return npcAgeMonths(s, x, def, now) >= 216;
}
function isKnown(x, id){ return !!(x && x.known && x.known[id]); }
function markKnown(s, x, id, now){
  const def = NPC_BY_ID[id];
  if(!def) return false;
  const first = !x.known[id];
  x.known[id] = 1;
  const d = ensureNpcDyn(s, x, id);
  if(d && !d.known) d.known = 1;
  return first;
}
function ensureV8Person(s, def){
  if(!def) return null;
  try {
    if(!window.V8Bonds || typeof V8Bonds.ensure !== 'function') return null;
    const b = V8Bonds.ensure(s);
    if(!b || !b.people || typeof b.people !== 'object') return null;
    const x = s.v10People || {};
    const now = nowMonth(s);
    const id = 'v10_' + def.id;
    let p = b.people[id];
    if(!p || typeof p !== 'object'){
      p = b.people[id] = { id:id, name:def.name, faction:(def.role || '人物') + '·' + (def.faction || '江湖'), relationScore:0, relation:0, favors:0, grudges:0, memory:[], alive:true, firstMet:now, lastSeen:now, status:'初识', echo:null };
    }
    const dyn = x.npcs ? x.npcs[def.id] : null;
    const bond = x.bonds ? x.bonds[def.id] : null;
    p.name = def.name;
    p.faction = (def.role || '人物') + '·' + (def.faction || '江湖');
    p.alive = !(dyn && dyn.alive === 0);
    p.lastSeen = now;
    p.status = bond ? (bond.broken ? '决裂' : (STAGES[bond.stage] || '相识')) : (dyn && dyn.status ? dyn.status : '初识');
    if(bond){ p.relationScore = clamp(Math.round((num(bond.compat, 0) + num(bond.trust, 0)) / 2), -100, 100); p.relation = p.relationScore; }
    const keys = Object.keys(b.people);
    if(keys.length > 160) keys.slice(0, keys.length - 160).forEach(function(k){ if(k !== id) delete b.people[k]; });
    return p;
  } catch(_){ return null; }
}
function syncBondExternal(s, def, text, tag){
  safe(function(){
    ensureV8Person(s, def);
    if(window.V8Bonds && typeof V8Bonds.remember === 'function') V8Bonds.remember(s, def.name, String(text || '').slice(0, 88), tag || '旧事');
  });
}
function hype(s, kind, tier, text){
  safe(function(){ if(window.V9Hype && typeof V9Hype.onHype === 'function') V9Hype.onHype(s, kind, tier, text); });
}
function syncDiscipleToCrew(s, d){
  if(!d) return;
  safe(function(){
    if(window.V9Crew && typeof V9Crew.onV10Disciple === 'function'){
      V9Crew.onV10Disciple(s, { id:d.id, npcId:d.npcId, name:d.name, talent:d.talent, loyalty:d.loyalty, power:d.power, stage:d.stage, alive:d.stage !== '反目' });
    }
  });
}
function syncRedToCrew(s, def, bond){
  safe(function(){
    if(window.V9Crew && typeof V9Crew.onV10Bond === 'function'){
      V9Crew.onV10Bond(s, { id:def.id, name:def.name, archetype:def.role || '道侣', favor:Math.round(num(bond && bond.affection, 70)) });
    }
  });
}

/* ==================== ensure：旧档惰性补齐 + 上限 ==================== */
function capMembers(list, headId, heirId){
  if(list.length <= CAP.familyMembers) return list;
  const keep = [];
  const seen = {};
  function take(m){ if(m && !seen[m.id]){ seen[m.id] = 1; keep.push(m); } }
  take(list.find(function(m){ return m.id === headId; }));
  take(list.find(function(m){ return m.id === heirId; }));
  const rest = list.filter(function(m){ return !seen[m.id]; }).slice(-(CAP.familyMembers - keep.length));
  rest.forEach(take);
  return keep;
}
function normBond(b){
  const out = {
    stage:clamp(Math.round(num(b.stage, 0)), 0, 8),
    compat:clamp(num(b.compat, 0), 0, 100), trust:clamp(num(b.trust, 0), 0, 100),
    affection:clamp(num(b.affection, 0), 0, 100), giftCount:Math.max(0, Math.round(num(b.giftCount, 0))),
    deed:obj(b.deed), flags:obj(b.flags), jealous:clamp(num(b.jealous, 0), 0, 100),
    broken:b.broken ? 1 : 0, brokenAt:Math.max(0, Math.round(num(b.brokenAt, 0))), preBreak:clamp(Math.round(num(b.preBreak, 0)), 0, 8),
    metAt:Math.max(0, Math.round(num(b.metAt, 0))), lastAt:Math.max(0, Math.round(num(b.lastAt, 0))),
    probeAt:Math.max(0, Math.round(num(b.probeAt, 0))), reconAt:Math.max(0, Math.round(num(b.reconAt, 0))),
    misAt:Math.max(0, Math.round(num(b.misAt, 0))), giftAt:Math.max(0, Math.round(num(b.giftAt, 0))),
    secludeAt:Math.max(0, Math.round(num(b.secludeAt, 0))), rescueAt:Math.max(0, Math.round(num(b.rescueAt, 0))),
    lifeAt:Math.max(0, Math.round(num(b.lifeAt, 0))), letterAt:Math.max(0, Math.round(num(b.letterAt, 0))),
    history:arr(b.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-CAP.bondHistory)
  };
  Object.keys(out.deed).forEach(function(k){ out.deed[k] = 1; });
  return out;
}
function normMember(m){
  return {
    id:String(m.id || ''), name:String(m.name || '族人'), gen:Math.max(1, Math.round(num(m.gen, 1))),
    role:String(m.role || '族人'), gender:String(m.gender || ''), ageMonths:Math.max(0, Math.round(num(m.ageMonths, 0))),
    alive:m.alive === 0 ? 0 : 1, father:String(m.father || ''), mother:String(m.mother || ''),
    parents:arr(m.parents).map(String).slice(0, 2), spouse:String(m.spouse || ''),
    bloodline:String(m.bloodline || '凡尘血脉'), talent:TALENT_RATE[m.talent] ? m.talent : '中平',
    constitution:String(m.constitution || '凡体'), personality:arr(m.personality).map(String).slice(0, 3),
    realm:clamp(Math.round(num(m.realm, 0)), 0, 8), power:Math.max(0, round1(num(m.power, 5))),
    potential:clamp(Math.round(num(m.potential, 5)), 1, 10), mutation:m.mutation ? 1 : 0,
    loyalty:clamp(Math.round(num(m.loyalty, 60)), 0, 100), raised:Math.max(0, Math.round(num(m.raised, 0))),
    focus:String(m.focus || ''), raiseAt:Math.max(0, Math.round(num(m.raiseAt, 0))), note:String(m.note || ''), wasHead:m.wasHead ? 1 : 0
  };
}
function normDisciple(d){
  return {
    id:String(d.id || ''), npcId:String(d.npcId || ''), name:String(d.name || '徒弟'), talent:TALENT_RATE[d.talent] ? d.talent : '中平',
    loyalty:clamp(Math.round(num(d.loyalty, 55)), 0, 100), realm:clamp(Math.round(num(d.realm, 0)), 0, 8),
    exp:Math.max(0, num(d.exp, 0)), power:Math.max(1, round1(num(d.power, 20))),
    stage:['入门','成长','出师','反目'].indexOf(d.stage) >= 0 ? d.stage : '入门',
    since:Math.max(0, Math.round(num(d.since, 0))), trainAt:Math.max(0, Math.round(num(d.trainAt, 0))),
    mantle:d.mantle ? 1 : 0, protectAt:Math.max(0, Math.round(num(d.protectAt, 0))),
    history:arr(d.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-6)
  };
}
function normBrother(b){
  return {
    id:String(b.id || ''), npcId:String(b.npcId || ''), name:String(b.name || '兄弟'), since:Math.max(0, Math.round(num(b.since, 0))),
    loyalty:clamp(Math.round(num(b.loyalty, 70)), 0, 100), oath:b.oath ? 1 : 0, alive:b.alive === 0 ? 0 : 1,
    feastAt:Math.max(0, Math.round(num(b.feastAt, 0))), trialAt:Math.max(0, Math.round(num(b.trialAt, 0)))
  };
}
function normRival(r){
  return {
    id:String(r.id || ''), npcId:String(r.npcId || ''), name:String(r.name || '宿敌'), defeats:Math.max(0, Math.round(num(r.defeats, 0))),
    grudge:clamp(num(r.grudge, 15), 0, 100), power:Math.max(1, round1(num(r.power, 30))), realm:clamp(Math.round(num(r.realm, 0)), 0, 9),
    schemes:Math.max(0, Math.round(num(r.schemes, 0))), lastSchemeAt:Math.max(0, Math.round(num(r.lastSchemeAt, 0))),
    allied:arr(r.allied).filter(function(id){ return !!NPC_BY_ID[id]; }).slice(0, 4), status:String(r.status || '记恨'),
    since:Math.max(0, Math.round(num(r.since, 0))), history:arr(r.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-CAP.rivalHistory)
  };
}
function normLetter(l){
  return {
    id:String(l.id || ''), at:Math.max(0, Math.round(num(l.at, 0))), from:String(l.from || ''), kind:String(l.kind || 'letter'),
    title:String(l.title || '来信'), text:String(l.text || ''), read:l.read ? 1 : 0, done:l.done ? 1 : 0, meta:obj(l.meta)
  };
}
function normCrossStory(st){
  return {
    status:['可遇','进行中','圆满','释然','错过'].indexOf(st.status) >= 0 ? st.status : '未显',
    appearAt:Math.max(0, Math.round(num(st.appearAt, 0))), beat:clamp(Math.round(num(st.beat, 0)), 0, 3),
    score:Math.round(num(st.score, 0)), metAt:Math.max(0, Math.round(num(st.metAt, 0))),
    doneAt:Math.max(0, Math.round(num(st.doneAt, 0))), ending:String(st.ending || ''), lastText:String(st.lastText || '')
  };
}

function syncFields(target, norm){
  if(!target || typeof target !== 'object') return norm;
  Object.keys(norm).forEach(function(k){ target[k] = norm[k]; });
  return target;
}
function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v10People || typeof s.v10People !== 'object' || Array.isArray(s.v10People)) s.v10People = defaultState(s);
  const x = s.v10People;
  if(!x.v) x.v = 1;
  x.startMonth = Math.max(1, Math.round(num(x.startMonth, nowMonth(s))));
  x.lastTick = Math.max(0, Math.round(num(x.lastTick, 0)));
  x.lifeNo = Math.max(1, Math.round(num(x.lifeNo, 1)));
  x.seq = Math.max(0, Math.round(num(x.seq, 0)));
  x.flags = obj(x.flags);

  x.known = obj(x.known);
  Object.keys(x.known).forEach(function(id){ if(!NPC_BY_ID[id]) delete x.known[id]; else x.known[id] = 1; });
  if(Object.keys(x.known).length > NPCS.length){
    Object.keys(x.known).slice(0, Object.keys(x.known).length - NPCS.length).forEach(function(id){ delete x.known[id]; });
  }

  x.npcs = obj(x.npcs);
  Object.keys(x.npcs).forEach(function(id){
    if(!NPC_BY_ID[id] || !x.npcs[id] || typeof x.npcs[id] !== 'object'){ delete x.npcs[id]; return; }
    const d = x.npcs[id];
    d.alive = d.alive === 0 ? 0 : 1;
    d.realm = clamp(Math.round(num(d.realm, NPC_BY_ID[id].realm)), 0, 9);
    d.exp = Math.max(0, round1(num(d.exp, 0)));
    d.master = NPC_BY_ID[d.master] ? String(d.master) : '';
    d.allies = arr(d.allies).filter(function(a){ return !!NPC_BY_ID[a] && a !== id; }).slice(0, 3);
    d.faction = String(d.faction || NPC_BY_ID[id].faction);
    d.status = String(d.status || '').slice(0, 40);
    d.hp = clamp(num(d.hp, 100), 0, 100);
    d.known = d.known ? 1 : 0;
    d.danger = d.danger ? 1 : 0;
    d.founded = String(d.founded || '');
    d.goalDone = d.goalDone ? 1 : 0;
    d.deathAt = Math.max(0, Math.round(num(d.deathAt, 0)));
    d.history = arr(d.history).filter(function(h){ return h && typeof h === 'object'; }).map(function(h){ return { at:Math.max(0, Math.round(num(h.at, 0))), tag:String(h.tag || '经历'), text:String(h.text || '').slice(0, 90) }; }).slice(-CAP.npcHistory);
  });

  x.bonds = obj(x.bonds);
  Object.keys(x.bonds).forEach(function(id){
    if(!ROMANCE_BY_ID[id] || !x.bonds[id] || typeof x.bonds[id] !== 'object'){ delete x.bonds[id]; return; }
    syncFields(x.bonds[id], normBond(x.bonds[id]));
  });
  const bondKeys = Object.keys(x.bonds);
  if(bondKeys.length > CAP.bonds) bondKeys.slice(0, bondKeys.length - CAP.bonds).forEach(function(id){ delete x.bonds[id]; });

  x.letters = arr(x.letters).filter(function(l){ return l && typeof l === 'object'; });
  x.letters.forEach(function(l){ syncFields(l, normLetter(l)); });
  x.letters = x.letters.slice(-CAP.letters);
  x.eventsDone = obj(x.eventsDone);
  const evKeys = Object.keys(x.eventsDone);
  if(evKeys.length > CAP.eventsDone) evKeys.slice(0, evKeys.length - CAP.eventsDone).forEach(function(k){ delete x.eventsDone[k]; });

  x.family = obj(x.family);
  const fam = x.family;
  const fd = defaultFamily();
  Object.keys(fd).forEach(function(k){ if(fam[k] === undefined || fam[k] === null) fam[k] = fd[k]; });
  fam.founded = fam.founded ? 1 : 0;
  fam.name = String(fam.name || '').slice(0, 16);
  fam.gen = Math.max(1, Math.round(num(fam.gen, 1)));
  fam.prestige = Math.max(0, round1(num(fam.prestige, 0)));
  fam.land = clamp(Math.round(num(fam.land, 0)), 0, 5);
  fam.rules = arr(fam.rules).filter(function(r){ return !!RULES_BY_ID[r]; }).slice(0, 2);
  if(!fam.rules.length) fam.rules = ['zhongnuo'];
  fam.heir = String(fam.heir || '');
  fam.head = String(fam.head || 'm_head');
  fam.seq = Math.max(0, Math.round(num(fam.seq, 0)));
  fam.tension = clamp(num(fam.tension, 0), 0, 100);
  fam.childAt = Math.max(0, Math.round(num(fam.childAt, 0)));
  fam.foundedAt = Math.max(0, Math.round(num(fam.foundedAt, 0)));
  fam.lastPrestige = round1(num(fam.lastPrestige, fam.prestige));
  fam.members = arr(fam.members).filter(function(m){ return m && typeof m === 'object' && m.id; });
  fam.members.forEach(function(m){ syncFields(m, normMember(m)); });
  fam.members = capMembers(fam.members, fam.head, fam.heir);
  fam.alliances = arr(fam.alliances).filter(function(a){ return a && typeof a === 'object'; }).slice(-CAP.familyAlliances);
  fam.struggles = arr(fam.struggles).filter(function(a){ return a && typeof a === 'object'; }).slice(-CAP.struggles);
  fam.history = arr(fam.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-CAP.familyHistory);
  fam.headPersonality = arr(fam.headPersonality).map(String).slice(0, 3);

  x.master = obj(x.master);
  x.master.disciples = arr(x.master.disciples).filter(function(d){ return d && typeof d === 'object'; });
  x.master.disciples.forEach(function(d){ syncFields(d, normDisciple(d)); });
  x.master.disciples = x.master.disciples.slice(-CAP.disciples);
  x.master.mantle = String(x.master.mantle || '');
  if(x.master.mantle && !x.master.disciples.some(function(d){ return d.id === x.master.mantle && d.stage !== '反目'; })) x.master.mantle = '';
  x.master.history = arr(x.master.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-CAP.masterHistory);

  x.brothers = arr(x.brothers).filter(function(b){ return b && typeof b === 'object'; });
  x.brothers.forEach(function(b){ syncFields(b, normBrother(b)); });
  x.brothers = x.brothers.slice(-CAP.brothers);
  x.rivals = arr(x.rivals).filter(function(r){ return r && typeof r === 'object'; });
  x.rivals.forEach(function(r){ syncFields(r, normRival(r)); });
  x.rivals = x.rivals.slice(-CAP.rivals);
  x.history = arr(x.history).filter(function(h){ return h && typeof h === 'object'; }).map(function(h){ return { at:Math.max(0, Math.round(num(h.at, 0))), tag:String(h.tag || '人物'), text:String(h.text || '').slice(0, 110) }; }).slice(-CAP.history);

  x.cross = obj(x.cross);
  x.cross.lifeNo = Math.max(1, Math.round(num(x.cross.lifeNo, 1)));
  x.cross.rolledLife = Math.max(0, Math.round(num(x.cross.rolledLife, 0)));
  x.cross.seenReinc = Math.max(0, Math.round(num(x.cross.seenReinc, Math.max(0, Math.round(num(s.reincarnations, 0))))));
  x.cross.stories = obj(x.cross.stories);
  Object.keys(x.cross.stories).forEach(function(id){
    if(!CROSS_BY_ID[id] || !x.cross.stories[id] || typeof x.cross.stories[id] !== 'object') delete x.cross.stories[id];
    else syncFields(x.cross.stories[id], normCrossStory(x.cross.stories[id]));
  });

  syncLife(s, x, nowMonth(s));
  return x;
}

/* ==================== 跨世轮回同步 ==================== */
function rollNewLife(s, x, lifeNo, now){
  lifeNo = Math.max(2, Math.round(num(lifeNo, 2)));
  const seed = seedOf(s);
  x.lifeNo = lifeNo;
  x.cross.lifeNo = lifeNo;
  x.cross.rolledLife = lifeNo;
  x.cross.stories = {};
  const picks = [];
  CROSS.forEach(function(c){
    const roll = unit(seed, 'cross:' + lifeNo + ':' + c.id);
    picks.push({ id:c.id, roll:roll });
  });
  picks.sort(function(a, b){ return a.roll - b.roll || String(a.id).localeCompare(String(b.id)); });
  const chosen = {};
  picks.slice(0, 4).forEach(function(p){ chosen[p.id] = 1; });
  CROSS.forEach(function(c){
    const p = picks.find(function(v){ return v.id === c.id; });
    const avail = !!chosen[c.id];
    x.cross.stories[c.id] = {
      status:avail ? '可遇' : '未显',
      appearAt:avail ? now + 1 + Math.floor((p ? p.roll : 0) * 5) : 0,
      beat:0, score:0, metAt:0, doneAt:0, ending:'', lastText:''
    };
  });
  log(s, x, '跨世', '第 ' + lifeNo + ' 世开启：前世故人将在新的身份里陆续出现。');
  return x.cross.stories;
}
function syncLife(s, x, now){
  const reinc = Math.max(0, Math.round(num(s.reincarnations, 0)));
  let need = 0;
  if(reinc > x.cross.seenReinc){
    need = x.cross.lifeNo + (reinc - x.cross.seenReinc);
    x.cross.seenReinc = reinc;
  }
  if(need > x.cross.lifeNo){
    rollNewLife(s, x, need, now);
    return true;
  }
  if(x.cross.rolledLife < x.cross.lifeNo){
    if(x.cross.lifeNo >= 2) rollNewLife(s, x, x.cross.lifeNo, now);
    else { x.cross.rolledLife = 1; x.cross.stories = {}; CROSS.forEach(function(c){ x.cross.stories[c.id] = normCrossStory({ status:'未显' }); }); }
    return true;
  }
  if(x.cross.rolledLife < 1){
    x.cross.rolledLife = 1;
    CROSS.forEach(function(c){ if(!x.cross.stories[c.id]) x.cross.stories[c.id] = normCrossStory({ status:'未显' }); });
  }
  return false;
}

/* ==================== 独立人生：NPC 自主修炼 / 拜师 / 结盟 / 争斗 / 叛逃 / 寻宝 / 立势 / 死亡 ==================== */
const NPC_ACTIONS = {
  '修炼':'cultivate', 'cultivate':'cultivate', '闭关':'cultivate',
  '拜师':'master', 'master':'master', '求学':'master',
  '突破':'breakthrough', 'breakthrough':'breakthrough',
  '结盟':'ally', 'ally':'ally', '结交':'ally',
  '争斗':'fight', 'fight':'fight', '决斗':'fight',
  '叛逃':'defect', 'defect':'defect', '脱离':'defect',
  '寻宝':'treasure', 'treasure':'treasure',
  '立势':'faction', '建立势力':'faction', 'faction':'faction', '开宗立派':'faction',
  '死亡':'die', '陨落':'die', 'die':'die', 'death':'die'
};
function npcName(id){ const d = NPC_BY_ID[id]; return d ? d.name : id; }
function aliveNpcIds(s, x, exclude){
  const out = [];
  NPCS.forEach(function(def){
    if(def.id === exclude) return;
    const dyn = npcDynOf(x, def.id);
    if(dyn && dyn.alive) out.push(def.id);
  });
  return out;
}
function killNpc(s, x, id, reason, now){
  const def = NPC_BY_ID[id];
  if(!def) return null;
  const d = ensureNpcDyn(s, x, id);
  if(!d.alive) return null;
  d.alive = 0;
  d.deathAt = now;
  d.status = reason === '寿尽' ? '坐化' : '陨落';
  d.danger = 0;
  const age = npcAgeYears(s, x, def, now);
  const text = '「' + def.name + '」' + (reason === '寿尽' ? '寿元耗尽，于' + def.loc + '安然坐化，享年 ' + age + ' 岁。' : '在' + def.loc + '陨落，年 ' + age + ' 岁。');
  logNpc(s, d, d.status, text);
  log(s, x, '人物', text);
  return text;
}
function npcBreakNeed(realm){ return 14 + realm * 10; }
function doNpcAction(s, x, id, rawAction, now, seed, force){
  const def = NPC_BY_ID[id];
  if(!def) return { ok:false, msg:'查无此人' };
  const action = NPC_ACTIONS[String(rawAction || '').trim()] || 'cultivate';
  let d = ensureNpcDyn(s, x, id);
  if(!d.alive) return { ok:false, msg:'斯人已逝' };
  seed = seed || seedOf(s);
  const realmName = function(r){ return DATA.REALM_NAMES[clamp(r, 0, DATA.REALM_NAMES.length - 1)]; };
  let text = '';
  let changed = 0;
  if(action === 'cultivate'){
    const gain = round1((2.2 + TALENT_RATE[def.talent] * 1.4) * (0.85 + d.realm * 0.04));
    d.exp = round1(d.exp + gain);
    const need = npcBreakNeed(d.realm);
    if(d.exp >= need && d.realm < 8){
      d.exp = 0;
      d.realm += 1;
      d.status = '突破';
      text = '闭关有成，「' + def.name + '」突破至' + realmName(d.realm) + '境。';
      logNpc(s, d, '突破', text);
      log(s, x, '突破', text);
      changed = 1;
    } else {
      d.status = '修炼中';
      if(force){ text = '「' + def.name + '」静心吐纳，修为渐深。'; logNpc(s, d, '修炼', text); changed = 1; }
    }
  } else if(action === 'breakthrough'){
    if(d.realm >= 8){ d.exp = round1(d.exp + 6); text = '「' + def.name + '」已至渡劫巅峰，仍在打磨圆满之境。'; logNpc(s, d, '闭关', text); changed = 1; }
    else {
      d.realm += 1; d.exp = 0; d.status = '突破';
      text = '「' + def.name + '」冲关成功，踏入' + realmName(d.realm) + '境！';
      logNpc(s, d, '突破', text); log(s, x, '突破', text); changed = 1;
    }
  } else if(action === 'master'){
    const candidates = aliveNpcIds(s, x, id).filter(function(other){
      const od = npcDynOf(x, other);
      return od.realm > d.realm && !od.master;
    }).sort(function(a, b){ return npcDynOf(x, b).realm - npcDynOf(x, a).realm || String(a).localeCompare(String(b)); });
    if(candidates.length && (!d.master || force)){
      const pickId = force ? candidates[0] : candidates[hInt(seed, 'masterpick:' + id + ':' + now, candidates.length)];
      d.master = pickId;
      const td = ensureNpcDyn(s, x, pickId);
      td.status = '收徒';
      text = '「' + def.name + '」拜入' + npcName(pickId) + '门下，执弟子礼。';
      logNpc(s, d, '拜师', text);
      logNpc(s, td, '收徒', '「' + npcName(pickId) + '」收下' + def.name + '为徒。');
      log(s, x, '拜师', text);
      changed = 1;
    } else if(candidates.length && d.master){
      text = '「' + def.name + '」已在' + npcName(d.master) + '门下修行。';
    } else {
      const gain = round1(3 + TALENT_RATE[def.talent]);
      d.exp = round1(d.exp + gain);
      text = '「' + def.name + '」遍访名师未遇，只得独自苦修。';
      logNpc(s, d, '修炼', text);
      changed = 1;
    }
  } else if(action === 'ally'){
    const candidates = aliveNpcIds(s, x, id).filter(function(other){
      const od = npcDynOf(x, other);
      if(od.allies.indexOf(id) >= 0 || d.allies.indexOf(other) >= 0) return false;
      if(od.allies.length >= 3 || d.allies.length >= 3) return false;
      const odef = NPC_BY_ID[other];
      return odef.stance === def.stance || odef.faction === def.faction || odef.values.some(function(v){ return def.values.indexOf(v) >= 0; });
    }).sort();
    if(candidates.length){
      const pickId = force ? candidates[0] : candidates[hInt(seed, 'allypick:' + id + ':' + now, candidates.length)];
      if(d.allies.indexOf(pickId) < 0) d.allies.push(pickId);
      const ad = ensureNpcDyn(s, x, pickId);
      if(ad.allies.indexOf(id) < 0 && ad.allies.length < 3) ad.allies.push(id);
      text = '「' + def.name + '」与「' + npcName(pickId) + '」结为盟友，互通声气。';
      logNpc(s, d, '结盟', text);
      logNpc(s, ad, '结盟', '「' + npcName(pickId) + '」与「' + def.name + '」结为盟友。');
      log(s, x, '结盟', text);
      changed = 1;
    } else {
      d.exp = round1(d.exp + 2);
      text = '「' + def.name + '」想寻人结盟，却未找到合适的对象。';
      if(force) logNpc(s, d, '结盟', text);
      changed = force ? 1 : 0;
    }
  } else if(action === 'fight'){
    const candidates = aliveNpcIds(s, x, id).sort(function(a, b){ return String(a).localeCompare(String(b)); });
    if(candidates.length){
      let target = candidates[hInt(seed, 'fightpick:' + id + ':' + now, candidates.length)];
      if(force) target = candidates.find(function(o){ return NPC_BY_ID[o].stance !== def.stance; }) || candidates[0];
      const td = ensureNpcDyn(s, x, target);
      const pA = npcPower(x, id) + unit(seed, 'fighta:' + id + ':' + now) * 12;
      const pB = npcPower(x, target) + unit(seed, 'fightb:' + id + ':' + now) * 12;
      const win = pA >= pB;
      const loserId = win ? target : id;
      const winnerId = win ? id : target;
      const ld = ensureNpcDyn(s, x, loserId);
      ld.hp = Math.max(0, Math.round(ld.hp - 35));
      ld.status = '负伤';
      const wd = ensureNpcDyn(s, x, winnerId);
      wd.exp = round1(wd.exp + 3);
      wd.status = '得胜';
      text = '「' + npcName(id) + '」与「' + npcName(target) + '」因旧怨动手，「' + npcName(winnerId) + '」占了上风。';
      logNpc(s, wd, '争斗', text);
      logNpc(s, ld, '争斗', '「' + npcName(loserId) + '」与「' + npcName(winnerId) + '」争斗落败，负伤退走。');
      log(s, x, '争斗', text);
      if(ld.hp <= 0 || (ld.hp <= 10 && unit(seed, 'fightdie:' + loserId + ':' + now) < 0.15)){
        const deathText = killNpc(s, x, loserId, '争斗', now);
        if(deathText) text += deathText;
      }
      changed = 1;
    } else {
      d.exp = round1(d.exp + 2);
      if(force) logNpc(s, d, '争斗', '「' + def.name + '」寻不到对手，只得独自磨砺。');
      changed = force ? 1 : 0;
    }
  } else if(action === 'defect'){
    const factions = ['散修','太一剑宗','丹霞丹鼎阁','幽冥魔宫','万妖古林','大胤王朝','修罗魔土','西域小雷音'];
    const cur = String(d.faction || def.faction);
    const opts = factions.filter(function(f){ return f !== cur; });
    if(d.master || d.faction !== def.faction || force){
      const oldMaster = d.master;
      d.master = '';
      const nf = opts[hInt(seed, 'defect:' + id + ':' + now, opts.length)] || '散修';
      d.faction = nf;
      d.status = '叛逃';
      text = '「' + def.name + '」' + (oldMaster ? '叛出' + npcName(oldMaster) + '门下，' : '脱离' + cur + '，') + '转投' + nf + '。';
      logNpc(s, d, '叛逃', text);
      log(s, x, '叛逃', text);
      changed = 1;
    } else {
      d.exp = round1(d.exp + 2);
      if(force){ d.faction = '散修'; d.status = '叛逃'; text = '「' + def.name + '」脱离' + cur + '，从此逍遥自在。'; logNpc(s, d, '叛逃', text); log(s, x, '叛逃', text); changed = 1; }
    }
  } else if(action === 'treasure'){
    const gain = 5 + hInt(seed, 'treas:' + id + ':' + now, 9);
    d.exp = round1(d.exp + gain);
    d.status = '寻宝';
    const names = ['一枚上古灵果','一柄残破古剑','半卷失传丹方','一块天外陨铁','一株千年灵药'];
    const item = names[hInt(seed, 'treasname:' + id + ':' + now, names.length)];
    text = '「' + def.name + '」在' + def.loc + '寻得' + item + '，修为大进。';
    logNpc(s, d, '寻宝', text);
    log(s, x, '寻宝', text);
    changed = 1;
  } else if(action === 'faction'){
    if(!d.founded || force){
      if(d.realm < 2 && !force){
        d.exp = round1(d.exp + 2);
        changed = 0;
      } else {
        const fname = def.name + '一脉';
        d.founded = fname;
        d.faction = fname;
        d.status = '开宗立派';
        text = '「' + def.name + '」在' + def.loc + '开宗立派，立下「' + fname + '」。';
        logNpc(s, d, '立势', text);
        log(s, x, '立势', text);
        changed = 1;
      }
    } else {
      d.exp = round1(d.exp + 2);
      if(force) changed = 1;
    }
  } else if(action === 'die'){
    text = killNpc(s, x, id, force ? '陨落' : '争斗', now) || '';
    changed = text ? 1 : 0;
  }
  return { ok:true, action:action, text:text, changed:changed };
}
function simulateNpcMonth(s, x, now, seed){
  let changed = 0;
  const ageKill = [];
  NPCS.forEach(function(def){
    const id = def.id;
    const cur = npcDynOf(x, id);
    if(!cur || !cur.alive) return;
    const ageY = npcAgeYears(s, x, def, now);
    const life = npcLifespan(def);
    if(ageY >= life){
      ageKill.push(id);
      return;
    }
    const d = ensureNpcDyn(s, x, id);
    if(d.hp < 100) d.hp = Math.min(100, round1(d.hp + 4));
    const gain = round1((1.1 + TALENT_RATE[def.talent] * 0.8) * (0.8 + d.realm * 0.05));
    d.exp = round1(num(d.exp, 0) + gain);
    const need = npcBreakNeed(d.realm);
    if(d.exp >= need && d.realm < 8){
      d.exp = 0;
      d.realm += 1;
      d.status = '突破';
      const text = '「' + def.name + '」自行闭关有成，突破至' + DATA.REALM_NAMES[d.realm] + '境。';
      logNpc(s, d, '突破', text);
      log(s, x, '突破', text);
      changed++;
    }
    if(ageY > life * 0.8 && unit(seed, 'death:' + id + ':' + now) < 0.012){
      ageKill.push(id);
    }
  });
  ageKill.forEach(function(id){
    const text = killNpc(s, x, id, '寿尽', now);
    if(text) changed++;
  });
  const order = NPCS.map(function(def){ return def.id; }).sort(function(a, b){
    return unit(seed, 'ord:' + now + ':' + a) - unit(seed, 'ord:' + now + ':' + b) || String(a).localeCompare(String(b));
  }).slice(0, CAP.actionRolls);
  order.forEach(function(id){
    const d = npcDynOf(x, id);
    if(!d || !d.alive) return;
    const roll = unit(seed, 'act:' + id + ':' + now);
    if(roll > 0.42) return;
    let action = 'cultivate';
    if(roll < 0.07) action = 'treasure';
    else if(roll < 0.12) action = 'master';
    else if(roll < 0.17) action = 'ally';
    else if(roll < 0.24) action = 'fight';
    else if(roll < 0.28) action = 'defect';
    else if(roll < 0.33) action = 'faction';
    else action = 'cultivate';
    const r = doNpcAction(s, x, id, action, now, seed, false);
    if(r && r.changed) changed++;
  });
  return changed;
}
function forceAction(s, id, action){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  if(!NPC_BY_ID[id]) return { ok:false, msg:'查无此人' };
  const r = doNpcAction(s, x, id, action, nowMonth(s), seedOf(s), true);
  return r;
}

/* ==================== 人物志、邂逅与生平 ==================== */
function meetNpc(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[id];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, id);
  if(!dyn.alive) return { ok:false, msg:'「' + def.name + '」已经不在人世' };
  const first = markKnown(s, x, id, now);
  let text;
  if(first){
    ensureV8Person(s, def);
    text = '你在' + def.loc + '结识了「' + def.name + '」——' + def.role + '，' + def.bio.slice(0, 34) + '…';
    log(s, x, '结识', '结识「' + def.name + '」（' + def.role + '）。');
    logNpc(s, ensureNpcDyn(s, x, id), '结识', '与你在' + def.loc + '结识。');
  } else {
    text = '「' + def.name + '」朝你点头：「又见面了。」';
  }
  return { ok:true, first:first, npc:profileOf(s, x, def, now), text:text };
}
function meetRandom(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const seed = seedOf(s);
  const unknown = NPCS.filter(function(def){ return !x.known[def.id] && npcDynOf(x, def.id).alive; });
  let target = null;
  if(unknown.length){
    target = unknown[hInt(seed, 'meet:' + now + ':' + Object.keys(x.known).length, unknown.length)];
  } else {
    const alive = NPCS.filter(function(def){ return npcDynOf(x, def.id).alive; });
    if(!alive.length) return { ok:false, msg:'红尘寂寂，故人已尽' };
    target = alive[hInt(seed, 'meet2:' + now, alive.length)];
  }
  return meetNpc(s, target.id);
}
function profileOf(s, x, def, now){
  const dyn = npcDynOf(x, def.id);
  const known = isKnown(x, def.id);
  const ageM = npcAgeMonths(s, x, def, now);
  const alive = dyn ? dyn.alive : true;
  const out = {
    id:def.id, name:def.name, gender:def.gender, age:Math.floor(ageM / 12), ageMonths:ageM,
    stance:def.stance, faction:dyn ? dyn.faction : def.faction, role:def.role, loc:def.loc,
    realm:dyn ? dyn.realm : def.realm, realmName:DATA.REALM_NAMES[clamp(dyn ? dyn.realm : def.realm, 0, DATA.REALM_NAMES.length - 1)],
    talent:def.talent, constitution:def.constitution, bloodline:def.bloodline, personality:def.personality.slice(),
    values:def.values.slice(), goal:def.goal, secret:known ? def.secret : '尚未深交，秘密仍藏在心里。',
    bio:def.bio, lifespan:npcLifespan(def), alive:alive, status:dyn ? dyn.status : '', power:npcPower(x, def.id),
    known:known, romanceable:!!def.romance, master:dyn ? dyn.master : '', allies:dyn ? dyn.allies.slice() : [],
    founded:dyn ? dyn.founded : '', adult:ageM >= 216, danger:!!(dyn && dyn.danger)
  };
  return out;
}
function biography(s, id){
  s = stateNow(s);
  if(!s || !NPC_BY_ID[id]) return null;
  const x = ensure(s);
  const def = NPC_BY_ID[id];
  const now = nowMonth(s);
  const dyn = npcDynOf(x, id);
  const p = profileOf(s, x, def, now);
  const timeline = arr(dyn && dyn.history).slice().reverse().map(function(h){ return { at:h.at, tag:h.tag, text:h.text }; });
  return {
    npc:p,
    title:def.name + ' · ' + def.role,
    background:def.bio, goal:def.goal, secret:isKnown(x, id) ? def.secret : '尚未深交',
    masterName:dyn && dyn.master ? npcName(dyn.master) : '',
    alliesNames:arr(dyn && dyn.allies).map(npcName),
    timeline:timeline,
    important:timeline.slice(0, 5)
  };
}
function roster(s, opts){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  const rows = NPCS.map(function(def){ return profileOf(s, x, def, now); });
  const showAll = opts && opts.all;
  rows.sort(function(a, b){
    if(a.known !== b.known) return a.known ? -1 : 1;
    if(a.alive !== b.alive) return a.alive ? -1 : 1;
    return String(a.id).localeCompare(String(b.id));
  });
  if(showAll) return rows;
  return rows;
}

/* ==================== 专属人物事件（>=80） ==================== */
function bondOf(s, x, id){
  if(!x || !ROMANCE_BY_ID[id]) return null;
  return x.bonds[id] || null;
}
function eventAvailable(s, x, ev, now){
  if(!ev || x.eventsDone[ev.id]) return false;
  const def = NPC_BY_ID[ev.npc];
  if(!def) return false;
  const dyn = npcDynOf(x, ev.npc);
  if(!dyn || !dyn.alive) return false;
  if(ev.kind === 'bond'){
    const b = bondOf(s, x, ev.npc);
    if(!b || b.broken) return false;
    if(b.stage < num(ev.minStage, 2)) return false;
    return bothAdults(s, x, def, now);
  }
  if(def.romance){
    const b = bondOf(s, x, ev.npc);
    if(!b) return false;
    if(b.broken) return false;
    return b.stage >= num(ev.minStage, 0);
  }
  return isKnown(x, ev.npc);
}
function eventsFor(s, npcId){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  let list = npcId ? (EVENTS_BY_NPC[npcId] || []) : EVENTS;
  return list.map(function(ev){
    return {
      id:ev.id, npc:ev.npc, npcName:npcName(ev.npc), kind:ev.kind, minStage:ev.minStage || 0,
      title:ev.title, text:ev.text, choices:ev.choices.map(function(c){ return { t:c.t }; }),
      done:!!x.eventsDone[ev.id], available:eventAvailable(s, x, ev, now)
    };
  });
}
function applyFx(s, x, def, bond, fx, now){
  if(!fx) return {};
  const done = {};
  if(bond){
    if(fx.compat){ bond.compat = clamp(round1(bond.compat + fx.compat), 0, 100); done.compat = fx.compat; }
    if(fx.trust){ bond.trust = clamp(round1(bond.trust + fx.trust), 0, 100); done.trust = fx.trust; }
    if(fx.affection){ bond.affection = clamp(round1(bond.affection + fx.affection), 0, 100); done.affection = fx.affection; }
    if(fx.deed){ bond.deed[fx.deed] = 1; done.deed = fx.deed; }
  }
  if(fx.stones){ addStones(s, fx.stones); done.stones = fx.stones; }
  if(fx.insight){ addInsight(s, fx.insight); done.insight = fx.insight; }
  if(fx.hp){
    const maxHp = maxHpOf(s);
    s.hp = fx.hp > 0 ? Math.min(maxHp, Math.round(num(s.hp, 0) + fx.hp)) : Math.max(1, Math.round(num(s.hp, 100) + fx.hp));
    done.hp = fx.hp;
  }
  if(fx.prestige){ addFamilyPrestige(s, x, fx.prestige); done.prestige = fx.prestige; }
  if(fx.flag){ x.flags[fx.flag] = now; done.flag = fx.flag; }
  return done;
}
function resolveEvent(s, eventId, choiceIdx){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const ev = EVENT_BY_ID[eventId];
  if(!ev) return { ok:false, msg:'没有这段故事' };
  const x = ensure(s);
  const now = nowMonth(s);
  if(x.eventsDone[eventId]) return { ok:false, msg:'这段故事已经落幕' };
  if(!eventAvailable(s, x, ev, now)){
    const def = NPC_BY_ID[ev.npc];
    if(ev.kind === 'bond') return { ok:false, msg:'情缘未到，需先达到「' + STAGES[clamp(num(ev.minStage, 2), 0, 8)] + '」' };
    if(def && def.romance) return { ok:false, msg:'需先与「' + def.name + '」初遇并走到' + STAGES[clamp(num(ev.minStage, 0), 0, 8)] + '之后' };
    return { ok:false, msg:'需先结识此人' };
  }
  const choice = ev.choices[clamp(Math.round(num(choiceIdx, 0)), 0, ev.choices.length - 1)];
  const idx = clamp(Math.round(num(choiceIdx, 0)), 0, ev.choices.length - 1);
  const def = NPC_BY_ID[ev.npc];
  const bond = ROMANCE_BY_ID[ev.npc] ? bondOf(s, x, ev.npc) : null;
  const applied = applyFx(s, x, def, bond, choice.fx, now);
  x.eventsDone[ev.id] = now;
  logNpc(s, ensureNpcDyn(s, x, ev.npc), '事件', '「' + ev.title + '」：' + choice.t);
  log(s, x, '人物事件', '「' + ev.title + '」：' + choice.t);
  if(bond){
    pushCap(bond.history, { at:now, tag:ev.title, text:choice.r.slice(0, 80) }, CAP.bondHistory);
    bond.lastAt = now;
    syncBondExternal(s, def, '「' + ev.title + '」：' + choice.t, '旧事');
  }
  return { ok:true, eventId:ev.id, choice:idx, text:choice.r, applied:applied, title:ev.title };
}
function addFamilyPrestige(s, x, n){
  if(!x || !x.family || !x.family.founded) return 0;
  x.family.prestige = Math.max(0, round1(x.family.prestige + num(n, 0)));
  return num(n, 0);
}

/* ==================== 深度道侣：九阶段、价值观试探、主动来信、吃醋、决裂与重逢 ==================== */
function bondCtx(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { err:'命途尚未落笔' };
  const def = ROMANCE_BY_ID[id];
  if(!def) return { err:'此人不可结缘' };
  const x = ensure(s);
  const b = x.bonds[id];
  const now = nowMonth(s);
  return { s:s, x:x, def:def, b:b, now:now };
}
function bondGuard(c){
  if(c.err) return { ok:false, msg:c.err };
  if(!c.b) return { ok:false, msg:'尚未初遇' };
  const dyn = npcDynOf(c.x, c.def.id);
  if(!dyn || !dyn.alive) return { ok:false, msg:'「' + c.def.name + '」已经不在人世' };
  if(!bothAdults(c.s, c.x, c.def, c.now)) return { ok:false, msg:'双方成年后方可开启情缘' };
  return null;
}
function bondAlive(x, id){ const d = x && x.npcs ? x.npcs[id] : null; return !d || d.alive !== 0; }
function pushBondLog(s, x, def, b, tag, text){
  const now = nowMonth(s);
  b.lastAt = now;
  pushCap(b.history, { at:now, tag:tag, text:String(text || '').slice(0, 84) }, CAP.bondHistory);
  log(s, x, '情缘', '「' + def.name + '」' + String(text || '').slice(0, 70));
}
function storyLine(def, idx){
  const row = def.romance.story[clamp(idx, 0, def.romance.story.length - 1)] || ['',''];
  return '【' + row[0] + '】' + row[1];
}
function publicBond(def, b, x, s){
  const now = s ? nowMonth(s) : 0;
  const dyn = x ? npcDynOf(x, def.id) : null;
  return {
    id:def.id, name:def.name, role:def.role, faction:def.faction, loc:def.loc, gender:def.gender,
    stage:b.stage, stageName:STAGES[b.stage] || STAGES[0], compat:round1(b.compat), trust:round1(b.trust),
    affection:round1(b.affection), jealous:round1(b.jealous), broken:!!b.broken, brokenAt:b.brokenAt,
    giftCount:b.giftCount, deed:Object.keys(b.deed), criteria:def.romance.criteria, deedName:def.romance.deedName,
    values:def.values.slice(), dislikes:def.romance.dislikes.slice(), likesGift:!!def.romance.likesGift,
    storyTitle:def.romance.story[clamp(b.stage, 0, 8)][0], storyText:def.romance.story[clamp(b.stage, 0, 8)][1],
    ageYears:dyn ? Math.floor(dyn.ageMonths / 12) : def.age, alive:dyn ? dyn.alive : true,
    danger:!!(dyn && dyn.danger), letterAt:b.letterAt, misAt:b.misAt,
    probe:def.romance.probe, reconcile:def.romance.reconcile,
    canReunion:b.broken && now >= b.brokenAt + 2
  };
}
function bondList(s){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  const out = [];
  DATA.ROMANCEABLES.forEach(function(def){
    const b = x.bonds[def.id];
    if(!b) return;
    const dyn = npcDynOf(x, def.id);
    const row = publicBond(def, b, x, s);
    row.ageYears = Math.floor(npcAgeMonths(s, x, def, now) / 12);
    row.alive = dyn.alive;
    out.push(row);
  });
  return out;
}
function meetBond(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = ROMANCE_BY_ID[id];
  if(!def) return { ok:false, msg:'此人不可结缘' };
  const x = ensure(s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, id);
  if(!dyn || !dyn.alive) return { ok:false, msg:'「' + def.name + '」已经不在人世' };
  if(!bothAdults(s, x, def, now)) return { ok:false, msg:'双方成年后方可开启情缘' };
  if(x.bonds[id]) return { ok:true, already:true, text:'你与「' + def.name + '」早已相识。', bond:publicBond(def, x.bonds[id], x, s) };
  if(Object.keys(x.bonds).length >= CAP.bonds) return { ok:false, msg:'情缘席位已满' };
  const seed = seedOf(s);
  x.bonds[id] = normBond({
    metAt:now, lastAt:now, letterAt:now + 3 + hInt(seed, 'lnext:' + id + ':' + now, 4),
    history:[{ at:now, tag:STAGES[0], text:def.romance.story[0][1].slice(0, 80) }]
  });
  markKnown(s, x, id, now);
  logNpc(s, ensureNpcDyn(s, x, id), '初遇', '与你在' + def.loc + '初遇。');
  log(s, x, '初遇', '与「' + def.name + '」在' + def.loc + '初遇。');
  syncBondExternal(s, def, '你与「' + def.name + '」在' + def.loc + '初遇。', '相识');
  return { ok:true, text:storyLine(def, 0), bond:publicBond(def, x.bonds[id], x, s) };
}
function bondProbe(s, id, optionIdx){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage >= 1) return { ok:false, msg:'你们已经过了试探这一关' };
  if(b.probeAt > now) return { ok:false, msg:'上回的话还没说完，下月再试' };
  const opts = def.romance.probe.options;
  const idx = clamp(Math.round(num(optionIdx, 0)), 0, opts.length - 1);
  const opt = opts[idx];
  if(opt[1] === 1){
    b.compat = clamp(b.compat + 18, 0, 100);
    b.trust = clamp(b.trust + 10, 0, 100);
    b.stage = 1;
    pushBondLog(s, x, def, b, STAGES[1], def.romance.probe.q + ' ' + opt[2]);
    syncBondExternal(s, def, '「' + def.name + '」对你说：「' + opt[2] + '」', '交心');
    return { ok:true, accepted:true, text:opt[2] + ' ' + storyLine(def, 1), stage:b.stage, compat:b.compat, trust:b.trust };
  }
  b.compat = clamp(b.compat + 2, 0, 100);
  b.probeAt = now + 1;
  pushBondLog(s, x, def, b, STAGES[0], '试探未中：' + opt[2]);
  return { ok:true, accepted:false, text:opt[2], stage:b.stage, compat:b.compat, trust:b.trust };
}
function bondJourney(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage !== 1) return { ok:false, msg:b.stage < 1 ? '先通过试探，才能同行' : '你们已经同行过了' };
  if(b.compat < 25) return { ok:false, msg:'彼此还不够了解（契合 ' + Math.round(b.compat) + '/25）' };
  if(b.trust < 15) return { ok:false, msg:'信任还浅（信任 ' + Math.round(b.trust) + '/15）' };
  if(num(c.s.stones, 0) < 20) return { ok:false, msg:'同行需备盘缠 20 灵石' };
  addStones(c.s, -20);
  b.compat = clamp(b.compat + 12, 0, 100);
  b.trust = clamp(b.trust + 12, 0, 100);
  b.stage = 2;
  pushBondLog(s, x, def, b, STAGES[2], '与' + def.name + '同行' + def.loc + '，彼此多了几分默契。');
  syncBondExternal(s, def, '你与「' + def.name + '」同行' + def.loc + '，一路并肩。', '同行');
  return { ok:true, text:storyLine(def, 2), stage:b.stage, compat:b.compat, trust:b.trust, costs:['灵石 -20'] };
}
function bondTrust(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage !== 2) return { ok:false, msg:b.stage < 2 ? '先同行一段，再谈信任' : '你们已经交托过信任' };
  if(b.compat < 40) return { ok:false, msg:'契合不足（' + Math.round(b.compat) + '/40）' };
  if(b.trust < 30) return { ok:false, msg:'信任不足（' + Math.round(b.trust) + '/30）' };
  if(!b.deed[def.romance.deed]) return { ok:false, msg:'还缺一桩能证明心意的事：' + def.romance.deedName };
  b.compat = clamp(b.compat + 10, 0, 100);
  b.trust = clamp(b.trust + 15, 0, 100);
  b.stage = 3;
  b.misAt = c.now + 1;
  b.flags.mis = 0;
  pushBondLog(s, x, def, b, STAGES[3], def.name + '把藏在心底的秘密告诉了你。');
  syncBondExternal(s, def, '「' + def.name + '」将心事托付给你。', '信任');
  return { ok:true, text:storyLine(def, 3), stage:b.stage, compat:b.compat, trust:b.trust };
}
function triggerMisunderstanding(s, x, def, b, now){
  if(b.stage !== 3 || b.broken) return false;
  if(!b.misAt || now < b.misAt || b.flags.mis) return false;
  b.stage = 4;
  b.flags.mis = 1;
  b.trust = clamp(b.trust - 5, 0, 100);
  b.lastAt = now;
  pushCap(b.history, { at:now, tag:STAGES[4], text:def.romance.story[4][1].slice(0, 84) }, CAP.bondHistory);
  log(s, x, '误解', '「' + def.name + '」与你起了误会：' + def.romance.story[4][0]);
  logNpc(s, ensureNpcDyn(s, x, def.id), '误会', '与你之间生出一场误会。');
  if(bothAdults(s, x, def, now)) generateLetter(s, x, def, b, now, 'misunderstand');
  return true;
}
function bondReconcile(s, id, optionIdx){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage !== 4) return { ok:false, msg:b.stage < 4 ? '你们之间还没有心结' : '这段误会已经解开了' };
  if(b.reconAt > now) return { ok:false, msg:'彼此都在气头上，下月再谈' };
  const opts = def.romance.reconcile.options;
  const idx = clamp(Math.round(num(optionIdx, 0)), 0, opts.length - 1);
  const opt = opts[idx];
  if(opt[1] === 1){
    b.compat = clamp(b.compat + 8, 0, 100);
    b.trust = clamp(b.trust + 15, 0, 100);
    b.stage = 5;
    b.flags.reconciled = 1;
    pushBondLog(s, x, def, b, STAGES[5], '误会说开：' + opt[2]);
    syncBondExternal(s, def, '你与「' + def.name + '」解开误会，重归于好。', '情');
    return { ok:true, accepted:true, text:opt[2] + ' ' + storyLine(def, 5), stage:b.stage, compat:b.compat, trust:b.trust };
  }
  b.trust = clamp(b.trust - 4, 0, 100);
  b.reconAt = now + 1;
  pushBondLog(s, x, def, b, STAGES[4], '和解未成：' + opt[2]);
  return { ok:true, accepted:false, text:opt[2], stage:b.stage, compat:b.compat, trust:b.trust };
}
function bondConfess(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage >= 6) return { ok:false, msg:'你们已经表明过心意了' };
  if(b.stage < 5) return { ok:false, msg:'还不到告白的时候，需先走到「和解」' };
  const need = def.romance.criteria;
  if(b.compat < need.compat) return { ok:false, msg:'契合不足（' + Math.round(b.compat) + '/' + need.compat + '），' + def.name + '还在观察你' };
  if(b.trust < need.trust) return { ok:false, msg:'信任不足（' + Math.round(b.trust) + '/' + need.trust + '）' };
  if(!b.deed[def.romance.deed]) return { ok:false, msg:'还缺一桩能证明心意的事：' + def.romance.deedName };
  b.stage = 6;
  b.affection = clamp(b.affection + 15, 0, 100);
  b.flags.confessed = 1;
  pushBondLog(s, x, def, b, STAGES[6], '你向' + def.name + '表明心意。');
  logNpc(s, ensureNpcDyn(s, x, def.id), '告白', '你向' + def.name + '表明心意。');
  syncBondExternal(s, def, '你向「' + def.name + '」表明心意：「此生愿与你同行。」', '情');
  hype(s, '红颜', '中', '告白成功');
  return { ok:true, text:storyLine(def, 6), stage:b.stage, compat:b.compat, trust:b.trust };
}
function bondForm(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage < 6) return { ok:false, msg:'先告白成功，再谈结缘' };
  if(b.stage >= 7) return { ok:false, msg:'你们已经结为道侣' };
  if(num(c.s.stones, 0) < 300) return { ok:false, msg:'结缘大典需 300 灵石' };
  addStones(c.s, -300);
  b.compat = clamp(b.compat + 5, 0, 100);
  b.trust = clamp(b.trust + 8, 0, 100);
  b.affection = clamp(b.affection + 10, 0, 100);
  b.stage = 7;
  b.flags.bonded = 1;
  pushBondLog(s, x, def, b, STAGES[7], '你与' + def.name + '结为道侣。');
  logNpc(s, ensureNpcDyn(s, x, def.id), '结缘', '你与' + def.name + '结为道侣。');
  syncRedToCrew(s, def, b);
  syncBondExternal(s, def, '你与「' + def.name + '」结为道侣，诸天传为美谈。', '道侣');
  hype(s, '红颜', '大', '道侣结成');
  return { ok:true, text:storyLine(def, 7), stage:b.stage, compat:b.compat, trust:b.trust, costs:['灵石 -300'] };
}
function bondLifeDeath(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage >= 8) return { ok:false, msg:'你们已是生死相随的道侣' };
  if(b.stage < 7) return { ok:false, msg:'先结为道侣，才能共历生死' };
  if(b.compat < 65) return { ok:false, msg:'默契还差些火候（契合 ' + Math.round(b.compat) + '/65）' };
  if(b.trust < 65) return { ok:false, msg:'信任还差些火候（信任 ' + Math.round(b.trust) + '/65）' };
  const hp = num(s.hp, 100);
  s.hp = Math.max(1, Math.round(hp - 15));
  b.compat = clamp(b.compat + 5, 0, 100);
  b.trust = clamp(b.trust + 5, 0, 100);
  b.stage = 8;
  b.flags.lifeDeath = 1;
  b.lifeAt = c.now;
  pushBondLog(s, x, def, b, STAGES[8], '你与' + def.name + '共历生死，许下生死相随之约。');
  logNpc(s, ensureNpcDyn(s, x, def.id), '生死', '你与' + def.name + '共历生死。');
  syncBondExternal(s, def, '你与「' + def.name + '」共历生死，许下生死相随之约。', '生死');
  hype(s, '红颜', '大', '生死相随');
  return { ok:true, text:storyLine(def, 8), stage:b.stage, compat:b.compat, trust:b.trust, costs:['气血 -15'] };
}
function bondGift(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，礼物也换不回什么' };
  if(b.giftAt > now) return { ok:false, msg:'这个月已经送过礼了' };
  if(num(c.s.stones, 0) < 30) return { ok:false, msg:'灵石不够（需 30）' };
  addStones(c.s, -30);
  b.giftAt = now;
  b.giftCount += 1;
  b.affection = clamp(b.affection + (def.romance.likesGift ? 5 : 3), 0, 100);
  let text = '「' + def.name + '」收下你的礼，神色柔和了几分。';
  if(b.giftCount > 2){
    b.compat = clamp(b.compat - 2, 0, 100);
    text = '「' + def.name + '」看着堆成小山的礼物，轻轻叹了口气：「心意不是用灵石堆出来的。」';
  }
  pushBondLog(s, x, def, b, '赠礼', text);
  return { ok:true, text:text, stage:b.stage, affection:b.affection, compat:b.compat, trust:b.trust, giftCount:b.giftCount, costs:['灵石 -30'] };
}
function bondSeclude(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(b.stage < 2) return { ok:false, msg:'交情尚浅，还不宜共同闭关' };
  if(b.secludeAt > now) return { ok:false, msg:'上次闭关的余韵未散，第 ' + b.secludeAt + ' 月后可再约' };
  b.secludeAt = now + 6;
  b.compat = clamp(b.compat + 6, 0, 100);
  b.trust = clamp(b.trust + 6, 0, 100);
  b.affection = clamp(b.affection + 3, 0, 100);
  addInsight(s, 2);
  const text = '你与「' + def.name + '」在' + def.loc + '共同闭关一月，彼此道心相映，悟性 +2。';
  pushBondLog(s, x, def, b, '共修', text);
  log(s, x, '共修', text);
  syncBondExternal(s, def, '你与「' + def.name + '」共同闭关，道心相映。', '交心');
  return { ok:true, text:text, stage:b.stage, compat:b.compat, trust:b.trust, gains:['悟性 +2'] };
}
function bondRescue(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  const dyn = ensureNpcDyn(s, x, def.id);
  const hp = num(s.hp, 100);
  if(hp <= 35 && b.stage >= 2){
    const gain = Math.min(maxHpOf(s), Math.round(hp + 25)) - hp;
    s.hp = Math.round(hp + gain);
    b.trust = clamp(b.trust + 10, 0, 100);
    b.compat = clamp(b.compat + 6, 0, 100);
    b.flags.savedBy = 1;
    b.rescueAt = now;
    const text = '你身陷险境，「' + def.name + '」及时赶到，替你挡下杀招，气血 +' + gain + '。';
    pushBondLog(s, x, def, b, '危难救援', text);
    log(s, x, '危难救援', text);
    syncBondExternal(s, def, '你落难时，「' + def.name + '」赶来相救。', '救');
    return { ok:true, direction:'npc', text:text, stage:b.stage, trust:b.trust, compat:b.compat, gains:['气血 +' + gain] };
  }
  if(!dyn.danger && b.rescueAt && now < b.rescueAt + 4) return { ok:false, msg:'近来风平浪静，暂无险情' };
  dyn.danger = 0;
  const dmg = Math.min(Math.max(1, hp - 1), 10);
  s.hp = Math.max(1, Math.round(hp - dmg));
  b.trust = clamp(b.trust + 12, 0, 100);
  b.compat = clamp(b.compat + 8, 0, 100);
  b.flags.rescue = 1;
  b.rescueAt = now;
  const text = '「' + def.name + '」在' + def.loc + '遇伏，你及时赶到替其解围，气血 -' + dmg + '。';
  pushBondLog(s, x, def, b, '危难救援', text);
  log(s, x, '危难救援', text);
  syncBondExternal(s, def, '「' + def.name + '」遇险时，你及时赶到相救。', '救');
  return { ok:true, direction:'player', text:text, stage:b.stage, trust:b.trust, compat:b.compat, costs:['气血 -' + dmg] };
}
function bondSoothe(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂，需先重逢' };
  if(num(c.s.stones, 0) < 10) return { ok:false, msg:'哄人也要本钱（需 10 灵石）' };
  addStones(c.s, -10);
  b.jealous = clamp(b.jealous - 25, 0, 100);
  b.trust = clamp(b.trust + 2, 0, 100);
  b.affection = clamp(b.affection + 2, 0, 100);
  b.lastAt = now;
  const text = '你耐心哄好了「' + def.name + '」，醋意 -25。';
  pushBondLog(s, x, def, b, '安抚', text);
  return { ok:true, text:text, jealous:b.jealous, stage:b.stage, costs:['灵石 -10'] };
}
function syncBreakupToCrew(s, def, broken){
  safe(function(){
    if(!s.v9Crew || !Array.isArray(s.v9Crew.reds)) return;
    const red = s.v9Crew.reds.find(function(r){ return r && (r.sourceV10Id === def.id || r.name === def.name); });
    if(!red) return;
    red.trouble = broken ? '决裂' : '';
    if(broken) red.stage = '倾心';
  });
}
function bondBreakup(s, id, reason){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(b.broken) return { ok:false, msg:'你们已经决裂' };
  if(b.stage < 1) return { ok:false, msg:'交情尚浅，谈不上决裂' };
  b.broken = 1;
  b.brokenAt = now;
  b.preBreak = b.stage;
  b.jealous = 0;
  b.flags.bonded = 0;
  b.lastAt = now;
  const why = String(reason || '误会难解');
  const text = '你与「' + def.name + '」因' + why + '决裂，昔日情分暂成陌路。';
  pushCap(b.history, { at:now, tag:'决裂', text:text.slice(0, 84) }, CAP.bondHistory);
  log(s, x, '决裂', text);
  logNpc(s, ensureNpcDyn(s, x, def.id), '决裂', '与你决裂。');
  syncBreakupToCrew(s, def, true);
  syncBondExternal(s, def, '你与「' + def.name + '」决裂。', '仇怨');
  return { ok:true, text:text, stage:b.stage, broken:true };
}
function bondReunion(s, id){
  const c = bondCtx(s, id);
  const bad = bondGuard(c); if(bad) return bad;
  const b = c.b, def = c.def, x = c.x, now = c.now;
  if(!b.broken) return { ok:false, msg:'你们并未决裂' };
  if(now < b.brokenAt + 2) return { ok:false, msg:'彼此都需要时间冷静，第 ' + (b.brokenAt + 2) + ' 月后可重逢' };
  b.broken = 0;
  b.brokenAt = 0;
  b.stage = b.preBreak >= 5 ? 5 : Math.max(1, b.preBreak);
  b.trust = clamp(Math.max(30, b.trust - 5), 0, 100);
  b.reconAt = 0;
  b.misAt = 0;
  b.flags.mis = 1;
  b.lastAt = now;
  const text = '【' + def.romance.story[5][0] + '】分开数月，你与「' + def.name + '」在' + def.loc + '重逢，把没说完的话说完了。';
  pushCap(b.history, { at:now, tag:'重逢', text:text.slice(0, 84) }, CAP.bondHistory);
  log(s, x, '重逢', '你与「' + def.name + '」重逢，解开旧结。');
  logNpc(s, ensureNpcDyn(s, x, def.id), '重逢', '与你重逢。');
  syncBreakupToCrew(s, def, false);
  syncBondExternal(s, def, '你与「' + def.name + '」重逢，旧结渐解。', '情');
  return { ok:true, text:text, stage:b.stage, broken:false };
}

/* ==================== 主动来信 / 赠宝 / 吃醋 / 邀约 / 危难 ==================== */
function addLetter(s, x, fromId, kind, title, text, meta, now){
  if(x.letters.length >= CAP.letters) return null;
  const l = normLetter({
    id:'L' + (++x.seq), at:now, from:fromId, kind:kind, title:title, text:text,
    read:0, done:0, meta:meta || {}
  });
  pushCap(x.letters, l, CAP.letters);
  return l;
}
function generateLetter(s, x, def, b, now, forceKind){
  if(!bothAdults(s, x, def, now)) return null;
  if(x.letters.length >= CAP.letters) return null;
  if(x.letters.some(function(l){ return l.from === def.id && !l.read; })) return null;
  const seed = seedOf(s);
  const dyn = ensureNpcDyn(s, x, def.id);
  let kind = forceKind || '';
  if(!kind){
    if(b.broken && now >= b.brokenAt + 2) kind = 'reunion';
    else if(b.jealous >= 45) kind = 'jealous';
    else if(b.stage >= 2){
      const roll = unit(seed, 'lkind:' + def.id + ':' + now);
      kind = roll < 0.3 ? 'gift' : roll < 0.54 ? 'danger' : roll < 0.76 ? 'seclude' : 'letter';
    } else kind = 'letter';
  }
  let title = def.name + '的来信';
  let text = '「' + def.name + '」托人捎来一封信：「' + def.romance.story[clamp(b.stage, 0, 8)][0] + '之后，时常想起你。近来可好？」';
  const meta = {};
  if(kind === 'gift'){
    const stones = 20 + hInt(seed, 'lgift:' + def.id + ':' + now, 40);
    const insight = 1 + hInt(seed, 'lgifti:' + def.id + ':' + now, 2);
    meta.stones = stones; meta.insight = insight;
    title = def.name + '赠宝';
    text = '「' + def.name + '」遣人送来一份宝物，附言：「' + def.loc + '所得，想着你或许用得上。」';
  } else if(kind === 'seclude'){
    meta.months = 1;
    title = def.name + '邀你共同闭关';
    text = '「' + def.name + '」传来口信，邀你同去' + def.loc + '闭关一月：「与你同修，事半功倍。」';
  } else if(kind === 'danger'){
    dyn.danger = 1;
    meta.dangerAt = now;
    title = def.name + '遇险';
    text = '「' + def.name + '」在' + def.loc + '遭遇强敌，传讯符只留下四个字：「速来，勿念。」';
  } else if(kind === 'jealous'){
    title = def.name + '的醋意';
    text = '「' + def.name + '」听说你近日与旁人走得近，信里只写了一句：「你还记得答应过谁吗？」';
  } else if(kind === 'misunderstand'){
    title = def.name + '的心结';
    const who = def.gender === '女' ? '她' : '他';
    text = '【' + def.romance.story[4][0] + '】' + def.romance.story[4][1] + who + '留下一封信，似乎等你当面说清。';
  } else if(kind === 'reunion'){
    title = def.name + '的消息';
    text = '分开数月，「' + def.name + '」托人带来口信，说在' + def.loc + '等你一面。';
  }
  const l = addLetter(s, x, def.id, kind, title, text, meta, now);
  if(l){
    b.letterAt = now + 4 + hInt(seed, 'lnext:' + def.id + ':' + now, 4);
    log(s, x, '来信', '「' + def.name + '」来信：' + title);
  }
  return l;
}
function readLetter(s, letterId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const l = x.letters.find(function(v){ return v.id === letterId; });
  if(!l) return { ok:false, msg:'这封信已不知去向' };
  const def = NPC_BY_ID[l.from];
  const b = x.bonds[l.from];
  const now = nowMonth(s);
  if(l.read) return { ok:true, already:true, text:'这封信你已经读过了。', letter:l };
  l.read = 1;
  const gains = [];
  if(l.kind === 'gift' && !l.meta.claimed){
    l.meta.claimed = 1;
    const st = Math.round(num(l.meta.stones, 0));
    const ins = Math.round(num(l.meta.insight, 0));
    if(st){ addStones(s, st); gains.push('灵石 +' + st); }
    if(ins){ addInsight(s, ins); gains.push('悟性 +' + ins); }
    if(b){ b.affection = clamp(b.affection + 2, 0, 100); b.trust = clamp(b.trust + 1, 0, 100); }
    l.done = 1;
  } else if(l.kind === 'letter' && !l.meta.readFx){
    l.meta.readFx = 1;
    if(b){ b.trust = clamp(b.trust + 2, 0, 100); b.compat = clamp(b.compat + 1, 0, 100); }
    l.done = 1;
  }
  if(def && b) b.lastAt = now;
  return { ok:true, text:l.text + (gains.length ? '（' + gains.join('，') + '）' : ''), gains:gains, letter:l };
}
function respondLetter(s, letterId, accept){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const l = x.letters.find(function(v){ return v.id === letterId; });
  if(!l) return { ok:false, msg:'这封信已不知去向' };
  if(l.done) return { ok:false, msg:'此事已有回音' };
  const def = NPC_BY_ID[l.from];
  const b = x.bonds[l.from];
  const now = nowMonth(s);
  if(l.kind === 'cross'){ l.read = 1; l.done = 1; return { ok:true, accepted:false, text:'你把这段前世记忆收进心底。', letter:l }; }
  if(!def || !b) return { ok:false, msg:'故人已远' };
  if(!bothAdults(s, x, def, now)) return { ok:false, msg:'双方成年后方可回应情缘' };
  l.read = 1;
  l.done = 1;
  accept = !!accept;
  const gains = [];
  let text = '';
  if(l.kind === 'gift'){
    if(accept){ b.trust = clamp(b.trust + 2, 0, 100); b.affection = clamp(b.affection + 2, 0, 100); text = '你收下赠礼，回信向「' + def.name + '」道谢。'; }
    else { b.trust = clamp(b.trust + 1, 0, 100); text = '你婉言谢过来意，把礼物原样退回。'; }
  } else if(l.kind === 'seclude'){
    if(accept){
      b.compat = clamp(b.compat + 6, 0, 100); b.trust = clamp(b.trust + 6, 0, 100); b.affection = clamp(b.affection + 3, 0, 100);
      addInsight(s, 2); gains.push('悟性 +2');
      text = '你应约与「' + def.name + '」共同闭关一月，彼此道心更近一步。';
    } else { b.trust = clamp(b.trust - 3, 0, 100); text = '你婉拒了这次闭关邀约，「' + def.name + '」没有多说什么。'; }
  } else if(l.kind === 'danger'){
    const dyn = ensureNpcDyn(s, x, def.id);
    if(accept){
      dyn.danger = 0;
      const hp = num(s.hp, 100);
      s.hp = Math.max(1, Math.round(hp - 10));
      b.trust = clamp(b.trust + 15, 0, 100); b.compat = clamp(b.compat + 8, 0, 100);
      b.flags.rescue = 1; b.rescueAt = now;
      text = '你赶到' + def.loc + '替「' + def.name + '」解围，气血 -10，彼此情谊更深。';
      gains.push('信任 +15');
    } else {
      b.trust = clamp(b.trust - 10, 0, 100); b.jealous = clamp(b.jealous + 10, 0, 100);
      dyn.danger = 0;
      text = '你没有赴约。「' + def.name + '」独自脱险，却把这件事记在了心里。';
    }
  } else if(l.kind === 'jealous'){
    if(accept){
      if(num(s.stones, 0) >= 10) addStones(s, -10);
      b.jealous = clamp(b.jealous - 25, 0, 100); b.trust = clamp(b.trust + 2, 0, 100); b.affection = clamp(b.affection + 2, 0, 100);
      text = '你回信哄好了「' + def.name + '」，醋意 -25。';
    } else { b.jealous = clamp(b.jealous + 15, 0, 100); text = '你没有回信，「' + def.name + '」的醋意更重了。'; }
  } else if(l.kind === 'misunderstand'){
    if(accept){ text = '你提笔回信，约「' + def.name + '」当面说清，心结松动了几分。'; }
    else { b.trust = clamp(b.trust - 5, 0, 100); text = '你把信压在案头，没有回音。'; }
  } else if(l.kind === 'reunion'){
    if(accept){
      const r = bondReunion(s, l.from);
      text = r.ok ? r.text : (r.msg || '你们暂时没能重逢。');
      if(!r.ok){ l.done = 0; return { ok:false, msg:text }; }
      gains.push('破镜重圆');
    } else { b.trust = clamp(b.trust - 5, 0, 100); text = '你暂时没有去赴约。'; }
  } else {
    if(accept){ b.trust = clamp(b.trust + 3, 0, 100); b.compat = clamp(b.compat + 1, 0, 100); text = '你回了信，「' + def.name + '」收到后心情很好。'; }
    else { b.trust = clamp(b.trust - 1, 0, 100); text = '你没有回信。'; }
  }
  b.lastAt = now;
  pushCap(b.history, { at:now, tag:'回信', text:text.slice(0, 84) }, CAP.bondHistory);
  log(s, x, '回信', text);
  return { ok:true, accepted:accept, text:text, gains:gains, letter:l };
}
function tickBonds(s, x, now, seed){
  let changed = 0;
  let newLetters = 0;
  const deepCount = DATA.ROMANCEABLES.filter(function(def){
    const b = x.bonds[def.id];
    return b && !b.broken && b.stage >= 3 && bondAlive(x, def.id);
  }).length;
  DATA.ROMANCEABLES.forEach(function(def){
    const b = x.bonds[def.id];
    if(!b) return;
    if(!bondAlive(x, def.id)) return;
    if(!bothAdults(s, x, def, now)) return;
    if(b.stage === 3 && triggerMisunderstanding(s, x, def, b, now)){ changed++; newLetters++; }
    if(b.broken){
      if(b.brokenAt && now >= b.brokenAt + 2 && !x.letters.some(function(l){ return l.from === def.id && l.kind === 'reunion' && !l.done; })){
        if(newLetters < 2 && generateLetter(s, x, def, b, now, 'reunion')){ newLetters++; changed++; }
      }
      return;
    }
    if(deepCount >= 2 && b.stage >= 3){
      const inc = (def.personality.indexOf('多疑') >= 0 || def.personality.indexOf('爱吃醋') >= 0 || def.personality.indexOf('骄傲') >= 0) ? 4 : 2;
      if(b.jealous < 100){ b.jealous = clamp(b.jealous + inc, 0, 100); changed++; }
      if(b.jealous >= 100){
        const br = bondBreakup(s, def.id, '醋海翻波');
        if(br && br.ok) changed++;
        return;
      }
      if(b.jealous >= 45 && !x.letters.some(function(l){ return l.from === def.id && l.kind === 'jealous' && !l.done; })){
        if(newLetters < 2 && generateLetter(s, x, def, b, now, 'jealous')){ newLetters++; changed++; }
      }
    }
    if(b.stage >= 1 && now >= b.letterAt && newLetters < 2){
      if(generateLetter(s, x, def, b, now)){ newLetters++; changed++; }
    }
  });
  if(num(s.hp, 100) <= 25){
    const helper = DATA.ROMANCEABLES.map(function(def){ return { def:def, b:x.bonds[def.id] }; })
      .filter(function(r){ return r.b && !r.b.broken && r.b.stage >= 2 && bondAlive(x, r.def.id) && bothAdults(s, x, r.def, now) && (!r.b.rescueAt || now >= r.b.rescueAt + 2); })
      .sort(function(a, b2){ return b2.b.stage - a.b.stage || a.def.id.localeCompare(b2.def.id); })[0];
    if(helper){
      const b = helper.b, def = helper.def;
      const hp = num(s.hp, 100);
      const gain = Math.min(maxHpOf(s), Math.round(hp + 25)) - hp;
      s.hp = Math.round(hp + gain);
      b.trust = clamp(b.trust + 6, 0, 100);
      b.compat = clamp(b.compat + 4, 0, 100);
      b.rescueAt = now;
      const text = '你落难之际，「' + def.name + '」及时赶到替你解围，气血 +' + gain + '。';
      pushCap(b.history, { at:now, tag:'危难救援', text:text.slice(0, 84) }, CAP.bondHistory);
      log(s, x, '危难救援', text);
      changed++;
    }
  }
  return changed;
}

/* ==================== 助战与摘要 ==================== */
function familyTierName(prestige){
  const p = num(prestige, 0);
  if(p >= 300) return '仙族';
  if(p >= 160) return '世家';
  if(p >= 80) return '望族';
  if(p >= 30) return '小族';
  return '寒门';
}
function support(s){
  const zero = { power:0, guard:0, trade:0, alchemy:0, charm:0, list:[] };
  s = stateNow(s);
  const x = s && s.v10People && typeof s.v10People === 'object' ? s.v10People : null;
  if(!x) return zero;
  let power = 0, guard = 0, trade = 0, alchemy = 0, charm = 0;
  const list = [];
  DATA.ROMANCEABLES.forEach(function(def){
    const b = x.bonds ? x.bonds[def.id] : null;
    if(!b || b.broken || b.stage < 6 || !bondAlive(x, def.id)) return;
    if(b.stage >= 8){ power += 0.06; guard += 0.015; list.push(def.name + '（生死道侣）'); }
    else if(b.stage >= 7){ power += 0.05; guard += 0.01; list.push(def.name + '（道侣）'); }
    else { power += 0.03; list.push(def.name + '（倾心）'); }
    charm += b.stage >= 7 ? 0.012 : 0.008;
    if(String(def.role).indexOf('丹') >= 0 || def.values.indexOf('丹道') >= 0) alchemy += 0.015;
  });
  arr(x.brothers).forEach(function(b){
    if(!b || b.alive === 0) return;
    power += 0.02 + (b.oath ? 0.03 : 0) + num(b.loyalty, 0) * 0.0002;
    guard += b.oath ? 0.015 : 0.005;
    list.push(b.name + '（' + (b.oath ? '生死兄弟' : '结拜') + '）');
  });
  arr(x.master && x.master.disciples).forEach(function(d){
    if(!d || d.stage === '反目') return;
    const strong = num(d.power, 0) > playerPower(s);
    power += 0.02 + (strong ? 0.03 : 0) + (d.mantle ? 0.02 : 0);
    list.push(d.name + '（' + (strong ? '高徒' : '徒弟') + '）');
  });
  const fam = x.family;
  if(fam && fam.founded){
    const land = num(fam.land, 0);
    const rule = RULES_BY_ID[(fam.rules || [])[0]] || RULES_BY_ID.zhongnuo;
    const adults = arr(fam.members).filter(function(m){ return m && m.alive !== 0 && num(m.ageMonths, 0) >= 216; }).length;
    power += Math.min(0.03, land * 0.008 + adults * 0.002);
    guard += land * 0.006;
    trade += land * 0.015 + (rule.id === 'zhuli' ? 0.03 : 0) + (rule.id === 'jishi' ? 0.01 : 0);
    alchemy += rule.id === 'jishi' ? 0.01 : 0;
    charm += Math.min(0.03, num(fam.prestige, 0) / 3000);
    list.push('家族「' + fam.name + '」');
  }
  const capRound = function(v, cap){ return Math.min(cap, Math.round(v * 1000) / 1000); };
  power = capRound(power, 0.25); guard = capRound(guard, 0.12); trade = capRound(trade, 0.12);
  alchemy = capRound(alchemy, 0.1); charm = capRound(charm, 0.12);
  return { power:power, guard:guard, trade:trade, alchemy:alchemy, charm:charm, list:list };
}
function summary(s){
  s = stateNow(s);
  if(!s) return { line:'', detail:'' };
  const x = ensure(s);
  const known = Object.keys(x.known || {}).length;
  const bonds = Object.keys(x.bonds || {}).length;
  const spouses = DATA.ROMANCEABLES.filter(function(def){ const b = x.bonds[def.id]; return b && !b.broken && b.stage >= 7 && bondAlive(x, def.id); }).length;
  const fam = x.family || {};
  const activeDisciples = arr(x.master && x.master.disciples).filter(function(d){ return d && d.stage !== '反目'; }).length;
  const brothers = arr(x.brothers).filter(function(b){ return b && b.alive !== 0; }).length;
  const rivals = arr(x.rivals).length;
  const crossDone = CROSS.filter(function(c){ const st = x.cross && x.cross.stories ? x.cross.stories[c.id] : null; return st && (st.status === '圆满' || st.status === '释然'); }).length;
  const tier = fam.founded ? familyTierName(fam.prestige) : '未立族';
  const line = '已知 ' + known + '/' + NPCS.length + ' · 道侣 ' + spouses + ' · 家族 ' + tier;
  const detail = '情缘 ' + bonds + ' · 徒弟 ' + activeDisciples + ' · 兄弟 ' + brothers + ' · 宿敌 ' + rivals + ' · 跨世 ' + crossDone + '/' + CROSS.length;
  return { known:known, total:NPCS.length, bonds:bonds, spouses:spouses, familyName:fam.founded ? fam.name : '', familyTier:tier, disciples:activeDisciples, brothers:brothers, rivals:rivals, crossDone:crossDone, line:line, detail:detail };
}

/* ==================== 修仙家族与血脉传承 ==================== */
function derivePlayerBloodline(s){
  const map = { heaven:'天灵血脉', thunder:'雷灵血脉', dual:'玄水血脉', woodfire:'木火血脉', chaos:'混沌血脉', triple:'凡尘血脉', mortal:'凡尘血脉' };
  return map[s && s.rootId] || '凡尘血脉';
}
function derivePlayerTalent(s){
  const r = num(s && s.realm, 0);
  if(r >= 5) return '天骄';
  if(r >= 2) return '上佳';
  return '中平';
}
function derivePlayerConstitution(s){
  const talents = arr(s && s.talentsV5);
  if(talents.indexOf('sheng_ti') >= 0 || talents.indexOf('sheng_ti_full') >= 0) return '荒古圣体';
  if(talents.indexOf('jianxin') >= 0) return '剑心通明';
  if(s && s.originId === 'reborn') return '先天道胎';
  if(s && s.originId === 'yaoling') return '妖族灵体';
  return '凡体';
}
function famOf(s, x){ return x.family || (x.family = defaultFamily()); }
function famMember(fam, id){ return arr(fam && fam.members).find(function(m){ return m && m.id === id; }) || null; }
function famHead(fam){ return famMember(fam, fam.head) || arr(fam.members)[0] || null; }
function famLivingCount(fam){ return arr(fam.members).filter(function(m){ return m && m.alive !== 0; }).length; }
function famLog(s, x, fam, tag, text){
  pushCap(fam.history, { at:nowMonth(s), tag:tag, text:String(text || '').slice(0, 100) }, CAP.familyHistory);
  log(s, x, tag, text);
}
function addSpouseMember(s, x, fam, def, now){
  if(!def || !fam) return null;
  const id = 'm_sp_' + def.id;
  let m = famMember(fam, id);
  if(m) return m;
  if(fam.members.length >= CAP.familyMembers) return null;
  m = normMember({
    id:id, name:def.name, gen:fam.gen, role:'道侣', gender:def.gender, ageMonths:npcAgeMonths(s, x, def, now),
    alive:bondAlive(x, def.id) ? 1 : 0, spouse:fam.head, bloodline:def.bloodline, talent:def.talent,
    constitution:def.constitution, personality:def.personality, realm:npcRealm(x, def.id), power:npcPower(x, def.id),
    potential:8, loyalty:90, note:'与你结缘的成年道侣'
  });
  fam.members.push(m);
  const head = famHead(fam);
  if(head && !head.spouse) head.spouse = id;
  return m;
}
function resolveSpouseForChild(s, x, fam, spouseId, now){
  const head = famHead(fam);
  if(!head || head.alive === 0) return { err:'家族没有在册家主' };
  let member = null;
  let def = null;
  if(spouseId){
    def = ROMANCE_BY_ID[spouseId] || NPC_BY_ID[spouseId];
    const b = x.bonds[spouseId];
    if(!def || !b || b.broken || b.stage < 7) return { err:'需先与这位成年道侣结为道侣' };
    if(!bothAdults(s, x, def, now)) return { err:'双方成年后方可生养后代' };
    member = addSpouseMember(s, x, fam, def, now);
    if(!member) return { err:'家族成员已满' };
  } else {
    if(head.spouse){
      member = famMember(fam, head.spouse);
      if(!member && NPC_BY_ID[head.spouse]){
        const sd = NPC_BY_ID[head.spouse];
        member = addSpouseMember(s, x, fam, sd, now);
        if(member) head.spouse = member.id;
      }
      if(member && member.alive !== 0 && member.id !== head.id){
        if(num(member.ageMonths, 0) < 216) return { err:'双方成年后方可生养后代' };
        def = NPC_BY_ID[member.id.replace(/^m_(sp|in)_/, '')] || null;
        return { ok:true, head:head, spouse:member, def:def };
      }
    }
    if(head.id === 'm_head'){
      member = arr(fam.members).find(function(m){ return m && m.role === '道侣' && m.alive !== 0 && num(m.ageMonths, 0) >= 216; }) || null;
      if(member){
        def = NPC_BY_ID[member.id.replace(/^m_sp_/, '')] || null;
        head.spouse = member.id;
        return { ok:true, head:head, spouse:member, def:def };
      }
      const spouseDef = DATA.ROMANCEABLES.find(function(d){
        const b = x.bonds[d.id];
        return b && !b.broken && b.stage >= 7 && bothAdults(s, x, d, now) && bondAlive(x, d.id);
      });
      if(spouseDef){
        member = addSpouseMember(s, x, fam, spouseDef, now);
        if(member) return { ok:true, head:head, spouse:member, def:spouseDef };
      }
    }
    return { err:'需先与成年道侣结缘，才能生养后代' };
  }
  if(member && member.id === head.id) return { err:'不能与自己生养后代' };
  if(member && num(member.ageMonths, 0) < 216) return { err:'双方成年后方可生养后代' };
  if(!bothAdults(s, x, def, now)) return { err:'双方成年后方可生养后代' };
  return { ok:true, head:head, spouse:member, def:def };
}
function foundFamily(s, name, ruleId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const fam = famOf(s, x);
  if(fam.founded) return { ok:false, msg:'家族「' + fam.name + '」已经立族' };
  if(!isAdultPlayer(s)) return { ok:false, msg:'成年后方可开宗立族' };
  if(num(s.stones, 0) < 500) return { ok:false, msg:'立族需 500 灵石置办祖地' };
  const rule = RULES_BY_ID[ruleId] ? ruleId : 'zhongnuo';
  addStones(s, -500);
  const clean = String(name || '').replace(/[<>&"']/g, '').trim().slice(0, 12) || ((String(s.name || '尘').trim().slice(0, 1) || '尘') + '氏');
  fam.founded = 1;
  fam.name = clean;
  fam.gen = 1;
  fam.prestige = 20;
  fam.lastPrestige = 20;
  fam.land = 1;
  fam.rules = [rule];
  fam.heir = '';
  fam.head = 'm_head';
  fam.seq = 0;
  fam.tension = 0;
  fam.childAt = 0;
  fam.foundedAt = now;
  fam.headBloodline = derivePlayerBloodline(s);
  fam.headTalent = derivePlayerTalent(s);
  fam.headConstitution = derivePlayerConstitution(s);
  fam.headPersonality = [];
  const seed = seedOf(s);
  for(let i = 0; i < 3 && fam.headPersonality.length < 2; i++){
    const p = DATA.PERSONALITIES[hInt(seed, 'famtraits:' + i, DATA.PERSONALITIES.length)];
    if(fam.headPersonality.indexOf(p) < 0) fam.headPersonality.push(p);
  }
  fam.members = [];
  fam.members.push(normMember({
    id:'m_head', name:String(s.name || '家主'), gen:1, role:'家主', gender:'', ageMonths:num(s.ageMonths, 216), alive:1,
    bloodline:fam.headBloodline, talent:fam.headTalent, constitution:fam.headConstitution, personality:fam.headPersonality,
    realm:num(s.realm, 0), power:playerPower(s), potential:8, loyalty:100, note:'开族之主'
  }));
  DATA.ROMANCEABLES.forEach(function(def){
    const b = x.bonds[def.id];
    if(b && !b.broken && b.stage >= 7 && bondAlive(x, def.id) && bothAdults(s, x, def, now)) addSpouseMember(s, x, fam, def, now);
  });
  fam.alliances = [];
  fam.struggles = [];
  fam.history = [];
  famLog(s, x, fam, '立族', '你创立「' + clean + '」，置下第一处祖地，定家规「' + RULES_BY_ID[rule].name + '」。');
  return { ok:true, text:'「' + clean + '」立族！祖地初成，家规「' + RULES_BY_ID[rule].name + '」。', family:familyStatus(s) };
}
function upgradeLand(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'尚未立族' };
  if(fam.land >= 5) return { ok:false, msg:'祖地已扩至最高等级' };
  const cost = 150 + fam.land * 150;
  if(num(s.stones, 0) < cost) return { ok:false, msg:'扩建祖地需 ' + cost + ' 灵石' };
  addStones(s, -cost);
  fam.land += 1;
  fam.prestige = round1(fam.prestige + 5);
  famLog(s, x, fam, '祖地', '祖地扩建至 Lv.' + fam.land + '，家族声望 +5。');
  return { ok:true, text:'祖地扩建至 Lv.' + fam.land + '，家族声望 +5。', land:fam.land, costs:['灵石 -' + cost] };
}
function setFamilyRule(s, ruleId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'尚未立族' };
  if(!RULES_BY_ID[ruleId]) return { ok:false, msg:'没有这条家规' };
  if(fam.rules[0] === ruleId) return { ok:false, msg:'家规已是「' + RULES_BY_ID[ruleId].name + '」' };
  if(num(s.stones, 0) < 30) return { ok:false, msg:'更改家规需 30 灵石祭告祖宗' };
  addStones(s, -30);
  fam.rules = [ruleId];
  famLog(s, x, fam, '家规', '家族改立家规「' + RULES_BY_ID[ruleId].name + '」：' + RULES_BY_ID[ruleId].desc);
  return { ok:true, text:'家规改立为「' + RULES_BY_ID[ruleId].name + '」。', rule:ruleId, costs:['灵石 -30'] };
}
function tryChild(s, spouseId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  if(!isAdultPlayer(s)) return { ok:false, msg:'成年后方可生养后代' };
  if(fam.childAt > now) return { ok:false, msg:'子嗣缘分未到，下月再试' };
  const genChildren = arr(fam.members).filter(function(m){ return m && m.gen === fam.gen + 1; }).length;
  if(genChildren >= 6) return { ok:false, msg:'这一代子嗣已满（最多 6 人）' };
  if(fam.members.length >= CAP.familyMembers) return { ok:false, msg:'家族成员已满（最多 ' + CAP.familyMembers + ' 人）' };
  const sp = resolveSpouseForChild(s, x, fam, spouseId, now);
  if(sp.err) return { ok:false, msg:sp.err };
  if(num(s.stones, 0) < 50) return { ok:false, msg:'养育子嗣需 50 灵石' };
  addStones(s, -50);
  fam.childAt = now + 1;
  const seed = seedOf(s);
  fam.seq += 1;
  const seqKey = 'child:' + fam.seq + ':' + now;
  const head = sp.head, spouse = sp.spouse;
  const rule = RULES_BY_ID[fam.rules[0]] || RULES_BY_ID.zhongnuo;
  const surname = String(fam.name || '尘').replace(/氏$/, '').slice(0, 1) || '尘';
  const given = DATA.CHILD_GIVEN[hInt(seed, seqKey + ':name', DATA.CHILD_GIVEN.length)];
  const gender = hInt(seed, seqKey + ':gender', 2) ? '女' : '男';
  const father = head.gender === '女' ? spouse.id : head.id;
  const mother = head.gender === '女' ? head.id : spouse.id;
  let mutation = 0;
  let bloodline = head.bloodline;
  const rBlood = unit(seed, seqKey + ':blood');
  if(rBlood < 0.42) bloodline = head.bloodline;
  else if(rBlood < 0.84) bloodline = spouse.bloodline;
  else {
    const opts = DATA.BLOODLINES.filter(function(b){ return b !== head.bloodline && b !== spouse.bloodline; });
    bloodline = opts[hInt(seed, seqKey + ':bloodmut', opts.length)];
    mutation = 1;
  }
  const tierIdx = function(t){ const i = DATA.TALENTS.indexOf(t); return i < 0 ? 2 : i; };
  const parentTalents = [head.talent, spouse.talent];
  const maxTier = Math.min(tierIdx(head.talent), tierIdx(spouse.talent));
  let talent = head.talent;
  const rTalent = unit(seed, seqKey + ':talent');
  const mutChance = 0.1 + num(rule.mutation, 0) + (num(rule.talent, 0) > 0 ? 0.05 : 0);
  if(rTalent < mutChance){
    const up = Math.max(0, maxTier - 1);
    talent = DATA.TALENTS[up];
    if(parentTalents.indexOf(talent) < 0) mutation = 1;
  } else if(rTalent < 0.5) talent = head.talent;
  else if(rTalent < 0.88) talent = spouse.talent;
  else talent = DATA.TALENTS[Math.min(DATA.TALENTS.length - 1, maxTier + 1)];
  let constitution = head.constitution;
  const rConst = unit(seed, seqKey + ':const');
  if(rConst < 0.4) constitution = head.constitution;
  else if(rConst < 0.8) constitution = spouse.constitution;
  else {
    constitution = DATA.MUTATION_CONSTITUTIONS[hInt(seed, seqKey + ':constmut', DATA.MUTATION_CONSTITUTIONS.length)];
    mutation = 1;
  }
  const personality = [];
  const pushTrait = function(t){ if(t && personality.indexOf(t) < 0 && personality.length < 3) personality.push(t); };
  pushTrait(head.personality[hInt(seed, seqKey + ':p1', Math.max(1, head.personality.length))]);
  pushTrait(spouse.personality[hInt(seed, seqKey + ':p2', Math.max(1, spouse.personality.length))]);
  pushTrait(DATA.PERSONALITIES[hInt(seed, seqKey + ':p3', DATA.PERSONALITIES.length)]);
  const potential = clamp(5 + (DATA.TALENT_BONUS[talent] || 1) + (mutation ? 1 : 0) + hInt(seed, seqKey + ':pot', 2), 1, 10);
  const child = normMember({
    id:'m_' + (fam.gen + 1) + '_' + fam.seq, name:surname + given, gen:fam.gen + 1, role:'后辈', gender:gender,
    ageMonths:0, alive:1, father:father, mother:mother, parents:[head.id, spouse.id], spouse:'',
    bloodline:bloodline, talent:talent, constitution:constitution, personality:personality,
    realm:0, power:round1(4 + potential * 0.8), potential:potential, mutation:mutation, loyalty:70,
    note:mutation ? '血脉出现变异' : '承父母血脉'
  });
  fam.members.push(child);
  fam.prestige = round1(fam.prestige + 2);
  famLog(s, x, fam, '子嗣', '喜得子嗣「' + child.name + '」：' + bloodline + ' · ' + talent + ' · ' + constitution + (mutation ? '（变异）' : '') + '。');
  return { ok:true, text:'喜得子嗣「' + child.name + '」！血脉「' + bloodline + '」，天赋「' + talent + '」，体质「' + constitution + '」' + (mutation ? '，出现血脉变异！' : '。'), child:child, mutation:!!mutation, costs:['灵石 -50'] };
}
function raiseChild(s, childId, focus){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const m = famMember(fam, childId);
  if(!m || m.alive === 0) return { ok:false, msg:'没有这位族人' };
  if(m.id === fam.head || m.role === '家主') return { ok:false, msg:'家主无需再手把手教导' };
  if(m.ageMonths >= 216) return { ok:false, msg:'「' + m.name + '」已经成年，可以独当一面了' };
  if(m.raiseAt >= now) return { ok:false, msg:'这个月已经亲自教导过「' + m.name + '」了' };
  if(num(s.stones, 0) < 40) return { ok:false, msg:'培养后辈需 40 灵石' };
  focus = FOCI.indexOf(focus) >= 0 ? focus : '修炼';
  addStones(s, -40);
  const rule = RULES_BY_ID[fam.rules[0]] || RULES_BY_ID.zhongnuo;
  m.raiseAt = now;
  m.ageMonths += 6;
  m.raised += 1;
  m.focus = focus;
  const base = 1.2 + m.potential * 0.22 + (DATA.TALENT_BONUS[m.talent] || 1) * 0.35 + num(rule.talent, 0);
  let gain = 0;
  if(focus === '修炼') gain = base * 1.3;
  else if(focus === '读书'){ gain = base * 0.6; fam.prestige = round1(fam.prestige + 1); }
  else if(focus === '历练') gain = base * 1.5;
  else { gain = base * 0.9; fam.prestige = round1(fam.prestige + 0.5); }
  m.power = round1(m.power + gain);
  while(m.power >= (m.realm + 1) * 8 && m.realm < 6){ m.realm += 1; }
  let adultText = '';
  if(m.ageMonths >= 216 && m.role === '后辈'){
    m.role = '成年族人';
    m.note = (m.note ? m.note + ' · ' : '') + '已成年';
    fam.prestige = round1(fam.prestige + 3);
    adultText = '「' + m.name + '」已成年！';
    famLog(s, x, fam, '成年', adultText);
  }
  famLog(s, x, fam, '培养', '亲自教导「' + m.name + '」' + focus + '半年，修为增长 ' + round1(gain) + '。');
  return { ok:true, text:'你亲自教导「' + m.name + '」' + focus + '半年，修为 +' + round1(gain) + '，年龄增长半岁。' + adultText, member:m, adult:m.ageMonths >= 216, costs:['灵石 -40'] };
}
function allocateResource(s, memberId, kind){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const m = famMember(fam, memberId);
  if(!m || m.alive === 0) return { ok:false, msg:'没有这位族人' };
  kind = ['stones','pill','manual'].indexOf(kind) >= 0 ? kind : 'stones';
  const costs = { stones:80, pill:50, manual:70 };
  const cost = costs[kind];
  if(num(s.stones, 0) < cost) return { ok:false, msg:'分配资源需 ' + cost + ' 灵石' };
  addStones(s, -cost);
  m.loyalty = clamp(m.loyalty + 6, 0, 100);
  let text = '';
  if(kind === 'stones'){
    m.power = round1(m.power + 3);
    text = '你分给「' + m.name + '」一批灵石（80），修为 +3，忠诚 +6。';
  } else if(kind === 'pill'){
    m.power = round1(m.power + 2);
    while(m.power >= (m.realm + 1) * 8 && m.realm < 6){ m.realm += 1; }
    text = '你分给「' + m.name + '」一批丹药（50），修为 +2，忠诚 +6。';
  } else {
    m.potential = clamp(m.potential + 1, 1, 10);
    m.power = round1(m.power + 1);
    text = '你分给「' + m.name + '」一卷功法（70），潜力 +1，修为 +1。';
  }
  fam.tension = clamp(fam.tension + 6, 0, 100);
  famLog(s, x, fam, '资源', text);
  return { ok:true, text:text, tension:fam.tension, member:m, costs:['灵石 -' + cost] };
}
function setHeir(s, memberId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const m = famMember(fam, memberId);
  if(!m || m.alive === 0) return { ok:false, msg:'没有这位族人' };
  if(m.id === fam.head) return { ok:false, msg:'家主不能立自己为继承人' };
  if(m.role !== '后辈' && m.role !== '成年族人') return { ok:false, msg:'继承人需从族中后辈里选定' };
  if(m.ageMonths < 216) return { ok:false, msg:'继承人需成年（18 岁）' };
  if(fam.heir === m.id) return { ok:false, msg:'「' + m.name + '」已经是继承人了' };
  fam.heir = m.id;
  fam.prestige = round1(fam.prestige + 5);
  const rivals = arr(fam.members).filter(function(o){ return o && o.alive !== 0 && o.id !== fam.head && o.id !== m.id && o.ageMonths >= 216; }).length;
  fam.tension = clamp(fam.tension + 6 + rivals * 2, 0, 100);
  famLog(s, x, fam, '立储', '选定「' + m.name + '」为家族继承人，族中议论纷纷。');
  return { ok:true, text:'已选定「' + m.name + '」为继承人。族中或有不服，需留意内争。', heir:m.id, tension:fam.tension };
}
function arrangeMarriage(s, memberId, npcId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const m = famMember(fam, memberId);
  if(!m || m.alive === 0) return { ok:false, msg:'没有这位族人' };
  if(m.id === fam.head) return { ok:false, msg:'家主联姻需另择族中子弟' };
  if(m.ageMonths < 216) return { ok:false, msg:'联姻对象需已成年' };
  if(m.spouse) return { ok:false, msg:'「' + m.name + '」已有婚配' };
  const seed = seedOf(s);
  let def = npcId ? NPC_BY_ID[npcId] : null;
  if(npcId && !def) return { ok:false, msg:'查无此人' };
  if(def){
    const dyn = npcDynOf(x, def.id);
    if(!dyn.alive) return { ok:false, msg:'「' + def.name + '」已经不在人世' };
    if(npcAgeMonths(s, x, def, now) < 216) return { ok:false, msg:'双方成年后方可联姻' };
    if(arr(fam.members).some(function(mm){ return mm.id === 'm_in_' + def.id || mm.id === 'm_sp_' + def.id; })) return { ok:false, msg:'两族已有婚约' };
    if(fam.alliances.some(function(a){ return a && a.npcId === def.id; })) return { ok:false, msg:'两族已经联姻' };
  } else {
    const pool = NPCS.filter(function(d){
      if(d.romance) return false;
      if(npcAgeMonths(s, x, d, now) < 216) return false;
      const dyn = npcDynOf(x, d.id);
      if(!dyn.alive) return false;
      if(arr(fam.members).some(function(mm){ return mm.id === 'm_in_' + d.id || mm.id === 'm_sp_' + d.id; })) return false;
      if(fam.alliances.some(function(a){ return a && a.npcId === d.id; })) return false;
      return true;
    });
    if(!pool.length) return { ok:false, msg:'眼下没有合适的联姻人选' };
    const pref = pool.filter(function(d){ return d.stance === NPC_BY_ID[memberId] ? false : true; });
    const list = pref.length ? pref : pool;
    def = list[hInt(seed, 'marry:' + fam.seq + ':' + memberId + ':' + now, list.length)];
  }
  if(num(s.stones, 0) < 100) return { ok:false, msg:'联姻聘礼需 100 灵石' };
  addStones(s, -100);
  fam.seq += 1;
  const inId = 'm_in_' + def.id;
  m.spouse = inId;
  if(fam.members.length < CAP.familyMembers){
    if(!famMember(fam, inId)){
      fam.members.push(normMember({
        id:inId, name:def.name, gen:m.gen, role:'姻亲', gender:def.gender, ageMonths:npcAgeMonths(s, x, def, now),
        alive:1, spouse:m.id, bloodline:def.bloodline, talent:def.talent, constitution:def.constitution,
        personality:def.personality, realm:npcRealm(x, def.id), power:npcPower(x, def.id), potential:7, loyalty:65, note:'与「' + m.name + '」联姻'
      }));
    }
  }
  const gain = round1(8 + (DATA.TALENT_BONUS[def.talent] || 1) * 2);
  fam.prestige = round1(fam.prestige + gain);
  fam.tension = clamp(fam.tension - 4, 0, 100);
  pushCap(fam.alliances, { npcId:def.id, name:def.name, since:now, via:memberId, role:def.role }, CAP.familyAlliances);
  famLog(s, x, fam, '联姻', '「' + m.name + '」与' + def.role + '「' + def.name + '」联姻，家族声望 +' + gain + '。');
  return { ok:true, text:'「' + m.name + '」与「' + def.name + '」结为姻亲，家族声望 +' + gain + '。', alliance:{ npcId:def.id, name:def.name }, prestigeGain:gain, costs:['灵石 -100'] };
}
function resolveStruggle(s, choiceIdx){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const st = arr(fam.struggles).slice().reverse().find(function(v){ return v && !v.resolved; });
  if(!st) return { ok:false, msg:'眼下族中并无内争' };
  const idx = clamp(Math.round(num(choiceIdx, 0)), 0, 2);
  let text = '';
  if(idx === 0){
    fam.prestige = round1(fam.prestige + 5);
    fam.tension = clamp(fam.tension - 25, 0, 100);
    const target = arr(fam.members).find(function(m){ return m && m.alive !== 0 && m.id !== fam.head && m.id !== fam.heir && m.ageMonths >= 216; });
    if(target){ target.loyalty = clamp(target.loyalty - 10, 0, 100); text = '你当众立威，压下族中杂音（声望 +5，' + target.name + '忠诚 -10）。'; }
    else text = '你当众立威，压下族中杂音（声望 +5）。';
  } else if(idx === 1){
    if(num(s.stones, 0) >= 40) addStones(s, -40);
    fam.tension = clamp(fam.tension - 20, 0, 100);
    arr(fam.members).forEach(function(m){ if(m && m.alive !== 0) m.loyalty = clamp(m.loyalty + 5, 0, 100); });
    text = '你设宴怀柔，分赏族人，族中和气了许多（内争 -20）。';
  } else {
    fam.tension = clamp(fam.tension - 15, 0, 100);
    fam.prestige = Math.max(0, round1(fam.prestige - 4));
    const target = arr(fam.members).find(function(m){ return m && m.alive !== 0 && m.id !== fam.head && m.id !== fam.heir && m.ageMonths >= 216; });
    if(target){ target.power = round1(target.power + 2); text = '你分权给' + target.name + '，内争暂息（声望 -4，' + target.name + '修为 +2）。'; }
    else text = '你分权安抚，内争暂息（声望 -4）。';
  }
  st.resolved = 1;
  st.choice = idx;
  famLog(s, x, fam, '内争', text);
  return { ok:true, text:text, tension:fam.tension, prestige:fam.prestige };
}
function maybeFamilyStruggle(s, x, fam, now){
  if(fam.tension < 40) return false;
  if(arr(fam.struggles).some(function(v){ return v && !v.resolved; })) return false;
  if(fam.struggles.length >= CAP.struggles){
    fam.struggles.splice(0, fam.struggles.length - CAP.struggles + 1);
  }
  fam.struggles.push({ id:'st_' + fam.seq + '_' + now, at:now, title:'家族内争', text:'族中几位成年子弟对资源与继承人心怀不满，暗流涌动。', options:['立威','怀柔','分权'], resolved:0, choice:-1 });
  famLog(s, x, fam, '内争', '族中因资源与继承生出内争，需家主裁断。');
  return true;
}
function familyStatus(s){
  s = stateNow(s);
  if(!s) return { founded:false, tier:'未立族' };
  const x = ensure(s);
  const fam = famOf(s, x);
  const rule = RULES_BY_ID[fam.rules[0]] || RULES_BY_ID.zhongnuo;
  const living = famLivingCount(fam);
  const adults = arr(fam.members).filter(function(m){ return m && m.alive !== 0 && m.ageMonths >= 216; }).length;
  const income = fam.founded ? Math.max(0, Math.round(fam.land * 12 + fam.prestige / 2 + num(rule.income, 0))) : 0;
  const head = famHead(fam);
  const heir = famMember(fam, fam.heir);
  const pending = arr(fam.struggles).some(function(v){ return v && !v.resolved; });
  return {
    founded:!!fam.founded, name:fam.name, gen:fam.gen, prestige:round1(fam.prestige), tier:fam.founded ? familyTierName(fam.prestige) : '未立族',
    land:fam.land, rules:arr(fam.rules).slice(), ruleName:rule.name, ruleDesc:rule.desc, income:income,
    head:head ? head.name : '', headId:fam.head, heir:heir ? heir.name : '', heirId:fam.heir,
    members:arr(fam.members).length, living:living, adults:adults, alliances:arr(fam.alliances).length,
    tension:round1(fam.tension), trend:round1(fam.prestige - fam.lastPrestige), pendingStruggle:pending,
    foundedAt:fam.foundedAt, history:arr(fam.history).slice(-8).reverse()
  };
}
function familyTree(s){
  s = stateNow(s);
  if(!s) return { name:'', gens:[], headId:'', heirId:'', alliances:[] };
  const x = ensure(s);
  const fam = famOf(s, x);
  const byGen = {};
  arr(fam.members).forEach(function(m){
    if(!m) return;
    (byGen[m.gen] || (byGen[m.gen] = [])).push({
      id:m.id, name:m.name, gen:m.gen, role:m.role, gender:m.gender, alive:m.alive !== 0, adult:m.ageMonths >= 216,
      ageYears:Math.floor(m.ageMonths / 12), bloodline:m.bloodline, talent:m.talent, constitution:m.constitution,
      personality:m.personality.slice(), mutation:!!m.mutation, power:m.power, realm:m.realm, spouse:m.spouse,
      parents:m.parents.slice(), isHead:m.id === fam.head, isHeir:m.id === fam.heir, note:m.note, loyalty:m.loyalty
    });
  });
  const gens = Object.keys(byGen).map(Number).sort(function(a, b){ return a - b; }).map(function(gen){ return { gen:gen, members:byGen[gen] }; });
  return { name:fam.name, gen:fam.gen, headId:fam.head, heirId:fam.heir, gens:gens, alliances:arr(fam.alliances).slice() };
}
function nextGeneration(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const fam = famOf(s, x);
  if(!fam.founded) return { ok:false, msg:'需先立族' };
  const heir = famMember(fam, fam.heir);
  if(!heir || heir.alive === 0) return { ok:false, msg:'需先选定在世的继承人' };
  if(heir.ageMonths < 216) return { ok:false, msg:'继承人需成年后方可接掌家族' };
  const oldHead = famHead(fam);
  if(oldHead && oldHead.id !== heir.id){
    oldHead.role = '太上家主';
    oldHead.wasHead = 1;
    oldHead.note = (oldHead.note ? oldHead.note + ' · ' : '') + '第 ' + fam.gen + ' 代家主';
  }
  heir.role = '家主';
  heir.wasHead = 1;
  heir.note = '第 ' + heir.gen + ' 代家主';
  fam.gen = heir.gen;
  fam.head = heir.id;
  fam.heir = '';
  fam.prestige = round1(fam.prestige + 12);
  fam.tension = clamp(fam.tension - 20, 0, 100);
  fam.headBloodline = heir.bloodline;
  fam.headTalent = heir.talent;
  fam.headConstitution = heir.constitution;
  fam.headPersonality = heir.personality.slice();
  addInsight(s, 3);
  addStones(s, 50);
  famLog(s, x, fam, '传承', '第 ' + fam.gen + ' 代家主「' + heir.name + '」接掌家族，承继血脉与祖地。');
  log(s, x, '世代传承', '「' + fam.name + '」传至第 ' + fam.gen + ' 代，家主「' + heir.name + '」继位。');
  return { ok:true, text:'「' + heir.name + '」接掌「' + fam.name + '」，成为第 ' + fam.gen + ' 代家主！家族声望 +12，悟性 +3，灵石 +50。', gen:fam.gen, head:heir.name, gains:['悟性 +3', '灵石 +50'] };
}
function tickFamily(s, x, now, seed){
  const fam = x.family;
  if(!fam || !fam.founded) return 0;
  let changed = 0;
  arr(fam.members).forEach(function(m){
    if(!m || m.alive === 0) return;
    if(m.id === fam.head) return;
    if(m.role !== '后辈' && m.role !== '成年族人') return;
    m.ageMonths += 1;
    if(m.ageMonths >= 216 && m.role === '后辈'){
      m.role = '成年族人';
      m.note = (m.note ? m.note + ' · ' : '') + '已成年';
      fam.prestige = round1(fam.prestige + 2);
      famLog(s, x, fam, '成年', '「' + m.name + '」成年，可议亲、可立储。');
      changed++;
    }
  });
  const rule = RULES_BY_ID[fam.rules[0]] || RULES_BY_ID.zhongnuo;
  const prev = fam.prestige;
  const falling = prev < fam.lastPrestige;
  let delta = 0.15 + fam.land * 0.04 + num(rule.prestige, 0);
  if(falling && num(rule.declineResist, 0) > 0) delta += 0.5 * num(rule.declineResist, 0);
  fam.lastPrestige = prev;
  fam.prestige = Math.max(0, round1(fam.prestige + delta));
  if(delta > 0) changed++;
  if(now % 12 === 0){
    const income = Math.max(0, Math.round(fam.land * 12 + fam.prestige / 2 + num(rule.income, 0)));
    if(income > 0){
      addStones(s, income);
      famLog(s, x, fam, '岁入', '家族岁入结算：灵石 +' + income + '。');
      changed++;
    }
  }
  if(fam.tension > 0 && now % 3 === 0){ fam.tension = clamp(fam.tension - 1, 0, 100); changed++; }
  if(maybeFamilyStruggle(s, x, fam, now)) changed++;
  return changed;
}

/* ==================== 师徒传承与兄弟情义 ==================== */
function disciplePowerCalc(realm, exp, talent, mantle){
  return Math.max(1, round1(18 + realm * 25 + num(exp, 0) * 0.8 + (DATA.TALENT_BONUS[talent] || 1) * 2 + (mantle ? 8 : 0)));
}
function findDisciple(x, id){
  const list = arr(x.master && x.master.disciples);
  return list.find(function(d){ return d && (d.id === id || d.npcId === id); }) || null;
}
function logMaster(s, x, tag, text){
  pushCap(x.master.history, { at:nowMonth(s), tag:tag, text:String(text || '').slice(0, 100) }, CAP.masterHistory);
  log(s, x, tag, text);
}
function masterCandidates(s){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  const list = [];
  NPCS.forEach(function(def){
    if(findDisciple(x, def.id)) return;
    const dyn = npcDynOf(x, def.id);
    if(!dyn || !dyn.alive) return;
    if(arr(x.brothers).some(function(b){ return b && b.npcId === def.id && b.alive !== 0; })) return;
    const b = x.bonds[def.id];
    if(b && !b.broken && b.stage >= 7) return;
    const ageM = npcAgeMonths(s, x, def, now);
    if(ageM < 12 * 10) return;
    list.push({ id:def.id, name:def.name, role:def.role, faction:def.faction, stance:def.stance, age:Math.floor(ageM / 12),
      realm:npcRealm(x, def.id), realmName:DATA.REALM_NAMES[clamp(npcRealm(x, def.id), 0, 9)], talent:def.talent,
      personality:def.personality.slice(), values:def.values.slice(), goal:def.goal, cost:50 });
  });
  list.sort(function(a, b){ return a.age - b.age || String(a.id).localeCompare(String(b.id)); });
  return list.slice(0, 8);
}
function trialOptions(s, def){
  const seed = seedOf(s);
  const vals = [def.values[0]];
  let guard = 0;
  while(vals.length < 3 && guard < 40){
    const v = VALUE_LIST[hInt(seed, 'trialopt:' + def.id + ':' + guard, VALUE_LIST.length)];
    if(vals.indexOf(v) < 0) vals.push(v);
    guard++;
  }
  const correct = hInt(seed, 'trialpos:' + def.id + ':' + nowMonth(s), vals.length);
  const tmp = vals[correct]; vals[correct] = vals[0]; vals[0] = tmp;
  return vals.map(function(v){
    return { value:v, label:'为' + v + '：' + VALUE_ANSWERS[v], ok:def.values.indexOf(v) >= 0 };
  });
}
function masterTrial(s, npcId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[npcId];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const dyn = npcDynOf(x, npcId);
  if(!dyn.alive) return { ok:false, msg:'斯人已逝' };
  if(findDisciple(x, npcId)) return { ok:false, msg:'「' + def.name + '」已是你的弟子' };
  const opts = trialOptions(s, def);
  return {
    ok:true, npcId:npcId, name:def.name, role:def.role, cost:50,
    question:'「' + def.name + '」负手而立：「拜师之前，先答我一问——你求道，所为何事？」',
    options:opts.map(function(o){ return { t:o.label }; })
  };
}
function resolveTrial(s, npcId, optionIdx){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[npcId];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, npcId);
  if(!dyn.alive) return { ok:false, msg:'斯人已逝' };
  if(findDisciple(x, npcId)) return { ok:false, msg:'「' + def.name + '」已是你的弟子' };
  if(x.master.disciples.length >= CAP.disciples) return { ok:false, msg:'门下弟子已满（最多 ' + CAP.disciples + ' 人）' };
  if(num(s.stones, 0) < 50) return { ok:false, msg:'拜师礼需 50 灵石' };
  const opts = trialOptions(s, def);
  const idx = clamp(Math.round(num(optionIdx, 0)), 0, opts.length - 1);
  if(!opts[idx].ok) return { ok:false, msg:'「' + def.name + '」摇了摇头：「道不同，你我暂无师徒之缘。」' };
  addStones(s, -50);
  const realm = Math.min(def.realm, 1);
  const d = normDisciple({
    id:'d_' + npcId, npcId:npcId, name:def.name, talent:def.talent, loyalty:60, realm:realm, exp:0,
    power:disciplePowerCalc(realm, 0, def.talent, false), stage:'入门', since:now, history:[{ at:now, tag:'拜师', text:'通过拜师考验，拜入你门下。' }]
  });
  x.master.disciples.push(d);
  markKnown(s, x, npcId, now);
  logNpc(s, ensureNpcDyn(s, x, npcId), '拜师', '通过你的考验，拜入你门下。');
  logMaster(s, x, '收徒', '「' + def.name + '」通过考验，拜入你门下。');
  syncDiscipleToCrew(s, d);
  syncBondExternal(s, def, '「' + def.name + '」拜你为师。', '恩');
  return { ok:true, text:'「' + def.name + '」郑重行拜师礼，自此入你门下！', disciple:d, costs:['灵石 -50'] };
}
function trainDisciple(s, id, focus){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const d = findDisciple(x, id);
  if(!d) return { ok:false, msg:'没有这位弟子' };
  if(d.stage === '反目') return { ok:false, msg:'「' + d.name + '」已与你反目，需先和解' };
  if(d.trainAt >= now) return { ok:false, msg:'这个月已经指点过「' + d.name + '」了' };
  if(num(s.stones, 0) < 30) return { ok:false, msg:'指点弟子需 30 灵石' };
  focus = ['修炼','实战','悟道'].indexOf(focus) >= 0 ? focus : '修炼';
  addStones(s, -30);
  d.trainAt = now;
  const bonus = DATA.TALENT_BONUS[d.talent] || 1;
  d.exp = round1(d.exp + 8 + bonus * 3 + (focus === '实战' ? 4 : focus === '悟道' ? 2 : 0));
  while(d.exp >= 12 + d.realm * 8 && d.realm < 8){ d.exp = round1(d.exp - (12 + d.realm * 8)); d.realm += 1; }
  d.power = disciplePowerCalc(d.realm, d.exp, d.talent, !!d.mantle);
  d.loyalty = clamp(d.loyalty + 3, 0, 100);
  const wasStage = d.stage;
  if(d.stage === '入门' && (d.realm >= 1 || d.power >= 30)) d.stage = '成长';
  const strong = d.power > playerPower(s);
  if(wasStage === '成长' && (d.realm >= 2 || d.power >= 45 || strong)) d.stage = '出师';
  const text = '你指点「' + d.name + '」' + focus + '，修为大进（战力 ' + d.power + '）' + (strong ? '，已超越你的战力！' : '。');
  pushCap(d.history, { at:now, tag:'指点', text:text.slice(0, 80) }, 6);
  logMaster(s, x, '指点', text);
  syncDiscipleToCrew(s, d);
  return { ok:true, text:text, disciple:d, strong:strong, stage:d.stage, costs:['灵石 -30'] };
}
function graduateDisciple(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const d = findDisciple(x, id);
  if(!d) return { ok:false, msg:'没有这位弟子' };
  if(d.stage === '反目') return { ok:false, msg:'「' + d.name + '」已与你反目' };
  if(d.stage === '入门') return { ok:false, msg:'「' + d.name + '」尚未成长起来，还不能出师' };
  if(d.stage === '出师') return { ok:false, msg:'「' + d.name + '」已经出师了' };
  d.stage = '出师';
  d.loyalty = clamp(d.loyalty + 5, 0, 100);
  addStones(s, 60);
  addFamilyPrestige(s, x, 5);
  const text = '「' + d.name + '」学有所成，正式出师！你收到谢师礼灵石 +60。';
  pushCap(d.history, { at:nowMonth(s), tag:'出师', text:text.slice(0, 80) }, 6);
  logMaster(s, x, '出师', text);
  syncDiscipleToCrew(s, d);
  syncBondExternal(s, NPC_BY_ID[d.npcId] || { name:d.name }, '「' + d.name + '」出师，不忘师恩。', '恩');
  return { ok:true, text:text, disciple:d, gains:['灵石 +60'] };
}
function inheritMantle(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const d = findDisciple(x, id);
  if(!d) return { ok:false, msg:'没有这位弟子' };
  if(d.stage !== '出师') return { ok:false, msg:'需待弟子出师后，方可传以衣钵' };
  if(d.loyalty < 60) return { ok:false, msg:'「' + d.name + '」忠诚不足（' + d.loyalty + '/60），尚不能托付衣钵' };
  if(x.master.mantle === d.id) return { ok:false, msg:'「' + d.name + '」已继承你的衣钵' };
  arr(x.master.disciples).forEach(function(o){ if(o) o.mantle = 0; });
  x.master.mantle = d.id;
  d.mantle = 1;
  d.loyalty = clamp(d.loyalty + 10, 0, 100);
  d.power = disciplePowerCalc(d.realm, d.exp, d.talent, true);
  addInsight(s, 3);
  addFamilyPrestige(s, x, 8);
  const text = '你将毕生所学与衣钵传给「' + d.name + '」，其修为暴涨（战力 ' + d.power + '），悟性 +3。';
  pushCap(d.history, { at:nowMonth(s), tag:'衣钵', text:text.slice(0, 80) }, 6);
  logMaster(s, x, '衣钵', text);
  syncDiscipleToCrew(s, d);
  syncBondExternal(s, NPC_BY_ID[d.npcId] || { name:d.name }, '你传「' + d.name + '」衣钵。', '恩');
  return { ok:true, text:text, disciple:d, gains:['悟性 +3'] };
}
function discipleFallout(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const d = findDisciple(x, id);
  if(!d) return { ok:false, msg:'没有这位弟子' };
  if(d.stage === '反目') return { ok:false, msg:'「' + d.name + '」已与你反目' };
  d.stage = '反目';
  d.loyalty = 15;
  if(x.master.mantle === d.id){ x.master.mantle = ''; d.mantle = 0; }
  const text = '「' + d.name + '」与你理念不合，当众反目，从此各走各路。';
  pushCap(d.history, { at:nowMonth(s), tag:'反目', text:text.slice(0, 80) }, 6);
  logMaster(s, x, '反目', text);
  const rival = addRival(s, d.npcId, '师徒反目');
  if(rival && rival.ok) { rival.rival.defeats = Math.max(rival.rival.defeats, 1); rival.rival.grudge = clamp(rival.rival.grudge + 15, 0, 100); }
  syncDiscipleToCrew(s, d);
  syncBondExternal(s, NPC_BY_ID[d.npcId] || { name:d.name }, '「' + d.name + '」与你师徒反目。', '仇怨');
  return { ok:true, text:text, disciple:d };
}
function reconcileDisciple(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const d = findDisciple(x, id);
  if(!d) return { ok:false, msg:'没有这位弟子' };
  if(d.stage !== '反目') return { ok:false, msg:'你们并未反目' };
  if(num(s.stones, 0) < 80) return { ok:false, msg:'登门和解需 80 灵石备礼' };
  addStones(s, -80);
  d.stage = '成长';
  d.loyalty = 45;
  x.rivals = arr(x.rivals).filter(function(r){ return !(r && r.npcId === d.npcId); });
  const text = '你备礼登门，与「' + d.name + '」把话说开，师徒重归于好。';
  pushCap(d.history, { at:nowMonth(s), tag:'和解', text:text.slice(0, 80) }, 6);
  logMaster(s, x, '和解', text);
  syncDiscipleToCrew(s, d);
  return { ok:true, text:text, disciple:d, costs:['灵石 -80'] };
}
function tickDisciples(s, x, now, seed){
  let changed = 0;
  const list = arr(x.master && x.master.disciples);
  list.forEach(function(d){
    if(!d || d.stage === '反目') return;
    const bonus = DATA.TALENT_BONUS[d.talent] || 1;
    d.exp = round1(num(d.exp, 0) + 1.5 + bonus * 0.5);
    while(d.exp >= 12 + d.realm * 8 && d.realm < 8){ d.exp = round1(d.exp - (12 + d.realm * 8)); d.realm += 1; }
    d.power = disciplePowerCalc(d.realm, d.exp, d.talent, !!d.mantle);
    if(d.stage === '入门' && (d.realm >= 1 || d.power >= 30)){ d.stage = '成长'; changed++; }
    const strong = d.power > playerPower(s);
    if(d.stage === '成长' && (d.realm >= 2 || d.power >= 45 || strong)){
      d.stage = '出师';
      pushCap(d.history, { at:now, tag:'出师', text:'自行历练有成，出师独当一面。' }, 6);
      logMaster(s, x, '出师', '「' + d.name + '」修为大成，正式出师！');
      syncDiscipleToCrew(s, d);
      changed++;
    }
    if(d.loyalty < 20 && unit(seed, 'dfall:' + d.id + ':' + now) < 0.2){
      discipleFallout(s, d.id);
      changed++;
    }
  });
  if(num(s.hp, 100) <= 35){
    const helper = list.filter(function(d){ return d && d.stage !== '反目' && d.power > playerPower(s) && (!d.protectAt || now >= d.protectAt + 2); })
      .sort(function(a, b){ return b.power - a.power || a.id.localeCompare(b.id); })[0];
    if(helper){
      const maxHp = maxHpOf(s);
      const hp = num(s.hp, 100);
      const gain = Math.min(maxHp, Math.round(hp + maxHp * 0.3)) - hp;
      s.hp = Math.round(hp + gain);
      helper.protectAt = now;
      const text = '你落难之际，弟子「' + helper.name + '」挺身护师，击退强敌，气血 +' + gain + '！';
      pushCap(helper.history, { at:now, tag:'护师', text:text.slice(0, 80) }, 6);
      logMaster(s, x, '护师', text);
      log(s, x, '护师', text);
      changed++;
    }
  }
  return changed;
}

/* ==================== 结拜兄弟与出生入死 ==================== */
function findBrother(x, id){
  return arr(x.brothers).find(function(b){ return b && (b.id === id || b.npcId === id); }) || null;
}
function brotherCandidates(s){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  const out = [];
  NPCS.forEach(function(def){
    if(!isKnown(x, def.id)) return;
    if(findBrother(x, def.id)) return;
    if(findDisciple(x, def.id)) return;
    const b = x.bonds[def.id];
    if(b && !b.broken && b.stage >= 7) return;
    const dyn = npcDynOf(x, def.id);
    if(!dyn || !dyn.alive) return;
    if(npcAgeMonths(s, x, def, now) < 216) return;
    if(arr(x.rivals).some(function(r){ return r && r.npcId === def.id; })) return;
    out.push({ id:def.id, name:def.name, role:def.role, faction:def.faction, stance:def.stance, age:Math.floor(npcAgeMonths(s, x, def, now) / 12),
      realm:npcRealm(x, def.id), realmName:DATA.REALM_NAMES[clamp(npcRealm(x, def.id), 0, 9)], talent:def.talent,
      personality:def.personality.slice(), values:def.values.slice(), goal:def.goal, cost:50 });
  });
  return out.slice(0, 8);
}
function swearBrother(s, npcId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[npcId];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, npcId);
  if(!dyn || !dyn.alive) return { ok:false, msg:'斯人已逝' };
  if(!isAdultPlayer(s) || npcAgeMonths(s, x, def, now) < 216) return { ok:false, msg:'双方成年后方可结拜' };
  if(!isKnown(x, npcId)) return { ok:false, msg:'需先结识此人' };
  if(findBrother(x, npcId)) return { ok:false, msg:'你们已是结拜兄弟' };
  if(findDisciple(x, npcId)) return { ok:false, msg:'师徒之间不兴结拜' };
  const b = x.bonds[npcId];
  if(b && !b.broken && b.stage >= 7) return { ok:false, msg:'道侣之间不兴结拜' };
  if(arr(x.brothers).length >= CAP.brothers) return { ok:false, msg:'结拜兄弟已满（最多 ' + CAP.brothers + ' 人）' };
  if(num(s.stones, 0) < 50) return { ok:false, msg:'结拜需 50 灵石置办香烛酒礼' };
  addStones(s, -50);
  const row = normBrother({ id:'b_' + npcId, npcId:npcId, name:def.name, since:now, loyalty:70, oath:0, alive:1 });
  x.brothers.push(row);
  const d = ensureNpcDyn(s, x, npcId);
  d.status = '结拜';
  const text = '你与「' + def.name + '」焚香立誓，结为异姓兄弟！';
  logNpc(s, d, '结拜', '与你焚香立誓，结为异姓兄弟。');
  log(s, x, '结拜', text);
  syncBondExternal(s, def, '你与「' + def.name + '」结为异姓兄弟。', '恩');
  return { ok:true, text:text, brother:row, costs:['灵石 -50'] };
}
function brotherFeast(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const b = findBrother(x, id);
  if(!b || b.alive === 0) return { ok:false, msg:'没有这位兄弟' };
  if(b.feastAt >= now) return { ok:false, msg:'这个月已经聚过了' };
  if(num(s.stones, 0) < 20) return { ok:false, msg:'设宴需 20 灵石' };
  addStones(s, -20);
  b.feastAt = now;
  b.loyalty = clamp(b.loyalty + 10, 0, 100);
  const text = '你与「' + b.name + '」大醉一场，兄弟情谊更厚（忠诚 +10）。';
  log(s, x, '聚饮', text);
  return { ok:true, text:text, brother:b, costs:['灵石 -20'] };
}
function brotherTrial(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const b = findBrother(x, id);
  if(!b || b.alive === 0) return { ok:false, msg:'没有这位兄弟' };
  if(b.oath) return { ok:false, msg:'你们已同生共死过了' };
  if(b.loyalty < 60) return { ok:false, msg:'「' + b.name + '」忠诚不足（' + b.loyalty + '/60）' };
  const hp = num(s.hp, 100);
  s.hp = Math.max(1, Math.round(hp - 15));
  b.oath = 1;
  b.loyalty = clamp(b.loyalty + 20, 0, 100);
  b.trialAt = now;
  addInsight(s, 2);
  addFamilyPrestige(s, x, 5);
  const text = '你与「' + b.name + '」并肩杀出重围，从此生死相托，成为生死兄弟！';
  log(s, x, '出生入死', text);
  syncBondExternal(s, NPC_BY_ID[b.npcId] || { name:b.name }, '你与「' + b.name + '」出生入死。', '生死');
  return { ok:true, text:text, brother:b, gains:['悟性 +2'], costs:['气血 -15'] };
}
function tickBrothers(s, x, now, seed){
  let changed = 0;
  arr(x.brothers).slice().forEach(function(b){
    if(!b || b.alive === 0) return;
    if(!bondAlive(x, b.npcId)){
      b.alive = 0;
      log(s, x, '兄弟', '结拜兄弟「' + b.name + '」已经离世。');
      changed++;
      return;
    }
    const before = b.loyalty;
    b.loyalty = clamp(b.loyalty + (b.oath ? 0.5 : -0.3), 0, 100);
    if(Math.round(b.loyalty) !== Math.round(before)) changed++;
    if(b.loyalty < 20 && unit(seed, 'bbreak:' + b.npcId + ':' + now) < 0.15){
      x.brothers = x.brothers.filter(function(v){ return v !== b; });
      const r = addRival(s, b.npcId, '兄弟反目');
      if(r && r.ok) r.rival.grudge = clamp(r.rival.grudge + 20, 0, 100);
      log(s, x, '反目', '「' + b.name + '」与你渐生嫌隙，最终割袍断义。');
      changed++;
    }
  });
  if(num(s.hp, 100) <= 30){
    const helper = arr(x.brothers).find(function(b){ return b && b.alive !== 0 && b.oath && (!b.trialAt || now >= b.trialAt + 3); });
    if(helper){
      const maxHp = maxHpOf(s);
      const hp = num(s.hp, 100);
      const gain = Math.min(maxHp, Math.round(hp + 20)) - hp;
      s.hp = Math.round(hp + gain);
      helper.trialAt = now;
      const text = '你遇险时，生死兄弟「' + helper.name + '」赶来驰援，气血 +' + gain + '！';
      log(s, x, '兄弟驰援', text);
      changed++;
    }
  }
  return changed;
}

/* ==================== 宿敌：记败、针对修炼、抢夺机缘、联合仇家 ==================== */
function findRival(x, id){
  return arr(x.rivals).find(function(r){ return r && (r.id === id || r.npcId === id); }) || null;
}
function rivalList(s){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  const now = nowMonth(s);
  return arr(x.rivals).map(function(r){
    const def = NPC_BY_ID[r.npcId];
    const dyn = npcDynOf(x, r.npcId);
    return {
      id:r.id, npcId:r.npcId, name:r.name, role:def ? def.role : '宿敌', faction:def ? def.faction : '',
      defeats:r.defeats, grudge:r.grudge, power:r.power, realm:r.realm, schemes:r.schemes,
      status:r.status, alive:dyn ? dyn.alive : false, allied:r.allied.slice(),
      alliedNames:r.allied.map(npcName), lastSchemeAt:r.lastSchemeAt, since:r.since,
      history:arr(r.history).slice(-4).reverse(), canScheme:now >= r.lastSchemeAt + 2
    };
  });
}
function addRival(s, npcId, reason){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[npcId];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, npcId);
  if(!dyn || !dyn.alive) return { ok:false, msg:'斯人已逝' };
  let r = findRival(x, npcId);
  if(r){
    r.grudge = clamp(r.grudge + 10, 0, 100);
    if(reason){ pushCap(r.history, { at:now, tag:'结怨', text:String(reason).slice(0, 60) }, CAP.rivalHistory); }
    r.power = Math.max(r.power, npcPower(x, npcId));
    return { ok:true, already:true, text:'「' + def.name + '」对你的恨意又深了一层。', rival:r };
  }
  if(arr(x.rivals).length >= CAP.rivals){
    const weakest = arr(x.rivals).slice().sort(function(a, b){ return a.grudge - b.grudge || a.defeats - b.defeats; })[0];
    if(weakest && weakest.grudge > 25) return { ok:false, msg:'宿敌席位已满（最多 ' + CAP.rivals + ' 人）' };
    if(weakest) x.rivals = x.rivals.filter(function(v){ return v !== weakest; });
  }
  r = normRival({
    id:'r_' + npcId, npcId:npcId, name:def.name, defeats:0, grudge:15, power:npcPower(x, npcId),
    realm:npcRealm(x, npcId), schemes:0, lastSchemeAt:0, allied:[], status:'记恨', since:now,
    history:[{ at:now, tag:'结怨', text:String(reason || '与你结下梁子') }]
  });
  x.rivals.push(r);
  logNpc(s, ensureNpcDyn(s, x, npcId), '结怨', String(reason || '与你结下梁子'));
  log(s, x, '宿敌', '「' + def.name + '」将你视作宿敌：' + String(reason || '结下梁子'));
  syncBondExternal(s, def, '「' + def.name + '」记下了你这一笔。', '仇怨');
  return { ok:true, text:'「' + def.name + '」成为你的宿敌。', rival:r };
}
function recordDefeat(s, npcId, kind){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const def = NPC_BY_ID[npcId];
  if(!def) return { ok:false, msg:'查无此人' };
  const x = ensure(s);
  const now = nowMonth(s);
  const added = addRival(s, npcId, kind || '败于你手');
  if(!added.ok) return added;
  const r = added.rival;
  r.defeats += 1;
  r.grudge = clamp(r.grudge + 15, 0, 100);
  r.power = Math.max(r.power, npcPower(x, npcId));
  r.status = '卧薪尝胆';
  pushCap(r.history, { at:now, tag:'败绩', text:'第 ' + r.defeats + ' 次败于你手，誓要雪耻。' }, CAP.rivalHistory);
  return { ok:true, text:'「' + def.name + '」记住了这次失败，开始针对你苦修。', rival:r };
}
function rivalDuel(s, id, approach){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const r = findRival(x, id);
  if(!r) return { ok:false, msg:'没有这位宿敌' };
  const seed = seedOf(s);
  const wit = approach === 'wit' || approach === '智取' || approach === 'layout';
  const insight = num(s.v34 && s.v34.insight, 0) || num(s.karma && s.karma.insight, 0) || num(s.insight, 0);
  const pScore = playerPower(s) + (wit ? Math.min(20, insight * 0.6) : 0) + unit(seed, 'duelp:' + r.id + ':' + now) * 10;
  const rScore = r.power + r.allied.length * 8 + unit(seed, 'duelr:' + r.id + ':' + now) * 10;
  if(pScore >= rScore){
    r.defeats += 1;
    r.grudge = clamp(r.grudge + 15, 0, 100);
    r.power = round1(r.power + 1 + r.defeats * 0.5);
    r.status = '卧薪尝胆';
    const gainStones = 25 + r.defeats * 5;
    addStones(s, gainStones);
    addInsight(s, 1);
    addFamilyPrestige(s, x, 3);
    const text = '你击败宿敌「' + r.name + '」（第 ' + r.defeats + ' 次），缴获灵石 +' + gainStones + '。对方记下败绩，修炼更拼命了。';
    pushCap(r.history, { at:now, tag:'败绩', text:'第 ' + r.defeats + ' 次败于你手，誓要雪耻。' }, CAP.rivalHistory);
    log(s, x, '宿敌', text);
    return { ok:true, won:true, text:text, rival:r, gains:['灵石 +' + gainStones, '悟性 +1'] };
  }
  const hp = num(s.hp, 100);
  s.hp = Math.max(1, Math.round(hp - 20));
  r.grudge = clamp(r.grudge + 5, 0, 100);
  r.status = '占得上风';
  const text = '你败给宿敌「' + r.name + '」，气血 -20。对方气焰更盛，需从长计议。';
  pushCap(r.history, { at:now, tag:'胜绩', text:'击败你一次，气焰更盛。' }, CAP.rivalHistory);
  log(s, x, '宿敌', text);
  return { ok:true, won:false, text:text, rival:r, costs:['气血 -20'] };
}
function rivalScheme(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const r = findRival(x, id);
  if(!r) return { ok:false, msg:'没有这位宿敌' };
  if(r.lastSchemeAt && now < r.lastSchemeAt + 2) return { ok:false, msg:'宿敌尚未再次出手' };
  const seed = seedOf(s);
  const dyn = npcDynOf(x, r.npcId);
  if(!dyn || !dyn.alive) return { ok:false, msg:'宿敌已不在人世' };
  let kind = hInt(seed, 'scheme:' + r.id + ':' + now, 3);
  let text = '';
  const bonus = r.allied.length ? 1.5 : 1;
  if(kind === 2 && arr(x.rivals).length >= 2){
    const others = arr(x.rivals).filter(function(o){ return o && o.npcId !== r.npcId && o.allied.indexOf(r.npcId) < 0; });
    if(others.length){
      const other = others[hInt(seed, 'allyrival:' + r.id + ':' + now, others.length)];
      if(r.allied.indexOf(other.npcId) < 0) r.allied.push(other.npcId);
      if(other.allied.indexOf(r.npcId) < 0) other.allied.push(r.npcId);
      text = '宿敌「' + r.name + '」与「' + other.name + '」暗中联手，图谋对付你。';
      r.schemes += 1; r.lastSchemeAt = now; r.status = '联合仇家';
      pushCap(r.history, { at:now, tag:'联合', text:text.slice(0, 60) }, CAP.rivalHistory);
      log(s, x, '宿敌', text);
      return { ok:true, kind:'ally', text:text, losses:[], rival:r };
    }
    kind = 0;
  }
  if(kind === 0){
    const steal = Math.round((20 + r.defeats * 5 + r.grudge / 6) * bonus);
    const stones = num(s.stones, 0);
    if(stones >= 10){
      const lost = Math.min(stones, steal);
      addStones(s, -lost);
      text = '宿敌「' + r.name + '」抢先夺走你的机缘，灵石 -' + lost + '。';
      r.schemes += 1; r.lastSchemeAt = now; r.status = '抢夺机缘';
      pushCap(r.history, { at:now, tag:'抢夺', text:text.slice(0, 60) }, CAP.rivalHistory);
      log(s, x, '宿敌', text);
      return { ok:true, kind:'stones', text:text, losses:['灵石 -' + lost], rival:r };
    }
    const ins = Math.round(2 * bonus);
    addInsight(s, -ins);
    text = '宿敌「' + r.name + '」扰乱你的修行，悟性 -' + ins + '。';
    r.schemes += 1; r.lastSchemeAt = now; r.status = '抢夺机缘';
    log(s, x, '宿敌', text);
    return { ok:true, kind:'insight', text:text, losses:['悟性 -' + ins], rival:r };
  }
  const dmg = Math.round((10 + r.defeats * 2) * bonus);
  const hp = num(s.hp, 100);
  const lost = Math.min(Math.max(0, hp - 1), dmg);
  s.hp = Math.max(1, Math.round(hp - lost));
  text = '宿敌「' + r.name + '」暗中设伏，你受了伤，气血 -' + lost + '。';
  r.schemes += 1; r.lastSchemeAt = now; r.status = '暗中伏击';
  pushCap(r.history, { at:now, tag:'伏击', text:text.slice(0, 60) }, CAP.rivalHistory);
  log(s, x, '宿敌', text);
  return { ok:true, kind:'ambush', text:text, losses:['气血 -' + lost], rival:r };
}
function confrontRival(s, id, approach){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  const r = findRival(x, id);
  if(!r) return { ok:false, msg:'没有这位宿敌' };
  approach = String(approach || 'duel');
  if(approach === 'duel' || approach === '决斗' || approach === 'force' || approach === '力战') return rivalDuel(s, id, 'force');
  if(approach === 'wit' || approach === '智取') return rivalDuel(s, id, 'wit');
  if(approach === 'talk' || approach === '谈判'){
    if(num(s.stones, 0) < 50) return { ok:false, msg:'谈判需备 50 灵石厚礼' };
    addStones(s, -50);
    r.grudge = clamp(r.grudge - 25, 0, 100);
    pushCap(r.history, { at:now, tag:'谈判', text:'收下厚礼，恨意稍减。' }, CAP.rivalHistory);
    if(r.grudge <= 0){
      x.rivals = x.rivals.filter(function(v){ return v !== r; });
      const text = '你备礼登门，与「' + r.name + '」把旧怨说开，从此化敌为友。';
      log(s, x, '化解', text);
      syncBondExternal(s, NPC_BY_ID[r.npcId] || { name:r.name }, '你与「' + r.name + '」化解旧怨。', '恩');
      return { ok:true, resolved:true, text:text, costs:['灵石 -50'] };
    }
    r.status = '谈判中';
    log(s, x, '谈判', '你与宿敌「' + r.name + '」谈判，恨意 -25。');
    return { ok:true, resolved:false, text:'「' + r.name + '」收下厚礼，恨意稍减（当前 ' + Math.round(r.grudge) + '/100）。', rival:r, costs:['灵石 -50'] };
  }
  if(approach === 'scheme' || approach === '布局'){
    if(num(s.stones, 0) < 30) return { ok:false, msg:'布局需 30 灵石打点' };
    addStones(s, -30);
    r.power = Math.max(10, round1(r.power - 6));
    r.lastSchemeAt = now + 3;
    r.status = '受挫';
    pushCap(r.history, { at:now, tag:'受挫', text:'被你布局所阻，元气小伤。' }, CAP.rivalHistory);
    const text = '你暗中布局，削弱宿敌「' + r.name + '」的势力（战力 -6），暂缓其出手。';
    log(s, x, '布局', text);
    return { ok:true, text:text, rival:r, costs:['灵石 -30'] };
  }
  return { ok:false, msg:'没有这种应对方式' };
}
function tickRivals(s, x, now, seed){
  let changed = 0;
  arr(x.rivals).slice().forEach(function(r){
    if(!r) return;
    if(!bondAlive(x, r.npcId)){
      if(r.status !== '已故'){ r.status = '已故'; changed++; }
      return;
    }
    r.power = round1(r.power + 0.5 + r.defeats * 0.35 + r.allied.length * 0.2);
    changed++;
    if(now >= r.lastSchemeAt + 4 && unit(seed, 'rivalact:' + r.id + ':' + now) < 0.65){
      const res = rivalScheme(s, r.id);
      if(res && res.ok) changed++;
    }
  });
  return changed;
}

/* ==================== 跨世情缘：前世故人以不同身份再现 ==================== */
function crossList(s){
  s = stateNow(s);
  if(!s) return [];
  const x = ensure(s);
  return CROSS.map(function(c){
    const st = x.cross.stories[c.id] || normCrossStory({ status:'未显' });
    const beatDef = st.status === '进行中' && st.beat < c.beats.length ? c.beats[st.beat] : null;
    return {
      id:c.id, title:c.title, past:c.past, present:c.present, lifeNo:x.cross.lifeNo,
      status:st.status, appearAt:st.appearAt, beat:st.beat, score:st.score, metAt:st.metAt, doneAt:st.doneAt,
      ending:st.ending, lastText:st.lastText,
      current:beatDef ? { title:beatDef.title, text:beatDef.text, choices:beatDef.choices.map(function(ch){ return { t:ch.t }; }) } : null,
      endings:c.endings
    };
  });
}
function triggerCross(s, storyId){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const story = CROSS_BY_ID[storyId];
  if(!story) return { ok:false, msg:'没有这段跨世因果' };
  if(!isAdultPlayer(s)) return { ok:false, msg:'成年后方可续写跨世情缘' };
  const x = ensure(s);
  const now = nowMonth(s);
  const st = x.cross.stories[storyId];
  if(!st) return { ok:false, msg:'这段因果尚未显化' };
  if(st.status === '进行中') return { ok:true, already:true, text:'【' + story.beats[st.beat].title + '】' + story.beats[st.beat].text };
  if(st.status === '圆满' || st.status === '释然') return { ok:false, msg:'这段跨世因果已经了结' };
  if(st.status !== '可遇') return { ok:false, msg:'前世故人尚未在此世现身' };
  st.status = '进行中';
  st.beat = 0;
  st.score = 0;
  st.metAt = now;
  st.lastText = story.beats[0].text;
  const l = addLetter(s, x, 'cross_' + story.id, 'cross', '前世故人 · ' + story.title, '【' + story.present.name + '】' + story.beats[0].text, { storyId:story.id }, now);
  log(s, x, '跨世', '前世故人「' + story.past.name + '」以「' + story.present.name + '」的身份再现（' + story.present.role + '）。');
  return { ok:true, text:'【' + story.beats[0].title + '】' + story.beats[0].text, story:story.id, present:story.present, letterId:l ? l.id : '' };
}
function advanceCross(s, storyId, choiceIdx){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const story = CROSS_BY_ID[storyId];
  if(!story) return { ok:false, msg:'没有这段跨世因果' };
  if(!isAdultPlayer(s)) return { ok:false, msg:'成年后方可续写跨世情缘' };
  const x = ensure(s);
  const now = nowMonth(s);
  const st = x.cross.stories[storyId];
  if(!st) return { ok:false, msg:'这段因果尚未显化' };
  if(st.status !== '进行中') return { ok:false, msg:st.status === '可遇' ? '需先应缘相见' : '这段因果已经了结' };
  const beatDef = story.beats[st.beat];
  if(!beatDef) return { ok:false, msg:'这段因果已经走到尽头' };
  const idx = clamp(Math.round(num(choiceIdx, 0)), 0, beatDef.choices.length - 1);
  const choice = beatDef.choices[idx];
  st.score += num(choice.score, 0);
  st.lastText = choice.r;
  st.beat += 1;
  if(st.beat >= story.beats.length){
    const good = st.score >= num(story.endings.good.minScore, 4);
    const ending = good ? story.endings.good : story.endings.normal;
    st.status = good ? '圆满' : '释然';
    st.ending = ending.name;
    st.doneAt = now;
    const reward = ending.reward || {};
    if(reward.stones) addStones(s, reward.stones);
    if(reward.insight) addInsight(s, reward.insight);
    if(reward.prestige) addFamilyPrestige(s, x, reward.prestige);
    log(s, x, '跨世', '「' + story.title + '」落幕 · ' + ending.name + '：' + ending.text);
    return { ok:true, done:true, text:choice.r + ' ' + ending.text, ending:{ name:ending.name, text:ending.text, good:good }, reward:reward, score:st.score };
  }
  st.lastText = choice.r;
  log(s, x, '跨世', '「' + story.title + '」：' + choice.t);
  return { ok:true, done:false, beat:st.beat, text:choice.r, nextTitle:story.beats[st.beat].title, nextText:story.beats[st.beat].text, score:st.score };
}
function advanceLife(s){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  const now = nowMonth(s);
  x.lifeNo = Math.max(x.lifeNo || 1, x.cross.lifeNo || 1) + 1;
  rollNewLife(s, x, x.lifeNo, now);
  return { ok:true, lifeNo:x.lifeNo, text:'第 ' + x.lifeNo + ' 世开启：前世故人将在新的身份里陆续出现。' };
}
function tickCross(s, x, now, seed){
  let changed = 0;
  let started = 0;
  CROSS.forEach(function(c){
    const st = x.cross.stories[c.id];
    if(!st || st.status !== '可遇') return;
    if(st.appearAt && now >= st.appearAt && started < 2){
      const r = triggerCross(s, c.id);
      if(r && r.ok){ changed++; started++; }
    }
  });
  return changed;
}

/* ==================== 面板 UI ==================== */
let currentTab = 'people';
let trialFor = '';
const TABS = [['people','人物志'],['bonds','情缘'],['family','家族'],['master','师徒兄弟'],['rivals','宿敌'],['cross','跨世']];
const STYLE = [
  '.v10-panel{display:grid;gap:8px;color:#352f27;font-size:12px;line-height:1.65;min-width:0}',
  '.v10-top{display:grid;gap:6px;padding:10px 11px;border:1px solid #e5dccb;border-radius:12px;background:linear-gradient(135deg,#fffdf8,#f8f1e3)}',
  '.v10-top b{font-family:"Songti SC","STSong",SimSun,serif;font-size:15px}',
  '.v10-chips{display:flex;flex-wrap:wrap;gap:5px}',
  '.v10-chip{padding:2px 8px;border:1px solid #e0d4bf;border-radius:999px;background:#fffaf1;font-size:11px;color:#6a5a42;white-space:nowrap}',
  '.v10-tabs{display:flex;flex-wrap:wrap;gap:5px;padding:4px;background:#f0e8d9;border-radius:10px}',
  '.v10-tab{flex:1 1 auto;min-height:40px;padding:6px 9px;border:1px solid transparent;border-radius:8px;background:transparent;font:inherit;font-size:12px;font-weight:600;color:#6a5a42}',
  '.v10-tab.on{background:#fffdf8;color:#8c2f22;border-color:#e0d4bf;box-shadow:0 2px 6px rgba(40,30,20,.08)}',
  '.v10-card{padding:9px 10px}',
  '.v10-card summary{cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:baseline;list-style:none}',
  '.v10-card summary::-webkit-details-marker{display:none}',
  '.v10-card summary b{font-family:"Songti SC","STSong",SimSun,serif;font-size:14px}',
  '.v10-card summary small{font-size:11px;color:#8b6b38}',
  '.v10-card summary span{font-size:11px;color:#8b6b38;flex:0 0 auto}',
  '.v10-kv{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:4px;font-size:11.5px;color:#5c5042}',
  '.v10-kv span{color:#9a7b45}',
  '.v10-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px}',
  '.v10-row-main{min-width:0;display:flex;flex-direction:column}',
  '.v10-row-main b{font-size:13px}',
  '.v10-row-main span{font-size:11px;color:#7a684d}',
  '.v10-btn{min-height:40px!important;padding:5px 9px!important;font-size:11.5px!important}',
  '.v10-event{margin-top:7px;padding:8px;border:1px dashed #d9c9ad;border-radius:9px;background:#fffaf1}',
  '.v10-timeline{display:grid;gap:3px;margin-top:6px}',
  '.v10-tl{font-size:11px;color:#5c5042;padding:3px 7px;border-left:2px solid #c6a05b;background:#fbf6ea;border-radius:0 6px 6px 0}',
  '.v10-tl span{color:#9a7b45;margin-right:5px}',
  '.v10bar{display:inline-block;width:70px;height:6px;border-radius:999px;background:#eee4d3;vertical-align:middle;overflow:hidden;margin:0 3px}',
  '.v10bar i{display:block;height:100%;background:#b4553c}',
  '.v10bar.green i{background:#3f6758}',
  '.v10bar.gold i{background:#b88b3c}',
  '.v10bar.pink i{background:#b04a6c}',
  '.v10-stages{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0}',
  '.v10-stage{padding:1px 6px;border-radius:999px;border:1px solid #e0d4bf;background:#fffaf1;font-size:10.5px;color:#8a7a62}',
  '.v10-stage.done{background:#eef4ef;border-color:#b9cfc2;color:#356349}',
  '.v10-stage.on{background:#3f6758;border-color:#35594c;color:#fffdf8;font-weight:700}',
  '.v10-stage.broken{text-decoration:line-through;opacity:.55}',
  '.v10-note{padding:6px 8px;border-radius:8px;background:#fbf6ea;border:1px solid #eadfca;font-size:11.5px;color:#6a5a42}',
  '.v10-warn{padding:6px 8px;border-radius:8px;background:#fff4ef;border:1px solid #e6c3b8;font-size:11.5px;color:#8c3a2c}',
  '.v10-story{padding:7px 9px;border-radius:9px;background:#fbf3e4;border-left:3px solid #c6a05b;margin:6px 0;font-size:11.5px;color:#4e422f}',
  '.v10-story b{display:block;font-family:"Songti SC","STSong",SimSun,serif;font-size:12.5px;color:#6d4a1e;margin-bottom:2px}',
  '.v10-letter.unread{border-color:#d9b48a;background:#fffaf0}',
  '.v10-section{display:grid;gap:7px}',
  '.v10-input{min-height:42px;width:100%;padding:7px 9px;border:1px solid #d9cfbd;border-radius:9px;background:#fffdf8;font:inherit;font-size:12.5px;color:#352f27}',
  '.v10-form{display:grid;gap:6px;padding:9px 10px;border:1px dashed #d9c9ad;border-radius:10px;background:#fffaf1}',
  '.v10-tree{display:grid;gap:8px;overflow-x:auto;padding-bottom:4px}',
  '.v10-gen{display:grid;gap:5px;padding:7px;border:1px solid #e5dccb;border-radius:10px;background:#fffdf8;min-width:0}',
  '.v10-gen-label{font-family:"Songti SC","STSong",SimSun,serif;font-weight:700;font-size:12px;color:#8b6b38}',
  '.v10-gen-members{display:grid;gap:6px}',
  '.v10-member{padding:7px 8px;border:1px solid #eadfca;border-radius:9px;background:#fffaf1}',
  '.v10-member.head{border-color:#c6a05b;background:#fdf6e6}',
  '.v10-member.heir{border-color:#3f6758;background:#f3f8f4}',
  '.v10-member.dead{opacity:.55}',
  '.v10-member-head{display:flex;flex-wrap:wrap;gap:4px 7px;align-items:baseline}',
  '.v10-member-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13px}',
  '.v10-badge{display:inline-block;padding:0 6px;border-radius:999px;font-size:10px;line-height:17px;border:1px solid #d9cfbd;background:#fff;color:#7a684d}',
  '.v10-badge.head{background:#b88b3c;border-color:#b88b3c;color:#fffdf8}',
  '.v10-badge.heir{background:#3f6758;border-color:#35594c;color:#fffdf8}',
  '.v10-badge.mut{background:#f6e7ee;border-color:#dcb5c6;color:#8c3558}',
  '.v10-badge.strong{background:#fff0e6;border-color:#e0b28f;color:#8c4a20}',
  '.v10-badge.oath{background:#fff4e6;border-color:#e0b98a;color:#8a5a1e}',
  '.v10-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}',
  '.v10-event .v10-actions{margin-top:5px}',
  '.v10-small{font-size:10.5px;color:#8a7a62}'
].join('');
function ensureStyles(){
  if(typeof document === 'undefined' || !document.getElementById) return;
  if(document.getElementById('v10PeopleStyles')) return;
  const st = document.createElement('style');
  st.id = 'v10PeopleStyles';
  st.textContent = STYLE;
  document.head.appendChild(st);
}
function btn(act, label, id, arg, cls){
  return '<button type="button" class="v8-btn v10-btn' + (cls ? ' ' + cls : '') + '" data-v10p="' + esc(act) + '"' +
    (id !== undefined && id !== null && id !== '' ? ' data-id="' + esc(id) + '"' : '') +
    (arg !== undefined && arg !== null && arg !== '' ? ' data-arg="' + esc(arg) + '"' : '') +
    '>' + esc(label) + '</button>';
}
function barHtml(v, cls){
  return '<span class="v10bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + clamp(Math.round(num(v, 0)), 0, 100) + '%"></i></span>';
}
function npcCardHtml(s, x, p){
  if(!p.known){
    return '<div class="v8-card v10-card v10-row"><div class="v10-row-main"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + ' · ' + esc(p.stance) + ' · ' + esc(p.loc) + '</span></div>' + btn('meet', '结识', p.id) + '</div>';
  }
  const bio = biography(s, p.id);
  const evs = eventsFor(s, p.id).filter(function(e){ return e.available; });
  let html = '<details class="v8-card v10-card" data-npc="' + esc(p.id) + '"><summary><b>' + esc(p.name) + '</b><small>' + esc(p.role) + ' · ' + esc(p.faction) + ' · ' + esc(p.realmName) + '</small><span>' + (p.alive ? '在世' : '已故') + (p.romanceable ? ' · 可结缘' : '') + '</span></summary>';
  html += '<div class="v8-meta">' + esc(p.bio) + '</div>';
  html += '<div class="v10-kv"><span>立场</span>' + esc(p.stance) + '<span>年龄</span>' + p.age + ' 岁<span>天赋</span>' + esc(p.talent) + '<span>体质</span>' + esc(p.constitution) + '<span>血脉</span>' + esc(p.bloodline) + '</div>';
  html += '<div class="v8-meta">性格：' + esc(p.personality.join('、')) + ' · 看重：' + esc(p.values.join('、')) + '</div>';
  html += '<div class="v8-meta">目标：' + esc(p.goal) + '</div>';
  html += '<div class="v8-meta">秘密：' + esc(p.secret) + '</div>';
  html += '<div class="v8-meta">近况：' + esc(p.status || '暂无消息') + ' · 战力 ' + p.power + (p.master ? ' · 师从 ' + esc(npcName(p.master)) : '') + (p.allies.length ? ' · 盟友 ' + esc(p.allies.map(npcName).join('、')) : '') + (p.founded ? ' · 创立「' + esc(p.founded) + '」' : '') + '</div>';
  const tl = bio && bio.timeline ? bio.timeline.slice(0, 4) : [];
  if(tl.length) html += '<div class="v10-timeline">' + tl.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div>';
  if(evs.length){
    evs.forEach(function(ev){
      html += '<div class="v10-event"><b>' + esc(ev.title) + '</b><div class="v8-meta">' + esc(ev.text) + '</div><div class="v10-actions">' + ev.choices.map(function(c, i){ return btn('event', c.t, ev.id, i); }).join('') + '</div></div>';
    });
  }
  if(p.romanceable){
    const b = x.bonds[p.id];
    html += '<div class="v10-actions">' + (!b ? btn('meetBond', '初遇（开启情缘）', p.id, null, 'primary') : btn('openBonds', '查看情缘', p.id, null, 'primary')) + '</div>';
  }
  html += '</details>';
  return html;
}
function peopleHtml(s, x){
  const now = nowMonth(s);
  const rows = roster(s);
  const known = rows.filter(function(p){ return p.known; });
  const unknown = rows.filter(function(p){ return !p.known; });
  let html = '<div class="v10-note">每个人都有自己的修炼、师承、盟友、野心与秘密；即使你不插手，他们的人生也会继续。点开卡片可看生平、专属事件与近况。</div>';
  html += '<div class="v10-actions">' + btn('meetRandom', '红尘偶遇一人', null, null, 'primary') + '<span class="v10-small">已结识 ' + known.length + ' / ' + rows.length + '</span></div>';
  html += '<div class="v10-section"><h3 class="v9-h">已结识人物（' + known.length + '）</h3>' + (known.length ? known.map(function(p){ return npcCardHtml(s, x, p); }).join('') : '<div class="v8-note">还没有结识任何人。点上方「红尘偶遇」或从下方名册中结识。</div>') + '</div>';
  if(unknown.length){
    html += '<details class="v10-form"><summary><b>红尘名册 · 尚未结识（' + unknown.length + '）</b></summary><div class="v10-section" style="margin-top:6px">' + unknown.map(function(p){ return npcCardHtml(s, x, p); }).join('') + '</div></details>';
  }
  return html;
}
function lettersHtml(s, x){
  const unread = x.letters.filter(function(l){ return !l.read; }).length;
  const rows = x.letters.slice().reverse().map(function(l){
    const def = NPC_BY_ID[l.from];
    const name = def ? def.name : (l.from.indexOf('cross_') === 0 ? '前世故人' : '故人');
    let html = '<div class="v8-card v10-card v10-letter' + (l.read ? '' : ' unread') + '"><div class="v8-card-head"><b>' + esc(l.title) + '</b><span>' + esc(name) + ' · 第 ' + l.at + ' 月</span></div>';
    if(l.read) html += '<div class="v8-meta">' + esc(l.text) + '</div>';
    html += '<div class="v10-actions">';
    if(!l.read) html += btn('readLetter', '拆阅', l.id, null, 'primary');
    else if(!l.done){
      if(l.kind === 'cross') html += btn('respond', '把记忆收好', l.id, 0);
      else if(l.kind === 'misunderstand') html += btn('respond', '回信约见', l.id, 1, 'primary') + btn('respond', '暂不理会', l.id, 0);
      else if(l.kind === 'gift') html += btn('respond', '回礼道谢', l.id, 1) + btn('respond', '婉拒', l.id, 0);
      else html += btn('respond', '答应', l.id, 1, 'primary') + btn('respond', '婉拒', l.id, 0);
    } else html += '<span class="v10-small">已有回音</span>';
    html += '</div></div>';
    return html;
  }).join('');
  return '<div class="v10-section"><h3 class="v9-h">来信 · 主动传讯（未读 ' + unread + '）</h3>' + (rows || '<div class="v8-note">还没有人给你传讯。与可结缘人物相识后，对方会主动来信、赠宝、邀你闭关或在危难时求助。</div>') + '</div>';
}
function bondCardHtml(s, x, def, b){
  const pb = publicBond(def, b, x, s);
  const now = nowMonth(s);
  const dyn = npcDynOf(x, def.id);
  let html = '<div class="v8-card v10-card v10-bond" data-bond="' + esc(def.id) + '">';
  html += '<div class="v8-card-head"><b>' + esc(def.name) + '</b><span>' + esc(def.role) + ' · ' + esc(pb.stageName) + (b.broken ? ' · 已决裂' : '') + '</span></div>';
  if(!dyn.alive){ html += '<div class="v10-warn">「' + esc(def.name) + '」已经不在人世，这段情缘只能留在回忆里。</div></div>'; return html; }
  html += '<div class="v10-stages">' + STAGES.map(function(st, i){
    const cls = i === b.stage && !b.broken ? ' on' : (i < b.stage ? ' done' : '');
    return '<span class="v10-stage' + cls + (b.broken && i >= b.preBreak ? ' broken' : '') + '">' + esc(st) + '</span>';
  }).join('') + '</div>';
  html += '<div class="v8-meta">契合 ' + Math.round(b.compat) + ' ' + barHtml(b.compat, 'green') + ' 信任 ' + Math.round(b.trust) + ' ' + barHtml(b.trust, 'gold') + '</div>';
  html += '<div class="v8-meta">情意 ' + Math.round(b.affection) + ' ' + barHtml(b.affection, 'pink') + ' 醋意 ' + Math.round(b.jealous) + ' ' + barHtml(b.jealous) + '</div>';
  const need = def.romance.criteria;
  const hasDeed = !!b.deed[def.romance.deed];
  html += '<div class="v10-note">择偶条件：契合 ≥ ' + need.compat + ' · 信任 ≥ ' + need.trust + ' · 事迹「' + esc(def.romance.deedName) + '」' + (hasDeed ? ' ✓' : '（未完成）') + '<br>看重：' + esc(def.values.join('、')) + ' · 反感：' + esc(def.romance.dislikes.join('、')) + ' · 送礼只增情意，不能代替交心。</div>';
  if(b.broken){
    html += '<div class="v10-warn">你们因旧事决裂。' + (pb.canReunion ? '彼此都已冷静，可以重逢了。' : '需冷静至第 ' + (b.brokenAt + 2) + ' 月后方可重逢。') + '</div>';
    html += '<div class="v10-actions">' + (pb.canReunion ? btn('reunion', '重逢', def.id, null, 'primary') : '') + '</div>';
  } else {
    html += '<div class="v10-story"><b>' + esc(pb.storyTitle) + '</b>' + esc(pb.storyText) + '</div>';
    const evs = eventsFor(s, def.id).filter(function(e){ return e.available; });
    evs.forEach(function(ev){
      html += '<div class="v10-event"><b>' + esc(ev.title) + '</b><div class="v8-meta">' + esc(ev.text) + '</div><div class="v10-actions">' + ev.choices.map(function(c, i){ return btn('event', c.t, ev.id, i); }).join('') + '</div></div>';
    });
    html += '<div class="v10-actions">';
    if(b.stage === 0){
      html += '<div class="v10-event" style="width:100%"><b>试探 · ' + esc(def.name) + '</b><div class="v8-meta">' + esc(def.romance.probe.q) + '</div><div class="v10-actions">' + def.romance.probe.options.map(function(o, i){ return btn('probe', o[0], def.id, i); }).join('') + '</div></div>';
    } else if(b.stage === 1){
      html += btn('journey', '同行（20 灵石）', def.id, null, 'primary') + btn('gift', '送礼（30 灵石）', def.id);
    } else if(b.stage === 2){
      html += btn('trust', '托付信任', def.id, null, 'primary') + btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id) + btn('rescue', '危难救援', def.id);
    } else if(b.stage === 3){
      html += '<div class="v10-note" style="width:100%">心结将在第 ' + Math.max(now + 1, b.misAt || (now + 1)) + ' 月前后浮现，届时需当面解开。</div>' + btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id);
    } else if(b.stage === 4){
      html += '<div class="v10-event" style="width:100%"><b>误解 · 如何解开</b><div class="v8-meta">' + esc(def.romance.reconcile.q) + '</div><div class="v10-actions">' + def.romance.reconcile.options.map(function(o, i){ return btn('reconcile', o[0], def.id, i); }).join('') + '</div></div>';
    } else if(b.stage === 5){
      html += btn('confess', '告白', def.id, null, 'primary') + btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id) + btn('rescue', '危难救援', def.id);
    } else if(b.stage === 6){
      html += btn('form', '结缘（300 灵石）', def.id, null, 'primary') + btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id) + btn('rescue', '危难救援', def.id);
    } else if(b.stage === 7){
      html += btn('lifeDeath', '生死相随（气血 -15）', def.id, null, 'primary') + btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id) + btn('rescue', '危难救援', def.id) + btn('soothe', '安抚醋意（10 灵石）', def.id);
    } else {
      html += btn('seclude', '共同闭关', def.id) + btn('gift', '送礼（30 灵石）', def.id) + btn('rescue', '危难救援', def.id) + btn('soothe', '安抚醋意（10 灵石）', def.id);
    }
    if(b.stage >= 1 && b.stage !== 3 && b.stage !== 4) html += btn('breakup', '决裂', def.id, null, 'danger');
    html += '</div>';
  }
  const hist = arr(b.history).slice(-4).reverse();
  if(hist.length) html += '<div class="v10-timeline">' + hist.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div>';
  html += '</div>';
  return html;
}
function bondsHtml(s, x){
  let html = lettersHtml(s, x);
  if(!isAdultPlayer(s)) html += '<div class="v10-warn">双方成年后方可开启恋爱与结缘内容。当前年龄未满 18 岁。</div>';
  const met = [];
  const unmet = [];
  DATA.ROMANCEABLES.forEach(function(def){
    const b = x.bonds[def.id];
    if(b) met.push(def); else unmet.push(def);
  });
  html += '<div class="v10-section"><h3 class="v9-h">情缘录（' + met.length + ' / ' + DATA.ROMANCEABLES.length + '）</h3>';
  html += (met.length ? met.map(function(def){ return bondCardHtml(s, x, def, x.bonds[def.id]); }).join('') : '<div class="v8-note">还没有初遇任何可结缘人物。可以从下方名册初遇，或先在「人物志」里结识对方。</div>');
  html += '</div>';
  if(unmet.length){
    html += '<details class="v10-form"><summary><b>可结缘人物名册 · 尚未初遇（' + unmet.length + '）</b></summary><div class="v10-section" style="margin-top:6px">';
    unmet.forEach(function(def){
      const now = nowMonth(s);
      const adult = bothAdults(s, x, def, now);
      const dyn = npcDynOf(x, def.id);
      html += '<div class="v8-card v10-card v10-row"><div class="v10-row-main"><b>' + esc(def.name) + '</b><span>' + esc(def.role) + ' · ' + esc(def.stance) + ' · ' + def.age + ' 岁 · 看重 ' + esc(def.values.join('、')) + (dyn.alive ? '' : ' · 已故') + '</span></div>' +
        (dyn.alive && adult ? btn('meetBond', '初遇', def.id) : '<span class="v10-small">' + (dyn.alive ? '未成年不可结缘' : '已故') + '</span>') + '</div>';
    });
    html += '</div></details>';
  }
  return html;
}
function familyMemberHtml(s, x, fam, m){
  const isHead = m.id === fam.head;
  const isHeir = m.id === fam.heir;
  const adult = m.ageMonths >= 216;
  const cls = 'v10-member' + (isHead ? ' head' : '') + (isHeir ? ' heir' : '') + (m.alive === 0 ? ' dead' : '');
  let html = '<div class="' + cls + '" data-member="' + esc(m.id) + '"><div class="v10-member-head"><b>' + esc(m.name) + '</b>';
  if(isHead) html += '<span class="v10-badge head">家主</span>';
  if(isHeir) html += '<span class="v10-badge heir">继承人</span>';
  html += '<span class="v10-badge">' + esc(m.role) + '</span>';
  if(m.mutation) html += '<span class="v10-badge mut">血脉变异</span>';
  if(m.alive === 0) html += '<span class="v10-badge">已故</span>';
  html += '</div>';
  html += '<div class="v8-meta">' + Math.floor(m.ageMonths / 12) + ' 岁 · ' + esc(m.bloodline) + ' · ' + esc(m.talent) + ' · ' + esc(m.constitution) + ' · 战力 ' + m.power + ' · ' + esc(DATA.REALM_NAMES[clamp(m.realm, 0, 9)]) + '</div>';
  html += '<div class="v8-meta">性格：' + esc(m.personality.join('、')) + ' · 潜力 ' + m.potential + ' · 忠诚 ' + m.loyalty + (m.note ? ' · ' + esc(m.note) : '') + '</div>';
  if(m.alive !== 0){
    html += '<div class="v10-actions">';
    if(!adult && !isHead){
      html += FOCI.map(function(f){ return btn('raise', '培养·' + f, m.id, f); }).join('');
    }
    if(!isHead){
      html += btn('allocate', '分灵石', m.id, 'stones') + btn('allocate', '分丹药', m.id, 'pill') + btn('allocate', '分功法', m.id, 'manual');
      if(adult){
        if(!isHeir && (m.role === '后辈' || m.role === '成年族人')) html += btn('setHeir', '立为继承人', m.id);
        if(!m.spouse && (m.role === '后辈' || m.role === '成年族人')) html += btn('marry', '联姻', m.id);
      }
    }
    html += '</div>';
  }
  html += '</div>';
  return html;
}
function familyHtml(s, x){
  const fam = famOf(s, x);
  if(!fam.founded){
    let html = '<div class="v10-note">立族需成年并消耗 500 灵石：可建祖地、定家规、生养后代、继承血脉与体质，也可能出现变异。后代可培养、分资源、联姻与立储。</div>';
    html += '<div class="v10-form"><label class="v10-small">家族名号</label><input id="v10FamilyName" class="v10-input" maxlength="12" placeholder="如：苏氏" value="' + esc((String(s.name || '尘').trim().slice(0, 1) || '尘') + '氏') + '">';
    html += '<label class="v10-small">开族家规</label><select id="v10FamilyRule" class="v10-input">' + DATA.FAMILY_RULES.map(function(r){ return '<option value="' + esc(r.id) + '">' + esc(r.name) + ' · ' + esc(r.desc) + '</option>'; }).join('') + '</select>';
    html += '<div class="v10-actions">' + btn('foundFamily', '立族（500 灵石）', null, null, 'primary') + '</div></div>';
    html += '<div class="v10-section"><h3 class="v9-h">可选家规</h3>' + DATA.FAMILY_RULES.map(function(r){ return '<div class="v10-tl"><span>' + esc(r.name) + '</span>' + esc(r.desc) + '</div>'; }).join('') + '</div>';
    return html;
  }
  const st = familyStatus(s);
  let html = '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(st.name) + '</b><span>' + esc(st.tier) + ' · 第 ' + st.gen + ' 代</span></div>';
  html += '<div class="v10-chips"><span class="v10-chip">声望 ' + st.prestige + '</span><span class="v10-chip">祖地 Lv.' + st.land + '</span><span class="v10-chip">家规 ' + esc(st.ruleName) + '</span><span class="v10-chip">岁入 ' + st.income + ' 灵石</span><span class="v10-chip">内争 ' + Math.round(st.tension) + '</span><span class="v10-chip">族人 ' + st.living + '</span></div>';
  html += '<div class="v8-meta">家主：' + esc(st.head || '无') + ' · 继承人：' + esc(st.heir || '未立') + ' · 联姻 ' + st.alliances + ' 族 · 趋势 ' + (st.trend >= 0 ? '+' : '') + st.trend + '</div>';
  html += '<div class="v8-meta">家规效果：' + esc(st.ruleDesc) + '</div>';
  html += '<div class="v10-actions">' + btn('upgradeLand', '扩建祖地', null, null, 'primary') + btn('tryChild', '生养后代（50 灵石）', null, null, 'primary') + (st.heirId ? btn('nextGeneration', '传位给继承人', null, null, 'primary') : '') + '</div>';
  html += '<div class="v10-form" style="margin-top:6px"><label class="v10-small">更换家规（30 灵石）</label><select id="v10FamilyRule2" class="v10-input">' + DATA.FAMILY_RULES.map(function(r){ return '<option value="' + esc(r.id) + '"' + (r.id === st.rules[0] ? ' selected' : '') + '>' + esc(r.name) + ' · ' + esc(r.desc) + '</option>'; }).join('') + '</select><div class="v10-actions">' + btn('changeRule', '改立家规') + '</div></div>';
  html += '</div>';
  const openSt = arr(fam.struggles).slice().reverse().find(function(v){ return v && !v.resolved; });
  if(openSt){
    html += '<div class="v10-warn"><b>' + esc(openSt.title) + '</b>：' + esc(openSt.text) + '<div class="v10-actions">' + openSt.options.map(function(o, i){ return btn('struggle', o, null, i); }).join('') + '</div></div>';
  }
  const tree = familyTree(s);
  html += '<div class="v10-section"><h3 class="v9-h">家族树 · 世代传承</h3><div class="v10-tree">';
  tree.gens.forEach(function(g){
    html += '<div class="v10-gen"><div class="v10-gen-label">第 ' + g.gen + ' 代</div><div class="v10-gen-members">' + g.members.map(function(mm){ const raw = famMember(fam, mm.id); return raw ? familyMemberHtml(s, x, fam, raw) : ''; }).join('') + '</div></div>';
  });
  html += '</div></div>';
  if(tree.alliances.length){
    html += '<div class="v10-section"><h3 class="v9-h">联姻盟友</h3>' + tree.alliances.map(function(a){ return '<div class="v10-tl"><span>' + esc(a.name || npcName(a.npcId)) + '</span>与「' + esc((famMember(fam, a.via) || {}).name || '族人') + '」联姻，第 ' + a.since + ' 月结盟。</div>'; }).join('') + '</div>';
  }
  if(st.history.length){
    html += '<div class="v10-section"><h3 class="v9-h">家族大事记</h3><div class="v10-timeline">' + st.history.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div></div>';
  }
  return html;
}
function masterHtml(s, x){
  let html = '';
  if(trialFor && NPC_BY_ID[trialFor]){
    const tr = masterTrial(s, trialFor);
    if(tr.ok){
      html += '<div class="v10-form"><b>拜师考验 · ' + esc(tr.name) + '</b><div class="v8-meta">' + esc(tr.question) + '（拜师礼 50 灵石）</div><div class="v10-actions">' + tr.options.map(function(o, i){ return btn('trialAnswer', o.t, tr.npcId, i); }).join('') + btn('trialCancel', '再想想', null, null) + '</div></div>';
    } else {
      trialFor = '';
      html += '<div class="v10-warn">' + esc(tr.msg || '眼下无法拜师') + '</div>';
    }
  }
  const list = arr(x.master && x.master.disciples);
  html += '<div class="v10-section"><h3 class="v9-h">门下弟子（' + list.length + ' / ' + CAP.disciples + '）</h3>';
  if(!list.length) html += '<div class="v8-note">还没有弟子。可从下方候选名册中发起拜师考验；弟子培养得当，实力可以超过你，并在你落难时反过来护你。</div>';
  list.forEach(function(d){
    const strong = d.power > playerPower(s);
    let card = '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(d.name) + '</b><span>' + esc(d.stage) + ' · ' + esc(DATA.REALM_NAMES[clamp(d.realm, 0, 9)]) + '</span></div>';
    card += '<div class="v8-meta">战力 ' + d.power + '（你 ' + playerPower(s) + '）' + (strong ? ' <span class="v10-badge strong">强过师尊</span>' : '') + (d.mantle ? ' <span class="v10-badge oath">衣钵传人</span>' : '') + ' · 忠诚 ' + d.loyalty + '</div>';
    card += '<div class="v10-actions">';
    if(d.stage !== '反目'){
      card += btn('train', '指点·修炼', d.id, '修炼') + btn('train', '指点·实战', d.id, '实战') + btn('train', '指点·悟道', d.id, '悟道');
      if(d.stage === '成长') card += btn('graduate', '准其出师', d.id, null, 'primary');
      if(d.stage === '出师' && !d.mantle) card += btn('inherit', '传以衣钵', d.id, null, 'primary');
      card += btn('fallout', '师徒反目', d.id, null, 'danger');
    } else {
      card += btn('reconcileDisciple', '登门和解（80 灵石）', d.id, null, 'primary');
    }
    card += '</div>';
    const hs = arr(d.history).slice(-3).reverse();
    if(hs.length) card += '<div class="v10-timeline">' + hs.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div>';
    card += '</div>';
    html += card;
  });
  html += '</div>';
  const cands = masterCandidates(s);
  if(cands.length){
    html += '<details class="v10-form"><summary><b>可收弟子候选（' + cands.length + '）</b></summary><div class="v10-section" style="margin-top:6px">';
    cands.forEach(function(c){
      html += '<div class="v8-card v10-card v10-row"><div class="v10-row-main"><b>' + esc(c.name) + '</b><span>' + esc(c.role) + ' · ' + c.age + ' 岁 · ' + esc(c.realmName) + ' · ' + esc(c.talent) + ' · 看重 ' + esc(c.values.join('、')) + '</span></div>' + btn('trial', '拜师考验（50 灵石）', c.id) + '</div>';
    });
    html += '</div></details>';
  }
  const bros = arr(x.brothers);
  html += '<div class="v10-section"><h3 class="v9-h">结拜兄弟（' + bros.length + ' / ' + CAP.brothers + '）</h3>';
  if(!bros.length) html += '<div class="v8-note">还没有结拜兄弟。成年且已结识的人物可焚香结拜，共历出生入死后成为生死兄弟。</div>';
  bros.forEach(function(b){
    html += '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(b.name) + '</b><span>' + (b.alive === 0 ? '已故' : (b.oath ? '生死兄弟' : '结拜兄弟')) + ' · 忠诚 ' + Math.round(b.loyalty) + '</span></div>';
    html += '<div class="v10-actions">' + (b.alive !== 0 ? btn('feast', '设宴聚饮（20 灵石）', b.id) + (!b.oath ? btn('brotherTrial', '出生入死（气血 -15）', b.id, null, 'primary') : '') : '') + '</div></div>';
  });
  const bcands = brotherCandidates(s);
  if(bcands.length){
    html += '<details class="v10-form"><summary><b>可结拜人选（' + bcands.length + '）</b></summary><div class="v10-section" style="margin-top:6px">';
    bcands.forEach(function(c){
      html += '<div class="v8-card v10-card v10-row"><div class="v10-row-main"><b>' + esc(c.name) + '</b><span>' + esc(c.role) + ' · ' + c.age + ' 岁 · ' + esc(c.realmName) + ' · 看重 ' + esc(c.values.join('、')) + '</span></div>' + btn('swear', '焚香结拜（50 灵石）', c.id) + '</div>';
    });
    html += '</div></details>';
  }
  html += '</div>';
  const mh = arr(x.master && x.master.history).slice(-5).reverse();
  if(mh.length) html += '<div class="v10-section"><h3 class="v9-h">师门记事</h3><div class="v10-timeline">' + mh.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div></div>';
  return html;
}
function rivalsHtml(s, x){
  let html = '<div class="v10-note">宿敌会记住每一次失败，针对你苦修、抢夺机缘，甚至联合其他仇家。你可以决斗、智取、谈判化解或暗中布局。</div>';
  const list = rivalList(s);
  html += '<div class="v10-section"><h3 class="v9-h">宿敌录（' + list.length + ' / ' + CAP.rivals + '）</h3>';
  if(!list.length) html += '<div class="v8-note">眼下没有宿敌。可在下方名册中主动结怨，或在击败对手后由系统记仇。</div>';
  list.forEach(function(r){
    html += '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(r.name) + '</b><span>' + esc(r.role) + ' · ' + esc(r.status) + '</span></div>';
    html += '<div class="v8-meta">败于你手 ' + r.defeats + ' 次 · 恨意 ' + Math.round(r.grudge) + ' / 100 · 战力 ' + r.power + '（你 ' + playerPower(s) + '）' + (r.alliedNames.length ? ' · 同伙：' + esc(r.alliedNames.join('、')) : '') + ' · 出手 ' + r.schemes + ' 次</div>';
    html += '<div class="v10-actions">' + btn('duel', '力战决斗', r.id, null, 'primary') + btn('duelWit', '智取', r.id) + btn('talk', '备礼谈判（50 灵石）', r.id) + btn('scheme', '暗中布局（30 灵石）', r.id) + btn('schemeNow', '观其出手', r.id) + '</div>';
    if(r.history.length) html += '<div class="v10-timeline">' + r.history.map(function(h){ return '<div class="v10-tl"><span>第 ' + h.at + ' 月 · ' + esc(h.tag) + '</span>' + esc(h.text) + '</div>'; }).join('') + '</div>';
    html += '</div>';
  });
  html += '</div>';
  const known = roster(s).filter(function(p){ return p.known && p.alive && !list.some(function(r){ return r.npcId === p.id; }); }).slice(0, 12);
  if(known.length){
    html += '<details class="v10-form"><summary><b>主动结怨（选择一位在世故人）</b></summary><div class="v10-section" style="margin-top:6px">' + known.map(function(p){
      return '<div class="v8-card v10-card v10-row"><div class="v10-row-main"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + ' · ' + esc(p.stance) + ' · 战力 ' + p.power + '</span></div>' + btn('addRival', '结怨', p.id) + '</div>';
    }).join('') + '</div></details>';
  }
  return html;
}
function crossHtml(s, x){
  const list = crossList(s);
  const active = list.filter(function(c){ return c.status === '进行中'; });
  const avail = list.filter(function(c){ return c.status === '可遇'; });
  const done = list.filter(function(c){ return c.status === '圆满' || c.status === '释然'; });
  const hidden = list.filter(function(c){ return c.status === '未显' || c.status === '错过'; });
  let html = '<div class="v10-note">当前第 ' + x.cross.lifeNo + ' 世。前世故人有机会在下一世以完全不同的身份重新出现，续写未了情缘。每次转世或推演下一世，都会从 ' + CROSS.length + ' 段跨世因果中显化数段。</div>';
  html += '<div class="v10-actions">' + btn('nextLife', '推演下一世情缘（不损当前修为）', null, null, 'primary') + '<span class="v10-small">已圆满 ' + done.length + ' / ' + CROSS.length + '</span></div>';
  if(active.length){
    html += '<div class="v10-section"><h3 class="v9-h">正在续写的前世因果</h3>';
    active.forEach(function(c){
      html += '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(c.title) + '</b><span>第 ' + c.beat + ' / ' + c.endings.good.minScore + ' 分</span></div>';
      html += '<div class="v10-story"><b>前世 · ' + esc(c.past.name) + '（' + esc(c.past.role) + '）</b>' + esc(c.past.story) + '</div>';
      html += '<div class="v10-story"><b>今生 · ' + esc(c.present.name) + '（' + esc(c.present.role) + '）</b>' + esc(c.present.diff) + '</div>';
      if(c.current){
        html += '<div class="v10-event"><b>' + esc(c.current.title) + '</b><div class="v8-meta">' + esc(c.current.text) + '</div><div class="v10-actions">' + c.current.choices.map(function(ch, i){ return btn('cross', ch.t, c.id, i); }).join('') + '</div></div>';
      }
      html += '</div>';
    });
    html += '</div>';
  }
  if(avail.length){
    html += '<div class="v10-section"><h3 class="v9-h">前世故人已现身</h3>';
    avail.forEach(function(c){
      html += '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(c.title) + '</b><span>可应缘</span></div>';
      html += '<div class="v8-meta">前世：' + esc(c.past.name) + '（' + esc(c.past.role) + '） → 今生：' + esc(c.present.name) + '（' + esc(c.present.role) + '）</div>';
      html += '<div class="v8-meta">' + esc(c.present.diff) + '</div>';
      html += '<div class="v10-actions">' + btn('triggerCross', '应缘相见', c.id, null, 'primary') + '</div></div>';
    });
    html += '</div>';
  }
  if(done.length){
    html += '<div class="v10-section"><h3 class="v9-h">已了结的跨世情缘（' + done.length + '）</h3>';
    done.forEach(function(c){
      html += '<div class="v8-card v10-card"><div class="v8-card-head"><b>' + esc(c.title) + '</b><span>' + esc(c.ending) + ' · ' + esc(c.status) + '</span></div>';
      html += '<div class="v8-meta">' + esc(c.past.name) + ' → ' + esc(c.present.name) + '（' + esc(c.present.role) + '） · 因果分 ' + c.score + '</div></div>';
    });
    html += '</div>';
  }
  if(hidden.length){
    html += '<details class="v10-form"><summary><b>尚未显化的因果（' + hidden.length + '）</b></summary><div class="v10-section" style="margin-top:6px">' + hidden.map(function(c){
      return '<div class="v10-tl"><span>' + esc(c.title) + '</span>前世' + esc(c.past.role) + '「' + esc(c.past.name) + '」的因果尚未在此世显化。</div>';
    }).join('') + '</div></details>';
  }
  return html;
}
function panelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const x = ensure(s);
  const sum = summary(s);
  const tab = TABS.some(function(t){ return t[0] === currentTab; }) ? currentTab : 'people';
  let body = '';
  if(tab === 'bonds') body = bondsHtml(s, x);
  else if(tab === 'family') body = familyHtml(s, x);
  else if(tab === 'master') body = masterHtml(s, x);
  else if(tab === 'rivals') body = rivalsHtml(s, x);
  else if(tab === 'cross') body = crossHtml(s, x);
  else body = peopleHtml(s, x);
  return '<section class="v10-panel" data-v10tab="' + tab + '">' +
    '<div class="v10-top"><b>人物生态 · 情感资料录</b><div class="v10-chips"><span class="v10-chip">' + esc(sum.line) + '</span></div><div class="v8-meta">' + esc(sum.detail) + '</div></div>' +
    '<nav class="v10-tabs">' + TABS.map(function(t){ return '<button type="button" class="v10-tab' + (t[0] === tab ? ' on' : '') + '" data-v10p="tab" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</nav>' +
    body + '</section>';
}

/* ==================== 月度推进 / 可见性 / 面板交互 ==================== */
function tick(s, now){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  const x = ensure(s);
  const m = Math.max(1, Math.round(num(now, nowMonth(s))));
  if(x.lastTick >= m) return 0;
  x.lastTick = m;
  const seed = seedOf(s);
  let changed = 0;
  changed += simulateNpcMonth(s, x, m, seed);
  changed += tickBonds(s, x, m, seed);
  changed += tickFamily(s, x, m, seed);
  changed += tickDisciples(s, x, m, seed);
  changed += tickBrothers(s, x, m, seed);
  changed += tickRivals(s, x, m, seed);
  changed += tickCross(s, x, m, seed);
  return changed;
}
function visible(s){
  s = stateNow(s);
  if(!s || !s.created) return false;
  const x = ensure(s);
  if(Object.keys(x.known || {}).length || Object.keys(x.bonds || {}).length) return true;
  if(x.family && x.family.founded) return true;
  if(arr(x.master && x.master.disciples).length || arr(x.brothers).length || arr(x.rivals).length) return true;
  if(nowMonth(s) >= 2) return true;
  try {
    const c = s.v9Crew;
    if(c && (arr(c.reds).length || arr(c.followers).length || arr(c.disciples).length)) return true;
  } catch(_){}
  try {
    const p = s.v8Bonds && s.v8Bonds.people;
    if(p && Object.keys(p).length) return true;
  } catch(_){}
  return false;
}
function openPanel(tab){
  const s = stateNow();
  if(!s || !s.created) return false;
  if(tab && TABS.some(function(t){ return t[0] === tab; })) currentTab = tab;
  ensureStyles();
  const html = panelHtml(s);
  if(window.openModal){
    window.openModal('<div class="modal-head"><h2>人物生态 · 情感资料录</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="people">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起人物录</button></div>', false);
  }
  return true;
}
function refreshPanel(){
  const s = stateNow();
  if(!s) return false;
  const body = document.querySelector('#modalRoot .modal-body[data-v10panel="people"]');
  if(!body) return false;
  const top = body.scrollTop;
  body.innerHTML = panelHtml(s);
  body.scrollTop = top;
  safe(function(){ if(typeof saveState === 'function') saveState(); });
  return true;
}
function toastResult(res){
  const text = res && res.ok ? (res.text || '成了') : (res && res.msg ? res.msg : '这件事没成');
  safe(function(){ if(typeof toast === 'function') toast(String(text).slice(0, 72)); });
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-v10open],[data-v10p]') : null;
  if(!el || el.disabled) return;
  if(el.hasAttribute('data-v10open')){
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    openPanel();
    return;
  }
  const act = el.getAttribute('data-v10p') || '';
  const id = el.getAttribute('data-id') || '';
  const arg = el.getAttribute('data-arg') || '';
  const tab = el.getAttribute('data-tab') || '';
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  const s = stateNow();
  if(!s) return;
  if(act === 'tab'){ currentTab = TABS.some(function(t){ return t[0] === tab; }) ? tab : 'people'; refreshPanel(); return; }
  if(act === 'openBonds'){ currentTab = 'bonds'; refreshPanel(); return; }
  if(act === 'trial'){ trialFor = id; refreshPanel(); return; }
  if(act === 'trialCancel'){ trialFor = ''; refreshPanel(); return; }
  let res = null;
  try {
    if(act === 'meetRandom') res = meetRandom(s);
    else if(act === 'meet') res = meetNpc(s, id);
    else if(act === 'event') res = resolveEvent(s, id, parseInt(arg, 10) || 0);
    else if(act === 'meetBond') res = meetBond(s, id);
    else if(act === 'probe') res = bondProbe(s, id, parseInt(arg, 10) || 0);
    else if(act === 'journey') res = bondJourney(s, id);
    else if(act === 'trust') res = bondTrust(s, id);
    else if(act === 'reconcile') res = bondReconcile(s, id, parseInt(arg, 10) || 0);
    else if(act === 'confess') res = bondConfess(s, id);
    else if(act === 'form') res = bondForm(s, id);
    else if(act === 'lifeDeath') res = bondLifeDeath(s, id);
    else if(act === 'gift') res = bondGift(s, id);
    else if(act === 'seclude') res = bondSeclude(s, id);
    else if(act === 'rescue') res = bondRescue(s, id);
    else if(act === 'soothe') res = bondSoothe(s, id);
    else if(act === 'breakup') res = bondBreakup(s, id, '一时意气');
    else if(act === 'reunion') res = bondReunion(s, id);
    else if(act === 'readLetter') res = readLetter(s, id);
    else if(act === 'respond') res = respondLetter(s, id, arg === '1' || arg === 'true');
    else if(act === 'foundFamily'){
      const nameEl = document.getElementById('v10FamilyName');
      const ruleEl = document.getElementById('v10FamilyRule');
      res = foundFamily(s, nameEl ? nameEl.value : '', ruleEl ? ruleEl.value : 'zhongnuo');
    } else if(act === 'changeRule'){
      const ruleEl = document.getElementById('v10FamilyRule2');
      res = setFamilyRule(s, ruleEl ? ruleEl.value : 'zhongnuo');
    } else if(act === 'upgradeLand') res = upgradeLand(s);
    else if(act === 'tryChild') res = tryChild(s);
    else if(act === 'raise') res = raiseChild(s, id, arg);
    else if(act === 'allocate') res = allocateResource(s, id, arg);
    else if(act === 'setHeir') res = setHeir(s, id);
    else if(act === 'marry') res = arrangeMarriage(s, id);
    else if(act === 'struggle') res = resolveStruggle(s, parseInt(arg, 10) || 0);
    else if(act === 'nextGeneration') res = nextGeneration(s);
    else if(act === 'trialAnswer') res = resolveTrial(s, trialFor || id, parseInt(arg, 10) || 0);
    else if(act === 'train') res = trainDisciple(s, id, arg);
    else if(act === 'graduate') res = graduateDisciple(s, id);
    else if(act === 'inherit') res = inheritMantle(s, id);
    else if(act === 'fallout') res = discipleFallout(s, id);
    else if(act === 'reconcileDisciple') res = reconcileDisciple(s, id);
    else if(act === 'feast') res = brotherFeast(s, id);
    else if(act === 'brotherTrial') res = brotherTrial(s, id);
    else if(act === 'swear') res = swearBrother(s, id);
    else if(act === 'addRival') res = addRival(s, id, '主动结怨');
    else if(act === 'duel') res = rivalDuel(s, id, 'force');
    else if(act === 'duelWit') res = rivalDuel(s, id, 'wit');
    else if(act === 'talk') res = confrontRival(s, id, 'talk');
    else if(act === 'scheme') res = confrontRival(s, id, 'scheme');
    else if(act === 'schemeNow') res = rivalScheme(s, id);
    else if(act === 'triggerCross') res = triggerCross(s, id);
    else if(act === 'cross') res = advanceCross(s, id, parseInt(arg, 10) || 0);
    else if(act === 'nextLife') res = advanceLife(s);
  } catch(err){
    res = { ok:false, msg:'这一步没能走通' };
  }
  if(act === 'trialAnswer' && res && res.ok) trialFor = '';
  toastResult(res);
  if(res && res.ok) refreshPanel();
}

/* ==================== 与 V9Crew 既有班底互通 ==================== */
function onCrewInteract(s, who, action){
  s = stateNow(s);
  if(!s || !who || !who.name) return null;
  const def = DATA.ROMANCEABLES.find(function(d){ return d.id === who.sourceV10Id || d.name === who.name; });
  if(!def) return null;
  const x = ensure(s);
  const now = nowMonth(s);
  if(!bothAdults(s, x, def, now)) return null;
  let b = x.bonds[def.id];
  if(!b){
    if(action !== 'confess') return null;
    x.bonds[def.id] = normBond({ metAt:now, lastAt:now, letterAt:now + 6 });
    b = x.bonds[def.id];
  }
  if(action === 'talk'){
    b.affection = clamp(b.affection + 1, 0, 100);
    b.trust = clamp(b.trust + 1, 0, 100);
  } else if(action === 'gift'){
    b.affection = clamp(b.affection + 1, 0, 100);
  } else if(action === 'rescue'){
    b.trust = clamp(b.trust + 5, 0, 100);
    b.compat = clamp(b.compat + 3, 0, 100);
    b.flags.rescue = 1;
  } else if(action === 'soothe'){
    b.jealous = clamp(b.jealous - 15, 0, 100);
  } else if(action === 'confess'){
    b.stage = Math.max(b.stage, 7);
    b.flags.bonded = 1;
    b.flags.confessed = 1;
    b.broken = 0;
    b.brokenAt = 0;
    b.compat = Math.max(b.compat, def.romance.criteria.compat, 60);
    b.trust = Math.max(b.trust, def.romance.criteria.trust, 55);
    b.deed[def.romance.deed] = 1;
    b.affection = clamp(Math.max(b.affection, 80), 0, 100);
    if(!b.metAt) b.metAt = now;
    b.lastAt = now;
    markKnown(s, x, def.id, now);
    pushCap(b.history, { at:now, tag:'道侣', text:'你们结为道侣。' }, CAP.bondHistory);
    log(s, x, '道侣', '你与「' + def.name + '」结为道侣。');
  }
  b.lastAt = now;
  return b;
}

/* ==================== 统计 ==================== */
function stats(s){
  const constitutions = {};
  NPCS.forEach(function(n){ constitutions[n.constitution] = 1; });
  DATA.MUTATION_CONSTITUTIONS.forEach(function(c){ constitutions[c] = 1; });
  const out = {
    version:VERSION,
    npcs:NPCS.length,
    romanceables:DATA.ROMANCEABLES.length,
    otherNpcs:OTHER_NPCS.length,
    events:EVENTS.length,
    bondEvents:EVENTS.filter(function(e){ return e.kind === 'bond'; }).length,
    crossStories:CROSS.length,
    crossBeats:CROSS.reduce(function(a, c){ return a + c.beats.length; }, 0),
    bondStages:STAGES.length,
    storyStages:DATA.ROMANCEABLES.reduce(function(a, d){ return a + d.romance.story.length; }, 0),
    probeQuestions:DATA.ROMANCEABLES.length,
    familyRules:DATA.FAMILY_RULES.length,
    bloodlines:DATA.BLOODLINES.length,
    constitutions:Object.keys(constitutions).length,
    personalities:DATA.PERSONALITIES.length
  };
  if(s){
    const x = ensure(s);
    out.state = {
      known:Object.keys(x.known || {}).length,
      bonds:Object.keys(x.bonds || {}).length,
      letters:x.letters.length,
      unread:x.letters.filter(function(l){ return !l.read; }).length,
      eventsDone:Object.keys(x.eventsDone || {}).length,
      familyMembers:arr(x.family && x.family.members).length,
      disciples:arr(x.master && x.master.disciples).length,
      brothers:arr(x.brothers).length,
      rivals:arr(x.rivals).length,
      history:arr(x.history).length,
      npcSimulated:Object.keys(x.npcs || {}).length,
      lifeNo:x.cross ? x.cross.lifeNo : 1
    };
  }
  return out;
}

function boot(){
  safe(function(){
    if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
      V55Clock.registerStage('age', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tick(s, s.worldMonths);
      }, 'v10-people-tick');
    }
  });
  if(typeof document !== 'undefined' && document.addEventListener){
    if(!window.__v10ClickBound){
      window.__v10ClickBound = true;
      document.addEventListener('click', handleClick, true);
    }
  }
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
} else boot();

window.V10People = {
  version:VERSION,
  ensure:ensure, tick:tick, visible:visible, panelHtml:panelHtml, openPanel:openPanel,
  summary:summary, support:support, stats:stats, playerPower:playerPower,
  roster:roster, biography:biography, npcInfo:biography, meetNpc:meetNpc, encounter:meetNpc, meetRandom:meetRandom, forceAction:forceAction,
  eventsFor:eventsFor, resolveEvent:resolveEvent,
  bondList:bondList, meetBond:meetBond, bondProbe:bondProbe, bondJourney:bondJourney, bondTrust:bondTrust,
  bondReconcile:bondReconcile, bondConfess:bondConfess, bondForm:bondForm, bondLifeDeath:bondLifeDeath,
  bondGift:bondGift, bondSeclude:bondSeclude, bondRescue:bondRescue, bondSoothe:bondSoothe,
  bondBreakup:bondBreakup, bondReunion:bondReunion, readLetter:readLetter, respondLetter:respondLetter,
  foundFamily:foundFamily, upgradeLand:upgradeLand, setFamilyRule:setFamilyRule, tryChild:tryChild,
  raiseChild:raiseChild, allocateResource:allocateResource, setHeir:setHeir, arrangeMarriage:arrangeMarriage,
  resolveStruggle:resolveStruggle, familyStatus:familyStatus, familyTree:familyTree, nextGeneration:nextGeneration,
  masterCandidates:masterCandidates, masterTrial:masterTrial, resolveTrial:resolveTrial,
  trainDisciple:trainDisciple, graduateDisciple:graduateDisciple, inheritMantle:inheritMantle,
  discipleFallout:discipleFallout, reconcileDisciple:reconcileDisciple,
  brotherCandidates:brotherCandidates, swearBrother:swearBrother, brotherFeast:brotherFeast, brotherTrial:brotherTrial,
  rivalList:rivalList, addRival:addRival, recordDefeat:recordDefeat, rivalDuel:rivalDuel, rivalScheme:rivalScheme, confrontRival:confrontRival,
  crossList:crossList, crossStories:crossList, triggerCross:triggerCross, advanceCross:advanceCross, advanceLife:advanceLife,
  onCrewInteract:onCrewInteract,
  data:{ npcs:NPCS, events:EVENTS, cross:CROSS, stages:STAGES, rules:DATA.FAMILY_RULES }
};






})();
