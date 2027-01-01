/* 04 号内容库 · 因果内容运行时
   - 统一内容库：224 幕人生线 + 84 条独立事件 + 44 条世界/样本素材 + 19 条蝴蝶回响 = 371 条
   - 对外接口：window.CYOpen.content { ensure, view, offers, list, render, act, consume, tick, schedule, resolveId }
   - 只结算本域内容；act 不推进月份；月份由命途场景选项交给现有 V55Clock 推进
   - 不改旧数据、不改旧 v10_story 调度；旧档只读同步进 v10Open04，绝不改写旧字段 */
(function(){
'use strict';
const CYOpen = window.CYOpen = window.CYOpen || {};
const O = CYOpen.overrides || {};
const X = window.V10Open04Extras = window.V10Open04Extras || { worlds:{}, materials:[] };
const D = window.V10Data = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[], plotButterflies:{} };
const VERSION = 1;
const MAX_LOG = 100;
const MAX_HEARD = 60;
const MAX_PROMISES = 40;
const MAX_ECHOES = 60;

const SPOT_LABELS = {
  home:'家中', city:'城里', wild:'野外', sect:'山门', market:'集市', ferry:'渡口',
  clinic:'药铺', road:'路上', temple:'庙前', battlefield:'旧战场', abyss:'深谷',
  hidden:'隐秘处', inn:'客栈', mine:'矿坑', school:'学堂'
};
const KIND_LABELS = {
  origin:'来历', clue:'线索', conflict:'冲突', commission:'托付', consequence:'后果',
  rumor:'传闻', butterfly:'回响', event:'事件', stage:'旧事'
};
const APPROACH_LABELS = {
  favor:'人情', evidence:'证据', craft:'技艺', trade:'交易', migrate:'迁徙', strength:'实力', exit:'退出'
};

function isObj(v){ return !!v && typeof v === 'object' && !Array.isArray(v); }
function num(v, d){ const n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); }
function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }
function replaceAll(text, from, to){ return String(text).split(String(from)).join(String(to)); }
function hashStr(str){
  let h = 2166136261 >>> 0;
  str = String(str == null ? '' : str);
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function esc(v){
  return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ==================== 一、状态与旧档只读迁移 ==================== */
function freshState(){
  return {
    version:VERSION,
    seen:{}, resolved:{}, ignored:{},
    promises:[], pendingEchoes:[], heard:[],
    facts:{}, factList:[], approaches:{},
    knownActors:{}, rel:{},
    world:{ current:'', visited:{}, type:'' },
    flags:{}, worldFlags:{}, endings:[], truths:[],
    log:[], counters:{ acted:0, ignored:0, heard:0, scheduled:0, echoes:0, refused:0, promiseSeq:0, echoSeq:0, scheduleSeq:0 },
    migratedFromLegacy:false, legacySync:null, lastTickAt:0
  };
}
const EMPTY_STATE = freshState();
function readState(s){
  const raw = (s && isObj(s.v10Open04)) ? s.v10Open04 : EMPTY_STATE;
  return {
    version:num(raw.version, VERSION),
    seen:isObj(raw.seen) ? raw.seen : {},
    resolved:isObj(raw.resolved) ? raw.resolved : {},
    ignored:isObj(raw.ignored) ? raw.ignored : {},
    promises:Array.isArray(raw.promises) ? raw.promises : [],
    pendingEchoes:Array.isArray(raw.pendingEchoes) ? raw.pendingEchoes : [],
    heard:Array.isArray(raw.heard) ? raw.heard : [],
    facts:isObj(raw.facts) ? raw.facts : {},
    factList:Array.isArray(raw.factList) ? raw.factList : [],
    approaches:isObj(raw.approaches) ? raw.approaches : {},
    knownActors:isObj(raw.knownActors) ? raw.knownActors : {},
    rel:isObj(raw.rel) ? raw.rel : {},
    world:isObj(raw.world) ? raw.world : { current:'', visited:{}, type:'' },
    flags:isObj(raw.flags) ? raw.flags : {},
    worldFlags:isObj(raw.worldFlags) ? raw.worldFlags : {},
    endings:Array.isArray(raw.endings) ? raw.endings : [],
    truths:Array.isArray(raw.truths) ? raw.truths : [],
    log:Array.isArray(raw.log) ? raw.log : [],
    counters:isObj(raw.counters) ? raw.counters : {},
    migratedFromLegacy:!!raw.migratedFromLegacy,
    legacySync:isObj(raw.legacySync) ? raw.legacySync : null,
    lastTickAt:num(raw.lastTickAt, 0)
  };
}
function ensureCounters(st){
  if(!isObj(st.counters)) st.counters = {};
  ['acted','ignored','heard','scheduled','echoes','refused','promiseSeq','echoSeq','scheduleSeq'].forEach(k => {
    st.counters[k] = Math.max(0, Math.round(num(st.counters[k], 0)));
  });
}
function ensureState(s){
  if(!s || typeof s !== 'object') return null;
  let st = s.v10Open04;
  if(!isObj(st)) st = s.v10Open04 = freshState();
  if(num(st.version, 0) < VERSION) st.version = VERSION;
  ['seen','resolved','ignored','facts','approaches','knownActors','rel','flags','worldFlags'].forEach(k => {
    if(!isObj(st[k])) st[k] = {};
  });
  ['promises','pendingEchoes','heard','log','endings','truths'].forEach(k => {
    if(!Array.isArray(st[k])) st[k] = [];
  });
  if(!Array.isArray(st.factList)) st.factList = Object.keys(st.facts);
  if(!isObj(st.world)) st.world = { current:'', visited:{}, type:'' };
  if(!isObj(st.world.visited)) st.world.visited = {};
  if(!st.world.current) st.world.current = '';
  ensureCounters(st);
  if(st.log.length > MAX_LOG) st.log = st.log.slice(-MAX_LOG);
  if(st.heard.length > MAX_HEARD) st.heard = st.heard.slice(-MAX_HEARD);
  if(st.promises.length > MAX_PROMISES) st.promises = st.promises.slice(-MAX_PROMISES);
  if(st.pendingEchoes.length > MAX_ECHOES) st.pendingEchoes = st.pendingEchoes.slice(-MAX_ECHOES);
  if(st.factList.length > 800) st.factList = st.factList.slice(-800);
  syncWorld(s, st, Math.max(1, Math.round(num(s.worldMonths, 1))));
  syncLegacy(s, st, Math.max(1, Math.round(num(s.worldMonths, 1))));
  return st;
}
function addFact(st, id, meta){
  id = String(id || '').trim();
  if(!id) return false;
  if(st.facts[id]) return false;
  const rec = { id, at:Math.max(1, Math.round(num(meta && meta.at, 1))), source:String((meta && meta.source) || ''), label:String((meta && meta.label) || '') };
  if(meta && meta.value !== undefined) rec.value = meta.value;
  st.facts[id] = rec;
  if(!Array.isArray(st.factList)) st.factList = [];
  st.factList.push(id);
  if(st.factList.length > 800) st.factList = st.factList.slice(-800);
  return true;
}
function syncWorld(s, st, now){
  const cos = s && isObj(s.v7Cosmos) ? s.v7Cosmos : null;
  if(!isObj(st.world)) st.world = { current:'', visited:{}, type:'' };
  if(!isObj(st.world.visited)) st.world.visited = {};
  if(cos && isObj(cos.visited)){
    Object.keys(cos.visited).forEach(k => { if(k) st.world.visited[k] = true; });
  }
  const cur = (cos && typeof cos.currentWorldId === 'string' && cos.currentWorldId) ? cos.currentWorldId : '';
  if(cur){
    st.world.current = cur;
    st.world.visited[cur] = true;
  }
  const effective = cur || st.world.current || 'qingming';
  st.world.type = (X.worlds[effective] && X.worlds[effective].type) || '';
  if(cur && !st.facts['world:visited:' + cur]){
    addFact(st, 'world:visited:' + cur, { at:now, source:'world' });
  }
}
function syncLegacy(s, st, now){
  const v = (s && isObj(s.v10Story)) ? s.v10Story : null;
  const L = (s && isObj(s.v10Legacy)) ? s.v10Legacy : null;
  const prev = isObj(st.legacySync) ? st.legacySync : null;
  if(v && isObj(v.flags)){
    Object.keys(v.flags).forEach(k => { if(v.flags[k]) st.flags[k] = true; });
  }
  const truths = [];
  if(L && Array.isArray(L.truths)) truths.push.apply(truths, L.truths);
  if(v && Array.isArray(v.truthsFound)) truths.push.apply(truths, v.truthsFound);
  truths.forEach(tid => {
    if(!tid) return;
    addFact(st, 'truth:' + tid, { at:now, source:'legacy' });
    addFact(st, 'legacy:truth:' + tid, { at:now, source:'legacy' });
    if(st.truths.indexOf(tid) < 0) st.truths.push(tid);
  });
  const endings = (L && Array.isArray(L.endings)) ? L.endings : [];
  endings.forEach(e => {
    const eid = e && (e.endingId || e.id);
    if(!eid) return;
    addFact(st, 'ending:' + eid, { at:num(e.at, now), source:'legacy' });
    if(!st.endings.some(x => x && x.endingId === eid)) st.endings.push({ endingId:eid, at:num(e.at, now), title:String(e.name || ''), legacy:true });
  });
  const bfs = (L && Array.isArray(L.butterflies)) ? L.butterflies : [];
  bfs.forEach(b => {
    const defId = b && (b.defId || b.id);
    if(!defId) return;
    addFact(st, 'butterfly:' + defId, { at:now, source:'legacy' });
    if(b.status === 'resolved'){
      const mid = 'c_' + defId;
      const mat = findMaterial(mid);
      if(mat && !st.resolved[mid]){
        const idx = Math.max(0, Math.round(num(b.choice, 0)));
        const ch = mat.choices[idx] || mat.choices[0];
        st.resolved[mid] = {
          at:num(b.resolvedAt, now), choiceId:ch ? ch.id : 'ch0', approach:ch ? ch.approach : 'favor',
          title:mat.title, outcome:String(b.outcome || '').slice(0, 180), exit:false, legacy:true
        };
        addFact(st, 'legacy:resolved:' + mid, { at:now, source:'legacy' });
      }
    }
  });
  const sds = (L && Array.isArray(L.sagasDone)) ? L.sagasDone : [];
  sds.forEach(sd => {
    if(!sd || !sd.sagaId) return;
    addFact(st, 'legacy:saga:' + sd.sagaId + ':' + String(sd.endingId || ''), { at:num(sd.at, now), source:'legacy' });
  });
  const hist = (v && Array.isArray(v.history)) ? v.history : [];
  const start = prev && Number.isFinite(Number(prev.historyLen)) ? Math.max(0, Math.round(Number(prev.historyLen))) : 0;
  for(let i = start; i < hist.length; i++){
    const row = hist[i];
    if(!isObj(row)) continue;
    let mid = '';
    if(row.type === 'stage' && row.sagaId && row.stageId) mid = 'c_' + row.sagaId + '_' + row.stageId;
    else if(row.type === 'event' && row.eventId) mid = 'c_' + row.eventId;
    else if(row.type === 'butterfly' && (row.defId || row.id)) mid = 'c_' + (row.defId || row.id);
    if(!mid) continue;
    const mat = findMaterial(mid);
    if(!mat || st.resolved[mid]) continue;
    const idx = Math.max(0, Math.round(num(row.choice, 0)));
    const ch = mat.choices[idx] || mat.choices.find(c => c.label === row.label) || mat.choices[0];
    st.resolved[mid] = {
      at:num(row.at, now), choiceId:ch ? ch.id : 'ch0', approach:ch ? ch.approach : 'favor',
      title:String(row.title || mat.title), outcome:String(row.outcome || row.label || '').slice(0, 180),
      exit:false, legacy:true
    };
    addFact(st, 'legacy:resolved:' + mid, { at:num(row.at, now), source:'legacy' });
    if(ch) addFact(st, 'content:approach:' + ch.approach, { at:num(row.at, now), source:'legacy' });
    st.log.push({ at:num(row.at, now), type:'legacy', materialId:mid, title:st.resolved[mid].title, text:'旧档已记录此事' });
  }
  if(st.log.length > MAX_LOG) st.log = st.log.slice(-MAX_LOG);
  st.legacySync = {
    historyLen:hist.length, truthsLen:truths.length, endingsLen:endings.length,
    butterfliesLen:bfs.length, sagasDoneLen:sds.length, syncedAt:now
  };
  if(!st.migratedFromLegacy){
    st.migratedFromLegacy = true;
    st.migrationAt = now;
    if(v || L) st.log.push({ at:now, type:'migration', text:'旧档记录已只读迁入因缘簿' });
    if(st.log.length > MAX_LOG) st.log = st.log.slice(-MAX_LOG);
  }
}

/* ==================== 二、内容目录（308 + 44 + 19 = 371） ==================== */
function inferApproach(label, hint){
  const s = String(label || '') + ' ' + String(hint || '');
  if(/离开|转身|不碰|不接|不掺和|绕开|退出|作罢|不介入|放下|留在原处/.test(s)) return 'exit';
  if(/查|证|账|验|拓|审|看|问|追|对清|翻出/.test(s)) return 'evidence';
  if(/炼|修|造|补|医|药|工|铸|画|写|撑|修船|木匠/.test(s)) return 'craft';
  if(/买|卖|换|雇|商|价|租|抵|契|灵石/.test(s)) return 'trade';
  if(/迁|搬|渡|走|去|寻|路/.test(s)) return 'migrate';
  if(/打|战|硬|闯|杀|剑|刀|拳|力|拼|拔|敲/.test(s)) return 'strength';
  return 'favor';
}
function normalizeChoice(raw, idx){
  const c = isObj(raw) ? raw : {};
  const approach = c.approach || inferApproach(c.label, c.hint);
  const isExit = approach === 'exit' || c.exit === true;
  const out = {
    id:String(c.id || ('ch' + idx)),
    index:idx,
    label:String(c.label || ''),
    hint:String(c.hint || ''),
    approach,
    outcome:String(c.outcome || ''),
    fx:isObj(c.fx) ? JSON.parse(JSON.stringify(c.fx)) : {},
    costs:isExit ? [] : (Array.isArray(c.costs) ? c.costs.map(String) : []),
    months:isExit ? 0 : Math.max(0, Math.round(num(c.months, 1))),
    requires:Array.isArray(c.requires) ? JSON.parse(JSON.stringify(c.requires)) : [],
    excludes:Array.isArray(c.excludes) ? JSON.parse(JSON.stringify(c.excludes)) : [],
    exit:isExit,
    hidden:!!c.hidden,
    fail:!!c.fail,
    factTypes:Array.isArray(c.factTypes) ? c.factTypes.map(String) : [],
    followUp:isObj(c.followUp) && c.followUp.id ? {
      id:String(c.followUp.id),
      delayMonths:Math.max(0, Math.round(num(c.followUp.delayMonths, 0))),
      mode:c.followUp.mode === 'heard' ? 'heard' : 'scene'
    } : null,
    flags:isObj(c.flags) ? Object.assign({}, c.flags) : null,
    worldFlags:isObj(c.worldFlags) ? Object.assign({}, c.worldFlags) : null,
    truth:c.truth ? String(c.truth) : '',
    butterfly:c.butterfly ? String(c.butterfly) : '',
    ending:c.ending ? String(c.ending) : '',
    next:c.next !== undefined ? c.next : undefined,
    req:isObj(c.req) ? JSON.parse(JSON.stringify(c.req)) : null,
    say:String(c.say || '')
  };
  if(isExit){ out.exit = true; out.costs = []; out.months = 0; }
  return out;
}
function makeMaterial(base){
  const id = String(base.id || '');
  const roles = Array.isArray(base.roles) ? base.roles.map(r => ({
    id:String((r && (r.id || r.name)) || ''), name:String((r && r.name) || ''), role:String((r && r.role) || '')
  })).filter(r => r.id) : [];
  const legacyIds = [];
  const pushLegacy = v => { if(v && legacyIds.indexOf(String(v)) < 0) legacyIds.push(String(v)); };
  if(Array.isArray(base.legacyIds)) base.legacyIds.forEach(pushLegacy);
  pushLegacy(id);
  return {
    id,
    legacyIds,
    source:String(base.source || 'extras'),
    title:String(base.title || ''),
    kind:String(base.kind || 'clue'),
    tags:Array.isArray(base.tags) ? base.tags.map(String) : [],
    text:String(base.text || ''),
    speaker:String(base.speaker || ''),
    say:String(base.say || ''),
    causal:isObj(base.causal) ? base.causal : { who:'', whyNow:'', whyYou:'', nextStep:'', time:'', spot:'', evidence:[], refuse:'' },
    roles,
    requires:Array.isArray(base.requires) ? JSON.parse(JSON.stringify(base.requires)) : [],
    excludes:Array.isArray(base.excludes) ? JSON.parse(JSON.stringify(base.excludes)) : [],
    variants:Array.isArray(base.variants) ? JSON.parse(JSON.stringify(base.variants)) : [],
    cooldown:Math.max(0, Math.round(num(base.cooldown, 0))),
    choices:(Array.isArray(base.choices) ? base.choices : []).map((c, i) => normalizeChoice(c, i)),
    lifeId:base.lifeId ? String(base.lifeId) : '',
    sagaId:base.sagaId ? String(base.sagaId) : '',
    stageId:base.stageId ? String(base.stageId) : '',
    sagaName:base.sagaName ? String(base.sagaName) : '',
    style:base.style ? String(base.style) : '',
    tier:base.tier ? String(base.tier) : '',
    cat:base.cat ? String(base.cat) : '',
    age:Array.isArray(base.age) ? base.age.slice(0, 2).map(v => Math.round(num(v, 0))) : null,
    delayMonths:Math.max(0, Math.round(num(base.delayMonths, 0))),
    crossLife:!!base.crossLife
  };
}
let CATALOG = null;
function getCatalog(){
  if(CATALOG) return CATALOG;
  const list = [];
  const byId = {};
  const legacyIndex = {};
  const followUpTargets = {};
  const add = mat => {
    if(!mat || !mat.id || byId[mat.id]) return;
    list.push(mat);
    byId[mat.id] = mat;
    legacyIndex[mat.id] = mat.id;
    mat.legacyIds.forEach(lid => { legacyIndex[lid] = mat.id; });
    mat.choices.forEach(c => {
      if(c.followUp && c.followUp.id) followUpTargets[c.followUp.id] = true;
    });
  };
  (D.sagas || []).forEach(saga => {
    (saga.stages || []).forEach(stage => {
      const legacy = ['v10:saga:' + saga.id + ':' + stage.id, saga.id + ':' + stage.id];
      add(makeMaterial({
        id:'c_' + saga.id + '_' + stage.id,
        legacyIds:legacy,
        source:'saga',
        title:stage.title,
        kind:stage.kind || 'stage',
        tags:(stage.tags || []).concat(['saga', saga.id]),
        text:stage.text,
        speaker:stage.speaker,
        say:stage.say,
        causal:stage.causal,
        roles:stage.roles,
        requires:stage.requires,
        excludes:stage.excludes,
        variants:stage.variants,
        cooldown:stage.cooldown,
        choices:stage.choices,
        lifeId:saga.lifeId || '',
        sagaId:saga.id,
        stageId:stage.id,
        sagaName:saga.name,
        style:saga.style
      }));
    });
  });
  (D.events || []).forEach(ev => {
    add(makeMaterial({
      id:'c_' + ev.id,
      legacyIds:['v10:event:' + ev.id, ev.id],
      source:'event',
      title:ev.title,
      kind:ev.kind || 'event',
      tags:(ev.tags || []).concat(['event', ev.cat || '']),
      text:ev.text,
      speaker:ev.speaker,
      say:ev.say,
      causal:ev.causal,
      roles:ev.roles,
      requires:ev.requires,
      excludes:ev.excludes,
      variants:ev.variants,
      cooldown:ev.cooldown,
      choices:ev.choices,
      lifeId:ev.lifeId || '',
      style:ev.style,
      tier:ev.tier,
      cat:ev.cat,
      age:ev.age
    }));
  });
  (X.materials || []).forEach(m => {
    add(makeMaterial({
      id:m.id,
      legacyIds:['extras:' + m.id],
      source:'extras',
      title:m.title,
      kind:m.kind || 'clue',
      tags:m.tags || [],
      text:m.text,
      speaker:m.speaker,
      say:m.say,
      causal:m.causal,
      roles:m.roles,
      requires:m.requires,
      excludes:m.excludes,
      variants:m.variants,
      cooldown:m.cooldown,
      choices:m.choices
    }));
  });
  (D.butterflies || []).forEach(bf => {
    const choices = (bf.choices || []).map(c => Object.assign({}, c, {
      approach:c.approach || inferApproach(c.label, c.hint),
      months:num(c.months, 1),
      factTypes:['butterfly:' + bf.id]
    }));
    add(makeMaterial({
      id:'c_' + bf.id,
      legacyIds:['v10:butterfly:' + bf.id, bf.id],
      source:'butterfly',
      title:bf.title,
      kind:'butterfly',
      tags:['butterfly', bf.kind || '', bf.style || ''],
      text:bf.text,
      causal:isObj(bf.causal) ? bf.causal : { who:'旧事回响', whyNow:'隔了许久，旧因终于走到眼前', whyYou:'当年留下的因，今日来寻你', nextStep:'接下或送走这段回响', time:'回响到期', spot:'home', evidence:['旧事留下的痕迹'], refuse:'这段回响被你轻轻放下，往后不再提起。' },
      roles:Array.isArray(bf.roles) ? bf.roles : [],
      requires:Array.isArray(bf.requires) ? bf.requires : [],
      excludes:Array.isArray(bf.excludes) ? bf.excludes : [],
      variants:Array.isArray(bf.variants) ? bf.variants : [],
      cooldown:0,
      choices,
      style:bf.style,
      delayMonths:bf.delayMonths,
      crossLife:bf.crossLife
    }));
  });
  CATALOG = { list, byId, legacyIndex, followUpTargets };
  return CATALOG;
}
function resolveId(s, id){
  if(id === undefined || id === null) return '';
  const key = String(id);
  const cat = getCatalog();
  if(cat.byId[key]) return key;
  if(cat.legacyIndex[key]) return cat.legacyIndex[key];
  if(cat.byId['c_' + key]) return 'c_' + key;
  return '';
}
function findMaterial(id){
  const mid = resolveId(null, id);
  return mid ? getCatalog().byId[mid] : null;
}

/* ==================== 三、条件求值（纯函数，不写状态） ==================== */
function legacyTruthSet(s){
  const out = {};
  const L = s && isObj(s.v10Legacy) ? s.v10Legacy : null;
  const v = s && isObj(s.v10Story) ? s.v10Story : null;
  if(L && Array.isArray(L.truths)) L.truths.forEach(t => { if(t) out[t] = true; });
  if(v && Array.isArray(v.truthsFound)) v.truthsFound.forEach(t => { if(t) out[t] = true; });
  return out;
}
function contextOf(s, ctx){
  ctx = isObj(ctx) ? ctx : {};
  const st = readState(s);
  const month = Math.max(1, Math.round(Number.isFinite(Number(ctx.month)) ? Number(ctx.month) : num(s && s.worldMonths, 1)));
  const ageMonths = Math.max(0, Math.round(Number.isFinite(Number(ctx.ageMonths)) ? Number(ctx.ageMonths) : num(s && s.ageMonths, 0)));
  const cos = s && isObj(s.v7Cosmos) ? s.v7Cosmos : null;
  const world = String(ctx.world || (cos && cos.currentWorldId) || (st.world && st.world.current) || 'qingming');
  const profile = X.worlds && X.worlds[world] ? X.worlds[world] : null;
  const worldType = String(ctx.worldType || (profile && profile.type) || (st.world && st.world.type) || '');
  const visited = {};
  if(cos && isObj(cos.visited)) Object.keys(cos.visited).forEach(k => { if(k) visited[k] = true; });
  if(cos && cos.currentWorldId) visited[cos.currentWorldId] = true;
  if(st.world && isObj(st.world.visited)) Object.keys(st.world.visited).forEach(k => { if(k) visited[k] = true; });
  if(Array.isArray(ctx.visited)) ctx.visited.forEach(k => { if(k) visited[k] = true; });
  else if(isObj(ctx.visited)) Object.keys(ctx.visited).forEach(k => { if(ctx.visited[k]) visited[k] = true; });
  if(world) visited[world] = true;
  let season = ctx.season || '';
  if(!season){
    try { if(window.V54World && typeof V54World.seasonOf === 'function') season = V54World.seasonOf(s || {}, month).id || ''; } catch(_){ season = ''; }
    if(!season) season = ['spring','summer','autumn','winter'][Math.floor(((month - 1) % 12) / 3)] || 'spring';
  }
  const facts = {};
  if(isObj(st.facts)) Object.keys(st.facts).forEach(k => { facts[k] = true; });
  if(Array.isArray(ctx.facts)) ctx.facts.forEach(k => { if(k) facts[k] = true; });
  else if(isObj(ctx.facts)) Object.keys(ctx.facts).forEach(k => { if(ctx.facts[k]) facts[k] = true; });
  const flags = {};
  if(isObj(st.flags)) Object.keys(st.flags).forEach(k => { if(st.flags[k]) flags[k] = true; });
  if(s && isObj(s.v10Story) && isObj(s.v10Story.flags)) Object.keys(s.v10Story.flags).forEach(k => { if(s.v10Story.flags[k]) flags[k] = true; });
  if(Array.isArray(ctx.flags)) ctx.flags.forEach(k => { if(k) flags[k] = true; });
  else if(isObj(ctx.flags)) Object.keys(ctx.flags).forEach(k => { if(ctx.flags[k]) flags[k] = true; });
  const knownActors = {};
  if(isObj(st.knownActors)) Object.keys(st.knownActors).forEach(k => { knownActors[k] = true; });
  if(Array.isArray(ctx.knownActors)) ctx.knownActors.forEach(k => { if(k) knownActors[k] = true; });
  else if(isObj(ctx.knownActors)) Object.keys(ctx.knownActors).forEach(k => { if(ctx.knownActors[k]) knownActors[k] = true; });
  const legacyTruths = legacyTruthSet(s);
  const legacyEndings = {};
  if(s && isObj(s.v10Legacy) && Array.isArray(s.v10Legacy.endings)){
    s.v10Legacy.endings.forEach(e => { const id = e && (e.endingId || e.id); if(id) legacyEndings[id] = true; });
  }
  const legacyButterflies = {};
  if(s && isObj(s.v10Legacy) && Array.isArray(s.v10Legacy.butterflies)){
    s.v10Legacy.butterflies.forEach(b => { const id = b && (b.defId || b.id); if(id) legacyButterflies[id] = true; });
  }
  const truthSet = {};
  Object.keys(legacyTruths).forEach(k => { truthSet[k] = true; });
  if(Array.isArray(st.truths)) st.truths.forEach(k => { if(k) truthSet[k] = true; });
  Object.keys(facts).forEach(k => { if(k.indexOf('truth:') === 0) truthSet[k.slice(6)] = true; });
  let truthCount = Object.keys(truthSet).length;
  if(Number.isFinite(Number(ctx.truthCount))) truthCount = Math.max(truthCount, Math.round(Number(ctx.truthCount)));
  const lifeId = String(ctx.lifeId || (s && isObj(s.v10Story) && s.v10Story.lifeId) || (s && isObj(s.v10Legacy) && s.v10Legacy.lifeId) || '');
  return {
    s, st, month, ageMonths, world, worldType, profile, visited, season, facts, flags,
    knownActors, rel:isObj(st.rel) ? st.rel : {}, legacyTruths, legacyEndings, legacyButterflies,
    truthSet, truthCount, lifeId
  };
}
function hasFact(vctx, id){
  if(!id) return false;
  id = String(id);
  if(vctx.facts[id]) return true;
  if(id.indexOf('truth:') === 0) return !!vctx.legacyTruths[id.slice(6)];
  if(id.indexOf('ending:') === 0) return !!vctx.legacyEndings[id.slice(7)];
  if(id.indexOf('butterfly:') === 0) return !!vctx.legacyButterflies[id.slice(10)];
  return false;
}
function resourceOf(s, key){
  key = String(key || '');
  if(!s) return 0;
  if(key === 'insight') return num(s.karma && s.karma.insight, num(s.insight, 0));
  if(key === 'good') return num(s.karma && s.karma.good, 0);
  if(key === 'heart') return num(s.heartDemon, 0);
  if(key === 'lifespan') return num(s.lifespanBonusYears, 0);
  if(key === 'atk') return num(s.permaAtk, 0);
  return num(s[key], 0);
}
function matchWorld(vctx, w){
  if(Array.isArray(w)) return w.indexOf(vctx.world) >= 0;
  return String(w) === vctx.world;
}
function matchWorldType(vctx, w){
  if(Array.isArray(w)) return w.indexOf(vctx.worldType) >= 0;
  return String(w) === vctx.worldType;
}
function checkCond(vctx, cond){
  if(!isObj(cond)) return false;
  if(cond.anyFact !== undefined){
    const list = Array.isArray(cond.anyFact) ? cond.anyFact : [cond.anyFact];
    return list.some(f => hasFact(vctx, f));
  }
  if(!cond.type){
    if(cond.fact !== undefined) return hasFact(vctx, cond.fact);
    if(cond.world !== undefined) return matchWorld(vctx, cond.world);
    return false;
  }
  switch(cond.type){
    case 'world': return cond.id !== undefined && matchWorld(vctx, cond.id);
    case 'worldType': return cond.id !== undefined && matchWorldType(vctx, cond.id);
    case 'worldVisited': return !!(cond.id && vctx.visited[cond.id]);
    case 'ageMin': return vctx.ageMonths >= num(cond.value !== undefined ? cond.value : cond.min, 0);
    case 'ageMax': return vctx.ageMonths <= num(cond.value !== undefined ? cond.value : cond.max, 999999);
    case 'monthMin': return vctx.month >= num(cond.value !== undefined ? cond.value : cond.min, 1);
    case 'truthCount': return vctx.truthCount >= num(cond.min !== undefined ? cond.min : cond.value, 1);
    case 'flag': return !!(cond.id && vctx.flags[cond.id]);
    case 'notFlag': return !(cond.id && vctx.flags[cond.id]);
    case 'fact':
      if(Array.isArray(cond.id)) return cond.id.every(f => hasFact(vctx, f));
      return hasFact(vctx, cond.id);
    case 'notFact':
      if(Array.isArray(cond.id)) return cond.id.every(f => !hasFact(vctx, f));
      return !hasFact(vctx, cond.id);
    case 'knownActor':
      if(Array.isArray(cond.id)) return cond.id.every(a => !!vctx.knownActors[a]);
      return !!(cond.id && vctx.knownActors[cond.id]);
    case 'notKnownActor': return !(cond.id && vctx.knownActors[cond.id]);
    case 'relationship': return num(vctx.rel[cond.id], 0) >= num(cond.min, 0);
    case 'resource': return resourceOf(vctx.s, cond.key) >= num(cond.min, 0);
    case 'lifeId': return !!cond.id && vctx.lifeId === String(cond.id);
    case 'season': return Array.isArray(cond.id) ? cond.id.indexOf(vctx.season) >= 0 : String(cond.id) === vctx.season;
    default: return false;
  }
}
function checkRequires(vctx, requires, excludes){
  if(Array.isArray(requires)) for(const c of requires) if(!checkCond(vctx, c)) return false;
  if(Array.isArray(excludes)) for(const c of excludes) if(checkCond(vctx, c)) return false;
  return true;
}
function checkReq(vctx, req){
  if(!req) return true;
  if(req.default) return true;
  if(req.flag && !vctx.flags[req.flag]) return false;
  if(req.notFlag && vctx.flags[req.notFlag]) return false;
  if(Array.isArray(req.flagsAll) && !req.flagsAll.every(f => !!vctx.flags[f])) return false;
  if(Array.isArray(req.flagsAny) && !req.flagsAny.some(f => !!vctx.flags[f])) return false;
  if(req.truthCount !== undefined && vctx.truthCount < num(req.truthCount, 0)) return false;
  if(req.truth && !vctx.truthSet[req.truth]) return false;
  if(req.truthsAll && vctx.truthCount < 7) return false;
  if(req.lifeId && vctx.lifeId !== String(req.lifeId)) return false;
  return true;
}
function matchesWhen(vctx, when){
  if(!isObj(when)) return true;
  const keys = Object.keys(when);
  for(const key of keys){
    const v = when[key];
    switch(key){
      case 'world': if(!matchWorld(vctx, v)) return false; break;
      case 'worldNot': if(matchWorld(vctx, v)) return false; break;
      case 'worldType': if(!matchWorldType(vctx, v)) return false; break;
      case 'worldTypeNot': if(matchWorldType(vctx, v)) return false; break;
      case 'worldVisited': if(!vctx.visited[v]) return false; break;
      case 'worldNotVisited': if(vctx.visited[v]) return false; break;
      case 'ageMin': if(vctx.ageMonths < num(v, 0)) return false; break;
      case 'ageMax': if(vctx.ageMonths > num(v, 999999)) return false; break;
      case 'monthMin': if(vctx.month < num(v, 1)) return false; break;
      case 'season': if(Array.isArray(v) ? v.indexOf(vctx.season) < 0 : String(v) !== vctx.season) return false; break;
      case 'fact':
        if(Array.isArray(v)){ if(!v.every(f => hasFact(vctx, f))) return false; }
        else if(!hasFact(vctx, v)) return false;
        break;
      case 'notFact':
        if(Array.isArray(v)){ if(v.some(f => hasFact(vctx, f))) return false; }
        else if(hasFact(vctx, v)) return false;
        break;
      case 'anyFact': if(!(Array.isArray(v) ? v : [v]).some(f => hasFact(vctx, f))) return false; break;
      case 'knownActor':
        if(Array.isArray(v)){ if(!v.every(a => !!vctx.knownActors[a])) return false; }
        else if(!vctx.knownActors[v]) return false;
        break;
      case 'notKnownActor': if(vctx.knownActors[v]) return false; break;
      case 'lifeId': if(vctx.lifeId !== String(v)) return false; break;
      case 'truthCount': if(vctx.truthCount < num(v, 0)) return false; break;
      case 'flag': if(!vctx.flags[v]) return false; break;
      case 'notFlag': if(vctx.flags[v]) return false; break;
      default: return false;
    }
  }
  return true;
}

/* ==================== 四、渲染与结算（纯渲染，结算只在本域） ==================== */
function applyVariants(mat, vctx){
  const applied = [];
  const overrides = {};
  let title = mat.title;
  const parts = [];
  if(mat.text) parts.push(mat.text);
  (mat.variants || []).forEach((v, i) => {
    if(!isObj(v) || !matchesWhen(vctx, v.when)) return;
    applied.push(String(v.id || ('v' + i)));
    if(v.title) title = String(v.title);
    if(v.body && parts.indexOf(String(v.body)) < 0) parts.push(String(v.body));
    if(isObj(v.choices)){
      Object.keys(v.choices).forEach(k => {
        overrides[k] = Object.assign({}, overrides[k] || {}, v.choices[k]);
      });
    }
  });
  return { title, parts, overrides, applied };
}
function worldAdjust(profile, choice, approach, isExit){
  if(isExit) return { months:0, fxBonus:{}, note:'', bonus:false };
  const base = Math.max(1, Math.round(num(choice.months, 1)));
  if(profile && isObj(profile.approachBonus) && profile.approachBonus[approach]){
    const txt = String(profile.approachBonus[approach]);
    if(base > 1) return { months:base - 1, fxBonus:{}, note:txt + '（历时减 1 月）', bonus:true };
    return { months:base, fxBonus:{ good:1 }, note:txt + '（另结善缘 +1）', bonus:true };
  }
  const note = profile && profile.custom ? ('本地规矩：' + profile.custom) : '';
  return { months:base, fxBonus:{}, note, bonus:false };
}
function computeView(s, mat, ctx, vctx){
  vctx = vctx || contextOf(s, ctx);
  const profile = vctx.profile;
  const variants = applyVariants(mat, vctx);
  let title = variants.title || mat.title || '';
  const roles = (mat.roles || []).map(r => {
    const id = r.id || r.name || '';
    const known = !!(vctx.knownActors[id] || (r.name && vctx.knownActors[r.name]));
    const displayName = known ? (r.name || r.role || id) : (r.role || r.name || id);
    return { id, name:r.name || '', role:r.role || '', known, displayName, relation:num(vctx.rel[id], 0) };
  });
  let body = variants.parts.filter(Boolean).join('\n\n');
  let speaker = mat.speaker || '';
  roles.forEach(r => {
    if(r.known) return;
    if(r.name && r.role && r.name !== r.role && body.indexOf(r.role) < 0){
      body = replaceAll(body, r.name, r.role);
      if(speaker === r.name) speaker = r.role;
      if(title.indexOf(r.name) >= 0) title = replaceAll(title, r.name, r.role);
    }
  });
  if(mat.say && body.indexOf(mat.say) < 0){
    body += (body ? '\n\n' : '') + '「' + mat.say + '」' + (speaker ? '——' + speaker : '');
  }
  const spot = (mat.causal && mat.causal.spot) || '';
  const place = profile && isObj(profile.places)
    ? (profile.places[spot] || profile.places.home || spot || '')
    : (SPOT_LABELS[spot] || spot || '');
  if(profile){
    const worldLine = '此处是' + profile.name + '的' + (place || '街巷') + '。' + profile.law;
    if(body.indexOf(profile.name) < 0 || body.indexOf(profile.law) < 0){
      body += (body ? '\n\n' : '') + worldLine;
    }
  }
  const baseRefuse = (mat.causal && mat.causal.refuse) || '';
  const refusal = baseRefuse + (profile && profile.refusal ? (baseRefuse ? ' ' : '') + profile.refusal : '');
  const choices = [];
  const meta = [];
  (mat.choices || []).forEach((c, idx) => {
    if(c.hidden && !checkReq(vctx, c.req)) return;
    const ov = variants.overrides[String(idx)] || variants.overrides[c.id] || {};
    const label = String(ov.label !== undefined ? ov.label : c.label);
    const baseHint = String(ov.hint !== undefined ? ov.hint : c.hint);
    const outcomeBase = String(ov.outcome !== undefined ? ov.outcome : c.outcome);
    const costsBase = Array.isArray(ov.costs) ? ov.costs.map(String) : c.costs.slice();
    const requires = Array.isArray(ov.requires) ? ov.requires : c.requires;
    const excludes = Array.isArray(ov.excludes) ? ov.excludes : c.excludes;
    const approach = String(ov.approach || c.approach || 'favor');
    const isExit = approach === 'exit' || c.exit === true;
    const available = isExit ? true : checkRequires(vctx, requires, excludes);
    const wAdj = worldAdjust(profile, c, approach, isExit);
    const months = isExit ? 0 : wAdj.months;
    const costs = isExit ? [] : costsBase.slice();
    const outcome = outcomeBase + (wAdj.note && outcomeBase.indexOf(wAdj.note) < 0 ? '\n\n' + wAdj.note : '');
    const hint = baseHint + (profile ? (wAdj.bonus ? ' · 本地助力' : ' · 本地规矩') : '');
    choices.push({
      id:c.id, index:idx, label, hint, approach, months, costs, outcome,
      available, reason:available ? '' : 'conditions',
      unavailableReason:available ? '' : '条件不足',
      exit:isExit, hidden:!!c.hidden, worldNote:wAdj.note, worldBonus:!!wAdj.bonus,
      requires, excludes
    });
    meta.push({ raw:c, outcomeBase, costsBase, isExit, approach, months, wAdj });
  });
  return {
    id:mat.id, title, body, choices,
    source:mat.source, kind:mat.kind, tags:mat.tags,
    legacyIds:mat.legacyIds,
    world:profile ? { id:vctx.world, name:profile.name, type:profile.type, law:profile.law, custom:profile.custom, refusal:profile.refusal } : { id:vctx.world, name:vctx.world, type:vctx.worldType, law:'', custom:'', refusal:'' },
    place, rules:profile ? profile.law : '', custom:profile ? profile.custom : '',
    refusal, evidence:(mat.causal && mat.causal.evidence) || [],
    causal:mat.causal || {}, roles, variantsApplied:variants.applied,
    requires:mat.requires, excludes:mat.excludes, cooldown:mat.cooldown,
    _meta:meta
  };
}
function publicRender(view){
  const out = Object.assign({}, view);
  delete out._meta;
  out.ok = true;
  return out;
}
function fail(reason, st, extra){
  return Object.assign({ ok:false, reason, changes:[], facts:[], costs:[], months:0, text:'', state:st || null }, extra || {});
}
function applyFxToState(s, fx, changes){
  if(!isObj(fx)) return;
  if(num(fx.stones, 0)){
    const d = Math.round(num(fx.stones, 0));
    s.stones = Math.max(0, Math.round(num(s.stones, 0) + d));
    changes.push('灵石 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.hp, 0)){
    const d = Math.round(num(fx.hp, 0));
    s.hp = Math.max(1, Math.round(num(s.hp, 10) + d));
    changes.push('气血 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.heart, 0)){
    const d = Math.round(num(fx.heart, 0));
    s.heartDemon = clamp(Math.round(num(s.heartDemon, 0) + d), 0, 100);
    changes.push('心魔 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.insight, 0)){
    const d = Math.round(num(fx.insight, 0));
    if(!isObj(s.karma)) s.karma = { good:0, insight:0 };
    s.karma.insight = Math.max(0, Math.round(num(s.karma.insight, 0) + d));
    s.insight = s.karma.insight;
    changes.push('悟性 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.lifespan, 0)){
    const d = Math.round(num(fx.lifespan, 0));
    s.lifespanBonusYears = Math.max(0, Math.round(num(s.lifespanBonusYears, 0) + d));
    changes.push('寿元 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.good, 0)){
    const d = Math.round(num(fx.good, 0));
    if(!isObj(s.karma)) s.karma = { good:0, insight:0 };
    s.karma.good = Math.max(0, Math.round(num(s.karma.good, 0) + d));
    changes.push('善缘 ' + (d > 0 ? '+' : '') + d);
  }
  if(num(fx.atk, 0)){
    const d = Math.round(num(fx.atk, 0));
    s.permaAtk = Math.max(0, Math.round(num(s.permaAtk, 0) + d));
    changes.push('攻击 ' + (d > 0 ? '+' : '') + d);
  }
  if(isObj(fx.bag)){
    if(!isObj(s.bag)) s.bag = {};
    Object.keys(fx.bag).forEach(k => {
      const d = Math.round(num(fx.bag[k], 0));
      if(!d) return;
      s.bag[k] = Math.max(0, Math.round(num(s.bag[k], 0) + d));
      changes.push('行囊 ' + k + ' ' + (d > 0 ? '+' : '') + d);
    });
  }
}
function nextEchoId(st, materialId){
  st.counters.echoSeq = Math.max(0, Math.round(num(st.counters.echoSeq, 0))) + 1;
  return 'echo_' + st.counters.echoSeq + '_' + String(materialId || 'x').replace(/[^a-z0-9_]/gi, '_');
}
function nextPromiseId(st){
  st.counters.promiseSeq = Math.max(0, Math.round(num(st.counters.promiseSeq, 0))) + 1;
  return 'promise_' + st.counters.promiseSeq;
}

/* ==================== 五、公开接口 ==================== */
function view(s, ctx){
  const vctx = contextOf(s, ctx);
  const st = vctx.st;
  const offersNow = offers(s, ctx);
  const promises = (st.promises || []).filter(p => p && p.status === 'open');
  const echoes = (st.pendingEchoes || []).filter(e => e && !st.resolved[e.materialId]);
  const resolvedList = Object.keys(st.resolved || {}).map(id => Object.assign({ id }, st.resolved[id]));
  resolvedList.sort((a, b) => num(b.at, 0) - num(a.at, 0));
  const heardList = (st.heard || []).slice(-20).reverse();
  return {
    month:vctx.month,
    ageMonths:vctx.ageMonths,
    ageYears:Math.floor(vctx.ageMonths / 12),
    season:vctx.season,
    world:vctx.world,
    worldName:vctx.profile ? vctx.profile.name : vctx.world,
    worldType:vctx.worldType,
    offers:offersNow,
    heard:heardList,
    promises,
    echoes,
    resolvedCount:resolvedList.length,
    resolved:resolvedList.slice(0, 12),
    ignoredCount:Object.keys(st.ignored || {}).length,
    facts:Object.keys(st.facts || {}),
    approaches:Object.assign({}, st.approaches || {}),
    knownActors:Object.keys(st.knownActors || {}),
    rel:Object.assign({}, st.rel || {}),
    counters:Object.assign({}, st.counters || {}),
    log:(st.log || []).slice(-12).reverse(),
    hasState:!!(s && isObj(s.v10Open04))
  };
}
function offers(s, ctx){
  ctx = isObj(ctx) ? ctx : {};
  const vctx = contextOf(s, ctx);
  const st = vctx.st;
  const cat = getCatalog();
  const now = vctx.month;
  const out = [];
  const seenIds = {};
  const push = row => {
    if(!row || !row.id || seenIds[row.id]) return;
    seenIds[row.id] = true;
    out.push(row);
  };
  const echoIds = {};
  (st.pendingEchoes || []).forEach(e => { if(e && e.materialId && !st.resolved[e.materialId]) echoIds[e.materialId] = true; });
  const heardIds = {};
  (st.heard || []).forEach(h => { if(h && h.materialId && !st.resolved[h.materialId]) heardIds[h.materialId] = true; });
  // 1) 根素材（世界本地生活、渡口旧印、家计、跨三界、死亡回顾）
  cat.list.forEach(mat => {
    if(mat.source !== 'extras') return;
    if(st.resolved[mat.id] || st.ignored[mat.id]) return;
    if(mat.id === 'c_death_review_plain'){
      if(!((s && s.mortalDead) || ctx.death)) return;
    } else {
      if(cat.followUpTargets[mat.id]) return;
      if(!checkRequires(vctx, mat.requires, mat.excludes)) return;
    }
    push({ id:mat.id, title:mat.title, source:mat.source, kind:mat.kind, tags:mat.tags, state:'available' });
  });
  // 2) 回声到期/已排期（含跨三界、家计、旧印后续与蝴蝶）
  (st.pendingEchoes || []).forEach(e => {
    if(!e || !e.materialId || st.resolved[e.materialId]) return;
    const mat = findMaterial(e.materialId);
    if(!mat) return;
    const due = num(e.dueAt, 0) <= now;
    if(e.mode === 'heard'){
      if(due || e.status === 'scheduled' || heardIds[mat.id]) push({ id:mat.id, title:mat.title, source:mat.source, kind:mat.kind, tags:mat.tags, state:'heard', dueAt:e.dueAt, echoId:e.id });
      return;
    }
    if(due || e.status === 'scheduled'){
      push({ id:mat.id, title:mat.title, source:mat.source, kind:mat.kind, tags:mat.tags, state:e.status === 'scheduled' ? 'echo-scheduled' : 'echo', dueAt:e.dueAt, echoId:e.id, atMonth:e.atMonth || 0 });
    }
  });
  // 3) 已听到的消息（含 mode:'heard' 已到期条目）
  (st.heard || []).forEach(h => {
    if(!h || !h.materialId || st.resolved[h.materialId]) return;
    const mat = findMaterial(h.materialId);
    if(!mat) return;
    push({ id:mat.id, title:h.title || mat.title, source:mat.source, kind:mat.kind, tags:mat.tags, state:'heard', heardAt:h.at, text:h.text || '', echoId:h.id });
  });
  return out;
}
function list(s, ctx){
  ctx = isObj(ctx) ? ctx : {};
  const cat = getCatalog();
  const vctx = s ? contextOf(s, ctx) : null;
  const st = s ? readState(s) : null;
  const rows = cat.list.map(mat => {
    const resolved = !!(st && st.resolved[mat.id]);
    const available = vctx ? (!resolved && checkRequires(vctx, mat.requires, mat.excludes)) : true;
    return {
      id:mat.id,
      title:mat.title,
      source:mat.source,
      kind:mat.kind,
      tags:mat.tags.slice(),
      requires:mat.requires,
      excludes:mat.excludes,
      roles:mat.roles,
      choices:mat.choices.map(c => ({
        id:c.id, label:c.label, hint:c.hint, approach:c.approach, months:c.months,
        costs:c.costs.slice(), exit:c.exit, hidden:c.hidden, requires:c.requires, excludes:c.excludes,
        factTypes:c.factTypes.slice(), followUp:c.followUp
      })),
      variants:mat.variants,
      cooldown:mat.cooldown,
      legacyIds:mat.legacyIds.slice(),
      lifeId:mat.lifeId,
      sagaId:mat.sagaId,
      stageId:mat.stageId,
      age:mat.age,
      available,
      resolved
    };
  });
  return rows.filter(row => {
    if(ctx.source && row.source !== ctx.source) return false;
    if(ctx.tag && row.tags.indexOf(ctx.tag) < 0) return false;
    if(ctx.availableOnly && !row.available) return false;
    return true;
  });
}
function render(s, id, ctx){
  const mat = findMaterial(id);
  if(!mat) return { ok:false, id:String(id == null ? '' : id), error:'not_found', title:'', body:'', choices:[] };
  const vctx = contextOf(s, ctx);
  const v = computeView(s, mat, ctx, vctx);
  return publicRender(v);
}
function act(s, id, choiceId, ctx){
  if(!s || typeof s !== 'object') return fail('no_state', null);
  const st = ensureState(s);
  const mat = findMaterial(id);
  if(!mat) return fail('not_found', st);
  if(st.resolved[mat.id]) return fail('already_resolved', st, { materialId:mat.id });
  if(st.ignored[mat.id]) return fail('ignored', st, { materialId:mat.id });
  const vctx = contextOf(s, ctx);
  if(!checkRequires(vctx, mat.requires, mat.excludes)) return fail('requirements', st, { materialId:mat.id });
  const viewObj = computeView(s, mat, ctx, vctx);
  let vi = -1;
  for(let i = 0; i < viewObj.choices.length; i++){
    const c = viewObj.choices[i];
    if(c.id === choiceId || String(c.index) === String(choiceId) || c.label === choiceId){ vi = i; break; }
  }
  if(vi < 0){
    let rawIdx = -1;
    for(let i = 0; i < mat.choices.length; i++){
      const c = mat.choices[i];
      if(c.id === choiceId || String(i) === String(choiceId)){ rawIdx = i; break; }
    }
    if(rawIdx < 0) return fail('bad_choice', st, { materialId:mat.id });
    const raw = mat.choices[rawIdx];
    if(raw.hidden && !checkReq(vctx, raw.req)) return fail('hidden', st, { materialId:mat.id });
    return fail('conditions', st, { materialId:mat.id });
  }
  const vc = viewObj.choices[vi];
  const m = viewObj._meta[vi];
  const raw = m.raw;
  if(!vc.available) return fail('conditions', st, { materialId:mat.id });
  const now = Math.max(1, Math.round(num(s.worldMonths, 1)));
  const approach = vc.approach;
  const isExit = !!m.isExit;
  const fx = {};
  if(!isExit){
    Object.keys(raw.fx || {}).forEach(k => { fx[k] = num(raw.fx[k], 0); });
    Object.keys(m.wAdj.fxBonus || {}).forEach(k => { fx[k] = num(fx[k], 0) + num(m.wAdj.fxBonus[k], 0); });
  }
  const changes = [];
  if(!isExit){
    applyFxToState(s, fx, changes);
    m.costsBase.forEach(c => changes.push('代价：' + c));
    if(m.wAdj.note) changes.push(m.wAdj.bonus ? '世界助力：' + m.wAdj.note : m.wAdj.note);
  }
  let text = m.outcomeBase || '';
  if(!isExit && m.wAdj.note && text.indexOf(m.wAdj.note) < 0) text += (text ? '\n\n' : '') + m.wAdj.note;
  if(isExit){
    const baseRef = (mat.causal && mat.causal.refuse) || '';
    const profRef = vctx.profile && vctx.profile.refusal ? vctx.profile.refusal : '';
    if(baseRef && text.indexOf(baseRef) < 0) text += (text ? '\n\n' : '') + baseRef;
    if(profRef && text.indexOf(profRef) < 0) text += (text ? '\n\n' : '') + profRef;
  }
  const addedFacts = [];
  const add = (fid, meta) => {
    if(addFact(st, fid, Object.assign({ at:now, source:mat.id }, meta || {}))) addedFacts.push(String(fid));
  };
  add('content:approach:' + approach, { choiceId:raw.id });
  add('content:choice:' + mat.id + ':' + raw.id, { choiceId:raw.id });
  (raw.factTypes || []).forEach(ft => add(ft, { choiceId:raw.id }));
  if(raw.truth) add('truth:' + raw.truth, { choiceId:raw.id });
  if(raw.ending){
    add('ending:' + raw.ending, { choiceId:raw.id });
    if(!st.endings.some(x => x && x.endingId === raw.ending)){
      st.endings.push({ endingId:raw.ending, at:now, title:mat.title, legacy:false });
      if(st.endings.length > 32) st.endings = st.endings.slice(-32);
    }
  }
  if(isObj(raw.flags)) Object.keys(raw.flags).forEach(k => { if(raw.flags[k]) st.flags[k] = raw.flags[k]; });
  if(isObj(raw.worldFlags)) Object.keys(raw.worldFlags).forEach(k => { st.worldFlags[k] = raw.worldFlags[k]; });
  const newEchoes = [];
  if(raw.followUp && raw.followUp.id){
    const target = findMaterial(raw.followUp.id);
    if(target){
      const delay = Math.max(0, Math.round(num(raw.followUp.delayMonths, 0)));
      const echo = {
        id:nextEchoId(st, target.id), materialId:target.id, dueAt:now + delay, createdAt:now,
        mode:raw.followUp.mode === 'heard' ? 'heard' : 'scene',
        sourceId:mat.id, sourceChoiceId:raw.id, status:'pending'
      };
      st.pendingEchoes.push(echo);
      if(st.pendingEchoes.length > MAX_ECHOES) st.pendingEchoes = st.pendingEchoes.slice(-MAX_ECHOES);
      newEchoes.push(echo);
      st.counters.echoes = Math.max(0, Math.round(num(st.counters.echoes, 0))) + 1;
    }
  }
  if(raw.butterfly){
    const bf = (D.butterflies || []).find(b => b && b.id === raw.butterfly);
    if(bf){
      const delay = Math.max(0, Math.round(num(bf.delayMonths, 0)));
      const echo = {
        id:nextEchoId(st, 'c_' + bf.id), materialId:'c_' + bf.id, dueAt:now + delay, createdAt:now,
        mode:'scene', sourceId:mat.id, sourceChoiceId:raw.id, status:'pending', crossLife:!!bf.crossLife
      };
      st.pendingEchoes.push(echo);
      if(st.pendingEchoes.length > MAX_ECHOES) st.pendingEchoes = st.pendingEchoes.slice(-MAX_ECHOES);
      newEchoes.push(echo);
      st.counters.echoes = Math.max(0, Math.round(num(st.counters.echoes, 0))) + 1;
    }
  }
  if(!isExit){
    const promise = {
      id:nextPromiseId(st), materialId:mat.id, choiceId:raw.id, title:mat.title,
      approach, followUpId:raw.followUp ? raw.followUp.id : '',
      createdAt:now, dueAt:now + Math.max(1, vc.months), status:'open'
    };
    st.promises.push(promise);
    if(st.promises.length > MAX_PROMISES) st.promises = st.promises.slice(-MAX_PROMISES);
  }
  const resolved = {
    at:now, choiceId:raw.id, approach, title:mat.title, outcome:text.slice(0, 220),
    exit:isExit, legacy:false, next:raw.next !== undefined ? raw.next : null, ending:raw.ending || null
  };
  st.resolved[mat.id] = resolved;
  if(isExit) st.ignored[mat.id] = { at:now, choiceId:raw.id };
  st.seen[mat.id] = now;
  st.approaches[approach] = Math.max(0, Math.round(num(st.approaches[approach], 0))) + 1;
  st.counters.acted = Math.max(0, Math.round(num(st.counters.acted, 0))) + 1;
  if(isExit) st.counters.ignored = Math.max(0, Math.round(num(st.counters.ignored, 0))) + 1;
  (mat.roles || []).forEach(r => {
    const aid = r.id || r.name;
    if(!aid) return;
    if(!st.knownActors[aid]){
      st.knownActors[aid] = { id:aid, name:r.name || '', role:r.role || '', firstAt:now, lastAt:now, materialId:mat.id };
    } else {
      st.knownActors[aid].lastAt = now;
      if(!st.knownActors[aid].role && r.role) st.knownActors[aid].role = r.role;
    }
    if(!isExit){
      const delta = approach === 'favor' ? 3 : (approach === 'strength' ? 1 : 2);
      st.rel[aid] = clamp(Math.round(num(st.rel[aid], 0) + delta), -100, 100);
    }
  });
  st.promises.forEach(p => {
    if(p && p.status === 'open' && p.followUpId === mat.id){ p.status = 'kept'; p.keptAt = now; }
  });
  st.pendingEchoes = st.pendingEchoes.filter(e => !(e && e.materialId === mat.id));
  st.log.push({
    at:now, type:isExit ? 'ignored' : 'acted', materialId:mat.id, choiceId:raw.id,
    approach, title:mat.title, text:text.slice(0, 140)
  });
  if(st.log.length > MAX_LOG) st.log = st.log.slice(-MAX_LOG);
  return {
    ok:true, reason:'', materialId:mat.id, choiceId:raw.id, approach,
    changes:isExit ? [] : changes, facts:addedFacts, costs:isExit ? [] : m.costsBase.slice(),
    months:isExit ? 0 : vc.months, text, gains:isExit ? [] : changes.slice(),
    state:st, resolved, pendingEchoes:newEchoes, exit:isExit
  };
}
function consume(s, fact){
  if(!s || typeof s !== 'object') return { ok:false, reason:'no_state', added:false };
  const st = ensureState(s);
  const obj = typeof fact === 'string' ? { id:fact } : (isObj(fact) ? fact : {});
  const id = String(obj.id || obj.key || '').trim();
  if(!id) return { ok:false, reason:'bad_fact', added:false, state:st };
  if(st.facts[id]) return { ok:true, added:false, duplicate:true, id, fact:st.facts[id], state:st };
  const added = addFact(st, id, { at:obj.at || s.worldMonths || 1, source:obj.source || 'consume', label:obj.label || '', value:obj.value });
  return { ok:true, added:!!added, duplicate:false, id, fact:st.facts[id], state:st };
}
function tick(s, month, ctx){
  if(!s || typeof s !== 'object') return { ok:false, reason:'no_state', fired:[], heard:[], scheduled:[] };
  const st = ensureState(s);
  const now = Math.max(1, Math.round(num(month, num(s.worldMonths, 1))));
  syncWorld(s, st, now);
  syncLegacy(s, st, now);
  const fired = [];
  const heardRows = [];
  const scheduledRows = [];
  // 旧档已排期的 open04 场景回填到 pendingEchoes（只读同步）
  const v55 = isObj(s.v55Story) ? s.v55Story : null;
  const scheduled = v55 && Array.isArray(v55.scheduled) ? v55.scheduled : [];
  scheduled.forEach(row => {
    if(!row || row.eventId !== 'open04_content_event' || !isObj(row.meta)) return;
    const mid = row.meta.materialId;
    if(!mid || st.resolved[mid]) return;
    const has = st.pendingEchoes.some(e => e && e.materialId === mid && (e.scheduleRowId === row.id || (row.meta.echoId && e.id === row.meta.echoId)));
    if(!has){
      st.pendingEchoes.push({
        id:row.meta.echoId || ('row_' + row.id), materialId:mid, dueAt:row.atMonth, createdAt:row.createdAt || now,
        mode:'scene', sourceId:'legacy-row', status:row.fired ? 'scheduled' : 'pending',
        atMonth:row.atMonth, scheduleRowId:row.id
      });
    }
  });
  const keep = [];
  st.pendingEchoes.forEach(e => {
    if(!e || !e.materialId) return;
    if(st.resolved[e.materialId]) return;
    const mat = findMaterial(e.materialId);
    if(!mat) return;
    if(e.status === 'scheduled'){
      if(e.atMonth && e.atMonth < now - 24 && !scheduled.some(r => r.id === e.scheduleRowId && !r.fired)) return;
      keep.push(e);
      return;
    }
    if(num(e.dueAt, 0) > now){ keep.push(e); return; }
    if(e.mode === 'heard'){
      const r = render(s, mat.id, ctx);
      const rec = {
        id:e.id, materialId:mat.id, at:now, title:r.title || mat.title,
        text:String(r.body || '').slice(0, 240), sourceId:e.sourceId || '', sourceChoiceId:e.sourceChoiceId || '', dueAt:e.dueAt
      };
      st.heard.push(rec);
      if(st.heard.length > MAX_HEARD) st.heard = st.heard.slice(-MAX_HEARD);
      st.counters.heard = Math.max(0, Math.round(num(st.counters.heard, 0))) + 1;
      addFact(st, 'content:heard:' + mat.id, { at:now, source:'tick' });
      st.seen[mat.id] = now;
      heardRows.push(rec);
      fired.push({ id:e.id, materialId:mat.id, mode:'heard' });
      st.log.push({ at:now, type:'heard', materialId:mat.id, title:rec.title, text:rec.text.slice(0, 120) });
      return;
    }
    const atMonth = now + 1;
    let row = null;
    try {
      if(window.V55Story && typeof V55Story.schedule === 'function'){
        row = V55Story.schedule(s, {
          eventId:'open04_content_event', atMonth,
          key:'open04:' + mat.id + ':' + e.id,
          meta:{ materialId:mat.id, echoId:e.id, causalKey:'open04:' + mat.id }
        });
      }
    } catch(_){ row = null; }
    e.status = 'scheduled';
    e.scheduledAt = now;
    e.atMonth = atMonth;
    e.scheduleRowId = row && row.id ? row.id : '';
    st.counters.scheduled = Math.max(0, Math.round(num(st.counters.scheduled, 0))) + 1;
    scheduledRows.push({ id:e.id, materialId:mat.id, atMonth, rowId:e.scheduleRowId });
    fired.push({ id:e.id, materialId:mat.id, mode:'scene', atMonth });
    st.log.push({ at:now, type:'echo-due', materialId:mat.id, title:mat.title, text:'回声到期，排入下月命途' });
    keep.push(e);
  });
  st.pendingEchoes = keep;
  if(st.log.length > MAX_LOG) st.log = st.log.slice(-MAX_LOG);
  st.lastTickAt = now;
  return { ok:true, month:now, fired, heard:heardRows, scheduled:scheduledRows, pending:st.pendingEchoes.length, state:st };
}
function schedule(s, id, ctx){
  if(!s || typeof s !== 'object') return { ok:false, reason:'no_state' };
  const st = ensureState(s);
  const mat = findMaterial(id);
  if(!mat) return { ok:false, reason:'not_found' };
  if(st.resolved[mat.id]) return { ok:false, reason:'already_resolved', materialId:mat.id };
  if(st.ignored[mat.id]) return { ok:false, reason:'ignored', materialId:mat.id };
  const vctx = contextOf(s, ctx);
  if(mat.id !== 'c_death_review_plain' && !checkRequires(vctx, mat.requires, mat.excludes)) return { ok:false, reason:'requirements', materialId:mat.id };
  if(!window.V55Story || typeof V55Story.schedule !== 'function') return { ok:false, reason:'no_story', materialId:mat.id };
  const now = Math.max(1, Math.round(num(s.worldMonths, 1)));
  let row = null;
  const rows = (isObj(s.v55Story) && Array.isArray(s.v55Story.scheduled)) ? s.v55Story.scheduled : [];
  for(const r of rows){
    if(r && r.eventId === 'open04_content_event' && isObj(r.meta) && r.meta.materialId === mat.id && !r.fired){ row = r; break; }
  }
  if(!row){
    st.counters.scheduleSeq = Math.max(0, Math.round(num(st.counters.scheduleSeq, 0))) + 1;
    const key = 'open04:manual:' + mat.id + ':' + now + ':' + st.counters.scheduleSeq;
    try {
      row = V55Story.schedule(s, {
        eventId:'open04_content_event', atMonth:now, key,
        meta:{ materialId:mat.id, causalKey:'open04:' + mat.id, forced:true }
      });
    } catch(_){ row = null; }
  }
  if(!row) return { ok:false, reason:'schedule_failed', materialId:mat.id };
  st.pendingEchoes.forEach(e => {
    if(e && e.materialId === mat.id && e.mode === 'scene'){
      e.status = 'scheduled';
      e.scheduleRowId = row.id;
      e.atMonth = row.atMonth;
    }
  });
  try { if(window.V55Story && typeof V55Story.tick === 'function') V55Story.tick(s, now); } catch(_){ void 0; }
  let sceneId = null;
  try {
    if(isObj(s.v55Story) && Array.isArray(s.v55Story.pending)){
      const idx = s.v55Story.pending.indexOf(row.id);
      if(idx > 0){ s.v55Story.pending.splice(idx, 1); s.v55Story.pending.unshift(row.id); }
    }
    if(window.V55Story && typeof V55Story.nextScene === 'function') sceneId = V55Story.nextScene(s);
  } catch(_){ sceneId = null; }
  return { ok:true, materialId:mat.id, row, sceneId, sceneQueued:!!(isObj(s.v55Story) && Array.isArray(s.v55Story.pending) && s.v55Story.pending.length) };
}
function resolveContentId(id){ return resolveId(null, id); }

const content = CYOpen.content = {
  version:'1.0.0',
  ensure:ensureState,
  view, offers, list, render, act, consume, tick, schedule,
  resolveId:resolveContentId,
  lookup(id){ const m = findMaterial(id); return m ? { id:m.id, title:m.title, source:m.source, legacyIds:m.legacyIds.slice(), kind:m.kind, tags:m.tags.slice() } : null; },
  catalogCounts(){
    const cat = getCatalog();
    const counts = { total:cat.list.length, saga:0, event:0, extras:0, butterfly:0 };
    cat.list.forEach(m => { counts[m.source] = (counts[m.source] || 0) + 1; });
    return counts;
  },
  legacyIds(){
    const cat = getCatalog();
    return cat.list.map(m => ({ id:m.id, legacyIds:m.legacyIds.slice(), source:m.source, title:m.title }));
  },
  APPROACH_LABELS:Object.assign({}, APPROACH_LABELS),
  KIND_LABELS:Object.assign({}, KIND_LABELS)
};

/* ==================== 六、V55Story 场景接入 ==================== */
function materialIdFromMeta(s, meta){
  if(!meta) return '';
  if(meta.materialId) return resolveId(s, meta.materialId);
  if(meta.causalKey && String(meta.causalKey).indexOf('open04:') === 0){
    return resolveId(s, String(meta.causalKey).slice(7));
  }
  if(meta.scheduleId && s && isObj(s.v55Story) && Array.isArray(s.v55Story.scheduled)){
    const row = s.v55Story.scheduled.find(x => x && x.id === meta.scheduleId);
    if(row && isObj(row.meta)){
      if(row.meta.materialId) return resolveId(s, row.meta.materialId);
      if(row.meta.causalKey && String(row.meta.causalKey).indexOf('open04:') === 0) return resolveId(s, String(row.meta.causalKey).slice(7));
    }
  }
  return '';
}
function fallbackScene(meta, title, text){
  return {
    id:(meta && meta.id) || 'open04_fallback', title:title || '旧事已散', tag:'因缘 · 旧事', text:text || '这件事已经散在风里。',
    storyEvent:'open04_content_event', _replay:meta || null,
    choices:[{ label:'收起旧事，继续走路', sub:'事发即落', months:0, run(){ return { text:'你收起旧事，继续向前。', gains:[] }; }, next:null }]
  };
}
function buildOpen04Scene(s, meta){
  const mid = materialIdFromMeta(s, meta);
  const mat = mid ? findMaterial(mid) : null;
  if(!mat) return fallbackScene(meta, '旧事已散', '这件事已经散在风里，连名字也没有留下。');
  const st = readState(s);
  if(st.resolved[mat.id] || st.ignored[mat.id]){
    return fallbackScene(meta, mat.title, '这件事已经落定，旧页不必再翻。');
  }
  const r = render(s, mat.id);
  if(!r || !r.ok) return fallbackScene(meta, '旧事已散', '这件事已经散在风里。');
  const available = (r.choices || []).filter(c => c.available);
  const list = available.length ? available : [{ id:'exit_fallback', label:'收起此事，继续向前', hint:'不介入', approach:'exit', months:0, costs:[], exit:true, available:true }];
  const choices = list.map(c => ({
    label:c.label,
    sub:(c.hint ? '得：' + c.hint + ' · ' : '') + (c.months > 0 ? c.months + ' 月' : '事发即落') + (c.costs && c.costs.length ? ' · 失：' + c.costs.join('、') : ''),
    months:c.months,
    run(){
      if(c.id === 'exit_fallback') return { text:'你收起旧事，继续向前。', gains:[] };
      const res = content.act(s, mat.id, c.id);
      if(!res || !res.ok){
        const why = res && res.reason === 'already_resolved' ? '这件事已经落定。' : '此刻条件不足，只得作罢。';
        return { text:why, gains:[], months:0 };
      }
      return { text:res.text, gains:res.gains || [], months:res.months };
    },
    next:null
  }));
  const place = r.place || '';
  const changes = [];
  if(place) changes.push({ label:'地点', value:place });
  if(r.world && r.world.name) changes.push({ label:'世界', value:r.world.name });
  return {
    id:(meta && meta.id) || ('open04_' + mat.id),
    title:r.title,
    tag:'因缘 · ' + (KIND_LABELS[r.kind] || r.kind || '旧事'),
    text:r.body,
    changes,
    choices,
    storyEvent:'open04_content_event',
    _replay:meta || { materialId:mat.id }
  };
}
function registerStoryEvent(){
  if(!window.V55Story || !V55Story.EVENTS) return false;
  if(V55Story.EVENTS.open04_content_event) return true;
  V55Story.EVENTS.open04_content_event = {
    id:'open04_content_event', title:'因缘簿中事', tag:'因缘 · 因果', pool:false, repeatable:true,
    ageMin:0, ageMax:999999,
    when(s, meta){ return !!(meta && (meta.materialId || (meta.causalKey && String(meta.causalKey).indexOf('open04:') === 0) || meta.scheduleId)); },
    text(s, meta){ const sc = buildOpen04Scene(s, meta); return sc ? sc.text : '这件事已经散在风里。'; },
    choices:[{ label:'继续向前', sub:'事发即落', months:0, run(s, meta){ const sc = buildOpen04Scene(s, meta); const c = sc && sc.choices && sc.choices[0]; return c ? c.run(s) : { text:'这件事已经散在风里。', gains:[] }; } }]
  };
  return true;
}
function installSceneHook(){
  if(!window.V6Narrative || typeof V6Narrative.buildScene !== 'function') return false;
  if(V6Narrative.buildScene.__cyOpen04SceneHook) return true;
  const prev = V6Narrative.buildScene;
  const wrapped = function(s, meta, ev){
    if(meta && meta.eventId === 'open04_content_event'){
      return buildOpen04Scene(s, meta);
    }
    return prev.apply(this, arguments);
  };
  try { Object.defineProperty(wrapped, '__cyOpen04SceneHook', { value:true }); } catch(_){ wrapped.__cyOpen04SceneHook = true; }
  V6Narrative.buildScene = wrapped;
  return true;
}

/* ==================== 七、命途页入口、因缘簿面板与死亡回顾 ==================== */
function entryCardHtml(s){
  const v = view(s);
  const openCount = v.offers.filter(o => o.state === 'available' || o.state === 'echo' || o.state === 'heard').length;
  const promiseCount = v.promises.length;
  return '<div class="open04-entry" data-open04-entry="mingtu">' +
    '<div class="open04-entry-head"><b>因缘簿</b><span>' + esc(openCount) + ' 件可问 · ' + esc(v.heard.length) + ' 条消息 · ' + esc(promiseCount) + ' 件承诺</span></div>' +
    '<div class="open04-entry-note">渡口旧印、邻里生计、异界见闻与隔年回响，都记在这里。</div>' +
    '<button type="button" class="open04-btn" data-open04-open="1">翻开因缘簿</button>' +
  '</div>';
}
function offerCardHtml(s, o){
  let preview = '';
  try { const r = render(s, o.id); preview = String(r.body || '').slice(0, 96); } catch(_){ preview = ''; }
  const badge = o.state === 'heard' ? '听到消息' : o.state === 'echo-scheduled' ? '已排入命途' : o.state === 'echo' ? '旧事回响' : (KIND_LABELS[o.kind] || '可问');
  const disabled = o.state === 'echo-scheduled';
  return '<div class="open04-card" data-open04-card="' + esc(o.id) + '">' +
    '<div class="open04-card-head"><b>' + esc(o.title) + '</b><span class="open04-badge">' + esc(badge) + '</span></div>' +
    (preview ? '<div class="open04-card-text">' + esc(preview) + (String(preview).length >= 96 ? '…' : '') + '</div>' : '') +
    '<div class="open04-card-actions"><button type="button" class="open04-btn" data-open04-go="' + esc(o.id) + '"' + (disabled ? ' disabled' : '') + '>' + (o.state === 'heard' ? '去打听' : disabled ? '已排入命途' : '去看看') + '</button></div>' +
  '</div>';
}
function renderBookHtml(s){
  const v = view(s);
  const offersHtml = v.offers.length ? v.offers.map(o => offerCardHtml(s, o)).join('') : '<div class="open04-empty">眼下没有新事找上门，先过好眼前的日子。</div>';
  const heardHtml = v.heard.length ? v.heard.map(h =>
    '<div class="open04-note-row"><b>' + esc(h.title || '') + '</b><span>' + esc(h.text || '') + '</span></div>'
  ).join('') : '<div class="open04-empty">还没有听到什么消息。</div>';
  const promiseHtml = v.promises.length ? v.promises.map(p =>
    '<div class="open04-note-row"><b>' + esc(p.title || '') + '</b><span>第 ' + esc(p.dueAt) + ' 月前后见分晓 · ' + esc(APPROACH_LABELS[p.approach] || p.approach) + '</span></div>'
  ).join('') : '<div class="open04-empty">没有尚未落地的承诺。</div>';
  const resolvedHtml = v.resolved.length ? v.resolved.slice(0, 8).map(r =>
    '<div class="open04-note-row"><b>' + esc(r.title || '') + '</b><span>' + esc(r.outcome || '') + '</span></div>'
  ).join('') : '<div class="open04-empty">因缘簿还是空的。</div>';
  return '<div class="open04-book" data-open04-book="1">' +
    '<section class="open04-summary">' +
      '<div class="open04-summary-item"><span>此时</span><b>' + esc(v.worldName) + ' · 第 ' + esc(v.month) + ' 月</b></div>' +
      '<div class="open04-summary-item"><span>年岁</span><b>' + esc(v.ageYears) + ' 岁</b></div>' +
      '<div class="open04-summary-item"><span>已落定</span><b>' + esc(v.resolvedCount) + ' 件</b></div>' +
      '<div class="open04-summary-item"><span>待回声</span><b>' + esc(v.echoes.length) + ' 件</b></div>' +
    '</section>' +
    '<section class="open04-section"><div class="open04-section-head"><b>眼下可问</b><span>点「去看看」排入命途</span></div>' + offersHtml + '</section>' +
    '<section class="open04-section"><div class="open04-section-head"><b>听到的消息</b><span>' + esc(v.heard.length) + ' 条</span></div>' + heardHtml + '</section>' +
    '<section class="open04-section"><div class="open04-section-head"><b>许下的承诺</b><span>' + esc(v.promises.length) + ' 件</span></div>' + promiseHtml + '</section>' +
    '<section class="open04-section"><div class="open04-section-head"><b>已落定</b><span>近 ' + esc(Math.min(8, v.resolvedCount)) + ' 件</span></div>' + resolvedHtml + '</section>' +
  '</div>';
}
function openBook(s){
  s = s || (typeof state !== 'undefined' ? state : null);
  if(!s || !s.created) return false;
  ensureState(s);
  const html = renderBookHtml(s);
  if(typeof window.openModal === 'function'){
    window.openModal(
      '<div class="modal-head"><h2>因缘簿</h2><button class="icon-btn" data-close="1" aria-label="关闭">✕</button></div>' +
      '<div class="modal-body open04-modal-body" data-open04-modal="1">' + html + '</div>' +
      '<div class="modal-foot"><button class="btn primary block" data-close="1">收起因缘簿</button></div>', false);
    return true;
  }
  return false;
}
function renderDeathReviewHtml(s){
  if(!s || !s.created) return '';
  const r = render(s, 'c_death_review_plain');
  if(!r || !r.ok) return '';
  return '<section class="open04-death" data-open04-death="1">' +
    '<div class="open04-section-head"><b>此生回望</b><span>' + esc(r.title || '') + '</span></div>' +
    '<div class="open04-death-body">' + esc(r.body || '').replace(/\n\n/g, '</p><p>') + '</div>' +
  '</section>';
}
function installDeathHook(){
  const V3 = window.V3;
  if(!V3 || typeof V3.openV4DeathModal !== 'function' || V3.__cyOpen04DeathHook) return false;
  const prev = V3.openV4DeathModal;
  V3.openV4DeathModal = function(){
    const out = prev.apply(this, arguments);
    setTimeout(function(){
      try {
        const s = (typeof state !== 'undefined' && state) ? state : null;
        if(!s || !s.mortalDead) return;
        const root = document.getElementById('modalRoot');
        if(!root || root.querySelector('[data-open04-death]')) return;
        const html = renderDeathReviewHtml(s);
        if(!html) return;
        const body = root.querySelector('.modal-body') || root;
        body.insertAdjacentHTML('beforeend', html);
      } catch(_){ void 0; }
    }, 80);
    return out;
  };
  V3.__cyOpen04DeathHook = true;
  return true;
}
function injectPageExtras(){
  if(typeof document === 'undefined' || !document.querySelector) return false;
  const page = document.querySelector('[data-page="mingtu"], [data-page="mingtu-result"]');
  if(!page) return false;
  const s = (typeof state !== 'undefined' && state) ? state : null;
  if(!s || !s.created) return false;
  const mainCol = page.querySelector('.v10-home-main');
  const existing = page.querySelector('[data-open04-entry]');
  if(existing && mainCol && mainCol.contains(existing)) return true;
  const html = existing ? existing.outerHTML : entryCardHtml(s);
  if(existing && existing.parentNode) existing.parentNode.removeChild(existing);
  if(mainCol){
    const anchor = mainCol.querySelector('#v4ChoiceBox') || mainCol.querySelector('.v6-choice-card') || mainCol.querySelector('.v6-scene-card');
    if(anchor && anchor.parentNode === mainCol) anchor.insertAdjacentHTML('afterend', html);
    else mainCol.insertAdjacentHTML('beforeend', html);
    return true;
  }
  if(existing) return true;
  const card = document.getElementById('v7PlotCard');
  if(card && card.parentNode){
    card.insertAdjacentHTML('afterend', html);
    return true;
  }
  const main = document.getElementById('appMain');
  if(main){
    main.insertAdjacentHTML('beforeend', html);
    return true;
  }
  page.insertAdjacentHTML('beforeend', html);
  return true;
}
function wrapMingtuHtml(){
  if(!window.V7Plot || typeof V7Plot.mingtuHtml !== 'function' || V7Plot.mingtuHtml.__cyOpen04Card) return false;
  const prev = V7Plot.mingtuHtml;
  const wrapped = function(s){
    const html = prev.apply(this, arguments);
    try {
      const target = s || (typeof state !== 'undefined' ? state : null);
      if(target && target.created) return String(html || '') + entryCardHtml(target);
    } catch(_){ void 0; }
    return html;
  };
  try { Object.defineProperty(wrapped, '__cyOpen04Card', { value:true }); } catch(_){ wrapped.__cyOpen04Card = true; }
  V7Plot.mingtuHtml = wrapped;
  return true;
}
function handleClick(ev){
  const el = ev.target && ev.target.closest ? ev.target.closest('[data-open04-open],[data-open04-go]') : null;
  if(!el || el.disabled) return;
  ev.preventDefault();
  ev.stopPropagation();
  if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  const s = (typeof state !== 'undefined' && state) ? state : null;
  if(!s || !s.created) return;
  if(el.hasAttribute('data-open04-open')){
    openBook(s);
    return;
  }
  if(el.hasAttribute('data-open04-go')){
    const id = el.getAttribute('data-open04-go');
    const res = content.schedule(s, id);
    if(res && res.ok){
      try { if(typeof window.closeModal === 'function') window.closeModal(); } catch(_){ void 0; }
      try { if(typeof window.saveState === 'function') window.saveState(); } catch(_){ void 0; }
      try { if(typeof window.toast === 'function') window.toast('此事已排入命途'); } catch(_){ void 0; }
      try { if(typeof window.__v4RestoreRender === 'function') window.__v4RestoreRender(); } catch(_){ void 0; }
      try { if(typeof window.renderGame === 'function') window.renderGame(); } catch(_){ void 0; }
    } else {
      try { if(typeof window.toast === 'function') window.toast(res && res.reason === 'already_resolved' ? '此事已经落定' : '此刻还问不得此事'); } catch(_){ void 0; }
    }
  }
}
function hookLifeReset(){
  if(!window.V55Story) return;
  ['resetLife','startLife'].forEach(key => {
    if(typeof V55Story[key] !== 'function' || V55Story[key].__cyOpen04Reset) return;
    const prev = V55Story[key];
    const wrapped = function(s){
      const target = s || (typeof state !== 'undefined' ? state : null);
      const out = prev.apply(this, arguments);
      if(target && target.created){ try { delete target.v10Open04; } catch(_){ void 0; } }
      return out;
    };
    try { Object.defineProperty(wrapped, '__cyOpen04Reset', { value:true }); } catch(_){ wrapped.__cyOpen04Reset = true; }
    V55Story[key] = wrapped;
  });
}
function registerClockStage(){
  if(!window.V55Clock || typeof V55Clock.registerStage !== 'function') return false;
  try {
    return V55Clock.registerStage('story', function(ctx){
      const s = ctx && ctx.s;
      if(s && s.created) tick(s, ctx.month || s.worldMonths);
    }, 'open04-content-tick');
  } catch(_){ return false; }
}

/* ==================== 八、样式注入与启动 ==================== */
const OPEN04_CSS = [
  '.open04-entry{margin:8px 0 0;padding:10px 11px;border:1px solid #e5dcc9;border-radius:12px;background:#fffaf0;color:#3b3328;font-size:12px;line-height:1.6;box-sizing:border-box;max-width:100%}',
  '.open04-entry-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}',
  '.open04-entry-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13px;color:#3b3328}',
  '.open04-entry-head span{font-size:10.5px;color:#8a6a2b}',
  '.open04-entry-note{margin-top:4px;font-size:11px;line-height:1.55;color:#7b7062}',
  '.open04-btn{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 13px;margin-top:7px;border:1px solid #d9b76d;border-radius:9px;background:#fff6e2;color:#6d4c12;font-size:12px;font-weight:700;cursor:pointer;box-sizing:border-box;max-width:100%}',
  '.open04-btn:disabled{opacity:.55;cursor:default}',
  '.open04-modal-body{padding:2px 0 6px;max-width:100%;box-sizing:border-box;overflow-x:hidden}',
  '.open04-book{font-size:12px;line-height:1.65;color:#3b3328;max-width:100%;box-sizing:border-box}',
  '.open04-summary{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}',
  '.open04-summary-item{padding:7px 9px;border:1px solid #ece3d2;border-radius:10px;background:#fffaf0;min-width:0}',
  '.open04-summary-item span{display:block;font-size:10.5px;color:#8a6a2b}',
  '.open04-summary-item b{display:block;font-size:12.5px;color:#3b3328;overflow-wrap:anywhere}',
  '.open04-section{margin-top:10px}',
  '.open04-section-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:5px}',
  '.open04-section-head b{font-family:"Songti SC","STSong",SimSun,serif;font-size:13px;color:#3b3328}',
  '.open04-section-head span{font-size:10.5px;color:#8a6a2b}',
  '.open04-card{padding:9px 10px;margin:6px 0;border:1px solid #ece3d2;border-radius:11px;background:#fffaf0;box-sizing:border-box;max-width:100%}',
  '.open04-card-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
  '.open04-card-head b{font-size:12.5px;color:#3b3328}',
  '.open04-badge{flex:none;padding:1px 7px;border-radius:999px;background:#f4ead4;color:#7a5a20;font-size:10px}',
  '.open04-card-text{margin-top:4px;font-size:11.5px;line-height:1.6;color:#6f6455;overflow-wrap:anywhere}',
  '.open04-card-actions{display:flex;justify-content:flex-end}',
  '.open04-note-row{display:flex;flex-direction:column;gap:2px;padding:7px 9px;margin:5px 0;border:1px solid #f0ebe1;border-radius:9px;background:#fffdf8;overflow-wrap:anywhere}',
  '.open04-note-row b{font-size:12px;color:#3b3328}',
  '.open04-note-row span{font-size:11px;color:#7b7062;line-height:1.55}',
  '.open04-empty{padding:8px 9px;border:1px dashed #e5dcc9;border-radius:9px;font-size:11px;color:#8a7d6a;background:#fffdf8}',
  '.open04-death{margin-top:10px;padding:10px 11px;border:1px solid #e5dcc9;border-radius:12px;background:#fffaf0;color:#3b3328;font-size:12px;line-height:1.65;box-sizing:border-box;max-width:100%}',
  '.open04-death-body p{margin:0 0 7px}',
  '@media (max-width:390px){.open04-summary{grid-template-columns:1fr}.open04-btn{width:100%}.open04-card-actions{justify-content:stretch}}'
].join('\n');
function installCss(){
  if(typeof document === 'undefined' || !document.head) return;
  if(document.getElementById('open04Styles')) return;
  const style = document.createElement('style');
  style.id = 'open04Styles';
  style.textContent = OPEN04_CSS;
  document.head.appendChild(style);
}

let booted = false;
function boot(){
  if(booted) return;
  booted = true;
  installCss();
  if(O && typeof O.installHooks === 'function'){
    try { O.installHooks(content); } catch(_){ void 0; }
  }
  registerStoryEvent();
  installSceneHook();
  registerClockStage();
  hookLifeReset();
  wrapMingtuHtml();
  installDeathHook();
  if(typeof document !== 'undefined' && document.addEventListener){
    document.addEventListener('click', handleClick, true);
  }
  try {
    if(window.V5Kernel && typeof V5Kernel.on === 'function'){
      V5Kernel.on('render', function(){ setTimeout(injectPageExtras, 0); });
      V5Kernel.on('renderRestore', function(){ setTimeout(injectPageExtras, 0); });
    }
  } catch(_){ void 0; }
  setTimeout(function(){
    try { injectPageExtras(); } catch(_){ void 0; }
  }, 0);
}

CYOpen.ui = {
  openBook, renderBookHtml, entryCardHtml, injectPageExtras, renderDeathReviewHtml,
  css:OPEN04_CSS
};
CYOpen.boot = boot;
if(typeof document !== 'undefined' && document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();
