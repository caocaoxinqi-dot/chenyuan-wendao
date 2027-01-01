(function(){
'use strict';

const DATA = window.V10Open06Data || null;
if(!DATA){
  window.V10Open06 = {
    version:'10.0.0-open06', error:'missing-data',
    view:function(){ return { people:[], summary:{ total:0, visible:0 } }; },
    offers:function(){ return []; }, act:function(){ return { ok:false, reason:'missing-data', changes:[], facts:[] }; },
    consume:function(){ return { ok:false, reason:'missing-data', changes:[], facts:[] }; },
    ensure:function(){ return null; }, tick:function(){ return 0; }, visible:function(){ return false; },
    panelHtml:function(){ return ''; }, openPanel:function(){ return false; }
  };
  return;
}

const VERSION = DATA.version;
const RECORD_LIMIT = DATA.MAX_LIVE_PEOPLE;
const EVENT_LIMIT = 280;
const FACT_LIMIT = 360;
const HISTORY_LIMIT = 48;
const LEDGER_LIMIT = DATA.MAX_LEDGER;
const REL_KEYS = DATA.RELATION_KEYS;
const ACT_COSTS = DATA.ACT_COSTS;
const CORE_LIFE = DATA.CORE_LIFE;
const CORE_BY_ID = Object.create(null);
const CORE_DEFS = (window.V10PeopleData && Array.isArray(window.V10PeopleData.NPC_DATA))
  ? window.V10PeopleData.NPC_DATA.slice()
  : [];
CORE_DEFS.forEach(function(def){ if(def && def.id) CORE_BY_ID[def.id] = def; });

function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_){ return window.state || null; } }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : (d == null ? 0 : d); }
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function round(v, d){ return Math.round(num(v, d)); }
function arr(v){ return Array.isArray(v) ? v : []; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function playerWhere(s){
  try {
    if(window.V3 && typeof V3.getLoc === 'function'){
      const loc = V3.getLoc(s && s.currentLoc);
      if(loc && loc.name) return String(loc.name);
    }
  } catch(_){}
  return String(s && s.currentLoc || '四方');
}
function worldIdOf(s){
  const cosmos = obj(s && s.v7Cosmos);
  return String(cosmos.currentWorldId || 'qingming');
}
function seedOf(s){
  return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed');
}
function hash(text){
  let h = 2166136261 >>> 0;
  const str = String(text == null ? '' : text);
  for(let i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function unit(s, key){ return hash(seedOf(s) + '|o6|' + String(key || '')) / 4294967296; }
function esc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
  });
}
function stableJson(value){
  if(value == null || typeof value !== 'object') return JSON.stringify(value);
  if(Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']';
  return '{' + Object.keys(value).sort().map(function(k){ return JSON.stringify(k) + ':' + stableJson(value[k]); }).join(',') + '}';
}
function safeId(v){
  return String(v == null ? '' : v).replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 96);
}
function pushCap(list, row, max){
  if(!Array.isArray(list)) list = [];
  list.push(row);
  if(list.length > max) list.splice(0, list.length - max);
  return list;
}
function trimMap(map, max){
  const keys = Object.keys(map);
  if(keys.length <= max) return map;
  keys.slice(0, keys.length - max).forEach(function(k){ delete map[k]; });
  return map;
}
function capText(v, n){ return String(v == null ? '' : v).slice(0, n || 120); }
function currentLife(s){ return Math.max(1, round(s && s.reincarnations, 0) + 1); }
function isAdult(s){ return num(s && s.ageMonths, 0) >= 216; }

function defaultState(s){
  const m = nowMonth(s);
  return {
    v:1, startMonth:m, lastTick:0, lifeNo:currentLife(s), reincarnationSeen:Math.max(0, round(s && s.reincarnations, 0)),
    seq:0, lastExternalMonth:0,
    records:{}, aliases:{}, relations:{}, events:{}, evidence:{}, rumors:{}, factsSeen:{},
    conditions:{}, ops:{}, ledger:[], history:[], pastLives:[], relics:[], memoryCarriers:[],
    flags:{}, metrics:{created:0, importedLegacy:0, migrated:0, eventDup:0, farUpdates:0, deaths:0, successors:0, reincarnations:0}
  };
}

function ensure(s){
  s = stateNow(s);
  if(!s || typeof s !== 'object') return null;
  if(!s.v10Open06 || typeof s.v10Open06 !== 'object' || Array.isArray(s.v10Open06)) s.v10Open06 = defaultState(s);
  const x = s.v10Open06;
  const base = defaultState(s);
  Object.keys(base).forEach(function(k){ if(x[k] == null) x[k] = base[k]; });
  ['records','aliases','relations','events','evidence','rumors','factsSeen','conditions','ops','flags','metrics'].forEach(function(k){
    x[k] = obj(x[k]);
  });
  ['ledger','history','pastLives','relics','memoryCarriers'].forEach(function(k){ x[k] = arr(x[k]); });
  x.lastTick = Math.max(0, round(x.lastTick, 0));
  x.startMonth = Math.max(1, round(x.startMonth, nowMonth(s)));
  x.seq = Math.max(0, round(x.seq, 0));
  syncLife(s, x);
  syncResidents(s, x);
  syncCore(s, x);
  syncExternal(s, x);
  normalizeRecords(s, x);
  normalizeRelations(x);
  normalizeIndexes(x);
  trimPeople(s, x);
  return x;
}

function syncLife(s, x){
  const reinc = Math.max(0, round(s && s.reincarnations, 0));
  if(x.reincarnationSeen == null){
    x.reincarnationSeen = reinc;
    x.lifeNo = Math.max(x.lifeNo || 1, reinc + 1);
    return false;
  }
  if(reinc <= x.reincarnationSeen) return false;
  const prevLife = Math.max(1, x.lifeNo || x.reincarnationSeen + 1);
  const rels = {};
  Object.keys(x.relations).forEach(function(id){
    const rel = x.relations[id];
    if(!rel || !rel.metAt) return;
    rels[id] = {
      trust:round(rel.trust, 0), debt:round(rel.debt, 0), interest:round(rel.interest, 0), wariness:round(rel.wariness, 0),
      standing:rel.standing || '', metAt:round(rel.metAt, 0), broken:rel.broken ? 1 : 0
    };
  });
  pushCap(x.pastLives, { lifeNo:prevLife, at:nowMonth(s), relations:rels }, 3);
  Object.keys(x.relations).forEach(function(id){
    const rel = x.relations[id];
    rel.prior = Object.assign({ lifeNo:prevLife }, {
      trust:rel.trust, debt:rel.debt, interest:rel.interest, wariness:rel.wariness,
      standing:rel.standing || '', broken:rel.broken ? 1 : 0
    });
    rel.trust = 0; rel.debt = 0; rel.interest = 0; rel.wariness = 0;
    rel.standing = ''; rel.broken = 0; rel.metAt = 0; rel.lastAt = 0; rel.seen = 0;
    rel.events = [];
  });
  Object.keys(x.records).forEach(function(id){
    const rec = x.records[id];
    if(!rec) return;
    rec.knownByPlayer = 0;
    rec.companion = 0;
    rec.partyWith = '';
  });
  x.conditions = {};
  x.reincarnationSeen = reinc;
  x.lifeNo = reinc + 1;
  x.flags.lifeStart = nowMonth(s);
  return true;
}

function syncResidents(s, x){
  if(x.flags.residentsSeeded) return;
  arr(DATA.RESIDENT_TEMPLATES).forEach(function(def, index){
    if(!def || !def.id || x.records['resident:' + def.id]) return;
    const age = 19 + (hash(seedOf(s) + '|resident-age|' + def.id) % 34);
    const rec = makeBaseRecord(s, 'resident:' + def.id, def, 'resident');
    rec.ageMonths = age * 12;
    rec.lifespanMonths = (62 + (hash(seedOf(s) + '|resident-life|' + def.id) % 39)) * 12;
    rec.importance = 18;
    rec.nextFarAt = nowMonth(s) + (index % DATA.FAR_UPDATE_MONTHS);
    x.records[rec.id] = rec;
  });
  x.flags.residentsSeeded = 1;
}

function syncCore(s, x){
  CORE_DEFS.forEach(function(def){
    if(!def || !def.id) return;
    const id = 'v10:' + def.id;
    let rec = x.records[id];
    if(!rec){
      rec = makeCoreRecord(s, def);
      x.records[id] = rec;
      if(rec.alive === 0) x.metrics.deaths++;
    } else {
      const dyn = s.v10People && s.v10People.npcs ? s.v10People.npcs[def.id] : null;
      rec.name = def.name;
      rec.role = def.role || rec.role;
      rec.stance = def.stance || rec.stance;
      rec.faction = String((dyn && dyn.faction) || def.faction || rec.faction);
      rec.realm = clamp(round((dyn && dyn.realm), def.realm), 0, 9);
      if(dyn && dyn.alive === 0 && rec.alive !== 0) markDeadInternal(s, x, rec, '旧人物记录显示已离世');
    }
  });
}

function makeCoreRecord(s, def){
  const life = CORE_LIFE[def.id] || {};
  const ageMonths = Math.max(0, round(def.age, 20)) * 12 + Math.max(0, nowMonth(s) - 1);
  const lifespan = Math.max(1, round(def.lifespan, 100)) * 12;
  return {
    id:'v10:' + def.id, source:'v10', sourceId:def.id, defId:def.id, name:String(def.name || '无名'),
    gender:String(def.gender || ''), track:'core', job:String(life.job || def.role || '修士'), role:String(def.role || '修士'),
    faction:String(def.faction || ''), stance:String(def.stance || ''), realm:clamp(round(def.realm, 0), 0, 9),
    where:String(def.loc || life.home || '四方'), home:String(life.home || def.loc || '四方'), worldId:worldIdOf(s),
    ageMonths:ageMonths, lifespanMonths:lifespan, alive:1, lifecycle:'resident', health:100, status:'',
    want:String(life.want || def.goal || '按自己的方式活下去'), publicGoal:String(def.goal || life.want || ''),
    duty:String(life.duty || '照看自己的日子'), assets:String(life.assets || '随身器物与一点薄名'),
    bounds:String(life.bounds || '不轻易拿命去赌'), sources:arr(life.sources).slice(0, 3),
    mobility:clamp(num(life.mobility, 0.3), 0, 1), risk:clamp(num(life.risk, 0.35), 0, 1),
    importance:90, knownByPlayer:0, secretKnown:0, lifeNo:1, priorLifeId:'', carrierId:'',
    companion:0, partyWith:'', masterId:'', parentIds:[], childIds:[], network:[], relicIds:[],
    needs:{ help:0, kind:'', deadline:0 }, goalState:{ progress:0, done:0, note:'' },
    lastSeen:0, lastContact:0, lastUpdate:nowMonth(s), nextFarAt:0, evolved:0,
    history:[], recent:[], flags:{}
  };
}

function makeBaseRecord(s, id, raw, track){
  raw = raw || {};
  const ageMonths = Math.max(0, round(raw.ageMonths, round(raw.age, 24) * 12));
  const lifespanMonths = Math.max(12, round(raw.lifespanMonths, round(raw.lifespan, 70) * 12));
  return {
    id:id, source:String(raw.source || 'open06'), sourceId:safeId(raw.sourceId || raw.id || id),
    defId:String(raw.defId || ''), name:String(raw.name || '无名'), gender:String(raw.gender || ''),
    track:DATA.TRACKS[track] ? track : (raw.track || 'resident'),
    job:String(raw.job || raw.role || '谋生'), role:String(raw.role || raw.job || '居民'),
    faction:String(raw.faction || ''), stance:String(raw.stance || ''), realm:clamp(round(raw.realm, 0), 0, 9),
    where:String(raw.where || raw.loc || raw.home || '四方'), home:String(raw.home || raw.where || raw.loc || '四方'),
    worldId:String(raw.worldId || worldIdOf(s)), ageMonths:ageMonths, lifespanMonths:lifespanMonths,
    alive:raw.alive === 0 || raw.alive === false ? 0 : 1,
    lifecycle:String(raw.lifecycle || (raw.alive === 0 || raw.alive === false ? 'dead' : 'resident')),
    health:clamp(round(raw.health, 100), 0, 100), status:String(raw.status || ''),
    want:String(raw.want || raw.goal || '把眼前的日子过下去'), publicGoal:String(raw.publicGoal || raw.goal || ''),
    duty:String(raw.duty || '顾住自己与身边的人'), assets:String(raw.assets || '一点谋生的家当'),
    bounds:String(raw.bounds || '不拿命替别人垫路'), sources:arr(raw.sources).slice(0, 3),
    mobility:clamp(num(raw.mobility, 0.3), 0, 1), risk:clamp(num(raw.risk, 0.3), 0, 1),
    importance:clamp(round(raw.importance, 30), 0, 100),
    knownByPlayer:raw.knownByPlayer ? 1 : 0, secretKnown:raw.secretKnown ? 1 : 0,
    lifeNo:Math.max(1, round(raw.lifeNo, 1)), priorLifeId:String(raw.priorLifeId || ''),
    carrierId:String(raw.carrierId || ''), companion:0, partyWith:String(raw.partyWith || ''),
    masterId:String(raw.masterId || ''), parentIds:arr(raw.parentIds).map(String).slice(0, 2),
    childIds:arr(raw.childIds).map(String).slice(0, 4), network:arr(raw.network).slice(0, 4),
    relicIds:arr(raw.relicIds).map(String).slice(0, 4),
    needs:Object.assign({ help:0, kind:'', deadline:0 }, obj(raw.needs)),
    goalState:Object.assign({ progress:0, done:0, note:'' }, obj(raw.goalState)),
    lastSeen:Math.max(0, round(raw.lastSeen, 0)), lastContact:Math.max(0, round(raw.lastContact, 0)),
    lastUpdate:Math.max(0, round(raw.lastUpdate, nowMonth(s))), nextFarAt:Math.max(0, round(raw.nextFarAt, 0)),
    evolved:raw.evolved ? 1 : 0, history:arr(raw.history).slice(-8), recent:arr(raw.recent).slice(-4), flags:obj(raw.flags)
  };
}

function mergeExternalRecord(s, x, id, raw, track){
  if(!id || x.records[id] || Object.keys(x.records).length >= RECORD_LIMIT * 2) return x.records[id] || null;
  const rec = makeBaseRecord(s, id, raw, track);
  x.records[id] = rec;
  seedExternalRelation(s, x, rec, raw);
  return rec;
}

function seedExternalRelation(s, x, rec, raw){
  const known = raw.knownByPlayer || raw.met || raw.known || raw.knownByPlayer === 1;
  const favor = num(raw.favor, num(raw.relationScore, 0));
  const trust = clamp(round(favor, 0), -100, 100);
  const rel = ensureRelation(x, rec.id);
  if(known){
    rec.knownByPlayer = 1;
    rel.metAt = rel.metAt || Math.max(1, round(raw.metAt, nowMonth(s)));
    rel.lastAt = Math.max(rel.lastAt || 0, round(raw.lastSeen, nowMonth(s)));
    rel.seen = 1;
    rel.trust = Math.max(rel.trust, trust);
    if(raw.grudges || raw.grudgesPlayer) rel.wariness = Math.max(rel.wariness, 35);
    if(raw.favors) rel.debt = Math.max(rel.debt, clamp(round(raw.favors, 0) * 8, -100, 100));
    rel.standing = rel.standing || standingOf(rec, rel);
  }
}

