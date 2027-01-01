(function(){
'use strict';

const D = window.V10SectData;
if(!D) return;
const VERSION = '10.0.0';
const ROUTE = {};
const BUILDING = {};
const COMBO = {};
const GOVERNANCE = {};
const GOAL = {};
const SITE = {};
const ALIGNMENT = {};
const STANDARD = {};
const EVENT = {};
const WORLD_DEF = {};
D.ROUTES.forEach(row => { ROUTE[row.id] = row; });
D.BUILDINGS.forEach(row => { BUILDING[row.id] = row; });
D.BUILDING_COMBOS.forEach(row => { COMBO[row.id] = row; });
D.GOVERNANCE.forEach(row => { GOVERNANCE[row.id] = row; });
D.ULTIMATE_GOALS.forEach(row => { GOAL[row.id] = row; });
D.SITES.forEach(row => { SITE[row.id] = row; });
D.ALIGNMENTS.forEach(row => { ALIGNMENT[row.id] = row; });
D.RECRUIT_STANDARDS.forEach(row => { STANDARD[row.id] = row; });
D.SECT_EVENTS.forEach(row => { EVENT[row.id] = row; });
D.WORLD_FACTIONS.forEach(row => { WORLD_DEF[row.id] = row; });

const SURNAMES = ['顾','陆','沈','闻','苏','秦','叶','白','谢','萧','洛','程','许','林','贺','裴','江','楚','温','宋'];
const GIVEN = ['照夜','听雪','问川','枕流','归舟','长歌','无衣','鹿鸣','青鸾','星阑','照野','临渊','清和','知微','观澜','怀瑾','观棋','扶摇','惊鸿','不器'];
const QUALITY_NAMES = { normal:'普通', tianjiao:'天骄', discarded:'弃徒天才', destiny:'天命之子', special:'道种', elder:'长老' };
const WORLD_IDS = ['qingming','yaogu','xingxu','huangquan','taichu','wugou','jiashi','mofa','honghuang','wudao','shikong','haiyang','xuwang'];
const RESOURCE_KEYS = ['supplies','herbs','ore','pills','contribution','prestige','influence','reputation','legitimacy','stability','corruption','rebellionRisk'];
const MAX_HISTORY = 140;
const MAX_WORLD_HISTORY = 220;
const MAX_CORES = 48;
const MAX_GROUPS = 28;
const MIN_WORLD_ALIVE = 64;

function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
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
function unit(seed, key){ return hash(String(seed) + '|v10sect|' + String(key)) / 4294967296; }
function num(value, fallback){ const n = Number(value); return Number.isFinite(n) ? n : fallback; }
function clamp(value, min, max){ return Math.max(min, Math.min(max, value)); }
function round(value, fallback){ return Math.round(num(value, fallback == null ? 0 : fallback)); }
function arr(value){ return Array.isArray(value) ? value : []; }
function obj(value){ return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function esc(value){
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
}
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function pushCap(list, row, max){ if(!Array.isArray(list)) return; list.push(row); trimEnd(list, max); }
function clone(value){ return JSON.parse(JSON.stringify(value)); }
function stateNow(s){ if(s) return s; try { return typeof state !== 'undefined' ? state : null; } catch(_){ return null; } }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'v10-seed'); }
function nowMonth(s){ return Math.max(1, round(s && s.worldMonths, 1)); }
function pick(seed, key, list){ return list[hash(String(seed) + '|' + String(key)) % list.length]; }
function pickIndex(seed, key, length){ return hash(String(seed) + '|' + String(key)) % Math.max(1, length); }
function worldName(id){
  const map = { qingming:'青冥剑界', yaogu:'妖古界', xingxu:'星墟界', huangquan:'黄泉界', taichu:'太初界', wugou:'无垢佛界', jiashi:'甲士界', mofa:'末法界', honghuang:'洪荒界', wudao:'武道界', shikong:'时空界', haiyang:'海阳界', xuwang:'虚妄界' };
  return map[id] || '未名界域';
}
function routeOf(id){ return ROUTE[id] || ROUTE.comprehensive; }
function buildingOf(id){ return BUILDING[id] || null; }
function goalOf(id){ return GOAL[id] || null; }
function emptyWorld(){
  return { schema:1, initialized:false, factions:{}, order:[], seq:0, lastTick:0, cursor:0, history:[], stats:{ alive:0, total:0, wars:0, extinctions:0, births:0, byType:{}, totalPower:0, avgStability:0 } };
}
function blankState(){
  return {
    version:VERSION, schema:1, created:false, lastTick:0, seq:0,
    profile:{ name:'', title:'', badge:'道', motto:'', technique:'', alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'comprehensive' },
    rank:0,
    resources:{ supplies:60, herbs:12, ore:8, pills:3, contribution:0, prestige:0, influence:0, reputation:0, legitimacy:50 },
    land:{ capacity:16, used:0 },
    vein:{ quality:3, grade:1, stability:100 },
    buildings:{}, combos:[], groups:[], coreDisciples:[], candidates:[], elders:[], factions:[],
    politics:{
      system:'council', stability:55, corruption:6, rebellionRisk:0, legitimacy:50, councilSeats:3,
      successionLaw:'merit', heirId:'', playerRole:'宗主', retired:false, retiredAt:0, lastCoupAt:0,
      lastAuditAt:0, lastMediateAt:0, lastRebellionAt:0
    },
    diplomacy:{ relations:{}, history:[], seq:0, lastTick:0, offers:[] },
    world:emptyWorld(),
    events:{ active:[], history:[], scheduled:[], resolved:{}, seq:0, lastAt:0 },
    goals:{ active:'', completed:[], progress:{}, project:{}, marks:[] },
    legacy:{
      dynastyId:'', generation:1, pastSects:[], pendingRebirth:null, reincarnatedAt:0, joinedPastId:'',
      upperRealm:null, branches:[], offerings:{ lastTick:0, total:0 }, ascendedMarks:0, councilPassed:0,
      worlds:[], worldWins:0, worldsControlled:[], goalsCompleted:[], territory:0
    },
    expeditions:[], formerDisciples:[], ascended:[], history:[], flags:{}, modifiers:[],
    recovery:null, ui:{ tab:'overview' }, compat:{ adoptChecked:false, v9Imported:false, v6Imported:false, crewImported:false }
  };
}
function ensureWorld(x, s){
  if(!x.world || typeof x.world !== 'object' || Array.isArray(x.world)) x.world = emptyWorld();
  const w = x.world;
  const needsNormalize = w.schema !== 1;
  if(!w.factions || typeof w.factions !== 'object' || Array.isArray(w.factions)) w.factions = {};
  if(!Array.isArray(w.order)) w.order = [];
  if(!Array.isArray(w.history)) w.history = [];
  w.seq = Math.max(0, round(w.seq, 0));
  w.lastTick = Math.max(0, round(w.lastTick, 0));
  w.cursor = Math.max(0, round(w.cursor, 0));
  trimEnd(w.history, MAX_WORLD_HISTORY);
  if(!w.initialized || !w.order.length){
    D.WORLD_FACTIONS.forEach(def => {
      if(!w.factions[def.id]) w.factions[def.id] = clone(def);
      if(w.order.indexOf(def.id) < 0) w.order.push(def.id);
    });
    w.order.forEach((id, index) => {
      const f = w.factions[id];
      if(!f) return;
      if(!f.relations || typeof f.relations !== 'object' || Array.isArray(f.relations)) f.relations = {};
      const count = Math.min(6, w.order.length - 1);
      for(let k = 1; k <= count; k++){
        const otherId = w.order[(index + k * 3 + 1) % w.order.length];
        if(otherId && otherId !== id && !Object.prototype.hasOwnProperty.call(f.relations, otherId)){
          f.relations[otherId] = clamp(round((unit(seedOf(s), 'world-rel:' + id + ':' + otherId) * 50) - 20, -60), -60, 60);
        }
      }
    });
    w.initialized = true;
    w.schema = 1;
    w.seq = Math.max(w.seq, D.WORLD_FACTIONS.length);
    if(!w.history.length) pushCap(w.history, { at:0, kind:'era', title:'诸宗并起', text:'九十六家势力各据一方，灵脉、商路与旧怨把诸天连成一张不断变化的网。', ids:[] }, MAX_WORLD_HISTORY);
    refreshWorldStats(w);
  }
  if(needsNormalize){
    Object.keys(w.factions).forEach(id => normalizeWorldFaction(w.factions[id], id));
    w.schema = 1;
  }
  return w;
}
function normalizeWorldFaction(f, fallbackId){
  if(!f || typeof f !== 'object') return;
  f.id = String(f.id || fallbackId || '');
  f.name = String(f.name || f.id || '无名势力');
  f.type = String(f.type || 'sect');
  f.typeName = String(f.typeName || '宗门');
  f.worldId = WORLD_IDS.indexOf(f.worldId) >= 0 ? f.worldId : 'qingming';
  f.route = ROUTE[f.route] ? f.route : 'comprehensive';
  f.power = clamp(round(f.power, 300), 20, 1000000);
  f.territory = clamp(round(f.territory, 2), 0, 200);
  f.wealth = clamp(round(f.wealth, 180), 0, 100000000);
  f.population = clamp(round(f.population, 300), 0, 100000000);
  f.talent = clamp(round(f.talent, 50), 0, 100);
  f.stability = clamp(round(f.stability, 55), 0, 100);
  f.ambition = clamp(round(f.ambition, 50), 0, 100);
  f.buildingLevel = clamp(round(f.buildingLevel, 2), 0, 20);
  f.aggression = clamp(num(f.aggression, 0.4), 0, 1);
  f.growth = clamp(num(f.growth, 1), 0.2, 2);
  f.building = clamp(num(f.building, 0.7), 0, 2);
  f.wealthFactor = clamp(num(f.wealthFactor, 1), 0, 2.5);
  f.alive = f.alive !== false;
  f.foundedAt = Math.max(0, round(f.foundedAt, 0));
  f.lastAct = Math.max(0, round(f.lastAct, 0));
  f.overlordId = String(f.overlordId || '');
  if(!Array.isArray(f.vassalIds)) f.vassalIds = [];
  if(!Array.isArray(f.allies)) f.allies = [];
  if(!Array.isArray(f.enemies)) f.enemies = [];
  if(!f.relations || typeof f.relations !== 'object' || Array.isArray(f.relations)) f.relations = {};
  Object.keys(f.relations).forEach(key => { f.relations[key] = clamp(round(f.relations[key], 0), -100, 100); });
  f.warsWon = Math.max(0, round(f.warsWon, 0));
  f.warsLost = Math.max(0, round(f.warsLost, 0));
  f.splitFrom = String(f.splitFrom || '');
  f.successorId = String(f.successorId || '');
  f.fallenAt = Math.max(0, round(f.fallenAt, 0));
}
function refreshWorldStats(w){
  const alive = Object.keys(w.factions).map(id => w.factions[id]).filter(f => f && f.alive);
  const byType = {};
  let totalPower = 0, stability = 0;
  alive.forEach(f => {
    byType[f.type] = (byType[f.type] || 0) + 1;
    totalPower += num(f.power, 0);
    stability += num(f.stability, 0);
  });
  w.stats = {
    alive:alive.length, total:Object.keys(w.factions).length, byType, totalPower:Math.round(totalPower),
    avgStability:alive.length ? Math.round(stability / alive.length) : 0,
    wars:w.stats && w.stats.wars ? w.stats.wars : 0,
    extinctions:w.stats && w.stats.extinctions ? w.stats.extinctions : 0,
    births:w.stats && w.stats.births ? w.stats.births : 0
  };
}

function normalizeCore(d, x, s, index){
  if(!d || typeof d !== 'object') return null;
  const now = nowMonth(s);
  d.id = String(d.id || ('c_' + (index + 1) + '_' + (hash(seedOf(s) + '|core|' + index) % 9999)));
  d.personId = String(d.personId || d.personRef || d.id);
  d.personRef = String(d.personRef || d.personId);
  d.name = String(d.name || ('弟子' + (index + 1)));
  d.age = clamp(round(d.age, 18), 10, 2000);
  d.root = String(d.root || D.ROOTS[index % D.ROOTS.length]);
  d.talent = String(d.talent || D.TALENTS[index % D.TALENTS.length]);
  d.realm = clamp(round(d.realm, 0), 0, 16);
  d.loyalty = clamp(round(d.loyalty, 55), 0, 100);
  d.ambition = clamp(round(d.ambition, 40), 0, 100);
  d.personality = String(d.personality || D.PERSONALITIES[index % D.PERSONALITIES.length]);
  d.contribution = Math.max(0, round(d.contribution, 0));
  d.masterId = String(d.masterId || '');
  d.potential = clamp(round(d.potential, 55), 0, 100);
  d.goal = String(d.goal || D.DISCIPLE_GOALS[index % D.DISCIPLE_GOALS.length]);
  d.role = String(d.role || '外门弟子');
  d.alive = d.alive !== false;
  d.status = String(d.status || (d.alive ? '在宗' : '陨落'));
  d.joinedAt = Math.max(1, round(d.joinedAt, now));
  d.lastTrainAt = Math.max(0, round(d.lastTrainAt, 0));
  d.office = String(d.office || '');
  d.factionId = String(d.factionId || '');
  d.quality = String(d.quality || 'normal');
  d.qualityName = QUALITY_NAMES[d.quality] || d.qualityName || '普通';
  d.growth = clamp(num(d.growth, 0), 0, 100);
  d.expeditionId = String(d.expeditionId || '');
  d.ascendedAt = Math.max(0, round(d.ascendedAt, 0));
  if(!Array.isArray(d.tags)) d.tags = [];
  return d;
}
function normalizeGroup(g, index){
  if(!g || typeof g !== 'object') return null;
  g.id = String(g.id || ('g_' + (index + 1)));
  g.count = clamp(round(g.count, 0), 0, 1000000);
  g.avgRealm = clamp(round(g.avgRealm, 0), 0, 12);
  g.quality = String(g.quality || 'normal');
  g.role = String(g.role || '外门弟子');
  g.loyalty = clamp(round(g.loyalty, 50), 0, 100);
  g.ambition = clamp(round(g.ambition, 30), 0, 100);
  g.morale = clamp(round(g.morale, 55), 0, 100);
  g.growth = clamp(num(g.growth, 1), 0.2, 3);
  g.avgPotential = clamp(round(g.avgPotential, 45), 0, 100);
  return g;
}
function normalizeModifier(m, index){
  if(!m || typeof m !== 'object') return null;
  m.id = String(m.id || ('m_' + index));
  m.stat = String(m.stat || '');
  m.value = num(m.value, 0);
  m.months = Math.max(0, round(m.months, 0));
  m.label = String(m.label || '');
  return m;
}

function ensure(s){
  s = stateNow(s);
  if(!s) return null;
  if(!s.v10Sect || typeof s.v10Sect !== 'object' || Array.isArray(s.v10Sect)) s.v10Sect = blankState();
  const x = s.v10Sect;
  const blank = blankState();
  x.version = VERSION;
  x.schema = 1;
  x.created = !!x.created;
  x.lastTick = Math.max(0, round(x.lastTick, 0));
  x.seq = Math.max(0, round(x.seq, 0));
  x.rank = clamp(round(x.rank, 0), 0, D.RANKS.length - 1);
  x.profile = Object.assign({}, blank.profile, obj(x.profile));
  x.profile.route = ROUTE[x.profile.route] ? x.profile.route : 'comprehensive';
  x.profile.site = SITE[x.profile.site] ? x.profile.site : 'qingfeng';
  x.profile.alignment = ALIGNMENT[x.profile.alignment] ? x.profile.alignment : 'neutral';
  x.profile.recruitStandard = STANDARD[x.profile.recruitStandard] ? x.profile.recruitStandard : 'balanced';
  x.profile.badge = String(x.profile.badge || routeOf(x.profile.route).emblem || '道').slice(0, 2);
  x.profile.name = String(x.profile.name || '');
  x.profile.title = String(x.profile.title || '');
  x.profile.motto = String(x.profile.motto || '');
  x.profile.technique = String(x.profile.technique || '');
  x.resources = Object.assign({}, blank.resources, obj(x.resources));
  RESOURCE_KEYS.forEach(key => { x.resources[key] = key === 'corruption' || key === 'rebellionRisk' ? clamp(round(x.resources[key], 0), 0, 100) : Math.max(key === 'prestige' || key === 'influence' || key === 'contribution' || key === 'reputation' ? -1000000 : 0, round(x.resources[key], 0)); });
  x.resources.stability = clamp(x.resources.stability, 0, 100);
  x.resources.legitimacy = clamp(x.resources.legitimacy, 0, 100);
  x.land = Object.assign({}, blank.land, obj(x.land));
  x.land.capacity = Math.max(1, round(x.land.capacity, SITE[x.profile.site].land));
  x.land.used = Math.max(0, round(x.land.used, 0));
  x.vein = Object.assign({}, blank.vein, obj(x.vein));
  x.vein.quality = clamp(round(x.vein.quality, SITE[x.profile.site].vein), 1, 9);
  x.vein.grade = clamp(round(x.vein.grade, 1), 1, 9);
  x.vein.stability = clamp(round(x.vein.stability, 100), 0, 100);
  if(!x.buildings || typeof x.buildings !== 'object' || Array.isArray(x.buildings)) x.buildings = {};
  Object.keys(x.buildings).forEach(id => {
    const def = buildingOf(id);
    if(!def || !x.buildings[id] || typeof x.buildings[id] !== 'object'){
      delete x.buildings[id];
      return;
    }
    const row = x.buildings[id];
    row.level = clamp(round(row.level, 1), 1, def.maxLevel);
    row.condition = clamp(round(row.condition, 100), 0, 100);
    row.builtAt = Math.max(1, round(row.builtAt, 1));
    row.lastEventAt = Math.max(0, round(row.lastEventAt, 0));
    row.damagedAt = Math.max(0, round(row.damagedAt, 0));
  });
  x.groups = arr(x.groups).map(normalizeGroup).filter(Boolean).filter(g => g.count > 0).slice(0, MAX_GROUPS);
  x.coreDisciples = arr(x.coreDisciples).map((d, i) => normalizeCore(d, x, s, i)).filter(Boolean).slice(0, MAX_CORES);
  x.candidates = arr(x.candidates).filter(d => d && typeof d === 'object').map((d, i) => normalizeCore(d, x, s, i)).slice(-12);
  x.elders = arr(x.elders).filter(e => e && typeof e === 'object').slice(-12);
  x.elders.forEach((e, i) => {
    e.id = String(e.id || ('e_' + (i + 1)));
    e.coreId = String(e.coreId || '');
    e.name = String(e.name || '长老');
    e.office = String(e.office || D.OFFICES[i % D.OFFICES.length]);
    e.loyalty = clamp(round(e.loyalty, 55), 0, 100);
    e.ambition = clamp(round(e.ambition, 45), 0, 100);
    e.power = Math.max(1, round(e.power, 20));
    e.factionId = String(e.factionId || '');
  });
  x.factions = arr(x.factions).filter(f => f && typeof f === 'object').slice(0, 10);
  x.factions.forEach((f, i) => {
    f.id = String(f.id || ('sf_' + (i + 1)));
    f.name = String(f.name || ('派系' + (i + 1)));
    f.ideology = String(f.ideology || '守成');
    f.influence = clamp(round(f.influence, 15), 0, 100);
    f.loyalty = clamp(round(f.loyalty, 55), 0, 100);
    f.ambition = clamp(round(f.ambition, 40), 0, 100);
    f.corruption = clamp(round(f.corruption, 0), 0, 100);
    f.members = Math.max(0, round(f.members, 0));
  });
  x.politics = Object.assign({}, blank.politics, obj(x.politics));
  if(!GOVERNANCE[x.politics.system]) x.politics.system = 'council';
  x.politics.stability = clamp(round(x.politics.stability, 55), 0, 100);
  x.politics.corruption = clamp(round(x.politics.corruption, 6), 0, 100);
  x.politics.rebellionRisk = clamp(round(x.politics.rebellionRisk, 0), 0, 100);
  x.politics.legitimacy = clamp(round(x.politics.legitimacy, 50), 0, 100);
  x.politics.councilSeats = clamp(round(x.politics.councilSeats, 3), 1, 12);
  x.politics.successionLaw = String(x.politics.successionLaw || 'merit');
  x.politics.heirId = String(x.politics.heirId || '');
  x.politics.playerRole = String(x.politics.playerRole || '宗主');
  x.politics.retired = !!x.politics.retired;
  x.politics.retiredAt = Math.max(0, round(x.politics.retiredAt, 0));
  x.politics.lastCoupAt = Math.max(0, round(x.politics.lastCoupAt, 0));
  x.politics.lastAuditAt = Math.max(0, round(x.politics.lastAuditAt, 0));
  x.politics.lastMediateAt = Math.max(0, round(x.politics.lastMediateAt, 0));
  x.politics.lastRebellionAt = Math.max(0, round(x.politics.lastRebellionAt, 0));
  x.diplomacy = Object.assign({}, blank.diplomacy, obj(x.diplomacy));
  x.diplomacy.relations = obj(x.diplomacy.relations);
  x.diplomacy.history = arr(x.diplomacy.history).filter(h => h && typeof h === 'object');
  x.diplomacy.offers = arr(x.diplomacy.offers).filter(h => h && typeof h === 'object');
  x.diplomacy.seq = Math.max(0, round(x.diplomacy.seq, 0));
  x.diplomacy.lastTick = Math.max(0, round(x.diplomacy.lastTick, 0));
  trimEnd(x.diplomacy.history, 100);
  x.events = Object.assign({}, blank.events, obj(x.events));
  x.events.active = arr(x.events.active).filter(e => e && EVENT[e.eventId]).slice(-5);
  x.events.history = arr(x.events.history).filter(e => e && typeof e === 'object');
  x.events.scheduled = arr(x.events.scheduled).filter(e => e && typeof e === 'object');
  x.events.resolved = obj(x.events.resolved);
  x.events.seq = Math.max(0, round(x.events.seq, 0));
  x.events.lastAt = Math.max(0, round(x.events.lastAt, 0));
  trimEnd(x.events.history, 90);
  trimEnd(x.events.scheduled, 80);
  x.goals = Object.assign({}, blank.goals, obj(x.goals));
  if(x.goals.active && !GOAL[x.goals.active]) x.goals.active = '';
  x.goals.completed = arr(x.goals.completed).filter(id => GOAL[id]);
  x.goals.marks = arr(x.goals.marks).filter(id => GOAL[id]);
  x.goals.progress = obj(x.goals.progress);
  x.goals.project = obj(x.goals.project);
  x.legacy = Object.assign({}, blank.legacy, obj(x.legacy));
  x.legacy.dynastyId = String(x.legacy.dynastyId || ('dyn_' + hash(seedOf(s) + '|' + x.profile.name).toString(36)));
  x.legacy.generation = Math.max(1, round(x.legacy.generation, 1));
  x.legacy.pastSects = arr(x.legacy.pastSects).filter(p => p && typeof p === 'object').slice(-12);
  x.legacy.branches = arr(x.legacy.branches).filter(p => p && typeof p === 'object').slice(-12);
  x.legacy.offerings = Object.assign({ lastTick:0, total:0 }, obj(x.legacy.offerings));
  x.legacy.offerings.lastTick = Math.max(0, round(x.legacy.offerings.lastTick, 0));
  x.legacy.offerings.total = Math.max(0, round(x.legacy.offerings.total, 0));
  x.legacy.ascendedMarks = Math.max(0, round(x.legacy.ascendedMarks, 0));
  x.legacy.councilPassed = Math.max(0, round(x.legacy.councilPassed, 0));
  x.legacy.worlds = arr(x.legacy.worlds).filter(id => WORLD_IDS.indexOf(id) >= 0);
  x.legacy.worldsControlled = arr(x.legacy.worldsControlled).filter(id => WORLD_IDS.indexOf(id) >= 0);
  x.legacy.worldWins = Math.max(0, round(x.legacy.worldWins, 0));
  x.legacy.goalsCompleted = arr(x.legacy.goalsCompleted).filter(id => GOAL[id]);
  x.legacy.territory = Math.max(0, round(x.legacy.territory, 0));
  x.expeditions = arr(x.expeditions).filter(e => e && typeof e === 'object').slice(-20);
  x.formerDisciples = arr(x.formerDisciples).filter(e => e && typeof e === 'object').slice(-24);
  x.ascended = arr(x.ascended).filter(e => e && typeof e === 'object').slice(-24);
  x.history = arr(x.history).filter(e => e && typeof e === 'object');
  trimEnd(x.history, MAX_HISTORY);
  x.flags = obj(x.flags);
  x.modifiers = arr(x.modifiers).map(normalizeModifier).filter(Boolean).slice(-40);
  x.compat = Object.assign({}, blank.compat, obj(x.compat));
  x.ui = Object.assign({ tab:'overview' }, obj(x.ui));
  if(!x.recovery || typeof x.recovery !== 'object') x.recovery = null;
  ensureWorld(x, s);
  if(!x.compat.adoptChecked){
    x.compat.adoptChecked = true;
    if(!x.created && hasLegacySect(s)) adoptLegacy(s, x);
  }
  if(x.created) recalc(x, s);
  return x;
}

function hasLegacySect(s){
  if(!s) return false;
  if(s.v6Sect && (s.v6Sect.sectId || arr(s.v6Sect.disciples).length)) return true;
  if(s.v9Sect && (num(s.v9Sect.rank, 0) > 0 || num(s.v9Sect.contribution, 0) > 0 || num(s.v9Sect.prestige, 0) > 0 || arr(s.v9Sect.disciples).length)) return true;
  return !!(s.sect && s.sect !== 'wanderer' && s.sect !== 'none');
}
function legacyRouteId(s){
  const raw = String((s && s.v6Sect && s.v6Sect.sectId) || (s && s.v9Sect && s.v9Sect.sectId) || (s && s.sect) || 'comprehensive').toLowerCase();
  if(ROUTE[raw]) return raw;
  if(/sword|剑/.test(raw)) return 'sword';
  if(/alchem|丹/.test(raw)) return 'alchemy';
  if(/demon|魔/.test(raw)) return 'demon';
  if(/buddh|佛|禅/.test(raw)) return 'buddhist';
  if(/beast|兽/.test(raw)) return 'beast';
  if(/forge|器/.test(raw)) return 'forge';
  if(/array|阵/.test(raw)) return 'array';
  if(/merchant|商/.test(raw)) return 'merchant';
  if(/hidden|隐/.test(raw)) return 'hidden';
  return 'comprehensive';
}
function createBaseBuildings(x, routeId, siteId, opts){
  const now = (opts && opts.now) || 1;
  ['main_hall','quarters','field'].forEach(id => {
    x.buildings[id] = { level:1, condition:100, builtAt:now, lastEventAt:0, damagedAt:0 };
  });
  const special = routeOf(routeId).specialBuilding;
  if(special && BUILDING[special]) x.buildings[special] = { level:1, condition:100, builtAt:now, lastEventAt:0, damagedAt:0 };
  if(opts && opts.legacy){
    const src = opts.legacy;
    if(src.v9Sect && src.v9Sect.facilities){
      const map = { mine:'mine', alchemy:'alchemy', field:'field', caravan:'trade_port', arena:'arena' };
      Object.keys(map).forEach(id => {
        const old = src.v9Sect.facilities[id];
        if(old && num(old.lv, 0) > 1 && BUILDING[map[id]]){
          x.buildings[map[id]] = { level:clamp(round(old.lv, 1), 1, BUILDING[map[id]].maxLevel), condition:100, builtAt:now, lastEventAt:0, damagedAt:0 };
        }
      });
    }
  }
  const site = SITE[siteId] || SITE.qingfeng;
  x.vein.quality = site.vein;
  x.land.capacity = site.land;
  recalc(x, opts && opts.s ? opts.s : null);
}
function adoptLegacy(s, x){
  const routeId = legacyRouteId(s);
  const route = routeOf(routeId);
  const now = nowMonth(s);
  x.created = true;
  x.profile = Object.assign({}, x.profile, {
    name:(s.v6Sect && s.v6Sect.sectId ? '承续山门' : '旧宗新志'),
    title:'守山真人', badge:route.emblem, motto:D.MOTTOS[0], technique:route.technique,
    alignment:route.alignmentHint === '正道' ? 'righteous' : route.alignmentHint === '魔道' ? 'demonic' : route.alignmentHint === '隐世' ? 'secluded' : 'neutral',
    site:'qingfeng', recruitStandard:'balanced', route:routeId
  });
  createBaseBuildings(x, routeId, 'qingfeng', { now, legacy:s, s });
  const v9 = s.v9Sect && typeof s.v9Sect === 'object' ? s.v9Sect : null;
  if(v9){
    x.resources.contribution = Math.max(x.resources.contribution, num(v9.contribution, 0));
    x.resources.prestige = Math.max(x.resources.prestige, num(v9.prestige, 0));
    const oldRank = clamp(round(v9.rank, 0), 0, 8);
    x.rank = Math.max(x.rank, oldRank >= 8 ? 12 : Math.min(10, Math.round(oldRank * 1.25)));
    arr(v9.disciples).slice(0, 12).forEach((old, index) => {
      const core = coreFromLegacy(s, x, old, index);
      if(core && !x.coreDisciples.some(d => d.personId === core.personId)) x.coreDisciples.push(core);
    });
    x.compat.v9Imported = true;
  }
  const v6 = s.v6Sect && typeof s.v6Sect === 'object' ? s.v6Sect : null;
  if(v6){
    x.resources.prestige = Math.max(x.resources.prestige, num(v6.monthlyPlan && v6.monthlyPlan.reputation, 0));
    arr(v6.disciples).slice(0, 4).forEach((old, index) => {
      const core = coreFromLegacy(s, x, old, index + 20);
      if(core && !x.coreDisciples.some(d => d.personId === core.personId)) x.coreDisciples.push(core);
    });
    x.compat.v6Imported = true;
  }
  const crew = s.v9Crew && typeof s.v9Crew === 'object' ? s.v9Crew : null;
  if(crew && !x.coreDisciples.length){
    arr(crew.sectDisciples).slice(0, 12).forEach((old, index) => {
      const core = coreFromLegacy(s, x, { id:old.sourceSectId || old.id, name:old.name, talent:old.talent, loyalty:old.loyalty, skill:num(old.power, 1) * 8, realm:Math.floor(num(old.power, 1) / 3), alive:old.alive }, index + 40);
      if(core && !x.coreDisciples.some(d => d.personId === core.personId)) x.coreDisciples.push(core);
    });
    x.compat.crewImported = true;
  }
  if(!x.groups.length) addGroup(s, x, 3, { quality:'normal', role:'外门弟子', loyalty:45, avgRealm:0, avgPotential:35 });
  if(!x.factions.length) ensureFactions(s, x);
  if(!s.sect || s.sect === 'wanderer' || s.sect === 'none') s.sect = 'v10_' + routeId;
  pushHistory(s, x, { kind:'adopt', title:'旧宗承续', text:'旧有山门与弟子名册被接入新的宗门体系，旧档没有丢失。' });
  recalc(x, s);
}
function coreFromLegacy(s, x, old, index){
  if(!old || typeof old !== 'object') return null;
  const id = String(old.id || old.personId || ('legacy_' + index));
  const quality = old.quality === 'tianjiao' || old.qualityName === '天骄' || old.relation === '亲传' ? 'tianjiao' : old.quality === 'fanjian' ? 'discarded' : 'normal';
  const core = {
    id, personId:id, personRef:id, name:String(old.name || ('旧徒' + (index + 1))), age:Math.max(14, round(old.age, 20 + index % 8)),
    root:String(old.root || pick(seedOf(s), 'legacy-root:' + id, D.ROOTS)), talent:String(old.talent || pick(seedOf(s), 'legacy-talent:' + id, D.TALENTS)),
    realm:clamp(round(old.realm, Math.floor(num(old.skill, 10) / 20)), 0, 16), loyalty:clamp(round(old.loyalty, 50), 0, 100),
    ambition:clamp(round(old.ambition, 35), 0, 100), personality:String(old.personality || pick(seedOf(s), 'legacy-per:' + id, D.PERSONALITIES)),
    contribution:Math.max(0, round(old.contribution, 0)), masterId:String(old.masterId || ''), potential:clamp(round(old.potential, quality === 'tianjiao' ? 76 : 48), 0, 100),
    goal:String(old.goal || pick(seedOf(s), 'legacy-goal:' + id, D.DISCIPLE_GOALS)), role:String(old.role || '旧宗弟子'), alive:old.alive !== false,
    status:old.alive === false ? '陨落' : '在宗', joinedAt:Math.max(1, round(old.joinedAt, 1)), lastTrainAt:0, office:String(old.office || ''),
    factionId:'', quality, qualityName:QUALITY_NAMES[quality], growth:0, expeditionId:'', ascendedAt:0, tags:['旧档承续'], fromLegacy:true
  };
  return normalizeCore(core, x, s, index);
}

function recalc(x, s){
  const site = SITE[x.profile.site] || SITE.qingfeng;
  let used = 0, capacity = site.land + Math.floor(x.rank * 2.4);
  Object.keys(x.buildings).forEach(id => {
    const def = buildingOf(id);
    const row = x.buildings[id];
    if(!def || !row) return;
    used += buildingLand(def, row.level);
  });
  const quarters = x.buildings.quarters ? x.buildings.quarters.level : 0;
  capacity += quarters * 6;
  x.land.used = used;
  x.land.capacity = Math.max(capacity, used);
  const active = [];
  D.BUILDING_COMBOS.forEach(combo => {
    const ok = combo.buildings.every(id => x.buildings[id] && x.buildings[id].level >= 1);
    if(ok) active.push(combo.id);
  });
  x.combos = active;
}
function buildingLand(def, level){
  return def.land + Math.max(0, Math.floor((Math.max(1, level) - 1) * Math.max(1, def.land / 2)));
}
function conditionFactor(condition){ return 0.35 + clamp(num(condition, 0), 0, 100) / 100 * 0.65; }
function activeModifier(x, stat){
  return arr(x.modifiers).reduce((sum, m) => sum + (m.stat === stat ? num(m.value, 0) : 0), 0);
}
function veinMultiplier(x){
  return clamp(1 + (num(x.vein.quality, 3) - 1) * 0.10 + (num(x.vein.grade, 1) - 1) * 0.055 + (num(x.vein.stability, 100) - 100) * 0.002, 0.45, 2.6);
}
function populationOf(x){ return arr(x.groups).reduce((sum, g) => sum + Math.max(0, num(g.count, 0)), 0); }
function populationCap(x){
  const rankCaps = [12, 30, 80, 160, 300, 520, 850, 1300, 2000, 3000, 4800, 7000, 10000, 15000];
  const site = SITE[x.profile.site] || SITE.qingfeng;
  let cap = rankCaps[clamp(x.rank, 0, rankCaps.length - 1)] || 12;
  const q = x.buildings.quarters ? x.buildings.quarters.level * 18 : 0;
  const k = x.buildings.kitchen ? x.buildings.kitchen.level * 5 : 0;
  const m = x.buildings.medical ? x.buildings.medical.level * 4 : 0;
  cap += q + k + m;
  cap = Math.round(cap * (1 + (site.bonus.population || 0)));
  return Math.max(0, cap);
}
function builtCount(x){ return Object.keys(x.buildings).filter(id => x.buildings[id] && x.buildings[id].level > 0).length; }
function isActiveCore(core){ return !!(core && core.alive && core.status === '在宗'); }
function corePower(core){
  if(!isActiveCore(core)) return 0;
  return Math.round(num(core.realm, 0) * 28 + num(core.potential, 0) * 0.35 + num(core.loyalty, 0) * 0.12 + num(core.contribution, 0) * 0.01);
}
function groupPower(g){
  const q = g.quality === 'tianjiao' ? 1.7 : g.quality === 'discarded' ? 1.2 : 1;
  return Math.round(num(g.count, 0) * (0.6 + num(g.avgRealm, 0) * 0.26 + num(g.avgPotential, 0) * 0.006) * q);
}
function computeStats(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return null;
  recalc(x, s);
  const route = routeOf(x.profile.route);
  const site = SITE[x.profile.site] || SITE.qingfeng;
  const gov = GOVERNANCE[x.politics.system] || GOVERNANCE.council;
  const mult = veinMultiplier(x);
  const production = { stones:0, supplies:0, herbs:0, ore:0, pills:0, contribution:0, prestige:0, influence:0, research:0 };
  const bonuses = { attack:0, defense:0, alchemy:0, forge:0, formation:0, trade:0, growth:0, research:0, intel:0, loyalty:0, stability:0, corruption:0 };
  let defenseFlat = 0, upkeep = { stones:0, supplies:0 };
  Object.keys(x.buildings).forEach(id => {
    const def = buildingOf(id);
    const row = x.buildings[id];
    if(!def || !row) return;
    const lv = Math.max(1, row.level);
    const cf = conditionFactor(row.condition);
    upkeep.stones += def.upkeep.stones * lv;
    upkeep.supplies += def.upkeep.supplies * lv;
    const p = def.production || {};
    Object.keys(p).forEach(key => {
      const value = num(p[key], 0) * lv * cf;
      if(key === 'defense') defenseFlat += value;
      else if(['attack','alchemy','forge','formation','trade','growth','intel','cultivation'].indexOf(key) >= 0) bonuses[key === 'cultivation' ? 'growth' : key] += value;
      else if(key === 'research') { production.research += value * mult; bonuses.research += value * 0.25; }
      else if(key === 'loyalty' || key === 'stability' || key === 'corruption') bonuses[key] += value;
      else if(key in production) production[key] += value * (key === 'stones' || key === 'supplies' || key === 'herbs' || key === 'ore' || key === 'pills' ? mult : 1);
    });
  });
  Object.keys(route.advantage).forEach(key => {
    const value = num(route.advantage[key], 0);
    if(key === 'attack' || key === 'defense' || key === 'alchemy' || key === 'forge' || key === 'formation' || key === 'trade' || key === 'growth' || key === 'stability') bonuses[key] += value;
    else if(key === 'loyalty') bonuses.loyalty += value;
  });
  Object.keys(gov.modifiers).forEach(key => {
    const value = num(gov.modifiers[key], 0);
    if(key === 'output') bonuses.growth += value * 0.5;
    else if(key === 'growth') bonuses.growth += value;
    else if(key === 'stability' || key === 'loyalty' || key === 'corruption') bonuses[key] += value;
  });
  Object.keys(ALIGNMENT[x.profile.alignment] || {}).forEach(key => {
    if(key === 'defense' || key === 'attack' || key === 'trade') bonuses[key] += num(ALIGNMENT[x.profile.alignment][key], 0);
    if(key === 'stability' || key === 'loyalty') bonuses[key] += num(ALIGNMENT[x.profile.alignment][key], 0);
  });
  arr(x.combos).forEach(id => {
    const combo = COMBO[id];
    if(!combo) return;
    Object.keys(combo.bonus).forEach(key => {
      const value = num(combo.bonus[key], 0);
      if(key === 'pills' || key === 'stones' || key === 'ore') production[key] += production[key] * value;
      else if(key === 'defense') defenseFlat += value;
      else if(key in bonuses) bonuses[key] += value;
    });
  });
  Object.keys(bonuses).forEach(key => { bonuses[key] += activeModifier(x, key); });
  const pop = populationOf(x);
  const coreAlive = x.coreDisciples.filter(isActiveCore);
  const avgLoyalty = pop + coreAlive.length
    ? Math.round((x.groups.reduce((a, g) => a + g.loyalty * g.count, 0) + coreAlive.reduce((a, d) => a + d.loyalty, 0)) / (pop + coreAlive.length))
    : 50;
  const coreP = coreAlive.reduce((a, d) => a + corePower(d), 0);
  const groupP = x.groups.reduce((a, g) => a + groupPower(g), 0);
  const defense = Math.round(80 + defenseFlat + bonuses.defense * 120 + x.rank * 18 + coreP * 0.22 + groupP * 0.12);
  const power = Math.round(coreP + groupP * 0.55 + defense * 0.35 + x.rank * 32 + x.resources.influence * 1.5 + x.resources.prestige * 0.25 + x.legacy.territory * 35);
  return {
    population:pop, populationCap:populationCap(x), coreCount:coreAlive.length, coreAlive, maxCoreRealm:coreAlive.reduce((m, d) => Math.max(m, d.realm), 0),
    landUsed:x.land.used, landCapacity:x.land.capacity, builtCount:builtCount(x), maxBuildingLevel:Object.keys(x.buildings).reduce((m, id) => Math.max(m, x.buildings[id].level), 0),
    veinQuality:x.vein.quality, veinGrade:x.vein.grade, veinMultiplier:Math.round(mult * 100) / 100,
    production:{ stones:Math.round(production.stones), supplies:Math.round(production.supplies), herbs:Math.round(production.herbs), ore:Math.round(production.ore), pills:Math.round(production.pills), contribution:Math.round(production.contribution), prestige:Math.round(production.prestige), influence:Math.round(production.influence), research:Math.round(production.research) },
    upkeep:{ stones:Math.round(upkeep.stones + pop / 120), supplies:Math.round(upkeep.supplies + pop / 45) },
    bonuses, defenseFlat:Math.round(defenseFlat), defense, power, corePower:coreP, groupPower:groupP,
    activeCombos:x.combos.slice(), route:route.id, governance:x.politics.system, stability:x.politics.stability, corruption:x.politics.corruption,
    rebellionRisk:x.politics.rebellionRisk, avgLoyalty, treasury:Math.round(num(s && s.stones, 0)), territory:num(x.legacy.territory, 0)
  };
}

function addGroup(s, x, count, opts){
  opts = opts || {};
  const n = Math.max(0, round(count, 0));
  if(!n) return null;
  const row = normalizeGroup({
    id:'g_' + (x.groups.length + 1) + '_' + x.seq, count:n, quality:opts.quality || 'normal', role:opts.role || '外门弟子',
    avgRealm:opts.avgRealm == null ? 0 : opts.avgRealm, loyalty:opts.loyalty == null ? 50 : opts.loyalty,
    ambition:opts.ambition == null ? 30 : opts.ambition, morale:opts.morale == null ? 55 : opts.morale,
    growth:opts.growth == null ? 1 : opts.growth, avgPotential:opts.avgPotential == null ? 40 : opts.avgPotential
  }, x.groups.length);
  const merge = x.groups.find(g => g.quality === row.quality && g.role === row.role && Math.abs(g.avgRealm - row.avgRealm) <= 1);
  if(merge){
    const total = merge.count + row.count;
    merge.avgRealm = Math.round((merge.avgRealm * merge.count + row.avgRealm * row.count) / total);
    merge.loyalty = Math.round((merge.loyalty * merge.count + row.loyalty * row.count) / total);
    merge.avgPotential = Math.round((merge.avgPotential * merge.count + row.avgPotential * row.count) / total);
    merge.count = total;
    return merge;
  }
  x.groups.push(row);
  if(x.groups.length > MAX_GROUPS){
    x.groups.sort((a, b) => b.count - a.count);
    const tail = x.groups.pop();
    if(tail) x.groups[x.groups.length - 1].count += tail.count;
  }
  return row;
}
function makeName(s, salt){
  return SURNAMES[hash(seedOf(s) + '|' + salt + '|s') % SURNAMES.length] + GIVEN[hash(seedOf(s) + '|' + salt + '|g') % GIVEN.length];
}
function generateCore(s, x, opts){
  opts = opts || {};
  const salt = String(opts.salt || (nowMonth(s) + ':' + x.seq + ':' + x.coreDisciples.length));
  const route = routeOf(x.profile.route);
  const qualityRoll = unit(seedOf(s), 'quality:' + salt);
  let quality = opts.quality || 'normal';
  if(!opts.quality){
    if(opts.destiny || qualityRoll > 0.975) quality = 'destiny';
    else if(opts.discarded || qualityRoll < 0.06) quality = 'discarded';
    else if(qualityRoll > 0.82) quality = 'tianjiao';
    else if(qualityRoll > 0.62) quality = 'special';
  }
  const standard = STANDARD[x.profile.recruitStandard] || STANDARD.balanced;
  const basePotential = quality === 'destiny' ? 96 : quality === 'tianjiao' ? 78 : quality === 'discarded' ? 72 : quality === 'special' ? 68 : 42;
  const potential = clamp(round(opts.potential == null ? basePotential + (unit(seedOf(s), 'pot:' + salt) * 14 - 7) : opts.potential, 50), 0, 100);
  const id = String(opts.id || ('c_' + (x.seq + 1) + '_' + (hash(seedOf(s) + '|coreid|' + salt) % 9999)));
  const core = normalizeCore({
    id, personId:String(opts.personId || id), personRef:String(opts.personRef || opts.personId || id),
    name:String(opts.name || (opts.special ? route.specialDisciple.name : makeName(s, salt))), age:round(opts.age, 14 + pickIndex(seedOf(s), 'age:' + salt, 10)),
    root:String(opts.root || pick(seedOf(s), 'root:' + salt, D.ROOTS)), talent:String(opts.talent || (opts.special ? route.specialDisciple.talent : pick(seedOf(s), 'talent:' + salt, D.TALENTS))),
    realm:clamp(round(opts.realm, quality === 'destiny' ? 2 : quality === 'discarded' ? 0 : 0), 0, 16),
    loyalty:clamp(round(opts.loyalty, (quality === 'discarded' ? 68 : quality === 'destiny' ? 62 : 50) + standard.loyalty + (unit(seedOf(s), 'loy:' + salt) * 14 - 7)), 0, 100),
    ambition:clamp(round(opts.ambition, 25 + unit(seedOf(s), 'amb:' + salt) * 55), 0, 100),
    personality:String(opts.personality || pick(seedOf(s), 'per:' + salt, D.PERSONALITIES)),
    contribution:Math.max(0, round(opts.contribution, 0)), masterId:String(opts.masterId || ''),
    potential, goal:String(opts.goal || pick(seedOf(s), 'goal:' + salt, D.DISCIPLE_GOALS)), role:String(opts.role || '外门弟子'),
    alive:opts.alive !== false, status:opts.status || '在宗', joinedAt:nowMonth(s), quality, qualityName:QUALITY_NAMES[quality],
    tags:quality === 'discarded' ? ['被弃天才'] : quality === 'destiny' ? ['天命之子'] : opts.special ? ['路线道种'] : []
  }, x, s, x.coreDisciples.length);
  return core;
}
function addCore(s, x, opts){
  if(x.coreDisciples.filter(isActiveCore).length >= MAX_CORES) return null;
  const core = generateCore(s, x, opts);
  x.seq += 1;
  x.coreDisciples.push(core);
  syncPerson(s, core);
  return core;
}
function syncPerson(s, core, note){
  if(!s || !core) return null;
  core.personId = String(core.personId || core.id);
  core.personRef = String(core.personRef || core.personId);
  const payload = {
    id:core.personId, personId:core.personId, name:core.name, age:core.age, root:core.root, talent:core.talent,
    realm:core.realm, loyalty:core.loyalty, ambition:core.ambition, personality:core.personality,
    contribution:core.contribution, potential:core.potential, goal:core.goal, alive:core.alive,
    role:core.role, quality:core.quality, qualityName:core.qualityName, sourceSectId:core.personId
  };
  try {
    if(window.V10People){
      if(typeof V10People.upsertPerson === 'function') V10People.upsertPerson(s, payload, note || '');
      else if(typeof V10People.syncPerson === 'function') V10People.syncPerson(s, payload, note || '');
    }
  } catch(_){}
  try {
    if(window.V9Crew && typeof V9Crew.onSectDisciple === 'function') V9Crew.onSectDisciple(s, payload);
  } catch(_){}
  try {
    if(window.V9Sect && s.v9Sect){
      const v9 = V9Sect.ensure ? V9Sect.ensure(s) : s.v9Sect;
      let row = arr(v9.disciples).find(d => d && (d.id === core.id || d.personId === core.personId));
      if(!row && arr(v9.disciples).length < 12 && core.alive){
        row = { id:core.id, personId:core.personId, name:core.name, quality:core.quality === 'tianjiao' || core.quality === 'destiny' ? 'tianjiao' : 'normal', qualityName:core.qualityName, talent:core.talent, loyalty:core.loyalty, skill:clamp(core.realm * 9 + Math.round(core.potential * 0.15), 5, 100), realm:core.realm, alive:core.alive, role:core.role, joinedAt:core.joinedAt, lastGrowAt:nowMonth(s), trouble:0, aid:0, fromV10:true };
        v9.disciples.push(row);
      } else if(row){
        row.personId = core.personId; row.name = core.name; row.loyalty = core.loyalty; row.realm = core.realm;
        row.skill = clamp(core.realm * 9 + Math.round(core.potential * 0.15), 5, 100); row.alive = core.alive; row.role = core.role;
      }
    }
  } catch(_){}
  return payload;
}
function syncCompat(s, x){
  if(!s || !x || !x.created) return;
  try {
    if(window.V9Sect && (s.v9Sect || window.V9Sect)){
      const v9 = V9Sect.ensure(s);
      const mapped = Math.min(8, Math.round(x.rank * 8 / (D.RANKS.length - 1)));
      if(num(v9.rank, 0) < mapped){
        v9.rank = mapped;
        if(V9Sect.RANKS && V9Sect.RANKS[mapped]) v9.title = V9Sect.RANKS[mapped].title;
      }
      v9.sectId = x.profile.route;
      v9.contribution = Math.max(num(v9.contribution, 0), Math.round(x.resources.contribution));
      v9.prestige = Math.max(num(v9.prestige, 0), Math.round(x.resources.prestige));
    }
  } catch(_){}
  try {
    if(window.V6Sect && s.v6Sect){ s.v6Sect.sectId = s.v6Sect.sectId || x.profile.route; }
  } catch(_){}
  x.coreDisciples.filter(d => d.alive).slice(0, 12).forEach(d => syncPerson(s, d));
}
function pushHistory(s, x, row){
  const at = row && row.at ? round(row.at, nowMonth(s)) : nowMonth(s);
  pushCap(x.history, Object.assign({ at, kind:'sect', title:'宗门纪事', text:'', gains:[], costs:[] }, row, { at }), MAX_HISTORY);
}
function echo(s, key, label, text, months){
  try { if(window.V6Discovery && typeof V6Discovery.echo === 'function') V6Discovery.echo(s, key, label, text, months || 6); } catch(_){}
}
function spend(s, stones, supplies, contribution){
  const st = Math.max(0, round(stones, 0));
  if(num(s.stones, 0) < st) return { ok:false, msg:'灵石不足（需 ' + st + '）' };
  return { ok:true, stones:st, supplies:Math.max(0, round(supplies, 0)), contribution:Math.max(0, round(contribution, 0)) };
}
function deductSect(s, x, cost){
  cost = cost || {};
  const stones = Math.max(0, round(cost.stones, 0));
  const supplies = Math.max(0, round(cost.supplies, 0));
  const contribution = Math.max(0, round(cost.contribution, 0));
  const influence = Math.max(0, round(cost.influence, 0));
  if(num(s.stones, 0) < stones) return { ok:false, msg:'灵石不足（需 ' + stones + '）' };
  if(num(x.resources.supplies, 0) < supplies) return { ok:false, msg:'物资不足（需 ' + supplies + '）' };
  if(num(x.resources.contribution, 0) < contribution) return { ok:false, msg:'宗门贡献不足（需 ' + contribution + '）' };
  if(num(x.resources.influence, 0) < influence) return { ok:false, msg:'宗门影响力不足（需 ' + influence + '）' };
  s.stones = Math.round(num(s.stones, 0) - stones);
  x.resources.supplies -= supplies;
  x.resources.contribution -= contribution;
  x.resources.influence -= influence;
  return { ok:true, stones, supplies, contribution, influence };
}
function addResource(x, key, delta){
  if(RESOURCE_KEYS.indexOf(key) < 0) return;
  const current = num(x.resources[key], 0);
  const next = current + num(delta, 0);
  if(key === 'stability' || key === 'legitimacy') x.resources[key] = clamp(round(next, 0), 0, 100);
  else if(key === 'corruption' || key === 'rebellionRisk') x.resources[key] = clamp(round(next, 0), 0, 100);
  else if(key === 'prestige' || key === 'influence' || key === 'reputation' || key === 'contribution') x.resources[key] = round(next, 0);
  else x.resources[key] = Math.max(0, round(next, 0));
}
function validateProfile(s, cfg){
  cfg = cfg || {};
  const name = String(cfg.name || '').trim();
  if(name.length < 2 || name.length > 16 || /[<>&]/.test(name)) return { ok:false, msg:'宗门名称需为 2 至 16 个字，且不能包含脚本符号' };
  const routeId = ROUTE[cfg.route] ? cfg.route : '';
  if(!routeId) return { ok:false, msg:'请选择一种宗门发展路线' };
  const siteId = SITE[cfg.site] ? cfg.site : 'qingfeng';
  const alignment = ALIGNMENT[cfg.alignment] ? cfg.alignment : 'neutral';
  const standard = STANDARD[cfg.recruitStandard] ? cfg.recruitStandard : 'balanced';
  const title = String(cfg.title || '开山祖师').trim().slice(0, 12);
  const motto = String(cfg.motto || D.MOTTOS[0]).trim().slice(0, 48);
  const technique = String(cfg.technique || routeOf(routeId).technique).trim().slice(0, 24);
  let badge = String(cfg.badge || routeOf(routeId).emblem || '道').trim().slice(0, 2);
  if(D.BADGES.indexOf(badge) < 0 && badge.length !== 1) badge = routeOf(routeId).emblem;
  if(!title || !motto || !technique) return { ok:false, msg:'宗门称号、祖训与功法不能为空' };
  return { ok:true, profile:{ name, title, badge, motto, technique, alignment, site:siteId, recruitStandard:standard, route:routeId } };
}
function canFound(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!s || !x) return false;
  if(x.created) return false;
  return !s.sect || s.sect === 'wanderer' || s.sect === 'none';
}
function createSect(s, cfg, opts){
  s = stateNow(s);
  if(!s) return { ok:false, msg:'命途尚未落笔' };
  const x = ensure(s);
  if(x.created) return { ok:false, msg:'你已经有了自己的宗门' };
  if(!canFound(s)) return { ok:false, msg:'你仍在旧宗门门下，需先脱离或完成旧宗承续' };
  const checked = validateProfile(s, cfg);
  if(!checked.ok) return checked;
  opts = opts || {};
  const cost = opts.free ? 0 : Math.max(0, round(opts.cost, 120));
  if(num(s.stones, 0) < cost) return { ok:false, msg:'立山门需 ' + cost + ' 灵石，眼下还差 ' + Math.ceil(cost - num(s.stones, 0)) + ' 灵石' };
  s.stones = Math.round(num(s.stones, 0) - cost);
  const now = nowMonth(s);
  const profile = checked.profile;
  x.created = true;
  x.profile = profile;
  x.rank = 0;
  x.resources = { supplies:72, herbs:14, ore:10, pills:3, contribution:0, prestige:0, influence:0, reputation:0, legitimacy:52 };
  x.vein = { quality:SITE[profile.site].vein, grade:1, stability:100 };
  x.land = { capacity:SITE[profile.site].land, used:0 };
  x.buildings = {};
  x.groups = [];
  x.coreDisciples = [];
  x.candidates = [];
  x.elders = [];
  x.factions = [];
  x.events = { active:[], history:[], scheduled:[], resolved:{}, seq:0, lastAt:0 };
  x.goals = { active:'', completed:[], progress:{}, project:{}, marks:[] };
  const oldLegacy = obj(x.legacy);
  const nextLegacy = Object.assign({}, blankState().legacy, {
    dynastyId:String(oldLegacy.dynastyId || ('dyn_' + hash(seedOf(s) + '|' + profile.name).toString(36))),
    generation:Math.max(1, round(oldLegacy.generation, 1), round(s.v6Life && s.v6Life.generation, 1))
  });
  ['pastSects','pendingRebirth','reincarnatedAt','joinedPastId','ascendedMarks','councilPassed','worlds','worldWins','worldsControlled','goalsCompleted','honorTitle','pastSectEcho'].forEach(key => {
    if(oldLegacy[key] != null) nextLegacy[key] = clone(oldLegacy[key]);
  });
  x.legacy = nextLegacy;
  x.expeditions = [];
  x.formerDisciples = [];
  x.ascended = [];
  x.history = [];
  x.modifiers = [];
  x.flags = {};
  x.recovery = null;
  x.lastTick = now;
  x.seq = 0;
  x.politics = Object.assign({}, blankState().politics, { system:'council', stability:clamp(55 + (ALIGNMENT[profile.alignment] || {}).stability || 0, 0, 100), legitimacy:52 });
  createBaseBuildings(x, profile.route, profile.site, { now, s });
  const route = routeOf(profile.route);
  const special = route.specialDisciple;
  const core = addCore(s, x, {
    name:special.name, quality:'special', potential:special.potential, root:special.root, talent:special.talent,
    personality:special.personality, goal:special.goal, loyalty:76, ambition:48, realm:1, role:'开山大弟子',
    salt:'founder:' + profile.name, tags:['开山弟子']
  });
  addGroup(s, x, 3, { quality:'normal', role:'外门弟子', loyalty:52, avgRealm:0, avgPotential:36 });
  ensureFactions(s, x);
  if(!s.sect || s.sect === 'wanderer' || s.sect === 'none') s.sect = 'v10_' + profile.route;
  addPlayerWorldFaction(s, x);
  pushHistory(s, x, { kind:'found', title:'山门初立', text:profile.name + '在' + SITE[profile.site].name + '开山立宗，以“' + profile.motto + '”为祖训。', gains:['山门大殿','开山大弟子：' + (core ? core.name : special.name)] });
  echo(s, 'v10_found_' + profile.name, '宗门初立', profile.name + '在' + SITE[profile.site].name + '立下山门，山门气运开始汇聚。', 8);
  syncCompat(s, x);
  try {
    if(window.V10Factions && typeof window.V10Factions.onSectCreated === 'function'){
      window.V10Factions.onSectCreated(s);
    }
  } catch(_){}
  return { ok:true, text:profile.name + ' 山门已立。', profile:clone(profile), cost, core:core ? clone(core) : null };
}
function addPlayerWorldFaction(s, x){
  const w = ensureWorld(x, s);
  const now = nowMonth(s);
  const existing = w.factions.player;
  const power = Math.max(80, computeStats(s).power);
  if(existing){
    existing.name = x.profile.name || existing.name;
    existing.power = power;
    existing.worldId = w.factions.player.worldId || 'qingming';
    return existing;
  }
  const route = routeOf(x.profile.route);
  const faction = {
    id:'player', name:x.profile.name, type:'sect', typeName:'玩家宗门', worldId:'qingming', route:route.id,
    power, territory:1, wealth:180, population:populationOf(x), talent:65, stability:x.politics.stability,
    ambition:60, buildingLevel:Math.max(1, builtCount(x)), aggression:0.45, growth:1.1, building:1,
    wealthFactor:1, trait:'由玩家一手建立的山门', alive:true, foundedAt:now, lastAct:now, overlordId:'',
    vassalIds:[], allies:[], enemies:[], relations:{}, warsWon:0, warsLost:0, splitFrom:'', successorId:'', fallenAt:0, isPlayer:true
  };
  w.factions.player = faction;
  if(w.order.indexOf('player') < 0) w.order.push('player');
  w.stats.alive = (w.stats.alive || 0) + 1;
  w.stats.total = Object.keys(w.factions).length;
  return faction;
}

