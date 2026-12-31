/* V10 剧情革命运行时：人生剧本 / 30+ 连续剧情线 / 蝴蝶效应 / 多结局 / 隐藏真相 */
(function(){
'use strict';
const D = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[], plotButterflies:{} };
const LIVES = D.lives || [];
const SAGAS = D.sagas || [];
const EVENTS = D.events || [];
const ENDINGS = D.endings || [];
const TRUTHS = D.truths || [];
const BUTTERFLIES = D.butterflies || [];
const LIFE_BY_ID = {}, SAGA_BY_ID = {}, EVENT_BY_ID = {}, ENDING_BY_ID = {}, TRUTH_BY_ID = {}, BUTTERFLY_BY_ID = {};
LIVES.forEach(x => { LIFE_BY_ID[x.id] = x; });
SAGAS.forEach(x => { SAGA_BY_ID[x.id] = x; });
EVENTS.forEach(x => { EVENT_BY_ID[x.id] = x; });
ENDINGS.forEach(x => { ENDING_BY_ID[x.id] = x; });
TRUTHS.forEach(x => { TRUTH_BY_ID[x.id] = x; });
BUTTERFLIES.forEach(x => { BUTTERFLY_BY_ID[x.id] = x; });
const STAGE_MAP = {};
SAGAS.forEach(s => {
  const m = {}; s.stages.forEach((st, i) => { m[st.id] = { stage:st, index:i }; });
  STAGE_MAP[s.id] = m;
});
const STYLE_LIST = ['热血','悬疑','悲壮','温情','幽默'];
const STAGE_COUNT = SAGAS.reduce((a, s) => a + s.stages.length, 0);
const VERSION = '10.0.0';

let pendingLifeId = null;
let carryLegacy = null;
let booted = false;
let bootTries = 0;
let onboardTimer = null;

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
function clone(v){ try { return JSON.parse(JSON.stringify(v)); } catch(_){ return v; } }
function currentState(){ try { return typeof state !== 'undefined' ? state : (window.state || null); } catch(_){ return window.state || null; } }
function monthOf(s){ return Math.max(1, Math.round(Number(s && s.worldMonths) || 1)); }
function ageMonthsOf(s){ return Math.max(0, Math.round(Number(s && s.ageMonths) || 0)); }
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 76)); } catch(_){} }
function pushBook(s, entry){
  try {
    const D2 = window.V34Destiny || (window.V3 && window.V3.destiny);
    if(D2 && typeof D2.pushBookEntry === 'function') D2.pushBookEntry(s, entry);
  } catch(_){}
}
function logHistory(s, v, row){
  v.history.push(row);
  if(v.history.length > 120) v.history = v.history.slice(-120);
}
function formatSpan(months){
  const m = Math.max(0, Math.round(months));
  if(m < 24) return m + ' 个月';
  if(m < 240) return (m / 12).toFixed(m % 12 ? 1 : 0) + ' 年';
  return Math.floor(m / 12) + ' 年';
}

/* ==================== 数据查询 ==================== */
function getStage(saga, stageId){
  const hit = saga && STAGE_MAP[saga.id] ? STAGE_MAP[saga.id][stageId] : null;
  return hit ? hit.stage : null;
}
function stageIndex(saga, stageId){
  const hit = saga && STAGE_MAP[saga.id] ? STAGE_MAP[saga.id][stageId] : null;
  return hit ? hit.index : -1;
}
function nextStageId(saga, stageId){
  const i = stageIndex(saga, stageId);
  return i >= 0 && i + 1 < saga.stages.length ? saga.stages[i + 1].id : null;
}
function firstStageId(saga){ return saga && saga.stages.length ? (saga.start || saga.stages[0].id) : null; }
function universalSagas(){ return SAGAS.filter(s => !s.lifeId); }
function lifeById(id){ return LIFE_BY_ID[id] || null; }
function sagaById(id){ return SAGA_BY_ID[id] || null; }
function lifeExclusiveEvents(lifeId){ return EVENTS.filter(e => e.lifeId === lifeId); }

/* ==================== 条件与效果 ==================== */
function checkReq(s, req){
  if(!req) return true;
  const v = s.v10Story || {};
  const L = s.v10Legacy || {};
  const flags = v.flags || {};
  if(req.life && req.life !== v.lifeId) return false;
  if(req.flag && !flags[req.flag]) return false;
  if(req.notFlag && flags[req.notFlag]) return false;
  if(req.worldFlag && !(L.worldFlags && L.worldFlags[req.worldFlag])) return false;
  if(req.truth && (!Array.isArray(L.truths) || L.truths.indexOf(req.truth) < 0)) return false;
  if(req.truthCount && (!Array.isArray(L.truths) || L.truths.length < Number(req.truthCount))) return false;
  if(req.karmaMin && (Number(s.karma && s.karma.good) || 0) < Number(req.karmaMin)) return false;
  if(req.endingsMin && (!Array.isArray(L.endings) || L.endings.length < Number(req.endingsMin))) return false;
  if(req.insightMin && (Number(s.karma && s.karma.insight) || 0) < Number(req.insightMin)) return false;
  return true;
}
function applyFx(s, fx, gains){
  if(!fx || typeof fx !== 'object') return;
  if(Number(fx.stones)){
    s.stones = Math.max(0, Math.round((Number(s.stones) || 0) + Number(fx.stones)));
    if(gains) gains.push('灵石 ' + (fx.stones > 0 ? '+' : '') + fx.stones);
  }
  if(Number(fx.hp)){
    s.hp = Math.max(1, Math.round((Number(s.hp) || 10) + Number(fx.hp)));
    if(gains) gains.push('气血 ' + (fx.hp > 0 ? '+' : '') + fx.hp);
  }
  if(Number(fx.heart)){
    s.heartDemon = clamp(Math.round((Number(s.heartDemon) || 0) + Number(fx.heart)), 0, 100);
    if(gains) gains.push('心魔 ' + (fx.heart > 0 ? '+' : '') + fx.heart);
  }
  if(Number(fx.insight)){
    s.karma = s.karma || { good:0, insight:0 };
    s.karma.insight = Math.max(0, Math.round((Number(s.karma.insight) || 0) + Number(fx.insight)));
    s.insight = s.karma.insight;
    if(gains) gains.push('悟性 +' + fx.insight);
  }
  if(Number(fx.lifespan)){
    s.lifespanBonusYears = Math.max(0, Math.round((Number(s.lifespanBonusYears) || 0) + Number(fx.lifespan)));
    if(gains) gains.push('寿元 ' + (fx.lifespan > 0 ? '+' : '') + fx.lifespan);
  }
  if(Number(fx.good)){
    s.karma = s.karma || { good:0, insight:0 };
    s.karma.good = Math.max(0, Math.round((Number(s.karma.good) || 0) + Number(fx.good)));
    if(gains) gains.push('善缘 ' + (fx.good > 0 ? '+' : '') + fx.good);
  }
  if(Number(fx.atk)){
    s.permaAtk = Math.max(0, Math.round((Number(s.permaAtk) || 0) + Number(fx.atk)));
    if(gains) gains.push('攻击 +' + fx.atk);
  }
  if(Number(fx.hpMax)){
    s.permaHp = Math.max(0, Math.round((Number(s.permaHp) || 0) + Number(fx.hpMax)));
    s.hp = Math.max(1, Math.round((Number(s.hp) || 1) + Number(fx.hpMax)));
    if(gains) gains.push('气血上限 +' + fx.hpMax);
  }
  if(fx.bag && typeof fx.bag === 'object'){
    s.bag = s.bag || {};
    Object.keys(fx.bag).forEach(k => {
      s.bag[k] = Math.max(0, Math.round((Number(s.bag[k]) || 0) + Number(fx.bag[k])));
    });
    if(gains) gains.push('行囊有变');
  }
  if(Number(fx.qi)){
    try {
      if(typeof addQi === 'function' && typeof qiMax === 'function'){ addQi(Math.round(qiMax() * Number(fx.qi))); if(gains) gains.push('修为增长'); }
    } catch(_){}
  }
}

function addTruth(s, truthId, opts){
  const T = TRUTH_BY_ID[truthId];
  if(!T || !s) return false;
  let L = s.v10Legacy;
  if(!L || typeof L !== 'object') L = s.v10Legacy = { version:1, truths:[], endings:[], butterflies:[], sagasDone:[], livesPlayed:[], worldFlags:{}, seenEvents:{}, truthSeen:{}, endingCounts:{} };
  if(!Array.isArray(L.truths)) L.truths = [];
  if(L.truths.indexOf(truthId) >= 0) return false;
  L.truths.push(truthId);
  if(!L.truthSeen || typeof L.truthSeen !== 'object') L.truthSeen = {};
  L.truthSeen[truthId] = monthOf(s);
  if(L.truths.length >= TRUTHS.length) L.ultimateUnlocked = true;
  if(s.v10Story && typeof s.v10Story === 'object'){
    if(!Array.isArray(s.v10Story.truthsFound)) s.v10Story.truthsFound = [];
    if(s.v10Story.truthsFound.indexOf(truthId) < 0) s.v10Story.truthsFound.push(truthId);
  }
  if(!opts || !opts.silent){
    toastSafe('发现真相碎片：' + T.name);
    pushBook(s, { type:'truth', title:'真相碎片 · ' + T.name, choice:'从旧事中窥见一角真相', text:T.text, summary:'真相碎片：' + T.name });
  }
  return true;
}

function addButterfly(s, spec, ctx){
  if(!s) return null;
  const v = s.v10Story || {};
  const L = s.v10Legacy || {};
  let defId = '', delayOverride = 0;
  if(typeof spec === 'string') defId = spec;
  else if(spec && typeof spec === 'object'){ defId = spec.id || spec.defId || ''; delayOverride = Number(spec.delayMonths) || 0; }
  const def = BUTTERFLY_BY_ID[defId];
  if(!def) return null;
  const now = monthOf(s);
  const delay = Math.max(1, Math.round(delayOverride || Number(def.delayMonths) || 12));
  const entry = {
    id:'bf_' + ((L.bfSeq = (Number(L.bfSeq) || 0) + 1)) + '_' + now,
    defId, title:def.title, kind:def.kind || 'legacy', style:def.style || '温情',
    source:(ctx && ctx.source) || '', sourceTitle:(ctx && ctx.title) || '',
    createdAt:now, dueAt:now + delay, status:'pending', crossLife:!!def.crossLife, lifeId:v.lifeId || ''
  };
  L.butterflies.push(entry);
  if(L.butterflies.length > 48){
    const pending = L.butterflies.filter(b => b.status !== 'resolved');
    const done = L.butterflies.filter(b => b.status === 'resolved');
    const room = Math.max(0, 48 - pending.length);
    L.butterflies = pending.concat(done.slice(-room)).slice(-48);
  }
  if(v.stats) v.stats.butterflies = (Number(v.stats.butterflies) || 0) + 1;
  return entry;
}