function syncExternal(s, x){
  const legacy = window.V10People;
  if(legacy && typeof legacy.ensure === 'function'){
    try { legacy.ensure(s); } catch(_){}
  }
  if(legacy && Array.isArray(legacy.data && legacy.data.npcs)){
    const knownMap = obj(s.v10People && s.v10People.known);
    Object.keys(knownMap).forEach(function(defId){
      const id = 'v10:' + defId;
      if(!x.records[id] && CORE_BY_ID[defId]){
        const rec = makeCoreRecord(s, CORE_BY_ID[defId]);
        x.records[id] = rec;
        seedExternalRelation(s, x, rec, { knownByPlayer:1, metAt:s.v10People.bonds && s.v10People.bonds[defId] ? s.v10People.bonds[defId].metAt : nowMonth(s) });
      }
      if(x.records[id]) x.records[id].knownByPlayer = 1;
    });
    const bonds = obj(s.v10People && s.v10People.bonds);
    Object.keys(bonds).forEach(function(defId){
      const id = 'v10:' + defId;
      if(!x.records[id]) return;
      const b = obj(bonds[defId]);
      const rec = x.records[id];
      const rel = ensureRelation(x, id);
      rec.knownByPlayer = 1;
      rel.metAt = rel.metAt || Math.max(1, round(b.metAt, nowMonth(s)));
      rel.lastAt = Math.max(rel.lastAt || 0, round(b.lastAt, nowMonth(s)));
      rel.trust = Math.max(rel.trust, clamp(round(b.trust, 0), 0, 100));
      rel.interest = Math.max(rel.interest, clamp(round(b.compat / 2, 0), 0, 100));
      if(b.deed && typeof b.deed === 'object' && Object.keys(b.deed).length) rel.debt = Math.max(rel.debt, 18);
      if(b.broken) rel.broken = 1;
      if(num(b.stage, 0) >= 3) rec.secretKnown = 1;
      rel.standing = standingOf(rec, rel);
    });
  }

  const crew = obj(s.v9Crew);
  const addCrew = function(kind, row){
    if(!row || !row.id) return;
    if(row.sourceV10Id){
      const id = 'v10:' + row.sourceV10Id;
      const rec = x.records[id];
      if(rec){
        rec.knownByPlayer = 1;
        const rel = ensureRelation(x, id);
        rel.metAt = rel.metAt || nowMonth(s);
        rel.trust = Math.max(rel.trust, clamp(round(row.favor == null ? row.loyalty : row.favor, 0), 0, 100));
        rel.standing = standingOf(rec, rel);
        return;
      }
    }
    const id = 'v9crew:' + kind + ':' + safeId(row.id);
    mergeExternalRecord(s, x, id, {
      source:'v9crew', sourceId:row.id, name:row.name, role:row.archetype || row.specialty || row.talent || '班底',
      job:row.archetype || row.specialty || '随行', faction:'你的班底', where:playerWhere(s),
      favor:row.favor == null ? row.loyalty : row.favor, knownByPlayer:1, alive:row.alive !== false,
      power:row.power, ageMonths:row.ageMonths || 24 * 12, lifespan:80
    }, kind === 'disciples' ? 'companion' : 'companion');
  };
  ['reds','followers','disciples','sectDisciples'].forEach(function(kind){ arr(crew[kind]).forEach(function(row){ addCrew(kind, row); }); });

  const sect = obj(s.v10Sect);
  arr(sect.coreDisciples).slice(0, 16).forEach(function(row){
    if(!row) return;
    const sid = row.personId || row.personRef || row.id;
    if(!sid) return;
    const id = 'sectcore:' + safeId(sid);
    mergeExternalRecord(s, x, id, {
      source:'v10sect', sourceId:sid, name:row.name, role:row.role || '宗门弟子', job:'宗门修行',
      faction:(sect.profile && sect.profile.name) || '宗门', where:(sect.profile && sect.profile.home) || '山门',
      favor:row.loyalty, knownByPlayer:1, alive:row.alive !== false, ageMonths:round(row.age, 20) * 12,
      lifespan:90, goal:row.goal, personality:row.personality
    }, 'companion');
  });

  const bonds = obj(s.v8Bonds && s.v8Bonds.people);
  Object.keys(bonds).sort().slice(0, 60).forEach(function(rawId){
    if(rawId.indexOf('v10_') === 0){
      const defId = rawId.slice(4);
      if(CORE_BY_ID[defId]){
        const rec = x.records['v10:' + defId];
        if(rec) rec.knownByPlayer = 1;
        return;
      }
    }
    const row = obj(bonds[rawId]);
    const id = 'v8:' + safeId(rawId);
    mergeExternalRecord(s, x, id, {
      source:'v8bonds', sourceId:rawId, name:row.name || rawId, role:row.status || '故人', job:'江湖往来',
      faction:row.faction || '江湖', where:playerWhere(s), favor:row.relationScore,
      knownByPlayer:row.alive !== false, alive:row.alive !== false, favors:row.favors, grudges:row.grudges,
      metAt:row.firstMet, lastSeen:row.lastSeen, ageMonths:26 * 12, lifespan:90
    }, 'companion');
  });

  arr(s.npcs).filter(function(n){
    if(!n || !n.id) return false;
    return n.met === true || n.known === true || n.v8Known === true || n.storyKey || Math.abs(num(n.favor, 0)) >= 15;
  }).slice(-100).forEach(function(n){
    const id = 'base:' + safeId(n.id);
    const where = locationName(n.location);
    mergeExternalRecord(s, x, id, {
      source:'v3npc', sourceId:n.id, name:n.name || '江湖人', role:n.personality ? n.personality + '散修' : '江湖人',
      job:n.storyKey ? '有旧事的人' : '江湖谋生', faction:n.faction || '散修', where:where,
      favor:n.favor, knownByPlayer:n.met === true || n.known === true || n.v8Known === true,
      alive:n.alive !== false, ageMonths:n.ageMonths, lifespanMonths:num(n.lifespan, 90) * 12,
      grudgesPlayer:n.grudgesPlayer, favors:n.gratitude, metAt:n.createdMonth, lastSeen:n.lastRepayMonth
    }, n.storyKey ? 'companion' : 'resident');
  });

  const dynasty = obj(s.v6Dynasty);
  arr(dynasty.members).slice(-24).forEach(function(m){
    if(!m || !m.id || !m.name) return;
    if(String(m.name) === String(s.name || '') && /家主|当代/.test(String(m.role || m.relation || ''))) return;
    const id = 'kin:' + safeId(m.id);
    mergeExternalRecord(s, x, id, {
      source:'v6dynasty', sourceId:m.id, name:m.name, role:m.role || m.relation || '族人',
      job:'家族中人', faction:(dynasty.house || '家族'), where:playerWhere(s),
      knownByPlayer:1, alive:m.alive !== false, ageMonths:m.ageMonths, lifespan:75,
      goal:m.note || '', parentIds:m.parentId ? ['kin:' + safeId(m.parentId)] : []
    }, 'kin');
  });

  if(!x.flags.importedLegacy){
    importLegacyRelationSeeds(s, x);
    x.flags.importedLegacy = 1;
    x.metrics.importedLegacy = 1;
  }
  x.metrics.created = Object.keys(x.records).length;
  x.lastExternalMonth = nowMonth(s);
}

function locationName(locId){
  try {
    if(window.V3 && typeof V3.getLoc === 'function'){
      const loc = V3.getLoc(locId);
      if(loc && loc.name) return String(loc.name);
    }
  } catch(_){}
  return String(locId || '四方');
}

function importLegacyRelationSeeds(s, x){
  arr(s.npcs).forEach(function(n){
    if(!n || !n.id) return;
    const rec = x.records['base:' + safeId(n.id)];
    if(!rec || !rec.knownByPlayer) return;
    const rel = ensureRelation(x, rec.id);
    const favor = clamp(round(n.favor, 0), -100, 100);
    rel.trust = rel.trust || Math.max(0, favor);
    rel.wariness = Math.max(rel.wariness, n.grudgesPlayer ? 55 : favor < -20 ? 35 : 0);
    rel.debt = Math.max(rel.debt, clamp(round(num(n.gratitude, 0) * 12, 0), 0, 60));
    rel.metAt = rel.metAt || Math.max(1, round(n.createdMonth, nowMonth(s)));
    rel.standing = standingOf(rec, rel);
  });
}

function normalizeRecords(s, x){
  Object.keys(x.records).forEach(function(id){
    const r = x.records[id];
    if(!r || typeof r !== 'object'){ delete x.records[id]; return; }
    const n = makeBaseRecord(s, id, r, r.track);
    Object.keys(n).forEach(function(k){
      if(k === 'history' || k === 'recent' || k === 'network' || k === 'relicIds' || k === 'needs' || k === 'goalState' || k === 'flags'){
        if(r[k] == null) r[k] = n[k];
      } else if(r[k] == null) r[k] = n[k];
    });
    r.id = id;
    r.name = capText(r.name, 24) || '无名';
    r.where = capText(r.where, 32) || '四方';
    r.home = capText(r.home, 32) || r.where;
    r.job = capText(r.job, 32) || '谋生';
    r.alive = r.alive === 0 || r.alive === false ? 0 : 1;
    if(!r.alive) r.lifecycle = 'dead';
    if(!DATA.LIFECYCLE[r.lifecycle]) r.lifecycle = r.alive ? 'resident' : 'dead';
    r.knownByPlayer = r.knownByPlayer ? 1 : 0;
    r.secretKnown = r.secretKnown ? 1 : 0;
    r.companion = r.companion ? 1 : 0;
    r.evolved = r.evolved ? 1 : 0;
    r.history = arr(r.history).filter(function(h){ return h && typeof h === 'object'; }).slice(-8);
    r.recent = arr(r.recent).map(capText).slice(-4);
    r.network = arr(r.network).filter(function(t){ return t && t.id; }).slice(0, 4).map(function(t){
      return { id:String(t.id), type:capText(t.type, 24) || '旧识' };
    });
    r.relicIds = arr(r.relicIds).map(String).filter(Boolean).slice(0, 4);
    r.childIds = arr(r.childIds).map(String).filter(Boolean).slice(0, 4);
    r.parentIds = arr(r.parentIds).map(String).filter(Boolean).slice(0, 2);
    r.needs = Object.assign({ help:0, kind:'', deadline:0 }, obj(r.needs));
    r.needs.help = r.needs.help ? 1 : 0;
    r.goalState = Object.assign({ progress:0, done:0, note:'' }, obj(r.goalState));
    r.goalState.progress = clamp(round(r.goalState.progress, 0), 0, 100);
    r.goalState.done = r.goalState.done ? 1 : 0;
    r.ageMonths = Math.max(0, round(r.ageMonths, 0));
    r.lifespanMonths = Math.max(12, round(r.lifespanMonths, 900));
    r.health = clamp(round(r.health, 100), 0, 100);
    r.mobility = clamp(num(r.mobility, 0.3), 0, 1);
    r.risk = clamp(num(r.risk, 0.3), 0, 1);
    r.importance = clamp(round(r.importance, 30), 0, 100);
    r.flags = obj(r.flags);
  });
}

function ensureRelation(x, id){
  let rel = x.relations[id];
  if(!rel || typeof rel !== 'object'){
    rel = x.relations[id] = {
      trust:0, debt:0, interest:0, wariness:0, standing:'', metAt:0, lastAt:0, seen:0,
      broken:0, brokenAt:0, events:[], debts:[], promises:[], gifts:0, flags:{}, lastActions:{}
    };
  }
  rel.trust = clamp(round(rel.trust, 0), -100, 100);
  rel.debt = clamp(round(rel.debt, 0), -100, 100);
  rel.interest = clamp(round(rel.interest, 0), -100, 100);
  rel.wariness = clamp(round(rel.wariness, 0), 0, 100);
  rel.events = arr(rel.events).filter(function(e){ return e && typeof e === 'object'; }).slice(-DATA.MAX_RELATION_EVENTS);
  rel.debts = arr(rel.debts).filter(function(e){ return e && typeof e === 'object'; }).slice(-6);
  rel.promises = arr(rel.promises).filter(function(e){ return e && typeof e === 'object'; }).slice(-6);
  rel.flags = obj(rel.flags);
  rel.lastActions = obj(rel.lastActions);
  return rel;
}

function normalizeRelations(x){
  Object.keys(x.relations).forEach(function(id){
    if(!x.records[id]){ delete x.relations[id]; return; }
    ensureRelation(x, id);
  });
}

function normalizeIndexes(x){
  x.events = obj(x.events);
  Object.keys(x.events).forEach(function(id){
    const e = x.events[id];
    if(!e || typeof e !== 'object'){ delete x.events[id]; return; }
    e.actorIds = arr(e.actorIds).map(String).slice(0, 8);
    e.witnessIds = arr(e.witnessIds).map(String).slice(0, 8);
    e.summary = capText(e.summary, 140);
  });
  trimMap(x.events, EVENT_LIMIT);
  x.factsSeen = obj(x.factsSeen);
  Object.keys(x.factsSeen).forEach(function(id){
    const f = x.factsSeen[id];
    if(!f || typeof f !== 'object') delete x.factsSeen[id];
  });
  trimMap(x.factsSeen, FACT_LIMIT);
  x.evidence = obj(x.evidence);
  Object.keys(x.evidence).forEach(function(id){
    const e = x.evidence[id];
    if(!e || typeof e !== 'object' || !x.records[e.subjectId]) delete x.evidence[id];
  });
  trimMap(x.evidence, 100);
  x.rumors = obj(x.rumors);
  Object.keys(x.rumors).forEach(function(id){
    const r = x.rumors[id];
    if(!r || typeof r !== 'object' || !x.records[r.subjectId]) delete x.rumors[id];
  });
  trimMap(x.rumors, DATA.MAX_RUMORS);
  x.conditions = obj(x.conditions);
  trimMap(x.conditions, 24);
  x.ops = obj(x.ops);
  trimMap(x.ops, 160);
  x.ledger = arr(x.ledger).filter(function(r){ return r && typeof r === 'object'; }).slice(-LEDGER_LIMIT);
  x.history = arr(x.history).filter(function(r){ return r && typeof r === 'object'; }).slice(-HISTORY_LIMIT);
  x.pastLives = arr(x.pastLives).filter(function(r){ return r && typeof r === 'object'; }).slice(-3);
  x.relics = arr(x.relics).filter(function(r){ return r && typeof r === 'object' && r.id; }).slice(-24);
  x.memoryCarriers = arr(x.memoryCarriers).map(String).filter(Boolean).slice(-24);
}

function trimPeople(s, x){
  const ids = Object.keys(x.records);
  if(ids.length <= RECORD_LIMIT) return;
  const drop = ids.filter(function(id){
    const rec = x.records[id];
    return rec && rec.track !== 'core' && rec.track !== 'kin' && !rec.knownByPlayer;
  }).sort(function(a, b){
    const ra = x.records[a], rb = x.records[b];
    return (ra.importance - rb.importance) || ((ra.alive ? 1 : 0) - (rb.alive ? 1 : 0)) || a.localeCompare(b);
  });
  let need = ids.length - RECORD_LIMIT;
  drop.forEach(function(id){
    if(need <= 0) return;
    delete x.records[id];
    delete x.relations[id];
    need--;
  });
}

