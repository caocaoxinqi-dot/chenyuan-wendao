(function(root){
'use strict';

var VERSION = '10.0.0';
var MAX_INT = 1000000000;
var MAX_TURNS = 48;
var MAX_LOGS = 120;
var MAX_HISTORY = 50;
var MAX_REPLAYS = 24;
var MAX_REPLAY_ACTIONS = 220;
var MAX_STATUSES = 28;
var HEAL_CAP_SHARE = 0.95;
var DEFAULT_MAX_PILLS = 5;

function data(){
  var d = root.V10SkillsData || {};
  return { schools:Array.isArray(d.schools) ? d.schools : [], skills:Array.isArray(d.skills) ? d.skills : [] };
}
function bossData(){
  var d = root.V10BossesData || {};
  return Array.isArray(d.bosses) ? d.bosses : [];
}
function clone(v){
  try { return JSON.parse(JSON.stringify(v)); } catch(_){ return null; }
}
function num(v, d){
  var n = Number(v);
  return Number.isFinite(n) ? n : (d === undefined ? 0 : d);
}
function int(v, d, lo, hi){
  var n = Math.round(num(v, d));
  if(lo !== undefined) n = Math.max(lo, n);
  if(hi !== undefined) n = Math.min(hi, n);
  return n;
}
function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
function safeAdd(a, b, lo, hi){
  var out = num(a, 0) + num(b, 0);
  if(!Number.isFinite(out)) out = num(a, 0);
  return clamp(out, lo === undefined ? -MAX_INT : lo, hi === undefined ? MAX_INT : hi);
}
function hash(str){
  var h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(var i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(seed, key){ return hash(String(seed) + '|' + String(key == null ? '' : key)) / 4294967296; }
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function bindOwner(b, s){
  if(!b || typeof b !== 'object' || !s) return b;
  try { Object.defineProperty(b, '__owner', { value:s, enumerable:false, configurable:true, writable:true }); }
  catch(_){ b.__owner = s; }
  return b;
}
function ownerOf(b){ return (b && b.__owner) || stateNow(); }
function seedOf(s){
  try { return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
  catch(_){ return 'seed'; }
}
function nowMonth(s){ return Math.max(1, int(s && s.worldMonths, 1, 1, MAX_INT)); }
function esc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch];
  });
}
function pushCap(list, row, max, front){
  if(!Array.isArray(list)) return list;
  if(front) list.unshift(row); else list.push(row);
  while(list.length > max){ if(front) list.pop(); else list.shift(); }
  return list;
}
function skillList(){ return data().skills; }
function schoolList(){ return data().schools; }
function skillMap(){
  var out = {};
  skillList().forEach(function(s){ out[s.id] = s; });
  return out;
}
function schoolMap(){
  var out = {};
  schoolList().forEach(function(s){ out[s.id] = s; });
  return out;
}
function bossMap(){
  var out = {};
  bossData().forEach(function(b){ out[b.id] = b; });
  return out;
}
function findSkill(id){
  var all = skillList();
  for(var i = 0; i < all.length; i++) if(all[i].id === id) return all[i];
  return null;
}
var BUILD_SCHOOLS = {
  sword:['sword'],
  alchemy:['alchemy'],
  armory:['sword','body'],
  body:['body'],
  talisman:['formation','talisman'],
  beast:['beast'],
  karma:['karma','ghost'],
  star:['time','thunder']
};
var SCHOOL_WORDS = {
  sword:'剑', body:'体', demon:'魔', alchemy:'丹', talisman:'符', formation:'阵',
  beast:'兽', ghost:'鬼', thunder:'雷', poison:'毒', time:'时', karma:'因果'
};
function currentBuild(s){
  try {
    if(root.V8Build && typeof root.V8Build.ensure === 'function') root.V8Build.ensure(s);
    return (s && s.v8Build && s.v8Build.active) || '';
  } catch(_){ return (s && s.v8Build && s.v8Build.active) || ''; }
}
function mappedSchools(s){
  var list = BUILD_SCHOOLS[currentBuild(s)] || [];
  return list.slice();
}
function ensureSchools(s, fresh){
  var c = s.v10Combat;
  var sm = schoolMap();
  var mapped = mappedSchools(s);
  schoolList().forEach(function(def){
    var row = c.schools[def.id];
    if(!row || typeof row !== 'object' || Array.isArray(row)){
      row = c.schools[def.id] = { affinity:1, xp:0, learned:{}, wins:0, uses:0 };
    }
    row.affinity = int(row.affinity, 1, 1, 5);
    row.xp = int(row.xp, 0, 0, MAX_INT);
    row.wins = int(row.wins, 0, 0, MAX_INT);
    row.uses = int(row.uses, 0, 0, MAX_INT);
    if(!row.learned || typeof row.learned !== 'object' || Array.isArray(row.learned)) row.learned = {};
    if(fresh){
      skillList().forEach(function(skill){
        if(skill.school === def.id && skill.tier === 1) row.learned[skill.id] = { level:1, at:nowMonth(s) };
      });
      if(mapped.indexOf(def.id) >= 0){
        row.affinity = Math.max(row.affinity, 2);
        skillList().forEach(function(skill){
          if(skill.school === def.id && skill.tier <= 2) row.learned[skill.id] = { level:1, at:nowMonth(s) };
        });
      }
    }
  });
}
function defaultLoadout(s){
  var c = s.v10Combat;
  var out = [];
  mappedSchools(s).forEach(function(school){
    skillList().forEach(function(skill){
      if(skill.school === school && skill.tier <= 2 && c.schools[school] && c.schools[school].learned[skill.id] && out.indexOf(skill.id) < 0) out.push(skill.id);
    });
  });
  ['sword_01','sword_05','body_02','alchemy_02','sword_06','formation_03'].forEach(function(id){
    var sk = findSkill(id);
    if(sk && c.schools[sk.school] && c.schools[sk.school].learned[id] && out.indexOf(id) < 0) out.push(id);
  });
  if(!out.length){
    skillList().forEach(function(skill){
      if(out.length < 6 && skill.tier === 1) out.push(skill.id);
    });
  }
  return out.slice(0, 8);
}
function trimMap(map, max){
  var keys = Object.keys(map);
  if(keys.length > max) keys.slice(0, keys.length - max).forEach(function(k){ delete map[k]; });
}
function ensure(s, opts){
  s = stateNow(s);
  if(!s || typeof s !== 'object') return null;
  opts = opts || {};
  var fresh = !s.v10Combat || typeof s.v10Combat !== 'object' || Array.isArray(s.v10Combat);
  if(fresh){
    s.v10Combat = {
      version:VERSION, battle:null, history:[], replays:[], settled:{}, seq:0, schools:{},
      skillLevels:{}, customSkills:{}, techniques:[], fragments:{}, lostSkills:[], loadout:[],
      tribulation:null, realmDamage:0, sanxian:null, injuredUntil:0, honors:[], seqTech:0,
      lastResult:null, lastTick:0, tribulationPrep:null, lastTribulation:null,
      settings:{ maxTurns:MAX_TURNS }
    };
  }
  var c = s.v10Combat;
  c.version = VERSION;
  c.seq = int(c.seq, 0, 0, MAX_INT);
  c.seqTech = int(c.seqTech, 0, 0, MAX_INT);
  c.realmDamage = int(c.realmDamage, 0, 0, 9);
  c.injuredUntil = int(c.injuredUntil, 0, 0, MAX_INT);
  c.lastTick = int(c.lastTick, 0, 0, MAX_INT);
  if(!c.schools || typeof c.schools !== 'object' || Array.isArray(c.schools)) c.schools = {};
  if(!c.skillLevels || typeof c.skillLevels !== 'object' || Array.isArray(c.skillLevels)) c.skillLevels = {};
  if(!c.customSkills || typeof c.customSkills !== 'object' || Array.isArray(c.customSkills)) c.customSkills = {};
  if(!Array.isArray(c.techniques)) c.techniques = [];
  if(!c.fragments || typeof c.fragments !== 'object' || Array.isArray(c.fragments)) c.fragments = {};
  if(!Array.isArray(c.lostSkills)) c.lostSkills = [];
  if(!Array.isArray(c.loadout)) c.loadout = [];
  if(!Array.isArray(c.history)) c.history = [];
  if(!Array.isArray(c.replays)) c.replays = [];
  if(!Array.isArray(c.honors)) c.honors = [];
  if(!c.settled || typeof c.settled !== 'object' || Array.isArray(c.settled)) c.settled = {};
  if(!c.settings || typeof c.settings !== 'object' || Array.isArray(c.settings)) c.settings = {};
  c.settings.maxTurns = int(c.settings.maxTurns, MAX_TURNS, 8, 60);
  ensureSchools(s, fresh);
  if(!c.loadout.length) c.loadout = defaultLoadout(s);
  c.loadout = c.loadout.filter(function(id, i, arr){
    if(arr.indexOf(id) !== i) return false;
    var sk = findSkill(id) || c.customSkills[id];
    if(!sk) return false;
    if(c.customSkills[id]) return true;
    return !!(c.schools[sk.school] && c.schools[sk.school].learned[id]);
  }).slice(0, 12);
  if(!c.loadout.length) c.loadout = defaultLoadout(s);
  Object.keys(c.settled).forEach(function(k){ c.settled[k] = int(c.settled[k], 1, 1, MAX_INT); });
  trimMap(c.settled, 64);
  Object.keys(c.customSkills).forEach(function(id){
    var sk = c.customSkills[id];
    if(!sk || typeof sk !== 'object' || !Array.isArray(sk.ops)){ delete c.customSkills[id]; return; }
    sk.tier = int(sk.tier, 3, 1, 5);
    sk.mp = int(sk.mp, 8, 0, 999);
    sk.spirit = int(sk.spirit, 0, 0, 999);
    sk.cd = int(sk.cd, 2, 0, 9);
    sk.custom = true;
    if(sk.experiment && typeof sk.experiment === 'object' && !Array.isArray(sk.experiment)){
      var ex = sk.experiment;
      ex.foundation = String(ex.foundation || sk.foundation || sk.school || 'sword').slice(0, 24);
      ex.circulation = String(ex.circulation || sk.circulation || 'steady').slice(0, 24);
      ex.trigger = String(ex.trigger || sk.trigger || 'active').slice(0, 32);
      ex.triggerCap = int(ex.triggerCap, 3, 1, 5);
      ex.triggerPerTurn = 1;
      ex.improvements = int(ex.improvements, 0, 0, 3);
      ex.stabilized = !!ex.stabilized;
      ex.backlash = clamp(num(ex.backlash, 0), 0, .3);
      if(ex.costSpec && typeof ex.costSpec === 'object'){
        ex.costSpec = {
          mp:int(ex.costSpec.mp, 4, 0, 99), spirit:int(ex.costSpec.spirit, 0, 0, 99),
          cd:int(ex.costSpec.cd, 1, 0, 9), hpPct:clamp(num(ex.costSpec.hpPct, 0), 0, .3),
          consumeMark:ex.costSpec.consumeMark && typeof ex.costSpec.consumeMark === 'object' && ex.costSpec.consumeMark.key ? { key:String(ex.costSpec.consumeMark.key).slice(0, 24), amount:int(ex.costSpec.consumeMark.amount, 1, 1, 5) } : null
        };
      } else ex.costSpec = null;
      sk.experiment = ex;
      sk.foundation = ex.foundation; sk.circulation = ex.circulation; sk.trigger = ex.trigger;
      sk.costSpec = ex.costSpec; sk.improvements = ex.improvements;
    }
  });
  trimMap(c.customSkills, 32);
  c.techniques = c.techniques.filter(function(x){ return x && typeof x === 'object' && typeof x.id === 'string'; }).slice(-32);
  c.lostSkills = c.lostSkills.filter(function(x){ return x && typeof x === 'object' && typeof x.id === 'string'; }).slice(-24);
  Object.keys(c.fragments).forEach(function(k){ if(!c.fragments[k] || typeof c.fragments[k] !== 'object') delete c.fragments[k]; });
  trimMap(c.fragments, 32);
  pushCap([], null, 0);
  while(c.history.length > MAX_HISTORY) c.history.shift();
  while(c.replays.length > MAX_REPLAYS) c.replays.shift();
  while(c.honors.length > 30) c.honors.shift();
  if(c.battle) normalizeBattle(s, c.battle);
  return c;
}
function skillLevel(s, id){
  var c = ensure(s);
  var custom = c.customSkills[id];
  if(custom) return int(custom.level, 1, 1, 10);
  return int(c.skillLevels[id], 1, 1, 10);
}
function knownSkills(s){
  var c = ensure(s);
  var all = skillList().slice();
  Object.keys(c.customSkills).forEach(function(id){ all.push(c.customSkills[id]); });
  return all;
}
function canUseSkill(s, b, skillId){
  var c = ensure(s);
  var sk = findSkill(skillId) || c.customSkills[skillId];
  if(!sk) return null;
  if(b && b.allowAllSkills) return sk;
  if(b && Array.isArray(b.forcedSkills) && b.forcedSkills.indexOf(skillId) >= 0) return sk;
  var custom = !!c.customSkills[skillId];
  if(custom) return sk;
  var row = c.schools[sk.school];
  return row && row.learned[skillId] ? sk : null;
}
function availableSkills(s, b){
  var c = ensure(s);
  var out = [];
  var ids = (b && Array.isArray(b.loadout) && b.loadout.length) ? b.loadout : c.loadout;
  ids.forEach(function(id){
    var sk = canUseSkill(s, b, id);
    if(sk && !out.some(function(x){ return x.id === id; })) out.push(sk);
  });
  Object.keys(c.customSkills).forEach(function(id){
    if(!out.some(function(x){ return x.id === id; })) out.push(c.customSkills[id]);
  });
  if(b && b.allowAllSkills){
    skillList().forEach(function(sk){
      if(!out.some(function(x){ return x.id === sk.id; })) out.push(sk);
    });
  }
  return out;
}
function baseStats(s){
  var realm = clamp(int(s && s.realm, 0, 0, 8), 0, 8);
  var layer = clamp(int(s && s.layer, 1, 1, 9), 1, 9);
  var st = null;
  try { if(typeof stats === 'function') st = stats(s); } catch(_){}
  st = st || {};
  var gearSt = null;
  try { if(s && s.v10Craft && root.V10Craft && typeof root.V10Craft.combatStats === 'function'){ var gcs = root.V10Craft.combatStats(s); gearSt = gcs && gcs.stats ? gcs.stats : null; } } catch(_){ /* 忽略非关键兼容异常 */ }
  var gearHp = gearSt ? Math.max(0, num(gearSt.hp, 0)) : 0;
  var gearMp = gearSt ? Math.max(0, num(gearSt.mp, 0)) : 0;
  var gearAtk = gearSt ? Math.max(0, num(gearSt.atk, 0)) : 0;
  var gearDef = gearSt ? Math.max(0, num(gearSt.def, 0)) : 0;
  var gearCrit = gearSt ? num(gearSt.crit, 0) : 0;
  var gearSpeed = gearSt ? num(gearSt.speed, 0) : 0;
  var baseHp = 170 + realm * 40 + layer * 9;
  var baseAtk = 34 + realm * 10 + layer * 2;
  var baseDef = 12 + realm * 4.5 + layer;
  var maxHp = Math.max(baseHp + gearHp, int(st.maxHp, 0, 0, MAX_INT));
  var maxMp = Math.max(72 + realm * 17 + layer * 5 + gearMp, int(st.maxMp, 0, 0, MAX_INT));
  var maxSpirit = 38 + realm * 8 + layer * 2 + Math.floor(Math.max(num(s && s.insight, 0), num(s && s.karma && s.karma.insight, 0)) / 6);
  var atk = Math.max(baseAtk + gearAtk + num(s && s.permaAtk, 0), int(st.atk, 0, 0, MAX_INT));
  var def = Math.max(baseDef + gearDef, int(st.def, 0, 0, MAX_INT));
  var crit = clamp(num(st.crit, .05 + realm * .008) + gearCrit, 0, .75);
  var speed = 14 + realm * 2.1 + layer * .6 + gearSpeed;
  var powerMod = 1, guardMod = 1;
  try {
    if(root.V8Build && typeof root.V8Build.modifiers === 'function'){
      var m = root.V8Build.modifiers(s, 'battle');
      if(m){ powerMod = clamp(num(m.power, 1), .5, 3); guardMod = clamp(num(m.guard, 1), .5, 3); }
    }
  } catch(_){}
  var c = ensure(s);
  var primary = mappedSchools(s)[0];
  if(primary && c.schools[primary]){
    var aff = c.schools[primary].affinity || 1;
    speed += Math.min(3, aff * .4);
    crit += Math.min(.03, aff * .004);
  }
  if(s && s.v10Combat && s.v10Combat.sanxian && s.v10Combat.sanxian.active){
    atk = Math.round(atk * 1.08); speed += 2;
  }
  if(c.realmDamage > 0){
    maxHp = Math.max(50, Math.round(maxHp * (1 - Math.min(.36, c.realmDamage * .06))));
    atk = Math.max(1, Math.round(atk * (1 - Math.min(.24, c.realmDamage * .04))));
  }
  return {
    realm:realm, layer:layer, maxHp:maxHp, hp:clamp(int(s && s.hp, maxHp, 1, maxHp), 1, maxHp),
    maxMp:maxMp, mp:clamp(int(s && s.mp, maxMp, 0, maxMp), 0, maxMp),
    maxSpirit:maxSpirit, spirit:maxSpirit,
    atk:Math.max(1, Math.round(atk * powerMod)), def:Math.max(0, Math.round(def * guardMod)),
    speed:Math.max(1, speed), crit:clamp(crit, 0, .75)
  };
}
function makeActorStats(s, opts){
  var st = baseStats(s);
  opts = opts || {};
  var lowHp = clamp(int(s && s.hp, st.maxHp, 1, st.maxHp), 1, st.maxHp);
  return {
    hp:st.hp, maxHp:st.maxHp, mp:st.mp, maxMp:st.maxMp, spirit:st.spirit, maxSpirit:st.maxSpirit,
    shield:0, atk:st.atk, def:st.def, speed:st.speed, crit:st.crit,
    marks:{}, statuses:[], cds:{}, guard:0, evade:0, counter:null, charge:0, extraTurns:0,
    stun:0, stunWard:0, healedTotal:0, healCap:Math.ceil(st.maxHp * HEAL_CAP_SHARE),
    pillsUsed:0, maxPills:DEFAULT_MAX_PILLS, revive:null, summoned:[], damageDealt:0,
    damageTaken:0, lastSkill:'', schoolUses:{}, limitBreakUsed:false, rewindUsed:false,
    snapshotHp:lowHp, pendingCost:0
  };
}
function normalizeActor(a, fallback){
  if(!a || typeof a !== 'object') return null;
  fallback = fallback || {};
  a.maxHp = int(a.maxHp, fallback.maxHp || 100, 1, MAX_INT);
  a.hp = clamp(int(a.hp, a.maxHp, 0, a.maxHp), 0, a.maxHp);
  a.maxMp = int(a.maxMp, fallback.maxMp || 60, 0, MAX_INT);
  a.mp = clamp(int(a.mp, a.maxMp, 0, a.maxMp), 0, a.maxMp);
  a.maxSpirit = int(a.maxSpirit, fallback.maxSpirit || 40, 0, MAX_INT);
  a.spirit = clamp(int(a.spirit, a.maxSpirit, 0, a.maxSpirit), 0, a.maxSpirit);
  a.shield = clamp(int(a.shield, 0, 0, Math.ceil(a.maxHp * 1.5)), 0, Math.ceil(a.maxHp * 1.5));
  a.atk = int(a.atk, fallback.atk || 20, 1, MAX_INT);
  a.def = int(a.def, fallback.def || 5, 0, MAX_INT);
  a.speed = clamp(num(a.speed, fallback.speed || 12), 1, 9999);
  a.crit = clamp(num(a.crit, .05), 0, .75);
  if(!a.marks || typeof a.marks !== 'object' || Array.isArray(a.marks)) a.marks = {};
  Object.keys(a.marks).forEach(function(k){ a.marks[k] = clamp(num(a.marks[k], 0), 0, 99); });
  if(!Array.isArray(a.statuses)) a.statuses = [];
  a.statuses = a.statuses.filter(function(x){ return x && typeof x === 'object' && x.id; }).slice(-MAX_STATUSES);
  a.statuses.forEach(function(x){
    x.turns = clamp(int(x.turns, 0, 0, 9), 0, 9);
    if(typeof x.id !== 'string') x.id = 'status';
    if(x.value !== undefined) x.value = clamp(num(x.value, 0), -MAX_INT, MAX_INT);
  });
  if(!a.cds || typeof a.cds !== 'object' || Array.isArray(a.cds)) a.cds = {};
  Object.keys(a.cds).forEach(function(k){
    a.cds[k] = clamp(int(a.cds[k], 0, 0, 12), 0, 12);
    if(!a.cds[k]) delete a.cds[k];
  });
  a.guard = clamp(int(a.guard, 0, 0, 3), 0, 3);
  a.evade = clamp(int(a.evade, 0, 0, 3), 0, 3);
  a.evadeValue = clamp(num(a.evadeValue, 0), 0, .9);
  if(a.counter && typeof a.counter === 'object'){
    a.counter.turns = clamp(int(a.counter.turns, 0, 0, 3), 0, 3);
    a.counter.scale = clamp(num(a.counter.scale, .6), 0, 3);
    if(!a.counter.turns) a.counter = null;
  } else a.counter = null;
  a.charge = clamp(int(a.charge, 0, 0, 3), 0, 3);
  a.extraTurns = clamp(int(a.extraTurns, 0, 0, 2), 0, 2);
  a.stun = clamp(int(a.stun, 0, 0, 2), 0, 2);
  a.stunWard = clamp(int(a.stunWard, 0, 0, 4), 0, 4);
  a.healedTotal = clamp(int(a.healedTotal, 0, 0, MAX_INT), 0, MAX_INT);
  a.healCap = clamp(int(a.healCap, Math.ceil(a.maxHp * HEAL_CAP_SHARE), 0, Math.ceil(a.maxHp * 2)), 0, Math.ceil(a.maxHp * 2));
  a.pillsUsed = clamp(int(a.pillsUsed, 0, 0, 12), 0, 12);
  a.maxPills = clamp(int(a.maxPills, DEFAULT_MAX_PILLS, 0, 12), 0, 12);
  a.summoned = Array.isArray(a.summoned) ? a.summoned.filter(function(x){ return x && x.hp > 0 && x.turns > 0; }).slice(0, 6) : [];
  a.summoned.forEach(function(x){
    x.hp = clamp(int(x.hp, 1, 0, MAX_INT), 0, MAX_INT);
    x.maxHp = int(x.maxHp, Math.max(1, x.hp), 1, MAX_INT);
    x.atk = clamp(num(x.atk, 1), 0, MAX_INT);
    x.turns = clamp(int(x.turns, 1, 0, 9), 0, 9);
  });
  a.damageDealt = clamp(int(a.damageDealt, 0, 0, MAX_INT), 0, MAX_INT);
  a.damageTaken = clamp(int(a.damageTaken, 0, 0, MAX_INT), 0, MAX_INT);
  if(typeof a.lastSkill !== 'string') a.lastSkill = '';
  if(typeof a.lastAction !== 'string') a.lastAction = '';
  if(!a.schoolUses || typeof a.schoolUses !== 'object') a.schoolUses = {};
  a.limitBreakUsed = !!a.limitBreakUsed;
  a.rewindUsed = !!a.rewindUsed;
  a.snapshotHp = clamp(int(a.snapshotHp, a.hp, 0, a.maxHp), 0, a.maxHp);
  a.revive = a.revive && typeof a.revive === 'object' ? a.revive : null;
  if(a.revive){ a.revive.pct = clamp(num(a.revive.pct, .25), 0, .5); a.revive.used = !!a.revive.used; }
  return a;
}
function normalizeBattle(s, b){
  if(!b || typeof b !== 'object' || Array.isArray(b)) return null;
  bindOwner(b, s);
  b.turn = int(b.turn, 1, 1, 120);
  b.round = int(b.round, 1, 1, 120);
  b.maxTurns = int(b.maxTurns, MAX_TURNS, 8, 60);
  b.sequence = int(b.sequence, 0, 0, MAX_INT);
  b.acts = int(b.acts, 0, 0, 600);
  b.turnActions = int(b.turnActions, 0, 0, 8);
  b.player = normalizeActor(b.player, {});
  b.enemy = normalizeActor(b.enemy, {});
  if(!b.player || !b.enemy) return null;
  if(!Array.isArray(b.log)) b.log = [];
  while(b.log.length > MAX_LOGS) b.log.shift();
  if(!Array.isArray(b.replay)) b.replay = [];
  while(b.replay.length > MAX_REPLAY_ACTIONS) b.replay.shift();
  if(!Array.isArray(b.delayed)) b.delayed = [];
  if(!b.enemy.config || typeof b.enemy.config !== 'object') b.enemy.config = {};
  if(!b.enemy.baseAtk) b.enemy.baseAtk = b.enemy.atk;
  if(!b.enemy.baseSpeed) b.enemy.baseSpeed = b.enemy.speed;
  if(!b.meta || typeof b.meta !== 'object' || Array.isArray(b.meta)) b.meta = {};
  if(!b.reward || typeof b.reward !== 'object') b.reward = null;
  if(!Array.isArray(b.enemy.summoned)) b.enemy.summoned = [];
  if(!Array.isArray(b.player.summoned)) b.player.summoned = [];
  if(!b.loadout) b.loadout = [];
  if(!b.usedExtra) b.usedExtra = false;
  if(!b.triggerUses || typeof b.triggerUses !== 'object' || Array.isArray(b.triggerUses)) b.triggerUses = {};
  if(!b.turnTriggerUses || typeof b.turnTriggerUses !== 'object' || Array.isArray(b.turnTriggerUses)) b.turnTriggerUses = {};
  if(typeof b.nonlethal !== 'boolean') b.nonlethal = !!(b.meta && b.meta.nonlethal);
  if(!b.domain || typeof b.domain !== 'object') b.domain = null;
  if(b.domain) b.domain.turns = clamp(int(b.domain.turns, 0, 0, 6), 0, 6);
  if(!['manual','auto','quick'].includes(b.mode)) b.mode = 'manual';
  if(!['active','won','lost','fled','draw'].includes(b.status)) b.status = b.over ? 'lost' : 'active';
  b.over = b.status !== 'active';
  return b;
}
function trimStatuses(a, priority){
  if(a.statuses.length > MAX_STATUSES){
    a.statuses.sort(function(x, y){ return (x.turns || 0) - (y.turns || 0); });
    a.statuses = a.statuses.slice(a.statuses.length - MAX_STATUSES);
  }
}
function addStatus(target, id, turns, opts){
  if(!target) return null;
  opts = opts || {};
  turns = clamp(int(turns, 1, 1, 9), 0, 9);
  if(turns <= 0) return null;
  var row = Object.assign({ id:String(id || 'status').slice(0, 32), turns:turns }, clone(opts) || {});
  if(row.mod) row.mod = String(row.mod);
  if(row.value !== undefined) row.value = clamp(num(row.value, 0), -MAX_INT, MAX_INT);
  if(row.stacks !== undefined) row.stacks = clamp(int(row.stacks, 1, 1, 15), 1, 15);
  var same = null;
  for(var i = target.statuses.length - 1; i >= 0; i--){
    var old = target.statuses[i];
    if(old.id === row.id && (old.mod || '') === (row.mod || '') && (old.dot || 0) === (row.dot || 0)){
      same = old; break;
    }
  }
  if(same){
    same.turns = Math.max(same.turns, row.turns);
    if(row.stacks !== undefined) same.stacks = clamp(int((same.stacks || 1) + row.stacks, 2, 1, 15), 1, 15);
    if(row.value !== undefined) same.value = clamp(num(row.value, 0) + num(same.value, 0), -MAX_INT, MAX_INT);
  } else {
    target.statuses.push(row);
  }
  trimStatuses(target);
  return row;
}
function statusValue(target, id, field){
  var total = 0;
  for(var i = 0; i < target.statuses.length; i++){
    var s = target.statuses[i];
    if(s.id === id) total += num(s[field], 0);
  }
  return total;
}
function hasStatus(target, id){
  for(var i = 0; i < target.statuses.length; i++) if(target.statuses[i].id === id && target.statuses[i].turns > 0) return true;
  return false;
}
function removeStatus(target, id, count){
  var left = count === undefined ? 999 : Math.max(0, count), removed = 0;
  for(var i = target.statuses.length - 1; i >= 0 && left > 0; i--){
    if(target.statuses[i].id === id){ target.statuses.splice(i, 1); left--; removed++; }
  }
  return removed;
}
function addMark(target, key, amount, max){
  if(!target || !key) return 0;
  key = String(key).slice(0, 24);
  var cap = max === undefined ? 99 : clamp(int(max, 99, 0, 99), 0, 99);
  target.marks[key] = clamp(int(num(target.marks[key], 0) + num(amount, 0), 0, 0, cap), 0, cap);
  return target.marks[key];
}
function consumeMark(target, key, amount){
  if(!target || !key) return 0;
  var cur = int(target.marks[key], 0, 0, 99);
  var take = amount === undefined ? cur : Math.max(0, Math.min(cur, int(amount, cur, 0, 99)));
  target.marks[key] = cur - take;
  return take;
}
function addLog(b, type, text){
  if(!b || !text) return;
  b.log.push({ turn:b.turn || 1, type:type || 'sys', text:String(text).slice(0, 240) });
  while(b.log.length > MAX_LOGS) b.log.shift();
}
function pushReplay(b, row){
  if(!b || !row) return;
  b.replay.push(Object.assign({ turn:b.turn || 1, seq:b.sequence || 0 }, row));
  while(b.replay.length > MAX_REPLAY_ACTIONS) b.replay.shift();
}

function configFrom(enc){
  enc = enc || {};
  var config = {};
  ['phases','charge','weakpoint','summon','reflect','domain','rewind','berserk','rules','signature','mechanics','scout','mechanicText'].forEach(function(k){
    if(enc[k] !== undefined) config[k] = clone(enc[k]);
  });
  config.isBoss = !!(enc.isBoss || enc.bossId || enc.phases || enc.signature || enc.mechanics);
  config.bossId = enc.bossId || enc.id || '';
  if(!config.rules) config.rules = {};
  if(!Array.isArray(config.phases)) config.phases = [];
  if(!Array.isArray(config.mechanics)) config.mechanics = [];
  return config;
}
function makeEnemy(s, opts, enc){
  enc = enc || {};
  var realm = clamp(int(enc.realm, int(s.realm, 0), 0, 8), 0, 8);
  var power = Math.max(0, num(enc.power, 0));
  var maxHp = Math.max(20, int(enc.maxHp || enc.hp, 230 + realm * 96 + Math.min(1800, power * 1.5), 20, MAX_INT));
  var atk = Math.max(1, int(enc.atk, 20 + realm * 7.2 + Math.min(360, power * .055), 1, MAX_INT));
  var def = Math.max(0, int(enc.def, 8 + realm * 2.7 + Math.min(180, power * .018), 0, MAX_INT));
  var speed = Math.max(1, num(enc.speed, 14 + realm * 1.45 + Math.min(25, power * .003)));
  var enemy = {
    key:'enemy', isPlayer:false, id:String(enc.bossId || enc.id || 'foe').slice(0, 64),
    name:String(enc.name || '无名对手').slice(0, 48), title:String(enc.title || '').slice(0, 64),
    realm:realm, bossId:enc.bossId || '', isBoss:!!(enc.isBoss || enc.bossId || enc.phases || enc.mechanics),
    hp:maxHp, maxHp:maxHp, mp:100, maxMp:100, spirit:70, maxSpirit:70, shield:0,
    atk:atk, baseAtk:atk, def:def, speed:speed, baseSpeed:speed, crit:clamp(num(enc.crit, .06 + realm * .006), 0, .55),
    marks:{}, statuses:[], cds:{}, guard:0, evade:0, counter:null, charge:0, extraTurns:0,
    stun:0, stunWard:0, healedTotal:0, healCap:Math.ceil(maxHp * .7), pillsUsed:0, maxPills:0,
    revive:null, summoned:[], damageDealt:0, damageTaken:0, lastSkill:'', schoolUses:{},
    limitBreakUsed:false, rewindUsed:false, snapshotHp:maxHp, phase:1, phaseIndex:0,
    charging:false, chargeMove:null, weak:null, intent:null, config:configFrom(enc)
  };
  return enemy;
}
function encounterFromOpts(s, opts){
  opts = opts || {};
  if(opts.enemy && typeof opts.enemy === 'object'){
    return clone(opts.enemy) || {};
  }
  if(opts.target && typeof opts.target === 'object' && !opts.bossId){
    return clone(opts.target) || {};
  }
  var id = opts.bossId || opts.boss || '';
  if(id){
    var b = bossMap()[id];
    if(b) return clone(b);
  }
  return {
    id:'sparring_dummy', name:opts.name || '试剑木人', title:'练手', realm:int(s.realm, 0),
    hp:opts.hp || 280, atk:opts.atk || 24, def:opts.def || 8, speed:opts.speed || 10,
    isBoss:false, mechanics:[], signature:'基础木人'
  };
}
function scout(s, target){
  s = stateNow(s);
  if(!s) return null;
  ensure(s);
  var enc = null;
  if(typeof target === 'string'){
    if(target.indexOf('battle') === 0 || target.indexOf('v10_') === 0) target = null;
    else enc = bossMap()[target] || null;
  } else if(target && typeof target === 'object'){
    if(target.battle && target.battle.enemy) target = target.battle;
    if(target.enemy && target.player){
      var e = target.enemy;
      enc = Object.assign({}, e.config || {}, {
        id:e.id, bossId:e.bossId, name:e.name, title:e.title, realm:e.realm,
        hp:e.maxHp, atk:e.baseAtk || e.atk, def:e.def, speed:e.baseSpeed || e.speed,
        isBoss:e.isBoss
      });
    } else enc = target;
  }
  if(!enc) enc = { id:'arena_unknown', name:'未知天骄', realm:int(s.realm, 0), mechanics:['arena'], signature:'临场应变' };
  var sc = enc.scout || {};
  var phases = Array.isArray(enc.phases) ? enc.phases.map(function(p, i){
    return { phase:i + 2, atPercent:Math.round(num(p.at, 0) * 100), name:p.name || ('第 ' + (i + 2) + ' 阶段'), atkMult:num(p.atkMult, 1), speedAdd:num(p.speedAdd, 0) };
  }) : [];
  var mechanics = Array.isArray(enc.mechanics) ? enc.mechanics.slice() : [];
  var counters = Array.isArray(sc.counters) ? sc.counters.slice() : [];
  var signature = enc.signature || (mechanics.length ? mechanics.join('·') : '未见征兆');
  return {
    id:enc.id || enc.bossId || '', name:enc.name || '未知对手', title:enc.title || '',
    realm:clamp(int(enc.realm, int(s.realm, 0), 0, 8), 0, 8),
    power:Math.round(num(enc.power, 0)), signature:signature, mechanics:mechanics,
    phaseCount:1 + phases.length, phases:phases,
    weakness:sc.weakness || (mechanics.length ? '观察危险预警，用破招、防御或闪避拆解。' : '没有特殊首领机制，按常规攻守。'),
    warning:sc.warning || (enc.charge && enc.charge.name ? ('对手准备「' + enc.charge.name + '」时会给出预警。') : '留意敌方意图。'),
    counters:counters.length ? counters : ['break','defend','dodge'],
    charge:enc.charge ? { name:enc.charge.name || '蓄力一击', turns:int(enc.charge.turns, 1, 1, 3), mult:num(enc.charge.mult, 2), counter:'break' } : null,
    summon:enc.summon ? { name:enc.summon.name || '召唤物', max:int(enc.summon.max, 2, 1, 4), every:int(enc.summon.every, 3, 1, 9) } : null,
    reflect:enc.reflect ? { pct:num(enc.reflect.pct, .2), every:int(enc.reflect.every, 3, 1, 9) } : null,
    domain:enc.domain ? { name:enc.domain.name || '压制领域', turns:int(enc.domain.turns, 2, 1, 4), every:int(enc.domain.every, 4, 1, 9), healScale:clamp(num(enc.domain.healScale, .7), .2, 1) } : null,
    rewind:enc.rewind ? { once:true, triggerPercent:Math.round(num(enc.rewind.trigger, 0) * 100), restorePercent:Math.round(num(enc.rewind.restore, .4) * 100) } : null,
    berserk:enc.berserk ? { atPercent:Math.round(num(enc.berserk.at, .3) * 100), atk:num(enc.berserk.atk, .4), speed:num(enc.berserk.speed, .2) } : null,
    scoutComplete:true
  };
}
function recon(s, target){ return scout(s, target); }
function bossList(){
  return bossData().map(function(b){ return scout({ realm:0 }, b); });
}

function activeBattle(s, ref){
  s = stateNow(s);
  var c = ensure(s);
  if(!c) return null;
  var b = ref;
  if(typeof b === 'string'){
    if(c.battle && c.battle.id === b) b = c.battle;
    else return null;
  }
  if(b && b.battle && b.battle.id) b = b.battle;
  if(b && typeof b === 'object' && b.player && b.enemy) return normalizeBattle(s, b);
  if(c.battle) return normalizeBattle(s, c.battle);
  return null;
}
function makeLoadout(s, opts){
  var c = ensure(s);
  opts = opts || {};
  var raw = opts.skills || opts.loadout;
  if(typeof raw === 'string') raw = [raw];
  var out = [];
  if(Array.isArray(raw)){
    raw.forEach(function(id){
      var sk = findSkill(id) || c.customSkills[id];
      if(sk && out.indexOf(sk.id) < 0) out.push(sk.id);
    });
  }
  if(Array.isArray(opts.schools) || typeof opts.school === 'string'){
    var schools = Array.isArray(opts.schools) ? opts.schools : [opts.school];
    schools.forEach(function(school){
      skillList().forEach(function(sk){
        if(sk.school === school && sk.tier <= 2 && out.length < 12 && out.indexOf(sk.id) < 0) out.push(sk.id);
      });
      if(out.length < 12 && c.schools[school]){
        skillList().forEach(function(sk){
          if(sk.school === school && sk.ultimate && out.indexOf(sk.id) < 0 && out.length < 12) out.push(sk.id);
        });
      }
    });
  }
  if(!out.length) out = c.loadout.slice(0, 12);
  return out;
}
function applyOpen09Prep(s, battle, prep){
  prep = prep || {};
  var p = battle.player, e = battle.enemy, notes = [];
  if(!p || !e) return notes;
  if(prep.scouted){
    p.crit = clamp(p.crit + .08, 0, .85);
    p.spirit = Math.min(p.maxSpirit, p.spirit + 8);
    notes.push('侦察情报：暴击 +8%、神识 +8');
  }
  var terrain = String(prep.terrain || '');
  if(terrain === 'formation'){
    var sh = Math.round(p.maxHp * .15);
    p.shield = Math.min(Math.ceil(p.maxHp * 1.5), p.shield + sh);
    e.baseSpeed = Math.max(1, Math.round(e.baseSpeed * .86)); e.speed = e.baseSpeed;
    notes.push('阵势地利：开局护盾 +' + sh + '，敌方速度 -14%');
  } else if(terrain === 'forest'){
    p.evade = Math.max(p.evade, 1); p.evadeValue = Math.max(p.evadeValue, .24);
    e.baseAtk = Math.max(1, Math.round(e.baseAtk * .9)); e.atk = e.baseAtk;
    notes.push('林间地利：开局闪避 24%，敌方攻击 -10%');
  } else if(terrain === 'narrow'){
    e.baseAtk = Math.max(1, Math.round(e.baseAtk * .84)); e.atk = e.baseAtk;
    p.baseDef = Math.round(p.baseDef * 1.12); p.def = p.baseDef;
    notes.push('狭道地利：敌方攻击 -16%，自身防御 +12%');
  } else if(terrain === 'water'){
    e.baseSpeed = Math.max(1, Math.round(e.baseSpeed * .84)); e.speed = e.baseSpeed;
    p.mp = p.maxMp;
    notes.push('水泽地利：敌方速度 -16%，灵力回满');
  } else if(terrain === 'city'){
    p.baseDef = Math.round(p.baseDef * 1.1); p.def = p.baseDef;
    e.baseDef = Math.max(0, Math.round(e.baseDef * .9)); e.def = e.baseDef;
    notes.push('城坊地利：自身防御 +10%，敌方防御 -10%');
  }
  if(prep.ally){
    var summon = addSummon(battle, p, { name:String(prep.allyName || '同行护法').slice(0, 20), hp:.18, atk:.5, turns:4 });
    if(summon) notes.push('同伴助战：' + summon.name + '入场协战 4 回合');
  }
  var hasHealPrep = !!((prep.items && prep.items.healPill) || prep.item === 'healPill');
  var hasFuzhiPrep = !!((prep.items && prep.items.fuzhi) || prep.item === 'fuzhi');
  if(hasHealPrep){
    p.maxPills = clamp(p.maxPills + 1, 0, 12);
    notes.push('备药：本场可服丹次数 +1');
  }
  if(hasFuzhiPrep){
    var sh2 = Math.round(p.maxHp * .1);
    p.shield = Math.min(Math.ceil(p.maxHp * 1.5), p.shield + sh2);
    notes.push('符箓：开局护盾 +' + sh2);
  }
  if(prep.nonlethal){ battle.nonlethal = true; notes.push('留手约定：本场以制服为止'); }
  if(notes.length){ addLog(battle, 'good', '战前准备生效：' + notes.join('；') + '。'); battle.prepNotes = notes; }
  return notes;
}
function start(s, opts){
  s = stateNow(s);
  opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  if(!skillList().length || !schoolList().length){
    return { ok:false, msg:'V10 技能数据尚未载入，请先加载 v10_skills_data.js' };
  }
  var old = c.battle && normalizeBattle(s, c.battle);
  if(old && old.status === 'active' && !opts.replace){
    return { ok:false, msg:'已有一场进行中的战斗，可继续、存档或传 replace:true 重开', battle:old, id:old.id };
  }
  var mode = ['manual','auto','quick'].indexOf(opts.mode) >= 0 ? opts.mode : 'manual';
  var enc = encounterFromOpts(s, opts);
  var enemy = makeEnemy(s, opts, enc);
  var difficulty = root.V10Core && typeof root.V10Core.difficultyParams === 'function' ? root.V10Core.difficultyParams(s) : null;
  var enemyScale = difficulty ? clamp(num(difficulty.enemy, 1), 0.5, 1.5) : 1;
  if(enemyScale !== 1){
    enemy.maxHp = Math.max(1, Math.round(enemy.maxHp * enemyScale));
    enemy.hp = Math.min(enemy.maxHp, Math.max(1, Math.round(enemy.hp * enemyScale)));
    enemy.baseAtk = Math.max(1, Math.round(enemy.baseAtk * enemyScale));
    enemy.atk = enemy.baseAtk;
    enemy.baseDef = Math.max(0, Math.round(enemy.baseDef * enemyScale));
    enemy.def = enemy.baseDef;
    enemy.baseSpeed = Math.max(1, Math.round(enemy.baseSpeed * enemyScale));
    enemy.speed = enemy.baseSpeed;
    if(enemy.power) enemy.power = Math.max(1, Math.round(enemy.power * enemyScale));
  }
  var player = makeActorStats(s);
  player.key = 'player'; player.isPlayer = true; player.id = 'player';
  player.name = String(s.name || '你').slice(0, 32);
  player.baseAtk = player.atk; player.baseDef = player.def; player.baseSpeed = player.speed;
  player.crit = clamp(player.crit, 0, .65);
  c.seq += 1;
  var battle = {
    id:String(opts.id || ('v10_' + hash(seedOf(s) + '|' + c.seq + '|' + nowMonth(s)).toString(36) + '_' + c.seq)).slice(0, 80),
    version:VERSION, mode:mode, seed:seedOf(s), turn:1, round:1, maxTurns:int(opts.maxTurns, c.settings.maxTurns, 8, 60),
    sequence:0, acts:0, turnActions:0, status:'active', over:false, player:player, enemy:enemy,
    loadout:makeLoadout(s, opts), forcedSkills:Array.isArray(opts.skills) ? opts.skills.filter(function(id){ return !!(findSkill(id) || c.customSkills[id]); }) : [],
    allowAllSkills:!!opts.allSkills, log:[], replay:[], delayed:[], domain:null,
    reward:opts.reward ? clone(opts.reward) : null, meta:opts.meta ? clone(opts.meta) : {},
    result:null, usedExtra:false, actionCharge:1, savedAt:0, startedAt:nowMonth(s),
    preview:null, flags:{}
  };
  if(enemy.config.rules && enemy.config.rules.dodge) enemy.evadeValue = clamp(num(enemy.config.rules.dodge, 0), 0, .45);
  bindOwner(battle, s);
  var o9prep = opts.open09Prep || null;
  if(!o9prep && s.open09Paths && s.open09Paths.prep && typeof s.open09Paths.prep === 'object'){
    o9prep = clone(s.open09Paths.prep);
    try { s.open09Paths.prep = null; } catch(_){ /* 忽略非关键兼容异常 */ }
  }
  if(o9prep && typeof o9prep === 'object') applyOpen09Prep(s, battle, o9prep);
  try { if(s.open09Paths && s.open09Paths.prep) s.open09Paths.prep = null; } catch(_){ /* 忽略非关键兼容异常 */ }
  if(opts.nonlethal || (opts.meta && opts.meta.nonlethal)) battle.nonlethal = true;
  battle.preview = planIntent(battle);
  addLog(battle, 'sys', (enemy.isBoss ? '首领战' : '战斗') + '开始：' + player.name + ' 对阵 ' + enemy.name + '。');
  if(enemy.config.signature) addLog(battle, 'warn', '侦察情报：' + enemy.config.signature + '。' + (enemy.config.scout && enemy.config.scout.weakness ? enemy.config.scout.weakness : ''));
  c.battle = battle;
  return { ok:true, battle:battle, id:battle.id, mode:mode, status:battle.status };
}
function createBattle(s, opts){ return start(s, opts); }

function statOf(b, actor, key){
  var baseKey = { atk:'baseAtk', def:'baseDef', speed:'baseSpeed' }[key] || key;
  var base = num(actor[baseKey], num(actor[key], 1));
  var mult = 1;
  var modKey = { atk:'atkPct', def:'defPct', speed:'speedPct' }[key];
  for(var i = 0; i < actor.statuses.length; i++){
    var s = actor.statuses[i];
    if(s.mod === modKey) mult += num(s.value, 0);
  }
  if(actor === b.player){
    if(key === 'def') mult += Math.min(.4, num(actor.marks.temper, 0) * .04);
    if(key === 'speed') mult += Math.min(.18, num(actor.marks.timeSand, 0) * .02);
    if(b.domain && b.domain.playerSpeed) mult += num(b.domain.playerSpeed, 0);
  } else {
    if(key === 'speed') mult -= Math.min(.3, num(actor.marks.conduct, 0) * .02);
  }
  if(actor.weak && actor.weak.turns > 0 && key === 'def') mult -= .2;
  return clamp(base * clamp(mult, .2, 6), key === 'def' ? 0 : 1, MAX_INT);
}
function damageTakenMult(b, actor){
  var mult = 1;
  for(var i = 0; i < actor.statuses.length; i++) if(actor.statuses[i].mod === 'damageTakenPct') mult += num(actor.statuses[i].value, 0);
  if(actor === b.enemy && actor.weak && actor.weak.turns > 0) mult *= num(actor.weak.dmgMult, 1.35);
  if(actor === b.player){
    mult -= Math.min(.2, num(actor.marks.temper, 0) * .02);
    var demon = num(actor.marks.demonize, 0);
    mult += Math.min(.2, demon * .02);
  }
  return clamp(mult, .25, 4);
}
function damageDoneMult(b, actor, school){
  var mult = 1;
  for(var i = 0; i < actor.statuses.length; i++) if(actor.statuses[i].mod === 'damageDonePct') mult += num(actor.statuses[i].value, 0);
  if(actor === b.player){
    if(school === 'sword') mult += Math.min(.4, num(actor.marks.swordIntent, 0) * .05);
    if(school === 'demon') mult += Math.min(.6, num(actor.marks.demonize, 0) * .06);
    if(school === 'ghost') mult += Math.min(.5, num(actor.marks.soulFire, 0) * .06);
    if(school === 'thunder') mult += Math.min(.45, num(actor.marks.thunderCharge, 0) * .05);
    if(school === 'time') mult += Math.min(.35, num(actor.marks.timeSand, 0) * .04);
    var low = 1 - actor.hp / Math.max(1, actor.maxHp);
    if(school === 'body') mult += low * .16;
  }
  return clamp(mult, .25, 4);
}
function actorCrit(b, source, target, school){
  var crit = num(source.crit, .05);
  for(var i = 0; i < source.statuses.length; i++) if(source.statuses[i].mod === 'critPct') crit += num(source.statuses[i].value, 0);
  if(source === b.player && school === 'sword') crit += num(source.marks.swordIntent, 0) * .015;
  if(hasStatus(source, 'sureCrit')) return { hit:true, forced:true };
  var roll = unit(b.seed, b.id + '|crit|' + b.sequence + '|' + source.key + '|' + target.key + '|' + b.turn);
  return { hit:roll < clamp(crit, 0, .8), forced:false };
}
function roll(b, tag){
  return unit(b.seed, b.id + '|' + tag + '|' + b.sequence + '|' + b.turn);
}
function healActor(b, actor, amount, capShare, label){
  if(!actor || amount <= 0) return 0;
  var domainScale = 1;
  if(actor === b.enemy && actor.config && actor.config.rules && actor.config.rules.healScale) domainScale *= clamp(num(actor.config.rules.healScale, 1), .2, 1);
  if(actor === b.player && b.domain && num(b.domain.healScale, 1) < 1) domainScale = num(b.domain.healScale, 1);
  for(var i = 0; i < actor.statuses.length; i++){
    if(actor.statuses[i].healScale !== undefined) domainScale *= clamp(num(actor.statuses[i].healScale, 1), 0, 1);
  }
  amount = Math.round(amount * clamp(domainScale, .1, 1));
  var room = Math.max(0, actor.maxHp - actor.hp);
  var capRoom = Math.max(0, actor.healCap - actor.healedTotal);
  if(capShare !== undefined && capShare !== null) capRoom = Math.min(capRoom, Math.max(0, Math.round(actor.maxHp * capShare) - actor.healedTotal));
  var actual = Math.max(0, Math.min(amount, room, capRoom));
  if(actual <= 0) return 0;
  actor.hp = clamp(actor.hp + actual, 0, actor.maxHp);
  actor.healedTotal = clamp(actor.healedTotal + actual, 0, actor.healCap);
  if(label) addLog(b, 'heal', label + '，' + (actor === b.player ? '你' : actor.name) + '回复 ' + actual + ' 气血。');
  return actual;
}
function exposeWeak(b, turns, mult){
  var e = b.enemy, wp = e.config.weakpoint || {};
  e.weak = { turns:clamp(int(turns || wp.turns, 2, 1, 4), 1, 4), dmgMult:num(mult || wp.dmgMult, 1.35) };
  addLog(b, 'good', e.name + '露出弱点：' + e.weak.turns + ' 回合内承伤提高。');
}
function maybeRewind(b){
  var e = b.enemy, cfg = e.config.rewind;
  if(!cfg || e.rewindUsed) return false;
  var trigger = num(cfg.trigger, 0);
  var pct = e.hp / Math.max(1, e.maxHp);
  var should = e.hp <= 0 || (trigger > 0 && pct <= trigger && pct > 0);
  if(!should) return false;
  e.rewindUsed = true;
  e.hp = clamp(Math.round(e.maxHp * clamp(num(cfg.restore, .4), .15, .8)), 1, e.maxHp);
  e.shield = Math.max(e.shield, Math.round(e.maxHp * .12));
  e.charging = false; e.chargeMove = null;
  e.statuses = e.statuses.filter(function(s){ return num(s.value, 0) >= 0 && !s.dot; });
  addLog(b, 'warn', e.name + '发动「时间回溯」：伤势被拨回 ' + Math.round(e.hp / e.maxHp * 100) + '%，本场仅一次！');
  pushReplay(b, { action:'bossRewind', text:e.name + '发动时间回溯' });
  return true;
}
function applyBossThresholds(b){
  var e = b.enemy, cfg = e.config || {};
  if(maybeRewind(b)) return;
  if(e.hp <= 0) return;
  var phases = Array.isArray(cfg.phases) ? cfg.phases : [];
  while(e.phaseIndex < phases.length && e.hp / Math.max(1, e.maxHp) <= num(phases[e.phaseIndex].at, 0)){
    var phase = phases[e.phaseIndex];
    e.phaseIndex++;
    e.phase = e.phaseIndex + 1;
    e.atk = clamp(Math.round(num(e.baseAtk, e.atk) * num(phase.atkMult, 1)), 1, MAX_INT);
    e.speed = clamp(num(e.baseSpeed, e.speed) + num(phase.speedAdd, 0), 1, 9999);
    e.shield = Math.min(Math.ceil(e.maxHp * 1.5), e.shield + Math.round(e.maxHp * num(phase.shieldPct, .04)));
    e.statuses = e.statuses.filter(function(st){ return num(st.value, 0) >= 0 && !st.dot; });
    addLog(b, 'warn', e.name + '进入第 ' + e.phase + ' 阶段「' + (phase.name || '变身') + '」：攻击提升，并震散负面状态！');
    pushReplay(b, { action:'bossPhase', phase:e.phase, text:phase.name || '变身' });
    if(cfg.weakpoint) exposeWeak(b, cfg.weakpoint.turns, cfg.weakpoint.dmgMult);
    if(cfg.rules && cfg.rules.fateShift){
      e.shield = Math.min(Math.ceil(e.maxHp * 1.5), e.shield + Math.round(e.maxHp * .06));
      var cdKeys = Object.keys(b.player.cds).filter(function(k){ return num(b.player.cds[k], 0) > 0; });
      if(cdKeys.length) b.player.cds[cdKeys[0]] = num(b.player.cds[cdKeys[0]], 0) + 1;
      addLog(b, 'danger', e.name + '拨动命线：获得护盾，并拖慢你的一个冷却。');
      pushReplay(b, { action:'fateShift', enemy:e.name, phase:e.phase });
    }
  }
  var z = cfg.berserk;
  if(z && !e.berserkUsed && e.hp / Math.max(1, e.maxHp) <= num(z.at, .3)){
    e.berserkUsed = true;
    e.atk = clamp(Math.round(e.atk * (1 + num(z.atk, .4))), 1, MAX_INT);
    e.speed = clamp(e.speed * (1 + num(z.speed, .2)), 1, 9999);
    addLog(b, 'danger', e.name + '狂暴！攻击与速度大幅提升，必须在失控前结束战斗。');
    pushReplay(b, { action:'bossBerserk', text:e.name + '进入狂暴' });
  }
}
function revivePlayer(b){
  var p = b.player;
  if(p.revive && !p.revive.used && p.hp <= 0){
    p.revive.used = true;
    p.hp = clamp(Math.round(p.maxHp * num(p.revive.pct, .28)), 1, p.maxHp);
    p.statuses = p.statuses.filter(function(s){ return num(s.value, 0) >= 0 && !s.dot; });
    addLog(b, 'good', '还魂生效：你从必死之局被拉回 ' + p.hp + ' 气血！');
    pushReplay(b, { action:'revive', text:'借尸还魂触发' });
    return true;
  }
  if(p.hp <= 0){
    try {
      var owner = ownerOf(b);
      if(owner && root.V10Craft && typeof root.V10Craft.onLethal === 'function'){
        var guard = root.V10Craft.onLethal(owner);
        if(guard && guard.saved){
          p.hp = 1;
          p.statuses = p.statuses.filter(function(st){ return num(st.value, 0) >= 0 && !st.dot; });
          addLog(b, 'good', (guard.msg || '护身法宝替你挡下致命一击') + '，气血保留 1 点。');
          pushReplay(b, { action:'lethalGuard', name:guard.name || '护身法宝' });
          return true;
        }
      }
    } catch(_){ /* 忽略非关键兼容异常 */ }
  }
  return false;
}
function applyRawLoss(b, target, amount, opts){
  opts = opts || {};
  if(!target || target.hp <= 0 || amount <= 0) return 0;
  amount = Math.max(0, Math.min(MAX_INT, Math.round(amount)));
  var absorbed = 0;
  if(!opts.trueDamage && target.shield > 0){
    absorbed = Math.min(target.shield, amount);
    target.shield -= absorbed;
    amount -= absorbed;
  }
  if(amount > 0){
    target.hp = Math.max(0, target.hp - amount);
    target.damageTaken = clamp(target.damageTaken + amount, 0, MAX_INT);
  }
  if(target === b.enemy) applyBossThresholds(b);
  else if(target === b.player && target.hp <= 0) revivePlayer(b);
  return absorbed + amount;
}
function calcDamage(b, source, target, op, ctx){
  ctx = ctx || {};
  var skill = ctx.skill || null;
  var school = skill ? skill.school : (op.school || '');
  var scaleKey = op.scale || 'atk';
  var atk = statOf(b, source, 'atk');
  var def = statOf(b, source, 'def');
  var spd = statOf(b, source, 'speed');
  var base = 0;
  if(scaleKey === 'def') base = def * 1.65;
  else if(scaleKey === 'spirit') base = num(source.spirit, 0) * 1.85 + num(source.atk, 0) * .2;
  else if(scaleKey === 'defAtk') base = atk * .55 + def * .95;
  else if(scaleKey === 'speed') base = spd * 3.1;
  else if(scaleKey === 'maxHp') base = source.maxHp * .16;
  else base = atk;
  var power = num(op.p, 1);
  var lvl = skill && skill.custom !== undefined ? 1 : 1;
  if(skill && ctx.level) lvl = ctx.level;
  power *= 1 + Math.max(0, lvl - 1) * .08;
  if(op.hits && op.hits > 1) power = power;
  if(source === b.player){
    if(op.markBonus){
      power += Math.min(num(op.markBonus.max, .3), num(source.marks[op.markBonus.key], 0) * num(op.markBonus.per, 0));
    }
    if(op.bonusMark){
      power += Math.min(num(op.bonusMark.max, .4), num(source.marks[op.bonusMark.key], 0) * num(op.bonusMark.per, 0));
    }
    if(op.consumeMark && !ctx.sourceMarkPaid){
      var cm = op.consumeMark;
      var cap = cm.pure ? 99 : 6;
      var spend = Math.min(cap, num(source.marks[cm.key], 0));
      power += spend * num(cm.per, 0);
      if(cm.key) consumeMark(source, cm.key, spend);
      ctx.sourceMarkPaid = true;
    }
  }
  if(op.bonusEnemyMark){
    power += Math.min(num(op.bonusEnemyMark.max, .5), num(target.marks[op.bonusEnemyMark.key], 0) * num(op.bonusEnemyMark.per, 0));
  }
  if(op.consumeEnemyMark && !ctx.enemyMarkPaid){
    var cem = op.consumeEnemyMark;
    var spendE = Math.min(cem.pure ? 99 : 6, num(target.marks[cem.key], 0));
    power += spendE * num(cem.per, 0);
    consumeMark(target, cem.key, spendE);
    ctx.enemyMarkPaid = true;
  }
  if(op.missing){
    var missing = 1 - source.hp / Math.max(1, source.maxHp);
    power *= 1 + missing * num(op.missing, 0);
  }
  if(op.execute && target.hp / Math.max(1, target.maxHp) <= num(op.executeAt, .3)) power *= 1 + num(op.execute, 0);
  if(op.vsStatus && hasStatus(target, op.vsStatus.id)) power *= num(op.vsStatus.mult, 1);
  if(op.shieldBonus && target.shield > 0) power *= 1 + num(op.shieldBonus, 0);
  if(source === b.player && b.actionCharge > 1 && op.p > 0 && (skill || ctx.basic !== false)){
    power *= b.actionCharge;
  }
  if(skill && skill.experiment && typeof skill.experiment === 'object'){
    var ex = skill.experiment, mult = 1;
    var circ = String(ex.circulation || skill.circulation || 'steady');
    var trig = String(ex.trigger || skill.trigger || 'active');
    if(circ === 'steady') mult *= .94;
    else if(circ === 'reverse') mult *= 1.18;
    else if(circ === 'cycling') mult *= 1.04;
    else if(circ === 'resonant') mult *= (source && source.schoolUses && Object.keys(source.schoolUses).length >= 2 ? 1.16 : 1.04);
    else if(circ === 'explosive') mult *= 1.32;
    if(trig === 'enemyCharging') mult *= 1.2;
    else if(trig === 'enemyWeak') mult *= 1.22;
    else if(trig === 'lowHp') mult *= 1.16;
    else if(trig === 'afterGuard') mult *= 1.18;
    else if(trig === 'enemyMarked') mult *= 1.16;
    else mult *= 1.04;
    if(ex.stabilized) mult *= 1.05;
    mult *= 1 + Math.min(.15, int(ex.improvements, 0, 0, 3) * .05);
    power *= mult;
  }
  var raw = base * power * damageDoneMult(b, source, school);
  var combineIgnore = Math.max(num(op.pierce, 0), num(op.ignoreDef, 0));
  var armor = statOf(b, target, 'def') * .44 * (1 - clamp(combineIgnore, 0, 1));
  if(skill && skill.school === 'talisman' && source === b.player){
    raw *= 1 + Math.min(.5, num(target.marks.seal, 0) * .06);
  }
  if(skill && skill.school === 'thunder' && target === b.enemy){
    raw *= 1 + Math.min(.35, num(source.marks.thunderCharge, 0) * .05);
  }
  if(target === b.enemy && target.config && target.config.rules){
    var er = target.config.rules;
    if(er.schoolEdge && school && er.schoolEdge === school) raw *= .85;
    if(er.schoolMirror && school) raw *= .82;
    if(er.thunderAbsorb && school === 'thunder') raw *= .65;
  }
  if(source === b.enemy && source.config && source.config.rules) raw *= clamp(num(source.config.rules.damageScale, 1), .5, 1.5);
  if(source.config && source.config.rules && source.config.rules.trueDamage) raw *= 1 + num(source.config.rules.trueDamage, 0);
  if(b.domain && target === b.player) raw *= 1 + Math.min(.3, Math.max(0, 1 - num(b.domain.healScale, 1)));
  var dmg = Math.max(1, raw - armor);
  dmg *= damageTakenMult(b, target);
  if(target.guard > 0) dmg *= .55;
  if(target.evade > 0 && target === b.player && b.domain && (b.domain.dodge === true || b.domain.blockDodge)) dmg *= .65;
  var crit = actorCrit(b, source, target, school);
  if(crit.hit){
    dmg *= 1.55;
    if(source === b.player) removeStatus(source, 'sureCrit', 1);
  }
  if(!Number.isFinite(dmg)) dmg = 1;
  return { amount:clamp(Math.round(dmg), 1, MAX_INT), crit:crit.hit, raw:raw, armor:armor };
}
function reflectToSource(b, source, target, damage, ctx){
  if(!source || !target || source === target || damage <= 0 || (ctx && ctx.noReflect)) return 0;
  var ratio = 0, label = '';
  for(var i = 0; i < target.statuses.length; i++){
    var st = target.statuses[i];
    if(st.id === 'reflect'){ ratio += num(st.value, 0); label = '反震'; }
    else if(st.id === 'arrayThorns' || st.id === 'talismanReflect' || st.id === 'thunderWard' || st.id === 'sporeShield'){
      ratio += num(st.value, 0); label = st.id === 'sporeShield' ? '毒盾反噬' : '反震';
    }
  }
  if(target === b.enemy){
    var cfg = target.config || {};
    if(cfg.reflect && hasStatus(target, 'bossReflect')){ ratio += num(cfg.reflect.pct, 0); label = '首领反震'; }
    if(cfg.rules && cfg.rules.reflectElement && ctx && ctx.school === cfg.rules.reflectElement) ratio += .18;
    if(cfg.rules && cfg.rules.reflectMelee && ctx && ctx.basic) ratio += num(cfg.rules.reflectMelee, 0);
  }
  if(target === b.player && hasStatus(target, 'karmaShift') && source === b.enemy){
    ratio += statusValue(target, 'karmaShift', 'value');
    label = '因果转嫁';
  }
  if(ratio <= 0) return 0;
  var back = clamp(Math.round(damage * clamp(ratio, 0, 1.5)), 1, MAX_INT);
  applyRawLoss(b, source, back, { noReflect:true, afterReflect:true });
  addLog(b, target === b.player ? 'good' : 'warn', (target === b.player ? '你的' : target.name + '的') + (label || '反伤') + '令' + (source === b.player ? '你' : source.name) + '承受 ' + back + ' 点伤害。');
  return back;
}
function dealDamage(b, source, target, op, ctx){
  if(!source || !target || target.hp <= 0) return { damage:0, hpDamage:0, absorbed:0 };
  ctx = ctx || {};
  var evaded = false;
  if(target.evade > 0){
    var canEvade = true;
    if(target === b.player && b.domain && (b.domain.dodge === true || b.domain.blockDodge)) canEvade = false;
    var chance = clamp(num(target.evadeValue, .35), 0, .8);
    if(canEvade && roll(b, 'evade|' + target.key + '|' + source.key + '|' + (ctx.skill ? ctx.skill.id : 'hit')) < chance){
      target.evade = 0; target.evadeValue = 0;
      evaded = true;
    }
  }
  if(evaded){
    addLog(b, target === b.player ? 'good' : 'warn', (target === b.player ? '你' : target.name) + '闪开了这一击！');
    return { damage:0, hpDamage:0, absorbed:0, evaded:true };
  }
  var calc = calcDamage(b, source, target, op, ctx);
  var before = target.hp;
  var absorbed = 0;
  if(target.shield > 0){
    absorbed = Math.min(target.shield, calc.amount);
    target.shield -= absorbed;
  }
  var hpDamage = Math.min(target.hp, Math.max(0, calc.amount - absorbed));
  if(op.breakPower && target.shield > 0) target.shield = Math.max(0, target.shield - Math.round(calc.amount * (num(op.breakPower, 1) - 1)));
  target.hp = Math.max(0, target.hp - hpDamage);
  target.damageTaken = clamp(target.damageTaken + hpDamage, 0, MAX_INT);
  if(source === b.player) source.damageDealt = clamp(source.damageDealt + calc.amount, 0, MAX_INT);
  if(target === b.enemy) applyBossThresholds(b); else if(target === b.player && target.hp <= 0) revivePlayer(b);
  if(!ctx.quiet){
    addLog(b, source === b.player ? 'me' : 'foe',
      (source === b.player ? '你' : source.name) + '对' + (target === b.player ? '你' : target.name) + '造成 ' + calc.amount + ' 伤害' +
      (calc.crit ? '（暴击）' : '') + (absorbed ? '，护盾吸收 ' + absorbed : '') + '。');
  }
  if(target === b.enemy && target.config && target.config.rules && calc.amount > 0){
    var tr = target.config.rules;
    if(tr.thunderAbsorb && (ctx.school === 'thunder' || (ctx.skill && ctx.skill.school === 'thunder'))){
      var absorbShield = Math.round(target.maxHp * .03);
      target.shield = Math.min(Math.ceil(target.maxHp * 1.5), target.shield + absorbShield);
      addLog(b, 'warn', target.name + '引雷入体，化去部分雷伤并获得 ' + absorbShield + ' 护盾。');
    }
    if(tr.counterPct && source === b.player && !ctx.noCounter && hpDamage > 0){
      var counterDmg = Math.max(1, Math.round(hpDamage * clamp(num(tr.counterPct, 0), 0, .6)));
      applyRawLoss(b, source, counterDmg, { trueDamage:true, noReflect:true, noCounter:true });
      addLog(b, 'warn', target.name + '借势反击，令你承受 ' + counterDmg + ' 点伤害。');
    }
  }
  if(calc.amount > 0) reflectToSource(b, source, target, calc.amount, { noReflect:!!ctx.noReflect, basic:!!ctx.basic, school:ctx.school || (ctx.skill && ctx.skill.school) });
  return { damage:calc.amount, hpDamage:hpDamage, absorbed:absorbed, crit:calc.crit, before:before };
}

var SCHOOL_MARK = {
  sword:'swordIntent', body:'temper', demon:'demonize', alchemy:'pillAura', talisman:'seal',
  formation:'formation', beast:'beastBond', ghost:'soulFire', thunder:'thunderCharge',
  poison:'poison', time:'timeSand', karma:'karmaDebt'
};
function statusTurnsFor(b, target, op){
  var turns = int(op.turns, 1, 1, 9);
  if(target.config && target.config.isBoss && (op.mod || op.dot) && turns > 2) turns = 2;
  return turns;
}
function applyStatusOp(b, source, target, op, ctx){
  var who = op.who === 'self' ? source : target;
  if(!who) return;
  var targets = [who];
  if(op.aoe && who === target){
    targets = targets.concat((target.summoned || []).filter(function(x){ return x.hp > 0; }));
  }
  targets.forEach(function(actor){
    if(!actor) return;
    var opts = clone(op) || {};
    delete opts.t; delete opts.who; delete opts.id; delete opts.aoe;
    var turns = statusTurnsFor(b, actor, op);
    if(op.id === 'poison'){
      var stacks = clamp(int(op.stacks || op.turns, 1, 1, 8), 1, 8);
      opts.stacks = stacks;
      turns = 3;
      addMark(actor, 'poison', stacks, 15);
    } else {
      if(op.stacks !== undefined) opts.stacks = clamp(int(op.stacks, 1, 1, 8), 1, 8);
      if(op.dot !== undefined) opts.dot = num(op.dot, 0);
      if(op.dot < 0) opts.source = 'maxHp';
    }
    if(op.mod) opts.mod = op.mod;
    if(op.value !== undefined) opts.value = num(op.value, 0);
    addStatus(actor, op.id, turns, opts);
  });
  if(op.id === 'poison') addLog(b, source === b.player ? 'me' : 'foe', (who === b.player ? '你' : who.name) + '中了蚀毒，毒层会持续掉血并可被引爆。');
  else if(op.mod && num(op.value, 0) < 0) addLog(b, source === b.player ? 'me' : 'foe', (who === b.player ? '你' : who.name) + '受到压制：' + op.id + '。');
}
function tryStun(b, target, turns){
  if(!target) return false;
  if(target.stunWard > 0){
    addLog(b, 'sys', (target === b.player ? '你' : target.name) + '尚在定身抗性中，控制未能生效。');
    return false;
  }
  target.stun = Math.max(target.stun, clamp(int(turns, 1, 1, 1), 1, 1));
  target.stunWard = 3;
  addLog(b, 'good', (target === b.player ? '你' : target.name) + '被定身，下回合无法行动。');
  return true;
}
function cleanseNegative(b, actor, count, ctx){
  var left = clamp(int(count, 1, 1, 8), 1, 8), removed = 0;
  for(var i = actor.statuses.length - 1; i >= 0 && left > 0; i--){
    var s = actor.statuses[i];
    var negative = num(s.dot, 0) > 0 || num(s.value, 0) < 0 || s.id === 'healBlock' || s.id === 'fear' || s.id === 'timeSlow';
    if(negative){
      actor.statuses.splice(i, 1); left--; removed++;
    }
  }
  if(ctx) ctx.cleansed = (ctx.cleansed || 0) + removed;
  if(removed) addLog(b, 'good', (actor === b.player ? '你' : actor.name) + '清除了 ' + removed + ' 个异常状态。');
  return removed;
}
function addSummon(b, source, op){
  if(!source || source.summoned.length >= 5) return null;
  var boost = source === b.enemy && source.config && source.config.rules ? clamp(num(source.config.rules.summonBoost, 0), 0, .5) : 0;
  var hp = Math.max(1, Math.round(source.maxHp * clamp(num(op.hp, .2), .05, .6) * (1 + boost)));
  var atk = Math.max(1, num(statOf(b, source, 'atk'), 1) * clamp(num(op.atk, .2), .05, .8) * (1 + boost));
  var row = {
    id:'summon_' + (b.sequence || 0) + '_' + source.summoned.length,
    name:String(op.name || '灵体').slice(0, 24), hp:hp, maxHp:hp, atk:atk, baseAtk:atk, def:0, baseDef:0,
    speed:1, baseSpeed:1, crit:0, shield:0, guard:0, evade:0, evadeValue:0, marks:{}, statuses:[],
    mp:0, maxMp:0, spirit:0, maxSpirit:0, healedTotal:0, healCap:0, damageDealt:0, damageTaken:0,
    phaseIndex:0, config:{}, isPlayer:false, key:'summon',
    turns:clamp(int(op.turns, 2, 1, 6), 1, 6), source:source.key
  };
  source.summoned.push(row);
  addLog(b, source === b.player ? 'good' : 'warn', (source === b.player ? '你召出了' : source.name + '召出了') + row.name + '，它会协战 ' + row.turns + ' 回合。');
  pushReplay(b, { action:'summon', side:source.key, name:row.name });
  return row;
}
function detonateMarks(b, source, target, op, ctx){
  var key = op.key || 'seal';
  var available = int(target.marks[key], 0, 0, 99);
  if(available <= 0){
    addLog(b, 'sys', (target === b.player ? '你' : target.name) + '身上没有可引爆的' + key + '。');
    return 0;
  }
  var take = op.clear || op.ratio === undefined ? available : Math.max(0, Math.floor(available * clamp(num(op.ratio, 1), 0, 1)));
  if(take <= 0) take = 1;
  take = Math.min(available, take);
  var power = take * num(op.per, .07);
  if(key === 'poison') target.statuses = target.statuses.filter(function(s){ return s.id !== 'poison'; });
  consumeMark(target, key, take);
  var hit = dealDamage(b, source, target, { p:power, scale:op.scale || 'atk', ignoreDef:.35 }, Object.assign({}, ctx, { sourceMarkPaid:true, enemyMarkPaid:true }));
  if(op.aoe && target.summoned){
    target.summoned.forEach(function(m){
      if(m.hp > 0) applyRawLoss(b, m, Math.round(hit.damage * .65), { trueDamage:true });
    });
    target.summoned = target.summoned.filter(function(m){ return m.hp > 0; });
  }
  addLog(b, source === b.player ? 'me' : 'foe', (source === b.player ? '你引爆了' : source.name + '引爆了') + take + ' 层' + key + '，造成 ' + hit.damage + ' 点伤害。');
  return hit.damage;
}
function copyPositiveBuffs(b, source, target, steal){
  var picked = [];
  for(var i = target.statuses.length - 1; i >= 0 && picked.length < 2; i--){
    var st = target.statuses[i];
    if(st.mod && num(st.value, 0) > 0 && !st.dot){
      var copy = clone(st);
      copy.turns = clamp(copy.turns, 1, 3);
      copy.value = steal ? num(copy.value, 0) * .75 : copy.value;
      source.statuses.push(copy);
      picked.push(st.id);
      if(steal) target.statuses.splice(i, 1);
    }
  }
  trimStatuses(source);
  if(picked.length) addLog(b, source === b.player ? 'good' : 'warn', (source === b.player ? '你' : source.name) + (steal ? '夺取了' : '复制了') + '对手的增益：' + picked.join('、') + '。');
  return picked.length;
}
function applySpecialOp(b, source, target, op, ctx){
  var kind = op.kind;
  if(kind === 'counter'){
    source.counter = { turns:clamp(int(op.turns, 1, 1, 3), 1, 3), scale:clamp(num(op.scale, .65), .1, 2.5) };
    addLog(b, source === b.player ? 'good' : 'warn', (source === b.player ? '你' : source.name) + '摆出反击姿态。');
    return { counter:true };
  }
  if(kind === 'evade'){
    if(source === b.player && b.domain && (b.domain.dodge === true || b.domain.blockDodge)){
      addLog(b, 'warn', '领域压制了闪避，你只能硬接这一轮。');
      return { blocked:true };
    }
    source.evade = Math.max(source.evade, clamp(int(op.turns, 1, 1, 2), 1, 2));
    source.evadeValue = Math.max(num(source.evadeValue, 0), clamp(num(op.value, .35), .05, .8));
    addLog(b, 'good', (source === b.player ? '你' : source.name) + '进入闪避姿态。');
    return { evade:true };
  }
  if(kind === 'cleanse') return { cleansed:cleanseNegative(b, source, op.count, ctx) };
  if(kind === 'cooldown'){
    var reduce = clamp(int(op.amount, 1, 1, 6), 1, 6);
    var stObj = b.player === source ? ownerOf(b) : null;
    Object.keys(source.cds).forEach(function(id){
      var sk = findSkill(id) || (stObj && ensure(stObj).customSkills[id]);
      if(op.scope === 'school' && (!sk || sk.school !== op.school)) return;
      source.cds[id] = Math.max(0, num(source.cds[id], 0) - reduce);
      if(!source.cds[id]) delete source.cds[id];
    });
    addLog(b, 'sys', (source === b.player ? '你的' : source.name + '的') + '技能冷却缩短 ' + reduce + ' 回合。');
    return { cooldown:reduce };
  }
  if(kind === 'stun') return { stunned:tryStun(b, target, op.turns) };
  if(kind === 'conditionalStun'){
    var ok = false;
    if(op.enemyMark) ok = num(target.marks[op.enemyMark], 0) >= num(op.min, 1);
    else if(op.mark) ok = num(source.marks[op.mark], 0) >= num(op.min, 1);
    return { stunned:ok && tryStun(b, target, op.turns) };
  }
  if(kind === 'selfCost'){
    var cost = Math.max(1, Math.round(source.hp * clamp(num(op.pct, .05), 0, .5)));
    cost = Math.min(cost, Math.max(0, source.hp - clamp(int(op.minKeep, 1, 1, 100), 1, source.hp)));
    if(cost > 0){
      applyRawLoss(b, source, cost, { trueDamage:true, noReflect:true });
      addLog(b, 'cost', (source === b.player ? '你' : source.name) + '燃去 ' + cost + ' 气血作为代价。');
    }
    return { cost:cost };
  }
  if(kind === 'stealResource'){
    var mp = Math.min(source === b.player ? 12 : 8, num(target.mp, 0), num(op.mp, 0));
    var sp = Math.min(source === b.player ? 10 : 6, num(target.spirit, 0), num(op.spirit, 0));
    target.mp = Math.max(0, num(target.mp, 0) - mp); target.spirit = Math.max(0, num(target.spirit, 0) - sp);
    source.mp = clamp(num(source.mp, 0) + mp, 0, source.maxMp);
    source.spirit = clamp(num(source.spirit, 0) + sp, 0, source.maxSpirit);
    addLog(b, source === b.player ? 'me' : 'foe', (source === b.player ? '你' : source.name) + '夺取了 ' + Math.round(mp) + ' 灵力与 ' + Math.round(sp) + ' 神识。');
    return { mp:mp, spirit:sp };
  }
  if(kind === 'alchemyConsume'){
    var need = clamp(int(op.amount, 1, 1, 5), 1, 5);
    var fromMark = Math.min(int(source.marks.pillAura, 0, 0, 8), need);
    if(fromMark > 0) consumeMark(source, 'pillAura', fromMark);
    var rem = need - fromMark;
    if(rem > 0 && op.pillKey && source === b.player){
      var stateObj = ownerOf(b);
      if(stateObj){
        stateObj.bag = stateObj.bag || {};
        var bagCount = int(stateObj.bag[op.pillKey], 0, 0, 999);
        var fromBag = Math.min(rem, bagCount);
        stateObj.bag[op.pillKey] = Math.max(0, bagCount - fromBag);
        rem -= fromBag;
        if(fromBag > 0) source.pillsUsed = clamp(source.pillsUsed + fromBag, 0, source.maxPills + 3);
      }
    }
    if(rem > 0) addLog(b, 'sys', '丹元不足，药效按现有丹元折算。');
    return { consumed:need - rem };
  }
  if(kind === 'heartRisk'){
    b.pendingHeartRisk = clamp(int(b.pendingHeartRisk, 0, 0, 20) + int(op.amount, 1, 0, 5), 0, 20);
    return { heartRisk:int(op.amount, 1, 0, 5) };
  }
  if(kind === 'summon'){
    if(op.consumeMark) consumeMark(source, op.consumeMark, num(source.marks[op.consumeMark], 0));
    return { summon:addSummon(b, source, op) };
  }
  if(kind === 'companionStrike'){
    var living = source.summoned.filter(function(x){ return x.hp > 0; });
    var mult = num(op.mult, .55);
    var actor = living[0] || source;
    var baseAtk = Math.max(1, num(statOf(b, source, 'atk'), 1));
    var p = living.length ? clamp(actor.atk / baseAtk, .2, 2) * mult : mult;
    var hitC = dealDamage(b, source, target, { p:p }, ctx);
    addLog(b, 'me', (living.length ? actor.name + '听令扑出，' : '灵兽虚影扑出，') + '追加 ' + hitC.damage + ' 点伤害。');
    return { damage:hitC.damage };
  }
  if(kind === 'delayedDamage'){
    var atkNow = num(statOf(b, source, 'atk'), 1);
    var dAmount = Math.max(atkNow * num(op.min, .6), num(source.damageDealt, 0) * num(op.pct, .15));
    dAmount = Math.min(atkNow * 3.5, dAmount);
    b.delayed.push({ due:b.turn + clamp(int(op.delay, 1, 0, 3), 0, 3), amount:Math.round(dAmount), target:'enemy', text:'时滞陷阱' });
    addLog(b, 'sys', '时滞陷阱已埋下，' + clamp(int(op.delay, 1, 0, 3), 0, 3) + ' 回合后爆发。');
    return { delayed:true };
  }
  if(kind === 'extraTurn'){
    if(op.oncePerBattle && b.usedExtra){
      addLog(b, 'sys', '本场额外行动已经用过，时砂未能再拨快一息。');
      return { extra:false };
    }
    source.extraTurns = Math.min(1, source.extraTurns + 1);
    b.usedExtra = true;
    addLog(b, 'good', source === b.player ? '你抢出一次额外行动！' : source.name + '抢出一次额外行动！');
    return { extra:true };
  }
  if(kind === 'wardRevive'){
    source.revive = { pct:clamp(num(op.pct, .25), .05, .5), used:false };
    addLog(b, 'good', '还魂印记已落：本场首次濒死时会自动回复气血（仅一次）。');
    return { revive:true };
  }
  if(kind === 'detonate') return { damage:detonateMarks(b, source, target, op, ctx) };
  if(kind === 'detonateWard'){
    var marks = int(target.marks[op.key || 'seal'], 0, 0, 99);
    var take = Math.min(marks, 5);
    var shieldAmt = 0;
    if(take > 0){
      consumeMark(target, op.key || 'seal', take);
      shieldAmt = Math.min(Math.round(source.maxHp * num(op.max, .25)), Math.round(source.maxHp * take * num(op.per, .035)));
      source.shield = Math.min(Math.ceil(source.maxHp * 1.5), source.shield + shieldAmt);
      addLog(b, 'good', '符印转为护盾，额外获得 ' + shieldAmt + ' 点护盾。');
    }
    return { shield:shieldAmt };
  }
  if(kind === 'purifyToPoison'){
    var count = Math.max(1, ctx.cleansed || 0);
    var hitP = dealDamage(b, source, target, { p:count * num(op.per, .05), ignoreDef:.25 }, ctx);
    addLog(b, 'me', '清出的邪祟被炼成毒煞，回敬 ' + hitP.damage + ' 点伤害。');
    return { damage:hitP.damage };
  }
  if(kind === 'copyBuff') return { copied:copyPositiveBuffs(b, source, target, false) };
  if(kind === 'stealBuff'){
    var stolen = copyPositiveBuffs(b, source, target, true);
    source.mp = clamp(num(source.mp, 0) + num(op.resourceMp, 0), 0, source.maxMp);
    source.spirit = clamp(num(source.spirit, 0) + num(op.resourceSpirit, 0), 0, source.maxSpirit);
    return { stolen:stolen, mp:num(op.resourceMp, 0), spirit:num(op.resourceSpirit, 0) };
  }
  if(kind === 'balanceStrike'){
    var diff = clamp(target.hp / Math.max(1, target.maxHp) - source.hp / Math.max(1, source.maxHp), -1, 1);
    var power = num(op.base, .85) + clamp(diff * num(op.bonus, .5), 0, num(op.maxBonus, .5));
    var bal = dealDamage(b, source, target, { p:power, ignoreDef:.15 }, ctx);
    var healed = healActor(b, source, source.maxHp * (clamp(diff, 0, 1) * .12 + .04), .16, '善恶有报');
    addLog(b, 'me', '因果称量：失衡越重，天罚越重（本次 ' + bal.damage + ' 伤害）。');
    return { damage:bal.damage, healed:healed };
  }
  if(kind === 'consumeMark') return { consumed:consumeMark(source, op.key, op.amount) };
  if(kind === 'consumeEnemyMark') return { consumed:consumeMark(target, op.key, op.amount) };
  addLog(b, 'sys', '特殊效果 ' + String(kind || '未知') + ' 未产生作用。');
  return { unknown:kind };
}
function applyOps(b, source, target, ops, ctx){
  ctx = ctx || {};
  var out = { damage:0, healed:0, hits:0, cleansed:0, effects:[] };
  if(!Array.isArray(ops)) return out;
  for(var oi = 0; oi < ops.length; oi++){
    var op = ops[oi];
    if(!op || typeof op !== 'object') continue;
    if(op.t === 'damage'){
      var hits = clamp(int(op.hits, 1, 1, 6), 1, 6);
      var targets = [target];
      if(op.aoe && target.summoned) targets = targets.concat(target.summoned.filter(function(x){ return x.hp > 0; }));
      for(var hi = 0; hi < hits; hi++){
        for(var ti = 0; ti < targets.length; ti++){
          var tgt = targets[ti];
          if(!tgt || tgt.hp <= 0) continue;
          var res = dealDamage(b, source, tgt, op, ctx);
          out.damage += res.damage; out.hits++;
          if(op.lifestealPct && res.hpDamage > 0){
            out.healed += healActor(b, source, Math.round(res.hpDamage * num(op.lifestealPct, 0)), .2, '饮血');
          }
          if(op.recoilPct && res.damage > 0) applyRawLoss(b, source, Math.round(res.damage * num(op.recoilPct, 0)), { trueDamage:true, noReflect:true });
          if(op.healPct) out.healed += healActor(b, source, source.maxHp * num(op.healPct, 0), .18, '技能回血');
          if(op.markOnHit && source === b.player && SCHOOL_MARK[ctx.school] && source.marks[SCHOOL_MARK[ctx.school]] !== undefined){
            addMark(source, SCHOOL_MARK[ctx.school], int(op.markOnHit, 1, 1, 3), ctx.school === 'sword' ? 8 : 99);
          }
          if(tgt.hp <= 0 && tgt === target) break;
        }
        if(target.hp <= 0) break;
      }
      if(target.summoned) target.summoned = target.summoned.filter(function(x){ return x.hp > 0; });
      if(ctx.skill && ctx.skill.school === 'sword' && !ctx.swordMarked){
        addMark(source, 'swordIntent', 1, 8); ctx.swordMarked = true;
      }
    } else if(op.t === 'status'){
      applyStatusOp(b, source, target, op, ctx);
    } else if(op.t === 'mark'){
      var who = op.who === 'self' ? source : target;
      if(who) addMark(who, op.key, int(op.amount, 1, -99, 99), op.max === undefined ? 99 : int(op.max, 99, 0, 99));
    } else if(op.t === 'heal'){
      var amount = source.maxHp * num(op.pct, 0) + num(op.flat, 0);
      if(op.missingPct) amount += (source.maxHp - source.hp) * num(op.missingPct, 0);
      if(op.perEnemyMark && target) amount += source.maxHp * Math.min(num(op.perEnemyMark.max, .2), num(target.marks[op.perEnemyMark.key], 0) * num(op.perEnemyMark.amount, 0));
      if(op.cleanse) cleanseNegative(b, source, op.cleanse, ctx);
      var capShare = op.capShare ? num(op.capShare, .3) : .24;
      out.healed += healActor(b, source, amount, capShare, ctx.skill ? ctx.skill.name : '调息');
    } else if(op.t === 'shield'){
      var sh = source.maxHp * num(op.pct, 0) + num(statOf(b, source, 'def'), 0) * num(op.defPct, 0);
      if(op.perMark) sh *= 1 + Math.min(num(op.perMark.max, .5), num(source.marks[op.perMark.key], 0) * num(op.perMark.amount, 0));
      sh = Math.round(sh * (1 + Math.min(.3, num(source.marks.formation, 0) * .03)));
      sh = Math.min(Math.ceil(source.maxHp * 1.5) - source.shield, Math.max(0, sh));
      source.shield += sh;
      addLog(b, 'good', (source === b.player ? '你' : source.name) + '凝成 ' + sh + ' 点护盾。');
      out.effects.push({ shield:sh });
    } else if(op.t === 'resource'){
      var whoR = op.who === 'self' ? source : target;
      if(!whoR) continue;
      whoR.mp = clamp(num(whoR.mp, 0) + num(op.mp, 0), 0, whoR.maxMp);
      whoR.spirit = clamp(num(whoR.spirit, 0) + num(op.spirit, 0), 0, whoR.maxSpirit);
      if(op.hpPct) whoR.hp = clamp(Math.round(whoR.hp + whoR.maxHp * num(op.hpPct, 0)), 1, whoR.maxHp);
    } else if(op.t === 'special'){
      var sr = applySpecialOp(b, source, target, op, ctx);
      if(sr && sr.damage) out.damage += sr.damage;
      if(sr && sr.healed) out.healed += sr.healed;
      out.effects.push(sr);
    }
  }
  return out;
}
function processDelayed(b){
  if(!Array.isArray(b.delayed) || !b.delayed.length) return;
  var remain = [];
  b.delayed.forEach(function(row){
    row.due = num(row.due, b.turn) - 1;
    if(row.due <= 0){
      if(b.enemy && b.enemy.hp > 0){
        applyRawLoss(b, b.enemy, Math.max(1, row.amount), { noReflect:true });
        addLog(b, 'me', (row.text || '延时陷阱') + '爆发，对' + b.enemy.name + '造成 ' + row.amount + ' 点伤害！');
      }
    } else remain.push(row);
  });
  b.delayed = remain;
}
function resolveSummons(b){
  function sideAttack(owner, foe, tag){
    if(!owner || !foe) return;
    owner.summoned.forEach(function(m){
      if(m.hp <= 0 || foe.hp <= 0) return;
      var sourceAtk = Math.max(1, num(statOf(b, owner, 'atk'), 1));
      var p = clamp(num(m.atk, 1) / sourceAtk, .08, 2.5);
      var res = dealDamage(b, owner, foe, { p:p, scale:'atk' }, { quiet:true, noReflect:true });
      if(res.damage > 0) addLog(b, tag, (owner === b.player ? m.name + '协击' : m.name + '扑向') + '，造成 ' + res.damage + ' 点伤害。');
    });
  }
  sideAttack(b.player, b.enemy, 'me');
  if(b.enemy && b.enemy.hp > 0) sideAttack(b.enemy, b.player, 'foe');
  [b.player, b.enemy].forEach(function(owner){
    if(!owner) return;
    owner.summoned.forEach(function(m){ m.turns = Math.max(0, num(m.turns, 1) - 1); });
    owner.summoned = owner.summoned.filter(function(m){ return m.hp > 0 && m.turns > 0; });
  });
}
function tickStatusesFor(b, actor, foe){
  if(!actor || actor.hp <= 0) return;
  var sourceAtk = Math.max(1, num(statOf(b, foe || b.enemy, 'atk'), 1));
  var keep = [];
  actor.statuses.forEach(function(st){
    if(actor.hp <= 0){ keep.push(st); return; }
    var dot = num(st.dot, 0), stacks = Math.max(1, int(st.stacks, 1, 1, 15));
    if(dot > 0){
      var dmg = st.source === 'maxHp' ? actor.maxHp * dot * stacks : sourceAtk * dot * stacks;
      dmg = clamp(Math.round(dmg), 1, MAX_INT);
      applyRawLoss(b, actor, dmg, { trueDamage:true, noReflect:true });
      addLog(b, actor === b.player ? 'foe' : 'me', (actor === b.player ? '你' : actor.name) + '受到「' + st.id + '」' + dmg + ' 点持续伤害。');
      if(st.id === 'poison') addLog(b, 'sys', '蚀毒层数：' + Math.round(num(actor.marks.poison, 0)) + '（可被引爆）。');
    } else if(dot < 0 && actor.hp > 0){
      var regen = Math.round(actor.maxHp * -dot * stacks);
      if(regen > 0) healActor(b, actor, regen, .2, '回春');
    }
    if(st.key === 'poison' && actor.hp > 0) addMark(actor, 'poison', 1, 15);
    st.turns = clamp(int(st.turns, 1, 1, 9) - 1, 0, 9);
    if(st.turns > 0) keep.push(st);
  });
  actor.statuses = keep;
}
function tickEndRound(b){
  processDelayed(b);
  resolveSummons(b);
  if(!b.over) tickStatusesFor(b, b.player, b.enemy);
  if(!b.over) tickStatusesFor(b, b.enemy, b.player);
  [b.player, b.enemy].forEach(function(actor){
    if(!actor) return;
    actor.guard = Math.max(0, actor.guard - 1);
    actor.evade = Math.max(0, actor.evade - 1);
    actor.stunWard = Math.max(0, actor.stunWard - 1);
    if(actor.counter){
      actor.counter.turns = Math.max(0, num(actor.counter.turns, 0) - 1);
      if(actor.counter.turns <= 0) actor.counter = null;
    }
    Object.keys(actor.cds).forEach(function(k){
      actor.cds[k] = Math.max(0, num(actor.cds[k], 0) - 1);
      if(!actor.cds[k]) delete actor.cds[k];
    });
  });
  if(b.enemy && b.enemy.weak){
    b.enemy.weak.turns = Math.max(0, num(b.enemy.weak.turns, 0) - 1);
    if(b.enemy.weak.turns <= 0) b.enemy.weak = null;
  }
  if(b.domain && b.domain.turns > 0){
    b.domain.turns--;
    if(b.domain.turns <= 0){ addLog(b, 'sys', '压制领域「' + (b.domain.name || '领域') + '」消散。'); b.domain = null; }
  }
  if(b.enemy && b.enemy.config && b.enemy.config.rules && b.enemy.config.rules.karmaBalance && b.round % 3 === 0 && b.player.hp > 0 && b.enemy.hp > 0){
    var pr = b.player.hp / Math.max(1, b.player.maxHp);
    var er = b.enemy.hp / Math.max(1, b.enemy.maxHp);
    if(pr > er){
      var kd = Math.max(1, Math.round(b.player.maxHp * .025));
      applyRawLoss(b, b.player, kd, { trueDamage:true, noReflect:true });
      addLog(b, 'warn', b.enemy.name + '拨动因果天平：你领先的气血压回 ' + kd + ' 点。');
      pushReplay(b, { action:'karmaBalance', enemy:b.enemy.name, damage:kd });
    } else {
      var kh = healActor(b, b.enemy, b.enemy.maxHp * .02, .1, '因果回补');
      if(kh) pushReplay(b, { action:'karmaBalance', enemy:b.enemy.name, healed:kh });
    }
  }
  if(b.enemy){
    if(num(b.enemy.marks.karmaDebt, 0) > 0 && b.round % 2 === 0) consumeMark(b.enemy, 'karmaDebt', 1);
    if(b.enemy.config && b.enemy.config.rules.shieldPerTurn){
      b.enemy.shield = Math.min(Math.ceil(b.enemy.maxHp * 1.5), b.enemy.shield + Math.round(b.enemy.maxHp * num(b.enemy.config.rules.shieldPerTurn, 0)));
    }
  }
  if(checkBattleEnd(b)) return;
  b.round += 1;
}

function intentWarning(e, type){
  var cfg = e.config || {};
  if(type === 'burst') return '危险预警：「' + (e.chargeMove || (cfg.charge && cfg.charge.name) || '蓄力一击') + '」将在本回合爆发！破招可打断，防御或闪避可减伤。';
  if(type === 'charge') return '危险预警：' + e.name + '正在蓄力「' + ((cfg.charge && cfg.charge.name) || '大招') + '」，下一回合爆发。';
  if(type === 'domain') return '危险预警：' + e.name + '将展开「' + ((cfg.domain && cfg.domain.name) || '压制领域') + '」，领域会慢速、减疗并可能封锁闪避。';
  if(type === 'reflect') return '危险预警：' + e.name + '即将开启反震，连续攻击会反伤；可防御、破招或蓄力等待。';
  if(type === 'summon') return '危险预警：' + e.name + '正在召唤「' + ((cfg.summon && cfg.summon.name) || '随从') + '」，范围技能可一次清理。';
  return '' + e.name + '准备普通攻击。';
}
function planIntent(b){
  var e = b.enemy, cfg = e.config || {};
  if(!e || e.hp <= 0){ if(e) e.intent = null; return null; }
  if(cfg.rules && num(cfg.rules.dodge, 0) > 0){
    e.evade = Math.max(1, num(e.evade, 0));
    e.evadeValue = clamp(num(cfg.rules.dodge, .2), .05, .45);
  }
  if(e.charging){
    var charge = cfg.charge || {};
    e.intent = {
      type:'burst', name:charge.name || e.chargeMove || '蓄力一击', mult:num(charge.mult, 2.1),
      hits:clamp(int(charge.hits, 1, 1, 4), 1, 4), pierce:num(charge.pierce, 0),
      warning:intentWarning(e, 'burst'), counter:'破招可打断并制造弱点；闪避或防御可降低损失', danger:true
    };
    return e.intent;
  }
  var turn = (b.turn || 1) + e.phaseIndex;
  if(cfg.domain && !b.domain && !e.cds.domain && turn >= 2 && num(cfg.domain.every, 4) > 0 && turn % Math.max(1, num(cfg.domain.every, 4)) === 0){
    e.intent = { type:'domain', name:cfg.domain.name || '压制领域', warning:intentWarning(e, 'domain'), counter:'破招可击碎领域', danger:true };
    return e.intent;
  }
  if(cfg.charge && !e.cds.charge && turn >= 2 && (turn % 3 === 0 || turn === 2 || (!cfg.summon && !cfg.reflect && !cfg.domain))){
    e.intent = { type:'charge', name:cfg.charge.name || '蓄力一击', warning:intentWarning(e, 'charge'), counter:'下回合破招/防御/闪避', danger:true };
    return e.intent;
  }
  if(cfg.reflect && !e.cds.reflect && turn % Math.max(1, num(cfg.reflect.every, 3)) === 0){
    e.intent = { type:'reflect', name:'反震护体', warning:intentWarning(e, 'reflect'), counter:'等待一回合或使用破招', danger:true };
    return e.intent;
  }
  if(cfg.summon && !e.cds.summon && e.summoned.length < clamp(int(cfg.summon.max, 2, 1, 4), 1, 4) && turn % Math.max(1, num(cfg.summon.every, 3)) === 0){
    e.intent = { type:'summon', name:cfg.summon.name || '召唤', warning:intentWarning(e, 'summon'), counter:'范围技能清场后集火本体', danger:true };
    return e.intent;
  }
  e.intent = { type:'attack', name:e.name + '的攻击', mult:1 + Math.min(.35, e.phaseIndex * .08), hits:1, warning:intentWarning(e, 'attack'), counter:'防御可减伤，反击可还手', danger:false };
  return e.intent;
}
function danger(battleOrEnemy){
  var e = battleOrEnemy && battleOrEnemy.enemy ? battleOrEnemy.enemy : battleOrEnemy;
  if(!e || !e.intent) return null;
  return {
    type:e.intent.type, name:e.intent.name, warning:e.intent.warning || '',
    counter:e.intent.counter || '', danger:!!e.intent.danger,
    weakTurns:e.weak ? e.weak.turns : 0, charging:!!e.charging
  };
}
function enemyBasicAttack(b, mult, opts){
  opts = opts || {};
  var e = b.enemy, p = b.player;
  if(!e || !p || e.hp <= 0 || p.hp <= 0 || b.over) return { damage:0 };
  var hits = clamp(int(opts.hits, 1, 1, 4), 1, 4);
  var total = 0, missed = 0;
  for(var i = 0; i < hits; i++){
    if(p.hp <= 0 || e.hp <= 0) break;
    var res = dealDamage(b, e, p, { p:num(mult, 1), scale:'atk', pierce:num(opts.pierce, 0) }, { basic:true, school:'' });
    total += res.damage;
    if(res.evaded) missed++;
    if(!res.evaded && p.counter && p.hp > 0 && e.hp > 0){
      var c = dealDamage(b, p, e, { p:num(p.counter.scale, .65), scale:'atk', ignoreDef:.15 }, { quiet:true, noReflect:true, basic:true });
      addLog(b, 'good', '反击触发：你对' + e.name + '回敬 ' + c.damage + ' 点伤害！');
    }
    if(!b.over && e.config.rules && e.config.rules.lifesteal && res.hpDamage > 0){
      healActor(b, e, Math.round(res.hpDamage * num(e.config.rules.lifesteal, 0)), .15, '魔功吸血');
    }
    if(!res.evaded && e.config.rules && num(e.config.rules.poisonAura, 0) > 0 && p.hp > 0){
      applyStatusOp(b, e, p, { t:'status', who:'enemy', id:'poison', turns:1 }, {});
    }
  }
  if(e.config.rules && e.config.rules.knockback && total > 0 && p.hp > 0){
    p.charge = 0;
    p.cds.__break = Math.max(num(p.cds.__break, 0), 1);
    addLog(b, 'warn', e.name + '的冲击将你击退：蓄力被打散，破招需重新凝势。');
  }
  return { damage:total, missed:missed };
}
function enemyAct(b){
  var e = b.enemy, p = b.player, cfg = e.config || {}, intent = e.intent || planIntent(b);
  if(!e || !p || b.over || e.hp <= 0 || p.hp <= 0) return;
  if(e.stun > 0){
    e.stun = Math.max(0, e.stun - 1);
    addLog(b, 'good', e.name + '被定身，本回合无法行动。');
    pushReplay(b, { action:'enemyStunned', enemy:e.name });
    return;
  }
  if(cfg.rules && cfg.rules.copyBuff && !num(e.cds.copyBuff, 0)){
    var copied = copyPositiveBuffs(b, e, p, false);
    if(copied) e.cds.copyBuff = 3;
  }
  if(cfg.rules && cfg.rules.skillSeal && !num(e.cds.skillSeal, 0)){
    var owner = ownerOf(b);
    if(owner){
      var sealPool = availableSkills(owner, b).filter(function(sk){ return !num(p.cds[sk.id], 0); });
      if(sealPool.length){
        var sealed = sealPool[(b.turn + e.phaseIndex) % sealPool.length];
        p.cds[sealed.id] = Math.max(num(p.cds[sealed.id], 0), 2);
        e.cds.skillSeal = 3;
        addLog(b, 'danger', e.name + '封锁灵脉：「' + sealed.name + '」被额外冷却 2 回合。');
        pushReplay(b, { action:'skillSeal', enemy:e.name, skillId:sealed.id });
      }
    }
  }
  if(e.charging && intent && intent.type !== 'burst') intent = planIntent(b);
  var mult = num(intent.mult, 1);
  if(intent.type === 'charge'){
    e.charging = true;
    e.chargeMove = intent.name;
    e.cds.charge = Math.max(2, num(cfg.charge && cfg.charge.turns, 1) + 2);
    addLog(b, 'danger', '危险预警：' + e.name + '开始蓄力「' + intent.name + '」！下回合可用破招打断。');
    pushReplay(b, { action:'enemyCharge', enemy:e.name, name:intent.name });
    e.intent = planIntent(b);
    return;
  }
  if(intent.type === 'burst'){
    var charge = cfg.charge || {};
    addLog(b, 'danger', e.name + '释放「' + intent.name + '」！');
    enemyBasicAttack(b, num(charge.mult, mult), { hits:charge.hits || 1, pierce:charge.pierce || 0 });
    e.charging = false; e.chargeMove = null;
    e.cds.charge = 3;
    if(cfg.rules && cfg.rules.recoil) applyRawLoss(b, e, Math.round(e.maxHp * num(cfg.rules.recoil, 0)), { trueDamage:true, noReflect:true });
  } else if(intent.type === 'domain'){
    var d = clone(cfg.domain) || {};
    d.turns = clamp(int(d.turns, 2, 1, 4), 1, 4);
    d.name = d.name || intent.name;
    b.domain = d;
    e.cds.domain = Math.max(2, num(d.every, 4));
    addLog(b, 'danger', e.name + '展开压制领域「' + d.name + '」：持续 ' + d.turns + ' 回合，减疗 ' + Math.round((1 - clamp(num(d.healScale, 1), .2, 1)) * 100) + '%。');
    if(d.mpDrain) p.mp = Math.max(0, p.mp - clamp(int(d.mpDrain, 2, 0, 8), 0, 8));
    if(d.spiritDrain) p.spirit = Math.max(0, p.spirit - clamp(int(d.spiritDrain, 2, 0, 8), 0, 8));
    pushReplay(b, { action:'enemyDomain', enemy:e.name, name:d.name });
  } else if(intent.type === 'reflect'){
    var rf = cfg.reflect || {};
    addStatus(e, 'bossReflect', clamp(int(rf.turns, 1, 1, 2), 1, 2), { value:num(rf.pct, .2) });
    e.cds.reflect = Math.max(2, num(rf.every, 3));
    addLog(b, 'warn', e.name + '开启反震：本回合攻击它会承受 ' + Math.round(num(rf.pct, .2) * 100) + '% 反伤。');
    pushReplay(b, { action:'enemyReflect', enemy:e.name, pct:num(rf.pct, .2) });
  } else if(intent.type === 'summon'){
    var sm = clone(cfg.summon) || {};
    sm.name = (sm.name || '随从') + (e.summoned.length ? '·' + (e.summoned.length + 1) : '');
    var summoned = addSummon(b, e, sm);
    e.cds.summon = Math.max(2, num(sm.every, 3));
    if(summoned && sm.healsBoss) healActor(b, e, Math.round(e.maxHp * num(sm.healsBoss, .03)), .12, '召唤物反哺');
    if(summoned && sm.shieldBoss) e.shield = Math.min(Math.ceil(e.maxHp * 1.5), e.shield + Math.round(e.maxHp * num(sm.shieldBoss, .02)));
  } else {
    var hits = cfg.rules && cfg.rules.multiAttack ? 2 : clamp(int(intent.hits, 1, 1, 3), 1, 3);
    var hitMult = hits > 1 ? Math.max(.45, mult * .62) : mult;
    enemyBasicAttack(b, hitMult, { hits:hits });
  }
  if(cfg.rules && cfg.rules.fireAura && p.hp > 0 && !b.over){
    applyStatusOp(b, e, p, { t:'status', who:'enemy', id:'burn', turns:2, dot:.05, source:'atk' }, {});
  }
  if(cfg.rules && num(cfg.rules.mpDrain, 0) > 0 && !b.over){
    p.mp = Math.max(0, p.mp - clamp(int(cfg.rules.mpDrain, 4, 0, 12), 0, 12));
  }
  if(cfg.rules && num(cfg.rules.spiritDrain, 0) > 0 && !b.over){
    p.spirit = Math.max(0, p.spirit - clamp(int(cfg.rules.spiritDrain, 2, 0, 8), 0, 8));
  }
  if(cfg.rules && cfg.rules.consumeSummon && b.player.summoned.length && !b.over){
    var eaten = b.player.summoned.splice(0, 1)[0];
    if(eaten){ healActor(b, e, Math.round(e.maxHp * .035), .12, '吞噬召唤物'); addLog(b, 'danger', e.name + '吞掉了' + eaten.name + '并回复气血！'); }
  }
}
function takeEnemyTurn(b){
  if(b.over) return;
  enemyAct(b);
  if(b.over || b.enemy.hp <= 0 || b.player.hp <= 0) return;
  var rules = b.enemy.config.rules || {};
  if(rules.extraEnemyTurnEvery && b.turn % Math.max(2, int(rules.extraEnemyTurnEvery, 4, 2, 9)) === 0){
    addLog(b, 'danger', b.enemy.name + '触发连动，追加一次攻击！');
    enemyBasicAttack(b, .58, { hits:1 });
  }
  if(rules.poisonAura && b.player.hp > 0) applyStatusOp(b, b.enemy, b.player, { t:'status', who:'enemy', id:'poison', turns:1 }, {});
  b.enemy.intent = planIntent(b);
}

function addInsightState(s, amount){
  amount = int(amount, 0, 0, 100);
  if(!amount) return 0;
  s.karma = s.karma && typeof s.karma === 'object' ? s.karma : {};
  var cur = Math.max(num(s.insight, 0), num(s.karma.insight, 0));
  var next = clamp(Math.round(cur + amount), 0, MAX_INT);
  s.karma.insight = next; s.insight = next;
  return next - cur;
}
function grantBattleReward(s, reward){
  if(!reward || typeof reward !== 'object') return [];
  var gains = [];
  var difficulty = root.V10Core && typeof root.V10Core.difficultyParams === 'function' ? root.V10Core.difficultyParams(s) : null;
  var rewardScale = difficulty ? clamp(num(difficulty.reward, 1), 0.5, 1.5) : 1;
  var stones = clamp(Math.round(int(reward.stones, 0, 0, 5000) * rewardScale), 0, 5000);
  if(stones){ s.stones = clamp(int(s.stones, 0, 0, MAX_INT) + stones, 0, MAX_INT); gains.push('灵石 +' + stones); }
  var insight = clamp(Math.round(int(reward.insight, 0, 0, 10) * rewardScale), 0, 10);
  if(insight){ var got = addInsightState(s, insight); if(got) gains.push('悟性 +' + got); }
  if(reward.items && typeof reward.items === 'object'){
    s.bag = s.bag || {};
    Object.keys(reward.items).slice(0, 8).forEach(function(k){
      var add = clamp(int(reward.items[k], 0, 0, 99), 0, 99);
      if(add){ s.bag[k] = clamp(int(s.bag[k], 0, 0, 999) + add, 0, 999); gains.push(k + ' +' + add); }
    });
  }
  return gains;
}
function finishBattle(s, b, status, reason){
  s = stateNow(s);
  if(!s || !b) return null;
  var c = ensure(s);
  if(b.over && b.result) return b.result;
  status = ['won','lost','fled','draw'].indexOf(status) >= 0 ? status : 'draw';
  var win = status === 'won';
  var p = b.player, e = b.enemy;
  b.status = status; b.over = true; b.reason = reason || status;
  if(b.pendingHeartRisk) s.heartDemon = clamp(int(s.heartDemon, 0, 0, 100) + int(b.pendingHeartRisk, 0, 0, 20), 0, 100);
  var duplicate = !!c.settled[b.id];
  var rewards = { gains:[] }, legacy = null, arenaCompletion = null;
  if(!duplicate){
    if(win && b.reward && !(b.meta && b.meta.deferReward)) rewards.gains = grantBattleReward(s, b.reward);
    if(win && e.isBoss && e.bossId && !c.honors.some(function(x){ return x.id === 'boss_' + e.bossId; })){
      c.honors.push({ id:'boss_' + e.bossId, name:'首胜·' + e.name, at:nowMonth(s), battleId:b.id });
      if(!(b.meta && b.meta.deferReward)){ addInsightState(s, 1); rewards.gains.push('首领首胜：悟性 +1'); }
    }
    if((status === 'won' || status === 'lost') && !(b.meta && (b.meta.deferReward || b.meta.legacySettle === false))){
      try {
        if(root.V8Combat && typeof root.V8Combat.settle === 'function'){
          legacy = root.V8Combat.settle(s, { win:win, id:'v10_' + b.id, name:e.name, source:(b.meta && b.meta.source) || 'v10' }, { silent:true });
        }
      } catch(_){ legacy = { ok:false, msg:'旧战斗结算不可用' }; }
    }
    c.settled[b.id] = nowMonth(s);
    trimMap(c.settled, 64);
    Object.keys(p.schoolUses).forEach(function(school){
      var row = c.schools[school];
      if(!row) return;
      var used = clamp(int(p.schoolUses[school], 0, 0, 50), 0, 50);
      row.uses = clamp(row.uses + used, 0, MAX_INT);
      row.xp = clamp(row.xp + used + (win ? 1 : 0), 0, MAX_INT);
      if(win) row.wins = clamp(row.wins + 1, 0, MAX_INT);
      row.affinity = Math.max(row.affinity, Math.min(5, 1 + Math.floor(row.xp / 5)));
    });
    if(b.meta && b.meta.arena && b.meta.arena.completeOnFinish !== false && root.V9Arena && typeof root.V9Arena.completeV10Challenge === 'function'){
      try { arenaCompletion = root.V9Arena.completeV10Challenge(s, b, status); }
      catch(_){ arenaCompletion = { ok:false, msg:'天骄榜结算失败' }; }
    }
    if(win && s.v10Craft && !(b.meta && (b.meta.deferReward || b.meta.source === 'rehearsal' || b.meta.source === 'simulation'))){
      try {
        if(root.V10Craft && typeof root.V10Craft.onBattleWin === 'function'){
          var cw = root.V10Craft.onBattleWin(s, { power:Math.max(1, Math.round((p.damageDealt || 0) / Math.max(1, b.turn))) });
          if(cw && cw.ok && cw.msg) rewards.gains.push(cw.msg);
        }
      } catch(_){ /* 忽略非关键兼容异常 */ }
    }
  }
  if(!(b.meta && b.meta.persistHp === false)){
    s.hp = Math.max(1, int(p.hp, 1, 1, MAX_INT));
    s.mp = Math.max(0, int(p.mp, 0, 0, MAX_INT));
  }
  var result = {
    ok:true, id:b.id, battleId:b.id, win:win, status:status, reason:b.reason,
    turns:b.turn, acts:b.acts, mode:b.mode, duplicate:duplicate,
    nonlethal:!!(b.nonlethal || (b.meta && b.meta.nonlethal)), prepNotes:Array.isArray(b.prepNotes) ? b.prepNotes.slice() : [],
    enemy:{ id:e.id, bossId:e.bossId || '', name:e.name, isBoss:!!e.isBoss, phase:1 + e.phaseIndex, phases:e.config.phases ? e.config.phases.length + 1 : 1, rewindUsed:!!e.rewindUsed, berserkUsed:!!e.berserkUsed },
    player:{ hp:p.hp, maxHp:p.maxHp, mp:p.mp, maxMp:p.maxMp, spirit:p.spirit, damageDealt:p.damageDealt, healedTotal:p.healedTotal },
    rewards:rewards.gains, legacy:legacy, arena:arenaCompletion,
    text:status === 'won' ? ('击败' + e.name + '，共耗时 ' + b.turn + ' 回合。') :
      status === 'fled' ? '你脱离战斗，未领取胜者奖励。' :
      status === 'draw' ? '战斗超过回合上限，双方罢手。' : ('不敌' + e.name + '，战斗结束。')
  };
  b.result = result;
  var hist = {
    id:b.id, battleId:b.id, at:nowMonth(s), name:e.name, enemyId:e.bossId || e.id,
    win:win, status:status, reason:b.reason, turns:b.turn, mode:b.mode,
    source:(b.meta && b.meta.source) || (e.isBoss ? 'boss' : 'battle'),
    boss:!!e.isBoss, gains:rewards.gains.slice()
  };
  if(!duplicate){
    pushCap(c.history, hist, MAX_HISTORY, false);
    pushCap(c.replays, {
      id:b.id, battleId:b.id, at:nowMonth(s), enemyId:e.bossId || e.id, enemyName:e.name,
      win:win, status:status, turns:b.turn, mode:b.mode, seed:b.seed,
      scout:scout(s, e), actions:clone(b.replay) || [],
      result:{ playerHp:p.hp, maxHp:p.maxHp, enemyHp:e.hp, maxHp:e.maxHp }
    }, MAX_REPLAYS, false);
  }
  c.lastResult = clone(hist);
  c.battle = null;
  try { if(root.CYOpen && root.CYOpen.paths && typeof root.CYOpen.paths.onBattleFinished === 'function') root.CYOpen.paths.onBattleFinished(s, b, result); } catch(_){ /* 忽略非关键兼容异常 */ }
  return result;
}
function checkBattleEnd(b){
  if(b.over) return true;
  if(b.enemy.hp <= 0){ finishBattle(ownerOf(b), b, 'won', 'enemyDefeated'); return true; }
  if(b.player.hp <= 0){ finishBattle(ownerOf(b), b, 'lost', 'playerDefeated'); return true; }
  return false;
}

function experimentCost(skill){
  if(!skill || !skill.experiment || typeof skill.experiment !== 'object') return null;
  var ex = skill.experiment, cs = ex.costSpec || {};
  var mp = cs.mp !== undefined && cs.mp !== null ? int(cs.mp, skill.mp, 0, 99) : clamp(int(skill.mp, 4, 0, 99), 0, 99);
  var spirit = cs.spirit !== undefined && cs.spirit !== null ? int(cs.spirit, skill.spirit, 0, 99) : clamp(int(skill.spirit, 0, 0, 99), 0, 99);
  var cd = cs.cd !== undefined && cs.cd !== null ? int(cs.cd, skill.cd, 1, 9) : clamp(int(skill.cd, 2, 1, 9), 1, 9);
  var hpPct = clamp(num(cs.hpPct, 0), 0, .3);
  var consumeMark = cs.consumeMark && cs.consumeMark.key ? { key:String(cs.consumeMark.key).slice(0, 24), amount:clamp(int(cs.consumeMark.amount, 1, 1, 5), 1, 5) } : null;
  var circ = String(ex.circulation || skill.circulation || 'steady');
  var trig = String(ex.trigger || skill.trigger || 'active');
  if(circ === 'steady'){ mp = Math.max(0, mp - 2); spirit = Math.max(0, spirit - 1); cd = Math.max(1, cd - 1); }
  else if(circ === 'reverse'){ hpPct = clamp(hpPct + .04, 0, .3); cd = Math.max(1, cd); }
  else if(circ === 'cycling'){ mp = Math.max(0, mp - 1); spirit = Math.max(0, spirit - 1); }
  else if(circ === 'explosive'){ hpPct = clamp(hpPct + .05, 0, .3); cd = clamp(cd + 1, 1, 9); }
  var imp = int(ex.improvements, 0, 0, 3);
  if(imp >= 1){ mp = Math.max(0, mp - 2); hpPct = Math.max(0, hpPct - .02); }
  if(imp >= 3) spirit = Math.max(0, spirit - 1);
  var backlash = ex.backlash !== undefined && ex.backlash !== null ? clamp(num(ex.backlash, 0), 0, .3) : (circ === 'reverse' && !ex.stabilized ? .03 : (circ === 'explosive' && !ex.stabilized ? .02 : 0));
  var cap = clamp(int(ex.triggerCap, 3, 1, 5), 1, 5);
  return { mp:mp, spirit:spirit, cd:cd, hpPct:hpPct, consumeMark:consumeMark, circulation:circ, trigger:trig, triggerCap:cap, backlash:backlash, improvements:imp };
}
function experimentTriggerOk(s, b, skill, ex){
  ex = ex || skill.experiment || {};
  var p = b && b.player, e = b && b.enemy;
  if(!p || !e) return { ok:true };
  var trig = String(ex.trigger || skill.trigger || 'active');
  if(trig === 'enemyCharging'){
    var charging = !!e.charging || (e.intent && (e.intent.type === 'burst' || e.intent.type === 'charge'));
    return charging ? { ok:true } : { ok:false, reason:'需敌方正在蓄力或即将爆发时才能触发' };
  }
  if(trig === 'enemyWeak'){
    return (e.weak && num(e.weak.turns, 0) > 0) ? { ok:true } : { ok:false, reason:'需敌方破绽暴露时才能触发' };
  }
  if(trig === 'lowHp'){
    return (p.hp / Math.max(1, p.maxHp) <= .4) ? { ok:true } : { ok:false, reason:'需自身气血不高于四成时才能触发' };
  }
  if(trig === 'afterGuard'){
    return num(p.guard, 0) > 0 ? { ok:true } : { ok:false, reason:'需先守御（护盾/反击架势）后才能触发' };
  }
  if(trig === 'enemyMarked'){
    var key = String(ex.markKey || '');
    var has = key ? num(e.marks[key], 0) > 0 : Object.keys(e.marks || {}).some(function(k){ return num(e.marks[k], 0) > 0; });
    return has ? { ok:true } : { ok:false, reason:'需敌方身上带有印记时才能触发' };
  }
  return { ok:true };
}
function experimentBlockReason(s, b, skill){
  if(!skill || !skill.experiment || typeof skill.experiment !== 'object') return { ok:true };
  var cost = experimentCost(skill);
  var cap = cost.triggerCap;
  if(b && b.triggerUses && int(b.triggerUses[skill.id], 0, 0, 99) >= cap) return { ok:false, reason:'本场触发已达上限（' + cap + ' 次）' };
  if(b && b.turnTriggerUses && int(b.turnTriggerUses[skill.id + ':' + b.turn], 0, 0, 99) >= 1) return { ok:false, reason:'本回合已触发过「' + skill.name + '」' };
  var trig = experimentTriggerOk(s, b, skill, skill.experiment);
  if(!trig.ok) return trig;
  if(b && cost.hpPct > 0 && b.player.hp <= Math.round(b.player.maxHp * cost.hpPct) + 1) return { ok:false, reason:'气血不足以支付血祭代价' };
  if(b && cost.consumeMark && num(b.player.marks[cost.consumeMark.key], 0) < cost.consumeMark.amount) return { ok:false, reason:'缺少「' + cost.consumeMark.key + '」印记' };
  return { ok:true };
}
function alchemyCostOk(s, p, skill){
  var ops = skill && Array.isArray(skill.ops) ? skill.ops : [];
  for(var i = 0; i < ops.length; i++){
    var op = ops[i];
    if(op && op.t === 'special' && op.kind === 'alchemyConsume'){
      if(op.relaxed) continue;
      var need = clamp(int(op.amount, 1, 1, 5), 1, 5);
      var have = int(p.marks.pillAura, 0, 0, 8) + (s && s.bag ? int(s.bag[op.pillKey], 0, 0, 999) : 0);
      if(have < need) return false;
    }
  }
  return true;
}
function skillHasDamage(skill){
  return !!(skill && Array.isArray(skill.ops) && skill.ops.some(function(op){
    return op && (op.t === 'damage' || (op.t === 'special' && (op.kind === 'balanceStrike' || op.kind === 'detonate' || op.kind === 'companionStrike' || op.kind === 'purifyToPoison')));
  }));
}
function useSkill(s, b, skill){
  var p = b.player, e = b.enemy, c = ensure(s);
  if(!skill) return { ok:false, msg:'未找到这门技能' };
  var exCost = experimentCost(skill);
  var mpCost = exCost ? exCost.mp : clamp(int(skill.mp, 0, 0, 999), 0, 999);
  var spiritCost = exCost ? exCost.spirit : clamp(int(skill.spirit, 0, 0, 999), 0, 999);
  var cdBase = exCost ? exCost.cd : clamp(int(skill.cd, 0, 0, 9), 0, 9);
  if(skill.experiment){
    var block = experimentBlockReason(s, b, skill);
    if(!block.ok) return { ok:false, msg:block.reason || '触发条件未满足' };
  }
  if(p.mp < mpCost) return { ok:false, msg:'灵力不足（需 ' + mpCost + '）' };
  if(p.spirit < spiritCost) return { ok:false, msg:'神识不足（需 ' + spiritCost + '）' };
  if(num(p.cds[skill.id], 0) > 0) return { ok:false, msg:'「' + skill.name + '」尚在冷却（' + p.cds[skill.id] + ' 回合）' };
  if(!alchemyCostOk(s, p, skill)) return { ok:false, msg:'丹元与丹药不足，无法支付该技能消耗' };
  p.mp = clamp(p.mp - mpCost, 0, p.maxMp);
  p.spirit = clamp(p.spirit - spiritCost, 0, p.maxSpirit);
  var selfDamage = 0;
  if(exCost){
    if(exCost.hpPct > 0){
      selfDamage = Math.max(1, Math.round(p.maxHp * exCost.hpPct));
      applyRawLoss(b, p, selfDamage, { trueDamage:true, noReflect:true });
    }
    if(exCost.consumeMark) consumeMark(p, exCost.consumeMark.key, exCost.consumeMark.amount);
  }
  var tax = b.enemy.config && b.enemy.config.rules ? clamp(int(b.enemy.config.rules.cooldownTax, 0, 0, 2), 0, 2) : 0;
  if(cdBase > 0 || tax > 0) p.cds[skill.id] = clamp(cdBase + tax, 0, 11);
  if(skillHasDamage(skill) && p.charge > 0){
    b.actionCharge = 1 + p.charge * .45;
    p.charge = 0;
  }
  var level = skill.custom ? int(skill.level, 1, 1, 10) : skillLevel(s, skill.id);
  var ctx = { skill:skill, school:skill.school || 'sword', level:level, basic:false };
  var out = applyOps(b, p, e, skill.ops, ctx);
  if(exCost){
    if(!b.triggerUses || typeof b.triggerUses !== 'object') b.triggerUses = {};
    if(!b.turnTriggerUses || typeof b.turnTriggerUses !== 'object') b.turnTriggerUses = {};
    b.triggerUses[skill.id] = clamp(int(b.triggerUses[skill.id], 0, 0, 99) + 1, 0, 99);
    b.turnTriggerUses[skill.id + ':' + b.turn] = clamp(int(b.turnTriggerUses[skill.id + ':' + b.turn], 0, 0, 99) + 1, 0, 99);
    if(exCost.circulation === 'cycling' && exCost.trigger !== 'active'){
      p.mp = clamp(p.mp + 2, 0, p.maxMp); p.spirit = clamp(p.spirit + 1, 0, p.maxSpirit);
      addLog(b, 'good', '周天回环：触发成功，返还 2 灵力与 1 神识。');
    }
    if(exCost.backlash > 0 && p.hp > 1){
      var backlash = Math.max(1, Math.min(p.hp - 1, Math.round(p.maxHp * exCost.backlash)));
      applyRawLoss(b, p, backlash, { trueDamage:true, noReflect:true });
      selfDamage += backlash;
      if(s) s.heartDemon = clamp(int(s.heartDemon, 0, 0, 100) + 1, 0, 100);
      addLog(b, 'warn', '逆运反噬：「' + skill.name + '」令你额外承受 ' + backlash + ' 点伤害，心魔 +1。');
    }
  }
  p.lastSkill = skill.id;
  p.schoolUses[skill.school] = clamp(num(p.schoolUses[skill.school], 0) + 1, 0, 999);
  addLog(b, 'skill', '你施展「' + skill.name + '」' + (out.damage ? '，造成 ' + out.damage + ' 点伤害' : '') + (out.healed ? '，回复 ' + out.healed + ' 气血' : '') + '。');
  pushReplay(b, { action:'skill', skillId:skill.id, name:skill.name, school:skill.school, damage:out.damage, healed:out.healed, cost:{ mp:mpCost, spirit:spiritCost, hpPct:exCost ? exCost.hpPct : 0 }, selfDamage:selfDamage });
  return { ok:true, skill:skill.id, name:skill.name, damage:out.damage, healed:out.healed, selfDamage:selfDamage, effects:out.effects, cost:{ mp:mpCost, spirit:spiritCost } };
}
function pillInventory(s){
  var bag = s && s.bag ? s.bag : {};
  return ['healPill','qiPill','qingxinPill','pojiePill','fawuPill'].filter(function(k){ return int(bag[k], 0, 0, 999) > 0; });
}
function usePill(s, b, key){
  var p = b.player, bag = s.bag || (s.bag = {});
  if(p.pillsUsed >= p.maxPills) return { ok:false, msg:'本场丹药服用次数已达上限' };
  var order = key ? [key] : ['healPill','qiPill','pojiePill','qingxinPill','fawuPill'];
  var chosen = order.find(function(k){ return int(bag[k], 0, 0, 999) > 0; });
  if(!chosen) return { ok:false, msg:'囊中没有可服用的丹药' };
  bag[chosen] = Math.max(0, int(bag[chosen], 0, 0, 999) - 1);
  p.pillsUsed = clamp(p.pillsUsed + 1, 0, p.maxPills);
  var healed = 0, text = '';
  if(chosen === 'healPill'){
    healed = healActor(b, p, Math.round(p.maxHp * .3), .25, '回春丹');
    text = '你服下回春丹，回复 ' + healed + ' 气血（计入本场治疗上限）。';
  } else if(chosen === 'qiPill'){
    var mp = Math.min(18, p.maxMp - p.mp); p.mp += mp; p.spirit = clamp(p.spirit + 6, 0, p.maxSpirit);
    text = '你服下聚气散，回复 ' + mp + ' 灵力与 6 神识。';
  } else if(chosen === 'qingxinPill'){
    var cleared = cleanseNegative(b, p, 2, {});
    p.spirit = clamp(p.spirit + 12, 0, p.maxSpirit);
    text = '清心丹化开，清除 ' + cleared + ' 个异常并回复神识。';
  } else if(chosen === 'pojiePill'){
    var sh = Math.round(p.maxHp * .12); p.shield = Math.min(Math.ceil(p.maxHp * 1.5), p.shield + sh);
    addStatus(p, 'breakPill', 2, { value:.3 });
    text = '破界丹化成护盾 +' + sh + '，并暂时强化破招。';
  } else {
    p.shield = Math.min(Math.ceil(p.maxHp * 1.5), p.shield + Math.round(p.maxHp * .06));
    addStatus(p, 'pillAtk', 2, { mod:'atkPct', value:.16 });
    text = '法武丹入腹，2 回合攻击 +16%。';
  }
  addLog(b, 'good', text);
  pushReplay(b, { action:'pill', key:chosen, healed:healed });
  return { ok:true, action:'pill', pill:chosen, healed:healed, text:text };
}
function useWeapon(s, b){
  var p = b.player, e = b.enemy;
  if(num(p.cds.__weapon, 0) > 0) return { ok:false, msg:'神兵尚在祭炼，冷却 ' + p.cds.__weapon + ' 回合' };
  var stage = 0, name = '本命凡铁', active = '凡铁一击';
  try {
    if(root.V7Armory && s.v7Armory){
      stage = clamp(int(s.v7Armory.forgeStage, 0, 0, 3), 0, 3);
      var mv = root.V7Armory.moves ? root.V7Armory.moves(s) : null;
      if(mv){ name = mv.name || name; active = mv.active || active; stage = clamp(int(mv.stage, stage, 0, 3), 0, 3); }
    }
  } catch(_){}
  var heat = clamp(int(s.v7Armory && s.v7Armory.heat, 0, 0, 3) + 1, 0, 3);
  try { if(root.V7Armory && s.v7Armory) s.v7Armory.heat = heat; } catch(_){}
  var mult = 1.3 + stage * .18 + heat * .04;
  var res = dealDamage(b, p, e, { p:mult, scale:'atk', pierce:.28 + stage * .12, breakPower:1.35 }, { basic:true, school:'weapon' });
  if(p.hp > 1) applyRawLoss(b, p, 3, { trueDamage:true, noReflect:true });
  p.cds.__weapon = 2;
  addLog(b, 'skill', '神兵「' + name + '」施展「' + active + '」，造成 ' + res.damage + ' 点伤害。');
  pushReplay(b, { action:'weapon', name:name, move:active, damage:res.damage });
  return { ok:true, action:'weapon', damage:res.damage, name:name, text:'神兵「' + name + '」造成 ' + res.damage + ' 点伤害。' };
}

function actionArgs(a, b, c){
  if(typeof a === 'string'){
    if(b && typeof b === 'object' && (b.player || b.battle || b.id)) return { ref:b, action:a, payload:c || {} };
    return { ref:null, action:a, payload:b || {} };
  }
  if(a && typeof a === 'object') return { ref:a, action:String(b || ''), payload:c || {} };
  return { ref:null, action:String(a || ''), payload:b || {} };
}
function finishPlayerAction(s, b, logStart, response){
  response.logs = b.log.slice(Math.max(0, logStart));
  response.turn = b.turn;
  response.battle = b;
  if(b.over || checkBattleEnd(b)){
    response.over = true; response.status = b.status; response.result = b.result;
    response.win = !!(b.result && b.result.win);
    return response;
  }
  var p = b.player;
  if(p.extraTurns > 0){
    p.extraTurns = Math.max(0, p.extraTurns - 1);
    b.turnActions = 0;
    b.preview = b.enemy.intent;
    response.extraTurn = true; response.over = false; response.status = b.status;
    return response;
  }
  takeEnemyTurn(b);
  if(!b.over && !checkBattleEnd(b)) tickEndRound(b);
  if(!b.over && !checkBattleEnd(b)){
    b.turn += 1;
    if(b.turn > b.maxTurns){
      finishBattle(s, b, 'draw', 'maxTurns');
    } else {
      b.preview = planIntent(b);
    }
  }
  response.over = !!b.over;
  response.status = b.status;
  response.result = b.result || null;
  response.win = !!(b.result && b.result.win);
  response.turn = b.turn;
  response.battle = b;
  return response;
}
function action(s, a, b, c){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var args = actionArgs(a, b, c);
  var ref = args.ref, payload = args.payload || {};
  var battle = activeBattle(s, ref);
  if(!battle) return { ok:false, msg:'眼前没有进行中的战斗' };
  var stateObj = ensure(s);
  if(!battle.over) stateObj.battle = battle;
  if(battle.over) return { ok:false, msg:'这场战斗已经结束', result:battle.result, battle:battle };
  normalizeBattle(s, battle);
  var p = battle.player, e = battle.enemy, logStart = battle.log.length;
  var rawAct = String(args.action || '').toLowerCase();
  var aliases = {
    basic:'attack', attack:'attack', guard:'defend', defend:'defend', evade:'dodge', dodge:'dodge',
    focus:'charge', charge:'charge', interrupt:'break', break:'break', counterattack:'counter', counter:'counter',
    item:'pill', pill:'pill', artifact:'weapon', weapon:'weapon', escape:'flee', flee:'flee', burst:'burst'
  };
  var act = aliases[rawAct] || rawAct;
  var forcedSkill = '';
  if(!aliases[rawAct] && (findSkill(rawAct) || stateObj.customSkills[rawAct])){
    forcedSkill = rawAct; act = 'skill';
  }
  if(p.stun > 0){
    p.stun = Math.max(0, p.stun - 1);
    addLog(battle, 'warn', '你被定身，本回合无法出招。');
    pushReplay(battle, { action:'stunned' });
    return finishPlayerAction(s, battle, logStart, { ok:true, action:'stunned', text:'你被定身，本回合无法出招。' });
  }
  battle.sequence += 1; battle.acts += 1; battle.turnActions += 1;
  battle.actionCharge = 1;
  var response = { ok:false, action:act, damage:0, healed:0, text:'' };
  function fail(msg){ response.msg = msg; response.text = msg; return response; }
  if(act === 'attack'){
    if(p.charge > 0){ battle.actionCharge = 1 + p.charge * .45; p.charge = 0; }
    var school = mappedSchools(s)[0] || '';
    var hitA = dealDamage(battle, p, e, { p:1, scale:'atk' }, { basic:true, school:school });
    response.damage = hitA.damage;
    response.text = '你攻向' + e.name + '，造成 ' + hitA.damage + ' 点伤害。';
    addLog(battle, 'me', response.text);
    pushReplay(battle, { action:'attack', damage:hitA.damage });
  } else if(act === 'defend'){
    var addSh = Math.round(p.maxHp * .085 + statOf(battle, p, 'def') * .3);
    addSh = Math.min(Math.ceil(p.maxHp * 1.5) - p.shield, Math.max(0, addSh));
    p.shield += addSh; p.guard = Math.max(p.guard, 1);
    var mpA = Math.min(8, p.maxMp - p.mp); p.mp += mpA;
    var spA = Math.min(4, p.maxSpirit - p.spirit); p.spirit += spA;
    response.healed = 0;
    response.text = '你沉身守御：护盾 +' + addSh + '，下次受击减伤 45%，回复 ' + mpA + ' 灵力与 ' + spA + ' 神识。';
    addLog(battle, 'good', response.text);
    pushReplay(battle, { action:'defend', shield:addSh });
  } else if(act === 'dodge'){
    if(num(p.cds.__dodge, 0) > 0) return fail('身法尚未回气（冷却 ' + p.cds.__dodge + ' 回合）');
    if(p.mp < 5) return fail('灵力不足，无法施展闪避');
    if(battle.domain && (battle.domain.dodge === true || battle.domain.blockDodge)) return fail('当前领域封锁了闪避');
    p.mp -= 5; p.cds.__dodge = 2;
    var speedDiff = statOf(battle, p, 'speed') - statOf(battle, e, 'speed');
    p.evade = Math.max(p.evade, 1);
    p.evadeValue = clamp(.44 + speedDiff * .012, .2, .78);
    response.text = '你暂避锋芒，本回合闪避率约 ' + Math.round(p.evadeValue * 100) + '%。';
    addLog(battle, 'good', response.text);
    pushReplay(battle, { action:'dodge', evade:p.evadeValue });
  } else if(act === 'charge'){
    if(p.charge >= 3) return fail('蓄力已满，立刻出手才能释放这口气');
    p.charge = clamp(p.charge + 1, 0, 3);
    var cm = Math.min(8, p.maxMp - p.mp); p.mp += cm;
    var cs = Math.min(4, p.maxSpirit - p.spirit); p.spirit += cs;
    response.text = '你凝神蓄力（' + p.charge + '/3），下一次攻击或伤害技能的威力将额外提高。';
    addLog(battle, 'good', response.text);
    pushReplay(battle, { action:'charge', level:p.charge });
  } else if(act === 'break'){
    if(num(p.cds.__break, 0) > 0) return fail('破招尚在冷却（' + p.cds.__break + ' 回合）');
    if(p.mp < 6) return fail('灵力不足 6，无法凝聚破招');
    p.mp -= 6; p.cds.__break = 2;
    var bonus = hasStatus(p, 'breakPill') ? .35 : 0;
    if(p.charge > 0){ battle.actionCharge = 1 + p.charge * .45; p.charge = 0; }
    var hitB = dealDamage(battle, p, e, { p:1.02 + bonus, scale:'atk', ignoreDef:.55, breakPower:2.1 }, { basic:true, school:'weapon' });
    response.damage = hitB.damage;
    var broke = false;
    if(e.charging){
      broke = true; e.charging = false; e.chargeMove = null; e.cds.charge = Math.max(e.cds.charge || 0, 2);
      tryStun(battle, e, 1);
      exposeWeak(battle, (e.config.weakpoint && e.config.weakpoint.turns) || 2, (e.config.weakpoint && e.config.weakpoint.dmgMult) || 1.35);
    }
    if(battle.domain){
      addLog(battle, 'good', '破招撼动阵眼，领域「' + (battle.domain.name || '压制领域') + '」当场碎裂！');
      battle.domain = null; broke = true;
    }
    response.text = '你抢点破招，造成 ' + hitB.damage + ' 点伤害' + (broke ? '，成功打断蓄力或领域！' : '。');
    addLog(battle, 'me', response.text);
    pushReplay(battle, { action:'break', damage:hitB.damage, interrupted:broke });
  } else if(act === 'counter'){
    if(num(p.cds.__counter, 0) > 0) return fail('反击架势尚在冷却（' + p.cds.__counter + ' 回合）');
    if(p.mp < 6) return fail('灵力不足 6，无法稳住反击架势');
    p.mp -= 6; p.cds.__counter = 2;
    p.counter = { turns:1, scale:.72 }; p.guard = Math.max(p.guard, 1);
    var shC = Math.min(Math.ceil(p.maxHp * 1.5) - p.shield, Math.round(p.maxHp * .05));
    p.shield += Math.max(0, shC);
    response.text = '你摆出反击架势：本回合承伤降低，并在未被闪避时回敬对手。';
    addLog(battle, 'good', response.text);
    pushReplay(battle, { action:'counter' });
  } else if(act === 'pill'){
    var pill = usePill(s, battle, payload.key || payload.pill || '');
    if(!pill.ok) return fail(pill.msg || '服丹失败');
    response.pill = pill.pill; response.healed = pill.healed || 0; response.text = pill.text;
  } else if(act === 'weapon'){
    var wp = useWeapon(s, battle);
    if(!wp.ok) return fail(wp.msg || '神兵未成');
    response.damage = wp.damage || 0; response.text = wp.text;
  } else if(act === 'flee'){
    var fleeBlocked = e.config && e.config.rules && e.config.rules.noFlee;
    var chance = fleeBlocked ? 0 : clamp(.5 + (statOf(battle, p, 'speed') - statOf(battle, e, 'speed')) * .012 - (e.isBoss ? .28 : 0), .08, .9);
    var open09Flee = !!(battle.meta && /^open09\./.test(String(battle.meta.source || '')));
    var gotAway = chance > 0 && (open09Flee || roll(battle, 'flee') < chance);
    if(gotAway){
      var fr = finishBattle(s, battle, 'fled', 'escaped');
      response.ok = true;
      response.over = true; response.status = 'fled'; response.result = fr; response.battle = battle;
      response.text = '你抓住空隙遁走，成功脱离战斗（本次无胜者奖励）。';
      response.logs = battle.log.slice(Math.max(0, logStart));
      return response;
    }
    response.text = fleeBlocked ? e.name + '封锁了退路，无法逃跑！' : '遁走失败（成功率 ' + Math.round(chance * 100) + '%），对手趁机逼近！';
    response.action = 'flee';
    addLog(battle, 'warn', response.text);
    pushReplay(battle, { action:'flee', success:false, chance:chance });
  } else if(act === 'skill' || act === 'burst'){
    var wanted = forcedSkill || payload.skill || payload.skillId || payload.id || '';
    if(act === 'burst' && !wanted){
      var ult = availableSkills(s, battle).find(function(sk){
        return sk.ultimate && p.mp >= int(sk.mp, 0, 0, 999) && p.spirit >= int(sk.spirit, 0, 0, 999) && !num(p.cds[sk.id], 0);
      });
      wanted = ult ? ult.id : '';
    }
    var sk = canUseSkill(s, battle, wanted);
    if(!sk) return fail(wanted ? '你尚未掌握这门技能' : '当前没有可用的爆发神通');
    if(act === 'burst' && !sk.ultimate) return fail('「' + sk.name + '」不是终极神通，请改用普通技能出招');
    var used = useSkill(s, battle, sk);
    if(!used.ok) return fail(used.msg || '技能施展失败');
    response.action = act === 'burst' ? 'burst' : 'skill';
    response.skill = sk.id; response.skillName = sk.name;
    response.damage = used.damage; response.healed = used.healed;
    response.selfDamage = used.selfDamage || 0;
    response.cost = used.cost || null;
    response.text = '你施展「' + sk.name + '」' + (used.damage ? '，造成 ' + used.damage + ' 点伤害' : '') + (used.healed ? '，回复 ' + used.healed + ' 气血' : '') + '。';
  } else {
    return fail('没有这种战斗操作：' + rawAct);
  }
  response.ok = true;
  return finishPlayerAction(s, battle, logStart, response);
}

function autoChoose(s, b){
  var p = b.player, e = b.enemy;
  if(p.hp / Math.max(1, p.maxHp) < .42 && pillInventory(s).length && p.pillsUsed < p.maxPills && p.healedTotal < p.healCap * .8){
    return { action:'pill', payload:{ key:pillInventory(s).indexOf('healPill') >= 0 ? 'healPill' : '' } };
  }
  var burstDanger = e.charging || (e.intent && e.intent.type === 'burst');
  if(burstDanger){
    if(!num(p.cds.__break, 0) && p.mp >= 6) return { action:'break', payload:{} };
    if(!num(p.cds.__dodge, 0) && p.mp >= 5 && !(b.domain && (b.domain.dodge === true || b.domain.blockDodge))) return { action:'dodge', payload:{} };
    return { action:'defend', payload:{} };
  }
  if(hasStatus(e, 'bossReflect') && e.hp / Math.max(1, e.maxHp) > .18){
    if(!num(p.cds.__break, 0) && p.mp >= 6) return { action:'break', payload:{} };
    if(p.charge < 2 && p.mp < p.maxMp) return { action:'charge', payload:{} };
    return { action:'defend', payload:{} };
  }
  if(p.mp < 6){
    if(p.charge < 3) return { action:'charge', payload:{} };
    return { action:'attack', payload:{} };
  }
  var skills = availableSkills(s, b), best = null, bestScore = 105;
  skills.forEach(function(sk){
    var exCost = experimentCost(sk);
    var mpNeed = exCost ? exCost.mp : num(sk.mp, 0), spNeed = exCost ? exCost.spirit : num(sk.spirit, 0);
    if(num(p.cds[sk.id], 0) > 0 || p.mp < mpNeed || p.spirit < spNeed || !alchemyCostOk(s, p, sk)) return;
    if(sk.experiment && !experimentBlockReason(s, b, sk).ok) return;
    var score = -mpNeed * .35 - spNeed * .8, hasHeal = false, hasDamage = false;
    (sk.ops || []).forEach(function(op){
      if(!op) return;
      if(op.t === 'damage'){
        hasDamage = true;
        score += num(op.p, 1) * clamp(int(op.hits, 1, 1, 4), 1, 4) * 100;
        if(op.execute && e.hp / Math.max(1, e.maxHp) <= num(op.executeAt, .3)) score += 120;
        if(op.aoe && e.summoned.length) score += 90 * e.summoned.length;
      } else if(op.t === 'heal'){
        hasHeal = true;
        if(p.hp / Math.max(1, p.maxHp) < .78) score += num(op.pct, .12) * 230;
        else score -= 80;
      } else if(op.t === 'shield') score += num(op.pct, .1) * 90;
      else if(op.t === 'mark' && op.who === 'self') score += 22;
      else if(op.t === 'status' && op.who === 'enemy') score += 35;
      else if(op.t === 'special' && ['stun','conditionalStun','detonate','summon','wardRevive','extraTurn','balanceStrike','stealBuff','copyBuff'].indexOf(op.kind) >= 0) score += 45;
    });
    if(sk.ultimate) score += (e.hp / Math.max(1, e.maxHp) < .38 || p.spirit >= p.maxSpirit) ? 180 : -100;
    if(sk.school === 'alchemy' && hasHeal && p.hp / Math.max(1, p.maxHp) >= .78) score -= 60;
    if(hasDamage && p.charge > 0) score += p.charge * 35;
    score += unit(b.seed, b.id + '|ai|' + sk.id + '|' + b.turn) * 3;
    if(score > bestScore){ bestScore = score; best = sk; }
  });
  if(best) return { action:best.ultimate ? 'burst' : 'skill', payload:{ skill:best.id } };
  if(p.charge >= 2) return { action:'attack', payload:{} };
  return { action:'attack', payload:{} };
}
function autoStep(s, ref){
  var b = activeBattle(s, ref);
  if(!b) return { ok:false, msg:'眼前没有进行中的战斗' };
  if(b.over) return { ok:false, msg:'这场战斗已经结束', result:b.result };
  var choice = autoChoose(s, b);
  return action(s, b, choice.action, choice.payload);
}
function resolve(s, ref, opts){
  s = stateNow(s);
  opts = opts || {};
  var b = activeBattle(s, ref);
  if(!b) return { ok:false, msg:'眼前没有可结算的战斗' };
  if(b.over && b.result) return b.result;
  var limit = clamp(int(opts.maxActions, 260, 8, 400), 8, 400), steps = 0;
  var last = null;
  while(b && !b.over && steps < limit){
    last = autoStep(s, b);
    steps++;
    if(!last || !last.ok){
      return { ok:false, msg:(last && last.msg) || '自动战斗无法继续', battle:b, steps:steps };
    }
    b = activeBattle(s, null);
  }
  if(b && b.over && b.result) return b.result;
  if(last && last.result) return last.result;
  var c = ensure(s);
  if(c.battle){
    var capped = finishBattle(s, c.battle, 'draw', 'actionLimit');
    capped.steps = steps;
    return capped;
  }
  return { ok:false, msg:'自动战斗未在行动上限内结束', steps:steps, last:last };
}
function quickResolve(s, opts){
  s = stateNow(s);
  opts = clone(opts) || {};
  opts.mode = 'quick';
  var started = start(s, opts);
  if(!started.ok) return started;
  return resolve(s, started.battle, opts);
}
function quickBattle(s, opts){ return quickResolve(s, opts); }

function saveBattle(s, ref){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  var b = activeBattle(s, ref);
  if(!b) return { ok:false, msg:'当前没有可存档的战斗' };
  b.savedAt = nowMonth(s);
  c.battle = b;
  try { if(typeof root.saveState === 'function') root.saveState(); } catch(_){}
  return { ok:true, battleId:b.id, savedAt:b.savedAt, turn:b.turn, status:b.status };
}
function snapshotBattle(s, ref){
  var b = activeBattle(s, ref);
  return b ? JSON.stringify(b) : '';
}
function restoreBattle(s, jsonOrObj){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  var b = typeof jsonOrObj === 'string' ? (function(){ try { return JSON.parse(jsonOrObj); } catch(_){ return null; } })() : clone(jsonOrObj);
  if(!b || !b.player || !b.enemy) return { ok:false, msg:'战斗存档损坏' };
  normalizeBattle(s, b);
  if(b.over) return { ok:false, msg:'这场战斗已经结束，不能恢复为进行中' };
  if(c.battle && c.battle.status === 'active' && c.battle.id !== b.id && !s.__v10RestoreOk){
    return { ok:false, msg:'已有另一场进行中的战斗，先完成或放弃它' };
  }
  c.battle = b;
  return { ok:true, battle:b, id:b.id, resumed:true };
}
function loadBattle(s, id){
  s = stateNow(s);
  if(!s) return null;
  var c = ensure(s);
  if(c.battle && c.battle.status === 'active' && (!id || c.battle.id === id)) return c.battle;
  return null;
}
function abandonBattle(s){
  s = stateNow(s);
  var c = ensure(s);
  if(!c || !c.battle) return { ok:false, msg:'没有可放弃的战斗' };
  var b = c.battle;
  if(b.over) return { ok:false, msg:'战斗已经结束' };
  var result = finishBattle(s, b, 'fled', 'abandoned');
  return { ok:true, result:result };
}
function availableActions(s, ref){
  var b = activeBattle(s, ref);
  if(!b) return [];
  var p = b.player;
  var base = [
    { id:'attack', name:'普通攻击', kind:'basic', usable:true, desc:'稳定造成 100% 攻击伤害。' },
    { id:'defend', name:'防御', kind:'defense', usable:true, desc:'护盾、减伤 45%，并回复少量灵力与神识。' },
    { id:'dodge', name:'闪避', kind:'defense', usable:!p.cds.__dodge && p.mp >= 5 && !(b.domain && (b.domain.dodge === true || b.domain.blockDodge)), cd:p.cds.__dodge || 0, cost:{ mp:5 } },
    { id:'charge', name:'蓄力', kind:'focus', usable:p.charge < 3, desc:'积 1 层蓄力，强化下一次攻击或伤害技能。' },
    { id:'break', name:'破招', kind:'control', usable:!p.cds.__break && p.mp >= 6, cd:p.cds.__break || 0, cost:{ mp:6 }, desc:'打断蓄力与领域，制造弱点。' },
    { id:'counter', name:'反击', kind:'defense', usable:!p.cds.__counter && p.mp >= 6, cd:p.cds.__counter || 0, cost:{ mp:6 } },
    { id:'weapon', name:'神兵', kind:'weapon', usable:!p.cds.__weapon, cd:p.cds.__weapon || 0 },
    { id:'pill', name:'服丹', kind:'item', usable:p.pillsUsed < p.maxPills && pillInventory(s).length > 0, pills:pillInventory(s) },
    { id:'flee', name:'逃跑', kind:'escape', usable:true }
  ];
  availableSkills(s, b).forEach(function(sk){
    var exCost = experimentCost(sk);
    var mpNeed = exCost ? exCost.mp : num(sk.mp, 0), spNeed = exCost ? exCost.spirit : num(sk.spirit, 0);
    var cd = num(p.cds[sk.id], 0), mpOk = p.mp >= mpNeed, spOk = p.spirit >= spNeed, alOk = alchemyCostOk(s, p, sk);
    var block = sk.experiment ? experimentBlockReason(s, b, sk) : { ok:true };
    base.push({
      id:sk.id, name:sk.name, kind:sk.ultimate ? 'ultimate' : 'skill', school:sk.school,
      usable:!cd && mpOk && spOk && alOk && block.ok, cd:cd, cost:{ mp:mpNeed, spirit:spNeed },
      desc:block.ok ? sk.desc : (block.reason || sk.desc), ultimate:!!sk.ultimate, blockReason:block.ok ? '' : block.reason,
      experimental:!!sk.experiment, triggerCap:exCost ? exCost.triggerCap : 0, triggerUses:b.triggerUses ? int(b.triggerUses[sk.id], 0, 0, 99) : 0
    });
  });
  return base;
}

function insightNow(s){ return Math.max(num(s && s.insight, 0), num(s && s.karma && s.karma.insight, 0)); }
function spendInsight(s, amount){
  amount = Math.max(0, int(amount, 0, 0, 100));
  if(insightNow(s) < amount) return false;
  if(amount){
    var next = Math.max(0, Math.round(insightNow(s) - amount));
    s.karma = s.karma && typeof s.karma === 'object' ? s.karma : {};
    s.karma.insight = next; s.insight = next;
  }
  return true;
}
function learn(s, schoolId, skillId, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), sk = findSkill(skillId);
  if(!sk) return { ok:false, msg:'没有这门基础功法' };
  if(sk.school !== schoolId) return { ok:false, msg:'功法与流派不匹配' };
  var row = c.schools[schoolId];
  if(row.learned[skillId]) return { ok:true, already:true, skill:sk, school:row };
  var req = sk.ultimate ? 3 : Math.max(0, sk.tier - 1);
  if(!opts.free && !opts.force && row.affinity < req) return { ok:false, msg:'流派感悟不足，需亲和 ' + req + '（当前 ' + row.affinity + '）' };
  var cost = opts.free || opts.force ? 0 : Math.max(0, sk.tier - 1) + (sk.ultimate ? 1 : 0);
  if(!spendInsight(s, cost)) return { ok:false, msg:'悟性不足，学习需 ' + cost + ' 点' };
  row.learned[skillId] = { level:1, at:nowMonth(s) };
  if(c.loadout.length < 12 && c.loadout.indexOf(skillId) < 0) c.loadout.push(skillId);
  return { ok:true, skill:sk, school:row, cost:cost, text:'领悟「' + sk.name + '」。' };
}
function learnAll(s, schoolId){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), row = c.schools[schoolId];
  if(!row) return { ok:false, msg:'没有这个流派' };
  row.affinity = 5;
  var learned = [];
  skillList().forEach(function(sk){
    if(sk.school !== schoolId) return;
    if(!row.learned[sk.id]) row.learned[sk.id] = { level:1, at:nowMonth(s) };
    if(c.loadout.length < 12 && c.loadout.indexOf(sk.id) < 0) c.loadout.push(sk.id);
    learned.push(sk.id);
  });
  return { ok:true, school:schoolId, affinity:row.affinity, learned:learned };
}
function practice(s, schoolId, amount){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), row = c.schools[schoolId];
  if(!row) return { ok:false, msg:'没有这个流派' };
  var add = clamp(int(amount, 1, 1, 50), 1, 50);
  row.xp = clamp(row.xp + add, 0, MAX_INT);
  var before = row.affinity;
  row.affinity = Math.max(row.affinity, Math.min(5, 1 + Math.floor(row.xp / 5)));
  return { ok:true, school:schoolId, xp:row.xp, affinity:row.affinity, up:row.affinity > before };
}
function setLoadout(s, ids){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), out = [];
  (Array.isArray(ids) ? ids : []).forEach(function(id){
    if(out.length >= 12 || out.indexOf(id) >= 0) return;
    var sk = findSkill(id) || c.customSkills[id];
    if(!sk) return;
    if(!c.customSkills[id] && !(c.schools[sk.school] && c.schools[sk.school].learned[id])) return;
    out.push(id);
  });
  if(!out.length) return { ok:false, msg:'至少装备一门已领悟功法' };
  c.loadout = out;
  return { ok:true, loadout:out.slice(), text:'已调整战斗功法栏。' };
}