function recordEnding(s, endingId, opts){
  opts = opts || {};
  const E = ENDING_BY_ID[endingId];
  if(!E || !s) return null;
  ensure(s);
  const v = s.v10Story;
  const L = s.v10Legacy;
  const now = monthOf(s);
  if(!L.endingCounts || typeof L.endingCounts !== 'object') L.endingCounts = {};
  L.endingCounts[endingId] = (Number(L.endingCounts[endingId]) || 0) + 1;
  if(!L.endings.some(x => x.endingId === endingId)){
    L.endings.push({ endingId, name:E.name, grade:E.grade || '', at:now, lifeId:v.lifeId, source:opts.source || '' });
    if(L.endings.length > 64) L.endings = L.endings.slice(-64);
  }
  if(E.truth) addTruth(s, E.truth, { silent:true });
  if(E.worldFlags && typeof E.worldFlags === 'object') Object.assign(L.worldFlags, E.worldFlags);
  v.lastEnding = endingId;
  v.endingId = endingId;
  const title = opts.title || E.name;
  const text = opts.text || E.text;
  pushBook(s, { type:'ending', title:'人生结局 · ' + title, choice:'结局「' + E.name + '」', text, summary:'结局：' + E.name });
  toastSafe('人生结局：' + E.name);
  return { def:E, endingId, name:E.name, title, text };
}

/* ==================== 状态初始化 ==================== */
function ensureLegacy(s){
  let L = s.v10Legacy;
  if(!L || typeof L !== 'object' || Array.isArray(L)) L = s.v10Legacy = {};
  if(typeof L.version !== 'number') L.version = 1;
  if(!Array.isArray(L.truths)) L.truths = [];
  if(!Array.isArray(L.endings)) L.endings = [];
  if(!Array.isArray(L.butterflies)) L.butterflies = [];
  if(!Array.isArray(L.sagasDone)) L.sagasDone = [];
  if(!Array.isArray(L.livesPlayed)) L.livesPlayed = [];
  if(!L.worldFlags || typeof L.worldFlags !== 'object' || Array.isArray(L.worldFlags)) L.worldFlags = {};
  if(!L.seenEvents || typeof L.seenEvents !== 'object' || Array.isArray(L.seenEvents)) L.seenEvents = {};
  if(!L.endingCounts || typeof L.endingCounts !== 'object' || Array.isArray(L.endingCounts)) L.endingCounts = {};
  if(!L.truthSeen || typeof L.truthSeen !== 'object' || Array.isArray(L.truthSeen)) L.truthSeen = {};
  if(L.truths.length > TRUTHS.length) L.truths = L.truths.slice(0, TRUTHS.length);
  if(L.endings.length > 64) L.endings = L.endings.slice(-64);
  if(L.sagasDone.length > 96) L.sagasDone = L.sagasDone.slice(-96);
  if(L.livesPlayed.length > 60) L.livesPlayed = L.livesPlayed.slice(-60);
  L.ultimateUnlocked = L.truths.length >= TRUTHS.length;
  return L;
}
function pickRandomLifeId(s, L){
  if(!LIVES.length) return '';
  const gen = (Number(s.reincarnations) || 0) + 1;
  const count = (L.livesPlayed || []).length;
  const seed = String(s.worldSeed || 'seed') + '|life|' + gen + '|' + count + '|' + String(s.lifeSeed || '') + '|' + String(s.name || '');
  let idx = Math.floor(unit(seed, 'life') * LIVES.length) % LIVES.length;
  const last = L.livesPlayed.length ? L.livesPlayed[L.livesPlayed.length - 1].lifeId : '';
  if(LIVES.length > 1 && LIVES[idx].id === last) idx = (idx + 1 + Math.floor(unit(seed, 'shift') * (LIVES.length - 1))) % LIVES.length;
  return LIVES[idx].id;
}
function applyLifeStart(s, life, v){
  if(!life || v.abilityApplied) return;
  v.abilityApplied = true;
  const mods = (life.ability && life.ability.mods) || {};
  const gains = [];
  const startFx = {};
  ['stones','hp','heart','insight','lifespan','good','atk'].forEach(k => { if(Number(mods[k])) startFx[k] = Number(mods[k]); });
  applyFx(s, startFx, gains);
  pushBook(s, { type:'life', title:'人生剧本 · ' + life.name, choice:life.epithet || life.name, text:life.opening, summary:'能力：' + life.ability.name + ' · 宿敌：' + life.nemesis.name });
  toastSafe('人生剧本：' + life.name + ' · ' + life.ability.name);
}
function createStory(s, L){
  const now = monthOf(s);
  let life = null;
  let selected = '';
  if(pendingLifeId && LIFE_BY_ID[pendingLifeId]){ selected = pendingLifeId; pendingLifeId = null; }
  if(selected) life = LIFE_BY_ID[selected];
  else life = LIFE_BY_ID[pickRandomLifeId(s, L)] || LIVES[0];
  if(!life) return null;
  const saga = SAGA_BY_ID[life.sagaId] || null;
  let startStage = saga ? firstStageId(saga) : null;
  const freshLife = !!s.__v10NewLife;
  if(freshLife) delete s.__v10NewLife;
  const oldSave = !freshLife && !!(s.created && (ageMonthsOf(s) >= 60 || monthOf(s) > 24));
  if(saga && oldSave && saga.stages.length >= 6) startStage = saga.stages[2].id;
  const v = {
    version:1, lifeId:life.id, seed:String(s.worldSeed || 'seed'), startedAt:now, oldSave,
    flags:{}, abilityApplied:false, growthStage:0, growthDone:[],
    saga: saga ? { sagaId:saga.id, stageId:startStage, status:'active', startedAt:now, visits:{}, failed:false, endingId:null } : null,
    current:null, nextEventAt: now + 6, nextSagaAt: now + 18, lastPassiveYear: now,
    stats:{ stages:0, choices:0, butterflies:0, events:0, sagas:0 },
    history:[], recentEventIds:[], seenEventIds:[], truthsFound:[],
    ended:false, endingId:null, lastEnding:''
  };
  s.v10Story = v;
  L.livesPlayed.push({ lifeId:life.id, name:life.name, at:now, generation:(Number(s.reincarnations) || 0) + 1 });
  if(L.livesPlayed.length > 60) L.livesPlayed = L.livesPlayed.slice(-60);
  applyLifeStart(s, life, v);
  return v;
}
function normalizeStory(s, v, L){
  if(!v || typeof v !== 'object' || Array.isArray(v)) return createStory(s, L);
  if(!v.lifeId || !LIFE_BY_ID[v.lifeId]){
    const old = v;
    const fresh = createStory(s, L);
    if(fresh && old){ fresh.flags = Object.assign({}, old.flags || {}, fresh.flags || {}); }
    return fresh;
  }
  if(typeof v.seed !== 'string') v.seed = String(s.worldSeed || 'seed');
  if(!v.flags || typeof v.flags !== 'object' || Array.isArray(v.flags)) v.flags = {};
  if(!Array.isArray(v.growthDone)) v.growthDone = [];
  if(!Array.isArray(v.history)) v.history = [];
  if(!Array.isArray(v.recentEventIds)) v.recentEventIds = [];
  if(!Array.isArray(v.seenEventIds)) v.seenEventIds = [];
  if(!Array.isArray(v.truthsFound)) v.truthsFound = [];
  if(!v.stats || typeof v.stats !== 'object') v.stats = { stages:0, choices:0, butterflies:0, events:0, sagas:0 };
  ['stages','choices','butterflies','events','sagas'].forEach(k => { v.stats[k] = Math.max(0, Math.round(Number(v.stats[k]) || 0)); });
  if(typeof v.growthStage !== 'number') v.growthStage = v.growthDone.length;
  if(typeof v.nextEventAt !== 'number') v.nextEventAt = monthOf(s) + 4;
  if(typeof v.nextSagaAt !== 'number') v.nextSagaAt = monthOf(s) + 12;
  if(typeof v.lastPassiveYear !== 'number') v.lastPassiveYear = monthOf(s);
  if(v.history.length > 120) v.history = v.history.slice(-120);
  if(v.recentEventIds.length > 20) v.recentEventIds = v.recentEventIds.slice(-20);
  if(v.seenEventIds.length > 200) v.seenEventIds = v.seenEventIds.slice(-200);
  if(!v.saga || typeof v.saga !== 'object'){
    const life = LIFE_BY_ID[v.lifeId];
    const saga = life ? SAGA_BY_ID[life.sagaId] : null;
    v.saga = saga ? { sagaId:saga.id, stageId:firstStageId(saga), status:'active', startedAt:monthOf(s), visits:{}, failed:false, endingId:null } : null;
  } else if(v.saga.status === 'active'){
    const saga = SAGA_BY_ID[v.saga.sagaId];
    if(!saga || !getStage(saga, v.saga.stageId)){
      const life = LIFE_BY_ID[v.lifeId];
      const fallback = life ? SAGA_BY_ID[life.sagaId] : null;
      if(fallback && (!v.saga.startedAt || v.saga.startedAt === monthOf(s))){
        v.saga = { sagaId:fallback.id, stageId:firstStageId(fallback), status:'active', startedAt:monthOf(s), visits:{}, failed:false, endingId:null };
      } else if(saga){
        v.saga.stageId = firstStageId(saga);
      }
    }
  }
  if(!v.current || typeof v.current !== 'object') v.current = null;
  return v;
}
function ensure(s){
  s = s || currentState();
  if(!s || typeof s !== 'object') return null;
  if(!s.v10Story && (!s.v55Story || !s.v55Story.startedAt)) return null;
  if(carryLegacy && (!s.v10Legacy || !Array.isArray(s.v10Legacy.truths))){
    s.v10Legacy = clone(carryLegacy);
    carryLegacy = null;
  }
  const L = ensureLegacy(s);
  if(!s.v10Story || typeof s.v10Story !== 'object' || Array.isArray(s.v10Story)){
    return createStory(s, L);
  }
  return normalizeStory(s, s.v10Story, L);
}

