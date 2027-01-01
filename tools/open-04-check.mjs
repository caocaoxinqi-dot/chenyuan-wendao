#!/usr/bin/env node
/* 04 号内容库校验脚本
   用法：node tools/open-04-check.mjs [--json]
   校验：数量/旧 ID 映射/角色绑定/引用有效性/不可能条件/重复文本/回声环与强制汇流/失效选项/
        世界档案完整/变体覆盖/禁用词/展示层映射。
   基线对比用 git show <baseline>:src/... 读取旧数据，不修改任何文件。 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = 'b46980eddf0d47f183e3c4bd6200b5acc3097326';
const JSON_OUT = process.argv.includes('--json');
const BANNED = [/叮/, /震惊全场/, /直接拿捏/, /全场震惊/, /倒吸一口凉气/, /恐怖如斯/, /此子/, /众人皆惊/, /不敢相信自己的眼睛/, /MutationObserver/, /归真减负/, /<\/script/i];
const EXTERNAL_FACTS = new Set([
  'life.married', 'life.shop_opened', 'family.reunion'
]);
const errors = [];
const warnings = [];
const err = msg => { errors.push(String(msg)); };
const warn = msg => { warnings.push(String(msg)); };

function read(rel){ return fs.readFileSync(path.join(root, rel), 'utf8'); }
function loadWindowScript(code, filename){
  const ctx = { window:{} };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename });
  return ctx.window;
}
function loadNew(){
  const w = { window:{} };
  w.window.window = w.window;
  vm.createContext(w);
  for(const f of ['v10_lives_data.js','v10_sagas_a.js','v10_sagas_b.js','v10_sagas_c.js','v10_events_data.js','v10_open_04_content_world.js']){
    vm.runInContext(read('src/' + f), w, { filename:f });
  }
  return { data:w.window.V10Data, extras:w.window.V10Open04Extras };
}
function loadBaseline(){
  try {
    const w = { window:{} };
    w.window.window = w.window;
    vm.createContext(w);
    for(const f of ['v10_lives_data.js','v10_sagas_a.js','v10_sagas_b.js','v10_sagas_c.js','v10_events_data.js']){
      const code = execFileSync('git', ['show', BASELINE + ':src/' + f], { cwd:root, encoding:'utf8', maxBuffer:64 * 1024 * 1024 });
      vm.runInContext(code, w, { filename:'baseline:' + f });
    }
    return w.window.V10Data;
  } catch(e){
    warn('无法读取基线旧数据（' + e.message.split('\n')[0] + '），跳过旧 ID 对比');
    return null;
  }
}

const { data:D, extras:X } = loadNew();
const old = loadBaseline();
const list = [];

/* ---------- 1. 数量与旧 ID 映射 ---------- */
if(!D || !Array.isArray(D.lives)) err('V10Data 未正确加载');
if((D.lives || []).length !== 24) err(`lives 数量 ${(D.lives || []).length} != 24`);
if((D.endings || []).length !== 32) err(`endings 数量 ${(D.endings || []).length} != 32`);
if((D.truths || []).length !== 7) err(`truths 数量 ${(D.truths || []).length} != 7`);
if((D.butterflies || []).length !== 19) err(`butterflies 数量 ${(D.butterflies || []).length} != 19`);
if((D.sagas || []).length !== 32) err(`sagas 数量 ${(D.sagas || []).length} != 32`);
const stageCount = (D.sagas || []).reduce((a, s) => a + (s.stages || []).length, 0);
if(stageCount !== 224) err(`stages 数量 ${stageCount} != 224`);
if((D.events || []).length !== 84) err(`events 数量 ${(D.events || []).length} != 84`);
if(!D.plotButterflies || Object.keys(D.plotButterflies).length !== 8) err('plotButterflies 数量 != 8');
if(!X || Object.keys(X.worlds || {}).length !== 13) err(`worlds 数量 ${Object.keys((X && X.worlds) || {}).length} != 13`);
if(!X || (X.materials || []).length !== 44) err(`extras materials 数量 ${((X && X.materials) || []).length} != 44`);