function sourceSkill(s, id){
  var c = ensure(s), sk = findSkill(id) || c.customSkills[id];
  if(!sk) return null;
  if(c.customSkills[id]) return sk;
  var row = c.schools[sk.school];
  return row && row.learned[id] ? sk : null;
}
function sanitizeOps(ops){
  if(!Array.isArray(ops)) return [];
  return ops.slice(0, 8).filter(function(op){ return op && typeof op === 'object'; }).map(function(op){
    var out = clone(op) || {};
    delete out.__proto__;
    return out;
  });
}
function combineOps(sources, opts){
  opts = opts || {};
  var ops = [], damageAdded = false, seen = {};
  sources.forEach(function(sk, index){
    (sk.ops || []).forEach(function(op){
      if(!op || ops.length >= 7) return;
      if(op.t === 'damage' && !damageAdded){
        var copy = clone(op);
        copy.p = clamp(num(op.p, 1) + .08 * Math.max(0, sources.length - 1) + (opts.mutated ? .14 : 0), .6, 2.4);
        if(sources.length > 1) copy.hits = clamp(int(op.hits, 1, 1, 3), 1, 3);
        ops.push(copy); damageAdded = true;
      } else if(op.t !== 'damage' && ops.length < 6){
        var key = op.t + '|' + (op.id || op.key || op.kind || op.who || '');
        if(seen[key]) return;
        seen[key] = true;
        var other = clone(op);
        if(other.t === 'heal') other.pct = clamp(num(other.pct, .1) * (opts.mutated ? 1.12 : 1), .03, .3);
        if(other.t === 'shield') other.pct = clamp(num(other.pct, .1) * (opts.mutated ? 1.12 : 1), .03, .3);
        ops.push(other);
      }
    });
  });
  if(!damageAdded) ops.unshift({ t:'damage', p:opts.mutated ? 1.28 : 1.12, hits:1, scale:'atk' });
  return ops.slice(0, 8);
}
function createCustom(s, spec, opts){
  s = stateNow(s); opts = opts || {}; spec = spec || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), school = schoolMap()[spec.school] ? spec.school : 'sword';
  var name = String(spec.name || opts.name || ('自创·' + (SCHOOL_WORDS[school] || '道') + '诀')).trim().slice(0, 24);
  if(name.length < 2) return { ok:false, msg:'请为原创神通取一个至少两字的名字' };
  var ops = sanitizeOps(spec.ops);
  if(!ops.length) return { ok:false, msg:'原创神通至少需要一条真实战斗效果' };
  c.seqTech += 1;
  var id = 'custom_' + c.seqTech;
  while(c.customSkills[id]){ c.seqTech += 1; id = 'custom_' + c.seqTech; }
  var ultimate = !!(spec.ultimate || opts.ultimate);
  var skill = {
    id:id, school:school, name:name, tier:ultimate ? 4 : 3, mp:ultimate ? 20 : 10,
    spirit:ultimate ? 26 : 4, cd:ultimate ? 4 : 2, desc:String(spec.desc || ('自创神通，融合 ' + ((spec.traits || []).join('、') || '诸家妙法') + '。')).slice(0, 180),
    ops:ops, tags:['custom'].concat(spec.traits || []), ultimate:ultimate, custom:true,
    level:1, mutated:!!spec.mutated, traits:(spec.traits || []).slice(0, 6), createdAt:nowMonth(s)
  };
  if(spec.experiment && typeof spec.experiment === 'object' && !Array.isArray(spec.experiment)){
    var ex = clone(spec.experiment) || {};
    ex.foundation = String(ex.foundation || spec.foundation || school).slice(0, 24);
    ex.circulation = String(ex.circulation || spec.circulation || 'steady').slice(0, 24);
    ex.trigger = String(ex.trigger || spec.trigger || 'active').slice(0, 32);
    ex.triggerCap = int(ex.triggerCap, 3, 1, 5);
    ex.triggerPerTurn = 1;
    ex.improvements = int(ex.improvements, 0, 0, 3);
    ex.stabilized = !!ex.stabilized;
    ex.backlash = clamp(num(ex.backlash, 0), 0, .3);
    if(ex.costSpec && typeof ex.costSpec === 'object'){
      ex.costSpec = { mp:int(ex.costSpec.mp, 4, 0, 99), spirit:int(ex.costSpec.spirit, 0, 0, 99), cd:int(ex.costSpec.cd, 1, 1, 9), hpPct:clamp(num(ex.costSpec.hpPct, 0), 0, .3), consumeMark:ex.costSpec.consumeMark && ex.costSpec.consumeMark.key ? { key:String(ex.costSpec.consumeMark.key).slice(0, 24), amount:int(ex.costSpec.consumeMark.amount, 1, 1, 5) } : null };
    } else ex.costSpec = null;
    skill.experiment = ex;
    skill.foundation = ex.foundation; skill.circulation = ex.circulation; skill.trigger = ex.trigger;
    skill.costSpec = ex.costSpec; skill.improvements = ex.improvements;
    if(ex.costSpec){ skill.mp = ex.costSpec.mp; skill.spirit = ex.costSpec.spirit; skill.cd = ex.costSpec.cd; }
    skill.sourceIds = (spec.sourceIds || []).slice(0, 4);
  }
  c.customSkills[id] = skill;
  c.loadout = c.loadout.slice(0, 11).concat([id]);
  c.techniques.push({ id:'tech_' + id, skillId:id, name:name, school:school, sourceIds:(spec.sourceIds || []).slice(), traits:skill.traits.slice(), mutated:!!spec.mutated, ultimate:ultimate, level:1, at:nowMonth(s) });
  trimMap(c.customSkills, 32);
  c.techniques = c.techniques.slice(-32);
  return { ok:true, skill:skill, id:id, text:'创出原创神通「' + name + '」，已自动装入功法栏。' };
}
function deduce(s, sourceIds, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  var ids = (Array.isArray(sourceIds) ? sourceIds : [sourceIds]).filter(function(x, i, arr){ return typeof x === 'string' && arr.indexOf(x) === i; }).slice(0, 3);
  if(ids.length < 2) return { ok:false, msg:'推演至少需要组合两门已领悟功法' };
  var sources = ids.map(function(id){ return sourceSkill(s, id); });
  if(sources.some(function(x){ return !x; })) return { ok:false, msg:'只能推演已领悟的功法' };
  var cost = opts.free ? 0 : ids.length - 1;
  if(!spendInsight(s, cost)) return { ok:false, msg:'悟性不足，推演需 ' + cost + ' 点' };
  var risk = clamp(num(opts.risk, .28), 0, .75);
  c.seqTech += 1;
  var seq = c.seqTech;
  var rollValue = unit(seedOf(s), 'deduce|' + seq + '|' + ids.join('|') + '|' + risk + '|' + nowMonth(s));
  var traits = [];
  sources.forEach(function(sk){ traits.push(sk.name); if(sk.school && traits.indexOf(sk.school) < 0) traits.push(sk.school); });
  var baseName = String(opts.name || (sources[0].name.slice(0, 5) + '·' + sources[1].name.slice(0, 5) + '合')).slice(0, 24);
  if(rollValue < risk * .24){
    s.heartDemon = clamp(int(s.heartDemon, 0, 0, 100) + 6, 0, 100);
    s.hp = Math.max(1, int(s.hp, 100, 1, MAX_INT) - Math.max(1, Math.round(int(s.hp, 100, 1, MAX_INT) * .08)));
    c.injuredUntil = Math.max(c.injuredUntil, nowMonth(s) + 2);
    c.techniques.push({ id:'deviation_' + seq, name:baseName, school:sources[0].school, sourceIds:ids.slice(), status:'deviation', at:nowMonth(s) });
    return { ok:true, outcome:'deviation', risk:risk, roll:rollValue, text:'推演失控，走火入魔！心魔 +6、气血受损，需调养两月。', costs:['心魔 +6','气血受损','调养两月'] };
  }
  if(rollValue < risk * .48){
    var mutatedOps = combineOps(sources, { mutated:true });
    var madeM = createCustom(s, { name:baseName + '·变', school:sources[0].school, ops:mutatedOps, sourceIds:ids, traits:traits, mutated:true, ultimate:!!opts.ultimate, desc:'高风险推演产生的特殊变异神通，效果高于常规融合。' });
    if(madeM.ok) madeM.outcome = 'mutation';
    madeM.risk = risk; madeM.roll = rollValue;
    if(madeM.ok) madeM.text = '推演意外变异：「' + madeM.skill.name + '」威力提升并自动入栏！';
    return madeM;
  }
  if(rollValue < risk){
    var lostOps = combineOps(sources, {});
    var lost = {
      id:'lost_' + seq, name:baseName + '·遗篇', school:sources[0].school, sourceIds:ids.slice(), traits:traits,
      ops:lostOps, ultimate:!!opts.ultimate || sources.some(function(x){ return x.ultimate; }),
      risk:risk, at:nowMonth(s)
    };
    c.lostSkills.push(lost); c.lostSkills = c.lostSkills.slice(-24);
    return { ok:true, outcome:'lost', risk:risk, roll:rollValue, lost:lost, text:'推演触及失传壁垒：「' + lost.name + '」只留下失落残意，需补全残卷才能重现。' };
  }
  var customOps = combineOps(sources, {});
  var made = createCustom(s, { name:baseName, school:sources[0].school, ops:customOps, sourceIds:ids, traits:traits, ultimate:!!opts.ultimate });
  made.outcome = 'success'; made.risk = risk; made.roll = rollValue;
  if(made.ok) made.text = '推演成功，创出「' + made.skill.name + '」！';
  return made;
}
function renameCustom(s, id, name){
  s = stateNow(s); var c = ensure(s), sk = c.customSkills[id];
  name = String(name || '').trim().slice(0, 24);
  if(!sk) return { ok:false, msg:'没有这门原创神通' };
  if(name.length < 2) return { ok:false, msg:'名称至少两字' };
  sk.name = name;
  c.techniques.forEach(function(t){ if(t.skillId === id) t.name = name; });
  return { ok:true, id:id, name:name };
}

