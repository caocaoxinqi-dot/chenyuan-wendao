(function(){
'use strict';
const V3 = window.V3 || {};
function hash(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function h01(s, key){ return hash(String((s && s.worldSeed) || 'seed') + '|v8|' + String(key || '')) / 4294967296; }
function seedOf(s){ return String((s && s.v6Life && s.v6Life.seed) || (s && s.worldSeed) || 'seed'); }
function unit(seed, key){ return hash(String(seed) + '|' + String(key)) / 4294967296; }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : d; }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function nowMonth(s){ return Math.max(1, Math.round(num(s && s.worldMonths, 1))); }
function trimEnd(list, max){ if(Array.isArray(list) && list.length > max) list.splice(0, list.length - max); return list; }
function trimStart(list, max){ if(Array.isArray(list) && list.length > max) list.length = max; return list; }
function obj(v){ return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function objectGet(o, k){ return o && typeof o === 'object' ? o[k] : undefined; }
function arr(v){ return Array.isArray(v) ? v : []; }
function found(s, key){ try { return !!(window.V6Discovery && V6Discovery.isFound(s, key)); } catch(_){ return false; } }
function worldDef(id){ try { return window.V7Cosmos && V7Cosmos.world ? V7Cosmos.world(id) : null; } catch(_){ return null; } }
function worldName(id){ const d = worldDef(id); return d ? d.name : '本界'; }
function pushCap(list, row, max, front){
  if(front) list.unshift(row); else list.push(row);
  if(list.length > max) { if(front) list.length = max; else list.splice(0, list.length - max); }
}
function stateNow(s){ return s || (typeof state !== 'undefined' ? state : null); }
function jsonClone(v){ try { return JSON.parse(JSON.stringify(v)); } catch(_){ return {}; } }
let basePriceHook = null;

const CHAIN_TERMS = {
  expired:{ stones:15, heart:2, rep:-3 },
  abandon:{ stones:20, heart:3, rep:-4 }
};
const chainActionDepth = typeof WeakMap === 'function' ? new WeakMap() : null;
function chainTermsCopy(){ return { expired:jsonClone(CHAIN_TERMS.expired), abandon:jsonClone(CHAIN_TERMS.abandon) }; }

function ensureChains(s){
  if(!s.v8Chains || typeof s.v8Chains !== 'object' || Array.isArray(s.v8Chains)) s.v8Chains = { active:[], history:[], seq:0, lastArmAt:0 };
  const c = s.v8Chains;
  if(!Array.isArray(c.active)) c.active = [];
  if(!Array.isArray(c.history)) c.history = [];
  if(!Array.isArray(c.recent)) c.recent = [];
  c.seq = Math.max(0, Math.round(num(c.seq, 0)));
  c.lastArmAt = Math.max(0, Math.round(num(c.lastArmAt, 0)));
  c.active = c.active.filter(x => x && typeof x === 'object' && x.status === 'active').slice(-3);
  trimEnd(c.history, 40);
  trimEnd(c.recent, 40);
  c.active.forEach(x => {
    x.stage = clamp(Math.round(num(x.stage, 1)), 1, 9);
    x.totalStages = clamp(Math.round(num(x.totalStages, 3)), 3, 5);
    x.dueAt = Math.max(1, Math.round(num(x.dueAt, nowMonth(s) + 4)));
    if(!Array.isArray(x.folds)) x.folds = [];
    if(!Array.isArray(x.tags)) x.tags = [];
    if(!Array.isArray(x.branchHistory)) x.branchHistory = [];
    if(!x.context || typeof x.context !== 'object' || Array.isArray(x.context)) x.context = {};
    if(typeof x.context.locId !== 'string') x.context.locId = '';
    if(!x.commitment || typeof x.commitment !== 'object' || Array.isArray(x.commitment)){
      const legacyAccepted = x.accepted === true || num(x.acceptedAt, 0) > 0;
      const at = Math.max(1, Math.round(num(x.createdAt, nowMonth(s))));
      x.commitment = {
        accepted:legacyAccepted,
        state:legacyAccepted ? 'accepted' : 'offered',
        offeredAt:at,
        acceptedAt:legacyAccepted ? Math.max(1, Math.round(num(x.acceptedAt, at))) : 0,
        via:'legacy',
        migrated:true,
        riskAcknowledged:legacyAccepted,
        deadline:Math.max(1, Math.round(num(x.dueAt, nowMonth(s) + 4))),
        terms:chainTermsCopy()
      };
    }else{
      x.commitment.accepted = x.commitment.accepted === true;
      if(x.commitment.state !== 'accepted' && x.commitment.state !== 'offered') x.commitment.state = x.commitment.accepted ? 'accepted' : 'offered';
      if(!x.commitment.terms || typeof x.commitment.terms !== 'object' || Array.isArray(x.commitment.terms)) x.commitment.terms = chainTermsCopy();
      x.commitment.deadline = Math.max(1, Math.round(num(x.commitment.deadline, num(x.dueAt, nowMonth(s) + 4))));
    }
  });
  return c;
}

function ensureObjectives(s){
  if(!s.v8Objectives || typeof s.v8Objectives !== 'object' || Array.isArray(s.v8Objectives)) s.v8Objectives = { deferred:[], dismissed:[], history:[], seq:0 };
  const o = s.v8Objectives;
  if(!Array.isArray(o.deferred)) o.deferred = [];
  if(!Array.isArray(o.dismissed)) o.dismissed = [];
  if(!Array.isArray(o.history)) o.history = [];
  o.seq = Math.max(0, Math.round(num(o.seq, 0)));
  o.deferred = o.deferred.filter(x => x && typeof x === 'object').slice(-24);
  o.dismissed = o.dismissed.filter(x => x && typeof x === 'object').slice(-30);
  trimEnd(o.history, 30);
  return o;
}

function ensurePolitics(s){
  if(!s.v8Politics || typeof s.v8Politics !== 'object' || Array.isArray(s.v8Politics)) s.v8Politics = { worlds:{}, history:[], lastMonth:0, seq:0 };
  const p = s.v8Politics;
  if(!p.worlds || typeof p.worlds !== 'object' || Array.isArray(p.worlds)) p.worlds = {};
  if(!Array.isArray(p.history)) p.history = [];
  p.lastMonth = Math.max(0, Math.round(num(p.lastMonth, 0)));
  p.seq = Math.max(0, Math.round(num(p.seq, 0)));
  trimEnd(p.history, 80);
  const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
  worlds.forEach((def, wi) => {
    let row = p.worlds[def.id];
    if(!row || typeof row !== 'object' || Array.isArray(row)) row = p.worlds[def.id] = { factions:[], government:'', tax:0, embargo:0, lastActionAt:0 };
    if(!Array.isArray(row.factions)) row.factions = [];
    if(row.factions.length < 2){
      const names = (def.factions || []).slice(0, 2);
      while(names.length < 2) names.push(def.name + (names.length ? '·二脉' : '·一脉'));
      row.factions = names.map((name, i) => ({
        id:def.id + '_f' + i, name, relation:Math.round((unit(seedOf(s), 'pol-rel:' + def.id + ':' + i) * 20) - 6),
        reputation:0, wanted:0, identity:'外来者', grudge:0,
        ally:(i + 1) % 2, monthlyAction:'', lastActionAt:0
      }));
    }
    row.factions = row.factions.slice(0, 3);
    row.factions.forEach((f, i) => {
      if(typeof f.id !== 'string') f.id = def.id + '_f' + i;
      if(typeof f.name !== 'string') f.name = (def.factions && def.factions[i]) || (def.name + '势力' + (i + 1));
      f.relation = clamp(Math.round(num(f.relation, 0)), -100, 100);
      f.reputation = clamp(Math.round(num(f.reputation, 0)), -100, 100);
      f.wanted = clamp(Math.round(num(f.wanted, 0)), 0, 9);
      if(typeof f.identity !== 'string') f.identity = '外来者';
      f.grudge = Math.max(0, Math.round(num(f.grudge, 0)));
      f.ally = clamp(Math.round(num(f.ally, (i + 1) % row.factions.length)), 0, row.factions.length - 1);
      if(typeof f.monthlyAction !== 'string') f.monthlyAction = '';
      f.lastActionAt = Math.max(0, Math.round(num(f.lastActionAt, 0)));
    });
    if(typeof row.government !== 'string' || !row.government) row.government = row.factions[0] ? row.factions[0].name : def.name;
    row.tax = clamp(Math.round(num(row.tax, 0)), 0, 30);
    row.embargo = Math.max(0, Math.round(num(row.embargo, 0)));
    row.lastActionAt = Math.max(0, Math.round(num(row.lastActionAt, 0)));
  });
  return p;
}

function ensureTrade(s){
  if(!s.v8Trade || typeof s.v8Trade !== 'object' || Array.isArray(s.v8Trade)) s.v8Trade = { worlds:{}, inventory:{}, warehouse:12, contracts:[], history:[], lastTick:0, seq:0, known:{} };
  const t = s.v8Trade;
  if(!t.worlds || typeof t.worlds !== 'object' || Array.isArray(t.worlds)) t.worlds = {};
  if(!t.inventory || typeof t.inventory !== 'object' || Array.isArray(t.inventory)) t.inventory = {};
  if(!t.known || typeof t.known !== 'object' || Array.isArray(t.known)) t.known = {};
  if(!Array.isArray(t.contracts)) t.contracts = [];
  if(!Array.isArray(t.history)) t.history = [];
  t.warehouse = clamp(Math.round(num(t.warehouse, 12)), 4, 80);
  t.lastTick = Math.max(0, Math.round(num(t.lastTick, 0)));
  t.seq = Math.max(0, Math.round(num(t.seq, 0)));
  trimEnd(t.history, 60);
  trimEnd(t.contracts, 12);
  const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
  worlds.forEach(def => {
    let w = t.worlds[def.id];
    if(!w || typeof w !== 'object' || Array.isArray(w)) w = t.worlds[def.id] = { stock:{}, demand:{}, bias:0, visitedAt:0 };
    if(!w.stock || typeof w.stock !== 'object' || Array.isArray(w.stock)) w.stock = {};
    if(!w.demand || typeof w.demand !== 'object' || Array.isArray(w.demand)) w.demand = {};
    (def.resources || []).forEach((res, ri) => {
      w.stock[res] = clamp(Math.round(num(w.stock[res], 4 + Math.floor(unit(seedOf(s), 'stock:' + def.id + ':' + res) * 9) + ri)), 0, 99);
      w.demand[res] = clamp(Math.round(num(w.demand[res], 2 + Math.floor(unit(seedOf(s), 'demand:' + def.id + ':' + res) * 6))), 0, 99);
    });
    w.bias = clamp(num(w.bias, 0), -0.35, 0.45);
    w.visitedAt = Math.max(0, Math.round(num(w.visitedAt, 0)));
  });
  Object.keys(t.inventory).forEach(k => { t.inventory[k] = clamp(Math.round(num(t.inventory[k], 0)), 0, 999); if(!t.inventory[k]) delete t.inventory[k]; });
  const cosmos = s.v7Cosmos;
  if(cosmos && cosmos.visited){
    Object.keys(cosmos.visited).forEach(id => { if(worldDef(id)) t.known[id] = Math.max(t.known[id] || 0, 1); });
  }
  return t;
}

const SYSTEM_KEYS = ['dao','armory','cave','alchemy','cosmos'];
function systemTouch(s){
  const out = { dao:0, armory:0, cave:0, alchemy:0, cosmos:0 };
  const d = s.v7Dao || {};
  out.dao = Object.keys(obj(d.scriptures)).length * 2 + Object.values(obj(d.fragments)).reduce((a,x) => a + Math.min(2, num(x,0)), 0);
  const a = s.v7Armory || {};
  out.armory = Math.min(3, num(a.forgeStage, 0)) * 2 + Object.keys(obj(a.blueprints)).length + (Object.values(obj(a.materials)).some(x => num(x,0) > 0) ? 1 : 0);
  const c = s.v7Cave || {};
  out.cave = (c.worldId ? 2 : 0) + arr(c.plots).filter(Boolean).length + arr(c.beasts).length * 2 + arr(c.residents).length + arr(c.facilities).length;
  const al = s.v7Alchemy || {};
  out.alchemy = Object.keys(obj(al.recipes)).length * 2 + num(al.quality, 0) + num(al.branch ? 1 : 0, 0);
  const co = s.v7Cosmos || {};
  out.cosmos = Object.keys(obj(co.visited)).length * 2 + (num(Object.keys(obj(s.v55Story && s.v55Story.causal)).length, 0) > 0 ? 1 : 0);
  return out;
}

function ensureBuild(s){
  if(!s.v8Build || typeof s.v8Build !== 'object' || Array.isArray(s.v8Build)) s.v8Build = { active:'', engaged:false, locked:false, scores:{}, resonance:[], history:[], switchedAt:0 };
  const b = s.v8Build;
  if(!b.scores || typeof b.scores !== 'object' || Array.isArray(b.scores)) b.scores = {};
  if(!Array.isArray(b.resonance)) b.resonance = [];
  if(!Array.isArray(b.history)) b.history = [];
  if(typeof b.active !== 'string') b.active = '';
  b.locked = !!b.locked;
  b.engaged = !!b.engaged;
  b.switchedAt = Math.max(0, Math.round(num(b.switchedAt, 0)));
  trimEnd(b.history, 20);
  if(!BUILDS.some(x => x.id === b.active)){
    const scores = computeBuildScores(s);
    const top = BUILDS.slice().sort((x, y) => (scores[y.id] || 0) - (scores[x.id] || 0) || BUILDS.indexOf(x) - BUILDS.indexOf(y))[0];
    b.active = top ? top.id : 'sword';
  }
  b.scores = computeBuildScores(s);
  b.resonance = computeResonance(s, b);
  return b;
}

function ensureCombat(s){
  if(!s.v8Combat || typeof s.v8Combat !== 'object' || Array.isArray(s.v8Combat)) s.v8Combat = { recon:null, history:[], last:null, injuredUntil:0, seq:0, settled:{}, current:null };
  const c = s.v8Combat;
  if(!Array.isArray(c.history)) c.history = [];
  if(!c.settled || typeof c.settled !== 'object' || Array.isArray(c.settled)) c.settled = {};
  c.injuredUntil = Math.max(0, Math.round(num(c.injuredUntil, 0)));
  c.seq = Math.max(0, Math.round(num(c.seq, 0)));
  trimEnd(c.history, 30);
  Object.keys(c.settled).forEach(k => { c.settled[k] = Math.max(0, Math.round(num(c.settled[k], 0))); });
  const keys = Object.keys(c.settled);
  if(keys.length > 40) keys.slice(0, keys.length - 40).forEach(k => delete c.settled[k]);
  return c;
}

function ensureBonds(s){
  if(!s.v8Bonds || typeof s.v8Bonds !== 'object' || Array.isArray(s.v8Bonds)) s.v8Bonds = { people:{}, history:[], seq:0, lastMonth:0 };
  const b = s.v8Bonds;
  if(!b.people || typeof b.people !== 'object' || Array.isArray(b.people)) b.people = {};
  if(!Array.isArray(b.history)) b.history = [];
  b.seq = Math.max(0, Math.round(num(b.seq, 0)));
  b.lastMonth = Math.max(0, Math.round(num(b.lastMonth, 0)));
  trimEnd(b.history, 60);
  Object.keys(b.people).forEach(k => {
    const p = b.people[k];
    if(!p || typeof p !== 'object') return;
    if(!Number.isFinite(Number(p.relationScore))) p.relationScore = num(p.relation, 0);
    p.relation = num(p.relationScore, 0);
  });
  return b;
}

function ensureLegacy(s){
  if(!s.v8Legacy || typeof s.v8Legacy !== 'object' || Array.isArray(s.v8Legacy)) s.v8Legacy = { ledger:null, history:[], selected:[], inherited:[], pending:null, seq:0 };
  const l = s.v8Legacy;
  if(!Array.isArray(l.history)) l.history = [];
  if(!Array.isArray(l.selected)) l.selected = [];
  if(!Array.isArray(l.inherited)) l.inherited = [];
  l.selected = l.selected.filter(x => typeof x === 'string').slice(0, 2);
  l.inherited = l.inherited.filter(x => typeof x === 'string').slice(-8);
  if(l.pending && typeof l.pending === 'object' && !Array.isArray(l.pending)){
    if(Array.isArray(l.pending.oldBonds)) l.pending.oldBonds = l.pending.oldBonds.filter(x => x && typeof x === 'object').slice(0, 8);
  } else l.pending = null;
  l.seq = Math.max(0, Math.round(num(l.seq, 0)));
  trimEnd(l.history, 12);
  return l;
}

function ensureCodex(s){
  if(!s.v8Codex || typeof s.v8Codex !== 'object' || Array.isArray(s.v8Codex)) s.v8Codex = { entries:{}, history:[], lastMigrateAt:0 };
  const c = s.v8Codex;
  if(!c.entries || typeof c.entries !== 'object' || Array.isArray(c.entries)) c.entries = {};
  if(!Array.isArray(c.history)) c.history = [];
  c.lastMigrateAt = Math.max(0, Math.round(num(c.lastMigrateAt, 0)));
  trimEnd(c.history, 80);
  return c;
}

function ensureFlow(s){
  if(!s.v8Flow || typeof s.v8Flow !== 'object' || Array.isArray(s.v8Flow)) s.v8Flow = { closed:false, firstLoopDone:false, steps:{}, history:[], trace:[], signature:'', completions:0 };
  const f = s.v8Flow;
  if(!f.steps || typeof f.steps !== 'object' || Array.isArray(f.steps)) f.steps = {};
  ['discover','choice','cost','reward','echo'].forEach(k => { f.steps[k] = arr(f.steps[k]).filter(Boolean).slice(-16); });
  if(!Array.isArray(f.history)) f.history = [];
  if(!Array.isArray(f.trace)) f.trace = [];
  f.closed = !!f.closed;
  f.firstLoopDone = !!f.firstLoopDone;
  f.completions = Math.max(0, Math.round(num(f.completions, 0)));
  f.tickMonth = Math.max(0, Math.round(num(f.tickMonth, 0)));
  trimEnd(f.history, 20); trimEnd(f.trace, 100);
  return f;
}

const BUILDS = [
  { id:'sword', name:'剑修', tag:'剑意', desc:'以剑心、剑器与青冥法则相合，擅长破甲连击。', power:1.14, guard:1.0, worldDiscount:0.04, systemDiscount:0.05, move:'断流连斩', cost:'气血 -3' },
  { id:'alchemy', name:'丹修', tag:'丹火', desc:'丹炉、灵植与药性相济，续航与丹品更强。', power:1.04, guard:1.07, worldDiscount:0.03, systemDiscount:0.12, move:'丹火回春', cost:'丹毒 +1' },
  { id:'armory', name:'器修', tag:'器魂', desc:'神兵与界域器材共鸣，破防与锻造更稳。', power:1.12, guard:1.03, worldDiscount:0.04, systemDiscount:0.1, move:'器魂破甲', cost:'灵石 -8' },
  { id:'body', name:'体修', tag:'气血', desc:'肉身、凶界与神兵铸体，耐打且越战越勇。', power:1.1, guard:1.16, worldDiscount:0.02, systemDiscount:0.04, move:'燃血硬撼', cost:'气血 -6' },
  { id:'talisman', name:'符阵', tag:'阵纹', desc:'以帝经、设施和洞天布阵，控场与守御见长。', power:1.08, guard:1.11, worldDiscount:0.03, systemDiscount:0.08, move:'阵纹锁敌', cost:'灵力 -10' },
  { id:'beast', name:'御兽', tag:'灵契', desc:'灵宠、古林与住民同心，借势围猎。', power:1.09, guard:1.06, worldDiscount:0.05, systemDiscount:0.06, move:'万灵合围', cost:'灵草 -1' },
  { id:'karma', name:'因果', tag:'旧账', desc:'以因果、轮回与幽冥法则换势，险中取利。', power:1.13, guard:1.02, worldDiscount:0.03, systemDiscount:0.07, move:'逆命一掷', cost:'心魔 +2' },
  { id:'star', name:'星象', tag:'星辉', desc:'借星斗、时序与帝经观势，善用界域法则。', power:1.11, guard:1.08, worldDiscount:0.05, systemDiscount:0.09, move:'星斗倒卷', cost:'寿元一月' }
];
const BUILD_BY_ID = {};
BUILDS.forEach(x => { BUILD_BY_ID[x.id] = x; });

function buildScores(s){
  const out = {};
  BUILDS.forEach(b => { out[b.id] = 0; });
  const add = (id, n) => { if(out[id] !== undefined) out[id] += n; };
  const d = s.v7Dao || {};
  const scriptures = obj(d.scriptures);
  Object.keys(scriptures).forEach(id => {
    if(id === 'jiwu') add('sword', 5);
    else if(id === 'taichu') add('star', 4), add('talisman', 2);
    else if(id === 'chaos') add('body', 4), add('armory', 2);
    else if(id === 'xingchen') add('star', 5);
    else if(id === 'taixu') add('talisman', 5);
    else if(id === 'changsheng') add('alchemy', 5), add('body', 1);
    else if(id === 'wuliang') add('beast', 4), add('alchemy', 1);
    else if(id === 'samsara') add('karma', 5), add('star', 1);
  });
  const arm = s.v7Armory || {};
  Object.keys(obj(arm.blueprints)).forEach(k => {
    if(k === 'sword') add('sword', 5);
    else if(k === 'blade' || k === 'spear') add('body', 4), add('armory', 2);
    else if(k === 'staff') add('alchemy', 3), add('talisman', 3);
    else if(k === 'mirror') add('karma', 3), add('talisman', 2);
    else if(k === 'bell') add('beast', 3), add('star', 2);
  });
  if(num(arm.forgeStage, 0) > 0) add('armory', 3 + Math.min(3, num(arm.forgeStage, 0)));
  const al = s.v7Alchemy || {};
  Object.keys(obj(al.recipes)).forEach(k => {
    if(k === 'qi' || k === 'heal' || k === 'yanshou') add('alchemy', 2);
    else if(k === 'pojie') add('body', 2), add('sword', 1);
    else if(k === 'qingxin') add('karma', 2), add('talisman', 1);
    else if(k === 'tiansuan') add('star', 3), add('karma', 1);
    else add('alchemy', 2);
  });
  if(al.branch === '丹道正途') add('alchemy', 2);
  if(al.branch === '丹道偏锋') add('karma', 2);
  const cave = s.v7Cave || {};
  add('beast', arr(cave.beasts).length * 3);
  add('alchemy', arr(cave.plants || cave.plots).filter(Boolean).length);
  add('talisman', arr(cave.facilities).length * 3);
  if(cave.worldId === 'qingming') add('sword', 2);
  if(cave.worldId === 'mofa' || cave.worldId === 'shikong') add('star', 2);
  if(cave.worldId === 'honghuang' || cave.worldId === 'wudao') add('body', 2);
  const cos = s.v7Cosmos || {};
  const visited = obj(cos.visited);
  Object.keys(visited).forEach(id => {
    if(id === 'qingming' || id === 'wudao') add('sword', 3);
    if(id === 'yaogu') add('beast', 3);
    if(id === 'xingxu' || id === 'shikong') add('star', 3);
    if(id === 'huangquan' || id === 'xuwang') add('karma', 3);
    if(id === 'taichu' || id === 'mofa') add('star', 2), add('talisman', 1);
    if(id === 'wugou' || id === 'haiyang') add('alchemy', 3);
    if(id === 'jiashi') add('armory', 3);
    if(id === 'honghuang') add('body', 3);
  });
  const style = s.v34 && s.v34.battleStyle;
  if(style === 'sword') add('sword', 5);
  if(style === 'body') add('body', 5);
  if(style === 'devour') add('karma', 4), add('beast', 1);
  if(style === 'array') add('talisman', 5);
  if(arr(s.v34 && s.v34.arts).length) add('body', 2), add('beast', 1);
  if(num(s.permaAtk, 0) > 0) add('body', 1);
  const legacy = s.v8Legacy && arr(s.v8Legacy.inherited);
  if(legacy && legacy.indexOf('dao_scar') >= 0) add('karma', 3);
  if(legacy && legacy.indexOf('old_relic') >= 0) add('armory', 3);
  if(legacy && legacy.indexOf('fragment') >= 0) add('star', 3);
  if(Object.keys(out).every(k => out[k] === 0)){ add('sword', 4); add('talisman', 2); }
  return out;
}
function computeBuildScores(s){ return buildScores(s); }
function buildResonance(s, stateRow){
  const scores = stateRow && stateRow.scores || computeBuildScores(s);
  const touch = systemTouch(s);
  const active = BUILD_BY_ID[stateRow && stateRow.active] || BUILDS[0];
  const rows = [];
  const pair = (a, b, name, desc, key) => {
    if((touch[a] >= 2 || (active && active.id === a)) && (touch[b] >= 2 || (active && active.id === b))){
      rows.push({ id:key, name, desc, source:a + '+' + b, power:1.06, discount:0.04 });
    }
  };
  pair('dao','armory','经器同鸣','帝经借神兵器纹落招，破甲与器纹更稳。','res_dao_armory');
  pair('alchemy','cave','炉田相生','灵田所出直达丹炉，成丹与收获各增一分。','res_alchemy_cave');
  pair('armory','cosmos','界材入炉','界域器材与炉火相认，行情与锻造同受其利。','res_armory_cosmos');
  pair('dao','cave','道法养灵','帝经余韵入洞天，灵宠与灵植更易长成。','res_dao_cave');
  pair('dao','alchemy','丹经互证','经义校正火候，丹品更稳。','res_dao_alchemy');
  pair('cave','cosmos','诸天灵契','界域气候与洞天相连，远行有灵宠相助。','res_cave_cosmos');
  const same = Object.keys(touch).filter(k => touch[k] >= 5);
  same.forEach(k => {
    const labels = { dao:'三经同源', armory:'三器同源', cave:'三灵同源', alchemy:'三丹同源', cosmos:'三界同源' };
    rows.push({ id:'triple_' + k, name:labels[k] || '三源共鸣', desc:'同一系统的积累越过门槛，形成被动共鸣。', source:k, power:1.07, discount:0.03 });
  });
  if(!rows.length && scores && (scores[active.id] || 0) >= 5){
    rows.push({ id:'build_' + active.id, name:active.name + '·本命', desc:active.desc, source:active.id, power:1.05, discount:0.03 });
  }
  const seen = {};
  return rows.filter(x => !seen[x.id] && (seen[x.id] = true)).slice(0, 6);
}
function computeResonance(s, row){
  const r = row || (s.v8Build || {});
  if(!r.scores || !Object.keys(r.scores).length) r.scores = computeBuildScores(s);
  if(!BUILD_BY_ID[r.active]) r.active = 'sword';
  return buildResonance(s, r);
}

function ensureAll(s){
  s = stateNow(s);
  if(!s || !s.created) return null;
  ensureChains(s);
  ensureObjectives(s);
  ensurePolitics(s);
  ensureTrade(s);
  ensureBuild(s);
  ensureCombat(s);
  ensureBonds(s);
  ensureLegacy(s);
  ensureCodex(s);
  ensureFlow(s);
  return s;
}

function chainFolds(s, tpl, total){
  const situations = tpl && Array.isArray(tpl.situation) ? tpl.situation : [];
  const labels = ['追索旧线', '截断后手', '把局翻面', '逼出真主', '收束因果'];
  const obstacles = ['对方先一步封路', '旧约反噬，旁人也来讨账', '盟友临阵改口', '真主握着你的一段旧因', '时限压到眼前'];
  const rows = [];
  for(let i = 0; i < total; i++){
    const sit = situations[i % Math.max(1, situations.length)] || [];
    const seedKey = (tpl && tpl.id || 'chain') + ':' + i;
    rows.push({
      title:labels[i],
      goal:sit[1] ? String(sit[1]).slice(0, 34) : '把这条线推到能收手的地方',
      obstacle:obstacles[i % obstacles.length],
      cost:['灵石 -8', '心魔 +1', '气血 -4', '声望 -2'][Math.floor(unit(seedOf(s), seedKey + ':cost') * 4)],
      branches:['upgrade','counter','betray','pivot','converge']
    });
  }
  return rows;
}
function chainAccepted(row){
  if(!row) return false;
  if(row.commitment && typeof row.commitment === 'object') return row.commitment.accepted === true;
  return row.accepted === true || num(row.acceptedAt, 0) > 0;
}
function chainTerms(row, kind){
  const key = kind === 'abandon' ? 'abandon' : 'expired';
  const base = CHAIN_TERMS[key];
  const t = row && row.commitment && row.commitment.terms;
  const pick = (v, d) => (v === undefined || v === null || v === '' || !isFinite(Number(v))) ? d : Number(v);
  return {
    stones:Math.max(0, Math.round(pick(t && t.stones, base.stones))),
    heart:Math.max(0, Math.round(pick(t && t.heart, base.heart))),
    rep:Math.round(pick(t && t.rep, base.rep))
  };
}
function chainRiskText(row, kind){
  const t = chainTerms(row, kind || 'expired');
  const parts = [];
  if(t.stones) parts.push('灵石 -' + t.stones);
  if(t.heart) parts.push('心魔 +' + t.heart);
  if(t.rep) parts.push('声望 ' + (t.rep > 0 ? '+' : '') + t.rep);
  return (kind === 'abandon' ? '放弃已接委托' : '接受后超时') + '：' + (parts.join(' · ') || '无额外代价');
}
function chainContext(s){
  const counts = (s.v7Farm || s.v7Plot || {});
  return {
    worldId:(s.v7Cosmos && s.v7Cosmos.currentWorldId) || (s.v7Cosmos && s.v7Cosmos.routes && s.v7Cosmos.routes.slice(-1)[0]) || '',
    locId:String(s.currentLoc || ''),
    faction:(s.v6Sect && s.v6Sect.sectId) || (s.sect && s.sect !== 'wanderer' ? s.sect : ''),
    npc:(arr(s.npcs).find(n => n && n.met && n.alive) || {}).name || '',
    threadId:(arr(counts.threads).slice(-1)[0] || {}).id || ''
  };
}
function chainOfferKey(tplId, ctx){
  const c = ctx || {};
  return [String(tplId || ''), String(c.worldId || ''), String(c.locId || ''), String(c.npc || ''), String(c.threadId || '')].join('|');
}
function chainTemplateIdOf(row){ return String(row && (row.templateId || row.id) || ''); }
function chainRecentBlocked(ch, tplId, ctx, now){
  const key = chainOfferKey(tplId, ctx);
  const list = arr(ch.recent);
  for(let i = list.length - 1; i >= 0; i--){
    const r = list[i];
    if(!r) continue;
    if(num(r.at, 0) === now && (r.key === key || r.templateId === tplId)) return true;
    if(r.key === key && now - num(r.at, 0) < 12) return true;
    if(r.templateId === tplId && now - num(r.at, 0) < 3) return true;
  }
  return false;
}
function canCreateChainOffer(s, ch, tplId, ctx, now){
  if(!tplId) return false;
  if(ch.active.some(x => x && chainTemplateIdOf(x) === tplId)) return false;
  if(chainRecentBlocked(ch, tplId, ctx, now)) return false;
  return true;
}
function rememberChainOutcome(s, row, action){
  const ch = ensureChains(s);
  if(!ch) return;
  pushCap(ch.recent, {
    key:chainOfferKey(chainTemplateIdOf(row), row.context),
    templateId:chainTemplateIdOf(row),
    at:nowMonth(s),
    action:action,
    id:row.id
  }, 40, false);
}
function chooseOfferTemplate(s, ch, now){
  const plot = window.V7Plot;
  if(!plot) return null;
  const ctx = chainContext(s);
  const ok = t => { try { return !plot.available || plot.available(s, t); } catch(_){ return false; } };
  try {
    const picked = plot.pickFor ? plot.pickFor(s, 'v8chain:' + now) : null;
    if(picked && ok(picked) && canCreateChainOffer(s, ch, picked.id, ctx, now)) return picked;
  } catch(_){}
  const pool = arr(plot.ALL).filter(t => t && t.id && ok(t) && canCreateChainOffer(s, ch, t.id, ctx, now));
  if(!pool.length) return null;
  let total = 0;
  const rows = pool.map(t => {
    let w = 8;
    try { w = plot.weightOf ? plot.weightOf(s, t) : (t.weight || 8); } catch(_){}
    w = Math.max(0.01, num(w, 8));
    total += w;
    return { t, w };
  });
  let roll = unit(seedOf(s), 'v8chain-alt:' + now + ':' + ch.seq) * total;
  for(const r of rows){ roll -= r.w; if(roll <= 0) return r.t; }
  return rows[rows.length - 1].t;
}
function createChainRow(s, opts){
  opts = opts || {};
  const ch = ensureChains(s);
  if(!ch || ch.active.length >= 3) return null;
  const now = nowMonth(s);
  const force = !!opts.force;
  if(!force && now - ch.lastArmAt < 3) return null;
  const accept = opts.accept === true;
  let tpl = opts.tpl || null;
  if(!tpl){
    const plot = window.V7Plot;
    try {
      if(plot && plot.pickFor) tpl = plot.pickFor(s, 'v8chain:' + now);
      if(!tpl && plot && plot.ALL && plot.ALL.length) tpl = plot.ALL[hash(seedOf(s) + '|' + ch.seq) % plot.ALL.length];
    } catch(_){}
  }
  if(!tpl && !opts.overrideTemplateId) return null;
  const context = opts.context || chainContext(s);
  const templateId = String(opts.overrideTemplateId || (tpl && tpl.id) || 'chain');
  const existing = ch.active.find(x => x && chainTemplateIdOf(x) === templateId && x.status === 'active');
  if(existing) return existing;
  if(!opts.skipDedupe && !canCreateChainOffer(s, ch, templateId, context, now)) return null;
  const total = 3 + (hash(seedOf(s) + '|v8-total|' + now + '|' + ch.seq) % 3);
  const folds = chainFolds(s, tpl || { id:templateId, situation:[] }, total);
  const seedKey = seedOf(s) + ':' + ch.seq + ':' + now;
  const id = 'ch_' + (ch.seq + 1) + '_' + now;
  const dueAt = now + 3 + Math.floor(unit(seedOf(s), seedKey + ':due') * 6);
  const title = String(opts.overrideTitle || (tpl && tpl.title) || '未竟之事') + (context.worldId && !opts.overrideTitle ? ' · ' + worldName(context.worldId) : '');
  const terms = chainTermsCopy();
  const risk = chainRiskText(null, 'expired');
  const row = {
    id, title, source:String(opts.source || (tpl && tpl.cat) || '因果'), templateId, context,
    stage:1, totalStages:total, folds, createdAt:now, updatedAt:now, dueAt,
    current:{
      goal:folds[0].goal, obstacle:folds[0].obstacle,
      cost:folds[0].cost + (accept ? '' : '（未接受不扣；接受后违约：灵石 -15 · 声望 -3 · 心魔 +2）'),
      branches:folds[0].branches.slice()
    },
    rewardHint:'灵石 +16 · 道痕 +1 · 关联系统材料',
    failureHint:accept ? '灵石 -15 · 声望 -3 · 心魔 +2' : '未接受不扣；接受后超时：灵石 -15 · 声望 -3 · 心魔 +2',
    riskText:risk,
    tags:Array.isArray(tpl && tpl.tags) ? tpl.tags.slice(0, 6) : [], branchHistory:[], status:'active',
    commitment:{
      accepted:accept,
      state:accept ? 'accepted' : 'offered',
      offeredAt:now,
      acceptedAt:accept ? now : 0,
      via:opts.via || (accept ? 'explicit' : 'world'),
      migrated:false,
      riskAcknowledged:accept,
      deadline:dueAt,
      terms
    }
  };
  ch.seq += 1; ch.lastArmAt = now; ch.active.push(row);
  trace(s, 'choice', (accept ? '接受事件链：' : '出现未接受的机缘：') + title, 'chain:' + id);
  return row;
}
function buildChain(s, force){
  return createChainRow(s, { force:!!force, accept:!!force, via:force ? 'explicit-build' : 'world' });
}
function acceptChain(s, id, opts){
  s = stateNow(s);
  const ch = ensureChains(s);
  const row = ch && ch.active.find(x => x && x.id === id);
  if(!row) return { ok:false, msg:'这条线已经收束、超时或不在眼前' };
  if(chainAccepted(row)) return { ok:true, already:true, text:'这条线已经接受过了。', chain:row };
  const now = nowMonth(s);
  row.commitment.accepted = true;
  row.commitment.state = 'accepted';
  row.commitment.acceptedAt = now;
  row.commitment.via = (opts && opts.via) || 'player-confirm';
  row.commitment.riskAcknowledged = true;
  row.commitment.deadline = row.dueAt;
  row.updatedAt = now;
  trace(s, 'choice', '接受事件链：' + row.title, 'chain:' + row.id);
  return { ok:true, text:'已接受「' + row.title + '」：期限第 ' + row.dueAt + ' 月（还剩 ' + Math.max(0, row.dueAt - now) + ' 月）；' + chainRiskText(row, 'expired') + '。', chain:row, terms:chainTerms(row, 'expired') };
}
function declineChain(s, id){
  s = stateNow(s);
  const ch = ensureChains(s);
  const row = ch && ch.active.find(x => x && x.id === id);
  if(!row) return { ok:false, msg:'这条机缘已经不在眼前' };
  if(chainAccepted(row)) return { ok:false, msg:'这条线已经接受，若要放下请选择放弃并承担违约代价。', needAbandon:true };
  const now = nowMonth(s);
  row.status = 'declined';
  ch.active = ch.active.filter(x => x.id !== row.id);
  const historyRow = { id:row.id, title:row.title, at:now, action:'declined', gains:[], costs:[], penalty:false, accepted:false, source:row.source, templateId:row.templateId };
  pushCap(ch.history, historyRow, 40, false);
  rememberChainOutcome(s, row, 'declined');
  trace(s, 'choice', '放下未接受的机缘：' + row.title, 'chain:' + row.id);
  return { ok:true, text:'你记下了这件事，但未作承诺；它不会向你扣账。', chain:historyRow };
}
function expireOffer(s, row, now){
  if(!row || row.status !== 'active') return false;
  row.status = 'expired';
  const ch = ensureChains(s);
  const rival = unit(seedOf(s), 'chain-rival:' + row.id + ':' + now) > 0.5;
  const outcome = rival ? '被别人先一步解决' : '时过境迁，化作传闻';
  const historyRow = { id:row.id, title:row.title, at:now, action:'expired', gains:[], costs:[], penalty:false, accepted:false, note:'未接受：' + outcome + '（不扣资源）', source:row.source, templateId:row.templateId };
  pushCap(ch.history, historyRow, 40, false);
  ch.active = ch.active.filter(x => x.id !== row.id);
  rememberChainOutcome(s, row, 'expired');
  trace(s, 'world', '未接受的机缘「' + row.title + '」' + outcome + '（未扣资源）', 'chain:' + row.id);
  try {
    if(window.V55Story && V55Story.ensureStory){
      const st = V55Story.ensureStory(s);
      if(Array.isArray(st.echoes)){
        st.echoes.unshift({ id:'chain_miss_' + row.id, eventId:'v8_chain_rumor', month:now, status:'rumor', title:'传闻：' + row.title + ' · ' + outcome });
        if(st.echoes.length > 120) st.echoes.length = 120;
      }
    }
  } catch(_){}
  return true;
}
function chainInAction(s){
  if(!s) return false;
  if(chainActionDepth && (chainActionDepth.get(s) || 0) > 0) return true;
  try { if(window.CYOpen && window.CYOpen.settlement && typeof CYOpen.settlement.inAction === 'function' && CYOpen.settlement.inAction(s)) return true; } catch(_){}
  return false;
}
function beginChainAction(s){
  if(!s || !chainActionDepth) return;
  chainActionDepth.set(s, (chainActionDepth.get(s) || 0) + 1);
}
function endChainAction(s, opts){
  if(!s || !chainActionDepth) return null;
  const d = Math.max(0, (chainActionDepth.get(s) || 0) - 1);
  chainActionDepth.set(s, d);
  if(d === 0 && opts && opts.flush) return flushOffers(s);
  return null;
}
function flushOffers(s, opts){
  s = stateNow(s);
  if(!s || !s.created) return null;
  const ch = ensureChains(s);
  if(!ch) return null;
  const now = nowMonth(s);
  if(s.mortalDead) return null;
  if(ch.active.length >= 3) return null;
  if(ch.active.some(x => x && !chainAccepted(x))) return null;
  let row = null;
  const pp = ch.pendingPlot && typeof ch.pendingPlot === 'object' ? ch.pendingPlot : null;
  if(pp && pp.templateId){
    const arcId = String(pp.templateId);
    const ctx = chainContext(s);
    if(canCreateChainOffer(s, ch, arcId, ctx, now)){
      row = createChainRow(s, { force:true, accept:false, via:'plot', overrideTemplateId:arcId, overrideTitle:pp.title || '', source:pp.source || '因果', context:ctx, skipDedupe:true });
      if(row){
        row.templateId = arcId;
        row.source = pp.source || row.source;
        if(pp.title) row.title = String(pp.title);
        row.context = ctx;
      }
    }
    ch.pendingPlot = null;
  }
  if(!row && (ch.pendingOffer || now - ch.lastArmAt >= 3)){
    const tpl = chooseOfferTemplate(s, ch, now);
    if(tpl) row = createChainRow(s, { force:true, accept:false, via:'world', tpl, skipDedupe:true });
    if(row) ch.pendingOffer = false;
  }
  if(row){
    row.commitment.presentedAt = now;
    row.presentation = 'boundary';
  }
  return row;
}
function offersList(s){
  s = stateNow(s);
  if(!s || !s.created) return [];
  const ch = s.v8Chains;
  if(!ch || !Array.isArray(ch.active)) return [];
  const now = nowMonth(s);
  return ch.active.filter(row => row && row.status === 'active' && !chainAccepted(row)).map(row => ({
    id:row.id, title:row.title, source:row.source, templateId:row.templateId,
    worldId:(row.context && row.context.worldId) || '', locId:(row.context && row.context.locId) || '',
    npc:(row.context && row.context.npc) || '',
    offeredAt:(row.commitment && row.commitment.offeredAt) || row.createdAt || now,
    dueAt:row.dueAt, monthsLeft:Math.max(0, row.dueAt - now),
    goal:(row.current && row.current.goal) || '',
    rewardHint:row.rewardHint || '', riskText:chainRiskText(row, 'expired'),
    terms:chainTerms(row, 'expired'), accepted:false
  }));
}
function previewChainRisk(s, months){
  s = stateNow(s);
  if(!s || !s.created) return { months:0, endMonth:nowMonth(s), crosses:[], riskText:'' };
  const m = Math.max(0, Number(months) || 0);
  const now = nowMonth(s);
  const frac = num(s.mingTu && s.mingTu.fracMonths, num(s.clock && s.clock.frac, 0));
  const endMonth = now + Math.floor(m + frac + 1e-6);
  const crosses = [];
  const ch = s.v8Chains;
  if(ch && Array.isArray(ch.active) && m > 0){
    ch.active.forEach(row => {
      if(!row || row.status !== 'active' || !chainAccepted(row)) return;
      if(row.dueAt <= endMonth){
        crosses.push({ id:row.id, title:row.title, dueAt:row.dueAt, inMonths:Math.max(0, row.dueAt - now), riskText:chainRiskText(row, 'expired'), terms:chainTerms(row, 'expired') });
      }
    });
  }
  return {
    months:m, endMonth, crosses,
    riskText:crosses.length ? crosses.map(c => '将跨过已接「' + c.title + '」期限（第 ' + c.dueAt + ' 月；' + c.riskText + '）').join('；') : ''
  };
}
function applyPoliticsRep(s, worldId, delta){
  try {
    if(!window.V8World || !V8World.Politics) return;
    const p = V8Politics.ensure(s); const w = p.worlds[worldId || (s.v7Cosmos && s.v7Cosmos.currentWorldId)] || p.worlds.qingming;
    if(!w || !w.factions[0]) return;
    w.factions[0].reputation = clamp(Math.round(num(w.factions[0].reputation, 0) + delta), -100, 100);
    w.factions[0].relation = clamp(Math.round(num(w.factions[0].relation, 0) + (delta > 0 ? 1 : -1)), -100, 100);
  } catch(_){}
}
function addCost(s, text, amount, kind){
  const c = ensureCombat(s);
  if(kind === 'stones') s.stones = Math.max(0, Math.round(num(s.stones, 0) - amount));
  else if(kind === 'heart') s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + amount), 0, 100);
  else if(kind === 'hp') s.hp = Math.max(1, Math.round(num(s.hp, 1) - amount));
  trace(s, 'cost', text, 'chain');
}
function chooseChain(s, id, action){
  const ch = ensureChains(s);
  if(!ch) return { ok:false, msg:'命途尚未落笔' };
  const row = ch.active.find(x => x.id === id);
  if(!row) return { ok:false, msg:'这条临时事件链已经收束或超时' };
  const act = ['upgrade','counter','betray','pivot','converge'].indexOf(action) >= 0 ? action : 'upgrade';
  const now = nowMonth(s);
  if(!chainAccepted(row)){
    row.commitment.accepted = true;
    row.commitment.state = 'accepted';
    row.commitment.acceptedAt = now;
    row.commitment.via = 'first-action:' + act;
    row.commitment.riskAcknowledged = true;
    row.commitment.deadline = row.dueAt;
    trace(s, 'choice', '首次明确参与并接受事件链：' + row.title, 'chain:' + row.id);
  }
  const gain = [], cost = [];
  const fold = row.folds[Math.max(0, Math.min(row.folds.length - 1, row.stage - 1))];
  if(act === 'upgrade'){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 8)); s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    gain.push('掌握下一折先手'); cost.push('灵石 -8', '心魔 +1');
  } else if(act === 'counter'){
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
    gain.push('反杀对手，夺回主动'); cost.push('气血 -4');
  } else if(act === 'betray'){
    s.stones = Math.round(num(s.stones, 0) + 12); applyPoliticsRep(s, row.context.worldId, -3);
    gain.push('灵石 +12', '换得一时便宜'); cost.push('当地声望 -3', '仇怨记名');
  } else if(act === 'pivot'){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 8));
    try { if(window.V7Cave && found(s,'cave')) { s.bag = s.bag || {}; s.bag.lingcao = Math.round(num(s.bag.lingcao,0) + 1); } } catch(_){}
    gain.push('转线取得新线索', '关联材料 +1'); cost.push('灵石 -8');
  } else {
    gain.push('提前收束，保住一部分所得'); cost.push('放弃剩余筹码');
  }
  row.branchHistory.push({ at:now, action:act });
  trimEnd(row.branchHistory, 8);
  row.updatedAt = now;
  const advance = act === 'converge' ? row.totalStages : row.stage + 1;
  row.stage = advance;
  if(row.stage >= row.totalStages){
    row.status = 'done';
    const bonus = act === 'converge' ? 10 : 16;
    s.stones = Math.round(num(s.stones, 0) + bonus);
    if(s.karma){ s.karma.insight = Math.round(num(s.karma.insight, 0) + 1); s.insight = s.karma.insight; }
    else { s.karma = { insight:1 }; s.insight = 1; }
    gain.push('灵石 +' + bonus, '道痕 +1');
    try {
      if(window.V7Cross && found(s,'armory') && unit(seedOf(s), 'chain-mat:' + row.id) > 0.45) V7Cross.fromAux(s, 'chain', { material:'iron', count:1 });
      if(window.V7Cross && found(s,'dao') && unit(seedOf(s), 'chain-frag:' + row.id) > 0.55) V7Cross.fromAux(s, 'chain', { fragment:'taichu', count:1 });
    } catch(_){}
    const historyRow = { id:row.id, title:row.title, at:now, action:act, gains:gain.slice(), costs:cost.slice(), source:row.source, templateId:row.templateId };
    pushCap(ch.history, historyRow, 40, false);
    ch.active = ch.active.filter(x => x.id !== row.id);
    rememberChainOutcome(s, row, 'done');
    trace(s, 'reward', '事件链收束：' + row.title, 'chain:' + row.id);
    trace(s, 'echo', '事件链牵动关联系统：' + row.title, 'chain:' + row.id);
    return { ok:true, done:true, text:'这条临时事件链已收束。', gains:gain, costs:cost, chain:historyRow };
  }
  const nextFold = row.folds[Math.min(row.folds.length - 1, row.stage - 1)];
  row.current = {
    goal:nextFold.goal, obstacle:nextFold.obstacle, cost:nextFold.cost, branches:nextFold.branches.slice(),
    branch:act
  };
  row.dueAt = Math.max(row.dueAt, now + 2 + (row.stage % 3));
  row.commitment.deadline = row.dueAt;
  cost.forEach(c => trace(s, 'cost', c, 'chain:' + row.id));
  gain.forEach(g => trace(s, 'reward', g, 'chain:' + row.id));
  return { ok:true, done:false, text:'你选了「' + ({ upgrade:'升级', counter:'反杀', betray:'背叛', pivot:'转线', converge:'收束' }[act]) + '」，下一折:' + nextFold.title + '。', gains:gain, costs:cost, chain:row };
}
function chainRepOf(s, worldId){
  try {
    const p = window.V8Politics && V8Politics.ensure ? V8Politics.ensure(s) : null;
    const w = p && (p.worlds[worldId || (s.v7Cosmos && s.v7Cosmos.currentWorldId)] || p.worlds.qingming);
    return w && w.factions && w.factions[0] ? Math.round(num(w.factions[0].reputation, 0)) : null;
  } catch(_){ return null; }
}
function failChain(s, row, kind){
  if(!row || row.status !== 'active') return false;
  const now = nowMonth(s);
  if(!chainAccepted(row)) return expireOffer(s, row, now);
  const ch = ensureChains(s);
  const isAbandon = kind === 'abandon';
  row.status = isAbandon ? 'abandoned' : 'expired';
  const terms = chainTerms(row, isAbandon ? 'abandon' : 'expired');
  const stonesBefore = Math.round(num(s.stones, 0));
  const heartBefore = Math.round(num(s.heartDemon, 0));
  const repBefore = chainRepOf(s, row.context && row.context.worldId);
  s.stones = Math.max(0, stonesBefore - terms.stones);
  s.heartDemon = clamp(heartBefore + terms.heart, 0, 100);
  applyPoliticsRep(s, row.context && row.context.worldId, terms.rep);
  const repAfter = chainRepOf(s, row.context && row.context.worldId);
  const deductedStones = Math.max(0, stonesBefore - Math.round(num(s.stones, 0)));
  const actualHeart = Math.max(0, Math.round(num(s.heartDemon, 0)) - heartBefore);
  const actualRep = repBefore !== null && repAfter !== null ? (repAfter - repBefore) : terms.rep;
  const historyRow = {
    id:row.id, title:row.title, at:now, action:isAbandon ? 'abandoned' : 'expired', gains:[],
    costs:['灵石 -' + deductedStones, '心魔 +' + actualHeart, '声望 ' + (actualRep > 0 ? '+' : '') + actualRep],
    penalty:true, accepted:true,
    requested:{ stones:terms.stones, heart:terms.heart, rep:terms.rep },
    actual:{ stones:deductedStones, heart:actualHeart, rep:actualRep },
    worldId:(row.context && row.context.worldId) || (s.v7Cosmos && s.v7Cosmos.currentWorldId) || '',
    source:row.source, templateId:row.templateId
  };
  pushCap(ch.history, historyRow, 40, false);
  ch.active = ch.active.filter(x => x.id !== row.id);
  rememberChainOutcome(s, row, isAbandon ? 'abandoned' : 'expired');
  trace(s, 'cost', (isAbandon ? '放弃' : '超时') + '已接事件链：' + row.title + '（灵石 -' + deductedStones + '，应付 ' + terms.stones + '）', 'chain:' + row.id);
  try { if(window.V8Bonds) V8Bonds.remember(s, row.context.npc || '', '你' + (isAbandon ? '放下' : '错过') + '了「' + row.title + '」，这段因果没有收好。', '仇怨'); } catch(_){}
  return true;
}
function tickChains(s, now){
  const ch = ensureChains(s);
  if(!ch) return 0;
  let n = 0;
  const at = Math.max(1, Math.round(num(now, nowMonth(s))));
  ch.active.slice().forEach(row => { if(row && row.dueAt <= at){ if(failChain(s, row, 'expired')) n++; } });
  if(!ch.active.length && at - ch.lastArmAt >= 3) ch.pendingOffer = true;
  return n;
}
function onPlotResolved(s, tplId, idx, gains, costs){
  if(!s || !s.created) return;
  ensureAll(s);
  const p = s.v7Plot || {};
  const arc = arr(p.arcs).slice(-1)[0];
  const ch = ensureChains(s);
  if(arc && ch.active.length < 2 && !ch.active.some(x => x && chainTemplateIdOf(x) === (arc.id || ''))){
    if(chainInAction(s)){
      ch.pendingPlot = { templateId:arc.id || '', title:String(arc.title || ''), source:arc.kind || '因果', at:nowMonth(s) };
    } else {
      const ctx = chainContext(s);
      const arcId = String(arc.id || '');
      if(arcId && canCreateChainOffer(s, ch, arcId, ctx, nowMonth(s))){
        const row = createChainRow(s, { force:true, accept:false, via:'plot', overrideTemplateId:arcId, overrideTitle:arc.title || '', source:arc.kind || '因果', context:ctx, skipDedupe:true });
        if(row){
          row.templateId = arcId;
          row.source = arc.kind || row.source;
          if(arc.title) row.title = String(arc.title);
        }
      }
    }
  }
  trace(s, 'choice', '命途中做出抉择：' + (tplId || '一折'), 'plot:' + nowMonth(s));
  (costs || []).forEach(x => trace(s, 'cost', String(x), 'plot:' + nowMonth(s)));
  (gains || []).forEach(x => trace(s, 'reward', String(x), 'plot:' + nowMonth(s)));
  try { if(window.V8Bonds) V8Bonds.onPlotChoice(s, tplId, idx, gains, costs); } catch(_){}
}