/* ==================== 成长与年度被动 ==================== */
function checkGrowth(s, v, now){
  const life = LIFE_BY_ID[v.lifeId];
  if(!life || !Array.isArray(life.growth)) return;
  const ageY = ageMonthsOf(s) / 12;
  let guard = 0;
  while(v.growthStage < life.growth.length && ageY >= Number(life.growth[v.growthStage].ageYears || 0) && guard++ < 12){
    const g = life.growth[v.growthStage++];
    applyFx(s, g.fx, null);
    v.growthDone.push({ name:g.name, at:now });
    pushBook(s, { type:'growth', title:'成长路线 · ' + g.name, choice:life.name + ' · ' + g.name, text:g.desc, summary:'成长：' + g.name });
    toastSafe('成长路线：' + g.name);
  }
}
function applyYearlyPassive(s, v){
  const life = LIFE_BY_ID[v.lifeId];
  if(!life || !life.ability) return;
  const mods = life.ability.mods || {};
  const fx = {};
  if(Number(mods.stonesPerYear)) fx.stones = Number(mods.stonesPerYear);
  if(Number(mods.insightPerYear)) fx.insight = Number(mods.insightPerYear);
  if(Object.keys(fx).length) applyFx(s, fx, null);
}

/* ==================== 调度与场景 ==================== */
function markSeen(s, meta){
  if(!s.v55Story) return;
  if(!s.v55Story.seen || typeof s.v55Story.seen !== 'object') s.v55Story.seen = {};
  const key = 'v10_story_event:' + String((meta && meta.causalKey) || '');
  s.v55Story.seen[key] = monthOf(s);
}
function scheduleV10(s, v, meta, atMonth, key){
  if(!window.V55Story || typeof V55Story.schedule !== 'function') return null;
  const fullMeta = Object.assign({ kind:'v10', causalKey:key }, meta);
  const row = V55Story.schedule(s, { eventId:'v10_story_event', atMonth:Math.max(monthOf(s), Math.round(atMonth)), key, meta:fullMeta });
  if(!row) return null;
  v.current = { key, meta:fullMeta, scheduledAt:Math.round(atMonth), sceneId:null, createdAt:monthOf(s) };
  return row;
}
function scheduleStage(s, v, saga, stageId, delay){
  const stage = getStage(saga, stageId);
  if(!stage) return false;
  if(!v.saga.visits || typeof v.saga.visits !== 'object') v.saga.visits = {};
  const visit = (Number(v.saga.visits[stageId]) || 0) + 1;
  v.saga.visits[stageId] = visit;
  const now = monthOf(s);
  const key = 'v10:saga:' + saga.id + ':' + stageId + ':' + visit + ':' + now;
  const row = scheduleV10(s, v, { v10Kind:'saga', sagaId:saga.id, stageId }, now + Math.max(1, Math.round(Number(delay) || 1)), key);
  if(!row){ v.saga.visits[stageId] = visit - 1; return false; }
  return true;
}
function currentAlive(s, v){
  if(!v || !v.current) return false;
  if(v.current.sceneId) return true;
  const st = s.v55Story;
  if(!st) return false;
  const key = v.current.key;
  if(Array.isArray(st.pending) && st.pending.indexOf(key) >= 0) return true;
  if(Array.isArray(st.scheduled) && st.scheduled.some(x => x.id === key && !x.fired)) return true;
  return false;
}
function resolveMeta(s, meta){
  if(!meta) return {};
  if(meta.v10Kind) return meta;
  if(meta.scheduleId && s.v55Story && Array.isArray(s.v55Story.scheduled)){
    const row = s.v55Story.scheduled.find(x => x.id === meta.scheduleId);
    if(row && row.meta){
      return Object.assign({}, row.meta, {
        id:meta.id || row.meta.id,
        eventId:row.meta.eventId || meta.eventId,
        scheduleId:meta.scheduleId,
        causalKey:row.meta.causalKey || meta.causalKey
      });
    }
  }
  return meta;
}
function visibleChoices(s, stage){
  const out = [];
  (stage.choices || []).forEach((c, idx) => {
    if(c.hidden && !checkReq(s, c.req)) return;
    if(c.req && !checkReq(s, c.req)) return;
    out.push({ c, idx });
  });
  if(out.length) return out;
  return (stage.choices || []).map((c, idx) => ({ c, idx })).filter(row => !row.c.hidden && !row.c.req);
}
function stageText(stage){
  let text = String(stage.text || '');
  if(stage.say && stage.speaker) text += '\n\n「' + stage.say + '」——' + stage.speaker;
  return text;
}
function situationHtml(rows){
  return '<div class="v10-situation">' + rows.map(r => '<span><b>' + esc(r[0]) + '</b>：' + esc(r[1]) + '</span>').join('') + '</div>';
}
function fallbackScene(s, meta){
  return {
    id:(meta && meta.id) || ('v10_fallback_' + monthOf(s)), title:'旧事已远', tag:'V10 · 旧页',
    text:'这一页旧事已经散在风里，只剩一点模糊的回声。', storyEvent:'v10_story_event', _replay:meta,
    changes:[{ label:'眼前', value:'旧页已合' }],
    choices:[{ label:'收起旧事，继续向前', sub:'历时 1 月', months:1, run(){ const v = ensure(s); if(v) v.current = null; return { text:'你把旧页合上，继续走眼前的路。', gains:[] }; }, next:null }]
  };
}
function buildSagaScene(s, v, meta){
  const saga = SAGA_BY_ID[meta.sagaId];
  const stage = getStage(saga, meta.stageId);
  if(!saga || !stage) return null;
  const life = LIFE_BY_ID[v.lifeId] || { name:'红尘', nemesis:{ name:'天命' } };
  const idx = stageIndex(saga, meta.stageId);
  const choices = visibleChoices(s, stage).map(row => {
    const c = row.c;
    return {
      label:c.label,
      sub:(c.hint || '') + (c.fail ? ' · 凶险' : c.hidden ? ' · 隐线' : ''),
      months:Number(c.months) || 1,
      run(){ return resolveStage(s, meta, row.idx); },
      next:null
    };
  });
  const tagBits = ['人生剧本', life.name, saga.name, stage.style || saga.style || '剧情'];
  return {
    id:meta.id, title:stage.title, tag:tagBits.join(' · '), text:stageText(stage),
    storyEvent:'v10_story_event', _replay:meta,
    changes:[
      { label:'人生', value:life.name },
      { label:'剧情线', value:saga.name + ' · 第 ' + (idx + 1) + '/' + saga.stages.length + ' 折' },
      { label:'宿敌', value:(life.nemesis && life.nemesis.name) || '未显' }
    ],
    situationHtml:situationHtml([
      ['人生能力', (life.ability && life.ability.name) || '未醒'],
      ['本折', stage.title + (stage.speaker ? ' · ' + stage.speaker : '')],
      ['文风', stage.style || saga.style || '剧情']
    ]),
    choices
  };
}
function buildButterflyScene(s, v, meta){
  const L = ensureLegacy(s);
  const entry = (L.butterflies || []).find(b => b.id === meta.butterflyId) || null;
  const defId = (entry && entry.defId) || meta.defId || '';
  const def = BUTTERFLY_BY_ID[defId];
  if(!def) return null;
  const now = monthOf(s);
  const created = entry ? entry.createdAt : (meta.createdAt || now);
  const choices = (def.choices || []).map((c, idx) => ({
    label:c.label, sub:c.hint || '接住这段回响', months:Number(c.months) || 1,
    run(){ return resolveButterfly(s, meta, idx); }, next:null
  }));
  return {
    id:meta.id, title:def.title, tag:'蝴蝶效应 · ' + (def.kind === 'enemy' ? '旧敌回响' : def.kind === 'era' ? '时代回响' : def.kind === 'legacy' ? '旧物回响' : '故人回响') + ' · ' + (def.style || '温情'),
    text:def.text, storyEvent:'v10_story_event', _replay:meta,
    changes:[
      { label:'起因', value:(entry && entry.sourceTitle) || '旧日选择' },
      { label:'隔世', value:formatSpan(Math.max(0, now - created)) },
      { label:'此刻', value:def.title }
    ],
    situationHtml:situationHtml([['因果', def.title], ['隔世', formatSpan(Math.max(0, now - created))], ['回响', '当年那一步，走到了今天']]),
    choices
  };
}
function buildEventScene(s, v, meta){
  const e = EVENT_BY_ID[meta.eventId];
  if(!e) return null;
  const life = LIFE_BY_ID[v.lifeId] || { name:'红尘' };
  const choices = visibleChoices(s, e).map(row => ({
    label:row.c.label, sub:(row.c.hint || '') + (row.c.hidden ? ' · 隐线' : ''), months:Number(row.c.months) || 1,
    run(){ return resolveEvent(s, meta, row.idx); }, next:null
  }));
  let text = String(e.text || '');
  if(e.say && e.speaker) text += '\n\n「' + e.say + '」——' + e.speaker;
  return {
    id:meta.id, title:e.title, tag:'命途见闻 · ' + (e.cat || '人间') + ' · ' + (e.style || '温情'),
    text, storyEvent:'v10_story_event', _replay:meta,
    changes:[{ label:'人生', value:life.name }, { label:'见闻', value:e.cat || '人间' }, { label:'文风', value:e.style || '温情' }],
    situationHtml:situationHtml([['见闻', e.title], ['文风', e.style || '温情'], ['此刻', '一段路过的因果']]),
    choices
  };
}
function buildScene(s, meta, ev){
  s = s || currentState();
  if(!s || !meta) return null;
  if(meta.eventId !== 'v10_story_event' && !meta.v10Kind) return null;
  const v = ensure(s);
  if(!v) return null;
  const vm = resolveMeta(s, meta);
  if(!vm || !vm.v10Kind) return null;
  if(!v.current || v.current.key !== (meta.causalKey || vm.causalKey)){
    v.current = { key:meta.causalKey || vm.causalKey || ('direct_' + meta.id), meta:vm, sceneId:meta.id, scheduledAt:monthOf(s), createdAt:monthOf(s) };
  } else {
    v.current.sceneId = meta.id;
    v.current.meta = vm;
  }
  let sc = null;
  if(vm.v10Kind === 'saga') sc = buildSagaScene(s, v, vm);
  else if(vm.v10Kind === 'butterfly') sc = buildButterflyScene(s, v, vm);
  else if(vm.v10Kind === 'event') sc = buildEventScene(s, v, vm);
  if(!sc){
    v.current = null;
    return fallbackScene(s, meta);
  }
  return sc;
}