function comprehend(s, schoolId, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), row = c.schools[schoolId];
  if(!row) return { ok:false, msg:'没有这个流派' };
  var pool = skillList().filter(function(sk){
    return sk.school === schoolId && !row.learned[sk.id] && sk.tier <= Math.min(3, row.affinity + 1) && (!sk.ultimate || row.affinity >= 3);
  });
  if(pool.length){
    var pick = pool[hash(seedOf(s) + '|comprehend|' + c.seqTech + '|' + schoolId) % pool.length];
    if(!opts.free && !spendInsight(s, 1)) return { ok:false, msg:'领悟需 1 点悟性' };
    row.learned[pick.id] = { level:1, at:nowMonth(s) };
    if(c.loadout.length < 12 && c.loadout.indexOf(pick.id) < 0) c.loadout.push(pick.id);
    c.seqTech += 1;
    c.techniques.push({ id:'tech_' + c.seqTech, skillId:pick.id, name:pick.name, school:schoolId, sourceIds:[pick.id], status:'comprehended', at:nowMonth(s) });
    return { ok:true, outcome:'learned', skill:pick, text:'静心领悟，习得「' + pick.name + '」。' };
  }
  if(!opts.free && !spendInsight(s, 1)) return { ok:false, msg:'补全残卷线索需 1 点悟性' };
  c.seqTech += 1;
  var schoolSkills = skillList().filter(function(sk){ return sk.school === schoolId; });
  var a = schoolSkills[hash(seedOf(s) + '|frag-a|' + c.seqTech) % schoolSkills.length];
  var b = schoolSkills[hash(seedOf(s) + '|frag-b|' + c.seqTech) % schoolSkills.length];
  var id = 'frag_' + c.seqTech;
  var fragment = {
    id:id, name:(a.name.slice(0, 4) + '残卷'), school:schoolId, parts:0, need:3,
    sourceIds:[a.id, b.id], ops:combineOps([a, b], {}), traits:[a.name, b.name], at:nowMonth(s)
  };
  c.fragments[id] = fragment;
  return { ok:true, outcome:'fragment', fragment:fragment, text:'本流派已知功法均已掌握，只寻得「' + fragment.name + '」，还需补全 3 段。' };
}
function repair(s, fragmentId, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), frag = c.fragments[fragmentId];
  if(!frag) return { ok:false, msg:'没有这张残卷' };
  if(!opts.free && !spendInsight(s, 1)) return { ok:false, msg:'补全残卷需 1 点悟性' };
  frag.parts = clamp(int(frag.parts, 0, 0, 9) + clamp(int(opts.parts, 1, 1, 3), 1, 3), 0, frag.need);
  if(frag.parts < frag.need) return { ok:true, repaired:false, fragment:frag, text:'残卷补至 ' + frag.parts + '/' + frag.need + '，尚缺 ' + (frag.need - frag.parts) + ' 段。' };
  var made = createCustom(s, {
    name:opts.name || frag.name.replace(/残卷$/, '完整篇'), school:frag.school, ops:frag.ops,
    sourceIds:frag.sourceIds, traits:frag.traits, experiment:frag.experiment || null,
    desc:'由残卷补全而成的原创神通。'
  });
  if(made.ok){ delete c.fragments[fragmentId]; made.repaired = true; made.fragmentId = fragmentId; made.text = '残卷补全，重现神通「' + made.skill.name + '」！'; }
  return made;
}
function upgradeSkill(s, skillId, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), custom = c.customSkills[skillId], base = findSkill(skillId);
  if(!custom && !base) return { ok:false, msg:'没有这门功法' };
  if(!custom && !(c.schools[base.school] && c.schools[base.school].learned[skillId])) return { ok:false, msg:'尚未领悟这门功法' };
  var level = custom ? int(custom.level, 1, 1, 10) : skillLevel(s, skillId);
  if(level >= 10) return { ok:false, msg:'已升至最高重' };
  var stones = opts.free ? 0 : 40 * level, insight = opts.free ? 0 : 1;
  if(int(s.stones, 0, 0, MAX_INT) < stones) return { ok:false, msg:'升阶需灵石 ' + stones };
  if(!spendInsight(s, insight)) return { ok:false, msg:'升阶需 1 点悟性' };
  s.stones = Math.max(0, int(s.stones, 0, 0, MAX_INT) - stones);
  if(custom){
    custom.level = level + 1;
    c.techniques.forEach(function(t){ if(t.skillId === skillId) t.level = custom.level; });
  } else c.skillLevels[skillId] = level + 1;
  return { ok:true, skillId:skillId, level:level + 1, cost:{ stones:stones, insight:insight }, text:'「' + (custom ? custom.name : base.name) + '」升至 ' + (level + 1) + ' 重，实战威力提高 8%。' };
}
function recoverLost(s, lostId, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), idx = c.lostSkills.findIndex(function(x){ return x.id === lostId; });
  if(idx < 0) return { ok:false, msg:'没有这卷失传残意' };
  var row = c.lostSkills[idx], stones = opts.free ? 0 : 100;
  if(int(s.stones, 0, 0, MAX_INT) < stones) return { ok:false, msg:'重现失传神通需灵石 ' + stones };
  if(!spendInsight(s, opts.free ? 0 : 2)) return { ok:false, msg:'重现失传神通需 2 点悟性' };
  s.stones = Math.max(0, int(s.stones, 0, 0, MAX_INT) - stones);
  var made = createCustom(s, { name:opts.name || row.name.replace(/·遗篇$/, '·重现'), school:row.school, ops:row.ops, sourceIds:row.sourceIds, traits:row.traits, ultimate:!!row.ultimate, desc:'由失传残意重现的原创神通。' });
  if(!made.ok) return made;
  c.lostSkills.splice(idx, 1);
  made.recovered = true; made.text = '失传神通「' + made.skill.name + '」重现于世！';
  return made;
}
function techniques(s){
  var c = ensure(s);
  return {
    schools:schoolList().map(function(def){ return Object.assign({}, def, { affinity:c.schools[def.id].affinity, learned:Object.keys(c.schools[def.id].learned), skills:skillList().filter(function(sk){ return sk.school === def.id; }).map(function(sk){ return Object.assign({}, sk, { learned:!!c.schools[def.id].learned[sk.id], level:skillLevel(s, sk.id) }); }) }); }),
    custom:Object.keys(c.customSkills).map(function(id){ return clone(c.customSkills[id]); }),
    fragments:Object.keys(c.fragments).map(function(id){ return clone(c.fragments[id]); }),
    lost:c.lostSkills.map(function(x){ return Object.assign({}, clone(x), { ops:undefined }); }),
    loadout:c.loadout.slice()
  };
}