function standingOf(rec, rel){
  if(!rel || !rel.metAt) return '';
  if(rel.broken) return '断交';
  if(rel.wariness >= 70 && rel.trust < 20) return '敌视';
  if(rel.debt >= 45 || rel.trust >= 60) return '生死之交';
  if(rel.trust >= 30) return '知交';
  if(rel.interest >= 35) return '合作';
  if(rec && rec.companion) return '同行';
  return '相识';
}

function metViaOf(rec, rel){
  if(!rec.knownByPlayer && !(rel && rel.metAt)) return '尚未相识';
  if(rec.source === 'v10') return '旧人物录带入';
  if(rec.source === 'v10sect') return '宗门引见';
  if(rec.source === 'v9crew') return '旧班底随行';
  if(rec.source === 'v6dynasty') return '亲族往来';
  if(rec.source === 'v3npc') return '旧日江湖相识';
  if(rec.source === 'introduced') return '他人引见';
  const ev = arr(rel && rel.events).find(function(e){ return e.type === 'met'; });
  return ev ? '当面相识' : '久别故人';
}

function playerWitnessed(s, x, rec, data){
  const actorIds = arr(data && data.actorIds).map(String);
  const witnessIds = arr(data && data.witnessIds).map(String);
  if(actorIds.indexOf('player') >= 0 || witnessIds.indexOf('player') >= 0) return true;
  if(data && (data.public === true || data.public === 1)) return true;
  if(data && (data.heardBy === 'player' || arr(data.heardBy).map(String).indexOf('player') >= 0)) return true;
  if(rec && rec.companion && String(rec.where) === playerWhere(s)) return true;
  return false;
}

function recordEvent(s, x, rec, type, payload){
  payload = payload || {};
  const month = Math.max(1, round(payload.month, nowMonth(s)));
  const id = String(payload.id || ('o6ev:' + type + ':' + rec.id + ':' + month + ':' + round(unit(s, type + rec.id + month) * 1000000, 0)));
  if(x.events[id]){ x.metrics.eventDup++; return null; }
  const actorIds = arr(payload.actorIds).map(String);
  if(actorIds.indexOf(rec.id) < 0) actorIds.unshift(rec.id);
  const witnessIds = arr(payload.witnessIds).map(String);
  const dataForVisibility = { actorIds:actorIds, witnessIds:witnessIds, public:payload.public, heardBy:payload.heardBy, channel:payload.channel };
  const visible = payload.hidden ? 0 : (playerWitnessed(s, x, rec, dataForVisibility) ? 1 : 0);
  const event = {
    id:id, subjectId:rec.id, type:String(type || 'event'), month:month, at:month,
    place:String(payload.place || rec.where || '四方'), worldId:String(payload.worldId || rec.worldId || worldIdOf(s)),
    actorIds:actorIds.slice(0, 8), witnessIds:witnessIds.slice(0, 8), visible:visible,
    public:payload.public ? 1 : 0, source:String(payload.source || 'open06').slice(0, 32),
    summary:capText(payload.summary || type, 140), data:obj(payload.data)
  };
  x.events[id] = event;
  const rel = ensureRelation(x, rec.id);
  pushCap(rel.events, {
    id:id, type:event.type, month:month, place:event.place, actorIds:event.actorIds.slice(),
    witnessIds:event.witnessIds.slice(), visible:visible, summary:event.summary, source:event.source
  }, DATA.MAX_RELATION_EVENTS);
  if(visible){
    pushCap(rec.recent, event.summary, 4);
    pushCap(x.history, { id:id, at:month, personId:rec.id, name:rec.name, type:event.type, text:event.summary }, HISTORY_LIMIT);
  }
  if(actorIds.indexOf('player') >= 0 || witnessIds.indexOf('player') >= 0){
    rel.metAt = rel.metAt || month;
    rel.lastAt = month;
    rel.seen = 1;
    rec.knownByPlayer = 1;
  }
  return event;
}

function addEvidence(s, x, rec, type, payload){
  payload = payload || {};
  const month = Math.max(1, round(payload.month, nowMonth(s)));
  const id = String(payload.id || ('o6proof:' + type + ':' + rec.id + ':' + month + ':' + (x.seq++)));
  const ev = {
    id:id, subjectId:rec.id, type:String(type || 'evidence'), month:month,
    place:String(payload.place || rec.where || '四方'), source:String(payload.source || 'open06').slice(0, 32),
    actorIds:arr(payload.actorIds).map(String).slice(0, 8), witnessIds:arr(payload.witnessIds).map(String).slice(0, 8),
    summary:capText(payload.summary || '留下了一份可以查证的凭据', 140),
    corrects:arr(payload.corrects).map(String).slice(0, 4), factId:String(payload.factId || ''),
    visible:payload.hidden ? 0 : 1, data:obj(payload.data)
  };
  x.evidence[id] = ev;
  ev.corrects.forEach(function(rumorId){
    if(x.rumors[rumorId]){
      x.rumors[rumorId].status = 'corrected';
      x.rumors[rumorId].correctedBy = id;
      x.rumors[rumorId].correctedAt = month;
    }
  });
  return ev;
}

function addRumor(s, x, rec, payload){
  payload = payload || {};
  const id = String(payload.id || ('o6rumor:' + rec.id + ':' + nowMonth(s) + ':' + (x.seq++)));
  const heardBy = arr(payload.heardBy).map(String).slice(0, 6);
  const visible = payload.visible === true || heardBy.indexOf('player') >= 0;
  const rumor = {
    id:id, subjectId:rec.id, claim:capText(payload.claim || '听见一段真假难辨的旧事', 140),
    source:String(payload.source || '传闻').slice(0, 24), month:Math.max(1, round(payload.month, nowMonth(s))),
    status:'unverified', correctedBy:'', correctedAt:0, visible:payload.hidden ? 0 : (visible ? 1 : 0),
    factId:String(payload.factId || ''), heardBy:heardBy
  };
  if(!rumor.visible && rumor.heardBy.indexOf('player') < 0) rumor.visible = 0;
  x.rumors[id] = rumor;
  return rumor;
}

function eventRelationChange(s, x, rec, rel, type, data){
  data = obj(data);
  let before = relationSnapshot(rel);
  if(type === 'rescue' || type === 'aided'){
    rel.trust = clamp(rel.trust + num(data.trust, 18), -100, 100);
    rel.debt = clamp(rel.debt + num(data.debt, 30), -100, 100);
    rel.interest = clamp(rel.interest + num(data.interest, 4), -100, 100);
    rel.wariness = clamp(rel.wariness - num(data.wariness, 12), 0, 100);
    rel.flags.aidedByPlayer = 1;
    rec.flags.aidedByPlayer = 1;
    rec.flags.path = '报恩';
    rec.needs.help = 0;
  } else if(type === 'rescued_by_npc'){
    rel.trust = clamp(rel.trust + 14, -100, 100);
    rel.debt = clamp(rel.debt + 28, -100, 100);
    rel.wariness = clamp(rel.wariness - 8, 0, 100);
    rel.flags.aidedPlayer = 1;
    rec.flags.aidedPlayer = 1;
  } else if(type === 'refused'){
    rel.trust = clamp(rel.trust - num(data.trust, 4), -100, 100);
    rel.interest = clamp(rel.interest - num(data.interest, 2), -100, 100);
    rel.wariness = clamp(rel.wariness + num(data.wariness, 9), 0, 100);
    rec.flags.path = '避嫌';
    rec.flags.refusedByPlayer = Math.max(num(rec.flags.refusedByPlayer, 0), nowMonth(s));
  } else if(type === 'shared_hardship'){
    rel.trust = clamp(rel.trust + num(data.trust, 15), -100, 100);
    rel.debt = clamp(rel.debt + num(data.debt, 16), -100, 100);
    rel.wariness = clamp(rel.wariness - 6, 0, 100);
    rel.flags.sharedHardship = 1;
    rec.flags.path = '共患难';
  } else if(type === 'breach'){
    rel.trust = clamp(rel.trust - num(data.trust, 24), -100, 100);
    rel.wariness = clamp(rel.wariness + num(data.wariness, 32), 0, 100);
    rel.interest = clamp(rel.interest - num(data.interest, 12), -100, 100);
    rel.flags.breached = 1;
    rec.flags.path = '记怨';
  } else if(type === 'debt'){
    rel.debt = clamp(rel.debt + num(data.debt, 15), -100, 100);
    rel.interest = clamp(rel.interest + num(data.interest, 4), -100, 100);
    rel.debts.push({ id:String(data.debtId || ''), amount:Math.max(0, round(data.amount, 0)), at:nowMonth(s), status:'open', creditorId:String(data.creditorId || '') });
    rel.debts = rel.debts.slice(-6);
    rec.needs.help = 1;
    rec.needs.kind = 'debt';
    rec.needs.deadline = Math.max(rec.needs.deadline, round(data.dueMonth, nowMonth(s) + 12));
    rec.flags.path = '负债';
  } else if(type === 'gift'){
    rel.gifts = Math.max(0, round(rel.gifts, 0)) + 1;
    rel.interest = clamp(rel.interest + (rel.gifts <= 2 ? 5 : 1), -100, 100);
    rel.wariness = clamp(rel.wariness - 1, 0, 100);
  } else if(type === 'refusal'){
    rel.wariness = clamp(rel.wariness + num(data.wariness, 6), 0, 100);
    rel.trust = clamp(rel.trust + num(data.trust, 1), -100, 100);
    rel.interest = clamp(rel.interest - 1, -100, 100);
  } else if(type === 'reconcile'){
    rel.trust = clamp(rel.trust + num(data.trust, 12), -100, 100);
    rel.wariness = clamp(rel.wariness - num(data.wariness, 28), 0, 100);
    rel.debt = clamp(rel.debt + num(data.debt, 5), -100, 100);
    rel.broken = 0;
    rel.brokenAt = 0;
    rec.flags.path = '和解';
  } else if(type === 'sever'){
    rel.broken = 1;
    rel.brokenAt = nowMonth(s);
    rel.trust = clamp(rel.trust - 20, -100, 100);
    rel.wariness = clamp(rel.wariness + 30, 0, 100);
    rel.promises = [];
    rec.flags.path = '断交';
  } else if(type === 'promise'){
    rel.promises.push({ id:String(data.promiseId || ''), text:capText(data.text, 80), at:nowMonth(s), dueMonth:round(data.dueMonth, nowMonth(s) + 6), status:'open' });
    rel.promises = rel.promises.slice(-6);
  } else if(type === 'promise_kept'){
    rel.trust = clamp(rel.trust + 9, -100, 100);
    rel.debt = clamp(rel.debt + 6, -100, 100);
    rel.wariness = clamp(rel.wariness - 5, 0, 100);
    rel.promises = rel.promises.map(function(p){ if(!data.promiseId || p.id === data.promiseId) p.status = 'kept'; return p; });
  } else if(type === 'move'){
    rec.flags.path = '远行';
  } else if(type === 'cooperate'){
    rel.trust = clamp(rel.trust + 7, -100, 100);
    rel.interest = clamp(rel.interest + 12, -100, 100);
    rel.wariness = clamp(rel.wariness - 7, 0, 100);
    rec.flags.path = '同行';
  } else if(type === 'feud'){
    rel.trust = clamp(rel.trust - 18, -100, 100);
    rel.interest = clamp(rel.interest - 12, -100, 100);
    rel.wariness = clamp(rel.wariness + 25, 0, 100);
    rec.flags.path = '结怨';
  }
  rel.standing = standingOf(rec, rel);
  const after = relationSnapshot(rel);
  const changes = relationChanges(before, after, 'event:' + type);
  if(changes.length) x.ledger.push({ at:nowMonth(s), kind:type, personId:rec.id, changes:changes });
  x.ledger = x.ledger.slice(-LEDGER_LIMIT);
  return changes;
}

function relationSnapshot(rel){
  return { trust:round(rel.trust, 0), debt:round(rel.debt, 0), interest:round(rel.interest, 0), wariness:round(rel.wariness, 0), standing:rel.standing || '' };
}
function relationChanges(before, after, reason){
  const out = [];
  Object.keys(after).forEach(function(k){
    if(before[k] === after[k]) return;
    out.push({ key:k, before:before[k], after:after[k], reason:reason });
  });
  return out;
}

function visibleRumors(x, rec){
  return Object.keys(x.rumors).map(function(id){ return x.rumors[id]; })
    .filter(function(r){ return r && r.subjectId === rec.id && (r.visible || r.heardBy.indexOf('player') >= 0); })
    .sort(function(a, b){ return b.month - a.month || a.id.localeCompare(b.id); }).slice(0, 3);
}
function visibleEvidence(x, rec){
  return Object.keys(x.evidence).map(function(id){ return x.evidence[id]; })
    .filter(function(e){ return e && e.subjectId === rec.id && e.visible; })
    .sort(function(a, b){ return b.month - a.month || a.id.localeCompare(b.id); }).slice(0, 3);
}
function visibleEvents(x, rec, limit){
  const rel = x.relations[rec.id];
  return arr(rel && rel.events).filter(function(e){ return e.visible; }).slice().reverse().slice(0, limit || 5);
}

function publicPerson(s, x, rec, detail){
  const rel = x.relations[rec.id] || null;
  const known = !!(rec.knownByPlayer || (rel && rel.metAt));
  const r = relationSnapshot(rel || ensureRelation(x, rec.id));
  const events = visibleEvents(x, rec, detail ? 8 : 3);
  const rumors = visibleRumors(x, rec);
  const evidence = visibleEvidence(x, rec);
  const person = {
    id:rec.id, name:rec.name, track:rec.track, trackName:DATA.TRACKS[rec.track] || '人物',
    role:rec.role, job:known ? rec.job : '尚不知其谋生',
    where:known ? rec.where : '行踪不明',
    worldId:rec.worldId, alive:!!rec.alive, lifecycle:rec.lifecycle, lifecycleName:DATA.LIFECYCLE[rec.lifecycle] || '',
    gender:rec.gender, age:known ? Math.floor(rec.ageMonths / 12) : null,
    publicGoal:rec.publicGoal || '过好自己的日子',
    relationship:known ? { known:true, standing:r.standing || standingOf(rec, rel || ensureRelation(x, rec.id)), trust:r.trust, debt:r.debt, interest:r.interest, wariness:r.wariness } : { known:false, standing:'尚未相识' },
    visibleFacts:detail ? {
      want:known ? rec.want : '尚未可知', duty:known ? rec.duty : '尚未可知', sources:known ? rec.sources.slice() : [],
      assets:known ? rec.assets : '尚未可知', bounds:known ? rec.bounds : '尚未可知',
      needs:known && rec.needs.help ? { help:true, kind:rec.needs.kind, deadline:rec.needs.deadline } : null,
      goalState:known ? Object.assign({}, rec.goalState) : null,
      secret:rec.secretKnown && rec.defId && CORE_BY_ID[rec.defId] ? CORE_BY_ID[rec.defId].secret : ''
    } : undefined,
    recent:events.map(function(e){ return { id:e.id, type:e.type, month:e.month, place:e.place, text:e.summary, witnessed:true }; }),
    rumor:rumors.map(function(rr){ return { id:rr.id, claim:rr.claim, source:rr.source, month:rr.month, status:rr.status, correctedBy:rr.correctedBy || '' }; }),
    evidence:evidence.map(function(ee){ return { id:ee.id, type:ee.type, month:ee.month, place:ee.place, summary:ee.summary, corrects:ee.corrects.slice() }; }),
    knownByPlayer:known, secretKnown:!!rec.secretKnown, inParty:!!(rec.companion || rec.partyWith === 'player'),
    metVia:known ? metViaOf(rec, rel) : '尚未相识',
    lastSeen:known ? rec.lastSeen : 0, lastContact:known ? rec.lastContact : 0, offerIds:[]
  };
  return person;
}