/* ==================== 选择结算 ==================== */
function applyOutcome(s, v, c, ctx){
  const gains = [];
  const L = ensureLegacy(s);
  applyFx(s, c.fx, gains);
  if(c.flags && typeof c.flags === 'object'){
    Object.keys(c.flags).forEach(k => { if(c.flags[k]) v.flags[k] = true; });
  }
  if(c.worldFlags && typeof c.worldFlags === 'object') Object.assign(L.worldFlags, c.worldFlags);
  if(c.truth){
    if(addTruth(s, c.truth)) gains.push('真相碎片：' + TRUTH_BY_ID[c.truth].name);
  }
  if(c.butterfly){
    const entry = addButterfly(s, c.butterfly, ctx || {});
    if(entry){
      const def = BUTTERFLY_BY_ID[entry.defId];
      gains.push('蝴蝶效应：' + def.title + '（' + formatSpan(entry.dueAt - entry.createdAt) + '后回响）');
    }
  }
  if(c.ending){
    const res = recordEnding(s, c.ending, { source:(ctx && ctx.source) || '' });
    if(res) gains.push('人生结局：' + res.name);
  }
  return gains;
}
function finishSaga(s, saga, opts){
  opts = opts || {};
  const v = ensure(s);
  const L = ensureLegacy(s);
  const now = monthOf(s);
  let endingId = '';
  let customTitle = '';
  let customText = '';
  if(opts.override){
    const ov = opts.override;
    if(typeof ov === 'string') endingId = ov;
    else if(ov && ov.endingId){ endingId = ov.endingId; customTitle = ov.title || ''; customText = ov.text || ''; }
  }
  if(!endingId && saga){
    const list = (saga.endings || []).slice();
    let hit = null;
    for(const row of list){ if(row.when && row.when.default) continue; if(matchesWhen(s, row.when)){ hit = row; break; } }
    if(!hit) hit = list.find(row => row.when && row.when.default) || list[list.length - 1] || null;
    if(hit){ endingId = hit.endingId; customTitle = hit.title || ''; customText = hit.text || ''; }
  }
  if(!endingId && saga && saga.failEnding) endingId = saga.failEnding.endingId;
  if(!endingId) endingId = 'end_hong_chen_wen_xin';
  const res = recordEnding(s, endingId, { source:(saga && saga.id) || 'saga', title:customTitle, text:customText });
  if(v){
    v.saga.status = opts.failed ? 'failed' : 'done';
    v.saga.endingId = endingId;
    v.saga.failed = !!opts.failed;
    v.ended = true;
    v.stats.sagas = (Number(v.stats.sagas) || 0) + 1;
    v.nextSagaAt = now + 10 + Math.floor(unit(v.seed + '|nextsaga|' + now, 'gap') * 8);
    v.nextEventAt = Math.min(Number(v.nextEventAt) || (now + 4), now + 3);
    if(v.current && v.current.meta && v.current.meta.v10Kind === 'saga') v.current = null;
  }
  if(saga && L){
    L.sagasDone.push({ sagaId:saga.id, endingId, at:now, lifeId:v ? v.lifeId : '', failed:!!opts.failed });
    if(L.sagasDone.length > 96) L.sagasDone = L.sagasDone.slice(-96);
  }
  if(v) logHistory(s, v, { type:'sagaEnd', at:now, sagaId:(saga && saga.id) || '', endingId, title:(saga && saga.name) || '', failed:!!opts.failed });
  return res;
}
function matchesWhen(s, when){
  if(!when) return false;
  const v = s.v10Story || {};
  const L = s.v10Legacy || {};
  const flags = v.flags || {};
  if(when.default) return true;
  if(when.lifeId && v.lifeId !== when.lifeId) return false;
  if(when.failed !== undefined && !!v.saga.failed !== !!when.failed) return false;
  if(when.flagsAll && !when.flagsAll.every(f => !!flags[f])) return false;
  if(when.flagsAny && !when.flagsAny.some(f => !!flags[f])) return false;
  if(when.flagsNone && when.flagsNone.some(f => !!flags[f])) return false;
  if(when.truthsAll && (!Array.isArray(L.truths) || L.truths.length < TRUTHS.length)) return false;
  if(when.truthsCount && (!Array.isArray(L.truths) || L.truths.length < Number(when.truthsCount))) return false;
  if(when.truth && (!Array.isArray(L.truths) || L.truths.indexOf(when.truth) < 0)) return false;
  if(when.worldFlagsAll && !when.worldFlagsAll.every(f => !!(L.worldFlags && L.worldFlags[f]))) return false;
  if(when.karmaMin && (Number(s.karma && s.karma.good) || 0) < Number(when.karmaMin)) return false;
  return true;
}
function advanceSagaTo(s, v, saga, nextId, delay, meta, stage){
  v.saga.stageId = nextId;
  return scheduleStage(s, v, saga, nextId, delay);
}
function resolveStage(s, meta, idx){
  s = s || currentState();
  const v = ensure(s);
  if(!v) return { text:'旧事已散。', gains:[] };
  const vm = resolveMeta(s, meta);
  const saga = SAGA_BY_ID[vm.sagaId];
  const stage = getStage(saga, vm.stageId);
  if(!saga || !stage) return { text:'这段旧事已经散在风里。', gains:[] };
  const c = (stage.choices || [])[idx];
  if(!c) return { text:'此刻没有这条岔路。', gains:[] };
  if((c.hidden || c.req) && !checkReq(s, c.req)) return { text:'你尚不具备走这条隐线的条件。', gains:[] };
  const now = monthOf(s);
  v.current = null;
  markSeen(s, vm);
  const gains = applyOutcome(s, v, c, { source:'saga:' + saga.id + ':' + stage.id, title:stage.title });
  v.stats.stages = (Number(v.stats.stages) || 0) + 1;
  v.stats.choices = (Number(v.stats.choices) || 0) + 1;
  logHistory(s, v, { type:'stage', at:now, sagaId:saga.id, stageId:stage.id, title:stage.title, choice:idx, label:c.label });
  const months = Math.max(1, Number(c.months) || 1);
  let text = String(c.outcome || '');
  const explicitNext = c.next;
  if(c.fail){
    v.saga.failed = true;
    if(explicitNext && explicitNext !== 'END' && getStage(saga, explicitNext)){
      advanceSagaTo(s, v, saga, explicitNext, months, vm, stage);
    } else {
      const res = finishSaga(s, saga, { failed:true, override:c.ending || saga.failEnding || null });
      if(res) text += '\n\n【结局 · ' + res.name + '】' + res.text;
    }
    return { text, gains, months };
  }
  if(c.ending){
    const res = finishSaga(s, saga, { override:{ endingId:c.ending } });
    if(res) text += '\n\n【结局 · ' + res.name + '】' + res.text;
    return { text, gains, months };
  }
  let nextId = null;
  if(explicitNext === 'END' || explicitNext === null) nextId = null;
  else if(typeof explicitNext === 'string' && explicitNext) nextId = explicitNext;
  else nextId = nextStageId(saga, stage.id);
  if(nextId && !getStage(saga, nextId)) nextId = null;
  if(nextId){
    let ns = getStage(saga, nextId);
    let guard = 0;
    while(ns && ns.req && !checkReq(s, ns.req) && guard++ < 8){
      nextId = nextStageId(saga, nextId);
      ns = nextId ? getStage(saga, nextId) : null;
    }
  }
  if(!nextId){
    const res = finishSaga(s, saga, {});
    if(res) text += '\n\n【结局 · ' + res.name + '】' + res.text;
  } else {
    const scheduled = advanceSagaTo(s, v, saga, nextId, months, vm, stage);
    if(!scheduled) v.saga.stageId = nextId;
  }
  return { text, gains, months };
}
function resolveButterfly(s, meta, idx){
  s = s || currentState();
  const v = ensure(s);
  const L = ensureLegacy(s);
  if(!v) return { text:'旧事已散。', gains:[] };
  const vm = resolveMeta(s, meta);
  const entry = (L.butterflies || []).find(b => b.id === vm.butterflyId) || null;
  const defId = (entry && entry.defId) || vm.defId || '';
  const def = BUTTERFLY_BY_ID[defId];
  if(!def) return { text:'这段回响已经散在风里。', gains:[] };
  const c = (def.choices || [])[idx];
  if(!c) return { text:'此刻没有这条岔路。', gains:[] };
  if(entry && entry.status === 'resolved'){
    v.current = null;
    return { text:entry.outcome || c.outcome || '这段回响已经落定。', gains:[], months:1 };
  }
  const now = monthOf(s);
  v.current = null;
  markSeen(s, vm);
  const gains = applyOutcome(s, v, c, { source:'butterfly:' + defId, title:def.title });
  if(entry){
    entry.status = 'resolved';
    entry.resolvedAt = now;
    entry.choice = idx;
    entry.outcome = c.outcome;
  }
  logHistory(s, v, { type:'butterfly', at:now, defId, title:def.title, choice:idx, label:c.label });
  return { text:String(c.outcome || ''), gains, months:1 };
}
function resolveEvent(s, meta, idx){
  s = s || currentState();
  const v = ensure(s);
  if(!v) return { text:'旧事已散。', gains:[] };
  const vm = resolveMeta(s, meta);
  const e = EVENT_BY_ID[vm.eventId];
  if(!e) return { text:'这段见闻已经散在风里。', gains:[] };
  const c = (e.choices || [])[idx];
  if(!c) return { text:'此刻没有这条岔路。', gains:[] };
  if((c.hidden || c.req) && !checkReq(s, c.req)) return { text:'你尚不具备走这条隐线的条件。', gains:[] };
  const now = monthOf(s);
  v.current = null;
  markSeen(s, vm);
  const gains = applyOutcome(s, v, c, { source:'event:' + e.id, title:e.title });
  if(v.seenEventIds.indexOf(e.id) < 0) v.seenEventIds.push(e.id);
  if(v.seenEventIds.length > 200) v.seenEventIds = v.seenEventIds.slice(-200);
  v.recentEventIds.push(e.id);
  if(v.recentEventIds.length > 20) v.recentEventIds = v.recentEventIds.slice(-20);
  logHistory(s, v, { type:'event', at:now, eventId:e.id, title:e.title, choice:idx, label:c.label });
  const L = ensureLegacy(s);
  L.seenEvents[e.id] = now;
  return { text:String(c.outcome || ''), gains, months:Math.max(1, Number(c.months) || 1) };
}
function resolveChoice(s, meta, idx){
  const vm = resolveMeta(s || currentState(), meta);
  if(vm.v10Kind === 'saga') return resolveStage(s, meta, idx);
  if(vm.v10Kind === 'butterfly') return resolveButterfly(s, meta, idx);
  if(vm.v10Kind === 'event') return resolveEvent(s, meta, idx);
  return { text:'旧事已散。', gains:[] };
}