function hasArrayFacility(s){
  try {
    var f = s && s.v7Cave && Array.isArray(s.v7Cave.facilities) ? s.v7Cave.facilities : [];
    return f.some(function(x){ return x && (x.id === 'array' || x.id === 'hushan' || /阵/.test(String(x.name || ''))); });
  } catch(_){ return false; }
}
function hasGuardian(s){
  try {
    if(s.v9Sect && Array.isArray(s.v9Sect.disciples) && s.v9Sect.disciples.some(function(x){ return x && x.alive !== false; })) return true;
    if(s.v10Sect && s.v10Sect.sect) return true;
    if(s.v9Crew && typeof s.v9Crew.support === 'function') return num(s.v9Crew.support(s).guard, 0) > 0;
  } catch(_){}
  return false;
}
function hasTribulationTechnique(s, want){
  var c = ensure(s);
  if(typeof want === 'string' && want.length){
    var sk = findSkill(want) || c.customSkills[want];
    if(!sk || !sk.ultimate) return false;
    return !!c.customSkills[want] || !!(c.schools[sk.school] && c.schools[sk.school].learned[want]);
  }
  if(Object.keys(c.customSkills).some(function(id){ return c.customSkills[id].ultimate; })) return true;
  return skillList().some(function(sk){ return sk.ultimate && c.schools[sk.school] && c.schools[sk.school].learned[sk.id]; });
}
function prepareTribulation(s, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), consume = opts.consume !== false;
  var formation = !!opts.formation;
  if(formation && consume && !hasArrayFacility(s)){
    if(int(s.stones, 0, 0, MAX_INT) >= 30) s.stones = int(s.stones, 0, 0, MAX_INT) - 30;
    else formation = false;
  }
  var wantPills = clamp(int(opts.pills, 0, 0, 3), 0, 3), pills = 0;
  if(wantPills > 0){
    s.bag = s.bag || {};
    if(consume){
      var have = int(s.bag.healPill, 0, 0, 999);
      pills = Math.min(wantPills, have);
      s.bag.healPill = Math.max(0, have - pills);
    } else pills = wantPills;
  }
  var guardian = opts.guardian === undefined ? hasGuardian(s) : !!opts.guardian;
  var techniqueWanted = opts.technique === undefined ? hasTribulationTechnique(s) : opts.technique;
  var technique = hasTribulationTechnique(s, techniqueWanted);
  var bonus = (formation ? .12 : 0) + pills * .045 + (guardian ? .12 : 0) + (technique ? .12 : 0);
  var prep = {
    formation:formation, pills:pills, guardian:guardian, technique:technique,
    bonus:clamp(bonus, 0, .55), reduction:clamp((formation ? .1 : 0) + (guardian ? .08 : 0), 0, .25),
    createdAt:nowMonth(s)
  };
  c.tribulationPrep = prep;
  return { ok:true, prep:prep, text:'渡劫准备完成：布阵 ' + (formation ? '有' : '无') + '，丹药 ' + pills + ' 枚，护道 ' + (guardian ? '有' : '无') + '，特殊功法 ' + (technique ? '有' : '无') + '。' };
}
function tribulationPhases(s, seed){
  var qs = [
    { q:'天道问：修行只为长生，你可认？', choices:['长生可贵，但我不想踩着无辜者活','若必须无情，这道不修也罢','我认，但我仍会守住自己的底线'], correct:2 },
    { q:'心魔问：若重来一世，你可愿放下眼前执念？', choices:['放下不是忘记，我带着它继续走','执念即我，绝不放','先看清代价，再决定放不放'], correct:0 },
    { q:'因果问：昔日受你恩惠之人反手伤你，如何处之？', choices:['以牙还牙，立刻清算','先问缘由，再定因果','善恶一笔勾销，从此陌路'], correct:1 }
  ];
  var q = qs[hash(seed + '|question') % qs.length];
  return [
    { id:'thunder', name:'第一重 · 雷劫蓄势', kind:'thunder', progress:0, need:100, threat:0, text:'雷云压顶，稳住护体灵光并寻找雷眼。' },
    { id:'heart', name:'第二重 · 心魔幻境', kind:'heart', progress:0, need:100, threat:0, text:'心魔化作旧日执念，需以本心作答。', question:q.q, choices:q.choices, correct:-1 },
    { id:'question', name:'第三重 · 天道问心', kind:'question', progress:0, need:100, threat:0, text:q.q, choices:q.choices, correct:q.correct },
    { id:'special', name:'第四重 · 特殊雷劫', kind:'special', progress:0, need:100, threat:0, text:'雷劫异变成紫霄劫火，蓄力与阵法都要用在刀口。' },
    { id:'defy', name:'第五重 · 逆天突破', kind:'final', progress:0, need:100, threat:0, text:'天门闭合，唯有正面撞开最后一道枷锁。' }
  ];
}
function startTribulation(s, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  if(c.tribulation && c.tribulation.status === 'active') return { ok:false, active:true, tribulation:c.tribulation, msg:'已有一场渡劫正在进行' };
  var prepRes = opts.prepare || !c.tribulationPrep ? prepareTribulation(s, opts) : { ok:true, prep:c.tribulationPrep };
  var prep = prepRes.prep;
  c.seqTech += 1;
  var seed = seedOf(s) + '|trib|' + c.seqTech + '|' + nowMonth(s);
  var t = {
    id:'trib_' + c.seqTech, status:'active', phaseIndex:0, phase:1, total:5,
    phases:tribulationPhases(s, seed), hp:100, threat:0, mitigation:0, steps:0,
    prep:prep, seed:seed, startedAt:nowMonth(s), allowSanxian:!!opts.allowSanxian,
    apply:opts.apply !== false, harsh:opts.harsh !== false, usedFormation:false, usedTechnique:false,
    prepPillsLeft:int(prep.pills, 0, 0, 3), log:[], result:null,
    difficulty:clamp(1 + int(s.realm, 0, 0, 8) * .075 + num(opts.difficulty, 0), .8, 2.4)
  };
  t.log.push('开始渡劫：' + t.total + ' 重天劫，准备加成 ' + Math.round(prep.bonus * 100) + '%。');
  c.tribulation = t;
  if(opts.auto === true) return resolveTribulation(s, opts);
  return { ok:true, tribulation:t, id:t.id, status:t.status };
}