function objectiveCandidates(s){
  const now = nowMonth(s);
  const rows = [];
  const add = row => {
    if(!row || !row.id || !row.title) return;
    rows.push(Object.assign({ months:1, reward:'', cost:'', system:'', actions:['complete','defer','abandon'], priority:0 }, row));
  };
  const ch = ensureChains(s);
  ch.active.slice().forEach(row => {
    if(!row || row.status !== 'active') return;
    if(!chainAccepted(row)){
      const terms = chainTerms(row, 'expired');
      add({ id:'chain:' + row.id, kind:'chain', ref:row.id, title:row.title, now:'世界递来一条尚未应下的线：' + ((row.current && row.current.goal) || '等你决定是否接下'), months:Math.max(1, row.dueAt - now),
        reward:row.rewardHint, cost:'未接受不扣；接受后逾期/放弃：灵石 -' + terms.stones + ' · 心魔 +' + terms.heart + ' · 声望 ' + terms.rep,
        system:'chains', priority:96, accepted:false, actions:['accept','decline'] });
      return;
    }
    add({ id:'chain:' + row.id, kind:'chain', ref:row.id, title:row.title, now:row.current.goal, months:Math.max(1, row.dueAt - now),
      reward:row.rewardHint, cost:row.failureHint, system:'chains', priority:95, accepted:true, actions:['complete','defer','abandon'] });
  });
  const plot = s.v7Plot;
  arr(plot && plot.threads).filter(t => t && t.dueAt).slice(-4).forEach(t => {
    add({ id:'thread:' + t.id, kind:'thread', ref:t.id, title:String(t.label || '旧事将回响'), now:'因果钩子即将到期', months:Math.max(1, t.dueAt - now),
      reward:t.kind === 'chance' ? '灵草 +1' : '旧事落定', cost:t.kind === 'debt' ? '灵石 -10' : '心魔 +1', system:'plot', priority:80 });
  });
  const activeTpl = {};
  ch.active.forEach(c => { if(c && c.templateId) activeTpl[c.templateId] = 1; });
  arr(plot && plot.arcs).filter(a => a && a.dueAt && !activeTpl[a.templateId || a.id]).slice(-4).forEach(a => {
    add({ id:'arc:' + a.id, kind:'arc', ref:a.id, title:String(a.title || '旧事未了'), now:String(a.goal || a.obstacle || '这条旧线正在逼近'),
      months:Math.max(1, num(a.dueAt, now) - now), reward:String(a.rewardHint || '灵石 +8 · 道痕 +1'), cost:String(a.costHint || '心魔 +1'), system:'plot', priority:74 });
  });
  const cos = s.v7Cosmos;
  if(cos && cos.market && cos.market.ready){
    const def = worldDef(cos.market.worldId);
    add({ id:'market:' + cos.market.month + ':' + cos.market.resource, kind:'market', ref:cos.market.resource, title:(def ? def.name + ' · ' : '') + cos.market.resource,
      now:'本月行情正处高位', months:1, reward:'灵石 +' + cos.market.price, cost:'兑现后本月行情消失', system:'worlds', priority:85 });
  }
  const cave = s.v7Cave;
  if(cave && found(s, 'cave')){
    const w = cave.worldId || 'qingming';
    arr(cave.plots).forEach((p, i) => {
      if(!p || !p.plantId || !p.plantedAt) return;
      const grow = window.V7Cave && V7Cave.growMonths ? V7Cave.growMonths(w, p.plantId) : 2;
      const ready = !!p.ready || now - num(p.plantedAt, now) >= grow;
      if(ready) add({ id:'cave-plot:' + i + ':' + p.plantedAt, kind:'cave-harvest', ref:i, title:'洞天灵田可收', now:'第 ' + (i + 1) + ' 块灵田已经成熟',
        months:1, reward:'灵植入囊', cost:'收获后灵田空出', system:'cave', priority:88 });
    });
    if(cave.claimReady) add({ id:'cave-claim:' + now, kind:'cave-claim', ref:'', title:'洞天月俸待领', now:'灵脉凝出本月月俸', months:1,
      reward:'灵石 +' + Math.max(2, num(cave.spiritVein, 1) * 2), cost:'月俸清零', system:'cave', priority:70 });
  }
  const alchemy = s.v7Alchemy;
  if(alchemy && found(s, 'alchemy') && (alchemy.claimReady || num(alchemy.danJie, 0) > 0)){
    add({ id:'alchemy-claim:' + now, kind:'alchemy-claim', ref:'', title:'丹炉凝露待取', now:'炉温已满，可领灵草', months:1,
      reward:'灵草 +1', cost:'炉温清零', system:'alchemy', priority:72 });
  }
  const sect = s.v6Sect;
  if(sect && sect.war && !sect.war.resolved && found(s, 'sect')){
    add({ id:'sect-war:' + sect.war.id, kind:'sect-war', ref:sect.war.id, title:sect.war.title || '山门争端', now:sect.war.reason || '山门内外都在等一个交代',
      months:Math.max(1, 3 - (now - num(sect.war.startedAt, now))), reward:'暂和与喘息', cost:'灵石 -18 · 让出一分矿利', system:'sect', priority:84 });
  }
  const auc = s.v6Auction;
  if(auc && found(s, 'auction')){
    arr(auc.lots).filter(x => x && x.status === 'open' && (x.playerLeader || x.playerBid)).slice(0, 2).forEach(lot => {
      add({ id:'auction:' + lot.id + ':' + num(lot.round, 1), kind:'auction', ref:lot.id, title:'夜拍 · ' + lot.name,
        now:lot.playerLeader ? '你暂居高位，需防旁人抬价' : '已出过价，旁人正在跟价', months:1, reward:'拍品或转手差价', cost:'灵石 -' + num(lot.currentBid, 0) + ' · 对手记恨', system:'auction', priority:82 });
    });
  }
  const pol = ensurePolitics(s);
  Object.keys(pol.worlds).forEach(wid => {
    const w = pol.worlds[wid];
    if(!w || !w.factions || !w.factions.some(f => f.wanted >= 4)) return;
    add({ id:'pursuit:' + wid, kind:'politics', ref:wid, title:worldName(wid) + ' · 通缉未消',
      now:'当地势力正在盘查你的行踪', months:2, reward:'可托人情周旋', cost:'入界盘查 · 出界追索', system:'worlds', priority:78 });
  });
  return rows;
}
function objectiveList(s, opts){
  s = stateNow(s);
  if(!s || !s.created) return [];
  ensureAll(s);
  const o = ensureObjectives(s);
  const now = nowMonth(s);
  const dismissed = {};
  o.dismissed.forEach(x => { dismissed[x.id] = x.at || 0; });
  const deferred = {};
  o.deferred.forEach(x => { deferred[x.id] = x; });
  const rows = objectiveCandidates(s).filter(row => {
    if(dismissed[row.id] && now - dismissed[row.id] < 18) return false;
    if(deferred[row.id] && deferred[row.id].resumeAt > now) return false;
    return true;
  });
  const seen = {};
  rows.sort((a, b) => b.priority - a.priority || String(a.id).localeCompare(String(b.id)));
  const out = [];
  for(const row of rows){
    const key = row.id;
    if(seen[key] || out.length >= (opts && opts.limit ? opts.limit : 3)) continue;
    seen[key] = true; out.push(row);
  }
  return out;
}
function objectiveAct(s, id, action){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  const now = nowMonth(s);
  const o = ensureObjectives(s);
  const row = objectiveCandidates(s).find(x => x.id === id);
  if(!row) return { ok:false, msg:'这件事已经了结或不在眼前' };
  const rawAction = String(action || '');
  if(row.kind === 'chain'){
    const chainRow = s.v8Chains && arr(s.v8Chains.active).find(x => x.id === row.ref);
    const accepted = chainRow ? chainAccepted(chainRow) : true;
    if(!accepted && (rawAction === 'accept' || rawAction === 'decline' || rawAction === 'abandon')){
      if(rawAction === 'accept'){
        const r = acceptChain(s, row.ref);
        if(r.ok){
          o.deferred = o.deferred.filter(x => x.id !== id);
          pushCap(o.history, { id, at:now, action:'accept', title:row.title }, 30, false);
        }
        return r;
      }
      const r = declineChain(s, row.ref);
      if(r.ok){
        o.deferred = o.deferred.filter(x => x.id !== id);
        o.dismissed = o.dismissed.filter(x => x.id !== id);
        o.dismissed.push({ id, at:now });
        pushCap(o.history, { id, at:now, action:'decline', title:row.title, gains:[], costs:[] }, 30, false);
      }
      return r;
    }
    if(!accepted && (rawAction === 'complete' || rawAction === 'defer')){
      return { ok:false, needAccept:true, msg:'这是一条尚未接受的世界机缘；先明确接受（已知期限与风险）才会成为承诺。' };
    }
  }
  if(rawAction === 'accept' || rawAction === 'decline'){
    return { ok:false, msg:'这条线索不需要这样回应' };
  }
  const act = rawAction === 'defer' ? 'defer' : rawAction === 'abandon' ? 'abandon' : 'complete';
  if(act === 'defer'){
    o.deferred = o.deferred.filter(x => x.id !== id);
    o.deferred.push({ id, at:now, resumeAt:now + 2 });
    pushCap(o.history, { id, at:now, action:'defer', title:row.title }, 30, false);
    return { ok:true, text:'已暂缓两月，机会或危机仍在推进。', gains:[], costs:[] };
  }
  if(act === 'abandon'){
    if(row.kind === 'chain'){
      const ch = s.v8Chains.active.find(x => x.id === row.ref);
      if(ch) failChain(s, ch, 'abandon');
    } else {
      s.stones = Math.max(0, Math.round(num(s.stones, 0) - 10));
      s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 2), 0, 100);
      applyPoliticsRep(s, row.kind === 'politics' ? row.ref : '', -2);
      if(row.kind === 'thread' && s.v7Plot){
        s.v7Plot.threads = arr(s.v7Plot.threads).filter(x => x.id !== row.ref);
      }
      trace(s, 'cost', '放弃目标：灵石 -10 · 心魔 +2 · 声望 -2', 'objective:' + id);
    }
    o.dismissed = o.dismissed.filter(x => x.id !== id);
    o.dismissed.push({ id, at:now });
    pushCap(o.history, { id, at:now, action:'abandon', title:row.title, costs:['灵石 -10', '心魔 +2', '声望 -2'] }, 30, false);
    return { ok:true, text:'你放下了这件事，相关的人与账都记下了这次取舍。', gains:[], costs:['灵石 -10', '心魔 +2', '声望 -2'] };
  }
  let res = { ok:false };
  if(row.kind === 'chain') res = chooseChain(s, row.ref, 'converge');
  else if(row.kind === 'thread'){
    const t = arr(s.v7Plot && s.v7Plot.threads).find(x => x.id === row.ref);
    if(t){
      if(t.kind === 'debt') s.stones = Math.max(0, Math.round(num(s.stones, 0) - 10));
      else if(t.kind === 'chance'){ s.bag = s.bag || {}; s.bag.herb = Math.round(num(s.bag.herb, 0) + 1); }
      else s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
      s.v7Plot.threads = arr(s.v7Plot.threads).filter(x => x.id !== row.ref);
      res = { ok:true, gains:t.kind === 'chance' ? ['灵草 +1'] : ['旧事落定'], costs:t.kind === 'debt' ? ['灵石 -10'] : t.kind === 'enemy' ? ['心魔 +1'] : [] };
    }
  }
  else if(row.kind === 'arc'){
    const arc = arr(s.v7Plot && s.v7Plot.arcs).find(x => x && x.id === row.ref);
    if(arc){
      s.v7Plot.arcs = arr(s.v7Plot.arcs).filter(x => x && x.id !== row.ref);
      s.stones = Math.round(num(s.stones, 0) + 8);
      s.karma = s.karma || {};
      s.karma.insight = Math.round(num(s.karma.insight, num(s.insight, 0)) + 1);
      s.insight = s.karma.insight;
      res = { ok:true, gains:['灵石 +8', '道痕 +1'], costs:['旧线就此收束'] };
    }
  }
  else if(row.kind === 'market') res = window.V7Cosmos && V7Cosmos.claimMarket ? V7Cosmos.claimMarket(s) : res;
  else if(row.kind === 'cave-harvest') res = window.V7Cave && V7Cave.harvest ? V7Cave.harvest(s, row.ref) : res;
  else if(row.kind === 'cave-claim') res = window.V7Cave && V7Cave.claim ? V7Cave.claim(s) : res;
  else if(row.kind === 'alchemy-claim') res = window.V7Alchemy && V7Alchemy.claim ? V7Alchemy.claim(s) : res;
  else if(row.kind === 'sect-war') res = window.V6Sect && V6Sect.resolveWar ? V6Sect.resolveWar(s, 'negotiate') : res;
  else if(row.kind === 'auction' && window.V6Auction){
    const auc = V6Auction.ensure(s);
    if(auc.lots.some(l => l.playerLeader)) res = V6Auction.settle(s, auc);
    else res = V6Auction.act(s, 'pass', row.ref);
  }
  else if(row.kind === 'politics') res = V8Politics.help(s, row.ref);
  if(!res || !res.ok) return { ok:false, msg:(res && res.msg) || '眼前还没有足够的条件兑现' };
  o.deferred = o.deferred.filter(x => x.id !== id);
  o.dismissed = o.dismissed.filter(x => x.id !== id);
  o.dismissed.push({ id, at:now });
  pushCap(o.history, { id, at:now, action:'complete', title:row.title, gains:(res.gains || []).slice(), costs:(res.costs || []).slice() }, 30, false);
  (res.gains || []).forEach(g => trace(s, 'reward', String(g), 'objective:' + id));
  (res.costs || []).forEach(g => trace(s, 'cost', String(g), 'objective:' + id));
  trace(s, 'echo', '目标完成后牵动关联系统：' + row.title, 'objective:' + id);
  return res;
}
function battleRewardExtras(s, result){
  const gains = [];
  if(!result.win) return gains;
  s.stones = Math.round(num(s.stones, 0) + 10);
  gains.push('战后余获：灵石 +10');
  const wid = currentWorldId(s);
  if(wid && found(s, 'dao') && window.V7Dao && V7Dao.grantFragment && unit(seedOf(s), 'battle-frag:' + result.id) > 0.45){
    V7Dao.grantFragment(s, wid, 1);
    gains.push('帝经残页 +1');
  }
  if(wid && found(s, 'armory') && window.V7Armory && V7Armory.grantMaterial && unit(seedOf(s), 'battle-mat:' + result.id) > 0.35){
    const mat = ({ qingming:'iron', yaogu:'jade', xingxu:'star', huangquan:'jade', taichu:'jade', wugou:'jade', jiashi:'iron', mofa:'star', honghuang:'dragon', wudao:'dragon', shikong:'star', haiyang:'jade', xuwang:'jade' })[wid] || 'iron';
    V7Armory.grantMaterial(s, mat, 1);
    gains.push('器材入囊：' + mat + ' +1');
  }
  return gains;
}
function settle(s, result, opts){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  result = result || {};
  opts = opts || {};
  const c = s.v8Combat;
  const id = String(result.id || opts.id || 'b_' + nowMonth(s) + '_' + (result.name || 'foe')).slice(0, 80);
  if(c.settled[id]) return { ok:false, msg:'这场战斗已经结算过', duplicate:true, id };
  const win = !!result.win;
  const gains = [], costs = [];
  if(win){
    gains.push.apply(gains, battleRewardExtras(s, { win, id }));
    try { if(window.V7Armory && found(s,'armory') && s.v7Armory && Object.keys(obj(s.v7Armory.blueprints)).length) V7Armory.ensure(s).affinity = num(V7Armory.ensure(s).affinity, 0) + 1; } catch(_){}
    applyPoliticsRep(s, (result.target && result.target.worldId) || currentWorldId(s), 1);
    trace(s, 'reward', '战后结算：' + (result.name || '对手') + ' 已了结', 'combat:' + id);
  } else {
    const hurt = 2;
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + hurt), 0, 100);
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
    c.injuredUntil = Math.max(num(c.injuredUntil, 0), nowMonth(s) + 2);
    costs.push('心魔 +' + hurt, '气血 -4', '重伤调养两月');
    const wid = (result.target && result.target.worldId) || currentWorldId(s);
    if(wid){ offend(s, wid, 1); costs.push(worldName(wid) + ' 记下败绩'); }
    trace(s, 'cost', '战败代价：心魔 +' + hurt + ' · 气血 -4', 'combat:' + id);
  }
  c.settled[id] = nowMonth(s);
  const keys = Object.keys(c.settled);
  if(keys.length > 40) keys.slice(0, keys.length - 40).forEach(k => delete c.settled[k]);
  const row = { id, at:nowMonth(s), name:result.name || '对手', win, source:result.source || 'battle', gains:gains.slice(), costs:costs.slice() };
  c.last = row;
  pushCap(c.history, row, 30, false);
  trace(s, 'echo', win ? '战后材料与声望回流' : '战败留下可恢复的伤与旧账', 'combat:' + id);
  scanFlow(s);
  return { ok:true, id, win, gains, costs, row };
}
function simulate(s, opts){
  opts = opts || {};
  const base = s || {};
  const bossHp = Math.max(80, Math.round(num(opts.bossHp, 420)));
  const bossAtk = Math.max(8, Math.round(num(opts.bossAtk, 36)));
  const bossDef = Math.max(0, Math.round(num(opts.bossDef, 18)));
  const st = playerBattleStats(base);
  const out = [];
  BUILDS.forEach(def => {
    const row = JSON.parse(JSON.stringify(base));
    row.v8Build = Object.assign({}, row.v8Build || {}, { active:def.id, resonance:[] });
    const mod = modifiers(row, 'battle');
    let hp = st.maxHp, enemy = bossHp, rounds = 0, dealt = 0, healed = 0;
    for(; rounds < 14 && hp > 0 && enemy > 0; rounds++){
      const hurt = Math.max(1, Math.round((bossAtk - st.def * 0.35) * (rounds % 4 === 3 ? 1.35 : 1) / Math.max(0.75, mod.guard)));
      hp -= hurt;
      if(def.id === 'alchemy' && rounds % 3 === 2){ const h = Math.round(st.maxHp * 0.12); hp = Math.min(st.maxHp, hp + h); healed += h; }
      if(def.id === 'body' && rounds === 5){ const h = Math.round(st.maxHp * 0.08); hp = Math.min(st.maxHp, hp + h); healed += h; }
      let d = Math.round((st.atk * (1.05 + (rounds % 3 === 2 ? 0.25 : 0)) * mod.power - bossDef * 0.4));
      if(def.id === 'sword' && rounds % 3 === 1) d = Math.round(d * 1.28);
      if(def.id === 'armory' && rounds % 4 === 2) d = Math.round(d * 1.22);
      if(def.id === 'talisman' && rounds % 4 === 3) d = Math.round(d * 1.2 + st.def * 0.18);
      if(def.id === 'beast' && rounds % 5 === 4) d = Math.round(d * 1.3);
      if(def.id === 'karma' && rounds % 6 === 5) d = Math.round(d * 1.45);
      if(def.id === 'star' && rounds % 5 === 2) d = Math.round(d * 1.24 + st.def * 0.1);
      if(def.id === 'karma') hp -= Math.round(st.maxHp * 0.015);
      d = Math.max(4, d);
      enemy = Math.max(0, enemy - d); dealt += d;
    }
    out.push({ id:def.id, name:def.name, win:enemy <= 0 && hp > 0, rounds, dealt, hpLeft:Math.max(0, Math.round(hp)), bossHpLeft:Math.max(0, Math.round(enemy)), healed, score:Math.round(dealt + Math.max(0, hp) * 0.5) });
  });
  return out;
}
function battleActionsHtml(s, b){
  s = stateNow(s);
  if(!s) return '';
  const E = esc;
  return COMBAT_ACTIONS.map(x => {
    if(!found(s, x.system)) return '';
    if(x.id === 'world' && !currentWorldId(s)) return '';
    const disabled = (x.id === 'cave' && b && b.v8CaveUsed) || (x.id === 'alchemy' && !alchemyPillCounts(s).length) ? ' disabled' : '';
    return '<button type="button" class="v8-combat-btn" data-v8combat="' + E(x.id) + '"' + disabled + '><b>' + E(x.name) + '</b><small>' + E(x.cost) + '</small></button>';
  }).join('');
}