/* ==================== 剧情线启动与自动推进 ==================== */
function startSagaInternal(s, v, sagaId, now, delay){
  const saga = SAGA_BY_ID[sagaId];
  if(!saga) return false;
  const startId = firstStageId(saga);
  if(!startId) return false;
  v.saga = { sagaId:saga.id, stageId:startId, status:'active', startedAt:now, visits:{}, failed:false, endingId:null };
  v.current = null;
  const ok = scheduleStage(s, v, saga, startId, delay || 1);
  if(!ok) return false;
  if(!saga.lifeId){
    pushBook(s, { type:'saga', title:'剧情线开启 · ' + saga.name, choice:saga.summary || saga.name, text:saga.summary || saga.name, summary:'开启剧情线：' + saga.name });
    toastSafe('开启剧情线：' + saga.name);
  }
  return true;
}
function startSaga(s, sagaId){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return { ok:false, msg:'尚未入世' };
  if(v.saga && v.saga.status === 'active') return { ok:false, msg:'当前剧情线尚未收束' };
  const saga = SAGA_BY_ID[sagaId];
  if(!saga) return { ok:false, msg:'没有这条剧情线' };
  if(v.current && currentAlive(s, v)) return { ok:false, msg:'眼前之事尚未了结' };
  const ok = startSagaInternal(s, v, sagaId, monthOf(s), 1);
  return ok ? { ok:true, saga:saga.name } : { ok:false, msg:'剧情线暂时无法开启' };
}
function pickNextUniversalSaga(s, v, now){
  const L = ensureLegacy(s);
  const pool = universalSagas();
  if(!pool.length) return null;
  const doneIds = new Set((L.sagasDone || []).map(x => x.sagaId));
  let cand = pool.filter(x => !doneIds.has(x.id));
  if(!cand.length){
    const thisLife = new Set((v.history || []).filter(h => h.type === 'sagaEnd').map(h => h.sagaId));
    cand = pool.filter(x => !thisLife.has(x.id));
  }
  if(!cand.length) return null;
  const key = v.seed + '|saga|' + now + '|' + (v.stats.sagas || 0) + '|' + v.lifeId;
  return cand[Math.floor(unit(key, 'pick') * cand.length) % cand.length];
}
function pickStandaloneEvent(s, v, now){
  if(!EVENTS.length) return null;
  const age = ageMonthsOf(s);
  const seen = new Set(v.seenEventIds || []);
  const build = () => EVENTS.filter(e => {
    if(e.lifeId && e.lifeId !== v.lifeId) return false;
    if(e.age && (age < e.age[0] || age > e.age[1])) return false;
    if(!checkReq(s, e.requires || e.req)) return false;
    return true;
  });
  let pool = build().filter(e => !seen.has(e.id));
  if(!pool.length){
    const recent = new Set((v.recentEventIds || []).slice(-6));
    pool = build().filter(e => !recent.has(e.id));
    if(!pool.length) return null;
  }
  const key = v.seed + '|standalone|' + now + '|' + (v.stats.events || 0) + '|' + v.lifeId + '|' + age;
  let total = 0;
  const rows = pool.map(e => {
    let w = 10;
    if(e.lifeId === v.lifeId) w *= 3.2;
    if(e.tier === 'important') w *= 1.2;
    if((v.recentEventIds || []).indexOf(e.id) >= 0) w *= 0.35;
    total += w;
    return { e, w };
  });
  let roll = unit(key, 'pick') * total;
  for(const row of rows){ roll -= row.w; if(roll <= 0) return row.e; }
  return rows.length ? rows[rows.length - 1].e : null;
}
function checkDueButterflies(s, v, now){
  const L = ensureLegacy(s);
  const due = (L.butterflies || []).find(b => b.status === 'pending' && Number(b.dueAt) <= now);
  if(!due) return false;
  if(!BUTTERFLY_BY_ID[due.defId]){ due.status = 'resolved'; return false; }
  const key = 'v10:bf:' + due.id + ':' + now;
  const row = scheduleV10(s, v, { v10Kind:'butterfly', butterflyId:due.id, defId:due.defId }, now + 1, key);
  if(row){
    due.status = 'triggered';
    due.triggeredAt = now;
    due.scheduleKey = key;
    return true;
  }
  return false;
}
function checkGlobalEndings(s){
  s = s || currentState();
  const v = ensure(s);
  if(!v) return null;
  const L = ensureLegacy(s);
  if(v.globalEndingRecorded) return null;
  const ageY = ageMonthsOf(s) / 12;
  if(s.mortalDead){
    let endingId = 'end_hong_chen_wen_xin';
    if(L.truths.length >= TRUTHS.length) endingId = 'end_po_ju_zhe';
    else if(v.flags.defeatedHeaven) endingId = 'end_ni_fa_tian_dao';
    else if((s.standing && Number(s.standing.demonic) > 55) || (Number(s.heartDemon) || 0) >= 85) endingId = 'end_mo_zhu_jiang_shi';
    else if(ageY >= 55) endingId = 'end_fan_ren_zhong_lao';
    const res = recordEnding(s, endingId, { source:'lifeEnd' });
    v.globalEndingRecorded = true;
    return res;
  }
  return null;
}
function breakDao(s){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return { ok:false, msg:'尚未入世' };
  const L = ensureLegacy(s);
  if(L.truths.length < TRUTHS.length) return { ok:false, msg:'真相碎片尚未集齐（' + L.truths.length + '/' + TRUTHS.length + '）' };
  L.ultimateUnlocked = true;
  const res = recordEnding(s, 'end_po_ju_zhe', { source:'breakDao' });
  applyFx(s, { insight:5, heart:-3, lifespan:20, atk:10 }, null);
  v.flags.brokeScript = true;
  L.worldFlags.scriptBroken = true;
  return { ok:true, ending:res, truth:D.ultimateTruth || '' };
}
function truthUnlocked(s){ s = s || currentState(); return !!(s && s.v10Legacy && Array.isArray(s.v10Legacy.truths) && s.v10Legacy.truths.length >= TRUTHS.length); }
function canBreakDao(s){ s = s || currentState(); return truthUnlocked(s); }

/* ==================== 月度推进 ==================== */
function tick(s, month){
  s = s || currentState();
  if(!s || !s.created) return;
  if(!s.v55Story && !s.v10Story) return;
  const v = ensure(s);
  if(!v) return;
  const now = Math.max(1, Math.round(Number(month) || monthOf(s)));
  if(now - (Number(v.lastPassiveYear) || now) >= 12){
    applyYearlyPassive(s, v);
    v.lastPassiveYear = now;
  }
  checkGrowth(s, v, now);
  if(s.mortalDead && !v.globalEndingRecorded) checkGlobalEndings(s);
  if(v.current && !currentAlive(s, v)) v.current = null;
  if(v.current) return;
  if(checkDueButterflies(s, v, now)) return;
  if(v.saga && v.saga.status === 'active'){
    const saga = SAGA_BY_ID[v.saga.sagaId];
    if(!saga){ v.saga.status = 'done'; }
    else {
      let stageId = v.saga.stageId;
      let stage = getStage(saga, stageId);
      let guard = 0;
      while(stage && stage.req && !checkReq(s, stage.req) && guard++ < 8){
        stageId = nextStageId(saga, stageId);
        stage = stageId ? getStage(saga, stageId) : null;
      }
      if(!stageId || !stage){
        finishSaga(s, saga, {});
      } else {
        v.saga.stageId = stageId;
        scheduleStage(s, v, saga, stageId, 1);
      }
      return;
    }
  }
  if(now >= (Number(v.nextSagaAt) || 0) && ageMonthsOf(s) >= 24){
    const nextSaga = pickNextUniversalSaga(s, v, now);
    if(nextSaga && startSagaInternal(s, v, nextSaga.id, now, 1)) return;
  }
  if(now >= (Number(v.nextEventAt) || 0) && ageMonthsOf(s) >= 12){
    const e = pickStandaloneEvent(s, v, now);
    if(e){
      const key = 'v10:ev:' + e.id + ':' + now + ':' + (Number(v.stats.events) || 0);
      const row = scheduleV10(s, v, { v10Kind:'event', eventId:e.id }, now + 1, key);
      if(row){
        v.stats.events = (Number(v.stats.events) || 0) + 1;
        v.nextEventAt = now + 4 + Math.floor(unit(v.seed + '|gap|' + now, 'ev') * 5);
      } else {
        v.nextEventAt = now + 2;
      }
    } else {
      v.nextEventAt = now + 4;
    }
  }
}

