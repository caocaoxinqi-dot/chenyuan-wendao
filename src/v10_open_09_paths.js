(function(root){
'use strict';

var VERSION = '10.0.0';
var MAX_DRAFTS = 8;
var MAX_OUTBOX = 80;
var MAX_CONSUMED = 240;
var MAX_EMITTED = 320;
var MAX_LOG = 60;
var SCHOOL_MASTERY_XP = 15;

var FALLBACK_SCHOOLS = [
  {id:'sword',name:'剑修'}, {id:'body',name:'体修'}, {id:'demon',name:'魔修'}, {id:'alchemy',name:'丹修'},
  {id:'talisman',name:'符修'}, {id:'formation',name:'阵修'}, {id:'beast',name:'御兽'}, {id:'ghost',name:'鬼修'},
  {id:'thunder',name:'雷修'}, {id:'poison',name:'毒修'}, {id:'time',name:'时间道'}, {id:'karma',name:'因果道'}
];

var CIRCULATIONS = [
  {id:'steady', name:'稳流', desc:'灵力 -2、神识 -1、冷却 -1；威力 -6%，无反噬。'},
  {id:'reverse', name:'逆运', desc:'威力 +18%；额外耗血 4%，未稳固时每次反噬 3% 气血并心魔 +1。'},
  {id:'cycling', name:'周天', desc:'灵力 -1、神识 -1；条件触发时返还 2 灵力与 1 神识；威力 +4%。'},
  {id:'resonant', name:'合鸣', desc:'本场用过至少两派功法时威力 +16%，否则 +4%。'},
  {id:'explosive', name:'爆燃', desc:'威力 +32%；额外耗血 5%、冷却 +1，未稳固时反噬 2% 气血。'}
];
var TRIGGERS = [
  {id:'active', name:'主动施展', desc:'任何时候可用，威力 +4%。', cap:3},
  {id:'enemyCharging', name:'敌方蓄力或爆发时', desc:'仅在敌方蓄力或即将爆发时可用，威力 +20%。', cap:3},
  {id:'enemyWeak', name:'敌方破绽暴露时', desc:'仅在敌方破绽暴露时可用，威力 +22%。', cap:3},
  {id:'lowHp', name:'自身气血不高于四成', desc:'仅在自身气血不高于四成时可用，威力 +16%。', cap:2},
  {id:'afterGuard', name:'守御之后', desc:'仅在防御或反击架势生效的回合可用，威力 +18%。', cap:3},
  {id:'enemyMarked', name:'敌方带有印记时', desc:'仅在敌方带有任意印记（或指定印记）时可用，威力 +16%。', cap:3}
];
var COST_PROFILES = [
  {id:'light', name:'轻耗', mp:4, spirit:0, cd:1, hpPct:0, desc:'灵力 4，冷却 1 回合'},
  {id:'balanced', name:'平耗', mp:8, spirit:2, cd:2, hpPct:0, desc:'灵力 8、神识 2，冷却 2 回合'},
  {id:'heavy', name:'重耗', mp:14, spirit:6, cd:3, hpPct:0, desc:'灵力 14、神识 6，冷却 3 回合'},
  {id:'blood', name:'血祭', mp:2, spirit:0, cd:2, hpPct:.08, desc:'灵力 2，耗血 8%，冷却 2 回合'}
];
var LOC_SCHOOLS = {
  qingshi:['formation','alchemy','talisman'], qingxi:['alchemy','beast','body'], luojing:['formation','karma','talisman'],
  huangsha:['body','poison','sword'], tianshu:['talisman','thunder','time','karma'], taiyi:['sword','formation'],
  danxia:['alchemy','talisman','poison'], wushi:['karma','formation','beast'], zhulin:['alchemy','beast','sword'],
  gujian:['sword','ghost','formation'], wanyao:['beast','poison','body'], tinglan:['alchemy','time','beast'],
  penglai:['alchemy','ghost','time'], guixu:['thunder','time','formation'], buzhai:['poison','beast','ghost'],
  yaoting:['beast','body','demon'], xuanbing:['body','sword','thunder'], hanyuan:['ghost','time','body'],
  leiyin:['karma','talisman','thunder'], xiuluo:['demon','body','poison'], youminghe:['ghost','demon','karma'],
  huangquan:['ghost','karma','time'], xingxu:['time','thunder','formation'], xianyun:['karma','time','sword']
};
var SCHOOL_RESOURCES = {
  sword:['ore','iron','hantie','xuantie','jade'], body:['blood','core','ore','dragon'],
  alchemy:['herb','lingcao','xuelian','chixue','puti','blood'], formation:['jade','ore','star','herb','fuzhi'],
  talisman:['herb','jade','fuzhi','zhusha','star'], beast:['core','dragon','blood'],
  ghost:['blood','core','jade'], thunder:['star','ore','jade','core'], poison:['herb','blood','lingcao','duchang'],
  time:['jade','star','core'], karma:['jade','core','herb'], demon:['blood','core','heart']
};
var TRIALS = [
  {id:'sword_gate', name:'剑关', subtitle:'破招与反震', bossId:'boss_01', desc:'赤霄剑傀守关：蓄力前摇明显，反震护体时不可硬攻。'},
  {id:'talisman_gate', name:'符关', subtitle:'领域与反震', bossId:'boss_05', desc:'万符真人守关：会展开封灵领域并反震，需破招与守御。'},
  {id:'formation_gate', name:'阵关', subtitle:'阵眼与召唤', bossId:'boss_06', desc:'九宫阵灵守关：变换阵位时防御归零，会召唤阵眼傀。'}
];
var HIGH_PATHS = [
  {id:'duel', name:'斗法证道', desc:'不取性命，以三关真实斗法验证所学。'},
  {id:'heal', name:'丹术济世', desc:'以真实炼丹与送药救治当前地方灾病。'},
  {id:'gate', name:'界门修复', desc:'以阵道、材料与时间稳定两界界门。'}
];

var collectingFacts = null;

function clone(v){ try { return JSON.parse(JSON.stringify(v)); } catch(_){ return null; } }
function num(v, d){ var n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); }
function int(v, d, lo, hi){ var n = Math.round(num(v, d)); if(lo !== undefined) n = Math.max(lo, n); if(hi !== undefined) n = Math.min(hi, n); return n; }
function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function nowMonth(s){ return Math.max(1, int(s && s.worldMonths, 1, 1, 1000000000)); }
function seedOf(s){ try { return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || (s && s.name) || 'seed'); } catch(_){ return 'seed'; } }
function hash(str){
  var h = 2166136261 >>> 0; str = String(str == null ? '' : str);
  for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|' + String(key == null ? '' : key)) / 4294967296; }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){ return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch]; }); }
function trimObj(map, max){ var keys = Object.keys(map || {}); if(keys.length > max) keys.slice(0, keys.length - max).forEach(function(k){ delete map[k]; }); }
function pushCap(list, row, max){ if(!Array.isArray(list)) return; list.push(row); while(list.length > max) list.shift(); }

function skillDefs(){ var d = root.V10SkillsData || {}; return Array.isArray(d.skills) ? d.skills : []; }
function schoolDefs(){ var d = root.V10SkillsData || {}; return Array.isArray(d.schools) && d.schools.length ? d.schools : FALLBACK_SCHOOLS; }
function schoolDef(id){ var list = schoolDefs(); for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i]; return null; }
function schoolName(id){ var d = schoolDef(id); return d ? d.name : String(id || '道'); }
function schoolSkillList(id){ return skillDefs().filter(function(sk){ return sk.school === id; }); }
function bossMap(){
  var d = root.V10BossesData || {};
  var out = {};
  (Array.isArray(d.bosses) ? d.bosses : []).forEach(function(b){ out[b.id] = b; });
  return out;
}
function worldIdOf(s){
  try {
    if(s && s.v7Cosmos && s.v7Cosmos.currentWorldId) return String(s.v7Cosmos.currentWorldId);
    if(s && s.v10Explore && s.v10Explore.currentWorldId) return String(s.v10Explore.currentWorldId);
  } catch(_){ /* 忽略非关键兼容异常 */ }
  return 'qingming';
}
function locOf(s){
  var id = s && s.currentLoc ? String(s.currentLoc) : 'qingshi';
  try { if(root.V3 && typeof root.V3.getLoc === 'function'){ var loc = root.V3.getLoc(id); if(loc) return loc; } } catch(_){ /* 忽略非关键兼容异常 */ }
  return { id:id, name:id === 'qingxi' ? '青溪村' : '青石城', danger:1, terrain:'city' };
}
function locationSchools(s){ var loc = locOf(s); return (LOC_SCHOOLS[loc.id] || ['sword','body','alchemy','formation']).slice(); }
function qiMaxOf(s){
  try { if(typeof qiMax === 'function'){ var q = Number(qiMax(s)); if(Number.isFinite(q) && q > 0) return Math.round(q); } } catch(_){ /* 忽略非关键兼容异常 */ }
  try { if(typeof REALMS !== 'undefined' && REALMS[s && s.realm]){ var r = REALMS[int(s.realm, 0, 0, 20)]; var layer = clamp(int(s.layer, 1, 1, 9), 1, 9); return Math.round(r.base * Math.pow(1.23, layer - 1)); } } catch(_){ /* 忽略非关键兼容异常 */ }
  return 100;
}
function insightOf(s){
  var a = s && s.insight !== undefined && s.insight !== null ? num(s.insight, 0) : null;
  var k = s && s.karma && s.karma.insight !== undefined && s.karma.insight !== null ? num(s.karma.insight, 0) : null;
  if(a !== null || k !== null) return Math.max(0, Math.round(Math.max(a === null ? 0 : a, k === null ? 0 : k)));
  return Math.max(0, int(s && s.v34 && s.v34.insight, 0, 0, 100000));
}
function bagCount(s, key){ return Math.max(0, int(s && s.bag && s.bag[key], 0, 0, 999999)); }

function blankPaths(){
  return {
    schema:1, version:VERSION, focus:'', focusHistory:[], retained:{}, experience:{}, masteredSchools:{},
    drafts:{}, draftSeq:0, experiments:{}, teachings:[], fragments:{}, fragmentSeq:0,
    prep:null, duel:{ wins:{}, attempts:[], results:{}, scouted:{}, avoided:{}, mastered:false, masteredAt:0 },
    heal:{ crisis:null, mastered:{}, lastAt:0 },
    gate:{ stages:{ surveyed:false, stabilized:false, mended:false, anchored:false }, worlds:null, mastered:false, at:0, history:[] },
    encounter:{ scouted:false, avoided:0, negotiated:0, escorted:0, results:[] },
    ascension:{ ascended:false, at:0, via:'', atHome:false, homeVisits:0, disciples:[], legacyActs:[], endingChoice:'', lastBreakthrough:null, attempts:0, lastBlessMonth:0 },
    outbox:[], emitted:{}, consumed:{}, worldFacts:[], mentorFacts:[], warFacts:[], economyFacts:[],
    log:[]
  };
}
function rawPaths(s){ return s && s.open09Paths && typeof s.open09Paths === 'object' && !Array.isArray(s.open09Paths) ? s.open09Paths : null; }
function readPaths(s){
  var p = rawPaths(s);
  if(!p) return blankPaths();
  return p;
}
function ensure(s){
  s = stateNow(s);
  if(!s || typeof s !== 'object') return null;
  var p = rawPaths(s);
  if(!p){
    p = blankPaths();
    s.open09Paths = p;
  }
  if(typeof p.schema !== 'number') p.schema = 1;
  p.version = VERSION;
  if(typeof p.focus !== 'string') p.focus = '';
  if(!Array.isArray(p.focusHistory)) p.focusHistory = [];
  p.focusHistory = p.focusHistory.filter(function(x){ return x && typeof x === 'object'; }).slice(-30);
  if(!p.retained || typeof p.retained !== 'object' || Array.isArray(p.retained)) p.retained = {};
  if(!p.experience || typeof p.experience !== 'object' || Array.isArray(p.experience)) p.experience = {};
  if(!p.masteredSchools || typeof p.masteredSchools !== 'object' || Array.isArray(p.masteredSchools)) p.masteredSchools = {};
  if(!p.drafts || typeof p.drafts !== 'object' || Array.isArray(p.drafts)) p.drafts = {};
  p.draftSeq = int(p.draftSeq, 0, 0, 1000000);
  if(!p.experiments || typeof p.experiments !== 'object' || Array.isArray(p.experiments)) p.experiments = {};
  if(!Array.isArray(p.teachings)) p.teachings = [];
  p.teachings = p.teachings.filter(function(x){ return x && typeof x === 'object'; }).slice(-40);
  if(!p.fragments || typeof p.fragments !== 'object' || Array.isArray(p.fragments)) p.fragments = {};
  p.fragmentSeq = int(p.fragmentSeq, 0, 0, 1000000);
  if(!p.duel || typeof p.duel !== 'object' || Array.isArray(p.duel)) p.duel = blankPaths().duel;
  if(!p.duel.wins || typeof p.duel.wins !== 'object' || Array.isArray(p.duel.wins)) p.duel.wins = {};
  if(!p.duel.attempts || !Array.isArray(p.duel.attempts)) p.duel.attempts = [];
  if(!p.duel.results || typeof p.duel.results !== 'object' || Array.isArray(p.duel.results)) p.duel.results = {};
  if(!p.duel.scouted || typeof p.duel.scouted !== 'object' || Array.isArray(p.duel.scouted)) p.duel.scouted = {};
  if(!p.duel.avoided || typeof p.duel.avoided !== 'object' || Array.isArray(p.duel.avoided)) p.duel.avoided = {};
  p.duel.mastered = !!p.duel.mastered;
  p.duel.masteredAt = int(p.duel.masteredAt, 0, 0, 1000000000);
  p.duel.attempts = p.duel.attempts.slice(-30);
  if(!p.heal || typeof p.heal !== 'object' || Array.isArray(p.heal)) p.heal = blankPaths().heal;
  if(!p.heal.mastered || typeof p.heal.mastered !== 'object' || Array.isArray(p.heal.mastered)) p.heal.mastered = {};
  p.heal.lastAt = int(p.heal.lastAt, 0, 0, 1000000000);
  if(!p.gate || typeof p.gate !== 'object' || Array.isArray(p.gate)) p.gate = blankPaths().gate;
  if(!p.gate.stages || typeof p.gate.stages !== 'object') p.gate.stages = { surveyed:false, stabilized:false, mended:false, anchored:false };
  ['surveyed','stabilized','mended','anchored'].forEach(function(k){ p.gate.stages[k] = !!p.gate.stages[k]; });
  if(!Array.isArray(p.gate.history)) p.gate.history = [];
  p.gate.history = p.gate.history.slice(-30);
  p.gate.mastered = !!p.gate.mastered;
  if(!p.encounter || typeof p.encounter !== 'object' || Array.isArray(p.encounter)) p.encounter = blankPaths().encounter;
  if(!Array.isArray(p.encounter.results)) p.encounter.results = [];
  p.encounter.results = p.encounter.results.slice(-30);
  if(!p.ascension || typeof p.ascension !== 'object' || Array.isArray(p.ascension)) p.ascension = blankPaths().ascension;
  if(!Array.isArray(p.ascension.disciples)) p.ascension.disciples = [];
  if(!Array.isArray(p.ascension.legacyActs)) p.ascension.legacyActs = [];
  p.ascension.legacyActs = p.ascension.legacyActs.slice(-40);
  p.ascension.attempts = int(p.ascension.attempts, 0, 0, 1000000);
  p.ascension.homeVisits = int(p.ascension.homeVisits, 0, 0, 1000000);
  if(!Array.isArray(p.outbox)) p.outbox = [];
  p.outbox = p.outbox.filter(function(x){ return x && typeof x === 'object' && x.id && x.type; }).slice(-MAX_OUTBOX);
  if(!p.emitted || typeof p.emitted !== 'object' || Array.isArray(p.emitted)) p.emitted = {};
  trimObj(p.emitted, MAX_EMITTED);
  if(!p.consumed || typeof p.consumed !== 'object' || Array.isArray(p.consumed)) p.consumed = {};
  trimObj(p.consumed, MAX_CONSUMED);
  ['worldFacts','mentorFacts','warFacts','economyFacts'].forEach(function(k){ if(!Array.isArray(p[k])) p[k] = []; p[k] = p[k].slice(-30); });
  if(!Array.isArray(p.log)) p.log = [];
  p.log = p.log.slice(-MAX_LOG);
  if(!p.prep || typeof p.prep !== 'object' || Array.isArray(p.prep)) p.prep = null;
  if(p.drafts && typeof p.drafts === 'object'){
    Object.keys(p.drafts).forEach(function(id){
      var d = p.drafts[id];
      if(!d || typeof d !== 'object' || !d.spec){ delete p.drafts[id]; return; }
      d.improvements = int(d.improvements, 0, 0, 3);
      d.stabilized = !!d.stabilized;
      d.status = d.status === 'finalized' ? 'finalized' : 'draft';
    });
    trimObj(p.drafts, MAX_DRAFTS);
  }
  return p;
}
function logPath(s, text){
  var p = ensure(s); if(!p) return;
  pushCap(p.log, { at:nowMonth(s), text:String(text || '').slice(0, 160) }, MAX_LOG);
}
function change(list, key, before, after, reason){
  if(!Array.isArray(list)) return;
  if(JSON.stringify(before) === JSON.stringify(after)) return;
  list.push({ key:key, before:before, after:after, reason:reason || '' });
}
function withGlobalState(s, fn){
  var swapped = false, old = null;
  try {
    if(typeof state !== 'undefined'){
      old = state;
      if(old !== s){ state = s; swapped = true; }
    }
  } catch(_){ swapped = false; }
  try { return fn(); }
  finally { if(swapped){ try { state = old; } catch(_){ /* 忽略非关键兼容异常 */ } } }
}
function coreTx(s, deltas, reason){
  var C = root.V10Core;
  if(C && typeof C.tx === 'function') return C.tx(s, deltas, { reason:reason || '道途结算', source:'open09.paths' });
  var out = {};
  Object.keys(deltas || {}).forEach(function(k){
    if(k === 'bag' && deltas.bag && typeof deltas.bag === 'object'){
      s.bag = s.bag && typeof s.bag === 'object' ? s.bag : {};
      Object.keys(deltas.bag).forEach(function(bk){
        var cur = int(s.bag[bk], 0, 0, 999999), next = cur + int(deltas.bag[bk], 0, -999999, 999999);
        if(next < 0) next = 0;
        if(next) s.bag[bk] = next; else delete s.bag[bk];
      });
    } else {
      var next = num(s[k], 0) + num(deltas[k], 0);
      if(next < 0 && k !== 'hp') next = 0;
      if(k === 'hp' && next < 1) next = 1;
      s[k] = Math.round(next);
    }
  });
  return { ok:true, applied:out };
}
function advanceMonths(s, months, reason, opts){
  months = num(months, 0);
  if(months <= 0) return { ok:true, beforeMonth:nowMonth(s), afterMonth:nowMonth(s), died:false };
  var before = nowMonth(s), ok = true, died = false;
  var V34 = root.V34Systems;
  if(V34 && typeof V34.spendMonths === 'function'){
    ok = withGlobalState(s, function(){ return V34.spendMonths(months, reason || '道途历练', opts || {}); });
    died = !!s.mortalDead;
  } else if(root.V3 && typeof root.V3.advanceWorldTime === 'function'){
    withGlobalState(s, function(){ root.V3.advanceWorldTime(months, reason || '道途历练', { deferSave:true, checkLifespan:false }); });
    died = !!s.mortalDead;
  } else if(root.V55Clock && typeof root.V55Clock.advance === 'function'){
    withGlobalState(s, function(){ root.V55Clock.advance(s, months, reason || '道途历练', opts || {}); });
    died = !!s.mortalDead;
  } else {
    s.worldMonths = nowMonth(s) + Math.max(1, Math.round(months));
    s.ageMonths = Math.round(num(s.ageMonths, 0) + Math.max(1, Math.round(months)));
    died = !!s.mortalDead;
  }
  return { ok:ok !== false && !died, beforeMonth:before, afterMonth:nowMonth(s), died:died };
}
function worldRef(s){ return { id:worldIdOf(s), name:locOf(s).name }; }
function emitFact(s, type, data, dedupeKey){
  var p = ensure(s); if(!p) return null;
  var id = type + ':' + String(dedupeKey || hash(JSON.stringify(data || {})));
  if(p.emitted[id]) return null;
  var fact = {
    id:id, type:type, month:nowMonth(s), worldId:worldIdOf(s),
    actorIds:[String((s && s.name) || 'player')], data:clone(data || {}) || {}, source:'open09.paths'
  };
  p.outbox.push(fact);
  if(p.outbox.length > MAX_OUTBOX) p.outbox.splice(0, p.outbox.length - MAX_OUTBOX);
  p.emitted[id] = nowMonth(s);
  trimObj(p.emitted, MAX_EMITTED);
  if(collectingFacts) collectingFacts.push(clone(fact));
  try {
    var C = root.V10Core;
    if(C && typeof C.emit === 'function') C.emit(s, type, fact, { dedupeKey:id, source:'open09.paths', log:false });
  } catch(_){ /* 忽略非关键兼容异常 */ }
  return fact;
}
function outbox(s){ var p = readPaths(s); return (Array.isArray(p.outbox) ? p.outbox : []).map(function(x){ return clone(x); }); }
function drainFacts(s){
  var p = ensure(s); if(!p) return [];
  var out = p.outbox.map(function(x){ return clone(x); });
  p.outbox = [];
  return out;
}
function consume(s, fact){
  s = stateNow(s);
  if(!s) return { ok:false, reason:'no_state', changes:[], facts:[] };
  if(!fact || typeof fact !== 'object' || !fact.id || !fact.type) return { ok:false, reason:'invalid_fact', changes:[], facts:[] };
  var type = String(fact.type), data = fact.data && typeof fact.data === 'object' ? fact.data : {};
  var worldRoute = /^worlds\./i.test(type) || /crisis|plague|disaster|gate/i.test(type);
  var mentorRoute = /^people\./i.test(type) || /mentor|disciple|taught|bond/i.test(type);
  var warRoute = (/^factions\./i.test(type) && type !== 'factions.view') || /war|battle|duel/i.test(type);
  var economyRoute = /^economy\./i.test(type) || /material|produce|deduct/i.test(type);
  var ownRoute = /^paths\./i.test(type);
  if(!worldRoute && !mentorRoute && !warRoute && !economyRoute && !ownRoute){
    return { ok:true, consumed:false, handled:false, factId:fact.id, changes:[], facts:[], reason:'ignored' };
  }
  var p = ensure(s);
  if(p.consumed[fact.id]) return { ok:true, duplicate:true, consumed:false, factId:fact.id, changes:[], facts:[] };
  p.consumed[fact.id] = nowMonth(s);
  trimObj(p.consumed, MAX_CONSUMED);
  var changes = [];
  if(worldRoute){
    pushCap(p.worldFacts, { id:fact.id, type:type, month:fact.month || nowMonth(s), worldId:fact.worldId || worldIdOf(s), data:clone(data) || {} }, 30);
    change(changes, 'worldFacts', p.worldFacts.length - 1, p.worldFacts.length, type);
  } else if(mentorRoute){
    pushCap(p.mentorFacts, { id:fact.id, type:type, month:fact.month || nowMonth(s), data:clone(data) || {} }, 30);
    var sch = data.school && schoolDef(String(data.school)) ? String(data.school) : '';
    if(sch && num(data.xp, 0) > 0){
      var row = expRow(p, sch);
      row.total += int(data.xp, 1, 1, 20);
      row.sources.mentor += int(data.xp, 1, 1, 20);
      pushCap(row.recent, { at:nowMonth(s), amount:int(data.xp, 1, 1, 20), source:'mentor', note:'外部师友事实：' + type }, 12);
      row.lastAt = nowMonth(s);
      change(changes, 'experience.' + sch + '.mentor', row.sources.mentor - int(data.xp, 1, 1, 20), row.sources.mentor, type);
    }
  } else if(warRoute){
    pushCap(p.warFacts, { id:fact.id, type:type, month:fact.month || nowMonth(s), data:clone(data) || {} }, 30);
    change(changes, 'warFacts', p.warFacts.length - 1, p.warFacts.length, type);
  } else if(economyRoute){
    pushCap(p.economyFacts, { id:fact.id, type:type, month:fact.month || nowMonth(s), data:clone(data) || {} }, 30);
    change(changes, 'economyFacts', p.economyFacts.length - 1, p.economyFacts.length, type);
  } else {
    pushCap(p.worldFacts, { id:fact.id, type:type, month:fact.month || nowMonth(s), data:clone(data) || {} }, 30);
  }
  return { ok:true, consumed:true, factId:fact.id, changes:changes, facts:[] };
}