if(old){
  const oldLifeIds = old.lives.map(x => x.id);
  const newLifeIds = D.lives.map(x => x.id);
  for(const id of oldLifeIds) if(!newLifeIds.includes(id)) err(`旧 life ID 丢失: ${id}`);
  const oldEndingIds = old.endings.map(x => x.id);
  const newEndingIds = D.endings.map(x => x.id);
  for(const id of oldEndingIds) if(!newEndingIds.includes(id)) err(`旧 ending ID 丢失: ${id}`);
  const oldTruthIds = old.truths.map(x => x.id);
  const newTruthIds = D.truths.map(x => x.id);
  for(const id of oldTruthIds) if(!newTruthIds.includes(id)) err(`旧 truth ID 丢失: ${id}`);
  const oldBfIds = old.butterflies.map(x => x.id);
  const newBfIds = D.butterflies.map(x => x.id);
  for(const id of oldBfIds) if(!newBfIds.includes(id)) err(`旧 butterfly ID 丢失: ${id}`);
  const oldSagaMap = new Map(old.sagas.map(s => [s.id, s]));
  const newSagaMap = new Map(D.sagas.map(s => [s.id, s]));
  let oldStageCount = 0, oldEventCount = 0;
  for(const [sid, os] of oldSagaMap){
    const ns = newSagaMap.get(sid);
    if(!ns){ err(`旧 saga ID 丢失: ${sid}`); continue; }
    if(os.failEnding && os.failEnding.endingId !== (ns.failEnding || {}).endingId) err(`${sid}: failEnding 变化`);
    for(const ost of os.stages || []){
      oldStageCount++;
      const nst = (ns.stages || []).find(x => x.id === ost.id);
      if(!nst){ err(`旧 stage ID 丢失: ${sid}:${ost.id}`); continue; }
      if((nst.legacyIds || []).indexOf(`v10:saga:${sid}:${ost.id}`) < 0) err(`${sid}:${ost.id} 缺 legacyIds`);
      if((ost.choices || []).length !== (nst.choices || []).length) err(`${sid}:${ost.id} 选项数量变化`);
      (ost.choices || []).forEach((oc, i) => {
        const nc = (nst.choices || [])[i];
        if(!nc) return;
        if(!!oc.hidden !== !!nc.hidden) err(`${sid}:${ost.id} ch${i} hidden 变化`);
        if(!!oc.fail !== !!nc.fail) err(`${sid}:${ost.id} ch${i} fail 变化`);
        if(JSON.stringify(oc.flags || {}) !== JSON.stringify(Object.assign({}, nc.flags || {}))) {
          // 允许新内容追加 flags，但旧旗标必须保留
          for(const k of Object.keys(oc.flags || {})) if(!(nc.flags && nc.flags[k])) err(`${sid}:${ost.id} ch${i} 旧旗标 ${k} 丢失`);
        }
        if(oc.next !== undefined && oc.next !== nc.next) err(`${sid}:${ost.id} ch${i} next 变化 ${oc.next}->${nc.next}`);
      });
    }
    const oldNormals = (os.endings || []).filter(e => !e.hidden && !(e.when && e.when.truthsAll));
    for(const oe of oldNormals) if(!(ns.endings || []).some(e => e.endingId === oe.endingId)) err(`${sid}: 旧结局 ${oe.endingId} 丢失`);
  }
  for(const [eid, oe] of new Map(old.events.map(e => [e.id, e]))){
    oldEventCount++;
    const ne = D.events.find(e => e.id === eid);
    if(!ne){ err(`旧 event ID 丢失: ${eid}`); continue; }
    if((ne.legacyIds || []).indexOf('v10:event:' + eid) < 0) err(`event ${eid} 缺 legacyIds`);
    if((oe.choices || []).length !== (ne.choices || []).length) err(`event ${eid} 选项数量变化`);
    (oe.choices || []).forEach((oc, i) => {
      const nc = (ne.choices || [])[i];
      if(!nc) return;
      if(!!oc.hidden !== !!nc.hidden) err(`event ${eid} ch${i} hidden 变化`);
      if(oc.butterfly && nc.butterfly !== oc.butterfly) err(`event ${eid} ch${i} butterfly 引用变化`);
    });
  }
  if(oldStageCount !== 224) warn(`基线 stage 数量 ${oldStageCount}`);
  if(oldEventCount !== 84) warn(`基线 event 数量 ${oldEventCount}`);
  list.push({ check:'legacy-id-map', oldStages:oldStageCount, oldEvents:oldEventCount, oldLives:oldLifeIds.length, oldEndings:oldEndingIds.length, oldTruths:oldTruthIds.length, oldButterflies:oldBfIds.length });
}

/* ---------- 2. 组装统一目录（与 runtime 一致的 371 条） ---------- */
function pushMat(mat){ list.push(mat); }
const catalog = [];
const byId = new Map();
const add = mat => {
  if(byId.has(mat.id)){ err(`内容 ID 重复: ${mat.id}`); return; }
  byId.set(mat.id, mat);
  catalog.push(mat);
};
const allEndingIds = new Set([].concat((D.endings || []).map(e => e.id), ...(D.sagas || []).map(s => [s.failEnding && s.failEnding.endingId].concat((s.endings || []).map(e => e.endingId)))));
const allTruthIds = new Set((D.truths || []).map(t => t.id));
const allBfIds = new Set((D.butterflies || []).map(b => b.id));
const allRoleIds = new Set();
const allFactTypes = new Set();
const allFlags = new Set();
const allFollowUps = [];