/* ==================== 外部视图 ==================== */
function currentLife(s){ s = s || currentState(); const v = ensure(s); return v ? LIFE_BY_ID[v.lifeId] || null : null; }
function currentSaga(s){ s = s || currentState(); const v = ensure(s); return v && v.saga ? SAGA_BY_ID[v.saga.sagaId] || null : null; }
function currentStage(s){ s = s || currentState(); const v = ensure(s); const saga = currentSaga(s); return v && saga && v.saga ? getStage(saga, v.saga.stageId) : null; }
function visible(s){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return null;
  const L = ensureLegacy(s);
  const life = LIFE_BY_ID[v.lifeId] || null;
  const saga = v.saga ? SAGA_BY_ID[v.saga.sagaId] || null : null;
  const stage = saga && v.saga ? getStage(saga, v.saga.stageId) : null;
  const pending = (L.butterflies || []).filter(b => b.status === 'pending' || b.status === 'triggered').map(b => ({
    id:b.id, title:b.title, defId:b.defId, dueAt:b.dueAt, monthsLeft:Math.max(0, Number(b.dueAt) - monthOf(s)), crossLife:!!b.crossLife, status:b.status
  }));
  const resolved = (L.butterflies || []).filter(b => b.status === 'resolved').slice(-6).map(b => ({ id:b.id, title:b.title, outcome:b.outcome || '', at:b.resolvedAt || 0 }));
  const growthIdx = Math.min(v.growthStage, life ? life.growth.length : 0);
  return {
    version:VERSION,
    life: life ? {
      id:life.id, name:life.name, epithet:life.epithet, style:life.style, difficulty:life.difficulty,
      ability:life.ability, growth:life.growth, nemesis:life.nemesis, endings:life.endings, opening:life.opening, truthHint:life.truthHint,
      exclusiveEventCount:lifeExclusiveEvents(life.id).length
    } : null,
    saga: saga ? {
      id:saga.id, name:saga.name, summary:saga.summary, style:saga.style, lifeId:saga.lifeId || '',
      status:v.saga.status, failed:!!v.saga.failed, endingId:v.saga.endingId || '',
      stage:stage ? { id:stage.id, title:stage.title, index:stageIndex(saga, stage.id), total:saga.stages.length } : null
    } : null,
    growth:{
      stage:growthIdx,
      current: life && growthIdx > 0 ? life.growth[growthIdx - 1] : null,
      next: life && growthIdx < life.growth.length ? life.growth[growthIdx] : null
    },
    nemesis: life ? life.nemesis : null,
    butterflies:{ pending, resolved, total:(L.butterflies || []).length },
    truths:{
      count:L.truths.length, total:TRUTHS.length, unlocked:L.truths.length >= TRUTHS.length,
      items:L.truths.map(id => TRUTH_BY_ID[id]).filter(Boolean),
      all:TRUTHS.map(t => ({ id:t.id, name:L.truths.indexOf(t.id) >= 0 ? t.name : '？？？', hint:t.hint, unlocked:L.truths.indexOf(t.id) >= 0 }))
    },
    endings:{
      count:L.endings.length, total:ENDINGS.length,
      items:L.endings.map(x => ({ endingId:x.endingId, name:x.name, at:x.at, lifeId:x.lifeId, grade:x.grade }))
    },
    nextEventAt:v.nextEventAt, nextSagaAt:v.nextSagaAt,
    flags:Object.keys(v.flags || {}),
    worldFlags:Object.keys(L.worldFlags || {}),
    pendingLifeId: pendingLifeId,
    current:v.current ? { key:v.current.key, kind:v.current.meta && v.current.meta.v10Kind, sceneId:v.current.sceneId || '' } : null,
    stats:clone(v.stats)
  };
}