function view(s, opts){
  s = stateNow(s);
  if(!s) return { version:VERSION, people:[], summary:{ total:0, visible:0 }, limits:limitsOf() };
  const x = ensure(s);
  opts = opts || {};
  let rows = Object.keys(x.records).map(function(id){ return x.records[id]; }).filter(Boolean);
  if(opts.personId) rows = rows.filter(function(r){ return r.id === opts.personId || r.sourceId === opts.personId; });
  else if(!opts.all){
    rows = rows.filter(function(r){ return r.knownByPlayer || r.track === 'core'; }).slice(0, 28);
  }
  rows.sort(function(a, b){
    if((a.track === 'core') !== (b.track === 'core')) return a.track === 'core' ? -1 : 1;
    if(!!a.knownByPlayer !== !!b.knownByPlayer) return a.knownByPlayer ? -1 : 1;
    return (b.importance - a.importance) || a.id.localeCompare(b.id);
  });
  const list = rows.map(function(r){ return publicPerson(s, x, r, !!opts.detail || !!opts.personId); });
  const offerMap = {};
  offers(s, { limit:400, maxActions:24 }).forEach(function(o){
    const pid = arr(o.actorIds)[0];
    if(!pid) return;
    (offerMap[pid] = offerMap[pid] || []).push(o.id);
  });
  list.forEach(function(p){ p.offerIds = offerMap[p.id] || []; });
  const known = Object.keys(x.records).filter(function(id){ return x.records[id] && x.records[id].knownByPlayer; }).length;
  return {
    version:VERSION, month:nowMonth(s), lifeNo:x.lifeNo,
    summary:{
      total:Object.keys(x.records).length, visible:known, shown:list.length,
      living:Object.keys(x.records).filter(function(id){ return x.records[id].alive; }).length,
      companions:Object.keys(x.records).filter(function(id){ return x.records[id].companion; }).length,
      debts:Object.keys(x.relations).filter(function(id){ return x.relations[id].debt > 0; }).length,
      conditions:Object.keys(x.conditions).length,
      recent:x.history.length
    },
    people:list,
    limits:limitsOf(),
    ui:{ title:'人物往来', known:known, total:Object.keys(x.records).length }
  };
}

function limitsOf(){
  return {
    people:RECORD_LIMIT, eventsPerRelation:DATA.MAX_RELATION_EVENTS, evidencePerPerson:3,
    rumors:DATA.MAX_RUMORS, history:HISTORY_LIMIT, farUpdateMonths:DATA.FAR_UPDATE_MONTHS
  };
}

function scoreFor(rec, rel, action, choice, ctx){
  const r = relationSnapshot(rel);
  let score = 0;
  if(action === 'invite' || action === 'join_party') score = r.trust * 0.52 + r.debt * 0.62 + r.interest * 0.3 - r.wariness * 0.75;
  else if(action === 'aid' || action === 'rescue' || action === 'shelter') score = r.trust * 0.32 + r.debt * 0.5 + r.interest * 0.2 - r.wariness * 0.45 + 25;
  else if(action === 'cooperate' || action === 'commission') score = r.trust * 0.42 + r.debt * 0.22 + r.interest * 0.55 - r.wariness * 0.55;
  else if(action === 'ask_master' || action === 'take_student') score = r.trust * 0.65 + r.debt * 0.15 - r.wariness * 0.7 + 10;
  else if(action === 'trade' || action === 'help_business') score = r.interest * 0.55 + r.trust * 0.2 - r.wariness * 0.4;
  else if(action === 'reconcile') score = r.debt * 0.48 + r.trust * 0.2 - r.wariness * 0.35 + (rel.flags.sharedHardship ? 20 : 0);
  else score = r.trust * 0.4 + r.debt * 0.3 + r.interest * 0.3 - r.wariness * 0.5;
  if(choice && choice.id === 'invite_respect_duty') score += 12;
  if(choice && choice.id === 'invite_share_goal') score += 18;
  if(choice && choice.id === 'aid_with_terms') score += 10;
  if(rec.companion && action !== 'farewell') score -= 20;
  if(rec.lifecycle === 'dead' || !rec.alive) score = -999;
  if(rec.lifecycle === 'missing' && action !== 'reunite') score -= 25;
  if(rec.bounds && /不背主|不弃|守城/.test(rec.bounds) && action === 'invite') score -= 12;
  return score;
}

function needCondition(s, x, rec, rel, action, score, choice){
  if(action === 'rescue' || action === 'refusal' || action === 'reconcile' || action === 'sever' || action === 'gift') return null;
  if(score >= 26) return null;
  if(score <= 5) return { rejected:true, reason:rec.name + '没有答应。戒心仍压过情分。' };
  const key = rec.id + ':' + action;
  const existing = x.conditions[key];
  if(existing && existing.status === 'open') return { condition:existing };
  if(existing && existing.status === 'accepted') return null;
  const condition = {
    id:'cond:' + safeId(rec.id) + ':' + action, personId:rec.id, action:action, status:'open', at:nowMonth(s),
    kind:action === 'cooperate' ? 'share_risk' : action === 'invite' ? 'share_goal' : 'deposit',
    text:action === 'invite' ? '同行可以，但要先替对方分担一件牵挂。' :
      action === 'cooperate' ? '合作可以，先把风险与收益写清楚。' :
      action === 'ask_master' ? '先拿出能证明诚意的东西，再谈师承。' :
      '可以帮你，但先看你能不能拿出实际的诚意。',
    extraMonths:1, extraStones:12
  };
  x.conditions[key] = condition;
  return { condition:condition };
}

function offerChoices(action, rec, rel, score, cond){
  const base = { months:0, costs:{ stones:0 } };
  const choice = function(id, label, months, stones, requires){
    return { id:id, label:label, months:months, costs:{ stones:stones }, requires:requires || {} };
  };
  if(action === 'meet') return [choice('meet','上前搭话',0,0,{ known:false })];
  if(action === 'invite'){
    const out = [choice('invite_plain','邀对方同行一段路',1,0,{ known:true, alive:true })];
    if(score < 36) out.push(choice('invite_respect_duty','尊重对方责任，只结伴一程',1,0,{ known:true, alive:true }));
    if(score < 28) out.push(choice('invite_share_goal','先替对方分担牵挂再出发',2,12,{ known:true, alive:true, interestMin:10 }));
    return out;
  }
  if(action === 'aid') return [
    choice('aid_direct','先问清难处，再出手',2,20,{ alive:true, known:true }),
    choice('aid_with_terms','把条件讲明再相助',2,10,{ alive:true, known:true, trustMin:10 })
  ];
  if(action === 'commission') return [
    choice('commission_accept','接下对方托付',1,0,{ alive:true, known:true }),
    choice('commission_negotiate','先谈期限与报酬',1,0,{ alive:true, known:true, interestMin:8 })
  ];
  if(action === 'cooperate') return [
    choice('cooperate_plain','答应合作',2,0,{ alive:true, known:true }),
    choice('cooperate_share_risk','把风险与收益一并担下',2,10,{ alive:true, known:true })
  ];
  if(action === 'seek_help') return [
    choice('seek_help_ask','把难处说清，请对方出手',1,0,{ alive:true, known:true }),
    choice('seek_help_exchange','先许下回报，再请对方相助',1,8,{ alive:true, known:true, interestMin:8 })
  ];
  if(action === 'refuse') return [choice('refuse_decline','如实说明不能答应',0,0,{ alive:true, known:true })];
  if(action === 'ask_master') return [choice('ask_master_accept','备礼求教',1,30,{ alive:true, known:true })];
  if(action === 'take_student') return [choice('take_student_accept','正式收下这个学生',3,0,{ alive:true, known:true, adult:true })];
  if(action === 'trade') return [choice('trade_accept','按对方的规矩做一笔买卖',1,0,{ alive:true, known:true })];
  if(action === 'help_business') return [choice('business_help','帮对方把生意撑起来',2,15,{ alive:true, known:true })];
  if(action === 'shelter') return [choice('shelter_accept','替对方挡一阵风头',2,10,{ alive:true, known:true })];
  if(action === 'rescue') return [choice('rescue_go','立刻去救人',1,0,{ alive:true })];
  if(action === 'reconcile') return [
    choice('reconcile_talk','把旧事说开',1,10,{ alive:true, known:true }),
    choice('reconcile_deed','用一件实事补旧账',2,20,{ alive:true, known:true })
  ];
  if(action === 'sever') return [choice('sever_confirm','把话说到尽头',0,0,{ alive:true, known:true })];
  if(action === 'farewell') return [choice('farewell_confirm','在岔路口道别',0,0,{ known:true, companion:true })];
  if(action === 'reunite') return [choice('reunite_go','循着旧路去找',1,0,{ known:true, alive:true })];
  if(action === 'gift') return [choice('gift_small','送一份不轻不重的礼',0,20,{ known:true, alive:true })];
  if(action === 'visit') return [choice('visit_go','登门见一面',1,0,{ known:true, alive:true })];
  if(action === 'feud') return [choice('feud_confirm','把旧怨挑明',0,0,{ known:true, alive:true })];
  if(action === 'migrate') return [choice('migrate_suggest','劝对方换一处活法',3,40,{ known:true, alive:true, mobilityMin:0.2 })];
  if(action === 'retire') return [choice('retire_suggest','劝对方收手',0,0,{ known:true, alive:true })];
  if(action === 'past_echo') return [choice('past_echo_show','拿出旧物，与对方相认',1,0,{ known:false })];
  return [choice(action,'试一试',0,0,{})];
}

function makeOffer(s, x, rec, action){
  const rel = ensureRelation(x, rec.id);
  const score = scoreFor(rec, rel, action, null, null);
  const known = !!(rec.knownByPlayer || rel.metAt);
  if(!rec.alive && action !== 'meet' && action !== 'visit') return null;
  if(action === 'meet' && known) return null;
  if(action === 'past_echo'){
    if(known || !rec.priorLifeId || !x.memoryCarriers.length) return null;
  }
  if(action !== 'meet' && !known && action !== 'past_echo') return null;
  if(action === 'invite' && (rec.companion || rec.partyWith === 'player')) return null;
  if(action === 'commission' && (!rec.needs.help && !rec.publicGoal)) return null;
  if(action === 'aid' && !rec.needs.help && !rec.flags.aidedByPlayer && !rec.flags.refusedByPlayer && !(rel.debt > 0)) return null;
  if(action === 'shelter' && !rec.needs.help && rel.debt < 30) return null;
  if(action === 'rescue' && !rec.needs.help && rec.health > 60) return null;
  if(action === 'refuse' && !rec.needs.help) return null;
  if(action === 'cooperate' && rec.lifecycle === 'dead') return null;
  if(action === 'reconcile' && !rel.broken && !rel.flags.breached && rel.wariness < 55) return null;
  if(action === 'seek_help' && !rec.alive) return null;
  if(action === 'sever' && rel.broken) return null;
  if(action === 'farewell' && !rec.companion) return null;
  if(action === 'reunite' && rec.lifecycle !== 'missing' && rec.lifecycle !== 'traveling' && rec.lifecycle !== 'retired') return null;
  if(action === 'gift' && rec.lifecycle === 'dead') return null;
  if(action === 'trade' && !/商|掌柜|驿|港口|市|药|铁匠|拍卖|矿/.test(rec.job + rec.role)) return null;
  if(action === 'ask_master' && !/师|剑|丹|阵|佛|书院|药/.test(rec.job + rec.role)) return null;
  if(action === 'take_student' && rec.ageMonths > 24 * 12 && rel.trust < 15) return null;
  if(action === 'migrate' && rec.mobility < 0.2) return null;
  if(action === 'retire' && rec.ageMonths < rec.lifespanMonths * 0.55) return null;
  const where = action === 'meet' || action === 'past_echo' ? rec.where : whereWithPlayer(s, rec, action);
  const choices = offerChoices(action, rec, rel, score, x.conditions[rec.id + ':' + action]);
  const cond = x.conditions[rec.id + ':' + action];
  if(cond && cond.status === 'open'){
    const conditionKey = rec.id + ':' + action;
    choices.unshift({
      id:'condition_' + cond.kind, label:'答应条件：' + cond.text, months:cond.extraMonths,
      costs:{ stones:cond.extraStones }, requires:{ known:true, condition:true, conditionKey:conditionKey }
    });
  }
  return {
    id:'o6:' + action + ':' + rec.id, domain:'people', title:offerTitle(action, rec),
    where:where, actorIds:[rec.id], choices:choices,
    meta:{ personName:rec.name, standing:(rel.standing || standingOf(rec, rel) || '未识'), readiness:score, condition:cond ? cond.status : '' }
  };
}

function offerTitle(action, rec){
  const map = {
    meet:'与' + rec.name + '初识', invite:'邀' + rec.name + '同行', aid:rec.name + '似乎遇上了难处',
    commission:rec.name + '有话想托付', cooperate:'与' + rec.name + '合作', ask_master:'向' + rec.name + '求教',
    seek_help:'向' + rec.name + '求援', refuse:'拒绝' + rec.name + '的请求',
    take_student:'收' + rec.name + '为学生', trade:'与' + rec.name + '谈一桩买卖', help_business:'帮' + rec.name + '撑住营生',
    shelter:rec.name + '需要一处避风的地方', rescue:rec.name + '正陷在险处', reconcile:'与' + rec.name + '和解',
    sever:'与' + rec.name + '断交', farewell:'与' + rec.name + '道别', reunite:'去寻' + rec.name,
    gift:'给' + rec.name + '送一份礼', visit:'去见' + rec.name, feud:'把与' + rec.name + '的旧怨挑明',
    migrate:'劝' + rec.name + '换一处活法', retire:'劝' + rec.name + '收手', past_echo:'旧物与' + rec.name + '相认'
  };
  return map[action] || (rec.name + '的近况');
}

function whereWithPlayer(s, rec, action){
  if(action === 'rescue') return rec.where;
  if(action === 'visit' || action === 'past_echo') return rec.where;
  return playerWhere(s);
}