function expRow(p, schoolId){
  if(!p.experience[schoolId] || typeof p.experience[schoolId] !== 'object'){
    p.experience[schoolId] = { total:0, sources:{ practice:0, environment:0, mentor:0, resource:0, combat:0, craft:0 }, recent:[], lastAt:0 };
  }
  var row = p.experience[schoolId];
  if(!row.sources || typeof row.sources !== 'object') row.sources = { practice:0, environment:0, mentor:0, resource:0, combat:0, craft:0 };
  ['practice','environment','mentor','resource','combat','craft'].forEach(function(k){ row.sources[k] = int(row.sources[k], 0, 0, 1000000); });
  if(!Array.isArray(row.recent)) row.recent = [];
  row.total = int(row.total, 0, 0, 1000000);
  return row;
}
function addExperience(s, schoolId, amount, source, note){
  var p = ensure(s); if(!p || !schoolDef(schoolId)) return null;
  var row = expRow(p, schoolId), add = int(amount, 1, 1, 50), src = String(source || 'practice');
  row.total += add;
  row.sources[src] = int(row.sources[src], 0, 0, 1000000) + add;
  pushCap(row.recent, { at:nowMonth(s), amount:add, source:src, note:String(note || '').slice(0, 80) }, 12);
  row.lastAt = nowMonth(s);
  if(row.total >= SCHOOL_MASTERY_XP && !p.masteredSchools[schoolId]){
    p.masteredSchools[schoolId] = { at:nowMonth(s), total:row.total };
    emitFact(s, 'paths.mastered', { kind:'school', school:schoolId, name:schoolName(schoolId), xp:row.total, sources:clone(row.sources) }, 'school:' + schoolId);
  }
  return row;
}
function readSchool(s, id){
  var def = schoolDef(id) || { id:id, name:id, mechanic:'' };
  var c = rawPaths(s) ? null : null;
  var combat = s && s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  var row = combat && combat.schools && combat.schools[id] ? combat.schools[id] : null;
  var affinity = row ? int(row.affinity, 1, 1, 5) : 1;
  var xp = row ? int(row.xp, 0, 0, 1000000000) : 0;
  var skills = schoolSkillList(id);
  var learned = {};
  if(row && row.learned && typeof row.learned === 'object') Object.keys(row.learned).forEach(function(k){ learned[k] = true; });
  if(!row) skills.forEach(function(sk){ if(sk.tier === 1) learned[sk.id] = true; });
  var learnedIds = skills.filter(function(sk){ return learned[sk.id]; }).map(function(sk){ return sk.id; });
  var nextSkill = null;
  for(var i = 0; i < skills.length; i++){ if(!learned[skills[i].id]){ nextSkill = skills[i]; break; } }
  return { def:def, affinity:affinity, xp:xp, learned:learned, learnedIds:learnedIds, skills:skills, nextSkill:nextSkill };
}
function nextLearnCost(sk){ if(!sk) return { affinity:0, insight:0 }; return { affinity:sk.ultimate ? 3 : Math.max(0, int(sk.tier, 1, 1, 5) - 1), insight:(sk.tier || 1) - 1 + (sk.ultimate ? 1 : 0) }; }
function mentorsFor(s){
  var out = [], seen = {};
  function add(id, name, favor, realm, source){
    if(!id || seen[id]) return; seen[id] = true;
    out.push({ id:String(id), name:String(name || '故人'), favor:int(favor, 0, -100, 100), realm:int(realm, 0, 0, 20), source:source });
  }
  (Array.isArray(s && s.npcs) ? s.npcs : []).forEach(function(n){
    if(n && n.alive !== false && (int(n.favor, 0, -100, 100) >= 5 || int(n.realmIdx, 0, 0, 20) >= 2)) add(n.id, n.name, n.favor, n.realmIdx, 'npcs');
  });
  try {
    var bonds = s && s.v10People && s.v10People.bonds && typeof s.v10People.bonds === 'object' ? s.v10People.bonds : null;
    if(bonds) Object.keys(bonds).forEach(function(id){
      var b = bonds[id];
      if(b && !b.broken && int(b.stage, 0, 0, 10) >= 2){
        var nm = (s.npcs || []).filter(function(n){ return n && String(n.id) === String(id); })[0];
        add(id, nm ? nm.name : (b.name || '故交'), 20, 2, 'v10People');
      }
    });
  } catch(_){ /* 忽略非关键兼容异常 */ }
  return out;
}
function resourceCandidates(schoolId){ return (SCHOOL_RESOURCES[schoolId] || ['herb']).slice(); }
function resourceAvailable(s, schoolId){
  var list = resourceCandidates(schoolId);
  for(var i = 0; i < list.length; i++) if(bagCount(s, list[i]) > 0) return list[i];
  return '';
}
function formationAffinity(s){ return readSchool(s, 'formation').affinity; }
function hasAlly(s){
  try {
    if(root.V9Crew && typeof root.V9Crew.support === 'function'){ var cs = root.V9Crew.support(s) || {}; if(num(cs.guard, 0) > 0) return true; }
  } catch(_){ /* 忽略非关键兼容异常 */ }
  try {
    if(s && s.v9Crew){ if(Array.isArray(s.v9Crew.followers) && s.v9Crew.followers.length) return true; if(Array.isArray(s.v9Crew.disciples) && s.v9Crew.disciples.length) return true; }
    if(s && s.v10People && s.v10People.master && Array.isArray(s.v10People.master.disciples) && s.v10People.master.disciples.some(function(d){ return d && d.stage !== '反目'; })) return true;
    if(s && s.v9Sect && Array.isArray(s.v9Sect.disciples) && s.v9Sect.disciples.some(function(d){ return d && d.alive !== false; })) return true;
    if(s && Array.isArray(s.npcs) && s.npcs.some(function(n){ return n && n.alive !== false && int(n.favor, 0, -100, 100) >= 30; })) return true;
  } catch(_){ /* 忽略非关键兼容异常 */ }
  return false;
}
function allyName(s){
  try {
    if(s && s.v10People && s.v10People.master && Array.isArray(s.v10People.master.disciples)){
      var d = s.v10People.master.disciples.filter(function(x){ return x && x.stage !== '反目'; })[0];
      if(d) return d.name;
    }
    var n = (s.npcs || []).filter(function(x){ return x && x.alive !== false && int(x.favor, 0, -100, 100) >= 30; })[0];
    if(n) return n.name;
  } catch(_){ /* 忽略非关键兼容异常 */ }
  return '同行护法';
}

