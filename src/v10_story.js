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
function toastSafe(text){ try { if(typeof toast === 'function' && text) toast(String(text).slice(0, 76)); } catch(_){ /* 忽略 */ } }
function pushBook(s, entry){
  try {
    const D2 = window.V34Destiny || (window.V3 && window.V3.destiny);
    if(D2 && typeof D2.pushBookEntry === 'function') D2.pushBookEntry(s, entry);
  } catch(_){ /* 忽略 */ }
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
    } catch(_){ /* 忽略 */ }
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
function initFreeFields(s, v){
  if(!v.origin || typeof v.origin !== 'object') v.origin = buildOriginSnapshot(s);
  ensureTraits(s, v);
  if(!Array.isArray(v.threads)) v.threads = [];
  if(!Array.isArray(v.promises)) v.promises = [];
  if(!v.refusals || typeof v.refusals !== 'object' || Array.isArray(v.refusals)) v.refusals = {};
  if(!v.snoozed || typeof v.snoozed !== 'object' || Array.isArray(v.snoozed)) v.snoozed = {};
  if(!v.offerHistory || typeof v.offerHistory !== 'object' || Array.isArray(v.offerHistory)) v.offerHistory = {};
  if(!v.contentSeen || typeof v.contentSeen !== 'object' || Array.isArray(v.contentSeen)) v.contentSeen = {};
  if(!v.processedFacts || typeof v.processedFacts !== 'object' || Array.isArray(v.processedFacts)) v.processedFacts = {};
  if(!Array.isArray(v.factLog)) v.factLog = [];
  if(!v.settlements || typeof v.settlements !== 'object' || Array.isArray(v.settlements)) v.settlements = {};
  if(!Array.isArray(v.footprints)) v.footprints = [];
  if(!Array.isArray(v.biographies)) v.biographies = [];
  if(!v.worldSeen || typeof v.worldSeen !== 'object' || Array.isArray(v.worldSeen)) v.worldSeen = {};
  if(!v.doing || typeof v.doing !== 'object') v.doing = null;
  if(!v.residence || typeof v.residence !== 'object') v.residence = null;
  if(!v.work || typeof v.work !== 'object') v.work = null;
  if(!v.topic || typeof v.topic !== 'object') v.topic = null;
  if(!v.learned || typeof v.learned !== 'object' || Array.isArray(v.learned)) v.learned = {};
  if(!v.deadActors || typeof v.deadActors !== 'object' || Array.isArray(v.deadActors)) v.deadActors = {};
  if(!v.leftActors || typeof v.leftActors !== 'object' || Array.isArray(v.leftActors)) v.leftActors = {};
  if(!v.defectedActors || typeof v.defectedActors !== 'object' || Array.isArray(v.defectedActors)) v.defectedActors = {};
  if(!v.saga || typeof v.saga !== 'object') v.saga = blankSaga();
  if(v.footprints.length > 160) v.footprints = v.footprints.slice(-160);
  if(v.biographies.length > 6) v.biographies = v.biographies.slice(-6);
  if(v.factLog.length > 160) v.factLog = v.factLog.slice(-160);
  return v;
}
function keyOfOfferedRow(row){
  const meta = row.meta || {};
  if(meta.causalKey) return row.eventId + ':' + meta.causalKey;
  if(meta.v10Kind === 'saga') return 'v10saga:' + (meta.sagaId || '') + ':' + (meta.stageId || '');
  if(meta.v10Kind === 'event') return 'v10event:' + (meta.eventId || '') + ':' + (meta.v10EventId || '');
  return row.eventId + ':' + (row.id || '');
}
function migrateV55QueueToOffers(s, keepSagaRows){
  try {
    const st = s.v55Story;
    if(!st) return;
    if(!Array.isArray(st.offered)) st.offered = [];
    const now = monthOf(s);
    const addOffered = row => {
      if(!row || !row.eventId) return;
      const meta = row.meta || {};
      if(meta.v10Kind === 'saga' && !keepSagaRows) return;
      if(row.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly') return;
      if(row.eventId === 'v55_birth') return;
      if(!keepSagaRows && (String(row.eventId).indexOf('v6_early_') === 0 || row.eventId === 'v7_plot_event' || row.eventId === 'v8_bond_echo' || row.eventId === 'v55_causal_echo' || row.eventId === 'v55_old_acquaintance')) return;
      const key = keyOfOfferedRow(row);
      if(!key) return;
      if(st.offered.some(o => o && o.key === key)) return;
      st.offered.push({ id:row.id || key, key:key, eventId:row.eventId, atMonth:row.atMonth || now, meta:clone(meta), createdAt:row.createdAt || now, offeredAt:now });
      if(st.offered.length > 24) st.offered = st.offered.slice(-24);
    };
    if(Array.isArray(st.scheduled)){
      const keep = [];
      st.scheduled.forEach(row => {
        if(!row) return;
        if(row.fired){ keep.push(row); return; }
        const meta = row.meta || {};
        if(row.eventId === 'v55_birth'){ keep.push(row); return; }
        if(row.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly'){ keep.push(row); return; }
        if(row.eventId === 'v10_story_event' && meta.v10Kind === 'saga' && keepSagaRows){ keep.push(row); return; }
        addOffered(row);
      });
      st.scheduled = keep;
    }
    if(Array.isArray(st.pending)){
      st.pending = st.pending.filter(id => {
        const row = (st.scheduled || []).find(x => x && x.id === id);
        if(!row){
          const offered = st.offered.find(o => o && o.id === id);
          return !!offered;
        }
        const meta = row.meta || {};
        if(row.eventId === 'v55_birth') return true;
        if(row.eventId === 'v10_story_event' && meta.v10Kind === 'butterfly') return true;
        if(row.eventId === 'v10_story_event' && meta.v10Kind === 'saga' && keepSagaRows) return true;
        addOffered(row);
        return false;
      });
    }
  } catch(_){ /* 忽略 */ }
}
function createStory(s, L){
  const now = monthOf(s);
  let life = null;
  let selected = '';
  if(pendingLifeId && LIFE_BY_ID[pendingLifeId]){ selected = pendingLifeId; pendingLifeId = null; }
  if(selected) life = LIFE_BY_ID[selected];
  const freshLife = !!s.__v10NewLife;
  if(freshLife) delete s.__v10NewLife;
  const oldSave = !freshLife && !!(s.created && (ageMonthsOf(s) >= 60 || monthOf(s) > 24));
  const base = {
    version:2, mode:'free', bound:false, lifeId:'', seed:String(s.worldSeed || 'seed'), startedAt:now, oldSave, migrated:false,
    flags:{}, abilityApplied:false, growthStage:0, growthDone:[], saga:blankSaga(), current:null,
    nextEventAt: now + 6, nextSagaAt: now + 18, lastPassiveYear: now, lastTickMonth: 0,
    stats:{ stages:0, choices:0, butterflies:0, events:0, sagas:0, acts:0 },
    history:[], recentEventIds:[], seenEventIds:[], truthsFound:[],
    ended:false, endingId:null, lastEnding:'', globalEndingRecorded:false
  };
  if(!life){
    s.v10Story = base;
    initFreeFields(s, base);
    syncTraitsFromCausal(s, base, now);
    const origin = base.origin || {};
    L.livesPlayed.push({ lifeId:'', name:'自由人生', at:now, generation:(Number(s.reincarnations) || 0) + 1, mode:'free' });
    if(L.livesPlayed.length > 60) L.livesPlayed = L.livesPlayed.slice(-60);
    pushBook(s, { type:'life', title:'身世与牵挂 · 初到人间', choice:(origin.placeName || locNameOf(s)) + ' · ' + (origin.familyName || '凡尘人家'), text:'你生于此间，没有预设的剧本。' + (origin.circumstanceText || '') + '往后要做什么、去哪里、与谁来往，都由你一步步走出来。', summary:'自由人生 · 未绑定主线' });
    if(oldSave){
      base.migrated = true;
      base.migration = { from:'oldSave', at:now, mode:'free', note:'旧档未绑定传奇，转入自由人生；未替你选择任何旧传奇。' };
      migrateV55QueueToOffers(s, false);
      recordFootprint(s, { kind:'migration', title:'旧档迁移 · 自由身', text:'旧档没有进行中的传奇，你以自由身继续此世；旧回响、真相、能力与已获结局都保留。', cause:'旧档迁移' });
    } else {
      recordFootprint(s, { kind:'birth', title:'生于' + (origin.placeName || locNameOf(s)), text:(origin.familyName || '凡尘人家') + '出身。' + (origin.circumstanceText || ''), cause:'出生' });
    }
    return base;
  }
  const saga = SAGA_BY_ID[life.sagaId] || null;
  const startStage = saga ? firstStageId(saga) : null;
  base.mode = 'legacy';
  base.bound = true;
  base.lifeId = life.id;
  base.saga = saga ? { sagaId:saga.id, stageId:startStage, status:'active', startedAt:now, visits:{}, failed:false, endingId:null } : blankSaga();
  s.v10Story = base;
  initFreeFields(s, base);
  syncTraitsFromCausal(s, base, now);
  L.livesPlayed.push({ lifeId:life.id, name:life.name, at:now, generation:(Number(s.reincarnations) || 0) + 1, mode:'legacy' });
  if(L.livesPlayed.length > 60) L.livesPlayed = L.livesPlayed.slice(-60);
  applyLifeStart(s, life, base);
  recordFootprint(s, { kind:'legacy', title:'主动开启旧人生 · ' + life.name, text:'你明确选择了旧日人生剧本「' + life.name + '」。', cause:'玩家明确选择' });
  if(oldSave && saga){
    migrateV55QueueToOffers(s, true);
    if(startStage){
      const key = 'v10:saga:resume:' + saga.id + ':' + startStage + ':' + now;
      scheduleV10(s, base, { v10Kind:'saga', sagaId:saga.id, stageId:startStage, forced:true }, now, key);
      try { if(window.V55Story && V55Story.tick) V55Story.tick(s, now); } catch(_){ /* 忽略 */ }
    }
    base.migrated = true;
    base.migration = { from:'oldSave', at:now, mode:'legacy', note:'旧档明确携带旧人生进入；从该线当前可续之处继续，不跳幕。' };
  }
  return base;
}
function normalizeStory(s, v, L){
  if(!v || typeof v !== 'object' || Array.isArray(v)) return createStory(s, L);
  const now = monthOf(s);
  if(v.version !== 2){
    const old = v;
    const wasLegacy = !!(old.lifeId && LIFE_BY_ID[old.lifeId] && old.saga && old.saga.sagaId && ['active','paused'].indexOf(old.saga.status) >= 0);
    old.version = 2;
    old.mode = wasLegacy ? 'legacy' : 'free';
    old.bound = wasLegacy;
    if(!old.lifeId || !LIFE_BY_ID[old.lifeId]) old.lifeId = '';
    if(wasLegacy){
      old.saga.status = 'paused';
      old.saga.pausedAt = now;
      old.saga.pausedReason = '旧档迁移暂存';
      old.legacyPaused = true;
      old.current = null;
      old.migration = { from:'v10_v1', at:now, mode:'legacy', paused:true, sagaId:old.saga.sagaId, stageId:old.saga.stageId, note:'旧档进行中的传奇已暂存；旧回响、真相、能力与已获结局保留。可继续、保持暂存或退出，迁移不替你选择。' };
      clearV10ActiveScene(s);
    } else {
      if(!old.saga || typeof old.saga !== 'object' || !old.saga.sagaId) old.saga = blankSaga();
      old.migration = { from:'v10_v1', at:now, mode:'free', note:'旧档没有进行中的传奇，已转入自由人生；未替你开启任何主线。' };
      clearV10ActiveScene(s);
    }
    if(!old.stats) old.stats = { stages:0, choices:0, butterflies:0, events:0, sagas:0 };
    if(!Array.isArray(old.history)) old.history = [];
    if(!Array.isArray(old.recentEventIds)) old.recentEventIds = [];
    if(!Array.isArray(old.seenEventIds)) old.seenEventIds = [];
    if(!Array.isArray(old.truthsFound)) old.truthsFound = [];
    if(!old.flags || typeof old.flags !== 'object') old.flags = {};
    if(!Array.isArray(old.growthDone)) old.growthDone = [];
    if(typeof old.growthStage !== 'number') old.growthStage = old.growthDone.length;
    if(typeof old.lastPassiveYear !== 'number') old.lastPassiveYear = now;
    if(typeof old.nextEventAt !== 'number') old.nextEventAt = now + 6;
    if(typeof old.nextSagaAt !== 'number') old.nextSagaAt = now + 18;
    if(typeof old.seed !== 'string') old.seed = String(s.worldSeed || 'seed');
    old.migrated = true;
    s.v10Story = old;
    migrateV55QueueToOffers(s, false);
    recordFootprint(s, { kind:'migration', title:'旧档迁移 · ' + (wasLegacy ? '旧传奇暂存' : '自由身'), text:(wasLegacy ? '旧日传奇停在「' + old.saga.stageId + '」，已暂存，等你决定继续、保持暂存或退出。' : '旧档转入自由人生，旧日所得都保留。'), cause:'旧档迁移' });
    v = old;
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
  if(typeof v.nextEventAt !== 'number') v.nextEventAt = now + 6;
  if(typeof v.nextSagaAt !== 'number') v.nextSagaAt = now + 18;
  if(typeof v.lastPassiveYear !== 'number') v.lastPassiveYear = now;
  if(typeof v.lastTickMonth !== 'number') v.lastTickMonth = 0;
  if(v.history.length > 120) v.history = v.history.slice(-120);
  if(v.recentEventIds.length > 20) v.recentEventIds = v.recentEventIds.slice(-20);
  if(v.seenEventIds.length > 200) v.seenEventIds = v.seenEventIds.slice(-200);
  if(!v.saga || typeof v.saga !== 'object') v.saga = blankSaga();
  if(!v.mode) v.mode = v.lifeId ? 'legacy' : 'free';
  if(v.saga.status === 'active'){
    const saga = SAGA_BY_ID[v.saga.sagaId];
    if(!saga || !getStage(saga, v.saga.stageId)){
      v.saga.status = 'failed';
      v.saga.failed = true;
    }
  }
  if(!v.current || typeof v.current !== 'object') v.current = null;
  initFreeFields(s, v);
  syncTraitsFromCausal(s, v, now);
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
    if(s.__open03Mode === 'legacy' && s.__open03LegacyDirect && !(pendingLifeId && LIFE_BY_ID[pendingLifeId])) return null;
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
  if(v.saga && v.saga.status === 'paused') return { ok:false, msg:'旧传奇已暂存，请先选择继续或退出' };
  const saga = SAGA_BY_ID[sagaId];
  if(!saga) return { ok:false, msg:'没有这条剧情线' };
  if(v.current && currentAlive(s, v)) return { ok:false, msg:'眼前之事尚未了结' };
  const now = monthOf(s);
  const beforeMode = v.mode;
  v.mode = 'legacy';
  v.bound = true;
  if(saga.lifeId && LIFE_BY_ID[saga.lifeId]) v.lifeId = saga.lifeId;
  const ok = startSagaInternal(s, v, sagaId, now, 1);
  if(!ok){
    v.mode = beforeMode;
    v.bound = beforeMode === 'legacy';
    return { ok:false, msg:'剧情线暂时无法开启' };
  }
  try { if(window.V55Story && V55Story.tick) V55Story.tick(s, now); } catch(_){ /* 忽略 */ }
  recordFootprint(s, { kind:'legacy', title:'主动开启旧传奇 · ' + saga.name, text:'你主动翻开了旧日传奇「' + saga.name + '」。', cause:'玩家明确开启旧传奇' });
  return { ok:true, saga:saga.name };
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
  if(!s.mortalDead) return null;
  const now = monthOf(s);
  closeThreadsAtDeath(s, v, now);
  const bio = buildBiography(s, v);
  v.biography = bio;
  if(!Array.isArray(v.biographies)) v.biographies = [];
  v.biographies.push({ at:bio.at, ageYears:bio.ageYears, title:bio.title, summary:bio.summary, text:bio.text });
  if(v.biographies.length > 6) v.biographies = v.biographies.slice(-6);
  if(!Array.isArray(L.livesArchive)) L.livesArchive = [];
  L.livesArchive.push({
    at:bio.at, generation:(Number(s.reincarnations) || 0) + 1, name:s.name || '',
    ageMonths:bio.ageMonths, ageYears:bio.ageYears, mode:v.mode, lifeId:v.lifeId || '',
    title:bio.title, text:bio.text, summary:bio.summary,
    traits:(v.traits || []).filter(t => t && t.active !== false).map(t => t.label).slice(0, 8), ended:true
  });
  if(L.livesArchive.length > 40) L.livesArchive = L.livesArchive.slice(-40);
  pushBook(s, { type:'biography', title:'当世生平 · ' + bio.title, choice:'此生足迹', text:bio.text, summary:bio.summary });
  const ageY = ageMonthsOf(s) / 12;
  let endingId = 'end_hong_chen_wen_xin';
  if((L.truths || []).length >= TRUTHS.length) endingId = 'end_po_ju_zhe';
  else if(v.flags && v.flags.defeatedHeaven) endingId = 'end_ni_fa_tian_dao';
  else if((s.standing && Number(s.standing.demonic) > 55) || (Number(s.heartDemon) || 0) >= 85) endingId = 'end_mo_zhu_jiang_shi';
  else if(ageY >= 55) endingId = 'end_fan_ren_zhong_lao';
  const res = recordEnding(s, endingId, { source:'lifeEnd' });
  v.globalEndingRecorded = true;
  return res;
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
function freeTick(s, v, now){
  advanceThreads(s, v, now);
  if(v.doing && Number(v.doing.endsAt) > 0 && now >= Number(v.doing.endsAt)){
    v.doing = null;
  }
  const ageM = ageMonthsOf(s);
  if(ageM >= 192){
    unlockTabSafe(s, 'bag', '年岁渐长，自己收拾行囊');
    unlockTabSafe(s, 'renjian', '年岁渐长，开始操心人间烟火');
  }
  if(ageM >= 240) unlockTabSafe(s, 'cult', '年岁渐长，自己摸索吐纳');
}
function tick(s, month){
  s = s || currentState();
  if(!s || !s.created) return;
  if(!s.v55Story && !s.v10Story) return;
  const v = ensure(s);
  if(!v) return;
  const now = Math.max(1, Math.round(Number(month) || monthOf(s)));
  if(v.lastTickMonth === now) return;
  v.lastTickMonth = now;
  if(s.mortalDead){
    if(!v.globalEndingRecorded) checkGlobalEndings(s);
    return;
  }
  if(v.current && !currentAlive(s, v)) v.current = null;
  if(v.mode === 'legacy'){
    if(now - (Number(v.lastPassiveYear) || now) >= 12){
      applyYearlyPassive(s, v);
      v.lastPassiveYear = now;
    }
    checkGrowth(s, v, now);
  } else {
    freeTick(s, v, now);
  }
  if(v.current) return;
  if(checkDueButterflies(s, v, now)) return;
  if(v.mode === 'legacy'){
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
        if(!stageId || !stage){ finishSaga(s, saga, {}); }
        else {
          v.saga.stageId = stageId;
          scheduleStage(s, v, saga, stageId, 1);
        }
        return;
      }
    }
  }
}

/* ==================== 自由人生与开放剧情引擎（03） ==================== */
const OPEN03_VERSION = '10.0.0';
const OPEN03_TOPICS = [
  { id:'topic_trade', label:'行商四方', desc:'做点买卖，走几条路，看看各地的价钱。' },
  { id:'topic_cult', label:'山野问道', desc:'寻一处清静地吐纳、采药、看灵气起落。' },
  { id:'topic_people', label:'人间烟火', desc:'与邻里故人来往，应下或推掉一些托付。' },
  { id:'topic_jianghu', label:'江湖恩怨', desc:'介入一方势力，或替人办一件不好办的差事。' },
  { id:'topic_clue', label:'寻踪访古', desc:'循着旧闻与残迹，去看一眼旧物背后的故事。' }
];
const OPEN03_TOPIC_BY_ID = {};
OPEN03_TOPICS.forEach(t => { OPEN03_TOPIC_BY_ID[t.id] = t; });
const OPEN03_FAMILY_FEATURE = {
  lantern:'customCraft', herb:'garden', smith:'customCraft', scribe:'market', wander:'market',
  ferry:'travel', fisher:'travel', herder:'farm', miner:'farm', storyteller:'people'
};
const OPEN03_FEATURE_NAMES = {
  customCraft:'巧手', garden:'灵田', alchemy:'丹房', market:'行商', people:'人情',
  travel:'远行', explore:'寻幽', farm:'耕植', ming:'命理', sect:'宗门', rep:'名望'
};
const OPEN03_EVENT_GROUPS = {
  v55_caravan_road:'caravan', v55_rain_guest:'guest', v55_market_day:'market', v55_ferry_cross:'ferry',
  v55_harvest_fair:'market', v55_old_acquaintance:'guest', v55_causal_echo:'echo', v55_sect_notice:'faction',
  v55_bandit_road:'caravan', v55_herb_mountain:'herb', v55_river_flood:'neighbor', v55_snow_beggar:'neighbor'
};

function currentLocObj(s){
  try { if(window.V3 && typeof V3.getLoc === 'function'){ const l = V3.getLoc(s && s.currentLoc); if(l) return l; } } catch(_){ /* 回退 */ }
  return { id:(s && s.currentLoc) || 'qingshi', name:'青石城', region:'mortal', terrain:'city', faction:'dynasty', features:[] };
}
function locNameOf(s){ return currentLocObj(s).name || '青石城'; }
function locNameById(id){
  try { if(window.V3 && typeof V3.getLoc === 'function'){ const l = V3.getLoc(id); if(l && l.name) return l.name; } } catch(_){ /* 回退 */ }
  const all = (window.V3 && V3.data && V3.data.LOCATIONS_V3) || [];
  const hit = all.find(l => l && l.id === id);
  return hit ? hit.name : String(id || '');
}
function seasonIdOf(s){
  try { if(window.V54World && typeof V54World.seasonOf === 'function'){ const sea = V54World.seasonOf(s); if(sea && sea.id) return sea.id; } } catch(_){ /* 回退 */ }
  const m = (s && s.worldMonths) || 1;
  return ['spring','summer','autumn','winter'][Math.floor((m - 1) / 3) % 4];
}
function seasonNameOf(s){ return ({ spring:'春', summer:'夏', autumn:'秋', winter:'冬' })[seasonIdOf(s)] || '春'; }
function ageYearsOf(s){ return Math.floor(ageMonthsOf(s) / 12); }
function worldIdOf(s){ return (s && s.v7Cosmos && s.v7Cosmos.currentWorldId) || (s && s.v58Worlds && s.v58Worlds.currentWorldId) || 'mortal'; }
function hashKey(str){ return hash(String(str == null ? '' : str)).toString(36); }
function qiMaxOf(s){
  try { if(typeof qiMax === 'function'){ const q = Number(qiMax()); if(Number.isFinite(q) && q > 0) return Math.round(q); } } catch(_){ /* 回退 */ }
  const base = 100 + (Number(s && s.realm) || 0) * 60 + (Number(s && s.layer) || 0) * 20;
  return Math.max(1, Math.round(base));
}
function featureName(id){
  try {
    const defs = (window.V34Destiny && V34Destiny.FEATURE_DEFS) || [];
    const hit = defs.find(f => f && f.id === id);
    if(hit && hit.name) return hit.name;
  } catch(_){ /* 回退 */ }
  return OPEN03_FEATURE_NAMES[id] || id;
}
function routeInfoSafe(s, fromId, toId){
  try {
    if(window.V3 && typeof V3.routeInfo === 'function'){
      const r = V3.routeInfo(fromId, toId);
      if(r && Number(r.months)) return r;
    }
  } catch(_){ /* 回退 */ }
  const all = (window.V3 && V3.data && V3.data.LOCATIONS_V3) || [];
  const a = all.find(l => l && l.id === fromId) || {};
  const b = all.find(l => l && l.id === toId) || {};
  const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
  const dy = (Number(a.y) || 0) - (Number(b.y) || 0);
  const dist = Math.sqrt(dx * dx + dy * dy);
  return { months: clamp(Math.round(1 + dist / 240), 1, 6), crossRegion: !!a.region && !!b.region && a.region !== b.region };
}
function unlockFeatureSafe(s, id, via){
  try { if(window.V34Destiny && typeof V34Destiny.unlockFeature === 'function') return !!V34Destiny.unlockFeature(id, via); } catch(_){ /* 回退 */ }
  if(!s.unlock40) s.unlock40 = {};
  if(!s.unlock40[id]){ s.unlock40[id] = { at:monthOf(s), via:via || '自由人生' }; return true; }
  return false;
}
function unlockTabSafe(s, id, via){
  try { if(window.V55Story && typeof V55Story.unlockTab === 'function') return !!V55Story.unlockTab(s, id, via); } catch(_){ /* 回退 */ }
  return false;
}

/* ---------- 身世与性情 ---------- */
function originSource(s){
  const st = s && s.v55Story && typeof s.v55Story === 'object' ? s.v55Story : null;
  const o = st && st.origin && typeof st.origin === 'object' ? st.origin : null;
  if(o) return o;
  try { if(window.V6Origin && typeof V6Origin.ensure === 'function'){ const r = V6Origin.ensure(s); if(r && typeof r === 'object') return r; } } catch(_){ /* 回退 */ }
  return null;
}
function buildOriginSnapshot(s){
  const src = originSource(s) || {};
  const loc = currentLocObj(s);
  const profile = src.profile && typeof src.profile === 'object' ? src.profile : {};
  const fam = src.family && typeof src.family === 'object' ? src.family : (profile.family || {});
  const circ = src.circumstance && typeof src.circumstance === 'object' ? src.circumstance : (profile.circumstance || {});
  const seed = String(s.worldSeed || 'seed') + '|origin|' + String(s.name || '') + '|' + String(s.originId || '');
  const potNames = [['insight','悟性'],['body','体魄'],['charm','亲和']];
  const potTiers = ['平平','中上','出众'];
  const potDescs = ['寻常资质，靠日积月累。','有些天分，学起来比旁人快。','生来带一点灵气，容易触类旁通。'];
  const potentials = potNames.map(p => {
    const roll = unit(seed, 'pot:' + p[0]);
    const tier = roll > 0.82 ? 2 : roll > 0.45 ? 1 : 0;
    return { id:p[0], label:p[1], tier, tierName:potTiers[tier], desc:potDescs[tier] };
  });
  const familyName = src.familyName || fam.name || '凡尘人家';
  const familyId = src.familyId || fam.id || '';
  const placeName = src.originName || src.placeName || loc.name || '青石城';
  const regionName = src.region || loc.region || 'mortal';
  const circId = src.circumstanceId || circ.id || '';
  const circText = src.circumstanceText || circ.text || '';
  return {
    familyId, familyName,
    familyText: src.familyText || fam.desc || '',
    placeId: (s && s.currentLoc) || loc.id || 'qingshi',
    placeName, regionName,
    circumstanceId: circId, circumstanceText: circText,
    openingId: src.openingId || '', openingText: src.openingText || '',
    season: src.season || seasonIdOf(s),
    potentials,
    bornAt: monthOf(s), ageMonthsAtStart: ageMonthsOf(s)
  };
}
function originTraits(origin, now){
  const out = [];
  const at = now || 1;
  if(!origin) return out;
  out.push({ id:'family:' + (origin.familyId || 'common'), label: origin.familyName || '凡尘人家', desc: origin.familyText || ('生于' + (origin.placeName || '人间') + '的寻常人家。'), kind:'origin', source:'出生', month:at, active:true });
  out.push({ id:'place:' + (origin.placeId || 'qingshi'), label: (origin.placeName || '青石城') + '人', desc:'你在' + (origin.placeName || '青石城') + '长大，熟悉这里的水土与口音。', kind:'origin', source:'出生', month:at, active:true });
  if(origin.circumstanceId) out.push({ id:'circ:' + origin.circumstanceId, label:'出生境遇', desc:origin.circumstanceText || '', kind:'origin', source:'出生', month:at, active:true });
  (origin.potentials || []).forEach(p => {
    if(p.tier > 0) out.push({ id:'pot:' + p.id, label:p.label + '·' + p.tierName, desc:p.desc, kind:'potential', source:'出生', month:at, active:true });
  });
  return out;
}
function ensureTraits(s, v){
  if(!Array.isArray(v.traits)) v.traits = [];
  const now = monthOf(s);
  const origin = v.origin || (v.origin = buildOriginSnapshot(s));
  if(!v.traits.some(t => t && t.kind === 'origin')){
    originTraits(origin, v.startedAt || now).forEach(t => {
      if(!v.traits.some(x => x && x.id === t.id)) v.traits.push(t);
    });
  }
  return v.traits;
}
function hasTrait(s, id){
  const v = s && s.v10Story;
  if(!v || !Array.isArray(v.traits)) return false;
  return v.traits.some(t => t && t.active !== false && (t.id === id || t.label === id));
}
function addTrait(s, trait){
  const v = s && s.v10Story;
  if(!v || !trait || !trait.id) return null;
  if(!Array.isArray(v.traits)) v.traits = [];
  if(v.traits.some(t => t && t.id === trait.id && t.active !== false)) return null;
  const row = Object.assign({ kind:'earned', source:'经历', month:monthOf(s), active:true }, trait);
  v.traits.push(row);
  if(v.traits.length > 28){
    const active = v.traits.filter(t => t && t.active !== false);
    const inactive = v.traits.filter(t => t && t.active === false);
    v.traits = inactive.slice(-6).concat(active.slice(-22));
  }
  return row;
}
function changeTrait(s, oldId, newTrait, cause){
  const v = s && s.v10Story;
  if(!v || !Array.isArray(v.traits) || !newTrait || !newTrait.id) return null;
  const old = v.traits.find(t => t && t.active !== false && t.id === oldId);
  if(!old) return null;
  old.active = false;
  old.changedAt = monthOf(s);
  old.changedBy = cause || '';
  const row = addTrait(s, Object.assign({ id:newTrait.id, label:newTrait.label, desc:newTrait.desc || '', kind:'changed', source:cause || '经历', from:old.id, cause:cause || '' }, newTrait));
  if(row){
    recordFootprint(s, { kind:'trait', title:'性情之变 · ' + row.label, text:(cause ? cause + '，' : '') + '你不再是只守着「' + old.label + '」的那个人了。', cause:cause || '经历' });
  }
  return row;
}
function syncTraitsFromCausal(s, v, now){
  const causal = s && s.v55Story && s.v55Story.causal && typeof s.v55Story.causal === 'object' ? s.v55Story.causal : null;
  if(!causal) return;
  const map = {
    kept_ember:{ id:'trait:kept_ember', label:'念着灯下暖', desc:'出生那夜攥住母亲衣襟，从此对灯下等候的人格外心软。' },
    listened_rain:{ id:'trait:listened_rain', label:'听得见雨声', desc:'出生时听了很久的雨，能在别人沉默时听见没说出口的话。' },
    touched_coin:{ id:'trait:touched_coin', label:'惜旧物', desc:'出生时攥住一枚旧铜钱，对旧物和旧账格外敏感。' },
    first_out_market:{ id:'trait:market_eye', label:'识人情', desc:'第一次出门在集市帮人捡回萝卜，知道善意会被人记住。' },
    first_out_stream:{ id:'trait:hill_foot', label:'识山径', desc:'第一次出门沿溪走到山脚，记住水流的方向。' },
    first_out_ferry:{ id:'trait:tide_road', label:'识水路', desc:'第一次出门在渡口看船走远，对远方的路格外在意。' },
    counted_rain:{ id:'trait:listened_rain', label:'听得见雨声', desc:'幼年常趴在窗边听雨，没有人催你说话。' },
    watched_from_wall:{ id:'trait:steady', label:'沉得住气', desc:'幼年看着玩伴跑远，没有立刻追上去。' },
    fever_night:{ id:'trait:enduring', label:'忍得住疼', desc:'幼年那场病夜咬着被角没有哭出声。' },
    asked_story_end:{ id:'trait:story_mind', label:'爱问后来', desc:'幼年在村口问老人，故事里的人后来怎么样了。' }
  };
  Object.keys(causal).forEach(k => {
    const def = map[k];
    if(!def) return;
    if(v.traits.some(t => t && t.active !== false && t.id === def.id)) return;
    addTrait(s, { id:def.id, label:def.label, desc:def.desc, kind:'chosen', source:'幼年经历', month:now });
    recordFootprint(s, { kind:'trait', title:'身世特征 · ' + def.label, text:def.desc, cause:'幼年选择「' + ((causal[k] && causal[k].label) || k) + '」' });
  });
  Object.keys(causal).forEach(k => {
    if(k.indexOf('v6_birth_') !== 0) return;
    const id = 'trait:' + k;
    if(v.traits.some(t => t && t.id === id)) return;
    const row = causal[k] || {};
    addTrait(s, { id, label:row.label || '幼年印记', desc:row.text || '', kind:'chosen', source:'出生选择', month:row.month || now });
  });
}

/* ---------- 足迹与传记 ---------- */
function recordFootprint(s, row){
  const v = s && s.v10Story;
  if(!v) return null;
  if(!Array.isArray(v.footprints)) v.footprints = [];
  const now = monthOf(s);
  const item = Object.assign({
    id:'fp_' + (v.fpSeq = (Number(v.fpSeq) || 0) + 1),
    month:now, ageMonths:ageMonthsOf(s), ageYears:Math.floor(ageMonthsOf(s) / 12),
    kind:'act', title:'', text:'', cause:'', changes:[], threadId:'', placeId:(s.currentLoc || '')
  }, row || {});
  if(!item.cause) item.cause = item.title || '亲身经历';
  v.footprints.push(item);
  if(v.footprints.length > 160) v.footprints = v.footprints.slice(-160);
  if(v.stats) v.stats.footprints = (Number(v.stats.footprints) || 0) + 1;
  return item;
}
function recordHistory(s, v, row){
  logHistory(s, v, Object.assign({ at:monthOf(s) }, row || {}));
  if(v.stats) v.stats.acts = (Number(v.stats.acts) || 0) + 1;
}
function buildBiography(s, v){
  const now = monthOf(s);
  const ageM = ageMonthsOf(s);
  const ageY = Math.floor(ageM / 12);
  const origin = v.origin || buildOriginSnapshot(s);
  const traits = (v.traits || []).filter(t => t && t.active !== false).map(t => t.label);
  const fps = (v.footprints || []).slice(-10);
  const doing = v.doing ? v.doing.label : '';
  const residence = v.residence ? v.residence.name : '';
  const lines = [];
  lines.push((s.name || '无名氏') + '，' + (origin.placeName || locNameOf(s)) + (origin.familyName || '寻常人家') + '出身，享年 ' + ageY + ' 岁。');
  if(traits.length) lines.push('这一世留在身上的印记：' + traits.slice(0, 6).join('、') + '。');
  if(residence || doing) lines.push((residence ? '久居' + residence + '，' : '') + (doing ? '常年' + doing + '。' : '日子平常。'));
  const restMonths = Number(v.stats && v.stats.restMonths) || 0;
  if(restMonths > 0) lines.push('其中 ' + restMonths + ' 个月只是安静过日子，四时更替，没有大事发生。');
  const fpLines = fps.map(fp => {
    const ageAt = Math.floor((Number(fp.ageMonths) || 0) / 12);
    const detail = fp.text ? '：' + String(fp.text).replace(/\s+/g, ' ').slice(0, 70) : '';
    return ageAt + ' 岁时，' + fp.title + detail + '（缘由：' + (fp.cause || '亲身经历') + '）';
  });
  if(fpLines.length) lines.push('一生足迹：' + fpLines.join('；') + '。');
  else lines.push('这一生没有留下惊天动地的足迹，只有四时更替与一日三餐。');
  const done = (v.threads || []).filter(th => th && ['resolved','failed','others','natural_end','lost','expired','abandoned'].indexOf(th.status) >= 0).slice(-5);
  if(done.length) lines.push('身后余波：' + done.map(th => th.title + '——' + (th.outcome || th.status)).join('；') + '。');
  const open = (v.threads || []).filter(th => th && ['open','latent','investigate','remedy'].indexOf(th.status) >= 0);
  if(open.length) lines.push('未了之事：' + open.map(th => th.title).join('、') + '，都随你而去，世界仍在向前。');
  const saga = v.saga && v.saga.sagaId ? SAGA_BY_ID[v.saga.sagaId] : null;
  if(saga) lines.push('旧日传奇：' + saga.name + '（' + (v.saga.status === 'done' ? '已收束' : v.saga.status === 'failed' ? '未竟' : '停在半途') + '）。');
  else lines.push('这一世没有接下任何传奇，只是按自己的心意过完了寻常日子——平凡安稳，也是一种圆满。');
  const text = lines.join('\n');
  return {
    title: ageY >= 50 ? '平凡安稳的一世' : '此生小传',
    text,
    summary: (origin.placeName || locNameOf(s)) + '出身，' + ageY + ' 岁，' + (residence ? '居于' + residence : '居于' + locNameOf(s)) + (traits.length ? ' · ' + traits.slice(0, 3).join('/') : ''),
    at:now, ageYears:ageY, ageMonths:ageM,
    footprints: fps.map(fp => ({ title:fp.title, text:fp.text || '', cause:fp.cause || '', ageMonths:fp.ageMonths || 0, kind:fp.kind || 'act' }))
  };
}
function writeBiography(s, opts){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return null;
  const bio = buildBiography(s, v);
  v.biography = bio;
  if(!Array.isArray(v.biographies)) v.biographies = [];
  v.biographies.push({ at:bio.at, ageYears:bio.ageYears, title:bio.title, summary:bio.summary, text:bio.text });
  if(v.biographies.length > 6) v.biographies = v.biographies.slice(-6);
  const L = ensureLegacy(s);
  if(!Array.isArray(L.livesArchive)) L.livesArchive = [];
  L.livesArchive.push({
    at:bio.at, generation:(Number(s.reincarnations) || 0) + 1, name:s.name || '',
    ageMonths:bio.ageMonths, ageYears:bio.ageYears, mode:v.mode, lifeId:v.lifeId || '',
    title:bio.title, text:bio.text, summary:bio.summary,
    traits:(v.traits || []).filter(t => t && t.active !== false).map(t => t.label).slice(0, 8), ended:true
  });
  if(L.livesArchive.length > 40) L.livesArchive = L.livesArchive.slice(-40);
  if(!opts || !opts.silent){
    pushBook(s, { type:'biography', title:'当世生平 · ' + bio.title, choice:'此生足迹', text:bio.text, summary:bio.summary });
  }
  return bio;
}
function closeThreadsAtDeath(s, v, now){
  const L = ensureLegacy(s);
  if(!Array.isArray(L.worldThreads)) L.worldThreads = [];
  (v.threads || []).forEach(th => {
    if(!th) return;
    if(['open','latent','investigate','remedy'].indexOf(th.status) < 0) return;
    const roll = unit(v.seed, 'death:' + th.id + ':' + now);
    th.status = roll < 0.5 ? 'others' : 'natural_end';
    th.outcome = roll < 0.5 ? '你离世之后，这件事被旁人接了过去，后来听说已经了结。' : '你离世之后，再无人提起这件事，它慢慢平息了。';
    th.outcomeCause = '此生落幕，世界继续';
    th.closedAt = now;
    L.worldThreads.push({ id:th.id, title:th.title, outcome:th.outcome, cause:th.outcomeCause, at:now });
  });
  if(L.worldThreads.length > 30) L.worldThreads = L.worldThreads.slice(-30);
  (v.promises || []).forEach(pr => {
    if(!pr || pr.status !== 'open') return;
    pr.status = 'broken';
    pr.closedAt = now;
    pr.closeCause = '此生落幕';
  });
}

/* ---------- 结算适配 ---------- */
function settlementAdapter(){
  try {
    const O = window.CYOpen;
    if(O && O.settlement && typeof O.settlement === 'object'){
      const names = ['apply','settle','tx','applyChanges','applyDelta'];
      for(const name of names){
        if(typeof O.settlement[name] === 'function') return { fn:O.settlement[name], owner:O.settlement, name };
      }
    }
  } catch(_){ /* 忽略 */ }
  return null;
}
function settleDeltas(s, deltas, meta){
  meta = meta || {};
  const clean = {};
  Object.keys(deltas || {}).forEach(k => {
    if(k === 'bag'){
      const b = deltas.bag || {};
      const nb = {};
      Object.keys(b).forEach(bk => { const n = Math.round(Number(b[bk]) || 0); if(n) nb[bk] = n; });
      if(Object.keys(nb).length) clean.bag = nb;
      return;
    }
    const n = Math.round(Number(deltas[k]) || 0);
    if(n) clean[k] = n;
  });
  if(!Object.keys(clean).length) return { ok:true, applied:{}, before:{}, via:'none' };
  const before = {};
  Object.keys(clean).forEach(k => {
    if(k === 'bag'){
      before.bag = {};
      Object.keys(clean.bag).forEach(bk => { before.bag[bk] = Number(s.bag && s.bag[bk]) || 0; });
    } else before[k] = Number(s[k]) || 0;
  });
  const C = window.V10Core;
  const ad = settlementAdapter();
  if(ad){
    try {
      const r = ad.fn.call(ad.owner, s, clean, { reason:meta.reason || meta.source || '自由人生', source:meta.source || 'open03:story', ref:meta.ref || '' });
      if(r && r.ok !== false) return { ok:true, applied:clean, before, via:ad.name };
    } catch(_){ /* 回退 */ }
  }
  if(C && typeof C.tx === 'function'){
    try {
      const r = C.tx(s, clean, { reason:meta.reason || '自由人生', source:meta.source || 'open03:story', ref:meta.ref || '' });
      if(r && r.ok){
        if(clean.insight != null && s.karma) s.karma.insight = Math.max(0, Math.round(Number(s.insight) || 0));
        return { ok:true, applied:clean, before, via:'V10Core.tx', txId:r.id };
      }
      return { ok:false, msg:(r && r.msg) || '结算失败', before, via:'V10Core.tx' };
    } catch(_){ /* 回退 */ }
  }
  Object.keys(clean).forEach(k => {
    if(k === 'bag'){
      s.bag = s.bag || {};
      Object.keys(clean.bag).forEach(bk => {
        s.bag[bk] = Math.max(0, Math.round((Number(s.bag[bk]) || 0) + clean.bag[bk]));
        if(!s.bag[bk]) delete s.bag[bk];
      });
    } else {
      const floor = k === 'hp' ? 1 : 0;
      s[k] = Math.max(floor, Math.round((Number(s[k]) || 0) + clean[k]));
    }
  });
  if(clean.insight != null && s.karma) s.karma.insight = Math.max(0, Math.round(Number(s.insight) || 0));
  return { ok:true, applied:clean, before, via:'direct' };
}
function changeRecord(key, before, after, reason){ return { key, before, after, reason:reason || '' }; }
function applyChangeRequests(s, reqs, meta){
  const changes = [];
  const deltas = {};
  const others = [];
  (reqs || []).forEach(req => {
    if(!req || !req.key) return;
    const hasDelta = Object.prototype.hasOwnProperty.call(req, 'delta') || Object.prototype.hasOwnProperty.call(req, 'add');
    if(hasDelta){
      const amount = Number(req.delta !== undefined ? req.delta : req.add) || 0;
      if(!amount) return;
      if(req.key === 'bag' || String(req.key).indexOf('bag.') === 0){
        const item = req.key === 'bag' ? (req.item || '') : req.key.slice(4);
        if(!item) return;
        deltas.bag = deltas.bag || {};
        deltas.bag[item] = (deltas.bag[item] || 0) + amount;
        return;
      }
      if(['stones','hp','qi','insight','heartDemon','lifespanBonusYears'].indexOf(req.key) >= 0){
        deltas[req.key] = (deltas[req.key] || 0) + amount;
        return;
      }
    }
    others.push(req);
  });
  if(Object.keys(deltas).length){
    const res = settleDeltas(s, deltas, Object.assign({}, meta || {}, { reason:(meta && meta.reason) || '自由人生' }));
    if(!res.ok) return { ok:false, msg:res.msg || '结算失败', changes };
    Object.keys(deltas).forEach(k => {
      if(k === 'bag'){
        Object.keys(deltas.bag).forEach(bk => {
          const b = res.before && res.before.bag ? res.before.bag[bk] : 0;
          const a = Number(s.bag && s.bag[bk]) || 0;
          changes.push(changeRecord('bag.' + bk, b, a, (meta && meta.reason) || ''));
        });
      } else {
        const b = res.before ? res.before[k] : 0;
        const a = Number(s[k]) || 0;
        changes.push(changeRecord(k, b, a, (meta && meta.reason) || ''));
      }
    });
  }
  for(const req of others){
    const key = req.key;
    const reason = req.reason || (meta && meta.reason) || '';
    if(key === 'world.currentLoc'){
      const before = s.currentLoc || '';
      const after = String(req.set == null ? req.value : req.set) || before;
      if(after && after !== before){
        const moved = moveLocation(s, after, reason);
        changes.push(changeRecord('world.currentLoc', before, s.currentLoc || after, reason));
        if(moved && moved.note) changes.push(changeRecord('world.route', '', moved.note, reason));
      }
      continue;
    }
    if(String(key).indexOf('karma.') === 0){
      const field = key.slice(6);
      s.karma = s.karma || { good:0, insight:0 };
      const before = Number(s.karma[field]) || 0;
      const after = Math.max(0, before + (Number(req.delta) || 0));
      s.karma[field] = after;
      if(field === 'insight') s.insight = after;
      if(after !== before) changes.push(changeRecord(key, before, after, reason));
      continue;
    }
    if(String(key).indexOf('standing.') === 0){
      const field = key.slice(9);
      s.standing = s.standing || {};
      const before = Number(s.standing[field]) || 0;
      const after = clamp(before + (Number(req.delta) || 0), -100, 100);
      s.standing[field] = after;
      if(after !== before) changes.push(changeRecord(key, before, after, reason));
      continue;
    }
    if(String(key).indexOf('factionRel.') === 0){
      const fid = key.slice(11);
      s.factionRel = s.factionRel || {};
      const before = Number(s.factionRel[fid]) || 0;
      const after = clamp(before + (Number(req.delta) || 0), -100, 100);
      s.factionRel[fid] = after;
      if(after !== before) changes.push(changeRecord(key, before, after, reason));
      continue;
    }
    if(String(key).indexOf('perma') === 0){
      const before = Number(s[key]) || 0;
      const after = Math.max(0, before + (Number(req.delta) || 0));
      s[key] = after;
      if(after !== before) changes.push(changeRecord(key, before, after, reason));
      continue;
    }
    if(String(key).indexOf('npc.favor.') === 0){
      const nid = key.slice(10);
      const npc = findNpc(s, nid);
      if(!npc) continue;
      const before = Number(npc.favor) || 0;
      const after = clamp(before + (Number(req.delta) || 0), -100, 100);
      npc.favor = after;
      if(after !== before) changes.push(changeRecord(key, before, after, reason));
      continue;
    }
    if(key === 'unlock.feature'){
      const fid = req.id || req.value;
      const via = req.via || reason || '自由人生';
      const ok = unlockFeatureSafe(s, fid, via);
      if(ok) changes.push(changeRecord('feature.' + fid, false, true, via));
      continue;
    }
    if(key === 'unlock.tab'){
      const tid = req.id || req.value;
      const via = req.via || reason || '自由人生';
      const ok = unlockTabSafe(s, tid, via);
      if(ok) changes.push(changeRecord('tab.' + tid, false, true, via));
      continue;
    }
    if(key === 'trait.add'){
      const tr = addTrait(s, Object.assign({ source:reason || '经历', month:monthOf(s) }, req.trait || {}));
      if(tr) changes.push(changeRecord('trait.' + tr.id, false, true, reason));
      continue;
    }
    if(key === 'trait.change'){
      const tr = changeTrait(s, req.oldId, req.trait || {}, reason);
      if(tr) changes.push(changeRecord('trait.' + tr.id, req.oldId, tr.id, reason));
      continue;
    }
    if(req.set !== undefined || req.value !== undefined){
      const before = s[key];
      const after = req.set !== undefined ? req.set : req.value;
      if(before !== after){
        try { s[key] = after; } catch(_){ /* 忽略 */ }
        changes.push(changeRecord(key, before, after, reason));
      }
    }
  }
  return { ok:true, changes };
}
function moveLocation(s, locId, reason){
  let to = null;
  try { if(window.V3 && typeof V3.getLoc === 'function') to = V3.getLoc(locId); } catch(_){ /* 忽略 */ }
  if(!to) return null;
  const before = s.currentLoc || '';
  if(before === to.id) return null;
  s.currentLoc = to.id;
  try { s.lastExploreLocId = to.id; s.selectedLocId = to.id; } catch(_){ /* 忽略 */ }
  return { from:before, to:to.id, name:to.name, note:'抵达' + to.name };
}
function findNpc(s, id){
  if(!s || !Array.isArray(s.npcs)) return null;
  return s.npcs.find(n => n && (n.id === id || n.storyKey === id)) || null;
}
function aliveNpcs(s){
  return (s && Array.isArray(s.npcs) ? s.npcs : []).filter(n => n && n.alive !== false && n.dead !== true && !n.left && !n.departed);
}
function knownNpcs(s){
  const v = s && s.v10Story;
  const blocked = {};
  ['deadActors','leftActors','defectedActors'].forEach(k => {
    if(v && v[k] && typeof v[k] === 'object') Object.keys(v[k]).forEach(id => { blocked[id] = true; });
  });
  return aliveNpcs(s).filter(n => !blocked[n.id] && !blocked[n.storyKey] && (n.met || n.storyKey || (Number(n.favor) || 0) >= 15 || (s.partners || []).indexOf(n.id) >= 0 || (s.disciples || []).indexOf(n.id) >= 0));
}
function ensureAcquaintance(s){
  const known = knownNpcs(s);
  if(known.length) return known[0];
  try {
    const D2 = window.V34Destiny || (window.V3 && window.V3.destiny);
    if(D2 && typeof D2.ensureStoryNpc === 'function'){
      const n = D2.ensureStoryNpc('zhou');
      if(n){ n.met = true; return n; }
    }
  } catch(_){ /* 忽略 */ }
  return null;
}
function reqsFeasible(s, reqs){
  let stones = 0, hp = 0;
  const bag = {};
  (reqs || []).forEach(r => {
    if(!r) return;
    if(r.key === 'stones') stones += Number(r.delta) || 0;
    else if(r.key === 'hp') hp += Number(r.delta) || 0;
    else if(r.key === 'bag' || String(r.key).indexOf('bag.') === 0){
      const item = r.key === 'bag' ? (r.item || '') : r.key.slice(4);
      bag[item] = (bag[item] || 0) + (Number(r.delta) || 0);
    }
  });
  if((Number(s.stones) || 0) + stones < 0) return { ok:false, reason:'灵石不足' };
  if((Number(s.hp) || 1) + hp < 1) return { ok:false, reason:'气血不足' };
  const keys = Object.keys(bag);
  for(const k of keys){
    if(bag[k] < 0 && ((s.bag && Number(s.bag[k])) || 0) + bag[k] < 0) return { ok:false, reason:'缺少物品' };
  }
  return { ok:true };
}

/* ---------- 事件事实 ---------- */
function makeFact(s, type, data, actorIds){
  const now = monthOf(s);
  const payload = data || {};
  const id = 'story:' + type + ':' + hashKey(JSON.stringify(payload)) + ':' + now;
  return { id, type, month:now, worldId:worldIdOf(s), actorIds:Array.isArray(actorIds) ? actorIds.slice(0, 8) : [], data:payload, source:'story' };
}
function noteFact(s, v, fact, type){
  if(!v) return;
  if(!Array.isArray(v.factLog)) v.factLog = [];
  v.factLog.push({ id:fact && fact.id || '', type:type || (fact && fact.type) || '', month:monthOf(s), at:monthOf(s), source:(fact && fact.source) || 'story' });
  if(v.factLog.length > 160) v.factLog = v.factLog.slice(-160);
}
function consumeFact(s, fact){
  s = s || currentState();
  if(!s || !s.created) return { ok:false, reason:'尚未入世', changes:[], facts:[] };
  const v = ensure(s);
  if(!v) return { ok:false, reason:'尚未入世', changes:[], facts:[] };
  if(!fact || typeof fact !== 'object') return { ok:false, reason:'事实格式无效', changes:[], facts:[] };
  const type = String(fact.type || '');
  const data = fact.data && typeof fact.data === 'object' ? fact.data : {};
  const id = fact.id || makeFact(s, type || 'unknown', data, fact.actorIds).id;
  if(v.processedFacts && v.processedFacts[id]) return { ok:true, duplicate:true, reason:'同一事实只结算一次', changes:[], facts:[], affectedThreads:[] };
  if(!v.processedFacts) v.processedFacts = {};
  v.processedFacts[id] = monthOf(s);
  const pkeys = Object.keys(v.processedFacts);
  if(pkeys.length > 500) pkeys.slice(0, pkeys.length - 500).forEach(k => { delete v.processedFacts[k]; });
  const now = monthOf(s);
  const actorIds = (Array.isArray(fact.actorIds) ? fact.actorIds.slice() : [])
    .concat(data.actorId ? [data.actorId] : [], data.npcId ? [data.npcId] : [], data.actorIds && Array.isArray(data.actorIds) ? data.actorIds : [])
    .filter(Boolean);
  const changes = [];
  const affected = [];
  const touch = (th, cause, detail) => {
    const ch = transitionThread(s, v, th, cause, detail, now);
    if(ch){ changes.push(ch); affected.push({ id:th.id, status:th.status, cause }); }
  };
  const matchActors = th => (th.actorIds || []).some(a => actorIds.indexOf(a) >= 0);
  const isDead = /^(npc|people|actor)\.(died|dead|death)$/.test(type) || type === 'people.dead';
  const isLeft = /^(npc|people|actor)\.(left|moved|departed|left_place)$/.test(type);
  const isDefected = /^(npc|people|actor|faction)\.(defected|defect|turned)$/.test(type);
  const isOwner = /(place|location|world)/.test(type) && /(owner|owner_changed|changed_owner|fall|captured)/.test(type);
  const isItemGone = /(item|goods|inventory|economy)/.test(type) && /(sold|gone|lost|removed|spent)/.test(type);
  const isOtherSolved = /thread.*(resolved|settled|other)/.test(type) || type === 'story.thread.resolved_by_other';
  if(isDead){
    v.deadActors = v.deadActors || {};
    actorIds.forEach(a => { v.deadActors[a] = { at:now, cause:type }; });
    v.threads.forEach(th => {
      if(['open','latent','investigate','remedy'].indexOf(th.status) >= 0 && matchActors(th)){
        touch(th, 'actor_dead', (data.name || data.actorName || '当事人') + '已经离世');
      }
    });
  } else if(isLeft){
    v.leftActors = v.leftActors || {};
    actorIds.forEach(a => { v.leftActors[a] = { at:now, cause:type, to:data.to || data.placeId || '' }; });
    v.threads.forEach(th => {
      if(['open','latent','investigate','remedy'].indexOf(th.status) >= 0 && matchActors(th)){
        touch(th, 'actor_left', (data.name || data.actorName || '当事人') + '离开了此地');
      }
    });
  } else if(isDefected){
    v.defectedActors = v.defectedActors || {};
    actorIds.forEach(a => { v.defectedActors[a] = { at:now, cause:type, to:data.to || data.faction || '' }; });
    v.threads.forEach(th => {
      if(['open','latent','investigate','remedy'].indexOf(th.status) >= 0 && matchActors(th)){
        touch(th, 'actor_defected', (data.name || data.actorName || '当事人') + '倒向了别处');
      }
    });
  } else if(isOwner){
    const pid = data.placeId || data.locId || data.locationId || '';
    const newOwner = data.newOwner || data.owner || data.faction || '';
    v.threads.forEach(th => {
      if(['open','latent','investigate','remedy'].indexOf(th.status) < 0) return;
      if(!th.placeId) return;
      if(pid && th.placeId !== pid) return;
      if(!newOwner || newOwner !== th.placeOwner){
        touch(th, 'place_owner_changed', (data.placeName || locNameOf(s)) + '换了主事的人');
        if(newOwner) th.placeOwner = newOwner;
      }
    });
  } else if(isItemGone){
    const itemKey = data.itemId || data.itemKey || data.item || '';
    v.threads.forEach(th => {
      if(['open','latent','investigate','remedy'].indexOf(th.status) < 0) return;
      if(!th.itemKey) return;
      if(itemKey && th.itemKey !== itemKey) return;
      touch(th, 'item_gone', '相关货物已经脱手');
    });
  } else if(isOtherSolved){
    const tid = data.threadId || data.id || '';
    v.threads.forEach(th => {
      if(th.id !== tid || ['open','latent','investigate','remedy'].indexOf(th.status) < 0) return;
      th.status = 'others';
      th.outcome = data.outcome || '这件事被旁人先一步解决了。';
      th.outcomeCause = '他人解决（事实：' + (fact.source || type) + '）';
      th.closedAt = now;
      recordFootprint(s, { kind:'thread', title:'他人了结 · ' + th.title, text:th.outcome, cause:'外部事实：' + type, threadId:th.id });
      changes.push(changeRecord('story.thread.' + th.id + '.status', 'open', 'others', '他人解决'));
      affected.push({ id:th.id, status:'others', cause:'others' });
    });
  }
  noteFact(s, v, Object.assign({}, fact, { id, type, month:fact.month || now }), type);
  recordHistory(s, v, { type:'fact', factId:id, factType:type });
  return { ok:true, duplicate:false, changes, facts:[], affectedThreads:affected };
}

/* ---------- 线程与承诺 ---------- */
const OPEN03_ACTIVE_STATUS = ['open','latent','investigate','remedy'];
const OPEN03_CLOSED_STATUS = ['resolved','failed','others','natural_end','lost','expired','abandoned','exited'];
function addThread(s, v, thread){
  if(!Array.isArray(v.threads)) v.threads = [];
  v.threads.push(thread);
  const active = v.threads.filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0);
  if(active.length > 6){
    active.sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));
    const drop = active[0];
    drop.status = 'natural_end';
    drop.outcome = '事情拖得太久，无人再提，慢慢平息了。';
    drop.outcomeCause = '牵挂过多，自然平息';
  }
  if(v.threads.length > 32){
    const closed = v.threads.filter(th => th && OPEN03_CLOSED_STATUS.indexOf(th.status) >= 0);
    const open = v.threads.filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0);
    v.threads = closed.slice(-(Math.max(8, 32 - open.length))).concat(open);
  }
  return thread;
}
function newThread(s, v, tpl, now, ctx, extra){
  const id = 'th_' + String(tpl.id || 'x').replace(/^tpl_/, '') + '_' + now + '_' + ((Number(v.threadSeq) || 0) + 1);
  v.threadSeq = (Number(v.threadSeq) || 0) + 1;
  return Object.assign({
    id, templateId:tpl.id, topicId:tpl.topicId || '', threadKey:tpl.id,
    title: tpl.title, status:'open', visibility:'committed', stage:1,
    actorIds:(ctx && ctx.actorIds || []).slice(), placeId:(ctx && ctx.placeId) || (s.currentLoc || ''),
    placeOwner:(ctx && ctx.loc && ctx.loc.faction) || '',
    itemKey:'', targetLoc:'', promiseId:'',
    createdAt:now, dueAt:now + Math.max(2, Number(tpl.dueMonths) || 8),
    lastTickMonth:0, outcome:'', outcomeCause:'', source:'local', choiceId:''
  }, extra || {});
}
function checkThreadValidity(s, thread){
  if(!thread) return { ok:false, reason:'missing', detail:'这件事已经不见了' };
  if(thread.status === 'investigate' || thread.status === 'remedy') return { ok:true };
  const v = s.v10Story || {};
  const actorIds = Array.isArray(thread.actorIds) ? thread.actorIds : [];
  for(const id of actorIds){
    const npc = findNpc(s, id);
    if(!npc){
      if(v.deadActors && v.deadActors[id]) return { ok:false, reason:'actor_dead', actorId:id, detail:'当事人已经离世' };
      if(v.leftActors && v.leftActors[id]) return { ok:false, reason:'actor_left', actorId:id, detail:'当事人已经离开此地' };
      if(v.defectedActors && v.defectedActors[id]) return { ok:false, reason:'actor_defected', actorId:id, detail:'当事人已经倒戈' };
      return { ok:false, reason:'actor_missing', actorId:id, detail:'当事人已不在名册上' };
    }
    if(npc.alive === false || npc.dead === true || (v.deadActors && v.deadActors[id])) return { ok:false, reason:'actor_dead', actorId:id, detail:(npc.name || '当事人') + '已经离世' };
    if(npc.left === true || npc.departed === true || npc.movedAway === true || (v.leftActors && v.leftActors[id])) return { ok:false, reason:'actor_left', actorId:id, detail:(npc.name || '当事人') + '已经离开此地' };
    if(npc.defected === true || (v.defectedActors && v.defectedActors[id])) return { ok:false, reason:'actor_defected', actorId:id, detail:(npc.name || '当事人') + '已经倒戈' };
  }
  if(thread.placeId && thread.placeOwner){
    const loc = currentLocObj(s);
    if(thread.placeId === loc.id && loc.faction && loc.faction !== thread.placeOwner){
      return { ok:false, reason:'place_owner_changed', placeId:thread.placeId, detail:loc.name + '已经易主' };
    }
  }
  if(thread.itemKey && !((s.bag && Number(s.bag[thread.itemKey]) || 0) > 0)){
    return { ok:false, reason:'item_gone', itemKey:thread.itemKey, detail:'相关货物已经不在手中' };
  }
  if(thread.promiseId){
    const pr = (v.promises || []).find(p => p && p.id === thread.promiseId);
    if(pr && pr.status !== 'open' && OPEN03_ACTIVE_STATUS.indexOf(thread.status) >= 0) return { ok:false, reason:'promise_closed', detail:'承诺已经了结' };
  }
  return { ok:true };
}
function transitionThread(s, v, thread, cause, detail, now){
  if(!thread) return null;
  if(OPEN03_ACTIVE_STATUS.indexOf(thread.status) < 0) return null;
  const before = thread.status;
  let next = 'lost';
  let outcome = '';
  if(cause === 'actor_dead'){
    next = (thread.templateId === 'tpl_friend_letter' || thread.templateId === 'tpl_neighbor_promise') ? 'investigate' : 'lost';
    outcome = detail + '。这件事再也等不到原来那个人了，只能查清或放下。';
  } else if(cause === 'actor_left' || cause === 'actor_missing'){
    next = 'investigate';
    outcome = detail + '。你只能向旁人打听下落。';
  } else if(cause === 'actor_defected'){
    next = 'investigate';
    outcome = detail + '。原先说好的事，得重新查清。';
  } else if(cause === 'place_owner_changed'){
    next = 'investigate';
    outcome = detail + '。旧日的约定换了主事的人。';
  } else if(cause === 'item_gone'){
    next = 'remedy';
    outcome = detail + '。你只能想办法补上这个缺口。';
  } else if(cause === 'promise_closed'){
    next = 'failed';
    outcome = detail + '。';
  } else {
    next = 'investigate';
    outcome = (detail || '事情有了变故') + '。';
  }
  thread.status = next;
  thread.outcome = outcome;
  thread.outcomeCause = cause + '：' + detail;
  thread.transitionAt = now;
  thread.visibility = 'known';
  if(thread.promiseId){
    const pr = (v.promises || []).find(p => p && p.id === thread.promiseId);
    if(pr && pr.status === 'open'){ pr.status = 'broken'; pr.closedAt = now; pr.closeCause = cause + '：' + detail; }
  }
  recordFootprint(s, { kind:'thread', title:'变故 · ' + thread.title, text:outcome, cause:cause + '：' + detail, threadId:thread.id });
  recordHistory(s, v, { type:'threadTransition', threadId:thread.id, from:before, to:next, cause, detail });
  return changeRecord('story.thread.' + thread.id + '.status', before, next, cause + '：' + detail);
}
function advanceThreads(s, v, now){
  if(!Array.isArray(v.threads)) return [];
  const changes = [];
  v.threads.forEach(th => {
    if(!th) return;
    if(th.lastTickMonth === now) return;
    if(OPEN03_ACTIVE_STATUS.indexOf(th.status) < 0){ th.lastTickMonth = now; return; }
    th.lastTickMonth = now;
    const val = checkThreadValidity(s, th);
    if(!val.ok){
      const ch = transitionThread(s, v, th, val.reason, val.detail, now);
      if(ch) changes.push(ch);
      return;
    }
    if(th.status === 'open' || th.status === 'latent'){
      if(Number(th.dueAt || 0) <= now){
        const roll = unit(v.seed, 'thread:' + th.id + ':due');
        if(roll < 0.34){
          th.status = 'others';
          th.outcome = '这件事被旁人先一步了结了，你听说时已经尘埃落定。';
          th.outcomeCause = '期限已至，他人先行解决';
          th.closedAt = now;
          if(th.promiseId){
            const pr = (v.promises || []).find(p => p && p.id === th.promiseId);
            if(pr && pr.status === 'open'){ pr.status = 'released'; pr.closedAt = now; pr.closeCause = '他人代为解决'; }
          }
          recordFootprint(s, { kind:'thread', title:'他人了结 · ' + th.title, text:th.outcome, cause:'期限已至，他人先行解决', threadId:th.id });
        } else if(roll < 0.67){
          th.status = 'natural_end';
          th.outcome = '无人再提这件事，它慢慢平息了。';
          th.outcomeCause = '自然平息';
          th.closedAt = now;
          if(th.promiseId){
            const pr = (v.promises || []).find(p => p && p.id === th.promiseId);
            if(pr && pr.status === 'open'){ pr.status = 'released'; pr.closedAt = now; pr.closeCause = '事情自然平息'; }
          }
          recordFootprint(s, { kind:'thread', title:'自然平息 · ' + th.title, text:th.outcome, cause:'无人参与，事情自己平息', threadId:th.id });
        } else {
          th.status = 'failed';
          th.outcome = '拖得太久，事情坏了下去。';
          th.outcomeCause = '拖延至期限';
          th.closedAt = now;
          if(th.promiseId){
            const pr = (v.promises || []).find(p => p && p.id === th.promiseId);
            if(pr && pr.status === 'open'){ pr.status = 'broken'; pr.closedAt = now; pr.closeCause = '拖延至期限'; }
          }
          recordFootprint(s, { kind:'thread', title:'错失 · ' + th.title, text:th.outcome, cause:'拖延至期限', threadId:th.id });
        }
        changes.push(changeRecord('story.thread.' + th.id + '.status', 'open', th.status, th.outcomeCause));
      } else if(now - Number(th.createdAt || now) >= 6 && th.visibility === 'latent'){
        th.visibility = 'known';
      }
    }
  });
  (v.promises || []).forEach(pr => {
    if(!pr || pr.status !== 'open') return;
    if(Number(pr.dueAt || 0) <= now && !(v.threads || []).some(th => th && th.promiseId === pr.id && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0)){
      pr.status = 'broken';
      pr.closedAt = now;
      pr.closeCause = '期限已过';
      recordFootprint(s, { kind:'promise', title:'未践之诺 · ' + pr.label, text:'你应下的事没有在期限内做到。', cause:'期限已过' });
    }
  });
  return changes;
}