function offers(s, opts){
  s = stateNow(s);
  if(!s || !s.created) return [];
  const x = ensure(s);
  opts = opts || {};
  const out = [];
  const ids = Object.keys(x.records).map(function(id){ return x.records[id]; })
    .filter(function(r){
      return r && (r.knownByPlayer || r.companion || (r.alive && String(r.where) === playerWhere(s)));
    })
    .sort(function(a, b){ return (b.importance - a.importance) || a.id.localeCompare(b.id); });
  ids.forEach(function(rec){
    const actions = [];
    if(!rec.knownByPlayer){
      actions.push('meet');
      if(rec.priorLifeId && x.memoryCarriers.length) actions.push('past_echo');
    }
    else {
      if(rec.lifecycle === 'missing' || rec.lifecycle === 'traveling') actions.push('reunite');
      if(rec.needs.help) actions.push('rescue');
      if(rec.needs.help || rec.flags.aidedByPlayer || rec.flags.refusedByPlayer) actions.push('aid');
      if(rec.needs.help && rec.needs.kind === 'debt') actions.push('shelter');
      if(rec.alive) actions.push('visit','gift');
      if(rec.alive && !rec.companion) actions.push('invite');
      if(rec.alive) actions.push('cooperate','commission','seek_help');
      if(rec.alive && rec.needs.help) actions.push('refuse');
      if(rec.alive && /商|掌柜|驿|港口|市|药|铁匠|拍卖|矿/.test(rec.job + rec.role)) actions.push('trade','help_business');
      if(rec.alive && /师|剑|丹|阵|佛|书院|药/.test(rec.job + rec.role)) actions.push('ask_master');
      if(rec.alive && rec.ageMonths < 24 * 12) actions.push('take_student');
      if(rec.alive && rec.mobility >= 0.2) actions.push('migrate');
      if(rec.alive && rec.ageMonths >= rec.lifespanMonths * 0.55) actions.push('retire');
      if(rec.alive && rec.companion) actions.push('farewell');
      if(rec.alive && ((x.relations[rec.id] || {}).broken || (x.relations[rec.id] || {}).wariness >= 55)) actions.push('reconcile');
      if(rec.alive && (x.relations[rec.id] || {}).standing === '敌视') actions.push('feud');
      if(rec.alive) actions.push('sever');
      if(rec.priorLifeId && x.memoryCarriers.length) actions.push('past_echo');
    }
    actions.slice(0, opts.maxActions || 18).forEach(function(action){
      const offer = makeOffer(s, x, rec, action);
      if(offer) out.push(offer);
    });
  });
  return out.slice(0, opts.limit || 80);
}

function findOffer(s, x, id){
  const all = offers(s, { limit:200 });
  return all.find(function(o){ return o.id === id; }) || null;
}

function costAvailable(s, costs){
  costs = obj(costs);
  if(num(costs.stones, 0) > num(s.stones, 0)) return { ok:false, reason:'灵石不够' };
  return { ok:true };
}

function payCosts(s, costs, reason){
  const stones = Math.round(num(costs && costs.stones, 0));
  if(!stones) return { ok:true, changes:[] };
  if(!window.V10Core || typeof V10Core.cost !== 'function'){
    if(num(s.stones, 0) < stones) return { ok:false, reason:'灵石不够' };
    const before = num(s.stones, 0);
    s.stones = before - stones;
    return { ok:true, changes:[{ key:'stones', before:before, after:s.stones, reason:reason || '人物往来' }] };
  }
  const res = V10Core.cost(s, { stones:-stones }, reason || '人物往来', 'open06');
  if(!res || !res.ok) return { ok:false, reason:(res && (res.msg || res.reason)) || '灵石不够' };
  return { ok:true, changes:[{ key:'stones', before:num(s.stones, 0) + stones, after:num(s.stones, 0), reason:reason || '人物往来' }], tx:res.id };
}

function makeFact(s, type, actorIds, data, month, suffix){
  const m = Math.max(1, round(month, nowMonth(s)));
  const signed = { type:type, month:m, worldId:worldIdOf(s), actorIds:arr(actorIds).map(String), data:obj(data), suffix:String(suffix || '') };
  const id = 'o6f:' + safeId(type) + ':' + hash(stableJson(signed)).toString(36);
  return { id:id, type:type, month:m, worldId:signed.worldId, actorIds:signed.actorIds, data:signed.data, source:'open06' };
}

function act(s, id, choiceId, ctx){
  s = stateNow(s);
  ctx = ctx || {};
  if(!s || !s.created) return { ok:false, reason:'命途尚未落笔', changes:[], facts:[] };
  if(s.mortalDead) return { ok:false, reason:'此生已落幕', changes:[], facts:[] };
  const x = ensure(s);
  const token = ctx.token ? String(ctx.token) : '';
  if(token && x.ops[token]) return { ok:true, duplicate:true, reason:'这一步已经结算过', changes:[], facts:[] };
  const offer = findOffer(s, x, id);
  if(!offer) return { ok:false, reason:'眼前没有这件事', changes:[], facts:[] };
  const rec = x.records[arr(offer.actorIds)[0]] || null;
  const choice = arr(offer.choices).find(function(c){ return c.id === choiceId; });
  if(!rec || !choice) return { ok:false, reason:'这件事已经变了', changes:[], facts:[] };
  if(!requirementOk(s, x, rec, choice.requires)) return { ok:false, reason:'眼下还不满足这个条件', changes:[], facts:[] };
  const action = actionOfOffer(offer.id);
  if(!rec.alive && ['invite','aid','commission','cooperate','ask_master','take_student','trade','help_business','shelter','rescue','feud','migrate','retire','gift','seek_help','refuse'].indexOf(action) >= 0){
    return { ok:false, reason:rec.name + '已经不在人世', changes:[], facts:[] };
  }
  if(action === 'meet') return doMeet(s, x, rec, choice, ctx);
  if(action === 'gift') return doGift(s, x, rec, choice, ctx);
  if(action === 'invite') return doInvite(s, x, rec, choice, ctx);
  if(action === 'aid') return doAid(s, x, rec, choice, ctx);
  if(action === 'rescue') return doRescue(s, x, rec, choice, ctx);
  if(action === 'commission') return doCommission(s, x, rec, choice, ctx);
  if(action === 'cooperate') return doCooperate(s, x, rec, choice, ctx);
  if(action === 'seek_help') return doSeekHelp(s, x, rec, choice, ctx);
  if(action === 'refuse') return doRefuse(s, x, rec, choice, ctx);
  if(action === 'ask_master' || action === 'take_student') return doTeaching(s, x, rec, action, choice, ctx);
  if(action === 'trade' || action === 'help_business') return doBusiness(s, x, rec, action, choice, ctx);
  if(action === 'shelter') return doShelter(s, x, rec, choice, ctx);
  if(action === 'reconcile') return doReconcile(s, x, rec, choice, ctx);
  if(action === 'sever') return doSever(s, x, rec, choice, ctx);
  if(action === 'farewell') return doFarewell(s, x, rec, choice, ctx);
  if(action === 'reunite') return doReunite(s, x, rec, choice, ctx);
  if(action === 'visit') return doVisit(s, x, rec, choice, ctx);
  if(action === 'feud') return doFeud(s, x, rec, choice, ctx);
  if(action === 'migrate') return doMigrateOffer(s, x, rec, choice, ctx);
  if(action === 'retire') return doRetireOffer(s, x, rec, choice, ctx);
  if(action === 'past_echo') return doPastEcho(s, x, rec, choice, ctx);
  return { ok:false, reason:'这件事还不会做', changes:[], facts:[] };
}

function actionOfOffer(id){
  const parts = String(id || '').split(':');
  return parts[1] || '';
}

function requirementOk(s, x, rec, req){
  req = obj(req);
  if(!rec) return false;
  if(req.alive && !rec.alive) return false;
  if(req.known && !rec.knownByPlayer) return false;
  if(req.companion && !rec.companion) return false;
  if(req.adult && !isAdult(s)) return false;
  const rel = ensureRelation(x, rec.id);
  if(req.trustMin != null && rel.trust < num(req.trustMin, 0)) return false;
  if(req.interestMin != null && rel.interest < num(req.interestMin, 0)) return false;
  if(req.mobilityMin != null && rec.mobility < num(req.mobilityMin, 0)) return false;
  if(req.condition){
    const cond = x.conditions[String(req.conditionKey || '')];
    if(!cond || cond.status !== 'open') return false;
  }
  return true;
}

function finishAction(s, x, rec, action, choice, ctx, payload){
  payload = payload || {};
  const costs = Object.assign({ stones:0 }, obj(choice.costs));
  const paid = payCosts(s, costs, '人物往来 · ' + action);
  if(!paid.ok) return { ok:false, reason:paid.reason || '代价付不起', changes:[], facts:[] };
  const months = Math.max(0, round(choice.months, 0));
  const changes = paid.changes.slice();
  const month = nowMonth(s);
  const rel = ensureRelation(x, rec.id);
  rel.lastAt = month;
  rel.lastActions[action] = month;
  rel.metAt = rel.metAt || month;
  rec.knownByPlayer = 1;
  rec.lastContact = month;
  rec.lastSeen = month;
  const fact = makeFact(s, payload.factType || ('people.' + action), [rec.id, 'player'], Object.assign({
    personId:rec.id, action:action, choiceId:choice.id, months:months, place:rec.where
  }, obj(payload.factData)), month, choice.id);
  if(payload.event){
    const event = recordEvent(s, x, rec, payload.event.type || action, Object.assign({
      id:fact.id, actorIds:[rec.id, 'player'], witnessIds:['player'], place:rec.where,
      month:month, summary:payload.event.summary || payload.text || '你们有了一次往来', source:'player'
    }, obj(payload.event)));
    if(event) fact.id = event.id;
  }
  const before = relationSnapshot(rel);
  if(payload.relationType) eventRelationChange(s, x, rec, rel, payload.relationType, payload.relation || {});
  if(payload.set) Object.assign(rec, obj(payload.set));
  if(payload.flags) Object.assign(rec.flags, obj(payload.flags));
  const after = relationSnapshot(rel);
  changes.push.apply(changes, relationChanges(before, after, action));
  if(payload.extraChanges) changes.push.apply(changes, arr(payload.extraChanges));
  if(tokenStore(ctx, x)) x.ops[ctx.token] = month;
  const facts = [fact];
  arr(payload.extraFacts).forEach(function(spec, index){
    if(!spec || !spec.type) return;
    facts.push(makeFact(s, spec.type, spec.actorIds || [rec.id, 'player'], spec.data || {}, month, action + ':extra:' + index));
  });
  return { ok:true, reason:'', text:payload.text || ('与' + rec.name + '的事谈成了。'), changes:changes, facts:facts, months:months, person:publicPerson(s, x, rec, true) };
}

function tokenStore(ctx, x){
  return !!(ctx && ctx.token);
}

function opportunityResult(s, x, rec, action, choice, ctx, effect){
  const score = scoreFor(rec, ensureRelation(x, rec.id), action, choice, ctx);
  const conditionKey = String((choice && choice.requires && choice.requires.conditionKey) || (rec.id + ':' + action));
  const conditionChoice = /^condition_/.test(String(choice && choice.id || ''));
  const condition = x.conditions[conditionKey];
  if(conditionChoice && (!condition || condition.status !== 'open')){
    return { ok:false, reason:'先前谈好的条件已经变了', changes:[], facts:[] };
  }
  if(effect.acceptAt == null) effect.acceptAt = 26;
  if(!conditionChoice && score < effect.acceptAt){
    const cond = needCondition(s, x, rec, ensureRelation(x, rec.id), action, score, choice);
    if(cond && cond.rejected){
      const rel = ensureRelation(x, rec.id);
      const before = relationSnapshot(rel);
      eventRelationChange(s, x, rec, rel, 'refused', { trust:3, interest:1, wariness:5 });
      recordEvent(s, x, rec, 'refused', { actorIds:[rec.id, 'player'], witnessIds:['player'], place:rec.where, summary:rec.name + '拒绝了你的提议。', source:'player' });
      return { ok:false, reason:cond.reason, changes:relationChanges(before, relationSnapshot(rel), 'rejected'), facts:[] };
    }
    if(cond && cond.condition){
      const fact = makeFact(s, 'people.condition', [rec.id, 'player'], { personId:rec.id, action:action, condition:cond.condition }, nowMonth(s), cond.condition.id);
      return { ok:false, reason:rec.name + '提出条件：' + cond.condition.text, changes:[], facts:[fact], condition:cond.condition };
    }
  }
  const result = finishAction(s, x, rec, action, choice, ctx, effect);
  if(result.ok && conditionChoice && condition && condition.status === 'open'){
    condition.status = 'accepted';
    condition.acceptedAt = nowMonth(s);
  }
  return result;
}

function doMeet(s, x, rec, choice, ctx){
  if(rec.knownByPlayer) return { ok:false, reason:'你们已经相识', changes:[], facts:[] };
  return finishAction(s, x, rec, 'meet', Object.assign({}, choice, { months:0, costs:{ stones:0 } }), ctx, {
    relationType:'met',
    text:'你在' + rec.where + '与' + rec.name + '说了第一句话。',
    event:{ type:'met', summary:'在' + rec.where + '与' + rec.name + '相识。' },
    factType:'people.met',
    extraChanges:[]
  });
}

function doGift(s, x, rec, choice, ctx){
  const rel = ensureRelation(x, rec.id);
  const month = nowMonth(s);
  if(num(rel.lastActions.gift, 0) >= month) return { ok:false, reason:'这个月已经送过礼了', changes:[], facts:[] };
  return finishAction(s, x, rec, 'gift', choice, ctx, {
    relationType:'gift',
    text:'你把礼物递给' + rec.name + '。对方收下了，神色比从前松动一点。',
    event:{ type:'gift', summary:'你给' + rec.name + '送了一份礼。' },
    factType:'people.gift'
  });
}

function doInvite(s, x, rec, choice, ctx){
  const effect = {
    acceptAt:choice.id === 'invite_plain' ? 24 : 18,
    relationType:'invite',
    text:rec.name + '答应与你同行一段路。',
    set:{ companion:1, partyWith:'player', lifecycle:'traveling', where:playerWhere(s) },
    event:{ type:'joined', summary:rec.name + '答应与你同行。' },
    factType:'people.joined'
  };
  return opportunityResult(s, x, rec, 'invite', choice, ctx, effect);
}

function doAid(s, x, rec, choice, ctx){
  const effect = {
    acceptAt:choice.id === 'aid_direct' ? 8 : 2,
    relationType:'rescue',
    relation:{ trust:15, debt:26, interest:4 },
    text:'你替' + rec.name + '把眼前的难处扛了下来。',
    set:{ needs:Object.assign({}, rec.needs, { help:0, kind:'', deadline:0 }), status:'受过你的援手' },
    flags:{ aidedByPlayer:1, path:'报恩' },
    event:{ type:'rescue', summary:'你替' + rec.name + '解了一次难。' },
    factType:'people.aided',
    extraFacts:[{
      type:'people.debt', actorIds:[rec.id, 'player'],
      data:{ personId:rec.id, debtId:rec.id + ':aid:' + nowMonth(s), amount:0, dueMonth:nowMonth(s) + 12, reason:'受你援手', creditorId:'player', kind:'obligation' }
    }]
  };
  return opportunityResult(s, x, rec, 'aid', choice, ctx, effect);
}