for(const saga of D.sagas || []){
  for(const stage of saga.stages || []){
    const mat = {
      id:'c_' + saga.id + '_' + stage.id, source:'saga', sagaId:saga.id, stageId:stage.id,
      legacyIds:['v10:saga:' + saga.id + ':' + stage.id, saga.id + ':' + stage.id].concat(stage.legacyIds || []),
      title:stage.title, text:stage.text, say:stage.say || '', speaker:stage.speaker || '',
      causal:stage.causal || {}, roles:stage.roles || [], requires:stage.requires || [], excludes:stage.excludes || [],
      variants:stage.variants || [], choices:stage.choices || [], cooldown:stage.cooldown || 0
    };
    add(mat);
  }
}
for(const ev of D.events || []){
  add({
    id:'c_' + ev.id, source:'event', eventId:ev.id,
    legacyIds:['v10:event:' + ev.id, ev.id].concat(ev.legacyIds || []),
    title:ev.title, text:ev.text, say:ev.say || '', speaker:ev.speaker || '',
    causal:ev.causal || {}, roles:ev.roles || [], requires:ev.requires || [], excludes:ev.excludes || [],
    variants:ev.variants || [], choices:ev.choices || [], cooldown:ev.cooldown || 0, age:ev.age
  });
}
for(const m of X.materials || []){
  add({
    id:m.id, source:'extras', legacyIds:['extras:' + m.id],
    title:m.title, text:m.text, say:m.say || '', speaker:m.speaker || '',
    causal:m.causal || {}, roles:m.roles || [], requires:m.requires || [], excludes:m.excludes || [],
    variants:m.variants || [], choices:m.choices || [], cooldown:m.cooldown || 0, kind:m.kind
  });
}
for(const bf of D.butterflies || []){
  const choices = (bf.choices || []).map(c => Object.assign({ approach:c.approach || 'favor', months:Number.isFinite(Number(c.months)) ? Number(c.months) : 1, factTypes:['butterfly:' + bf.id] }, c));
  add({
    id:'c_' + bf.id, source:'butterfly', legacyIds:['v10:butterfly:' + bf.id, bf.id],
    title:bf.title, text:bf.text, say:'', speaker:'', causal:bf.causal || {}, roles:bf.roles || [], requires:bf.requires || [], excludes:bf.excludes || [], variants:bf.variants || [],
    choices, cooldown:0, kind:'butterfly', delayMonths:bf.delayMonths, crossLife:bf.crossLife
  });
}
if(catalog.length !== 371) err(`统一目录数量 ${catalog.length} != 371（224+84+44+19）`);