/* ---------- 生活动作与专题 ---------- */
const THREAD_TEMPLATES = [
  {
    id:'tpl_caravan_guide', topicId:'topic_trade', group:'caravan', title:'商队缺个带路的', ageMin:144, cooldown:30, dueMonths:6,
    text(s, ctx){
      const loc = ctx.loc;
      return loc.name + '外的岔口停着一支商队，领队正对着舆图发愁：前面有条近路穿过旧战场，绕远的官道多走三天，车队里却还有伤员。有人认出你是本地人，想听听你的主意。';
    },
    choices:[
      { id:'guide', label:'带他们稳妥走官道', months:2, gainsHint:'灵石 +18 · 识路', costsHint:'2 个月' },
      { id:'crossroad', label:'只送到前面岔口，把近路坑洼说清', months:1, gainsHint:'悟性 +1 · 识路', costsHint:'1 个月' },
      { id:'refuse', label:'不接这趟差事，继续走自己的路', months:0, refuse:true, gainsHint:'不惹麻烦' }
    ]
  },
  {
    id:'tpl_escort_goods', topicId:'topic_trade', group:'escort', title:'商队雇人押货', ageMin:168, cooldown:24, dueMonths:10, pickTarget:true,
    text(s, ctx){
      const target = ctx.targetLoc ? ctx.targetLoc.name : '邻镇';
      return '一支商队要往' + target + '送货，人手不够。领队愿先付十五灵石定钱，货交到地头再结尾款。货不重，但路上要有人照看。';
    },
    choices:[
      { id:'accept', label:'收下定钱，押货上路', months:0, gainsHint:'定钱 +15 · 货物入囊 · 识路', costsHint:'接下牵挂' },
      { id:'refuse', label:'不接这趟活', months:0, refuse:true, gainsHint:'落得清闲' }
    ]
  },
  {
    id:'tpl_market_stall', topicId:'topic_trade', group:'market', title:'集市摊位缺人手', ageMin:144, cooldown:18, dueMonths:6,
    text(s, ctx){
      return ctx.loc.name + '的集市正热闹，一个摊位前围了不少人。摊主忙不过来，见你路过，扬声问愿不愿意搭把手，按日给钱。';
    },
    choices:[
      { id:'stall', label:'留下来搭把手，顺带看看行情', months:1, gainsHint:'灵石 · 行商', costsHint:'1 个月' },
      { id:'watch', label:'只在旁边看一会儿热闹', months:1, gainsHint:'悟性 +1', costsHint:'1 个月' },
      { id:'refuse', label:'摇头走开', months:0, refuse:true, gainsHint:'不沾生意' }
    ]
  },
  {
    id:'tpl_herb_cliff', topicId:'topic_cult', group:'herb', title:'山崖上有一丛好药', ageMin:120, cooldown:30, dueMonths:6,
    text(s, ctx){
      return '你在' + ctx.loc.name + '外看见一处背阴山崖，崖缝里长着一丛叶片发亮的药草。旁边有旧绳痕，看来从前有人采过，只是不知还稳不稳。';
    },
    choices:[
      { id:'climb', label:'系好绳子，攀上去采药', months:1, gainsHint:'药草 +3 · 灵田', costsHint:'气血 -2 · 1 个月' },
      { id:'mark', label:'记下位置，先看清水土', months:1, gainsHint:'悟性 +1 · 识药', costsHint:'1 个月' },
      { id:'leave', label:'不冒这个险', months:0, refuse:true, gainsHint:'平安' }
    ]
  },
  {
    id:'tpl_tide_breath', topicId:'topic_cult', group:'breath', title:'夜里有潮声', ageMin:72, cooldown:24, dueMonths:4,
    text(s, ctx){
      return ctx.loc.name + '的夜里起了潮气，远处水声一阵一阵。你坐在檐下，觉得呼吸不知不觉跟着水声慢了下来。';
    },
    choices:[
      { id:'breath', label:'顺着潮声吐纳一周天', months:1, gainsHint:'修为增长 · 悟性 +1 · 心魔 -1', costsHint:'1 个月' },
      { id:'gather', label:'去岸边捡些被潮水推上来的东西', months:1, gainsHint:'药草 +2 · 心魔 -1', costsHint:'1 个月' },
      { id:'watch', label:'只是坐着听一夜水声', months:1, gainsHint:'心魔 -2', costsHint:'1 个月' }
    ]
  },
  {
    id:'tpl_neighbor_promise', topicId:'topic_people', group:'neighbor', title:'邻里的托付', ageMin:120, cooldown:24, dueMonths:8,
    text(s, ctx){
      return '邻人家里临时出了事，走不开，想托你照看几日门户、顺手修一修漏雨的屋檐。事情不大，却要占去些工夫。';
    },
    choices:[
      { id:'promise_help', label:'应下这桩托付，记在心上', months:0, gainsHint:'承诺 · 善缘', costsHint:'添一桩牵挂' },
      { id:'help_now', label:'当下就帮着办完', months:2, gainsHint:'善缘 +2 · 心魔 -1 · 热心', costsHint:'2 个月' },
      { id:'refuse', label:'实在不便，婉言推掉', months:0, refuse:true, gainsHint:'清闲' }
    ]
  },
  {
    id:'tpl_faction_task', topicId:'topic_jianghu', group:'faction', title:'一方势力递来差事', ageMin:192, cooldown:30, dueMonths:8,
    requires(s){
      const loc = currentLocObj(s);
      const feats = Array.isArray(loc.features) ? loc.features : [];
      return !!(s.sect || (loc.faction && loc.faction !== 'none' && loc.faction !== 'dynasty') || feats.indexOf('sect') >= 0);
    },
    text(s, ctx){
      return ctx.loc.name + '的势力近日缺人手，管事的人托人带话：有一件不大不小的差事，办成了有酬劳，也会记你一份人情；办砸了，难免落埋怨。';
    },
    choices:[
      { id:'serve', label:'接下差事，替他们把事办成', months:3, gainsHint:'灵石 +16 · 名望 · 江湖气', costsHint:'气血 -2 · 3 个月' },
      { id:'mediate', label:'只居中传话，不偏帮哪一边', months:2, gainsHint:'悟性 +1 · 人情', costsHint:'2 个月' },
      { id:'decline', label:'不趟这浑水', months:1, gainsHint:'心魔 -1', costsHint:'1 个月' }
    ]
  },
  {
    id:'tpl_old_ruin', topicId:'topic_clue', group:'ruin', title:'旧闻里的废墟', ageMin:144, cooldown:36, dueMonths:10, pickTarget:true,
    text(s, ctx){
      const target = ctx.targetLoc ? ctx.targetLoc.name : '远处';
      return '你在旧书摊上翻到半页残记，说' + target + '外有一处废弃的旧院，院墙里埋着前朝的东西。写书的人没有再去过，只留下几句方位。';
    },
    choices:[
      { id:'visit', label:'按残记走一趟，去旧院看看', months:2, gainsHint:'悟性 +2 · 玉料 +1 · 好奇', costsHint:'气血 -2 · 2 个月' },
      { id:'ask', label:'先拿灵石向知情人打听', months:1, gainsHint:'悟性 +1', costsHint:'灵石 -5 · 1 个月' },
      { id:'leave', label:'把残记放回原处', months:0, refuse:true, gainsHint:'不惹旧事' }
    ]
  },
  {
    id:'tpl_friend_letter', topicId:'topic_people', group:'letter', title:'故人来信', ageMin:144, cooldown:36, dueMonths:10, needsNpc:true, actorKind:'npc',
    text(s, ctx){
      const npcName = ctx.npc ? ctx.npc.name : '故人';
      return npcName + '托人捎来一封信，信里说有一件要紧事想托你办，只是信上写得含糊，得你亲自去问个明白。';
    },
    choices:[
      { id:'accept', label:'把信收好，找时间送去', months:0, gainsHint:'一桩牵挂 · 故人情谊', costsHint:'添一桩牵挂' },
      { id:'send_now', label:'当下备礼回信，托人带去', months:1, gainsHint:'故人情谊 +4', costsHint:'灵石 -4 · 1 个月' },
      { id:'refuse', label:'把信退回，不接这桩事', months:0, refuse:true, gainsHint:'不添牵挂' }
    ]
  }
];
const THREAD_TEMPLATE_BY_ID = {};
THREAD_TEMPLATES.forEach(t => { THREAD_TEMPLATE_BY_ID[t.id] = t; });

