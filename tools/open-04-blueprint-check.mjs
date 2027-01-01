#!/usr/bin/env node
/* 04 内容蓝图校验：node tools/open-04-blueprint-check.mjs <blueprint.mjs> */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/open-04-blueprint-check.mjs tools/open04-content/<file>.mjs');
  process.exit(2);
}
const full = path.resolve(process.cwd(), file);
if (!fs.existsSync(full)) {
  console.error('missing file:', full);
  process.exit(2);
}

function loadOld(){
  const ctx = { window:{} };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  for(const f of ['v10_lives_data.js','v10_sagas_a.js','v10_sagas_b.js','v10_sagas_c.js','v10_events_data.js']){
    const p = path.join(root, 'src', f);
    if(fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename:f });
  }
  return ctx.window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };
}
const old = loadOld();
const mod = await import(pathToFileURL(full).href);
const data = mod.default;

const BANNED = [/叮/, /震惊全场/, /直接拿捏/, /全场震惊/, /倒吸一口凉气/, /恐怖如斯/, /此子/, /众人皆惊/, /不敢相信自己的眼睛/, /MutationObserver/, /归真减负/, /<\/script/i];
const ABSTRACT_START = /^(得|失|选择|获得|接受|直接|可以|能够|是否|要么|或者)/;
const APPROACHES = new Set(['favor','evidence','craft','trade','migrate','strength','exit']);
const errors = [];
const warnings = [];
const add = (msg) => errors.push(msg);
const text = (v) => String(v == null ? '' : v).trim();
const chars = (v) => [...text(v)].length;