/* ==================== 自创功法实验 ==================== */
function findSourceSkill(s, id){
  var base = skillDefs().filter(function(sk){ return sk.id === id; })[0];
  if(base) return base;
  var c = s && s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  return c && c.customSkills && c.customSkills[id] ? c.customSkills[id] : null;
}
function isLearnedSource(s, id){
  var base = skillDefs().filter(function(sk){ return sk.id === id; })[0];
  var c = s && s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  if(c && c.customSkills && c.customSkills[id]) return true;
  if(!base) return false;
  if(!c) return base.tier === 1;
  var row = c.schools && c.schools[base.school];
  return !!(row && row.learned && row.learned[id]);
}
function normalizeSpec(s, spec){
  spec = spec || {};
  var ids = Array.isArray(spec.sourceIds) ? spec.sourceIds : [spec.source1, spec.source2, spec.source3].filter(Boolean);
  ids = ids.filter(function(x, i, arr){ return typeof x === 'string' && x && arr.indexOf(x) === i; }).slice(0, 3);
  var sources = ids.map(function(id){ return findSourceSkill(s, id); });
  var first = sources[0];
  var school = schoolDef(spec.school) ? spec.school : (first ? first.school : 'sword');
  var circ = CIRCULATIONS.some(function(x){ return x.id === spec.circulation; }) ? spec.circulation : 'steady';
  var trig = TRIGGERS.some(function(x){ return x.id === spec.trigger; }) ? spec.trigger : 'active';
  var costId = COST_PROFILES.some(function(x){ return x.id === spec.costId; }) ? spec.costId : 'balanced';
  var cp = COST_PROFILES.filter(function(x){ return x.id === costId; })[0];
  var name = String(spec.name || '').trim().slice(0, 24);
  if(name.length < 2) name = (first ? String(first.name).slice(0, 6) : '自创') + '·' + CIRCULATIONS.filter(function(x){ return x.id === circ; })[0].name;
  return {
    sourceIds:ids, sources:sources, school:school, circulation:circ, trigger:trig, costId:costId,
    costSpec:{ mp:cp.mp, spirit:cp.spirit, cd:cp.cd, hpPct:cp.hpPct },
    markKey:String(spec.markKey || '').slice(0, 24), name:name, desc:String(spec.desc || '').slice(0, 160),
    improvements:int(spec.improvements, 0, 0, 3), stabilized:!!spec.stabilized
  };
}
function composeOpsFor(sources, spec){
  var ops = [], damageAdded = false, seen = {};
  sources.forEach(function(sk){
    if(!sk) return;
    (sk.ops || []).forEach(function(op){
      if(!op || ops.length >= 7) return;
      if(op.t === 'damage' && !damageAdded){
        var copy = clone(op) || {};
        copy.p = clamp(num(op.p, 1) + .08 * Math.max(0, sources.length - 1), .6, 2.4);
        if(sources.length > 1) copy.hits = clamp(int(op.hits, 1, 1, 3), 1, 3);
        ops.push(copy); damageAdded = true;
      } else if(op.t !== 'damage' && ops.length < 6){
        var key = op.t + '|' + (op.id || op.key || op.kind || op.who || '');
        if(seen[key]) return; seen[key] = true;
        ops.push(clone(op));
      }
    });
  });
  if(!damageAdded) ops.unshift({ t:'damage', p:1.12, hits:1, scale:'atk' });
  return ops.slice(0, 8);
}
function calcExperimentStats(spec){
  var circ = spec.circulation, trig = spec.trigger, cs = spec.costSpec || {};
  var mp = int(cs.mp, 4, 0, 99), spirit = int(cs.spirit, 0, 0, 99), cd = int(cs.cd, 1, 1, 9);
  var hpPct = clamp(num(cs.hpPct, 0), 0, .3);
  if(circ === 'steady'){ mp = Math.max(0, mp - 2); spirit = Math.max(0, spirit - 1); cd = Math.max(1, cd - 1); }
  else if(circ === 'reverse'){ hpPct = clamp(hpPct + .04, 0, .3); cd = Math.max(1, cd); }
  else if(circ === 'cycling'){ mp = Math.max(0, mp - 1); spirit = Math.max(0, spirit - 1); }
  else if(circ === 'explosive'){ hpPct = clamp(hpPct + .05, 0, .3); cd = clamp(cd + 1, 1, 9); }
  var imp = int(spec.improvements, 0, 0, 3);
  if(imp >= 1){ mp = Math.max(0, mp - 2); hpPct = Math.max(0, hpPct - .02); }
  if(imp >= 3) spirit = Math.max(0, spirit - 1);
  var backlash = 0;
  if(circ === 'reverse' && !spec.stabilized) backlash = Math.max(backlash, .03);
  if(circ === 'explosive' && !spec.stabilized) backlash = Math.max(backlash, .02);
  if(spec.stabilized) backlash = Math.max(0, backlash - .02);
  var cap = clamp(TRIGGERS.filter(function(x){ return x.id === trig; })[0].cap, 1, 5);
  if(spec.stabilized) cap = Math.min(5, cap + 1);
  var powerMult = 1;
  if(circ === 'steady') powerMult *= .94;
  else if(circ === 'reverse') powerMult *= 1.18;
  else if(circ === 'cycling') powerMult *= 1.04;
  else if(circ === 'resonant') powerMult *= 1.04;
  else if(circ === 'explosive') powerMult *= 1.32;
  if(trig === 'active') powerMult *= 1.04;
  else if(trig === 'enemyCharging') powerMult *= 1.2;
  else if(trig === 'enemyWeak') powerMult *= 1.22;
  else if(trig === 'lowHp') powerMult *= 1.16;
  else if(trig === 'afterGuard') powerMult *= 1.18;
  else if(trig === 'enemyMarked') powerMult *= 1.16;
  if(spec.stabilized) powerMult *= 1.05;
  powerMult *= 1 + Math.min(.15, imp * .05);
  return { mp:mp, spirit:spirit, cd:cd, hpPct:Math.round(hpPct * 1000) / 1000, backlash:Math.round(backlash * 1000) / 1000, triggerCap:cap, powerMult:Math.round(powerMult * 1000) / 1000 };
}
function previewSpec(s, spec){
  var norm = normalizeSpec(s, spec);
  var conflicts = [], warnings = [], missing = [];
  if(norm.sourceIds.length < 2) missing.push('至少选择两门已领悟功法作为根基');
  norm.sourceIds.forEach(function(id){ if(!isLearnedSource(s, id)) missing.push('尚未领悟来源功法：' + id); });
  var ops = composeOpsFor(norm.sources, norm);
  if(!ops.length) missing.push('根基无法形成真实战斗效果');
  var stats = calcExperimentStats(norm);
  if(norm.circulation === 'reverse' && norm.trigger === 'lowHp' && norm.costId === 'blood' && !norm.stabilized){
    conflicts.push({ code:'reverse_lowhp_blood', severity:'blocker', title:'残血逆运血祭冲突', detail:'逆运与血祭已额外耗血，再要求气血不高于四成触发，反噬会越过安全边界。', solution:'改良至第 3 重（稳固）或更换运转、触发、代价之一。' });
  }
  if(norm.circulation === 'explosive' && norm.trigger === 'enemyCharging' && !norm.stabilized){
    conflicts.push({ code:'explosive_charge', severity:'blocker', title:'爆燃与蓄力反制时机相冲', detail:'敌方蓄力时强行爆燃，未稳固的逆脉会在敌方大招前反噬自身。', solution:'改良至第 3 重（稳固）或更换运转/触发条件。' });
  }
  if(norm.circulation === 'resonant') warnings.push({ code:'resonant_needs_mix', severity:'warning', title:'合鸣需要混修', detail:'本场未用过第二派功法时只保留 +4% 威力；先用另一派招式可升到 +16%。' });
  if(norm.trigger === 'enemyMarked'){
    var markOp = ops.some(function(op){ return op && op.t === 'mark' && op.who !== 'self'; });
    if(!markOp) warnings.push({ code:'needs_mark_setup', severity:'warning', title:'印记需自行铺垫', detail:'根基不带敌方印记；需先用其他招式或队友上印记，否则此招不可触发。' });
    if(norm.markKey) warnings.push({ code:'mark_key_required', severity:'warning', title:'限定印记：' + norm.markKey, detail:'目标必须带有「' + norm.markKey + '」印记才能触发。' });
  }
  if(norm.circulation === 'reverse' && !norm.stabilized) warnings.push({ code:'reverse_backlash', severity:'warning', title:'逆运反噬', detail:'每次施展额外承受 3% 气血反噬并心魔 +1；改良至第 3 重可缓解。' });
  if(norm.circulation === 'explosive' && !norm.stabilized) warnings.push({ code:'explosive_backlash', severity:'warning', title:'爆燃反噬', detail:'每次施展额外承受 2% 气血反噬；冷却 +1。' });
  if(norm.trigger === 'lowHp' && (norm.circulation === 'reverse' || norm.circulation === 'explosive' || norm.costId === 'blood')) warnings.push({ code:'lowhp_self_cost', severity:'warning', title:'残血自耗风险', detail:'触发时气血已低，任何额外耗血都可能越过安全线；实战需先服丹或留护盾。' });
  if(norm.circulation === 'explosive') warnings.push({ code:'explosive_cost', severity:'warning', title:'爆燃重耗', detail:'冷却额外 +1，且额外耗血 5%。' });
  if(norm.circulation === 'steady') warnings.push({ code:'steady_tradeoff', severity:'warning', title:'稳流降威', detail:'威力 -6%，换来更低消耗与冷却；适合持久战。' });
  if(norm.trigger === 'enemyCharging') warnings.push({ code:'charge_window', severity:'warning', title:'仅蓄力窗口可用', detail:'敌方不蓄力或未将爆发时无法施展。' });
  if(norm.trigger === 'enemyWeak') warnings.push({ code:'weak_window', severity:'warning', title:'仅破绽窗口可用', detail:'需先用破招/闪避制造破绽。' });
  if(norm.trigger === 'afterGuard') warnings.push({ code:'guard_window', severity:'warning', title:'仅守御后可用', detail:'需本回合先防御或摆出反击架势。' });
  var ok = missing.length === 0 && conflicts.filter(function(c){ return c.severity === 'blocker'; }).length === 0;
  return {
    ok:ok, canCompose:ok, spec:norm, missing:missing, conflicts:conflicts, warnings:warnings,
    ops:ops, stats:stats,
    summary:'灵力 ' + stats.mp + ' · 神识 ' + stats.spirit + ' · 冷却 ' + stats.cd + ' 回合 · 耗血 ' + Math.round(stats.hpPct * 100) + '% · 威力 ×' + stats.powerMult.toFixed(2) + ' · 每场至多 ' + stats.triggerCap + ' 次'
  };
}
function specForCombat(s, draft){
  var rawSpec = clone(draft.spec) || {};
  rawSpec.improvements = int(draft.improvements, 0, 0, 3);
  rawSpec.stabilized = !!draft.stabilized;
  rawSpec.name = draft.name || rawSpec.name;
  var spec = normalizeSpec(s, rawSpec);
  var preview = previewSpec(s, rawSpec);
  var validSources = spec.sources.filter(function(x){ return !!x; });
  var ex = {
    foundation:spec.school, circulation:spec.circulation, trigger:spec.trigger,
    costSpec:clone(spec.costSpec), triggerCap:preview.stats.triggerCap, triggerPerTurn:1,
    improvements:int(draft.improvements, 0, 0, 3), stabilized:!!draft.stabilized,
    backlash:preview.stats.backlash, markKey:spec.markKey, sourceIds:spec.sourceIds.slice()
  };
  return {
    name:draft.name || spec.name, school:spec.school, ops:preview.ops, sourceIds:spec.sourceIds.slice(),
    traits:validSources.map(function(x){ return x.name; }).concat(validSources.map(function(x){ return x.school; })).filter(function(x, i, arr){ return x && arr.indexOf(x) === i; }).slice(0, 6),
    desc:'实验功法：' + validSources.map(function(x){ return x.name; }).join(' + ') + '；' + CIRCULATIONS.filter(function(x){ return x.id === spec.circulation; })[0].name + ' / ' + TRIGGERS.filter(function(x){ return x.id === spec.trigger; })[0].name + ' / ' + COST_PROFILES.filter(function(x){ return x.id === spec.costId; })[0].name + '。',
    experiment:ex
  };
}
function composeDraft(s, spec){
  var p = ensure(s); if(!p) return { ok:false, reason:'no_state', changes:[], facts:[] };
  if(Object.keys(p.drafts).length >= MAX_DRAFTS) return { ok:false, reason:'draft_limit', msg:'草案已满（' + MAX_DRAFTS + ' 份），先定型或删除一份。', changes:[], facts:[] };
  var preview = previewSpec(s, spec);
  if(preview.missing.length) return { ok:false, reason:'invalid_or_unlearned', msg:preview.missing[0], preview:preview, changes:[], facts:[] };
  p.draftSeq += 1;
  var id = 'draft_' + p.draftSeq;
  while(p.drafts[id]){ p.draftSeq += 1; id = 'draft_' + p.draftSeq; }
  var norm = preview.spec;
  var draft = {
    id:id, name:norm.name, status:'draft', createdAt:nowMonth(s),
    spec:{ sourceIds:norm.sourceIds.slice(), school:norm.school, name:norm.name, circulation:norm.circulation, trigger:norm.trigger, costId:norm.costId, markKey:norm.markKey, desc:norm.desc },
    improvements:0, stabilized:false, lastRehearsal:null, finalSkillId:'', finalizedAt:0
  };
  p.drafts[id] = draft;
  logPath(s, '推演功法草案「' + draft.name + '」：' + preview.summary + (preview.ok ? '' : '（有冲突，需改良或调整）'));
  return { ok:true, draft:clone(draft), preview:preview, changes:[{ key:'drafts.' + id, before:null, after:draft.name, reason:'推演草案' }], facts:[], text:'草案「' + draft.name + '」已生成：' + preview.summary + (preview.ok ? '' : ('。冲突：' + preview.conflicts.filter(function(c){ return c.severity === 'blocker'; }).map(function(c){ return c.title + '（' + c.solution + '）'; }).join('；'))) };
}
function updateDraftPreview(s, draft){
  var spec = clone(draft.spec) || {};
  spec.improvements = draft.improvements;
  spec.stabilized = draft.stabilized;
  spec.name = draft.name;
  return previewSpec(s, spec);
}
function rehearseDraft(s, draftId, opts){
  s = stateNow(s); opts = opts || {};
  var p = ensure(s), draft = p && p.drafts[draftId];
  if(!draft) return { ok:false, reason:'no_draft', msg:'没有这份草案', changes:[], facts:[] };
  if(draft.status === 'finalized') return { ok:false, reason:'finalized', msg:'草案已定型，可直接在实战中检验。', changes:[], facts:[] };
  var preview = updateDraftPreview(s, draft);
  if(!preview.ok) return { ok:false, reason:'conflict', msg:(preview.missing[0] || preview.conflicts[0].detail), preview:preview, changes:[], facts:[] };
  var C = root.V10Combat;
  if(!C || typeof C.start !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入，无法试演。', changes:[], facts:[] };
  var sim = clone(s);
  if(!sim) return { ok:false, reason:'clone_failed', msg:'试演沙盘无法建立。', changes:[], facts:[] };
  sim.created = true; sim.mortalDead = false;
  try {
    C.ensure(sim);
    if(sim.open09Paths) sim.open09Paths.prep = null;
    var spec = specForCombat(sim, draft);
    var made = C.createCustom(sim, spec, {});
    if(!made || !made.ok) return { ok:false, reason:'sandbox_create_failed', msg:(made && made.msg) || '试演功法无法建立', changes:[], facts:[] };
    var sid = made.id;
    sim.v10Combat.loadout = [sid];
    var ex = sim.v10Combat.customSkills[sid].experiment;
    var enemy = {
      id:'rehearsal_dummy', name:'试演木人', title:'实验对手', hp:opts.hp || 1200, atk:opts.atk || 2, def:opts.def || 4, speed:opts.speed || 6,
      isBoss:false, mechanics:['training'], signature:'承受招式以观察效果'
    };
    var started = C.start(sim, { enemy:enemy, skills:[sid], allowAllSkills:true, mode:'manual', meta:{ persistHp:false, deferReward:true, legacySettle:false, source:'rehearsal' } });
    if(!started || !started.ok || !started.battle) return { ok:false, reason:'sandbox_start_failed', msg:(started && started.msg) || '试演无法开始', changes:[], facts:[] };
    var b = started.battle, pl = b.player, en = b.enemy;
    pl.mp = pl.maxMp; pl.spirit = pl.maxSpirit; pl.hp = pl.maxHp;
    var trig = ex.trigger;
    if(trig === 'enemyCharging'){
      en.charging = true; en.chargeMove = '试演蓄力';
      en.intent = { type:'burst', name:'试演蓄力', mult:1.6, hits:1, warning:'试演预警', counter:'破招', danger:true };
    } else if(trig === 'enemyWeak'){
      en.weak = { turns:2, mult:1.35 };
    } else if(trig === 'lowHp'){
      pl.hp = Math.max(1, Math.round(pl.maxHp * .35));
    } else if(trig === 'afterGuard'){
      pl.guard = 1;
    } else if(trig === 'enemyMarked'){
      en.marks[ex.markKey || 'seal'] = 3;
    }
    var beforeOfficial = { hp:s.hp, stones:s.stones, month:nowMonth(s), history:(rawPaths(s) ? 1 : 0) };
    var actRes = C.action(sim, b, 'skill', { skill:sid });
    var used = !!(actRes && actRes.ok);
    var turns = b.turn, status = b.status, win = false;
    if(used && !b.over){
      var resolved = C.resolve(sim, b, { maxActions:48 });
      turns = b.turn; status = b.status; win = !!(resolved && resolved.win);
    } else if(b.over){ win = !!(b.result && b.result.win); }
    var rehearsal = {
      at:nowMonth(s), used:used, blockedReason:used ? '' : ((actRes && (actRes.msg || actRes.reason)) || '未触发'),
      damage:actRes && actRes.damage ? actRes.damage : 0, healed:actRes && actRes.healed ? actRes.healed : 0,
      selfDamage:actRes && actRes.selfDamage ? actRes.selfDamage : 0,
      cost:actRes && actRes.cost ? clone(actRes.cost) : null,
      triggerUses:clone(b.triggerUses || {}), triggerCap:preview.stats.triggerCap,
      turns:turns, status:status, win:win,
      logTail:(b.log || []).slice(-5).map(function(x){ return x.text; }),
      sandboxOnly:true, officialTouched:false
    };
    draft.lastRehearsal = rehearsal;
    logPath(s, '试演「' + draft.name + '」：' + (used ? ('造成 ' + rehearsal.damage + ' 伤害，结果 ' + status) : ('未通过触发：' + rehearsal.blockedReason)));
    return { ok:used, reason:used ? '' : 'trigger_or_cost_blocked', used:used, rehearsal:clone(rehearsal), preview:preview, changes:[{ key:'drafts.' + draftId + '.lastRehearsal', before:null, after:rehearsal.used ? 'used' : rehearsal.blockedReason, reason:'试演（不污染正式战果）' }], facts:[], text:used ? ('试演成功：造成 ' + rehearsal.damage + ' 伤害，自身耗血 ' + rehearsal.selfDamage + '，' + turns + ' 回合结束（' + status + '）。') : ('试演未能触发：' + rehearsal.blockedReason) };
  } catch(err){
    return { ok:false, reason:'rehearsal_error', msg:String(err && err.message || err), changes:[], facts:[] };
  }
}
function improveDraft(s, draftId){
  s = stateNow(s); var p = ensure(s), draft = p && p.drafts[draftId];
  if(!draft) return { ok:false, reason:'no_draft', msg:'没有这份草案', changes:[], facts:[] };
  if(draft.status === 'finalized') return { ok:false, reason:'finalized', msg:'已定型的功法请在实战中继续打磨，或重新推演草案。', changes:[], facts:[] };
  var level = int(draft.improvements, 0, 0, 3);
  if(level >= 3) return { ok:false, reason:'max_improved', msg:'草案已改良至第 3 重（稳固），无需再改。', changes:[], facts:[] };
  var stones = 40 * (level + 1);
  if(int(s.stones, 0, 0, 1000000000) < stones) return { ok:false, reason:'stones', msg:'改良需 ' + stones + ' 灵石，当前不足。', changes:[], facts:[] };
  var changes = [], beforeStones = int(s.stones, 0, 0, 1000000000), beforeMonth = nowMonth(s);
  var pay = coreTx(s, { stones:-stones }, '改良功法「' + draft.name + '」');
  if(!pay || pay.ok === false) return { ok:false, reason:'settle_failed', msg:(pay && pay.msg) || '灵石结算失败', changes:[], facts:[] };
  var adv = advanceMonths(s, 1, '改良功法');
  draft.improvements = level + 1;
  if(draft.improvements >= 3) draft.stabilized = true;
  change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '改良耗材');
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), '改良耗时 1 月');
  change(changes, 'drafts.' + draftId + '.improvements', level, draft.improvements, '改良第 ' + draft.improvements + ' 重');
  var preview = updateDraftPreview(s, draft);
  logPath(s, '改良草案「' + draft.name + '」至第 ' + draft.improvements + ' 重。');
  return { ok:true, draft:clone(draft), preview:preview, changes:changes, facts:[], died:!!adv.died, text:'草案改良至第 ' + draft.improvements + ' 重：' + preview.summary + (draft.stabilized ? '（已稳固）' : '') };
}
function renameDraftOrSkill(s, id, newName){
  s = stateNow(s); var p = ensure(s), name = String(newName || '').trim().slice(0, 24);
  if(name.length < 2) return { ok:false, reason:'name', msg:'名称至少两字', changes:[], facts:[] };
  var draft = p.drafts[id];
  if(draft){
    var before = draft.name;
    draft.name = name; draft.spec.name = name;
    if(draft.status === 'finalized' && draft.finalSkillId){
      if(root.V10Combat && typeof root.V10Combat.renameCustom === 'function'){
        try { root.V10Combat.renameCustom(s, draft.finalSkillId, name); } catch(_){ /* 忽略非关键兼容异常 */ }
      }
      if(p.experiments[draft.finalSkillId]) p.experiments[draft.finalSkillId].name = name;
    }
    return { ok:true, draft:clone(draft), changes:[{ key:'drafts.' + id + '.name', before:before, after:name, reason:'命名' }], facts:[], text:'已命名为「' + name + '」。' };
  }
  if(root.V10Combat && typeof root.V10Combat.renameCustom === 'function'){
    var r = root.V10Combat.renameCustom(s, id, name);
    if(r && r.ok){
      Object.keys(p.experiments).forEach(function(k){ if(k === id && p.experiments[k]) p.experiments[k].name = name; });
      Object.keys(p.drafts).forEach(function(dk){ if(p.drafts[dk] && p.drafts[dk].finalSkillId === id){ p.drafts[dk].name = name; p.drafts[dk].spec.name = name; } });
      return { ok:true, changes:[{ key:'customSkills.' + id + '.name', before:r.before || '', after:name, reason:'命名' }], facts:[], text:'已命名为「' + name + '」。' };
    }
    return { ok:false, reason:'rename_failed', msg:(r && r.msg) || '命名失败', changes:[], facts:[] };
  }
  return { ok:false, reason:'not_found', msg:'没有这份草案或功法', changes:[], facts:[] };
}
function finalizeDraft(s, draftId, opts){
  s = stateNow(s); opts = opts || {};
  var p = ensure(s), draft = p && p.drafts[draftId];
  if(!draft) return { ok:false, reason:'no_draft', msg:'没有这份草案', changes:[], facts:[] };
  if(draft.status === 'finalized') return { ok:false, reason:'already_finalized', msg:'这份草案已经定型。', changes:[], facts:[] };
  if(opts.name) draft.name = String(opts.name).trim().slice(0, 24) || draft.name;
  if(!draft.lastRehearsal || !draft.lastRehearsal.used) return { ok:false, reason:'need_rehearsal', msg:'先试演成功再定型；试演不会污染正式战果。', changes:[], facts:[] };
  var preview = updateDraftPreview(s, draft);
  if(!preview.ok) return { ok:false, reason:'conflict', msg:(preview.missing[0] || preview.conflicts[0].detail), preview:preview, changes:[], facts:[] };
  var C = root.V10Combat;
  if(!C || typeof C.createCustom !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入，无法定型。', changes:[], facts:[] };
  if(int(s.stones, 0, 0, 1000000000) < 20) return { ok:false, reason:'stones', msg:'定型需 20 灵石刻录功法，当前不足。', changes:[], facts:[] };
  var beforeStones = int(s.stones, 0, 0, 1000000000), beforeMonth = nowMonth(s), changes = [];
  var pay = coreTx(s, { stones:-20 }, '定型自创功法「' + draft.name + '」');
  if(!pay || pay.ok === false) return { ok:false, reason:'settle_failed', msg:(pay && pay.msg) || '灵石结算失败', changes:[], facts:[] };
  advanceMonths(s, 1, '定型自创功法');
  var spec = specForCombat(s, draft);
  var made = C.createCustom(s, spec, {});
  if(!made || !made.ok){
    coreTx(s, { stones:20 }, '定型失败退回刻录费');
    return { ok:false, reason:'create_failed', msg:(made && made.msg) || '功法定型失败', changes:[], facts:[] };
  }
  draft.status = 'finalized'; draft.finalSkillId = made.id; draft.finalizedAt = nowMonth(s);
  var exp = {
    skillId:made.id, draftId:draftId, name:draft.name, school:spec.school,
    foundation:spec.experiment.foundation, circulation:spec.experiment.circulation, trigger:spec.experiment.trigger,
    costId:normalizeSpec(s, draft.spec).costId, improvements:draft.improvements, stabilized:draft.stabilized,
    stats:preview.stats, createdAt:nowMonth(s), author:String(s.name || '你')
  };
  p.experiments[made.id] = exp;
  change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '定型刻录');
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), '定型耗时 1 月');
  change(changes, 'drafts.' + draftId + '.status', 'draft', 'finalized', '定型');
  var facts = [];
  var fact = emitFact(s, 'paths.mastered', { kind:'technique', skillId:made.id, name:draft.name, school:spec.school, circulation:spec.experiment.circulation, trigger:spec.experiment.trigger, improvements:draft.improvements, author:String(s.name || '你') }, 'technique:' + made.id);
  if(fact) facts.push(fact);
  logPath(s, '定型自创功法「' + draft.name + '」→ ' + made.id);
  return { ok:true, skill:clone(made.skill), id:made.id, draft:clone(draft), preview:preview, changes:changes, facts:facts, text:'自创功法「' + draft.name + '」定型，已入功法栏。' };
}
function teachSkill(s, skillId, ctx){
  s = stateNow(s); ctx = ctx || {};
  var p = ensure(s), C = root.V10Combat;
  if(!C || typeof C.ensure !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  var c = C.ensure(s);
  var sk = c.customSkills[skillId];
  if(!sk) return { ok:false, reason:'no_skill', msg:'没有这门自创功法可传授。', changes:[], facts:[] };
  var People = root.V10People;
  if(!People || typeof People.trainDisciple !== 'function') return { ok:false, reason:'people_missing', msg:'师徒系统尚未就绪，无法完成真实传授。', changes:[], facts:[] };
  try { if(typeof People.ensure === 'function') People.ensure(s); } catch(_){ /* 忽略非关键兼容异常 */ }
  var list = s.v10People && s.v10People.master && Array.isArray(s.v10People.master.disciples) ? s.v10People.master.disciples.filter(function(d){ return d && d.stage !== '反目'; }) : [];
  var target = null;
  if(ctx.targetId) target = list.filter(function(d){ return String(d.id) === String(ctx.targetId) || String(d.npcId) === String(ctx.targetId); })[0] || null;
  else target = list[0] || null;
  if(!target){
    var cands = typeof People.masterCandidates === 'function' ? People.masterCandidates(s) : [];
    return { ok:false, reason:'no_disciple', msg:'尚无可以传法的弟子。' + (cands.length ? '可在下方收徒或先在人间结识人物。' : '可先在人间结识人物（V10People.meetNpc），再收为门下。'), changes:[], facts:[], candidates:cands.slice(0, 4).map(function(x){ return { id:x.id, name:x.name }; }) };
  }
  var beforeStones = int(s.stones, 0, 0, 1000000000), beforeMonth = nowMonth(s);
  var r = People.trainDisciple(s, target.id, '悟道');
  if(!r || !r.ok) return { ok:false, reason:'train_failed', msg:(r && r.msg) || '指点弟子未能完成', changes:[], facts:[] };
  target.taughtTechniques = Array.isArray(target.taughtTechniques) ? target.taughtTechniques.slice(-11) : [];
  target.taughtTechniques.push({ skillId:skillId, name:sk.name, at:nowMonth(s), by:String(s.name || '师尊') });
  pushCap(p.teachings, { skillId:skillId, skillName:sk.name, discipleId:target.id, npcId:target.npcId || '', discipleName:target.name, at:nowMonth(s) }, 40);
  var changes = [];
  change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '传法指点');
  change(changes, 'v10People.master.disciples.' + target.id + '.taughtTechniques', null, sk.name, '传授功法');
  change(changes, 'teachings', p.teachings.length - 1, p.teachings.length, '记录传承');
  var facts = [];
  var fact = emitFact(s, 'paths.legacy', { act:'teach', skillId:skillId, skillName:sk.name, recipientId:target.id, recipientName:target.name, atMonth:nowMonth(s) }, 'teach:' + skillId + ':' + target.id);
  if(fact) facts.push(fact);
  logPath(s, '将「' + sk.name + '」传授给弟子「' + target.name + '」。');
  return { ok:true, disciple:{ id:target.id, name:target.name, stage:target.stage }, changes:changes, facts:facts, text:'你将「' + sk.name + '」传授给「' + target.name + '」，并指点其悟道（' + (r.text || '修为有进') + '）。' };
}
function leaveFragment(s, skillId){
  s = stateNow(s); var p = ensure(s), C = root.V10Combat;
  if(!C || typeof C.ensure !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  var c = C.ensure(s), sk = c.customSkills[skillId];
  if(!sk) return { ok:false, reason:'no_skill', msg:'没有这门自创功法可留卷。', changes:[], facts:[] };
  var exists = Object.keys(p.fragments).filter(function(id){ return p.fragments[id] && p.fragments[id].skillId === skillId; })[0];
  if(exists) return { ok:false, reason:'fragment_exists', msg:'这门功法已经留下一份残卷。', changes:[], facts:[] };
  p.fragmentSeq += 1;
  var fid = 'o9frag_' + p.fragmentSeq;
  while(c.fragments[fid] || p.fragments[fid]){ p.fragmentSeq += 1; fid = 'o9frag_' + p.fragmentSeq; }
  var frag = {
    id:fid, name:String(sk.name).slice(0, 8) + '残卷', school:sk.school, parts:0, need:3,
    sourceIds:(sk.sourceIds || []).slice(), ops:clone(sk.ops) || [], traits:(sk.traits || []).slice(),
    experiment:clone(sk.experiment) || null, originSkillId:skillId, author:String(s.name || '无名道人'), at:nowMonth(s)
  };
  c.fragments[fid] = frag;
  var originExp = p.experiments[skillId] ? p.experiments[skillId] : null;
  p.fragments[fid] = { id:fid, skillId:skillId, name:frag.name, school:frag.school, need:3, parts:0, at:nowMonth(s), costId:originExp && originExp.costId || 'balanced' };
  var changes = [];
  change(changes, 'v10Combat.fragments.' + fid, null, frag.name, '留下残卷');
  change(changes, 'fragments.' + fid, null, frag.name, '记录残卷');
  var facts = [];
  var fact = emitFact(s, 'paths.legacy', { act:'fragment', skillId:skillId, skillName:sk.name, fragmentId:fid, school:sk.school, need:3 }, 'fragment:' + fid);
  if(fact) facts.push(fact);
  logPath(s, '为「' + sk.name + '」留下残卷 ' + fid + '。');
  return { ok:true, fragment:clone(frag), changes:changes, facts:facts, text:'「' + sk.name + '」已留下三缺残卷「' + frag.name + '」，后人可补全重现。' };
}
function repairFragment(s, fragmentId){
  s = stateNow(s); var p = ensure(s), C = root.V10Combat;
  if(!C || typeof C.ensure !== 'function' || typeof C.repair !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  var c = C.ensure(s);
  if(!c.fragments || !c.fragments[fragmentId]) return { ok:false, reason:'no_fragment', msg:'没有这张残卷。', changes:[], facts:[] };
  var beforeInsight = insightOf(s), beforeParts = int(c.fragments[fragmentId].parts, 0, 0, 9);
  var r = C.repair(s, fragmentId, { parts:1 });
  if(!r || !r.ok) return { ok:false, reason:'repair_failed', msg:(r && r.msg) || '补全残卷失败', changes:[], facts:[] };
  var changes = [];
  change(changes, 'insight', beforeInsight, insightOf(s), '补全残卷');
  if(r.repaired){
    var origin = p.fragments[fragmentId] || {};
    var originExp = origin.skillId && p.experiments[origin.skillId] ? p.experiments[origin.skillId] : null;
    var repairedExp = originExp ? clone(originExp) : null;
    if(!repairedExp){
      var rex = r.skill && r.skill.experiment ? r.skill.experiment : {};
      repairedExp = { skillId:r.id, draftId:'', name:r.skill && r.skill.name || '', school:r.skill && r.skill.school || 'sword', foundation:rex.foundation || (r.skill && r.skill.school) || 'sword', circulation:rex.circulation || 'steady', trigger:rex.trigger || 'active', costId:origin.costId || 'balanced', improvements:int(rex.improvements, 0, 0, 3), stabilized:!!rex.stabilized, stats:{}, createdAt:nowMonth(s), author:String(s.name || '你') };
    }
    repairedExp.skillId = r.id; repairedExp.name = r.skill && r.skill.name || repairedExp.name; repairedExp.draftId = ''; repairedExp.repairedFrom = fragmentId; repairedExp.createdAt = nowMonth(s);
    p.experiments[r.id] = repairedExp;
    delete p.fragments[fragmentId];
    change(changes, 'fragments.' + fragmentId, beforeParts + '/3', 'complete', '残卷补全');
    change(changes, 'experiments.' + r.id, null, repairedExp.name, '残卷重现功法');
    var facts = [];
    var fact = emitFact(s, 'paths.mastered', { kind:'fragment', fragmentId:fragmentId, skillId:r.id, name:r.skill && r.skill.name || '', school:r.skill && r.skill.school || '' }, 'fragment_complete:' + fragmentId);
    if(fact) facts.push(fact);
    return { ok:true, repaired:true, skill:clone(r.skill), id:r.id, changes:changes, facts:facts, text:r.text || '残卷补全，重现神通！' };
  }
  var part = c.fragments[fragmentId].parts;
  if(p.fragments[fragmentId]) p.fragments[fragmentId].parts = part;
  change(changes, 'v10Combat.fragments.' + fragmentId + '.parts', beforeParts, part, '补全一段');
  return { ok:true, repaired:false, fragment:clone(c.fragments[fragmentId]), changes:changes, facts:[], text:'残卷补至 ' + part + '/3，尚缺 ' + (3 - part) + ' 段。' };
}
function removeDraft(s, draftId){
  s = stateNow(s); var p = ensure(s);
  if(!p.drafts[draftId]) return { ok:false, reason:'no_draft', msg:'没有这份草案', changes:[], facts:[] };
  if(p.drafts[draftId].status === 'finalized') return { ok:false, reason:'finalized', msg:'已定型的功法不能丢弃草案记录。', changes:[], facts:[] };
  var name = p.drafts[draftId].name;
  delete p.drafts[draftId];
  return { ok:true, changes:[{ key:'drafts.' + draftId, before:name, after:null, reason:'放弃草案' }], facts:[], text:'已放弃草案「' + name + '」。' };
}

/* ==================== 历练与道途选择 ==================== */
function trainSchool(s, schoolId, choiceId, ctx){
  s = stateNow(s); ctx = ctx || {};
  var p = ensure(s), C = root.V10Combat;
  if(!schoolDef(schoolId)) return { ok:false, reason:'no_school', msg:'没有这个流派', changes:[], facts:[] };
  if(!C || typeof C.practice !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗修行系统尚未载入。', changes:[], facts:[] };
  var changes = [], beforeMonth = nowMonth(s), beforeStones = int(s.stones, 0, 0, 1000000000);
  var beforeExp = expRow(p, schoolId).total, beforeSchool = readSchool(s, schoolId);
  if(choiceId === 'learn' || choiceId === 'learn_next'){
    var info = readSchool(s, schoolId), sk = ctx.skillId ? skillDefs().filter(function(x){ return x.id === ctx.skillId && x.school === schoolId; })[0] : info.nextSkill;
    if(!sk) return { ok:false, reason:'no_next_skill', msg:'本派已无可领悟功法。', changes:[], facts:[] };
    var cost = nextLearnCost(sk);
    if(info.affinity < cost.affinity) return { ok:false, reason:'affinity', msg:'流派感悟不足：需亲和 ' + cost.affinity + '（当前 ' + info.affinity + '）。可通过自修、环境、师友或资源历练提升。', changes:[], facts:[], solutions:trainingSolutions(s, schoolId) };
    if(insightOf(s) < cost.insight) return { ok:false, reason:'insight', msg:'悟性不足：领悟「' + sk.name + '」需 ' + cost.insight + ' 点。', changes:[], facts:[], solutions:['坐忘悟道（V34 吐纳/闭关）','完成命途抉择或服用悟法丹'] };
    var lr = C.learn(s, schoolId, sk.id, {});
    if(!lr || !lr.ok) return { ok:false, reason:'learn_failed', msg:(lr && lr.msg) || '领悟失败', changes:[], facts:[] };
    addExperience(s, schoolId, 1, 'practice', '领悟「' + sk.name + '」');
    change(changes, 'schools.' + schoolId + '.learned', info.learnedIds.length, readSchool(s, schoolId).learnedIds.length, '领悟功法');
    change(changes, 'insight', insightOf(s) + cost.insight, insightOf(s), '领悟耗悟性');
    return { ok:true, skill:clone(sk), changes:changes, facts:[], text:'领悟「' + sk.name + '」' + (cost.insight ? '，耗悟性 ' + cost.insight : '') + '。' };
  }
  var xp = 2, months = 1, label = '自修', source = 'practice';
  var retainedBonus = p.retained[schoolId] ? clamp(num(p.retained[schoolId].bonus, .2), 0, 1) : 0;
  if(choiceId === 'environment'){
    var loc = locOf(s), allowed = locationSchools(s);
    if(allowed.indexOf(schoolId) < 0) return { ok:false, reason:'loc_mismatch', msg:loc.name + '的环境更适合 ' + allowed.map(schoolName).join('、') + '；可自修、寻师友或换一处地方。', changes:[], facts:[], solutions:['改用自修（1月）','寻师友指点（半月）','前往匹配地点'] };
    xp = 3; months = .5; label = '环境历练 · ' + loc.name; source = 'environment';
  } else if(choiceId === 'mentor'){
    var mentors = mentorsFor(s);
    if(!mentors.length) return { ok:false, reason:'no_mentor', msg:'尚无可用师友（需在世故人好感≥5或修为≥2，或结下人物情谊）。', changes:[], facts:[], solutions:['在人间结识人物（V10People.meetNpc）','先以自修或环境历练入门'] };
    if(int(s.stones, 0, 0, 1000000000) < 10) return { ok:false, reason:'stones', msg:'请师友指点需备 10 灵石茶礼。', changes:[], facts:[], solutions:['通过悬赏/山野采集或商路筹集灵石'] };
    coreTx(s, { stones:-10 }, '师友指点茶礼');
    xp = 4; months = .5; label = '师友指点 · ' + mentors[0].name; source = 'mentor';
  } else if(choiceId === 'resource'){
    var item = ctx.item && bagCount(s, ctx.item) > 0 ? ctx.item : resourceAvailable(s, schoolId);
    if(!item) return { ok:false, reason:'no_resource', msg:'缺少可用于「' + schoolName(schoolId) + '」历练的实物：' + resourceCandidates(schoolId).join(' / ') + '。', changes:[], facts:[], solutions:['入山采集/探索获取草药矿石（V34 山野历练）','在坊市或探索中取得材料'] };
    coreTx(s, { bag:(function(){ var b = {}; b[item] = -1; return b; })() }, '以' + item + '体悟' + schoolName(schoolId));
    xp = 3; months = .5; label = '资源体悟 · ' + item; source = 'resource';
  } else if(choiceId !== 'practice' && choiceId !== 'train'){
    return { ok:false, reason:'unknown_choice', msg:'没有这种修行方式。', changes:[], facts:[] };
  }
  if(retainedBonus > 0){ xp = Math.ceil(xp * (1 + retainedBonus)); label += ' · 旧见闻加成'; }
  var adv = advanceMonths(s, months, '道途历练·' + label);
  if(adv.died || s.mortalDead){
    return { ok:true, died:true, changes:[{ key:'worldMonths', before:beforeMonth, after:nowMonth(s), reason:'历练耗时' }], facts:[], text:'岁月在这一次历练中走到了尽头。' };
  }
  var pr = C.practice(s, schoolId, xp);
  var row = addExperience(s, schoolId, xp, source, label);
  var afterSchool = readSchool(s, schoolId);
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), label + ' 耗时 ' + months + ' 月');
  change(changes, 'experience.' + schoolId + '.total', beforeExp, row.total, label);
  if(source === 'mentor') change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '茶礼');
  if(source === 'resource') change(changes, 'bag', '消耗 1', label, '资源历练');
  if(afterSchool.affinity > beforeSchool.affinity) change(changes, 'schools.' + schoolId + '.affinity', beforeSchool.affinity, afterSchool.affinity, '感悟提升');
  logPath(s, label + '：' + schoolName(schoolId) + ' 感悟 +' + xp + '（亲和 ' + afterSchool.affinity + '）');
  var facts = [];
  var mastery = p.masteredSchools[schoolId] && beforeExp < SCHOOL_MASTERY_XP && row.total >= SCHOOL_MASTERY_XP ? emitFact(s, 'paths.mastered', { kind:'school', school:schoolId, name:schoolName(schoolId), xp:row.total, sources:clone(row.sources) }, 'school:' + schoolId) : null;
  if(mastery) facts.push(mastery);
  return { ok:true, school:schoolId, xpGain:xp, source:source, affinity:afterSchool.affinity, retainedBonus:retainedBonus, changes:changes, facts:facts, text:label + '：' + schoolName(schoolId) + ' 感悟 +' + xp + '，当前亲和 ' + afterSchool.affinity + '。' };
}
function trainingSolutions(s, schoolId){
  var out = ['自修（1月）'];
  if(locationSchools(s).indexOf(schoolId) >= 0) out.push('环境历练（半月）');
  if(mentorsFor(s).length) out.push('师友指点（半月 + 10 灵石）');
  if(resourceAvailable(s, schoolId)) out.push('资源体悟（半月 + 1 份 ' + resourceAvailable(s, schoolId) + '）');
  return out;
}
function setFocus(s, schoolId){
  s = stateNow(s); var p = ensure(s), changes = [];
  if(schoolId && !schoolDef(schoolId)) return { ok:false, reason:'no_school', msg:'没有这个流派', changes:[], facts:[] };
  var before = p.focus || '';
  if(before === (schoolId || '')) return { ok:true, already:true, changes:[], facts:[], text:'当前道途专注未变。' };
  p.focus = schoolId || '';
  p.focusHistory.push({ from:before, to:p.focus, at:nowMonth(s), retained:Object.keys(p.retained) });
  p.focusHistory = p.focusHistory.slice(-30);
  change(changes, 'focus', before, p.focus, schoolId ? ('专注改修 ' + schoolName(schoolId) + '，旧见闻全部保留') : '放下专注，旧见闻全部保留');
  logPath(s, schoolId ? ('道途改修：' + schoolName(schoolId) + '（旧见闻保留）') : '放下当前专注，旧见闻保留');
  return { ok:true, focus:p.focus, retained:Object.keys(p.retained).length, changes:changes, facts:[], text:schoolId ? ('改修「' + schoolName(schoolId) + '」，旧日见闻不散，可随时再拾。') : '不再执着单一专注；旧见闻仍在，随时可续。' };
}
function dissipateSchool(s, schoolId){
  s = stateNow(s); var p = ensure(s), C = root.V10Combat;
  if(!schoolDef(schoolId)) return { ok:false, reason:'no_school', msg:'没有这个流派', changes:[], facts:[] };
  if(!C || typeof C.ensure !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  var c = C.ensure(s), row = c.schools[schoolId];
  if(!row) return { ok:false, reason:'no_school', msg:'没有这个流派', changes:[], facts:[] };
  var learnedCount = Object.keys(row.learned || {}).length;
  var before = { affinity:row.affinity, xp:row.xp, learned:learnedCount, retained:!!p.retained[schoolId] };
  if(row.affinity <= 1 && row.xp <= 0 && learnedCount <= 0) return { ok:false, reason:'nothing_to_dissipate', msg:'此派尚无修为可散。', changes:[], facts:[] };
  var beforeMonth = nowMonth(s), beforeHeart = int(s.heartDemon, 0, 0, 100);
  var adv = advanceMonths(s, 3, '散功重来·' + schoolName(schoolId));
  if(adv.died) return { ok:true, died:true, changes:[{ key:'worldMonths', before:beforeMonth, after:nowMonth(s), reason:'散功耗时 3 月' }], facts:[], text:'散功未成，寿元先尽。' };
  var advHeart = int(s.heartDemon, 0, 0, 100);
  var heartOffset = Math.max(0, beforeHeart - advHeart);
  row.affinity = 1; row.xp = 0;
  var firstTier = {};
  skillDefs().forEach(function(sk){ if(sk.school === schoolId && sk.tier === 1) firstTier[sk.id] = { level:1, at:nowMonth(s) }; });
  row.learned = firstTier;
  c.skillLevels = c.skillLevels || {};
  Object.keys(c.skillLevels).forEach(function(k){ if(k.indexOf(schoolId + '_') === 0) delete c.skillLevels[k]; });
  c.loadout = (c.loadout || []).filter(function(id){ var sk = findSourceSkill(s, id); return !sk || sk.school !== schoolId || c.customSkills[id]; });
  if(!c.loadout.length && typeof C.ensure === 'function') C.ensure(s);
  p.retained[schoolId] = { xp:Math.max(0, int(before.xp, 0, 0, 1000000)), affinity:before.affinity, learned:before.learned, at:nowMonth(s), bonus:0.2, count:(p.retained[schoolId] ? int(p.retained[schoolId].count, 0, 0, 99) + 1 : 1) };
  s.heartDemon = clamp(advHeart + 5 + heartOffset, 0, 100);
  var changes = [];
  change(changes, 'schools.' + schoolId + '.affinity', before.affinity, 1, '散功重来');
  change(changes, 'schools.' + schoolId + '.xp', before.xp, 0, '散功重来');
  change(changes, 'schools.' + schoolId + '.learned', before.learned, Object.keys(row.learned).length, '散功后只留入门法');
  change(changes, 'retained.' + schoolId, null, '旧见闻（重学 +20%）', '保留旧见闻');
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), '散功耗时 3 月');
  change(changes, 'heartDemon', beforeHeart, int(s.heartDemon, 0, 0, 100), '散功心魔 +5');
  logPath(s, '散去「' + schoolName(schoolId) + '」修为，保留旧见闻（重学加成 20%）。');
  return { ok:true, retained:clone(p.retained[schoolId]), changes:changes, facts:[], text:'散去「' + schoolName(schoolId) + '」修为，耗 3 月、心魔 +5；旧见闻已留存，重学效率 +20%。' };
}
function seclude(s, months){
  s = stateNow(s); var p = ensure(s), V34 = root.V34Systems;
  months = clamp(int(months, 6, 1, 24), 1, 24);
  if(!V34 || typeof V34.closedRetreat !== 'function') return { ok:false, reason:'v34_missing', msg:'现有闭关系统尚未载入。', changes:[], facts:[] };
  var beforeMonth = nowMonth(s), beforeQi = num(s.qi, 0), beforeHeart = int(s.heartDemon, 0, 0, 100);
  var r = withGlobalState(s, function(){ return V34.closedRetreat(months); });
  var changes = [];
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), '隐居闭关 ' + months + ' 月');
  change(changes, 'qi', beforeQi, num(s.qi, 0), '闭关修为');
  change(changes, 'heartDemon', beforeHeart, int(s.heartDemon, 0, 0, 100), '闭关静心');
  if(r && r.text) logPath(s, '隐居闭关：' + r.text.slice(0, 120));
  return { ok:!!(r && r.ok !== false), died:!!(r && r.died), changes:changes, facts:[], text:(r && r.text) || '隐居闭关结束。' };
}