function choice(id, label, months, opts){
  opts = opts || {};
  return {
    id, label, months: Math.max(0, Number(months) || 0),
    costs: opts.costs || [], requires: opts.requires || [],
    gainsHint: opts.gainsHint || '', costsHint: opts.costsHint || '', refuse: !!opts.refuse, readOnly: !!opts.readOnly
  };
}
function choiceMetaText(c){
  const parts = [];
  if(c.gainsHint) parts.push('得 ' + c.gainsHint);
  let costs = String(c.costsHint || '');
  if(costs) costs = costs.replace(/\s*·?\s*(?:历时\s*)?\d+\s*个月/g, '').replace(/^\s*·\s*|\s*·\s*$/g, '').trim();
  if(costs) parts.push('失 ' + costs);
  if(Number(c.months) > 0) parts.push(c.months + ' 个月');
  return parts.join(' · ');
}
function offerBase(s, v, kind, baseId, title, summary, choices, meta){
  meta = meta || {};
  const now = monthOf(s);
  return Object.assign({
    id: meta.id || (baseId + ':' + now),
    baseId, domain:'story', kind, title, summary, text:meta.text || summary,
    where: locNameOf(s), actorIds: meta.actorIds || [],
    choices: choices || [], months:(choices && choices[0] && choices[0].months) || 0,
    urgency:Number(meta.urgency) || 1, relevance:Number(meta.relevance) || 1,
    distance:Number(meta.distance) || 0, freshness:Number(meta.freshness) || 1,
    source:meta.source || 'local', topicId:meta.topicId || '', threadId:meta.threadId || '',
    visibility:meta.visibility || 'known', data:meta.data || {}
  }, meta.extra || {});
}
function scoreOffer(s, v, o, now){
  let score = o.relevance * 2 + o.urgency * 3 + o.freshness * 1.5 - o.distance * 1.5;
  score += unit(v.seed, 'offer:' + o.baseId + ':' + now) * 0.4;
  return score;
}
function destinationsFor(s, ageM){
  const all = (window.V3 && V3.data && V3.data.LOCATIONS_V3) || [];
  const cur = currentLocObj(s);
  const others = all.filter(l => l && l.id && l.id !== cur.id);
  const rows = others.map(l => ({
    l,
    d: Math.abs((Number(l.x) || 0) - (Number(cur.x) || 0)) + Math.abs((Number(l.y) || 0) - (Number(cur.y) || 0))
  }));
  rows.sort((a, b) => a.d - b.d || String(a.l.id).localeCompare(String(b.l.id)));
  const picks = [];
  rows.slice(0, 2).forEach(r => picks.push(r.l));
  if(ageM >= 144){
    const far = rows.slice().reverse().find(r => picks.every(p => p.id !== r.l.id) && r.l.region !== cur.region);
    if(far) picks.push(far.l);
    else {
      const next = rows.find(r => picks.every(p => p.id !== r.l.id));
      if(next) picks.push(next.l);
    }
  }
  return picks.slice(0, 3);
}
function isChoiceSettled(s, v, o, c, now){
  if(c && c.readOnly) return false;
  const key = settleKeyFor(o, c, s, now);
  return !!(v.settlements && v.settlements[key]);
}
function settleKeyFor(o, c, s, now){
  if(o.kind === 'thread'){
    const stage = o.data && o.data.invalid ? 'revalidate' : ((o.data && o.data.stage) || 1);
    const tail = c.id === 'defer' ? (':' + now) : '';
    return 'act:thread:' + o.threadId + ':' + stage + ':' + c.id + tail;
  }
  return 'act:' + o.baseId + ':' + c.id + ':' + now;
}
function markSettled(v, key, now){
  if(!v.settlements) v.settlements = {};
  v.settlements[key] = now;
  const keys = Object.keys(v.settlements);
  if(keys.length > 240) keys.slice(0, keys.length - 240).forEach(k => { delete v.settlements[k]; });
}
function recordRefusal(s, v, key, reason, now){
  if(!v.refusals) v.refusals = {};
  v.refusals[key] = { at:now, reason:reason || '' };
  const keys = Object.keys(v.refusals);
  if(keys.length > 80){
    keys.sort((a, b) => Number(v.refusals[a].at || 0) - Number(v.refusals[b].at || 0));
    keys.slice(0, keys.length - 80).forEach(k => { delete v.refusals[k]; });
  }
}
function snooze(s, v, key, months, now){
  if(!v.snoozed) v.snoozed = {};
  v.snoozed[key] = now + Math.max(1, Math.round(Number(months) || 6));
  const keys = Object.keys(v.snoozed);
  if(keys.length > 60){
    keys.sort((a, b) => Number(v.snoozed[a] || 0) - Number(v.snoozed[b] || 0));
    keys.slice(0, keys.length - 60).forEach(k => { delete v.snoozed[k]; });
  }
}
function actionOffers(s, v, now){
  const out = [];
  const ageM = ageMonthsOf(s);
  const loc = currentLocObj(s);
  const push = (baseId, kind, title, summary, choices, meta) => {
    meta = meta || {};
    out.push(offerBase(s, v, kind, baseId, title, summary, choices, Object.assign({
      id:'offer:' + baseId + ':' + now, relevance:1.2, urgency:0.4, freshness:1, source:'action', data:meta.data || {}
    }, meta)));
  };
  push('action:rest', 'action', '歇一歇，过些安静日子', '不接新事，也不理会外面的风声，只把眼前的日子过稳。', [
    choice('rest', '安稳歇一个月', 1, { gainsHint:'心境平和', costsHint:'1 个月' }),
    choice('rest_year', '静养一年', 12, { gainsHint:'心境平和 · 岁月流转', costsHint:'12 个月' })
  ], { relevance:1.0, urgency:0.2, data:{ actionId:'rest' } });
  push('action:observe', 'action', '看看身边的世界', '走到门口或街角，看看最近的人事与节气。', [
    choice('observe_world', '留心看一圈，记下变化', 1, { gainsHint:'悟性 +1 · 心思细', costsHint:'1 个月' }),
    choice('observe_quiet', '只是安静坐一会儿', 1, { gainsHint:'心魔 -1', costsHint:'1 个月' })
  ], { relevance:1.1, urgency:0.3, data:{ actionId:'observe' } });
  push('action:family', 'action', '陪家里人吃顿饭', '灶上有热气，屋里有人说话。', [
    choice('family_meal', '陪家里人吃顿饭，听他们说些琐事', 1, { gainsHint:'心魔 -1 · 念家', costsHint:'1 个月' }),
    choice('family_listen', '听长辈讲从前的旧事', 1, { gainsHint:'悟性 +1 · 念家', costsHint:'1 个月' })
  ], { relevance:1.4, urgency:0.5, data:{ actionId:'family' } });
  if(ageM >= 36 && ageM < 144){
    push('action:help_home', 'action', '帮家里搭把手', '家里的活计做不完，你也能顶上一些。', [
      choice('help_shop', '帮着看铺子、搬货', 2, { gainsHint:'灵石 +3 · 念家', costsHint:'2 个月' }),
      choice('help_field', '下地或上山做活', 2, { gainsHint:'灵石 +2 · 药草 +1', costsHint:'2 个月' })
    ], { relevance:1.5, urgency:0.6, data:{ actionId:'help_home' } });
  }
  const origin = v.origin || buildOriginSnapshot(s);
  const famFeature = OPEN03_FAMILY_FEATURE[origin.familyId] || 'customCraft';
  const learnChoices = [];
  if(!v.learned || !v.learned.learn_family) learnChoices.push(choice('learn_family', '跟着家里学一门手艺', 6, { gainsHint:featureName(famFeature) + ' · 手艺人', costsHint:'6 个月' }));
  if(!v.learned || !v.learned.learn_school) learnChoices.push(choice('learn_school', '开蒙读书，学着数息观命', 6, { gainsHint:'修行页 · 命理 · 悟性 +2', costsHint:'6 个月' }));
  if(!v.learned || !v.learned.learn_road) learnChoices.push(choice('learn_road', '跟着货郎认下第一条远路', 6, { gainsHint:'远行 · 行囊 · 识路', costsHint:'6 个月' }));
  if(ageM >= 36 && learnChoices.length){
    push('action:learn', 'action', '学一样安身立命的本事', '趁年轻学些东西，往后遇到事情也有个倚仗。', learnChoices, { relevance:2.0, urgency:0.8, data:{ actionId:'learn' } });
  }
  if(ageM >= 72 || (v.learned && v.learned.learn_school)){
    push('action:cultivate', 'action', '吐纳修行', '找个清静处，把呼吸放缓。', [
      choice('cult_gentle', '静坐吐纳一个时辰', 1, { gainsHint:'修为增长 · 气息沉静', costsHint:'1 个月' }),
      choice('cult_breath', '只调息，不急着进境', 1, { gainsHint:'悟性 +1 · 心魔 -2', costsHint:'1 个月' })
    ], { relevance:1.8, urgency:0.6, data:{ actionId:'cultivate' } });
  }
  if(ageM >= 144){
    push('action:work', 'action', '做一份营生', '凭力气或手艺换些灵石，也能认识些人。', [
      choice('work_shop', '在铺面里帮工、跑腿', 3, { gainsHint:'灵石 +12~20 · 行商 · 勤恳', costsHint:'3 个月' }),
      choice('work_field', '去田里或药圃做活', 3, { gainsHint:'灵石 +8~13 · 药草 +1 · 灵田', costsHint:'3 个月' })
    ], { relevance:1.9, urgency:0.8, data:{ actionId:'work' } });
    push('action:homestead', 'action', '置一处安身的小院', '把日子安顿下来，或者闭门读些旧书。', [
      choice('home_settle', '置一处小院，开垦药圃', 6, { gainsHint:'居所 · 灵田 · 隐居自给', costsHint:'灵石 · 6 个月' }),
      choice('home_read', '闭门读书，整理见闻', 3, { gainsHint:'悟性 +1 · 心魔 -3 · 沉静', costsHint:'3 个月' })
    ], { relevance:2.1, urgency:0.8, data:{ actionId:'homestead' } });
  }
  if(ageM >= 96){
    const dests = destinationsFor(s, ageM);
    const travelChoices = dests.map(l => {
      const route = routeInfoSafe(s, s.currentLoc, l.id);
      const months = clamp(Number(route.months) || 2, 1, 6);
      return choice('travel_' + l.id, '前往' + l.name, months, { gainsHint:'抵达' + l.name + (route.crossRegion ? ' · 跨域' : '') + ' · 识路', costsHint:months + ' 个月' });
    });
    if(travelChoices.length){
      push('action:travel', 'action', '收拾行囊，去别处看看', '路就在脚下，远近都由自己挑。', travelChoices, { relevance:1.9, urgency:0.7, data:{ actionId:'travel' } });
    }
  }
  if(ageM >= 72){
    const socialChoices = [choice('social_neighbor', '和邻里街坊说说话', 1, { gainsHint:'人情 · 合群', costsHint:'1 个月' })];
    const known = knownNpcs(s);
    if(known.length){
      const npc = known[Math.floor(unit(v.seed, 'social:' + now) * known.length) % known.length];
      socialChoices.unshift(choice('social_visit', '去探望' + npc.name, 1, { gainsHint:'故人情谊 +5', costsHint:'1 个月' }));
    }
    push('action:social', 'action', '与人来往', '人情是走出来的。', socialChoices, { relevance:1.6, urgency:0.5, data:{ actionId:'social' } });
  }
  if(ageM >= 192){
    const feats = Array.isArray(loc.features) ? loc.features : [];
    if(s.sect || (loc.faction && loc.faction !== 'none' && loc.faction !== 'dynasty') || feats.indexOf('sect') >= 0){
      push('action:faction', 'action', '与一方势力打交道', '有人递话，也有人观望。', [
        choice('faction_help', '替他们办一件差事', 3, { gainsHint:'灵石 +16 · 名望 · 江湖气', costsHint:'气血 -2 · 3 个月' }),
        choice('faction_mediate', '只居中传话，不偏帮', 2, { gainsHint:'悟性 +1 · 人情', costsHint:'2 个月' }),
        choice('faction_skip', '不趟浑水', 1, { gainsHint:'心魔 -1', costsHint:'1 个月' })
      ], { relevance:1.9, urgency:0.7, data:{ actionId:'faction' } });
    }
  }
  if(ageM >= 72){
    push('action:seek', 'action', '主动寻一条线索', '旧闻、残页、旁人的一句闲话，都可能牵出一件事。', [
      choice('seek_lead', '去旧书摊和老人那里打听', 1, { gainsHint:'一条线索 · 悟性 +1 · 好奇', costsHint:'1 个月' }),
      choice('seek_ask', '托相识的人帮忙留意', 1, { gainsHint:'一条线索 · 人情', costsHint:'1 个月' })
    ], { relevance:1.7, urgency:0.5, data:{ actionId:'seek' } });
  }
  const pastThreads = (v.threads || []).filter(th => th && OPEN03_CLOSED_STATUS.indexOf(th.status) >= 0).slice(-2).reverse();
  if(pastThreads.length){
    const rvChoices = pastThreads.map(th => choice('revisit_' + th.id, '回访：' + th.title, 0, { gainsHint:'只读回看', readOnly:true }));
    rvChoices.push(choice('revisit_footprints', '翻看自己的足迹', 0, { gainsHint:'只读回看', readOnly:true }));
    push('action:revisit', 'action', '回看旧事', '已经落定的事，可以再读一遍，不会再结算一次。', rvChoices, { relevance:1.0, urgency:0.2, data:{ actionId:'revisit' } });
  }
  const topicChoices = OPEN03_TOPICS.map(t => choice('topic_' + t.id, '专题：' + t.label, 0, { gainsHint:t.desc }));
  topicChoices.push(choice('topic_none', '不设专题，随缘过日子', 0, { gainsHint:'清闲自在' }));
  push('action:topic', 'action', v.topic ? '换一个专题' : '给自己定一个专题', '专题不是主线，只是你近来想多留意的事；随时可以换，也可以不设。', topicChoices, { relevance:2.2, urgency:0.6, data:{ actionId:'topic' } });
  return out;
}
function legacyPausedOffers(s, v, now){
  if(!(v.mode === 'legacy' && v.saga && v.saga.status === 'paused')) return [];
  const saga = SAGA_BY_ID[v.saga.sagaId];
  const stage = saga ? getStage(saga, v.saga.stageId) : null;
  const title = '旧传奇暂存 · ' + (saga ? saga.name : '旧日剧本');
  const summary = '旧日人生剧本停在「' + (stage ? stage.title : '中途') + '」。你可以继续、保持暂存，或退出旧传奇按自己的心意过日子；旧回响、真相、能力与已获结局都会保留。';
  return [offerBase(s, v, 'legacy', 'legacy:paused', title, summary, [
    choice('resume', '继续旧传奇', 0, { gainsHint:'续上旧日那一页' }),
    choice('keep', '保持暂存', 0, { gainsHint:'先不动它' }),
    choice('exit', '退出旧传奇', 0, { gainsHint:'此后自由生活 · 保留旧日所得' })
  ], { id:'offer:legacy:paused:' + now, relevance:5, urgency:5, freshness:1, source:'legacy', data:{ sagaId:v.saga.sagaId, stageId:v.saga.stageId } })];
}
function oldOffers(s, v, now){
  const st = s.v55Story;
  if(!st || !Array.isArray(st.offered) || !st.offered.length) return [];
  const out = [];
  st.offered.forEach(row => {
    if(!row) return;
    if(v.refusals && (v.refusals['old:' + row.key] || (OPEN03_EVENT_GROUPS[row.eventId] && v.refusals['group:' + OPEN03_EVENT_GROUPS[row.eventId]]))) return;
    if(v.snoozed && (v.snoozed['old:' + row.key] || 0) > now) return;
    const info = oldOfferInfo(s, row);
    if(!info) return;
    if(info.ageCheck && (ageMonthsOf(s) < info.ageCheck[0] || ageMonthsOf(s) > info.ageCheck[1])) return;
    if(info.availability === false) return;
    out.push(offerBase(s, v, 'old', 'old:' + row.key, info.title, info.text, [
      choice('engage', '循着这件事走去', 0, { gainsHint:'展开旧事' }),
      choice('defer', '暂缓半年', 0, { gainsHint:'半年后再看' }),
      choice('refuse', '不再理会这件事', 0, { gainsHint:'不再来扰', refuse:true })
    ], {
      id:'offer:old:' + row.key + ':' + now, relevance:3.2, urgency:2.4, freshness:1, source:'oldQueue',
      data:{ rowKey:row.key, eventId:row.eventId, meta:row.meta || {}, v10:info.v10 || null }
    }));
  });
  return out;
}
function oldOfferInfo(s, row){
  const meta = row.meta || {};
  if(row.eventId === 'v10_story_event'){
    if(meta.v10Kind === 'event'){
      const e = EVENT_BY_ID[meta.eventId];
      if(!e) return null;
      if(v_hasSeenEvent(s, meta.eventId)) return null;
      return { title:e.title, text:String(e.text || '').slice(0, 150), v10:meta, ageCheck:e.age || null };
    }
    if(meta.v10Kind === 'saga'){
      const saga = SAGA_BY_ID[meta.sagaId];
      const stage = saga ? getStage(saga, meta.stageId) : null;
      if(!saga || !stage) return null;
      return { title:stage.title, text:String(stage.text || '').slice(0, 150), v10:meta };
    }
    return null;
  }
  const ev = (window.V55Story && V55Story.EVENTS) ? V55Story.EVENTS[row.eventId] : null;
  if(!ev) return null;
  let available = true;
  try { if(typeof V55Story.eventAvailable === 'function') available = !!V55Story.eventAvailable(s, ev, meta); } catch(_){ available = true; }
  if(!available) return null;
  let text = '';
  try { text = typeof ev.text === 'function' ? ev.text(s, meta) : ev.text; } catch(_){ text = ev.text || ''; }
  return { title:ev.title || '旧事', text:String(text || '').slice(0, 150), ageCheck:[ev.ageMin || 0, ev.ageMax || 999999] };
}
function v_hasSeenEvent(s, eventId){
  const v = s && s.v10Story;
  return !!(v && Array.isArray(v.seenEventIds) && v.seenEventIds.indexOf(eventId) >= 0);
}
function contentModule(){
  try { return window.CYOpen && window.CYOpen.content && typeof window.CYOpen.content.list === 'function' ? window.CYOpen.content : null; } catch(_){ /* 忽略 */ }
  return null;
}
function contentCtx(s, v, now){
  const loc = currentLocObj(s);
  return {
    s, month:now, ageMonths:ageMonthsOf(s), ageYears:ageYearsOf(s),
    placeId:loc.id, location:loc, region:loc.region, season:seasonIdOf(s), worldId:worldIdOf(s),
    traits:(v.traits || []).filter(t => t && t.active !== false).map(t => t.id),
    topic: v.topic ? v.topic.id : '',
    threads:(v.threads || []).filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0).map(th => ({ id:th.id, title:th.title, status:th.status, actorIds:(th.actorIds || []).slice() })),
    promises:(v.promises || []).filter(p => p && p.status === 'open').map(p => ({ id:p.id, label:p.label, dueAt:p.dueAt })),
    flags: v.flags || {}
  };
}
function bindContentRoles(s, v, item, ctx){
  const roles = {};
  const known = knownNpcs(s);
  const npc = known.length ? known[0] : null;
  const loc = currentLocObj(s);
  const raw = item && item.roles;
  const names = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' ? Object.keys(raw) : []);
  names.forEach(r => {
    const name = typeof r === 'string' ? r : (r && (r.name || r.id)) || '';
    if(!name) return;
    if(/place|loc|site/i.test(name)) roles[name] = { id:loc.id, name:loc.name, region:loc.region };
    else if(/npc|actor|person|friend/i.test(name)) roles[name] = npc ? { id:npc.id, name:npc.name, alive:npc.alive !== false } : { id:'', name:'一位路人', alive:false };
    else if(/self|player|you/i.test(name)) roles[name] = { id:'self', name:s.name || '你' };
    else roles[name] = { id:'', name:'' };
  });
  return roles;
}
function condOk(s, v, cond){
  if(cond == null) return true;
  if(Array.isArray(cond)) return cond.every(c => condOk(s, v, c));
  if(typeof cond === 'function'){ try { return !!cond(s, v); } catch(_){ return false; } }
  if(typeof cond === 'string'){
    const key = cond;
    if(v.topic && v.topic.id === key) return true;
    if(hasTrait(s, key)) return true;
    if(v.flags && v.flags[key]) return true;
    if(s.v55Story && s.v55Story.causal && s.v55Story.causal[key]) return true;
    if(s.flags && s.flags[key]) return true;
    return false;
  }
  if(typeof cond !== 'object') return true;
  const loc = currentLocObj(s);
  if(cond.all && !cond.all.every(c => condOk(s, v, c))) return false;
  if(cond.any && !cond.any.some(c => condOk(s, v, c))) return false;
  if(cond.not && condOk(s, v, cond.not)) return false;
  const ageM = ageMonthsOf(s);
  const ageY = Math.floor(ageM / 12);
  if(cond.ageMin != null && ageM < Number(cond.ageMin)) return false;
  if(cond.ageMax != null && ageM > Number(cond.ageMax)) return false;
  if(cond.ageYearsMin != null && ageY < Number(cond.ageYearsMin)) return false;
  if(cond.ageYearsMax != null && ageY > Number(cond.ageYearsMax)) return false;
  if(cond.placeId && cond.placeId !== loc.id) return false;
  if(cond.place && cond.place !== loc.id && cond.place !== loc.name) return false;
  if(cond.notPlace && (cond.notPlace === loc.id || cond.notPlace === loc.name)) return false;
  if(cond.region && cond.region !== loc.region) return false;
  if(cond.season && cond.season !== seasonIdOf(s)) return false;
  if(cond.worldId && cond.worldId !== worldIdOf(s)) return false;
  if(cond.trait && !hasTrait(s, cond.trait)) return false;
  if(cond.notTrait && hasTrait(s, cond.notTrait)) return false;
  if(cond.flag && !(v.flags && v.flags[cond.flag])) return false;
  if(cond.notFlag && v.flags && v.flags[cond.notFlag]) return false;
  if(cond.topic && (!v.topic || v.topic.id !== cond.topic)) return false;
  if(cond.minStones != null && (Number(s.stones) || 0) < Number(cond.minStones)) return false;
  if(cond.minInsight != null && (Number(s.insight) || 0) < Number(cond.minInsight)) return false;
  if(cond.bagMin && typeof cond.bagMin === 'object'){
    if(Object.keys(cond.bagMin).some(k => ((s.bag && Number(s.bag[k])) || 0) < Number(cond.bagMin[k]))) return false;
  }
  if(cond.actorAlive && !aliveNpcs(s).some(n => n.id === cond.actorAlive)) return false;
  if(cond.actorId && !findNpc(s, cond.actorId)) return false;
  if(cond.actorMet){
    const n = findNpc(s, cond.actorMet);
    if(!n || n.alive === false || !(n.met || n.storyKey)) return false;
  }
  if(cond.openThread && !(v.threads || []).some(th => th && th.templateId === cond.openThread && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0)) return false;
  return true;
}
function contentOffers(s, v, now){
  const CM = contentModule();
  if(!CM) return [];
  let list = [];
  try { list = CM.list(s, contentCtx(s, v, now)) || []; } catch(_){ list = []; }
  if(!Array.isArray(list) || !list.length) return [];
  const out = [];
  list.forEach(item => {
    if(!item || !item.id) return;
    if(v.refusals && v.refusals['content:' + item.id]) return;
    if(v.snoozed && (v.snoozed['content:' + item.id] || 0) > now) return;
    const seen = v.contentSeen && v.contentSeen[item.id];
    if(seen && Number(item.cooldown || 0) > 0 && now - Number(seen.at || seen) < Number(item.cooldown)) return;
    if(!condOk(s, v, item.requires)) return;
    if(item.excludes && condOk(s, v, item.excludes)) return;
    const ctx = contentCtx(s, v, now);
    ctx.roles = bindContentRoles(s, v, item, ctx);
    let rendered = null;
    try {
      if(typeof CM.render === 'function'){
        const rr = CM.render(s, item.id, ctx);
        if(typeof rr === 'string') rendered = { body:rr };
        else if(rr && typeof rr === 'object') rendered = rr;
      }
    } catch(_){ rendered = null; }
    const title = (rendered && rendered.title) || item.title || item.id;
    const body = (rendered && rendered.body) || item.body || item.summary || '';
    const rawChoices = (rendered && Array.isArray(rendered.choices) && rendered.choices.length) ? rendered.choices : (item.choices || []);
    const choices = rawChoices.map((c, idx) => {
      const cid = c.id || ('c' + idx);
      return choice(cid, c.label || '应下此事', c.months !== undefined ? Number(c.months) : 1, {
        costs:c.costs || [], requires:c.requires || [], gainsHint:c.gainsHint || '', costsHint:c.costsHint || '',
        refuse:/refuse|decline|拒绝|离开/.test(cid)
      });
    });
    if(!choices.length) return;
    out.push(offerBase(s, v, 'content', 'content:' + item.id, title, String(body).slice(0, 160), choices, {
      id:'offer:content:' + item.id + ':' + now, relevance:3.0, urgency:2.0, freshness:1, source:'content',
      actorIds:ctx.roles ? Object.keys(ctx.roles).map(k => ctx.roles[k].id).filter(id => id && id !== 'self') : [],
      data:{ contentId:item.id, item:item, roles:ctx.roles || {} }
    }));
  });
  return out;
}
function threadChoicesFor(s, v, th, now){
  const out = [];
  const add = (id, label, months, opts) => out.push(choice(id, label, months, opts || {}));
  if(th.status === 'investigate'){
    add('investigate_resolve', '查清并了结', 1, { gainsHint:'悟性 +1', costsHint:'1 个月' });
    add('let_go', '就此放下', 0, { gainsHint:'心境平和' });
    add('defer', '暂缓半年', 0, { gainsHint:'半年后再看' });
    add('refuse', '明确不再参与', 0, { gainsHint:'不再来扰', refuse:true });
    return out;
  }
  if(th.status === 'remedy'){
    add('remedy', '尽力补救', 2, { gainsHint:'了结此事', costsHint:'灵石 -5 · 2 个月' });
    add('let_go', '就此放下', 0, { gainsHint:'心境平和' });
    add('defer', '暂缓半年', 0, { gainsHint:'半年后再看' });
    add('refuse', '明确不再参与', 0, { gainsHint:'不再来扰', refuse:true });
    return out;
  }
  if(th.templateId === 'tpl_neighbor_promise'){
    add('help', '亲自把这桩托付办妥', 2, { gainsHint:'善缘 +3 · 心魔 -1 · 热心', costsHint:'2 个月' });
    add('others', '托可靠的人代为照看', 1, { gainsHint:'善缘 +1 · 了结', costsHint:'灵石 -5 · 1 个月' });
    add('give_up', '实在顾不上，放下这桩托付', 0, { gainsHint:'心魔 -1', costsHint:'善缘 -2' });
  } else if(th.templateId === 'tpl_friend_letter'){
    add('deliver', '亲自把信送到', 2, { gainsHint:'故人情谊 +8 · 悟性 +1 · 重情', costsHint:'2 个月' });
    add('send', '托驿使把信送去', 1, { gainsHint:'故人情谊 +4', costsHint:'灵石 -4 · 1 个月' });
    add('others', '请顺路的人代劳', 1, { gainsHint:'故人情谊 +2 · 了结', costsHint:'灵石 -6 · 1 个月' });
    add('give_up', '把信压在箱底', 0, { gainsHint:'心魔 -1', costsHint:'故人情谊 -2' });
  } else if(th.templateId === 'tpl_escort_goods'){
    const atTarget = th.targetLoc && s.currentLoc === th.targetLoc;
    if(atTarget){
      add('deliver', '交货结账', 1, { gainsHint:'灵石 +32 · 悟性 +1', costsHint:'交货 · 1 个月' });
    } else {
      const route = th.targetLoc ? routeInfoSafe(s, s.currentLoc, th.targetLoc) : { months:2 };
      const rm = clamp(Number(route.months) || 2, 1, 6);
      add('travel_deliver', '押货前往' + locNameById(th.targetLoc), rm, { gainsHint:'抵达目的地 · 跨域见闻', costsHint:'历时 ' + rm + ' 个月' });
      add('sell_here', '就地折价出手', 1, { gainsHint:'灵石 +18', costsHint:'货物脱手 · 1 个月' });
    }
    add('others', '托商队代送', 2, { gainsHint:'灵石 +24 · 了结', costsHint:'2 个月' });
    add('give_up', '弃货止损', 0, { gainsHint:'脱身', costsHint:'货物折损' });
  } else if(th.templateId === 'tpl_clue_lead'){
    add('follow', '循着线索走一趟', 1, { gainsHint:'悟性 +1 · 灵石 +5 · 好奇', costsHint:'1 个月' });
    add('ask_others', '托熟人去打听', 1, { gainsHint:'了结', costsHint:'灵石 -3 · 1 个月' });
    add('give_up', '把线索放下', 0, { gainsHint:'心境平和' });
  } else if(['investigate','remedy'].indexOf(th.status) >= 0){
    add('investigate_resolve', '查清并了结', 1, { gainsHint:'悟性 +1', costsHint:'1 个月' });
    add('remedy', '尽力补救', 2, { gainsHint:'了结此事', costsHint:'灵石 -5 · 2 个月' });
    add('let_go', '就此放下', 0, { gainsHint:'心境平和' });
  } else {
    add('let_go', '就此放下', 0, { gainsHint:'心境平和' });
  }
  add('defer', '暂缓半年', 0, { gainsHint:'半年后再看' });
  add('refuse', '明确不再参与', 0, { gainsHint:'不再来扰', refuse:true });
  return out;
}
function threadOffers(s, v, now){
  const out = [];
  (v.threads || []).forEach(th => {
    if(!th || OPEN03_ACTIVE_STATUS.indexOf(th.status) < 0) return;
    if(v.refusals && (v.refusals[th.templateId] || v.refusals['thread:' + th.id])) return;
    if(v.snoozed && (v.snoozed['thread:' + th.id] || 0) > now) return;
    const val = checkThreadValidity(s, th);
    if(!val.ok){
      out.push(offerBase(s, v, 'thread', 'thread:' + th.id, '变故 · ' + th.title, val.detail + '。旧日的情形已经变了，需要重新看一眼。', [
        choice('recheck', '去查清这件事的变故', 1, { gainsHint:'了解实情', costsHint:'1 个月' }),
        choice('let_go', '就此放下', 0, { gainsHint:'心境平和' }),
        choice('defer', '暂缓半年', 0, { gainsHint:'半年后再看' })
      ], {
        id:'offer:thread:' + th.id + ':revalidate', threadId:th.id, actorIds:(th.actorIds || []).slice(),
        relevance:4.2, urgency:4.5, freshness:1, source:'local', visibility:'known',
        data:{ threadId:th.id, invalid:true, cause:val.reason, detail:val.detail }
      }));
      return;
    }
    const choices = threadChoicesFor(s, v, th, now);
    const whereName = th.placeId ? locNameById(th.placeId) : locNameOf(s);
    out.push(offerBase(s, v, 'thread', 'thread:' + th.id, th.title, th.outcome || ('这件事还悬着，在' + whereName + '等你拿个主意。'), choices, {
      id:'offer:thread:' + th.id + ':' + (th.stage || 1), threadId:th.id, actorIds:(th.actorIds || []).slice(),
      relevance:4.0, urgency:4.0, freshness:1, source:'local', visibility:th.visibility || 'known',
      data:{ threadId:th.id, stage:th.stage || 1 }
    }));
  });
  return out;
}
function templateAvailable(s, v, tpl, now){
  if(!tpl) return false;
  if(v.refusals && (v.refusals[tpl.id] || (tpl.group && v.refusals['group:' + tpl.group]))) return false;
  if(v.snoozed && ((v.snoozed[tpl.id] || 0) > now)) return false;
  if(ageMonthsOf(s) < (tpl.ageMin || 0)) return false;
  const hist = v.offerHistory && v.offerHistory[tpl.id];
  if(hist && now - Number(hist.lastAt || 0) < (tpl.cooldown || 24)) return false;
  const active = (v.threads || []).filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0);
  if(active.length >= 5) return false;
  if(active.some(th => th.templateId === tpl.id)) return false;
  if(tpl.needsNpc && !knownNpcs(s).length) return false;
  if(tpl.requires){ try { if(!tpl.requires(s, v)) return false; } catch(_){ return false; } }
  return true;
}
function templateCtx(s, v, tpl, now){
  const loc = currentLocObj(s);
  const ctx = { now, loc, placeId:loc.id, actorIds:[], npc:null, targetLoc:null };
  if(tpl.actorKind === 'npc' || tpl.needsNpc){
    const list = knownNpcs(s);
    if(list.length){
      ctx.npc = list[Math.floor(unit(v.seed, 'npc:' + tpl.id + ':' + now) * list.length) % list.length];
      ctx.actorIds = [ctx.npc.id];
    }
  }
  if(tpl.pickTarget){
    const all = (window.V3 && V3.data && V3.data.LOCATIONS_V3) || [];
    const others = all.filter(l => l && l.id && l.id !== loc.id);
    if(others.length){
      const idx = Math.floor(unit(v.seed, 'target:' + tpl.id + ':' + now) * others.length) % others.length;
      ctx.targetLoc = others[idx];
    }
  }
  return ctx;
}
function templateOffers(s, v, now){
  if(!v.topic || !OPEN03_TOPIC_BY_ID[v.topic.id]) return [];
  const out = [];
  THREAD_TEMPLATES.filter(tpl => tpl.topicId === v.topic.id).forEach(tpl => {
    if(!templateAvailable(s, v, tpl, now)) return;
    const ctx = templateCtx(s, v, tpl, now);
    if(tpl.needsNpc && !ctx.npc) return;
    const title = typeof tpl.title === 'function' ? tpl.title(s, ctx) : tpl.title;
    const body = typeof tpl.text === 'function' ? tpl.text(s, ctx) : tpl.text;
    const choices = (tpl.choices || []).map(c => {
      const months = typeof c.months === 'function' ? c.months(s, ctx) : Number(c.months) || 0;
      const gainsHint = typeof c.gainsHint === 'function' ? c.gainsHint(s, ctx) : (c.gainsHint || '');
      const costsHint = typeof c.costsHint === 'function' ? c.costsHint(s, ctx) : (c.costsHint || '');
      return choice(c.id, c.label, months, { gainsHint, costsHint, refuse:!!c.refuse });
    });
    choices.push(choice('defer', '暂缓半年，改日再看', 0, { gainsHint:'半年后再看' }));
    out.push(offerBase(s, v, 'tpl', 'tpl:' + tpl.id, title, String(body || '').slice(0, 160), choices, {
      id:'offer:tpl:' + tpl.id + ':' + now, actorIds:ctx.actorIds, topicId:tpl.topicId,
      relevance:3.0, urgency:2.0, freshness:1, source:'local',
      data:{ templateId:tpl.id, placeId:ctx.placeId, targetLoc:ctx.targetLoc ? ctx.targetLoc.id : '', actorId:ctx.actorIds[0] || '' }
    }));
  });
  return out;
}
function worldOffers(s, v, now){
  const L = legacyOf(s);
  if(!Array.isArray(L.worldThreads) || !L.worldThreads.length) return [];
  const seen = v.worldSeen || {};
  const out = [];
  L.worldThreads.slice(-3).reverse().forEach(w => {
    if(!w || !w.id || seen[w.id]) return;
    out.push(offerBase(s, v, 'world', 'world:' + w.id, '前世旧闻 · ' + w.title, w.outcome || '这件事在你前世落幕之后仍有余波。', [
      choice('listen', '听一听后来的消息', 0, { gainsHint:'只读旧闻', readOnly:true }),
      choice('dismiss', '不听了，过眼前的日子', 0, { gainsHint:'不再挂怀' })
    ], {
      id:'offer:world:' + w.id + ':' + now, relevance:1.4, urgency:0.4, freshness:1, source:'legacyWorld',
      data:{ worldThreadId:w.id }
    }));
  });
  return out;
}
function offers(s, opts){
  s = s || currentState();
  if(!s || !s.created || s.mortalDead) return [];
  const v = peekStory(s);
  if(!v) return [];
  const now = monthOf(s);
  const includeSettled = !!(opts && opts.includeSettled);
  const all = [];
  const seenIds = new Set();
  const pushOffer = o => { if(!o || !o.id || seenIds.has(o.id)) return; seenIds.add(o.id); all.push(o); };
  legacyPausedOffers(s, v, now).forEach(pushOffer);
  threadOffers(s, v, now).forEach(pushOffer);
  oldOffers(s, v, now).forEach(pushOffer);
  templateOffers(s, v, now).forEach(pushOffer);
  contentOffers(s, v, now).forEach(pushOffer);
  worldOffers(s, v, now).forEach(pushOffer);
  actionOffers(s, v, now).forEach(pushOffer);
  all.forEach(o => {
    o.choices = (o.choices || []).filter(c => includeSettled || !isChoiceSettled(s, v, o, c, now));
  });
  const list = all.filter(o => o.choices.length);
  list.forEach(o => { o.score = scoreOffer(s, v, o, now); });
  list.sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)));
  const limit = Math.max(1, Math.min(20, Number(opts && opts.limit) || 6));
  if(list.length <= limit) return list.map(o => clone(o));
  const actions = list.filter(o => o.kind === 'action');
  const others = list.filter(o => o.kind !== 'action');
  const actionQuota = limit >= 12
    ? Math.min(14, Math.max(8, actions.length))
    : Math.max(2, Math.ceil(limit / 2));
  const picked = actions.slice(0, Math.min(actions.length, actionQuota))
    .concat(others.slice(0, Math.max(0, limit - Math.min(actions.length, actionQuota))));
  picked.sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)));
  return picked.slice(0, limit).map(o => clone(o));
}