function checkText(where, value, min, required){
  const t = text(value);
  if(required && !t){ add(`${where}: 缺失`); return; }
  if(!t) return;
  if(chars(t) < min) add(`${where}: 文本过短 (${chars(t)} < ${min})`);
  for(const re of BANNED){ if(re.test(t)) add(`${where}: 禁用词 ${re}`); }
}
function checkCommon(where, m){
  for(const k of ['who','whyNow','whyYou','nextStep','time','spot','refuse']) checkText(`${where}.${k}`, m[k], 2, true);
  if(!Array.isArray(m.evidence) || m.evidence.length < 2) add(`${where}.evidence: 至少 2 条`);
  else m.evidence.forEach((e, i) => checkText(`${where}.evidence[${i}]`, e, 2, true));
  if(!Array.isArray(m.roles) || m.roles.length < 1) add(`${where}.roles: 至少 1 个角色`);
  else {
    const ids = new Set();
    m.roles.forEach((r, i) => {
      if(!r || !r.id || !r.name || !r.role) add(`${where}.roles[${i}]: 需要 id/name/role`);
      else {
        if(ids.has(r.id)) add(`${where}.roles[${i}]: 重复 id ${r.id}`);
        ids.add(r.id);
        checkText(`${where}.roles[${i}].name`, r.name, 1, true);
        checkText(`${where}.roles[${i}].role`, r.role, 1, true);
      }
    });
  }
  if(!Array.isArray(m.variants) || m.variants.length < 2) add(`${where}.variants: 至少 2 条`);
  else {
    const vids = new Set();
    m.variants.forEach((v, i) => {
      if(!v || !v.id || !v.when || typeof v.when !== 'object' || Array.isArray(v.when)) add(`${where}.variants[${i}]: 需要 id 与 when 对象`);
      else {
        if(vids.has(v.id)) add(`${where}.variants[${i}]: 重复 id ${v.id}`);
        vids.add(v.id);
        if(!Object.keys(v.when).length) add(`${where}.variants[${i}].when: 不能为空`);
        checkText(`${where}.variants[${i}].body`, v.body, 8, true);
      }
    });
  }
  if(m.requires !== undefined && !Array.isArray(m.requires)) add(`${where}.requires: 必须是数组`);
  if(m.excludes !== undefined && !Array.isArray(m.excludes)) add(`${where}.excludes: 必须是数组`);
  if(m.requires && m.requires.some(c => typeof c === 'function')) add(`${where}.requires: 禁止函数条件`);
  if(m.excludes && m.excludes.some(c => typeof c === 'function')) add(`${where}.excludes: 禁止函数条件`);
  for(const re of BANNED){
    if(re.test(JSON.stringify(m))) { add(`${where}: JSON 含禁用词 ${re}`); break; }
  }
  const flat = text(m.text) + ' ' + text(m.outcome);
  if(/故人又|旧识又|又找上门|再次找上门/.test(flat)){
    const req = JSON.stringify(m.requires || []) + JSON.stringify(m.variants || []);
    if(!/knownActor|fact/.test(req)) add(`${where}: 未满足认识/前置事实却写「故人又/又找上门」`);
  }
}
function checkChoice(where, c, opts){
  opts = opts || {};
  if(!c || typeof c !== 'object'){ add(`${where}: 选项缺失`); return; }
  checkText(`${where}.label`, c.label, 4, true);
  if(ABSTRACT_START.test(text(c.label))) add(`${where}.label: 选项要先写动作，不能以抽象得失开头`);
  checkText(`${where}.hint`, c.hint, 2, true);
  checkText(`${where}.outcome`, c.outcome, 10, true);
  if(!APPROACHES.has(c.approach)) add(`${where}.approach: 非法值 ${c.approach}`);
  if(!c.fx || typeof c.fx !== 'object' || Array.isArray(c.fx)) add(`${where}.fx: 必须是对象`);
  else {
    for(const [k, v] of Object.entries(c.fx)){
      if(!['stones','hp','heart','insight','lifespan','good','atk'].includes(k)) add(`${where}.fx.${k}: 不支持的键`);
      if(typeof v !== 'number' || !Number.isFinite(v)) add(`${where}.fx.${k}: 必须是有限数字`);
    }
  }
  if(!Array.isArray(c.costs)) add(`${where}.costs: 必须是数组`);
  if(c.approach === 'exit'){
    if(Array.isArray(c.costs) && c.costs.length) add(`${where}: 退出项 costs 必须为空`);
    if(c.months !== 0) add(`${where}: 退出项 months 必须为 0`);
  }
  if(c.requires && !Array.isArray(c.requires)) add(`${where}.requires: 必须是数组`);
  if(c.requires && c.requires.some(x => typeof x === 'function')) add(`${where}.requires: 禁止函数`);
}
function checkChoices(where, choices, rule){
  if(!Array.isArray(choices)){ add(`${where}.choices: 必须是数组`); return; }
  const visible = choices.filter(c => !c.hidden);
  const hidden = choices.filter(c => c.hidden);
  if(hidden.length > 1) add(`${where}: 隐藏选项最多 1 个`);
  const exits = visible.filter(c => c.approach === 'exit');
  if(exits.length < 1) add(`${where}: 缺少退出/不介入选项`);
  const proactive = visible.filter(c => c.approach !== 'exit' && !c.fail);
  const kinds = new Set(proactive.map(c => c.approach));
  if(kinds.size < 2) add(`${where}: 至少两种不同 approach 的主动解法（当前 ${[...kinds].join(',') || '无'}）`);
  if(rule === 'saga-s2'){
    if(choices.length !== 4) add(`${where}: s2 必须是 3 可见 + 1 隐藏（当前 ${choices.length}）`);
    if(!choices[3] || !choices[3].hidden) add(`${where}: s2 第 4 项必须是 hidden:true`);
  }
  if(rule === 'saga-fail'){
    const fails = visible.filter(c => c.fail);
    if(fails.length !== 1) add(`${where}: 失败阶段必须有且只有 1 个 fail:true 选项`);
    if(visible.length !== 4) add(`${where}: 失败阶段需要 4 个可见选项（2 主动 + 1 退出 + 1 冒险/误判）`);
  }
  if(rule === 'saga-normal' && visible.length !== 3) add(`${where}: 常规幕需要 3 个可见选项（2 主动 + 1 退出），当前 ${visible.length}`);
  choices.forEach((c, i) => checkChoice(`${where}.choices[${i}]${c && c.hidden ? '(hidden)' : ''}`, c, rule));
  if(rule === 'saga-normal' || rule === 'saga-s2' || rule === 'saga-fail'){
    for(const i of [0,1]){
      const c = choices[i];
      if(!c) continue;
      if(c.approach === 'exit') add(`${where}.choices[${i}]: 旧结构路线项不能是退出项`);
      if(c.fail) add(`${where}.choices[${i}]: 旧结构路线项不能是失败项`);
    }
  }
}
function uniqueCheck(where, rows, key){
  const seen = new Map();
  rows.forEach((r, i) => {
    const v = text(r && r[key]);
    if(!v) return;
    if(seen.has(v)) add(`${where}: 重复 ${key}「${v.slice(0, 18)}」`);
    else seen.set(v, i);
  });
}