/* ==================== 人物关系网与群像记忆 ==================== */
function bondTier(score){
  if(score >= 30) return '生死之交';
  if(score >= 12) return '亲近';
  if(score >= 3) return '相识';
  if(score <= -12) return '仇敌';
  if(score < 0) return '有隙';
  return '点头之交';
}
function bondSources(s){
  const out = {};
  const storyDefault = { lin:25, zhou:20, han:20, fox:20, blind:20, kid:20, demon:0 };
  const add = (raw, fallbackName, source, extra) => {
    if(!raw && !fallbackName) return;
    const row = typeof raw === 'object' && raw ? raw : {};
    const id = String(row.id || row.key || fallbackName || '').trim();
    if(!id) return;
    const name = String(row.name || fallbackName || id).trim();
    if(!out[id]) out[id] = { id, name, faction:row.faction || (extra && extra.faction) || '江湖', relationScore:num(row.relationScore, num(row.favor, 0)), alive:row.alive !== false, status:row.status || row.role || (extra && extra.status) || '', source };
  };
  const partnerIds = arr(s.partners).map(x => typeof x === 'object' ? (x && (x.id || x.name)) : x).filter(Boolean);
  const discipleIds = arr(s.disciples).map(x => typeof x === 'object' ? (x && (x.id || x.name)) : x).filter(Boolean);
  arr(s.npcs).forEach(n => {
    if(!n) return;
    const key = String(n.storyKey || '');
    const flagName = key ? 'met' + key.charAt(0).toUpperCase() + key.slice(1) : '';
    const storyMet = !!(flagName && s.flags && s.flags[flagName]);
    const favorChanged = Object.prototype.hasOwnProperty.call(storyDefault, key) && num(n.favor, 0) !== storyDefault[key];
    const known = n.met === true || n.known === true || n.metHere || n.v8Known === true || storyMet || favorChanged ||
      partnerIds.indexOf(n.id) >= 0 || discipleIds.indexOf(n.id) >= 0 || arr(s.partners).indexOf(n.name) >= 0 || arr(s.disciples).indexOf(n.name) >= 0;
    if(known) add(n, '', key ? '故人' : '人间');
  });
  partnerIds.forEach(id => {
    const hit = arr(s.npcs).find(n => n && (n.id === id || n.name === id));
    if(hit) add(hit, String(id), '伴侣');
    else add({ id:String(id), name:String(id), faction:'红尘', relationScore:8 }, String(id), '伴侣');
  });
  discipleIds.forEach(id => {
    const hit = arr(s.npcs).find(n => n && (n.id === id || n.name === id));
    if(hit) add(hit, String(id), '弟子');
    else add({ id:String(id), name:String(id), faction:'师门', relationScore:6 }, String(id), '弟子');
  });
  const rivals = (s.v58Rivals && arr(s.v58Rivals.roster)) || [];
  rivals.forEach(r => {
    if(r && (r.met || Math.abs(num(r.relationScore, 0)) > 0)) add(r, '', '天骄', { faction:r.faction || '同代' });
  });
  const sect = s.v6Sect;
  if(sect && arr(sect.disciples).length){
    arr(sect.disciples).forEach(d => {
      if(!d) return;
      add({ id:'sect_' + (d.id || d.name), name:d.name || d.id, faction:'宗门', relationScore:num(d.loyalty, 10) > 50 ? 6 : 2, alive:d.alive !== false, status:d.relation || (d.alive === false ? '已离山或战死' : '门中弟子') }, d.name, '宗门');
    });
  }
  const cave = s.v7Cave;
  arr(cave && cave.residents).forEach(r => {
    if(r) add({ id:'cave_' + (r.id || r.name), name:r.name || r.id, faction:'洞天', relationScore:4, status:r.role || '洞天住民' }, r.name, '洞天');
  });
  const dyn = s.v6Dynasty;
  arr(dyn && dyn.members).forEach(m => {
    if(m) add({ id:'dyn_' + (m.id || m.name), name:m.name || m.id, faction:'家族', relationScore:6, status:m.role || '家中人' }, m.name, '家族');
  });
  return out;
}
function syncBondPeople(s){
  const b = ensureBonds(s);
  const src = bondSources(s);
  const now = nowMonth(s);
  const pendingBonds = arr(s.v8Legacy && s.v8Legacy.pending && s.v8Legacy.pending.oldBonds);
  const priorOf = row => pendingBonds.find(x => x && ((row.id && x.id === row.id) || (row.name && x.name === row.name))) || null;
  Object.keys(src).forEach(id => {
    const row = src[id];
    let p = b.people[id];
    const prior = priorOf(row);
    if(!p){
      p = b.people[id] = {
        id, name:row.name, faction:row.faction || '江湖',
        relationScore:num(row.relationScore, 0) + (prior ? clamp(num(prior.favors, 0) * 2 - num(prior.grudges, 0) * 2, -20, 20) : 0),
        favors:prior ? Math.min(2, Math.max(0, num(prior.favors, 0))) : 0,
        grudges:prior ? Math.min(2, Math.max(0, num(prior.grudges, 0))) : 0,
        memory:[], alive:row.alive !== false, firstMet:now, lastSeen:now, status:row.status || '', echo:null
      };
      p.relation = num(p.relationScore, 0);
      if(prior){
        pushCap(p.memory, { at:now, text:'前世旧账未散：恩 ' + num(prior.favors, 0) + ' · 怨 ' + num(prior.grudges, 0) + '。', tag:'前世' }, 12, false);
        p.echo = {
          at:now + 3 + (hash(seedOf(s) + '|prior-bond|' + row.id + ':' + now) % 6),
          text:'前世的恩仇循着魂魄找了回来。', tag:num(prior.grudges, 0) > num(prior.favors, 0) ? '仇怨' : '恩情',
          scheduled:false, fired:false
        };
      }
    } else {
      p.name = p.name || row.name;
      if(row.faction) p.faction = row.faction;
      if(row.status && !p.status) p.status = row.status;
      if(p.alive !== false && row.alive === false) p.alive = false;
      p.lastSeen = now;
      p.relation = num(p.relationScore, 0);
    }
  });
  const keys = Object.keys(b.people);
  if(keys.length > 160) keys.slice(0, keys.length - 160).forEach(k => delete b.people[k]);
  return b;
}
function wrapReincarnate(){
  const S = window.V34Systems || (window.V3 && V3.v4);
  if(!S || typeof S.reincarnateV4 !== 'function' || S.reincarnateV4.__v8Wrapped) return;
  const orig = S.reincarnateV4;
  const wrapped = function(){
    const old = stateNow();
    let oldLedger = null, oldLegacy = {}, selected = [];
    try {
      oldLedger = lifeLedger(old);
      oldLegacy = jsonClone(old.v8Legacy || {});
      selected = arr(old.v8Legacy && old.v8Legacy.selected).slice(0, 2);
    } catch(_){}
    const res = orig.apply(this, arguments);
    try {
      const ns = stateNow();
      applyToNewLife(ns, selected, oldLedger, oldLegacy);
      if(typeof saveState === 'function') saveState();
    } catch(_){}
    return res;
  };
  wrapped.__v8Wrapped = true;
  S.reincarnateV4 = wrapped;
  if(window.V3 && V3.v4 && V3.v4 !== S) V3.v4.reincarnateV4 = wrapped;
}
function legacyPanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  ensureAll(s);
  const l = lifeLedger(s), lg = s.v8Legacy, selected = arr(lg.selected), E = esc;
  const cards = legacyOptions(s).map(o => '<button type="button" class="v8-choice-btn ' + (selected.indexOf(o.id) >= 0 ? 'on' : '') + '" data-v8legacy="toggle" data-id="' + E(o.id) + '"><b>' + E(o.name) + '</b><small>' + E(o.gain) + '</small><small>' + E(o.cost) + '</small></button>').join('');
  const hist = arr(lg.history).slice(-3).reverse().map(h => '<div class="v8-row"><b>' + E(h.name || '前世') + ' · ' + num(h.age, 0) + ' 岁</b><span>' + E(h.maxAchievement || '此生问道') + ' · 善 ' + num(h.good, 0) + ' · 恶 ' + num(h.evil, 0) + '</span></div>').join('');
  return '<section id="v8LegacyPanel" class="v8-panel"><div class="v8-card"><div class="v8-card-head"><b>此世因果账本</b><span>第 ' + num(l.generation, 1) + ' 世 · ' + E(l.maxAchievement) + '</span></div>' +
    '<div class="v8-meta">善 ' + l.good + ' · 恶 ' + l.evil + ' · 寿元 ' + l.age + ' 岁 · 帝经 ' + arr(l.scriptures).length + ' · 神兵 ' + num(l.weapon.stage, 0) + ' 阶 · 灵脉 ' + num(l.cave.spiritVein, 0) + ' 品 · 丹方 ' + arr(l.alchemy.recipes).length + '</div>' +
    '<div class="v8-note">未还因果：' + E(arr(l.unresolved).join('、') || '账上清楚') + ' · 故人：' + E(arr(l.bonds).map(x => x.name).slice(0, 4).join('、') || '尚无深交') + '</div></div>' +
    '<div class="v8-section-head"><b>可带往来世的遗产</b><span>最多选两件，转世时扣代价</span></div><div class="v8-choice-grid">' + cards + '</div>' +
    '<div class="v8-note">上一世的善恶与声望会改变来世价格、追杀与奇遇，但不会绕过 0 岁开局。</div>' +
    '<div class="v8-section-head"><b>前世账本</b><span>' + arr(lg.history).length + ' 份</span></div>' + (hist || '<div class="v8-empty">还没有前世账本。</div>') + '</section>';
}
function openLegacyPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  ensureAll(s);
  if(window.openModal) window.openModal('<div class="modal-head"><h2>轮回结算 · 因果账本</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="legacy">' + legacyPanelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起账本</button></div>', false);
  return true;
}