/* ---------- 执行动作 ---------- */
function actFail(reason){
  return { ok:false, reason:reason || '此刻做不成', text:reason || '此刻做不成', gains:[], changes:[], facts:[], months:0 };
}
function legacyOf(s){
  const L = s && s.v10Legacy;
  return L && typeof L === 'object' && !Array.isArray(L) ? L : {};
}
function removePendingV10Rows(s){
  try {
    const st = s.v55Story;
    if(!st) return;
    const isV10SagaRow = row => !!(row && row.meta && row.meta.v10Kind === 'saga');
    if(Array.isArray(st.pending)){
      st.pending = st.pending.filter(id => {
        const row = (st.scheduled || []).find(x => x.id === id);
        return !isV10SagaRow(row);
      });
    }
    if(Array.isArray(st.scheduled)) st.scheduled = st.scheduled.filter(row => !isV10SagaRow(row));
  } catch(_){ /* 忽略 */ }
}
function clearV10ActiveScene(s){
  try {
    if(!s || !s.mingTu || !s.mingTu.active) return;
    const D2 = window.V34Destiny;
    const sc = D2 && D2.SCENES ? D2.SCENES[s.mingTu.active] : null;
    const sid = String(s.mingTu.active || '');
    if((sc && (sc.storyEvent === 'v10_story_event' || sc.storyEvent === 'v55_story' || sc.storyEvent === 'v7_plot_event')) || sid.indexOf('v10_') === 0 || sid.indexOf('v55_') === 0){
      s.mingTu.active = null;
    }
  } catch(_){ /* 忽略 */ }
}
function legacyControl(s, action){
  s = s || currentState();
  const v = ensure(s);
  if(!s || !v) return { ok:false, reason:'尚未入世', text:'尚未入世', changes:[], facts:[], months:0 };
  const now = monthOf(s);
  if(action === 'resume'){
    if(!v.saga || !v.saga.sagaId) return actFail('没有可继续的旧传奇');
    const saga = SAGA_BY_ID[v.saga.sagaId];
    if(!saga) return actFail('旧传奇已缺失');
    let stageId = v.saga.stageId || firstStageId(saga);
    let stage = getStage(saga, stageId);
    let guard = 0;
    while(stage && stage.req && !checkReq(s, stage.req) && guard++ < 8){
      stageId = nextStageId(saga, stageId);
      stage = stageId ? getStage(saga, stageId) : null;
    }
    if(!stageId || !stage){ finishSaga(s, saga, {}); return { ok:true, text:'旧传奇已经走完最后一页。', gains:[], changes:[], facts:[], months:0 }; }
    v.mode = 'legacy';
    v.bound = true;
    v.saga.status = 'active';
    v.saga.stageId = stageId;
    delete v.saga.pausedAt;
    v.saga.pausedReason = '';
    v.legacyPaused = false;
    const key = 'v10:saga:resume:' + saga.id + ':' + stageId + ':' + now;
    const row = scheduleV10(s, v, { v10Kind:'saga', sagaId:saga.id, stageId, forced:true }, now, key);
    if(row){ try { if(window.V55Story && V55Story.tick) V55Story.tick(s, now); } catch(_){ /* 忽略 */ } }
    recordFootprint(s, { kind:'legacy', title:'续写旧传奇 · ' + saga.name, text:'旧日传奇从「' + stage.title + '」这一页继续。', cause:'玩家选择继续旧传奇' });
    recordHistory(s, v, { type:'legacyResume', sagaId:saga.id, stageId });
    return { ok:true, text:'旧传奇续上了「' + stage.title + '」。', gains:['旧传奇继续'], changes:[], facts:[makeFact(s, 'story.legacy.resume', { sagaId:saga.id, stageId }, [])], months:0 };
  }
  if(action === 'pause' || action === 'keep'){
    if(v.mode === 'legacy' && v.saga && v.saga.status === 'active'){
      v.saga.status = 'paused';
      v.saga.pausedAt = now;
      v.saga.pausedReason = '玩家暂存';
      removePendingV10Rows(s);
      clearV10ActiveScene(s);
      v.current = null;
      recordFootprint(s, { kind:'legacy', title:'暂存旧传奇', text:'你把旧日传奇合上，放在手边。', cause:'玩家选择暂存' });
      recordHistory(s, v, { type:'legacyPause', sagaId:v.saga.sagaId });
      return { ok:true, text:'旧传奇已暂存，随时可以再翻开。', gains:['旧传奇暂存'], changes:[], facts:[makeFact(s, 'story.legacy.pause', { sagaId:v.saga.sagaId }, [])], months:0 };
    }
    return { ok:true, text:'旧传奇仍停在原处。', gains:[], changes:[], facts:[], months:0 };
  }
  if(action === 'exit'){
    if(v.saga && v.saga.sagaId && ['active','paused'].indexOf(v.saga.status) >= 0){
      const saga = SAGA_BY_ID[v.saga.sagaId];
      const before = v.saga.status;
      v.saga.status = 'exited';
      v.saga.exitedAt = now;
      v.mode = 'free';
      v.bound = false;
      v.legacyPaused = false;
      removePendingV10Rows(s);
      clearV10ActiveScene(s);
      v.current = null;
      v.legacyExited = { sagaId:v.saga.sagaId, stageId:v.saga.stageId, at:now };
      recordFootprint(s, { kind:'legacy', title:'退出旧传奇 · ' + ((saga && saga.name) || ''), text:'你不再沿着旧日传奇走下去；旧回响、真相、能力与已获结局仍然留在身上。', cause:'玩家选择退出旧传奇' });
      recordHistory(s, v, { type:'legacyExit', sagaId:v.saga.sagaId, from:before });
      return { ok:true, text:'你退出了旧传奇，此后按自己的心意过日子；旧日所得都还留着。', gains:['退出旧传奇 · 保留旧日所得'], changes:[changeRecord('story.mode', before, 'free', '玩家退出旧传奇')], facts:[makeFact(s, 'story.legacy.exit', { sagaId:v.saga.sagaId }, [])], months:0 };
    }
    return actFail('没有可退出的旧传奇');
  }
  return actFail('未知操作');
}
function getOfferForAct(s, v, offerId){
  let list = offers(s, { limit:20, includeSettled:true });
  let hit = list.find(o => o.id === offerId || o.baseId === offerId);
  if(hit) return hit;
  list = offers(s, { limit:20 });
  return list.find(o => o.id === offerId || o.baseId === offerId) || null;
}
function recordThreadFootprint(s, title, text, cause, threadId, changes){
  recordFootprint(s, { kind:'thread', title:title, text:text, cause:cause, threadId:threadId || '', changes:changes || [] });
}
function applyTemplateChoice(s, v, tpl, c, ctx, now){
  const loc = ctx.loc;
  const npc = ctx.npc;
  const reqs = [];
  const gains = [];
  let text = '';
  let months = typeof c.months === 'function' ? c.months(s, ctx) : Number(c.months) || 0;
  let openThread = null;
  let threadTitle = tpl.title;
  let threadOutcome = '';
  const trait = (id, label, desc) => ({ key:'trait.add', trait:{ id:id, label:label, desc:desc }, reason:'自由人生：' + tpl.title });
  if(c.id === 'defer'){
    snooze(s, v, tpl.id, 6, now);
    return { ok:true, text:'你把这件事暂且记下，半年后再看。', gains:[], changes:[], facts:[], months:0, title:typeof tpl.title === 'function' ? tpl.title(s, ctx) : tpl.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.refuse){
    recordRefusal(s, v, tpl.id, '明确拒绝：' + tpl.title, now);
    if(tpl.group) recordRefusal(s, v, 'group:' + tpl.group, '明确拒绝同类机缘：' + tpl.title, now);
    recordFootprint(s, { kind:'refuse', title:'拒绝 · ' + tpl.title, text:'你明确没有接这件事。', cause:'明确拒绝' });
    return { ok:true, text:'你没有接这件事，它不会换个名目再来纠缠。', gains:['不再来扰'], changes:[], facts:[makeFact(s, 'story.refuse', { templateId:tpl.id, choiceId:c.id }, ctx.actorIds || [])], months:months, skipFootprint:true };
  }
  if(tpl.id === 'tpl_caravan_guide'){
    if(c.id === 'guide'){
      reqs.push({ key:'stones', delta:18, reason:'带路酬劳' }, { key:'insight', delta:1, reason:'识路见闻' }, trait('trait:roadwise', '识路', '走过几趟远路，知道哪里该慢、哪里能快。'), { key:'unlock.feature', id:'travel', via:'带商队走官道' });
      text = '你带着商队绕行官道，多走三天却避开了旧战场的塌陷。领队按约付了酬劳，临别时把沿途的岔路和渡口都指给你看。';
      gains.push('灵石 +18', '识路');
      threadOutcome = '稳妥把商队带到了下一个集镇。';
    } else {
      reqs.push({ key:'insight', delta:1, reason:'辨路' }, trait('trait:roadwise', '识路', '走过几趟远路，知道哪里该慢、哪里能快。'));
      text = '你只把商队送到前面岔口，把近路的坑洼和旧战场的方位说清。领队谢过你，车队按自己的判断上路。';
      gains.push('悟性 +1', '识路');
      threadOutcome = '送到岔口，把知道的都说了。';
    }
  } else if(tpl.id === 'tpl_escort_goods'){
    const target = ctx.targetLoc;
    reqs.push({ key:'stones', delta:15, reason:'定钱' }, { key:'bag.goods_escort', delta:1, reason:'押送的货物' }, trait('trait:roadwise', '识路', '走过几趟远路，知道哪里该慢、哪里能快。'), { key:'unlock.feature', id:'travel', via:'押货上路' });
    text = '你收下定钱，把货捆好，记下收货人的名字与' + (target ? target.name : '目的地') + '的方位。';
    gains.push('定钱 +15', '货物入囊');
    threadTitle = '押货去' + (target ? target.name : '邻镇');
    openThread = { status:'open', dueAt:now + 10, itemKey:'goods_escort', targetLoc:target ? target.id : '', placeOwner:loc.faction || '', stage:1 };
  } else if(tpl.id === 'tpl_market_stall'){
    if(c.id === 'stall'){
      if((s.bag && Number(s.bag.herb) || 0) > 0){
        reqs.push({ key:'bag.herb', delta:-1, reason:'卖出药草' }, { key:'stones', delta:14, reason:'卖药所得' }, { key:'unlock.feature', id:'market', via:'集市摆摊' }, trait('trait:diligent', '勤恳', '肯弯下腰做事，日子总不会太差。'));
        gains.push('灵石 +14', '行商');
        text = '你把行囊里的药草摆在摊角，帮着招呼客人，顺带卖了个不错的价钱。';
      } else {
        reqs.push({ key:'stones', delta:6, reason:'帮工酬劳' }, { key:'unlock.feature', id:'market', via:'集市帮工' }, trait('trait:diligent', '勤恳', '肯弯下腰做事，日子总不会太差。'));
        gains.push('灵石 +6', '行商');
        text = '你留在摊前搭把手，搬货、收钱、招呼客人。一天下来，摊主按日结了工钱，还教你看几样货的成色。';
      }
      threadOutcome = '在集市摊位上帮了一天工，摸到些行商的门道。';
    } else {
      reqs.push({ key:'insight', delta:1, reason:'看热闹' }, trait('trait:observant', '心思细', '肯留心看人看事，常能发现旁人忽略的细节。'));
      gains.push('悟性 +1');
      text = '你只在旁边看了一会儿：谁在压价，谁在急卖，谁只是来凑热闹。看着看着，心里也有了些数。';
      threadOutcome = '在集市看了一场人情往来。';
    }
  } else if(tpl.id === 'tpl_herb_cliff'){
    if(c.id === 'climb'){
      reqs.push({ key:'hp', delta:-2, reason:'攀崖擦伤' }, { key:'bag.herb', delta:3, reason:'采得药草' }, { key:'unlock.feature', id:'garden', via:'攀崖采药' }, trait('trait:herb_hand', '识药', '认得几味常见药草，知道什么时节采最好。'));
      gains.push('药草 +3', '识药');
      text = '你系好绳子，一点点攀上崖缝，把那丛叶片发亮的药草连根采下。下崖时手背擦破了皮，心里却踏实。';
      threadOutcome = '从山崖上采回一丛好药。';
    } else {
      reqs.push({ key:'insight', delta:1, reason:'看水土' }, trait('trait:herb_hand', '识药', '认得几味常见药草，知道什么时节采最好。'));
      gains.push('悟性 +1', '识药');
      text = '你没有急着上去，只蹲在崖下看水土、看日头，把药草的位置和绳痕记在心里。';
      threadOutcome = '记下了山崖药草的位置。';
    }
  } else if(tpl.id === 'tpl_tide_breath'){
    if(c.id === 'breath'){
      const qmax = qiMaxOf(s);
      const headroom = Math.max(0, qmax - (Number(s.qi) || 0));
      const delta = Math.min(headroom, Math.max(1, Math.round(qmax * 0.05)));
      if(delta > 0) reqs.push({ key:'qi', delta:delta, reason:'潮声吐纳' });
      reqs.push({ key:'insight', delta:1, reason:'潮声悟息' }, { key:'heartDemon', delta:-1, reason:'心境澄明' }, trait('trait:calm', '气息沉静', '吐纳久了，遇事先缓一口气。'));
      gains.push(delta > 0 ? '修为增长' : '修为已满', '悟性 +1', '心魔 -1');
      text = '你顺着潮声慢慢吸气、缓缓吐出，一周天下来，胸口那点郁气散了不少。';
      threadOutcome = '顺潮声吐纳了一周天。';
    } else if(c.id === 'gather'){
      reqs.push({ key:'bag.herb', delta:2, reason:'潮水推上来的药草' }, { key:'heartDemon', delta:-1, reason:'听潮静心' });
      gains.push('药草 +2', '心魔 -1');
      text = '你沿着岸边走了一趟，捡回几株被潮水推上来的药草，也顺手把搁浅的小鱼放回水里。';
      threadOutcome = '在潮线上捡回几株药草。';
    } else {
      reqs.push({ key:'heartDemon', delta:-2, reason:'听潮一夜' });
      gains.push('心魔 -2');
      text = '你只是坐在檐下听了一夜水声，什么也没做，天亮时心里松快了些。';
      threadOutcome = '听了一夜潮声。';
    }
  } else if(tpl.id === 'tpl_neighbor_promise'){
    if(c.id === 'promise_help'){
      const promiseId = 'pr_' + now + '_' + ((Number(v.promiseSeq) || 0) + 1);
      v.promiseSeq = (Number(v.promiseSeq) || 0) + 1;
      if(!Array.isArray(v.promises)) v.promises = [];
      v.promises.push({ id:promiseId, label:'邻里托付：照看门户、修补屋檐', status:'open', createdAt:now, dueAt:now + 8, threadId:'' });
      text = '你应下了这桩托付，把邻人说的门户、屋檐和几件琐事记在心上。事情不大，却得抽空去办。';
      gains.push('承诺 · 邻里托付');
      threadTitle = '邻里托付 · 照看门户';
      openThread = { status:'open', dueAt:now + 8, promiseId:promiseId, stage:1 };
      threadOutcome = '';
    } else {
      reqs.push({ key:'karma.good', delta:2, reason:'帮邻人办事' }, { key:'heartDemon', delta:-1, reason:'做件实事' }, trait('trait:kind_heart', '热心', '见人有难处，总愿意搭把手。'));
      gains.push('善缘 +2', '心魔 -1', '热心');
      text = '你当下就挽起袖子，把漏雨的屋檐补好，又替邻人看了半日门户。事情办完，心里踏实。';
      threadOutcome = '当下把邻里的托付办完了。';
    }
  } else if(tpl.id === 'tpl_faction_task'){
    const locFaction = loc.faction || (s.sect && s.sect.alignment) || 'neutral';
    const demonic = /demon|魔/.test(String(locFaction));
    if(c.id === 'serve'){
      reqs.push({ key:'stones', delta:16, reason:'差事酬劳' }, { key:'hp', delta:-2, reason:'办事劳顿' }, { key:demonic ? 'standing.demonic' : 'standing.righteous', delta:3, reason:'替一方办事' }, { key:'factionRel.' + String(locFaction), delta:4, reason:'势力人情' }, { key:'unlock.feature', id:'rep', via:'替一方势力办事' }, trait('trait:jianghu', '江湖气', '在势力之间走过一遭，说话做事多了几分分寸。'));
      gains.push('灵石 +16', '名望', '江湖气');
      text = '你替他们把差事办成了，虽费了些周折，但没落埋怨。管事的人按约付了酬劳，也记下你这份人情。';
      threadOutcome = '替一方势力办成了一件差事。';
    } else if(c.id === 'mediate'){
      reqs.push({ key:'insight', delta:1, reason:'居中传话' }, { key:'factionRel.' + String(locFaction), delta:2, reason:'居中传话' }, trait('trait:steady', '沉得住气', '遇事先听两边把话说完。'));
      gains.push('悟性 +1', '人情');
      text = '你没有偏帮哪一边，只把两边的意思原样带到。事情没立刻成，但两边都承你一份情。';
      threadOutcome = '居中替两边传了话。';
    } else {
      reqs.push({ key:'heartDemon', delta:-1, reason:'不趟浑水' });
      gains.push('心魔 -1');
      text = '你婉言推了这桩差事，转身走自己的路。浑水不趟，心里倒清静。';
      threadOutcome = '没有接势力的差事。';
    }
  } else if(tpl.id === 'tpl_old_ruin'){
    if(c.id === 'visit'){
      const target = ctx.targetLoc;
      if(target){
        reqs.push({ key:'world.currentLoc', set:target.id, reason:'前往旧院' }, { key:'hp', delta:-2, reason:'赶路磕碰' }, { key:'insight', delta:2, reason:'旧院见闻' }, { key:'bag.jade', delta:1, reason:'旧院玉料' }, { key:'unlock.feature', id:'explore', via:'寻访旧院' }, trait('trait:curious', '好奇', '愿意为半页残记多走一趟。'));
        gains.push('抵达' + target.name, '悟性 +2', '玉料 +1', '好奇');
        text = '你按残记找到' + target.name + '外的旧院，在塌了半边的院墙下翻出一块旧玉料。值不了大钱，却把残记里的故事续上了。';
      } else {
        reqs.push({ key:'insight', delta:2, reason:'旧院见闻' }, { key:'bag.jade', delta:1, reason:'旧院玉料' }, trait('trait:curious', '好奇', '愿意为半页残记多走一趟。'));
        gains.push('悟性 +2', '玉料 +1', '好奇');
        text = '你在城外找到那处旧院，在塌了半边的院墙下翻出一块旧玉料。值不了大钱，却把残记里的故事续上了。';
      }
      threadOutcome = '寻到一处旧院，拾回一块旧玉料。';
    } else {
      reqs.push({ key:'stones', delta:-5, reason:'打听旧闻' }, { key:'insight', delta:1, reason:'旧闻线索' }, trait('trait:curious', '好奇', '愿意为半页残记多走一趟。'));
      gains.push('悟性 +1', '好奇');
      text = '你请知情人喝了壶茶，问了半日。旧院的位置大致有了眉目，只是这一趟还得自己去走。';
      threadOutcome = '打听到旧院的大致方位。';
    }
  } else if(tpl.id === 'tpl_friend_letter'){
    const npcId = npc ? npc.id : '';
    if(c.id === 'accept'){
      text = '你把信收好，记下' + (npc ? npc.name : '故人') + '托付的事，想着抽空去问个明白。';
      gains.push('一桩牵挂');
      threadTitle = '故人所托 · 给' + (npc ? npc.name : '故人') + '的信';
      openThread = { status:'open', dueAt:now + 10, stage:1 };
    } else {
      if(npcId) reqs.push({ key:'npc.favor.' + npcId, delta:4, reason:'备礼回信' });
      reqs.push({ key:'stones', delta:-4, reason:'备礼' });
      text = '你当下备了份薄礼，写了回信，托人带去给' + (npc ? npc.name : '故人') + '。';
      gains.push('故人情谊 +4');
      threadOutcome = '当下备礼回了信。';
    }
  } else {
    return actFail('这件事暂时没有着落');
  }
  const feasible = reqsFeasible(s, reqs);
  if(!feasible.ok) return actFail(feasible.reason);
  const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'自由人生：' + tpl.title }) : { ok:true, changes:[] };
  if(!res.ok) return actFail(res.msg || '结算失败');
  if(!Array.isArray(v.offerHistory)) v.offerHistory = {};
  v.offerHistory[tpl.id] = { lastAt:now, count:((v.offerHistory[tpl.id] && v.offerHistory[tpl.id].count) || 0) + 1 };
  const thread = newThread(s, v, { id:tpl.id, topicId:tpl.topicId, title:threadTitle, dueMonths:tpl.dueMonths }, now, ctx, openThread || {});
  if(openThread){
    thread.status = openThread.status || 'open';
    if(openThread.dueAt) thread.dueAt = openThread.dueAt;
    if(openThread.itemKey) thread.itemKey = openThread.itemKey;
    if(openThread.targetLoc) thread.targetLoc = openThread.targetLoc;
    if(openThread.promiseId){
      thread.promiseId = openThread.promiseId;
      const pr = (v.promises || []).find(p => p && p.id === openThread.promiseId);
      if(pr) pr.threadId = thread.id;
    }
    if(openThread.placeOwner) thread.placeOwner = openThread.placeOwner;
    if(openThread.stage) thread.stage = openThread.stage;
    thread.choiceId = c.id;
  } else {
    thread.status = 'resolved';
    thread.resolvedAt = now;
    thread.outcome = threadOutcome || text;
    thread.outcomeCause = '在' + loc.name + '选择「' + c.label + '」';
    thread.choiceId = c.id;
  }
  addThread(s, v, thread);
  recordThreadFootprint(s, tpl.title + ' · ' + c.label, text, '在' + loc.name + '选择「' + c.label + '」', thread.id, res.changes);
  recordHistory(s, v, { type:'template', templateId:tpl.id, choiceId:c.id, threadId:thread.id });
  const facts = [makeFact(s, 'story.thread.' + (openThread ? 'opened' : 'resolved'), { threadId:thread.id, templateId:tpl.id, choiceId:c.id }, ctx.actorIds || [])];
  return { ok:true, text, gains, changes:res.changes, facts, months, title:typeof tpl.title === 'function' ? tpl.title(s, ctx) : tpl.title, choiceLabel:c.label, threadId:thread.id };
}
function applyThreadChoice(s, v, th, c, offer, now){
  const reqs = [];
  const gains = [];
  let text = '';
  let months = Number(c.months) || 0;
  let skipFootprint = false;
  const invalidData = offer && offer.data && offer.data.invalid ? offer.data : null;
  const resolveThread = (status, outcome, cause) => {
    th.status = status;
    th.outcome = outcome;
    th.outcomeCause = cause || th.outcomeCause || '';
    th.closedAt = now;
    if(th.promiseId){
      const pr = (v.promises || []).find(p => p && p.id === th.promiseId);
      if(pr && pr.status === 'open'){
        pr.status = status === 'resolved' ? 'kept' : status === 'others' ? 'released' : status === 'natural_end' || status === 'let_go' ? 'released' : 'broken';
        pr.closedAt = now;
        pr.closeCause = outcome || cause || status;
      }
    }
  };
  if(c.id === 'defer'){
    snooze(s, v, 'thread:' + th.id, 6, now);
    return { ok:true, text:'你把这件事暂且记下，半年后再看。', gains:[], changes:[], facts:[], months:0, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(invalidData && c.id === 'recheck'){
    const val = checkThreadValidity(s, th);
    const cause = val.ok ? invalidData.cause : val.reason;
    const detail = val.ok ? invalidData.detail : val.detail;
    if(OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0) transitionThread(s, v, th, cause || 'changed', detail || '情形有变', now);
    else if(!th.outcomeCause) th.outcomeCause = cause + '：' + detail;
    return { ok:true, text:(th.outcome || '你查清了变故的缘由，这件事只能查清或放下。'), gains:['了解实情'], changes:[], facts:[makeFact(s, 'story.thread.rechecked', { threadId:th.id, cause:cause || '' }, th.actorIds || [])], months:1, title:'变故 · ' + th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(invalidData && c.id === 'let_go'){
    if(OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0) transitionThread(s, v, th, invalidData.cause || 'changed', invalidData.detail || '情形有变', now);
    th.status = 'natural_end';
    th.outcome = '你听说消息后，没有再去追问，让它随风过去。';
    th.outcomeCause = '主动放下（' + (invalidData.cause || 'changed') + '）';
    th.closedAt = now;
    recordThreadFootprint(s, '放下 · ' + th.title, th.outcome, th.outcomeCause, th.id, []);
    return { ok:true, text:th.outcome, gains:['心境平和'], changes:[], facts:[makeFact(s, 'story.thread.dropped', { threadId:th.id }, th.actorIds || [])], months:0, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'refuse'){
    recordRefusal(s, v, th.templateId, '明确拒绝：' + th.title, now);
    if(th.templateId) recordRefusal(s, v, 'thread:' + th.id, '明确拒绝此牵挂', now);
    const grp = (THREAD_TEMPLATE_BY_ID[th.templateId] || {}).group;
    if(grp) recordRefusal(s, v, 'group:' + grp, '明确拒绝同类牵挂：' + th.title, now);
    resolveThread('abandoned', '你明确不再参与这件事，它不会再来找你。', '明确拒绝');
    recordThreadFootprint(s, '拒绝 · ' + th.title, th.outcome, '明确拒绝', th.id, []);
    return { ok:true, text:th.outcome, gains:['不再来扰'], changes:[], facts:[makeFact(s, 'story.refuse', { threadId:th.id, templateId:th.templateId, choiceId:c.id }, th.actorIds || [])], months:0, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'give_up'){
    let outcome = '你放下了这件事。';
    let cause = '主动放下';
    if(th.templateId === 'tpl_neighbor_promise'){
      reqs.push({ key:'karma.good', delta:-2, reason:'没能顾上托付' });
      outcome = '你实在顾不上，登门说了声抱歉，把托付退了回去。心里有些过意不去。';
      gains.push('心魔 -1');
    } else if(th.templateId === 'tpl_friend_letter'){
      const npcId = (th.actorIds || [])[0];
      if(npcId) reqs.push({ key:'npc.favor.' + npcId, delta:-2, reason:'把信压在箱底' });
      outcome = '你把信压在箱底，后来渐渐忘了。再想起时，已经不好再提。';
    } else if(th.templateId === 'tpl_escort_goods'){
      if((s.bag && Number(s.bag.goods_escort) || 0) > 0) reqs.push({ key:'bag.goods_escort', delta:-1, reason:'弃货止损' });
      outcome = '你不再等下去，把货就地折价散了出去。亏了些本钱，也算脱了身。';
    } else if(th.templateId === 'tpl_clue_lead'){
      outcome = '你把线索放下，没有再追。旧闻仍旧只是旧闻。';
    } else {
      outcome = '你放下了这件事。';
    }
    const feas = reqsFeasible(s, reqs);
    if(!feas.ok) return actFail(feas.reason);
    const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'放下牵挂：' + th.title }) : { ok:true, changes:[] };
    if(!res.ok) return actFail(res.msg || '结算失败');
    resolveThread('abandoned', outcome, cause);
    recordThreadFootprint(s, '放下 · ' + th.title, outcome, cause, th.id, res.changes);
    return { ok:true, text:outcome, gains, changes:res.changes, facts:[makeFact(s, 'story.thread.dropped', { threadId:th.id, choiceId:c.id }, th.actorIds || [])], months:0, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'others'){
    let outcome = '你把这件事托给了可靠的人，后来听说已经办妥。';
    if(th.templateId === 'tpl_neighbor_promise'){
      reqs.push({ key:'stones', delta:-5, reason:'谢邻人代为照看' }, { key:'karma.good', delta:1, reason:'托人办妥' });
      outcome = '你托了可靠的邻人代为照看，又添了五灵石作谢礼。事情办妥，你心里也松快。';
      gains.push('善缘 +1', '了结');
    } else if(th.templateId === 'tpl_friend_letter'){
      const npcId = (th.actorIds || [])[0];
      if(npcId) reqs.push({ key:'npc.favor.' + npcId, delta:2, reason:'托人送信' });
      reqs.push({ key:'stones', delta:-6, reason:'托人盘缠' });
      outcome = '你请顺路的人把信带去，添了盘缠。后来听说信到了，只是晚了些。';
      gains.push('故人情谊 +2', '了结');
    } else if(th.templateId === 'tpl_escort_goods'){
      if((s.bag && Number(s.bag.goods_escort) || 0) > 0) reqs.push({ key:'bag.goods_escort', delta:-1, reason:'托商队代送' });
      reqs.push({ key:'stones', delta:24, reason:'商队代送分成' });
      outcome = '你把货托给另一支熟路的商队代送，分了些利，也省了脚力。后来听说货已交到。';
      gains.push('灵石 +24', '了结');
    } else if(th.templateId === 'tpl_clue_lead'){
      reqs.push({ key:'stones', delta:-3, reason:'托熟人打听' });
      outcome = '你托熟人去打听，过了些日子听到回话，事情算是有了着落。';
      gains.push('了结');
    }
    const feas = reqsFeasible(s, reqs);
    if(!feas.ok) return actFail(feas.reason);
    const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'托人办理：' + th.title }) : { ok:true, changes:[] };
    if(!res.ok) return actFail(res.msg || '结算失败');
    resolveThread('others', outcome, '托他人办理');
    recordThreadFootprint(s, '他人了结 · ' + th.title, outcome, '托他人办理', th.id, res.changes);
    return { ok:true, text:outcome, gains, changes:res.changes, facts:[makeFact(s, 'story.thread.others', { threadId:th.id, choiceId:c.id }, th.actorIds || [])], months:months, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'let_go'){
    resolveThread('natural_end', '你放下这件事，让它随风而去。', '主动放下');
    recordThreadFootprint(s, '放下 · ' + th.title, th.outcome, '主动放下', th.id, []);
    return { ok:true, text:th.outcome, gains:['心境平和'], changes:[], facts:[makeFact(s, 'story.thread.dropped', { threadId:th.id, choiceId:c.id }, th.actorIds || [])], months:0, title:th.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'help'){
    reqs.push({ key:'karma.good', delta:3, reason:'办妥邻里托付' }, { key:'heartDemon', delta:-1, reason:'做件实事' }, { key:'trait.add', trait:{ id:'trait:kind_heart', label:'热心', desc:'见人有难处，总愿意搭把手。' }, reason:'办妥邻里托付' });
    text = '你抽空去了邻人家，把漏雨的屋檐补好，又替他们照看了门户。事情办妥，邻人连声道谢。';
    gains.push('善缘 +3', '心魔 -1');
    resolveThread('resolved', '亲自把邻里的托付办妥了。', '亲自办妥');
  } else if(c.id === 'deliver' && th.templateId === 'tpl_friend_letter'){
    const npcId = (th.actorIds || [])[0];
    if(npcId) reqs.push({ key:'npc.favor.' + npcId, delta:8, reason:'亲自送信' });
    reqs.push({ key:'insight', delta:1, reason:'送信见闻' }, { key:'trait.add', trait:{ id:'trait:warm_heart', label:'重情', desc:'答应故人的事，愿意多走几步路。' }, reason:'亲自送信' });
    text = '你亲自把信送到，又替故人把信里含糊的事问了个明白。故人留你喝了壶茶，说这份情记下了。';
    gains.push('故人情谊 +8', '悟性 +1', '重情');
    resolveThread('resolved', '亲自把故人的信送到，也把托付问明白了。', '亲自送达');
  } else if(c.id === 'send' && th.templateId === 'tpl_friend_letter'){
    const npcId = (th.actorIds || [])[0];
    if(npcId) reqs.push({ key:'npc.favor.' + npcId, delta:4, reason:'托驿使送信' });
    reqs.push({ key:'stones', delta:-4, reason:'驿使脚力' });
    text = '你备了回信和一点盘缠，托驿使把信送去。信到得慢些，但没有误事。';
    gains.push('故人情谊 +4');
    resolveThread('resolved', '托驿使把信送到了。', '托人送达');
  } else if(c.id === 'deliver' && th.templateId === 'tpl_escort_goods'){
    if(s.currentLoc !== th.targetLoc) return actFail('还没到交货的地方');
    if((s.bag && Number(s.bag.goods_escort) || 0) > 0) reqs.push({ key:'bag.goods_escort', delta:-1, reason:'交货' });
    reqs.push({ key:'stones', delta:32, reason:'送货尾款' }, { key:'insight', delta:1, reason:'走货见闻' }, { key:'trait.add', trait:{ id:'trait:roadwise', label:'识路', desc:'走过几趟远路，知道哪里该慢、哪里能快。' }, reason:'押货送达' });
    text = '你把货交到收货人手里，当面点清，结回了尾款。这一趟路没白走。';
    gains.push('灵石 +32', '悟性 +1');
    resolveThread('resolved', '把货送到了地头，结清尾款。', '亲自送达');
  } else if(c.id === 'travel_deliver' && th.templateId === 'tpl_escort_goods'){
    if(!th.targetLoc) return actFail('不知道要送去哪里');
    const route = routeInfoSafe(s, s.currentLoc, th.targetLoc);
    months = clamp(Number(route.months) || 2, 1, 6);
    reqs.push({ key:'world.currentLoc', set:th.targetLoc, reason:'押货前往' + locNameById(th.targetLoc) }, { key:'unlock.feature', id:'explore', via:'押货远行' }, { key:'trait.add', trait:{ id:'trait:roadwise', label:'识路', desc:'走过几趟远路，知道哪里该慢、哪里能快。' }, reason:'押货远行' });
    const feas = reqsFeasible(s, reqs);
    if(!feas.ok) return actFail(feas.reason);
    const res = applyChangeRequests(s, reqs, { reason:'押货前往' + locNameById(th.targetLoc) });
    if(!res.ok) return actFail(res.msg || '结算失败');
    th.stage = (Number(th.stage) || 1) + 1;
    th.dueAt = now + 6;
    th.lastTickMonth = 0;
    recordThreadFootprint(s, '押货远行 · ' + th.title, '你押着货一路走到' + locNameById(th.targetLoc) + '，只等交货结账。', '押货远行', th.id, res.changes);
    return { ok:true, text:'你押着货一路走到' + locNameById(th.targetLoc) + '。货还在手上，得找收货人交货结账。', gains:['抵达' + locNameById(th.targetLoc), '跨域见闻'], changes:res.changes, facts:[makeFact(s, 'story.thread.travel', { threadId:th.id, to:th.targetLoc }, th.actorIds || [])], months:months, title:th.title, choiceLabel:c.label, skipFootprint:true };
  } else if(c.id === 'sell_here' && th.templateId === 'tpl_escort_goods'){
    if((s.bag && Number(s.bag.goods_escort) || 0) > 0) reqs.push({ key:'bag.goods_escort', delta:-1, reason:'就地出手' });
    reqs.push({ key:'stones', delta:18, reason:'就地折价' });
    text = '你在本地把货折价出手，少赚了些，也省了脚力。';
    gains.push('灵石 +18');
    resolveThread('resolved', '就地折价把货出手了。', '就地出手');
  } else if(c.id === 'follow' && th.templateId === 'tpl_clue_lead'){
    reqs.push({ key:'insight', delta:1, reason:'循线查访' }, { key:'stones', delta:5, reason:'线索所得' }, { key:'trait.add', trait:{ id:'trait:curious', label:'好奇', desc:'愿意为半页残记多走一趟。' }, reason:'循线查访' });
    text = '你循着线索走了一趟，问了几个人，弄清旧闻的来龙去脉，还顺带得了一点谢礼。';
    gains.push('悟性 +1', '灵石 +5');
    resolveThread('resolved', '循着线索查清了旧闻。', '循线查清');
  } else if(c.id === 'ask_others' && th.templateId === 'tpl_clue_lead'){
    reqs.push({ key:'stones', delta:-3, reason:'托熟人打听' });
    text = '你托熟人去打听，过了些日子听到回话。线索不算完整，但已经有人替你走了一趟。';
    resolveThread('others', '托熟人打听到了线索的下落。', '托人打听');
  } else if(c.id === 'investigate_resolve'){
    reqs.push({ key:'insight', delta:1, reason:'查清缘由' });
    text = '你把事情的来龙去脉查清了，该问的人问了，该看的看了，总算能把它了结。';
    gains.push('悟性 +1');
    resolveThread('resolved', '查清了缘由，把这件事了结。', '调查了结');
  } else if(c.id === 'remedy'){
    reqs.push({ key:'stones', delta:-5, reason:'补救花费' });
    text = '你尽力补上了这个缺口，虽然费了些灵石，心里却不再悬着。';
    resolveThread('resolved', '尽力补上了缺口，把事情了结。', '尽力补救');
  } else {
    return actFail('此刻没有这条岔路');
  }
  const feas = reqsFeasible(s, reqs);
  if(!feas.ok) return actFail(feas.reason);
  const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'自由人生：' + th.title }) : { ok:true, changes:[] };
  if(!res.ok) return actFail(res.msg || '结算失败');
  recordThreadFootprint(s, th.title + ' · ' + c.label, text, '在' + locNameOf(s) + '选择「' + c.label + '」', th.id, res.changes);
  recordHistory(s, v, { type:'threadAct', threadId:th.id, choiceId:c.id });
  return { ok:true, text, gains, changes:res.changes, facts:[makeFact(s, 'story.thread.' + th.status, { threadId:th.id, choiceId:c.id }, th.actorIds || [])], months, title:th.title, choiceLabel:c.label, skipFootprint:true };
}
function reqsFromFx(fx){
  const reqs = [];
  if(!fx || typeof fx !== 'object') return reqs;
  if(Number(fx.stones)) reqs.push({ key:'stones', delta:Number(fx.stones), reason:'素材效果' });
  if(Number(fx.hp)) reqs.push({ key:'hp', delta:Number(fx.hp), reason:'素材效果' });
  if(Number(fx.heart)) reqs.push({ key:'heartDemon', delta:Number(fx.heart), reason:'素材效果' });
  if(Number(fx.heartDemon)) reqs.push({ key:'heartDemon', delta:Number(fx.heartDemon), reason:'素材效果' });
  if(Number(fx.insight)) reqs.push({ key:'insight', delta:Number(fx.insight), reason:'素材效果' });
  if(Number(fx.lifespan)) reqs.push({ key:'lifespanBonusYears', delta:Number(fx.lifespan), reason:'素材效果' });
  if(Number(fx.good)) reqs.push({ key:'karma.good', delta:Number(fx.good), reason:'素材效果' });
  if(Number(fx.atk)) reqs.push({ key:'permaAtk', delta:Number(fx.atk), reason:'素材效果' });
  if(Number(fx.hpMax)) reqs.push({ key:'permaHp', delta:Number(fx.hpMax), reason:'素材效果' });
  if(Number(fx.qi)) reqs.push({ key:'qi', delta:Number(fx.qi), reason:'素材效果' });
  if(fx.bag && typeof fx.bag === 'object') Object.keys(fx.bag).forEach(k => { if(Number(fx.bag[k])) reqs.push({ key:'bag.' + k, delta:Number(fx.bag[k]), reason:'素材效果' }); });
  return reqs;
}
function changesFromObject(obj, reason){
  const reqs = [];
  if(!obj || typeof obj !== 'object') return reqs;
  const numericMap = { stones:'stones', hp:'hp', qi:'qi', insight:'insight', heartDemon:'heartDemon', heart:'heartDemon', lifespan:'lifespanBonusYears', lifespanBonusYears:'lifespanBonusYears', good:'karma.good', atk:'permaAtk', hpMax:'permaHp' };
  Object.keys(obj).forEach(k => {
    const val = obj[k];
    if(k === 'bag' && val && typeof val === 'object'){
      Object.keys(val).forEach(bk => { if(Number(val[bk])) reqs.push({ key:'bag.' + bk, delta:Number(val[bk]), reason:reason }); });
      return;
    }
    if(k === 'fx'){ reqs.push.apply(reqs, reqsFromFx(val)); return; }
    if(numericMap[k]){ if(Number(val)) reqs.push({ key:numericMap[k], delta:Number(val), reason:reason }); return; }
    if(String(k).indexOf('standing.') === 0 || String(k).indexOf('factionRel.') === 0 || String(k).indexOf('karma.') === 0 || String(k).indexOf('npc.favor.') === 0 || String(k).indexOf('perma') === 0){
      if(Number(val)) reqs.push({ key:k, delta:Number(val), reason:reason });
      return;
    }
    if(typeof val === 'number'){ if(val) reqs.push({ key:k, delta:val, reason:reason }); return; }
    if(typeof val === 'string' || typeof val === 'boolean') reqs.push({ key:k, set:val, reason:reason });
  });
  return reqs;
}
function actContent(s, v, offer, c, now){
  const CM = contentModule();
  if(!CM) return actFail('素材尚未接入');
  const itemId = offer.data.contentId;
  const cctx = contentCtx(s, v, now);
  cctx.roles = bindContentRoles(s, v, offer.data.item || {}, cctx);
  let item = null;
  try {
    const list = CM.list(s, cctx) || [];
    item = list.find(x => x && x.id === itemId) || null;
  } catch(_){ item = null; }
  if(!item) return actFail('这件事已经不在眼前');
  if(!condOk(s, v, item.requires)) return actFail('条件已不满足');
  if(item.excludes && condOk(s, v, item.excludes)) return actFail('条件已不满足');
  let rendered = null;
  try {
    if(typeof CM.render === 'function'){
      const rr = CM.render(s, item.id, cctx);
      if(typeof rr === 'string') rendered = { body:rr };
      else if(rr && typeof rr === 'object') rendered = rr;
    }
  } catch(_){ rendered = null; }
  const rawChoices = (rendered && Array.isArray(rendered.choices) && rendered.choices.length) ? rendered.choices : (item.choices || []);
  const raw = rawChoices.find((rc, idx) => (rc.id || ('c' + idx)) === c.id) || rawChoices.find(rc => rc.label === c.label);
  if(!raw) return actFail('此刻没有这条岔路');
  if(raw.requires && !condOk(s, v, raw.requires)) return actFail('条件尚不满足');
  const title = (rendered && rendered.title) || item.title || itemId;
  if(c.refuse){
    recordRefusal(s, v, 'content:' + item.id, '明确拒绝素材事件', now);
    recordFootprint(s, { kind:'refuse', title:'拒绝 · ' + title, text:'你明确没有参与这件事。', cause:'明确拒绝' });
    return { ok:true, text:'你没有接这件事，它不会再来纠缠。', gains:[], changes:[], facts:[makeFact(s, 'story.refuse', { contentId:itemId, choiceId:c.id }, [])], months:c.months, title:title, choiceLabel:c.label, skipFootprint:true };
  }
  let reqs = [];
  let text = '';
  let facts = [];
  const outcome = raw.outcome;
  if(typeof outcome === 'string') text = outcome;
  else if(outcome && typeof outcome === 'object'){
    text = outcome.text || raw.outcomeText || raw.text || '';
    if(outcome.changes) reqs = reqs.concat(changesFromObject(outcome.changes, '素材结果'));
    if(outcome.deltas) reqs = reqs.concat(changesFromObject(outcome.deltas, '素材结果'));
    if(outcome.fx) reqs = reqs.concat(reqsFromFx(outcome.fx));
    if(Array.isArray(outcome.facts)) facts = outcome.facts.slice();
  } else text = raw.outcomeText || raw.text || (rendered && rendered.body) || '';
  if(!text) text = '你按自己的心意做了这件事。';
  if(raw.costs) reqs = reqs.concat(changesFromObject(raw.costs, '素材代价'));
  const feas = reqsFeasible(s, reqs);
  if(!feas.ok) return actFail(feas.reason);
  const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'素材：' + title }) : { ok:true, changes:[] };
  if(!res.ok) return actFail(res.msg || '结算失败');
  if(!v.contentSeen) v.contentSeen = {};
  v.contentSeen[item.id] = { at:now, choice:c.id };
  recordFootprint(s, { kind:'content', title:title, text:text, cause:'素材事件「' + (raw.label || c.id) + '」', changes:res.changes });
  const fact = makeFact(s, 'story.content.' + String(item.id || 'event'), { contentId:item.id, choiceId:c.id }, offer.actorIds || []);
  facts.push(fact);
  return { ok:true, text:text, gains:['素材：' + title], changes:res.changes, facts:facts, months:c.months, title:title, choiceLabel:c.label };
}
function actOld(s, v, offer, c, now){
  const st = s.v55Story;
  if(!st || !Array.isArray(st.offered)) return actFail('旧事已经散在风里');
  const rowKey = offer.data.rowKey;
  const idx = st.offered.findIndex(r => r && r.key === rowKey);
  if(idx < 0) return actFail('这件事已经不在眼前');
  const row = st.offered[idx];
  const info = oldOfferInfo(s, row);
  if(!info) { st.offered.splice(idx, 1); return actFail('这件事已经错过，只剩一点风声'); }
  if(c.id === 'defer'){
    snooze(s, v, 'old:' + rowKey, 6, now);
    return { ok:true, text:'你把这件事暂且记下，半年后若还在，再说。', gains:[], changes:[], facts:[], months:0, title:info.title, choiceLabel:c.label, skipFootprint:true };
  }
  if(c.id === 'refuse'){
    st.offered.splice(idx, 1);
    recordRefusal(s, v, 'old:' + rowKey, '明确拒绝旧事：' + info.title, now);
    const grp = OPEN03_EVENT_GROUPS[row.eventId];
    if(grp) recordRefusal(s, v, 'group:' + grp, '明确拒绝同类旧事：' + info.title, now);
    recordFootprint(s, { kind:'refuse', title:'拒绝旧事 · ' + info.title, text:'你明确不再理会这件事。', cause:'明确拒绝' });
    return { ok:true, text:'你明确不再理会这件事，它不会换个名目再来。', gains:['不再来扰'], changes:[], facts:[makeFact(s, 'story.refuse', { rowKey:rowKey, eventId:row.eventId }, [])], months:0, title:info.title, choiceLabel:c.label, skipFootprint:true };
  }
  const V55 = window.V55Story;
  if(!V55 || typeof V55.schedule !== 'function') return actFail('旧事暂时无法展开');
  const specMeta = Object.assign({}, row.meta || {}, { forced:true, open03:true });
  const key = (row.eventId === 'v10_story_event' ? ('v10:open03:' + rowKey + ':' + now) : (row.eventId + ':open03:' + rowKey + ':' + now));
  const srow = V55.schedule(s, { eventId:row.eventId, atMonth:now, key:key, meta:specMeta });
  if(!srow) return actFail('旧事暂时无法展开');
  st.offered.splice(idx, 1);
  try { if(typeof V55.tick === 'function') V55.tick(s, now); } catch(_){ /* 忽略 */ }
  recordFootprint(s, { kind:'old', title:'展开旧事 · ' + info.title, text:'你循着这件事走去，旧事在眼前展开。', cause:'主动接住旧日安排' });
  return { ok:true, text:'你循着这件事走去，旧事在眼前展开。', gains:['旧事展开'], changes:[changeRecord('v55Story.offered', row.eventId, 'expanded', '展开旧事')], facts:[makeFact(s, 'story.old.engaged', { eventId:row.eventId, rowKey:rowKey }, [])], months:0, title:info.title, choiceLabel:c.label, skipFootprint:true };
}
function actAction(s, v, offer, c, now){
  const actionId = offer.data.actionId;
  const loc = currentLocObj(s);
  const reqs = [];
  const gains = [];
  let text = '';
  let months = Number(c.months) || 0;
  let skipFootprint = false;
  if(actionId === 'rest'){
    reqs.push({ key:'heartDemon', delta:-1, reason:'安静休整' });
    v.stats.restMonths = (Number(v.stats.restMonths) || 0) + months;
    v.doing = { id:'rest', label:'安静休整', kind:'rest', startedAt:now, endsAt:now + months };
    text = '你在' + loc.name + '安静地过了' + formatSpan(months) + '。四时照常流转，没有新事找上门；' + ((v.threads || []).some(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0) ? '心里的牵挂仍在慢慢往前走。' : '日子清静，心里也松快。');
    gains.push('心境平和');
  } else if(actionId === 'observe'){
    if(c.id === 'observe_world'){
      reqs.push({ key:'insight', delta:1, reason:'留心观察' }, { key:'trait.add', trait:{ id:'trait:observant', label:'心思细', desc:'肯留心看人看事，常能发现旁人忽略的细节。' }, reason:'留心观察' });
      text = '你在' + loc.name + '留心看了一圈：谁家添了丁，哪条路在修，集市上什么货紧俏。看着看着，心里有了些数。';
      gains.push('悟性 +1');
    } else {
      reqs.push({ key:'heartDemon', delta:-1, reason:'安静坐一会儿' });
      text = '你只是安静坐了一会儿，听风从屋檐下过去。什么也没做，心里却松了些。';
      gains.push('心魔 -1');
    }
    v.stats.observes = (Number(v.stats.observes) || 0) + 1;
  } else if(actionId === 'family'){
    reqs.push({ key:'heartDemon', delta:-1, reason:'家人相伴' }, { key:'trait.add', trait:{ id:'trait:family_bond', label:'念家', desc:'记着家里那盏灯，走远了也会回头。' }, reason:'陪伴家人' });
    if(c.id === 'family_meal') text = '你陪家里人吃了顿饭，听他们说些柴米油盐的琐事。灶上有热气，屋里有人说话，心里安定。';
    else { reqs.push({ key:'insight', delta:1, reason:'听长辈讲旧事' }); text = '你听长辈讲了半日从前的旧事，有些是听过许多遍的，有些却是头一回听说。'; gains.push('悟性 +1'); }
    gains.push('心魔 -1');
  } else if(actionId === 'help_home'){
    reqs.push({ key:'trait.add', trait:{ id:'trait:family_bond', label:'念家', desc:'记着家里那盏灯，走远了也会回头。' }, reason:'帮家里做事' });
    if(c.id === 'help_shop'){ reqs.push({ key:'stones', delta:3, reason:'帮工所得' }); text = '你帮家里看了两月铺子，搬货、收钱、招呼客人。钱不多，却够添些家用。'; gains.push('灵石 +3'); }
    else { reqs.push({ key:'stones', delta:2, reason:'做活所得' }, { key:'bag.herb', delta:1, reason:'顺手采的药草' }); text = '你跟着下地或上山做了两月活，手上磨出薄茧，也顺手采回一株药草。'; gains.push('灵石 +2', '药草 +1'); }
  } else if(actionId === 'learn'){
    const origin = v.origin || buildOriginSnapshot(s);
    const famFeature = OPEN03_FAMILY_FEATURE[origin.familyId] || 'customCraft';
    if(!v.learned) v.learned = {};
    if(c.id === 'learn_family'){
      reqs.push({ key:'unlock.feature', id:famFeature, via:'随家里学手艺：' + (origin.familyName || '家传') }, { key:'trait.add', trait:{ id:'trait:craft_' + famFeature, label:'手艺人', desc:'跟着家里学了一门实在手艺，手上有了准头。' }, reason:'随家里学手艺' }, { key:'stones', delta:4, reason:'学成帮工' });
      v.learned.learn_family = now;
      v.work = { id:'craft_' + famFeature, label:'手艺人', startedAt:now };
      text = '你跟着家里长辈学了半年手艺。从生疏到能独立做成一件事，手上有了准头，也第一次挣到几枚灵石。';
      gains.push(featureName(famFeature), '灵石 +4');
    } else if(c.id === 'learn_school'){
      reqs.push({ key:'unlock.tab', id:'cult', via:'开蒙读书，学会数息' }, { key:'unlock.feature', id:'ming', via:'开蒙读书，第一次数息观命' }, { key:'insight', delta:2, reason:'开蒙读书' }, { key:'trait.add', trait:{ id:'trait:bookish', label:'好读书', desc:'识了字，知道书里有另一条路。' }, reason:'开蒙读书' });
      v.learned.learn_school = now;
      v.learned.cult = true;
      text = '你跟着先生读了半年书，认了字，也学了最基础的数息法门。合上书时，你第一次隐约觉得命数里有迹可循。';
      gains.push('修行页', '命理', '悟性 +2');
    } else {
      reqs.push({ key:'unlock.feature', id:'travel', via:'跟着货郎认下第一条远路' }, { key:'unlock.tab', id:'bag', via:'出门前收好自己的行囊' }, { key:'bag.herb', delta:1, reason:'路上采的药草' }, { key:'trait.add', trait:{ id:'trait:roadwise', label:'识路', desc:'走过几趟远路，知道哪里该慢、哪里能快。' }, reason:'跟着货郎认路' });
      v.learned.learn_road = now;
      text = '你跟着货郎走了半年，认下第一条远路，学会了收拾行囊、看天色、问价钱。';
      gains.push('远行', '行囊', '识路');
    }
  } else if(actionId === 'cultivate'){
    reqs.push({ key:'unlock.tab', id:'cult', via:'静坐吐纳' });
    if(c.id === 'cult_gentle'){
      const qmax = qiMaxOf(s);
      const headroom = Math.max(0, qmax - (Number(s.qi) || 0));
      const delta = Math.min(headroom, Math.max(1, Math.round(qmax * 0.06)));
      if(delta > 0) reqs.push({ key:'qi', delta:delta, reason:'静坐吐纳' });
      reqs.push({ key:'trait.add', trait:{ id:'trait:calm', label:'气息沉静', desc:'吐纳久了，遇事先缓一口气。' }, reason:'静坐吐纳' });
      text = delta > 0 ? '你在清静处静坐吐纳，气息比先前绵长了些，胸口那点郁气也散了些。' : '你的修为已到当前境界的满处，静坐吐纳只觉气息沉稳，未再强行推进。';
      gains.push(delta > 0 ? '修为增长' : '气息沉稳');
    } else {
      reqs.push({ key:'insight', delta:1, reason:'调息观心' }, { key:'heartDemon', delta:-2, reason:'调息观心' });
      text = '你没有急着进境，只把呼吸调匀，看着心里的念头起起落落。一个月下来，心境清明不少。';
      gains.push('悟性 +1', '心魔 -2');
    }
    v.doing = { id:'cultivate', label:'吐纳修行', kind:'cult', startedAt:now, endsAt:now + months };
  } else if(actionId === 'work'){
    if(c.id === 'work_shop'){
      const pay = 12 + Math.floor(unit(v.seed, 'work:shop:' + now) * 9) + (['autumn','winter'].indexOf(seasonIdOf(s)) >= 0 ? 2 : 0);
      reqs.push({ key:'stones', delta:pay, reason:'铺面帮工' }, { key:'unlock.tab', id:'renjian', via:'在铺面做营生' }, { key:'unlock.feature', id:'market', via:'在铺面做营生' }, { key:'trait.add', trait:{ id:'trait:diligent', label:'勤恳', desc:'肯弯下腰做事，日子总不会太差。' }, reason:'铺面帮工' });
      v.work = { id:'work_shop', label:'铺面帮工', startedAt:now };
      v.doing = { id:'work', label:'做营生', kind:'work', startedAt:now, endsAt:now + months };
      text = '你在' + loc.name + '的铺面做了三月经纪：搬货、记账、招呼客人。东家按时结了工钱，你也摸到些做买卖的门道。';
      gains.push('灵石 +' + pay, '行商');
    } else {
      const pay = 8 + Math.floor(unit(v.seed, 'work:field:' + now) * 6);
      reqs.push({ key:'stones', delta:pay, reason:'田间做活' }, { key:'bag.herb', delta:1, reason:'田边采的药草' }, { key:'unlock.tab', id:'renjian', via:'在田间做活' }, { key:'unlock.feature', id:'farm', via:'在田间做活' }, { key:'trait.add', trait:{ id:'trait:patient', label:'耐性', desc:'知道庄稼和药草都急不得。' }, reason:'田间做活' });
      v.work = { id:'work_field', label:'田间做活', startedAt:now };
      v.doing = { id:'work', label:'做营生', kind:'work', startedAt:now, endsAt:now + months };
      text = '你在田里或药圃做了三月活，日头晒得人发困，收工时却能看见自己种下的东西长高了一截。';
      gains.push('灵石 +' + pay, '药草 +1', '灵田');
    }
  } else if(actionId === 'homestead'){
    if(c.id === 'home_settle'){
      const cost = 6 + Math.floor(unit(v.seed, 'home:' + now) * 7);
      reqs.push({ key:'stones', delta:-cost, reason:'置办小院' }, { key:'bag.herb', delta:1, reason:'院角药圃' }, { key:'heartDemon', delta:-2, reason:'安顿下来' }, { key:'unlock.feature', id:'garden', via:'置一处小院，开垦药圃' }, { key:'unlock.tab', id:'renjian', via:'安顿居所' }, { key:'trait.add', trait:{ id:'trait:hermit', label:'安于田园', desc:'守着一方小院，也能把日子过出滋味。' }, reason:'置办小院' });
      v.residence = { placeId:s.currentLoc || '', name:loc.name + '小院', kind:'小院', since:now };
      v.doing = { id:'homestead', label:'隐居自给', kind:'homestead', startedAt:now, endsAt:now + months };
      v.stats.homesteads = (Number(v.stats.homesteads) || 0) + 1;
      text = '你在' + loc.name + '置下一处小院，把屋瓦补好，又在院角开了一小块药圃。往后的日子，可以自给自足，也可以随时出门。';
      gains.push('居所 · ' + loc.name + '小院', '灵田', '隐居自给');
    } else {
      reqs.push({ key:'insight', delta:1, reason:'闭门读书' }, { key:'heartDemon', delta:-3, reason:'闭门读书' }, { key:'trait.add', trait:{ id:'trait:calm', label:'气息沉静', desc:'吐纳久了，遇事先缓一口气。' }, reason:'闭门读书' });
      v.doing = { id:'read', label:'闭门读书', kind:'study', startedAt:now, endsAt:now + months };
      text = '你闭门读了三月书，把从前的见闻和书上的道理对照着看。心里那些乱麻，慢慢理出了头绪。';
      gains.push('悟性 +1', '心魔 -3');
    }
  } else if(actionId === 'travel'){
    const locId = String(c.id || '').replace(/^travel_/, '');
    const target = (window.V3 && typeof V3.getLoc === 'function' && V3.getLoc(locId)) || null;
    if(!target) return actFail('这条路暂时走不通');
    const route = routeInfoSafe(s, s.currentLoc, locId);
    months = clamp(Number(route.months) || 2, 1, 6);
    reqs.push({ key:'world.currentLoc', set:locId, reason:'远行至' + target.name }, { key:'heartDemon', delta:-1, reason:'远行开阔' }, { key:'unlock.feature', id:'travel', via:'远行至' + target.name }, { key:'unlock.feature', id:'explore', via:'走到' + target.name + '的山水间' }, { key:'unlock.tab', id:'bag', via:'收拾远行的行囊' }, { key:'trait.add', trait:{ id:'trait:roadwise', label:'识路', desc:'走过几趟远路，知道哪里该慢、哪里能快。' }, reason:'远行至' + target.name });
    if(hasTrait(s, 'trait:family_bond')) reqs.push({ key:'trait.change', oldId:'trait:family_bond', trait:{ id:'trait:wander_heart', label:'四海为家', desc:'走远之后，你不再只守着故乡的一方屋檐。' }, reason:'远行至' + target.name });
    const tfeas = reqsFeasible(s, reqs);
    if(!tfeas.ok) return actFail(tfeas.reason);
    const tres = reqs.length ? applyChangeRequests(s, reqs, { reason:'远行至' + target.name }) : { ok:true, changes:[] };
    if(!tres.ok) return actFail(tres.msg || '结算失败');
    v.doing = { id:'travel', label:'远行至' + target.name, kind:'travel', startedAt:now, endsAt:now + months };
    v.stats.travels = (Number(v.stats.travels) || 0) + 1;
    text = '你收拾好行囊，走了' + formatSpan(months) + '的路，到了' + target.name + '。' + (route.crossRegion ? '这里已属另一域，口音、吃食和街上的规矩都与故乡不同。' : '地方不算太远，但街巷与人事仍有些新鲜。') + '落脚之后，你先把住处和回程的路记在心里。';
    gains.push('抵达' + target.name + (route.crossRegion ? ' · 跨域' : ''), '识路');
    recordFootprint(s, { kind:'travel', title:'远行至' + target.name, text, cause:'在' + loc.name + '选择「' + c.label + '」', changes:tres.changes });
    recordHistory(s, v, { type:'action', actionId:actionId, choiceId:c.id });
    return { ok:true, text, gains, changes:tres.changes, facts:[makeFact(s, 'story.travel', { from:offer.where, to:locId, crossRegion:!!route.crossRegion, months:months }, [])], months, title:'远行至' + target.name, choiceLabel:c.label, actionId, skipFootprint:true };
  } else if(actionId === 'social'){
    reqs.push({ key:'unlock.tab', id:'renjian', via:'与邻里来往' }, { key:'unlock.feature', id:'people', via:'与邻里来往' });
    if(c.id === 'social_visit'){
      const known = knownNpcs(s);
      const npc = known.length ? known[Math.floor(unit(v.seed, 'social:' + now) * known.length) % known.length] : null;
      if(!npc) return actFail('眼下没有可探望的故人');
      reqs.push({ key:'npc.favor.' + npc.id, delta:5, reason:'探望故人' }, { key:'trait.add', trait:{ id:'trait:warm_heart', label:'重情', desc:'答应故人的事，愿意多走几步路。' }, reason:'探望故人' });
      text = '你去探望了' + npc.name + '，坐了一会儿，说了些近来的事。临走时，对方把你送到门口。';
      gains.push('故人情谊 +5');
    } else {
      const npc = ensureAcquaintance(s);
      reqs.push({ key:'trait.add', trait:{ id:'trait:sociable', label:'合群', desc:'和谁都能说上几句话，消息也灵通些。' }, reason:'与邻里来往' });
      if(npc) reqs.push({ key:'npc.favor.' + npc.id, delta:2, reason:'与邻里来往' });
      text = '你和街坊邻里说了会儿话，谁家孩子出息了，哪条巷子新开了铺子，家长里短里也藏着些人情世故。';
      gains.push('人情', '合群');
    }
  } else if(actionId === 'faction'){
    const locFaction = loc.faction || (s.sect && s.sect.alignment) || 'neutral';
    const demonic = /demon|魔/.test(String(locFaction));
    if(c.id === 'faction_help'){
      reqs.push({ key:'stones', delta:16, reason:'势力酬劳' }, { key:'hp', delta:-2, reason:'办事劳顿' }, { key:demonic ? 'standing.demonic' : 'standing.righteous', delta:3, reason:'替势力办事' }, { key:'factionRel.' + String(locFaction), delta:4, reason:'势力人情' }, { key:'unlock.feature', id:'rep', via:'替一方势力办事' }, { key:'trait.add', trait:{ id:'trait:jianghu', label:'江湖气', desc:'在势力之间走过一遭，说话做事多了几分分寸。' }, reason:'替势力办事' });
      v.stats.factionTasks = (Number(v.stats.factionTasks) || 0) + 1;
      text = '你替' + loc.name + '的势力办成了一件差事。费了些周折，也受了些累，但没落埋怨；管事的人按约付了酬劳，记下你这份人情。';
      gains.push('灵石 +16', '名望', '江湖气');
    } else if(c.id === 'faction_mediate'){
      reqs.push({ key:'insight', delta:1, reason:'居中传话' }, { key:'factionRel.' + String(locFaction), delta:2, reason:'居中传话' }, { key:'trait.add', trait:{ id:'trait:steady', label:'沉得住气', desc:'遇事先听两边把话说完。' }, reason:'居中传话' });
      text = '你没有偏帮哪一边，只把两边的意思原样带到。事情没立刻成，但两边都承你一份情。';
      gains.push('悟性 +1', '人情');
    } else {
      reqs.push({ key:'heartDemon', delta:-1, reason:'不趟浑水' });
      text = '你没有接这方势力的差事，也不去打听他们争什么。浑水不趟，心里倒清静。';
      gains.push('心魔 -1');
    }
  } else if(actionId === 'seek'){
    reqs.push({ key:'unlock.feature', id:'explore', via:'主动寻线索' });
    let leadTitle = '线索 · ' + loc.name + '的旧闻';
    let leadText = '你在旧书摊和老人那里打听了半日，拼凑出一条模糊的线索：城外的旧路尽头，似乎还留着前朝的一处旧物。';
    if(c.id === 'seek_ask'){
      const known = knownNpcs(s);
      const npc = known.length ? known[Math.floor(unit(v.seed, 'seek:' + now) * known.length) % known.length] : null;
      if(npc){
        reqs.push({ key:'npc.favor.' + npc.id, delta:2, reason:'托人留意线索' });
        leadTitle = '线索 · ' + npc.name + '提起的旧事';
        leadText = npc.name + '听你问起旧闻，想起一桩从前听人提过的事，把知道的都告诉了你。';
      } else {
        leadTitle = '线索 · 道听途说的旧闻';
        leadText = '你托人留意，过了些日子听到几句零碎的旧闻，虽不完整，却值得走一趟。';
      }
    }
    reqs.push({ key:'insight', delta:1, reason:'寻访线索' }, { key:'trait.add', trait:{ id:'trait:curious', label:'好奇', desc:'愿意为半页残记多走一趟。' }, reason:'主动寻线索' });
    const sfeas = reqsFeasible(s, reqs);
    if(!sfeas.ok) return actFail(sfeas.reason);
    const sres = reqs.length ? applyChangeRequests(s, reqs, { reason:'主动寻线索' }) : { ok:true, changes:[] };
    if(!sres.ok) return actFail(sres.msg || '结算失败');
    const thread = newThread(s, v, { id:'tpl_clue_lead', topicId:'topic_clue', title:leadTitle, dueMonths:12 }, now, { placeId:loc.id, actorIds:[], loc:loc }, {});
    thread.status = 'open';
    thread.stage = 1;
    thread.dueAt = now + 12;
    thread.outcome = '';
    addThread(s, v, thread);
    recordThreadFootprint(s, '寻得线索 · ' + leadTitle, leadText, '主动寻访', thread.id, sres.changes);
    text = leadText;
    gains.push('一条新线索', '悟性 +1');
    recordHistory(s, v, { type:'action', actionId:actionId, choiceId:c.id });
    return { ok:true, text, gains, changes:sres.changes, facts:[makeFact(s, 'story.thread.opened', { threadId:thread.id, templateId:'tpl_clue_lead' }, [])], months, title:'主动寻线索', choiceLabel:c.label, actionId, skipFootprint:true };
  } else if(actionId === 'revisit'){
    const cid = String(c.id || '');
    if(cid === 'revisit_footprints'){
      const fps = (v.footprints || []).slice(-8).reverse();
      const lines = fps.length ? fps.map(fp => '· ' + (fp.title || '旧事') + (fp.text ? '：' + String(fp.text).slice(0, 70) : '') + '（' + (fp.cause || '亲身经历') + '）') : ['这一世还没有留下足迹。'];
      return { ok:true, text:'你翻了翻自己的足迹：\n' + lines.join('\n'), gains:[], changes:[], facts:[], months:0, title:'回看足迹', choiceLabel:c.label, skipFootprint:true, readOnly:true };
    }
    const tid = cid.replace(/^revisit_/, '');
    const th = (v.threads || []).find(x => x && x.id === tid);
    if(!th) return actFail('这件事已经找不到踪迹');
    const statusName = ({ resolved:'已了结', failed:'未成', others:'他人了结', natural_end:'自然平息', lost:'失去机会', expired:'过期', abandoned:'已放下', exited:'已退出' })[th.status] || th.status;
    return { ok:true, text:'旧事「' + th.title + '」' + statusName + '。' + (th.outcome || '') + (th.outcomeCause ? '（缘由：' + th.outcomeCause + '）' : '') + '\n这只是回看，不会再结算一次。', gains:[], changes:[], facts:[], months:0, title:'回访 · ' + th.title, choiceLabel:c.label, skipFootprint:true, readOnly:true };
  } else if(actionId === 'topic'){
    if(c.id === 'topic_none'){
      v.topic = null;
      recordFootprint(s, { kind:'topic', title:'不设专题', text:'你决定不给自己定专题，随缘过日子。', cause:'主动选择' });
      return { ok:true, text:'你不设专题了，往后随缘过日子；遇到什么，再自己拿主意。', gains:['随缘自在'], changes:[changeRecord('story.topic', offer.title, 'none', '主动选择')], facts:[makeFact(s, 'story.topic', { topicId:'' }, [])], months:0, title:'不设专题', choiceLabel:c.label, skipFootprint:true };
    }
    const topicId = String(c.id || '').replace(/^topic_/, '');
    const topic = OPEN03_TOPIC_BY_ID[topicId];
    if(!topic) return actFail('没有这个专题');
    const before = v.topic ? v.topic.id : '';
    v.topic = { id:topic.id, label:topic.label, startedAt:now };
    recordFootprint(s, { kind:'topic', title:'定下专题 · ' + topic.label, text:topic.desc, cause:'主动选择专题' });
    recordHistory(s, v, { type:'topic', topicId:topic.id });
    return { ok:true, text:'你给自己定下专题「' + topic.label + '」：' + topic.desc + '这不是主线，随时可以换，也可以不设。', gains:['专题：' + topic.label], changes:[changeRecord('story.topic', before, topic.id, '主动选择专题')], facts:[makeFact(s, 'story.topic', { topicId:topic.id }, [])], months:0, title:'专题 · ' + topic.label, choiceLabel:c.label, skipFootprint:true };
  } else if(actionId === 'legacy_paused'){
    const map = { resume:'resume', keep:'keep', exit:'exit' };
    const r = legacyControl(s, map[c.id] || c.id);
    if(r && r.ok) return Object.assign({}, r, { title:'旧传奇', choiceLabel:c.label, skipFootprint:true });
    return r || actFail('旧传奇暂不可动');
  } else {
    return actFail('眼前没有这件事');
  }
  const feas = reqsFeasible(s, reqs);
  if(!feas.ok) return actFail(feas.reason);
  const res = reqs.length ? applyChangeRequests(s, reqs, { reason:'自由人生：' + offer.title }) : { ok:true, changes:[] };
  if(!res.ok) return actFail(res.msg || '结算失败');
  recordFootprint(s, { kind:'action', title:offer.title + ' · ' + c.label, text:text, cause:'在' + loc.name + '选择「' + c.label + '」', changes:res.changes });
  recordHistory(s, v, { type:'action', actionId:actionId, choiceId:c.id });
  return { ok:true, text, gains, changes:res.changes, facts:[makeFact(s, 'story.action.' + actionId + '.' + c.id, { choiceId:c.id, placeId:loc.id }, [])], months, title:offer.title, choiceLabel:c.label, skipFootprint:skipFootprint };
}
function act(s, offerId, choiceId, ctx){
  s = s || currentState();
  if(!s || !s.created) return actFail('尚未入世');
  if(s.mortalDead) return actFail('此生已落幕');
  const v = ensure(s);
  if(!v) return actFail('尚未入世');
  const now = monthOf(s);
  const offer = getOfferForAct(s, v, offerId);
  if(!offer) return Object.assign(actFail('眼前没有这件事，也许它已经过去了'), { offerMissing:true });
  const c = (offer.choices || []).find(x => x.id === choiceId);
  if(!c) return actFail('此刻没有这条岔路');
  const settleKey = settleKeyFor(offer, c, s, now);
  if(!c.readOnly && v.settlements && v.settlements[settleKey]) return { ok:true, duplicate:true, reason:'同一件事只结算一次', text:'这件事已经办过了，日子照常往前。', gains:[], changes:[], facts:[], months:0 };
  let result = null;
  if(offer.kind === 'action') result = actAction(s, v, offer, c, now);
  else if(offer.kind === 'tpl'){
    const tpl = THREAD_TEMPLATE_BY_ID[offer.data.templateId];
    if(!tpl) result = actFail('这件事已经不在眼前');
    else {
      const fresh = templateAvailable(s, v, tpl, now);
      if(!fresh) result = actFail('时机已经过了，这件事不再等你');
      else {
        const tctx = templateCtx(s, v, tpl, now);
        if(tpl.needsNpc && !tctx.npc) result = actFail('故人已经不在眼前');
        else {
          const rawChoice = (tpl.choices || []).find(x => x.id === c.id);
          if(rawChoice) result = applyTemplateChoice(s, v, tpl, rawChoice, tctx, now);
          else if(c.id === 'defer') result = applyTemplateChoice(s, v, tpl, { id:'defer', label:c.label, months:0 }, tctx, now);
          else result = actFail('此刻没有这条岔路');
        }
      }
    }
  } else if(offer.kind === 'thread'){
    const th = (v.threads || []).find(x => x && x.id === offer.data.threadId);
    if(!th) result = actFail('这件事已经找不到踪迹');
    else if(OPEN03_ACTIVE_STATUS.indexOf(th.status) < 0 && !c.readOnly) result = actFail('这件事已经落定，不必再办');
    else result = applyThreadChoice(s, v, th, c, offer, now);
  } else if(offer.kind === 'old') result = actOld(s, v, offer, c, now);
  else if(offer.kind === 'content') result = actContent(s, v, offer, c, now);
  else if(offer.kind === 'legacy') result = actAction(s, v, offer, c, now);
  else if(offer.kind === 'world'){
    const L = legacyOf(s);
    const wid = offer.data.worldThreadId;
    const w = (L.worldThreads || []).find(x => x && x.id === wid);
    if(c.id === 'listen'){
      result = { ok:true, text:(w ? w.title + '：' + (w.outcome || '') + (w.cause ? '（' + w.cause + '）' : '') : '旧闻已经散了。') + '\n你只是听一听，不会再被它牵住。', gains:[], changes:[], facts:[], months:0, title:offer.title, choiceLabel:c.label, skipFootprint:true, readOnly:true };
    } else {
      if(!v.worldSeen) v.worldSeen = {};
      if(wid) v.worldSeen[wid] = now;
      result = { ok:true, text:'你没有再听下去，转身过眼前的日子。', gains:[], changes:[], facts:[], months:0, title:offer.title, choiceLabel:c.label, skipFootprint:true };
    }
  } else result = actFail('眼前没有这件事');
  if(!result || result.ok === false) return result || actFail('此事暂时做不成');
  if(!c.readOnly) markSettled(v, settleKey, now);
  if(!result.skipFootprint && !c.readOnly && result.ok && offer.kind !== 'action'){
    recordFootprint(s, { kind:offer.kind, title:offer.title, text:result.text || '', cause:'选择「' + (c.label || '') + '」', changes:result.changes || [] });
  }
  if(result.facts && result.facts.length){
    result.facts.forEach(f => noteFact(s, v, f, f.type));
  }
  return {
    ok:true, duplicate:false,
    text: result.text || '',
    gains: result.gains || [],
    changes: result.changes || [],
    facts: result.facts || [],
    months: Math.max(0, Number(result.months != null ? result.months : c.months) || 0),
    title: result.title || offer.title,
    choiceLabel: result.choiceLabel || c.label,
    kind: offer.kind,
    threadId: result.threadId || offer.threadId || ''
  };
}

/* ---------- 纯视图、场景与挂载 ---------- */
function blankSaga(){
  return { sagaId:'', stageId:'', status:'unbound', startedAt:0, visits:{}, failed:false, endingId:null };
}
function buildEphemeralStory(s){
  const origin = buildOriginSnapshot(s);
  return {
    version:2, mode:'free', bound:false, lifeId:'', seed:String(s.worldSeed || 'seed'), startedAt:monthOf(s), oldSave:false, migrated:false,
    flags:{}, abilityApplied:false, growthStage:0, growthDone:[], saga:blankSaga(), current:null,
    stats:{ stages:0, choices:0, butterflies:0, events:0, sagas:0, acts:0 },
    history:[], recentEventIds:[], seenEventIds:[], truthsFound:[], ended:false, endingId:null, lastEnding:'', globalEndingRecorded:false,
    origin, traits:originTraits(origin, monthOf(s)), doing:null, residence:null, work:null, topic:null,
    threads:[], promises:[], refusals:{}, snoozed:{}, offerHistory:{}, contentSeen:{}, processedFacts:{}, factLog:[], settlements:{}, footprints:[], biography:null
  };
}
function peekStory(s){
  if(!s || typeof s !== 'object') return null;
  if(s.v10Story && typeof s.v10Story === 'object' && !Array.isArray(s.v10Story)) return s.v10Story;
  return buildEphemeralStory(s);
}
function buildView(s, v){
  s = s || currentState();
  if(!s || !v) return null;
  const now = monthOf(s);
  const L = legacyOf(s);
  const origin = v.origin || buildOriginSnapshot(s);
  const traits = (v.traits || []).filter(t => t && t.active !== false).map(t => ({ id:t.id, label:t.label, desc:t.desc || '', kind:t.kind || '', source:t.source || '', month:t.month || 0 }));
  const activeThreads = (v.threads || []).filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0).map(th => ({ id:th.id, title:th.title, status:th.status, visibility:th.visibility || 'known', dueAt:th.dueAt || 0, placeId:th.placeId || '', actorIds:(th.actorIds || []).slice(), outcome:th.outcome || '', cause:th.outcomeCause || '' }));
  const pastThreads = (v.threads || []).filter(th => th && OPEN03_CLOSED_STATUS.indexOf(th.status) >= 0).slice(-8).map(th => ({ id:th.id, title:th.title, status:th.status, outcome:th.outcome || '', cause:th.outcomeCause || '' }));
  const promises = (v.promises || []).map(p => ({ id:p.id, label:p.label, status:p.status, dueAt:p.dueAt || 0, threadId:p.threadId || '' }));
  const saga = v.saga && v.saga.sagaId ? SAGA_BY_ID[v.saga.sagaId] : null;
  const life = v.lifeId ? LIFE_BY_ID[v.lifeId] : null;
  const legacy = {
    mode:v.mode || 'free', sagaId:saga ? saga.id : '', sagaName:saga ? saga.name : '',
    status:(v.saga && v.saga.status) || 'unbound', stageId:(v.saga && v.saga.stageId) || '',
    paused:!!(v.saga && v.saga.status === 'paused'), canContinue:!!(v.saga && ['active','paused'].indexOf(v.saga.status) >= 0),
    lifeId:v.lifeId || ''
  };
  return {
    version:VERSION, mode:v.mode || 'free', bound:!!v.bound,
    unbound:(v.mode || 'free') === 'free' && !v.lifeId && (!v.saga || !v.saga.sagaId || v.saga.status === 'unbound'),
    month:now, ageMonths:ageMonthsOf(s), ageYears:Math.floor(ageMonthsOf(s) / 12),
    name:s.name || '',
    place:{ id:(s.currentLoc || ''), name:locNameOf(s), region:currentLocObj(s).region || '', season:seasonIdOf(s) },
    origin:{
      familyId:origin.familyId || '', familyName:origin.familyName || '', familyText:origin.familyText || '',
      placeId:origin.placeId || '', placeName:origin.placeName || '', circumstanceText:origin.circumstanceText || '',
      potentials:(origin.potentials || []).map(p => ({ id:p.id, label:p.label, tier:p.tier, tierName:p.tierName, desc:p.desc }))
    },
    traits,
    doing: v.doing ? { id:v.doing.id, label:v.doing.label, kind:v.doing.kind || '', startedAt:v.doing.startedAt || 0, endsAt:v.doing.endsAt || 0 } : null,
    residence: v.residence ? { placeId:v.residence.placeId || '', name:v.residence.name || '', since:v.residence.since || 0 } : null,
    work: v.work ? { id:v.work.id, label:v.work.label, startedAt:v.work.startedAt || 0 } : null,
    topic: v.topic ? { id:v.topic.id, label:v.topic.label, startedAt:v.topic.startedAt || 0 } : null,
    topics: OPEN03_TOPICS.map(t => ({ id:t.id, label:t.label, desc:t.desc, active:!!(v.topic && v.topic.id === t.id) })),
    threads:{ active:activeThreads, past:pastThreads },
    promises,
    impacts:(v.footprints || []).slice(-6).reverse().map(fp => ({ id:fp.id, title:fp.title, text:fp.text || '', cause:fp.cause || '', month:fp.month || 0, kind:fp.kind || '' })),
    biography: v.biography ? { title:v.biography.title, summary:v.biography.summary, at:v.biography.at, ageYears:v.biography.ageYears } : null,
    legacy,
    life: life ? { id:life.id, name:life.name } : null,
    legacyPaused: !!(v.saga && v.saga.status === 'paused'),
    legacyExited: v.legacyExited || null,
    migration: v.migration || null,
    truths: Array.isArray(L.truths) ? L.truths.slice() : [],
    endings: Array.isArray(L.endings) ? L.endings.map(x => ({ endingId:x.endingId, name:x.name, at:x.at })) : [],
    butterflies: Array.isArray(L.butterflies) ? L.butterflies.filter(b => b && (b.status === 'pending' || b.status === 'triggered')).map(b => ({ id:b.id, title:b.title, dueAt:b.dueAt, crossLife:!!b.crossLife })) : [],
    archiveCount: Array.isArray(L.livesArchive) ? L.livesArchive.length : 0,
    stats: clone(v.stats || {})
  };
}
function view(s){
  s = s || currentState();
  const v = peekStory(s);
  if(!s || !v) return null;
  return clone(buildView(s, v));
}
function freeScene(s){
  s = s || currentState();
  if(!s || !s.created || s.mortalDead) return null;
  const v = peekStory(s);
  if(!v) return null;
  const now = monthOf(s);
  const viewData = buildView(s, v);
  const all = offers(s, { limit:12 });
  const activeKinds = ['thread','old','tpl','content','legacy','world'];
  const active = all.filter(o => activeKinds.indexOf(o.kind) >= 0);
  let picks = all.slice(0, 4);
  if(active.length && !picks.some(o => activeKinds.indexOf(o.kind) >= 0)){
    picks = picks.slice(0, 3).concat(active[0]);
  }
  const choices = [];
  picks.forEach(o => {
    const c = o.choices[0];
    if(!c) return;
    const meta = choiceMetaText(c);
    choices.push({
      label:c.label,
      sub:(o.title + (meta ? ' · ' + meta : '')).slice(0, 96),
      months:c.months,
      run(){ return act(s, o.id, c.id, { via:'scene' }); },
      next:null
    });
  });
  if(active.length){
    const o = active[0];
    const special = o.choices.find(c => c.refuse || /defer|snooze|暂缓|暂不理会|拒绝|不再/.test(c.id + ' ' + c.label));
    if(special && !picks.some(p => p.id === o.id && p.choices[0] && p.choices[0].id === special.id)){
      const meta = choiceMetaText(special);
      choices.push({
        label:special.label,
        sub:(o.title + (meta ? ' · ' + meta : '')).slice(0, 96),
        months:special.months,
        run(){ return act(s, o.id, special.id, { via:'scene-special' }); },
        next:null
      });
    }
  }
  choices.push({
    label:'暂不理会眼前这些，静过一月',
    sub:'得 心境平和 · 1 个月',
    months:1,
    run(){ return act(s, 'action:rest', 'rest', { via:'scene-pass' }); },
    next:null
  });
  const doingText = v.doing ? v.doing.label : (v.residence ? '居于' + v.residence.name : '自由安排');
  const traitText = (v.traits || []).filter(t => t && t.active !== false).map(t => t.label).slice(0, 4).join('、') || '尚无显著印记';
  const activeThreads = (v.threads || []).filter(th => th && OPEN03_ACTIVE_STATUS.indexOf(th.status) >= 0);
  const threadText = activeThreads.map(th => th.title).slice(0, 2).join('、');
  const oppText = picks.slice(0, 3).map(o => o.title).join('、') || '眼下没有急事';
  const lines = [
    '你今年 ' + Math.floor(ageMonthsOf(s) / 12) + ' 岁，身在' + locNameOf(s) + '，时节是' + seasonNameOf(s) + '。',
    '此刻在做：' + doingText + '。' + (v.residence ? '住处：' + v.residence.name + '。' : '') + (v.topic ? '专题：' + v.topic.label + '。' : '还没有定下专题，可随缘，也可自己挑一件想做到底的事。'),
    '身世与性情：' + traitText + '。',
    threadText ? '心里记挂的事：' + threadText + '。' : '眼下没有悬而未决的牵挂。',
    '眼前能做的：' + oppText + '。不接新事、转身离开，也都不会耽误日子。'
  ];
  return {
    id:'open03_free_hub',
    title:'此刻 · ' + locNameOf(s),
    tag:'自由身 · ' + seasonNameOf(s) + ' · ' + Math.floor(ageMonthsOf(s) / 12) + '岁',
    text:lines.join('\n'),
    storyEvent:'open03_free_hub', _replay:null, urgent:false,
    changes:[
      { label:'在做', value:doingText },
      { label:'所在', value:locNameOf(s) + (v.residence ? ' · ' + v.residence.name : '') },
      { label:'身世', value:traitText },
      { label:'牵挂', value:threadText || '无' }
    ],
    situationHtml:situationHtml([['在做', doingText], ['所在', locNameOf(s)], ['机会', oppText]]),
    choices
  };
}
function pendingFreeSceneRows(s){
  const st = s && s.v55Story;
  if(!st || !Array.isArray(st.pending) || !st.pending.length) return [];
  const rows = st.pending.map(id => (st.scheduled || []).find(x => x && x.id === id));
  if(rows.some(r => !r)) return [{ eventId:'pending_unknown', meta:{} }];
  return rows.filter(row => !!(row && (row.eventId === 'v55_birth' || (row.meta && (row.meta.v10Kind === 'butterfly' || row.meta.forced)))));
}
function isHubVisible(s){
  s = s || currentState();
  if(!s || !s.created || s.mortalDead) return false;
  if(s.mingTu && s.mingTu.lastResult) return false;
  const v = peekStory(s);
  if(!v) return false;
  if(v.mode === 'free'){ if(pendingFreeSceneRows(s).length) return false; }
  else if(s.v55Story && Array.isArray(s.v55Story.pending) && s.v55Story.pending.length > 0) return false;
  const m = s.mingTu || {};
  if(m.active && m.active !== 'open03_free_hub'){
    const sc = (window.V34Destiny && V34Destiny.SCENES && V34Destiny.SCENES[m.active]) || null;
    if(sc) return false;
  }
  return true;
}
function mountHtml(s){
  s = s || currentState();
  if(!s || !s.created || s.mortalDead) return '';
  const v = peekStory(s);
  if(!v) return '';
  const E = esc;
  const viewData = buildView(s, v);
  const allRaw = offers(s, { limit:20 });
  const activeKinds = ['thread','old','legacy','tpl','content','world'];
  const mustOffers = allRaw.filter(o => activeKinds.indexOf(o.kind) >= 0);
  const actionFound = allRaw.filter(o => o.kind === 'action');
  const actionPriority = ['action:rest','action:topic','action:homestead','action:work','action:seek','action:travel','action:cultivate','action:learn'];
  const orderedActions = [];
  actionPriority.forEach(id => { const hit = actionFound.find(o => o.baseId === id); if(hit) orderedActions.push(hit); });
  actionFound.forEach(o => { if(orderedActions.indexOf(o) < 0) orderedActions.push(o); });
  const all = [];
  const addOffer = o => { if(o && !all.some(x => x.id === o.id)) all.push(o); };
  mustOffers.slice(0, 2).forEach(addOffer);
  orderedActions.forEach(addOffer);
  mustOffers.slice(2).forEach(addOffer);
  allRaw.forEach(addOffer);
  all.splice(10);
  const activeThreads = viewData.threads.active;
  const past = viewData.threads.past.slice(-3).reverse();
  const traitsHtml = viewData.traits.slice(0, 6).map(t => '<span class="open03-chip" title="' + E(t.desc) + '">' + E(t.label) + '</span>').join('') || '<span class="open03-muted">尚无显著印记</span>';
  const kindLabel = { thread:'牵挂', old:'旧事', content:'见闻', legacy:'旧传奇', tpl:'机缘', action:'日常', world:'旧闻' };
  const offersHtml = all.map(o => {
    const btns = (o.choices || []).map((c, i) => {
      const meta = choiceMetaText(c);
      return '<button type="button" class="open03-act v10-btn' + (i === 0 ? ' primary' : '') + '" data-open03="act" data-offer="' + E(o.id) + '" data-choice="' + E(c.id) + '" data-months="' + E(c.months) + '"><b>' + E(c.label) + '</b>' + (meta ? '<small>' + E(meta) + '</small>' : '') + '</button>';
    }).join('');
    return '<div class="open03-offer" data-kind="' + E(o.kind) + '"><div class="open03-offer-head"><b>' + E(o.title) + '</b><span>' + E(kindLabel[o.kind] || '机会') + '</span></div><p>' + E(o.summary || '') + '</p><div class="open03-offer-actions">' + btns + '</div></div>';
  }).join('') || '<div class="open03-muted">此刻没有必须接的事，可以歇一歇。</div>';
  const threadHtml = activeThreads.length ? activeThreads.map(th => {
    const stName = th.status === 'investigate' ? '需调查' : th.status === 'remedy' ? '需补救' : th.visibility === 'rumor' ? '听到消息' : th.status === 'open' ? '进行中' : '待定';
    return '<div class="open03-thread"><b>' + E(th.title) + '</b><span>' + E(stName) + '</span>' + (th.outcome ? '<p>' + E(th.outcome) + '</p>' : '') + '</div>';
  }).join('') : '<div class="open03-muted">眼下没有悬而未决的牵挂。</div>';
  const pastHtml = past.length ? past.map(th => '<div class="open03-past"><b>' + E(th.title) + '</b><span>' + E(th.outcome || th.status) + '</span></div>').join('') : '';
  const legacyHtml = viewData.legacyPaused ? '<div class="open03-legacy"><b>旧传奇暂存</b><div class="open03-offer-actions">' +
      '<button type="button" class="open03-act v10-btn primary" data-open03="legacy" data-legacy="resume">继续旧传奇</button>' +
      '<button type="button" class="open03-act v10-btn" data-open03="legacy" data-legacy="pause">保持暂存</button>' +
      '<button type="button" class="open03-act v10-btn" data-open03="legacy" data-legacy="exit">退出旧传奇</button></div></div>' : '';
  const topicHtml = viewData.topic ? '<span class="open03-topic">专题：' + E(viewData.topic.label) + '</span>' : '<span class="open03-topic open03-muted">专题：随缘</span>';
  const bioHtml = viewData.biography ? '<div class="open03-bio"><b>当世生平</b><p>' + E(viewData.biography.summary || '') + '</p></div>' : '';
  return '<section id="open03StoryMount" class="open03-mount" aria-label="身世与牵挂">' +
    '<div class="open03-head"><div><b>身世与牵挂</b><span>' + E(viewData.place.name) + ' · ' + E(viewData.ageYears) + '岁 · ' + E(viewData.doing ? viewData.doing.label : '自由安排') + '</span></div>' +
    '<button type="button" class="open03-link" data-open03="panel">旧传奇与下一世</button></div>' +
    '<div class="open03-row"><span class="open03-label">在做</span><span>' + E(viewData.doing ? viewData.doing.label : (viewData.residence ? '居于' + viewData.residence.name : '尚未定下营生')) + '</span>' + topicHtml + '</div>' +
    '<div class="open03-row"><span class="open03-label">身世</span><span class="open03-chips">' + traitsHtml + '</span></div>' +
    '<div class="open03-row"><span class="open03-label">牵挂</span><div class="open03-threads">' + threadHtml + '</div></div>' +
    legacyHtml +
    '<div class="open03-subhead"><b>眼前可做</b><span>' + all.length + ' 件（可暂缓、拒绝或离开）</span></div>' +
    '<div class="open03-offers">' + offersHtml + '</div>' +
    (pastHtml ? '<details class="open03-pastbox"><summary>回访旧事 · 近 ' + past.length + ' 件</summary>' + pastHtml + '</details>' : '') +
    bioHtml +
  '</section>';
}
function performActFromUI(s, offerId, choiceId){
  s = s || currentState();
  if(!s || !s.created) return { ok:false, reason:'尚未入世' };
  if(s.mortalDead){ toastSafe('此生已落幕'); return { ok:false, reason:'此生已落幕' }; }
  const beforeUnlock = Object.keys(s.unlock40 || {});
  const res = act(s, offerId, choiceId, { via:'ui' });
  if(!res || res.ok === false){ toastSafe((res && res.reason) || '此事暂时做不成'); return res || { ok:false }; }
  if(res.duplicate){ toastSafe(res.text || '这件事已经办过了'); return res; }
  const months = Math.max(0, Number(res.months) || 0);
  if(months > 0){
    try {
      if(window.V3 && typeof V3.advanceWorldTime === 'function') V3.advanceWorldTime(months, '自由人生·' + (res.title || '行事'), { deferSave:true });
      else if(window.V34Destiny && typeof V34Destiny.passMonths === 'function') V34Destiny.passMonths(months, '自由人生');
    } catch(_){ /* 忽略 */ }
  }
  const added = Object.keys(s.unlock40 || {}).filter(k => beforeUnlock.indexOf(k) < 0);
  const unlockedNow = added.map(k => ({ id:k, name:featureName(k), via:(s.unlock40[k] && s.unlock40[k].via) || '' }));
  try {
    if(window.V34Destiny && typeof V34Destiny.pushBookEntry === 'function'){
      V34Destiny.pushBookEntry(s, { type:'act', title:res.title || '自由人生', choice:res.choiceLabel || '行事', text:res.text || '', summary:String(res.text || '').split('\n').pop().slice(0, 50), gains:(res.gains || []).slice(0, 5) });
    }
  } catch(_){ /* 忽略 */ }
  if(!s.mingTu) s.mingTu = { queue:[], active:null, seen:{}, lastResult:null, book:[], unlockedFeed:[], lastUrgentMonth:-99 };
  s.mingTu.active = null;
  s.mingTu.lastResult = { title:res.title || '自由人生', choice:res.choiceLabel || '行事', text:res.text || '', gains:(res.gains || []).slice(0, 8), months:months, unlockedNow, nextId:null };
  try { if(typeof saveState === 'function') saveState(); } catch(_){ /* 忽略 */ }
  try { if(typeof window.renderGame === 'function') window.renderGame(); } catch(_){ /* 忽略 */ }
  return res;
}
function freeBirthChoices(s){
  return [
    { key:'trait:kept_ember', label:'抓住手边旧物不放', trait:{ id:'trait:kept_ember', label:'念着灯下暖', desc:'出生那夜攥住手边旧物，从此对灯下等候的人格外心软。' }, text:'你攥住手边那件旧物不肯松手，屋里人笑说这孩子念旧。', gains:['身世印记：念着灯下暖'] },
    { key:'trait:listened_rain', label:'睁眼望着窗外天光', trait:{ id:'trait:listened_rain', label:'听得见雨声', desc:'出生时听了很久窗外的动静，能在别人沉默时听见没说出口的话。' }, text:'你没有哭闹，只睁眼望着窗外的天光与屋檐滴水，像在听什么。', gains:['身世印记：听得见雨声'] },
    { key:'trait:family_bond', label:'哭出声让屋里人围过来', trait:{ id:'trait:family_bond', label:'念家', desc:'记着家里那盏灯，走远了也会回头。' }, text:'你哭出声，屋里人全围了过来。那一夜，你记住了被围着的暖意。', gains:['身世印记：念家'] }
  ];
}
function freeBirthScene(s, meta){
  const origin = buildOriginSnapshot(s);
  const loc = currentLocObj(s);
  const choices = freeBirthChoices(s).map((c, idx) => ({
    label:c.label, sub:'得 ' + (c.gains[0] || '身世印记') + ' · 12 个月', months:12,
    run(){ return resolveFreeBirthChoice(s, idx); }, next:null
  }));
  const potText = (origin.potentials || []).map(p => p.label + '·' + p.tierName).join('、');
  const text = [
    '你降生在' + (origin.placeName || loc.name) + '的' + (origin.familyName || '凡尘人家') + '。' + (origin.circumstanceText || '日子平常。'),
    '没有预设剧本，只带着这一方水土与潜质（' + (potText || '寻常资质') + '）来到人间。'
  ].join('\n');
  return {
    id:meta && meta.id, title:'初到人间', tag:'幼年 · 出生 · 自由身', text,
    next:null, _replay:meta, storyEvent:'v55_birth',
    changes:[
      { label:'出身', value:(origin.familyName || '凡尘人家') + ' · ' + (origin.placeName || loc.name) },
      { label:'潜质', value:potText || '寻常资质' }
    ],
    choices
  };
}
function resolveFreeBirthChoice(s, idx){
  const list = freeBirthChoices(s);
  const c = list[idx] || list[0];
  const st = s.v55Story || {};
  if(st.seen) st.seen.v55_birth = s.worldMonths || 1;
  const v = ensure(s);
  if(v){
    addTrait(s, Object.assign({ kind:'chosen', source:'出生选择', month:monthOf(s) }, c.trait));
    recordFootprint(s, { kind:'birth', title:'出生印记 · ' + c.trait.label, text:c.text, cause:'出生时选择「' + c.label + '」' });
    recordHistory(s, v, { type:'birth', choice:idx, trait:c.trait.id });
  }
  return { text:c.text + '\n\n这一年你只做了一件事：活下来，长高了一点。往后日子还长，怎么过由你自己拿主意。', gains:c.gains.slice(), months:12 };
}
function restoreReincarnateGuard(){
  try {
    const T = window.V10Story;
    if(T && T.reincarnateWithLife && T.reincarnateWithLife.__v10DeadGuard) T.reincarnateWithLife = reincarnateWithLife;
  } catch(_){ /* 忽略 */ }
}
function installRuntimeWrappers(){
  try {
    const D2 = window.V34Destiny;
    if(D2 && typeof D2.currentScene === 'function' && !D2.__open03SceneWrap){
      const origCurrent = D2.currentScene;
      D2.currentScene = function(){
        const s = currentState();
        if(!s || !s.created || s.mortalDead) return origCurrent.apply(this, arguments);
        const v = peekStory(s);
        if(!v) return origCurrent.apply(this, arguments);
        const m = s.mingTu || {};
        const freeMode = v.mode === 'free';
        const pendingV55 = freeMode ? pendingFreeSceneRows(s).length > 0 : !!(s.v55Story && Array.isArray(s.v55Story.pending) && s.v55Story.pending.length > 0);
        const activeId = m.active && m.active !== 'open03_free_hub' ? m.active : '';
        const activeScene = activeId && D2.SCENES ? D2.SCENES[activeId] : null;
        const legacyActive = v.mode === 'legacy' && v.saga && v.saga.status === 'active';
        if(pendingV55 || activeScene) return origCurrent.apply(this, arguments);
        if(legacyActive) return freeScene(s) || origCurrent.apply(this, arguments);
        return freeScene(s) || origCurrent.apply(this, arguments);
      };
      D2.__open03SceneWrap = true;
    }
    if(D2 && typeof D2.peekCurrentScene === 'function' && !D2.__open03PeekWrap){
      const origPeek = D2.peekCurrentScene;
      D2.peekCurrentScene = function(s){
        const existing = origPeek.apply(this, arguments);
        if(existing) return existing;
        const st = s || currentState();
        if(!st || !st.created || st.mortalDead) return existing;
        const v = peekStory(st);
        if(!v) return existing;
        let cultReady = false;
        try {
          const hasCult = (window.V55Story && typeof V55Story.tabUnlocked === 'function' && V55Story.tabUnlocked(st, 'cult')) || !!(st.v55Tabs && st.v55Tabs.cult);
          if(hasCult && typeof window.qiMax === 'function'){
            const qm = Number(window.qiMax(st));
            cultReady = Number.isFinite(qm) && qm > 0 && Number(st.qi) >= qm;
          }
        } catch(_){ /* 忽略 */ }
        if(cultReady) return existing;
        if(isHubVisible(st)) return freeScene(st) || existing;
        return existing;
      };
      D2.__open03PeekWrap = true;
    }
  } catch(_){ /* 忽略 */ }
  try {
    const S = window.V34Systems;
    if(S && typeof S.startFreshCharacter === 'function' && !S.__open03StartWrap){
      const origStart = S.startFreshCharacter;
      S.startFreshCharacter = function(){
        window.__open03StartFlow = true;
        try { return origStart.apply(this, arguments); }
        finally { window.__open03StartFlow = false; }
      };
      S.__open03StartWrap = true;
    }
  } catch(_){ /* 忽略 */ }
  try {
    const O = window.V6Origin;
    if(O && typeof O.buildBirthScene === 'function' && !O.__open03BirthWrap){
      const origBirth = O.buildBirthScene;
      O.buildBirthScene = function(s, meta){
        const v = s && s.v10Story;
        const free = !!(v && v.mode === 'free') || !!(s && s.__open03Mode === 'free');
        if(!free) return origBirth.apply(this, arguments);
        return freeBirthScene(s, meta);
      };
      O.__open03BirthWrap = true;
    }
  } catch(_){ /* 忽略 */ }
}