/* ==================== 准备与实战 ==================== */
function ensurePrep(p){
  if(!p.prep || typeof p.prep !== 'object') p.prep = {};
  return p.prep;
}
function prepChoices(){
  return [
    { id:'scout', label:'侦察敌情（半月 · 10 灵石）', months:.5, costs:['灵石 10'], requires:{} },
    { id:'terrain_formation', label:'布置阵势地利（半月 · 5 灵石）', months:.5, costs:['灵石 5'], requires:{} },
    { id:'terrain_forest', label:'借林间地利（半月 · 5 灵石）', months:.5, costs:['灵石 5'], requires:{} },
    { id:'terrain_narrow', label:'借狭道地利（半月 · 5 灵石）', months:.5, costs:['灵石 5'], requires:{} },
    { id:'terrain_water', label:'借水泽地利（半月 · 5 灵石）', months:.5, costs:['灵石 5'], requires:{} },
    { id:'terrain_city', label:'借城坊地利（半月 · 5 灵石）', months:.5, costs:['灵石 5'], requires:{} },
    { id:'ally', label:'邀同伴助战（半月 · 10 灵石）', months:.5, costs:['灵石 10'], requires:{ ally:true } },
    { id:'item_healPill', label:'备一枚回春丹（耗回春丹 ×1）', months:0, costs:['回春丹 1'], requires:{ bag:'healPill' } },
    { id:'item_fuzhi', label:'备一张护身符（耗符纸 ×1）', months:0, costs:['符纸 1'], requires:{ bag:'fuzhi' } },
    { id:'clear', label:'撤去当前准备', months:0, costs:[], requires:{} }
  ];
}
function prepAction(s, choiceId){
  s = stateNow(s); var p = ensure(s), prep = ensurePrep(p), changes = [];
  if(choiceId === 'clear'){ p.prep = null; return { ok:true, prep:null, changes:[{ key:'prep', before:'有', after:null, reason:'撤去准备' }], facts:[], text:'已撤去下一场战斗的战前准备。' }; }
  var beforeMonth = nowMonth(s), beforeStones = int(s.stones, 0, 0, 1000000000);
  if(choiceId === 'scout'){
    if(beforeStones < 10) return { ok:false, reason:'stones', msg:'侦察需 10 灵石打点消息。', changes:[], facts:[] };
    coreTx(s, { stones:-10 }, '战前侦察');
    var adv = advanceMonths(s, .5, '战前侦察');
    prep.scouted = true; prep.scoutedAt = nowMonth(s); prep.expiresMonth = nowMonth(s) + 2;
    if(p.duel) p.duel.scouted.encounter = nowMonth(s);
    p.encounter.scouted = true;
    var C = root.V10Combat;
    var sc = null;
    if(C && typeof C.scout === 'function'){
      try { sc = C.scout(s, encounterSpec(s)); } catch(_){ /* 忽略非关键兼容异常 */ }
    }
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '侦察耗材');
    change(changes, 'worldMonths', beforeMonth, nowMonth(s), '侦察耗时半月');
    change(changes, 'prep.scouted', false, true, '侦察完成');
    return { ok:!adv.died, prep:clone(prep), scout:sc, changes:changes, facts:[], text:'侦察完成：' + (sc ? (sc.warning + ' 破解：' + sc.weakness) : '已看清敌方预兆与破绽，下一战暴击与神识获得加成。') };
  }
  if(choiceId.indexOf('terrain_') === 0){
    if(beforeStones < 5) return { ok:false, reason:'stones', msg:'布置地利需 5 灵石。', changes:[], facts:[] };
    coreTx(s, { stones:-5 }, '布置地利');
    var adv2 = advanceMonths(s, .5, '布置地利');
    prep.terrain = choiceId.slice(8); prep.expiresMonth = nowMonth(s) + 2;
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '地利耗材');
    change(changes, 'worldMonths', beforeMonth, nowMonth(s), '布置地利耗时半月');
    change(changes, 'prep.terrain', null, prep.terrain, '战前地利');
    return { ok:!adv2.died, prep:clone(prep), changes:changes, facts:[], text:'已布置「' + terrainName(prep.terrain) + '」，下一场战斗生效。' };
  }
  if(choiceId === 'ally'){
    if(!hasAlly(s)) return { ok:false, reason:'no_ally', msg:'尚无同行护法：可先在人间结交道友、收徒或组建班底。', changes:[], facts:[], solutions:['在人间结识人物（V10People.meetNpc）','收徒或组建班底（V9Crew/V10People）'] };
    if(beforeStones < 10) return { ok:false, reason:'stones', msg:'邀同伴助战需 10 灵石。', changes:[], facts:[] };
    coreTx(s, { stones:-10 }, '邀同伴助战');
    var adv3 = advanceMonths(s, .5, '邀同伴助战');
    prep.ally = true; prep.allyName = allyName(s); prep.expiresMonth = nowMonth(s) + 2;
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '同伴茶礼');
    change(changes, 'prep.ally', false, true, '同伴助战');
    return { ok:!adv3.died, prep:clone(prep), changes:changes, facts:[], text:'「' + prep.allyName + '」答应在下一场战斗入场协战 4 回合。' };
  }
  if(choiceId === 'item_healPill'){
    if(prep.items && prep.items.healPill) return { ok:false, reason:'already_prepped', msg:'回春丹已经备在袖中，下一场战斗即可使用。', changes:[], facts:[] };
    if(bagCount(s, 'healPill') < 1) return { ok:false, reason:'item', msg:'囊中没有回春丹。', changes:[], facts:[], solutions:['炼制回春丹或备药'] };
    coreTx(s, { bag:{ healPill:-1 } }, '战前备药');
    prep.items = prep.items && typeof prep.items === 'object' ? prep.items : {};
    prep.items.healPill = true; prep.item = 'healPill'; prep.expiresMonth = nowMonth(s) + 2;
    change(changes, 'bag.healPill', bagCount(s, 'healPill') + 1, bagCount(s, 'healPill'), '战前备药');
    change(changes, 'prep.items.healPill', false, true, '备药');
    return { ok:true, prep:clone(prep), changes:changes, facts:[], text:'已将一枚回春丹备在袖中：下一场战斗服丹次数 +1。' };
  }
  if(choiceId === 'item_fuzhi'){
    if(prep.items && prep.items.fuzhi) return { ok:false, reason:'already_prepped', msg:'护身符已经备好，下一场战斗即可生效。', changes:[], facts:[] };
    if(bagCount(s, 'fuzhi') < 1) return { ok:false, reason:'item', msg:'囊中没有符纸。', changes:[], facts:[], solutions:['炼制符箓或在坊市购得符纸'] };
    coreTx(s, { bag:{ fuzhi:-1 } }, '战前备符');
    prep.items = prep.items && typeof prep.items === 'object' ? prep.items : {};
    prep.items.fuzhi = true; prep.item = 'fuzhi'; prep.expiresMonth = nowMonth(s) + 2;
    change(changes, 'bag.fuzhi', bagCount(s, 'fuzhi') + 1, bagCount(s, 'fuzhi'), '战前备符');
    change(changes, 'prep.items.fuzhi', false, true, '备符');
    return { ok:true, prep:clone(prep), changes:changes, facts:[], text:'已备好护身符：下一场战斗开局护盾 +10%。' };
  }
  return { ok:false, reason:'unknown_choice', msg:'没有这种准备。', changes:[], facts:[] };
}
function terrainName(id){ return ({ formation:'阵势地利', forest:'林间地利', narrow:'狭道地利', water:'水泽地利', city:'城坊地利' })[id] || String(id || ''); }
function activePrepFor(s){
  var p = readPaths(s), prep = p.prep && typeof p.prep === 'object' ? p.prep : null;
  if(!prep) return null;
  if(prep.expiresMonth && nowMonth(s) > int(prep.expiresMonth, 0, 0, 1000000000)) return null;
  return clone(prep);
}
function duelEnemySpec(s, trial){
  var boss = bossMap()[trial.bossId];
  if(!boss) return null;
  var spec = clone(boss) || {};
  var playerRealm = clamp(int(s && s.realm, 0, 0, 8), 0, 8);
  spec.id = 'open09_' + trial.id; spec.bossId = '';
  spec.name = trial.name + ' · ' + (boss.name || '道关守灵');
  spec.title = trial.subtitle || boss.title || '道关';
  spec.realm = clamp(Math.max(int(boss.realm, 0, 0, 8), playerRealm + 1), 0, 8);
  spec.isBoss = true;
  delete spec.hp; delete spec.maxHp; delete spec.atk; delete spec.def; delete spec.speed; delete spec.power;
  spec.scout = Object.assign({}, boss.scout || {}, { weakness:'留手切磋：' + ((boss.scout && boss.scout.weakness) || '观察预兆，破招与守御拆解。') });
  return spec;
}
function encounterSpec(s){
  var boss = bossMap()['boss_02'] || {};
  var playerRealm = clamp(int(s && s.realm, 0, 0, 8), 0, 8);
  var spec = {
    id:'open09_danger', name:'荒原危境 · 玄甲犀王', title:'高危遭遇', realm:clamp(playerRealm + 2, 1, 8),
    isBoss:false, signature:boss.signature || '冲撞击退', mechanics:['charge','weakpoint'],
    charge:clone(boss.charge) || { name:'裂地狂冲', mult:2.2, turns:2, breakAt:2 },
    weakpoint:clone(boss.weakpoint) || { kind:'闪避冲撞后', turns:2, dmgMult:1.45 },
    phases:[],
    scout:Object.assign({}, boss.scout || {}, { weakness:'先侦察可看破冲撞前摇；借地利、同伴与备药后，低战力也能以破招、闪避和守御取胜。' }),
    rules:{ knockback:true }
  };
  return spec;
}
function activeOpenBattle(s){
  var c = s && s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  return c && c.battle && c.battle.status === 'active' ? c.battle : null;
}
function runDuelBattle(s, trial, mode, kind){
  s = stateNow(s); var p = ensure(s), C = root.V10Combat;
  if(!C || typeof C.start !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  if(kind !== 'encounter' && int(s.realm, 0, 0, 8) < 3) return { ok:false, reason:'realm', msg:'高阶道关需至少金丹境（境界 3）。', changes:[], facts:[], solutions:['先以吐纳、闭关或现有破境流程提升境界'] };
  if(activeOpenBattle(s)) return { ok:false, reason:'battle_active', msg:'已有一场进行中的战斗，请先完成、存档或撤退。', changes:[], facts:[] };
  var spec = kind === 'encounter' ? encounterSpec(s) : duelEnemySpec(s, trial);
  if(!spec) return { ok:false, reason:'no_enemy', msg:'道关守灵尚未显化。', changes:[], facts:[] };
  if(kind === 'duel' && p.duel.wins[trial.id]) return { ok:false, reason:'already_won', msg:'此关已经通过，无需重复斗法。', changes:[], facts:[] };
  var beforeMonth = nowMonth(s), beforeHp = num(s.hp, 0), beforeStones = int(s.stones, 0, 0, 1000000000);
  var adv = advanceMonths(s, 1, kind === 'duel' ? ('斗法证道·' + trial.name) : '高危遭遇');
  if(adv.died) return { ok:true, died:true, changes:[{ key:'worldMonths', before:beforeMonth, after:nowMonth(s), reason:'战前耗时 1 月' }], facts:[], text:'尚未开战，寿元已尽。' };
  var meta = {
    source:kind === 'duel' ? 'open09.duel' : 'open09.encounter', deferReward:true, legacySettle:false, persistHp:true, nonlethal:true,
    open09:{ kind:kind, trialId:trial ? trial.id : 'encounter', nonlethal:true, mode:mode }
  };
  var opts = { enemy:spec, mode:mode === 'quick' ? 'quick' : (mode === 'auto' ? 'auto' : 'manual'), meta:meta, reward:null, maxTurns:36, nonlethal:true };
  var prep = activePrepFor(s);
  if(prep) opts.open09Prep = prep;
  var changes = [];
  change(changes, 'worldMonths', beforeMonth, nowMonth(s), '开战耗时 1 月');
  if(prep) change(changes, 'prep', '已备', '本场生效', '战前准备');
  var res;
  if(mode === 'quick'){
    res = C.quickResolve(s, opts);
    change(changes, 'hp', beforeHp, num(s.hp, 0), '战后气血');
    return { ok:!!(res && res.ok !== false && res.status !== undefined) || !!(res && res.result), result:res, battleId:res && (res.battleId || res.id), changes:changes, facts:[], text:(res && res.text) || '快速结算完成。' };
  }
  var started = C.start(s, opts);
  if(!started || !started.ok) return { ok:false, reason:'start_failed', msg:(started && started.msg) || '战斗无法开始', changes:changes, facts:[] };
  if(mode === 'auto'){
    var rr = C.resolve(s, started.battle, { maxActions:260 });
    change(changes, 'hp', beforeHp, num(s.hp, 0), '战后气血');
    return { ok:true, result:rr, battleId:started.id, changes:changes, facts:[], text:(rr && rr.text) || '自动战斗完成。' };
  }
  return { ok:true, battleId:started.id, battle:clone(started.battle), openBattle:true, changes:changes, facts:[], text:'已进入手动战斗：可出招、侦察预兆、破招或撤退；准备效果已生效。' };
}
function retreatBattle(s){
  s = stateNow(s); var C = root.V10Combat;
  if(!C || typeof C.abandonBattle !== 'function') return { ok:false, reason:'combat_missing', msg:'战斗系统尚未载入。', changes:[], facts:[] };
  var b = activeOpenBattle(s);
  if(!b) return { ok:false, reason:'no_battle', msg:'当前没有可撤退的战斗。', changes:[], facts:[] };
  var before = num(s.hp, 0), r = C.abandonBattle(s);
  if(!r || !r.ok) return { ok:false, reason:'retreat_failed', msg:(r && r.msg) || '撤退失败', changes:[], facts:[] };
  return { ok:true, result:r.result, changes:[{ key:'hp', before:before, after:num(s.hp, 0), reason:'撤退' }], facts:[], text:'你脱离战斗，未领取胜者奖励；战斗记录已保留。' };
}
function onBattleFinished(s, b, result){
  if(!s || !b || !result) return;
  var source = b.meta && b.meta.source ? String(b.meta.source) : '';
  if(source === 'rehearsal' || source === 'simulation' || (b.meta && b.meta.simulation)) return;
  var p = ensure(s);
  if(!p) return;
  var open = b.meta && b.meta.open09 && typeof b.meta.open09 === 'object' ? b.meta.open09 : {};
  var kind = open.kind || (source === 'open09.duel' ? 'duel' : source === 'open09.encounter' ? 'encounter' : '');
  var win = !!result.win, status = result.status || (win ? 'won' : 'lost');
  var player = b.player || {};
  var usedSchools = player.schoolUses && typeof player.schoolUses === 'object' ? player.schoolUses : {};
  Object.keys(usedSchools).forEach(function(sch){
    if(!schoolDef(sch)) return;
    var n = clamp(int(usedSchools[sch], 1, 1, 20), 1, 20);
    addExperience(s, sch, n, 'combat', '实战：' + (b.enemy && b.enemy.name || '对手'));
  });
  var factData = {
    battleId:b.id, enemyId:(b.enemy && (b.enemy.bossId || b.enemy.id)) || '', enemyName:(b.enemy && b.enemy.name) || '',
    win:win, status:status, turns:int(result.turns || b.turn, 1, 1, 999), mode:String(b.mode || 'manual'),
    nonlethal:!!(result.nonlethal || (b.meta && b.meta.nonlethal)), kind:kind || 'battle',
    trialId:open.trialId || '', source:source || 'v10', resolvedBy:open.resolvedBy || ''
  };
  emitFact(s, 'paths.duelEnded', factData, 'battle:' + b.id);
  if(kind === 'duel' && open.trialId){
    var tid = String(open.trialId);
    var row = { at:nowMonth(s), win:win, status:status, turns:int(result.turns || b.turn, 1, 1, 999), mode:String(b.mode || 'manual'), battleId:b.id, nonlethal:!!factData.nonlethal };
    p.duel.results[tid] = row;
    if(win){
      var first = !p.duel.wins[tid];
      p.duel.wins[tid] = row;
      if(first){
        var all = TRIALS.every(function(t){ return !!p.duel.wins[t.id]; });
        if(all && !p.duel.mastered){
          p.duel.mastered = true; p.duel.masteredAt = nowMonth(s);
          emitFact(s, 'paths.mastered', { kind:'path', path:'duel', name:'斗法证道', trials:TRIALS.map(function(t){ return t.id; }), nonlethal:true }, 'path:duel');
        }
      }
    } else {
      pushCap(p.duel.attempts, { at:nowMonth(s), trialId:tid, win:false, status:status, battleId:b.id, mode:String(b.mode || 'manual') }, 30);
    }
  } else if(kind === 'encounter'){
    pushCap(p.encounter.results, { at:nowMonth(s), win:win, status:status, turns:int(result.turns || b.turn, 1, 1, 999), battleId:b.id, mode:String(b.mode || 'manual') }, 30);
  }
}
function resolveEncounterPeace(s, choiceId){
  s = stateNow(s); var p = ensure(s), changes = [];
  if(choiceId === 'avoid'){
    p.encounter.avoided = int(p.encounter.avoided, 0, 0, 1000) + 1;
    return { ok:true, avoided:true, changes:[{ key:'encounter.avoided', before:p.encounter.avoided - 1, after:p.encounter.avoided, reason:'避战' }], facts:[], text:'你绕开荒原危境，保存实力；没有战利品，也没有伤亡。' };
  }
  if(choiceId === 'negotiate'){
    if(int(s.stones, 0, 0, 1000000000) < 15) return { ok:false, reason:'stones', msg:'交涉需备 15 灵石作盘缠或赔礼。', changes:[], facts:[] };
    if(!p.encounter.scouted) return { ok:false, reason:'need_scout', msg:'尚未侦察对方来路与诉求，贸然交涉难以成事。', changes:[], facts:[], solutions:['先侦察（半月 · 10 灵石）再交涉'] };
    var beforeStones = int(s.stones, 0, 0, 1000000000), beforeMonth = nowMonth(s);
    coreTx(s, { stones:-15 }, '危境交涉');
    var adv = advanceMonths(s, 1, '危境交涉');
    p.encounter.negotiated = int(p.encounter.negotiated, 0, 0, 1000) + 1;
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '交涉盘缠');
    change(changes, 'worldMonths', beforeMonth, nowMonth(s), '交涉耗时 1 月');
    change(changes, 'encounter.negotiated', p.encounter.negotiated - 1, p.encounter.negotiated, '和平交涉');
    var facts = [];
    var f = emitFact(s, 'paths.duelEnded', { kind:'encounter', status:'negotiated', win:true, nonlethal:true, resolvedBy:'negotiate', enemyId:'open09_danger', enemyName:'荒原危境 · 玄甲犀王', turns:0, mode:'talk', source:'open09.encounter' }, 'negotiate:' + nowMonth(s) + ':' + p.encounter.negotiated);
    if(f) facts.push(f);
    return { ok:!adv.died, changes:changes, facts:facts, text:'你以侦察所得与对方谈妥条件，危境化解，未动刀兵。' };
  }
  if(choiceId === 'escort'){
    if(!hasAlly(s)) return { ok:false, reason:'no_ally', msg:'护送需有可信同伴或护法同行。', changes:[], facts:[], solutions:['先结交道友、收徒或组建班底'] };
    if(!p.encounter.scouted) return { ok:false, reason:'need_scout', msg:'尚未侦察路线与埋伏，护送风险过高。', changes:[], facts:[], solutions:['先侦察（半月 · 10 灵石）再护送'] };
    var beforeMonth2 = nowMonth(s);
    var adv2 = advanceMonths(s, 1, '护送药队');
    var beforeStones2 = int(s.stones, 0, 0, 1000000000);
    coreTx(s, { stones:25 }, '护送药队酬谢');
    p.encounter.escorted = int(p.encounter.escorted, 0, 0, 1000) + 1;
    change(changes, 'worldMonths', beforeMonth2, nowMonth(s), '护送耗时 1 月');
    change(changes, 'stones', beforeStones2, int(s.stones, 0, 0, 1000000000), '护送酬谢');
    change(changes, 'encounter.escorted', p.encounter.escorted - 1, p.encounter.escorted, '完成护送');
    var facts2 = [];
    var f2 = emitFact(s, 'paths.duelEnded', { kind:'encounter', status:'escorted', win:true, nonlethal:true, resolvedBy:'escort', enemyId:'open09_danger', enemyName:'荒原危境 · 玄甲犀王', turns:0, mode:'escort', source:'open09.encounter' }, 'escort:' + nowMonth(s) + ':' + p.encounter.escorted);
    if(f2) facts2.push(f2);
    return { ok:!adv2.died, changes:changes, facts:facts2, text:'你与同伴护送药队绕过危境，无人伤亡，获谢礼 25 灵石。' };
  }
  return { ok:false, reason:'unknown_choice', msg:'没有这种应对。', changes:[], facts:[] };
}