function buildingReqMet(x, def){
  if(!def) return false;
  if((def.route || '') && def.route !== x.profile.route && !x.flags['unlock:' + def.id]) return false;
  if(x.rank < num(def.req && def.req.rank, 0)) return false;
  return arr(def.req && def.req.buildings).every(id => x.buildings[id] && x.buildings[id].level >= 1);
}
function buildCost(def, level){ return { stones:Math.round(def.cost.stones * level), supplies:Math.round(def.cost.supplies * level), contribution:Math.round(def.cost.contribution * level) }; }
function buildCheck(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const def = buildingOf(id);
  if(!def) return { ok:false, msg:'没有这种建筑' };
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(x.buildings[id]) return { ok:false, msg:'这座建筑已经落成' };
  if(!buildingReqMet(x, def)){
    const reasons = [];
    if((def.route || '') && def.route !== x.profile.route && !x.flags['unlock:' + id]) reasons.push('需要' + routeOf(def.route).name + '路线');
    if(x.rank < num(def.req.rank, 0)) reasons.push('宗门品阶不足');
    if(!arr(def.req.buildings).every(b => x.buildings[b])) reasons.push('缺少前置建筑');
    return { ok:false, msg:reasons.join('；') || '前置条件未满', reasons };
  }
  const cost = buildCost(def, 1);
  const extraLand = Math.max(0, buildingLand(def, 1) - (x.land.capacity - x.land.used));
  if(extraLand > 0) return { ok:false, msg:'土地不足，需先扩建弟子居所或提升宗门品阶', cost, landShort:extraLand };
  if(num(s.stones, 0) < cost.stones) return { ok:false, msg:'灵石不足（需 ' + cost.stones + '）', cost };
  if(x.resources.supplies < cost.supplies) return { ok:false, msg:'物资不足（需 ' + cost.supplies + '）', cost };
  if(x.resources.contribution < cost.contribution) return { ok:false, msg:'贡献不足（需 ' + cost.contribution + '）', cost };
  return { ok:true, def, cost };
}
function buildBuilding(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const check = buildCheck(s, id);
  if(!check.ok) return check;
  const paid = deductSect(s, x, check.cost);
  if(!paid.ok) return paid;
  const now = nowMonth(s);
  x.buildings[id] = { level:1, condition:100, builtAt:now, lastEventAt:0, damagedAt:0 };
  recalc(x, s);
  const def = check.def;
  pushHistory(s, x, { kind:'build', title:'建筑落成 · ' + def.name, text:def.desc, gains:[def.name + ' Lv.1'], costs:['灵石 -' + check.cost.stones, '物资 -' + check.cost.supplies] });
  syncCompat(s, x);
  return { ok:true, text:def.name + '落成，宗门根基更稳。', building:clone(x.buildings[id]), cost:check.cost };
}
function upgradeCheck(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const def = buildingOf(id);
  const row = x.buildings[id];
  if(!def || !row) return { ok:false, msg:'尚未建造这座建筑' };
  if(row.level >= def.maxLevel) return { ok:false, msg:def.name + '已达最高等级' };
  if(!buildingReqMet(x, def)) return { ok:false, msg:'建筑前置条件或宗门品阶不足' };
  const nextLevel = row.level + 1;
  const cost = buildCost(def, row.level);
  const extraLand = Math.max(0, buildingLand(def, nextLevel) - buildingLand(def, row.level) - (x.land.capacity - x.land.used));
  if(extraLand > 0) return { ok:false, msg:'土地不足，需先扩充山门土地', cost, landShort:extraLand };
  if(num(s.stones, 0) < cost.stones) return { ok:false, msg:'灵石不足（需 ' + cost.stones + '）', cost };
  if(x.resources.supplies < cost.supplies) return { ok:false, msg:'物资不足（需 ' + cost.supplies + '）', cost };
  if(x.resources.contribution < cost.contribution) return { ok:false, msg:'贡献不足（需 ' + cost.contribution + '）', cost };
  return { ok:true, def, row, cost, nextLevel };
}
function upgradeBuilding(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const check = upgradeCheck(s, id);
  if(!check.ok) return check;
  const paid = deductSect(s, x, check.cost);
  if(!paid.ok) return paid;
  check.row.level = check.nextLevel;
  check.row.condition = clamp(check.row.condition + 8, 0, 100);
  recalc(x, s);
  pushHistory(s, x, { kind:'upgrade', title:'建筑升级 · ' + check.def.name, text:check.def.name + '升至 Lv.' + check.nextLevel + '，宗门产能随之变化。', gains:[check.def.name + ' Lv.' + check.nextLevel], costs:['灵石 -' + check.cost.stones, '物资 -' + check.cost.supplies] });
  syncCompat(s, x);
  return { ok:true, text:check.def.name + '升至 Lv.' + check.nextLevel + '。', level:check.nextLevel, cost:check.cost };
}
function repairCost(def, row){
  const damage = Math.max(0, 100 - num(row.condition, 100));
  return { stones:Math.ceil(damage / 4 + row.level * 2), supplies:Math.ceil(damage / 12) };
}
function repairBuilding(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const def = buildingOf(id), row = x.buildings[id];
  if(!def || !row) return { ok:false, msg:'尚未建造这座建筑' };
  if(row.condition >= 100) return { ok:false, msg:def.name + '完好无损，无需修缮' };
  const cost = repairCost(def, row);
  const paid = deductSect(s, x, cost);
  if(!paid.ok) return paid;
  const before = row.condition;
  row.condition = 100;
  row.damagedAt = 0;
  pushHistory(s, x, { kind:'repair', title:'修缮完成 · ' + def.name, text:def.name + '从 ' + before + '% 恢复到 100%。', gains:['产能恢复'], costs:['灵石 -' + cost.stones, '物资 -' + cost.supplies] });
  return { ok:true, text:def.name + '修缮完毕。', cost, condition:100 };
}
function damageBuilding(s, id, amount){
  s = stateNow(s);
  const x = ensure(s);
  const row = x.buildings[id];
  if(!row) return { ok:false, msg:'没有这座建筑' };
  const loss = Math.max(1, round(amount, 10));
  row.condition = clamp(row.condition - loss, 0, 100);
  row.damagedAt = nowMonth(s);
  return { ok:true, condition:row.condition, loss };
}
function dismantleBuilding(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const def = buildingOf(id), row = x.buildings[id];
  if(!def || !row) return { ok:false, msg:'尚未建造这座建筑' };
  if(def.unique) return { ok:false, msg:'宗门大殿是山门根基，不能拆除' };
  const refund = Math.round(def.cost.stones * row.level * 0.3);
  delete x.buildings[id];
  s.stones = Math.round(num(s.stones, 0) + refund);
  recalc(x, s);
  pushHistory(s, x, { kind:'dismantle', title:'拆除建筑 · ' + def.name, text:'为重新规划山门，' + def.name + '被拆除，回收灵石 ' + refund + '。', gains:['灵石 +' + refund], costs:[def.name] });
  return { ok:true, text:def.name + '已拆除，回收 ' + refund + ' 灵石。', refund };
}
function upgradeVein(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(!x.buildings.vein) return { ok:false, msg:'需先建造灵脉建筑' };
  if(x.vein.grade >= 9) return { ok:false, msg:'灵脉已开发至九阶' };
  const cost = { stones:28 * x.vein.grade, supplies:7 * x.vein.grade };
  const paid = deductSect(s, x, cost);
  if(!paid.ok) return paid;
  x.vein.grade += 1;
  x.vein.stability = 100;
  pushHistory(s, x, { kind:'vein', title:'灵脉晋阶', text:'灵脉开发至 ' + x.vein.grade + ' 阶，山门灵气吞吐明显增强。', gains:['灵脉开发 +1 阶'], costs:['灵石 -' + cost.stones, '物资 -' + cost.supplies] });
  return { ok:true, text:'灵脉开发至 ' + x.vein.grade + ' 阶。', grade:x.vein.grade, multiplier:veinMultiplier(x) };
}
function triggerBuildingEvent(s, id){
  s = stateNow(s);
  const x = ensure(s);
  const def = buildingOf(id), row = x.buildings[id];
  if(!def || !row) return { ok:false, msg:'尚未建造这座建筑' };
  if(row.lastEventAt >= nowMonth(s)) return { ok:false, msg:'这座建筑本月已经触发过特殊事件' };
  const pool = arr(def.specialEvents).filter(eid => EVENT[eid]);
  if(!pool.length) return { ok:false, msg:'这座建筑暂无可用特殊事件' };
  const eid = pool[hash(seedOf(s) + '|bevt:' + id + ':' + nowMonth(s)) % pool.length];
  row.lastEventAt = nowMonth(s);
  return triggerEvent(s, eid, { source:'building:' + id });
}
function addModifier(x, stat, value, months, label){
  x.modifiers.push({ id:'m_' + (x.seq + 1) + '_' + x.modifiers.length, stat:String(stat), value:num(value, 0), months:Math.max(1, round(months, 1)), label:String(label || stat) });
  trimEnd(x.modifiers, 40);
}
function routeAction(s, action){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  const route = routeOf(x.profile.route);
  const unique = route.unique;
  if(action && action !== unique.action) return { ok:false, msg:'当前路线只能执行“' + unique.name + '”' };
  const now = nowMonth(s);
  if(num(x.flags.routeAt, 0) >= now) return { ok:false, msg:'本月的路线事务已经办过' };
  const paid = deductSect(s, x, unique.cost);
  if(!paid.ok) return paid;
  const gains = [], costs = ['灵石 -' + (unique.cost.stones || 0), '物资 -' + (unique.cost.supplies || 0)];
  const top = x.coreDisciples.filter(d => d.alive && d.status === '在宗').sort((a, b) => b.potential - a.potential || b.realm - a.realm)[0];
  let text = '';
  if(route.id === 'sword'){
    if(top){ top.growth = clamp(top.growth + 22, 0, 100); top.contribution += 8; gains.push(top.name + ' 剑道感悟 +22'); }
    addModifier(x, 'attack', 0.05, 6, '问剑余韵'); gains.push('战力 +5%（6 月）'); text = '问剑崖剑气纵横，弟子在崖下悟出一式杀招。';
  } else if(route.id === 'alchemy'){
    x.resources.pills += 5; gains.push('丹药 +5'); if(x.buildings.medical) addModifier(x, 'loyalty', 2, 4, '丹香养人');
    text = '丹炉异火升腾，一炉丹药成色上佳。';
  } else if(route.id === 'demon'){
    addModifier(x, 'attack', 0.09, 6, '血煞战意'); x.politics.loyalty -= 3; x.politics.corruption = clamp(x.politics.corruption + 2, 0, 100); x.resources.reputation -= 2;
    gains.push('战力 +9%（6 月）'); costs.push('全体忠诚 -3', '声望 -2'); text = '血煞祭坛吞下供品，门中弟子战力暴涨，心底也多了几分躁动。';
  } else if(route.id === 'buddhist'){
    x.politics.stability = clamp(x.politics.stability + 6, 0, 100); x.politics.corruption = clamp(x.politics.corruption - 3, 0, 100);
    x.groups.forEach(g => { g.loyalty = clamp(g.loyalty + 4, 0, 100); });
    gains.push('稳定 +6', '腐败 -3', '弟子忠诚 +4'); text = '钟声一响，议事殿里的火气都散了三分。';
  } else if(route.id === 'beast'){
    addModifier(x, 'defenseFlat', 8, 8, '兽群巡山'); addModifier(x, 'intel', 0.05, 8, '灵兽耳目');
    gains.push('防御 +8（8 月）', '情报 +5%'); text = '灵兽群绕山三匝，把每一条山道都嗅了一遍。';
  } else if(route.id === 'forge'){
    addModifier(x, 'defenseFlat', 10, 8, '新铸军械'); addModifier(x, 'attack', 0.03, 8, '军械精良');
    gains.push('防御 +10（8 月）'); text = '天工炉火彻夜不熄，一批新军械送进了库房。';
  } else if(route.id === 'array'){
    addModifier(x, 'defenseFlat', 14, 8, '周天演阵'); addModifier(x, 'formation', 0.08, 8, '阵图熟练');
    gains.push('防御 +14（8 月）'); text = '周天阵图在演阵台上一遍遍亮起，护山阵的破绽被逐一补上。';
  } else if(route.id === 'merchant'){
    const income = 20 + Math.round(x.resources.influence * 0.4 + x.rank * 4);
    s.stones = Math.round(num(s.stones, 0) + income); x.resources.influence += 2; gains.push('灵石 +' + income, '影响力 +2');
    try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, 'qingming', '青冥剑髓', -1, 1, 'V10宗门商路'); } catch(_){}
    text = '商队沿新开的诸天商路走了一趟，带回灵石也带回行情。';
  } else if(route.id === 'hidden'){
    if(top){ top.growth = clamp(top.growth + 18, 0, 100); top.realm = clamp(top.realm + (top.growth >= 100 ? 1 : 0), 0, 16); if(top.growth >= 100) top.growth = 0; gains.push(top.name + ' 修为感悟 +18'); }
    x.politics.stability = clamp(x.politics.stability + 3, 0, 100); addModifier(x, 'growth', 0.04, 6, '洞天悟道');
    text = '洞天石门合拢，山中一日，世上已过半月。';
  } else {
    x.politics.stability = clamp(x.politics.stability + 4, 0, 100); x.resources.contribution += 8; x.resources.influence += 3; x.resources.research = num(x.resources.research, 0) + 3;
    gains.push('稳定 +4', '贡献 +8', '影响力 +3', '研究 +3');
    if(unit(seedOf(s), 'forum-cand:' + now) < 0.45){ const c = generateCore(s, x, { salt:'forum:' + now, role:'客卿弟子' }); if(x.candidates.length < 12) x.candidates.push(c); gains.push('新候选：' + c.name); }
    text = '万法台上百家争鸣，诸道修士各有所得。';
  }
  x.flags.routeAt = now;
  x.seq += 1;
  pushHistory(s, x, { kind:'route', title:unique.name, text, gains, costs });
  return { ok:true, text, gains, costs, route:route.id };
}