/* ==================== 已发现图鉴与知识图谱 ==================== */
const CODEX_TYPES = { world:'世界', law:'法则', scripture:'帝经', art:'神通', weapon:'神兵', material:'材料', plant:'灵植', beast:'灵宠', pill:'丹药', person:'人物', event:'事件' };
const CODEX_SYSTEMS = { world:'worlds', law:'worlds', event:'worlds', scripture:'dao', art:'dao', weapon:'armory', material:'armory', plant:'cave', beast:'cave', pill:'alchemy', person:'bonds' };
function codexAdd(s, key, type, name, extra){
  const c = ensureCodex(s);
  const k = String(key || '');
  if(!k || c.entries[k]) return c.entries[k] || null;
  const row = Object.assign({ key:k, type, name:String(name || k), system:CODEX_SYSTEMS[type] || 'bonds', at:nowMonth(s), source:'亲历所见', worldId:'', realm:0, desc:'' }, extra || {});
  c.entries[k] = row;
  pushCap(c.history, { at:nowMonth(s), key:k, type, name:row.name }, 80, false);
  trace(s, 'discover', '图鉴记下新条目：' + row.name, 'codex:' + k);
  return row;
}
function codexSync(s){
  s = stateNow(s);
  if(!s || !s.created) return null;
  ensureAll(s);
  const c = ensureCodex(s);
  const cos = s.v7Cosmos || {};
  const visited = obj(cos.visited);
  const worldsApi = window.V7Cosmos && Array.isArray(V7Cosmos.WORLDS) ? V7Cosmos.WORLDS : [];
  if(found(s, 'worlds')){
    worldsApi.forEach(def => {
      const v = visited[def.id];
      if(!v || num(v.visits, 0) < 1) return;
      codexAdd(s, 'world:' + def.id, 'world', def.name, { worldId:def.id, desc:def.type + ' · 危险度 ' + def.danger });
      codexAdd(s, 'law:' + def.id, 'law', def.name + '法则', { worldId:def.id, desc:def.law });
    });
    arr(cos.history).filter(h => h && h.kind === 'event' && h.worldId && h.eventId).forEach(h => {
      const def = worldsApi.find(x => x.id === h.worldId);
      const ev = def && arr(def.events).find(x => x.id === h.eventId);
      if(def && ev) codexAdd(s, 'event:' + def.id + ':' + ev.id, 'event', ev.name, { worldId:def.id, desc:ev.desc || '' });
    });
  }
  const dao = s.v7Dao || {};
  const sdefs = window.V7Dao && Array.isArray(V7Dao.SCRIPTURES) ? V7Dao.SCRIPTURES : [];
  if(found(s, 'dao')) sdefs.forEach(def => {
    const row = obj(dao.scriptures)[def.id];
    const frag = Math.max(0, num(obj(dao.fragments)[def.id], 0));
    if(row || frag > 0){
      codexAdd(s, 'scripture:' + def.id, 'scripture', def.name, { desc:def.passive || '', realm:num(def.need && def.need.realm, 0) });
      if(row && row.power) codexAdd(s, 'art:' + def.id, 'art', def.active.split('：')[0], { desc:def.active || '' });
    }
  });
  const arm = s.v7Armory || {};
  const wdefs = window.V7Armory && Array.isArray(V7Armory.WEAPONS) ? V7Armory.WEAPONS : [];
  if(found(s, 'armory')) wdefs.forEach(def => { if(arr(Object.keys(obj(arm.blueprints))).indexOf(def.id) >= 0) codexAdd(s, 'weapon:' + def.id, 'weapon', def.name, { desc:def.passive || '' }); });
  const mdefs = window.V7Armory && Array.isArray(V7Armory.MATERIALS) ? V7Armory.MATERIALS : [];
  if(found(s, 'armory')) mdefs.forEach(def => {
    const had = num(objectGet(arm.materials, def.id), 0) > 0 || arr(arm.history).some(h => h && (h.materialId === def.id));
    if(had) codexAdd(s, 'material:' + def.id, 'material', def.name, { desc:'第 ' + num(def.tier, 1) + ' 阶器材', realm:num(def.tier, 1) });
  });
  const cave = s.v7Cave || {};
  if(found(s, 'cave') && window.V7Cave && Array.isArray(V7Cave.PLANTS)){
    V7Cave.PLANTS.forEach(def => {
      const touched = arr(cave.plots).some(p => p && p.plantId === def.id) || num(objectGet(cave.lastYield, def.id), 0) > 0 || arr(cave.history).some(h => h && h.plantId === def.id);
      if(touched) codexAdd(s, 'plant:' + def.id, 'plant', def.name, { desc:def.use || '' });
    });
  }
  if(found(s, 'cave') && window.V7Cave && Array.isArray(V7Cave.BEASTS)) V7Cave.BEASTS.forEach(def => { if(arr(cave.beasts).some(b => b && b.id === def.id)) codexAdd(s, 'beast:' + def.id, 'beast', def.name, { desc:def.skill || '' }); });
  if(found(s, 'cave') && window.V7Cave && Array.isArray(V7Cave.FACILITIES)) V7Cave.FACILITIES.forEach(def => { if(arr(cave.facilities).some(b => b && b.id === def.id)) codexAdd(s, 'facility:' + def.id, 'facility', def.name, { desc:def.desc || '' }); });
  if(found(s, 'cave') && window.V7Cave && Array.isArray(V7Cave.RESIDENTS)) V7Cave.RESIDENTS.forEach(def => { if(arr(cave.residents).some(b => b && b.id === def.id)) codexAdd(s, 'person:cave_' + def.id, 'person', def.name, { desc:def.role || '洞天住民', worldId:cave.worldId || '' }); });
  const al = s.v7Alchemy || {};
  const rdefs = window.V7Alchemy && Array.isArray(V7Alchemy.RECIPES) ? V7Alchemy.RECIPES : [];
  if(found(s, 'alchemy')) rdefs.forEach(def => {
    const learned = !!objectGet(al.recipes, def.id);
    const brewed = arr(al.history).some(h => h && h.id === def.id) || num(objectGet(s.bag, def.id + 'Pill'), 0) > 0;
    if(learned || brewed) codexAdd(s, 'pill:' + def.id, 'pill', def.name, { desc:def.effect || '', realm:num(def.rank, 0) });
  });
  bondsList(s).forEach(p => codexAdd(s, 'person:' + p.id, 'person', p.name, { desc:(p.faction || '江湖') + ' · ' + (p.status || '旧识') }));
  const plotHist = arr(s.v7Plot && s.v7Plot.history);
  plotHist.forEach(h => {
    if(!h || !h.id || !window.V7Plot || !V7Plot.BY_ID) return;
    const t = V7Plot.BY_ID[h.id];
    if(t) codexAdd(s, 'plot:' + t.id, 'event', t.title, { desc:(t.cat || '命途') + ' · ' + (t.tier || '') });
  });
  c.lastMigrateAt = nowMonth(s);
  return c;
}
function codexAllDefs(s){
  const out = [];
  const push = (key, type, name, extra) => { out.push(Object.assign({ key, type, name, system:CODEX_SYSTEMS[type] || 'bonds', desc:'' }, extra || {})); };
  const worldsApi = window.V7Cosmos && Array.isArray(V7Cosmos.WORLDS) ? V7Cosmos.WORLDS : [];
  worldsApi.forEach(def => {
    push('world:' + def.id, 'world', def.name, { worldId:def.id, desc:def.type + ' · 危险度 ' + def.danger });
    push('law:' + def.id, 'law', def.name + '法则', { worldId:def.id, desc:def.law });
  });
  if(window.V7Plot && Array.isArray(V7Plot.ALL)) V7Plot.ALL.forEach(t => push('plot:' + t.id, 'event', t.title, { desc:(t.cat || '命途') + ' · ' + (t.tier || '') }));
  if(window.V7Dao && Array.isArray(V7Dao.SCRIPTURES)) V7Dao.SCRIPTURES.forEach(def => {
    push('scripture:' + def.id, 'scripture', def.name, { desc:def.passive || '', realm:num(def.need && def.need.realm, 0) });
    push('art:' + def.id, 'art', def.active.split('：')[0], { desc:def.active || '' });
  });
  if(window.V7Armory && Array.isArray(V7Armory.WEAPONS)) V7Armory.WEAPONS.forEach(def => push('weapon:' + def.id, 'weapon', def.name, { desc:def.passive || '' }));
  if(window.V7Armory && Array.isArray(V7Armory.MATERIALS)) V7Armory.MATERIALS.forEach(def => push('material:' + def.id, 'material', def.name, { desc:'第 ' + num(def.tier, 1) + ' 阶器材', realm:num(def.tier, 1) }));
  if(window.V7Cave && Array.isArray(V7Cave.PLANTS)) V7Cave.PLANTS.forEach(def => push('plant:' + def.id, 'plant', def.name, { desc:def.use || '' }));
  if(window.V7Cave && Array.isArray(V7Cave.BEASTS)) V7Cave.BEASTS.forEach(def => push('beast:' + def.id, 'beast', def.name, { desc:def.skill || '' }));
  if(window.V7Cave && Array.isArray(V7Cave.FACILITIES)) V7Cave.FACILITIES.forEach(def => push('facility:' + def.id, 'facility', def.name, { desc:def.desc || '' }));
  if(window.V7Cave && Array.isArray(V7Cave.RESIDENTS)) V7Cave.RESIDENTS.forEach(def => push('person:cave_' + def.id, 'person', def.name, { desc:def.role || '洞天住民' }));
  if(window.V7Alchemy && Array.isArray(V7Alchemy.RECIPES)) V7Alchemy.RECIPES.forEach(def => push('pill:' + def.id, 'pill', def.name, { desc:def.effect || '', realm:num(def.rank, 0) }));
  return out;
}
function codexCatalog(s, opts){
  s = stateNow(s);
  if(!s || !s.created) return [];
  ensureAll(s);
  codexSync(s);
  if(opts && opts.all){
    const defs = codexAllDefs(s);
    bondsList(s).forEach(p => { if(!defs.some(x => x.key === 'person:' + p.id)) defs.push({ key:'person:' + p.id, type:'person', name:p.name, system:'bonds', desc:p.faction || '江湖' }); });
    return defs;
  }
  const c = s.v8Codex;
  return Object.keys(c.entries).map(k => c.entries[k]).filter(Boolean);
}
function codexProgress(s){
  const found = codexCatalog(s).length;
  const total = Math.max(found, codexAllDefs(s).length + 30);
  return { found, total };
}
function codexSearch(s, query, filters){
  const q = String(query || '').trim().toLowerCase();
  filters = filters || {};
  return codexCatalog(s).filter(e => {
    if(filters.type && e.type !== filters.type) return false;
    if(filters.system && e.system !== filters.system) return false;
    if(filters.world && e.worldId !== filters.world) return false;
    if(filters.realm !== undefined && filters.realm !== '' && String(num(e.realm, 0)) !== String(filters.realm)) return false;
    if(q && (String(e.name) + ' ' + String(e.desc || '') + ' ' + String(e.source || '')).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).sort((a, b) => String(a.type).localeCompare(String(b.type)) || String(a.name).localeCompare(String(b.name)));
}
function codexRelations(s, key){
  const list = codexCatalog(s);
  const target = list.find(x => x.key === key);
  if(!target) return [];
  return list.filter(x => x.key !== key && ((target.worldId && x.worldId === target.worldId) || (x.system && x.system === target.system && (x.type === target.type || target.worldId)))).slice(0, 8);
}
function codexPanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const list = codexCatalog(s);
  if(!list.length) return '';
  const E = esc, prog = codexProgress(s);
  const types = list.map(x => x.type).filter((x, i, a) => a.indexOf(x) === i);
  const chips = '<button type="button" class="v8-chip on" data-v8codexfilter="">全部</button>' + types.map(t => '<button type="button" class="v8-chip" data-v8codexfilter="' + E(t) + '">' + E(CODEX_TYPES[t] || t) + '</button>').join('');
  const rows = list.sort((a, b) => String(a.type).localeCompare(String(b.type)) || String(a.name).localeCompare(String(b.name))).map(e => {
    const rel = codexRelations(s, e.key).map(r => '<button type="button" class="v8-link-btn" data-v8codexopen="' + E(r.key) + '">' + E(r.name) + '</button>').join('');
    return '<div class="v8-codex-item" data-v8text="' + E((e.name + ' ' + (e.desc || '') + ' ' + (e.source || '')).toLowerCase()) + '" data-v8type="' + E(e.type) + '" data-v8key="' + E(e.key) + '">' +
      '<b>' + E(e.name) + '</b><span>' + E(CODEX_TYPES[e.type] || e.type) + ' · ' + E(e.source || '亲历') + (e.worldId ? ' · ' + E(worldName(e.worldId)) : '') + '</span>' +
      (e.desc ? '<small>' + E(e.desc) + '</small>' : '') + (rel ? '<div class="v8-links">关联：' + rel + '</div>' : '') + '</div>';
  }).join('');
  return '<section id="v8CodexPanel" class="v8-panel"><div class="v8-card"><div class="v8-card-head"><b>诸天图鉴</b><span>' + prog.found + ' / ' + prog.total + '</span></div>' +
    '<input id="v8CodexSearch" class="v8-input" type="search" placeholder="搜已发现的条目" autocomplete="off"><div class="v8-chips">' + chips + '</div></div>' + rows + '</section>';
}
function openCodexPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  if(!codexCatalog(s).length) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天图鉴 · 知识图谱</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="codex">' + codexPanelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起图鉴</button></div>', false);
  return true;
}

/* ==================== 首小时闭环与动态目标 ==================== */
function trace(s, stage, text, key){
  s = stateNow(s);
  if(!s || !s.created) return false;
  if(['discover','choice','cost','reward','echo'].indexOf(stage) < 0) return false;
  const f = ensureFlow(s);
  const k = String(key || stage).slice(0, 80);
  const bucket = f.steps[stage];
  if(bucket.indexOf(k) >= 0) return false;
  bucket.push(k);
  if(bucket.length > 16) bucket.shift();
  pushCap(f.trace, { at:nowMonth(s), stage, text:String(text || '').slice(0, 110), key:k }, 100, false);
  return true;
}
function scanFlow(s){
  s = stateNow(s);
  if(!s || !s.created) return { closed:false, firstLoopDone:false };
  const f = ensureFlow(s);
  const stages = ['discover','choice','cost','reward','echo'];
  const ok = stages.every(k => arr(f.steps[k]).length > 0);
  if(!ok) return { closed:false, firstLoopDone:f.firstLoopDone };
  const sig = stages.map(k => arr(f.steps[k]).slice(-1)[0] || '').join('|');
  if(f.signature !== sig){
    f.signature = sig; f.closed = true; f.firstLoopDone = true; f.completions = num(f.completions, 0) + 1;
    pushCap(f.history, { at:nowMonth(s), signature:sig, steps:stages.reduce((a, k) => { a[k] = arr(f.steps[k]).slice(-1)[0]; return a; }, {}) }, 20, false);
  }
  return { closed:true, firstLoopDone:true, completions:f.completions };
}
function nextActions(s){
  s = stateNow(s);
  if(!s || !s.created) return [];
  ensureAll(s);
  const out = [];
  const add = (id, text, hint, kind, ref) => { if(out.length < 3 && !out.some(x => x.id === id)) out.push({ id, text, hint, kind:kind || 'open', ref:ref || '' }); };
  const mt = s.mingTu;
  if(mt && mt.active && !mt.lastResult) add('scene', '看清眼前这段命途', '做出一次真实选择', 'scene', '');
  if(found(s, 'cave') && window.V7Cave){
    const c = V7Cave.ensure(s);
    const readyIdxs = arr(c.plots).map((p, i) => ({ p, i })).filter(x => x.p && x.p.plantId && (x.p.ready || nowMonth(s) - num(x.p.plantedAt, 0) >= V7Cave.growMonths(c.worldId, x.p.plantId)));
    if(readyIdxs.length > 1) add('cave-harvest-all', '把洞天里成熟的灵植一起收起来', '灵植入囊，可入丹炉', 'cave-harvest-all', '');
    else if(readyIdxs.length === 1) add('cave-harvest', '把洞天里成熟的灵植收起来', '灵植入囊，可入丹炉', 'cave-harvest', String(readyIdxs[0].i));
    else if(!arr(c.plots).some(p => p && p.plantId)) add('cave-plant', '在洞天种下第一株灵草', '花些灵石，等它长成', 'cave-plant', '');
  }
  if(found(s, 'alchemy') && window.V7Alchemy){
    const a = V7Alchemy.ensure(s);
    const recipe = arr(V7Alchemy.RECIPES).find(r => obj(a.recipes)[r.id] && V7Alchemy.brewPlan(s, r).lack.length === 0);
    if(recipe) add('alchemy-brew', '把手中的灵草炼成一炉丹', '趁炉火正合适', 'alchemy-brew', recipe.id);
    else if(!Object.keys(obj(a.recipes)).length) add('alchemy-learn', '去丹炉前学一张丹方', '先有方，再开炉', 'open', 'alchemy');
  }
  if(found(s, 'dao') && window.V7Dao){
    const d = V7Dao.ensure(s);
    stmt: {
      const ids = arr(V7Dao.SCRIPTURES).map(x => x.id);
      const withFrag = ids.find(id => !obj(d.scriptures)[id] ? num(obj(d.fragments)[id], 0) > 0 : (V7Dao.fragmentCount(s, id) > 0 && num((d.scriptures[id] || {}).layer, 1) < 4));
      if(withFrag){ add('dao-insight', obj(d.scriptures)[withFrag] ? '用残页推演一重道痕' : '用残页参悟一门帝经', '残页压进经义里', obj(d.scriptures)[withFrag] ? 'dao-insight' : 'open', obj(d.scriptures)[withFrag] ? withFrag : 'dao'); break stmt; }
    }
  }
  if(found(s, 'armory') && window.V7Armory){
    const a = V7Armory.ensure(s);
    const mat = Object.keys(obj(a.materials)).find(k => num(a.materials[k], 0) > 0);
    if(mat && num(a.forgeStage, 0) < 3) add('armory-forge', '把材料投进炉里，试一次成胎', '成则本命器进阶，败则留裂痕', 'armory-forge', mat);
    else if(num(a.forgeStage, 0) >= 1 && !a.claimReady) add('armory-temper', '替本命器再祭炼一回', '亲和与炉温都会长', 'armory-forge', mat || '');
  }
  if(found(s, 'worlds') && window.V7Cosmos){
    const c = V7Cosmos.ensure(s);
    const visited = Object.keys(obj(c.visited)).length;
    if(c.unlocked && visited < 13) add('world-go', visited ? '去一处还没踏足的界域' : '推开界门，去第一处界域', '界域资源会牵动神兵炉火', 'open', 'worlds');
  }
  return out.slice(0, 3);
}
function flowRun(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  const act = nextActions(s).find(x => x.id === id);
  if(!act) return { ok:false, msg:'这件事已经做完或不在眼前' };
  const now = nowMonth(s);
  trace(s, 'choice', '从眼前做起：' + act.text, 'flow:' + id + ':' + now);
  let res = null;
  if(id === 'scene'){
    const box = document.getElementById && document.getElementById('v4ChoiceBox');
    if(box && box.scrollIntoView) box.scrollIntoView({ behavior:'smooth', block:'center' });
    return { ok:true, scene:true, text:act.hint };
  }
  if(id === 'cave-harvest') res = window.V7Cave && V7Cave.harvest ? V7Cave.harvest(s, Number(act.ref) || 0) : null;
  else if(id === 'cave-harvest-all') res = window.V7Cave && V7Cave.harvestAll ? V7Cave.harvestAll(s) : null;
  else if(id === 'cave-plant') res = window.V7Cave && V7Cave.plant ? V7Cave.plant(s, 0, 'lingcao') : null;
  else if(id === 'alchemy-brew') res = window.V7Alchemy && V7Alchemy.brew ? V7Alchemy.brew(s, act.ref, (V7Alchemy.RECIPES.find(r => r.id === act.ref) || {}).fire || '文火') : null;
  else if(id === 'dao-insight') res = window.V7Dao && V7Dao.insight ? V7Dao.insight(s, act.ref) : null;
  else if(id === 'armory-forge'){
    if(!act.ref) return { ok:false, msg:'炉边没有材料，先开一炉或去界域取料' };
    const a = V7Armory.ensure(s);
    const kind = Object.keys(obj(a.blueprints))[0] || 'sword';
    res = window.V7Armory && V7Armory.forge ? V7Armory.forge(s, kind, act.ref) : null;
  } else if(act.kind === 'open'){
    const panel = { worlds:'V7Cosmos', dao:'V7Dao', armory:'V7Armory', cave:'V7Cave', alchemy:'V7Alchemy', build:'V8Build', bonds:'V8Bonds', codex:'V8Codex', legacy:'V8Legacy', trade:'V8Trade', politics:'V8Politics' }[act.ref];
    const mod = panel && window[panel];
    if(mod && typeof mod.openPanel === 'function'){ mod.openPanel(); return { ok:true, opened:true, text:'已打开对应面板。' }; }
    return { ok:false, msg:'此处暂时打不开' };
  }
  if(!res || !res.ok) return { ok:false, msg:(res && res.msg) || '动作未成' };
  const flowCosts = arr(res.costs).slice();
  if(!flowCosts.length && id.indexOf('cave-harvest') === 0) flowCosts.push('灵田腾空，需重新下种');
  (res.gains || []).forEach(g => trace(s, 'reward', String(g), 'flow:' + id + ':' + now));
  flowCosts.forEach(g => trace(s, 'cost', String(g), 'flow:' + id + ':' + now));
  trace(s, 'echo', '提示兑现，关联系统已回响：' + act.text, 'flow:' + id + ':' + now);
  scanFlow(s);
  return { ok:true, text:res.text || '做成了。', gains:res.gains || [], costs:flowCosts };
}