/* ---------- 3. 角色、引用、条件、选项、文本、回声图 ---------- */
const titles = new Map(), texts = new Map(), says = new Map(), outcomes = new Map();
const unique = (map, label, val, where) => {
  const t = String(val == null ? '' : val).trim();
  if(!t) return;
  if(map.has(t)) err(`${where}: ${label} 重复「${t.slice(0, 24)}」`);
  else map.set(t, where);
};
const checkBanned = (where, text) => {
  for(const re of BANNED) if(re.test(String(text || ''))) err(`${where}: 含禁用词 ${re}`);
};
function condKey(cond){
  if(!cond || typeof cond !== 'object') return '';
  if(cond.anyFact !== undefined) return 'anyFact:' + JSON.stringify(cond.anyFact);
  return String(cond.type || '') + ':' + String(cond.id !== undefined ? cond.id : cond.key !== undefined ? cond.key : '');
}
function checkConditions(where, requires, excludes){
  const all = [].concat(requires || [], excludes || []);
  let ageMin = null, ageMax = null;
  const facts = new Set(), notFacts = new Set(), flags = new Set(), notFlags = new Set();
  for(const c of all){
    if(!c || typeof c !== 'object'){ err(`${where}: 条件不是对象`); continue; }
    const hasAnyFact = c.anyFact !== undefined;
    const type = c.type || (hasAnyFact ? 'anyFact' : '');
    if(!type){ err(`${where}: 条件缺少 type`); continue; }
    if(hasAnyFact){
      const arr = Array.isArray(c.anyFact) ? c.anyFact : [c.anyFact];
      if(!arr.length) err(`${where}: anyFact 为空`);
      arr.forEach(f => { if(typeof f !== 'string' || !f) err(`${where}: anyFact 项无效`); });
    }
    switch(type){
      case 'world': if(!X.worlds[c.id]) err(`${where}: world 引用未知世界 ${c.id}`); break;
      case 'worldType': {
        const types = new Set(Object.values(X.worlds).map(w => w.type));
        if(!types.has(c.id)) err(`${where}: worldType 未知 ${c.id}`);
        break;
      }
      case 'worldVisited': if(!X.worlds[c.id]) err(`${where}: worldVisited 未知世界 ${c.id}`); break;
      case 'ageMin': ageMin = Number(c.value !== undefined ? c.value : c.min); if(!Number.isFinite(ageMin) || ageMin < 0) err(`${where}: ageMin 非法`); break;
      case 'ageMax': ageMax = Number(c.value !== undefined ? c.value : c.max); if(!Number.isFinite(ageMax) || ageMax < 0) err(`${where}: ageMax 非法`); break;
      case 'monthMin': if(!Number.isFinite(Number(c.value !== undefined ? c.value : c.min))) err(`${where}: monthMin 非法`); break;
      case 'truthCount': { const min = Number(c.min !== undefined ? c.min : c.value); if(!Number.isFinite(min) || min < 0 || min > 7) err(`${where}: truthCount 超出 0..7`); break; }
      case 'flag': flags.add(c.id); if(!c.id) err(`${where}: flag 缺 id`); break;
      case 'notFlag': notFlags.add(c.id); if(!c.id) err(`${where}: notFlag 缺 id`); break;
      case 'fact': {
        const arr = Array.isArray(c.id) ? c.id : [c.id];
        arr.forEach(f => { facts.add(f); if(typeof f !== 'string' || !f) err(`${where}: fact 缺 id`); });
        break;
      }
      case 'notFact': {
        const arr = Array.isArray(c.id) ? c.id : [c.id];
        arr.forEach(f => { notFacts.add(f); if(typeof f !== 'string' || !f) err(`${where}: notFact 缺 id`); });
        break;
      }
      case 'knownActor': {
        const arr = Array.isArray(c.id) ? c.id : [c.id];
        arr.forEach(a => { if(typeof a !== 'string' || !a) err(`${where}: knownActor 缺 id`); });
        break;
      }
      case 'notKnownActor': if(!c.id) err(`${where}: notKnownActor 缺 id`); break;
      case 'relationship': if(!c.id || !Number.isFinite(Number(c.min))) err(`${where}: relationship 非法`); break;
      case 'resource': if(!c.key || !Number.isFinite(Number(c.min))) err(`${where}: resource 非法`); break;
      case 'lifeId': if(!c.id) err(`${where}: lifeId 缺 id`); break;
      case 'season': { const arr = Array.isArray(c.id) ? c.id : [c.id]; arr.forEach(s => { if(['spring','summer','autumn','winter'].indexOf(s) < 0) err(`${where}: season 未知 ${s}`); }); break; }
      case 'anyFact': break;
      default: err(`${where}: 未知条件类型 ${type}`);
    }
  }
  if(ageMin !== null && ageMax !== null && ageMin > ageMax) err(`${where}: 不可能条件 ageMin ${ageMin} > ageMax ${ageMax}`);
  for(const f of facts) if(notFacts.has(f)) err(`${where}: 不可能条件同时要求 fact/notFact ${f}`);
  for(const f of flags) if(notFlags.has(f)) err(`${where}: 不可能条件同时要求 flag/notFlag ${f}`);
}
const WHEN_KEYS = new Set(['world','worldNot','worldType','worldTypeNot','worldVisited','worldNotVisited','ageMin','ageMax','monthMin','season','fact','notFact','anyFact','knownActor','notKnownActor','lifeId','truthCount','flag','notFlag']);
function checkWhen(where, when){
  if(!when) return;
  if(typeof when !== 'object'){ err(`${where}: when 不是对象`); return; }
  for(const k of Object.keys(when)){
    if(!WHEN_KEYS.has(k)) err(`${where}: when 未知键 ${k}`);
    const v = when[k];
    if(k === 'world' || k === 'worldNot' || k === 'worldVisited' || k === 'worldNotVisited'){
      const arr = Array.isArray(v) ? v : [v];
      arr.forEach(w => { if(!X.worlds[w]) err(`${where}: when.${k} 未知世界 ${w}`); });
    }
    if(k === 'worldType' || k === 'worldTypeNot'){
      const types = new Set(Object.values(X.worlds).map(w => w.type));
      const arr = Array.isArray(v) ? v : [v];
      arr.forEach(t => { if(!types.has(t)) err(`${where}: when.${k} 未知类型 ${t}`); });
    }
    if(k === 'ageMin' || k === 'ageMax' || k === 'monthMin' || k === 'truthCount') if(!Number.isFinite(Number(v))) err(`${where}: when.${k} 非数值`);
    if(k === 'season'){
      const arr = Array.isArray(v) ? v : [v];
      arr.forEach(s => { if(['spring','summer','autumn','winter'].indexOf(s) < 0) err(`${where}: when.season 未知 ${s}`); });
    }
  }
  if(when.ageMin !== undefined && when.ageMax !== undefined && Number(when.ageMin) > Number(when.ageMax)) err(`${where}: when ageMin > ageMax`);
}