function tribulationFail(s, t, reason){
  var c = ensure(s), harsh = !!t.harsh && t.phaseIndex >= 2;
  var outcome = 'injury', costs = [];
  var baseHp = Math.max(1, int(s.hp, 100, 1, MAX_INT));
  s.heartDemon = clamp(int(s.heartDemon, 0, 0, 100) + (harsh ? 7 : 4), 0, 100);
  s.hp = Math.max(1, Math.round(baseHp * (harsh ? .45 : .65)));
  c.injuredUntil = Math.max(c.injuredUntil, nowMonth(s) + (harsh ? 3 : 2));
  costs.push('气血大损', '心魔上涨', '需调养');
  if(t.allowSanxian && t.phaseIndex >= 3){
    outcome = 'sanxian';
    c.sanxian = { active:true, stable:false, at:nowMonth(s), realm:int(s.realm, 0, 0, 8), school:mappedSchools(s)[0] || 'sword' };
    costs.push('转修散仙（可恢复）');
  } else if(harsh){
    outcome = 'realmDamage';
    c.realmDamage = clamp(c.realmDamage + 1, 0, 9);
    if(int(s.layer, 1, 1, 9) > 1) s.layer = int(s.layer, 1, 1, 9) - 1;
    else if(int(s.realm, 0, 0, 8) > 0){ s.realm = int(s.realm, 0, 0, 8) - 1; s.layer = 9; }
    costs.push('境界受损', '修为跌落');
  }
  t.status = 'failed'; t.result = {
    ok:true, success:false, status:'failed', outcome:outcome, reason:reason || 'tribulationFailed',
    phase:t.phaseIndex + 1, total:t.total, steps:t.steps, costs:costs,
    recovery:['rest','pill','guardian','reforge','insight'].concat(c.sanxian && c.sanxian.active ? ['sanxian'] : []),
    text:outcome === 'sanxian' ? '渡劫失败，境界崩散，你转修散仙保住性命；仍可稳固根基后恢复。' :
      outcome === 'realmDamage' ? '渡劫失败，境界受损并留下道伤；需调养与重铸根基。' :
      '渡劫失败，你保住性命但身受重伤，需调养后再试。'
  };
  t.log.push(t.result.text);
  c.lastTribulation = clone(t);
  c.tribulation = null;
  return t.result;
}
function tribulationSuccess(s, t){
  var c = ensure(s), before = { realm:int(s.realm, 0, 0, 8), layer:int(s.layer, 1, 1, 9) };
  if(t.apply){
    if(before.layer >= 9){
      if(before.realm < 8){ s.realm = before.realm + 1; s.layer = 1; }
      else {
        c.sanxian = c.sanxian && c.sanxian.active ? c.sanxian : { active:true, stable:true, at:nowMonth(s), realm:8, school:mappedSchools(s)[0] || 'sword' };
        c.sanxian.stable = true;
      }
    } else s.layer = before.layer + 1;
  }
  s.heartDemon = Math.max(0, int(s.heartDemon, 0, 0, 100) - 5);
  s.hp = baseStats(s).maxHp;
  var gains = ['境界突破：' + before.realm + '重' + before.layer + '层 → ' + int(s.realm, 0, 0, 8) + '重' + int(s.layer, 1, 1, 9) + '层', '悟性 +2'];
  addInsightState(s, 2);
  var stones = 60 + before.realm * 20;
  s.stones = clamp(int(s.stones, 0, 0, MAX_INT) + stones, 0, MAX_INT);
  gains.push('灵石 +' + stones);
  var honor = { id:'trib_' + t.id, name:'渡劫成功·' + before.realm + '重' + before.layer + '层', at:nowMonth(s), realm:int(s.realm, 0, 0, 8), layer:int(s.layer, 1, 1, 9) };
  if(!c.honors.some(function(x){ return x.id === honor.id; })) c.honors.push(honor);
  c.honors = c.honors.slice(-30);
  c.realmDamage = Math.max(0, c.realmDamage - 1);
  t.status = 'success'; t.result = {
    ok:true, success:true, status:'success', outcome:'breakthrough', phase:t.total, total:t.total,
    steps:t.steps, gains:gains, before:before, after:{ realm:int(s.realm, 0, 0, 8), layer:int(s.layer, 1, 1, 9) },
    text:'五重天劫尽数渡过，境界突破！'
  };
  t.log.push(t.result.text);
  c.lastTribulation = clone(t);
  c.tribulation = null;
  return t.result;
}
function tribulationAction(s, action, payload){
  s = stateNow(s); payload = payload || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), t = c.tribulation;
  if(!t || t.status !== 'active') return { ok:false, msg:'当前没有进行中的渡劫' };
  var phase = t.phases[t.phaseIndex], act = String(action || '').toLowerCase(), diff = num(t.difficulty, 1);
  var text = '', ok = true;
  t.steps += 1;
  if(act === 'guard' || act === 'defend'){
    t.mitigation = clamp(t.mitigation + 20 + num(t.prep.bonus, 0) * 25, 0, 80);
    t.threat = Math.max(0, t.threat - 7);
    text = '你稳住道心，结成护体灵光（减伤蓄势 +' + Math.round(t.mitigation) + '）。';
  } else if(act === 'strike' || act === 'attack'){
    var gain = 25 + num(t.prep.bonus, 0) * 34 + (c.schools[mappedSchools(s)[0]] ? c.schools[mappedSchools(s)[0]].affinity * 1.5 : 0);
    phase.progress = clamp(phase.progress + Math.round(gain), 0, phase.need + 40);
    t.threat = clamp(t.threat + Math.round(11 * diff * (1 - num(t.prep.reduction, 0))), 0, 130);
    t.hp = clamp(t.hp - Math.max(1, Math.round(4 * diff)), 1, 100);
    text = '你迎着天威出手，击散一截劫云（进度 ' + phase.progress + '%）。';
  } else if(act === 'pill'){
    var left = int(t.prepPillsLeft, int(t.prep.pills, 0), 0, 3);
    if(left > 0){ t.prepPillsLeft = left - 1; }
    else {
      s.bag = s.bag || {};
      if(int(s.bag.healPill, 0, 0, 999) <= 0){ ok = false; text = '没有可用的渡劫丹药。'; }
      else s.bag.healPill = int(s.bag.healPill, 0, 0, 999) - 1;
    }
    if(ok){ t.threat = Math.max(0, t.threat - 24); t.hp = clamp(t.hp + 20, 0, 100); text = '丹药化开，压下反噬（劫压 -24，气血 +20）。'; }
  } else if(act === 'formation' || act === 'array'){
    if(!t.prep.formation || t.usedFormation){ ok = false; text = '没有可再次启用的渡劫阵势。'; }
    else { t.usedFormation = true; t.threat = Math.max(0, t.threat - 32); t.mitigation = clamp(t.mitigation + 16, 0, 90); text = '提前布下的阵法启动，卸去大半天威！'; }
  } else if(act === 'technique' || act === 'special'){
    if(!t.prep.technique || t.usedTechnique){ ok = false; text = '没有可用的特殊渡劫功法。'; }
    else { t.usedTechnique = true; phase.progress = clamp(phase.progress + 30, 0, phase.need + 40); t.threat = Math.max(0, t.threat - 12); text = '特殊功法护住心脉，并斩开一截劫云。'; }
  } else if(act === 'answer'){
    if((phase.kind !== 'heart' && phase.kind !== 'question') || phase.answered){ ok = false; text = '此重天劫无需作答。'; }
    else {
      var idx = clamp(int(payload.index === undefined ? payload.choice : payload.index, 0, 0, 2), 0, 2);
      phase.answered = true; phase.answer = idx;
      if(phase.kind === 'question'){
        if(idx === phase.correct){ phase.progress += 36; t.threat = Math.max(0, t.threat - 18); text = '答合本心，天门为之一开。'; }
        else { phase.progress += 12; t.threat += 12; text = '答案有瑕，天道威压更重，但仍留有一线。'; }
      } else {
        if(idx === 0){ phase.progress += 30; t.threat = Math.max(0, t.threat - 12); text = '你守住本心，心魔渐散。'; }
        else if(idx === 1){ phase.progress += 34; t.threat += 8; text = '你直面执念，破境更快，也付出更多心神。'; }
        else { phase.progress += 24; t.threat = Math.max(0, t.threat - 18); text = '你暂避锋芒，以稳为主。'; }
      }
    }
  } else if(act === 'breakthrough' || act === 'defy'){
    if(phase.kind !== 'final'){ ok = false; text = '尚未到最后一重，不可强行逆天突破。'; }
    else {
      phase.progress = clamp(phase.progress + Math.round(26 + num(t.prep.bonus, 0) * 55), 0, phase.need + 40);
      t.threat += Math.round(16 * diff * (1 - num(t.prep.reduction, 0)));
      text = '你以自身大道正面撞向天门（逆天进度 ' + phase.progress + '%）。';
    }
  } else if(act === 'retreat' || act === 'giveup'){
    t.log.push('你主动收功退出渡劫。');
    return { ok:true, ...tribulationFail(s, t, 'retreat') };
  } else return { ok:false, msg:'没有这种渡劫动作：' + act };
  if(!ok) return { ok:false, msg:text, tribulation:t };
  t.threat = clamp(t.threat - Math.round(t.mitigation * .32), 0, 130);
  t.mitigation = Math.round(t.mitigation * .72);
  t.log.push(text);
  if(t.threat >= 100 || t.hp <= 0) return { ok:true, ...tribulationFail(s, t, 'overwhelmed') };
  if(phase.progress >= phase.need){
    if(t.phaseIndex >= t.phases.length - 1) return { ok:true, ...tribulationSuccess(s, t) };
    t.phaseIndex += 1; t.phase = t.phaseIndex + 1;
    t.threat = Math.max(0, Math.round(t.threat * .22));
    t.mitigation = Math.round(t.mitigation * .35);
    t.hp = clamp(t.hp + 8, 1, 100);
    t.log.push('第 ' + t.phase + ' 重「' + t.phases[t.phaseIndex].name + '」开始。');
  }
  return { ok:true, status:t.status, phase:t.phase, total:t.total, tribulation:t, text:text };
}