/* ==================== 三条高阶道路 ==================== */
function externalCrisis(s){
  var p = readPaths(s), list = Array.isArray(p.worldFacts) ? p.worldFacts : [];
  for(var i = list.length - 1; i >= 0; i--){
    var f = list[i], t = String(f.type || '');
    if(/worlds\.(crisis|plague|disaster|epidemic)/i.test(t) || (f.data && (f.data.crisis || f.data.plague))){
      var d = f.data && (f.data.crisis || f.data.plague) ? (f.data.crisis || f.data.plague) : f.data;
      if(d && typeof d === 'object'){
        return {
          id:String(d.id || f.id || ('external:' + locOf(s).id)), locId:String(d.locId || locOf(s).id),
          title:String(d.title || d.name || '外部灾病'), severity:clamp(int(d.severity, 2, 1, 3), 1, 3),
          source:'external', factId:f.id
        };
      }
    }
  }
  return null;
}
function localCrisis(s){
  var ext = externalCrisis(s);
  if(ext){
    var sev = clamp(int(ext.severity, 2, 1, 3), 1, 3);
    ext.severity = sev;
    if(!ext.required || typeof ext.required !== 'object') ext.required = { heal:2 + (sev >= 2 ? 1 : 0), qingxin:1 };
    if(!ext.brewProof || typeof ext.brewProof !== 'object') ext.brewProof = { heal:2, qingxin:1 };
    return ext;
  }
  var loc = locOf(s), omen = null;
  try { if(root.V54World && typeof root.V54World.omenFor === 'function') omen = root.V54World.omenFor(s); } catch(_){ /* 忽略非关键兼容异常 */ }
  var plague = omen && omen.id === 'plague';
  var severity = plague ? 2 : (int(loc.danger, 1, 1, 10) >= 4 ? 2 : 1);
  return {
    id:'local:' + loc.id, locId:loc.id, title:loc.name + (plague ? '时疫' : '湿寒时疫'),
    severity:severity, source:'v54-omen', omen:omen ? omen.id : 'clear',
    required:{ heal:2 + (severity >= 2 ? 1 : 0), qingxin:1 }, brewProof:{ heal:2, qingxin:1 }
  };
}
function healCrisis(s){
  var p = ensure(s), crisis = localCrisis(s);
  if(!p.heal.crisis || p.heal.crisis.id !== crisis.id){
    p.heal.crisis = {
      id:crisis.id, locId:crisis.locId, title:crisis.title, severity:crisis.severity, source:crisis.source,
      required:crisis.required, brewProof:crisis.brewProof, diagnosedAt:0, brews:{ heal:0, qingxin:0 },
      delivered:false, deliveredAt:0, relievedByAscended:false
    };
  }
  return p.heal.crisis;
}
function healAction(s, choiceId, ctx){
  s = stateNow(s); ctx = ctx || {};
  var p = ensure(s), changes = [], Alch = root.V7Alchemy;
  if(!Alch || typeof Alch.brew !== 'function' || typeof Alch.learn !== 'function') return { ok:false, reason:'alchemy_missing', msg:'丹道系统尚未载入，无法以丹术济世。', changes:[], facts:[] };
  if(int(s.realm, 0, 0, 8) < 3) return { ok:false, reason:'realm', msg:'高阶丹术济世需至少金丹境（境界 3）。', changes:[], facts:[], solutions:['先以吐纳、闭关或现有破境流程提升境界'] };
  if(choiceId === 'learn_heal' || choiceId === 'learn_qingxin'){
    var rid = choiceId === 'learn_heal' ? 'heal' : 'qingxin';
    try { Alch.ensure(s); } catch(_){ /* 忽略非关键兼容异常 */ }
    if(s.v7Alchemy && s.v7Alchemy.recipes && s.v7Alchemy.recipes[rid]) return { ok:true, already:true, changes:[], facts:[], text:'已掌握「' + (rid === 'heal' ? '疗伤丹' : '清心丹') + '」丹方。' };
    var lr = Alch.learn(s, rid);
    if(!lr || !lr.ok) return { ok:false, reason:'learn_failed', msg:(lr && lr.msg) || '学习丹方失败', changes:[], facts:[] };
    return { ok:true, changes:[{ key:'v7Alchemy.recipes.' + rid, before:null, after:'learned', reason:'学习丹方' }], facts:[], text:lr.text || '已学会丹方。' };
  }
  var crisis = healCrisis(s);
  var mastered = !!(p.heal.mastered && p.heal.mastered[crisis.id]);
  if(choiceId === 'diagnose'){
    if(mastered) return { ok:false, reason:'already_mastered', msg:'此地的灾病已经救治完成。', changes:[], facts:[] };
    if(crisis.diagnosedAt) return { ok:false, reason:'already_diagnosed', msg:'已经辨明此地疫症，可直接炼药送药。', changes:[], facts:[] };
    var beforeMonth = nowMonth(s);
    var adv = advanceMonths(s, 1, '巡诊辨症');
    crisis.diagnosedAt = nowMonth(s);
    p.heal.lastAt = nowMonth(s);
    change(changes, 'worldMonths', beforeMonth, nowMonth(s), '巡诊耗时 1 月');
    change(changes, 'heal.crisis.diagnosedAt', 0, crisis.diagnosedAt, '辨明疫症');
    logPath(s, '巡诊辨症：' + crisis.title + '（需疗伤丹 ×' + crisis.required.heal + '、清心丹 ×' + crisis.required.qingxin + '，并留下真实炼丹实证）');
    return { ok:!adv.died, crisis:clone(crisis), changes:changes, facts:[], text:'你在' + locOf(s).name + '辨明「' + crisis.title + '」：需真实炼成疗伤丹 2 炉、清心丹 1 炉，并送出疗伤丹 ×' + crisis.required.heal + '、清心丹 ×' + crisis.required.qingxin + '。' };
  }
  if(choiceId === 'brew_heal' || choiceId === 'brew_qingxin'){
    var type = choiceId === 'brew_heal' ? 'heal' : 'qingxin';
    if(!crisis.diagnosedAt) return { ok:false, reason:'need_diagnose', msg:'尚未辨明疫症，先巡诊再对症炼药。', changes:[], facts:[], solutions:['先巡诊辨症（1 月）'] };
    if(mastered) return { ok:false, reason:'already_mastered', msg:'此地的灾病已经救治完成，无需再炼。', changes:[], facts:[] };
    try { Alch.ensure(s); } catch(_){ /* 忽略非关键兼容异常 */ }
    if(!(s.v7Alchemy && s.v7Alchemy.recipes && s.v7Alchemy.recipes[type])) return { ok:false, reason:'need_recipe', msg:'尚未学会「' + (type === 'heal' ? '疗伤丹' : '清心丹') + '」丹方。', changes:[], facts:[], solutions:['先点击学习丹方（真实调用 V7Alchemy.learn）'] };
    var recipe = (Alch.RECIPES || []).filter(function(r){ return r.id === type; })[0];
    var plan = typeof Alch.brewPlan === 'function' ? Alch.brewPlan(s, recipe) : null;
    if(plan && plan.lack && plan.lack.length) return { ok:false, reason:'materials', msg:'炼丹原料不足：缺 ' + plan.lack.join('、') + '。', changes:[], facts:[], solutions:['入山采药（V34 山野历练）或种植/购买灵草'] };
    var beforeM = nowMonth(s), beforeBag = clone(s.bag || {}), beforeHp = num(s.hp, 0), beforeHeart = int(s.heartDemon, 0, 0, 100);
    var advB = advanceMonths(s, 1, '炼制济世丹');
    var br = Alch.brew(s, type, '文火');
    if(br && br.ok){
      crisis.brews[type] = int(crisis.brews[type], 0, 0, 99) + 1;
      change(changes, 'worldMonths', beforeM, nowMonth(s), '炼丹耗时 1 月');
      change(changes, 'heal.crisis.brews.' + type, crisis.brews[type] - 1, crisis.brews[type], '真实炼丹成功');
      change(changes, 'bag.' + type + 'Pill', int(beforeBag[type + 'Pill'], 0, 0, 999), bagCount(s, type + 'Pill'), '成丹入库');
      logPath(s, '为「' + crisis.title + '」炼成' + (type === 'heal' ? '疗伤丹' : '清心丹') + '（第 ' + crisis.brews[type] + ' 炉实证）');
      return { ok:!advB.died, brewed:true, brew:clone(br), crisis:clone(crisis), changes:changes, facts:[], text:(br.text || '成丹。') + ' 济世实证：' + type + ' 已成功 ' + crisis.brews[type] + ' 炉。' };
    }
    change(changes, 'worldMonths', beforeM, nowMonth(s), '炼丹耗时 1 月');
    change(changes, 'hp', beforeHp, num(s.hp, 0), '炸炉反噬');
    change(changes, 'heartDemon', beforeHeart, int(s.heartDemon, 0, 0, 100), '炸炉反噬');
    return { ok:false, reason:'brew_failed', brewed:false, changes:changes, facts:[], text:(br && br.msg) || '炼丹失败，药材已耗。' };
  }
  if(choiceId === 'deliver'){
    if(mastered) return { ok:false, reason:'already_mastered', msg:'此地的灾病已经救治完成。', changes:[], facts:[] };
    if(!crisis.diagnosedAt) return { ok:false, reason:'need_diagnose', msg:'尚未辨明疫症，先巡诊再送药。', changes:[], facts:[], solutions:['先巡诊辨症（1 月）'] };
    if(crisis.brews.heal < crisis.brewProof.heal || crisis.brews.qingxin < crisis.brewProof.qingxin){
      return { ok:false, reason:'need_brew_proof', msg:'需先真实炼成疗伤丹 ' + crisis.brewProof.heal + ' 炉、清心丹 ' + crisis.brewProof.qingxin + ' 炉（当前 ' + crisis.brews.heal + '/' + crisis.brewProof.heal + '、' + crisis.brews.qingxin + '/' + crisis.brewProof.qingxin + '）。', changes:[], facts:[], solutions:['继续对症炼药，成丹会同时留下实证'] };
    }
    var needHeal = crisis.required.heal, needQing = crisis.required.qingxin;
    if(bagCount(s, 'healPill') < needHeal || bagCount(s, 'qingxinPill') < needQing){
      return { ok:false, reason:'pills', msg:'送药需疗伤丹 ×' + needHeal + '、清心丹 ×' + needQing + '（现有 ' + bagCount(s, 'healPill') + '、' + bagCount(s, 'qingxinPill') + '）。', changes:[], facts:[], solutions:['再炼几炉补足药量，或先用已有成丹'] };
    }
    var beforeMonthD = nowMonth(s), beforeHeal = bagCount(s, 'healPill'), beforeQing = bagCount(s, 'qingxinPill');
    var advD = advanceMonths(s, 1, '送药救治' + crisis.title);
    var tx = coreTx(s, { bag:{ healPill:-needHeal, qingxinPill:-needQing } }, '送药救治「' + crisis.title + '」');
    if(!tx || tx.ok === false) return { ok:false, reason:'settle_failed', msg:(tx && tx.msg) || '送药结算失败', changes:[], facts:[] };
    crisis.delivered = true; crisis.deliveredAt = nowMonth(s);
    p.heal.mastered[crisis.id] = { at:nowMonth(s), locId:crisis.locId, title:crisis.title, severity:crisis.severity, doses:{ heal:needHeal, qingxin:needQing }, brews:clone(crisis.brews), verified:true };
    p.heal.lastAt = nowMonth(s);
    addExperience(s, 'alchemy', 6, 'craft', '救治' + crisis.title);
    try { if(root.V3 && typeof root.V3.addChronicle === 'function') root.V3.addChronicle((s.name || '一位修士') + '在' + locOf(s).name + '以丹术救治' + crisis.title + '，活人无数。', '丹术济世', { player:true }); } catch(_){ /* 忽略非关键兼容异常 */ }
    try { if(root.V34Destiny && typeof root.V34Destiny.pushBookEntry === 'function') root.V34Destiny.pushBookEntry(s, { type:'heal', title:'丹术济世 · ' + crisis.title, choice:'真实炼丹并送药', text:'你在' + locOf(s).name + '辨症、开炉、送药，以真实炼成的疗伤丹与清心丹救治地方灾病。', summary:'救治' + crisis.title }); } catch(_){ /* 忽略非关键兼容异常 */ }
    change(changes, 'worldMonths', beforeMonthD, nowMonth(s), '送药耗时 1 月');
    change(changes, 'bag.healPill', beforeHeal, bagCount(s, 'healPill'), '送出疗伤丹 ×' + needHeal);
    change(changes, 'bag.qingxinPill', beforeQing, bagCount(s, 'qingxinPill'), '送出清心丹 ×' + needQing);
    change(changes, 'heal.mastered.' + crisis.id, null, 'verified', '丹术济世');
    var facts = [];
    var f = emitFact(s, 'paths.mastered', { kind:'path', path:'heal', name:'丹术济世', crisisId:crisis.id, locId:crisis.locId, title:crisis.title, doses:{ heal:needHeal, qingxin:needQing }, brews:clone(crisis.brews), verified:true }, 'path:heal:' + crisis.id);
    if(f) facts.push(f);
    logPath(s, '丹术济世：救治「' + crisis.title + '」，送出疗伤丹 ×' + needHeal + '、清心丹 ×' + needQing + '。');
    return { ok:!advD.died, mastered:true, crisis:clone(crisis), changes:changes, facts:facts, text:'「' + crisis.title + '」得到救治：真实炼药实证 ' + crisis.brews.heal + '/' + crisis.brews.qingxin + ' 炉，送出疗伤丹 ×' + needHeal + '、清心丹 ×' + needQing + '。' };
  }
  return { ok:false, reason:'unknown_choice', msg:'没有这种济世行动。', changes:[], facts:[] };
}
function gateWorlds(s){
  var curId = worldIdOf(s), list = [];
  try { if(root.V7Cosmos && Array.isArray(root.V7Cosmos.WORLDS)) list = root.V7Cosmos.WORLDS; } catch(_){ /* 忽略非关键兼容异常 */ }
  var cur = list.filter(function(w){ return w && w.id === curId; })[0] || { id:curId, name:curId === 'qingming' ? '青冥剑界' : curId };
  var other = list.filter(function(w){ return w && w.id !== curId; })[0] || { id:curId === 'qingming' ? 'yaogu' : 'qingming', name:curId === 'qingming' ? '万妖古界' : '青冥剑界' };
  return { a:{ id:cur.id, name:cur.name || cur.id }, b:{ id:other.id, name:other.name || other.id } };
}
function gateReq(){ return { survey:{ months:1 }, stabilize:{ months:1, ore:1, jade:1, affinity:2 }, mend:{ months:1, ore:2, jade:1 }, anchor:{ months:1, stones:10, affinity:3 } }; }
function gateAction(s, choiceId){
  s = stateNow(s); var p = ensure(s), changes = [];
  if(int(s.realm, 0, 0, 8) < 3) return { ok:false, reason:'realm', msg:'高阶界门修复需至少金丹境（境界 3）。', changes:[], facts:[], solutions:['先以吐纳、闭关或现有破境流程提升境界'] };
  if(!p.gate.worlds) p.gate.worlds = gateWorlds(s);
  var st = p.gate.stages;
  if(choiceId === 'survey'){
    if(st.surveyed) return { ok:false, reason:'already_done', msg:'已经完成界门勘察。', changes:[], facts:[] };
    var beforeM = nowMonth(s);
    var adv = advanceMonths(s, 1, '勘察界门');
    st.surveyed = true; p.gate.worlds = gateWorlds(s);
    p.gate.history.push({ stage:'survey', at:nowMonth(s) });
    change(changes, 'worldMonths', beforeM, nowMonth(s), '勘察耗时 1 月');
    change(changes, 'gate.stages.surveyed', false, true, '勘察两界界门');
    return { ok:!adv.died, worlds:clone(p.gate.worlds), changes:changes, facts:[], text:'勘察完成：' + p.gate.worlds.a.name + ' ↔ ' + p.gate.worlds.b.name + ' 的界门裂隙已标出。下一步需阵修亲和 2，以及寒铁/矿石 ×1、紫晶/玉材 ×1 布阵定界。' };
  }
  if(choiceId === 'stabilize'){
    if(!st.surveyed) return { ok:false, reason:'need_survey', msg:'尚未勘察界门，先勘察再布阵。', changes:[], facts:[], solutions:['先勘察界门（1 月）'] };
    if(st.stabilized) return { ok:false, reason:'already_done', msg:'界门已经布阵定界。', changes:[], facts:[] };
    if(formationAffinity(s) < 2) return { ok:false, reason:'affinity', msg:'阵修亲和不足：需亲和 2（当前 ' + formationAffinity(s) + '）。', changes:[], facts:[], solutions:trainingSolutions(s, 'formation') };
    if(bagCount(s, 'ore') < 1 || bagCount(s, 'jade') < 1) return { ok:false, reason:'materials', msg:'布阵需矿石 ×1、玉材 ×1（现有 ' + bagCount(s, 'ore') + '、' + bagCount(s, 'jade') + '）。', changes:[], facts:[], solutions:['山野采集（V34 山野历练）','探索/坊市取得材料','若 08 线提供材料事实，可经 consume 纳入'] };
    var beforeM2 = nowMonth(s), beforeOre = bagCount(s, 'ore'), beforeJade = bagCount(s, 'jade');
    var adv2 = advanceMonths(s, 1, '布阵定界');
    var tx = coreTx(s, { bag:{ ore:-1, jade:-1 } }, '布阵定界');
    if(!tx || tx.ok === false) return { ok:false, reason:'settle_failed', msg:(tx && tx.msg) || '材料扣除失败', changes:[], facts:[] };
    st.stabilized = true;
    p.gate.history.push({ stage:'stabilize', at:nowMonth(s), worlds:clone(p.gate.worlds) });
    addExperience(s, 'formation', 3, 'craft', '布阵定界');
    change(changes, 'worldMonths', beforeM2, nowMonth(s), '布阵耗时 1 月');
    change(changes, 'bag.ore', beforeOre, bagCount(s, 'ore'), '布阵耗材');
    change(changes, 'bag.jade', beforeJade, bagCount(s, 'jade'), '布阵耗材');
    change(changes, 'gate.stages.stabilized', false, true, '布阵定界');
    return { ok:!adv2.died, changes:changes, facts:[], text:'阵纹落入界门裂隙，两界界门暂时稳定。下一步合缝需矿石 ×2、玉材 ×1。' };
  }
  if(choiceId === 'mend'){
    if(!st.stabilized) return { ok:false, reason:'need_stabilize', msg:'尚未布阵定界。', changes:[], facts:[], solutions:['先布阵定界'] };
    if(st.mended) return { ok:false, reason:'already_done', msg:'界门已经合缝。', changes:[], facts:[] };
    if(bagCount(s, 'ore') < 2 || bagCount(s, 'jade') < 1) return { ok:false, reason:'materials', msg:'合缝需矿石 ×2、玉材 ×1（现有 ' + bagCount(s, 'ore') + '、' + bagCount(s, 'jade') + '）。', changes:[], facts:[], solutions:['山野采集/探索/坊市补足材料'] };
    var beforeM3 = nowMonth(s), beforeOre2 = bagCount(s, 'ore'), beforeJade2 = bagCount(s, 'jade');
    var adv3 = advanceMonths(s, 1, '合缝界门');
    var tx2 = coreTx(s, { bag:{ ore:-2, jade:-1 } }, '合缝界门');
    if(!tx2 || tx2.ok === false) return { ok:false, reason:'settle_failed', msg:(tx2 && tx2.msg) || '材料扣除失败', changes:[], facts:[] };
    st.mended = true;
    p.gate.history.push({ stage:'mend', at:nowMonth(s) });
    addExperience(s, 'formation', 4, 'craft', '合缝界门');
    change(changes, 'worldMonths', beforeM3, nowMonth(s), '合缝耗时 1 月');
    change(changes, 'bag.ore', beforeOre2, bagCount(s, 'ore'), '合缝耗材');
    change(changes, 'bag.jade', beforeJade2, bagCount(s, 'jade'), '合缝耗材');
    change(changes, 'gate.stages.mended', false, true, '合缝界门');
    return { ok:!adv3.died, changes:changes, facts:[], text:'两界裂隙已合缝，界门灵光趋于平顺。最后锚定需阵修亲和 3 与 10 灵石。' };
  }
  if(choiceId === 'anchor'){
    if(!st.mended) return { ok:false, reason:'need_mend', msg:'尚未合缝界门。', changes:[], facts:[], solutions:['先合缝界门'] };
    if(st.anchored || p.gate.mastered) return { ok:false, reason:'already_mastered', msg:'界门已经锚定完成。', changes:[], facts:[] };
    if(formationAffinity(s) < 3) return { ok:false, reason:'affinity', msg:'锚定界门需阵修亲和 3（当前 ' + formationAffinity(s) + '）。', changes:[], facts:[], solutions:trainingSolutions(s, 'formation') };
    if(int(s.stones, 0, 0, 1000000000) < 10) return { ok:false, reason:'stones', msg:'锚定需 10 灵石。', changes:[], facts:[], solutions:['通过悬赏/采集/商路筹集灵石'] };
    var beforeM4 = nowMonth(s);
    var adv4 = advanceMonths(s, 1, '锚定两界界门');
    var beforeStones = int(s.stones, 0, 0, 1000000000);
    var tx3 = coreTx(s, { stones:-10 }, '锚定两界界门');
    if(!tx3 || tx3.ok === false) return { ok:false, reason:'settle_failed', msg:(tx3 && tx3.msg) || '灵石扣除失败', changes:[], facts:[] };
    st.anchored = true; p.gate.mastered = true; p.gate.at = nowMonth(s);
    p.gate.history.push({ stage:'anchor', at:nowMonth(s), worlds:clone(p.gate.worlds) });
    addExperience(s, 'formation', 6, 'craft', '锚定两界界门');
    var worlds = clone(p.gate.worlds);
    try { if(root.V3 && typeof root.V3.addChronicle === 'function') root.V3.addChronicle((s.name || '一位阵修') + '修复' + worlds.a.name + '与' + worlds.b.name + '之间崩裂的界门，两界商旅重新往来。', '界门修复', { player:true }); } catch(_){ /* 忽略非关键兼容异常 */ }
    try { if(root.V34Destiny && typeof root.V34Destiny.pushBookEntry === 'function') root.V34Destiny.pushBookEntry(s, { type:'gate', title:'界门修复 · ' + worlds.a.name + ' ↔ ' + worlds.b.name, choice:'阵道、材料与时间', text:'你以阵纹、寒铁与玉材逐段修复界门裂隙，并锚定两界通道。', summary:'修复两界界门' }); } catch(_){ /* 忽略非关键兼容异常 */ }
    change(changes, 'worldMonths', beforeM4, nowMonth(s), '锚定耗时 1 月');
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '锚定耗材');
    change(changes, 'gate.mastered', false, true, '界门修复完成');
    var facts = [];
    var f = emitFact(s, 'paths.mastered', { kind:'path', path:'gate', name:'界门修复', worlds:worlds, stages:clone(st), materials:{ ore:3, jade:2, stones:10 }, verified:true }, 'path:gate:' + worlds.a.id + ':' + worlds.b.id);
    if(f) facts.push(f);
    logPath(s, '界门修复：' + worlds.a.name + ' ↔ ' + worlds.b.name + ' 重新稳定。');
    return { ok:!adv4.died, mastered:true, worlds:worlds, changes:changes, facts:facts, text:'界门修复完成：' + worlds.a.name + ' ↔ ' + worlds.b.name + ' 重新稳定，两界因果已记入史册。' };
  }
  return { ok:false, reason:'unknown_choice', msg:'没有这种界门行动。', changes:[], facts:[] };
}