/* ==================== 样式与面板 ==================== */
const STYLE = [
  '.v10-card{margin-top:8px;padding:9px 10px;border:1px solid #dfd2bb;border-radius:11px;background:#fffaf1;box-shadow:0 1px 0 rgba(92,72,38,.04);min-width:0}',
  '.v10-card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;min-width:0}',
  '.v10-card-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13px;color:#342d24}',
  '.v10-card-head span{font-size:10.5px;color:#8a6a2b;flex:0 0 auto}',
  '.v10-card-line{margin-top:4px;font-size:11px;line-height:1.55;color:#665948;overflow-wrap:anywhere}',
  '.v10-card-btn{margin-top:7px;width:100%;min-height:44px;border:1px solid #d9cfbd;border-radius:9px;background:#fffdf7;color:#4e422f;font:inherit;font-size:11.5px;font-weight:600}',
  '.v10-panel{display:grid;gap:9px;color:#352f27;font-size:12px;line-height:1.6;min-width:0}',
  '.v10-sec{border:1px solid #e5dccb;border-radius:12px;background:#fffdf8;padding:10px 11px;min-width:0}',
  '.v10-sec-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:5px;min-width:0}',
  '.v10-sec-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:14px;color:#2f2820}',
  '.v10-sec-head span{font-size:11px;color:#8a6a2b;flex:0 0 auto}',
  '.v10-note{font-size:11.5px;color:#6b5d4b;line-height:1.65;overflow-wrap:anywhere}',
  '.v10-muted{color:#8a7b67;font-size:11px;line-height:1.55;overflow-wrap:anywhere}',
  '.v10-row{display:flex;justify-content:space-between;gap:9px;padding:5px 0;border-top:1px solid #f0e9dc;font-size:11.5px;min-width:0}',
  '.v10-row:first-of-type{border-top:0}',
  '.v10-row b{color:#3d352a;flex:0 0 auto;max-width:42%}',
  '.v10-row span{color:#6f6252;text-align:right;overflow-wrap:anywhere}',
  '.v10-life-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}',
  '.v10-life{border:1px solid #e5dccb;border-radius:11px;background:#fffaf1;padding:9px 10px;min-width:0}',
  '.v10-life.on{border-color:#3f6758;background:#f3f8f4}',
  '.v10-life-head{display:flex;justify-content:space-between;gap:8px;align-items:baseline;min-width:0}',
  '.v10-life-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13.5px;color:#2f2820}',
  '.v10-life-head span{font-size:10.5px;color:#8a6a2b;flex:0 0 auto}',
  '.v10-life p{margin:3px 0 0;font-size:11px;color:#6b5d4b;line-height:1.55;overflow-wrap:anywhere}',
  '.v10-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px}',
  '.v10-btn{min-height:44px;border:1px solid #d9cfbd;border-radius:10px;background:#fffaf0;color:#4e422f;padding:7px 9px;font:inherit;font-size:11.5px;line-height:1.35;text-align:center}',
  '.v10-btn.primary{background:#3f6758;color:#fffdf8;border-color:#35594c;font-weight:600}',
  '.v10-btn.on{background:#3f6758;color:#fffdf8;border-color:#35594c}',
  '.v10-btn:disabled{opacity:.5}',
  '.v10-tag{display:inline-block;margin:0 4px 3px 0;padding:2px 7px;border-radius:999px;background:#f2eadb;color:#6b5430;font-size:10.5px}',
  '.v10-situation{display:flex;flex-wrap:wrap;gap:5px 10px;margin:0 0 8px;padding:7px 9px;border:1px solid #e5d9c5;border-radius:9px;background:#fbf6ec;font-size:11px;color:#66584a;overflow-wrap:anywhere}',
  '.v10-situation b{color:#8a6a2b;font-weight:600}',
  '.v10-onboard{margin:10px 0 12px;padding:10px 11px;border:1px solid #dccba8;border-radius:10px;background:#fffaf0;min-width:0}',
  '.v10-onboard-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}',
  '.v10-onboard-head span{font-size:12px;font-weight:700;color:#3b3328}',
  '.v10-onboard-head small{font-size:10px;color:#8a6a2b}',
  '.v10-onboard select{box-sizing:border-box;width:100%;min-height:44px;border:1px solid #d9cfbd;border-radius:9px;background:#fff;padding:0 9px;color:#352d23;font:inherit;font-size:12.5px}',
  '.v10-onboard-desc{margin-top:5px;font-size:10.5px;line-height:1.5;color:#6b5d4b;overflow-wrap:anywhere}',
  '.modal-body.v10-modal-body{max-width:100%;overflow-x:hidden;padding-bottom:14px}',
  '@media(min-width:800px){.modal-sheet:has(.v10-modal-body){max-width:720px;width:720px}}',
  '@media(max-width:360px){.v10-actions{grid-template-columns:minmax(0,1fr)}}'
].join('\n');
function ensureStyles(){
  try {
    if(document.getElementById('v10StoryStyles')) return;
    const style = document.createElement('style');
    style.id = 'v10StoryStyles';
    style.textContent = STYLE;
    document.head.appendChild(style);
  } catch(_){}
}
function cardHtml(s){
  s = s || currentState();
  if(!s || !s.created) return '';
  if(!s.v10Story && !s.v55Story) return '';
  const v = ensure(s);
  if(!v) return '';
  const life = LIFE_BY_ID[v.lifeId];
  if(!life) return '';
  const saga = v.saga ? SAGA_BY_ID[v.saga.sagaId] : null;
  const stage = saga && v.saga ? getStage(saga, v.saga.stageId) : null;
  const L = ensureLegacy(s);
  const stageLine = v.saga && v.saga.status === 'active' && stage
    ? (saga.name + ' · 第 ' + (stageIndex(saga, stage.id) + 1) + '/' + saga.stages.length + ' 折「' + stage.title + '」')
    : (v.saga && v.saga.endingId && ENDING_BY_ID[v.saga.endingId] ? saga.name + ' · 已收束「' + ENDING_BY_ID[v.saga.endingId].name + '」' : (saga ? saga.name : '剧情线待启'));
  const E = esc;
  return '<div class="v10-card" id="v10StoryCard">' +
    '<div class="v10-card-head"><b>人生剧本 · ' + E(life.name) + '</b><span>' + E(life.epithet || '') + '</span></div>' +
    '<div class="v10-card-line">能力：' + E(life.ability.name) + ' · 宿敌：' + E(life.nemesis.name) + '（' + E(life.nemesis.title) + '）</div>' +
    '<div class="v10-card-line">' + E(stageLine) + '</div>' +
    '<div class="v10-card-line">真相碎片 ' + L.truths.length + '/' + TRUTHS.length + ' · 结局 ' + L.endings.length + '/' + ENDINGS.length + ' · 待回响因果 ' + L.butterflies.filter(b => b.status === 'pending' || b.status === 'triggered').length + '</div>' +
    '<button type="button" class="v10-card-btn" data-v10="openPanel">展开人生剧本 ›</button>' +
  '</div>';
}
function truthName(id){ const T = TRUTH_BY_ID[id]; return T ? T.name : id; }
function panelHtml(s){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return '';
  const E = esc;
  const L = ensureLegacy(s);
  const life = LIFE_BY_ID[v.lifeId];
  const saga = v.saga ? SAGA_BY_ID[v.saga.sagaId] : null;
  const stage = saga && v.saga ? getStage(saga, v.saga.stageId) : null;
  const idx = stage && saga ? stageIndex(saga, stage.id) : -1;
  const now = monthOf(s);
  const pendingLife = pendingLifeId && LIFE_BY_ID[pendingLifeId] ? LIFE_BY_ID[pendingLifeId] : null;
  const growthIdx = Math.min(v.growthStage, life ? life.growth.length : 0);
  const growthHtml = life ? life.growth.map((g, i) => {
    const done = i < growthIdx;
    return '<div class="v10-row"><b>' + (done ? '✓ ' : '○ ') + E(g.name) + ' · ' + g.ageYears + '岁</b><span>' + E(g.desc) + '</span></div>';
  }).join('') : '';
  const stageHtml = v.saga && saga ? (
    '<div class="v10-row"><b>' + E(saga.name) + '</b><span>' + (v.saga.status === 'active' ? '进行中' : v.saga.status === 'failed' ? '已失败' : '已收束') + (v.saga.endingId && ENDING_BY_ID[v.saga.endingId] ? ' · ' + E(ENDING_BY_ID[v.saga.endingId].name) : '') + '</span></div>' +
    (stage ? '<div class="v10-row"><b>第 ' + (idx + 1) + '/' + saga.stages.length + ' 折 · ' + E(stage.title) + '</b><span>' + E(stage.say ? '「' + stage.say + '」——' + (stage.speaker || '') : (saga.style || '剧情')) + '</span></div>' : '') +
    '<div class="v10-note" style="margin-top:5px">' + E(saga.summary || '') + '</div>'
  ) : '<div class="v10-note">当前没有正在进行的剧情线。</div>';
  const universal = universalSagas();
  const doneMap = {};
  (L.sagasDone || []).forEach(x => { if(!doneMap[x.sagaId]) doneMap[x.sagaId] = x; });
  const activeSagaId = v.saga && v.saga.status === 'active' ? v.saga.sagaId : '';
  const sagaButtons = universal.map(sg => {
    const done = doneMap[sg.id];
    const active = activeSagaId === sg.id;
    const disabled = !!activeSagaId;
    return '<div class="v10-life' + (active ? ' on' : '') + '">' +
      '<div class="v10-life-head"><b>' + E(sg.name) + '</b><span>' + E(sg.style) + ' · ' + sg.stages.length + ' 折' + (done ? ' · 已通' : '') + '</span></div>' +
      '<p>' + E(sg.summary || '') + '</p>' +
      '<div class="v10-actions"><button type="button" class="v10-btn' + (active ? ' on' : '') + '" data-v10="startSaga" data-id="' + E(sg.id) + '" ' + (disabled ? 'disabled' : '') + '>' + (active ? '当前剧情线' : done ? '重开此线' : '开启此线') + '</button></div>' +
    '</div>';
  }).join('');
  const pendingBf = (L.butterflies || []).filter(b => b.status === 'pending' || b.status === 'triggered').sort((a, b) => a.dueAt - b.dueAt);
  const resolvedBf = (L.butterflies || []).filter(b => b.status === 'resolved').slice(-5).reverse();
  const bfHtml = (pendingBf.length ? pendingBf.map(b => {
    const left = Math.max(0, Number(b.dueAt) - now);
    return '<div class="v10-row"><b>待回响 · ' + E(b.title) + '</b><span>' + E(b.sourceTitle || '旧日选择') + ' · 约 ' + E(formatSpan(left)) + '后' + (b.crossLife ? ' · 跨世' : '') + '</span></div>';
  }).join('') : '<div class="v10-muted">尚无悬而未决的蝴蝶效应。重要选择会在数年、数十年乃至转世后回响。</div>') +
  (resolvedBf.length ? '<div class="v10-sec-head" style="margin-top:8px"><b>已落定的回响</b><span>近 ' + resolvedBf.length + ' 条</span></div>' + resolvedBf.map(b => '<div class="v10-row"><b>' + E(b.title) + '</b><span>' + E(String(b.outcome || '').slice(0, 58)) + '</span></div>').join('') : '');
  const truthHtml = TRUTHS.map(t => {
    const got = L.truths.indexOf(t.id) >= 0;
    return '<div class="v10-row"><b>' + (got ? '◆ ' + E(t.name) : '◇ ？？？') + '</b><span>' + E(got ? t.text : t.hint) + '</span></div>';
  }).join('') + (L.truths.length >= TRUTHS.length ? '<div class="v10-note" style="margin-top:7px;color:#365347">终极真相已揭开：' + E(D.ultimateTruth || '') + '</div>' : '');
  const endingsHtml = (L.endings || []).length
    ? L.endings.slice().reverse().map(x => {
        const e = ENDING_BY_ID[x.endingId] || {};
        return '<div class="v10-row"><b>' + E(e.name || x.name) + ' · ' + E(e.grade || '') + '</b><span>' + E(e.text || '') + '</span></div>';
      }).join('')
    : '<div class="v10-muted">尚未抵达任何重大人生结局。完成一条剧情线或走完此生，都会在万古中留下一页。</div>';
  const livesHtml = LIVES.map(l => {
    const on = pendingLifeId === l.id;
    const played = (L.livesPlayed || []).some(x => x.lifeId === l.id);
    return '<div class="v10-life' + (on ? ' on' : '') + '">' +
      '<div class="v10-life-head"><b>' + E(l.name) + '</b><span>' + E(l.difficulty) + ' · ' + E(l.style) + (played ? ' · 已历' : '') + '</span></div>' +
      '<p>' + E(l.epithet) + ' · 能力「' + E(l.ability.name) + '」 · 宿敌 ' + E(l.nemesis.name) + '（' + E(l.nemesis.title) + '）</p>' +
      '<p>' + E(l.ability.desc) + '</p>' +
      '<div class="v10-actions"><button type="button" class="v10-btn' + (on ? ' on' : '') + '" data-v10="pickLife" data-id="' + E(l.id) + '">' + (on ? '已择为下一世' : '择为下一世剧本') + '</button></div>' +
    '</div>';
  }).join('');
  return '<div class="v10-panel">' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>此世 · ' + E(life.name) + '</b><span>' + E(life.epithet) + '</span></div>' +
      '<div class="v10-note">' + E(life.opening) + '</div>' +
      '<div class="v10-row"><b>特殊能力 · ' + E(life.ability.name) + '</b><span>' + E(life.ability.desc) + '</span></div>' +
      '<div class="v10-row"><b>宿敌 · ' + E(life.nemesis.name) + '（' + E(life.nemesis.title) + '）</b><span>' + E(life.nemesis.desc) + '</span></div>' +
      '<div class="v10-row"><b>宿敌之言</b><span>' + E((life.nemesis.lines || []).map(x => '「' + x + '」').join(' ')) + '</span></div>' +
      '<div class="v10-row"><b>真相线索</b><span>' + E(life.truthHint || '') + '</span></div>' +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>当前剧情线</b><span>' + (v.saga ? (v.saga.status === 'active' ? '第 ' + (idx + 1) + '/' + saga.stages.length + ' 折' : '已收束') : '无') + '</span></div>' +
      stageHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>成长路线</b><span>' + growthIdx + '/' + (life ? life.growth.length : 0) + '</span></div>' +
      growthHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>蝴蝶效应</b><span>待回响 ' + pendingBf.length + ' 条</span></div>' +
      bfHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>诸天真相</b><span>' + L.truths.length + '/' + TRUTHS.length + ' 枚</span></div>' +
      truthHtml +
      (L.truths.length >= TRUTHS.length ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="breakDao">以七枚真相 · 撕页破局</button><button type="button" class="v10-btn" data-v10="closePanel">暂不落笔</button></div>' : '') +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>重大人生结局</b><span>已收录 ' + L.endings.length + '/' + ENDINGS.length + '</span></div>' +
      endingsHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>经典剧情线</b><span>' + universal.length + ' 条可开启</span></div>' +
      '<div class="v10-muted" style="margin-bottom:6px">每条剧情线含分支、隐藏条件、失败路线与多结局；当前剧情线收束后可开启下一条。</div>' +
      '<div class="v10-life-grid">' + sagaButtons + '</div>' +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>人生剧本 · ' + LIVES.length + ' 种</b><span>' + (pendingLife ? '下一世：' + E(pendingLife.name) : '下一世：随机人生') + '</span></div>' +
      '<div class="v10-muted" style="margin-bottom:6px">保留 0 岁开局；不择定则由世界种子与轮回数随机决定。择定后可开启下一世，真相碎片、结局与跨世因果会随轮回延续。</div>' +
      '<div class="v10-actions" style="margin-bottom:7px">' +
        '<button type="button" class="v10-btn" data-v10="randomLife">下一世 · 随机人生</button>' +
        '<button type="button" class="v10-btn primary" data-v10="startNextLife"' + (pendingLife ? '' : ' disabled') + '>' + (pendingLife ? '携「' + E(pendingLife.name) + '」转世' : '请先择定剧本') + '</button>' +
      '</div>' +
      '<div class="v10-life-grid">' + livesHtml + '</div>' +
    '</div>' +
  '</div>';
}
function refreshPanel(){
  const s = currentState();
  if(!s) return;
  try {
    const body = document.querySelector('#modalRoot .v10-modal-body');
    if(body){
      const scroll = body.scrollTop;
      body.innerHTML = panelHtml(s);
      body.scrollTop = scroll;
    }
  } catch(_){}
}
function openPanel(){
  const s = currentState();
  if(!s || !s.created) return false;
  ensure(s);
  ensureStyles();
  const html = '<div class="modal-head"><h2>人生剧本 · 万古诸天</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v10-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-v10="closePanel">收起剧本</button></div>';
  try {
    if(typeof openModal === 'function'){ openModal(html, false); return true; }
  } catch(_){}
  try {
    const root = document.getElementById('modalRoot');
    if(root){ root.innerHTML = '<div class="modal-backdrop"><section class="modal-sheet">' + html + '</section></div>'; return true; }
  } catch(_){}
  return false;
}

/* ==================== 下一世剧本选择与转世 ==================== */
function setPendingLife(id){
  if(!id || !LIFE_BY_ID[id]) pendingLifeId = null;
  else pendingLifeId = id;
  return pendingLifeId;
}
function getPendingLife(){ return pendingLifeId ? LIFE_BY_ID[pendingLifeId] || null : null; }
function clearPendingLife(){ pendingLifeId = null; return null; }
function reincarnateWithLife(lifeId){
  const s = currentState();
  if(!s || !s.created) return { ok:false, msg:'尚未入世' };
  if(lifeId) setPendingLife(lifeId);
  if(!pendingLifeId) return { ok:false, msg:'请先择定下一世剧本' };
  const S = window.V34Systems;
  if(!S || typeof S.reincarnateV4 !== 'function') return { ok:false, msg:'转世法门尚未开启' };
  try { closeModal(); } catch(_){}
  const chosen = LIFE_BY_ID[pendingLifeId] || null;
  const r = S.reincarnateV4({ name:s.name, startAge:0 });
  return { ok:true, result:r, life:chosen };
}

/* ==================== 游戏接入 ==================== */
function registerEvents(){
  if(!window.V55Story || !V55Story.EVENTS) return false;
  if(!V55Story.EVENTS.v10_story_event){
    V55Story.EVENTS.v10_story_event = {
      id:'v10_story_event', title:'命途剧情', tag:'V10 · 人生剧本', pool:false, repeatable:true, ageMin:0, ageMax:999999,
      text(){ return '旧事正在发生。'; },
      choices:[{ label:'继续', months:1, run(s, meta){ return resolveChoice(s, meta, 0); } }]
    };
  }
  return true;
}
function hookSceneBuilder(){
  if(window.V6Narrative && typeof V6Narrative.buildScene === 'function' && !V6Narrative.__v10Hook){
    const prev = V6Narrative.buildScene;
    const wrapped = function(s, meta, ev){
      if(meta && meta.eventId === 'v10_story_event'){
        try { const sc = buildScene(s, meta, ev); if(sc) return sc; } catch(_){}
      }
      return prev ? prev.call(V6Narrative, s, meta, ev) : null;
    };
    V6Narrative.buildScene = wrapped;
    V6Narrative.__v10Hook = true;
  }
}
function hookResetLife(){
  if(!window.V55Story) return;
  if(typeof V55Story.resetLife === 'function' && !V55Story.__v10ResetHook){
    const prevReset = V55Story.resetLife;
    V55Story.resetLife = function(s, opts){
      const target = s || currentState();
      if(target){ delete target.v10Story; delete target.v10LifeId; target.__v10NewLife = true; }
      const out = prevReset.apply(this, arguments);
      if(target && target.created){ try { ensure(target); } catch(_){} }
      return out;
    };
    V55Story.__v10ResetHook = true;
  }
  if(typeof V55Story.startLife === 'function' && !V55Story.__v10StartHook){
    const prevStart = V55Story.startLife;
    V55Story.startLife = function(s, opts){
      const target = s || currentState();
      if(target){ delete target.v10Story; delete target.v10LifeId; target.__v10NewLife = true; }
      const out = prevStart.apply(this, arguments);
      if(target && target.created){ try { ensure(target); } catch(_){} }
      return out;
    };
    V55Story.__v10StartHook = true;
  }
}
function hookReincarnation(){
  const S = window.V34Systems;
  if(!S || S.__v10ReincHook) return;
  const prev = S.reincarnateV4;
  if(typeof prev !== 'function') return;
  S.reincarnateV4 = function(opts){
    const cur = currentState();
    try { if(cur && cur.created && cur.mortalDead && !(cur.v10Story && cur.v10Story.globalEndingRecorded)) checkGlobalEndings(cur); } catch(_){}
    carryLegacy = cur && cur.v10Legacy ? clone(cur.v10Legacy) : null;
    let out;
    try { out = prev.apply(this, arguments); }
    finally {
      if(state){
        if(carryLegacy && !state.v10Legacy){ state.v10Legacy = clone(carryLegacy); }
        carryLegacy = null;
        try { ensure(state); } catch(_){}
      } else carryLegacy = null;
    }
    return out;
  };
  S.__v10ReincHook = true;
}
function hookDeath(){
  try {
    const D2 = window.V34Destiny;
    if(D2 && typeof D2.checkV4Lifespan === 'function' && !D2.__v10DeathHook){
      const prev = D2.checkV4Lifespan;
      D2.checkV4Lifespan = function(){
        const out = prev.apply(this, arguments);
        try { const s = currentState(); if(s && s.created && s.mortalDead && !(s.v10Story && s.v10Story.globalEndingRecorded)) checkGlobalEndings(s); } catch(_){}
        return out;
      };
      D2.__v10DeathHook = true;
    }
  } catch(_){}
  try {
    const V3 = window.V3;
    if(V3 && typeof V3.openV4DeathModal === 'function' && !V3.__v10DeathModalHook){
      const prevModal = V3.openV4DeathModal;
      V3.openV4DeathModal = function(){
        try { const s = currentState(); if(s && s.created && s.mortalDead && !(s.v10Story && s.v10Story.globalEndingRecorded)) checkGlobalEndings(s); } catch(_){}
        return prevModal.apply(this, arguments);
      };
      V3.__v10DeathModalHook = true;
    }
  } catch(_){}
}
function registerClock(){
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try {
      V55Clock.registerStage('story', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tick(s, s.worldMonths);
      }, 'v10-story-tick');
    } catch(_){}
  }
}
function handleClick(ev){
  const t = ev.target;
  if(!t || !t.closest) return;
  const el = t.closest('[data-v10]');
  if(!el || el.disabled) return;
  const act = el.dataset.v10;
  if(act === 'openPanel'){
    ev.preventDefault(); ev.stopPropagation();
    openPanel();
    return;
  }
  if(act === 'closePanel'){
    ev.preventDefault(); ev.stopPropagation();
    try { if(typeof closeModal === 'function') closeModal(); } catch(_){}
    try { if(typeof renderGame === 'function') renderGame(); } catch(_){}
    return;
  }
  ev.preventDefault(); ev.stopPropagation();
  const s = currentState();
  if(!s || !s.created) return;
  if(act === 'pickLife'){
    const id = el.dataset.id || '';
    if(LIFE_BY_ID[id]){
      setPendingLife(id);
      toastSafe('下一世剧本已择定：' + LIFE_BY_ID[id].name);
      refreshPanel();
    }
    return;
  }
  if(act === 'randomLife'){
    clearPendingLife();
    toastSafe('下一世剧本：随机人生');
    refreshPanel();
    return;
  }
  if(act === 'startNextLife'){
    const r = reincarnateWithLife(pendingLifeId);
    if(!r.ok) toastSafe(r.msg || '暂时无法转世');
    return;
  }
  if(act === 'startSaga'){
    const r = startSaga(s, el.dataset.id || '');
    if(!r.ok) toastSafe(r.msg || '暂时无法开启');
    refreshPanel();
    return;
  }
  if(act === 'breakDao'){
    const r = breakDao(s);
    if(r.ok) toastSafe('七枚真相归一 · 撕页破局');
    else toastSafe(r.msg || '真相尚未集齐');
    refreshPanel();
    return;
  }
}
function hookClicks(){
  if(window.__v10ClickHook) return;
  document.addEventListener('click', handleClick, true);
  window.__v10ClickHook = true;
}
function onboardDesc(life){
  if(!life) return '不择定则由世界种子、轮回数与命途随机决定；每一世都可能抽到不同人生。';
  return life.epithet + ' · 能力「' + life.ability.name + '」 · 宿敌 ' + life.nemesis.name + '（' + life.nemesis.title + '）';
}
function mountOnboardPicker(){
  try {
    if(!document.getElementById('startGame')) return;
    if(document.getElementById('v10OnboardLife')) return;
    const body = document.querySelector('#modalRoot .modal-body');
    if(!body) return;
    const cur = pendingLifeId && LIFE_BY_ID[pendingLifeId] ? pendingLifeId : '';
    const options = '<option value="">随机人生（天意择定）</option>' + LIVES.map(l => '<option value="' + esc(l.id) + '"' + (cur === l.id ? ' selected' : '') + '>' + esc(l.name) + ' · ' + esc(l.epithet) + '</option>').join('');
    const box = document.createElement('div');
    box.id = 'v10OnboardLife';
    box.className = 'v10-onboard';
    box.innerHTML = '<div class="v10-onboard-head"><span>V10 人生剧本</span><small>保留 0 岁开局 · 默认随机人生</small></div>' +
      '<select id="v10OnboardSelect" aria-label="选择人生剧本">' + options + '</select>' +
      '<div class="v10-onboard-desc" id="v10OnboardDesc">' + esc(onboardDesc(cur ? LIFE_BY_ID[cur] : null)) + '</div>';
    const anchor = body.querySelector('.v5-ob-actions') || body.querySelector('.modal-foot');
    if(anchor && anchor.parentNode === body) body.insertBefore(box, anchor);
    else body.appendChild(box);
    const sel = box.querySelector('#v10OnboardSelect');
    const desc = box.querySelector('#v10OnboardDesc');
    if(sel){
      sel.addEventListener('change', function(){
        setPendingLife(sel.value || null);
        if(desc) desc.textContent = onboardDesc(sel.value ? LIFE_BY_ID[sel.value] : null);
      });
    }
  } catch(_){}
}
function startOnboardWatcher(){
  if(onboardTimer) return;
  onboardTimer = setInterval(function(){
    try {
      if(document.getElementById('startGame')) mountOnboardPicker();
    } catch(_){}
  }, 450);
}