function resolveTribulation(s, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s);
  if(!c.tribulation || c.tribulation.status !== 'active'){
    var started = startTribulation(s, Object.assign({}, opts, { auto:false }));
    if(!started.ok) return started;
  }
  var t = c.tribulation;
  for(var i = 0; i < 90 && t && t.status === 'active'; i++){
    var phase = t.phases[t.phaseIndex], act = 'strike', payload = {};
    if((phase.kind === 'heart' || phase.kind === 'question') && !phase.answered){
      act = 'answer';
      payload.index = phase.kind === 'question' ? phase.correct : (num(t.prep.bonus, 0) > .2 ? 0 : 0);
    } else if(t.prep.formation && !t.usedFormation && (phase.kind === 'special' || phase.kind === 'final' || t.threat >= 32)){
      act = 'formation';
    } else if(t.prep.technique && !t.usedTechnique && (phase.kind === 'special' || phase.kind === 'final')){
      act = 'technique';
    } else if(t.hp <= 48 && (num(t.prepPillsLeft, num(t.prep.pills, 0)) > 0 || int(s.bag && s.bag.healPill, 0, 0, 999) > 0)){
      act = 'pill';
    } else if(t.threat >= 58 || (phase.kind === 'final' && t.threat >= 42)){
      act = 'guard';
    } else if(phase.kind === 'final' && phase.progress >= 58){
      act = 'breakthrough';
    } else act = 'strike';
    var res = tribulationAction(s, act, payload);
    if(!res.ok) return res;
    if(res.status !== 'active') return res;
    t = c.tribulation;
  }
  if(c.tribulation && c.tribulation.status === 'active'){
    return { ok:true, ...tribulationFail(s, c.tribulation, 'actionLimit') };
  }
  return c.lastTribulation && c.lastTribulation.result ? c.lastTribulation.result : { ok:false, msg:'渡劫未能完成' };
}
function breakthrough(s, opts){
  s = stateNow(s); opts = opts || {};
  var c = ensure(s);
  if(c.tribulation && c.tribulation.status === 'active') return { ok:false, active:true, msg:'已有一场渡劫正在进行', tribulation:c.tribulation };
  var started = startTribulation(s, Object.assign({}, opts, { auto:false }));
  if(!started.ok) return started;
  return resolveTribulation(s, opts);
}
function recoverTribulation(s, method, opts){
  s = stateNow(s); opts = opts || {};
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), last = c.lastTribulation;
  if(!last || !last.result || last.result.success) return { ok:false, msg:'没有需要恢复的渡劫伤势' };
  method = String(method || 'rest').toLowerCase();
  if(method === 'rest'){
    c.injuredUntil = 0;
    s.hp = Math.max(int(s.hp, 1, 1, MAX_INT), Math.round(baseStats(s).maxHp * .55));
    return { ok:true, method:method, text:'静养调息后，渡劫伤势暂时稳住。' };
  }
  if(method === 'pill'){
    s.bag = s.bag || {};
    if(int(s.bag.healPill, 0, 0, 999) <= 0) return { ok:false, msg:'需要 1 枚回春丹' };
    s.bag.healPill -= 1; c.injuredUntil = 0; s.hp = Math.round(baseStats(s).maxHp * .8);
    s.heartDemon = Math.max(0, int(s.heartDemon, 0, 0, 100) - 4);
    return { ok:true, method:method, text:'回春丹压住道伤，气血回复并清除调养状态。' };
  }
  if(method === 'guardian'){
    if(!opts.force && !hasGuardian(s)) return { ok:false, msg:'没有可请动的护道者或宗门同门' };
    c.injuredUntil = 0; s.hp = Math.max(int(s.hp, 1, 1, MAX_INT), Math.round(baseStats(s).maxHp * .7));
    s.heartDemon = Math.max(0, int(s.heartDemon, 0, 0, 100) - 3);
    return { ok:true, method:method, text:'护道者替你稳住道基，气血恢复并清除调养。' };
  }
  if(method === 'insight'){
    if(!spendInsight(s, 2)) return { ok:false, msg:'需 2 点悟性反照道心' };
    c.injuredUntil = 0; s.heartDemon = Math.max(0, int(s.heartDemon, 0, 0, 100) - 8);
    s.hp = Math.max(int(s.hp, 1, 1, MAX_INT), Math.round(baseStats(s).maxHp * .65));
    return { ok:true, method:method, text:'以悟性反照道心，心魔大减并稳住伤势。' };
  }
  if(method === 'reforge'){
    if(c.realmDamage <= 0) return { ok:false, msg:'当前没有境界裂痕可重铸' };
    if(int(s.stones, 0, 0, MAX_INT) < 120) return { ok:false, msg:'重铸根基需 120 灵石' };
    s.stones = int(s.stones, 0, 0, MAX_INT) - 120;
    c.realmDamage = Math.max(0, c.realmDamage - 1);
    if(int(s.layer, 1, 1, 9) < 9) s.layer = int(s.layer, 1, 1, 9) + 1;
    c.injuredUntil = 0;
    return { ok:true, method:method, text:'重铸根基，修复一道境界裂痕并补回一层修为。' };
  }
  if(method === 'sanxian'){
    if(!c.sanxian || !c.sanxian.active) return { ok:false, msg:'当前并未转修散仙' };
    c.sanxian.stable = true; c.injuredUntil = 0;
    s.hp = Math.max(int(s.hp, 1, 1, MAX_INT), Math.round(baseStats(s).maxHp * .72));
    return { ok:true, method:method, text:'散仙之道稳固下来，可继续修行并寻找重回正途的机缘。' };
  }
  return { ok:false, msg:'没有这种恢复路线' };
}
function tribulationStatus(s){
  s = stateNow(s);
  var c = ensure(s);
  return {
    active:!!(c.tribulation && c.tribulation.status === 'active'),
    tribulation:c.tribulation || null, prep:c.tribulationPrep || null,
    last:c.lastTribulation ? c.lastTribulation.result : null,
    realmDamage:c.realmDamage, sanxian:c.sanxian ? clone(c.sanxian) : null,
    injuredUntil:c.injuredUntil,
    recoveries:['rest','pill','guardian','insight','reforge'].concat(c.sanxian && c.sanxian.active ? ['sanxian'] : [])
  };
}