/* ==================== 跨系统联动链 ==================== */
const CROSS_CHAINS = [
  { id:'world_armory', name:'界门 → 神兵', from:'worlds', to:'armory', desc:'从已经踏足的界域带回器材，投进本命器炉火。' },
  { id:'world_dao', name:'界门 → 帝经', from:'worlds', to:'dao', desc:'界域残页与帝经相合，换来一页可参悟的残经。' },
  { id:'world_cave', name:'界门 → 洞天', from:'worlds', to:'cave', desc:'把界域气候接进洞天，灵田与灵宠随之受益。' },
  { id:'world_alchemy', name:'界门 → 丹道', from:'worlds', to:'alchemy', desc:'界域灵药被丹炉认出，化为丹道的一味主药。' },
  { id:'cave_alchemy', name:'洞天 → 丹道', from:'cave', to:'alchemy', desc:'收起成熟灵植，立刻送进丹炉炼成一炉丹。' },
  { id:'cave_armory', name:'洞天 → 神兵', from:'cave', to:'armory', desc:'洞天收成化作灵材，为本命器添一分器纹。' },
  { id:'alchemy_break', name:'丹道 → 破境延寿', from:'alchemy', to:'dao', desc:'服下破境丹或延寿丹，把丹力变成破境底气或寿元。' },
  { id:'dao_armory_reverse', name:'帝经 + 神兵 → 界域反用', from:'dao', to:'worlds', desc:'以帝经与器纹反用界域法则，压低通缉并抬升器灵亲和。' },
  { id:'auction_sect_supply', name:'拍卖与宗门 → 残页丹方材料', from:'auction', to:'dao', desc:'夜拍或宗门落槌后，余波化成残页、丹方与材料。' }
];
function crossVisitedWorld(s, opts){
  const cos = s.v7Cosmos || {};
  const visited = Object.keys(obj(cos.visited));
  const wid = (opts && opts.worldId) || currentWorldId(s) || visited[0] || '';
  return { cos, wid, visited };
}
function crossRun(s, key, opts){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  opts = opts || {};
  const chain = CROSS_CHAINS.find(x => x.id === key);
  if(!chain) return { ok:false, msg:'没有这条联动链' };
  const now = nowMonth(s);
  const f = ensureFlow(s);
  f.cross = f.cross || {};
  if(f.cross[key] === now && !opts.force) return { ok:false, msg:'这条链本月已经走过，下月再来' };
  const gains = [], costs = [], notes = [];
  const need = list => list.every(k => found(s, k));
  const v = crossVisitedWorld(s, opts);
  const WORLD_MAT = { qingming:'iron', yaogu:'jade', xingxu:'star', huangquan:'jade', taichu:'jade', wugou:'jade', jiashi:'iron', mofa:'star', honghuang:'dragon', wudao:'dragon', shikong:'star', haiyang:'jade', xuwang:'jade' };
  if(key === 'world_armory'){
    if(!need(['worlds','armory'])) return { ok:false, msg:'界门或神兵尚未发现' };
    if(!v.wid) return { ok:false, msg:'尚未踏入任何界域' };
    const mat = WORLD_MAT[v.wid] || 'iron';
    V7Armory.grantMaterial(s, mat, 1);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 6));
    gains.push('器材：' + mat + ' +1'); costs.push('灵石 -6');
    notes.push('你从' + worldName(v.wid) + '带回一捧灵材，投进本命器的炉膛。');
  } else if(key === 'world_dao'){
    if(!need(['worlds','dao'])) return { ok:false, msg:'界门或帝经尚未发现' };
    if(!v.wid) return { ok:false, msg:'尚未踏入任何界域' };
    V7Dao.grantFragment(s, v.wid, 1);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 5));
    gains.push('帝经残页：' + worldName(v.wid) + ' +1'); costs.push('灵石 -5');
    notes.push('界域气息与经义相接，一页残经自行显字。');
  } else if(key === 'world_cave'){
    if(!need(['worlds','cave'])) return { ok:false, msg:'界门或洞天尚未发现' };
    if(!v.wid) return { ok:false, msg:'尚未踏入任何界域' };
    const c = V7Cave.ensure(s);
    if(!c.worldId) V7Cave.open(s, v.wid);
    else if(V7Cave.noteWorld) V7Cave.noteWorld(s, v.wid);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 8));
    gains.push('洞天接引：' + worldName(v.wid)); costs.push('灵石 -8');
    notes.push('洞天与' + worldName(v.wid) + '的气候连成一线，灵田长势随之而变。');
  } else if(key === 'world_alchemy'){
    if(!need(['worlds','alchemy'])) return { ok:false, msg:'界门或丹道尚未发现' };
    if(!v.wid) return { ok:false, msg:'尚未踏入任何界域' };
    const herb = V7Alchemy.grantWorldHerb(s, v.wid);
    if(!herb) return { ok:false, msg:'此界没有可入炉的灵药' };
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 4));
    gains.push('诸天灵药：' + herb + ' +1'); costs.push('灵石 -4');
    notes.push('丹炉认出了来自' + worldName(v.wid) + '的药性，炉壁结了薄薄一层药霜。');
  } else if(key === 'cave_alchemy'){
    if(!need(['cave','alchemy'])) return { ok:false, msg:'洞天或丹道尚未发现' };
    const c = V7Cave.ensure(s);
    const idx = arr(c.plots).findIndex(p => p && p.plantId && (p.ready || nowMonth(s) - num(p.plantedAt, 0) >= V7Cave.growMonths(c.worldId, p.plantId)));
    if(idx < 0) return { ok:false, msg:'洞天里没有成熟的灵植' };
    const harvest = V7Cave.harvest(s, idx);
    if(!harvest.ok) return { ok:false, msg:harvest.msg || '收获失败' };
    gains.push.apply(gains, harvest.gains || []);
    const al = V7Alchemy.ensure(s);
    if(!obj(al.recipes).qi) V7Alchemy.learn(s, 'qi');
    const recipe = arr(V7Alchemy.RECIPES).find(r => r.id === 'qi');
    const brew = V7Alchemy.brew(s, 'qi', recipe ? recipe.fire : '文火');
    if(brew.ok){ gains.push.apply(gains, brew.gains || []); costs.push.apply(costs, brew.costs || []); notes.push('刚收下的灵植还带着土气，就被送进丹炉，成丹一炉。'); }
    else notes.push('灵植已经收下，但丹炉未能成丹：' + (brew.msg || '火候不稳'));
    if(brew.msg) costs.push(brew.msg);
  } else if(key === 'cave_armory'){
    if(!need(['cave','armory'])) return { ok:false, msg:'洞天或神兵尚未发现' };
    const c = V7Cave.ensure(s);
    if(!c.worldId) return { ok:false, msg:'尚未开辟洞天' };
    const mat = (arr(c.beasts).length || arr(c.residents).length) ? 'jade' : 'iron';
    V7Armory.grantMaterial(s, mat, 1);
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 8));
    costs.push('灵石 -8');
    gains.push('洞天灵材：' + mat + ' +1');
    const a = V7Armory.ensure(s);
    const kind = Object.keys(obj(a.blueprints))[0] || 'sword';
    let forge = null;
    if(num(a.forgeStage, 0) < 3 && window.V7Armory && V7Armory.forge) forge = V7Armory.forge(s, kind, mat);
    if(forge && forge.ok){ gains.push.apply(gains, forge.gains || []); costs.push.apply(costs, forge.costs || []); notes.push('洞天收成化作灵材，炉火顺势把本命器又推上一层。'); }
    else if(forge){ costs.push.apply(costs, forge.costs || []); notes.push('灵材入了炉，器胎却未成形：' + (forge.msg || '火候差了一线')); }
    else notes.push('洞天灵材已送到器炉前，等你亲自开炉。');
  } else if(key === 'alchemy_break'){
    if(!need(['alchemy'])) return { ok:false, msg:'丹道尚未发现' };
    const bag = s.bag || {};
    const pill = num(bag.pojiePill, 0) > 0 ? 'pojie' : (num(bag.yanshouPill, 0) > 0 ? 'yanshou' : '');
    if(!pill) return { ok:false, msg:'囊中没有破境丹或延寿丹' };
    const use = V7Alchemy.use(s, pill);
    if(!use.ok) return { ok:false, msg:use.msg || '服丹失败' };
    gains.push.apply(gains, use.gains || []); costs.push.apply(costs, use.costs || []);
    notes.push(use.text || '丹力化开，落进修行与寿元里。');
  } else if(key === 'dao_armory_reverse'){
    if(!need(['dao','armory','worlds'])) return { ok:false, msg:'帝经、神兵与界门尚未齐备' };
    const dawn = firstScripture(s);
    const a = s.v7Armory || {};
    if(!dawn) return { ok:false, msg:'尚未参悟帝经' };
    if(num(a.forgeStage, 0) < 1 && !Object.keys(obj(a.blueprints)).length) return { ok:false, msg:'本命器尚未开炉' };
    const wid = v.wid || 'qingming';
    const p = ensurePolitics(s);
    const w = p.worlds[wid];
    const fac = w && dominantFaction(p, wid);
    if(fac){
      const before = num(fac.wanted, 0);
      fac.wanted = Math.max(0, Math.round(before - 1));
      if(before <= 0) fac.relation = clamp(Math.round(num(fac.relation, 0) + 2), -100, 100);
      else gains.push(fac.name + ' 通缉 -1');
    }
    V7Armory.ensure(s).affinity = num(V7Armory.ensure(s).affinity, 0) + 2;
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 10));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    costs.push('灵石 -10', '心魔 +1');
    gains.push('器灵亲和 +2');
    notes.push('你借帝经经义反用' + worldName(wid) + '法则，器纹把反噬引向了旧账。');
  } else if(key === 'auction_sect_supply'){
    if(!need(['worlds','dao']) && !found(s, 'dao') && !found(s, 'alchemy') && !found(s, 'armory')) return { ok:false, msg:'帝经、丹道或神兵尚未发现' };
    if(!found(s, 'auction') && !found(s, 'sect')) return { ok:false, msg:'拍卖与宗门都尚未发现' };
    const payload = {};
    if(found(s, 'dao')) payload.fragment = found(s, 'auction') ? 'taichu' : 'xingxu';
    if(found(s, 'alchemy')) payload.recipe = 'pojie';
    if(found(s, 'armory')) payload.material = found(s, 'auction') ? 'jade' : 'iron';
    let source = '';
    if(found(s, 'auction')){
      const auc = V6Auction.ensure(s);
      if(arr(auc.history).length) source = 'auction';
    }
    if(!source && found(s, 'sect')){
      const x = V6Sect.ensure(s);
      if(arr(x.history).length || (x.war && x.war.resolved)) source = 'sect';
    }
    if(!source) return { ok:false, msg:'夜拍与宗门都还没有落槌后的余波' };
    const aux = V7Cross.fromAux(s, source, payload);
    if(aux && aux.gains) gains.push.apply(gains, aux.gains);
    if(aux && aux.costs) costs.push.apply(costs, aux.costs);
    if(!gains.length) return { ok:false, msg:'落槌余波已散，没有可承接的残页或材料' };
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 4));
    costs.push('灵石 -4');
    notes.push('你把' + (source === 'auction' ? '夜拍' : '宗门') + '落槌后的余波接进诸天系统，旧物有了新去处。');
  }
  if(!notes.length) return { ok:false, msg:'条件不足，连锁没有走通' };
  if(!costs.length) costs.push('旧线推进，消耗心力');
  f.cross[key] = now;
  (gains || []).forEach(g => trace(s, 'reward', String(g), 'cross:' + key + ':' + now));
  (costs || []).forEach(g => trace(s, 'cost', String(g), 'cross:' + key + ':' + now));
  trace(s, 'echo', chain.name + '：「' + notes[0] + '」', 'cross:' + key);
  scanFlow(s);
  return { ok:true, chain:{ id:chain.id, name:chain.name }, gains:gains.slice(), costs:costs.slice(), text:notes.join(' ') };
}
function crossList(s){
  s = stateNow(s);
  const cross = s && s.v8Flow && s.v8Flow.cross ? s.v8Flow.cross : {};
  return CROSS_CHAINS.map(c => Object.assign({}, c, { seen:!!cross[c.id] }));
}
function findBond(s, who){
  const b = ensureBonds(s);
  const q = String(who || '').trim();
  if(!q) return null;
  if(b.people[q]) return b.people[q];
  const ids = Object.keys(b.people);
  for(const id of ids){
    const p = b.people[id];
    if(p && (p.name === q || p.id === q)) return p;
  }
  return null;
}
function remember(s, who, text, tag, months){
  s = stateNow(s);
  if(!s || !s.created) return null;
  ensureAll(s);
  syncBondPeople(s);
  let p = findBond(s, who);
  if(!p && who){
    const raw = bondSources(s)[who] || arr(s.npcs).find(n => n && n.name === who);
    if(raw){
      const role = raw.storyKey ? '故人' : '人间';
      p = {
        id:String(raw.id || raw.name || who), name:String(raw.name || who), faction:raw.faction || role,
        relationScore:num(raw.relationScore, num(raw.favor, 0)), relation:num(raw.relationScore, num(raw.favor, 0)), favors:0, grudges:0, memory:[],
        alive:raw.alive !== false, firstMet:nowMonth(s), lastSeen:nowMonth(s), status:raw.status || '', echo:null
      };
      p.v8Known = true;
      s.v8Bonds.people[p.id] = p;
      if(raw && raw.v8Known !== true) raw.v8Known = true;
    }
  }
  if(!p){
    const alive = Object.keys(s.v8Bonds.people).map(k => s.v8Bonds.people[k]).filter(x => x && x.alive !== false);
    if(!who && alive.length) p = alive[hash(seedOf(s) + '|bond-pick|' + nowMonth(s)) % alive.length];
  }
  if(!p) return null;
  const now = nowMonth(s);
  const t = String(tag || '旧事');
  if(/仇|怨|负|敌|恨/.test(t)) p.grudges = num(p.grudges, 0) + 1;
  if(/恩|情|助|谢|援|故/.test(t)) p.favors = num(p.favors, 0) + 1;
  if(t.indexOf('因果') >= 0) p.relationScore = num(p.relationScore, 0) + 1;
  p.relation = num(p.relationScore, 0);
  pushCap(p.memory, { at:now, text:String(text || '').slice(0, 90), tag:t }, 12, false);
  const wait = clamp(Math.round(num(months, 0)) || 3 + (hash(seedOf(s) + '|bond-echo|' + p.id + ':' + now) % 6), 3, 8);
  const at = now + wait;
  p.echo = { at, text:String(text || '').slice(0, 70), tag:t, scheduled:false, fired:false };
  try {
    if(window.V55Story && V55Story.EVENTS && V55Story.EVENTS.v8_bond_echo){
      const row = V55Story.schedule(s, { eventId:'v8_bond_echo', atMonth:at, key:'v8bond:' + p.id + ':' + at, meta:{ personId:p.id, echoText:p.echo.text, tag:t } });
      if(row) p.echo.scheduled = true;
    }
  } catch(_){}
  pushCap(s.v8Bonds.history, { at:now, id:p.id, tag:t, text:String(text || '').slice(0, 80) }, 60, false);
  return p;
}
function onPlotChoice(s, tplId, idx, gains, costs){
  const b = ensureBonds(s);
  syncBondPeople(s);
  const alive = Object.keys(b.people).map(k => b.people[k]).filter(p => p && p.alive !== false);
  if(!alive.length) return null;
  const tpl = (window.V7Plot && V7Plot.BY_ID && V7Plot.BY_ID[tplId]) || null;
  const p = alive[hash(seedOf(s) + '|plot-bond|' + tplId + ':' + idx + ':' + nowMonth(s)) % alive.length];
  const choice = tpl && tpl.choices && tpl.choices[idx] ? tpl.choices[idx].label : '一次取舍';
  const title = tpl ? tpl.title : '旧事';
  const tag = arr(costs).join(' ').match(/心魔|声望|因果|仇|血/) ? '仇怨' : '恩情';
  return remember(s, p.id, '「' + title + '」里，你' + choice + '。' + p.name + '把这件事记在了心里。', tag);
}
function bondEchoScene(s, meta, ev){
  const p = findBond(s, meta && meta.personId) || findBond(s, meta && meta.name);
  if(!p) return null;
  const name = p.name;
  const echoText = (meta && meta.echoText) || (p.echo && p.echo.text) || '旧事有了回音';
  const text = p.alive === false
    ? name + '已经不在人世，旧事却在这时被重新提起：' + echoText + '。你只能替这段关系收尾。'
    : name + '循着旧事找上门来：' + echoText + '。对方说得很平静，只等你给一个态度。';
  const resolve = idx => {
    const now = nowMonth(s);
    const gains = [], costs = [];
    if(idx === 0){
      p.favors = num(p.favors, 0) + 1;
      p.relationScore = num(p.relationScore, 0) + 3;
      p.relation = num(p.relationScore, 0);
      s.stones = Math.round(num(s.stones, 0) + 6);
      gains.push('灵石 +6', name + '欠情 +1');
      costs.push('耗时一月');
      pushCap(p.memory, { at:now, text:'你接住了回响：「' + echoText + '」', tag:'恩情' }, 12, false);
      trace(s, 'choice', '接住' + name + '的回响', 'bond:' + p.id);
      trace(s, 'cost', '回响耗时一月', 'bond:' + p.id);
      trace(s, 'reward', '回响落定：灵石 +6 · ' + name + '欠情 +1', 'bond:' + p.id);
      trace(s, 'echo', name + '的关系与旧账已回流', 'bond:' + p.id);
      scanFlow(s);
      return { text:name + '收下你的回答，临走前把一袋灵石放在桌上。你们之间的旧账，又续上了一笔。', gains, costs };
    }
    p.relationScore = num(p.relationScore, 0) - 2;
    p.relation = num(p.relationScore, 0);
    p.grudges = num(p.grudges, 0) + 1;
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    costs.push('心魔 +1', name + '记下一笔');
    pushCap(p.memory, { at:now, text:'你避开了回响：「' + echoText + '」', tag:'仇怨' }, 12, false);
    trace(s, 'choice', '避开' + name + '的回响', 'bond:' + p.id);
    trace(s, 'cost', '回响落空：心魔 +1', 'bond:' + p.id);
    scanFlow(s);
    return { text:'你没有接话。' + name + '看了你一会儿，把旧事收回袖里。门关上时，你知道这笔账没有过去。', gains, costs };
  };
  if(p.echo) p.echo.fired = true;
  const scene = { id:meta.id, title:name + ' · 旧事回响', tag:'人物 · 回响', text, storyEvent:'v8_bond_echo', _replay:meta, changes:[{ label:'故人', value:name + ' · ' + bondTier(num(p.relationScore, 0)) }],
    choices:[
      { label:'接住这段回响', sub:'续上旧情，得一份人情 · 历时 1 月', months:1, run(){ return resolve(0); }, next:null },
      { label:'避而不见', sub:'不添纠葛，留下心结 · 历时 1 月', months:1, run(){ return resolve(1); }, next:null }
    ] };
  return scene;
}
function registerEchoEvent(){
  if(window.V55Story && V55Story.EVENTS && !V55Story.EVENTS.v8_bond_echo){
    V55Story.EVENTS.v8_bond_echo = {
      id:'v8_bond_echo', title:'故人回响', tag:'人物 · 回响', pool:false, repeatable:true, ageMin:0, ageMax:999999,
      text(){ return '旧事有了回音。'; },
      choices:[0,1].map(i => ({ label:i ? '避开' : '接住', months:1, run(s, meta){ const sc = bondEchoScene(s, meta); if(!sc) return { text:'旧事已远。', gains:[] }; return sc.choices[i].run(); } }))
    };
  }
  if(window.V6Narrative && V6Narrative.buildScene && !V6Narrative.buildScene.__v8Bond){
    const prev = V6Narrative.buildScene;
    const wrapped = function(s, meta, ev){
      if(meta && meta.eventId === 'v8_bond_echo'){
        const sc = bondEchoScene(s, meta, ev);
        if(sc) return sc;
      }
      return prev.apply(V6Narrative, arguments);
    };
    wrapped.__v8Bond = true;
    V6Narrative.buildScene = wrapped;
  }
}
const BOND_NODES = [
  ['突破', '境界有了松动，正在闭关冲关。'], ['受伤', '在外历练受了伤，暂时歇在一处。'], ['成家', '身边多了一个人，日子稳了下来。'],
  ['升迁', '在门中或城中担了更重的差事。'], ['离山', '收拾行囊去了远方。'], ['寻仇', '顺着旧怨追查到了你的名字。'], ['来投', '带着一身风尘来投奔你。']
];
function bondTick(s, now){
  const b = ensureBonds(s);
  syncBondPeople(s);
  const people = Object.keys(b.people).map(k => b.people[k]).filter(Boolean);
  let changed = 0;
  people.forEach(p => {
    if(p.alive === false) return;
    const h = unit(seedOf(s), 'bond-life:' + p.id + ':' + now);
    if(h > 0.12) return;
    const node = BOND_NODES[hash(seedOf(s) + '|bond-node|' + p.id + ':' + now) % BOND_NODES.length];
    p.status = node[0];
    if(node[0] === '寻仇'){ p.grudges = num(p.grudges, 0) + 1; p.relationScore = num(p.relationScore, 0) - 1; }
    if(node[0] === '来投'){ p.favors = num(p.favors, 0) + 1; p.relationScore = num(p.relationScore, 0) + 2; }
    p.relation = num(p.relationScore, 0);
    pushCap(p.memory, { at:now, text:node[1], tag:node[0] }, 12, false);
    pushCap(b.history, { at:now, id:p.id, tag:'人生节点', text:p.name + ' · ' + node[0] + '：' + node[1] }, 60, false);
    changed++;
  });
  people.forEach(p => {
    if(p.alive === false || !p.echo || p.echo.fired) return;
    if(p.echo.at <= now){
      try {
        if(window.V55Story && V55Story.EVENTS && V55Story.EVENTS.v8_bond_echo){
          const row = V55Story.schedule(s, { eventId:'v8_bond_echo', atMonth:Math.max(now, num(p.echo.at, now)), key:'v8bond:' + p.id + ':' + p.echo.at, meta:{ personId:p.id, echoText:p.echo.text, tag:p.echo.tag } });
          if(row) p.echo.scheduled = true;
        }
      } catch(_){}
    }
  });
  b.lastMonth = now;
  return changed;
}
function bondsList(s, opts){
  s = stateNow(s);
  if(!s || !s.created) return [];
  ensureAll(s);
  syncBondPeople(s);
  const rows = Object.keys(s.v8Bonds.people).map(k => s.v8Bonds.people[k]).filter(p => p && (opts && opts.includeDead ? true : p.alive !== false || arr(p.memory).length));
  rows.sort((a, b) => num(b.relationScore, 0) - num(a.relationScore, 0) || String(a.id).localeCompare(String(b.id)));
  return rows;
}
function bondDetailHtml(s, p){
  if(!p) return '';
  const E = esc;
  const mem = arr(p.memory).slice(-4).map(m => '<div class="v8-memory"><span>第 ' + num(m.at, 0) + ' 月 · ' + E(m.tag || '旧事') + '</span><b>' + E(m.text) + '</b></div>').join('');
  return '<div class="v8-card"><div class="v8-card-head"><b>' + E(p.name) + '</b><span>' + E(p.faction || '江湖') + ' · ' + E(bondTier(num(p.relationScore, 0))) + '</span></div>' +
    '<div class="v8-meta">' + (p.alive === false ? '已故 · 不可复活' : '在世') + ' · 恩情 ' + num(p.favors, 0) + ' · 仇怨 ' + num(p.grudges, 0) + ' · 近况：' + E(p.status || '无消息') + '</div>' +
    (p.echo && !p.echo.fired ? '<div class="v8-note">下一次可能出现：第 ' + p.echo.at + ' 月前后</div>' : '') +
    (mem || '<div class="v8-empty">还没有写下旧事。</div>') + '</div>';
}
function bondsPanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const rows = bondsList(s);
  if(!rows.length) return '';
  const E = esc;
  return '<section id="v8BondsPanel" class="v8-panel"><div class="v8-note">只列已经认识的人。每个人都会记住你的选择，并在三到八个月内带回回音。</div>' +
    rows.map(p => '<details class="v8-bond" data-v8bond="' + E(p.id) + '"><summary><b>' + E(p.name) + ' <small>' + E(p.faction || '江湖') + ' · ' + E(bondTier(num(p.relationScore, 0))) + '</small></b><span>' + (p.alive === false ? '已故' : '在世') + ' · 欠情 ' + num(p.favors, 0) + ' · 仇怨 ' + num(p.grudges, 0) + '</span></summary>' +
      '<div class="v8-bond-body"><div class="v8-meta">近况：' + E(p.status || '无消息') + ' · 上次相见：第 ' + num(p.lastSeen, 0) + ' 月' + (p.echo && !p.echo.fired ? ' · 下一次可能出现：第 ' + num(p.echo.at, 0) + ' 月前后' : '') + '</div>' +
      (arr(p.memory).slice(-6).reverse().map(m => '<div class="v8-memory"><span>第 ' + num(m.at, 0) + ' 月 · ' + E(m.tag || '旧事') + '</span><b>' + E(m.text) + '</b></div>').join('') || '<div class="v8-empty">还没有写下旧事。</div>') +
      '</div></details>').join('') +
    '</section>';
}
function openBondsPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  const rows = bondsList(s);
  if(!rows.length) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>人物关系网 · 群像记忆</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="bonds">' + bondsPanelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起人物网</button></div>', false);
  return true;
}