/* ==================== 突破、飞升与传承 ==================== */
function masteredHighPaths(s){
  var p = readPaths(s), out = [];
  if(p.duel && p.duel.mastered) out.push('duel');
  if(p.heal && p.heal.mastered && Object.keys(p.heal.mastered).length) out.push('heal');
  if(p.gate && p.gate.mastered) out.push('gate');
  return out;
}
function isAscended(s){
  var p = readPaths(s);
  return int(s && s.realm, 0, 0, 20) >= 9 || !!(p.ascension && p.ascension.ascended);
}
function previewBreakthrough(s, pathId, strategy){
  strategy = ['steady','pill','burnLife'].indexOf(strategy) >= 0 ? strategy : 'steady';
  var p = readPaths(s), paths = masteredHighPaths(s), path = pathId && paths.indexOf(pathId) >= 0 ? pathId : (paths[0] || '');
  var blockers = [], solutions = [];
  if(!path){ blockers.push('尚未完成任一高阶道路（斗法证道/丹术济世/界门修复）'); solutions.push('完成至少一条高阶道路的全部真实验证'); }
  if(int(s.realm, 0, 0, 8) < 3){ blockers.push('境界不足 3（金丹）'); solutions.push('先以现有吐纳/闭关提升境界'); }
  if(int(s.layer, 1, 1, 9) !== 9){ blockers.push('当前未至第九层圆满，大境突破需第 9 层'); solutions.push('将当前小境修至第 9 层'); }
  var qmax = qiMaxOf(s), qi = num(s && s.qi, 0);
  if(qi < qmax){ blockers.push('修为未圆满（' + Math.round(qi) + '/' + qmax + '）'); solutions.push('以现有吐纳、闭关或聚气丹补满修为'); }
  if(activeOpenBattle(s)) blockers.push('进行中的战斗尚未结束');
  var c = s && s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  if(c && c.tribulation && c.tribulation.status === 'active') blockers.push('已有一场渡劫正在进行');
  var V34 = root.V34Systems;
  if(!V34 || typeof V34.v4PerformBreak !== 'function' || typeof V34.breakPlanInfo !== 'function'){ blockers.push('现有 V34 破境系统尚未载入'); }
  var info = null;
  if(V34 && typeof V34.breakPlanInfo === 'function'){
    try {
      var sim = clone(s) || s;
      info = withGlobalState(sim, function(){ return V34.breakPlanInfo(strategy); });
    } catch(_){ info = null; }
  }
  if(strategy === 'pill' && bagCount(s, 'foundationPill') < 1 && int(s && s.lifePills, 0, 0, 999) < 1){
    blockers.push('缺少破境丹（或可用丹胚）');
    solutions.push('以现有丹道炼制破境丹，或改选稳扎道基');
  }
  var safety = {
    steady:'保底：稳扎道基，失败不跌境、道途掌握与事实全部保留；败后可静养 1 月恢复暗伤，再整备重试。',
    pill:'借丹护关：消耗 1 枚破境丹/丹胚，成功率更高；失败不跌境，但丹药与修为损耗不返。',
    burnLife:'燃寿强破：额外燃烧约 12% 剩余寿元换取成功率；失败可能伤及寿元根基，不推荐作为保底。'
  }[strategy];
  var costs = ['耗时 ' + (info ? info.months : (strategy === 'steady' ? 8 : strategy === 'burnLife' ? 4 : 6)) + ' 月'];
  if(strategy === 'pill') costs.push('破境丹/丹胚 ×1');
  if(strategy === 'burnLife') costs.push('额外寿元约 12%');
  if(int(s.layer, 1, 1, 9) === 9) costs.push('成功后修为清零并晋境');
  return {
    ok:blockers.length === 0, canAttempt:blockers.length === 0, pathId:path, masteredPaths:paths, strategy:strategy,
    blockers:blockers, solutions:solutions, chance:info ? Math.round(num(info.chance, 0) * 1000) / 1000 : null,
    months:info ? info.months : null, major:info ? !!info.major : true, name:info ? info.name : strategy,
    costs:costs, safetyNet:safety, risk:'失败会损失部分修为、气血并增加暗伤（由现有 V34 破境结算）；不跌大境。',
    recovery:['静养调息（现有 V34 healCultivation，1 月）','回春丹/宗门同门/悟性反照等现有恢复路线'],
    willAscend:int(s.realm, 0, 0, 8) === 8 && int(s.layer, 1, 1, 9) === 9
  };
}
function breakthroughAction(s, strategy, ctx){
  s = stateNow(s); ctx = ctx || {};
  strategy = ['steady','pill','burnLife'].indexOf(strategy) >= 0 ? strategy : 'steady';
  var p = ensure(s), changes = [], facts = [];
  var pre = previewBreakthrough(s, ctx.pathId || '', strategy);
  if(!pre.ok) return { ok:false, reason:'blocked', msg:pre.blockers[0] || '突破条件未满足', blockers:pre.blockers, solutions:pre.solutions, preview:pre, changes:[], facts:[] };
  var V34 = root.V34Systems;
  var before = {
    realm:int(s.realm, 0, 0, 20), layer:int(s.layer, 1, 1, 9), qi:num(s.qi, 0), hp:num(s.hp, 0),
    heartDemon:int(s.heartDemon, 0, 0, 100), injuries:int(s.v34 && s.v34.injuries, 0, 0, 99),
    stones:int(s.stones, 0, 0, 1000000000), foundationPill:bagCount(s, 'foundationPill'), lifePills:int(s.lifePills, 0, 0, 999),
    ageMonths:num(s.ageMonths, 0)
  };
  var preInfo = pre;
  var ret = null;
  try {
    ret = withGlobalState(s, function(){ return V34.v4PerformBreak(strategy, { instant:true }); });
    if(ret && typeof ret.then === 'function') ret.catch(function(){ /* 忽略非关键兼容异常 */ });
  } catch(err){
    return { ok:false, reason:'breakthrough_error', msg:String(err && err.message || err), changes:[], facts:[] };
  }
  var after = {
    realm:int(s.realm, 0, 0, 20), layer:int(s.layer, 1, 1, 9), qi:num(s.qi, 0), hp:num(s.hp, 0),
    heartDemon:int(s.heartDemon, 0, 0, 100), injuries:int(s.v34 && s.v34.injuries, 0, 0, 99),
    stones:int(s.stones, 0, 0, 1000000000), foundationPill:bagCount(s, 'foundationPill'), lifePills:int(s.lifePills, 0, 0, 999),
    ageMonths:num(s.ageMonths, 0)
  };
  var success = after.realm > before.realm || (after.realm === before.realm && after.layer > before.layer);
  var ascended = success && before.realm === 8 && before.layer === 9 && after.realm >= 9;
  p.ascension.attempts = int(p.ascension.attempts, 0, 0, 1000000) + 1;
  var rec = {
    id:'bt_' + p.ascension.attempts, at:nowMonth(s), pathId:pre.pathId, strategy:strategy, name:pre.name,
    success:success, ascended:ascended, before:before, after:after, chance:pre.chance, months:pre.months,
    major:pre.major, costs:pre.costs, safetyNet:pre.safetyNet, risk:pre.risk,
    recovery:success ? [] : pre.recovery, died:!!s.mortalDead, factId:''
  };
  if(success){
    if(ascended){ p.ascension.ascended = true; p.ascension.at = nowMonth(s); p.ascension.via = pre.pathId || 'unknown'; p.ascension.atHome = false; }
    addExperience(s, pre.pathId === 'duel' ? 'sword' : pre.pathId === 'heal' ? 'alchemy' : 'formation', 5, 'practice', '证道突破：' + pre.pathId);
  }
  p.ascension.lastBreakthrough = clone(rec);
  change(changes, 'realm', before.realm, after.realm, success ? '突破成功' : '突破失败');
  change(changes, 'layer', before.layer, after.layer, success ? '突破成功' : '突破失败');
  change(changes, 'qi', before.qi, after.qi, success ? '修为化入新境' : '失败损耗修为');
  change(changes, 'injuries', before.injuries, after.injuries, success ? '破境洗炼' : '失败添暗伤');
  change(changes, 'ageMonths', before.ageMonths, after.ageMonths, '破境耗时 ' + (pre.months || 0) + ' 月');
  if(strategy === 'pill') change(changes, 'bag.foundationPill', before.foundationPill, after.foundationPill, '借丹冲关');
  var factData = {
    attemptId:rec.id, pathId:rec.pathId, strategy:strategy, success:success, ascended:ascended,
    before:{ realm:before.realm, layer:before.layer }, after:{ realm:after.realm, layer:after.layer },
    chance:rec.chance, months:rec.months, costs:rec.costs, safetyNet:rec.safetyNet, recovery:rec.recovery,
    died:rec.died, via:'v34.v4PerformBreak'
  };
  var fact = emitFact(s, 'paths.breakthrough', factData, rec.id + ':' + rec.pathId + ':' + strategy);
  if(fact){ facts.push(fact); rec.factId = fact.id; p.ascension.lastBreakthrough.factId = fact.id; }
  logPath(s, (success ? (ascended ? '飞升成功：' : '证道突破成功：') : '证道突破失败：') + '道路 ' + (rec.pathId || '未定') + '，策略 ' + strategy + '。');
  return {
    ok:true, success:success, ascended:ascended, died:rec.died, result:clone(rec), preview:preInfo,
    changes:changes, facts:facts,
    text:success ? (ascended ? '霞举飞升！你踏入散仙之境；仍可返乡、收徒、影响旧世界，或选择终老与转世。' : '突破成功，境界更进一步。') : '突破失败：修为受损、暗伤增加，但未跌境；道途掌握与事实全部保留，可静养后再试。'
  };
}
function recoverBreakthrough(s){
  s = stateNow(s); var p = ensure(s), V34 = root.V34Systems, changes = [];
  var last = p.ascension.lastBreakthrough;
  if(!last || last.success) return { ok:false, reason:'no_injury', msg:'没有需要恢复的突破伤势。', changes:[], facts:[] };
  if(!V34 || typeof V34.healCultivation !== 'function') return { ok:false, reason:'v34_missing', msg:'现有疗伤系统尚未载入。', changes:[], facts:[] };
  var beforeM = nowMonth(s), beforeHp = num(s.hp, 0), beforeInj = int(s.v34 && s.v34.injuries, 0, 0, 99), beforeHeart = int(s.heartDemon, 0, 0, 100);
  var r = withGlobalState(s, function(){ return V34.healCultivation(); });
  if(!r || r.ok === false) return { ok:false, reason:'recover_failed', msg:(r && r.msg) || '疗伤未能完成', changes:[], facts:[] };
  change(changes, 'worldMonths', beforeM, nowMonth(s), '静养调息 1 月');
  change(changes, 'hp', beforeHp, num(s.hp, 0), '恢复气血');
  change(changes, 'injuries', beforeInj, int(s.v34 && s.v34.injuries, 0, 0, 99), '调息疗伤');
  change(changes, 'heartDemon', beforeHeart, int(s.heartDemon, 0, 0, 100), '静心减心魔');
  return { ok:true, changes:changes, facts:[], text:(r.text || '调息疗伤完成。') + ' 突破失败不会锁死道途，可恢复后再试。' };
}
function ascensionAction(s, choiceId, ctx){
  s = stateNow(s); ctx = ctx || {};
  var p = ensure(s), changes = [], facts = [];
  if(choiceId === 'elder'){
    var beforeChoice = p.ascension.endingChoice || '';
    p.ascension.endingChoice = 'elder';
    try { if(root.V34Destiny && typeof root.V34Destiny.pushBookEntry === 'function') root.V34Destiny.pushBookEntry(s, { type:'elder', title:'终老此世', choice:'不追飞升，也不入轮回', text:'你选择留在此世，看四季轮转、故人白头。寿元仍照常流逝，命途并未被谁替你合上。', summary:'选择终老此世' }); } catch(_){ /* 忽略非关键兼容异常 */ }
    var f = emitFact(s, 'paths.legacy', { act:'elder', realm:int(s.realm, 0, 0, 20), layer:int(s.layer, 1, 1, 9), ascended:isAscended(s), atMonth:nowMonth(s) }, 'elder:' + nowMonth(s));
    if(f) facts.push(f);
    change(changes, 'ascension.endingChoice', beforeChoice, 'elder', '保留终老选择');
    return { ok:true, endingChoice:'elder', changes:changes, facts:facts, text:'你选择终老此世：不飞升、不强制转世，寿元与年龄继续按现有 V55Clock 流转。' };
  }
  if(choiceId === 'reincarnate'){
    if(!root.V34Systems || typeof root.V34Systems.reincarnateV4 !== 'function') return { ok:false, reason:'v34_missing', msg:'现有转世流程尚未载入。', changes:[], facts:[] };
    p.ascension.endingChoice = 'reincarnate';
    var ff = emitFact(s, 'paths.legacy', { act:'reincarnate', realm:int(s.realm, 0, 0, 20), layer:int(s.layer, 1, 1, 9), ascended:isAscended(s), atMonth:nowMonth(s) }, 'reincarnate:' + nowMonth(s));
    if(ff) facts.push(ff);
    var oldName = s.name;
    var r = withGlobalState(s, function(){ return root.V34Systems.reincarnateV4({ name:ctx.name || oldName }); });
    return { ok:!!(r && r.ok !== false), reincarnated:true, changes:[{ key:'life', before:oldName, after:(typeof state !== 'undefined' && state && state.name) || oldName, reason:'转世重修' }], facts:facts, text:'你选择转世重修：旧世界、旧见闻与残卷随宿慧延续，新一世重新开始。' };
  }
  if(!isAscended(s)) return { ok:false, reason:'not_ascended', msg:'尚未飞升，无法执行飞升后的返乡、收徒或赐福。', changes:[], facts:[] };
  if(choiceId === 'returnHome'){
    var beforeVisits = int(p.ascension.homeVisits, 0, 0, 1000000), beforeM = nowMonth(s);
    var adv = advanceMonths(s, 1, '飞升后返乡');
    p.ascension.atHome = true; p.ascension.homeVisits = beforeVisits + 1;
    try { if(root.V3 && typeof root.V3.addChronicle === 'function') root.V3.addChronicle('飞升仙者' + (s.name || '') + '重返旧界，故地山河依旧。', '仙者返乡', { player:true }); } catch(_){ /* 忽略非关键兼容异常 */ }
    try { if(root.V34Destiny && typeof root.V34Destiny.pushBookEntry === 'function') root.V34Destiny.pushBookEntry(s, { type:'ascend', title:'飞升后返乡', choice:'回望旧世界', text:'你从云上回到旧界，街巷与故人仍在。飞升不是告别，你仍可收徒、赐福，也可选择终老或转世。', summary:'飞升后返乡' }); } catch(_){ /* 忽略非关键兼容异常 */ }
    change(changes, 'worldMonths', beforeM, nowMonth(s), '返乡耗时 1 月');
    change(changes, 'ascension.atHome', false, true, '返回旧世界');
    change(changes, 'ascension.homeVisits', beforeVisits, p.ascension.homeVisits, '返乡次数');
    var fh = emitFact(s, 'paths.legacy', { act:'returnHome', visits:p.ascension.homeVisits, worldId:worldIdOf(s), locId:locOf(s).id, atMonth:nowMonth(s) }, 'returnHome:' + p.ascension.homeVisits);
    if(fh) facts.push(fh);
    return { ok:!adv.died, changes:changes, facts:facts, text:'你返回旧世界（第 ' + p.ascension.homeVisits + ' 次返乡）；仍可收徒、赐福旧界，或保留终老与转世选择。' };
  }
  if(choiceId === 'takeDisciple'){
    var People = root.V10People;
    if(!People || typeof People.masterTrial !== 'function' || typeof People.resolveTrial !== 'function') return { ok:false, reason:'people_missing', msg:'师徒系统尚未载入，无法完成真实收徒。', changes:[], facts:[] };
    try { if(typeof People.ensure === 'function') People.ensure(s); } catch(_){ /* 忽略非关键兼容异常 */ }
    var cands = typeof People.masterCandidates === 'function' ? People.masterCandidates(s) : [];
    if(ctx.npcId) cands = cands.filter(function(c){ return String(c.id) === String(ctx.npcId); });
    if(!cands.length) return { ok:false, reason:'no_candidate', msg:'眼下没有可收的弟子候选人；先在人间结识人物（V10People.meetNpc），或查看师徒面板。', changes:[], facts:[], solutions:['在人间结识人物（V10People.meetNpc）','推进现有师徒/人物关系后查看候选'] };
    var cand = cands[0], trial = People.masterTrial(s, cand.id);
    if(!trial || !trial.ok) return { ok:false, reason:'trial_failed', msg:(trial && trial.msg) || '收徒考验未能开启', changes:[], facts:[] };
    var beforeStones = int(s.stones, 0, 0, 1000000000), ok = null;
    var opts = Array.isArray(trial.options) ? trial.options : [];
    for(var i = 0; i < Math.max(1, opts.length); i++){
      var rr = People.resolveTrial(s, cand.id, i);
      if(rr && rr.ok){ ok = rr; break; }
    }
    if(!ok) return { ok:false, reason:'trial_rejected', msg:'道不同，对方没有应下拜师礼；未扣灵石。', changes:[], facts:[] };
    var d = ok.disciple || { id:cand.id, name:cand.name };
    p.ascension.disciples.push({ npcId:cand.id, id:d.id, name:d.name || cand.name, at:nowMonth(s) });
    p.ascension.disciples = p.ascension.disciples.slice(-20);
    change(changes, 'stones', beforeStones, int(s.stones, 0, 0, 1000000000), '收徒礼');
    change(changes, 'ascension.disciples', p.ascension.disciples.length - 1, p.ascension.disciples.length, '飞升后收徒');
    var fd = emitFact(s, 'paths.legacy', { act:'takeDisciple', npcId:cand.id, name:d.name || cand.name, atMonth:nowMonth(s) }, 'disciple:' + cand.id);
    if(fd) facts.push(fd);
    return { ok:true, disciple:{ npcId:cand.id, id:d.id, name:d.name || cand.name }, changes:changes, facts:facts, text:'飞升后收徒：' + (d.name || cand.name) + ' 行拜师礼，入你门下（真实经 V10People 考验与扣费）。' };
  }
  if(choiceId === 'blessOldWorld'){
    if(!p.ascension.atHome) return { ok:false, reason:'need_home', msg:'先返乡回到旧世界，才能当面赐福。', changes:[], facts:[], solutions:['先点击「返乡」返回旧世界'] };
    var beforeBless = int(p.ascension.lastBlessMonth, 0, 0, 1000000000);
    if(beforeBless && nowMonth(s) - beforeBless < 12) return { ok:false, reason:'cooldown', msg:'旧世界仍在消化上一次赐福（12 月一次）。', changes:[], facts:[] };
    if(int(s.stones, 0, 0, 1000000000) < 10) return { ok:false, reason:'stones', msg:'赐福需 10 灵石布施。', changes:[], facts:[] };
    var beforeM2 = nowMonth(s);
    var adv2 = advanceMonths(s, 1, '飞升后赐福旧世界');
    var beforeStones2 = int(s.stones, 0, 0, 1000000000);
    coreTx(s, { stones:-10 }, '赐福旧世界');
    p.ascension.lastBlessMonth = nowMonth(s);
    var relief = false;
    if(p.heal.crisis && !p.heal.crisis.delivered){ p.heal.crisis.relievedByAscended = true; relief = true; }
    p.ascension.legacyActs.push({ act:'bless', at:nowMonth(s), locId:locOf(s).id, relief:relief });
    p.ascension.legacyActs = p.ascension.legacyActs.slice(-40);
    try { if(root.V3 && typeof root.V3.addChronicle === 'function') root.V3.addChronicle('飞升者' + (s.name || '') + '在' + locOf(s).name + '赐福旧界，疫气渐退、百姓立碑记恩。', '仙者赐福', { player:true }); } catch(_){ /* 忽略非关键兼容异常 */ }
    try { if(root.V34Destiny && typeof root.V34Destiny.pushBookEntry === 'function') root.V34Destiny.pushBookEntry(s, { type:'legacy', title:'飞升赐福 · ' + locOf(s).name, choice:'以仙力回馈旧世界', text:'你以仙力为旧界梳理地脉、镇压疫气。飞升并未斩断尘缘，旧世界仍记得你的名字。', summary:'赐福旧世界' }); } catch(_){ /* 忽略非关键兼容异常 */ }
    change(changes, 'worldMonths', beforeM2, nowMonth(s), '赐福耗时 1 月');
    change(changes, 'stones', beforeStones2, int(s.stones, 0, 0, 1000000000), '布施');
    change(changes, 'ascension.legacyActs', p.ascension.legacyActs.length - 1, p.ascension.legacyActs.length, '飞升后影响旧世界');
    var fb = emitFact(s, 'paths.legacy', { act:'blessOldWorld', locId:locOf(s).id, worldId:worldIdOf(s), relief:relief, atMonth:nowMonth(s) }, 'bless:' + nowMonth(s));
    if(fb) facts.push(fb);
    return { ok:!adv2.died, changes:changes, facts:facts, text:'你赐福旧世界' + (relief ? '，地方疫势因仙力而缓' : '，山河气脉重归平顺') + '。旧世界仍可继续往来。' };
  }
  return { ok:false, reason:'unknown_choice', msg:'没有这种飞升后行动。', changes:[], facts:[] };
}