if(Array.isArray(data) && data.length && data[0] && Array.isArray(data[0].stages)){
  // sagas
  const oldById = new Map((old.sagas || []).map(s => [s.id, s]));
  const expected = [...oldById.keys()].filter(id => data.some(s => s.id === id));
  if(data.length !== expected.length) add(`sagas: 数量 ${data.length}，旧数据对应 ${expected.length}`);
  const allStages = [];
  const allTitles = [];
  const allTexts = [];
  const allSays = [];
  data.forEach((s, si) => {
    const w = `saga[${si}:${s.id || '?'}]`;
    const o = oldById.get(s.id);
    if(!o){ add(`${w}: 未知 saga id`); return; }
    if(s.name !== o.name) add(`${w}.name: 必须保留旧名「${o.name}」`);
    if(s.lifeId !== (o.lifeId || undefined) && (s.lifeId || '') !== (o.lifeId || '')) add(`${w}.lifeId: 必须保留旧 lifeId`);
    if(s.style !== o.style) add(`${w}.style: 必须保留旧 style`);
    if(!s.prefix || typeof s.prefix !== 'string') add(`${w}.prefix: 缺失`);
    if(!Array.isArray(s.cast) || s.cast.length < 2) add(`${w}.cast: 至少 2 人`);
    else {
      const oldNames = (o.cast || []).map(c => c.name).join('|');
      const newNames = s.cast.map(c => c && c.name).join('|');
      if(oldNames !== newNames) add(`${w}.cast: 保留旧角色名 ${oldNames}，当前 ${newNames}`);
    }
    checkText(`${w}.summary`, s.summary, 30, true);
    if(!Array.isArray(s.stages) || s.stages.length !== 7) add(`${w}.stages: 必须正好 7 幕`);
    const oldNormals = (o.endings || []).filter(e => !e.hidden && !(e.when && e.when.truthsAll));
    if(!Array.isArray(s.endings) || s.endings.length !== oldNormals.length) add(`${w}.endings: 必须保留 ${oldNormals.length} 个普通结局`);
    else s.endings.forEach((e, i) => {
      if(e.endingId !== oldNormals[i].endingId) add(`${w}.endings[${i}]: endingId 应为 ${oldNormals[i].endingId}`);
      checkText(`${w}.endings[${i}].title`, e.title, 2, true);
      checkText(`${w}.endings[${i}].text`, e.text, 30, true);
    });
    if(!s.failEnding || s.failEnding.endingId !== o.failEnding.endingId) add(`${w}.failEnding: endingId 应为 ${o.failEnding.endingId}`);
    else { checkText(`${w}.failEnding.title`, s.failEnding.title, 2, true); checkText(`${w}.failEnding.text`, s.failEnding.text, 20, true); }
    const failStage = (s.id === 'saga_zong_men' || s.id === 'saga_bu_yi') ? 4 : 3;
    (s.stages || []).forEach((st, i) => {
      const sw = `${w}.stages[${i}]`;
      checkText(`${sw}.title`, st.title, 2, true);
      checkText(`${sw}.text`, st.text, 30, true);
      checkText(`${sw}.speaker`, st.speaker, 1, true);
      checkText(`${sw}.say`, st.say, 4, true);
      if(!st.kind) add(`${sw}.kind: 缺失`);
      checkCommon(sw, st);
      const rule = i === 1 ? 'saga-s2' : i === failStage ? 'saga-fail' : 'saga-normal';
      checkChoices(sw, st.choices, rule);
      if(st.choices && i === 1 && st.choices[3] && st.choices[3].approach === 'exit') add(`${sw}.choices[3]: 隐藏项不能是退出项`);
      allStages.push(st);
      allTitles.push(st.title);
      allTexts.push(st.text);
      if(st.say) allSays.push(st.say);
    });
  });
  uniqueCheck('sagas.stage.title', allTitles.map(t => ({ t })), 't');
  uniqueCheck('sagas.stage.text', allTexts.map(t => ({ t })), 't');
  uniqueCheck('sagas.stage.say', allSays.map(t => ({ t })), 't');
  console.log(`蓝图类型: sagas | ${data.length} 条线 / ${allStages.length} 幕 | 错误 ${errors.length}`);
} else if(Array.isArray(data) && data.length && data[0] && data[0].choices && !data[0].stages){
  // events
  const oldById = new Map((old.events || []).map(e => [e.id, e]));
  if(data.length !== 84) add(`events: 必须正好 84 条（当前 ${data.length}）`);
  const ids = new Set();
  data.forEach((e, i) => {
    const w = `event[${i}:${e.id || '?'}]`;
    if(ids.has(e.id)) add(`${w}: 重复 id`); ids.add(e.id);
    const o = oldById.get(e.id);
    if(!o){ add(`${w}: 未知旧事件 id`); return; }
    if((e.lifeId || '') !== (o.lifeId || '')) add(`${w}.lifeId: 必须保留旧绑定 ${o.lifeId || '(无)'}`);
    if(e.style !== o.style) add(`${w}.style: 必须保留旧文风 ${o.style}`);
    if(e.tier !== o.tier) add(`${w}.tier: 必须保留旧 tier ${o.tier}`);
    if(e.cat !== o.cat) add(`${w}.cat: 必须保留旧 cat ${o.cat}`);
    if(!Array.isArray(e.age) || e.age.length !== 2 || !(e.age[0] >= 0) || !(e.age[1] >= e.age[0])) add(`${w}.age: 必须是 [min,max] 月龄`);
    checkText(`${w}.title`, e.title, 2, true);
    checkText(`${w}.text`, e.text, 30, true);
    if(e.speaker || e.say){ checkText(`${w}.speaker`, e.speaker, 1, true); checkText(`${w}.say`, e.say, 4, true); }
    checkCommon(w, e);
    checkChoices(w, e.choices, 'event');
    const hidden = (e.choices || []).filter(c => c.hidden);
    if(hidden.length !== 1) add(`${w}: 必须有 1 个 hidden 真相选项`);
    const oldBf = (o.choices || []).map(c => c.butterfly).filter(Boolean);
    for(const bf of oldBf){
      if(!(e.choices || []).some(c => c.butterfly === bf)) add(`${w}: 旧蝴蝶引用 ${bf} 丢失`);
    }
    // age cue sanity
    const blob = text(e.text) + ' ' + text(e.say);
    const ageChecks = [
      [/十二个月|周岁|一岁/, 24], [/六岁/, 72], [/七岁|八岁|九岁|十岁/, 84], [/十六岁|少年/, 144]
    ];
    for(const [re, minAge] of ageChecks){
      if(re.test(blob) && e.age && e.age[0] < minAge && !/不记得|后来|多年后|那年/.test(blob)){
        warnings.push(`${w}: 文本出现年龄词 ${re}，ageMin=${e.age[0]}`);
      }
    }
  });
  uniqueCheck('events.title', data.map(e => ({ t:e.title })), 't');
  uniqueCheck('events.text', data.map(e => ({ t:e.text })), 't');
  console.log(`蓝图类型: events | ${data.length} 条 | 错误 ${errors.length}`);
} else if(data && Array.isArray(data.lives)){
  if(data.lives.length !== 24) add(`lives: 必须 24 条（当前 ${data.lives.length}）`);
  if(!Array.isArray(data.endings) || data.endings.length !== 32) add(`endings: 必须 32 条`);
  if(!Array.isArray(data.truths) || data.truths.length !== 7) add(`truths: 必须 7 条`);
  if(!Array.isArray(data.butterflies) || data.butterflies.length !== 19) add(`butterflies: 必须 19 条`);
  const oldLives = new Map((old.lives || []).map(l => [l.id, l]));
  data.lives.forEach((l, i) => {
    const w = `life[${i}:${l.id || '?'}]`;
    const o = oldLives.get(l.id);
    if(!o){ add(`${w}: 未知 life id`); return; }
    if(l.name !== o.name) add(`${w}.name: 保留旧名 ${o.name}`);
    if(l.sagaId !== o.sagaId) add(`${w}.sagaId: 保留旧值 ${o.sagaId}`);
    for(const k of ['epithet','opening','truthHint']) checkText(`${w}.${k}`, l[k], k === 'epithet' ? 4 : 12, true);
    if(!l.ability || l.ability.id !== o.ability.id || l.ability.name !== o.ability.name) add(`${w}.ability: 保留旧 id/name`);
    else {
      checkText(`${w}.ability.desc`, l.ability.desc, 8, true);
      if(JSON.stringify(l.ability.mods) !== JSON.stringify(o.ability.mods)) add(`${w}.ability.mods: 必须保留旧数值`);
    }
    if(!Array.isArray(l.growth) || l.growth.length !== o.growth.length) add(`${w}.growth: 条数必须保留 ${o.growth.length}`);
    else l.growth.forEach((g, gi) => {
      if(g.ageYears !== o.growth[gi].ageYears || g.name !== o.growth[gi].name) add(`${w}.growth[${gi}]: 保留旧 ageYears/name`);
      checkText(`${w}.growth[${gi}].desc`, g.desc, 6, true);
      if(JSON.stringify(g.fx) !== JSON.stringify(o.growth[gi].fx)) add(`${w}.growth[${gi}].fx: 保留旧数值`);
    });
    if(!l.nemesis || l.nemesis.name !== o.nemesis.name || l.nemesis.title !== o.nemesis.title) add(`${w}.nemesis: 保留旧 name/title`);
    else {
      checkText(`${w}.nemesis.desc`, l.nemesis.desc, 8, true);
      if(!Array.isArray(l.nemesis.lines) || l.nemesis.lines.length < 2) add(`${w}.nemesis.lines: 至少 2 句`);
      else l.nemesis.lines.forEach((x, xi) => checkText(`${w}.nemesis.lines[${xi}]`, x, 4, true));
    }
    if(JSON.stringify(l.endings) !== JSON.stringify(o.endings)) add(`${w}.endings: 必须保留旧结局 ID 与顺序`);
    if(JSON.stringify(l.tags) === JSON.stringify(o.tags)) warnings.push(`${w}.tags: 未改标签`);
  });
  const oldEnd = new Map((old.endings || []).map(e => [e.id, e]));
  data.endings.forEach((e, i) => {
    const w = `ending[${i}:${e.id || '?'}]`;
    const o = oldEnd.get(e.id);
    if(!o){ add(`${w}: 未知结局 id`); return; }
    for(const k of ['name','grade','style','truth']) if(e[k] !== o[k]) add(`${w}.${k}: 保留旧值 ${o[k]}`);
    if(!!e.hidden !== !!o.hidden) add(`${w}.hidden: 保留旧值`);
    checkText(`${w}.cond`, e.cond, 4, true);
    checkText(`${w}.text`, e.text, 30, true);
    if(e.id === 'end_fan_ren_zhong_lao' && /娶妻|妻子|铺子|孙儿|儿子|女儿/.test(text(e.text))) add(`${w}: 凡人终老不得编造配偶/子女/铺子`);
  });
  const oldTruth = new Map((old.truths || []).map(t => [t.id, t]));
  data.truths.forEach((t, i) => {
    const w = `truth[${i}:${t.id || '?'}]`;
    const o = oldTruth.get(t.id);
    if(!o){ add(`${w}: 未知真相 id`); return; }
    if(t.order !== o.order || t.name !== o.name) add(`${w}: 保留旧 order/name`);
    checkText(`${w}.hint`, t.hint, 8, true);
    checkText(`${w}.text`, t.text, 30, true);
  });
  const oldBf = new Map((old.butterflies || []).map(b => [b.id, b]));
  data.butterflies.forEach((b, i) => {
    const w = `bf[${i}:${b.id || '?'}]`;
    const o = oldBf.get(b.id);
    if(!o){ add(`${w}: 未知蝴蝶 id`); return; }
    for(const k of ['title','kind','delayMonths','crossLife']) if(JSON.stringify(b[k]) !== JSON.stringify(o[k])) add(`${w}.${k}: 保留旧值 ${o[k]}`);
    checkText(`${w}.text`, b.text, 30, true);
    if(!Array.isArray(b.choices) || b.choices.length < 3) add(`${w}.choices: 至少 3 项`);
    else b.choices.forEach((c, ci) => {
      checkText(`${w}.choices[${ci}].label`, c.label, 4, true);
      checkText(`${w}.choices[${ci}].hint`, c.hint, 2, true);
      checkText(`${w}.choices[${ci}].outcome`, c.outcome, 12, true);
      if(!c.fx || typeof c.fx !== 'object') add(`${w}.choices[${ci}].fx: 必须是对象`);
    });
  });
  checkText('ultimateTruth', data.ultimateTruth, 40, true);
  if(!data.plotButterflies || Object.keys(data.plotButterflies).length !== 8) add('plotButterflies: 保留 8 条 v7 映射');
  for(const re of BANNED){ if(re.test(JSON.stringify(data))) add(`lives 蓝图 JSON 含禁用词 ${re}`); }
  console.log(`蓝图类型: lives | 24 人生 / 32 结局 / 7 真相 / 19 蝴蝶 | 错误 ${errors.length}`);
} else {
  add('无法识别蓝图类型（需要 sagas 数组 / events 数组 / {lives,...} 对象）');
  console.log('蓝图类型: 未知');
}

if(warnings.length){
  console.log('\n提示:');
  warnings.slice(0, 20).forEach(w => console.log('  WARN', w));
  if(warnings.length > 20) console.log(`  ... 另有 ${warnings.length - 20} 条`);
}
if(errors.length){
  console.error('\n错误:');
  errors.slice(0, 80).forEach(e => console.error('  FAIL', e));
  if(errors.length > 80) console.error(`  ... 另有 ${errors.length - 80} 条`);
  process.exit(1);
}
console.log('校验通过。');