function doRescue(s, x, rec, choice, ctx){
  if(!rec.needs.help && rec.health > 60) return { ok:false, reason:'眼下没有人陷在险处', changes:[], facts:[] };
  return finishAction(s, x, rec, 'rescue', Object.assign({}, choice, { months:1, costs:{ stones:0 } }), ctx, {
    relationType:'rescue',
    relation:{ trust:22, debt:38, interest:3, wariness:8 },
    text:'你赶到' + rec.where + '，把' + rec.name + '从险处带了出来。',
    set:{ health:Math.max(30, rec.health), needs:Object.assign({}, rec.needs, { help:0, kind:'', deadline:0 }), status:'欠你一次救命之恩' },
    flags:{ aidedByPlayer:1, path:'报恩', rescuedAt:nowMonth(s) },
    event:{ type:'rescue', summary:'你在' + rec.where + '救了' + rec.name + '。' },
    factType:'people.aided',
    extraFacts:[{
      type:'people.debt', actorIds:[rec.id, 'player'],
      data:{ personId:rec.id, debtId:rec.id + ':rescue:' + nowMonth(s), amount:0, dueMonth:nowMonth(s) + 24, reason:'救命之恩', creditorId:'player', kind:'obligation' }
    }]
  });
}

function doCommission(s, x, rec, choice, ctx){
  const effect = {
    acceptAt:choice.id === 'commission_negotiate' ? 8 : 16,
    relationType:'commission',
    text:rec.name + '把一件私事托付给你，约定日后再谈结果。',
    set:{ needs:Object.assign({}, rec.needs, { help:1, kind:'commission', deadline:nowMonth(s) + 6 }), status:'有一件事托付给你' },
    event:{ type:'commission', summary:rec.name + '托付你一件事。' },
    factType:'people.commission'
  };
  return opportunityResult(s, x, rec, 'commission', choice, ctx, effect);
}

function doCooperate(s, x, rec, choice, ctx){
  const effect = {
    acceptAt:choice.id === 'cooperate_share_risk' ? 12 : 20,
    relationType:'cooperate',
    text:rec.name + '同意与你合作，但把边界说得很清楚。',
    set:{ lifecycle:rec.lifecycle, status:'与你合作中' },
    event:{ type:'cooperate', summary:rec.name + '与你谈成一桩合作。' },
    factType:'people.cooperate'
  };
  return opportunityResult(s, x, rec, 'cooperate', choice, ctx, effect);
}

function doSeekHelp(s, x, rec, choice, ctx){
  const effect = {
    acceptAt:choice.id === 'seek_help_exchange' ? 10 : 20,
    relationType:'rescued_by_npc',
    text:rec.name + '听完你的难处，答应替你想想办法。',
    set:{ status:'曾在你求援时出手' },
    flags:{ aidedPlayer:1, path:'护人' },
    event:{ type:'aided', summary:'你向' + rec.name + '求援，对方答应出手。' },
    factType:'people.aided',
    extraFacts:[{
      type:'people.debt', actorIds:[rec.id, 'player'],
      data:{ personId:rec.id, debtId:rec.id + ':player-debt:' + nowMonth(s), amount:0, dueMonth:nowMonth(s) + 12, reason:'你欠对方一次援手', creditorId:rec.id, kind:'owed' }
    }]
  };
  return opportunityResult(s, x, rec, 'seek_help', choice, ctx, effect);
}

function doRefuse(s, x, rec, choice, ctx){
  return finishAction(s, x, rec, 'refuse', Object.assign({}, choice, { months:0, costs:{ stones:0 } }), ctx, {
    relationType:'refusal',
    relation:{ wariness:4, trust:1, interest:-1 },
    text:'你没有应下' + rec.name + '的请求，把话说得清楚而克制。',
    set:{ status:'你没有应下这件事' },
    flags:{ playerDeclined:nowMonth(s) },
    event:{ type:'declined', summary:'你婉拒了' + rec.name + '的请求。' },
    factType:'people.refused'
  });
}

function doTeaching(s, x, rec, action, choice, ctx){
  if(action === 'take_student' && !isAdult(s)) return { ok:false, reason:'你自己还未成年，不能正式收徒', changes:[], facts:[] };
  const effect = {
    acceptAt:action === 'ask_master' ? 18 : 10,
    relationType:'teaching',
    text:action === 'ask_master' ? rec.name + '收下了你的礼，答应指点你一段。' : rec.name + '向你行了一礼，正式记入门下。',
    set:action === 'take_student' ? { masterId:'player', status:'你的学生' } : { status:'你的半个师父' },
    event:{ type:action, summary:action === 'ask_master' ? '你向' + rec.name + '求教。' : rec.name + '成了你的学生。' },
    factType:'people.' + action
  };
  return opportunityResult(s, x, rec, action, choice, ctx, effect);
}

function doBusiness(s, x, rec, action, choice, ctx){
  const effect = {
    acceptAt:action === 'help_business' ? 4 : 14,
    relationType:action === 'help_business' ? 'aid' : 'trade',
    text:action === 'help_business' ? '你替' + rec.name + '撑住了这桩营生。' : '你们按对方的规矩做成了一笔买卖。',
    set:action === 'help_business' ? { status:'营生暂时稳住了' } : { status:'与你有一笔生意往来' },
    event:{ type:action, summary:action === 'help_business' ? '你帮' + rec.name + '稳住了营生。' : '你与' + rec.name + '谈成一笔买卖。' },
    factType:'people.' + action
  };
  return opportunityResult(s, x, rec, action, choice, ctx, effect);
}

function doShelter(s, x, rec, choice, ctx){
  return finishAction(s, x, rec, 'shelter', choice, ctx, {
    relationType:'rescue',
    relation:{ trust:12, debt:20, wariness:6 },
    text:'你把' + rec.name + '安置在一处不被债主找到的地方。',
    set:{ needs:Object.assign({}, rec.needs, { help:0, kind:'', deadline:0 }), status:'暂避风头', lifecycle:'secluded' },
    event:{ type:'shelter', summary:'你替' + rec.name + '挡下了一阵风头。' },
    factType:'people.sheltered',
    extraFacts:[{
      type:'people.debt', actorIds:[rec.id, 'player'],
      data:{ personId:rec.id, debtId:rec.id + ':shelter:' + nowMonth(s), amount:0, dueMonth:nowMonth(s) + 12, reason:'受你庇护', creditorId:'player', kind:'obligation' }
    }]
  });
}

function doReconcile(s, x, rec, choice, ctx){
  const rel = ensureRelation(x, rec.id);
  const prior = obj(rel.prior);
  const basis = rel.debt >= 15 || rel.trust >= 25 || rel.interest >= 25 ||
    rel.flags.sharedHardship || rel.flags.aidedByPlayer || rel.flags.aidedPlayer ||
    num(prior.debt, 0) >= 15 || num(prior.trust, 0) >= 25 || num(prior.interest, 0) >= 25;
  if(!rel.broken && !rel.flags.breached && rel.wariness < 55) return { ok:false, reason:'你们之间还没有需要修补的裂痕', changes:[], facts:[] };
  if(!basis) return { ok:false, reason:'旧怨没有可依凭的旧情，话再软也落不到地上', changes:[], facts:[] };
  return finishAction(s, x, rec, 'reconcile', choice, ctx, {
    relationType:'reconcile',
    text:choice.id === 'reconcile_deed' ? '你没有只说软话，而是拿一件实事补上了旧账。' : '你们把旧事从头说了一遍，谁也没有替谁遮掩。',
    set:{ status:'旧怨暂时放下' },
    event:{ type:'reconcile', summary:'你与' + rec.name + '把旧怨说开。' },
    factType:'people.reconciled'
  });
}

function doSever(s, x, rec, choice, ctx){
  const rel = ensureRelation(x, rec.id);
  if(rel.broken) return { ok:false, reason:'你们已经断交', changes:[], facts:[] };
  return finishAction(s, x, rec, 'sever', choice, ctx, {
    relationType:'sever',
    text:'你把话说到了尽头。' + rec.name + '没有拦你。',
    set:{ companion:0, partyWith:'', status:'与你断交' },
    event:{ type:'sever', summary:'你与' + rec.name + '断交。' },
    factType:'people.severed'
  });
}

function doFarewell(s, x, rec, choice, ctx){
  if(!rec.companion) return { ok:false, reason:'对方并没有与你同行', changes:[], facts:[] };
  return finishAction(s, x, rec, 'farewell', Object.assign({}, choice, { months:0, costs:{ stones:0 } }), ctx, {
    relationType:'farewell',
    text:'你们在岔路口道别。' + rec.name + '往自己的路上去了。',
    set:{ companion:0, partyWith:'', lifecycle:'resident' },
    event:{ type:'farewell', summary:'你与' + rec.name + '在岔路口道别。' },
    factType:'people.farewell'
  });
}

function doVisit(s, x, rec, choice, ctx){
  return finishAction(s, x, rec, 'visit', choice, ctx, {
    relationType:'visit',
    text:'你去' + rec.where + '见了' + rec.name + '一面。',
    event:{ type:'visit', summary:'你登门见了' + rec.name + '。' },
    factType:'people.visited'
  });
}

function doReunite(s, x, rec, choice, ctx){
  if(['missing','traveling','retired'].indexOf(rec.lifecycle) < 0) return { ok:false, reason:'对方并没有远走', changes:[], facts:[] };
  return finishAction(s, x, rec, 'reunite', choice, ctx, {
    relationType:'reunion',
    text:'你循着旧路找到了' + rec.name + '。',
    set:{ lifecycle:'resident', status:'与你重逢' },
    event:{ type:'reunion', summary:'你找到了' + rec.name + '。' },
    factType:'people.reunion'
  });
}

function doFeud(s, x, rec, choice, ctx){
  const rel = ensureRelation(x, rec.id);
  if(rel.standing !== '敌视' && rel.wariness < 55) return { ok:false, reason:'你们还没走到要挑明旧怨的地步', changes:[], facts:[] };
  return finishAction(s, x, rec, 'feud', choice, ctx, {
    relationType:'feud',
    text:'你把旧怨摆到了桌面上。' + rec.name + '没有退。',
    set:{ status:'与你结怨' },
    event:{ type:'feud', summary:'你与' + rec.name + '结下明怨。' },
    factType:'people.feud'
  });
}

function doMigrateOffer(s, x, rec, choice, ctx){
  const places = ['青石城', '散修雾市', '听澜港', '北境边城', '远州'];
  const oldWhere = rec.where;
  let index = Math.floor(unit(s, 'migrate-to:' + rec.id + ':' + nowMonth(s)) * places.length);
  if(places[index] === oldWhere) index = (index + 1) % places.length;
  const destination = places[index];
  const effect = {
    acceptAt:14,
    relationType:'move',
    text:rec.name + '听了你的话，开始收拾行囊。',
    set:{ lifecycle:'traveling', where:destination, evolved:1, status:'准备迁居' },
    event:{ type:'move', summary:rec.name + '决定离开' + oldWhere + '，迁往' + destination + '。' },
    factType:'people.moved'
  };
  return opportunityResult(s, x, rec, 'migrate', choice, ctx, effect);
}

function doRetireOffer(s, x, rec, choice, ctx){
  return finishAction(s, x, rec, 'retire', Object.assign({}, choice, { months:0 }), ctx, {
    relationType:'retire',
    text:rec.name + '没有立刻答应，只把手里的事放慢了一点。',
    set:{ lifecycle:'retired', status:'退出一线' },
    event:{ type:'retire', summary:rec.name + '退出了原来的位置。' },
    factType:'people.retired'
  });
}

function doPastEcho(s, x, rec, choice, ctx){
  if(rec.knownByPlayer) return { ok:false, reason:'你们已经重新相识', changes:[], facts:[] };
  if(!rec.priorLifeId || !x.memoryCarriers.length) return { ok:false, reason:'你手里没有能证明前世的旧物', changes:[], facts:[] };
  const carrier = rec.carrierId || x.memoryCarriers[0];
  return finishAction(s, x, rec, 'past_echo', choice, ctx, {
    relationType:'past_echo',
    text:'旧物在掌心发烫。' + rec.name + '看着它，像想起了一个不属于今生的名字。',
    set:{ knownByPlayer:1, status:'前世回声' },
    event:{ type:'past_echo', summary:'你凭旧物与' + rec.name + '重新相识。' },
    factType:'people.past_echo',
    factData:{ carrierId:carrier, priorLifeId:rec.priorLifeId }
  });
}

function markDeadInternal(s, x, rec, reason, month){
  if(!rec || !rec.alive) return false;
  rec.alive = 0;
  rec.lifecycle = 'dead';
  rec.status = String(reason || '离世');
  rec.deathMonth = Math.max(1, round(month, nowMonth(s)));
  rec.exitReason = capText(reason || '寿元已尽', 80);
  rec.companion = 0;
  rec.partyWith = '';
  x.metrics.deaths++;
  return true;
}

function rememberFact(x, id, type, month){
  x.factsSeen[id] = { type:String(type).slice(0, 40), at:Math.max(1, round(month, 1)), id:id };
  trimMap(x.factsSeen, FACT_LIMIT);
}

function consume(s, fact){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, reason:'命途尚未落笔', changes:[], facts:[], duplicate:false };
  if(!fact || !fact.type) return { ok:false, reason:'事实为空', changes:[], facts:[], duplicate:false };
  const x = ensure(s);
  const signed = {
    type:fact.type, month:round(fact.month, nowMonth(s)), worldId:String(fact.worldId || worldIdOf(s)),
    actorIds:arr(fact.actorIds).map(String), data:obj(fact.data)
  };
  const id = String(fact.id || ('o6in:' + safeId(fact.type) + ':' + hash(stableJson(signed)).toString(36)));
  if(x.factsSeen[id]){ return { ok:true, duplicate:true, reason:'同一事实已经结算过', changes:[], facts:[] }; }
  if(x.events[id] || x.evidence[id] || x.rumors[id]){
    rememberFact(x, id, fact.type, signed.month);
    return { ok:true, duplicate:true, reason:'同一事实已经留下记录', changes:[], facts:[] };
  }
  let result = { ok:true, duplicate:false, reason:'', changes:[], facts:[] };
  try {
    if(fact.type === 'people.moved' || fact.type === 'world.moved') result = consumeMoved(s, x, id, fact);
    else if(fact.type === 'people.debt') result = consumeDebt(s, x, id, fact);
    else if(fact.type === 'people.aided') result = consumeAided(s, x, id, fact);
    else if(fact.type === 'people.died') result = consumeDied(s, x, id, fact);
    else if(fact.type === 'people.introduced') result = consumeIntroduced(s, x, id, fact);
    else if(fact.type === 'people.rumor') result = consumeRumor(s, x, id, fact);
    else if(fact.type === 'people.evidence') result = consumeEvidence(s, x, id, fact);
    else if(fact.type === 'people.gift') result = consumeGift(s, x, id, fact);
    else if(fact.type.indexOf('sect.') === 0) result = consumeSect(s, x, id, fact);
    else if(fact.type.indexOf('economy.') === 0 || fact.type.indexOf('trade.') === 0) result = consumeTrade(s, x, id, fact);
    else if(fact.type.indexOf('story.') === 0 || fact.type.indexOf('player.') === 0) result = consumePlayer(s, x, id, fact);
    else result = { ok:true, duplicate:false, reason:'这个事实不影响人物', changes:[], facts:[] };
  } catch(err){
    result = { ok:false, duplicate:false, reason:'人物事实未能结算', changes:[], facts:[] };
  }
  if(!result || typeof result !== 'object') result = { ok:true, duplicate:false, reason:'', changes:[], facts:[] };
  if(result.ok !== false) rememberFact(x, id, fact.type, signed.month);
  result.duplicate = !!result.duplicate;
  return result;
}