function holdRecruitment(s, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  const cost = opts.free ? { stones:0, supplies:0 } : { stones:24, supplies:5 };
  const paid = deductSect(s, x, cost);
  if(!paid.ok) return paid;
  const now = nowMonth(s);
  const standard = STANDARD[x.profile.recruitStandard] || STANDARD.balanced;
  const count = clamp(Math.round((3 + Math.floor(x.rank / 3)) * standard.yield), 2, 8);
  const list = [];
  for(let i = 0; i < count; i++){
    const salt = 'recruit:' + now + ':' + i + ':' + x.seq;
    const roll = unit(seedOf(s), 'fair-quality:' + salt);
    const quality = roll > 0.975 ? 'destiny' : roll < 0.08 ? 'discarded' : roll > 0.82 ? 'tianjiao' : roll > 0.58 ? 'special' : 'normal';
    const core = generateCore(s, x, { salt, quality, role:'新晋弟子' });
    core.potential = Math.max(core.potential, standard.minPotential);
    core.tags.push('招募大会');
    core.source = '招募大会';
    list.push(core);
  }
  x.candidates = list.slice(0, 12);
  x.seq += 1;
  pushHistory(s, x, { kind:'recruit-fair', title:'招募大会', text:'山门开考，共留下 ' + x.candidates.length + ' 名可入门的苗子。', gains:x.candidates.map(c => c.name + '（潜力 ' + c.potential + '）'), costs:cost.stones ? ['灵石 -' + cost.stones, '物资 -' + cost.supplies] : [] });
  return { ok:true, text:'招募大会结束，留下 ' + x.candidates.length + ' 名候选弟子。', candidates:x.candidates.map(c => ({ id:c.id, name:c.name, quality:c.quality, potential:c.potential, talent:c.talent })) };
}
function recruitCandidate(s, candidateId){
  s = stateNow(s);
  const x = ensure(s);
  const index = x.candidates.findIndex(c => c && (c.id === candidateId || c.personId === candidateId));
  if(index < 0) return { ok:false, msg:'这名候选弟子已经离开或不存在' };
  if(x.coreDisciples.filter(d => d.alive && d.status === '在宗').length >= MAX_CORES) return { ok:false, msg:'核心弟子席位已满（最多 ' + MAX_CORES + ' 人）' };
  const core = x.candidates.splice(index, 1)[0];
  core.role = core.role || '外门弟子';
  core.joinedAt = nowMonth(s);
  x.coreDisciples.push(core);
  syncPerson(s, core, '招募大会入门');
  pushHistory(s, x, { kind:'recruit', title:'新徒入门 · ' + core.name, text:core.name + '拜入山门，灵根为' + core.root + '，天赋“' + core.talent + '”。', gains:['弟子：' + core.name + '（潜力 ' + core.potential + '）'] });
  return { ok:true, text:core.name + '拜入山门。', core:clone(core) };
}
function recruit(s, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(opts.candidateId || opts.id && x.candidates.some(c => c.id === opts.id)) return recruitCandidate(s, opts.candidateId || opts.id);
  if(opts.count){
    const count = Math.max(1, round(opts.count, 1));
    const cap = populationCap(x), current = populationOf(x);
    if(current + count > cap) return { ok:false, msg:'居所容量不足（' + current + ' / ' + cap + '），先扩建弟子居所' };
    const cost = { stones:Math.max(1, Math.round(count * 2 * (STANDARD[x.profile.recruitStandard] || STANDARD.balanced).cost)), supplies:Math.ceil(count / 4) };
    const paid = deductSect(s, x, cost);
    if(!paid.ok) return paid;
    const group = addGroup(s, x, count, { quality:opts.quality || 'normal', role:opts.role || '外门弟子', loyalty:48, avgPotential:35 + x.rank * 2 });
    pushHistory(s, x, { kind:'mass-recruit', title:'广纳门徒', text:'宗门一次收入 ' + count + ' 名普通弟子，按外门分组统管。', gains:['弟子 +' + count], costs:['灵石 -' + cost.stones, '物资 -' + cost.supplies] });
    return { ok:true, text:'收入 ' + count + ' 名弟子，已并入外门分组。', count, group:group ? clone(group) : null, cost };
  }
  if(x.coreDisciples.filter(d => d.alive && d.status === '在宗').length >= MAX_CORES) return { ok:false, msg:'核心弟子席位已满' };
  const standard = STANDARD[x.profile.recruitStandard] || STANDARD.balanced;
  const quality = opts.quality || 'normal';
  const baseCost = quality === 'destiny' ? 140 : quality === 'tianjiao' ? 70 : quality === 'discarded' ? 28 : quality === 'special' ? 55 : 22;
  const cost = { stones:Math.round(baseCost * standard.cost), supplies:5 };
  const paid = deductSect(s, x, cost);
  if(!paid.ok) return paid;
  const core = addCore(s, x, Object.assign({ salt:'direct:' + nowMonth(s) + ':' + x.seq, quality, role:'外门弟子' }, opts));
  if(!core){ s.stones += cost.stones; x.resources.supplies += cost.supplies; return { ok:false, msg:'核心弟子席位已满' }; }
  core.potential = Math.max(core.potential, standard.minPotential);
  pushHistory(s, x, { kind:'recruit', title:'新徒入门 · ' + core.name, text:core.name + '以' + core.qualityName + '资质入门，潜力 ' + core.potential + '。', gains:['弟子：' + core.name], costs:['灵石 -' + cost.stones, '物资 -' + cost.supplies] });
  return { ok:true, text:core.name + '拜入山门。', core:clone(core), cost };
}
function dismissCore(s, coreId, reason){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.role === '开山大弟子' && x.coreDisciples.filter(d => d.alive && d.status === '在宗').length <= 1) return { ok:false, msg:'山门不能没有最后一位核心弟子' };
  core.status = '离山';
  core.role = '离山弟子';
  pushCap(x.formerDisciples, { id:core.id, personId:core.personId, name:core.name, reason:String(reason || '离山'), at:nowMonth(s), loyalty:core.loyalty, realm:core.realm, potential:core.potential, returned:false }, 24);
  pushHistory(s, x, { kind:'dismiss', title:'弟子离山 · ' + core.name, text:core.name + '收拾行囊下山，宗门失去一位' + core.qualityName + '。', costs:['弟子：' + core.name] });
  return { ok:true, text:core.name + '已离山。' };
}
function trainCore(s, coreId, focus){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.status !== '在宗') return { ok:false, msg:core.name + '眼下不在山门' };
  const now = nowMonth(s);
  if(core.lastTrainAt >= now) return { ok:false, msg:'本月已经亲自指点过' + core.name };
  const cost = { stones:12, supplies:4 };
  const paid = deductSect(s, x, cost);
  if(!paid.ok) return paid;
  focus = focus || 'growth';
  const route = routeOf(x.profile.route);
  let gain = 0;
  if(focus === 'loyalty'){ gain = 8 + Math.round((100 - core.loyalty) * 0.08); core.loyalty = clamp(core.loyalty + gain, 0, 100); }
  else if(focus === 'realm'){ gain = Math.round(10 + core.potential * 0.08); core.growth = clamp(core.growth + gain, 0, 100); }
  else if(focus === 'contribution'){ gain = 12 + Math.round(core.realm * 3); core.contribution += gain; x.resources.contribution += Math.round(gain / 3); }
  else { gain = Math.round(16 + core.potential * 0.12 + (route.advantage.growth || 0) * 50); core.growth = clamp(core.growth + gain, 0, 100); }
  if(core.growth >= 100 && core.realm < 16){
    core.realm += 1; core.growth = 0; core.contribution += 10;
    x.resources.prestige += 1;
    pushHistory(s, x, { kind:'breakthrough', title:'弟子破境 · ' + core.name, text:core.name + '在指点下突破至第 ' + (core.realm + 1) + ' 重境界。', gains:[core.name + ' 境界 +1'] });
  }
  core.lastTrainAt = now;
  syncPerson(s, core, '宗门指点');
  return { ok:true, text:core.name + '完成一次针对性指点。', focus, gain, realm:core.realm, loyalty:core.loyalty, cost };
}
function sendExpedition(s, coreId, type){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.status !== '在宗') return { ok:false, msg:core.name + '眼下无法外出历练' };
  if(x.expeditions.some(e => e.coreId === core.id && e.status === 'away')) return { ok:false, msg:core.name + '已在历练途中' };
  const paid = deductSect(s, x, { stones:8, supplies:8 });
  if(!paid.ok) return paid;
  const now = nowMonth(s);
  const kind = ['ruin','realm','escort','investigate'].indexOf(type) >= 0 ? type : 'ruin';
  const months = 3 + (hash(seedOf(s) + '|exp:' + core.id + ':' + now) % 4);
  const exp = { id:'exp_' + (x.seq + 1), coreId:core.id, personId:core.personId, name:core.name, type:kind, departAt:now, returnAt:now + months, status:'away' };
  x.expeditions.push(exp);
  trimEnd(x.expeditions, 20);
  core.status = '历练';
  core.expeditionId = exp.id;
  x.seq += 1;
  pushHistory(s, x, { kind:'expedition', title:'外出历练 · ' + core.name, text:core.name + '前往' + ({ ruin:'上古遗府', realm:'秘境', escort:'商路', investigate:'敌宗边境' }[kind]) + '，预计第 ' + exp.returnAt + ' 月归来。', gains:['历练机会'], costs:['灵石 -8', '物资 -8'] });
  return { ok:true, text:core.name + '已出发历练，第 ' + exp.returnAt + ' 月归来。', expedition:clone(exp) };
}
function resolveExpedition(s, exp){
  const x = ensure(s);
  if(!exp || exp.status !== 'away') return null;
  const core = x.coreDisciples.find(d => d.id === exp.coreId);
  const now = nowMonth(s);
  const roll = unit(seedOf(s), 'exp-result:' + exp.id + ':' + exp.type);
  const gains = [], costs = [];
  exp.status = 'done';
  exp.resolvedAt = now;
  if(core){ core.status = '在宗'; core.expeditionId = ''; core.loyalty = clamp(core.loyalty + 3, 0, 100); core.contribution += 8; }
  if(exp.type === 'ruin'){
    x.resources.ore += 5 + Math.floor(roll * 8); x.resources.herbs += 4 + Math.floor(roll * 5); gains.push('矿石与灵草入库');
    if(core && roll > 0.72){ core.growth = clamp(core.growth + 22, 0, 100); gains.push(core.name + ' 得残篇感悟'); }
  } else if(exp.type === 'realm'){
    x.resources.pills += 2 + Math.floor(roll * 4); gains.push('丹药入库');
    if(core && roll > 0.55){ core.realm = clamp(core.realm + 1, 0, 16); gains.push(core.name + ' 境界 +1'); }
  } else if(exp.type === 'escort'){
    const income = 18 + Math.floor(roll * 22); s.stones = Math.round(num(s.stones, 0) + income); gains.push('灵石 +' + income);
    x.resources.influence += 2; gains.push('影响力 +2');
  } else {
    x.resources.contribution += 10; x.resources.influence += 3; gains.push('贡献 +10', '影响力 +3');
    if(roll > 0.78 && core){ core.tags.push('带回密报'); gains.push('带回敌宗密报'); x.flags.intel_lead = now; }
  }
  if(roll < 0.18 && core){ core.status = '养伤'; core.loyalty = clamp(core.loyalty - 2, 0, 100); costs.push(core.name + ' 受伤'); }
  pushHistory(s, x, { kind:'expedition-return', title:'历练归来 · ' + exp.name, text:exp.name + '结束历练，带回一批机缘。', gains, costs });
  echo(s, 'v10_exp_' + exp.id, '弟子历练归来', exp.name + '带回机缘，宗门底蕴随之一变。', 5);
  return { ok:true, coreId:exp.coreId, gains, costs };
}
function holdAssessment(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  const cores = x.coreDisciples.filter(d => d.alive && d.status === '在宗').sort((a, b) => (b.realm * 20 + b.potential + b.contribution * 0.1) - (a.realm * 20 + a.potential + a.contribution * 0.1));
  if(!cores.length) return { ok:false, msg:'山门没有可参加考核的弟子' };
  const promote = cores.slice(0, Math.max(1, Math.min(3, Math.ceil(cores.length / 3))));
  promote.forEach((d, i) => {
    if(i === 0) d.role = '真传弟子';
    else if(d.role === '外门弟子' || d.role === '新晋弟子') d.role = '内门弟子';
    d.contribution += 8; d.loyalty = clamp(d.loyalty + 2, 0, 100);
  });
  x.resources.contribution += 5;
  pushHistory(s, x, { kind:'assessment', title:'内门考核', text:'考核落定，' + promote.map(d => d.name).join('、') + '进入更高序列。', gains:promote.map(d => d.name + ' → ' + d.role) });
  return { ok:true, text:'内门考核完成。', promoted:promote.map(d => ({ id:d.id, name:d.name, role:d.role })) };
}
function electChief(s){
  s = stateNow(s);
  const x = ensure(s);
  const cores = x.coreDisciples.filter(d => d.alive && d.status === '在宗');
  if(!cores.length) return { ok:false, msg:'山门没有可参选的弟子' };
  const winner = cores.slice().sort((a, b) => (b.contribution * 2 + b.loyalty + b.realm * 12 + b.potential * 0.5) - (a.contribution * 2 + a.loyalty + a.realm * 12 + a.potential * 0.5))[0];
  cores.forEach(d => { if(d.role === '首席弟子') d.role = '真传弟子'; });
  winner.role = '首席弟子';
  winner.loyalty = clamp(winner.loyalty + 4, 0, 100);
  x.politics.stability = clamp(x.politics.stability + 3, 0, 100);
  pushHistory(s, x, { kind:'chief', title:'首席弟子选举', text:winner.name + '以贡献与声望当选首席弟子，代表内门与长老会沟通。', gains:['首席弟子：' + winner.name] });
  return { ok:true, text:winner.name + '当选首席弟子。', chief:clone(winner) };
}
function appointSaint(s){
  s = stateNow(s);
  const x = ensure(s);
  const cores = x.coreDisciples.filter(d => d.alive && d.status === '在宗');
  if(!cores.length) return { ok:false, msg:'山门没有可册立的弟子' };
  const winner = cores.slice().sort((a, b) => (b.potential * 2 + b.realm * 14 + b.loyalty) - (a.potential * 2 + a.realm * 14 + a.loyalty))[0];
  cores.forEach(d => { if(d.role === '圣子' || d.role === '圣女') d.role = '真传弟子'; });
  winner.role = winner.personality === '温和' || winner.personality === '慈悲' || winner.personality === '淡泊' ? '圣女' : '圣子';
  winner.loyalty = clamp(winner.loyalty + 3, 0, 100);
  x.resources.influence += 3; x.resources.prestige += 2;
  pushHistory(s, x, { kind:'saint', title:'册立' + winner.role, text:winner.name + '被册立为' + winner.role + '，代表宗门年轻一代行走诸天。', gains:[winner.role + '：' + winner.name] });
  return { ok:true, text:winner.name + '被册立为' + winner.role + '。', saint:clone(winner) };
}
function grantFief(s, coreId){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.loyalty < 60) return { ok:false, msg:'忠诚不足 60，不能将一方基业托付给他' };
  if(core.realm < 4) return { ok:false, msg:'境界不足，需至少第 5 重境界' };
  if(core.status !== '在宗') return { ok:false, msg:core.name + '眼下不在山门' };
  const w = ensureWorld(x, s);
  const id = 'v_' + core.personId.replace(/[^a-zA-Z0-9_]/g, '_');
  if(w.factions[id]) return { ok:false, msg:core.name + '已经在外建立势力' };
  const faction = {
    id, name:core.name + '别院', type:'sect', typeName:'弟子别院', worldId:w.factions.player ? w.factions.player.worldId : 'qingming', route:x.profile.route,
    power:Math.max(140, corePower(core) * 2 + 80), territory:1, wealth:120, population:Math.max(20, core.realm * 12),
    talent:clamp(core.potential, 30, 95), stability:70, ambition:clamp(core.ambition, 30, 90), buildingLevel:1,
    aggression:0.25, growth:1.0, building:0.8, wealthFactor:1, trait:'由宗门核心弟子建立的别院', alive:true,
    foundedAt:nowMonth(s), lastAct:nowMonth(s), overlordId:'player', vassalIds:[], allies:['player'], enemies:[], relations:{ player:65 },
    warsWon:0, warsLost:0, splitFrom:'player', successorId:'', fallenAt:0, discipleFounder:core.personId
  };
  w.factions[id] = faction;
  w.order.push(id);
  if(w.factions.player) w.factions.player.vassalIds.push(id);
  core.status = '开宗'; core.role = '别院之主'; core.loyalty = clamp(core.loyalty + 5, 0, 100);
  x.legacy.branches.push({ id, name:faction.name, worldId:faction.worldId, founder:core.name, at:nowMonth(s), kind:'disciple' });
  x.resources.influence += 5; x.resources.prestige += 3;
  pushHistory(s, x, { kind:'fief', title:'弟子开宗 · ' + faction.name, text:core.name + '奉宗门之命在外建立别院，成为宗门第一批外藩。', gains:[faction.name + '（附庸）'] });
  return { ok:true, text:core.name + '在外建立' + faction.name + '，成为宗门附庸。', faction:clone(faction) };
}
function ascendCore(s, coreId){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.status === '飞升') return { ok:false, msg:core.name + '已经飞升上界' };
  if(core.realm < 10) return { ok:false, msg:'需至少第 11 重境界方可引动飞升雷劫' };
  if(core.potential < 70) return { ok:false, msg:'潜力不足 70，道基承受不住飞升雷劫' };
  const paid = deductSect(s, x, { stones:50, supplies:15 });
  if(!paid.ok) return paid;
  core.status = '飞升'; core.ascendedAt = nowMonth(s); core.role = '飞升真传';
  x.ascended.push({ id:core.id, personId:core.personId, name:core.name, realm:core.realm, at:core.ascendedAt });
  trimEnd(x.ascended, 24);
  x.legacy.ascendedMarks += 1;
  addModifier(x, 'prestige', 0.12, 24, core.name + '飞升余荫');
  x.resources.prestige += 12; x.resources.influence += 6;
  x.events.scheduled.push({ uid:'future_' + (x.seq + 1), at:nowMonth(s) + 12, title:'上界回馈 · ' + core.name, text:core.name + '从上界传回一缕道韵。', effects:{ stones:25, research:4, prestige:4 }, flag:'ascended_backfeed' });
  x.seq += 1;
  pushHistory(s, x, { kind:'ascend', title:'弟子飞升 · ' + core.name, text:core.name + '渡过飞升雷劫，在上界为宗门点亮一盏道标。', gains:[core.name + ' 飞升', '上界道标'], costs:['灵石 -50', '物资 -15'] });
  echo(s, 'v10_ascend_' + core.id, '飞升雷劫', core.name + '飞升上界，宗门道统第一次越过天门。', 12);
  return { ok:true, text:core.name + '已飞升上界，宗门气运随之增长。', core:clone(core) };
}
function callForAid(s){
  s = stateNow(s);
  const x = ensure(s);
  const former = x.formerDisciples.filter(d => d && !d.returned);
  const ascended = x.ascended.slice(-4);
  const count = former.length + ascended.length;
  if(!count) return { ok:false, msg:'山门外暂时没有可回援的旧部' };
  const def = 8 + Math.min(24, former.length * 4 + ascended.length * 6);
  addModifier(x, 'defenseFlat', def, 3, '旧部回援');
  addModifier(x, 'attack', 0.04 + Math.min(0.10, count * 0.01), 3, '旧部回援');
  former.forEach(d => { d.returned = true; });
  pushHistory(s, x, { kind:'aid', title:'危难回援', text:former.length + ' 名离山旧部与 ' + ascended.length + ' 位飞升者传回援手，山门防线暂时稳固。', gains:['防御 +' + def + '（3 月）'] });
  return { ok:true, text:'旧部回援，山门防御 +' + def + '（持续 3 月）。', count, defense:def };
}