/* ==================== 既有 v7 剧情联动 ==================== */
function onPlotResolved(s, tplId, choiceIdx, gains, costs){
  s = s || currentState();
  if(!s) return null;
  const map = D.plotButterflies || {};
  const spec = map[tplId + ':' + choiceIdx];
  if(!spec) return null;
  const v = ensure(s);
  if(!v) return null;
  const entry = addButterfly(s, { id:spec.id, delayMonths:spec.delayMonths }, { source:'v7:' + tplId + ':' + choiceIdx, title:'旧事 · ' + tplId });
  if(entry && gains && Array.isArray(gains)){
    const def = BUTTERFLY_BY_ID[entry.defId];
    gains.push('蝴蝶效应：' + def.title + '（' + formatSpan(entry.dueAt - entry.createdAt) + '后回响）');
  }
  return entry;
}

/* ==================== 启动 ==================== */
function boot(){
  if(booted) return;
  ensureStyles();
  const ok = registerEvents();
  if(!ok && bootTries++ < 50){ setTimeout(boot, 100); return; }
  booted = true;
  hookSceneBuilder();
  hookResetLife();
  hookReincarnation();
  hookDeath();
  registerClock();
  hookClicks();
  startOnboardWatcher();
  try { const s = currentState(); if(s && s.created) ensure(s); } catch(_){}
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.V10Story = {
  version:VERSION, VERSION,
  data:D,
  LIVES, SAGAS, EVENTS, ENDINGS, TRUTHS, BUTTERFLIES, STYLES:STYLE_LIST.slice(),
  LIFE_BY_ID, SAGA_BY_ID, EVENT_BY_ID, ENDING_BY_ID, TRUTH_BY_ID, BUTTERFLY_BY_ID,
  lifeCount:LIVES.length, sagaCount:SAGAS.length, stageCount:STAGE_COUNT, standaloneCount:EVENTS.length,
  eventCount:STAGE_COUNT + EVENTS.length, endingCount:ENDINGS.length, truthCount:TRUTHS.length, butterflyCount:BUTTERFLIES.length,
  ensure, tick, visible, panelHtml, openPanel, cardHtml,
  buildScene, resolveChoice, resolveStage, resolveEvent, resolveButterfly,
  startSaga, checkReq, addTruth, addButterfly, recordEnding, checkEndings:checkGlobalEndings,
  breakDao, canBreakDao, truthUnlocked,
  currentLife, currentSaga, currentStage,
  selectLife:setPendingLife, setPendingLife, getPendingLife, clearPendingLife, reincarnateWithLife,
  onPlotResolved, lifeExclusiveEvents,
  boot
};
})();