function simulationBase(opts){
  opts = opts || {};
  if(opts.baseState) return clone(opts.baseState);
  var live = stateNow();
  if(live && live.created) return clone(live);
  return {
    created:true, name:'模拟修士', worldSeed:'v10-sim', worldMonths:120, realm:int(opts.realm, 4, 0, 8),
    layer:int(opts.layer, 5, 1, 9), hp:99999, stones:500, insight:30, karma:{ insight:30, good:0 },
    heartDemon:5, bag:{ healPill:3, qiPill:2 }, v6Life:{ seed:'v10-sim', generation:1 }
  };
}
function simulate(opts){
  opts = opts || {};
  var schools = Array.isArray(opts.schools) && opts.schools.length ? opts.schools.slice() : schoolList().map(function(x){ return x.id; });
  var allBosses = bossData();
  var wantedBosses = Array.isArray(opts.bossIds) && opts.bossIds.length ? opts.bossIds.slice() : allBosses.map(function(b){ return b.id; });
  var trials = clamp(int(opts.trials, 1, 1, 10), 1, 10);
  var realm = opts.realm === undefined ? 4 : clamp(int(opts.realm, 4, 0, 8), 0, 8);
  var layer = opts.layer === undefined ? 5 : clamp(int(opts.layer, 5, 1, 9), 1, 9);
  var bySchool = {}, byBoss = {}, matrix = {}, total = 0, wins = 0, overTotal = 0, overWins = 0, turnsSum = 0;
  schools.forEach(function(id){ bySchool[id] = { school:id, games:0, wins:0, turns:0, hp:0, timeouts:0 }; });
  wantedBosses.forEach(function(id){ byBoss[id] = { bossId:id, name:(bossMap()[id] && bossMap()[id].name) || id, games:0, wins:0, turns:0, hp:0 }; });
  var base = simulationBase(Object.assign({}, opts, { realm:realm, layer:layer }));
  for(var si = 0; si < schools.length; si++){
    var school = schools[si], schoolSkills = skillList().filter(function(sk){ return sk.school === school; }).map(function(sk){ return sk.id; });
    if(!schoolSkills.length) continue;
    for(var bi = 0; bi < wantedBosses.length; bi++){
      var bossId = wantedBosses[bi], boss = bossMap()[bossId];
      if(!boss) continue;
      matrix[school + '|' + bossId] = { school:school, bossId:bossId, games:0, wins:0, turns:0 };
      for(var ti = 0; ti < trials && total < 1200; ti++){
        var s = clone(base) || {};
        s.worldSeed = String((opts.seed || 'v10-balance') + '|' + school + '|' + bossId + '|' + ti);
        s.v6Life = Object.assign({}, s.v6Life || {}, { seed:s.worldSeed });
        s.realm = realm; s.layer = layer; s.hp = 999999; s.created = true;
        s.v10Combat = null; delete s.v10Combat;
        var c = ensure(s);
        c.schools[school].affinity = 5;
        c.loadout = schoolSkills.slice(0, 12);
        var over = boss.realm > realm;
        var r = quickResolve(s, {
          bossId:bossId, skills:schoolSkills, mode:'quick', maxTurns:opts.maxTurns || MAX_TURNS,
          reward:null, meta:{ persistHp:false, deferReward:true, legacySettle:false, source:'simulation' }
        });
        var win = !!(r && r.win), usedTurns = r && r.turns ? r.turns : (r && r.result ? r.result.turns : 0);
        total++; turnsSum += usedTurns; if(win) wins++;
        if(over){ overTotal++; if(win) overWins++; }
        var hpLeft = r && r.player ? r.player.hp / Math.max(1, r.player.maxHp) : 0;
        bySchool[school].games++; if(win) bySchool[school].wins++; bySchool[school].turns += usedTurns; bySchool[school].hp += hpLeft;
        if(r && r.status === 'draw') bySchool[school].timeouts++;
        byBoss[bossId].games++; if(win) byBoss[bossId].wins++; byBoss[bossId].turns += usedTurns; byBoss[bossId].hp += hpLeft;
        var cell = matrix[school + '|' + bossId]; cell.games++; if(win) cell.wins++; cell.turns += usedTurns;
      }
    }
  }
  Object.keys(bySchool).forEach(function(k){
    var r = bySchool[k]; r.winRate = r.games ? Math.round(r.wins / r.games * 1000) / 1000 : 0;
    r.avgTurns = r.games ? Math.round(r.turns / r.games * 10) / 10 : 0;
    r.avgHpLeft = r.games ? Math.round(r.hp / r.games * 1000) / 1000 : 0;
  });
  Object.keys(byBoss).forEach(function(k){
    var r = byBoss[k]; r.winRate = r.games ? Math.round(r.wins / r.games * 1000) / 1000 : 0;
    r.avgTurns = r.games ? Math.round(r.turns / r.games * 10) / 10 : 0;
    r.avgHpLeft = r.games ? Math.round(r.hp / r.games * 1000) / 1000 : 0;
  });
  Object.keys(matrix).forEach(function(k){
    var r = matrix[k]; r.winRate = r.games ? Math.round(r.wins / r.games * 1000) / 1000 : 0;
    r.avgTurns = r.games ? Math.round(r.turns / r.games * 10) / 10 : 0;
  });
  var rates = Object.keys(bySchool).map(function(k){ return bySchool[k].winRate; });
  var report = {
    version:VERSION, total:total, wins:wins, winRate:total ? Math.round(wins / total * 1000) / 1000 : 0,
    avgTurns:total ? Math.round(turnsSum / total * 10) / 10 : 0,
    overTotal:overTotal, overWins:overWins,
    overlevel:{ games:overTotal, wins:overWins, winRate:overTotal ? Math.round(overWins / overTotal * 1000) / 1000 : 0 },
    bySchool:bySchool, byBoss:byBoss, matrix:matrix,
    spread:rates.length ? Math.round((Math.max.apply(null, rates) - Math.min.apply(null, rates)) * 1000) / 1000 : 0
  };
  report.checks = {
    allSchoolsPlayed:schools.every(function(id){ return bySchool[id] && bySchool[id].games > 0; }),
    noTimeoutFlood:total ? Object.keys(bySchool).reduce(function(n, k){ return n + bySchool[k].timeouts; }, 0) / total < .25 : true,
    overlevelCanWin:overTotal === 0 || overWins > 0,
    spreadWithin40:report.spread <= .4
  };
  return report;
}