/* ==================== 外部视图 ==================== *//* ==================== 外部视图 ==================== */
function currentLife(s){ s = s || currentState(); const v = ensure(s); return v ? LIFE_BY_ID[v.lifeId] || null : null; }
function currentSaga(s){ s = s || currentState(); const v = ensure(s); return v && v.saga ? SAGA_BY_ID[v.saga.sagaId] || null : null; }
function currentStage(s){ s = s || currentState(); const v = ensure(s); const saga = currentSaga(s); return v && saga && v.saga ? getStage(saga, v.saga.stageId) : null; }
function visible(s){
  s = s || currentState();
  const v = peekStory(s);
  if(!s || !v) return null;
  const L = legacyOf(s);
  const life = v.lifeId ? LIFE_BY_ID[v.lifeId] || null : null;
  const saga = v.saga && v.saga.sagaId ? SAGA_BY_ID[v.saga.sagaId] || null : null;
  const stage = saga && v.saga ? getStage(saga, v.saga.stageId) : null;
  const pending = (L.butterflies || []).filter(b => b && (b.status === 'pending' || b.status === 'triggered')).map(b => ({
    id:b.id, title:b.title, defId:b.defId, dueAt:b.dueAt, monthsLeft:Math.max(0, Number(b.dueAt) - monthOf(s)), crossLife:!!b.crossLife, status:b.status
  }));
  const resolved = (L.butterflies || []).filter(b => b && b.status === 'resolved').slice(-6).map(b => ({ id:b.id, title:b.title, outcome:b.outcome || '', at:b.resolvedAt || 0 }));
  const growthIdx = Math.min(Number(v.growthStage) || 0, life && Array.isArray(life.growth) ? life.growth.length : 0);
  const vd = buildView(s, v);
  return {
    version:VERSION,
    mode:vd.mode, bound:vd.bound, unbound:vd.unbound,
    origin:vd.origin, traits:vd.traits, doing:vd.doing, residence:vd.residence, work:vd.work,
    topic:vd.topic, topics:vd.topics, threads:vd.threads, promises:vd.promises, impacts:vd.impacts,
    biography:vd.biography, legacyPaused:vd.legacyPaused, legacy:vd.legacy, migration:vd.migration,
    life: life ? {
      id:life.id, name:life.name, epithet:life.epithet, style:life.style, difficulty:life.difficulty,
      ability:life.ability, growth:life.growth, nemesis:life.nemesis, endings:life.endings, opening:life.opening, truthHint:life.truthHint,
      exclusiveEventCount:lifeExclusiveEvents(life.id).length
    } : null,
    saga: saga ? {
      id:saga.id, name:saga.name, summary:saga.summary, style:saga.style, lifeId:saga.lifeId || '',
      status:v.saga.status, failed:!!v.saga.failed, endingId:v.saga.endingId || '',
      paused:v.saga.status === 'paused',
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
      count:(L.truths || []).length, total:TRUTHS.length, unlocked:(L.truths || []).length >= TRUTHS.length,
      items:(L.truths || []).map(id => TRUTH_BY_ID[id]).filter(Boolean),
      all:TRUTHS.map(t => ({ id:t.id, name:(L.truths || []).indexOf(t.id) >= 0 ? t.name : '？？？', hint:t.hint, unlocked:(L.truths || []).indexOf(t.id) >= 0 }))
    },
    endings:{
      count:(L.endings || []).length, total:ENDINGS.length,
      items:(L.endings || []).map(x => ({ endingId:x.endingId, name:x.name, at:x.at, lifeId:x.lifeId, grade:x.grade }))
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
  } catch(_){ /* 忽略 */ }
}
function cardHtml(s){
  s = s || currentState();
  if(!s || !s.created) return '';
  if(!s.v10Story && !s.v55Story) return '';
  const v = peekStory(s);
  if(!v) return '';
  const E = esc;
  const viewData = buildView(s, v);
  const L = legacyOf(s);
  const life = v.lifeId ? LIFE_BY_ID[v.lifeId] : null;
  const saga = v.saga && v.saga.sagaId ? SAGA_BY_ID[v.saga.sagaId] : null;
  const doing = viewData.doing ? viewData.doing.label : (viewData.residence ? '居于' + viewData.residence.name : '自由安排');
  const opps = offers(s, { limit:3 }).map(o => o.title);
  const traits = viewData.traits.slice(0, 3).map(t => t.label).join('、') || '身世初定';
  const lastImpact = viewData.impacts[0] ? viewData.impacts[0].title : (viewData.legacyPaused ? '旧传奇暂存' : '尚无大事');
  let legacyLine = '自由身 · 未绑定任何主线';
  if(saga){
    const st = v.saga.status;
    if(st === 'paused') legacyLine = '旧传奇暂存：' + saga.name;
    else if(st === 'active') legacyLine = '旧传奇进行中：' + saga.name;
    else if(st === 'exited') legacyLine = '已退出旧传奇，旧日所得仍在';
    else legacyLine = '旧传奇：' + saga.name;
  } else if(life) legacyLine = '旧人生：' + life.name;
  return '<div class="v10-card open03-card" id="v10StoryCard">' +
    '<div class="v10-card-head"><b>身世与牵挂</b><span>' + E(v.mode === 'legacy' ? '旧传奇' : '自由人生') + '</span></div>' +
    '<div class="v10-card-line">在做：' + E(doing) + ' · 所在：' + E(viewData.place.name) + '</div>' +
    '<div class="v10-card-line">身世：' + E(traits) + '</div>' +
    '<div class="v10-card-line">眼前机会：' + E(opps.join('、') || '暂无急事，可自由安排') + '</div>' +
    '<div class="v10-card-line">过往影响：' + E(lastImpact) + ' · 足迹 ' + ((v.footprints || []).length) + ' 条</div>' +
    '<div class="v10-card-line">' + E(legacyLine) + ' · 旧日人生剧本 24 种可在面板主动开启</div>' +
    '<div class="v10-card-line">真相碎片 ' + (L.truths || []).length + '/' + TRUTHS.length + ' · 结局 ' + (L.endings || []).length + '/' + ENDINGS.length + ' · 待回响因果 ' + (L.butterflies || []).filter(b => b && (b.status === 'pending' || b.status === 'triggered')).length + '</div>' +
    '<button type="button" class="v10-card-btn" data-v10="openPanel">展开身世与牵挂 ›</button>' +
  '</div>';
}
function truthName(id){ const T = TRUTH_BY_ID[id]; return T ? T.name : id; }
function panelHtml(s){
  s = s || currentState();
  const v = peekStory(s);
  if(!s || !v) return '';
  const E = esc;
  const L = legacyOf(s);
  const life = v.lifeId ? LIFE_BY_ID[v.lifeId] || null : null;
  const saga = v.saga && v.saga.sagaId ? SAGA_BY_ID[v.saga.sagaId] || null : null;
  const stage = saga && v.saga ? getStage(saga, v.saga.stageId) : null;
  const idx = stage && saga ? stageIndex(saga, stage.id) : -1;
  const now = monthOf(s);
  const pendingLife = pendingLifeId && LIFE_BY_ID[pendingLifeId] ? LIFE_BY_ID[pendingLifeId] : null;
  const growthIdx = life ? Math.min(Number(v.growthStage) || 0, life.growth.length) : 0;
  const growthHtml = life ? life.growth.map((g, i) => {
    const done = i < growthIdx;
    return '<div class="v10-row"><b>' + (done ? '✓ ' : '○ ') + E(g.name) + ' · ' + g.ageYears + '岁</b><span>' + E(g.desc) + '</span></div>';
  }).join('') : '<div class="v10-muted">自由人生没有预设成长路线；你的经历会留下身世特征、在做之事与足迹。当前已留下 ' + ((v.footprints || []).length) + ' 条足迹。</div>';
  const viewData = buildView(s, v);
  const doing = viewData.doing ? viewData.doing.label : (viewData.residence ? '居于' + viewData.residence.name : '自由安排');
  const traitRows = viewData.traits.length ? viewData.traits.map(t => '<div class="v10-row"><b>' + E(t.label) + '</b><span>' + E(t.desc || '') + '</span></div>').join('') : '<div class="v10-muted">身世初定，尚无更多印记。</div>';
  const activeThreads = viewData.threads.active;
  const threadRows = activeThreads.length ? activeThreads.map(th => '<div class="v10-row"><b>' + E(th.title) + '</b><span>' + E(th.status === 'investigate' ? '需调查' : th.status === 'remedy' ? '需补救' : th.visibility === 'rumor' ? '听到消息' : '进行中') + (th.outcome ? ' · ' + E(th.outcome) : '') + '</span></div>').join('') : '<div class="v10-muted">眼下没有悬而未决的牵挂。</div>';
  const promiseRows = viewData.promises.length ? viewData.promises.map(pr => '<div class="v10-row"><b>' + E(pr.label) + '</b><span>' + E(pr.status === 'open' ? '未践 · 约 ' + Math.max(0, Number(pr.dueAt) - now) + ' 月后到期' : pr.status) + '</span></div>').join('') : '';
  const panelOffers = offers(s, { limit:6 });
  const offerRows = panelOffers.map(o => '<div class="v10-row"><b>' + E(o.title) + '</b><span>' + E((o.choices && o.choices[0] && o.choices[0].label) || '') + '</span></div>').join('');
  const legacyCtrl = viewData.legacyPaused ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="legacyResume">继续旧传奇</button><button type="button" class="v10-btn" data-v10="legacyPause">保持暂存</button><button type="button" class="v10-btn" data-v10="legacyExit">退出旧传奇</button></div>' : '';
  const stageHtml = v.saga && saga ? (
    '<div class="v10-row"><b>' + E(saga.name) + '</b><span>' + (v.saga.status === 'active' ? '进行中' : v.saga.status === 'paused' ? '已暂存' : v.saga.status === 'exited' ? '已退出' : v.saga.status === 'failed' ? '已失败' : '已收束') + (v.saga.endingId && ENDING_BY_ID[v.saga.endingId] ? ' · ' + E(ENDING_BY_ID[v.saga.endingId].name) : '') + '</span></div>' +
    (stage ? '<div class="v10-row"><b>第 ' + (idx + 1) + '/' + saga.stages.length + ' 折 · ' + E(stage.title) + '</b><span>' + E(stage.say ? '「' + stage.say + '」——' + (stage.speaker || '') : (saga.style || '剧情')) + '</span></div>' : '') +
    '<div class="v10-note" style="margin-top:5px">' + E(saga.summary || '') + '</div>' + legacyCtrl
  ) : '<div class="v10-note">当前没有正在进行的剧情线。' + (v.mode === 'free' ? '你在过自由人生，随时可从下方主动开启一条旧传奇。' : '') + '</div>';
  const universal = universalSagas();
  const doneMap = {};
  (L.sagasDone || []).forEach(x => { if(!doneMap[x.sagaId]) doneMap[x.sagaId] = x; });
  const activeSagaId = v.saga && ['active','paused'].indexOf(v.saga.status) >= 0 ? v.saga.sagaId : '';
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
  const pendingBf = (L.butterflies || []).filter(b => b && (b.status === 'pending' || b.status === 'triggered')).sort((a, b) => a.dueAt - b.dueAt);
  const resolvedBf = (L.butterflies || []).filter(b => b && b.status === 'resolved').slice(-5).reverse();
  const bfHtml = (pendingBf.length ? pendingBf.map(b => {
    const left = Math.max(0, Number(b.dueAt) - now);
    return '<div class="v10-row"><b>待回响 · ' + E(b.title) + '</b><span>' + E(b.sourceTitle || '旧日选择') + ' · 约 ' + E(formatSpan(left)) + '后' + (b.crossLife ? ' · 跨世' : '') + '</span></div>';
  }).join('') : '<div class="v10-muted">尚无悬而未决的蝴蝶效应。重要选择会在数年、数十年乃至转世后回响。</div>') +
  (resolvedBf.length ? '<div class="v10-sec-head" style="margin-top:8px"><b>已落定的回响</b><span>近 ' + resolvedBf.length + ' 条</span></div>' + resolvedBf.map(b => '<div class="v10-row"><b>' + E(b.title) + '</b><span>' + E(String(b.outcome || '').slice(0, 58)) + '</span></div>').join('') : '');
  const truthHtml = TRUTHS.map(t => {
    const got = (L.truths || []).indexOf(t.id) >= 0;
    return '<div class="v10-row"><b>' + (got ? '◆ ' + E(t.name) : '◇ ？？？') + '</b><span>' + E(got ? t.text : t.hint) + '</span></div>';
  }).join('') + ((L.truths || []).length >= TRUTHS.length ? '<div class="v10-note" style="margin-top:7px;color:#365347">终极真相已揭开：' + E(D.ultimateTruth || '') + '</div>' : '');
  const endingsHtml = (L.endings || []).length
    ? L.endings.slice().reverse().map(x => {
        const e = ENDING_BY_ID[x.endingId] || {};
        return '<div class="v10-row"><b>' + E(e.name || x.name) + ' · ' + E(e.grade || '') + '</b><span>' + E(e.text || '') + '</span></div>';
      }).join('')
    : '<div class="v10-muted">尚未抵达任何重大人生结局。完成一条剧情线或走完此生，都会在万古中留下一页。</div>';
  const archive = Array.isArray(L.livesArchive) ? L.livesArchive : [];
  const archiveHtml = archive.length ? '<div class="v10-sec-head" style="margin-top:8px"><b>前世生平</b><span>已录 ' + archive.length + ' 世</span></div>' + archive.slice(-4).reverse().map(a => '<div class="v10-row"><b>' + E(a.title || '此生') + ' · ' + E(a.ageYears || 0) + '岁</b><span>' + E(a.summary || '') + '</span></div>').join('') : '';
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
  const thisTitle = life ? life.name : '自由身';
  const thisSub = life ? life.epithet : '未绑定任何主线';
  const thisNote = life ? E(life.opening) : ('你生于' + E(viewData.origin.placeName || locNameOf(s)) + '的' + E(viewData.origin.familyName || '凡尘人家') + '，没有预设的剧本；' + E(viewData.origin.circumstanceText || '') + '往后要做什么、去哪里，都由你一步步走出来。');
  const thisExtra = life ? (
      '<div class="v10-row"><b>特殊能力 · ' + E(life.ability.name) + '</b><span>' + E(life.ability.desc) + '</span></div>' +
      '<div class="v10-row"><b>宿敌 · ' + E(life.nemesis.name) + '（' + E(life.nemesis.title) + '）</b><span>' + E(life.nemesis.desc) + '</span></div>' +
      '<div class="v10-row"><b>宿敌之言</b><span>' + E((life.nemesis.lines || []).map(x => '「' + x + '」').join(' ')) + '</span></div>' +
      '<div class="v10-row"><b>真相线索</b><span>' + E(life.truthHint || '') + '</span></div>'
    ) : (
      '<div class="v10-row"><b>在做</b><span>' + E(doing) + ' · ' + E(viewData.place.name) + '</span></div>' +
      '<div class="v10-row"><b>专题</b><span>' + E(viewData.topic ? viewData.topic.label : '随缘') + '</span></div>'
    );
  const nextLabel = pendingLife ? '下一世：' + E(pendingLife.name) : '下一世：自由人生（不预设剧本）';
  return '<div class="v10-panel">' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>此世 · ' + E(thisTitle) + '</b><span>' + E(thisSub) + '</span></div>' +
      '<div class="v10-note">' + thisNote + '</div>' +
      thisExtra +
      '<div class="v10-sec-head" style="margin-top:8px"><b>身世与性情</b><span>' + viewData.traits.length + ' 条印记</span></div>' +
      traitRows +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>当前剧情线</b><span>' + (v.saga && saga ? (v.saga.status === 'active' ? '第 ' + (idx + 1) + '/' + saga.stages.length + ' 折' : v.saga.status === 'paused' ? '已暂存' : v.saga.status === 'exited' ? '已退出' : '已收束') : '自由身') + '</span></div>' +
      stageHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>眼前机会与牵挂</b><span>' + activeThreads.length + ' 桩牵挂</span></div>' +
      '<div class="v10-muted" style="margin-bottom:5px">机会可暂缓、拒绝或离开；拒绝后同类事不会换个标题再来。想动手时回到命途页即可。</div>' +
      threadRows + promiseRows +
      (offerRows ? '<div class="v10-sec-head" style="margin-top:8px"><b>眼前可做</b><span>近 ' + panelOffers.length + ' 件</span></div>' + offerRows : '') +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>成长路线</b><span>' + (life ? growthIdx + '/' + life.growth.length : (v.footprints || []).length + ' 条足迹') + '</span></div>' +
      growthHtml +
      ((v.footprints || []).length ? '<div class="v10-sec-head" style="margin-top:8px"><b>过往影响</b><span>近 ' + Math.min(6, (v.footprints || []).length) + ' 条</span></div>' + (v.footprints || []).slice(-6).reverse().map(fp => '<div class="v10-row"><b>' + E(fp.title || '旧事') + '</b><span>' + E(fp.cause || '亲身经历') + ' · ' + E(String(fp.text || '').slice(0, 46)) + '</span></div>').join('') : '') +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>蝴蝶效应</b><span>待回响 ' + pendingBf.length + ' 条</span></div>' +
      bfHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>诸天真相</b><span>' + (L.truths || []).length + '/' + TRUTHS.length + ' 枚</span></div>' +
      truthHtml +
      ((L.truths || []).length >= TRUTHS.length ? '<div class="v10-actions"><button type="button" class="v10-btn primary" data-v10="breakDao">以七枚真相 · 撕页破局</button><button type="button" class="v10-btn" data-v10="closePanel">暂不落笔</button></div>' : '') +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>重大人生结局</b><span>已收录 ' + (L.endings || []).length + '/' + ENDINGS.length + '</span></div>' +
      endingsHtml +
      archiveHtml +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>经典剧情线</b><span>' + universal.length + ' 条可开启</span></div>' +
      '<div class="v10-muted" style="margin-bottom:6px">每条剧情线含分支、隐藏条件、失败路线与多结局；当前剧情线收束后可开启下一条。自由人生中可随时主动开启。</div>' +
      '<div class="v10-life-grid">' + sagaButtons + '</div>' +
    '</div>' +
    '<div class="v10-sec">' +
      '<div class="v10-sec-head"><b>人生剧本 · ' + LIVES.length + ' 种</b><span>' + nextLabel + '</span></div>' +
      '<div class="v10-muted" style="margin-bottom:6px">保留 0 岁开局；不择定则进入不预设剧本的自由人生，由你自己过日子。择定旧人生剧本后可开启下一世，真相碎片、结局与跨世因果会随轮回延续；身世特征、在做之事与牵挂不继承。</div>' +
      '<div class="v10-actions" style="margin-bottom:7px">' +
        '<button type="button" class="v10-btn" data-v10="randomLife">下一世 · 自由人生（不预设剧本）</button>' +
        '<button type="button" class="v10-btn primary" data-v10="startNextLife">' + (pendingLife ? '携「' + E(pendingLife.name) + '」转世' : '自由转世（不预设剧本）') + '</button>' +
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
  } catch(_){ /* 忽略 */ }
}
function openPanel(){
  const s = currentState();
  if(!s || !s.created) return false;
  ensure(s);
  ensureStyles();
  const html = '<div class="modal-head"><h2>身世与牵挂 · 万古诸天</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
    '<div class="modal-body v10-modal-body">' + panelHtml(s) + '</div>' +
    '<div class="modal-foot"><button class="btn primary block" data-v10="closePanel">收起剧本</button></div>';
  try {
    if(typeof openModal === 'function'){ openModal(html, false); return true; }
  } catch(_){ /* 忽略 */ }
  try {
    const root = document.getElementById('modalRoot');
    if(root){ root.innerHTML = '<div class="modal-backdrop"><section class="modal-sheet">' + html + '</section></div>'; return true; }
  } catch(_){ /* 忽略 */ }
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
  const S = window.V34Systems;
  if(!S || typeof S.reincarnateV4 !== 'function') return { ok:false, msg:'转世法门尚未开启' };
  try { closeModal(); } catch(_){ /* 忽略 */ }
  const chosen = pendingLifeId ? LIFE_BY_ID[pendingLifeId] || null : null;
  const r = S.reincarnateV4({ name:s.name, startAge:0 });
  return { ok:true, result:r, life:chosen, mode:chosen ? 'legacy' : 'free' };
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
        try { const sc = buildScene(s, meta, ev); if(sc) return sc; } catch(_){ /* 忽略 */ }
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
      const startFlow = !!window.__open03StartFlow;
      const chosen = !!(pendingLifeId && LIFE_BY_ID[pendingLifeId]);
      if(target){
        target.__v10NewLife = true;
        if(startFlow){
          delete target.v10Story;
          delete target.v10LifeId;
          delete target.__open03LegacyDirect;
          target.__open03Mode = chosen ? 'legacy' : 'free';
        } else {
          target.__open03Mode = 'legacy';
          target.__open03LegacyDirect = true;
          if(target.v10Story && typeof target.v10Story === 'object'){
            target.v10Story.mode = 'legacy';
            target.v10Story.bound = true;
          }
        }
      }
      const out = prevReset.apply(this, arguments);
      if(target && startFlow && target.created){ try { ensure(target); } catch(_){ /* 忽略 */ } }
      return out;
    };
    V55Story.__v10ResetHook = true;
  }
  if(typeof V55Story.startLife === 'function' && !V55Story.__v10StartHook){
    const prevStart = V55Story.startLife;
    V55Story.startLife = function(s, opts){
      const target = s || currentState();
      if(target){
        delete target.v10Story;
        delete target.v10LifeId;
        delete target.__open03LegacyDirect;
        target.__v10NewLife = true;
        target.__open03Mode = (pendingLifeId && LIFE_BY_ID[pendingLifeId]) ? 'legacy' : 'free';
      }
      const out = prevStart.apply(this, arguments);
      if(target && target.created){ try { ensure(target); } catch(_){ /* 忽略 */ } }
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
    try { if(cur && cur.created && cur.mortalDead && !(cur.v10Story && cur.v10Story.globalEndingRecorded)) checkGlobalEndings(cur); } catch(_){ /* 忽略 */ }
    carryLegacy = cur && cur.v10Legacy ? clone(cur.v10Legacy) : null;
    let out;
    try { out = prev.apply(this, arguments); }
    finally {
      if(state){
        if(carryLegacy && !state.v10Legacy){ state.v10Legacy = clone(carryLegacy); }
        carryLegacy = null;
        try { ensure(state); } catch(_){ /* 忽略 */ }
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
        try { const s = currentState(); if(s && s.created && s.mortalDead && !(s.v10Story && s.v10Story.globalEndingRecorded)) checkGlobalEndings(s); } catch(_){ /* 忽略 */ }
        return out;
      };
      D2.__v10DeathHook = true;
    }
  } catch(_){ /* 忽略 */ }
  try {
    const V3 = window.V3;
    if(V3 && typeof V3.openV4DeathModal === 'function' && !V3.__v10DeathModalHook){
      const prevModal = V3.openV4DeathModal;
      V3.openV4DeathModal = function(){
        try { const s = currentState(); if(s && s.created && s.mortalDead && !(s.v10Story && s.v10Story.globalEndingRecorded)) checkGlobalEndings(s); } catch(_){ /* 忽略 */ }
        return prevModal.apply(this, arguments);
      };
      V3.__v10DeathModalHook = true;
    }
  } catch(_){ /* 忽略 */ }
}
function registerClock(){
  if(window.V55Clock && typeof V55Clock.registerStage === 'function'){
    try {
      V55Clock.registerStage('story', function(ctx){
        const s = ctx && ctx.s;
        if(s && s.created) tick(s, s.worldMonths);
      }, 'v10-story-tick');
    } catch(_){ /* 忽略 */ }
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
    try { if(typeof closeModal === 'function') closeModal(); } catch(_){ /* 忽略 */ }
    try { if(typeof renderGame === 'function') renderGame(); } catch(_){ /* 忽略 */ }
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
  if(act === 'legacyResume' || act === 'legacyPause' || act === 'legacyExit'){
    const map = { legacyResume:'resume', legacyPause:'pause', legacyExit:'exit' };
    const r = legacyControl(s, map[act]);
    if(r && r.ok) toastSafe(r.text || '旧传奇已更新');
    else toastSafe((r && r.reason) || '旧传奇暂不可动');
    if(act === 'legacyResume'){
      try { if(typeof closeModal === 'function') closeModal(); } catch(_){ /* 忽略 */ }
      try { if(typeof renderGame === 'function') renderGame(); } catch(_){ /* 忽略 */ }
    } else refreshPanel();
    return;
  }
  if(act === 'randomLife'){
    clearPendingLife();
    toastSafe('下一世：自由人生（不预设剧本）');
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
  if(!life) return '自由人生（不预设剧本）：出生只给家庭、地点、境遇与几项潜质，不预定师父、宿敌、爱人或结局；往后按自己的心意生活。也可在下方主动选择一份旧日人生剧本。';
  return life.epithet + ' · 能力「' + life.ability.name + '」 · 宿敌 ' + life.nemesis.name + '（' + life.nemesis.title + '）';
}
function mountOnboardPicker(){
  try {
    if(!document.getElementById('startGame')) return;
    if(document.getElementById('v10OnboardLife')) return;
    const body = document.querySelector('#modalRoot .modal-body');
    if(!body) return;
    const cur = pendingLifeId && LIFE_BY_ID[pendingLifeId] ? pendingLifeId : '';
    const options = '<option value="">自由人生（不预设剧本 · 默认）</option>' + LIVES.map(l => '<option value="' + esc(l.id) + '"' + (cur === l.id ? ' selected' : '') + '>' + esc(l.name) + ' · ' + esc(l.epithet) + '</option>').join('');
    const box = document.createElement('div');
    box.id = 'v10OnboardLife';
    box.className = 'v10-onboard';
    box.innerHTML = '<div class="v10-onboard-head"><span>身世与人生</span><small>保留 0 岁开局 · 默认自由人生</small></div>' +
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
  } catch(_){ /* 忽略 */ }
}
function startOnboardWatcher(){
  if(onboardTimer) return;
  onboardTimer = setInterval(function(){
    try {
      if(document.getElementById('startGame')) mountOnboardPicker();
    } catch(_){ /* 忽略 */ }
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
  installRuntimeWrappers();
  hookClicks();
  startOnboardWatcher();
  try { const s = currentState(); if(s && s.created) ensure(s); } catch(_){ /* 忽略 */ }
  installRuntimeWrappers();
  try { setTimeout(restoreReincarnateGuard, 30); setTimeout(restoreReincarnateGuard, 350); } catch(_){ /* 忽略 */ }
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
  view, offers, act, consume:consumeFact, freeScene, legacyControl, mountHtml, isHubVisible, performActFromUI,
  writeBiography, peekStory, buildOriginSnapshot, topics:OPEN03_TOPICS,
  boot
};
})();