const followEdges = new Map();
for(const mat of catalog){
  checkBanned(mat.id + '.title', mat.title);
  checkBanned(mat.id + '.text', mat.text);
  checkBanned(mat.id + '.say', mat.say);
  if(!mat.title || !mat.text) err(`${mat.id}: 缺标题或正文`);
  unique(titles, 'title', mat.title, mat.id);
  unique(texts, 'text', mat.text, mat.id);
  if(mat.say) unique(says, 'say', mat.say, mat.id);
  if(!mat.legacyIds || !mat.legacyIds.length) err(`${mat.id}: 缺 legacyIds`);
  if(!Array.isArray(mat.roles)) err(`${mat.id}: roles 不是数组`);
  for(const r of mat.roles || []){
    if(!r || !r.id || !r.name || !r.role) err(`${mat.id}: 角色未绑定完整字段 ${JSON.stringify(r)}`);
    else { allRoleIds.add(r.id); allRoleIds.add(r.name); }
  }
  if(mat.causal){
    if(!mat.causal.who || !mat.causal.whyNow || !mat.causal.whyYou || !mat.causal.nextStep || !mat.causal.time || !mat.causal.spot || !mat.causal.refuse) err(`${mat.id}: 因果字段不完整`);
    if(!Array.isArray(mat.causal.evidence) || mat.causal.evidence.length < 2) err(`${mat.id}: evidence 少于 2 条`);
    if(mat.causal.spot && !(X.worlds.qingming.places && Object.prototype.hasOwnProperty.call(X.worlds.qingming.places, mat.causal.spot))) warn(`${mat.id}: spot ${mat.causal.spot} 不在地点表`);
  } else if(mat.source !== 'butterfly') err(`${mat.id}: 缺 causal`);
  checkConditions(mat.id + '.requires', mat.requires, mat.excludes);
  if(!Array.isArray(mat.variants) || mat.variants.length < 2) err(`${mat.id}: 变体少于 2 条`);
  let hasWorldVariant = false, hasStateVariant = false;
  (mat.variants || []).forEach((v, i) => {
    checkWhen(`${mat.id}.variant[${i}]`, v.when);
    if(v.when && (v.when.world !== undefined || v.when.worldType !== undefined || v.when.worldNot !== undefined || v.when.worldTypeNot !== undefined)) hasWorldVariant = true;
    if(v.when && (v.when.ageMin !== undefined || v.when.ageMax !== undefined || v.when.fact !== undefined || v.when.notFact !== undefined || v.when.knownActor !== undefined || v.when.season !== undefined || v.when.monthMin !== undefined)) hasStateVariant = true;
    if(!v.body && !v.choices) err(`${mat.id}.variant[${i}]: 空变体`);
    checkBanned(`${mat.id}.variant[${i}]`, v.body || '');
    if(v.choices) for(const k of Object.keys(v.choices)) if(!mat.choices[Number(k)] && !mat.choices.some(c => c.id === k)) err(`${mat.id}.variant[${i}]: choices 键 ${k} 无对应选项`);
  });
  if(!hasWorldVariant) err(`${mat.id}: 缺世界/世界类型变体`);
  if(!hasStateVariant) err(`${mat.id}: 缺年龄/时间/事实/关系变体`);
  if(!Array.isArray(mat.choices) || !mat.choices.length) err(`${mat.id}: 无选项`);
  const choiceIds = new Set();
  const activeApproaches = new Set();
  let exitCount = 0, activeCount = 0;
  (mat.choices || []).forEach((c, i) => {
    const where = `${mat.id}.choice[${i}]`;
    if(!c || !c.label || !c.outcome) err(`${where}: 缺 label/outcome`);
    if(choiceIds.has(c.id)) err(`${where}: 选项 id 重复 ${c.id}`);
    choiceIds.add(c.id);
    checkBanned(where + '.label', c.label);
    checkBanned(where + '.outcome', c.outcome);
    unique(outcomes, 'outcome', c.outcome, where);
    if(/^(得|失|选择|获得|接受)/.test(String(c.label || '').trim())) err(`${where}: 选项以抽象得失开头「${c.label}」`);
    const isExit = c.approach === 'exit' || c.exit === true;
    if(isExit){
      exitCount++;
      if(c.approach !== 'exit') err(`${where}: exit 标记与 approach 不一致`);
      if(c.months !== 0) err(`${where}: 退出项 months 必须为 0`);
      if(Array.isArray(c.costs) && c.costs.length) err(`${where}: 退出项 costs 必须为空`);
      if(c.fx && Object.keys(c.fx).length) err(`${where}: 退出项 fx 必须为空`);
      if(c.followUp && c.followUp.mode !== 'heard') err(`${where}: 退出项不得产生强制场景后续`);
    } else {
      activeCount++;
      activeApproaches.add(c.approach || 'favor');
      if(!c.approach) err(`${where}: 主动项缺 approach`);
      if(!Number.isFinite(Number(c.months)) || Number(c.months) < 0) err(`${where}: months 非法`);
      if(!Array.isArray(c.costs) || !c.costs.length) err(`${where}: 主动项缺 costs 代价`);
    }
    checkConditions(where + '.requires', c.requires, c.excludes);
    for(const ft of c.factTypes || []){
      if(typeof ft !== 'string' || !ft) err(`${where}: factTypes 非法`);
      else allFactTypes.add(ft);
    }
    if(c.flags) for(const k of Object.keys(c.flags)) if(c.flags[k]) allFlags.add(k);
    if(c.butterfly && !allBfIds.has(c.butterfly)) err(`${where}: butterfly 引用未知 ${c.butterfly}`);
    if(c.truth && !allTruthIds.has(c.truth)) err(`${where}: truth 引用未知 ${c.truth}`);
    if(c.ending && !allEndingIds.has(c.ending)) err(`${where}: ending 引用未知 ${c.ending}`);
    if(c.followUp){
      if(!c.followUp.id) err(`${where}: followUp 缺 id`);
      else {
        allFollowUps.push({ from:mat.id, choiceId:c.id, to:c.followUp.id, delay:c.followUp.delayMonths, mode:c.followUp.mode || 'scene', factTypes:c.factTypes || [], isExit });
        if(!followEdges.has(mat.id)) followEdges.set(mat.id, []);
        followEdges.get(mat.id).push({ to:c.followUp.id, choiceId:c.id, isExit });
      }
    }
    if(c.hidden){
      if(!c.req) err(`${where}: 隐藏选项缺 req`);
      if(!Array.isArray(c.requires) || !c.requires.length) err(`${where}: 隐藏选项缺真相条件`);
    }
    if(c.req){
      const req = c.req;
      if(req.flag && !allFlags.has(req.flag)) {
        // 稍后全局 flags 收集完再检查（见下方 deferred）
      }
    }
  });
  if(!exitCount && !(mat.source === 'saga' && mat.choices.some(c => c.fail))) err(`${mat.id}: 缺少退出/不介入选项`);
  if(activeCount < 2 && mat.kind === 'conflict' && mat.source === 'extras') err(`${mat.id}: 冲突素材主动解法少于 2 种`);
  if(activeApproaches.size < 2 && mat.kind === 'conflict' && mat.source === 'extras') err(`${mat.id}: 冲突素材主动 approach 少于 2 种`);
  if(mat.source === 'extras' && mat.kind === 'conflict' && !(mat.id === 'c_seal_ferry_start') && activeCount < 2) err(`${mat.id}: 冲突素材需要至少 2 个主动选项`);
}
// deferred: hidden req flags / when facts / knownActor 绑定
for(const mat of catalog){
  for(const c of mat.choices || []){
    if(c.req){
      if(c.req.flag && !allFlags.has(c.req.flag)) err(`${mat.id}.${c.id}: req.flag 未在任何选项旗标中定义 ${c.req.flag}`);
      if(c.req.notFlag && !allFlags.has(c.req.notFlag)) err(`${mat.id}.${c.id}: req.notFlag 未定义 ${c.req.notFlag}`);
      if(c.req.truth && !allTruthIds.has(c.req.truth)) err(`${mat.id}.${c.id}: req.truth 未知 ${c.req.truth}`);
    }
  }
  const checkFactRef = (where, f) => {
    if(typeof f !== 'string' || !f) return;
    if(allFactTypes.has(f) || EXTERNAL_FACTS.has(f) || f.indexOf('content:') === 0 || f.indexOf('truth:') === 0 || f.indexOf('ending:') === 0 || f.indexOf('butterfly:') === 0 || f.indexOf('legacy:') === 0 || f.indexOf('world:') === 0) return;
    if(f.indexOf('life.') === 0) return;
    err(`${where}: fact 引用无人产出 ${f}`);
  };
  const checkActorRef = (where, a) => {
    if(!a) return;
    if(!allRoleIds.has(a)) err(`${where}: knownActor 引用未绑定角色 ${a}`);
  };
  for(const c of [].concat(mat.requires || [], mat.excludes || [])){
    if(!c) continue;
    if(c.anyFact) (Array.isArray(c.anyFact) ? c.anyFact : [c.anyFact]).forEach(f => checkFactRef(mat.id + '.requires', f));
    if(c.type === 'fact') (Array.isArray(c.id) ? c.id : [c.id]).forEach(f => checkFactRef(mat.id + '.requires', f));
    if(c.type === 'notFact') (Array.isArray(c.id) ? c.id : [c.id]).forEach(f => checkFactRef(mat.id + '.requires', f));
    if(c.type === 'knownActor' || c.type === 'notKnownActor') (Array.isArray(c.id) ? c.id : [c.id]).forEach(a => checkActorRef(mat.id + '.requires', a));
  }
  (mat.variants || []).forEach((v, i) => {
    const w = v.when || {};
    const wf = w.fact !== undefined ? (Array.isArray(w.fact) ? w.fact : [w.fact]) : [];
    const nf = w.notFact !== undefined ? (Array.isArray(w.notFact) ? w.notFact : [w.notFact]) : [];
    wf.concat(nf).forEach(f => checkFactRef(`${mat.id}.variant[${i}]`, f));
    if(w.anyFact) (Array.isArray(w.anyFact) ? w.anyFact : [w.anyFact]).forEach(f => checkFactRef(`${mat.id}.variant[${i}]`, f));
    if(w.knownActor) (Array.isArray(w.knownActor) ? w.knownActor : [w.knownActor]).forEach(a => checkActorRef(`${mat.id}.variant[${i}]`, a));
  });
  for(const c of mat.choices || []){
    const w = `${mat.id}.${c.id}`;
    for(const cond of [].concat(c.requires || [], c.excludes || [])){
      if(!cond) continue;
      if(cond.anyFact) (Array.isArray(cond.anyFact) ? cond.anyFact : [cond.anyFact]).forEach(f => checkFactRef(w, f));
      if(cond.type === 'fact' || cond.type === 'notFact') (Array.isArray(cond.id) ? cond.id : [cond.id]).forEach(f => checkFactRef(w, f));
      if(cond.type === 'knownActor' || cond.type === 'notKnownActor') (Array.isArray(cond.id) ? cond.id : [cond.id]).forEach(a => checkActorRef(w, a));
    }
  }
}
// followUp 引用与环/汇流
for(const e of allFollowUps){
  if(!byId.has(e.to)) err(`${e.from}.${e.choiceId}: followUp 目标不存在 ${e.to}`);
  if(e.to === e.from) err(`${e.from}.${e.choiceId}: followUp 自循环`);
  if(e.isExit && e.mode !== 'heard') err(`${e.from}.${e.choiceId}: exit 强制场景后续`);
}
// 检测 followUp 环（DFS）
{
  const state = new Map();
  const visit = (id, stack) => {
    if(state.get(id) === 1){ err(`followUp 出现环: ${stack.concat(id).join(' -> ')}`); return; }
    if(state.get(id) === 2) return;
    state.set(id, 1);
    for(const edge of followEdges.get(id) || []) visit(edge.to, stack.concat(id));
    state.set(id, 2);
  };
  for(const id of followEdges.keys()) visit(id, []);
}
// 强制汇流：同一素材不同主动选项不得全部指向同一个 followUp（除非带 factTypes 且有后续事实变体区分）
for(const mat of catalog){
  const active = (mat.choices || []).filter(c => !c.exit && c.approach !== 'exit');
  const ups = active.map(c => c.followUp && c.followUp.id).filter(Boolean);
  if(active.length >= 2 && ups.length === active.length && new Set(ups).size === 1){
    const target = byId.get(ups[0]);
    const hasFactVariant = target && (target.variants || []).some(v => v.when && (v.when.fact || v.when.anyFact || v.when.notFact));
    if(!hasFactVariant) err(`${mat.id}: 所有主动选项强制汇流到同一后续 ${ups[0]}`);
  }
}
// 验收样本链：旧帝印六分支互不汇流到继承；家计 36 月回响；跨三界事实链
{
  const seal = byId.get('c_seal_ferry_start');
  const followUps = seal ? seal.choices.map(c => c.followUp && c.followUp.id) : [];
  if(new Set(followUps).size !== 6) err(`旧帝印样本六分支后续不唯一: ${JSON.stringify(followUps)}`);
  if(followUps.filter(x => x === 'c_seal_ferry_inherit').length !== 1) err('旧帝印只有继承分支应进入 c_seal_ferry_inherit');
  const family = byId.get('c_family_boat_start');
  const echoChoice = family && family.choices.find(c => c.followUp && c.followUp.id === 'c_family_boat_echo');
  if(!echoChoice || echoChoice.followUp.delayMonths < 24) err('家计样本缺少多年回响（delayMonths >= 24）');
  for(const wid of Object.keys(X.worlds)){
    if(!byId.has('c_world_' + wid + '_life')) err(`缺少世界本地冲突素材 c_world_${wid}_life`);
    if(!byId.has('c_world_' + wid + '_follow')) err(`缺少世界本地后续素材 c_world_${wid}_follow`);
    const w = X.worlds[wid];
    for(const k of ['name','type','law','life','conflict','custom','refusal','approachBonus','places']){
      if(!w[k]) err(`worlds.${wid}: 缺字段 ${k}`);
    }
    for(const spot of Object.keys(X.worlds.qingming.places)) if(!w.places || !w.places[spot]) err(`worlds.${wid}: places 缺 ${spot}`);
  }
  const crossFinish = byId.get('c_cross_three_finish');
  const crossFacts = (crossFinish && crossFinish.requires || []).filter(c => c.type === 'fact').map(c => c.id);
  for(const f of ['cross.qingming','cross.xingxu','cross.jiashi']) if(crossFacts.indexOf(f) < 0) err(`跨三界最终素材缺事实条件 ${f}`);
}