function eventAllowed(s, x, def){
  if(!def) return false;
  if(x.rank < num(def.minRank, 0)) return false;
  if(def.route && def.route !== x.profile.route) return false;
  if(x.events.resolved[def.id]) return false;
  if(x.events.active.some(e => e.eventId === def.id)) return false;
  const c = def.condition || {};
  if(c.building && !x.buildings[c.building]) return false;
  if(c.governance && x.politics.system !== c.governance) return false;
  if(c.minCorruption != null && x.politics.corruption < c.minCorruption) return false;
  if(c.minPopulation != null && populationOf(x) < c.minPopulation) return false;
  if(c.minStability != null && x.politics.stability < c.minStability) return false;
  if(c.maxStability != null && x.politics.stability > c.maxStability) return false;
  if(c.flag && !x.flags[c.flag]) return false;
  return true;
}
function availableEvents(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x || !x.created) return [];
  return D.SECT_EVENTS.filter(def => eventAllowed(s, x, def));
}
function triggerEvent(s, eventId, opts){
  s = stateNow(s);
  const x = ensure(s);
  const def = typeof eventId === 'object' ? eventId : EVENT[eventId];
  if(!x || !x.created || !def) return { ok:false, msg:'没有可触发的宗门事件' };
  if(x.events.active.some(e => e.eventId === def.id)) return { ok:false, msg:'这件事已经在等待处理' };
  if(x.events.active.length >= 4) return { ok:false, msg:'议事殿已有四件急事，先处理眼前的事' };
  const now = nowMonth(s);
  const row = { uid:'e_' + (x.events.seq + 1), eventId:def.id, at:now, expiresAt:now + 12, source:String((opts && opts.source) || '宗门') };
  x.events.seq += 1;
  x.events.active.push(row);
  x.events.lastAt = now;
  return { ok:true, text:def.title + '：' + def.text, event:clone(row), def:clone(def) };
}
function removePopulation(x, amount){
  let left = Math.max(0, round(amount, 0));
  const groups = arr(x.groups).slice().sort((a, b) => a.loyalty - b.loyalty);
  groups.forEach(g => {
    if(left <= 0) return;
    const take = Math.min(g.count, left);
    g.count -= take;
    left -= take;
  });
  x.groups = x.groups.filter(g => g.count > 0);
  return round(amount, 0) - left;
}
function applyEffects(s, x, effects, source){
  effects = effects || {};
  const gains = [], costs = [];
  const now = nowMonth(s);
  const pushGain = text => gains.push(text);
  const pushCost = text => costs.push(text);
  if(effects.stones != null){
    const delta = round(effects.stones, 0);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + delta));
    if(delta >= 0) pushGain('灵石 +' + delta); else pushCost('灵石 ' + delta);
  }
  ['supplies','herbs','ore','pills','contribution','prestige','influence','reputation','legitimacy','stability','corruption','rebellionRisk'].forEach(key => {
    if(effects[key] == null) return;
    const delta = round(effects[key], 0);
    if(key === 'stability') x.politics.stability = clamp(x.politics.stability + delta, 0, 100);
    if(key === 'corruption') x.politics.corruption = clamp(x.politics.corruption + delta, 0, 100);
    if(key === 'rebellionRisk') x.politics.rebellionRisk = clamp(x.politics.rebellionRisk + delta, 0, 100);
    addResource(x, key, delta);
    const name = { supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药', contribution:'贡献', prestige:'声望', influence:'影响力', reputation:'名望', legitimacy:'合法性', stability:'稳定', corruption:'腐败', rebellionRisk:'叛乱风险' }[key] || key;
    if(delta >= 0) pushGain(name + ' +' + delta); else pushCost(name + ' ' + delta);
  });
  if(effects.loyalty != null){
    const delta = round(effects.loyalty, 0);
    x.groups.forEach(g => { g.loyalty = clamp(g.loyalty + delta, 0, 100); g.morale = clamp(g.morale + Math.round(delta * 0.5), 0, 100); });
    x.coreDisciples.forEach(d => { if(d.alive) d.loyalty = clamp(d.loyalty + delta, 0, 100); });
    if(delta >= 0) pushGain('全体忠诚 +' + delta); else pushCost('全体忠诚 ' + delta);
  }
  if(effects.population != null){
    const delta = round(effects.population, 0);
    if(delta >= 0){
      const room = Math.max(0, populationCap(x) - populationOf(x));
      const add = Math.min(delta, room || delta);
      if(add > 0) addGroup(s, x, add, { quality:'normal', role:'新收弟子', loyalty:48, avgPotential:38 });
      pushGain('弟子 +' + add);
    } else {
      const removed = removePopulation(x, -delta);
      pushCost('弟子 -' + removed);
    }
  }
  if(effects.land != null){
    const delta = round(effects.land, 0);
    x.land.capacity = Math.max(1, x.land.capacity + delta);
    if(delta >= 0) pushGain('土地容量 +' + delta); else pushCost('土地容量 ' + delta);
  }
  if(effects.veinQuality != null){
    const delta = round(effects.veinQuality, 0);
    x.vein.quality = clamp(x.vein.quality + delta, 1, 9);
    if(delta >= 0) pushGain('灵脉品质 +' + delta); else pushCost('灵脉品质 ' + delta);
  }
  if(effects.hp != null){ s.hp = clamp(Math.round(num(s.hp, 100) + round(effects.hp, 0)), 1, 100); }
  if(effects.heart != null){ s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + round(effects.heart, 0)), 0, 100); }
  ['attack','defense','defenseFlat','formation','trade','growth','research','intel','output','prestigeBonus'].forEach(key => {
    if(effects[key] == null) return;
    const value = num(effects[key], 0);
    const stat = key === 'prestigeBonus' ? 'prestige' : key === 'defense' ? 'defenseFlat' : key === 'output' ? 'growth' : key;
    addModifier(x, stat, value, 8, source || '事件余波');
    const label = { attack:'战力', defense:'防御', defenseFlat:'防御', formation:'阵法', trade:'贸易', growth:'成长', research:'研究', intel:'情报', output:'产出', prestigeBonus:'声望产出' }[key] || key;
    pushGain(label + ' +' + (Math.abs(value) <= 1 ? Math.round(value * 100) + '%' : value) + '（8 月）');
  });
  if(effects.candidate || effects.coreCandidate){
    const count = Math.max(0, round(num(effects.candidate, 0) + num(effects.coreCandidate, 0), 0));
    for(let i = 0; i < count && x.candidates.length < 12; i++){
      const core = generateCore(s, x, { salt:'event-cand:' + (x.events.seq + 1) + ':' + i, role:'事件来投', quality:effects.coreCandidate ? 'special' : undefined });
      core.source = source || '事件来投';
      x.candidates.push(core);
      pushGain('候选弟子：' + core.name);
    }
  }
  if(effects.coreRole){
    const target = x.coreDisciples.filter(d => d.alive && d.status === '在宗').sort((a, b) => b.potential - a.potential)[0];
    if(target){ target.role = String(effects.coreRole); pushGain(target.name + ' → ' + target.role); }
  }
  if(effects.condition != null){
    const delta = round(effects.condition, 0);
    Object.keys(x.buildings).forEach(id => { x.buildings[id].condition = clamp(x.buildings[id].condition + delta, 0, 100); });
    if(delta >= 0) pushGain('建筑完好度 +' + delta); else pushCost('建筑完好度 ' + delta);
  }
  if(effects.damage && typeof effects.damage === 'object'){
    Object.keys(effects.damage).forEach(id => {
      if(x.buildings[id]){
        const loss = Math.abs(round(effects.damage[id], 10));
        x.buildings[id].condition = clamp(x.buildings[id].condition - loss, 0, 100);
        x.buildings[id].damagedAt = now;
        pushCost((buildingOf(id) ? buildingOf(id).name : id) + ' 受损 ' + loss);
      }
    });
  }
  if(effects.territory != null){
    const delta = round(effects.territory, 0);
    x.legacy.territory = Math.max(0, x.legacy.territory + delta);
    if(x.world && x.world.factions && x.world.factions.player) x.world.factions.player.territory = Math.max(1, num(x.world.factions.player.territory, 1) + delta);
    if(delta >= 0) pushGain('领地 +' + delta); else pushCost('领地 ' + delta);
  }
  if(effects.worlds){
    const count = Math.max(0, round(effects.worlds, 0));
    for(let i = 0; i < count; i++){
      const id = WORLD_IDS.find(wid => x.legacy.worlds.indexOf(wid) < 0);
      if(id){ x.legacy.worlds.push(id); pushGain('探明界域：' + worldName(id)); }
    }
  }
  if(effects.ascended){
    const count = Math.max(0, round(effects.ascended, 0));
    x.legacy.ascendedMarks += count;
    if(count) pushGain('飞升余荫 +' + count);
  }
  if(effects.councilPassed){
    const count = Math.max(0, round(effects.councilPassed, 0));
    x.legacy.councilPassed += count;
    if(count) pushGain('诸天议会推动 +' + count);
  }
  if(effects.crossWorld){ x.flags.crossWorld = now; pushGain('跨界坐标开启'); }
  if(effects.warOpportunity){ x.flags.war_opportunity = now; pushGain('出现战争契机'); }
  if(effects.allianceOffer){ x.flags.alliance_offer = (round(x.flags.alliance_offer, 0) || 0) + round(effects.allianceOffer, 0); pushGain('收到结盟意向'); }
  if(effects.pastSect){ x.legacy.pastSectEcho = Math.max(round(x.legacy.pastSectEcho, 0), round(effects.pastSect, 0)); pushGain('前世宗门线索 +' + effects.pastSect); }
  if(effects.relation != null){
    const delta = num(effects.relation, 0);
    let touched = 0;
    Object.keys(x.diplomacy.relations).forEach(id => {
      const row = x.diplomacy.relations[id];
      if(!row) return;
      row.relation = clamp(num(row.relation, 0) + delta, -100, 100);
      touched++;
    });
    if(!touched) x.flags.relationEcho = num(x.flags.relationEcho, 0) + delta;
    if(delta) (delta > 0 ? pushGain : pushCost)('外交关系 ' + (delta > 0 ? '+' : '') + delta);
  }
  if(effects.factionInfluence){
    const delta = round(effects.factionInfluence, 0);
    const target = x.factions.slice().sort((a, b) => b.influence - a.influence)[0];
    if(target) target.influence = clamp(target.influence + delta, 0, 100);
    pushGain((target ? target.name : '宗内派系') + ' 影响力 ' + (delta > 0 ? '+' : '') + delta);
  }
  if(effects.flag) x.flags[String(effects.flag)] = now;
  if(effects.clearFlag) delete x.flags[String(effects.clearFlag)];
  if(effects.unlock) arr(effects.unlock).forEach(id => { x.flags['unlock:' + id] = now; pushGain('解锁建筑：' + (buildingOf(id) ? buildingOf(id).name : id)); });
  if(effects.modifiers && Array.isArray(effects.modifiers)) effects.modifiers.forEach(m => addModifier(x, m.stat, m.value, m.months || 8, m.label || source || '事件'));
  return { gains, costs, changed:gains.length + costs.length > 0 };
}
function resolveEvent(s, uidOrId, optionId){
  s = stateNow(s);
  const x = ensure(s);
  if(!x || !x.created) return { ok:false, msg:'山门尚未建立' };
  const active = x.events.active.find(e => e.uid === uidOrId || e.eventId === uidOrId);
  if(!active) return { ok:false, msg:'这件事已经处理或过期' };
  const def = EVENT[active.eventId];
  if(!def) return { ok:false, msg:'事件记录已失效' };
  const option = def.options.find(o => o.id === optionId) || def.options[0];
  if(!option) return { ok:false, msg:'没有可执行的处置方式' };
  const now = nowMonth(s);
  const outcome = applyEffects(s, x, option.effects, def.title);
  const gains = outcome.gains.slice(), costs = outcome.costs.slice();
  arr(option.future).forEach((f, index) => {
    x.events.scheduled.push({
      uid:'f_' + (x.events.seq + 1) + '_' + index, eventId:def.id, optionId:option.id,
      at:now + Math.max(1, round(f.after, 1)), title:String(f.title || '后续余波'),
      text:String(f.text || ''), effects:f.effects || {}, flag:f.flag || ''
    });
    trimEnd(x.events.scheduled, 80);
  });
  if(option.flag) x.flags[String(option.flag)] = now;
  x.events.resolved[def.id] = now;
  x.events.active = x.events.active.filter(e => e.uid !== active.uid);
  x.events.history.push({ at:now, eventId:def.id, title:def.title, category:def.category, optionId:option.id, label:option.label, text:option.text, gains, costs, consequence:arr(option.future).map(f => f.title).join('、') });
  trimEnd(x.events.history, 90);
  pushHistory(s, x, { at:now, kind:'event', title:def.title + ' · ' + option.label, text:option.text, gains, costs });
  echo(s, 'v10_event_' + def.id + '_' + option.id, def.title, option.text, 5);
  return { ok:true, text:option.text, gains, costs, eventId:def.id, optionId:option.id, future:arr(option.future).map(f => ({ at:now + f.after, title:f.title })) };
}
function tickScheduled(s, x, month){
  let changed = 0;
  const due = x.events.scheduled.filter(row => num(row.at, 0) <= month);
  if(!due.length) return 0;
  x.events.scheduled = x.events.scheduled.filter(row => num(row.at, 0) > month);
  due.forEach(row => {
    const outcome = applyEffects(s, x, row.effects, row.title || '事件余波');
    if(row.flag) x.flags[String(row.flag)] = month;
    x.events.history.push({ at:month, eventId:row.eventId || '', title:row.title || '后续余波', category:'后果', optionId:'future', label:'长期后果', text:row.text || '', gains:outcome.gains, costs:outcome.costs, consequence:'' });
    pushHistory(s, x, { at:month, kind:'future', title:row.title || '后续余波', text:row.text || '', gains:outcome.gains, costs:outcome.costs });
    changed++;
  });
  trimEnd(x.events.history, 90);
  return changed;
}
function tickActiveEvents(s, x, month){
  const expired = x.events.active.filter(e => num(e.expiresAt, 0) <= month);
  if(!expired.length) return 0;
  expired.forEach(e => resolveEvent(s, e.uid, ''));
  return expired.length;
}

function ensureFactions(s, x){
  if(arr(x.factions).length) return x.factions;
  const route = routeOf(x.profile.route);
  const names = route.id === 'demon' ? ['主战派','守成派','血祭派'] : route.id === 'buddhist' ? ['戒律派','慈航派','清修派'] : route.id === 'merchant' ? ['行商派','守财派','外务派'] : ['传功派','外务派','执法派'];
  const ideologies = ['守成','进取','清流'];
  names.forEach((name, i) => {
    x.factions.push({ id:'sf_' + (i + 1), name, ideology:ideologies[i], influence:18 + i * 2, loyalty:56 - i * 3, ambition:38 + i * 8, corruption:i === 1 ? 4 : 1, members:Math.max(2, Math.round(populationOf(x) / 20)) });
  });
  return x.factions;
}
function setGovernance(s, systemId){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  const next = GOVERNANCE[systemId];
  if(!next) return { ok:false, msg:'没有这种治理模式' };
  if(x.politics.system === systemId) return { ok:false, msg:'宗门已经在实行' + next.name };
  const old = GOVERNANCE[x.politics.system] || GOVERNANCE.council;
  x.politics.system = systemId;
  const dStab = num(next.modifiers.stability, 0) - num(old.modifiers.stability, 0);
  const dLoy = num(next.modifiers.loyalty, 0) - num(old.modifiers.loyalty, 0);
  x.politics.stability = clamp(x.politics.stability + dStab, 0, 100);
  x.politics.corruption = clamp(x.politics.corruption + num(next.modifiers.corruption, 0) - num(old.modifiers.corruption, 0), 0, 100);
  x.groups.forEach(g => { g.loyalty = clamp(g.loyalty + dLoy, 0, 100); });
  x.coreDisciples.forEach(d => { if(d.alive) d.loyalty = clamp(d.loyalty + dLoy, 0, 100); });
  pushHistory(s, x, { kind:'governance', title:'改制 · ' + next.name, text:next.desc, gains:dLoy >= 0 ? ['弟子忠诚 +' + dLoy] : [], costs:dLoy < 0 ? ['弟子忠诚 ' + dLoy] : [] });
  return { ok:true, text:'宗门改为' + next.name + '。', system:systemId };
}
function patronizeFaction(s, factionId){
  s = stateNow(s);
  const x = ensure(s);
  const faction = x.factions.find(f => f.id === factionId);
  if(!faction) return { ok:false, msg:'没有这个派系' };
  const paid = deductSect(s, x, { stones:16, supplies:3 });
  if(!paid.ok) return paid;
  faction.influence = clamp(faction.influence + 9, 0, 100);
  faction.loyalty = clamp(faction.loyalty + 5, 0, 100);
  faction.corruption = clamp(faction.corruption + 2, 0, 100);
  x.factions.forEach(f => { if(f !== faction) f.influence = clamp(f.influence - 3, 0, 100); });
  x.politics.corruption = clamp(x.politics.corruption + 2, 0, 100);
  x.politics.stability = clamp(x.politics.stability + (faction.loyalty > 60 ? 2 : -2), 0, 100);
  pushHistory(s, x, { kind:'faction', title:'扶持' + faction.name, text:'宗主向' + faction.name + '倾斜资源，其影响力上升，其他派系心生不满。', gains:[faction.name + ' 影响力 +9'], costs:['灵石 -16','腐败 +2'] });
  return { ok:true, text:faction.name + '影响力上升。', faction:clone(faction) };
}
function formFaction(s, name, ideology){
  s = stateNow(s);
  const x = ensure(s);
  if(x.factions.length >= 8) return { ok:false, msg:'派系席位已满' };
  name = String(name || '').trim().slice(0, 12);
  if(name.length < 2) return { ok:false, msg:'派系名称至少两个字' };
  if(x.factions.some(f => f.name === name)) return { ok:false, msg:'已有同名派系' };
  const paid = deductSect(s, x, { stones:18, contribution:8 });
  if(!paid.ok) return paid;
  const row = { id:'sf_' + (x.factions.length + 1), name, ideology:String(ideology || '新政'), influence:14, loyalty:56, ambition:52, corruption:1, members:Math.max(2, Math.round(populationOf(x) / 30)) };
  x.factions.push(row);
  x.politics.stability = clamp(x.politics.stability - 2, 0, 100);
  pushHistory(s, x, { kind:'faction', title:'新派系 · ' + name, text:name + '在议事殿中正式成派，宗门政治多了一股新力量。', gains:[name + ' 成立'], costs:['稳定 -2'] });
  return { ok:true, text:name + '成立。', faction:clone(row) };
}
function purgeFaction(s, factionId){
  s = stateNow(s);
  const x = ensure(s);
  const index = x.factions.findIndex(f => f.id === factionId);
  if(index < 0) return { ok:false, msg:'没有这个派系' };
  const faction = x.factions[index];
  if(faction.influence > 55) return { ok:false, msg:faction.name + '根基太深，强行清洗会引发宗门大乱' };
  x.factions.splice(index, 1);
  x.politics.stability = clamp(x.politics.stability - 6, 0, 100);
  x.politics.rebellionRisk = clamp(x.politics.rebellionRisk + 12, 0, 100);
  x.politics.corruption = clamp(x.politics.corruption - 5, 0, 100);
  x.resources.legitimacy = clamp(x.resources.legitimacy - 3, 0, 100);
  pushHistory(s, x, { kind:'purge', title:'清洗' + faction.name, text:'宗主下令解散' + faction.name + '，其成员被拆散编入各峰。', costs:['稳定 -6','叛乱风险 +12','合法性 -3'] });
  return { ok:true, text:faction.name + '已被解散。' };
}
function mediateFactions(s){
  s = stateNow(s);
  const x = ensure(s);
  const now = nowMonth(s);
  if(x.politics.lastMediateAt && now - x.politics.lastMediateAt < 3) return { ok:false, msg:'距离上次调停不足三月' };
  const paid = deductSect(s, x, { stones:12, contribution:6 });
  if(!paid.ok) return paid;
  x.factions.forEach(f => { f.loyalty = clamp(f.loyalty + 5, 0, 100); f.influence = clamp(f.influence - 1, 0, 100); });
  x.politics.stability = clamp(x.politics.stability + 6, 0, 100);
  x.politics.corruption = clamp(x.politics.corruption - 2, 0, 100);
  x.politics.rebellionRisk = clamp(x.politics.rebellionRisk - 8, 0, 100);
  x.politics.lastMediateAt = now;
  pushHistory(s, x, { kind:'politics', title:'各派调停', text:'宗主在议事殿设茶，各派把最尖锐的话说开，暂时收起了刀。', gains:['稳定 +6','叛乱风险 -8'], costs:['灵石 -12','贡献 -6'] });
  return { ok:true, text:'各派暂时握手言和。' };
}
function auditSect(s){
  s = stateNow(s);
  const x = ensure(s);
  const now = nowMonth(s);
  if(x.politics.lastAuditAt && now - x.politics.lastAuditAt < 4) return { ok:false, msg:'距离上次清查不足四月' };
  x.politics.lastAuditAt = now;
  const recovered = Math.max(0, Math.round(x.politics.corruption * 2.2));
  const drop = 12 + Math.round(x.politics.corruption * 0.15);
  x.politics.corruption = clamp(x.politics.corruption - drop, 0, 100);
  s.stones = Math.round(num(s.stones, 0) + recovered);
  x.politics.stability = clamp(x.politics.stability - (x.politics.corruption > 35 ? 4 : 1), 0, 100);
  x.resources.legitimacy = clamp(x.resources.legitimacy + 2, 0, 100);
  pushHistory(s, x, { kind:'audit', title:'宗门清查', text:'执法堂与情报阁联合查账，追回灵石 ' + recovered + '，贪腐空间被压缩。', gains:['灵石 +' + recovered,'腐败 -' + drop], costs:x.politics.corruption > 35 ? ['稳定 -4'] : ['稳定 -1'] });
  return { ok:true, text:'清查完成，追回灵石 ' + recovered + '，腐败下降 ' + drop + '。', recovered, drop };
}
function appointElder(s, coreId, office){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.realm < 4) return { ok:false, msg:'需至少第 5 重境界方可出任长老' };
  if(x.elders.some(e => e.coreId === core.id)) return { ok:false, msg:core.name + '已经在长老会任职' };
  const maxElders = Math.max(2, x.politics.councilSeats + Math.floor(x.rank / 3));
  if(x.elders.length >= maxElders) return { ok:false, msg:'长老席位已满（' + maxElders + ' 席）' };
  const chosen = D.OFFICES.indexOf(office) >= 0 ? office : D.OFFICES[x.elders.length % D.OFFICES.length];
  const elder = { id:'e_' + (x.elders.length + 1), coreId:core.id, personId:core.personId, name:core.name, office:chosen, loyalty:core.loyalty, ambition:core.ambition, power:Math.max(10, corePower(core)), factionId:core.factionId || '' };
  x.elders.push(elder);
  core.office = chosen; core.role = '长老';
  core.loyalty = clamp(core.loyalty + 3, 0, 100);
  x.politics.stability = clamp(x.politics.stability + 2, 0, 100);
  pushHistory(s, x, { kind:'elder', title:'长老任命 · ' + core.name, text:core.name + '出任' + chosen + '，进入宗门长老会。', gains:[core.name + ' → ' + chosen] });
  return { ok:true, text:core.name + '出任' + chosen + '。', elder:clone(elder) };
}
function removeElder(s, elderId){
  s = stateNow(s);
  const x = ensure(s);
  const index = x.elders.findIndex(e => e.id === elderId || e.coreId === elderId);
  if(index < 0) return { ok:false, msg:'没有这位长老' };
  const elder = x.elders.splice(index, 1)[0];
  const core = x.coreDisciples.find(d => d.id === elder.coreId);
  if(core){ core.office = ''; core.role = '真传弟子'; }
  x.politics.stability = clamp(x.politics.stability - 3, 0, 100);
  pushHistory(s, x, { kind:'elder', title:'长老去职 · ' + elder.name, text:elder.name + '卸任' + elder.office + '，长老会出现一席空缺。', costs:['稳定 -3'] });
  return { ok:true, text:elder.name + '已卸任。' };
}
function setSuccessionLaw(s, law){
  s = stateNow(s);
  const x = ensure(s);
  const laws = ['merit','lineage','elder','strength','appointment'];
  if(laws.indexOf(law) < 0) return { ok:false, msg:'没有这种继承法度' };
  x.politics.successionLaw = law;
  x.politics.stability = clamp(x.politics.stability + 2, 0, 100);
  const names = { merit:'贤能功勋制', lineage:'血裔继承制', elder:'长老推举制', strength:'强者继位制', appointment:'宗主指定制' };
  pushHistory(s, x, { kind:'succession', title:'继承法度', text:'宗门确立' + names[law] + '，继承争议从此有章可循。', gains:['继承制度：' + names[law]] });
  return { ok:true, text:'继承法度改为' + names[law] + '。', law };
}
function designateHeir(s, coreId){
  s = stateNow(s);
  const x = ensure(s);
  const core = x.coreDisciples.find(d => d && d.id === coreId && d.alive);
  if(!core) return { ok:false, msg:'没有这位核心弟子' };
  if(core.status !== '在宗') return { ok:false, msg:core.name + '眼下不在山门' };
  x.politics.heirId = core.id;
  x.coreDisciples.forEach(d => { if(d.alive && d.role === '少宗主' && d.id !== core.id) d.role = '真传弟子'; });
  core.role = '少宗主';
  core.loyalty = clamp(core.loyalty + 3, 0, 100);
  x.politics.stability = clamp(x.politics.stability + 2, 0, 100);
  pushHistory(s, x, { kind:'succession', title:'册立继承人', text:core.name + '被册立为少宗主，宗门继承线终于明确。', gains:['继承人：' + core.name] });
  return { ok:true, text:core.name + '被册立为少宗主。', heir:clone(core) };
}
function abdicate(s, mode, heirId){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(x.politics.retired) return { ok:false, msg:'你已经退居幕后' };
  let heir = x.coreDisciples.find(d => d && d.id === (heirId || x.politics.heirId) && d.alive && d.status === '在宗');
  if(!heir) heir = x.coreDisciples.filter(d => d.alive && d.status === '在宗').sort((a, b) => (b.contribution + b.realm * 15 + b.loyalty) - (a.contribution + a.realm * 15 + a.loyalty))[0];
  if(!heir) return { ok:false, msg:'没有可接任宗主的核心弟子' };
  const chosenMode = ['retire','elder','hidden'].indexOf(mode) >= 0 ? mode : 'retire';
  x.politics.retired = true;
  x.politics.retiredAt = nowMonth(s);
  x.politics.playerRole = chosenMode === 'hidden' ? '幕后老祖' : chosenMode === 'elder' ? '太上长老' : '退隐太上';
  x.politics.heirId = heir.id;
  x.coreDisciples.forEach(d => { if(d.alive && d.role === '宗主') d.role = '太上长老'; });
  heir.role = '宗主'; heir.loyalty = clamp(heir.loyalty + 4, 0, 100);
  x.retiredLord = { name:String(s.name || '宗主'), mode:chosenMode, at:nowMonth(s), heirId:heir.id };
  x.politics.stability = clamp(x.politics.stability + (x.politics.heirId === heir.id ? 5 : 1), 0, 100);
  x.resources.legitimacy = clamp(x.resources.legitimacy + 2, 0, 100);
  pushHistory(s, x, { kind:'abdicate', title:'宗主退位', text:'你退居' + x.politics.playerRole + '，' + heir.name + '接掌宗主之位。山门仍会按月自行运转。', gains:['继承人：' + heir.name], costs:[] });
  try {
    if(window.V10Factions && typeof window.V10Factions.onSectAbdicate === 'function'){
      window.V10Factions.onSectAbdicate(s, { heir:clone(heir), mode:chosenMode, at:nowMonth(s) });
    }
  } catch(_){}
  return { ok:true, text:'你已退居' + x.politics.playerRole + '，' + heir.name + '继任宗主。', heir:clone(heir), mode:chosenMode };
}
function takeBackPower(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.politics.retired) return { ok:false, msg:'你仍在亲自主政' };
  x.politics.retired = false;
  x.politics.playerRole = '宗主';
  const current = x.coreDisciples.find(d => d.alive && d.role === '宗主');
  if(current) current.role = '太上长老';
  x.politics.stability = clamp(x.politics.stability - 4, 0, 100);
  pushHistory(s, x, { kind:'abdicate', title:'重掌宗权', text:'你从幕后重新走到台前，长老会与继任者都措手不及。', costs:['稳定 -4'] });
  return { ok:true, text:'你重新执掌宗门。' };
}
function handleRebellion(s, choice){
  s = stateNow(s);
  const x = ensure(s);
  if(x.politics.rebellionRisk < 60) return { ok:false, msg:'眼下人心尚稳，没有需要处置的叛乱' };
  choice = ['suppress','negotiate','reform'].indexOf(choice) >= 0 ? choice : 'negotiate';
  const now = nowMonth(s);
  if(choice === 'suppress'){
    x.politics.rebellionRisk = clamp(x.politics.rebellionRisk - 28, 0, 100);
    x.politics.stability = clamp(x.politics.stability - 4, 0, 100);
    x.groups.forEach(g => { g.loyalty = clamp(g.loyalty - 7, 0, 100); });
    x.coreDisciples.forEach(d => { if(d.alive) d.loyalty = clamp(d.loyalty - 6, 0, 100); });
    x.resources.legitimacy = clamp(x.resources.legitimacy - 2, 0, 100);
    pushHistory(s, x, { kind:'rebellion', title:'铁血平乱', text:'护山弟子封锁山门，带头者被拿下，血留在石阶上，怨也留在人心里。', gains:['叛乱风险 -28'], costs:['忠诚 -7','稳定 -4'] });
  } else if(choice === 'reform'){
    x.politics.rebellionRisk = clamp(x.politics.rebellionRisk - 24, 0, 100);
    x.politics.corruption = clamp(x.politics.corruption - 8, 0, 100);
    x.politics.stability = clamp(x.politics.stability + 2, 0, 100);
    addModifier(x, 'growth', 0.04, 8, '新政安抚');
    pushHistory(s, x, { kind:'rebellion', title:'以改革平乱', text:'你当众承诺改账、减役、开议事席，叛乱者放下兵器，宗门获得一次改革机会。', gains:['腐败 -8','叛乱风险 -24'], costs:['短期产出承压'] });
  } else {
    x.politics.rebellionRisk = clamp(x.politics.rebellionRisk - 20, 0, 100);
    x.politics.stability = clamp(x.politics.stability + 5, 0, 100);
    x.resources.influence = Math.max(0, x.resources.influence - 3);
    x.resources.legitimacy = clamp(x.resources.legitimacy + 4, 0, 100);
    pushHistory(s, x, { kind:'rebellion', title:'议事平乱', text:'你让各派推代表进殿谈判，吵闹了一夜，刀却收回鞘中。', gains:['稳定 +5','叛乱风险 -20'], costs:['影响力 -3'] });
  }
  x.politics.lastRebellionAt = now;
  return { ok:true, text:'叛乱处置已落定。', choice, risk:x.politics.rebellionRisk };
}
function politicsTick(s, x, month){
  const gov = GOVERNANCE[x.politics.system] || GOVERNANCE.council;
  const avgLoyalty = x.groups.length ? Math.round(x.groups.reduce((a, g) => a + g.loyalty * g.count, 0) / Math.max(1, populationOf(x))) : 50;
  const factionPressure = x.factions.reduce((a, f) => a + Math.max(0, f.influence - 35) * 0.15 + (f.loyalty < 40 ? 2 : 0), 0);
  const lowLoyalty = Math.max(0, 52 - avgLoyalty) * 0.45;
  let risk = 6 + x.politics.corruption * 0.55 - x.politics.stability * 0.18 + lowLoyalty + factionPressure;
  if(!x.politics.heirId && x.rank >= 4) risk += 5;
  if(x.recovery) risk += 5;
  risk += num(gov.modifiers.rebellion, 0) * 0.35;
  x.politics.rebellionRisk = clamp(Math.round(risk), 0, 100);
  x.politics.stability = clamp(Math.round(x.politics.stability + num(gov.modifiers.stability, 0) * 0.12 + (avgLoyalty > 65 ? 0.5 : avgLoyalty < 35 ? -0.8 : 0) - (x.politics.corruption > 50 ? 0.8 : 0)), 0, 100);
  x.politics.corruption = clamp(Math.round(x.politics.corruption + Math.max(-1, num(gov.modifiers.corruption, 0) * 0.12) - (x.buildings.law ? 0.25 * x.buildings.law.level : 0) + (x.factions.some(f => f.influence > 55) ? 0.25 : 0)), 0, 100);
  if(month % 6 === 0 && x.factions.length){
    x.factions.forEach(f => { f.influence = clamp(f.influence + (unit(seedOf(s), 'finf:' + f.id + ':' + month) < 0.5 ? -1 : 1), 0, 100); });
  }
  if(x.politics.rebellionRisk >= 95 && month - x.politics.lastRebellionAt >= 12 && !x.events.active.some(e => e.eventId === 'evt_rebellion_open')){
    triggerEvent(s, 'evt_rebellion_open', { source:'宗门政治' });
  }
  if(x.politics.corruption >= 70 && month - num(x.flags.corruptionEventAt, 0) >= 18 && !x.events.active.some(e => e.eventId === 'evt_corruption_ring')){
    x.flags.corruptionEventAt = month;
    triggerEvent(s, 'evt_corruption_ring', { source:'宗门政治' });
  }
}