function targetRecord(s, x, fact){
  const data = obj(fact.data);
  const ids = [data.personId, data.person, data.subjectId, data.id].concat(arr(fact.actorIds)).filter(Boolean).map(String);
  const rawId = ids.find(function(v){ return x.records[v]; }) || '';
  if(rawId) return { rec:x.records[rawId], id:rawId };
  const name = String(data.name || data.personName || '').trim();
  if(name){
    const byName = Object.keys(x.records).filter(function(k){ return x.records[k].name === name; });
    if(byName.length === 1) return { rec:x.records[byName[0]], id:byName[0] };
  }
  return { rec:null, id:'' };
}

function ensureIncomingRecord(s, x, fact, track){
  const found = targetRecord(s, x, fact);
  if(found.rec) return found;
  const data = obj(fact.data);
  const rawId = data.personId || data.subjectId || (arr(fact.actorIds)[0] && arr(fact.actorIds)[0] !== 'player' ? arr(fact.actorIds)[0] : '');
  if(!rawId || Object.keys(x.records).length >= RECORD_LIMIT) return { rec:null, id:'' };
  const id = String(rawId).indexOf(':') >= 0 ? String(rawId) : 'in:' + safeId(rawId);
  const rec = makeBaseRecord(s, id, {
    source:'fact', sourceId:rawId, name:data.name || data.personName || ('人物 ' + safeId(rawId)),
    role:data.role || '江湖人', job:data.job || '谋生', where:data.where || data.place || '四方',
    ageMonths:data.ageMonths, lifespan:data.lifespan, want:data.want, publicGoal:data.goal,
    knownByPlayer:data.knownByPlayer, alive:data.alive
  }, track || 'resident');
  x.records[id] = rec;
  return { rec:rec, id:id };
}

function consumeMoved(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'traveling');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到迁居的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const before = rec.where;
  rec.where = String(data.to || data.where || data.place || rec.where);
  rec.home = String(data.home || rec.home || rec.where);
  rec.worldId = String(data.worldId || fact.worldId || rec.worldId);
  rec.lifecycle = String(data.lifecycle || 'traveling');
  rec.evolved = 1;
  rec.status = String(data.status || rec.status || '已迁往' + rec.where);
  if(data.missing) rec.lifecycle = 'missing';
  const rel = ensureRelation(x, rec.id);
  const known = rec.knownByPlayer || playerWitnessed(s, x, rec, { actorIds:fact.actorIds, heardBy:data.heardBy, channel:data.channel });
  const event = recordEvent(s, x, rec, 'move', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + '从' + before + '迁往' + rec.where + '。', source:'fact',
    heardBy:known ? 'player' : '', channel:data.channel || ''
  });
  return { ok:true, changes:[{ key:'where', before:before, after:rec.where, reason:'迁居' }], facts:[], event:event ? event.id : '' };
}

function consumeDebt(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'resident');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到负债的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const rel = ensureRelation(x, rec.id);
  const before = relationSnapshot(rel);
  eventRelationChange(s, x, rec, rel, 'debt', data);
  const event = recordEvent(s, x, rec, 'debt', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + '欠下一笔' + (data.amount ? data.amount + ' 灵石' : '人情') + '的债。',
    source:'fact', heardBy:data.heardBy, channel:data.channel, data:data
  });
  return { ok:true, changes:relationChanges(before, relationSnapshot(rel), 'debt'), facts:[], event:event ? event.id : '' };
}

function consumeAided(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'companion');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到施援的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const rel = ensureRelation(x, rec.id);
  const before = relationSnapshot(rel);
  eventRelationChange(s, x, rec, rel, 'rescued_by_npc', data);
  rec.flags.aidedPlayer = 1;
  rec.flags.path = '护人';
  rec.status = String(data.status || '曾在你危难时出手');
  const event = recordEvent(s, x, rec, 'aided', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:arr(data.witnessIds).concat(['player']), place:String(data.place || rec.where),
    month:fact.month, summary:rec.name + '在你危难时伸了手。', source:'fact', public:data.public,
    data:data
  });
  return { ok:true, changes:relationChanges(before, relationSnapshot(rel), 'aided'), facts:[], event:event ? event.id : '' };
}

function consumeDied(s, x, id, fact){
  const found = targetRecord(s, x, fact);
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到离世的人', changes:[], facts:[] };
  if(!rec.alive) return { ok:true, duplicate:true, reason:'人物已经离世', changes:[], facts:[] };
  const data = obj(fact.data);
  const before = { alive:1, lifecycle:rec.lifecycle, where:rec.where };
  markDeadInternal(s, x, rec, data.reason || '离世', fact.month);
  if(data.where) rec.where = String(data.where);
  const rel = ensureRelation(x, rec.id);
  rel.lastAt = Math.max(rel.lastAt || 0, round(fact.month, nowMonth(s)));
  const relic = {
    id:'relic:' + safeId(rec.id) + ':' + round(fact.month, nowMonth(s)), personId:rec.id, name:rec.name,
    kind:String(data.relic || '遗物'), text:String(data.relicText || (rec.name + '留下了一件旧物，和几笔没有说完的话。')).slice(0, 120),
    month:round(fact.month, nowMonth(s)), where:String(data.where || rec.where), held:0, heirId:String(data.heirId || '')
  };
  if(data.relic || data.relicText || rec.track === 'core') x.relics.push(relic);
  rec.relicIds = arr(rec.relicIds).concat([relic.id]).slice(-4);
  const witness = playerWitnessed(s, x, rec, { actorIds:fact.actorIds, heardBy:data.heardBy, channel:data.channel, public:data.public });
  const event = recordEvent(s, x, rec, 'died', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + '在' + rec.where + '离世。' + (data.reason ? '（' + data.reason + '）' : ''),
    source:'fact', heardBy:witness ? 'player' : data.heardBy, channel:data.channel, public:data.public
  });
  const facts = [];
  if(data.nextId || data.reincarnate){
    const next = createSuccessor(s, x, rec, data, fact);
    if(next) facts.push(makeFact(s, 'people.reincarnated', [rec.id, next.id], { priorLifeId:rec.id, personId:next.id, carrierId:next.carrierId, knownByPlayer:0 }, fact.month, 'successor'));
  } else if(rec.childIds.length){
    const heir = x.records[rec.childIds[0]];
    if(heir && heir.alive){
      heir.parentIds = heir.parentIds.indexOf(rec.id) >= 0 ? heir.parentIds : heir.parentIds.concat([rec.id]).slice(-2);
      heir.needs.help = 1;
      heir.needs.kind = 'funeral';
      heir.needs.deadline = round(fact.month, nowMonth(s)) + 3;
      facts.push(makeFact(s, 'people.debt', [heir.id, 'player'], { personId:heir.id, debtId:heir.id + ':funeral', amount:0, dueMonth:heir.needs.deadline, reason:'故人之后来报丧' }, fact.month, 'heir'));
    }
  }
  return {
    ok:true, changes:[
      { key:'alive', before:before.alive, after:0, reason:'离世' },
      { key:'lifecycle', before:before.lifecycle, after:rec.lifecycle, reason:'离世' }
    ], facts:facts, event:event ? event.id : '', relic:relic
  };
}

function createSuccessor(s, x, rec, data, fact){
  if(Object.keys(x.records).length >= RECORD_LIMIT) return null;
  const nextData = data.reincarnate && typeof data.reincarnate === 'object' ? data.reincarnate : data;
  const nextId = String(data.nextId || nextData.nextId || ('reinc:' + safeId(rec.id) + ':' + (x.metrics.reincarnations + 1)));
  if(x.records[nextId]) return x.records[nextId];
  const name = String(nextData.name || (rec.name + '的转世'));
  const successor = makeBaseRecord(s, nextId, {
    source:'reincarnation', sourceId:nextId, name:name, role:nextData.role || '新身份',
    job:nextData.job || '重新谋生', where:nextData.where || rec.where, home:nextData.where || rec.where,
    ageMonths:nextData.ageMonths || 18 * 12, lifespan:nextData.lifespan || 70,
    want:nextData.want || '先把这一世活明白', publicGoal:nextData.goal || '过完这一世',
    knownByPlayer:0, alive:1, priorLifeId:rec.id, carrierId:String(data.carrierId || nextData.carrierId || '')
  }, 'resident');
  successor.lifeNo = Math.max(2, round(rec.lifeNo + 1, 2));
  successor.flags = { reincarnated:1, formerName:rec.name, priorLifeId:rec.id };
  successor.carrierId = String(data.carrierId || nextData.carrierId || '');
  x.records[nextId] = successor;
  x.metrics.successors++;
  x.metrics.reincarnations++;
  if(successor.carrierId && x.memoryCarriers.indexOf(successor.carrierId) < 0) x.memoryCarriers.push(successor.carrierId);
  if(rec.childIds.length) successor.parentIds = rec.childIds.slice(0, 1);
  if(data.carrierId || nextData.carrierId){
    const carrier = String(data.carrierId || nextData.carrierId);
    if(x.memoryCarriers.indexOf(carrier) < 0) x.memoryCarriers.push(carrier);
    x.memoryCarriers = x.memoryCarriers.slice(-24);
  }
  return successor;
}

function consumeIntroduced(s, x, id, fact){
  const data = obj(fact.data);
  if(Object.keys(x.records).length >= RECORD_LIMIT) return { ok:false, reason:'人物记录已满', changes:[], facts:[] };
  const rawId = String(data.personId || data.id || ('in:' + safeId(data.name || 'person') + ':' + hash(id).toString(36)));
  const personId = rawId.indexOf(':') >= 0 ? rawId : 'in:' + safeId(rawId);
  if(x.records[personId]) return { ok:true, duplicate:true, reason:'这个人物已有稳定记录', changes:[], facts:[] };
  const rec = makeBaseRecord(s, personId, Object.assign({}, data, {
    source:'introduced', sourceId:rawId, knownByPlayer:data.knownByPlayer || data.met ? 1 : 0
  }), data.track || 'resident');
  x.records[personId] = rec;
  if(rec.knownByPlayer){
    seedExternalRelation(s, x, rec, { knownByPlayer:1, favor:data.favor, metAt:fact.month });
  }
  return { ok:true, changes:[{ key:'people', before:Object.keys(x.records).length - 1, after:Object.keys(x.records).length, reason:'新增可追溯人物' }], facts:[] };
}

function consumeRumor(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'resident');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到传闻中的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const rumor = addRumor(s, x, rec, {
    id:id, claim:data.claim || data.text, source:data.source || fact.source || '传闻',
    month:fact.month, hidden:data.hidden, factId:id, heardBy:data.heardBy
  });
  return { ok:true, changes:[], facts:[], rumor:rumor.id };
}

function consumeEvidence(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'resident');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到证据所指的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const ev = addEvidence(s, x, rec, data.kind || data.type || 'evidence', {
    id:id, summary:data.summary || data.text || '你找到了一份可以查证的凭据。', source:data.source || fact.source,
    month:fact.month, place:data.place || rec.where, factId:id, actorIds:fact.actorIds, witnessIds:data.witnessIds,
    corrects:data.corrects, hidden:data.hidden, data:data
  });
  return { ok:true, changes:[], facts:[], evidence:ev.id };
}

function consumeGift(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'companion');
  const rec = found.rec;
  if(!rec) return { ok:false, reason:'找不到送礼的人', changes:[], facts:[] };
  const data = obj(fact.data);
  const rel = ensureRelation(x, rec.id);
  const before = relationSnapshot(rel);
  eventRelationChange(s, x, rec, rel, 'gift', data);
  const event = recordEvent(s, x, rec, 'gift', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + '收下了一份礼。', source:'fact', heardBy:data.heardBy, channel:data.channel
  });
  return { ok:true, changes:relationChanges(before, relationSnapshot(rel), 'gift'), facts:[], event:event ? event.id : '' };
}

function consumeSect(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'companion');
  const rec = found.rec;
  if(!rec) return { ok:true, reason:'宗门事实没有对应到人物', changes:[], facts:[] };
  const data = obj(fact.data);
  const before = { lifecycle:rec.lifecycle, faction:rec.faction, status:rec.status };
  if(/leave|exit|exile|defect|retire/.test(fact.type)){
    rec.lifecycle = String(data.lifecycle || 'retired');
    rec.status = String(data.status || '退出了原来的宗门');
    rec.flags.path = '离门';
  } else if(/join|appoint|promote/.test(fact.type)){
    if(data.faction) rec.faction = String(data.faction);
    if(data.job) rec.job = String(data.job);
    rec.status = String(data.status || '在宗门中有了新位置');
  }
  recordEvent(s, x, rec, 'sect', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + (rec.status || '的宗门身份有了变化') + '。', source:'sect', heardBy:data.heardBy, channel:data.channel
  });
  return { ok:true, changes:[
    { key:'lifecycle', before:before.lifecycle, after:rec.lifecycle, reason:'宗门事实' },
    { key:'faction', before:before.faction, after:rec.faction, reason:'宗门事实' }
  ], facts:[] };
}

function consumeTrade(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'resident');
  const rec = found.rec;
  if(!rec) return { ok:true, reason:'商路事实没有对应到人物', changes:[], facts:[] };
  const data = obj(fact.data);
  const rel = ensureRelation(x, rec.id);
  const before = relationSnapshot(rel);
  rel.interest = clamp(rel.interest + clamp(round(data.interest, 4), -10, 16), -100, 100);
  if(data.wariness) rel.wariness = clamp(rel.wariness + round(data.wariness, 0), 0, 100);
  rel.standing = standingOf(rec, rel);
  rec.status = String(data.status || '商路上有了新的往来');
  recordEvent(s, x, rec, 'trade', {
    id:id, actorIds:arr(fact.actorIds), witnessIds:data.witnessIds, place:rec.where, month:fact.month,
    summary:rec.name + '的营生被一条商路牵动。', source:'trade', heardBy:data.heardBy, channel:data.channel
  });
  return { ok:true, changes:relationChanges(before, relationSnapshot(rel), 'trade'), facts:[] };
}

function consumePlayer(s, x, id, fact){
  const found = ensureIncomingRecord(s, x, fact, 'companion');
  const rec = found.rec;
  if(!rec) return { ok:true, reason:'玩家事实没有对应到人物', changes:[], facts:[] };
  const data = obj(fact.data);
  const rel = ensureRelation(x, rec.id);
  const before = relationSnapshot(rel);
  if(/help|save|rescue|aid/.test(fact.type)) eventRelationChange(s, x, rec, rel, 'shared_hardship', data);
  else if(/betray|abandon|refuse/.test(fact.type)) eventRelationChange(s, x, rec, rel, 'refusal', data);
  else if(/meet|talk|visit/.test(fact.type)){
    rel.metAt = rel.metAt || round(fact.month, nowMonth(s));
    rel.interest = clamp(rel.interest + 2, -100, 100);
  }
  recordEvent(s, x, rec, 'player', {
    id:id, actorIds:arr(fact.actorIds).concat(['player']), witnessIds:data.witnessIds,
    place:data.place || rec.where, month:fact.month, summary:data.summary || rec.name + '与你有了一次往来。',
    source:'player', heardBy:data.heardBy, channel:data.channel
  });
  return { ok:true, changes:relationChanges(before, relationSnapshot(rel), 'player'), facts:[] };
}