/* ==================== 轮回结算与跨世遗产 ==================== */
function lifeLedger(s){
  s = stateNow(s);
  if(!s) return null;
  ensureAll(s);
  const cos = s.v7Cosmos || {};
  const rep = {};
  Object.keys(obj(cos.visited)).forEach(id => { rep[id] = num(cos.visited[id] && cos.visited[id].reputation, 0); });
  const dao = s.v7Dao || {}, arm = s.v7Armory || {}, cave = s.v7Cave || {}, al = s.v7Alchemy || {};
  const sect = s.v7Plot && arr(s.v7Plot.threads).length ? arr(s.v7Plot.threads).map(t => t.label) : [];
  const bonds = bondsList(s).map(p => ({ id:p.id, name:p.name, grudges:num(p.grudges, 0), favors:num(p.favors, 0), alive:p.alive !== false }));
  const good = Math.max(0, num(s.karma && s.karma.good, 0) + num(s.flags && s.flags.goodDeeds, 0) + bonds.reduce((a, p) => a + p.favors, 0));
  const evil = clamp(Math.round(num(s.heartDemon, 0) + boundsEvil(s)), 0, 999);
  const titles = arr(s.titles).slice(0, 6);
  const ledger = {
    at:nowMonth(s), name:s.name || '无名', age:Math.floor(num(s.ageMonths, 0) / 12), realm:num(s.realm, 0), layer:num(s.layer, 1),
    generation:num(s.reincarnations, 0) + 1, good, evil,
    scriptures:Object.keys(obj(dao.scriptures)).slice(0, 8), weapon:{ stage:num(arm.forgeStage, 0), kinds:Object.keys(obj(arm.blueprints)).slice(0, 6), spirit:arm.spirit && arm.spirit.name || '' },
    cave:{ worldId:cave.worldId || '', spiritVein:num(cave.spiritVein, 0), beasts:arr(cave.beasts).length, residents:arr(cave.residents).length },
    alchemy:{ recipes:Object.keys(obj(al.recipes)).slice(0, 8), branch:al.branch || '', quality:num(al.quality, 0), danJie:num(al.danJie, 0) },
    reputation:rep,
    unresolved:sect.slice(0, 6),
    bonds:bonds.slice(0, 12),
    achievements:titles.length ? titles : (num(s.realm, 0) >= 9 ? ['登临仙阶'] : ['走过一世人寰']),
    maxAchievement:titles[0] || (num(s.realm, 0) >= 6 ? '开宗立命' : '此生问道'),
    inherited:arr(s.v8Legacy && s.v8Legacy.inherited).slice(),
    trades:num(s.v8Trade && s.v8Trade.history && s.v8Trade.history.length, 0), chains:num(s.v8Chains && s.v8Chains.history && s.v8Chains.history.length, 0)
  };
  s.v8Legacy.ledger = ledger;
  return ledger;
}
function boundsEvil(s){
  let n = 0;
  try { if(window.V8Politics) Object.keys(s.v8Politics.worlds).forEach(wid => { arr(s.v8Politics.worlds[wid].factions).forEach(f => { n += Math.max(0, num(f.wanted, 0) - 2); }); }); } catch(_){}
  return Math.min(20, n);
}
function legacyOptions(s){
  const l = lifeLedger(s) || {};
  const opts = [];
  const hasArm = (l.weapon && (num(l.weapon.stage, 0) > 0 || arr(l.weapon.kinds).length));
  if(hasArm) opts.push({ id:'old_relic', name:'一件旧物', desc:'前世器灵留下的一点器纹，来世开炉时多一分底气。', gain:'器道亲和 + 器材寒铁 +1', cost:'来世初始灵石 -10，心魔 +2', available:true });
  if(arr(l.scriptures).length) opts.push({ id:'fragment', name:'一页残经', desc:'前世读过的帝经留下一句注脚，来世可换太初残页一枚。', gain:'帝经残页 +1', cost:'来世悟性 -1，旧经因果 +1', available:true });
  if(num(l.good, 0) + num(l.evil, 0) > 0) opts.push({ id:'dao_scar', name:'一道道痕', desc:'前世的善恶心境刻成一道痕，来世悟性更稳。', gain:'悟性 +3', cost:'来世心魔 +1，梦魇缠身', available:true });
  if(arr(l.unresolved).length) opts.push({ id:'karma_thread', name:'一段未还因果', desc:'把前世未了的事带在身上，来世更容易遇见相应的人。', gain:'人物回响提前，因果记忆保留', cost:'来世寿元 -2 年，旧账未清', available:true });
  if(arr(l.unresolved).length || num(l.evil, 0) >= 8) opts.push({ id:'enemy', name:'一个仇敌', desc:'前世的仇怨循着魂魄追来，来世开局便有通缉与寻仇。', gain:'仇敌线提前显化，善恶值 +1', cost:'来世心魔 +3，通缉 +1', available:true });
  if(!opts.length) opts.push({ id:'dao_scar', name:'一道道痕', desc:'即使前世平淡，走过一遭也会留下痕迹。', gain:'悟性 +2', cost:'来世心魔 +1', available:true });
  return opts.slice(0, 5);
}
function legacySelect(s, ids){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  const list = Array.isArray(ids) ? ids : [ids];
  const uniq = list.filter((x, i) => typeof x === 'string' && list.indexOf(x) === i);
  if(uniq.length > 2) return { ok:false, msg:'最多只能带两件遗产' };
  const valid = legacyOptions(s).map(x => x.id);
  const bad = uniq.filter(x => valid.indexOf(x) < 0);
  if(bad.length) return { ok:false, msg:'没有这些遗产：' + bad.join('、') };
  s.v8Legacy.selected = uniq.slice(0, 2);
  const names = legacyOptions(s).filter(x => uniq.indexOf(x.id) >= 0).map(x => x.name);
  return { ok:true, selected:s.v8Legacy.selected.slice(), text:names.length ? '你选定了来世携带：' + names.join('、') + '。轮回时才会扣下代价。' : '你决定空手入轮回，不欠来世。', costs:['代价将在转世时结算'] };
}
function legacyTradeMod(s){
  const l = s && s.v8Legacy;
  const hist = l && arr(l.history);
  const last = hist.length ? hist[hist.length - 1] : null;
  if(!last) return 1;
  const good = num(last.good, 0), evil = num(last.evil, 0);
  let mod = 1;
  if(good > evil) mod -= Math.min(0.04, (good - evil) * 0.004);
  else if(evil > good) mod += Math.min(0.06, (evil - good) * 0.004);
  return clamp(mod, 0.9, 1.08);
}
function applyToNewLife(s, selected, oldLedger, oldLegacy){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'来世尚未立起' };
  ensureAll(s);
  const l = ensureLegacy(s);
  const chosen = arr(selected).filter((x, i, a) => typeof x === 'string' && a.indexOf(x) === i).slice(0, 2);
  const prevHist = oldLegacy && arr(oldLegacy.history) ? oldLegacy.history.slice(-11) : [];
  l.history = prevHist.slice();
  if(oldLedger){
    const row = Object.assign({}, oldLedger, { closedAt:nowMonth(s), inherited:chosen.slice() });
    pushCap(l.history, row, 12, false);
    l.ledger = row;
  }
  const prev = oldLegacy && arr(oldLegacy.inherited) ? oldLegacy.inherited.slice(-6) : [];
  l.inherited = prev.concat(chosen).filter((x, i, a) => a.indexOf(x) === i).slice(-8);
  l.selected = [];
  let costStones = 0, costHeart = 0, costInsight = 0, costLife = 0;
  const names = [];
  chosen.forEach(id => {
    if(id === 'old_relic'){
      names.push('一件旧物'); costStones += 10; costHeart += 2;
      try { if(window.V7Armory && V7Armory.grantMaterial) V7Armory.grantMaterial(s, 'iron', 1); } catch(_){}
    } else if(id === 'fragment'){
      names.push('一页残经'); costInsight += 1;
      try { if(window.V7Dao && V7Dao.grantFragment) V7Dao.grantFragment(s, 'taichu', 1); } catch(_){}
    } else if(id === 'dao_scar'){
      names.push('一道道痕'); costHeart += 1;
      s.karma = s.karma || {};
      s.karma.insight = num(s.karma.insight, num(s.insight, 0)) + 3; s.insight = s.karma.insight;
    } else if(id === 'karma_thread'){
      names.push('一段未还因果'); costLife += 2;
    } else if(id === 'enemy'){
      names.push('一个仇敌'); costHeart += 3;
      try {
        const p = ensurePolitics(s); const w = p.worlds.qingming;
        if(w && w.factions && w.factions[0]){ w.factions[0].wanted = Math.max(1, num(w.factions[0].wanted, 0)); w.factions[0].grudge = num(w.factions[0].grudge, 0) + 3; }
      } catch(_){}
    }
  });
  if(chosen.length){
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - costStones));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + costHeart), 0, 100);
    s.karma = s.karma || {};
    s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, num(s.insight, 0)) - costInsight));
    s.insight = s.karma.insight;
    if(costLife) s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0) - costLife));
  }
  const oldBonds = arr(oldLedger && oldLedger.bonds).slice(0, 8).map(x => ({
    id:String(x && x.id || ''), name:String(x && x.name || '旧识'),
    favors:Math.max(0, Math.round(num(x && x.favors, 0))),
    grudges:Math.max(0, Math.round(num(x && x.grudges, 0))),
    alive:x && x.alive !== false
  }));
  if(oldLedger && oldLedger.reputation && typeof oldLedger.reputation === 'object'){
    const p = ensurePolitics(s);
    let touched = 0;
    Object.keys(oldLedger.reputation).forEach(wid => {
      const w = p.worlds[wid];
      const f = w && w.factions && w.factions[0];
      const oldRep = clamp(Math.round(num(oldLedger.reputation[wid], 0) * 0.25), -100, 100);
      if(!f || !oldRep) return;
      f.reputation = clamp(Math.round(num(f.reputation, 0) + oldRep), -100, 100);
      f.relation = clamp(Math.round(num(f.relation, 0) + (oldRep > 0 ? 2 : -2)), -100, 100);
      touched++;
    });
    if(touched){
      p.seq += 1;
      pushCap(p.history, { id:'legacy_' + p.seq, at:nowMonth(s), kind:'legacy', action:'前世声望', text:'前世声望余波落入 ' + touched + ' 处界域。' }, 80, false);
    }
  }
  if((chosen.indexOf('karma_thread') >= 0 || chosen.indexOf('enemy') >= 0) && oldBonds.length){
    const b = ensureBonds(s);
    const now = nowMonth(s);
    const keep = chosen.indexOf('karma_thread') >= 0 ? 3 : 1;
    oldBonds.slice(0, keep).forEach((ob, i) => {
      const key = 'past_' + (ob.id || (i + 1));
      let p = (ob.id && b.people[ob.id]) || b.people[key];
      const nasty = ob.grudges > ob.favors || (chosen.indexOf('enemy') >= 0 && i === 0 && ob.grudges > 0);
      if(!p){
        p = b.people[key] = {
          id:ob.id || key, name:ob.name || '前世旧识', faction:'跨世旧识',
          relationScore:clamp(ob.favors * 2 - ob.grudges * 2, -30, 30),
          relation:clamp(ob.favors * 2 - ob.grudges * 2, -30, 30),
          favors:Math.min(2, ob.favors), grudges:Math.min(2, ob.grudges),
          memory:[], alive:ob.alive !== false, firstMet:now, lastSeen:now,
          status:nasty ? '循旧账而来' : '带着旧缘而来', echo:null, v8Known:true
        };
      }
      p.v8Known = true;
      p.favors = Math.max(num(p.favors, 0), Math.min(2, ob.favors));
      p.grudges = Math.max(num(p.grudges, 0), Math.min(2, ob.grudges));
      p.relationScore = clamp(Math.round(num(p.relationScore, 0) + ob.favors * 2 - ob.grudges * 2), -100, 100);
      p.relation = num(p.relationScore, 0);
      p.lastSeen = now;
      p.echo = {
        at:now + 3 + (hash(seedOf(s) + '|legacy-bond|' + p.id + ':' + now) % 6),
        text:nasty ? '前世的旧怨循着魂魄追来。' : '前世的善缘在今生有了回音。',
        tag:nasty ? '仇怨' : '恩情', scheduled:false, fired:false
      };
      pushCap(p.memory, { at:now, text:'前世留下的旧账：恩 ' + ob.favors + ' · 怨 ' + ob.grudges + '。', tag:nasty ? '仇怨' : '恩情' }, 12, false);
    });
  }
  l.pending = {
    at:nowMonth(s), selected:chosen.slice(), tradeMod:legacyTradeMod(s),
    enemy:chosen.indexOf('enemy') >= 0, memory:chosen.indexOf('karma_thread') >= 0,
    oldBonds
  };
  ensureBuild(s); computeBuildScores(s);
  trace(s, 'discover', '带着前世遗产进入来世：' + (names.join('、') || '空手重来'), 'legacy:' + nowMonth(s));
  const costs = [];
  if(chosen.length){ if(costStones) costs.push('灵石 -' + costStones); if(costHeart) costs.push('心魔 +' + costHeart); if(costInsight) costs.push('悟性 -' + costInsight); if(costLife) costs.push('寿元 -' + costLife + ' 年'); }
  return { ok:true, inherited:l.inherited.slice(), selected:chosen.slice(), costs, text:chosen.length ? '来世带着旧物与旧账落地：' + names.join('、') + '。' : '来世空手落地，没有带来任何旧物。' };
}

const POLITICAL_ACTIONS = ['征税','征兵','边境冲突','悬赏','禁运','追杀','通商','政权变化'];
function factionOfWorld(p, worldId, index){
  const w = p.worlds[worldId];
  if(!w || !w.factions.length) return null;
  return w.factions[clamp(Math.round(num(index, 0)), 0, w.factions.length - 1)];
}
function dominantFaction(p, worldId){
  const w = p.worlds[worldId];
  if(!w || !w.factions.length) return null;
  return w.factions.slice().sort((a, b) => (b.relation + b.reputation) - (a.relation + a.reputation) || String(a.id).localeCompare(String(b.id)))[0];
}
function politicalTrace(s, worldId, f, action, text){
  const p = ensurePolitics(s);
  p.seq += 1;
  pushCap(p.history, { id:'pol_' + p.seq, at:nowMonth(s), worldId, faction:f ? f.id : '', action, text:String(text || '').slice(0, 120) }, 80, false);
}
function allyWorldOf(s, worldId){
  const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
  const idx = worlds.findIndex(w => w.id === worldId);
  if(idx < 0 || worlds.length < 2) return '';
  return worlds[(idx + 1 + (hash(seedOf(s) + '|ally-world|' + worldId) % Math.max(1, worlds.length - 1))) % worlds.length].id;
}
function offend(s, worldId, amount){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w) return { ok:false };
  const f = dominantFaction(p, worldId);
  if(!f) return { ok:false };
  const n = Math.max(1, Math.round(num(amount, 1)));
  f.relation = clamp(f.relation - n * 2, -100, 100);
  f.reputation = clamp(f.reputation - n, -100, 100);
  f.grudge = clamp(f.grudge + n, 0, 99);
  const aw = allyWorldOf(s, worldId);
  if(aw && p.worlds[aw] && p.worlds[aw].factions.length){
    const af = p.worlds[aw].factions[0];
    af.relation = clamp(af.relation - n, -100, 100);
    af.grudge = clamp(af.grudge + 1, 0, 99);
  }
  politicalTrace(s, worldId, f, '敌意传播', '你在' + worldName(worldId) + '得罪' + f.name + '，' + (aw ? worldName(aw) + '的盟友也记下此事' : '此事尚未传远'));
  return { ok:true, faction:f, allyWorld:aw };
}
function politicsTick(s, now){
  const p = ensurePolitics(s);
  const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
  let acted = 0;
  worlds.forEach((def, wi) => {
    const w = p.worlds[def.id];
    if(!w) return;
    const f = w.factions[hash(seedOf(s) + '|pol-actor|' + def.id + '|' + now) % Math.max(1, w.factions.length)];
    if(!f) return;
    const action = POLITICAL_ACTIONS[hash(seedOf(s) + '|pol-action|' + def.id + '|' + now) % POLITICAL_ACTIONS.length];
    f.lastActionAt = now; w.lastActionAt = now; f.monthlyAction = action;
    if(action === '征税'){
      w.tax = clamp(w.tax + 1, 0, 30);
      if(s.v7Cosmos && s.v7Cosmos.currentWorldId === def.id && num(s.stones, 0) > 0){
        const toll = Math.min(8, Math.max(2, Math.round(num(s.stones, 0) * 0.01)));
        s.stones = Math.max(0, Math.round(num(s.stones, 0) - toll));
        politicalTrace(s, def.id, f, action, f.name + '征收行税，灵石 -' + toll);
      } else politicalTrace(s, def.id, f, action, f.name + '调高行税，物价随之抬升');
    } else if(action === '征兵'){
      if(s.v7Cosmos && s.v7Cosmos.currentWorldId === def.id && f.relation < 3){
        s.hp = Math.max(1, Math.round(num(s.hp, 100) - 3));
        politicalTrace(s, def.id, f, action, f.name + '强征随行劳役，气血 -3');
      } else politicalTrace(s, def.id, f, action, f.name + '扩军，边地人手吃紧');
    } else if(action === '边境冲突'){
      const other = w.factions.find(x => x.id !== f.id);
      if(other){ other.relation = clamp(other.relation - 2, -100, 100); f.grudge += 1; }
      politicalTrace(s, def.id, f, action, f.name + '与' + (other ? other.name : '邻脉') + '在边境起冲突');
    } else if(action === '悬赏'){
      if(f.wanted > 0) f.wanted = clamp(f.wanted + 1, 0, 9);
      else if(s.v7Cosmos && s.v7Cosmos.visited && s.v7Cosmos.visited[def.id] && num(s.v7Cosmos.visited[def.id].reputation, 0) < 1) f.wanted = 1;
      politicalTrace(s, def.id, f, action, f.name + '把你的行踪写进悬赏榜');
    } else if(action === '禁运'){
      w.embargo = 6;
      politicalTrace(s, def.id, f, action, f.name + '禁运异界货物，商价上涨');
    } else if(action === '追杀'){
      if(f.wanted >= 4){
        const loss = 8; s.stones = Math.max(0, Math.round(num(s.stones, 0) - loss));
        s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
        s.heartDemon = clamp(Math.round(num(s.heartDemon, 100) + 1), 0, 100);
        politicalTrace(s, def.id, f, action, f.name + '循着通缉追来：灵石 -8、气血 -4、心魔 +1');
        trace(s, 'cost', f.name + '追杀：灵石 -8 · 气血 -4', 'politics:' + def.id);
      } else politicalTrace(s, def.id, f, action, f.name + '派出追兵搜查旧案');
    } else if(action === '通商'){
      f.relation = clamp(f.relation + 2, -100, 100); w.tax = Math.max(0, w.tax - 1); w.embargo = Math.max(0, w.embargo - 2);
      politicalTrace(s, def.id, f, action, f.name + '开市通商，关系回暖');
    } else {
      const next = w.factions[(w.factions.indexOf(f) + 1) % w.factions.length];
      w.government = next ? next.name : f.name;
      w.factions.forEach(x => { x.relation = clamp(Math.round(x.relation * 0.7), -100, 100); });
      politicalTrace(s, def.id, next || f, action, '政权变化：' + w.government + '掌局');
    }
    if(w.embargo) w.embargo = Math.max(0, w.embargo - 1);
    acted++;
  });
  p.lastMonth = now;
  return acted;
}
function politicsEntryGate(s, worldId){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w) return { ok:true, costs:[] };
  const f = dominantFaction(p, worldId);
  const cosRow = s.v7Cosmos && s.v7Cosmos.visited && s.v7Cosmos.visited[worldId];
  const wanted = Math.max(num(f && f.wanted, 0), num(cosRow && cosRow.wanted, 0));
  if(wanted >= 7) return { ok:false, msg:f.name + '已下追缉令，界门盘查森严，暂时不能入界' };
  const costs = [];
  if(wanted >= 4){ s.stones = Math.max(0, Math.round(num(s.stones, 0) - 12)); s.hp = Math.max(1, Math.round(num(s.hp, 100) - 3)); costs.push('势力盘查：灵石 -12 · 气血 -3'); }
  if(f && f.relation <= -20 && num(f.reputation, 0) <= -8) return { ok:false, msg:f.name + '封了界门，拒绝你通行' };
  if(f && f.grudge >= 5 && wanted < 4){ s.stones = Math.max(0, Math.round(num(s.stones, 0) - 6)); costs.push(f.name + '索要旧账：灵石 -6'); }
  return { ok:true, costs, faction:f };
}
function politicsOnEnter(s, worldId, result){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w) return [];
  const f = dominantFaction(p, worldId);
  const cosRow = s.v7Cosmos && s.v7Cosmos.visited && s.v7Cosmos.visited[worldId];
  const extras = [];
  if(f && cosRow){
    f.identity = cosRow.identity || '外来者';
    f.reputation = clamp(Math.round(num(cosRow.reputation, 0)), -100, 100);
    f.wanted = clamp(Math.max(f.wanted, Math.round(num(cosRow.wanted, 0))), 0, 9);
    if(f.wanted >= 4 && !result.politicsPursuit){
      s.hp = Math.max(1, Math.round(num(s.hp, 100) - 5)); s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 2), 0, 100);
      extras.push(f.name + '追索：气血 -5 · 心魔 +2');
      trace(s, 'cost', f.name + '入界追索：气血 -5 · 心魔 +2', 'politics:' + worldId);
    }
  }
  return extras;
}
function politicsOnChoice(s, worldId, choice, result){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w || !result || !result.ok) return [];
  const f = dominantFaction(p, worldId);
  const cosRow = s.v7Cosmos && s.v7Cosmos.visited && s.v7Cosmos.visited[worldId];
  const good = arr(result.gains).some(x => /界域资源|灵石 \+/.test(String(x)));
  const extras = [];
  if(f && cosRow){
    if(good){
      f.reputation = clamp(Math.round(num(cosRow.reputation, 0)), -100, 100);
      f.relation = clamp(f.relation + (choice === 0 ? 2 : 1), -100, 100);
      if(choice === 0) extras.push(f.name + '记住了你的胆气');
    } else {
      f.wanted = clamp(Math.max(f.wanted, num(cosRow.wanted, 0) + (choice === 0 ? 1 : 0)), 0, 9);
      offend(s, worldId, 1);
      extras.push(f.name + '记下这一笔');
    }
  }
  const wanted = f ? Math.max(f.wanted, num(cosRow && cosRow.wanted, 0)) : 0;
  if(wanted >= 5){
    const loss = Math.min(14, Math.max(5, Math.round(num(s.stones, 0) * 0.03)));
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - loss));
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 4));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    extras.push('通缉追杀：灵石 -' + loss + ' · 气血 -4 · 心魔 +1');
    politicalTrace(s, worldId, f, '追杀', f.name + '因通缉追杀而来');
    trace(s, 'cost', '通缉追杀：灵石 -' + loss + ' · 气血 -4', 'politics:' + worldId);
  }
  return extras;
}
function politicsExitCost(s, worldId){
  const p = ensurePolitics(s);
  const f = dominantFaction(p, worldId);
  const cosRow = s.v7Cosmos && s.v7Cosmos.visited && s.v7Cosmos.visited[worldId];
  const wanted = f ? Math.max(f.wanted, num(cosRow && cosRow.wanted, 0)) : 0;
  if(wanted >= 4){
    const stones = Math.min(12, Math.max(4, Math.round(num(s.stones, 0) * 0.03)));
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - stones));
    s.hp = Math.max(1, Math.round(num(s.hp, 100) - 3));
    politicalTrace(s, worldId, f, '追杀', '离界时被' + (f ? f.name : '当地势力') + '追索：灵石 -' + stones + ' · 气血 -3');
    trace(s, 'cost', '离界追索：灵石 -' + stones + ' · 气血 -3', 'politics:' + worldId);
    return [worldName(worldId) + '追索：灵石 -' + stones + ' · 气血 -3'];
  }
  return [];
}
function politicsHelp(s, worldId){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w) return { ok:false, msg:'此界势力尚未显化' };
  const now = nowMonth(s);
  if(num(w.lastHelpAt, 0) >= now) return { ok:false, msg:'本月已经求过一次，再等一月' };
  const f = w.factions.slice().sort((a, b) => (b.relation + b.reputation) - (a.relation + a.reputation))[0];
  if(!f || (f.relation < 6 && f.reputation < 8)) return { ok:false, msg:'人情尚浅，无人肯替你把话说到明处' };
  w.lastHelpAt = now;
  f.relation = clamp(f.relation - 2, -100, 100);
  f.wanted = Math.max(0, f.wanted - 1);
  s.stones = Math.round(num(s.stones, 0) + 10);
  s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) - 1), 0, 100);
  politicalTrace(s, worldId, f, '通商', f.name + '替你压下一桩盘查，并送来十枚灵石');
  return { ok:true, text:f.name + '收了旧情，替你压下盘查，赠灵石 +10。', gains:['灵石 +10', '通缉 -1', '心魔 -1'], costs:[f.name + '人情 -2'] };
}
function politicsPriceFactor(s, worldId){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w) return 1;
  const f = dominantFaction(p, worldId);
  let k = 1;
  if(f){
    if(f.wanted >= 4) k += 0.12 + Math.min(0.18, f.wanted * 0.025);
    if(f.reputation > 0) k -= Math.min(0.15, f.reputation * 0.004);
    if(f.reputation < 0) k += Math.min(0.15, Math.abs(f.reputation) * 0.01);
    if(f.relation > 8) k -= Math.min(0.08, (f.relation - 8) * 0.004);
    if(f.relation < -8) k += Math.min(0.1, Math.abs(f.relation + 8) * 0.006);
  }
  k += Math.min(0.12, num(w.tax, 0) * 0.006);
  if(w.embargo > 0) k += 0.1;
  return clamp(k, 0.68, 1.65);
}
function politicsAttitude(s, worldId){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId];
  if(!w || !w.factions.length) return '未定';
  const f = dominantFaction(p, worldId);
  if(f.wanted >= 7) return '追缉';
  if(f.wanted >= 4) return '盘查';
  if(f.relation >= 10) return '亲近';
  if(f.relation <= -12) return '敌视';
  return f.relation >= 2 ? '观望偏善' : '观望';
}
function politicsSummaryHtml(s, worldId, compact){
  const p = ensurePolitics(s);
  const w = p.worlds[worldId || (s.v7Cosmos && s.v7Cosmos.currentWorldId) || ''];
  if(!w) return '';
  const f = dominantFaction(p, worldId || '');
  if(!f) return '';
  const att = politicsAttitude(s, worldId || '');
  return '<div class="v8-note"><b>势力态度 · ' + esc(f.name) + '</b><span>' + esc(att) + ' · 关系 ' + f.relation + ' · 声望 ' + f.reputation + ' · 通缉 ' + f.wanted + (w.government ? ' · 当政 ' + esc(w.government) : '') + '</span>' +
    (compact ? '' : '<button type="button" class="v8-inline-btn" data-v8open="politics">处理势力</button>') + '</div>';
}