/* ---------- 4. 展示层映射与源文件检查 ---------- */
{
  const ovSrc = read('src/v10_open_04_content_overrides.js');
  for(const re of [/MutationObserver/, /归真减负/, /<\/script/i]) if(re.test(ovSrc)) err(`overrides 含禁止标记 ${re}`);
  const w = { window:{} };
  w.window.window = w.window;
  vm.createContext(w);
  vm.runInContext(ovSrc, w, { filename:'overrides' });
  const O = w.window.CYOpen && w.window.CYOpen.overrides;
  if(!O) err('overrides 未导出 CYOpen.overrides');
  else {
    for(const id of ['v55_birth','v55_zhuazhou','v55_qimeng','v55_first_out','v55_home_lamp','v55_neighbor_kid','v55_herb_garden','v55_lantern_walk','v55_sick_night','v55_elder_tale']){
      const e = O.early && O.early[id];
      if(!e) { err(`overrides.early 缺 ${id}`); continue; }
      const sample = typeof e.text === 'function' ? e.text({}) : e.text;
      checkBanned(`overrides.early.${id}.text`, sample);
      (e.choices || []).forEach((c, i) => {
        checkBanned(`overrides.early.${id}.ch${i}`, c.label + c.sub + (typeof c.outcome === 'string' ? c.outcome : ''));
        if(/^(得|失|选择|获得|接受)/.test(c.label)) err(`overrides.early.${id}.ch${i}: 选项以得失开头`);
      });
    }
    if(typeof O.cleanText !== 'function' || !O.cleanText('叮！全场震惊，此子恐怖如斯').includes('深不可测')) err('overrides.cleanText 未清理旧文案');
  }
  for(const f of ['src/v10_open_04_runtime.js','src/v10_open_04_content_world.js','src/styles/open-04.css']){
    const src = read(f);
    for(const re of [/MutationObserver/, /归真减负/, /<\/script/i]) if(re.test(src)) err(`${f}: 含禁止标记 ${re}`);
  }
  const runtime = read('src/v10_open_04_runtime.js');
  for(const api of ['view','offers','list','render','act','consume','tick','schedule']) if(!new RegExp('\\b' + api + '\\b').test(runtime)) err(`runtime 缺接口 ${api}`);
  if(!/window\.CYOpen/.test(runtime)) err('runtime 未挂到 window.CYOpen');
  if(!/registerStage\('story'/.test(runtime)) err('runtime 未沿 V55Clock 注册 story 阶段');
}

/* ---------- 5. 输出 ---------- */
const summary = {
  ok:errors.length === 0,
  counts:{ sagas:(D.sagas || []).length, stages:stageCount, events:(D.events || []).length, lives:(D.lives || []).length, endings:(D.endings || []).length, truths:(D.truths || []).length, butterflies:(D.butterflies || []).length, extras:(X.materials || []).length, worlds:Object.keys(X.worlds || {}).length, catalog:catalog.length },
  checks:list,
  errors, warnings
};
if(JSON_OUT) console.log(JSON.stringify(summary, null, 2));
else {
  console.log('[open-04-check] 目录 ' + catalog.length + ' 条（32 线 / 224 幕 / 84 事件 / 44 素材 / 19 蝴蝶）');
  if(errors.length){
    console.log(`[open-04-check] FAIL ${errors.length} 项`);
    errors.slice(0, 80).forEach(e => console.log('  - ' + e));
    if(errors.length > 80) console.log(`  ... 其余 ${errors.length - 80} 项`);
  } else {
    console.log('[open-04-check] PASS 0 错误');
  }
  if(warnings.length) warnings.slice(0, 10).forEach(w => console.log('  warn: ' + w));
}
process.exitCode = errors.length ? 1 : 0;