function tick(s, now){
  s = stateNow(s);
  if(!s || !s.created || s.mortalDead) return 0;
  const x = ensure(s);
  const target = Math.max(1, round(now, nowMonth(s)));
  if(x.lastTick >= target) return 0;
  const start = Math.max(x.lastTick + 1, target - 24);
  let changed = 0;
  for(let month = start; month <= target; month++){
    changed += simulateMonth(s, x, month);
  }
  x.lastTick = target;
  return changed;
}

function simulateMonth(s, x, month){
  let changed = 0;
  Object.keys(x.records).forEach(function(id){
    const rec = x.records[id];
    if(!rec || !rec.alive) return;
    const detailed = rec.track === 'core' || rec.companion || rec.knownByPlayer;
    const due = detailed ? (month % 3 === (hash(seedOf(s) + '|cycle|' + id) % 3)) : (month >= rec.nextFarAt && month % DATA.FAR_UPDATE_MONTHS === 0);
    if(!due) return;
    changed += simulatePerson(s, x, rec, month, detailed);
    rec.lastUpdate = month;
    if(!detailed) rec.nextFarAt = month + DATA.FAR_UPDATE_MONTHS, x.metrics.farUpdates++;
  });
  return changed;
}

function simulatePerson(s, x, rec, month, detailed){
  let changed = 0;
  const age = rec.ageMonths + Math.max(0, month - rec.lastUpdate) * (rec.lastUpdate ? 1 : 0);
  if(rec.lastUpdate && month > rec.lastUpdate) rec.ageMonths = Math.max(rec.ageMonths, age);
  if(rec.ageMonths >= rec.lifespanMonths || rec.health <= 0){
    markDeadInternal(s, x, rec, rec.health <= 0 ? '伤病耗尽' : '寿元已尽', month);
    if(rec.track === 'core' || rec.knownByPlayer || rec.relicIds.length){
      const relic = {
        id:'relic:' + safeId(rec.id) + ':' + month, personId:rec.id, name:rec.name, kind:'遗物',
        text:rec.name + '留下了' + (rec.assets || '一件随身旧物') + '。', month:month, where:rec.where, held:0,
        heirId:rec.childIds.length ? rec.childIds[0] : ''
      };
      x.relics.push(relic);
      x.relics = x.relics.slice(-24);
      rec.relicIds = arr(rec.relicIds).concat([relic.id]).slice(-4);
    }
    recordEvent(s, x, rec, 'died', {
      month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '在' + rec.where + '离世。', source:'world',
      heardBy:rec.knownByPlayer ? 'player' : '', channel:rec.knownByPlayer ? 'letter' : ''
    });
    return 1;
  }
  const rel = ensureRelation(x, rec.id);
  if(rel.flags.aidedByPlayer || rec.flags.aidedByPlayer) rec.flags.path = '报恩';
  else if(rec.flags.refusedByPlayer) rec.flags.path = '避嫌';
  else if(!rec.flags.path) rec.flags.path = rec.track === 'core' ? '自立' : '谋生';
  if(rec.flags.path === '报恩' && rel.debt >= 30 && month - (rec.flags.rescuedAt || 0) >= 24 && rec.mobility > 0.25){
    if(rec.where !== playerWhere(s) && unit(s, 'repay-move:' + rec.id + ':' + month) < 0.22){
      rec.where = playerWhere(s);
      rec.home = rec.where;
      rec.lifecycle = 'traveling';
      recordEvent(s, x, rec, 'move', {
        month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '循着旧恩，迁到了你附近。',
        source:'world', heardBy:'player', channel:'letter'
      });
      changed++;
    }
  } else if(rec.flags.path === '避嫌' && rel.wariness >= 45 && rec.mobility > 0.25 && month - num(rec.flags.refusedByPlayer, 0) >= 18){
    if(rec.where !== '远州' && unit(s, 'avoid-move:' + rec.id + ':' + month) < 0.18){
      rec.where = '远州';
      rec.home = rec.where;
      rec.lifecycle = 'traveling';
      recordEvent(s, x, rec, 'move', {
        month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '避开了旧人，迁往远州。',
        source:'world', heardBy:rec.trust > 15 ? 'player' : '', channel:rec.trust > 15 ? 'letter' : ''
      });
      changed++;
    }
  }
  if(rec.needs.help && rec.needs.deadline && month > rec.needs.deadline && rec.health > 30){
    rec.health = Math.max(10, rec.health - 12);
    rec.status = '困局拖久了';
    changed++;
  }
  if(rec.risk > 0 && unit(s, 'danger:' + rec.id + ':' + month) < rec.risk * 0.012){
    rec.health = Math.max(0, rec.health - (12 + Math.round(unit(s, 'hurt:' + rec.id + ':' + month) * 22)));
    rec.needs.help = 1;
    rec.needs.kind = rec.needs.kind || 'danger';
    rec.needs.deadline = month + 3;
    rec.status = '受了伤，正在躲藏';
    recordEvent(s, x, rec, 'danger', {
      month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '在' + rec.where + '受了伤。',
      source:'world', heardBy:rec.knownByPlayer && rec.trust > 20 ? 'player' : '', channel:rec.knownByPlayer && rec.trust > 20 ? 'letter' : ''
    });
    changed++;
  }
  if(unit(s, 'goal:' + rec.id + ':' + month) < (detailed ? 0.16 : 0.06)){
    rec.goalState.progress = clamp(rec.goalState.progress + (detailed ? 7 : 3), 0, 100);
    if(rec.goalState.progress >= 100 && !rec.goalState.done){
      rec.goalState.done = 1;
      rec.goalState.note = '这一件事已经做成了';
      rec.status = '自己的目标有了结果';
      recordEvent(s, x, rec, 'goal', {
        month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '靠自己的路，把一件心愿做成了。',
        source:'world', heardBy:rec.knownByPlayer ? 'player' : '', channel:rec.knownByPlayer ? 'letter' : ''
      });
      changed++;
    }
  }
  if(rec.lifecycle === 'secluded' && month - num(rec.flags.secludedAt, month - 3) >= 6){
    rec.lifecycle = 'resident';
    rec.status = '出关了';
  }
  if(rec.ageMonths > rec.lifespanMonths * 0.72 && !rec.flags.exitPrepared && rec.track !== 'core' && unit(s, 'retire:' + rec.id + ':' + month) < 0.04){
    rec.lifecycle = 'retired';
    rec.status = '退出了原来的位置';
    rec.flags.exitPrepared = 1;
    recordEvent(s, x, rec, 'retire', {
      month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '退出了原来的位置。',
      source:'world', heardBy:rec.knownByPlayer ? 'player' : '', channel:rec.knownByPlayer ? 'letter' : ''
    });
    changed++;
  }
  if(detailed && rec.knownByPlayer && rel.trust + rel.debt > 55 && month - rec.lastContact >= 24 && !rec.flags.proactiveSent){
    rec.flags.proactiveSent = month;
    rec.lastContact = month;
    recordEvent(s, x, rec, 'message', {
      month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '托人捎来一封近况。',
      source:'world', heardBy:'player', channel:'letter'
    });
    changed++;
  }
  if(detailed && rec.needs.help && rel.debt >= 38 && rel.wariness < 45 && !rec.flags.helpOfferSent){
    rec.flags.helpOfferSent = month;
    recordEvent(s, x, rec, 'request', {
      month:month, place:rec.where, actorIds:[rec.id], summary:rec.name + '走投无路时，先想到了你。',
      source:'world', heardBy:'player', channel:'letter'
    });
    changed++;
  }
  return changed;
}

function summary(s){
  s = stateNow(s);
  if(!s) return { line:'人物往来', detail:'' };
  const x = ensure(s);
  const recs = Object.keys(x.records).map(function(id){ return x.records[id]; });
  const known = recs.filter(function(r){ return r.knownByPlayer; }).length;
  const living = recs.filter(function(r){ return r.alive; }).length;
  return { known:known, total:recs.length, living:living, line:'已知 ' + known + ' / ' + recs.length, detail:'在世 ' + living + ' · 同行 ' + recs.filter(function(r){ return r.companion; }).length + ' · 旧债 ' + Object.keys(x.relations).filter(function(id){ return x.relations[id].debt > 0; }).length };
}

function stats(s){
  s = stateNow(s);
  const x = s ? ensure(s) : null;
  const out = {
    version:VERSION, coreDefs:CORE_DEFS.length,
    limits:limitsOf(), facts:0, records:0, live:0, dead:0, known:0, relations:0, evidence:0, rumors:0,
    events:0, ledger:0, history:0, relics:0, pastLives:0, memoryCarriers:0, saveBytes:0
  };
  if(x){
    const recs = Object.keys(x.records).map(function(id){ return x.records[id]; });
    out.records = recs.length; out.live = recs.filter(function(r){ return r.alive; }).length;
    out.dead = recs.filter(function(r){ return !r.alive; }).length; out.known = recs.filter(function(r){ return r.knownByPlayer; }).length;
    out.relations = Object.keys(x.relations).length; out.evidence = Object.keys(x.evidence).length; out.rumors = Object.keys(x.rumors).length;
    out.events = Object.keys(x.events).length;
    out.facts = Object.keys(x.factsSeen).length; out.ledger = x.ledger.length; out.history = x.history.length;
    out.relics = x.relics.length; out.pastLives = x.pastLives.length; out.memoryCarriers = x.memoryCarriers.length;
    try { out.saveBytes = JSON.stringify(x).length; } catch(_){ out.saveBytes = 0; }
  }
  return out;
}

function visible(s){ return !!(s && s.created && !s.mortalDead); }

function panelHtml(s){ return ''; }
function openPanel(){
  try {
    if(window.V10People && typeof V10People.openPanel === 'function') return V10People.openPanel('people') !== false;
  } catch(_){}
  return false;
}

function commitTime(s, months, reason){
  s = stateNow(s);
  const elapsed = Math.max(0, round(months, 0));
  if(!s || !elapsed) return { ok:true, months:0, skipped:true };
  if(!window.V55Clock || typeof V55Clock.advance !== 'function'){
    return { ok:false, reason:'主时钟尚未就绪，时间没有推进', months:0 };
  }
  const result = V55Clock.advance(s, elapsed, reason || '人物往来', { source:'open06' });
  return { ok:true, months:elapsed, result:result };
}

function upsertPerson(s, payload, note){
  s = stateNow(s);
  if(!s || !payload) return null;
  const rawId = payload.personId || payload.personRef || payload.id;
  if(!rawId) return null;
  const id = String(rawId).indexOf(':') >= 0 ? String(rawId) : 'sectcore:' + safeId(rawId);
  const x = ensure(s);
  let rec = x.records[id];
  if(!rec){
    if(Object.keys(x.records).length >= RECORD_LIMIT) return null;
    rec = makeBaseRecord(s, id, {
      source:'v10sect', sourceId:rawId, name:payload.name, role:payload.role || '宗门弟子',
      job:'宗门修行', faction:payload.faction || '宗门', where:payload.where || '山门',
      ageMonths:round(payload.age, 20) * 12, lifespan:90, knownByPlayer:payload.knownByPlayer !== false,
      alive:payload.alive !== false, want:payload.goal, publicGoal:payload.goal, loyalty:payload.loyalty
    }, 'companion');
    x.records[id] = rec;
  }
  rec.name = String(payload.name || rec.name);
  rec.role = String(payload.role || rec.role);
  rec.job = String(payload.job || rec.job);
  if(payload.faction) rec.faction = String(payload.faction);
  if(payload.where) rec.where = String(payload.where);
  rec.alive = payload.alive === false ? 0 : 1;
  rec.knownByPlayer = payload.knownByPlayer === false ? rec.knownByPlayer : 1;
  const rel = ensureRelation(x, id);
  if(payload.loyalty != null){
    rel.trust = clamp(Math.max(rel.trust, round(payload.loyalty, 0)), -100, 100);
    rel.metAt = rel.metAt || nowMonth(s);
    rel.standing = standingOf(rec, rel);
  }
  if(note) addEvidence(s, x, rec, 'sect-note', { summary:String(note), source:'sect', hidden:1 });
  return rec;
}

function syncPerson(s, payload, note){ return upsertPerson(s, payload, note); }

function boot(){
  const API = window.V10Open06;
  const attachPanel = function(){
    if(typeof document === 'undefined') return;
    const body = document.querySelector('#modalRoot .modal-body[data-v10panel="people"]');
    const ui = window.V10Open06UI;
    if(!body || body.querySelector('[data-o6root]') || !ui || typeof ui.embedHtml !== 'function') return;
    body.insertAdjacentHTML('beforeend', ui.embedHtml(stateNow()));
  };
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try {
      V55Clock.registerStage('age', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created && !s.mortalDead) tick(s, s.worldMonths);
      }, 'v10-open-06-people');
    } catch(_){}
  }
  if(window.V10People && typeof window.V10People.panelHtml === 'function' && !window.V10People.__open06Bridge){
    const original = window.V10People.panelHtml;
    window.V10People.panelHtml = function(s){
      const html = original.apply(this, arguments);
      const ui = window.V10Open06UI;
      const onPeopleTab = String(html || '').indexOf('data-v10tab="people"') >= 0;
      return html + (onPeopleTab && ui && typeof ui.embedHtml === 'function' ? ui.embedHtml(s) : '');
    };
    window.V10People.__open06Bridge = 1;
  }
  if(window.V10People && typeof window.V10People.openPanel === 'function' && !window.V10People.__open06PanelBridge){
    const originalOpen = window.V10People.openPanel;
    window.V10People.openPanel = function(){
      const opened = originalOpen.apply(this, arguments);
      attachPanel();
      return opened;
    };
    window.V10People.__open06PanelBridge = 1;
  }
  if(window.V10People && typeof window.V10People === 'object'){
    window.V10People.peopleLife = API;
    window.V10People.peopleView = API.view;
    window.V10People.peopleOffers = API.offers;
    window.V10People.peopleAct = API.act;
    window.V10People.peopleConsume = API.consume;
  }
}

const API = {
  version:VERSION,
  ensure:ensure, tick:tick, visible:visible, summary:summary, stats:stats,
  view:view, offers:offers, act:act, consume:consume, commitTime:commitTime,
  panelHtml:panelHtml, openPanel:openPanel,
  upsertPerson:upsertPerson, syncPerson:syncPerson,
  recordEvent:recordEvent, addEvidence:addEvidence, addRumor:addRumor,
  getRecord:function(s, id){ const x = ensure(s); return x && x.records[id] ? x.records[id] : null; },
  limits:limitsOf
};

window.V10Open06 = API;
window.CYOpen = window.CYOpen || {};
if(!window.CYOpen.people) window.CYOpen.people = API;
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
} else boot();
})();