function basePrice(s, worldId, resource){
  if(basePriceHook){ try { return Math.max(1, basePriceHook(s, worldId, resource)); } catch(_){} }
  try { if(window.V7Cosmos && V7Cosmos.basePriceOf) return Math.max(1, V7Cosmos.basePriceOf(s, worldId, resource)); } catch(_){}
  return 30;
}
function tradeQuote(s, worldId, resource){
  const t = ensureTrade(s);
  const w = t.worlds[worldId];
  const base = basePrice(s, worldId, resource);
  const stock = w && w.stock ? num(w.stock[resource], 5) : 5;
  const demand = w && w.demand ? num(w.demand[resource], 3) : 3;
  const scarcity = clamp((demand - stock) / 24, -0.18, 0.38);
  const drift = (unit(seedOf(s), 'trade-drift:' + worldId + ':' + resource + ':' + Math.floor(nowMonth(s) / 3)) - 0.5) * 0.1;
  const pol = politicsPriceFactor(s, worldId);
  const tradeMod = window.V8World && V8World.Build ? V8Build.modifiers(s, 'trade') : {};
  const build = num(tradeMod.price, 1);
  const profit = Math.max(1, num(tradeMod.profit, 1));
  const legacy = window.V8Legacy ? V8Legacy.tradeMod(s) : 1;
  const difficulty = window.V10Core && typeof V10Core.marketFactors === 'function' ? V10Core.marketFactors(s) : { buy:1, sell:1 };
  const mid = Math.max(4, base * (1 + scarcity + drift + (w ? num(w.bias, 0) : 0)) * pol * build * legacy);
  const low = Math.max(3, Math.round(mid * 0.92));
  const high = Math.max(low + 1, Math.round(mid * 1.1));
  const buy = Math.max(low + 1, Math.round(high * 1.02 * num(difficulty.buy, 1)));
  const sell = Math.max(2, Math.ceil(low * 0.98 * profit * num(difficulty.sell, 1)));
  return { worldId, resource, base:Math.round(base), low, high, buy, sell, stock, demand, politics:pol, riskBand:Math.round(clamp(0.08 + (worldDef(worldId) ? worldDef(worldId).danger * 0.04 : 0.08) + (stock < demand ? 0.05 : 0), 0.04, 0.42) * 100) };
}
function tradeInventoryCount(t){ return Object.values(t.inventory).reduce((a, x) => a + Math.max(0, num(x, 0)), 0); }
function markTradeKnown(s, worldId){
  const t = ensureTrade(s);
  if(worldDef(worldId)) t.known[worldId] = nowMonth(s);
  return t.known[worldId] || 0;
}
function tradeBuy(s, worldId, resource, qty){
  const t = ensureTrade(s);
  const rawQty = Number(qty);
  if(!Number.isFinite(rawQty) || rawQty <= 0) return { ok:false, msg:'进货数量必须是正整数' };
  const q = Math.max(1, Math.min(20, Math.round(rawQty)));
  if(!t.known[worldId]) return { ok:false, msg:'还没有这条商路的可靠消息' };
  const def = worldDef(worldId);
  if(!def || def.resources.indexOf(resource) < 0) return { ok:false, msg:'此界不流通这件货' };
  const quote = tradeQuote(s, worldId, resource);
  if(!Number.isFinite(quote.stock) || quote.stock < q) return { ok:false, msg:'此界库存不足' + (quote.stock > 0 ? '（仅剩 ' + Math.floor(quote.stock) + '）' : '（已售罄）') };
  const total = quote.buy * q;
  if(!Number.isFinite(total) || total < 0) return { ok:false, msg:'行情异常，交易已取消' };
  if(num(s.stones, 0) < total) return { ok:false, msg:'灵石不足' };
  if(tradeInventoryCount(t) + q > t.warehouse) return { ok:false, msg:'仓容不足，先出清存货或扩充仓库' };
  s.stones = Math.round(num(s.stones, 0) - total);
  t.inventory[resource] = Math.round(num(t.inventory[resource], 0) + q);
  t.worlds[worldId].stock[resource] = clamp(Math.round(num(t.worlds[worldId].stock[resource], quote.stock) - q), 0, 99);
  t.worlds[worldId].demand[resource] = Math.min(99, num(t.worlds[worldId].demand[resource], quote.demand) + Math.ceil(q / 2));
  const row = { at:nowMonth(s), kind:'buy', worldId, resource, qty:q, price:total };
  pushCap(t.history, row, 60, false);
  trace(s, 'cost', '进货：灵石 -' + total, 'trade:' + worldId + ':' + resource);
  return { ok:true, total, quote, text:'收入' + resource + ' ×' + q + '，花去 ' + total + ' 灵石。', gains:[resource + ' ×' + q], costs:['灵石 -' + total] };
}
function tradeSell(s, worldId, resource, qty){
  const t = ensureTrade(s);
  const q = Math.max(1, Math.min(20, Math.round(num(qty, 1))));
  if(!t.known[worldId]) return { ok:false, msg:'这条商路尚未探明' };
  if(num(t.inventory[resource], 0) < q) return { ok:false, msg:'仓中没有这么多货' };
  const quote = tradeQuote(s, worldId, resource);
  const total = quote.sell * q;
  t.inventory[resource] = Math.max(0, Math.round(num(t.inventory[resource], 0) - q));
  if(!t.inventory[resource]) delete t.inventory[resource];
  s.stones = Math.round(num(s.stones, 0) + total);
  t.worlds[worldId].stock[resource] = Math.min(99, num(t.worlds[worldId].stock[resource], quote.stock) + q);
  t.worlds[worldId].demand[resource] = Math.max(0, num(t.worlds[worldId].demand[resource], quote.demand) - Math.ceil(q / 2));
  const row = { at:nowMonth(s), kind:'sell', worldId, resource, qty:q, price:total };
  pushCap(t.history, row, 60, false);
  trace(s, 'reward', '出货：灵石 +' + total, 'trade:' + worldId + ':' + resource);
  return { ok:true, total, quote, text:'卖出' + resource + ' ×' + q + '，得 ' + total + ' 灵石。', gains:['灵石 +' + total], costs:[resource + ' -' + q] };
}
function tradePlan(s, opts){
  opts = opts || {};
  const t = ensureTrade(s);
  const from = opts.from || (s.v7Cosmos && s.v7Cosmos.currentWorldId) || '';
  const to = opts.to || '';
  const resource = opts.resource || '';
  const qty = Math.max(1, Math.min(20, Math.round(num(opts.qty, 1))));
  if(!from || !to || from === to) return { ok:false, msg:'起止商路不明确' };
  if(!t.known[to]) return { ok:false, msg:'目的界尚未探明' };
  const cos = s.v7Cosmos || {};
  const active = cos.active && !cos.active.done;
  if(num(t.contracts.length, 0) >= 3) return { ok:false, msg:'三支商队都在路上，先等回信' };
  if(num(t.inventory[resource], 0) < qty) return { ok:false, msg:'仓中货物不足，先在产地进货' };
  const fromQuote = tradeQuote(s, from, resource);
  const toQuote = tradeQuote(s, to, resource);
  const months = 1 + Math.floor(unit(seedOf(s), 'caravan-months:' + from + ':' + to + ':' + resource) * 3);
  const guardFee = opts.guard ? 7 * qty : 0;
  const insuranceFee = opts.insurance ? Math.max(3, Math.round(toQuote.high * qty * 0.06)) : 0;
  const fee = guardFee + insuranceFee;
  if(num(s.stones, 0) < fee) return { ok:false, msg:'押货或保险费用不足' };
  s.stones = Math.round(num(s.stones, 0) - fee);
  t.inventory[resource] = Math.round(num(t.inventory[resource], 0) - qty);
  if(!t.inventory[resource]) delete t.inventory[resource];
  t.seq += 1;
  const risk = clamp(0.08 + (worldDef(to).danger || 1) * 0.04 + (opts.smuggle ? 0.22 : 0) - (opts.guard ? 0.05 : 0), 0.02, 0.55);
  const row = {
    id:'caravan_' + t.seq + '_' + nowMonth(s), from, to, resource, qty,
    departAt:nowMonth(s), arriveAt:nowMonth(s) + months, guard:!!opts.guard, insurance:!!opts.insurance,
    smuggle:!!opts.smuggle, hoard:!!opts.hoard, risk, fee, status:'transit', baseValue:toQuote.sell * qty
  };
  t.contracts.push(row);
  trace(s, 'cost', '商队启程：费用 -' + fee, 'trade:' + row.id);
  return { ok:true, contract:row, months, risk, text:'商队已经启程，' + months + ' 月后抵达' + worldName(to) + '。', costs:['灵石 -' + fee] };
}
function settleContract(s, row, now){
  const t = ensureTrade(s);
  const roll = unit(seedOf(s), 'caravan:' + row.id + ':' + row.arriveAt);
  const inspection = unit(seedOf(s), 'inspect:' + row.id + ':' + row.arriveAt);
  if(row.smuggle && inspection < 0.18){
    row.status = 'seized';
    s.stones = Math.max(0, Math.round(num(s.stones, 0) - 15));
    const hist = { at:now, kind:'seized', id:row.id, from:row.from, to:row.to, resource:row.resource, qty:row.qty, text:'走私货物被查没，另罚灵石 15', costs:['货物全损', '灵石 -15'] };
    pushCap(t.history, hist, 60, false);
    trace(s, 'cost', '商队被查：' + row.resource + ' ×' + row.qty + ' 被没收', 'trade:' + row.id);
    return hist;
  }
  if(roll < row.risk){
    const ratio = 0.35 + unit(seedOf(s), 'loss:' + row.id) * 0.65;
    const lost = Math.max(1, Math.round(row.qty * ratio));
    const kept = row.qty - lost;
    let insured = 0;
    if(row.insurance) insured = Math.round(row.baseValue * (lost / row.qty) * 0.7);
    if(insured){ s.stones = Math.round(num(s.stones, 0) + insured); }
    if(kept > 0 && row.hoard){ t.inventory[row.resource] = Math.round(num(t.inventory[row.resource], 0) + kept); }
    else if(kept > 0){
      const quote = tradeQuote(s, row.to, row.resource);
      const gross = quote.sell * kept;
      const tariff = row.smuggle ? 0 : Math.round(gross * 0.12);
      s.stones = Math.round(num(s.stones, 0) + gross - tariff);
      t.worlds[row.to].stock[row.resource] = Math.min(99, num(t.worlds[row.to].stock[row.resource], quote.stock) + kept);
    }
    row.status = 'robbed';
    const hist = { at:now, kind:'robbed', id:row.id, from:row.from, to:row.to, resource:row.resource, qty:row.qty, lost, insured, text:'商队遭劫，损失 ' + lost + ' 件' + (insured ? '，保险赔回 ' + insured + ' 灵石' : ''), costs:['货损 ' + lost], gains:insured ? ['保险 +' + insured] : [] };
    pushCap(t.history, hist, 60, false);
    trace(s, 'cost', '商队遭劫：' + row.resource + ' 损失 ' + lost, 'trade:' + row.id);
    if(insured) trace(s, 'reward', '保险赔付：灵石 +' + insured, 'trade:' + row.id);
    return hist;
  }
  row.status = 'arrived';
  if(row.hoard){
    t.inventory[row.resource] = Math.round(num(t.inventory[row.resource], 0) + row.qty);
    const hist = { at:now, kind:'hoard', id:row.id, from:row.from, to:row.to, resource:row.resource, qty:row.qty, text:'商队抵达，货物继续囤在仓中' };
    pushCap(t.history, hist, 60, false);
    trace(s, 'reward', '商队抵达，囤货 ' + row.resource + ' ×' + row.qty, 'trade:' + row.id);
    return hist;
  }
  const quote = tradeQuote(s, row.to, row.resource);
  const gross = quote.sell * row.qty;
  const tariff = row.smuggle ? 0 : Math.round(gross * 0.12);
  const net = gross - tariff;
  s.stones = Math.round(num(s.stones, 0) + net);
  t.worlds[row.to].stock[row.resource] = Math.min(99, num(t.worlds[row.to].stock[row.resource], quote.stock) + row.qty);
  t.worlds[row.to].demand[row.resource] = Math.max(0, num(t.worlds[row.to].demand[row.resource], quote.demand) - Math.ceil(row.qty / 2));
  row.status = 'sold'; row.net = net;
  const hist = { at:now, kind:'arrived', id:row.id, from:row.from, to:row.to, resource:row.resource, qty:row.qty, gross, tariff, net, smuggle:row.smuggle, text:'商队抵达' + worldName(row.to) + '，售得 ' + net + ' 灵石' + (tariff ? '（关税 -' + tariff + '）' : '（未纳关税）'), gains:['灵石 +' + net], costs:tariff ? ['关税 -' + tariff] : ['绕税风险'] };
  pushCap(t.history, hist, 60, false);
  trace(s, 'reward', '商队抵达结算：灵石 +' + net, 'trade:' + row.id);
  trace(s, 'echo', '商路抵达' + worldName(row.to) + '，当地库存与需求已变', 'trade:' + row.id);
  return hist;
}
function tradeTick(s, now){
  const t = ensureTrade(s);
  if(!t) return 0;
  let changed = 0;
  t.contracts.slice().forEach(row => {
    if(row.status === 'transit' && row.arriveAt <= now){ settleContract(s, row, now); changed++; }
  });
  t.contracts = t.contracts.filter(x => x.status === 'transit').slice(-12);
  if(t.known) Object.keys(t.known).forEach(k => { if(!t.known[k]) delete t.known[k]; });
  if(now - t.lastTick >= 3){
    const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
    worlds.forEach(def => {
      const w = t.worlds[def.id];
      if(!w) return;
      (def.resources || []).forEach(res => {
        const shift = Math.floor(unit(seedOf(s), 'stock-shift:' + def.id + ':' + res + ':' + now) * 5) - 2;
        w.stock[res] = clamp(Math.round(num(w.stock[res], 6) + shift), 0, 99);
        w.demand[res] = clamp(Math.round(num(w.demand[res], 3) + (shift < 0 ? 1 : -1)), 0, 99);
        w.bias = clamp((unit(seedOf(s), 'bias:' + def.id + ':' + res + ':' + now) - 0.5) * 0.1, -0.25, 0.25);
      });
    });
    t.lastTick = now;
  }
  return changed;
}
function tradeAdjust(s, worldId, resource, stockDelta, demandDelta, source){
  const t = ensureTrade(s);
  const w = t.worlds[worldId];
  if(!w) return;
  if(resource){
    w.stock[resource] = clamp(Math.round(num(w.stock[resource], 5) + num(stockDelta, 0)), 0, 99);
    w.demand[resource] = clamp(Math.round(num(w.demand[resource], 3) + num(demandDelta, 0)), 0, 99);
  } else {
    Object.keys(w.stock).forEach(k => { w.stock[k] = clamp(Math.round(num(w.stock[k], 5) + num(stockDelta, 0)), 0, 99); });
    Object.keys(w.demand).forEach(k => { w.demand[k] = clamp(Math.round(num(w.demand[k], 3) + num(demandDelta, 0)), 0, 99); });
  }
  pushCap(t.history, { at:nowMonth(s), kind:'event', worldId, resource, source:source || '市场', stockDelta:num(stockDelta, 0), demandDelta:num(demandDelta, 0) }, 60, false);
}
function tradeOnAuctionSettle(s, result){
  if(!s || !result || !result.ok) return;
  const won = arr(result.result && result.result.won);
  const worldId = won.length ? 'taichu' : 'mofa';
  tradeAdjust(s, worldId, worldId === 'taichu' ? '残诏金简' : '契约羊皮', -1, 2, '拍卖');
  if(won.length) trace(s, 'echo', '拍卖成交改变太初残诏供需', 'auction');
}
function tradeOnSectResolve(s, result){
  if(!s || !result || !result.ok) return;
  const gained = arr(result.gains).join(' ');
  if(/矿利/.test(gained)) tradeAdjust(s, 'wudao', '龙纹铁骨', -1, 2, '宗门');
  else if(/暂和/.test(gained)) tradeAdjust(s, 'taichu', '残诏金简', 1, 1, '宗门');
  else tradeAdjust(s, 'mofa', '契约羊皮', -1, 1, '宗门');
  trace(s, 'echo', '宗门争端落幕，诸天供需随之挪动', 'sect');
}

/* ==================== 六构筑与共鸣盘 ==================== */
function buildRanking(s){
  const b = ensureBuild(s);
  return BUILDS.slice().sort((x, y) => (b.scores[y.id] || 0) - (b.scores[x.id] || 0) || BUILDS.indexOf(x) - BUILDS.indexOf(y))
    .map((x, i) => ({ id:x.id, name:x.name, score:b.scores[x.id] || 0, order:i }));
}
function modifiers(s, kind){
  const b = ensureBuild(s);
  const def = BUILD_BY_ID[b.active] || BUILDS[0];
  const res = arr(b.resonance);
  const resPower = res.reduce((a, r) => a * num(r.power, 1.05), 1);
  const resDisc = Math.min(0.12, res.reduce((a, r) => a + num(r.discount, 0), 0));
  if(kind === 'battle'){
    let crewPower = 0, crewGuard = 0, arenaPower = 0, hypeBattle = 1;
    try { if(window.V9Crew && typeof V9Crew.support === 'function'){ const cs = V9Crew.support(s) || {}; crewPower = num(cs.power, 0); crewGuard = num(cs.guard, 0); } } catch(_){}
    try { if(window.V9Arena && typeof V9Arena.titleBonus === 'function') arenaPower = num(V9Arena.titleBonus(s).power, 0); } catch(_){}
    try { if(window.V9Hype && typeof V9Hype.bonuses === 'function') hypeBattle = num(V9Hype.bonuses(s).battle, 1); } catch(_){}
    const titleScale = 1 + Math.max(0, arenaPower) + Math.max(0, hypeBattle - 1);
    return { power:def.power * resPower * (1 + crewPower) * titleScale, guard:def.guard * (1 + Math.min(0.12, (resPower - 1) * 0.55)) * (1 + crewGuard) * (1 + (titleScale - 1) * 0.5), move:def.move, cost:def.cost, resonance:res.length };
  }
  if(kind === 'world' || kind === 'trade'){
    let profit = 1;
    try { if(window.V9Crew && typeof V9Crew.support === 'function') profit += Math.max(0, num(V9Crew.support(s).trade, 0)); } catch(_){}
    try { if(window.V9Hype && typeof V9Hype.bonuses === 'function') profit *= Math.max(1, num(V9Hype.bonuses(s).tradeProfit, 1)); } catch(_){}
    return { price:Math.max(0.72, 1 - num(def.worldDiscount, 0) - resDisc), profit:Math.max(1, profit) };
  }
  if(kind === 'system'){
    if(!b.engaged) return { forge:1, brew:1, cave:1, insight:1 };
    const d = Math.min(0.35, num(def.systemDiscount, 0) + resDisc);
    return { forge:1 - d, brew:1 - d, cave:1 - d * 0.7, insight:1 - d * 0.6 };
  }
  return { build:def.id, name:def.name, power:def.power, guard:def.guard, resonance:res.length, discount:resDisc };
}
function switchBuild(s, id){
  s = stateNow(s);
  if(!s || !s.created) return { ok:false, msg:'命途尚未落笔' };
  ensureAll(s);
  if(!BUILD_BY_ID[id]) return { ok:false, msg:'没有这类构筑' };
  const b = s.v8Build;
  if(b.active === id && b.engaged) return { ok:false, msg:'当前已循着这门构筑' };
  if(!b.engaged && b.active === id){
    b.engaged = true;
    b.scores = computeBuildScores(s);
    b.resonance = computeResonance(s, b);
    trace(s, 'choice', '循着已有积累定下构筑：' + BUILD_BY_ID[id].name, 'build:' + nowMonth(s));
    return { ok:true, text:'你循着已有的积累，定下「' + BUILD_BY_ID[id].name + '」。此后经营与战斗都会带上这门构筑的印记。', gains:['构筑生效：' + BUILD_BY_ID[id].name + (b.resonance.length ? ' · 共鸣 ' + b.resonance.length + ' 条' : '')], costs:[], build:b };
  }
  const now = nowMonth(s);
  if(b.switchedAt >= now) return { ok:false, msg:'刚转过构筑，至少等一个月再改弦更张' };
  if(num(s.stones, 0) < 30) return { ok:false, msg:'转构筑需 30 灵石、心魔 +2 与一道悟性' };
  const from = b.active, fromDef = BUILD_BY_ID[from], toDef = BUILD_BY_ID[id];
  s.stones = Math.max(0, Math.round(num(s.stones, 0) - 30));
  s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 2), 0, 100);
  s.karma = s.karma || {};
  s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, num(s.insight, 0)) - 1));
  s.insight = s.karma.insight;
  s.worldMonths = now + 1;
  b.active = id; b.engaged = true; b.switchedAt = now + 1; b.scores = computeBuildScores(s); b.resonance = computeResonance(s, b);
  pushCap(b.history, { from, to:id, at:now, costs:['灵石 -30', '心魔 +2', '悟性 -1', '耗时一月'] }, 20, false);
  trace(s, 'cost', '转构筑：' + (fromDef ? fromDef.name : from) + ' → ' + toDef.name, 'build:' + now);
  return { ok:true, text:'你散去旧路，改循「' + toDef.name + '」。旧日积累仍在，只是换了用法。', gains:['构筑：' + toDef.name + ' · 共鸣 ' + b.resonance.length + ' 条'], costs:['灵石 -30', '心魔 +2', '悟性 -1', '耗时一月'], build:b };
}
function buildNextHint(s){
  const b = ensureBuild(s);
  const def = BUILD_BY_ID[b.active] || BUILDS[0];
  const score = b.scores[b.active] || 0;
  if(b.resonance.some(r => r.id.indexOf('triple_') === 0)) return '同一系统已三源共鸣，继续把另一系接进来可再添被动。';
  if(b.resonance.length) return '已有 ' + b.resonance.length + ' 条共鸣；再修一门相生的系统，可多一条折扣与战法。';
  if(score >= 5) return '本命印记已成形；找到与「' + def.name + '」相生的第二系，可唤起第一条共鸣。';
  return '当前构筑倾向 ' + score + ' 分；参悟帝经、开炉或进入对应界域都会把倾向推高。';
}
function buildPanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  ensureAll(s);
  const b = s.v8Build;
  const def = BUILD_BY_ID[b.active] || BUILDS[0];
  const E = esc;
  const ranking = buildRanking(s);
  const resHtml = b.resonance.length
    ? b.resonance.map(r => '<div class="v8-row"><b>' + E(r.name) + '</b><span>' + E(r.desc) + ' · 伤害 ×' + num(r.power, 1.05).toFixed(2) + ' · 折扣 ' + Math.round(num(r.discount, 0) * 100) + '%</span></div>').join('')
    : '<div class="v8-empty">还没有激活共鸣。两条相生系统同时积累，或同一系统越过门槛，就会自行显化。</div>';
  const rows = ranking.map(r => '<button type="button" class="v8-choice-btn ' + (r.id === b.active ? 'on' : '') + '" data-v8build="set" data-id="' + E(r.id) + '"><b>' + E(r.name) + ' · ' + r.score + '</b><small>' + (r.id === b.active ? (b.engaged ? '当前构筑' : '当前倾向 · 点击定下') : E(BUILD_BY_ID[r.id].desc)) + '</small></button>').join('');
  const mod = modifiers(s, 'battle'), sys = modifiers(s, 'system'), wld = modifiers(s, 'world');
  return '<section id="v8BuildPanel" class="v8-panel">' +
    '<div class="v8-card"><div class="v8-card-head"><b>当前构筑 · ' + E(def.name) + '</b><span>' + E(def.tag) + '</span></div>' +
      '<div class="v8-note">' + E(def.desc) + '</div>' +
      '<div class="v8-meta">战斗伤害 ×' + mod.power.toFixed(2) + ' · 承伤 ×' + mod.guard.toFixed(2) + ' · 界域折扣 ' + Math.round((1 - wld.price) * 100) + '% · 器丹经营 ' + Math.round((1 - sys.brew) * 100) + '%</div>' +
      '<div class="v8-note">专属招式：' + E(def.move) + '（' + E(def.cost) + '）</div>' +
      '<div class="v8-note">' + E(buildNextHint(s)) + '</div>' +
      (b.engaged ? '' : '<div class="v8-meta">尚未定下构筑：点当前倾向可免费定下；改走别的路需灵石 30、心魔 2、悟性 1 与一月。</div>') + '</div>' +
    '<div class="v8-section-head"><b>已激活共鸣</b><span>' + b.resonance.length + ' 条</span></div>' + resHtml +
    '<div class="v8-section-head"><b>构筑倾向</b><span>按真实积累评分，不按宣言</span></div><div class="v8-choice-grid">' + rows + '</div>' +
    '<div class="v8-note">转构筑需耗时一月，并付出灵石 30、心魔 2、悟性 1。</div></section>';
}
function openBuildPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  if(window.openModal) window.openModal('<div class="modal-head"><h2>诸天构筑 · 共鸣盘</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="build">' + buildPanelHtml(s) + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起共鸣盘</button></div>', false);
  return true;
}