/* ==================== 只读视图与候选 ==================== */
function schoolView(s, def){
  var p = readPaths(s), info = readSchool(s, def.id), er = p.experience && p.experience[def.id] ? p.experience[def.id] : null;
  var exp = { total:er ? int(er.total, 0, 0, 1000000) : 0, sources:Object.assign({ practice:0, environment:0, mentor:0, resource:0, combat:0, craft:0 }, er && er.sources || {}), recent:er && Array.isArray(er.recent) ? er.recent.slice(-4).map(function(x){ return clone(x); }) : [] };
  var bottlenecks = [], solutions = [], canLearn = false, next = null;
  if(info.nextSkill){
    var cost = nextLearnCost(info.nextSkill);
    next = { id:info.nextSkill.id, name:info.nextSkill.name, tier:info.nextSkill.tier, affinityNeed:cost.affinity, insightCost:cost.insight };
    if(info.affinity < cost.affinity){
      bottlenecks.push('流派感悟不足：需亲和 ' + cost.affinity + '（当前 ' + info.affinity + '）');
      solutions = solutions.concat(trainingSolutions(s, def.id));
    } else if(insightOf(s) < cost.insight){
      bottlenecks.push('悟性不足：领悟「' + info.nextSkill.name + '」需 ' + cost.insight + ' 点（当前 ' + insightOf(s) + '）');
      solutions.push('坐忘悟道（V34 吐纳/闭关）');
      solutions.push('完成命途抉择或服用悟法丹');
    } else {
      canLearn = true;
      bottlenecks.push('可领悟下一门「' + info.nextSkill.name + '」');
      solutions.push('点击领悟（0 月，耗悟性 ' + cost.insight + '）');
    }
  } else {
    bottlenecks.push('本派十门功法已尽数领悟；可转修、混修其他流派或自创功法');
    solutions.push('改修其他流派（旧见闻保留）');
    solutions.push('进入自创功法实验台');
  }
  return {
    id:def.id, name:def.name || def.id, title:def.title || '', mechanic:def.mechanic || '',
    affinity:info.affinity, xp:info.xp, learnedCount:info.learnedIds.length, totalSkills:info.skills.length,
    learnedIds:info.learnedIds.slice(), nextSkill:next, canLearn:canLearn,
    experience:exp, retained:p.retained && p.retained[def.id] ? clone(p.retained[def.id]) : null,
    bottleneck:bottlenecks[0] || '', bottlenecks:bottlenecks, solutions:solutions
  };
}
function view(s){
  s = stateNow(s);
  var p = readPaths(s), loc = locOf(s);
  if(!s) return { version:VERSION, month:0, schools:[], highPaths:{}, ascension:{ ascended:false }, experiments:{ drafts:[], finalized:[] }, facts:{ outbox:0 } };
  var schools = schoolDefs().map(function(def){ return schoolView(s, def); });
  var mixed = schools.filter(function(x){ return x.experience.total > 0 || x.learnedCount > 1; }).map(function(x){ return x.id; });
  var activeDrafts = Object.keys(p.drafts || {}).map(function(id){ return p.drafts[id]; }).filter(Boolean).sort(function(a, b){ return (a.createdAt || 0) - (b.createdAt || 0); });
  var c = s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  var custom = c && c.customSkills && typeof c.customSkills === 'object' ? c.customSkills : {};
  var finalized = Object.keys(p.experiments || {}).map(function(id){
    var ex = p.experiments[id], sk = custom[id];
    return Object.assign({}, clone(ex) || {}, { exists:!!sk, name:(sk && sk.name) || ex.name || id, usable:!!sk, triggerCap:ex.stats ? ex.stats.triggerCap : 0 });
  });
  var expView = { drafts:activeDrafts.map(function(d){
    var draft = { id:d.id, name:d.name, status:d.status, improvements:d.improvements, stabilized:!!d.stabilized, createdAt:d.createdAt, finalSkillId:d.finalSkillId || '', spec:clone(d.spec), lastRehearsal:d.lastRehearsal ? clone(d.lastRehearsal) : null };
    try { draft.preview = previewSpec(s, Object.assign({}, d.spec, { improvements:d.improvements, stabilized:d.stabilized, name:d.name })); } catch(_){ draft.preview = null; }
    return draft;
  }), finalized:finalized };
  var crisis = localCrisis(s), healState = p.heal && p.heal.crisis && p.heal.crisis.id === crisis.id ? p.heal.crisis : null;
  var healMastered = !!(p.heal && p.heal.mastered && p.heal.mastered[crisis.id]);
  var healBlockers = [], healSolutions = [];
  if(int(s.realm, 0, 0, 8) < 3){ healBlockers.push('境界不足 3（金丹）'); healSolutions.push('先以现有吐纳/闭关提升境界'); }
  if(!root.V7Alchemy){ healBlockers.push('丹道系统尚未载入'); }
  if(!healMastered){
    if(!healState || !healState.diagnosedAt){ healBlockers.push('尚未巡诊辨症'); healSolutions.push('点击巡诊辨症（1 月）'); }
    if(healState && healState.diagnosedAt){
      if(healState.brews.heal < crisis.brewProof.heal || healState.brews.qingxin < crisis.brewProof.qingxin){
        healBlockers.push('真实炼药实证不足：疗伤丹 ' + healState.brews.heal + '/' + crisis.brewProof.heal + '，清心丹 ' + healState.brews.qingxin + '/' + crisis.brewProof.qingxin);
        healSolutions.push('学习并炼制疗伤丹/清心丹（每次 1 月，真实耗材）');
      }
      if(bagCount(s, 'healPill') < crisis.required.heal || bagCount(s, 'qingxinPill') < crisis.required.qingxin){
        healBlockers.push('送药药量不足：需疗伤丹 ×' + crisis.required.heal + '、清心丹 ×' + crisis.required.qingxin);
        healSolutions.push('再炼几炉补足药量');
      }
    }
  }
  var worlds = p.gate && p.gate.worlds ? p.gate.worlds : gateWorlds(s);
  var gst = p.gate && p.gate.stages ? p.gate.stages : { surveyed:false, stabilized:false, mended:false, anchored:false };
  var gateMastered = !!(p.gate && p.gate.mastered);
  var gateBlockers = [], gateSolutions = [];
  if(int(s.realm, 0, 0, 8) < 3){ gateBlockers.push('境界不足 3（金丹）'); gateSolutions.push('先以现有吐纳/闭关提升境界'); }
  if(!gst.surveyed){ gateBlockers.push('尚未勘察界门'); gateSolutions.push('点击勘察界门（1 月）'); }
  else if(!gst.stabilized){
    if(formationAffinity(s) < 2){ gateBlockers.push('阵修亲和不足 2（当前 ' + formationAffinity(s) + '）'); gateSolutions = gateSolutions.concat(trainingSolutions(s, 'formation')); }
    if(bagCount(s, 'ore') < 1 || bagCount(s, 'jade') < 1){ gateBlockers.push('布阵材料不足：需矿石 ×1、玉材 ×1（现有 ' + bagCount(s, 'ore') + '/' + bagCount(s, 'jade') + '）'); gateSolutions.push('山野采集/探索/坊市补足矿石与玉材'); }
  } else if(!gst.mended){
    if(bagCount(s, 'ore') < 2 || bagCount(s, 'jade') < 1){ gateBlockers.push('合缝材料不足：需矿石 ×2、玉材 ×1（现有 ' + bagCount(s, 'ore') + '/' + bagCount(s, 'jade') + '）'); gateSolutions.push('山野采集/探索/坊市补足矿石与玉材'); }
  } else if(!gateMastered){
    if(formationAffinity(s) < 3){ gateBlockers.push('锚定需阵修亲和 3（当前 ' + formationAffinity(s) + '）'); gateSolutions = gateSolutions.concat(trainingSolutions(s, 'formation')); }
    if(int(s.stones, 0, 0, 1000000000) < 10){ gateBlockers.push('锚定需 10 灵石'); gateSolutions.push('悬赏/采集/商路筹集灵石'); }
  }
  var mastered = masteredHighPaths(s);
  var btPath = mastered[0] || '';
  var btBlockers = [], btSolutions = [];
  if(!btPath){ btBlockers.push('尚未完成任一高阶道路'); btSolutions.push('完成斗法证道、丹术济世或界门修复之一'); }
  if(int(s.realm, 0, 0, 8) < 3){ btBlockers.push('境界不足 3（金丹）'); }
  if(int(s.layer, 1, 1, 9) !== 9){ btBlockers.push('需第 9 层圆满方可大境突破'); btSolutions.push('将当前小境修至第 9 层'); }
  if(num(s.qi, 0) < qiMaxOf(s)){ btBlockers.push('修为未圆满（' + Math.round(num(s.qi, 0)) + '/' + qiMaxOf(s) + '）'); btSolutions.push('以现有吐纳/闭关补满修为'); }
  if(activeOpenBattle(s)) btBlockers.push('进行中的战斗尚未结束');
  if(c && c.tribulation && c.tribulation.status === 'active') btBlockers.push('已有渡劫进行中');
  var asc = p.ascension || {};
  var ascended = isAscended(s);
  var ascBlockers = [], ascSolutions = [];
  if(!ascended){ ascBlockers.push('尚未飞升（境界 9 / 散仙）'); ascSolutions.push('完成高阶道路并在渡劫境第 9 层以现有 V34 破境飞升'); }
  if(ascended && !asc.atHome){ ascBlockers.push('飞升后尚未返乡'); ascSolutions.push('点击返乡（1 月）'); }
  if(ascended && asc.atHome && !hasAlly(s) && false){ /* 收徒另走 V10People 候选 */ }
  var hpCount = asc.homeVisits || 0;
  var duelView = {
    id:'duel', name:'斗法证道', desc:'不取性命，以三关真实斗法验证所学。', mastered:!!(p.duel && p.duel.mastered), masteredAt:p.duel && p.duel.masteredAt || 0,
    wins:TRIALS.filter(function(t){ return p.duel && p.duel.wins && p.duel.wins[t.id]; }).map(function(t){ return t.id; }), total:3,
    trials:TRIALS.map(function(t){
      var boss = bossMap()[t.bossId] || {};
      return { id:t.id, name:t.name, subtitle:t.subtitle, desc:t.desc, bossId:t.bossId, bossName:boss.name || '', mechanics:(boss.mechanics || []).slice(), defeated:!!(p.duel && p.duel.wins && p.duel.wins[t.id]), scouted:!!(p.duel && p.duel.scouted && p.duel.scouted[t.id]), avoided:!!(p.duel && p.duel.avoided && p.duel.avoided[t.id]) };
    }),
    blockers:(int(s.realm, 0, 0, 8) < 3 ? ['境界不足 3（金丹）'] : []).concat(activeOpenBattle(s) ? ['进行中的战斗尚未结束'] : []),
    solutions:(int(s.realm, 0, 0, 8) < 3 ? ['先以现有吐纳/闭关提升境界'] : [])
  };
  var healView = {
    id:'heal', name:'丹术济世', desc:'以真实炼丹与送药救治当前地方灾病。', mastered:healMastered, masteredAt:healMastered && p.heal.mastered[crisis.id] ? p.heal.mastered[crisis.id].at : 0,
    crisis:{ id:crisis.id, title:crisis.title, locId:crisis.locId, locName:loc.name, severity:crisis.severity, source:crisis.source, required:crisis.required, brewProof:crisis.brewProof },
    diagnosed:!!(healState && healState.diagnosedAt), brews:healState ? clone(healState.brews) : { heal:0, qingxin:0 },
    delivered:!!(healState && healState.delivered), relievedByAscended:!!(healState && healState.relievedByAscended),
    have:{ healPill:bagCount(s, 'healPill'), qingxinPill:bagCount(s, 'qingxinPill') },
    learned:{ heal:!!(s.v7Alchemy && s.v7Alchemy.recipes && s.v7Alchemy.recipes.heal), qingxin:!!(s.v7Alchemy && s.v7Alchemy.recipes && s.v7Alchemy.recipes.qingxin) },
    blockers:healBlockers, solutions:healSolutions
  };
  var gateView = {
    id:'gate', name:'界门修复', desc:'以阵道、材料与时间稳定两界界门。', mastered:gateMastered, masteredAt:p.gate && p.gate.at || 0,
    worlds:clone(worlds) || null, stages:clone(gst) || {}, formationAffinity:formationAffinity(s),
    materials:{ ore:bagCount(s, 'ore'), jade:bagCount(s, 'jade'), stones:int(s.stones, 0, 0, 1000000000) },
    requirements:gateReq(), blockers:gateBlockers, solutions:gateSolutions
  };
  var strategies = [
    { id:'steady', name:'稳扎道基', desc:'失败不跌境，成功后寿元上限 +3 年并愈伤；耗时更长。', safetyNet:'保底：失败不跌境、保留道途掌握与事实；败后可静养 1 月恢复。' },
    { id:'pill', name:'借丹冲关', desc:'耗 1 枚破境丹/丹胚，成功率更高；失败不跌境但丹药不返。', safetyNet:'保底：失败不跌境，可静养恢复；丹药与修为损耗不返。' },
    { id:'burnLife', name:'燃寿强破', desc:'额外燃去约 12% 剩余寿元，成功率更高，风险最重。', safetyNet:'不推荐作为保底；失败可能伤及寿元根基。' }
  ];
  var ascView = {
    ascended:ascended, at:asc.at || 0, via:asc.via || '', atHome:!!asc.atHome, homeVisits:hpCount,
    disciples:(asc.disciples || []).slice().map(function(d){ return clone(d); }), legacyActs:(asc.legacyActs || []).slice(-8).map(function(d){ return clone(d); }),
    endingChoice:asc.endingChoice || '', lastBreakthrough:asc.lastBreakthrough ? clone(asc.lastBreakthrough) : null,
    canReturn:ascended, canTakeDisciple:ascended, canBless:ascended && !!asc.atHome && nowMonth(s) - int(asc.lastBlessMonth, 0, 0, 1000000000) >= 12,
    options:['elder','reincarnate'], blockers:ascBlockers, solutions:ascSolutions
  };
  return {
    version:VERSION, month:nowMonth(s), worldId:worldIdOf(s), location:{ id:loc.id, name:loc.name, schools:locationSchools(s) },
    realm:int(s.realm, 0, 0, 20), layer:int(s.layer, 1, 1, 9), qi:Math.round(num(s.qi, 0)), qiMax:qiMaxOf(s), stones:int(s.stones, 0, 0, 1000000000),
    focus:p.focus || '', mixed:{ active:schools.filter(function(x){ return x.experience.total > 0; }).map(function(x){ return x.id; }), count:schools.filter(function(x){ return x.experience.total > 0; }).length },
    schools:schools,
    retained:Object.keys(p.retained || {}).map(function(k){ return Object.assign({ school:k, name:schoolName(k) }, clone(p.retained[k])); }),
    experiments:expView,
    prep:activePrepFor(s), prepExpired:!!(p.prep && p.prep.expiresMonth && nowMonth(s) > int(p.prep.expiresMonth, 0, 0, 1000000000)),
    encounter:{ scouted:!!(p.encounter && p.encounter.scouted), avoided:int(p.encounter && p.encounter.avoided, 0, 0, 1000), negotiated:int(p.encounter && p.encounter.negotiated, 0, 0, 1000), escorted:int(p.encounter && p.encounter.escorted, 0, 0, 1000), hasAlly:hasAlly(s) },
    highPaths:{ duel:duelView, heal:healView, gate:gateView },
    masteredPaths:mastered,
    breakthrough:{
      canAttempt:btBlockers.length === 0, pathId:btPath, masteredPaths:mastered, blockers:btBlockers, solutions:btSolutions,
      strategies:strategies, safetyNet:strategies[0].safetyNet,
      risk:'失败损失部分修为、气血与暗伤（由现有 V34 破境结算）；不跌大境，可恢复后再试。',
      recovery:['静养调息（现有 V34 healCultivation）','回春丹/同门护道/悟性反照等现有恢复']
    },
    ascension:ascView,
    fragments:Object.keys(p.fragments || {}).map(function(id){ return Object.assign({}, clone(p.fragments[id])); }),
    teachings:(p.teachings || []).slice(-8).map(function(x){ return clone(x); }),
    facts:{ outbox:Array.isArray(p.outbox) ? p.outbox.length : 0, emitted:Object.keys(p.emitted || {}).length, consumed:Object.keys(p.consumed || {}).length },
    recentLogs:(p.log || []).slice(-5).map(function(x){ return clone(x); })
  };
}
function offers(s){
  s = stateNow(s);
  var out = [];
  if(!s) return out;
  var loc = locOf(s), locSchools = locationSchools(s), mentors = mentorsFor(s), allowed = locSchools;
  schoolDefs().forEach(function(def){
    var info = readSchool(s, def.id), exp = readExpRaw(s, def.id);
    var next = info.nextSkill;
    var choices = [
      { id:'practice', label:'自修 · ' + def.name + '（1 月）', months:1, costs:[], requires:{} },
      { id:'environment', label:'环境历练 · ' + loc.name + '（半月）', months:.5, costs:[], requires:{ locSchools:allowed.slice(), schoolInLocation:allowed.indexOf(def.id) >= 0 } },
      { id:'mentor', label:'师友指点（半月 · 10 灵石）', months:.5, costs:['灵石 10'], requires:{ mentor:mentors.length > 0, mentors:mentors.slice(0, 3).map(function(m){ return m.name; }) } },
      { id:'resource', label:'资源体悟（半月 · 1 份材料）', months:.5, costs:[resourceAvailable(s, def.id) || resourceCandidates(s, def.id)[0] || 'herb'], requires:{ items:resourceCandidates(s, def.id) } }
    ];
    if(next){
      var cost = nextLearnCost(next);
      choices.push({ id:'learn_next', label:'领悟「' + next.name + '」（需亲和 ' + cost.affinity + ' · 悟性 ' + cost.insight + '）', months:0, costs:['悟性 ' + cost.insight], requires:{ affinity:cost.affinity, insight:cost.insight, skillId:next.id } });
    }
    out.push({ id:'train:' + def.id, domain:'paths', title:'修行 · ' + def.name, where:loc.name, actorIds:[String(s.name || 'player')], choices:choices, meta:{ school:def.id, affinity:info.affinity, xp:info.xp, nextSkill:next ? next.id : '' } });
  });
  out.push({
    id:'experiment', domain:'paths', title:'自创功法实验台', where:'识海 · 功法栏', actorIds:[String(s.name || 'player')],
    choices:[
      { id:'compose', label:'推演草案（组合两门以上已悟功法）', months:0, costs:[], requires:{ learnedSources:2, draftSlots:MAX_DRAFTS } },
      { id:'rehearse', label:'试演草案（沙盘，不污染正式战果）', months:0, costs:[], requires:{ draft:true } },
      { id:'improve', label:'改良草案（1 月 · 40/80/120 灵石）', months:1, costs:['灵石'], requires:{ draft:true, maxImprove:3 } },
      { id:'name', label:'为草案或功法命名', months:0, costs:[], requires:{ draftOrSkill:true } },
      { id:'finalize', label:'定型入栏（1 月 · 20 灵石）', months:1, costs:['灵石 20'], requires:{ rehearsalUsed:true, noBlocker:true } },
      { id:'teach', label:'传授给门下弟子', months:0, costs:['指点弟子 30 灵石（V10People）'], requires:{ finalized:true, disciple:true } },
      { id:'fragment', label:'留下三缺残卷', months:0, costs:[], requires:{ finalized:true } },
      { id:'repair', label:'补全残卷（每次 1 点悟性）', months:0, costs:['悟性 1'], requires:{ fragment:true } }
    ]
  });
  out.push({
    id:'prep', domain:'paths', title:'实战准备 · 侦察与地利', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:prepChoices(), meta:{ prep:activePrepFor(s), allyAvailable:hasAlly(s) }
  });
  out.push({
    id:'encounter', domain:'paths', title:'高危遭遇 · 荒原危境', where:loc.name, actorIds:[String(s.name || 'player'), 'open09_danger'],
    choices:[
      { id:'scout', label:'侦察危境（半月 · 10 灵石）', months:.5, costs:['灵石 10'], requires:{} },
      { id:'fight_manual', label:'手动迎战（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{} },
      { id:'fight_auto', label:'自动打完（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{} },
      { id:'fight_quick', label:'快速结算（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{} },
      { id:'negotiate', label:'交涉化解（1 月 · 15 灵石）', months:1, costs:['灵石 15'], requires:{ scouted:true } },
      { id:'escort', label:'护送药队（1 月 · 需同伴与侦察）', months:1, costs:['需同伴'], requires:{ scouted:true, ally:hasAlly(s) } },
      { id:'avoid', label:'避战绕行（0 月）', months:0, costs:[], requires:{} },
      { id:'retreat', label:'战中撤退（0 月）', months:0, costs:[], requires:{ activeBattle:!!activeOpenBattle(s) } }
    ]
  });
  TRIALS.forEach(function(t){
    out.push({
      id:'duel:' + t.id, domain:'paths', title:'道关 · ' + t.name + '（' + t.subtitle + '）', where:loc.name, actorIds:[String(s.name || 'player'), t.bossId],
      choices:[
        { id:'scout', label:'侦察道关（半月 · 10 灵石）', months:.5, costs:['灵石 10'], requires:{} },
        { id:'fight_manual', label:'手动斗法（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{ realm:3 } },
        { id:'fight_auto', label:'自动打完（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{ realm:3 } },
        { id:'fight_quick', label:'快速结算（1 月 · 留手）', months:1, costs:['气血损耗'], requires:{ realm:3 } },
        { id:'avoid', label:'暂避道关（0 月）', months:0, costs:[], requires:{} },
        { id:'retreat', label:'战中撤退（0 月）', months:0, costs:[], requires:{ activeBattle:!!activeOpenBattle(s) } }
      ],
      meta:{ trialId:t.id, bossId:t.bossId, defeated:!!(readPaths(s).duel && readPaths(s).duel.wins && readPaths(s).duel.wins[t.id]) }
    });
  });
  out.push({
    id:'heal', domain:'paths', title:'高阶道路 · 丹术济世', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:[
      { id:'learn_heal', label:'学习疗伤丹方（V7Alchemy）', months:0, costs:[], requires:{} },
      { id:'learn_qingxin', label:'学习清心丹方（V7Alchemy）', months:0, costs:[], requires:{} },
      { id:'diagnose', label:'巡诊辨症（1 月）', months:1, costs:[], requires:{ realm:3 } },
      { id:'brew_heal', label:'炼制疗伤丹（1 月 · 真实耗材）', months:1, costs:['灵草/雪莲等'], requires:{ diagnosed:true, recipe:'heal' } },
      { id:'brew_qingxin', label:'炼制清心丹（1 月 · 真实耗材）', months:1, costs:['灵草/菩提等'], requires:{ diagnosed:true, recipe:'qingxin' } },
      { id:'deliver', label:'送药救治（1 月 · 耗成丹）', months:1, costs:['疗伤丹/清心丹'], requires:{ diagnosed:true, brewProof:true } }
    ]
  });
  out.push({
    id:'gate', domain:'paths', title:'高阶道路 · 界门修复', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:[
      { id:'survey', label:'勘察界门（1 月）', months:1, costs:[], requires:{ realm:3 } },
      { id:'stabilize', label:'布阵定界（1 月 · 矿石1 玉材1 · 阵修亲和2）', months:1, costs:['矿石 1','玉材 1'], requires:{ surveyed:true, affinity:2 } },
      { id:'mend', label:'合缝界门（1 月 · 矿石2 玉材1）', months:1, costs:['矿石 2','玉材 1'], requires:{ stabilized:true } },
      { id:'anchor', label:'锚定两界（1 月 · 10 灵石 · 阵修亲和3）', months:1, costs:['灵石 10'], requires:{ mended:true, affinity:3 } }
    ]
  });
  out.push({
    id:'breakthrough', domain:'paths', title:'证道突破 · 大境渡劫', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:[
      { id:'steady', label:'稳扎道基（保底 · 不跌境）', months:0, costs:['按 V34 破境耗时'], requires:{ pathMastered:true, layer:9, qiFull:true, realm:3 } },
      { id:'pill', label:'借丹冲关（耗破境丹 ×1）', months:0, costs:['破境丹/丹胚 ×1'], requires:{ pathMastered:true, layer:9, qiFull:true, pill:true } },
      { id:'burnLife', label:'燃寿强破（额外寿元约 12%）', months:0, costs:['额外寿元'], requires:{ pathMastered:true, layer:9, qiFull:true } },
      { id:'recover', label:'失败后静养调息（1 月 · V34 疗伤）', months:1, costs:[], requires:{ lastFailed:true } }
    ]
  });
  out.push({
    id:'ascension', domain:'paths', title:'飞升后 · 返乡、收徒与影响旧世界', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:[
      { id:'returnHome', label:'返乡回旧世界（1 月）', months:1, costs:[], requires:{ ascended:true } },
      { id:'takeDisciple', label:'收徒（V10People 真实考验 · 50 灵石）', months:0, costs:['灵石 50'], requires:{ ascended:true } },
      { id:'blessOldWorld', label:'赐福旧世界（1 月 · 10 灵石 · 12 月一次）', months:1, costs:['灵石 10'], requires:{ ascended:true, atHome:true } },
      { id:'elder', label:'终老此世（保留年龄与死亡）', months:0, costs:[], requires:{} },
      { id:'reincarnate', label:'转世重修（现有 V34 转世）', months:0, costs:[], requires:{} }
    ]
  });
  out.push({
    id:'path_choice', domain:'paths', title:'道途选择 · 改修、散功与隐居', where:loc.name, actorIds:[String(s.name || 'player')],
    choices:schoolDefs().map(function(def){ return { id:'focus_' + def.id, label:'改修专注 · ' + def.name + '（旧见闻保留）', months:0, costs:[], requires:{} }; }).concat([
      { id:'abandon_focus', label:'放下专注（旧见闻保留）', months:0, costs:[], requires:{} },
      { id:'seclude', label:'隐居闭关 6 月（现有 V34 闭关）', months:6, costs:['耗时 6 月'], requires:{} }
    ]).concat(schoolDefs().map(function(def){ return { id:'dissipate_' + def.id, label:'散功重来 · ' + def.name + '（3 月 · 心魔+5 · 留旧见闻）', months:3, costs:['耗时 3 月','心魔 +5'], requires:{} }; }))
  });
  return out;
}
function readExpRaw(s, schoolId){
  var p = readPaths(s);
  var row = p.experience && p.experience[schoolId] ? p.experience[schoolId] : null;
  return row ? { total:int(row.total, 0, 0, 1000000), sources:clone(row.sources || {}) } : { total:0, sources:{} };
}

/* ==================== 统一 act ==================== */
function act(s, offerId, choiceId, ctx){
  s = stateNow(s); ctx = ctx || {};
  if(!s) return { ok:false, reason:'no_state', msg:'命途尚未落笔', changes:[], facts:[] };
  if(!s.created) return { ok:false, reason:'not_created', msg:'请先踏入命途', changes:[], facts:[] };
  if(s.mortalDead) return { ok:false, reason:'dead', msg:'此生已落幕，请先转世或传承。', changes:[], facts:[] };
  offerId = String(offerId || ''); choiceId = String(choiceId || '');
  var p = ensure(s);
  var oldCollector = collectingFacts;
  collectingFacts = [];
  var res, collected = [];
  try {
    if(offerId.indexOf('train:') === 0){
      res = trainSchool(s, offerId.slice(6), choiceId, ctx);
    } else if(offerId === 'experiment'){
      if(choiceId === 'compose') res = composeDraft(s, ctx.spec || ctx);
      else if(choiceId === 'rehearse') res = rehearseDraft(s, ctx.draftId, ctx);
      else if(choiceId === 'improve') res = improveDraft(s, ctx.draftId);
      else if(choiceId === 'name') res = renameDraftOrSkill(s, ctx.draftId || ctx.skillId, ctx.name);
      else if(choiceId === 'finalize') res = finalizeDraft(s, ctx.draftId, ctx);
      else if(choiceId === 'teach') res = teachSkill(s, ctx.skillId, ctx);
      else if(choiceId === 'fragment') res = leaveFragment(s, ctx.skillId);
      else if(choiceId === 'repair') res = repairFragment(s, ctx.fragmentId);
      else if(choiceId === 'remove') res = removeDraft(s, ctx.draftId);
      else res = { ok:false, reason:'unknown_choice', msg:'没有这种实验操作', changes:[], facts:[] };
    } else if(offerId === 'prep'){
      res = prepAction(s, choiceId);
    } else if(offerId === 'encounter'){
      if(choiceId === 'scout') res = prepAction(s, 'scout');
      else if(choiceId === 'fight_manual' || choiceId === 'fight_auto' || choiceId === 'fight_quick') res = runDuelBattle(s, null, choiceId.slice(6), 'encounter');
      else if(choiceId === 'retreat') res = retreatBattle(s);
      else res = resolveEncounterPeace(s, choiceId);
    } else if(offerId.indexOf('duel:') === 0){
      var tid = offerId.slice(5), trial = TRIALS.filter(function(t){ return t.id === tid; })[0];
      if(!trial) res = { ok:false, reason:'no_trial', msg:'没有这个道关', changes:[], facts:[] };
      else if(choiceId === 'scout'){
        var r = prepAction(s, 'scout');
        if(r.ok){ p.duel.scouted[tid] = nowMonth(s); }
        res = r;
      } else if(choiceId === 'fight_manual' || choiceId === 'fight_auto' || choiceId === 'fight_quick'){
        res = runDuelBattle(s, trial, choiceId.slice(6), 'duel');
      } else if(choiceId === 'avoid'){
        p.duel.avoided[tid] = nowMonth(s);
        res = { ok:true, avoided:true, changes:[{ key:'duel.avoided.' + tid, before:null, after:nowMonth(s), reason:'暂避道关' }], facts:[], text:'你没有应战，保存实力离开。道关仍在前方，可整备后再来。' };
      } else if(choiceId === 'retreat') res = retreatBattle(s);
      else res = { ok:false, reason:'unknown_choice', msg:'道关只接受侦察、斗法、暂避或撤退。', changes:[], facts:[] };
    } else if(offerId === 'heal'){
      res = healAction(s, choiceId, ctx);
    } else if(offerId === 'gate'){
      res = gateAction(s, choiceId);
    } else if(offerId === 'breakthrough' || offerId === 'ascend'){
      if(choiceId === 'recover') res = recoverBreakthrough(s);
      else res = breakthroughAction(s, choiceId || 'steady', ctx);
    } else if(offerId === 'ascension'){
      res = ascensionAction(s, choiceId, ctx);
    } else if(offerId === 'path_choice'){
      if(choiceId === 'abandon_focus') res = setFocus(s, '');
      else if(choiceId.indexOf('focus_') === 0) res = setFocus(s, choiceId.slice(6));
      else if(choiceId.indexOf('dissipate_') === 0) res = dissipateSchool(s, choiceId.slice(10));
      else if(choiceId === 'seclude') res = seclude(s, ctx.months || 6);
      else res = { ok:false, reason:'unknown_choice', msg:'没有这种道途选择', changes:[], facts:[] };
    } else if(offerId === 'focus'){
      res = setFocus(s, choiceId === 'abandon' ? '' : choiceId);
    } else {
      res = { ok:false, reason:'unknown_offer', msg:'没有这项道途事务：' + offerId, changes:[], facts:[] };
    }
  } catch(err){
    res = { ok:false, reason:'error', msg:String(err && err.message || err), changes:[], facts:[] };
  }
  collected = collectingFacts || [];
  collectingFacts = oldCollector;
  if(!res || typeof res !== 'object') res = { ok:false, reason:'empty', msg:'未完成', changes:[], facts:[] };
  if(!Array.isArray(res.changes)) res.changes = [];
  if(!Array.isArray(res.facts)) res.facts = [];
  collected.forEach(function(f){ if(f && f.id && !res.facts.some(function(x){ return x && x.id === f.id; })) res.facts.push(f); });
  return res;
}

/* ==================== 生命周期与对外 ==================== */
function installLifecycle(){
  try {
    var K = root.V5Kernel;
    if(!K || typeof K.on !== 'function' || K.__open09Lifecycle) return;
    K.__open09Lifecycle = true;
    K.on('beforeLifecycle', function(ctx){
      if(!ctx || (ctx.kind !== 'reincarnateV4' && ctx.kind !== 'continueLegacy')) return;
      var old = ctx.oldState, p = old && rawPaths(old);
      if(!p) return;
      ctx.__open09Carry = {
        fragments:clone(p.fragments) || {}, outbox:(p.outbox || []).slice(-30).map(function(x){ return clone(x); }),
        retained:clone(p.retained) || {}, emitted:clone(p.emitted) || {},
        ascension:{ legacyActs:(p.ascension && p.ascension.legacyActs || []).slice(-20).map(function(x){ return clone(x); }), disciples:(p.ascension && p.ascension.disciples || []).slice(-10).map(function(x){ return clone(x); }) }
      };
    });
    K.on('afterLifecycle', function(ctx){
      if(!ctx || !ctx.__open09Carry) return;
      var cur = typeof state !== 'undefined' ? state : null;
      if(!cur) return;
      var p = ensure(cur), carry = ctx.__open09Carry;
      Object.keys(carry.fragments || {}).forEach(function(id){ if(!p.fragments[id]) p.fragments[id] = carry.fragments[id]; });
      (carry.outbox || []).forEach(function(f){ if(f && f.id && !p.emitted[f.id]){ p.outbox.push(f); p.emitted[f.id] = f.month || nowMonth(cur); } });
      p.outbox = p.outbox.slice(-MAX_OUTBOX);
      Object.keys(carry.retained || {}).forEach(function(k){ if(!p.retained[k]) p.retained[k] = carry.retained[k]; });
      Object.keys(carry.emitted || {}).forEach(function(k){ if(!p.emitted[k]) p.emitted[k] = carry.emitted[k]; });
      if(p.ascension){
        (carry.ascension && carry.ascension.legacyActs || []).forEach(function(a){ if(!p.ascension.legacyActs.some(function(x){ return x && x.at === a.at && x.act === a.act; })) p.ascension.legacyActs.push(a); });
        (carry.ascension && carry.ascension.disciples || []).forEach(function(d){ if(!p.ascension.disciples.some(function(x){ return x && x.npcId === d.npcId; })) p.ascension.disciples.push(d); });
      }
      p.carriedFromPrevLife = true;
    });
  } catch(_){ /* 忽略非关键兼容异常 */ }
}

/* ==================== UI ==================== */
var CSS = ".open09-panel{font-size:12.5px;line-height:1.65;color:var(--color-text,#2c251d)}.open09-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;border:1px solid rgba(60,50,35,.16);border-radius:12px;padding:9px 11px;background:rgba(255,252,244,.7);margin-bottom:9px}.open09-head b{font-size:14px}.open09-head small{color:#7b6b55}.open09-card{border:1px solid rgba(60,50,35,.14);border-radius:11px;padding:9px 10px;background:rgba(255,255,255,.55);margin-bottom:8px}.open09-card h4{margin:0 0 5px;font-size:13px}.open09-row{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}.open09-muted{color:#7b6b55;font-size:11.5px}.open09-pill{display:inline-block;border:1px solid rgba(54,83,71,.28);border-radius:999px;padding:1px 7px;margin:2px 4px 2px 0;font-size:11px;background:rgba(54,83,71,.06)}.open09-pill.warn{border-color:#c58a45;background:#fff5e6;color:#8a5a1b}.open09-pill.bad{border-color:#c25a4a;background:#fff0ed;color:#9a2f22}.open09-pill.ok{border-color:#4b8b6a;background:#eef8f1;color:#2d684c}.open09-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.open09-btn{min-height:36px;border:1px solid rgba(54,83,71,.35);background:#fffdf7;color:#2f4c3f;border-radius:8px;padding:5px 9px;font-size:12px;font-weight:600;line-height:1.35;cursor:pointer;text-align:left}.open09-btn.primary{background:#365347;color:#fffdf7;border-color:#365347}.open09-btn.warn{background:#fff6e7;border-color:#c58a45;color:#7a4a12}.open09-btn:disabled{opacity:.45;cursor:not-allowed}.open09-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.open09-input,.open09-select{width:100%;box-sizing:border-box;border:1px solid rgba(60,50,35,.22);border-radius:8px;padding:7px 8px;background:#fffdf8;color:inherit;font-size:12px;min-height:36px}.open09-field{display:flex;flex-direction:column;gap:3px;margin-bottom:6px}.open09-field label{font-size:11.5px;color:#6b5b45}.open09-list{margin:4px 0 0;padding-left:17px}.open09-list li{margin:2px 0}.open09-log{border-left:3px solid rgba(54,83,71,.25);padding-left:7px;margin-top:5px;color:#6b5b45;font-size:11.5px}.open09-sep{height:1px;background:rgba(60,50,35,.12);margin:9px 0}.open09-draft{border-left:3px solid #4e7252}.open09-warnbox{border-left:3px solid #c58a45;background:#fff8ec}.open09-badbox{border-left:3px solid #c25a4a;background:#fff3ef}@media(max-width:360px){.open09-grid{grid-template-columns:1fr}}";
function ensureStyles(){
  try {
    if(typeof document === 'undefined' || !document.head) return;
    if(document.getElementById('open09Styles')) return;
    var sheets = document.styleSheets || [];
    for(var i = 0; i < sheets.length; i++){
      try {
        var rules = sheets[i].cssRules || [];
        for(var j = 0; j < rules.length; j++){
          if(rules[j] && rules[j].selectorText && String(rules[j].selectorText).indexOf('.open09-panel') >= 0){
            var mark = document.createElement('style'); mark.id = 'open09Styles'; mark.textContent = '';
            document.head.appendChild(mark);
            return;
          }
        }
      } catch(_){ /* 忽略非关键兼容异常 */ }
    }
    var st = document.createElement('style');
    st.id = 'open09Styles'; st.textContent = CSS;
    document.head.appendChild(st);
  } catch(_){ /* 忽略非关键兼容异常 */ }
}
function btn(offerId, choiceId, label, cls, arg){
  var a = arg ? ' data-open09-arg="' + esc(JSON.stringify(arg)) + '"' : '';
  return '<button type="button" class="open09-btn ' + (cls || '') + '" data-open09-act="' + esc(offerId) + '" data-open09-choice="' + esc(choiceId) + '"' + a + '>' + esc(label) + '</button>';
}
function renderSchoolCard(s, v, sch){
  var p = readPaths(s), exp = sch.experience;
  var html = '<div class="open09-card" data-open09-school="' + esc(sch.id) + '"><div class="open09-row"><b>' + esc(sch.name) + ' · 亲和 ' + sch.affinity + ' · 已悟 ' + sch.learnedCount + '/' + sch.totalSkills + '</b><span class="open09-muted">' + (v.focus === sch.id ? '当前专注' : '') + '</span></div>';
  html += '<div class="open09-muted">历练 ' + exp.total + ' · 自修 ' + (exp.sources.practice || 0) + ' · 环境 ' + (exp.sources.environment || 0) + ' · 师友 ' + (exp.sources.mentor || 0) + ' · 资源 ' + (exp.sources.resource || 0) + ' · 实战 ' + (exp.sources.combat || 0) + (exp.sources.craft ? ' · 手艺 ' + exp.sources.craft : '') + '</div>';
  if(sch.retained) html += '<div class="open09-pill ok">旧见闻保留：重学 +' + Math.round(num(sch.retained.bonus, .2) * 100) + '%</div>';
  if(sch.nextSkill) html += '<div class="open09-muted">下一门：' + esc(sch.nextSkill.name) + '（需亲和 ' + sch.nextSkill.affinityNeed + ' · 悟性 ' + sch.nextSkill.insightCost + '）</div>';
  html += '<div class="open09-pill ' + (sch.canLearn ? 'ok' : 'warn') + '">' + esc(sch.bottleneck) + '</div>';
  if(sch.solutions && sch.solutions.length) html += '<div class="open09-muted">可见解法：' + esc(sch.solutions.join('；')) + '</div>';
  html += '<div class="open09-actions">';
  html += btn('train:' + sch.id, 'practice', '自修 1月', 'primary');
  html += btn('train:' + sch.id, 'environment', '环境 半月' + (v.location.schools.indexOf(sch.id) < 0 ? '（此地不宜）' : ''));
  html += btn('train:' + sch.id, 'mentor', '师友 半月·10石');
  html += btn('train:' + sch.id, 'resource', '资源 半月·1材');
  if(sch.nextSkill) html += btn('train:' + sch.id, 'learn_next', '领悟下一门', sch.canLearn ? 'primary' : '');
  html += btn('path_choice', 'focus_' + sch.id, v.focus === sch.id ? '已专注' : '改修此道（保留旧见闻）');
  html += btn('path_choice', 'dissipate_' + sch.id, '散功重来（3月）', 'warn');
  html += '</div></div>';
  return html;
}
function sourceOptions(s){
  var opts = [], seen = {};
  var c = s.v10Combat && typeof s.v10Combat === 'object' ? s.v10Combat : null;
  skillDefs().forEach(function(sk){
    if(!isLearnedSource(s, sk.id)) return;
    if(seen[sk.id]) return; seen[sk.id] = true;
    opts.push({ id:sk.id, name:sk.name + '（' + schoolName(sk.school) + '·' + (sk.tier || 1) + '阶）' });
  });
  if(c && c.customSkills) Object.keys(c.customSkills).forEach(function(id){
    if(seen[id]) return; seen[id] = true;
    var sk = c.customSkills[id]; opts.push({ id:id, name:sk.name + '（自创）' });
  });
  return opts;
}
function renderExperiment(s, v){
  var opts = sourceOptions(s);
  var sel = function(id, def){
    return '<select class="open09-select" id="' + id + '">' + opts.map(function(o){ return '<option value="' + esc(o.id) + '"' + (o.id === def ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join('') + '</select>';
  };
  var html = '<div class="open09-card"><h4>自创功法实验台 · 组合、预览冲突、试演、改良、命名、定型</h4>';
  html += '<div class="open09-grid"><div class="open09-field"><label>根基一</label>' + sel('open09Src1', opts[0] && opts[0].id) + '</div><div class="open09-field"><label>根基二</label>' + sel('open09Src2', opts[1] && opts[1].id) + '</div>';
  html += '<div class="open09-field"><label>根基三（可选）</label><select class="open09-select" id="open09Src3"><option value="">不选</option>' + opts.map(function(o){ return '<option value="' + esc(o.id) + '">' + esc(o.name) + '</option>'; }).join('') + '</select></div>';
  html += '<div class="open09-field"><label>运转方法</label><select class="open09-select" id="open09Circ">' + CIRCULATIONS.map(function(c){ return '<option value="' + c.id + '">' + esc(c.name + ' · ' + c.desc) + '</option>'; }).join('') + '</select></div>';
  html += '<div class="open09-field"><label>触发条件</label><select class="open09-select" id="open09Trig">' + TRIGGERS.map(function(t){ return '<option value="' + t.id + '">' + esc(t.name + ' · ' + t.desc) + '</option>'; }).join('') + '</select></div>';
  html += '<div class="open09-field"><label>使用代价</label><select class="open09-select" id="open09Cost">' + COST_PROFILES.map(function(c){ return '<option value="' + c.id + '">' + esc(c.name + ' · ' + c.desc) + '</option>'; }).join('') + '</select></div>';
  html += '<div class="open09-field"><label>功法名（可留空自动命名）</label><input class="open09-input" id="open09DraftName" maxlength="24" placeholder="例如：回风逆脉诀"></div>';
  html += '<div class="open09-field"><label>限定印记（仅“敌方带印记”触发用，可空）</label><input class="open09-input" id="open09MarkKey" maxlength="24" placeholder="如 seal / poison"></div></div>';
  html += '<div class="open09-actions">' + btn('experiment', 'compose', '推演草案并预览冲突', 'primary') + '</div>';
  html += '<div class="open09-muted">根基取自真实已领悟功法；不同组合会改变实际招式、消耗、冷却、触发窗口与反噬。试演在沙盘克隆中进行，不写入正式战录、奖励、气血或月份。</div></div>';
  if(!v.experiments.drafts.length) html += '<div class="open09-card open09-muted">还没有草案。选两门功法推演一份，先看冲突预览。</div>';
  v.experiments.drafts.forEach(function(d){
    var pv = d.preview || { conflicts:[], warnings:[], stats:{} };
    html += '<div class="open09-card open09-draft"><div class="open09-row"><b>草案 · ' + esc(d.name) + '（第 ' + d.improvements + ' 重' + (d.stabilized ? '·稳固' : '') + '）</b><span class="open09-pill ' + (d.status === 'finalized' ? 'ok' : 'warn') + '">' + (d.status === 'finalized' ? '已定型' : '草案') + '</span></div>';
    html += '<div class="open09-muted">' + esc(d.spec.sourceIds.join(' + ')) + ' · ' + esc(d.spec.circulation) + ' / ' + esc(d.spec.trigger) + ' / ' + esc(d.spec.costId) + '</div>';
    if(pv.stats && pv.stats.mp !== undefined) html += '<div class="open09-muted">预览：灵力 ' + pv.stats.mp + ' · 神识 ' + pv.stats.spirit + ' · 冷却 ' + pv.stats.cd + ' · 耗血 ' + Math.round((pv.stats.hpPct || 0) * 100) + '% · 威力 ×' + pv.stats.powerMult + ' · 每场至多 ' + pv.stats.triggerCap + ' 次</div>';
    (pv.conflicts || []).forEach(function(c){ html += '<div class="open09-pill ' + (c.severity === 'blocker' ? 'bad' : 'warn') + '">' + esc(c.title) + '：' + esc(c.detail) + ' 解法：' + esc(c.solution || '更换组合') + '</div>'; });
    (pv.warnings || []).forEach(function(w){ html += '<div class="open09-pill warn">' + esc(w.title) + '：' + esc(w.detail) + '</div>'; });
    if(d.lastRehearsal){
      var rr = d.lastRehearsal;
      html += '<div class="open09-log">上次试演：' + (rr.used ? ('成功造成 ' + rr.damage + ' 伤害，自身耗血 ' + rr.selfDamage + '，' + rr.turns + ' 回合后 ' + rr.status) : ('未触发 · ' + rr.blockedReason)) + '（沙盘，不污染正式战果）</div>';
    }
    html += '<div class="open09-actions">';
    html += btn('experiment', 'rehearse', '试演（沙盘）', 'primary', { draftId:d.id });
    html += btn('experiment', 'improve', '改良（1月·' + (40 * (d.improvements + 1)) + '石）', '', { draftId:d.id });
    html += '<input class="open09-input" style="max-width:150px" id="open09Rename_' + d.id + '" value="' + esc(d.name) + '" maxlength="24" aria-label="草案名">';
    html += btn('experiment', 'name', '命名', '', { draftId:d.id, renameFrom:'open09Rename_' + d.id });
    if(d.status !== 'finalized') html += btn('experiment', 'finalize', '定型入栏（1月·20石）', 'primary', { draftId:d.id });
    if(d.status !== 'finalized') html += btn('experiment', 'remove', '放弃草案', 'warn', { draftId:d.id });
    html += '</div></div>';
  });
  if(v.experiments.finalized.length){
    html += '<div class="open09-card"><h4>已定型自创功法</h4>';
    v.experiments.finalized.forEach(function(ex){
      html += '<div class="open09-row"><b>' + esc(ex.name) + '</b><span class="open09-muted">' + esc(ex.foundation) + ' · ' + esc(ex.circulation) + ' / ' + esc(ex.trigger) + ' · 第 ' + ex.improvements + ' 重' + (ex.stabilized ? '·稳固' : '') + '</span></div>';
      html += '<div class="open09-muted">定型于第 ' + ex.createdAt + ' 月 · 实战触发上限 ' + (ex.stats ? ex.stats.triggerCap : 0) + ' 次/场 · 可传授、可留残卷</div>';
      html += '<div class="open09-actions">' + btn('experiment', 'teach', '传授给弟子', '', { skillId:ex.skillId }) + btn('experiment', 'fragment', '留下残卷', '', { skillId:ex.skillId }) + '</div>';
    });
    html += '</div>';
  }
  if(v.fragments.length){
    html += '<div class="open09-card"><h4>留下的残卷（可补全重现）</h4>';
    v.fragments.forEach(function(f){
      html += '<div class="open09-row"><span>' + esc(f.name) + ' · ' + f.parts + '/3 · ' + esc(schoolName(f.school)) + '</span>' + btn('experiment', 'repair', '补全一段（悟性1）', '', { fragmentId:f.id }) + '</div>';
    });
    html += '</div>';
  }
  return html;
}
function renderPrep(s, v){
  var prep = v.prep;
  var html = '<div class="open09-card"><h4>实战准备 · 侦察 / 地利 / 同伴 / 备药</h4>';
  html += '<div class="open09-muted">当前准备：' + (prep ? esc(JSON.stringify(prep)) : '无') + ' · 同伴可用：' + (v.encounter.hasAlly ? '有' : '无') + '</div>';
  html += '<div class="open09-actions">' + btn('prep', 'scout', '侦察（半月·10石）', 'primary') + btn('prep', 'terrain_formation', '阵势地利（半月·5石）') + btn('prep', 'terrain_forest', '林间地利（半月·5石）') + btn('prep', 'terrain_narrow', '狭道地利（半月·5石）') + btn('prep', 'terrain_water', '水泽地利（半月·5石）') + btn('prep', 'terrain_city', '城坊地利（半月·5石）') + btn('prep', 'ally', '邀同伴（半月·10石）') + btn('prep', 'item_healPill', '备回春丹') + btn('prep', 'item_fuzhi', '备护身符') + btn('prep', 'clear', '撤去准备', 'warn') + '</div>';
  html += '<div class="open09-sep"></div><div class="open09-row"><b>高危遭遇 · 荒原危境 · 玄甲犀王</b><span class="open09-muted">可侦察、交涉、避战、护送、留手取胜或撤退</span></div>';
  html += '<div class="open09-actions">' + btn('encounter', 'scout', '侦察（半月·10石）') + btn('encounter', 'negotiate', '交涉化解（1月·15石）') + btn('encounter', 'escort', '护送药队（1月·需同伴）') + btn('encounter', 'avoid', '避战绕行') + btn('encounter', 'fight_manual', '手动迎战（1月·留手）', 'primary') + btn('encounter', 'fight_auto', '自动打完') + btn('encounter', 'fight_quick', '快速结算') + btn('encounter', 'retreat', '战中撤退', 'warn') + '</div>';
  if(activeOpenBattle(s)) html += '<div class="open09-pill warn">当前有进行中的战斗：可打开「一剑开天」继续出招、存档或撤退。</div>';
  html += '</div>';
  return html;
}
function renderDuel(s, v){
  var hp = v.highPaths.duel;
  var html = '<div class="open09-card"><h4>斗法证道 · 三关真实斗法（不取性命）</h4><div class="open09-muted">' + esc(hp.desc) + ' 进度 ' + hp.wins.length + '/3' + (hp.mastered ? ' · 已证道' : '') + '</div>';
  if(hp.blockers.length) html += '<div class="open09-pill warn">' + esc(hp.blockers.join('；')) + ' · 解法：' + esc(hp.solutions.join('；')) + '</div>';
  hp.trials.forEach(function(t){
    html += '<div class="open09-card" style="margin-top:6px"><div class="open09-row"><b>' + esc(t.name) + ' · ' + esc(t.bossName) + '</b><span class="open09-pill ' + (t.defeated ? 'ok' : (t.avoided ? 'warn' : '')) + '">' + (t.defeated ? '已通过' : (t.avoided ? '曾暂避' : '未通过')) + '</span></div><div class="open09-muted">' + esc(t.desc) + ' 机制：' + esc(t.mechanics.join('、')) + '</div>';
    html += '<div class="open09-actions">' + btn('duel:' + t.id, 'scout', '侦察（半月·10石）') + btn('duel:' + t.id, 'fight_manual', '手动斗法（1月）', 'primary') + btn('duel:' + t.id, 'fight_auto', '自动打完') + btn('duel:' + t.id, 'fight_quick', '快速结算') + btn('duel:' + t.id, 'avoid', '暂避') + btn('duel:' + t.id, 'retreat', '战中撤退', 'warn') + '</div></div>';
  });
  html += '</div>';
  return html;
}
function renderHeal(s, v){
  var h = v.highPaths.heal, c = h.crisis;
  var html = '<div class="open09-card"><h4>丹术济世 · ' + esc(c.title) + '</h4>';
  html += '<div class="open09-muted">' + esc(c.locName) + ' · 严重度 ' + c.severity + ' · 来源 ' + esc(c.source) + ' · 需真实炼丹实证：疗伤丹 ' + h.brews.heal + '/' + c.brewProof.heal + '、清心丹 ' + h.brews.qingxin + '/' + c.brewProof.qingxin + ' · 送药需疗伤丹 ×' + c.required.heal + '、清心丹 ×' + c.required.qingxin + '（现有 ' + h.have.healPill + '/' + h.have.qingxinPill + '）</div>';
  html += '<div class="open09-pill ' + (h.mastered ? 'ok' : 'warn') + '">' + (h.mastered ? '已救治（真实验证）' : (h.blockers[0] || '可继续济世')) + '</div>';
  if(!h.mastered && h.solutions.length) html += '<div class="open09-muted">可见解法：' + esc(h.solutions.join('；')) + '</div>';
  html += '<div class="open09-actions">' + btn('heal', 'learn_heal', '学疗伤丹方') + btn('heal', 'learn_qingxin', '学清心丹方') + btn('heal', 'diagnose', '巡诊辨症（1月）', 'primary') + btn('heal', 'brew_heal', '炼疗伤丹（1月）') + btn('heal', 'brew_qingxin', '炼清心丹（1月）') + btn('heal', 'deliver', '送药救治（1月）', 'primary') + '</div></div>';
  return html;
}
function renderGate(s, v){
  var g = v.highPaths.gate, st = g.stages || {};
  var html = '<div class="open09-card"><h4>界门修复 · ' + esc(g.worlds ? (g.worlds.a.name + ' ↔ ' + g.worlds.b.name) : '两界界门') + '</h4>';
  html += '<div class="open09-muted">阶段：勘察 ' + (st.surveyed ? '✓' : '×') + ' · 布阵 ' + (st.stabilized ? '✓' : '×') + ' · 合缝 ' + (st.mended ? '✓' : '×') + ' · 锚定 ' + (st.anchored ? '✓' : '×') + ' · 阵修亲和 ' + g.formationAffinity + ' · 材料 矿石 ' + g.materials.ore + ' / 玉材 ' + g.materials.jade + ' / 灵石 ' + g.materials.stones + '</div>';
  html += '<div class="open09-pill ' + (g.mastered ? 'ok' : 'warn') + '">' + (g.mastered ? '界门已修复（真实验证）' : (g.blockers[0] || '可开始勘察')) + '</div>';
  if(!g.mastered && g.solutions.length) html += '<div class="open09-muted">可见解法：' + esc(g.solutions.join('；')) + '</div>';
  html += '<div class="open09-actions">' + btn('gate', 'survey', '勘察界门（1月）', 'primary') + btn('gate', 'stabilize', '布阵定界（1月·矿1玉1）') + btn('gate', 'mend', '合缝界门（1月·矿2玉1）') + btn('gate', 'anchor', '锚定两界（1月·10石）', 'primary') + '</div></div>';
  return html;
}
function renderBreakthrough(s, v){
  var b = v.breakthrough, a = v.ascension;
  var html = '<div class="open09-card"><h4>证道突破 · 代价、风险与保底</h4>';
  html += '<div class="open09-muted">已掌握高阶道路：' + (b.masteredPaths.length ? b.masteredPaths.map(function(id){ return ({ duel:'斗法证道', heal:'丹术济世', gate:'界门修复' })[id] || id; }).join('、') : '无') + ' · 当前 ' + (v.realm >= 9 ? '散仙/已飞升' : ('境界 ' + v.realm + ' 第 ' + v.layer + ' 层')) + ' · 修为 ' + v.qi + '/' + v.qiMax + '</div>';
  if(b.blockers.length) html += '<div class="open09-pill warn">' + esc(b.blockers.join('；')) + '</div>' + (b.solutions.length ? '<div class="open09-muted">可见解法：' + esc(b.solutions.join('；')) + '</div>' : '');
  b.strategies.forEach(function(st){
    var pv = null;
    try { pv = previewBreakthrough(s, b.pathId, st.id); } catch(_){ /* 忽略非关键兼容异常 */ }
    html += '<div class="open09-card" style="margin-top:6px"><div class="open09-row"><b>' + esc(st.name) + '</b><span class="open09-pill ' + (pv && pv.ok ? 'ok' : 'warn') + '">' + (pv && pv.chance !== null ? ('成功率约 ' + Math.round(pv.chance * 100) + '% · 耗时 ' + pv.months + ' 月') : '需满足条件') + '</span></div>';
    html += '<div class="open09-muted">' + esc(st.desc) + ' 风险：' + esc(st.safetyNet) + '</div>';
    if(pv && pv.blockers && pv.blockers.length) html += '<div class="open09-muted">受阻：' + esc(pv.blockers.join('；')) + '</div>';
    html += '<div class="open09-actions">' + btn('breakthrough', st.id, '以「' + st.name + '」突破', st.id === 'steady' ? 'primary' : (st.id === 'burnLife' ? 'warn' : ''), { pathId:b.pathId }) + '</div></div>';
  });
  if(a.lastBreakthrough && !a.lastBreakthrough.success) html += '<div class="open09-actions">' + btn('breakthrough', 'recover', '失败后静养调息（1月·V34疗伤）', 'primary') + '</div>';
  html += '</div>';
  html += '<div class="open09-card"><h4>飞升之后 · 返乡、收徒与影响旧世界</h4>';
  html += '<div class="open09-muted">' + (a.ascended ? ('已飞升（' + esc(a.via || '道途') + '）· 返乡 ' + a.homeVisits + ' 次 · ' + (a.atHome ? '当前在旧世界' : '当前在仙域') + ' · 已收徒 ' + a.disciples.length + ' 人 · 旧世界影响 ' + a.legacyActs.length + ' 次') : '尚未飞升；仍可选择终老此世、只练手艺或走完三条高阶道路。') + '</div>';
  if(a.endingChoice) html += '<div class="open09-pill warn">已选择结局倾向：' + esc(a.endingChoice === 'elder' ? '终老此世' : a.endingChoice === 'reincarnate' ? '转世重修' : a.endingChoice) + '</div>';
  html += '<div class="open09-actions">' + btn('ascension', 'returnHome', '返乡回旧世界（1月）', a.ascended ? 'primary' : '') + btn('ascension', 'takeDisciple', '收徒（V10People·50石）', a.ascended ? 'primary' : '') + btn('ascension', 'blessOldWorld', '赐福旧世界（1月·10石）', a.ascended ? 'primary' : '') + btn('ascension', 'elder', '终老此世（不强制飞升/转世）', 'warn') + btn('ascension', 'reincarnate', '转世重修（现有 V34）', 'warn') + '</div></div>';
  return html;
}
function panelHtml(s){
  var v = view(s);
  ensureStyles();
  var html = '<div class="open09-panel">';
  html += '<div class="open09-head"><div><b>道途 · ' + esc(v.location.name) + ' · 第 ' + v.month + ' 月</b><div class="open09-muted">境界 ' + v.realm + ' 第 ' + v.layer + ' 层 · 修为 ' + v.qi + '/' + v.qiMax + ' · 灵石 ' + v.stones + ' · 专注：' + (v.focus ? esc(schoolName(v.focus)) : '未定（自由混修）') + '</div></div><div><span class="open09-pill">混修 ' + v.mixed.count + ' 派</span><span class="open09-pill">事实箱 ' + v.facts.outbox + '</span></div></div>';
  html += '<div class="open09-card"><h4>道途总览 · 反复做过的事决定你成为谁</h4><div class="open09-muted">没有必须选定的职业树；自修、环境、师友、资源、实战与手艺都能积累真实感悟。改修只换专注、不删旧见闻；散功重来会保留旧见闻并给重学加成。此地环境适合：' + esc(v.location.schools.map(schoolName).join('、')) + '。</div>';
  html += '<div class="open09-actions">' + btn('path_choice', 'abandon_focus', '放下专注（保留旧见闻）') + btn('path_choice', 'seclude', '隐居闭关 6 月（V34）', '', { months:6 }) + '</div>';
  if(v.retained.length) html += '<div class="open09-muted">旧见闻：' + v.retained.map(function(r){ return r.name + '（重学 +' + Math.round(num(r.bonus, .2) * 100) + '%）'; }).join('、') + '</div>';
  html += '</div>';
  v.schools.forEach(function(sch){ html += renderSchoolCard(s, v, sch); });
  html += renderExperiment(s, v);
  html += renderPrep(s, v);
  html += renderDuel(s, v);
  html += renderHeal(s, v);
  html += renderGate(s, v);
  html += renderBreakthrough(s, v);
  if(v.teachings.length) html += '<div class="open09-card"><h4>已传授记录</h4>' + v.teachings.map(function(t){ return '<div class="open09-muted">' + esc(t.skillName) + ' → ' + esc(t.discipleName) + '（第 ' + t.at + ' 月）</div>'; }).join('') + '</div>';
  if(v.recentLogs.length) html += '<div class="open09-card"><h4>最近道途记录</h4>' + v.recentLogs.slice().reverse().map(function(l){ return '<div class="open09-log">第 ' + l.at + ' 月 · ' + esc(l.text) + '</div>'; }).join('') + '</div>';
  html += '</div>';
  return html;
}
function openPanel(s){
  s = stateNow(s);
  if(!s || !s.created || s.mortalDead) return false;
  ensureStyles();
  if(typeof root.openModal !== 'function') return false;
  root.openModal('<div class="modal-head"><h2>道途 · 自创与飞升</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-open09panel="1">' + panelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起道途</button></div>', false);
  return true;
}
function refreshPanel(s){
  try {
    if(typeof document === 'undefined') return;
    var body = document.querySelector('#modalRoot .modal-body[data-open09panel="1"]');
    if(!body) return;
    var top = body.scrollTop;
    body.innerHTML = panelHtml(s);
    body.scrollTop = top;
  } catch(_){ /* 忽略非关键兼容异常 */ }
}
function collectCtx(el){
  var ctx = {};
  var arg = el.getAttribute('data-open09-arg');
  if(arg){ try { ctx = JSON.parse(arg) || {}; } catch(_){ ctx = {}; } }
  var choice = el.getAttribute('data-open09-choice') || '';
  if(choice === 'compose'){
    var s1 = document.getElementById('open09Src1'), s2 = document.getElementById('open09Src2'), s3 = document.getElementById('open09Src3');
    var circ = document.getElementById('open09Circ'), trig = document.getElementById('open09Trig'), cost = document.getElementById('open09Cost');
    var name = document.getElementById('open09DraftName'), mark = document.getElementById('open09MarkKey');
    var ids = [s1 && s1.value, s2 && s2.value, s3 && s3.value].filter(Boolean);
    ctx.spec = { sourceIds:ids, circulation:circ ? circ.value : 'steady', trigger:trig ? trig.value : 'active', costId:cost ? cost.value : 'balanced', name:name ? name.value : '', markKey:mark ? mark.value : '' };
  }
  if(ctx.renameFrom){
    var inp = document.getElementById(ctx.renameFrom);
    if(inp) ctx.name = inp.value;
    delete ctx.renameFrom;
  }
  return ctx;
}
function handleClick(ev){
  var target = ev && ev.target;
  var el = target && target.closest ? target.closest('[data-open09-act]') : null;
  if(!el || el.disabled) return;
  if(ev.preventDefault){ ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
  var s = stateNow(); if(!s) return;
  var offerId = el.getAttribute('data-open09-act') || '', choiceId = el.getAttribute('data-open09-choice') || '';
  var ctx = collectCtx(el);
  var res = act(s, offerId, choiceId, ctx);
  var message = res && res.ok ? (res.text || res.msg || '已办妥') : ((res && (res.msg || res.text)) || '未能办成');
  if(message && typeof root.toast === 'function'){ try { root.toast(message); } catch(_){ /* 忽略非关键兼容异常 */ } }
  try { if(typeof root.saveState === 'function') root.saveState(); } catch(_){ /* 忽略非关键兼容异常 */ }
  if(res && res.openBattle && root.V10Combat && typeof root.V10Combat.openPanel === 'function'){ try { root.V10Combat.openPanel(s); } catch(_){ /* 忽略非关键兼容异常 */ } }
  else { var cur = (typeof state !== 'undefined' && state && state.created) ? state : s; refreshPanel(cur); try { if(root.V10UI && typeof root.V10UI.refresh === 'function') root.V10UI.refresh(); } catch(_){ /* 忽略非关键兼容异常 */ } }
}
function boot(){
  try { if(typeof document !== 'undefined' && document.addEventListener && !root.__open09Boot){ root.__open09Boot = true; document.addEventListener('click', handleClick, true); } } catch(_){ /* 忽略非关键兼容异常 */ }
  installLifecycle();
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
} else { installLifecycle(); }

var api = {
  version:VERSION,
  ensure:ensure,
  view:view,
  offers:offers,
  act:act,
  consume:consume,
  outbox:outbox,
  facts:outbox,
  drainFacts:drainFacts,
  onBattleFinished:onBattleFinished,
  preview:function(s, spec){ return previewSpec(s, spec); },
  previewBreakthrough:previewBreakthrough,
  localCrisis:function(s){ var c = localCrisis(s); return clone(c); },
  gateWorlds:function(s){ return clone(gateWorlds(s)); },
  panelHtml:panelHtml,
  openPanel:openPanel,
  handleClick:handleClick,
  data:{ CIRCULATIONS:CIRCULATIONS, TRIGGERS:TRIGGERS, COST_PROFILES:COST_PROFILES, TRIALS:TRIALS, HIGH_PATHS:HIGH_PATHS, LOC_SCHOOLS:LOC_SCHOOLS }
};
root.CYOpen = root.CYOpen || {};
root.CYOpen.paths = api;
if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