function bar(value, max, color){
  var pct = clamp(Math.round(num(value, 0) / Math.max(1, num(max, 1)) * 100), 0, 100);
  return '<div style="height:6px;background:rgba(50,42,31,.12);border-radius:6px;overflow:hidden;margin:4px 0"><i style="display:block;height:100%;width:' + pct + '%;background:' + (color || '#365347') + '"></i></div>';
}
function battlePanelHtml(s, b){
  var p = b.player, e = b.enemy, d = danger(b), E = esc;
  var acts = availableActions(s, b);
  var std = acts.filter(function(x){ return ['attack','defend','dodge','charge','break','counter','weapon','pill','flee'].indexOf(x.id) >= 0; });
  var skills = acts.filter(function(x){ return x.kind === 'skill' || x.kind === 'ultimate'; });
  var intent = d ? '<div class="v8-card" style="border-left:3px solid ' + (d.danger ? '#aa3b2b' : '#365347') + '"><div class="v8-card-head"><b>敌方意图 · ' + E(d.name) + '</b><span>' + (d.danger ? '危险预警' : '常规') + '</span></div><div class="v8-note">' + E(d.warning) + '</div><div class="v8-meta">破解：' + E(d.counter) + (d.weakTurns ? ' · 弱点剩余 ' + d.weakTurns + ' 回合' : '') + '</div></div>' : '';
  var logs = b.log.slice(-10).reverse().map(function(row){
    return '<div class="v8-note" style="padding:4px 0;border-bottom:1px dashed rgba(60,50,35,.1)"><b>T' + row.turn + '</b> ' + E(row.text) + '</div>';
  }).join('');
  return '<section class="v10-combat-panel" data-battle-id="' + E(b.id) + '">' +
    '<div class="v8-card"><div class="v8-card-head"><b>' + E(e.name) + ' · ' + E(e.title || '对手') + '</b><span>第 ' + b.turn + '/' + b.maxTurns + ' 回合</span></div>' +
      '<div class="v8-meta">气血 ' + e.hp + ' / ' + e.maxHp + ' · 护盾 ' + e.shield + ' · 阶段 ' + (1 + e.phaseIndex) + (e.charging ? ' · 正在蓄力' : '') + (e.weak ? ' · 弱点暴露' : '') + '</div>' + bar(e.hp, e.maxHp, '#aa3b2b') +
      '<div class="v8-note">印记：' + (Object.keys(e.marks).filter(function(k){ return e.marks[k] > 0; }).map(function(k){ return E(k) + '×' + e.marks[k]; }).join('、') || '无') + '</div></div>' +
    intent +
    '<div class="v8-card"><div class="v8-card-head"><b>' + E(p.name) + '</b><span>模式：' + E(b.mode) + '</span></div>' +
      '<div class="v8-meta">气血 ' + p.hp + ' / ' + p.maxHp + ' · 灵力 ' + p.mp + ' / ' + p.maxMp + ' · 神识 ' + p.spirit + ' / ' + p.maxSpirit + ' · 护盾 ' + p.shield + '</div>' +
      '<div class="v8-meta">蓄力 ' + p.charge + '/3 · 本场治疗 ' + p.healedTotal + '/' + p.healCap + ' · 丹药 ' + p.pillsUsed + '/' + p.maxPills + '</div>' +
      '<div class="v8-note">己方印记：' + (Object.keys(p.marks).filter(function(k){ return p.marks[k] > 0; }).map(function(k){ return E(k) + '×' + p.marks[k]; }).join('、') || '无') + '</div></div>' +
    '<div class="v8-section-head"><b>战斗操作</b><span>手动出招</span></div><div class="v8-choice-grid">' +
      std.map(function(x){ return '<button type="button" class="v8-choice-btn" data-v10act="' + E(x.id) + '"' + (x.usable ? '' : ' disabled') + '><b>' + E(x.name) + (x.cd ? ' · CD' + x.cd : '') + '</b><small>' + E(x.desc || (x.usable ? '可用' : '当前不可用')) + '</small></button>'; }).join('') +
    '</div><div class="v8-section-head"><b>功法招式</b><span>' + skills.length + ' 门</span></div><div class="v8-choice-grid">' +
      skills.map(function(x){
        var actName = x.ultimate ? 'burst' : 'skill';
        return '<button type="button" class="v8-choice-btn" data-v10act="' + actName + '" data-skill="' + E(x.id) + '"' + (x.usable ? '' : ' disabled') + '><b>' + E(x.name) + ' · ' + E(x.school) + (x.ultimate ? ' · 终极' : '') + '</b><small>' + E(x.desc) + ' · 灵力 ' + x.cost.mp + ' · 神识 ' + x.cost.spirit + (x.cd ? ' · CD' + x.cd : '') + '</small></button>';
      }).join('') +
    '</div><div class="v8-actions"><button type="button" class="v8-btn primary" data-v10auto="1">自动打完</button><button type="button" class="v8-btn" data-v10save="1">保存战斗</button></div>' +
    '<div class="v8-section-head"><b>战斗记录</b><span>最近 10 条</span></div>' + logs + '</section>';
}
function tribulationPanelHtml(s, t){
  var ph = t.phases[t.phaseIndex], E = esc;
  var answers = (ph.choices || []).map(function(txt, i){
    return '<button type="button" class="v8-choice-btn" data-v10tribact="answer" data-index="' + i + '"><b>答 ' + (i + 1) + '</b><small>' + E(txt) + '</small></button>';
  }).join('');
  return '<section class="v10-tribulation-panel"><div class="v8-card"><div class="v8-card-head"><b>' + E(ph.name) + '</b><span>' + t.phase + ' / ' + t.total + '</span></div>' +
    '<div class="v8-note">' + E(ph.text || '') + '</div><div class="v8-meta">劫云进度 ' + ph.progress + ' / ' + ph.need + ' · 天威 ' + t.threat + ' / 100 · 气血 ' + t.hp + '</div>' +
    bar(ph.progress, ph.need, '#8b6527') + bar(t.threat, 100, '#aa3b2b') +
    '<div class="v8-note">准备：阵法 ' + (t.prep.formation ? '已布' : '无') + ' · 丹药 ' + (t.prepPillsLeft || 0) + ' · 护道 ' + (t.prep.guardian ? '有' : '无') + ' · 特殊功法 ' + (t.prep.technique ? '有' : '无') + '</div></div>' +
    ((ph.kind === 'heart' || ph.kind === 'question') && !ph.answered ? '<div class="v8-choice-grid">' + answers + '</div>' :
      '<div class="v8-choice-grid"><button type="button" class="v8-choice-btn" data-v10tribact="strike"><b>迎劫出手</b><small>推进劫云进度，但会抬高天威</small></button>' +
      '<button type="button" class="v8-choice-btn" data-v10tribact="guard"><b>守心稳阵</b><small>积攒减伤并压低天威</small></button>' +
      '<button type="button" class="v8-choice-btn" data-v10tribact="formation"><b>启动阵法</b><small>提前布阵可大幅卸压</small></button>' +
      '<button type="button" class="v8-choice-btn" data-v10tribact="technique"><b>特殊功法</b><small>以终极神通斩开劫云</small></button>' +
      '<button type="button" class="v8-choice-btn" data-v10tribact="pill"><b>服渡劫丹</b><small>回气血并压低天威</small></button>' +
      (ph.kind === 'final' ? '<button type="button" class="v8-choice-btn" data-v10tribact="breakthrough"><b>逆天突破</b><small>正面撞开天门，风险更高</small></button>' : '') + '</div>') +
    '<div class="v8-note" style="margin-top:8px">' + E((t.log || []).slice(-4).join(' ')) + '</div></section>';
}
function hubPanelHtml(s){
  var c = ensure(s), E = esc, defs = schoolList(), bosses = bossData();
  var schoolHtml = defs.map(function(def){
    var row = c.schools[def.id];
    return '<div class="v8-row"><b>' + E(def.name) + ' · ' + E(def.mechanic) + '</b><span>亲和 ' + row.affinity + ' · 已悟 ' + Object.keys(row.learned).length + '/10 · ' + E(def.passive) + ' <button type="button" class="v8-inline-btn" data-v10learn="' + E(def.id) + '">习得全法</button></span></div>';
  }).join('');
  var bossHtml = bosses.map(function(b){
    return '<button type="button" class="v8-choice-btn" data-v10start="' + E(b.id) + '"><b>' + E(b.name) + ' · ' + E(b.title) + '</b><small>' + E(b.signature) + ' · ' + b.mechanicText + '</small></button>';
  }).join('');
  var ts = tribulationStatus(s);
  return '<section class="v10-combat-hub"><div class="v8-card"><div class="v8-card-head"><b>一剑开天 · 策略回合战斗</b><span>' + c.history.length + ' 场战录</span></div>' +
    '<div class="v8-note">手动、自动、快速结算共用同一套规则。蓄力大招先预警，破招可打断并暴露弱点；每场治疗、丹药、定身和回合数都有上限。</div>' +
    '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v10start="sparring">开始试剑</button><button type="button" class="v8-btn" data-v10quick="boss_01">快速挑战赤霄剑傀</button><button type="button" class="v8-btn" data-v10trib="start">开始渡劫</button><button type="button" class="v8-btn primary" data-v10paths="1">道途 · 自创与飞升</button></div></div>' +
    '<div class="v8-section-head"><b>十二流派</b><span>每派 10 门，可混修</span></div>' + schoolHtml +
    '<div class="v8-section-head"><b>三十首领</b><span>可先侦察再开战</span></div><div class="v8-choice-grid">' + bossHtml + '</div>' +
    '<div class="v8-section-head"><b>天劫与恢复</b><span>' + (ts.sanxian && ts.sanxian.active ? '散仙道已开' : '五重渡劫') + '</span></div>' +
    '<div class="v8-note">当前境界损伤 ' + ts.realmDamage + ' · 功法 ' + Object.keys(c.customSkills).length + ' 门原创 · 残卷 ' + Object.keys(c.fragments).length + ' 卷 · 失传 ' + c.lostSkills.length + ' 篇。</div></section>';
}
function panelHtml(s){
  s = stateNow(s);
  if(!s) return '';
  var c = ensure(s);
  if(c.tribulation && c.tribulation.status === 'active') return tribulationPanelHtml(s, c.tribulation);
  if(c.battle && c.battle.status === 'active') return battlePanelHtml(s, c.battle);
  return hubPanelHtml(s);
}
function openPanel(s){
  s = stateNow(s);
  if(!s || typeof root.openModal !== 'function') return false;
  var html = panelHtml(s);
  if(!html) return false;
  root.openModal('<div class="modal-head"><h2>一剑开天 · 战斗与修炼</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="combat">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起</button></div>', false);
  return true;
}
function tick(s, now){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  var c = ensure(s), month = Math.max(1, int(now, nowMonth(s), 1, MAX_INT));
  if(c.lastTick >= month) return { ok:true, skipped:true, month:month, lastTick:c.lastTick };
  c.lastTick = month;
  return { ok:true, month:month, lastTick:c.lastTick };
}
function visible(s){
  s = stateNow(s);
  return !!(s && (s.created || s.v10Combat));
}
function refreshPanel(s){
  try {
    if(typeof document === 'undefined') return;
    var body = document.querySelector('#modalRoot .modal-body[data-v10panel="combat"]');
    if(!body) return;
    var top = body.scrollTop;
    body.innerHTML = panelHtml(s);
    body.scrollTop = top;
  } catch(_){}
}
function handleClick(ev){
  var target = ev && ev.target;
  var el = target && target.closest ? target.closest('[data-v10start],[data-v10quick],[data-v10act],[data-v10auto],[data-v10save],[data-v10trib],[data-v10tribact],[data-v10learn],[data-v10paths]') : null;
  if(!el || el.disabled) return;
  if(ev.preventDefault){ ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
  var s = stateNow();
  if(!s) return;
  var res = null, id = el.getAttribute('data-v10start') || el.getAttribute('data-v10quick') || el.getAttribute('data-v10learn') || '';
  try {
    if(el.hasAttribute('data-v10paths')){
      if(root.CYOpen && root.CYOpen.paths && typeof root.CYOpen.paths.openPanel === 'function'){ root.CYOpen.paths.openPanel(s); res = { ok:true }; }
      else res = { ok:false, msg:'道途系统尚未载入' };
    }
    else if(el.hasAttribute('data-v10start')) res = start(s, id === 'sparring' ? {} : { bossId:id });
    else if(el.hasAttribute('data-v10quick')) res = quickResolve(s, { bossId:id });
    else if(el.hasAttribute('data-v10act')){
      var act = el.getAttribute('data-v10act') || 'attack';
      res = action(s, act, { skill:el.getAttribute('data-skill') || '' });
    } else if(el.hasAttribute('data-v10auto')) res = resolve(s);
    else if(el.hasAttribute('data-v10save')) res = saveBattle(s);
    else if(el.hasAttribute('data-v10trib')) res = startTribulation(s, {});
    else if(el.hasAttribute('data-v10tribact')){
      res = tribulationAction(s, el.getAttribute('data-v10tribact') || 'strike', { index:Number(el.getAttribute('data-index') || 0) });
    } else if(el.hasAttribute('data-v10learn')) res = learnAll(s, id);
  } catch(err){ res = { ok:false, msg:String(err && err.message || err) }; }
  var message = res ? (res.ok ? (res.text || res.msg || '已办妥') : (res.msg || '未能办成')) : '';
  if(message && typeof root.toast === 'function'){ try { root.toast(message); } catch(_){} }
  try { if(typeof root.saveState === 'function') root.saveState(); } catch(_){}
  refreshPanel(s);
  try { if(typeof root.__v6AfterAction === 'function') root.__v6AfterAction(); } catch(_){}
}
function boot(){
  if(root.__v10CombatBoot) return;
  root.__v10CombatBoot = true;
  try { if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleClick, true); } catch(_){}
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

var api = {
  version:VERSION,
  ensure:ensure, tick:tick, visible:visible, panelHtml:panelHtml, openPanel:openPanel, handleClick:handleClick,
  start:start, createBattle:createBattle, startBattle:start, action:action, act:action, resolve:resolve, autoBattle:resolve,
  autoStep:autoStep, quickResolve:quickResolve, quickBattle:quickBattle, availableActions:availableActions,
  scout:scout, recon:recon, danger:danger, bossList:bossList,
  saveBattle:saveBattle, loadBattle:loadBattle, snapshotBattle:snapshotBattle, restoreBattle:restoreBattle, abandonBattle:abandonBattle,
  learn:learn, learnAll:learnAll, practice:practice, setLoadout:setLoadout, upgradeSkill:upgradeSkill, techniques:techniques,
  comprehend:comprehend, deduce:deduce, createCustom:createCustom, repair:repair, recoverLost:recoverLost, renameCustom:renameCustom,
  prepareTribulation:prepareTribulation, startTribulation:startTribulation, tribulationAction:tribulationAction,
  resolveTribulation:resolveTribulation, breakthrough:breakthrough, recoverTribulation:recoverTribulation, tribulationStatus:tribulationStatus,
  simulate:simulate, batchSimulate:simulate,
  skillList:skillList, schoolList:schoolList, histories:function(s){ return ensure(s).history.slice(); }, replays:function(s){ return ensure(s).replays.slice(); }
};
Object.defineProperty(api, 'skills', { enumerable:true, get:skillList });
Object.defineProperty(api, 'schools', { enumerable:true, get:schoolList });
Object.defineProperty(api, 'bosses', { enumerable:true, get:bossData });
root.V10Combat = api;
if(typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