/* ==================== 战斗 4.0 ==================== */
const COMBAT_ACTIONS = [
  { id:'world', system:'worlds', name:'界域反用', desc:'借当前界域的法则反压对手，打断蓄势并削弱攻势。', cost:'气血 -3 · 心魔 +1' },
  { id:'dao', system:'dao', name:'帝经克制', desc:'以所修帝经正面压住对手法则，留下一层反震。', cost:'心魔 +1' },
  { id:'armory', system:'armory', name:'神兵招式', desc:'本命器出招，按开炉与祭炼阶段追加破甲。', cost:'气血 -4' },
  { id:'alchemy', system:'alchemy', name:'服丹续命', desc:'服下一枚丹药，真实扣减库存并添一分丹毒。', cost:'丹药 -1 · 丹毒 +1' },
  { id:'cave', system:'cave', name:'灵宠助战', desc:'灵宠扑咬，护山阵护体；每战一次，消耗灵粮。', cost:'灵草 -1 或灵石 -6' }
];
function playerBattleStats(s){
  try { if(typeof stats === 'function'){ const st = stats(s); if(st && num(st.maxHp, 0) > 0) return st; } } catch(_){}
  const realm = num(s && s.realm, 0), layer = num(s && s.layer, 1);
  return { atk:30 + realm * 9 + layer * 2 + num(s && s.permaAtk, 0), def:12 + realm * 4 + layer, maxHp:100 + realm * 18 };
}
function combatBattleOf(b){
  if(b && typeof b === 'object') return b;
  try { if(window.__v4Fight && !window.__v4Fight.over) return window.__v4Fight; } catch(_){}
  try { if(typeof battle !== 'undefined' && battle && !battle.over) return battle; } catch(_){}
  return null;
}
function isHuntBattle(b){ return !!(b && Array.isArray(b.log) && !Array.isArray(b.logs)); }
function currentWorldId(s){
  const c = s && s.v7Cosmos;
  if(!c) return '';
  if(c.active && c.active.worldId) return c.active.worldId;
  if(c.currentWorldId) return c.currentWorldId;
  return arr(c.routes).slice(-1)[0] || '';
}
function firstScripture(s){
  const d = s && s.v7Dao;
  if(!d || !d.scriptures) return null;
  const ids = Object.keys(d.scriptures);
  if(!ids.length) return null;
  ids.sort((a, b) => num(d.scriptures[b].layer, 1) - num(d.scriptures[a].layer, 1) || a.localeCompare(b));
  return { id:ids[0], row:d.scriptures[ids[0]] };
}
function alchemyPillCounts(s){
  const bag = obj(s && s.bag);
  const out = [];
  ['healPill','pojiePill','yanshouPill','qingxinPill','fawuPill','tiansuanPill','twinPill','qiPill'].forEach(k => {
    const n = Math.max(0, Math.round(num(bag[k], 0)));
    if(n > 0) out.push({ key:k, count:n });
  });
  return out;
}
function recon(s, target, opts){
  s = stateNow(s);
  if(!s) return null;
  ensureAll(s);
  opts = opts || {};
  const worldId = opts.worldId || currentWorldId(s);
  const wdef = worldId ? worldDef(worldId) : null;
  const dawn = firstScripture(s);
  const sdef = dawn && window.V7Dao && V7Dao.SCRIPTURES ? (V7Dao.SCRIPTURES.find(x => x.id === dawn.id) || null) : null;
  let arm = null;
  try { if(window.V7Armory && V7Armory.moves && s.v7Armory && (num(s.v7Armory.forgeStage, 0) > 0 || Object.keys(obj(s.v7Armory.blueprints)).length)) arm = V7Armory.moves(s); } catch(_){}
  const cave = s.v7Cave || {};
  const b = combatBattleOf(target);
  const enemyName = (target && typeof target === 'object' && (target.name || target.enemyName)) || (b && b.name) || opts.enemyName || '眼前对手';
  let intent = '';
  if(b){ if(b.charging) intent = 'charging'; else if(b.intent) intent = String(b.intent); }
  if(!intent && opts.intent) intent = String(opts.intent);
  const breakWindow = intent === 'charging' || intent === 'charge' || intent === 'burst';
  return {
    target:{ name:enemyName, intent:intent || 'attack', breakWindow, law:wdef ? wdef.law : '未借界域法则' },
    world: wdef ? { id:wdef.id, name:wdef.name, law:wdef.law, suppress:wdef.suppress, boost:wdef.boost, danger:wdef.danger } : null,
    lawSuppress: wdef && currentWorldId(s) === wdef.id ? 1 : 0,
    lawBoost: wdef && Object.keys(obj((s.v7Cosmos || {}).visited)).indexOf(wdef.id) >= 0 ? 1 : 0,
    dao: sdef ? { id:dawn.id, name:sdef.name, layer:num(dawn.row.layer, 1), branch:dawn.row.branch || '', passive:sdef.passive, active:sdef.active, unlocked:!!dawn.row.power } : null,
    armory: arm ? { kind:arm.kind, name:arm.name, move:arm.active, cost:arm.cost, stage:num(arm.stage, 0), scars:num((s.v7Armory || {}).scars, 0), spirit:(s.v7Armory && s.v7Armory.spirit && s.v7Armory.spirit.name) || '' } : null,
    alchemy:{ pills:alchemyPillCounts(s), poison:num((s.v7Alchemy || {}).tolerance && s.v7Alchemy.tolerance['丹毒'], 0) },
    cave:{ beasts:arr(cave.beasts).length, facilities:arr(cave.facilities).length, defense:num(cave.defense, 1) },
    build:{ id:(s.v8Build || {}).active || '', name:(BUILD_BY_ID[(s.v8Build || {}).active] || {}).name || '未定', resonance:arr((s.v8Build || {}).resonance).length },
    actions:COMBAT_ACTIONS.slice()
  };
}
function combatFail(msg, action){ return { ok:false, action, msg, gains:[], costs:[] }; }
function battleLogLine(b, text, type){ if(!b) return; if(Array.isArray(b.logs)) b.logs.push({ type:type || 'sys', text }); if(Array.isArray(b.log)) b.log.push(text); }
function perform(s, battleObj, action, opts){
  s = stateNow(s);
  const b = combatBattleOf(battleObj);
  if(!s || !b) return combatFail('眼前没有可打的动作', action);
  if(b.over) return combatFail('这一战已经落幕', action);
  const act = String(action || '');
  const def = COMBAT_ACTIONS.find(x => x.id === act);
  if(!def) return combatFail('没有这种战斗动作', action);
  const now = nowMonth(s), st = playerBattleStats(s), bm = modifiers(s, 'battle');
  const gains = [], costs = [];
  let dmg = 0, text = '', shield = 0;
  const wasCharging = () => !!(b.charging || b.intent === 'charge' || b.intent === 'burst');
  const interrupt = () => {
    const was = wasCharging();
    if(was){
      b.charging = false;
      if('intent' in b) b.intent = 'stun';
      if('enemyStun' in b) b.enemyStun = Math.max(1, num(b.enemyStun, 0) + 1);
      else b.v8Stun = Math.max(1, num(b.v8Stun, 0) + 1);
    }
    if('weaken' in b) b.weaken = Math.max(2, num(b.weaken, 0));
    return was;
  };
  if(act === 'world'){
    const wid = currentWorldId(s);
    const wdef = wid ? worldDef(wid) : null;
    if(!wdef) return combatFail('尚未借到界域法则，先入一界或踩熟界门', action);
    dmg = Math.round(st.atk * 0.78 * bm.power * (1 + (wdef.danger || 1) * 0.05));
    const broke = interrupt();
    b.v8LawBreak = broke ? 1 : 0;
    if('reflectTurns' in b) b.reflectTurns = Math.max(1, num(b.reflectTurns, 0) + 1);
    else b.v8Reflect = Math.max(1, num(b.v8Reflect, 0) + 1);
    if(isHuntBattle(b)) b.shield = Math.max(num(b.shield, 0), 0.28);
    s.hp = Math.max(1, Math.round(num(s.hp, st.maxHp) - 3));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    costs.push('气血 -3', '心魔 +1');
    text = '你借' + wdef.name + '法则反压对手，' + (broke ? '截断蓄势，' : '压住出手，') + '造成 ' + dmg + ' 点伤害。';
    trace(s, 'cost', '界域反用：气血 -3 · 心魔 +1', 'combat:' + now + ':' + (b.round || b.turn || 1));
  } else if(act === 'dao'){
    const dawn = firstScripture(s);
    if(!dawn) return combatFail('尚未参悟任何帝经', action);
    const sdef = (window.V7Dao && V7Dao.SCRIPTURES || []).find(x => x.id === dawn.id) || {};
    const layer = Math.max(1, num(dawn.row.layer, 1));
    dmg = Math.round(st.atk * (0.86 + layer * 0.17) * bm.power);
    const broke = interrupt();
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + 1), 0, 100);
    costs.push('心魔 +1');
    if('reflectTurns' in b) b.reflectTurns = Math.max(1, num(b.reflectTurns, 0) + 1);
    text = '你以《' + (sdef.name || '所修帝经') + '》第 ' + layer + ' 层经义压制对手，' + (broke ? '震断蓄势，' : '留下反震，') + '造成 ' + dmg + ' 点伤害。';
    trace(s, 'cost', '帝经克制：心魔 +1', 'combat:' + now + ':' + (b.round || b.turn || 1));
  } else if(act === 'armory'){
    const a = s.v7Armory;
    if(!a || (num(a.forgeStage, 0) < 1 && !Object.keys(obj(a.blueprints)).length)) return combatFail('本命器尚未开炉', action);
    let mv = { kind:'sword', active:'断流一剑', cost:'气血 -4' };
    try { if(window.V7Armory && V7Armory.moves) mv = V7Armory.moves(s); } catch(_){}
    const stage = num(a.forgeStage, 0);
    const pierce = stage >= 3 ? 0.6 : stage >= 2 ? 0.35 : 0.15;
    dmg = Math.max(6, Math.round(st.atk * (1.24 + stage * 0.2) * bm.power - num(b.def, 0) * (1 - pierce) * 0.35));
    s.hp = Math.max(1, Math.round(num(s.hp, st.maxHp) - 4));
    a.heat = clamp(num(a.heat, 0) + 1, 0, 3);
    costs.push('气血 -4');
    text = '本命器「' + mv.active + '」撕开对手门户，造成 ' + dmg + ' 点伤害。';
    trace(s, 'cost', '神兵招式：气血 -4', 'combat:' + now + ':' + (b.round || b.turn || 1));
  } else if(act === 'alchemy'){
    const bag = s.bag || {};
    const pills = alchemyPillCounts(s);
    if(!pills.length) return combatFail('囊中没有可服的丹', action);
    const pick = pills.find(x => x.key === 'healPill') || pills[0];
    s.bag = bag;
    bag[pick.key] = Math.max(0, Math.round(num(bag[pick.key], 0) - 1));
    let heal = 0;
    if(pick.key === 'healPill'){ heal = Math.round(st.maxHp * 0.38); s.hp = Math.min(st.maxHp, Math.round(num(s.hp, 1) + heal)); }
    else if(pick.key === 'qingxinPill'){ s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) - 6), 0, 100); heal = Math.round(st.maxHp * 0.12); s.hp = Math.min(st.maxHp, Math.round(num(s.hp, 1) + heal)); }
    else { heal = Math.round(st.maxHp * 0.16); s.hp = Math.min(st.maxHp, Math.round(num(s.hp, 1) + heal)); }
    const al = s.v7Alchemy || (s.v7Alchemy = { tolerance:{} });
    al.tolerance = al.tolerance || {};
    al.tolerance['丹毒'] = clamp(Math.round(num(al.tolerance['丹毒'], 0) + 1), 0, 100);
    costs.push('丹药 -1', '丹毒 +1');
    dmg = Math.max(4, Math.round(st.atk * 0.18 * bm.power));
    text = '你服下一枚丹，气血回复 ' + heal + '，借药力震出 ' + dmg + ' 点伤害，丹毒添一分。';
    trace(s, 'cost', '服丹：' + pick.key + ' -1 · 丹毒 +1', 'combat:' + now + ':' + (b.round || b.turn || 1));
  } else if(act === 'cave'){
    const c = s.v7Cave || {};
    const beasts = arr(c.beasts);
    const hasArray = arr(c.facilities).some(x => x && (x.id === 'huhun' || x.id === 'array'));
    if(!beasts.length && !hasArray) return combatFail('洞天没有灵宠，也没有护山阵', action);
    if(b.v8CaveUsed) return combatFail('灵宠与护山阵这一战已出力，需缓一回合', action);
    b.v8CaveUsed = true;
    dmg = Math.round(st.atk * (0.5 + beasts.length * 0.16) * bm.power);
    shield = Math.round(st.def * (hasArray ? 2.2 : 1.1) * (1 + beasts.length * 0.08));
    if('playerShield' in b) b.playerShield = num(b.playerShield, 0) + shield;
    else b.v8Shield = Math.max(num(b.v8Shield, 0), Math.min(0.7, 0.24 + shield / Math.max(40, st.maxHp)));
    s.bag = s.bag || {};
    if(num(s.bag.lingcao, 0) > 0){ s.bag.lingcao = Math.round(num(s.bag.lingcao, 0) - 1); costs.push('灵草 -1'); }
    else if(num(s.bag.herb, 0) > 0){ s.bag.herb = Math.round(num(s.bag.herb, 0) - 1); costs.push('灵草 -1'); }
    else { s.stones = Math.max(0, Math.round(num(s.stones, 0) - 6)); costs.push('灵石 -6'); }
    text = '洞天灵宠扑出，护山阵随之合拢，造成 ' + dmg + ' 点伤害并凝成 ' + shield + ' 点护盾。';
    trace(s, 'cost', '灵宠助战：' + costs[0], 'combat:' + now + ':' + (b.round || b.turn || 1));
  }
  b.hp = Math.max(0, Math.round(num(b.hp, 1) - dmg));
  battleLogLine(b, text, 'me');
  gains.push('伤害 ' + dmg);
  const battleId = String(b.v8BattleId || ('b_' + num(s.reincarnations, 0) + '_' + now + '_' + (b.name || 'foe') + '_' + (isHuntBattle(b) ? 'hunt' : 'core'))).slice(0, 80);
  b.v8BattleId = battleId;
  let actualCore = false, actualHunt = false;
  try { actualCore = !!(typeof battle !== 'undefined' && battle === b); } catch(_){}
  try { actualHunt = !!(window.__v4Fight && window.__v4Fight === b); } catch(_){}
  if(b.hp <= 0){
    b.over = 'win';
    if(actualCore){
      try { if(typeof winBattle === 'function') winBattle(); } catch(_){}
    }
    battleLogLine(b, '对手气血耗尽，这一战有了结果。', 'sys');
  } else if(actualHunt){
    try { if(window.V34Systems && V34Systems.huntMove) V34Systems.huntMove('v8'); } catch(_){}
  } else if(actualCore){
    try { if(typeof finishPlayerTurn === 'function') finishPlayerTurn(null); } catch(_){}
  } else {
    const enemyAtk = Math.max(4, num(b.atk, 18 + num(s.realm, 0) * 4));
    let reduce = 0;
    if('playerShield' in b && num(b.playerShield, 0) > 0){
      reduce = Math.min(num(b.playerShield, 0), enemyAtk);
      b.playerShield = Math.max(0, num(b.playerShield, 0) - reduce);
    } else if(num(b.v8Shield, 0) > 0) shield = Math.max(shield, Math.round(enemyAtk * num(b.v8Shield, 0)));
    const hurt = Math.max(1, Math.round((enemyAtk - reduce - shield * 0.5 - num(st.def, 0) * 0.35) / Math.max(0.75, bm.guard)));
    s.hp = Math.max(1, Math.round(num(s.hp, st.maxHp) - hurt));
    battleLogLine(b, (b.name || '对手') + '趁势反击，你受到 ' + hurt + ' 点伤害。', 'foe');
    b.round = num(b.round, 1) + 1;
    if(b.intent === 'charge' && !b.charging) b.charging = true;
  }
  let settled = null;
  if(b.over === 'win' || b.over === 'lose'){
    settled = settle(s, { win:b.over === 'win', id:battleId, source:isHuntBattle(b) ? 'hunt' : 'battle', name:b.name || '对手', target:b }, { silent:true });
  }
  if(actualHunt){
    try { if(typeof renderHuntModal === 'function') renderHuntModal(); } catch(_){}
  } else if(actualCore){
    try { if(typeof syncBattleDOM === 'function') syncBattleDOM(); } catch(_){}
  }
  try {
    if(typeof saveAndHeader === 'function' && typeof state !== 'undefined' && stateNow() === state) saveAndHeader();
  } catch(_){}
  return { ok:true, action:act, damage:dmg, text, gains, costs, over:b.over || '', settled:!!(settled && settled.ok) };
}
function tradeRoutes(s){
  const t = ensureTrade(s);
  const known = Object.keys(t.known).filter(id => worldDef(id));
  const cur = (s.v7Cosmos && s.v7Cosmos.currentWorldId) || known[0] || '';
  const out = [];
  known.forEach(to => {
    if(!cur || to === cur) return;
    const def = worldDef(to);
    const months = 1 + Math.floor(unit(seedOf(s), 'caravan-months:' + cur + ':' + to) * 3);
    const danger = def.danger || 1;
    out.push({ from:cur, to, name:def.name, months, riskBand:Math.round(clamp(0.12 + danger * 0.08, 0.1, 0.55) * 100), lawHint:def.type, tariffs:0.12 });
  });
  return out.sort((a, b) => a.months - b.months || String(a.to).localeCompare(String(b.to))).slice(0, 8);
}

function objectivePanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const rows = objectiveList(s, { limit:3 });
  if(!rows.length) return '';
  const E = esc;
  return '<section id="v8ObjectivesPanel" class="v8-panel">' +
    '<div class="v8-note">只列眼前真正发生、可兑现或可放下的事。世界递来的机缘未接受前不扣任何资源；接受后才成为有期限与违约代价的承诺。已接承诺暂缓两月，放弃会按约定扣灵石、心魔与声望。</div>' +
    rows.map(row => {
      if(row.kind === 'chain' && row.accepted === false){
        return '<article class="v8-card cy01-offer-card" data-cyoffercard="' + E(row.id) + '"><div class="v8-card-head"><b>' + E(row.title) + '</b><span>' + num(row.months, 1) + ' 月</span></div>' +
          '<div class="v8-note">' + E(row.now) + '</div><div class="v8-meta">若接受可得：' + E(row.reward) + ' · 接受后风险：' + E(row.cost) + '</div>' +
          '<div class="v8-actions"><button type="button" class="v8-btn primary" data-cyoffer="accept" data-id="' + E(row.id) + '">接受这条线（已知期限与风险）</button>' +
          '<button type="button" class="v8-btn" data-cyoffer="decline" data-id="' + E(row.id) + '">暂不理会（不扣资源）</button></div></article>';
      }
      return '<article class="v8-card"><div class="v8-card-head"><b>' + E(row.title) + '</b><span>' + num(row.months, 1) + ' 月</span></div>' +
        '<div class="v8-note">' + E(row.now) + '</div><div class="v8-meta">收益：' + E(row.reward) + ' · 代价：' + E(row.cost) + '</div>' +
        '<div class="v8-actions"><button type="button" class="v8-btn primary" data-v8objective="complete" data-id="' + E(row.id) + '">完成</button>' +
        '<button type="button" class="v8-btn" data-v8objective="defer" data-id="' + E(row.id) + '">暂缓</button>' +
        '<button type="button" class="v8-btn danger" data-v8objective="abandon" data-id="' + E(row.id) + '">放弃</button></div></article>';
    }).join('') +
    '</section>';
}
function openObjectivesPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  flushOffers(s);
  const html = objectivePanelHtml(s);
  if(!html || !window.openModal) return false;
  window.openModal('<div class="modal-head"><h2>命途目标板</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="objectives">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起目标板</button></div>', false);
  return true;
}

function politicsPanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const p = ensurePolitics(s);
  const worlds = window.V7Cosmos && V7Cosmos.WORLDS || [];
  if(!worlds.length) return '';
  const E = esc;
  return '<section id="v8PoliticsPanel" class="v8-panel">' +
    '<div class="v8-note">势力关系会改报价、通行、盘查与离界代价；盟友会把旧怨传到另一界。</div>' +
    worlds.map(def => {
      const w = p.worlds[def.id];
      if(!w) return '';
      return '<article class="v8-card"><div class="v8-card-head"><b>' + E(def.name) + '</b><span>' + E(politicsAttitude(s, def.id)) + ' · 税 ' + num(w.tax, 0) + '</span></div>' +
        '<div class="v8-note">当政：' + E(w.government || '未定') + (w.embargo ? ' · 禁运 ' + w.embargo + ' 月' : '') + '</div>' +
        w.factions.map(f => '<div class="v8-row"><b>' + E(f.name) + '</b><span>关系 ' + num(f.relation, 0) + ' · 声望 ' + num(f.reputation, 0) + ' · 通缉 ' + num(f.wanted, 0) + ' · 仇怨 ' + num(f.grudge, 0) + '</span></div>').join('') +
        '<div class="v8-actions"><button type="button" class="v8-btn" data-v8politics="help" data-world="' + E(def.id) + '">托人情周旋</button></div></article>';
    }).join('') + '</section>';
}
function openPoliticsPanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  const html = politicsPanelHtml(s);
  if(!html || !window.openModal) return false;
  window.openModal('<div class="modal-head"><h2>界域政治 · 势力声望</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="politics">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起势力册</button></div>', false);
  return true;
}

function tradePanelHtml(s){
  s = stateNow(s);
  if(!s || !s.created) return '';
  const t = ensureTrade(s);
  const known = Object.keys(t.known).filter(id => worldDef(id));
  if(!known.length) return '';
  const cur = currentWorldId(s) || known[0];
  const defs = (window.V7Cosmos && V7Cosmos.WORLDS || []).filter(def => known.indexOf(def.id) >= 0);
  const E = esc;
  const inv = Object.keys(t.inventory).filter(k => num(t.inventory[k], 0) > 0);
  const invHtml = inv.length ? inv.map(k => '<span class="v8-tag">' + E(k) + ' ×' + num(t.inventory[k], 0) + '</span>').join('') : '<span class="v8-muted">仓中暂无货</span>';
  const routeHtml = known.length > 1 ? defs.filter(def => def.id !== cur).map(def => {
    const qty = Math.max(1, Math.min(5, inv.length ? num(t.inventory[inv[0]], 1) : 1));
    const resource = inv[0] || def.resources[0];
    const toQuote = tradeQuote(s, def.id, resource);
    return '<article class="v8-card"><div class="v8-card-head"><b>' + E(worldName(cur)) + ' → ' + E(def.name) + '</b><span>风险 ' + toQuote.riskBand + '%</span></div>' +
      '<div class="v8-note">携 ' + E(resource) + ' ×' + qty + ' · 行情区间 ' + toQuote.low + '–' + toQuote.high + ' 灵石 · 到时付关税或担绕税风险</div>' +
      '<div class="v8-actions"><button type="button" class="v8-btn" data-v8trade="plan" data-mode="guard" data-to="' + E(def.id) + '" data-resource="' + E(resource) + '" data-qty="' + qty + '">押货</button>' +
      '<button type="button" class="v8-btn" data-v8trade="plan" data-mode="insure" data-to="' + E(def.id) + '" data-resource="' + E(resource) + '" data-qty="' + qty + '">投保</button>' +
      '<button type="button" class="v8-btn" data-v8trade="plan" data-mode="smuggle" data-to="' + E(def.id) + '" data-resource="' + E(resource) + '" data-qty="' + qty + '">绕税</button>' +
      '<button type="button" class="v8-btn" data-v8trade="plan" data-mode="hoard" data-to="' + E(def.id) + '" data-resource="' + E(resource) + '" data-qty="' + qty + '">囤货</button></div></article>';
  }).join('') : '<div class="v8-note">只探明一处界域，先继续穿行，商路才会显出来。</div>';
  const rows = defs.map(def => {
    const w = t.worlds[def.id];
    const res = (def.resources || []).map(name => {
      const q = tradeQuote(s, def.id, name);
      return '<div class="v8-row"><b>' + E(name) + '</b><span>估 ' + q.low + '–' + q.high + ' 石 · 库存 ' + q.stock + ' · 需求 ' + q.demand +
        '<button type="button" class="v8-inline-btn" data-v8trade="buy" data-world="' + E(def.id) + '" data-resource="' + E(name) + '" data-qty="1">进一</button>' +
        '<button type="button" class="v8-inline-btn" data-v8trade="sell" data-world="' + E(def.id) + '" data-resource="' + E(name) + '" data-qty="1">出一</button></span></div>';
    }).join('');
    return '<article class="v8-card"><div class="v8-card-head"><b>' + E(def.name) + '</b><span>' + E(politicsAttitude(s, def.id)) + ' · 关税 12%</span></div>' + res + '</article>';
  }).join('');
  const contracts = arr(t.contracts).slice(-4).reverse().map(row => '<div class="v8-row"><b>' + E(row.resource) + ' ×' + num(row.qty, 0) + '</b><span>' + E(worldName(row.to)) + ' · ' + E(row.status === 'transit' ? '第 ' + row.arriveAt + ' 月抵达' : row.status) + '</span></div>').join('');
  return '<section id="v8TradePanel" class="v8-panel"><div class="v8-card"><div class="v8-card-head"><b>诸天商路与套利市场</b><span>仓容 ' + tradeInventoryCount(t) + ' / ' + t.warehouse + '</span></div>' +
    '<div class="v8-note">已知情报会随供需、势力关系、禁运与事件过期；风险区间不是保证。</div><div class="v8-tags">' + invHtml + '</div></div>' +
    '<div class="v8-section-head"><b>可行路线</b><span>' + Math.max(0, known.length - 1) + ' 条</span></div>' + routeHtml +
    '<div class="v8-section-head"><b>已探明市场</b><span>点一下完成一笔真实买卖</span></div>' + rows +
    (contracts ? '<div class="v8-section-head"><b>在途商队</b><span>' + arr(t.contracts).length + ' 支</span></div>' + contracts : '') + '</section>';
}
function openTradePanel(){
  const s = stateNow();
  if(!s || !s.created) return false;
  const html = tradePanelHtml(s);
  if(!html || !window.openModal) return false;
  window.openModal('<div class="modal-head"><h2>诸天商路 · 套利市场</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div><div class="modal-body v8-modal-body" data-v8panel="trade">' + html + '</div><div class="modal-foot"><button class="btn primary block" data-close="1">收起商路</button></div>', false);
  return true;
}

function tickAll(s, month){
  s = stateNow(s);
  if(!s || !s.created) return 0;
  ensureAll(s);
  const now = Math.max(1, Math.round(num(month, nowMonth(s))));
  const f = ensureFlow(s);
  if(num(f.tickMonth, 0) >= now) return 0;
  f.tickMonth = now;
  let changed = 0;
  changed += politicsTick(s, now);
  changed += tradeTick(s, now);
  changed += tickChains(s, now);
  changed += bondTick(s, now);
  ensureBuild(s);
  codexSync(s);
  scanFlow(s);
  return changed;
}

const CROSS_CHAIN_EXPORTS = CROSS_CHAINS;

function boot(){
  registerEchoEvent();
  wrapReincarnate();
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try {
      V55Clock.registerStage('age', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tickAll(s, s.worldMonths);
      }, 'v8-world-tick');
    } catch(_){}
  }
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

const API = {
  version:'8.0.0',
  Chains:{ ensure:ensureChains, build:buildChain, choose:chooseChain, tick:tickChains, onPlotResolved, offer:flushOffers, flush:flushOffers, offers:offersList, accept:acceptChain, decline:declineChain, beginAction:beginChainAction, endAction:endChainAction, previewRisk:previewChainRisk, riskText:chainRiskText, isAccepted:chainAccepted },
  Objectives:{ ensure:ensureObjectives, list:objectiveList, act:objectiveAct, panelHtml:objectivePanelHtml, openPanel:openObjectivesPanel },
  Politics:{ ensure:ensurePolitics, tick:politicsTick, entryGate:politicsEntryGate, onEnter:politicsOnEnter, onChoice:politicsOnChoice, exitCost:politicsExitCost, help:politicsHelp, priceFactor:politicsPriceFactor, attitude:politicsAttitude, summaryHtml:politicsSummaryHtml, panelHtml:politicsPanelHtml, openPanel:openPoliticsPanel },
  Trade:{ ensure:ensureTrade, routes:tradeRoutes, quote:tradeQuote, buy:tradeBuy, sell:tradeSell, plan:tradePlan, tick:tradeTick, adjust:tradeAdjust, onAuctionSettle:tradeOnAuctionSettle, onSectResolve:tradeOnSectResolve, panelHtml:tradePanelHtml, openPanel:openTradePanel },
  Build:{ ensure:ensureBuild, scores:computeBuildScores, resonance:computeResonance, ranking:buildRanking, modifiers, switchBuild, nextHint:buildNextHint, panelHtml:buildPanelHtml, openPanel:openBuildPanel, BUILDS },
  Combat:{ recon, perform, settle, simulate, actionsHtml:battleActionsHtml, ACTIONS:COMBAT_ACTIONS },
  Bonds:{ ensure:ensureBonds, remember, onPlotChoice, sync:syncBondPeople, list:bondsList, tick:bondTick, panelHtml:bondsPanelHtml, openPanel:openBondsPanel },
  Legacy:{ ensure:ensureLegacy, ledger:lifeLedger, options:legacyOptions, select:legacySelect, tradeMod:legacyTradeMod, apply:applyToNewLife, panelHtml:legacyPanelHtml, openPanel:openLegacyPanel },
  Codex:{ ensure:ensureCodex, sync:codexSync, catalog:codexCatalog, search:codexSearch, relations:codexRelations, progress:codexProgress, panelHtml:codexPanelHtml, openPanel:openCodexPanel },
  Flow:{ ensure:ensureFlow, trace, scan:scanFlow, next:nextActions, run:flowRun },
  Cross:{ list:crossList, run:crossRun, chains:CROSS_CHAIN_EXPORTS },
  tickAll, onPlotResolved, ensureAll, basePriceHook:fn => { basePriceHook = fn; }
};
window.V8World = API;
window.V8Chains = API.Chains;
window.V8Objectives = API.Objectives;
window.V8Politics = API.Politics;
window.V8Trade = API.Trade;
window.V8Build = API.Build;
window.V8Combat = API.Combat;
window.V8Bonds = API.Bonds;
window.V8Legacy = API.Legacy;
window.V8Codex = API.Codex;
window.V8Flow = API.Flow;
window.V8Cross = API.Cross;
})();