function baseRelationFor(x, f){
  const alignment = ALIGNMENT[x.profile.alignment] || ALIGNMENT.neutral;
  const orthodox = ['sect','empire','clan','holy_land','loose_alliance'].indexOf(f.type) >= 0;
  const demon = f.type === 'demon_cult';
  let value = 0;
  if(orthodox) value += num(alignment.relation && alignment.relation.orthodox, 0);
  if(demon) value += num(alignment.relation && alignment.relation.demon, 0);
  if(f.type === 'chamber') value += 6;
  if(f.type === 'holy_land') value += 3;
  if(f.type === 'yao') value -= 2;
  if(x.profile.route === 'demon' && demon) value += 12;
  if(x.profile.route === 'buddhist' && demon) value -= 8;
  if(x.profile.route === 'merchant' && f.type === 'chamber') value += 12;
  return clamp(value, -50, 50);
}
function relationOf(s, targetId, create){
  s = stateNow(s);
  const x = ensure(s);
  const w = ensureWorld(x, s);
  const f = w.factions[targetId];
  if(!f) return null;
  let row = x.diplomacy.relations[targetId];
  if(!row && create !== false){
    row = x.diplomacy.relations[targetId] = {
      id:targetId, relation:baseRelationFor(x, f), status:'neutral', ally:false, truceUntil:0, tribute:0,
      marriage:false, protection:false, grudge:0, lastEnvoyAt:0, lastGiftAt:0, lastExchangeAt:0, intelKnown:false,
      since:nowMonth(s), lastActionAt:0
    };
  }
  if(!row) return null;
  row.relation = clamp(round(row.relation, 0), -100, 100);
  row.status = String(row.status || 'neutral');
  row.ally = !!row.ally;
  row.truceUntil = Math.max(0, round(row.truceUntil, 0));
  row.tribute = Math.max(0, round(row.tribute, 0));
  row.marriage = !!row.marriage;
  row.protection = !!row.protection;
  row.grudge = Math.max(0, round(row.grudge, 0));
  row.lastEnvoyAt = Math.max(0, round(row.lastEnvoyAt, 0));
  row.lastGiftAt = Math.max(0, round(row.lastGiftAt, 0));
  row.lastExchangeAt = Math.max(0, round(row.lastExchangeAt, 0));
  row.intelKnown = !!row.intelKnown;
  row.since = Math.max(1, round(row.since, nowMonth(s)));
  row.lastActionAt = Math.max(0, round(row.lastActionAt, 0));
  return row;
}
function playerDiplomacyPower(s){
  const stats = computeStats(s);
  if(!stats) return 0;
  return Math.round(stats.power + stats.defense * 0.45 + s.v10Sect.resources.influence * 2 + s.v10Sect.legacy.territory * 22);
}
function worldFactionPower(f){ return Math.round(num(f.power, 0) + num(f.territory, 0) * 24 + num(f.stability, 0) * 2 + num(f.buildingLevel, 0) * 12); }
function diplomacyHistory(s, x, targetId, action, text, delta){
  x.diplomacy.seq += 1;
  x.diplomacy.history.push({ id:'dh_' + x.diplomacy.seq, at:nowMonth(s), targetId:String(targetId || ''), action:String(action || ''), text:String(text || ''), relation:delta == null ? null : round(delta, 0) });
  trimEnd(x.diplomacy.history, 100);
}
function updateV8Politics(s, x, target, relationDelta){
  try {
    if(!window.V8Politics || typeof V8Politics.ensure !== 'function') return;
    const p = V8Politics.ensure(s);
    const wid = (target && target.worldId) || 'qingming';
    const world = p.worlds && (p.worlds[wid] || p.worlds.qingming);
    if(!world || !arr(world.factions).length) return;
    const row = arr(world.factions).find(f => f && (f.name === target.name || f.id === target.id)) || world.factions[0];
    row.relation = clamp(round(row.relation, 0) + Math.round(relationDelta), -100, 100);
    row.reputation = clamp(round(row.reputation, 0) + (relationDelta > 0 ? 1 : relationDelta < 0 ? -1 : 0), -100, 100);
    if(target.name) row.monthlyAction = '与' + x.profile.name + '往来';
  } catch(_){}
}
function removeWorldAlly(w, a, b){
  const fa = w.factions[a], fb = w.factions[b];
  if(fa) fa.allies = arr(fa.allies).filter(id => id !== b);
  if(fb) fb.allies = arr(fb.allies).filter(id => id !== a);
}
function addWorldAlly(w, a, b){
  const fa = w.factions[a], fb = w.factions[b];
  if(fa && arr(fa.allies).indexOf(b) < 0) fa.allies.push(b);
  if(fb && arr(fb.allies).indexOf(a) < 0) fb.allies.push(a);
}
function diplomacy(s, targetId, action, payload){
  s = stateNow(s);
  payload = payload || {};
  const x = ensure(s);
  if(!x || !x.created) return { ok:false, msg:'山门尚未建立' };
  const w = ensureWorld(x, s);
  const f = w.factions[targetId];
  if(!f || !f.alive) return { ok:false, msg:'这个势力已经不存在' };
  if(targetId === 'player') return { ok:false, msg:'不能与自己外交' };
  const row = relationOf(s, targetId, true);
  const now = nowMonth(s);
  const act = String(action || 'envoy').toLowerCase();
  const playerPower = playerDiplomacyPower(s);
  const targetPower = worldFactionPower(f);
  const before = row.relation;
  const changeRelation = value => { row.relation = clamp(row.relation + value, -100, 100); row.lastActionAt = now; return row.relation - before; };
  const finish = (text, gains, costs, extra) => {
    const delta = row.relation - before;
    if(delta) updateV8Politics(s, x, f, delta);
    diplomacyHistory(s, x, targetId, act, text, delta);
    pushHistory(s, x, { kind:'diplomacy', title:'外交 · ' + f.name, text, gains:gains || [], costs:costs || [] });
    try {
      if(window.V10Factions && typeof window.V10Factions.bridgeLegacyDiplomacy === 'function'){
        window.V10Factions.bridgeLegacyDiplomacy(s, targetId, act, payload, {
          relation:row.relation, ally:!!row.ally, status:row.status, truceUntil:row.truceUntil,
          protection:!!row.protection, marriage:!!row.marriage, intelKnown:!!row.intelKnown
        });
      }
    } catch(_){}
    return Object.assign({ ok:true, text, relation:row.relation, status:row.status, gains:gains || [], costs:costs || [] }, extra || {});
  };
  if(act === 'envoy' || act === 'improve' || act === 'gift' || act === 'offer'){
    const gift = act === 'gift' || act === 'offer';
    const last = gift ? row.lastGiftAt : row.lastEnvoyAt;
    if(last >= now) return { ok:false, msg:gift ? '本月已经送过礼' : '本月已经派过使节' };
    const cost = gift ? { stones:22, supplies:2 } : { stones:10, supplies:3 };
    const paid = deductSect(s, x, cost);
    if(!paid.ok) return paid;
    if(gift) row.lastGiftAt = now; else row.lastEnvoyAt = now;
    const bonus = Math.round((x.buildings.diplomacy_hall ? x.buildings.diplomacy_hall.level * 2 : 0) + (x.profile.alignment === 'righteous' ? 2 : 0) + (x.resources.influence > 40 ? 2 : 0));
    const delta = changeRelation((gift ? 12 : 8) + bonus + Math.floor(unit(seedOf(s), 'envoy:' + targetId + ':' + now) * 5));
    if(row.relation >= 70) row.status = row.ally ? 'ally' : 'close';
    else if(row.relation >= 45) row.status = row.ally ? 'ally' : 'friendly';
    else if(row.status !== 'vassal' && row.status !== 'married' && row.status !== 'protected') row.status = row.relation < -25 ? 'hostile' : 'neutral';
    return finish(gift ? '礼单送入' + f.name + '，双方关系回暖。' : '使节在' + f.name + '展开交涉，双方愿意继续谈。', ['关系 +' + delta], ['灵石 -' + cost.stones, '物资 -' + cost.supplies]);
  }
  if(act === 'alliance'){
    if(row.ally || row.status === 'ally') return { ok:false, msg:'双方已经是盟友' };
    if(row.relation < 50) return { ok:false, msg:'关系不足 50，尚不足以缔结同盟' };
    const paid = deductSect(s, x, { stones:18, contribution:8 });
    if(!paid.ok) return paid;
    row.ally = true; row.status = 'ally';
    addWorldAlly(w, 'player', targetId);
    changeRelation(8);
    x.resources.influence += 3;
    return finish(f.name + '与宗门签下同盟契，约定危难相援。', ['同盟：' + f.name, '影响力 +3'], ['灵石 -18', '贡献 -8']);
  }
  if(act === 'vassalize' || act === 'vassal'){
    if(f.overlordId === 'player' || row.status === 'vassal') return { ok:false, msg:f.name + '已经是宗门附庸' };
    if(f.overlordId && f.overlordId !== 'player') return { ok:false, msg:f.name + '已依附其他势力' };
    if(playerPower < targetPower * 0.92) return { ok:false, msg:'实力不足以压服对方（我方 ' + playerPower + ' / 对方 ' + targetPower + '）', msg2:'' };
    if(row.relation < -35) return { ok:false, msg:'双方积怨太深，对方拒绝纳附' };
    const paid = deductSect(s, x, { stones:30, supplies:8 });
    if(!paid.ok) return paid;
    f.overlordId = 'player'; row.status = 'vassal'; row.ally = false;
    row.tribute = Math.max(4, Math.round(f.power / 70));
    if(w.factions.player && arr(w.factions.player.vassalIds).indexOf(targetId) < 0) w.factions.player.vassalIds.push(targetId);
    changeRelation(12);
    x.resources.influence += 5; x.resources.prestige += 3;
    return finish(f.name + '向宗门递上附庸书，每月纳贡 ' + row.tribute + ' 灵石。', ['附庸：' + f.name, '月贡 +' + row.tribute], ['灵石 -30', '物资 -8']);
  }
  if(act === 'protect' || act === 'protection'){
    if(row.protection) return { ok:false, msg:'宗门已经在保护' + f.name };
    if(playerPower < targetPower * 0.72) return { ok:false, msg:'实力不足以提供保护' };
    const paid = deductSect(s, x, { stones:14, supplies:4 });
    if(!paid.ok) return paid;
    row.protection = true; row.status = row.ally ? 'ally' : 'protected';
    changeRelation(10);
    x.resources.influence += 2;
    return finish(f.name + '接受宗门庇护，成为外围保护势力。', ['保护关系建立', '影响力 +2'], ['灵石 -14', '物资 -4']);
  }
  if(act === 'threaten' || act === 'threat'){
    if(playerPower < targetPower * 0.65) return { ok:false, msg:'对方并不惧宗门威势，威胁可能适得其反' };
    const delta = changeRelation(-14 - Math.floor(unit(seedOf(s), 'threat:' + targetId + ':' + now) * 8));
    const gain = Math.max(6, Math.round(f.wealth * 0.07));
    s.stones = Math.round(num(s.stones, 0) + gain);
    if(row.ally){ row.ally = false; removeWorldAlly(w, 'player', targetId); }
    row.grudge += 1;
    if(playerPower > targetPower * 1.75 && row.relation > -70) row.status = 'cowed';
    return finish('宗门陈兵边界，' + f.name + '被迫献上 ' + gain + ' 灵石换取退兵。', ['灵石 +' + gain], ['关系 ' + delta, '结怨 +1']);
  }
  if(act === 'marriage'){
    if(row.marriage) return { ok:false, msg:'双方已经联姻' };
    if(row.relation < 25) return { ok:false, msg:'关系不足 25，对方不愿谈联姻' };
    const paid = deductSect(s, x, { stones:35, supplies:6 });
    if(!paid.ok) return paid;
    row.marriage = true; row.status = 'married';
    changeRelation(18);
    if(row.relation >= 65){ row.ally = true; addWorldAlly(w, 'player', targetId); }
    return finish('两家交换婚书与信物，' + f.name + '与宗门结成姻亲。', ['联姻：' + f.name, '关系 +18'], ['灵石 -35', '物资 -6']);
  }
  if(act === 'tribute' || act === 'tributary'){
    const direction = payload.direction || (playerPower > targetPower ? 'demand' : 'pay');
    if(direction === 'demand'){
      if(playerPower < targetPower * 1.05) return { ok:false, msg:'实力不足以向对方索贡' };
      const gain = Math.max(8, Math.round(8 + f.wealth / 40 + f.territory * 2));
      s.stones = Math.round(num(s.stones, 0) + gain);
      changeRelation(-7);
      return finish(f.name + '被迫补缴贡品 ' + gain + ' 灵石，双方关系随之转冷。', ['灵石 +' + gain], ['关系 -7']);
    }
    const amount = Math.max(5, round(payload.amount, 15));
    if(num(s.stones, 0) < amount) return { ok:false, msg:'灵石不足（需 ' + amount + '）' };
    s.stones = Math.round(num(s.stones, 0) - amount);
    changeRelation(10);
    return finish('宗门向' + f.name + '送去 ' + amount + ' 灵石岁礼，换来一段安稳。', ['关系 +10'], ['灵石 -' + amount]);
  }
  if(act === 'truce'){
    if(row.truceUntil > now) return { ok:false, msg:'停战约定仍在生效' };
    row.status = 'truce'; row.truceUntil = now + 24; row.ally = false; removeWorldAlly(w, 'player', targetId);
    changeRelation(Math.max(4, -row.relation * 0.25));
    try {
      if(window.V10War && V10War.listWars){
        const active = arr(V10War.listWars(s)).find(war => war && war.targetId === targetId && war.stage !== 'ended');
        if(active) V10War.makePeace(s, active.id, 'truce');
      }
    } catch(_){}
    return finish('双方约定停战二十四个月，边界暂熄烽火。', ['停战至第 ' + row.truceUntil + ' 月'], []);
  }
  if(act === 'exchange' || act === 'trade'){
    if(row.lastExchangeAt >= now) return { ok:false, msg:'本月已经完成过资源交换' };
    const resource = ['supplies','herbs','ore','pills'].indexOf(payload.resource) >= 0 ? payload.resource : 'supplies';
    const qty = clamp(round(payload.qty, 1), 1, 500);
    const price = { supplies:2, herbs:5, ore:4, pills:10 }[resource] * qty;
    const direction = payload.direction === 'buy' ? 'buy' : 'sell';
    if(direction === 'sell'){
      if(num(x.resources[resource], 0) < qty) return { ok:false, msg:'宗门' + ({ supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药' }[resource]) + '不足（需 ' + qty + '）' };
      x.resources[resource] -= qty;
      const income = Math.round(price * (1 + Math.max(0, row.relation) / 200));
      s.stones = Math.round(num(s.stones, 0) + income);
      changeRelation(4);
      try { if(window.V8Trade && V8Trade.adjust) V8Trade.adjust(s, f.worldId, ({ supplies:'青冥剑髓', herbs:'古林道果', ore:'星髓神铁', pills:'菩提圣露' })[resource], -qty, 1, 'V10宗门外交'); } catch(_){}
      row.lastExchangeAt = now;
      return finish('宗门向' + f.name + '售出' + qty + '份' + ({ supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药' }[resource]) + '，换回 ' + income + ' 灵石。', ['灵石 +' + income], [({ supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药' }[resource]) + ' -' + qty]);
    }
    if(num(s.stones, 0) < price) return { ok:false, msg:'灵石不足（需 ' + price + '）' };
    s.stones = Math.round(num(s.stones, 0) - price);
    x.resources[resource] += qty;
    changeRelation(4);
    row.lastExchangeAt = now;
    return finish('宗门从' + f.name + '购入 ' + qty + '份' + ({ supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药' }[resource]) + '。', [({ supplies:'物资', herbs:'灵草', ore:'矿石', pills:'丹药' }[resource]) + ' +' + qty], ['灵石 -' + price]);
  }
  if(act === 'spy'){
    if(row.intelKnown) return { ok:false, msg:'已经掌握' + f.name + '的底细' };
    const paid = deductSect(s, x, { stones:10, supplies:3 });
    if(!paid.ok) return paid;
    row.intelKnown = true; row.grudge += 1;
    changeRelation(-3);
    const weakness = f.stability < 40 ? '内部不稳' : f.wealth < 150 ? '财政吃紧' : f.buildingLevel < 3 ? '工事薄弱' : '主力疲敝';
    return finish('情报阁摸清' + f.name + '的虚实：' + weakness + '。', ['掌握弱点：' + weakness], ['灵石 -10', '物资 -3']);
  }
  if(act === 'break'){
    if(!row.ally && !row.protection && row.status !== 'vassal' && row.status !== 'married') return { ok:false, msg:'双方眼下没有需要解除的盟约' };
    row.ally = false; row.protection = false; row.marriage = false;
    if(row.status === 'vassal' && f.overlordId === 'player'){
      f.overlordId = '';
      if(w.factions.player) w.factions.player.vassalIds = arr(w.factions.player.vassalIds).filter(id => id !== targetId);
    }
    row.status = 'neutral';
    removeWorldAlly(w, 'player', targetId);
    const delta = changeRelation(-26);
    x.politics.stability = clamp(x.politics.stability - 2, 0, 100);
    return finish('宗门单方面解除与' + f.name + '的盟约，双方关系骤冷。', [], ['关系 ' + delta, '稳定 -2']);
  }
  if(act === 'declarewar' || act === 'war'){
    if(row.truceUntil > now) return { ok:false, msg:'停战期至第 ' + row.truceUntil + ' 月，不能立刻宣战' };
    if(window.V10War && typeof V10War.startWar === 'function'){
      const res = V10War.startWar(s, { targetId, goal:payload.goal || 'territory', side:payload.side || 'attacker', worldId:f.worldId, troops:payload.troops, supplies:payload.supplies });
      if(res && res.ok){
        row.status = 'war'; row.ally = false; row.protection = false; removeWorldAlly(w, 'player', targetId);
        if(arr(f.enemies).indexOf('player') < 0) f.enemies.push('player');
        changeRelation(-30);
        return finish('宗门向' + f.name + '宣战，战鼓已响。', ['战争：' + f.name], ['关系 -30'], { war:res.war || res });
      }
      return { ok:false, msg:(res && res.msg) || '战争未能发动' };
    }
    row.status = 'war'; row.ally = false; row.protection = false; removeWorldAlly(w, 'player', targetId);
    if(arr(f.enemies).indexOf('player') < 0) f.enemies.push('player');
    changeRelation(-30);
    return finish('宗门向' + f.name + '宣战。', ['战争：' + f.name], ['关系 -30']);
  }
  return { ok:false, msg:'没有这种外交行动' };
}
function diplomacyTick(s, x, month){
  const w = ensureWorld(x, s);
  let changed = 0;
  Object.keys(x.diplomacy.relations).forEach(id => {
    const row = relationOf(s, id, false);
    const f = w.factions[id];
    if(!row) return;
    if(!f || !f.alive){
      if(row.status !== 'fallen'){ row.status = 'fallen'; row.ally = false; changed++; }
      return;
    }
    if(row.truceUntil && row.truceUntil <= month && row.status === 'truce'){
      row.status = row.relation >= 45 ? 'friendly' : row.relation < -25 ? 'hostile' : 'neutral';
      row.truceUntil = 0; changed++;
    }
    if(row.status === 'vassal' && f.overlordId === 'player'){
      const tribute = Math.max(1, row.tribute);
      s.stones = Math.round(num(s.stones, 0) + tribute);
      f.wealth = Math.max(0, f.wealth - Math.min(f.wealth, Math.round(tribute * 1.5)));
      x.resources.influence += 0;
      if(unit(seedOf(s), 'vassal-rebel:' + id + ':' + month) < Math.max(0, 0.005 + (x.politics.stability < 35 ? 0.02 : 0) + (f.ambition > 70 ? 0.008 : 0))){
        f.overlordId = ''; row.status = 'hostile'; row.relation = clamp(row.relation - 30, -100, 100); row.ally = false;
        if(w.factions.player) w.factions.player.vassalIds = arr(w.factions.player.vassalIds).filter(xid => xid !== id);
        worldHistory(w, { at:month, kind:'revolt', title:f.name + '反叛', text:f.name + '拒绝继续纳贡，宣布脱离' + x.profile.name + '。', ids:[id,'player'] });
        changed++;
      }
    }
    if(row.relation < 0 && unit(seedOf(s), 'rel-drift:' + id + ':' + month) < 0.35){
      row.relation = clamp(row.relation + 1, -100, 100); changed++;
    } else if(row.relation > 0 && unit(seedOf(s), 'rel-drift2:' + id + ':' + month) < 0.15){
      row.relation = clamp(row.relation - 1, -100, 100); changed++;
    }
    if(row.ally && f.overlordId && f.overlordId !== 'player' && f.overlordId !== ''){ row.ally = false; removeWorldAlly(w, 'player', id); changed++; }
  });
  x.diplomacy.lastTick = Math.max(x.diplomacy.lastTick, month);
  return changed;
}
function diplomacyGraph(s){
  s = stateNow(s);
  const x = ensure(s);
  const w = ensureWorld(x, s);
  const nodes = [];
  if(x.created && w.factions.player) nodes.push({ id:'player', name:x.profile.name, type:'player', worldId:w.factions.player.worldId, power:computeStats(s).power, alive:true, player:true });
  Object.keys(w.factions).forEach(id => {
    const f = w.factions[id];
    if(f && f.alive && id !== 'player') nodes.push({ id, name:f.name, type:f.type, typeName:f.typeName, worldId:f.worldId, power:f.power, alive:true });
  });
  const edges = [];
  const seen = {};
  const pushEdge = (a, b, value, kind) => {
    if(!a || !b || a === b) return;
    const key = a < b ? a + '|' + b : b + '|' + a;
    if(seen[key]) return;
    seen[key] = true;
    edges.push({ from:a, to:b, value:clamp(round(value, 0), -100, 100), kind:kind || 'relation' });
  };
  Object.keys(x.diplomacy.relations).forEach(id => {
    const row = x.diplomacy.relations[id], f = w.factions[id];
    if(!row || !f || !f.alive) return;
    pushEdge('player', id, row.relation, row.ally ? 'ally' : row.status === 'vassal' ? 'vassal' : row.status === 'war' ? 'war' : 'relation');
  });
  Object.keys(w.factions).forEach(id => {
    const f = w.factions[id];
    if(!f || !f.alive) return;
    Object.keys(f.relations).forEach(other => {
      if(!w.factions[other] || !w.factions[other].alive) return;
      if(arr(f.allies).indexOf(other) >= 0) pushEdge(id, other, 70, 'ally');
      else if(arr(f.enemies).indexOf(other) >= 0) pushEdge(id, other, -70, 'war');
      else if(f.relations[other] >= 35 || f.relations[other] <= -35) pushEdge(id, other, f.relations[other], 'relation');
    });
  });
  return { nodes, edges:edges.slice(0, 220) };
}
function diplomacyGraphSvg(s){
  const graph = diplomacyGraph(s);
  const x = ensure(s);
  const focus = graph.nodes.filter(n => n.player).concat(
    graph.nodes.filter(n => !n.player).sort((a, b) => {
      const ra = x.diplomacy.relations[a.id], rb = x.diplomacy.relations[b.id];
      return (rb ? Math.abs(rb.relation) + (rb.ally ? 40 : 0) : 0) - (ra ? Math.abs(ra.relation) + (ra.ally ? 40 : 0) : 0) || b.power - a.power;
    }).slice(0, 17)
  );
  const ids = new Set(focus.map(n => n.id));
  const W = 640, H = 360, cx = 320, cy = 180, R = 136;
  const pos = {};
  focus.forEach((n, i) => {
    if(n.player){ pos[n.id] = { x:cx, y:cy }; return; }
    const angle = (Math.PI * 2 * (i - 1)) / Math.max(1, focus.length - 1) - Math.PI / 2;
    pos[n.id] = { x:cx + Math.cos(angle) * R, y:cy + Math.sin(angle) * R };
  });
  const edgeHtml = graph.edges.filter(e => ids.has(e.from) && ids.has(e.to)).map(e => {
    const a = pos[e.from], b = pos[e.to];
    if(!a || !b) return '';
    const color = e.kind === 'ally' ? '#3f8b68' : e.kind === 'war' ? '#b94c45' : e.kind === 'vassal' ? '#8b6ab0' : e.value >= 0 ? '#7a9f8d' : '#b78b7b';
    return '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + color + '" stroke-width="' + (e.kind === 'ally' || e.kind === 'war' ? 2.2 : 1) + '" opacity="0.65"/>';
  }).join('');
  const nodeHtml = focus.map(n => {
    const p = pos[n.id];
    const color = n.player ? '#8b5b2d' : ({ sect:'#4d789c', empire:'#a27638', clan:'#7a6ca5', demon_cult:'#9b4d57', chamber:'#3e8a7c', yao:'#6d8e46', holy_land:'#b28a46', loose_alliance:'#7f8794' }[n.type] || '#7a7f86');
    const label = String(n.name).slice(0, n.player ? 8 : 5);
    return '<g><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (n.player ? 13 : 7) + '" fill="' + color + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + (n.player ? 24 : 17)).toFixed(1) + '" text-anchor="middle" font-size="' + (n.player ? 10 : 8) + '" fill="#4a4035">' + esc(label) + '</text></g>';
  }).join('');
  return '<svg class="v10-graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="势力关系图"><rect width="' + W + '" height="' + H + '" rx="14" fill="#f7f3ea"/>' + edgeHtml + nodeHtml + '</svg>';
}

function worldHistory(w, row){
  pushCap(w.history, Object.assign({ at:0, kind:'world', title:'天下变动', text:'', ids:[] }, row), MAX_WORLD_HISTORY);
}
function worldAliveCount(w){
  if(w && w.stats && Number.isFinite(Number(w.stats.alive)) && Number(w.stats.alive) >= 0) return Math.round(Number(w.stats.alive));
  let n = 0;
  Object.keys(w.factions).forEach(id => { if(w.factions[id] && w.factions[id].alive) n++; });
  return n;
}
function worldRelation(w, aId, bId){
  const a = w.factions[aId], b = w.factions[bId];
  if(!a || !b) return 0;
  if(a.relations && a.relations[bId] != null) return num(a.relations[bId], 0);
  if(b.relations && b.relations[aId] != null) return num(b.relations[aId], 0);
  return 0;
}
function setWorldRelation(w, aId, bId, value){
  const a = w.factions[aId], b = w.factions[bId];
  if(!a || !b) return;
  const v = clamp(round(value, 0), -100, 100);
  a.relations[bId] = v;
  b.relations[aId] = v;
}
function chooseWorldTarget(w, f, seed, month){
  const ids = Object.keys(f.relations || {}).filter(id => id !== f.id && w.factions[id] && w.factions[id].alive && id !== 'player');
  if(ids.length) return ids[hash(String(seed) + '|wt:' + month + ':' + f.id) % ids.length];
  const alive = w.order.filter(id => id !== f.id && w.factions[id] && w.factions[id].alive && id !== 'player');
  return alive.length ? alive[hash(String(seed) + '|wt2:' + month + ':' + f.id) % alive.length] : '';
}
function spawnWorldFaction(w, s, month, parent, kind){
  let deadId = '';
  const ids = Object.keys(w.factions);
  for(let i = 0; i < ids.length; i++){
    const id = ids[i];
    if(id !== 'player' && w.factions[id] && !w.factions[id].alive){ deadId = id; break; }
  }
  if(!deadId && ids.length >= 124) return null;
  const seq = w.seq + 1;
  const id = deadId || ('f' + String(seq).padStart(3, '0'));
  w.seq = seq;
  const base = parent || w.factions[chooseWorldTarget(w, { id:'none', relations:{} }, seedOf(s), month)] || D.WORLD_FACTIONS[seq % D.WORLD_FACTIONS.length];
  const profile = D.WORLD_TYPES[seq % D.WORLD_TYPES.length];
  const namePool = ['新芽盟','残阳宗','青岚会','赤石盟','长风门','远山阁','星火盟','寒松谷','白鹿会','古渡宗'];
  const name = String(base && base.name ? base.name.split('·')[0] : '新起') + '·' + namePool[seq % namePool.length];
  const faction = {
    id, name, type:profile.id, typeName:profile.name, worldId:base && base.worldId || WORLD_IDS[seq % WORLD_IDS.length],
    route:base && base.route || ROUTES_FALLBACK[seq % ROUTES_FALLBACK.length], power:clamp(round((base ? base.power : 300) * 0.42 + 90 + (seq % 7) * 12, 220), 40, 5000),
    territory:1 + (seq % 3), wealth:90 + (seq % 5) * 22, population:220 + (seq % 9) * 70, talent:42 + (seq % 23),
    stability:48 + (seq % 17), ambition:45 + (seq % 25), buildingLevel:1 + (seq % 2), aggression:profile.aggression,
    growth:profile.growth, building:profile.building, wealthFactor:profile.wealth, trait:profile.trait, alive:true,
    foundedAt:month, lastAct:month, overlordId:'', vassalIds:[], allies:[], enemies:[], relations:{}, warsWon:0, warsLost:0,
    splitFrom:base && base.id || '', successorId:'', fallenAt:0
  };
  const neighbors = w.order.filter(fid => fid !== id && fid !== 'player' && w.factions[fid] && w.factions[fid].alive).slice(-6);
  neighbors.forEach((nid, i) => { faction.relations[nid] = clamp(-12 + i * 8 + (seq % 19), -50, 45); });
  w.factions[id] = faction;
  if(w.order.indexOf(id) < 0) w.order.push(id);
  w.stats.births = (w.stats.births || 0) + 1;
  w.stats.alive = Math.max(0, round(w.stats.alive, 0)) + 1;
  worldHistory(w, { at:month, kind:kind || 'birth', title:(kind === 'split' ? '分裂新宗 · ' : '新势力 · ') + name, text:(base && base.name ? base.name + '一分为二，' : '乱世中') + name + '在' + worldName(faction.worldId) + '立起旗号。', ids:[base && base.id || '', id].filter(Boolean) });
  return faction;
}
const ROUTES_FALLBACK = D.ROUTES.map(r => r.id);
function extinctWorldFaction(w, s, f, byId, month, reason){
  if(!f || !f.alive) return false;
  if(worldAliveCount(w) <= MIN_WORLD_ALIVE){
    if(byId && w.factions[byId] && byId !== 'player'){
      f.overlordId = byId;
      if(arr(w.factions[byId].vassalIds).indexOf(f.id) < 0) w.factions[byId].vassalIds.push(f.id);
      f.power = Math.max(30, Math.round(f.power * 0.55));
      f.stability = clamp(f.stability - 12, 0, 100);
      worldHistory(w, { at:month, kind:'vassal', title:f.name + '俯首称臣', text:'天下大势力已少到不能再灭，' + f.name + '退为' + w.factions[byId].name + '附庸，保留一脉。', ids:[byId, f.id] });
    }
    return false;
  }
  f.alive = false; f.fallenAt = month; f.successorId = String(byId || ''); f.territory = 0; f.power = 0; f.vassalIds = [];
  w.stats.alive = Math.max(0, round(w.stats.alive, 0) - 1);
  Object.keys(w.factions).forEach(id => {
    const other = w.factions[id];
    if(!other) return;
    other.allies = arr(other.allies).filter(xid => xid !== f.id);
    other.enemies = arr(other.enemies).filter(xid => xid !== f.id);
    other.vassalIds = arr(other.vassalIds).filter(xid => xid !== f.id);
  });
  w.stats.extinctions = (w.stats.extinctions || 0) + 1;
  worldHistory(w, { at:month, kind:'fallen', title:'势力覆灭 · ' + f.name, text:f.name + '在' + worldName(f.worldId) + '的旗号倒下，' + (reason || '其山门被胜利者接管') + '。', ids:[f.id, byId].filter(Boolean) });
  if(worldAliveCount(w) < MIN_WORLD_ALIVE) spawnWorldFaction(w, s, month, w.factions[byId], 'revival');
  return true;
}
function worldWar(w, s, a, b, month){
  if(!a || !b || !a.alive || !b.alive) return false;
  const seed = seedOf(s);
  const sa = num(a.power, 0) * (0.78 + unit(seed, 'war-a:' + a.id + ':' + b.id + ':' + month) * 0.44) * (1 + num(a.stability, 50) / 500);
  const sb = num(b.power, 0) * (0.78 + unit(seed, 'war-b:' + b.id + ':' + a.id + ':' + month) * 0.44) * (1 + num(b.stability, 50) / 500);
  const winner = sa >= sb ? a : b, loser = sa >= sb ? b : a;
  const lootTerritory = clamp(1 + Math.floor(Math.abs(sa - sb) / Math.max(1, loser.power) * 2), 1, Math.max(1, loser.territory));
  const lootWealth = Math.round(Math.min(loser.wealth, Math.max(8, loser.wealth * 0.12)));
  loser.territory = Math.max(0, loser.territory - lootTerritory);
  winner.territory = Math.min(200, winner.territory + lootTerritory);
  loser.wealth = Math.max(0, loser.wealth - lootWealth); winner.wealth = Math.min(100000000, winner.wealth + lootWealth);
  loser.power = Math.max(20, Math.round(loser.power * 0.86)); winner.power = Math.min(1000000, Math.round(winner.power * 1.045));
  loser.stability = clamp(loser.stability - 10, 0, 100); winner.stability = clamp(winner.stability + 3, 0, 100);
  loser.warsLost += 1; winner.warsWon += 1;
  setWorldRelation(w, a.id, b.id, -65);
  if(arr(winner.enemies).indexOf(loser.id) < 0) winner.enemies.push(loser.id);
  if(arr(loser.enemies).indexOf(winner.id) < 0) loser.enemies.push(winner.id);
  w.stats.wars = (w.stats.wars || 0) + 1;
  worldHistory(w, { at:month, kind:'war', title:winner.name + '击败' + loser.name, text:winner.name + '夺走' + loser.name + ' ' + lootTerritory + ' 块领地与 ' + lootWealth + ' 财货，边界再次改写。', ids:[winner.id, loser.id] });
  if(loser.territory <= 0 || (loser.power < 85 && winner.power > loser.power * 2.1 && unit(seed, 'annex:' + loser.id + ':' + month) < 0.45)){
    extinctWorldFaction(w, s, loser, winner.id, month, '主力尽丧，山门被' + winner.name + '吞并');
  } else if(winner.power > loser.power * 1.8 && unit(seed, 'vassal:' + loser.id + ':' + month) < 0.35){
    loser.overlordId = winner.id;
    if(arr(winner.vassalIds).indexOf(loser.id) < 0) winner.vassalIds.push(loser.id);
    setWorldRelation(w, winner.id, loser.id, -20);
    worldHistory(w, { at:month, kind:'vassal', title:loser.name + '成为附庸', text:loser.name + '战败后向' + winner.name + '纳贡，仍保留山门与传承。', ids:[winner.id, loser.id] });
  }
  return true;
}
function worldMonth(s, x, month){
  const w = ensureWorld(x, s);
  const seed = seedOf(s);
  const ids = w.order.filter(id => id !== 'player' && w.factions[id] && w.factions[id].alive);
  if(!ids.length) return 0;
  const per = Math.min(16, ids.length);
  let changed = 0;
  for(let step = 0; step < per; step++){
    const index = (w.cursor * per + step) % ids.length;
    const id = ids[index];
    const f = w.factions[id];
    if(!f || !f.alive) continue;
    w.cursor = (w.cursor + 1) % Math.max(1, ids.length);
    f.lastAct = month;
    const grow = Math.max(1, Math.round((2 + f.buildingLevel * 0.8 + f.talent * 0.02) * f.growth * (0.55 + unit(seed, 'grow:' + id + ':' + month) * 0.9)));
    f.power = clamp(f.power + grow, 20, 1000000);
    f.wealth = clamp(f.wealth + Math.round((3 + f.territory * 2) * f.wealthFactor * (0.6 + unit(seed, 'wealth:' + id + ':' + month))), 0, 100000000);
    f.population = clamp(f.population + Math.round((4 + f.territory * 5) * f.growth), 0, 100000000);
    f.stability = clamp(f.stability + (unit(seed, 'stab:' + id + ':' + month) < 0.5 ? -1 : 1), 12, 96);
    if(unit(seed, 'talent:' + id + ':' + month) < 0.035 && f.talent < 100) f.talent += 1;
    if(f.wealth > 150 && f.buildingLevel < 20 && unit(seed, 'build:' + id + ':' + month) < 0.045){
      f.buildingLevel += 1; f.wealth = Math.max(0, f.wealth - 90); changed++;
    }
    const targetId = chooseWorldTarget(w, f, seed, month);
    const target = targetId ? w.factions[targetId] : null;
    if(target && target.alive){
      const rel = worldRelation(w, id, targetId);
      const r1 = unit(seed, 'attack:' + id + ':' + targetId + ':' + month);
      if(f.aggression > 0.42 && r1 < 0.018 * (0.6 + f.aggression) && target.territory > 1){
        const take = 1;
        target.territory = Math.max(0, target.territory - take); f.territory = Math.min(200, f.territory + take);
        setWorldRelation(w, id, targetId, rel - 14);
        if(arr(f.enemies).indexOf(targetId) < 0) f.enemies.push(targetId);
        worldHistory(w, { at:month, kind:'expand', title:f.name + '扩张边境', text:f.name + '从' + target.name + '手中夺走一块领地，双方关系迅速恶化。', ids:[id, targetId] });
        changed++;
      } else if(rel > 32 && f.aggression < 0.7 && r1 < 0.018 && arr(f.allies).indexOf(targetId) < 0 && arr(f.allies).length < 5){
        addWorldAlly(w, id, targetId); setWorldRelation(w, id, targetId, Math.max(rel, 50));
        worldHistory(w, { at:month, kind:'alliance', title:f.name + '与' + target.name + '结盟', text:'两家在共同威胁下签下盟约，商路与军力开始互通。', ids:[id, targetId] });
        changed++;
      } else if(arr(f.allies).indexOf(targetId) >= 0 && f.ambition > 62 && f.power > target.power * 1.15 && r1 < 0.014){
        removeWorldAlly(w, id, targetId); setWorldRelation(w, id, targetId, -58);
        if(arr(f.enemies).indexOf(targetId) < 0) f.enemies.push(targetId);
        worldWar(w, s, f, target, month);
        worldHistory(w, { at:month, kind:'betray', title:f.name + '背盟', text:f.name + '撕毁与' + target.name + '的盟约，趁其不备发动突袭。', ids:[id, targetId] });
        changed++;
      } else if(rel < -42 && f.aggression > 0.48 && r1 < 0.026){
        worldWar(w, s, f, target, month); changed++;
      } else if(rel > 10 && rel < 70 && r1 < 0.02){
        setWorldRelation(w, id, targetId, rel + 2); changed++;
      } else if(rel < 0 && r1 > 0.82){
        setWorldRelation(w, id, targetId, rel + 1);
      }
    }
    if(f.stability < 34 && f.ambition > 66 && unit(seed, 'split:' + id + ':' + month) < 0.024){
      const child = spawnWorldFaction(w, s, month, f, 'split');
      if(child){
        f.territory = Math.max(1, f.territory - 1); f.power = Math.round(f.power * 0.78); f.stability = clamp(f.stability + 8, 0, 100);
        setWorldRelation(w, id, child.id, -35);
        if(arr(f.enemies).indexOf(child.id) < 0) f.enemies.push(child.id);
        worldHistory(w, { at:month, kind:'split', title:f.name + '分裂', text:f.name + '内部失和，一部分弟子出走建立' + child.name + '。', ids:[id, child.id] });
        changed++;
      }
    }
    if(f.overlordId && (!w.factions[f.overlordId] || !w.factions[f.overlordId].alive)){
      f.overlordId = ''; f.stability = clamp(f.stability + 3, 0, 100); changed++;
    }
    if(worldAliveCount(w) < MIN_WORLD_ALIVE){
      const born = spawnWorldFaction(w, s, month, f, 'revival');
      if(born) changed++;
    }
    changed++;
  }
  return changed;
}
function tickWorld(s, now){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return 0;
  const w = ensureWorld(x, s);
  const target = Math.max(1, round(now, nowMonth(s)));
  if(window.V10Factions && typeof window.V10Factions.tickWorld === 'function'){
    const from = w.lastTick;
    const changed = window.V10Factions.tickWorld(s, target);
    w.lastTick = Math.max(w.lastTick, Math.min(target, from + 239));
    refreshWorldStats(w);
    return changed;
  }
  if(w.lastTick >= target) return 0;
  const from = w.lastTick + 1;
  const to = Math.min(target, from + 239);
  let changed = 0;
  for(let month = from; month <= to; month++){
    changed += worldMonth(s, x, month);
    w.lastTick = month;
  }
  refreshWorldStats(w);
  return changed;
}
function simulateWorld(s, months){
  s = stateNow(s);
  const x = ensure(s);
  const w = ensureWorld(x, s);
  const count = clamp(round(months, 1), 1, 2400);
  const startAlive = worldAliveCount(w);
  const startHistory = w.history.length;
  let remaining = count;
  while(remaining > 0){
    const step = Math.min(180, remaining);
    tickWorld(s, w.lastTick + step);
    remaining -= step;
  }
  refreshWorldStats(w);
  const alive = Object.keys(w.factions).map(id => w.factions[id]).filter(f => f && f.alive);
  return {
    months:count, startAlive, endAlive:alive.length, history:w.history.length, recent:w.history.slice(-Math.min(8, w.history.length - startHistory)),
    stats:clone(w.stats), minPower:alive.reduce((m, f) => Math.min(m, f.power), 100000000), maxPower:alive.reduce((m, f) => Math.max(m, f.power), 0),
    overflow:alive.some(f => !Number.isFinite(f.power) || f.power > 1000000 || f.wealth > 100000000 || f.territory > 200)
  };
}
function worldGraph(s){
  s = stateNow(s);
  const x = ensure(s);
  const w = ensureWorld(x, s);
  const nodes = [];
  Object.keys(w.factions).forEach(id => {
    const f = w.factions[id];
    if(!f || !f.alive) return;
    nodes.push({ id, name:f.name, type:f.type, typeName:f.typeName, worldId:f.worldId, power:f.power, territory:f.territory, stability:f.stability, player:!!f.isPlayer, overlordId:f.overlordId, route:f.route });
  });
  const edges = [];
  const seen = {};
  Object.keys(w.factions).forEach(id => {
    const f = w.factions[id];
    if(!f || !f.alive) return;
    Object.keys(f.relations || {}).forEach(other => {
      if(!w.factions[other] || !w.factions[other].alive) return;
      const key = id < other ? id + '|' + other : other + '|' + id;
      if(seen[key]) return;
      seen[key] = true;
      const value = f.relations[other];
      if(arr(f.allies).indexOf(other) >= 0 || arr(f.enemies).indexOf(other) >= 0 || Math.abs(value) >= 35) edges.push({ from:id, to:other, value, kind:arr(f.allies).indexOf(other) >= 0 ? 'ally' : arr(f.enemies).indexOf(other) >= 0 ? 'war' : 'relation' });
    });
  });
  return { nodes, edges:edges.slice(0, 260) };
}
function worldSummary(s){
  s = stateNow(s);
  const x = ensure(s);
  const w = ensureWorld(x, s);
  refreshWorldStats(w);
  const alive = Object.keys(w.factions).map(id => w.factions[id]).filter(f => f && f.alive).sort((a, b) => b.power - a.power);
  return { month:nowMonth(s), alive:alive.length, total:Object.keys(w.factions).length, stats:clone(w.stats), top:alive.slice(0, 8).map(f => ({ id:f.id, name:f.name, type:f.typeName, power:f.power, territory:f.territory, worldId:f.worldId })), recent:w.history.slice(-8).reverse() };
}

function countDiplomacyStatus(x, status){
  return Object.keys(x.diplomacy.relations).filter(id => {
    const row = x.diplomacy.relations[id];
    return row && row.status === status && x.world.factions[id] && x.world.factions[id].alive;
  }).length;
}
function goalMetric(s, x, goal){
  if(!goal) return 0;
  const stats = computeStats(s);
  if(goal.metric === 'vassals') return countDiplomacyStatus(x, 'vassal');
  if(goal.metric === 'population') return populationOf(x);
  if(goal.metric === 'demonSubjects'){
    return Object.keys(x.diplomacy.relations).filter(id => {
      const row = x.diplomacy.relations[id], f = x.world.factions[id];
      return row && f && f.alive && (row.status === 'vassal' || row.ally) && (f.type === 'demon_cult' || f.route === 'demon');
    }).length;
  }
  if(goal.metric === 'prestige') return x.resources.prestige;
  if(goal.metric === 'alliances') return countDiplomacyStatus(x, 'ally');
  if(goal.metric === 'ascended') return x.coreDisciples.filter(d => d.alive && d.status === '飞升').length + x.legacy.ascendedMarks;
  if(goal.metric === 'crossWorldWins') return x.legacy.worldWins;
  if(goal.metric === 'councilPassed') return x.legacy.councilPassed;
  return stats ? stats.power : 0;
}
function goalExtraUnmet(s, x, goal){
  const stats = computeStats(s);
  const extra = goal.extra || {};
  const unmet = [];
  if(extra.rank != null && x.rank < extra.rank) unmet.push('宗门品阶需达到' + D.RANKS[extra.rank].name);
  if(extra.territory != null && num(x.legacy.territory, 0) < extra.territory) unmet.push('领地需达到 ' + extra.territory);
  if(extra.stability != null && x.politics.stability < extra.stability) unmet.push('宗门稳定需达到 ' + extra.stability);
  if(extra.main_hall != null && (!x.buildings.main_hall || x.buildings.main_hall.level < extra.main_hall)) unmet.push('宗门大殿需 Lv.' + extra.main_hall);
  if(extra.coreRealm != null && stats.maxCoreRealm < extra.coreRealm) unmet.push('需有核心弟子达到第 ' + (extra.coreRealm + 1) + ' 重境界');
  if(extra.coreCount != null && x.coreDisciples.filter(d => d.alive && d.realm >= 8).length < extra.coreCount) unmet.push('需有 ' + extra.coreCount + ' 名高阶核心弟子');
  if(extra.worlds != null && x.legacy.worlds.length < extra.worlds) unmet.push('需探明 ' + extra.worlds + ' 个界域');
  if(extra.influence != null && x.resources.influence < extra.influence) unmet.push('影响力需达到 ' + extra.influence);
  if(extra.legacyBuildings != null){
    const count = ['scripture','lecture','stele','ancestor'].filter(id => x.buildings[id] && x.buildings[id].level >= extra.legacyBuildings).length;
    if(count < 4) unmet.push('藏经阁、传功殿、悟道碑与祖师祠堂均需 Lv.' + extra.legacyBuildings);
  }
  if(extra.power != null && stats.power < extra.power) unmet.push('宗门战力需达到 ' + extra.power);
  if(extra.ascended != null && goalMetric(s, x, { metric:'ascended' }) < extra.ascended) unmet.push('飞升者需达到 ' + extra.ascended);
  if(extra.alliances != null && countDiplomacyStatus(x, 'ally') < extra.alliances) unmet.push('需有 ' + extra.alliances + ' 个盟友');
  if(extra.vassals != null && countDiplomacyStatus(x, 'vassal') < extra.vassals) unmet.push('需有 ' + extra.vassals + ' 个附庸');
  if(extra.prestige != null && x.resources.prestige < extra.prestige) unmet.push('声望需达到 ' + extra.prestige);
  return unmet;
}
function goalProgress(s, goalId){
  s = stateNow(s);
  const x = ensure(s);
  if(!x || !x.created) return { ok:false, msg:'山门尚未建立' };
  const id = goalId || x.goals.active;
  const goal = goalOf(id);
  if(!goal) return { ok:false, msg:'尚未选择终极目标' };
  const metric = goalMetric(s, x, goal);
  const stages = clamp(round(x.goals.project[id], 0), 0, 5);
  const metricPct = clamp(metric / Math.max(1, goal.target), 0, 1) * 50;
  const projectPct = stages / 5 * 50;
  const unmet = goalExtraUnmet(s, x, goal);
  if(stages < 5) unmet.unshift('完成 ' + (5 - stages) + ' 次宗门大计筹备');
  if(metric < goal.target) unmet.unshift('当前进度 ' + metric + ' / ' + goal.target);
  const pct = Math.round(projectPct + metricPct);
  const ready = stages >= 5 && metric >= goal.target && !unmet.length && x.goals.completed.indexOf(id) < 0;
  x.goals.progress[id] = pct;
  return { ok:true, id, name:goal.name, pct, stages, metric, target:goal.target, unmet, ready, completed:x.goals.completed.indexOf(id) >= 0 };
}
function setGoal(s, goalId){
  s = stateNow(s);
  const x = ensure(s);
  const goal = goalOf(goalId);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(!goal) return { ok:false, msg:'没有这个终极目标' };
  if(x.goals.completed.indexOf(goalId) >= 0) return { ok:false, msg:'这个目标已经完成' };
  x.goals.active = goalId;
  pushHistory(s, x, { kind:'goal', title:'立下宏愿 · ' + goal.name, text:goal.desc, gains:['终极目标：' + goal.name] });
  return { ok:true, text:'宗门立下宏愿：' + goal.name + '。', goal:clone(goal), progress:goalProgress(s, goalId) };
}
function launchGoalProject(s, goalId){
  s = stateNow(s);
  const x = ensure(s);
  const id = goalId || x.goals.active;
  const goal = goalOf(id);
  if(!goal) return { ok:false, msg:'尚未选择终极目标' };
  if(x.goals.completed.indexOf(id) >= 0) return { ok:false, msg:'这个目标已经完成' };
  if(x.goals.active !== id) return { ok:false, msg:'请先将它设为当前终极目标' };
  const stages = clamp(round(x.goals.project[id], 0), 0, 5);
  if(stages >= 5) return { ok:false, msg:'宗门大计筹备已经完成，接下来需满足硬性条件' };
  const paid = deductSect(s, x, goal.projectCost);
  if(!paid.ok) return paid;
  x.goals.project[id] = stages + 1;
  x.resources.influence += 2;
  pushHistory(s, x, { kind:'goal-project', title:'宗门大计 · ' + goal.name, text:'第 ' + (stages + 1) + ' / 5 阶段筹备推进，宗门机器为终极目标运转。', gains:['大计筹备 +1 阶段'], costs:['灵石 -' + (goal.projectCost.stones || 0), '物资 -' + (goal.projectCost.supplies || 0), '影响力 -' + (goal.projectCost.influence || 0)] });
  return { ok:true, text:'“' + goal.name + '”筹备推进至第 ' + (stages + 1) + ' 阶段。', stage:stages + 1, progress:goalProgress(s, id) };
}
function completeGoal(s, goalId){
  s = stateNow(s);
  const x = ensure(s);
  const id = goalId || x.goals.active;
  const goal = goalOf(id);
  if(!goal) return { ok:false, msg:'尚未选择终极目标' };
  if(x.goals.completed.indexOf(id) >= 0) return { ok:false, msg:'这个目标已经完成' };
  const progress = goalProgress(s, id);
  if(!progress.ready) return { ok:false, msg:'条件尚未满足：' + progress.unmet.slice(0, 3).join('；'), progress };
  x.goals.completed.push(id);
  x.legacy.goalsCompleted.push(id);
  x.goals.marks.push(id);
  x.goals.active = '';
  const reward = goal.reward || {};
  x.resources.prestige += num(reward.prestige, 0);
  x.resources.influence += num(reward.influence, 0);
  if(reward.attack) addModifier(x, 'attack', num(reward.attack, 0), 240, '终极目标余威');
  if(reward.title) x.legacy.honorTitle = reward.title;
  pushHistory(s, x, { kind:'goal-complete', title:'宏愿达成 · ' + goal.name, text:'宗门完成终极目标“' + goal.name + '”，' + (reward.title ? '自此号称“' + reward.title + '”。' : '诸天格局为之震动。'), gains:['声望 +' + num(reward.prestige, 0), '影响力 +' + num(reward.influence, 0)] });
  echo(s, 'v10_goal_' + id, '终极目标达成', goal.name + '成为现实，宗门气运攀上新的高峰。', 12);
  return { ok:true, text:'宏愿达成：' + goal.name + '。', goal:clone(goal), reward };
}
function ascendSect(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(x.legacy.upperRealm) return { ok:false, msg:'宗门已经飞升上界' };
  if(x.rank < 10) return { ok:false, msg:'需达到圣地品阶方可举宗飞升' };
  const paid = deductSect(s, x, { stones:100, supplies:30, contribution:20 });
  if(!paid.ok) return paid;
  x.legacy.upperRealm = { at:nowMonth(s), name:x.profile.name + '·上界总坛', rank:x.rank, worldId:'taichu' };
  addModifier(x, 'prestige', 0.12, 240, '飞升宗门气运');
  x.resources.prestige += 80; x.resources.influence += 30;
  pushHistory(s, x, { kind:'ascend-sect', title:'举宗飞升', text:x.profile.name + '山门拔地而起，穿过天门在上界立下总坛。下界山门仍在，香火与供奉不绝。', gains:['上界总坛', '声望 +80', '影响力 +30'], costs:['灵石 -100', '物资 -30'] });
  triggerEvent(s, 'evt_upper_branch', { source:'宗门飞升' });
  return { ok:true, text:'宗门已举宗飞升，在上界建立总坛。', upperRealm:clone(x.legacy.upperRealm) };
}
function establishUpperBranch(s, worldId){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(!x.legacy.upperRealm) return { ok:false, msg:'需先举宗飞升，才能在上界立分宗' };
  const id = WORLD_IDS.indexOf(worldId) >= 0 ? worldId : WORLD_IDS.find(w => x.legacy.worldsControlled.indexOf(w) < 0 && w !== 'taichu') || 'taichu';
  if(x.legacy.branches.some(b => b.kind === 'upper' && b.worldId === id)) return { ok:false, msg:worldName(id) + '已经有上界分宗' };
  const paid = deductSect(s, x, { stones:60, supplies:20, contribution:15 });
  if(!paid.ok) return paid;
  const branch = { id:'ub_' + (x.legacy.branches.length + 1), name:x.profile.name + '·' + worldName(id) + '分宗', worldId:id, at:nowMonth(s), kind:'upper', founder:x.legacy.upperRealm.name };
  x.legacy.branches.push(branch);
  if(x.legacy.worlds.indexOf(id) < 0) x.legacy.worlds.push(id);
  if(x.legacy.worldsControlled.indexOf(id) < 0) x.legacy.worldsControlled.push(id);
  x.resources.influence += 12; x.resources.prestige += 10;
  pushHistory(s, x, { kind:'upper-branch', title:'上界分宗 · ' + worldName(id), text:branch.name + '在' + worldName(id) + '立起山门，下界宗门多了一条上界臂膀。', gains:['上界分宗：' + worldName(id), '影响力 +12'] });
  return { ok:true, text:branch.name + '已建立。', branch:clone(branch) };
}
function collectOffering(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  const now = nowMonth(s);
  if(x.legacy.offerings.lastTick >= now) return { ok:false, msg:'本月供奉已经收取', duplicate:true };
  const count = x.legacy.branches.length + (x.legacy.upperRealm ? 1 : 0);
  if(!count) return { ok:false, msg:'还没有上界分宗或下界别院可供收取供奉' };
  const stones = count * 9 + Math.floor(x.rank * 2.5);
  const contribution = count * 4;
  s.stones = Math.round(num(s.stones, 0) + stones);
  x.resources.contribution += contribution;
  x.legacy.offerings.lastTick = now;
  x.legacy.offerings.total += stones;
  pushHistory(s, x, { kind:'offering', title:'诸界供奉', text:count + ' 处下界/上界分支送来供奉，灵石 ' + stones + '、贡献 ' + contribution + ' 入库。', gains:['灵石 +' + stones, '贡献 +' + contribution] });
  return { ok:true, text:'收取供奉：灵石 +' + stones + '，贡献 +' + contribution + '。', stones, contribution };
}
function heavenlyCouncil(s, proposal){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立' };
  if(x.resources.influence < 100) return { ok:false, msg:'影响力不足 100，诸天议会没有你的席位' };
  const alliances = countDiplomacyStatus(x, 'ally'), vassals = countDiplomacyStatus(x, 'vassal');
  const votes = alliances * 2 + vassals + Math.floor(x.resources.influence / 40) + Math.floor(x.resources.prestige / 150);
  const need = 8 + (String(proposal || '') === 'new_order' ? 4 : 0);
  const roll = Math.floor(unit(seedOf(s), 'council:' + nowMonth(s) + ':' + String(proposal || '')) * 3);
  const passed = votes + roll >= need;
  const title = String(proposal || '界门公约').slice(0, 24);
  if(passed){
    x.legacy.councilPassed += 1; x.resources.influence += 8; x.resources.prestige += 6;
    worldHistory(x.world, { at:nowMonth(s), kind:'council', title:'诸天议会通过' + title, text:x.profile.name + '联合盟友推动“' + title + '”，议案在诸天议会通过。', ids:['player'] });
    pushHistory(s, x, { kind:'council', title:'议会通过 · ' + title, text:'诸天议会以 ' + (votes + roll) + ' 票通过“' + title + '”，宗门在诸天秩序中拿到一席之地。', gains:['影响力 +8','声望 +6'] });
  } else {
    x.resources.influence = Math.max(0, x.resources.influence - 4);
    pushHistory(s, x, { kind:'council', title:'议会否决 · ' + title, text:'议案只得到 ' + (votes + roll) + ' 票，未达 ' + need + ' 票门槛。', costs:['影响力 -4'] });
  }
  return { ok:true, passed, votes:votes + roll, need, text:passed ? '议案通过。' : '议案未通过。' };
}

function prepareReincarnation(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x.created) return { ok:false, msg:'山门尚未建立，没有可留待来世的宗门' };
  const now = nowMonth(s);
  const snapshot = {
    version:VERSION, at:now, generation:Math.max(1, round(x.legacy.generation, 1)),
    name:x.profile.name, title:x.profile.title, badge:x.profile.badge, motto:x.profile.motto, technique:x.profile.technique,
    route:x.profile.route, alignment:x.profile.alignment, site:x.profile.site, recruitStandard:x.profile.recruitStandard,
    rank:x.rank, rankTitle:D.RANKS[x.rank].name, resources:clone(x.resources), buildings:clone(x.buildings),
    groups:clone(x.groups), coreDisciples:clone(x.coreDisciples).slice(0, 12).map(d => ({ id:d.id, personId:d.personId, name:d.name, age:d.age, root:d.root, talent:d.talent, realm:d.realm, loyalty:d.loyalty, potential:d.potential, role:d.role, alive:d.alive, status:d.status, quality:d.quality, qualityName:d.qualityName })),
    politics:{ system:x.politics.system, stability:x.politics.stability, corruption:x.politics.corruption, successionLaw:x.politics.successionLaw, heirId:x.politics.heirId },
    legacy:{ dynastyId:x.legacy.dynastyId, generation:x.legacy.generation, branches:clone(x.legacy.branches), goalsCompleted:clone(x.legacy.goalsCompleted), worldWins:x.legacy.worldWins, councilPassed:x.legacy.councilPassed, honorTitle:x.legacy.honorTitle || '' },
    world:clone(x.world), diplomacy:clone(x.diplomacy), history:clone(x.history).slice(-16)
  };
  x.legacy.pendingRebirth = snapshot;
  return { ok:true, snapshot, text:'已封存' + x.profile.name + '的山门、弟子与天下格局，转世后将继续演化。' };
}
function evolvePastSect(snapshot, months, seed){
  const snap = clone(snapshot || {});
  const span = clamp(round(months, 60), 1, 2400);
  const key = String(seed || 'v10') + '|' + String(snap.name || 'sect') + '|' + String(snap.at || 1);
  const buildings = snap.buildings || {};
  const coreCount = arr(snap.coreDisciples).filter(d => d && d.alive).length;
  const stability = num(snap.politics && snap.politics.stability, 50);
  const corruption = num(snap.politics && snap.politics.corruption, 5);
  const prestige = num(snap.resources && snap.resources.prestige, 0);
  const baseScore = num(snap.rank, 0) * 5.2 + stability * 0.22 - corruption * 0.18 + Object.keys(buildings).length * 1.7 + coreCount * 2.4 + Math.min(30, prestige * 0.015) + (snap.politics && snap.politics.heirId ? 4 : 0) - (snap.politics && snap.politics.successionLaw === 'lineage' ? 2 : 0);
  const years = span / 12;
  const noise = (unit(key, 'past-noise') - 0.5) * 34;
  const drift = (baseScore - 48) * Math.min(2.2, years * 0.14) + noise;
  const prosperity = clamp(Math.round(baseScore + drift), 0, 100);
  let rank = clamp(round(snap.rank, 0) + Math.round(drift / 24), 0, D.RANKS.length - 1);
  let status = prosperity >= 72 ? 'flourishing' : prosperity >= 45 ? 'stable' : prosperity >= 24 ? 'declining' : 'fallen';
  if(status === 'fallen') rank = 0;
  const id = 'past_' + hash(key).toString(36);
  const pastName = String(snap.name || '前世山门');
  const record = {
    id, name:pastName, route:snap.route || 'comprehensive', rank, rankTitle:D.RANKS[rank].name, status,
    prosperity, foundedAt:num(snap.at, 1), evolvedAt:num(snap.at, 1) + span, months:span,
    heir:arr(snap.coreDisciples).find(d => d && d.id === (snap.politics && snap.politics.heirId)) ? arr(snap.coreDisciples).find(d => d && d.id === snap.politics.heirId).name : (arr(snap.coreDisciples)[0] && arr(snap.coreDisciples)[0].name) || '无人继位',
    snapshot:{ profile:{ name:pastName, title:snap.title || '守山真人', badge:snap.badge || routeOf(snap.route).emblem, motto:snap.motto || D.MOTTOS[0], technique:snap.technique || routeOf(snap.route).technique, alignment:snap.alignment || 'neutral', site:snap.site || 'qingfeng', recruitStandard:snap.recruitStandard || 'balanced', route:snap.route || 'comprehensive' }, rank, resources:snap.resources || {}, buildings, groups:snap.groups || [], coreDisciples:snap.coreDisciples || [], politics:snap.politics || {}, world:snap.world || null, diplomacy:snap.diplomacy || null, history:snap.history || [] }
  };
  if(record.snapshot.world){
    const w = record.snapshot.world;
    if(w.factions && w.factions.player){
      const pf = w.factions.player;
      pf.alive = status !== 'fallen';
      pf.power = Math.max(status === 'fallen' ? 0 : 60, Math.round((num(pf.power, 200) * (0.45 + prosperity / 100))));
      pf.territory = status === 'fallen' ? 0 : Math.max(1, Math.round(num(pf.territory, 1) * (0.5 + prosperity / 140)));
      pf.stability = clamp(prosperity, 0, 100);
      if(w.stats) refreshWorldStats(w);
    }
  }
  return record;
}
function publicPast(record){
  return { id:record.id, name:record.name, route:record.route, rank:record.rank, rankTitle:record.rankTitle, status:record.status, prosperity:record.prosperity, foundedAt:record.foundedAt, evolvedAt:record.evolvedAt, months:record.months, heir:record.heir };
}
function applyReincarnationLegacy(s, snapshot, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  if(!snapshot || !snapshot.name) return { ok:false, msg:'没有可承续的前世宗门记录' };
  const record = evolvePastSect(snapshot, opts.months == null ? 60 : opts.months, seedOf(s) + ':' + (opts.seed || ''));
  const existing = x.legacy.pastSects.find(p => p.id === record.id);
  if(!existing) x.legacy.pastSects.push(record);
  else Object.assign(existing, record);
  trimEnd(x.legacy.pastSects, 12);
  x.legacy.generation = Math.max(x.legacy.generation, num(snapshot.generation, 1) + 1, num(s.v6Life && s.v6Life.generation, 1));
  x.legacy.reincarnatedAt = nowMonth(s);
  x.legacy.pendingRebirth = null;
  x.legacy.dynastyId = String((snapshot.legacy && snapshot.legacy.dynastyId) || x.legacy.dynastyId || 'dynasty');
  if(record.snapshot.world && record.snapshot.world.factions){
    x.world = clone(record.snapshot.world);
    x.world.initialized = true;
    ensureWorld(x, s);
  }
  if(record.snapshot.diplomacy && record.snapshot.diplomacy.relations){
    x.diplomacy = Object.assign({}, x.diplomacy, clone(record.snapshot.diplomacy));
    x.diplomacy.relations = obj(x.diplomacy.relations);
    x.diplomacy.history = arr(x.diplomacy.history);
  }
  x.flags.past_life_echo = nowMonth(s);
  x.flags['past_evolved:' + record.id] = record.status;
  pushHistory(s, x, { kind:'reincarnation', title:'前世宗门余响', text:'转世之后，前世的' + record.name + '仍在' + worldName((record.snapshot.world && record.snapshot.world.factions && record.snapshot.world.factions.player && record.snapshot.world.factions.player.worldId) || 'qingming') + '运转，如今' + ({ flourishing:'繁荣昌盛', stable:'平稳延续', declining:'风雨飘摇', fallen:'已经覆灭' }[record.status]) + '。', gains:['前世宗门：' + record.name + '（' + record.rankTitle + '）'] });
  return { ok:true, text:'前世宗门' + record.name + '已接入今生世界，状态：' + record.status + '。', past:publicPast(record), canJoin:record.status !== 'fallen', canRebuild:true, generation:x.legacy.generation };
}
function joinPastSect(s, pastId, opts){
  s = stateNow(s);
  opts = opts || {};
  const x = ensure(s);
  if(x.created) return { ok:false, msg:'你已经有自己的宗门，不能重新加入前世山门' };
  const past = x.legacy.pastSects.find(p => p.id === pastId);
  if(!past) return { ok:false, msg:'没有找到这座前世宗门' };
  if(past.status === 'fallen') return { ok:false, msg:past.name + '已经覆灭，只能从废墟中重立' };
  const snap = past.snapshot || {};
  const now = nowMonth(s);
  x.created = true;
  x.profile = Object.assign({}, x.profile, snap.profile || { name:past.name, route:past.route });
  x.rank = clamp(Math.max(0, num(past.rank, 0) - (opts.asFounder ? 1 : 2)), 0, D.RANKS.length - 1);
  x.resources = Object.assign({ supplies:50, herbs:10, ore:8, pills:2, contribution:0, prestige:0, influence:0, reputation:0, legitimacy:50 }, clone(snap.resources || {}));
  x.buildings = {};
  const sourceBuildings = snap.buildings || {};
  Object.keys(sourceBuildings).forEach(id => {
    if(!BUILDING[id]) return;
    const row = sourceBuildings[id];
    x.buildings[id] = { level:clamp(round(row.level, 1), 1, BUILDING[id].maxLevel), condition:clamp(round(row.condition, past.status === 'declining' ? 55 : 80), 0, 100), builtAt:Math.max(1, round(row.builtAt, now)), lastEventAt:0, damagedAt:0 };
  });
  if(!x.buildings.main_hall) createBaseBuildings(x, x.profile.route, x.profile.site, { now, s });
  x.groups = arr(snap.groups).map(normalizeGroup).filter(Boolean).slice(0, MAX_GROUPS);
  x.coreDisciples = arr(snap.coreDisciples).slice(0, 12).map((d, i) => normalizeCore(Object.assign({}, d, { status:'在宗', alive:true, tags:['前世旧部'] }), x, s, i)).filter(Boolean);
  x.politics = Object.assign({}, x.politics, snap.politics || {}, { playerRole:opts.asFounder ? '归宗祖师' : '归宗弟子', retired:false, stability:clamp(round((snap.politics && snap.politics.stability) || 55, 0) + (opts.asFounder ? 8 : 0), 0, 100) });
  x.legacy.joinedPastId = past.id;
  x.legacy.dynastyId = String((past.snapshot && past.snapshot.legacy && past.snapshot.legacy.dynastyId) || x.legacy.dynastyId);
  x.flags.past_life_return = now;
  x.legacy.pastSects = x.legacy.pastSects.filter(p => p.id !== past.id);
  if(!s.sect || s.sect === 'wanderer' || s.sect === 'none') s.sect = 'v10_' + x.profile.route;
  ensureFactions(s, x);
  addPlayerWorldFaction(s, x);
  recalc(x, s);
  syncCompat(s, x);
  pushHistory(s, x, { kind:'past-join', title:'重入前世山门', text:'你回到前世建立的' + past.name + '。旧日山门仍在，门中弟子却已换了几代。', gains:['重入前世宗门：' + past.name], costs:[] });
  triggerEvent(s, 'past_life_return', { source:'跨世传承' });
  return { ok:true, text:'你重新加入了前世的' + past.name + '。', past:publicPast(past), role:x.politics.playerRole };
}
function rebuildPastSect(s, pastId){
  s = stateNow(s);
  const x = ensure(s);
  if(x.created) return { ok:false, msg:'你已经有自己的宗门' };
  const past = x.legacy.pastSects.find(p => p.id === pastId);
  if(!past) return { ok:false, msg:'没有找到这座前世宗门' };
  if(past.status !== 'fallen') return { ok:false, msg:past.name + '仍在延续，可以直接回去' };
  if(num(s.stones, 0) < 80) return { ok:false, msg:'重立山门需 80 灵石' };
  const snap = past.snapshot || {};
  const profile = Object.assign({ name:past.name + '·重立', title:'重立祖师', badge:(snap.profile && snap.profile.badge) || routeOf(past.route).emblem, motto:(snap.profile && snap.profile.motto) || D.MOTTOS[0], technique:(snap.profile && snap.profile.technique) || routeOf(past.route).technique, alignment:(snap.profile && snap.profile.alignment) || 'neutral', site:(snap.profile && snap.profile.site) || 'qingfeng', recruitStandard:'balanced', route:past.route }, {});
  const res = createSect(s, profile, { cost:80 });
  if(!res.ok) return res;
  const nx = ensure(s);
  nx.legacy.joinedPastId = past.id;
  nx.legacy.dynastyId = String((snap.legacy && snap.legacy.dynastyId) || nx.legacy.dynastyId);
  nx.flags.ashes_reborn = nowMonth(s);
  past.status = 'rebuilt';
  past.prosperity = Math.max(25, past.prosperity);
  nx.legacy.pastSects = nx.legacy.pastSects.filter(p => p.id !== past.id);
  pushHistory(s, nx, { kind:'ashes-reborn', title:'废墟重立', text:'前世' + past.name + '的断碑旁重新立起山门，旧日火种再次燃起。', gains:['重立前世宗门'], costs:['灵石 -80'] });
  triggerEvent(s, 'ashes_reborn', { source:'跨世传承' });
  return { ok:true, text:'前世' + past.name + '在废墟中重立。', past:publicPast(past) };
}
function pastSects(s){
  s = stateNow(s);
  const x = ensure(s);
  return x.legacy.pastSects.map(publicPast);
}

function monthlySectStep(s, x, month){
  recalc(x, s);
  const stats = computeStats(s);
  const gov = GOVERNANCE[x.politics.system] || GOVERNANCE.council;
  const route = routeOf(x.profile.route);
  const site = SITE[x.profile.site] || SITE.qingfeng;
  const upkeepS = Math.max(0, round(stats.upkeep.stones, 0));
  const upkeepP = Math.max(0, round(stats.upkeep.supplies, 0));
  const paidS = Math.min(upkeepS, Math.max(0, round(s.stones, 0)));
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - paidS));
  const paidP = Math.min(upkeepP, Math.max(0, round(x.resources.supplies, 0)));
  x.resources.supplies = Math.max(0, round(x.resources.supplies, 0) - paidP);
  if(paidS < upkeepS || paidP < upkeepP){
    const short = (upkeepS - paidS) + (upkeepP - paidP) * 2;
    Object.keys(x.buildings).forEach(id => {
      const row = x.buildings[id];
      row.condition = clamp(row.condition - (2 + Math.min(8, Math.floor(short / 10))), 0, 100);
      if(row.condition < 35) row.damagedAt = month;
    });
    x.politics.stability = clamp(x.politics.stability - 2, 0, 100);
    x.groups.forEach(g => { g.loyalty = clamp(g.loyalty - 2, 0, 100); });
    if(month - num(x.flags.shortageAt, 0) >= 6){
      x.flags.shortageAt = month;
      pushHistory(s, x, { at:month, kind:'shortage', title:'库房见底', text:'宗门月俸与建筑维护出现缺口，建筑完好度下降，弟子开始不安。', costs:['建筑受损', '稳定 -2'] });
    }
  }
  const prod = stats.production;
  s.stones = Math.max(0, Math.round(num(s.stones, 0) + prod.stones));
  x.resources.supplies += prod.supplies;
  x.resources.herbs += prod.herbs;
  x.resources.ore += prod.ore;
  x.resources.pills += prod.pills;
  x.resources.contribution += prod.contribution;
  x.resources.prestige += prod.prestige;
  x.resources.influence += prod.influence;
  x.resources.research = Math.max(0, round(x.resources.research, 0) + prod.research);
  const cap = populationCap(x);
  let pop = populationOf(x);
  if(pop < cap){
    const growthRate = 0.004 + num(route.advantage.growth, 0) * 0.006 + (x.buildings.quarters ? x.buildings.quarters.level * 0.0008 : 0) + (x.politics.stability > 70 ? 0.002 : 0);
    const add = Math.min(cap - pop, Math.floor(pop * growthRate) + (unit(seedOf(s), 'pop:' + month) < 0.28 ? 1 : 0));
    if(add > 0){
      addGroup(s, x, add, { quality:'normal', role:'外门弟子', loyalty:clamp(50 + num(gov.modifiers.loyalty, 0) * 0.4, 20, 80), avgPotential:clamp(32 + x.rank * 2, 0, 75) });
      pop += add;
    }
  } else if(pop > cap){
    removePopulation(x, pop - cap);
    x.groups.forEach(g => { g.loyalty = clamp(g.loyalty - 2, 0, 100); });
  }
  x.groups.forEach(g => {
    const targetLoyalty = clamp(50 + num(gov.modifiers.loyalty, 0) * 0.7 + num(route.advantage.loyalty, 0) * 35 + (x.buildings.kitchen ? 2 : 0), 20, 92);
    g.loyalty = clamp(g.loyalty + (g.loyalty < targetLoyalty ? 1 : g.loyalty > targetLoyalty ? -1 : 0), 0, 100);
    g.morale = clamp(g.morale + (g.loyalty >= 55 ? 1 : -1), 0, 100);
    if(month % 6 === 0 && g.avgRealm < 10){
      const gain = Math.max(0.1, (g.avgPotential / 100) * (0.35 + stats.bonuses.growth + (x.buildings.lecture ? 0.05 * x.buildings.lecture.level : 0)));
      g.avgRealm = clamp(Math.round((g.avgRealm + gain) * 10) / 10, 0, 10);
    }
    x.resources.contribution += Math.floor(g.count / 120);
  });
  const targetCoreLoyalty = clamp(52 + num(gov.modifiers.loyalty, 0) * 0.7 + num(route.advantage.loyalty, 0) * 35 + stats.bonuses.loyalty, 15, 95);
  x.coreDisciples.forEach(core => {
    if(!core.alive) return;
    if(core.status === '飞升'){ core.loyalty = clamp(core.loyalty + 1, 0, 100); return; }
    if(core.status === '养伤' && unit(seedOf(s), 'heal:' + core.id + ':' + month) < 0.35){ core.status = '在宗'; }
    if(core.status === '在宗'){
      if(month % 12 === 0) core.age += 1;
      const growth = (core.potential * 0.007 + 0.35) * (1 + stats.bonuses.growth + (x.buildings.lecture ? 0.03 * x.buildings.lecture.level : 0) + (x.buildings.stele ? 0.02 * x.buildings.stele.level : 0)) * (0.75 + core.loyalty / 200);
      core.growth = clamp(core.growth + growth, 0, 100);
      if(core.growth >= 100 && core.realm < 16){
        core.realm += 1; core.growth = 0; core.contribution += 12; x.resources.prestige += 1;
        if(core.realm >= 4 && core.role === '外门弟子') core.role = '内门弟子';
        pushHistory(s, x, { at:month, kind:'breakthrough', title:'弟子破境 · ' + core.name, text:core.name + '自行突破至第 ' + (core.realm + 1) + ' 重境界。', gains:[core.name + ' 境界 +1'] });
      }
      core.loyalty = clamp(core.loyalty + (core.loyalty < targetCoreLoyalty ? 1 : core.loyalty > targetCoreLoyalty ? -1 : 0), 0, 100);
      if(core.loyalty < 14 && core.ambition > 70 && unit(seedOf(s), 'defect:' + core.id + ':' + month) < 0.025){
        core.alive = false; core.status = '叛逃';
        pushCap(x.formerDisciples, { id:core.id, personId:core.personId, name:core.name, reason:'叛逃', at:month, loyalty:core.loyalty, realm:core.realm, potential:core.potential, returned:false }, 24);
        pushHistory(s, x, { at:month, kind:'defect', title:'弟子叛逃 · ' + core.name, text:core.name + '带着宗门功法连夜下山，投奔了外敌。', costs:[core.name + ' 叛逃'] });
        if(unit(seedOf(s), 'defect-event:' + month) < 0.5) triggerEvent(s, 'evt_core_betrayal', { source:'弟子叛逃' });
      }
    }
  });
  x.expeditions.forEach(exp => { if(exp.status === 'away' && exp.returnAt <= month) resolveExpedition(s, exp); });
  tickScheduled(s, x, month);
  tickActiveEvents(s, x, month);
  politicsTick(s, x, month);
  if(x.events.active.length < 3 && month - x.events.lastAt >= 2 && unit(seedOf(s), 'auto-event:' + month) < 0.44){
    const pool = availableEvents(s);
    if(pool.length){
      const weighted = pool.slice().sort((a, b) => num(b.weight, 10) - num(a.weight, 10));
      const pickDef = weighted[hash(seedOf(s) + '|event-pick:' + month) % weighted.length];
      triggerEvent(s, pickDef.id, { source:'月度演化' });
    }
  }
  x.modifiers = x.modifiers.map(m => Object.assign({}, m, { months:Math.max(0, m.months - 1) })).filter(m => m.months > 0);
  if(x.goals.active) goalProgress(s, x.goals.active);
  if(month % 6 === 0) syncCompat(s, x);
  x.resources.corruption = x.politics.corruption;
  x.resources.stability = x.politics.stability;
  x.resources.rebellionRisk = x.politics.rebellionRisk;
  x.resources.legitimacy = clamp(x.politics.legitimacy, 0, 100);
  if(x.buildings.vein && month % 12 === 0) x.vein.stability = clamp(x.vein.stability - 1 + (x.buildings.array ? 1 : 0), 20, 100);
  if(month % 12 === 0 && x.buildings.scripture && unit(seedOf(s), 'random-damage:' + month) < 0.08){
    const ids = Object.keys(x.buildings);
    const id = ids[hash(seedOf(s) + '|dmg:' + month) % ids.length];
    if(id && x.buildings[id]){ x.buildings[id].condition = clamp(x.buildings[id].condition - (6 + (month % 7)), 0, 100); x.buildings[id].damagedAt = month; }
  }
  if(x.recovery && num(x.recovery.safeUntil, 0) <= month && x.recovery.status === 'active'){
    x.recovery.status = 'done';
    pushHistory(s, x, { at:month, kind:'recovery', title:'战后喘息', text:'战败后的缓冲期结束，宗门重新开始正常运转。', gains:['恢复常态'] });
  }
}
function tick(s, now){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return 0;
  const target = Math.max(1, round(now, nowMonth(s)));
  if(x.lastTick >= target) return 0;
  const from = x.lastTick + 1;
  const to = Math.min(target, from + 239);
  let changed = 0;
  for(let month = from; month <= to; month++){
    if(x.created) monthlySectStep(s, x, month);
    tickWorld(s, month);
    x.lastTick = month;
    changed++;
  }
  return changed;
}
function advanceMonth(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x) return { ok:false, msg:'没有可推进的命途' };
  const before = nowMonth(s);
  try {
    if(window.V3 && typeof V3.advanceWorldTime === 'function'){
      V3.advanceWorldTime(1, '宗门月度', { deferSave:true, checkLifespan:false });
    } else {
      s.worldMonths = before + 1;
      tick(s, s.worldMonths);
    }
  } catch(_){
    s.worldMonths = before + 1;
    tick(s, s.worldMonths);
  }
  if(nowMonth(s) <= before){ s.worldMonths = before + 1; tick(s, s.worldMonths); }
  return { ok:true, text:'宗门推进一个月。', month:nowMonth(s), months:tick(s, nowMonth(s)) };
}

function ensureStyles(){
  try {
    if(typeof document === 'undefined' || !document.head || document.getElementById('v10SectStyles')) return;
    const style = document.createElement('style');
    style.id = 'v10SectStyles';
    style.textContent = [
      '.v10-sect{--v10-ink:#40382e;--v10-muted:#82786a;--v10-line:#ddd2c0;--v10-paper:#fbf8f1;--v10-green:#3e6b58;--v10-red:#a84c45;font-size:12px;color:var(--v10-ink);line-height:1.55;}',
      '.v10-sect *{box-sizing:border-box;}.v10-sect .v10-hero{display:grid;gap:6px;padding:10px 12px;border:1px solid var(--v10-line);border-radius:12px;background:linear-gradient(135deg,#fbf7ee,#f2ece0);}',
      '.v10-sect .v10-title{display:flex;align-items:center;justify-content:space-between;gap:8px;}.v10-sect .v10-title b{font-size:15px;}.v10-sect .v10-badge{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#8b5b2d;color:#fff;font-size:13px;}',
      '.v10-sect .v10-tabs{display:flex;gap:4px;overflow:auto;padding:7px 0;scrollbar-width:none;}.v10-sect .v10-tabs::-webkit-scrollbar{display:none;}.v10-sect .v10-tab{white-space:nowrap;border:1px solid var(--v10-line);border-radius:999px;background:#fff;padding:5px 9px;font-size:11px;color:var(--v10-muted);}',
      '.v10-sect .v10-tab.on{background:var(--v10-green);border-color:var(--v10-green);color:#fff;}.v10-sect .v10-card{padding:10px;border:1px solid var(--v10-line);border-radius:12px;background:#fff;margin-bottom:8px;}',
      '.v10-sect .v10-card h3{margin:0 0 5px;font-size:13px;}.v10-sect .v10-meta{font-size:11px;color:var(--v10-muted);}.v10-sect .v10-row{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:5px 0;border-top:1px dashed #eee6d9;font-size:11.5px;}.v10-sect .v10-row:first-of-type{border-top:0;}',
      '.v10-sect .v10-row b{font-weight:600;}.v10-sect .v10-row>span:last-child{text-align:right;color:var(--v10-muted);}.v10-sect .v10-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;}',
      '.v10-sect .v10-btn{border:1px solid var(--v10-line);border-radius:8px;background:#fff;color:var(--v10-ink);padding:5px 8px;font-size:11px;}.v10-sect .v10-btn.primary{background:var(--v10-green);border-color:var(--v10-green);color:#fff;}.v10-sect .v10-btn.danger{color:var(--v10-red);border-color:#d8aaa6;}.v10-sect .v10-btn:disabled{opacity:.45;}',
      '.v10-sect .v10-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}.v10-sect .v10-stat{border:1px solid #e8dfd0;border-radius:9px;padding:6px 7px;background:#faf7f1;}.v10-sect .v10-stat small{display:block;color:var(--v10-muted);font-size:10px;}.v10-sect .v10-stat b{font-size:12px;}',
      '.v10-sect .v10-bar{height:5px;border-radius:4px;background:#ece5d9;overflow:hidden;margin-top:3px;}.v10-sect .v10-bar i{display:block;height:100%;background:var(--v10-green);}.v10-sect .v10-graph{width:100%;height:auto;border:1px solid var(--v10-line);border-radius:12px;background:#f7f3ea;}',
      '.v10-sect .v10-event{border-left:3px solid #b08a4a;padding:7px 9px;background:#fbf6ea;border-radius:8px;margin-bottom:7px;}.v10-sect .v10-event b{display:block;}.v10-sect .v10-choice{display:block;text-align:left;width:100%;margin-top:5px;border:1px solid #dfd0b7;border-radius:8px;padding:6px 8px;background:#fff;font-size:11px;}',
      '.v10-sect .v10-form{display:grid;gap:7px;}.v10-sect .v10-form label{display:grid;gap:3px;font-size:11px;color:var(--v10-muted);}.v10-sect input,.v10-sect select,.v10-sect textarea{width:100%;border:1px solid var(--v10-line);border-radius:8px;padding:7px 8px;background:#fff;color:var(--v10-ink);font:inherit;}',
      '@media(max-width:460px){.v10-sect .v10-grid{grid-template-columns:1fr;}}'
    ].join('\n');
    document.head.appendChild(style);
  } catch(_){}
}
function statBox(label, value){ return '<div class="v10-stat"><small>' + esc(label) + '</small><b>' + esc(value) + '</b></div>'; }
function barHtml(value, max){
  const pct = max > 0 ? clamp(Math.round(value / max * 100), 0, 100) : 0;
  return '<div class="v10-bar"><i style="width:' + pct + '%"></i></div>';
}
function creationHtml(s, x){
  const routes = D.ROUTES.map(r => '<option value="' + r.id + '"' + (r.id === x.profile.route ? ' selected' : '') + '>' + esc(r.name) + ' · ' + esc(r.desc) + '</option>').join('');
  const sites = D.SITES.map(r => '<option value="' + r.id + '">' + esc(r.name) + '（灵脉 ' + r.vein + ' · 土地 ' + r.land + '）</option>').join('');
  const aligns = D.ALIGNMENTS.map(r => '<option value="' + r.id + '">' + esc(r.name) + ' · ' + esc(r.desc) + '</option>').join('');
  const standards = D.RECRUIT_STANDARDS.map(r => '<option value="' + r.id + '">' + esc(r.name) + ' · ' + esc(r.desc) + '</option>').join('');
  return '<section class="v10-sect" id="v10SectPanel" data-v10panel="sect"><div class="v10-hero"><div class="v10-title"><b>散修立宗 · 开山门</b><span class="v10-meta">立山契 120 灵石</span></div>' +
    '<div class="v10-meta">你以一介散修身份开山立宗。名字、祖训、功法、立场、选址与收徒标准都由你亲自决定；十种路线会带来不同建筑、特殊弟子与长期玩法。</div></div>' +
    '<div class="v10-card"><div class="v10-form">' +
    '<label>宗门名称<input data-v10-field="name" maxlength="16" placeholder="例如：归元宗"></label>' +
    '<label>宗门称号<input data-v10-field="title" maxlength="12" placeholder="例如：开山祖师"></label>' +
    '<label>宗门徽章<select data-v10-field="badge">' + D.BADGES.map(b => '<option value="' + b + '">' + b + '</option>').join('') + '</select></label>' +
    '<label>开山祖训<input data-v10-field="motto" maxlength="48" value="大道同行，宗门不弃一人。"></label>' +
    '<label>宗门功法<input data-v10-field="technique" maxlength="24" placeholder="例如：太初剑经"></label>' +
    '<label>宗门立场<select data-v10-field="alignment">' + aligns + '</select></label>' +
    '<label>宗门选址<select data-v10-field="site">' + sites + '</select></label>' +
    '<label>招收弟子标准<select data-v10-field="recruitStandard">' + standards + '</select></label>' +
    '<label>宗门发展方向<select data-v10-field="route">' + routes + '</select></label>' +
    '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10sect="create">立下山门</button></div></div></div>' +
    '<div class="v10-meta">低阶宗门可通过奇遇、外交与经营逆袭：灵脉品质、土地容量、建筑组合、路线专属行动和外部盟友都会改变上限。</div></section>';
}
function overviewHtml(s, x){
  const stats = computeStats(s);
  const next = D.RANKS[x.rank + 1];
  const rankCard = '<div class="v10-card"><h3>宗门地位 · ' + esc(D.RANKS[x.rank].name) + '</h3>' +
    '<div class="v10-grid">' + statBox('弟子', stats.population + ' / ' + stats.populationCap) + statBox('核心弟子', stats.coreCount + ' / ' + MAX_CORES) + statBox('战力', stats.power) + statBox('防御', stats.defense) + statBox('灵脉倍率', '×' + stats.veinMultiplier) + statBox('月产灵石', stats.production.stones) + '</div>' +
    (next ? '<div class="v10-meta" style="margin-top:6px">下一阶：' + esc(next.name) + ' · 声望 ' + x.resources.prestige + ' / ' + next.prestige + ' · 建筑 ' + stats.builtCount + ' / ' + next.buildings + ' · 核心 ' + stats.coreCount + ' / ' + next.core + ' · 人口 ' + stats.population + ' / ' + next.population + '</div>' + barHtml(Math.min(100, x.resources.prestige / Math.max(1, next.prestige) * 100), 100) : '<div class="v10-meta">诸天霸主，山门已至极巅。</div>') +
    '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10sect="promote">冲击下一品阶</button><button type="button" class="v10-btn" data-v10sect="advanceMonth">推进一月</button><button type="button" class="v10-btn" data-v10sect="routeAction">' + esc(routeOf(x.profile.route).unique.name) + '</button></div></div>';
  const eventCard = '<div class="v10-card"><h3>眼前急事</h3>' + (x.events.active.length ? x.events.active.map(e => {
    const def = EVENT[e.eventId];
    if(!def) return '';
    return '<div class="v10-event"><b>' + esc(def.title) + '</b><div>' + esc(def.text) + '</div>' + def.options.map(o => '<button type="button" class="v10-choice" data-v10sect="resolveEvent" data-uid="' + esc(e.uid) + '" data-option="' + esc(o.id) + '"><b>' + esc(o.label) + '</b><br>' + esc(o.text) + '</button>').join('') + '</div>';
  }).join('') : '<div class="v10-meta">山门暂时平静。每两月左右，新的宗门事件会找上门。</div>') + '</div>';
  const routeCard = '<div class="v10-card"><h3>' + esc(routeOf(x.profile.route).name) + ' · ' + esc(routeOf(x.profile.route).technique) + '</h3><div class="v10-meta">' + esc(routeOf(x.profile.route).desc) + '</div>' +
    '<div class="v10-meta">专属建筑：' + esc((buildingOf(routeOf(x.profile.route).specialBuilding) || {}).name || '') + ' · 专属弟子：' + esc(routeOf(x.profile.route).specialDisciple.name) + '</div>' +
    '<div class="v10-meta">路线行动：' + esc(routeOf(x.profile.route).unique.name) + ' · ' + esc(routeOf(x.profile.route).unique.desc) + '</div></div>';
  const recent = x.history.slice(-5).reverse().map(h => '<div class="v10-row"><b>' + esc(h.title) + '</b><span>第 ' + h.at + ' 月 · ' + esc(h.text || '') + '</span></div>').join('');
  return rankCard + eventCard + routeCard + '<div class="v10-card"><h3>宗门近事</h3>' + (recent || '<div class="v10-meta">山门刚立，尚无大事。</div>') + '</div>';
}
function buildHtml(s, x){
  const stats = computeStats(s);
  const route = x.profile.route;
  const defs = D.BUILDINGS.filter(def => !def.route || def.route === route || x.flags['unlock:' + def.id]);
  const combos = D.BUILDING_COMBOS.map(c => '<div class="v10-row"><b>' + esc(c.name) + (x.combos.indexOf(c.id) >= 0 ? ' · 已激活' : '') + '</b><span>' + esc(c.desc) + '</span></div>').join('');
  const rows = defs.map(def => {
    const row = x.buildings[def.id];
    const check = row ? upgradeCheck(s, def.id) : buildCheck(s, def.id);
    const cost = row ? check.cost : check.cost;
    const costText = cost ? ('灵石 ' + (cost.stones || 0) + ' · 物资 ' + (cost.supplies || 0) + (cost.contribution ? ' · 贡献 ' + cost.contribution : '')) : '';
    const action = row
      ? '<button type="button" class="v10-btn" data-v10sect="upgrade" data-id="' + def.id + '"' + (check.ok ? '' : ' disabled') + '>升级</button>' +
        '<button type="button" class="v10-btn" data-v10sect="repair" data-id="' + def.id + '"' + (row.condition >= 100 ? ' disabled' : '') + '>修缮</button>' +
        '<button type="button" class="v10-btn" data-v10sect="buildingEvent" data-id="' + def.id + '">特殊事件</button>' +
        (def.unique ? '' : '<button type="button" class="v10-btn danger" data-v10sect="dismantle" data-id="' + def.id + '">拆除</button>')
      : '<button type="button" class="v10-btn primary" data-v10sect="build" data-id="' + def.id + '"' + (check.ok ? '' : ' disabled') + '>建造</button>';
    return '<div class="v10-row"><b>' + esc(def.name) + (row ? ' Lv.' + row.level + ' · 完好 ' + row.condition + '%' : ' · 未建') + '</b><span>' + esc(def.desc) + '<br>' + (row ? costText : (check.msg || costText)) + '<div class="v10-actions">' + action + '</div></span></div>';
  }).join('');
  return '<div class="v10-card"><h3>山门布局与灵脉</h3><div class="v10-grid">' + statBox('土地', stats.landUsed + ' / ' + stats.landCapacity) + statBox('灵脉品质', x.vein.quality + ' 品 · 开发 ' + x.vein.grade + ' 阶') + statBox('灵脉稳定', x.vein.stability + '%') + statBox('建筑数量', stats.builtCount + ' / ' + D.BUILDINGS.length) + '</div>' +
    '<div class="v10-actions"><button type="button" class="v10-btn" data-v10sect="upgradeVein">开发灵脉</button></div><div class="v10-meta">建筑有真实维护成本、土地占用、完好度与组合增益；资源不足会先损伤建筑与人心。</div></div>' +
    '<div class="v10-card"><h3>组合增益</h3>' + combos + '</div><div class="v10-card"><h3>可规划建筑</h3>' + rows + '</div>';
}
function disciplesHtml(s, x){
  const groups = x.groups.length ? x.groups.map(g => '<div class="v10-row"><b>' + esc(g.role) + ' · ' + g.count + ' 人</b><span>均境 ' + g.avgRealm + ' · 忠诚 ' + g.loyalty + ' · 潜力 ' + g.avgPotential + '</span></div>').join('') : '<div class="v10-meta">暂无普通弟子分组。</div>';
  const cores = x.coreDisciples.length ? x.coreDisciples.map(d => {
    const actions = d.alive && d.status === '在宗' ? '<button type="button" class="v10-btn" data-v10sect="trainCore" data-id="' + esc(d.id) + '">指点</button>' +
      '<button type="button" class="v10-btn" data-v10sect="expedition" data-id="' + esc(d.id) + '">外出历练</button>' +
      '<button type="button" class="v10-btn" data-v10sect="appointElder" data-id="' + esc(d.id) + '">任命长老</button>' +
      '<button type="button" class="v10-btn" data-v10sect="grantFief" data-id="' + esc(d.id) + '">外放开宗</button>' +
      '<button type="button" class="v10-btn" data-v10sect="ascendCore" data-id="' + esc(d.id) + '">飞升</button>' +
      '<button type="button" class="v10-btn danger" data-v10sect="dismissCore" data-id="' + esc(d.id) + '">逐出</button>' : '';
    return '<div class="v10-card"><div class="v10-row"><b>' + esc(d.name) + ' · ' + esc(d.role) + '</b><span>' + esc(d.root) + ' · ' + esc(d.talent) + ' · 第 ' + (d.realm + 1) + ' 重 · 潜力 ' + d.potential + '<br>忠诚 ' + d.loyalty + ' · 野心 ' + d.ambition + ' · 状态 ' + esc(d.status) + ' · 目标：' + esc(d.goal) + '</span></div><div class="v10-actions">' + actions + '</div></div>';
  }).join('') : '<div class="v10-meta">暂无核心弟子，先召开招募大会。</div>';
  const cands = x.candidates.length ? x.candidates.map(c => '<div class="v10-row"><b>' + esc(c.name) + ' · ' + esc(c.qualityName) + '</b><span>' + esc(c.root) + ' · ' + esc(c.talent) + ' · 潜力 ' + c.potential + '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10sect="recruitCandidate" data-id="' + esc(c.id) + '">收入核心</button></div></span></div>').join('') : '<div class="v10-meta">暂无候选弟子，可召开招募大会。</div>';
  return '<div class="v10-card"><h3>千人宗门 · 分组模拟</h3>' + groups + '<div class="v10-meta">普通弟子按分组结算；核心弟子独立成长、历练、背叛、开宗与飞升。当前人口 ' + populationOf(x) + ' / ' + populationCap(x) + '。</div>' +
    '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10sect="holdRecruitment">召开招募大会</button><button type="button" class="v10-btn" data-v10sect="recruitMass">广纳 20 名外门</button><button type="button" class="v10-btn" data-v10sect="assessment">内门考核</button><button type="button" class="v10-btn" data-v10sect="electChief">首席选举</button><button type="button" class="v10-btn" data-v10sect="appointSaint">册立圣子/圣女</button></div></div>' +
    '<div class="v10-card"><h3>核心弟子</h3>' + cores + '</div><div class="v10-card"><h3>招募候选</h3>' + cands + '</div>';
}
function politicsHtml(s, x){
  const govs = D.GOVERNANCE.map(g => '<button type="button" class="v10-btn ' + (x.politics.system === g.id ? 'primary' : '') + '" data-v10sect="setGovernance" data-id="' + g.id + '">' + esc(g.name) + '</button>').join('');
  const factions = x.factions.length ? x.factions.map(f => '<div class="v10-row"><b>' + esc(f.name) + ' · ' + esc(f.ideology) + '</b><span>影响 ' + f.influence + ' · 忠诚 ' + f.loyalty + ' · 野心 ' + f.ambition + ' · 成员 ' + f.members + '<div class="v10-actions"><button type="button" class="v10-btn" data-v10sect="patronizeFaction" data-id="' + f.id + '">扶持</button><button type="button" class="v10-btn danger" data-v10sect="purgeFaction" data-id="' + f.id + '">清洗</button></div></span></div>').join('') : '<div class="v10-meta">暂无派系。</div>';
  const elders = x.elders.length ? x.elders.map(e => '<div class="v10-row"><b>' + esc(e.name) + ' · ' + esc(e.office) + '</b><span>忠诚 ' + e.loyalty + ' · 战力 ' + e.power + ' <button type="button" class="v10-btn danger" data-v10sect="removeElder" data-id="' + esc(e.id) + '">免职</button></span></div>').join('') : '<div class="v10-meta">长老会暂无在任长老。</div>';
  const laws = [['merit','贤能功勋制'],['lineage','血裔继承制'],['elder','长老推举制'],['strength','强者继位制'],['appointment','宗主指定制']].map(l => '<button type="button" class="v10-btn ' + (x.politics.successionLaw === l[0] ? 'primary' : '') + '" data-v10sect="setSuccessionLaw" data-id="' + l[0] + '">' + l[1] + '</button>').join('');
  return '<div class="v10-card"><h3>治理制度</h3><div class="v10-meta">当前：' + esc((GOVERNANCE[x.politics.system] || {}).name) + ' · ' + esc((GOVERNANCE[x.politics.system] || {}).desc) + '</div><div class="v10-actions">' + govs + '</div>' +
    '<div class="v10-grid" style="margin-top:7px">' + statBox('稳定', x.politics.stability) + statBox('腐败', x.politics.corruption) + statBox('叛乱风险', x.politics.rebellionRisk) + statBox('合法性', x.politics.legitimacy) + '</div>' +
    '<div class="v10-actions"><button type="button" class="v10-btn" data-v10sect="auditSect">清查账目</button><button type="button" class="v10-btn" data-v10sect="mediateFactions">调停派系</button><button type="button" class="v10-btn" data-v10sect="handleRebellion" data-choice="negotiate">处置叛乱</button></div></div>' +
    '<div class="v10-card"><h3>宗内派系</h3>' + factions + '</div><div class="v10-card"><h3>长老会</h3>' + elders + '</div>' +
    '<div class="v10-card"><h3>继承与退位</h3><div class="v10-meta">继承法度：' + esc(x.politics.successionLaw) + ' · 继承人：' + esc((x.coreDisciples.find(d => d.id === x.politics.heirId) || {}).name || '未立') + ' · 当前身份：' + esc(x.politics.playerRole) + '</div><div class="v10-actions">' + laws + '<button type="button" class="v10-btn primary" data-v10sect="abdicate" data-mode="retire">退位为太上长老</button><button type="button" class="v10-btn" data-v10sect="abdicate" data-mode="hidden">退居幕后老祖</button>' + (x.politics.retired ? '<button type="button" class="v10-btn" data-v10sect="takeBackPower">重新掌权</button>' : '') + '</div></div>';
}
function diplomacyHtml(s, x){
  const w = ensureWorld(x, s);
  const targets = Object.keys(w.factions).filter(id => id !== 'player' && w.factions[id].alive).sort((a, b) => {
    const ra = x.diplomacy.relations[a], rb = x.diplomacy.relations[b];
    const va = ra ? Math.abs(ra.relation) + (ra.ally ? 100 : 0) + (ra.status === 'vassal' ? 80 : 0) : 0;
    const vb = rb ? Math.abs(rb.relation) + (rb.ally ? 100 : 0) + (rb.status === 'vassal' ? 80 : 0) : 0;
    return vb - va || w.factions[b].power - w.factions[a].power;
  }).slice(0, 28);
  const rows = targets.map(id => {
    const f = w.factions[id], r = relationOf(s, id, true);
    return '<div class="v10-row"><b>' + esc(f.name) + ' · ' + esc(f.typeName) + '</b><span>关系 ' + r.relation + ' · ' + esc(r.status) + ' · 战力 ' + f.power + '<div class="v10-actions">' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="envoy">遣使</button>' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="alliance">结盟</button>' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="vassalize">纳附</button>' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="tribute">索贡</button>' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="truce">停战</button>' +
      '<button type="button" class="v10-btn" data-v10sect="diplomacy" data-target="' + id + '" data-action="exchange">换资源</button>' +
      '<button type="button" class="v10-btn danger" data-v10sect="diplomacy" data-target="' + id + '" data-action="declareWar">宣战</button></div></span></div>';
  }).join('');
  return '<div class="v10-card"><h3>诸天势力关系图</h3>' + diplomacyGraphSvg(s) + '<div class="v10-meta">绿线为同盟，紫线为附庸，红线为战争；节点大小与颜色代表类型，所有节点都在逐月自行行动。</div></div>' +
    '<div class="v10-card"><h3>外交使节</h3><div class="v10-meta">关系、盟约、附庸、保护、威胁、联姻、纳贡、停战与资源交换都会留下长期后果。</div>' + rows + '</div>';
}
function worldHtml(s, x){
  const summary = worldSummary(s);
  const top = summary.top.map(f => '<div class="v10-row"><b>' + esc(f.name) + ' · ' + esc(f.type) + '</b><span>战力 ' + f.power + ' · 领地 ' + f.territory + ' · ' + esc(worldName(f.worldId)) + '</span></div>').join('');
  const recent = summary.recent.map(h => '<div class="v10-row"><b>' + esc(h.title) + '</b><span>第 ' + h.at + ' 月 · ' + esc(h.text) + '</span></div>').join('');
  return '<div class="v10-card"><h3>天下局势</h3><div class="v10-grid">' + statBox('存活势力', summary.alive + ' / ' + summary.total) + statBox('累计战争', summary.stats.wars) + statBox('覆灭', summary.stats.extinctions) + statBox('新起/分裂', summary.stats.births) + statBox('平均稳定', summary.stats.avgStability) + statBox('天下总战力', summary.stats.totalPower) + '</div><div class="v10-meta">当前世界演化至第 ' + summary.month + ' 月。其他势力会扩张、招才、建造、结盟、背盟、开战、吞并与分裂。</div></div>' +
    '<div class="v10-card"><h3>天下强权</h3>' + top + '</div><div class="v10-card"><h3>天下局势记录</h3>' + (recent || '<div class="v10-meta">尚无记录。</div>') + '</div>';
}
function eventsHtml(s, x){
  const active = x.events.active.length ? x.events.active.map(e => {
    const def = EVENT[e.eventId];
    if(!def) return '';
    return '<div class="v10-event"><b>' + esc(def.title) + ' · ' + esc(def.category) + '</b><div>' + esc(def.text) + '</div>' + def.options.map(o => '<button type="button" class="v10-choice" data-v10sect="resolveEvent" data-uid="' + esc(e.uid) + '" data-option="' + esc(o.id) + '"><b>' + esc(o.label) + '</b><br>' + esc(o.text) + '</button>').join('') + '</div>';
  }).join('') : '<div class="v10-meta">当前没有待处理事件。</div>';
  const hist = x.events.history.slice(-12).reverse().map(h => '<div class="v10-row"><b>' + esc(h.title) + ' · ' + esc(h.label) + '</b><span>第 ' + h.at + ' 月 · ' + esc(h.text) + '</span></div>').join('');
  return '<div class="v10-card"><h3>待处理宗门事件</h3>' + active + '<div class="v10-meta">共 ' + D.SECT_EVENTS.length + ' 个专属事件；每个处置都会留下即时效果与长期后果。</div></div><div class="v10-card"><h3>事件纪事</h3>' + (hist || '<div class="v10-meta">尚无事件记录。</div>') + '</div>';
}
function goalsHtml(s, x){
  const rows = D.ULTIMATE_GOALS.map(g => {
    const progress = x.goals.completed.indexOf(g.id) >= 0 ? { pct:100, ready:false, unmet:[], metric:g.target, stages:5 } : goalProgress(s, g.id);
    return '<div class="v10-card"><div class="v10-row"><b>' + esc(g.name) + (x.goals.active === g.id ? ' · 当前宏愿' : '') + (x.goals.completed.indexOf(g.id) >= 0 ? ' · 已完成' : '') + '</b><span>' + progress.pct + '%<br>' + esc(g.desc) + '</span></div>' + barHtml(progress.pct, 100) +
      '<div class="v10-meta">筹备 ' + progress.stages + ' / 5 · 指标 ' + progress.metric + ' / ' + g.target + (progress.unmet.length ? ' · ' + esc(progress.unmet.slice(0, 2).join('；')) : '') + '</div>' +
      '<div class="v10-actions"><button type="button" class="v10-btn" data-v10sect="setGoal" data-id="' + g.id + '">设为宏愿</button><button type="button" class="v10-btn primary" data-v10sect="launchGoal" data-id="' + g.id + '">推进大计</button><button type="button" class="v10-btn" data-v10sect="completeGoal" data-id="' + g.id + '">完成宏愿</button></div></div>';
  }).join('');
  return '<div class="v10-card"><h3>诸天争霸 · 超后期</h3><div class="v10-actions"><button type="button" class="v10-btn primary" data-v10sect="ascendSect">举宗飞升</button><button type="button" class="v10-btn" data-v10sect="establishUpperBranch">建立上界分宗</button><button type="button" class="v10-btn" data-v10sect="collectOffering">收取诸界供奉</button><button type="button" class="v10-btn" data-v10sect="heavenlyCouncil">推动诸天议会</button></div><div class="v10-meta">上界总坛：' + esc((x.legacy.upperRealm && x.legacy.upperRealm.name) || '未立') + ' · 分支 ' + x.legacy.branches.length + ' 处 · 议会推动 ' + x.legacy.councilPassed + ' 次</div></div>' + rows;
}
function legacyHtml(s, x){
  const past = x.legacy.pastSects.length ? x.legacy.pastSects.map(p => '<div class="v10-row"><b>' + esc(p.name) + ' · ' + esc(p.rankTitle) + '</b><span>' + esc({ flourishing:'繁荣', stable:'平稳', declining:'衰败', fallen:'覆灭', rebuilt:'重立' }[p.status] || p.status) + ' · 繁荣 ' + p.prosperity + ' · 继承人 ' + esc(p.heir) + '<div class="v10-actions">' + (p.status === 'fallen' ? '<button type="button" class="v10-btn primary" data-v10sect="rebuildPast" data-id="' + esc(p.id) + '">废墟重立</button>' : '<button type="button" class="v10-btn primary" data-v10sect="joinPast" data-id="' + esc(p.id) + '">重入前世山门</button>') + '</div></span></div>').join('') : '<div class="v10-meta">还没有前世宗门记录。准备转世时，当前山门会被封存并继续演化。</div>';
  return '<div class="v10-card"><h3>跨世传承</h3><div class="v10-meta">前世宗门不会随转世冻结：可能继续繁荣、平稳、衰败或覆灭。下一世可以重新加入，也可以在废墟上重立。</div><div class="v10-actions"><button type="button" class="v10-btn" data-v10sect="prepareReincarnation">封存当前宗门</button></div></div><div class="v10-card"><h3>前世宗门</h3>' + past + '</div>';
}
function panelHtml(s){
  s = stateNow(s);
  if(!s) return '';
  const x = ensure(s);
  if(!x) return '';
  if(!x.created) return creationHtml(s, x);
  const tabs = [['overview','总览'],['build','建设'],['disciples','弟子'],['politics','政治'],['diplomacy','外交'],['world','天下'],['events','事件'],['goals','诸天'],['legacy','传承']];
  const tab = tabs.some(t => t[0] === x.ui.tab) ? x.ui.tab : 'overview';
  const body = { overview:overviewHtml, build:buildHtml, disciples:disciplesHtml, politics:politicsHtml, diplomacy:diplomacyHtml, world:worldHtml, events:eventsHtml, goals:goalsHtml, legacy:legacyHtml }[tab](s, x);
  return '<section class="v10-sect" id="v10SectPanel" data-v10panel="sect">' +
    '<div class="v10-hero"><div class="v10-title"><b><span class="v10-badge">' + esc(x.profile.badge) + '</span> ' + esc(x.profile.name) + ' · ' + esc(D.RANKS[x.rank].name) + '</b><span class="v10-meta">' + esc(x.profile.title) + '</span></div>' +
    '<div class="v10-meta">“' + esc(x.profile.motto) + '” · ' + esc(routeOf(x.profile.route).name) + ' · ' + esc((ALIGNMENT[x.profile.alignment] || {}).name || '中立') + ' · 第 ' + nowMonth(s) + ' 月</div></div>' +
    '<nav class="v10-tabs">' + tabs.map(t => '<button type="button" class="v10-tab ' + (tab === t[0] ? 'on' : '') + '" data-v10tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</nav>' + body + '</section>';
}
function refresh(s){
  try {
    if(typeof document === 'undefined') return;
    const body = document.querySelector('#modalRoot .modal-body[data-v10panel="sect"]');
    if(!body) return;
    const top = body.scrollTop;
    body.innerHTML = panelHtml(s);
    body.scrollTop = top;
  } catch(_){}
}
function openPanel(s){
  s = s || stateNow();
  if(!s) return false;
  if(typeof window.openModal !== 'function') return false;
  ensureStyles();
  const html = panelHtml(s);
  if(!html) return false;
  try {
    window.openModal('<div class="modal-head"><h2>宗门经营 · 山门霸业</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v10panel="sect">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起宗门</button></div>', false);
    return true;
  } catch(_){ return false; }
}
function fieldValue(root, name){
  const el = root && root.querySelector ? root.querySelector('[data-v10-field="' + name + '"]') : null;
  return el ? String(el.value == null ? '' : el.value).trim() : '';
}
function handleClick(ev){
  const target = ev && ev.target;
  const tabEl = target && target.closest ? target.closest('[data-v10tab]') : null;
  if(tabEl){
    const s = stateNow();
    if(s && s.v10Sect){
      s.v10Sect.ui = s.v10Sect.ui || {};
      s.v10Sect.ui.tab = tabEl.getAttribute('data-v10tab') || 'overview';
      refresh(s);
    }
    return;
  }
  const el = target && target.closest ? target.closest('[data-v10sect]') : null;
  if(!el || el.disabled) return;
  if(ev.preventDefault){ ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
  const s = stateNow();
  if(!s) return;
  const act = el.getAttribute('data-v10sect') || '';
  const id = el.getAttribute('data-id') || '';
  let res = null;
  try {
    if(act === 'create'){
      const scope = el.closest && el.closest('.modal-body') ? el.closest('.modal-body') : document;
      res = createSect(s, {
        name:fieldValue(scope, 'name'), title:fieldValue(scope, 'title'), badge:fieldValue(scope, 'badge'), motto:fieldValue(scope, 'motto'),
        technique:fieldValue(scope, 'technique'), alignment:fieldValue(scope, 'alignment'), site:fieldValue(scope, 'site'),
        recruitStandard:fieldValue(scope, 'recruitStandard'), route:fieldValue(scope, 'route')
      });
    } else if(act === 'advanceMonth') res = advanceMonth(s);
    else if(act === 'promote') res = promote(s);
    else if(act === 'routeAction') res = routeAction(s);
    else if(act === 'build') res = buildBuilding(s, id);
    else if(act === 'upgrade') res = upgradeBuilding(s, id);
    else if(act === 'repair') res = repairBuilding(s, id);
    else if(act === 'dismantle') res = dismantleBuilding(s, id);
    else if(act === 'buildingEvent') res = triggerBuildingEvent(s, id);
    else if(act === 'upgradeVein') res = upgradeVein(s);
    else if(act === 'resolveEvent') res = resolveEvent(s, el.getAttribute('data-uid') || '', el.getAttribute('data-option') || '');
    else if(act === 'holdRecruitment') res = holdRecruitment(s);
    else if(act === 'recruitCandidate') res = recruitCandidate(s, id);
    else if(act === 'recruitMass') res = recruit(s, { count:20 });
    else if(act === 'trainCore') res = trainCore(s, id, 'growth');
    else if(act === 'expedition') res = sendExpedition(s, id, 'ruin');
    else if(act === 'appointElder') res = appointElder(s, id, '');
    else if(act === 'removeElder') res = removeElder(s, id);
    else if(act === 'grantFief') res = grantFief(s, id);
    else if(act === 'ascendCore') res = ascendCore(s, id);
    else if(act === 'dismissCore') res = dismissCore(s, id);
    else if(act === 'assessment') res = holdAssessment(s);
    else if(act === 'electChief') res = electChief(s);
    else if(act === 'appointSaint') res = appointSaint(s);
    else if(act === 'setGovernance') res = setGovernance(s, id);
    else if(act === 'patronizeFaction') res = patronizeFaction(s, id);
    else if(act === 'purgeFaction') res = purgeFaction(s, id);
    else if(act === 'auditSect') res = auditSect(s);
    else if(act === 'mediateFactions') res = mediateFactions(s);
    else if(act === 'setSuccessionLaw') res = setSuccessionLaw(s, id);
    else if(act === 'designateHeir') res = designateHeir(s, id);
    else if(act === 'abdicate') res = abdicate(s, el.getAttribute('data-mode') || 'retire', '');
    else if(act === 'takeBackPower') res = takeBackPower(s);
    else if(act === 'handleRebellion') res = handleRebellion(s, el.getAttribute('data-choice') || 'negotiate');
    else if(act === 'diplomacy') res = diplomacy(s, el.getAttribute('data-target') || '', el.getAttribute('data-action') || 'envoy', { resource:el.getAttribute('data-resource') || 'supplies', qty:5, direction:el.getAttribute('data-direction') || 'sell' });
    else if(act === 'setGoal') res = setGoal(s, id);
    else if(act === 'launchGoal') res = launchGoalProject(s, id);
    else if(act === 'completeGoal') res = completeGoal(s, id);
    else if(act === 'ascendSect') res = ascendSect(s);
    else if(act === 'establishUpperBranch') res = establishUpperBranch(s, '');
    else if(act === 'collectOffering') res = collectOffering(s);
    else if(act === 'heavenlyCouncil') res = heavenlyCouncil(s, '界门公约');
    else if(act === 'prepareReincarnation') res = prepareReincarnation(s);
    else if(act === 'joinPast') res = joinPastSect(s, id);
    else if(act === 'rebuildPast') res = rebuildPastSect(s, id);
  } catch(err){ res = { ok:false, msg:String(err && err.message || err) }; }
  if(res && typeof window.toast === 'function'){ try { window.toast(res.ok ? (res.text || '已办妥') : (res.msg || '未能办成')); } catch(_){} }
  try { if(typeof window.saveState === 'function') window.saveState(); } catch(_){}
  refresh(s);
  try { if(typeof window.__v6AfterAction === 'function') window.__v6AfterAction(); } catch(_){}
}
function visible(s){
  s = stateNow(s);
  const x = ensure(s);
  return !!(x && x.created);
}
function promote(s){
  s = stateNow(s);
  const x = ensure(s);
  if(!x || !x.created) return { ok:false, msg:'山门尚未建立' };
  const next = D.RANKS[x.rank + 1];
  if(!next) return { ok:false, msg:'宗门已是诸天霸主' };
  const stats = computeStats(s);
  const lack = [];
  if(x.resources.prestige < next.prestige) lack.push('声望 ' + x.resources.prestige + ' / ' + next.prestige);
  if(stats.builtCount < next.buildings) lack.push('建筑 ' + stats.builtCount + ' / ' + next.buildings);
  if(stats.coreCount < next.core) lack.push('核心弟子 ' + stats.coreCount + ' / ' + next.core);
  if(stats.population < next.population) lack.push('弟子 ' + stats.population + ' / ' + next.population);
  if(stats.maxCoreRealm < next.realm) lack.push('核心最高境界需第 ' + (next.realm + 1) + ' 重');
  if(lack.length) return { ok:false, msg:'晋升条件未满：' + lack.join('；'), lack };
  x.rank += 1;
  x.resources.prestige += 10;
  x.resources.influence += 5;
  x.land.capacity += 2;
  recalc(x, s);
  pushHistory(s, x, { kind:'promote', title:'宗门晋升 · ' + next.name, text:x.profile.name + '晋为' + next.name + '，山门气运与诸宗态度随之改变。', gains:['宗门品阶：' + next.name, '声望 +10', '影响力 +5'] });
  echo(s, 'v10_rank_' + next.id, '宗门晋升', x.profile.name + '晋为' + next.name + '，山门气象焕然一新。', 8);
  syncCompat(s, x);
  return { ok:true, text:'宗门晋升为' + next.name + '。', rank:x.rank, title:next.name };
}
function wrapReincarnation(){
  const S = window.V34Systems || (window.V3 && window.V3.v4);
  if(!S || typeof S.reincarnateV4 !== 'function' || S.reincarnateV4.__v10SectWrapped) return;
  const orig = S.reincarnateV4;
  const wrapped = function(){
    let old = null, snapshot = null;
    try {
      old = stateNow();
      if(old && old.v10Sect && old.v10Sect.created) snapshot = prepareReincarnation(old).snapshot;
    } catch(_){}
    const res = orig.apply(this, arguments);
    try {
      const next = stateNow();
      if(snapshot && next && next !== old) applyReincarnationLegacy(next, snapshot, {});
      else if(snapshot && next && next === old){
        const carry = next.v10Sect;
        if(carry && carry.legacy) carry.legacy.pendingRebirth = snapshot;
      }
    } catch(_){}
    return res;
  };
  wrapped.__v10SectWrapped = true;
  S.reincarnateV4 = wrapped;
  if(window.V3 && window.V3.v4 && window.V3.v4 !== S) window.V3.v4.reincarnateV4 = wrapped;
}
function boot(){
  try { ensureStyles(); } catch(_){}
  try { if(typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', handleClick, true); } catch(_){}
  try {
    if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
      V55Clock.registerStage('age', function(ctx){ const st = ctx && ctx.s; if(st && st.created) tick(st, st.worldMonths); }, 'v10-sect-tick');
    }
  } catch(_){}
  wrapReincarnation();
}
if(typeof document !== 'undefined'){
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

window.V10Sect = {
  version:VERSION, data:D, RANKS:D.RANKS, ROUTES:D.ROUTES, BUILDINGS:D.BUILDINGS, BUILDING_COMBOS:D.BUILDING_COMBOS,
  GOVERNANCE:D.GOVERNANCE, ULTIMATE_GOALS:D.ULTIMATE_GOALS, SECT_EVENTS:D.SECT_EVENTS, WORLD_FACTIONS:D.WORLD_FACTIONS,
  ensure, tick, tickWorld, simulateWorld, visible, panelHtml, openPanel, computeStats, worldGraph, worldSummary, diplomacyGraph,
  canFound, createSect, validateProfile, promote, buildCheck, buildBuilding, upgradeCheck, upgradeBuilding, repairBuilding,
  dismantleBuilding, damageBuilding, triggerBuildingEvent, upgradeVein, routeAction,
  holdRecruitment, recruit, recruitCandidate, dismissCore, trainCore, sendExpedition, holdAssessment, electChief,
  appointSaint, grantFief, ascendCore, callForAid,
  triggerEvent, resolveEvent, availableEvents, applyEffects,
  ensureFactions, setGovernance, patronizeFaction, formFaction, purgeFaction, mediateFactions, auditSect,
  appointElder, removeElder, setSuccessionLaw, designateHeir, abdicate, takeBackPower, handleRebellion,
  relationOf, diplomacy, diplomacyAction:diplomacy, diplomacyTick, diplomacyGraphSvg,
  goalProgress, setGoal, launchGoalProject, completeGoal,
  ascendSect, establishUpperBranch, collectOffering, heavenlyCouncil,
  prepareReincarnation, evolvePastSect, applyReincarnationLegacy, joinPastSect, rebuildPastSect, pastSects,
  advanceMonth, syncCompat, syncPerson, handleClick
};
})();





