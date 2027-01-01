#!/usr/bin/env node
/* 04 内容库生成器：把 tools/open04-content/*.mjs 蓝图生成 5 个兼容旧运行时的 src/v10_*.js 数据文件。
   用法：node tools/open-04-author.mjs [--check]
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = path.join(root, 'tools', 'open04-content');
const CHECK_ONLY = process.argv.includes('--check');
const BANNED = [/叮/, /震惊全场/, /直接拿捏/, /全场震惊/, /倒吸一口凉气/, /恐怖如斯/, /此子/, /众人皆惊/, /不敢相信自己的眼睛/, /MutationObserver/, /归真减负/, /<\/script/i];
const TRUTH_SAGAS = new Set(['saga_tian_ji', 'saga_lun_hui', 'saga_tian_dao']);
const FAIL_STAGE_5 = new Set(['saga_zong_men', 'saga_bu_yi']);

const BASELINE = 'b46980eddf0d47f183e3c4bd6200b5acc3097326';
function loadOld(){
  const ctx = { window:{} };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  for(const f of ['v10_lives_data.js','v10_sagas_a.js','v10_sagas_b.js','v10_sagas_c.js','v10_events_data.js']){
    let code;
    try{
      code = execFileSync('git', ['show', BASELINE + ':src/' + f], { cwd:root, encoding:'utf8', maxBuffer:64 * 1024 * 1024 });
    }catch(e){
      const p = path.join(root, 'src', f);
      code = fs.readFileSync(p, 'utf8');
    }
    vm.runInContext(code, ctx, { filename:f });
  }
  return ctx.window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };
}
async function loadBlueprint(name){
  const p = path.join(contentDir, name);
  if(!fs.existsSync(p)) throw new Error('缺少蓝图文件: ' + p);
  const mod = await import(pathToFileURL(p).href + '?t=' + Date.now());
  return mod.default;
}
const clone = v => JSON.parse(JSON.stringify(v));
const text = v => String(v == null ? '' : v).trim();

function fail(msg){ throw new Error('[open-04-author] ' + msg); }
function checkText(where, v, min){
  const t = text(v);
  if([...t].length < min) fail(`${where}: 文本过短 (${[...t].length}<${min})`);
  for(const re of BANNED) if(re.test(t)) fail(`${where}: 禁用词 ${re}`);
}
function approachOf(c){
  if(c.approach) return c.approach;
  const s = text(c.label) + ' ' + text(c.hint) + ' ' + text(c.outcome);
  if(/离开|转身|不介入|不碰|不掺和|绕开|退出|作罢/.test(s)) return 'exit';
  if(/查|证|账|验|拓|审|看|问|追/.test(s)) return 'evidence';
  if(/炼|修|造|补|医|药|工|铸|画|写/.test(s)) return 'craft';
  if(/买|卖|换|雇|商|价|租|抵|契/.test(s)) return 'trade';
  if(/迁|搬|渡|走|去|寻/.test(s)) return 'migrate';
  if(/打|战|硬|闯|杀|剑|刀|拳|力|拼/.test(s)) return 'strength';
  return 'favor';
}
function mapChoice(c, extra){
  if(!c || typeof c !== 'object') fail('choice 缺失');
  const approach = approachOf(c);
  const isExit = approach === 'exit';
  const out = {
    id: c.id || extra.id,
    label: text(c.label),
    hint: text(c.hint),
    outcome: text(c.outcome),
    fx: c.fx && typeof c.fx === 'object' ? clone(c.fx) : {},
    approach,
    costs: Array.isArray(c.costs) ? c.costs.map(text).filter(Boolean) : [],
    months: isExit ? 0 : (Number.isFinite(Number(c.months)) ? Math.max(0, Math.round(Number(c.months))) : 1),
    requires: Array.isArray(c.requires) ? clone(c.requires) : [],
    excludes: Array.isArray(c.excludes) ? clone(c.excludes) : []
  };
  if(isExit) out.exit = true;
  if(c.fail) out.fail = true;
  if(c.hidden) out.hidden = true;
  if(c.req) out.req = clone(c.req);
  if(c.flags) out.flags = clone(c.flags);
  if(c.worldFlags) out.worldFlags = clone(c.worldFlags);
  if(c.truth) out.truth = c.truth;
  if(c.butterfly) out.butterfly = c.butterfly;
  if(c.ending) out.ending = c.ending;
  if(c.factTypes) out.factTypes = c.factTypes.slice();
  if(c.followUp) out.followUp = clone(c.followUp);
  if(c.next !== undefined) out.next = c.next;
  if(c.say) out.say = text(c.say);
  return out;
}

function buildSaga(bp, oldSaga){
  const p = bp.prefix;
  if(!p || !/^[a-z]{2,4}$/.test(p)) fail(`saga ${bp.id}: prefix 非法 ${p}`);
  const stages = (bp.stages || []).map((st, i) => {
    const sid = 's' + (i + 1);
    const stage = {
      id: sid,
      globalId: `${bp.id}:${sid}`,
      legacyIds: [`v10:saga:${bp.id}:${sid}`, `${bp.id}:${sid}`],
      title: text(st.title),
      text: text(st.text),
      say: text(st.say),
      speaker: text(st.speaker),
      kind: st.kind || ['origin','clue','conflict','commission','consequence','rumor'][i % 6],
      tags: Array.isArray(st.tags) ? st.tags.slice() : [],
      causal: {
        who: text(st.who), whyNow: text(st.whyNow), whyYou: text(st.whyYou), nextStep: text(st.nextStep),
        time: text(st.time), spot: text(st.spot), evidence: (st.evidence || []).map(text), refuse: text(st.refuse)
      },
      roles: clone(st.roles || []),
      requires: Array.isArray(st.requires) ? clone(st.requires) : [],
      excludes: Array.isArray(st.excludes) ? clone(st.excludes) : [],
      variants: clone(st.variants || []),
      cooldown: Number.isFinite(Number(st.cooldown)) ? Number(st.cooldown) : 6,
      choices: []
    };
    const oldStage = (oldSaga.stages || []).find(x => x.id === sid) || (oldSaga.stages || [])[i] || {};
    const oldChoices = oldStage.choices || [];
    const rawChoices = st.choices || [];
    const failStage = FAIL_STAGE_5.has(bp.id) ? 4 : 3;
    const isHiddenRaw = (raw, ci) => !!raw.hidden || (i === 1 && ci === 3);
    const isFailRaw = (raw, ci) => !!raw.fail || (i === failStage && ci === 3);
    const rawHidden = rawChoices.find((raw, ci) => isHiddenRaw(raw, ci)) || rawChoices[rawChoices.length - 1] || {};
    const rawFail = rawChoices.find((raw, ci) => isFailRaw(raw, ci)) || rawChoices[rawChoices.length - 1] || {};
    let pool = rawChoices.filter((raw, ci) => !isHiddenRaw(raw, ci) && !isFailRaw(raw, ci));
    // 旧结构里失败幕有 3 选项（2 主动 + 1 失败，无退出）时，丢弃蓝图的退出项以保持旧选项数
    if(oldChoices.length < rawChoices.length) pool = pool.filter(raw => raw.approach !== 'exit');
    // 旧结构按槽位生成：hidden 槽用隐藏内容，fail 槽用失败内容，其余槽按顺序用可见内容
    oldChoices.forEach((oldC, ci) => {
      let raw;
      if(oldC.hidden) raw = rawHidden;
      else if(oldC.fail) raw = rawFail;
      else raw = pool.shift() || rawChoices[Math.min(ci, rawChoices.length - 1)] || rawHidden;
      const isHidden = !!oldC.hidden;
      const isFail = !!oldC.fail;
      const c = mapChoice(Object.assign({}, raw, { hidden:isHidden, fail:isFail }), { id: 'ch' + ci });
      c.id = 'ch' + ci;
      // 旧结构字段（旗标/跳转/隐藏条件/失败标记）以旧数据为准，追加的新字段不覆盖旧字段
      c.flags = Object.assign({}, c.flags || {}, oldC.flags || {});
      if(!c.flags || !Object.keys(c.flags).length) delete c.flags;
      if(oldC.next !== undefined) c.next = oldC.next;
      else delete c.next;
      if(isHidden){
        c.hidden = true;
        c.req = oldC.req ? clone(oldC.req) : (c.req || { flag: p + '_a' });
        if(!Array.isArray(raw.requires) || !raw.requires.length) c.requires = [{ type:'truthCount', min:1 }];
      } else {
        delete c.req;
        delete c.hidden;
      }
      if(isFail){
        c.fail = true;
        delete c.next;
        if(c.approach === 'exit') c.approach = 'strength';
        c.exit = false;
      } else {
        delete c.fail;
      }
      if(c.approach === 'exit' && !isFail){ c.exit = true; c.months = 0; c.costs = []; }
      if(oldC.ending !== undefined) c.ending = oldC.ending;
      if(oldC.butterfly !== undefined) c.butterfly = oldC.butterfly;
      if(oldC.truth !== undefined) c.truth = oldC.truth;
      if(oldC.worldFlags !== undefined) c.worldFlags = clone(oldC.worldFlags);
      stage.choices.push(c);
    });
    return stage;
  });
  if(stages.length !== 7) fail(`saga ${bp.id}: 必须 7 幕`);
  const endings = [];
  if(TRUTH_SAGAS.has(bp.id)){
    endings.push({
      endingId:'end_po_ju_zhe', title:'破局者', hidden:true,
      when:{ truthsAll:true, flagsAll:[p + '_h'] },
      text:'你把七枚真相拼在一起，看见的不是天命，而是一页写满别人名字的旧稿。你抬手撕下最后一页，风从剧本外灌进来。'
    });
  }
  const whens = [{ flagsAll:[p + '_a', p + '_w0'] }, { flagsAll:[p + '_b'] }, { default:true }];
  (bp.endings || []).forEach((e, i) => {
    endings.push({ endingId:e.endingId, title:text(e.title), text:text(e.text), when:whens[i] || { default:true } });
  });
  const out = {
    id: bp.id, name: text(bp.name), style: text(bp.style),
    summary: text(bp.summary),
    cast: clone(bp.cast || []),
    tags: Array.isArray(bp.tags) ? bp.tags.slice() : [],
    start: 's1',
    stages,
    endings,
    failEnding: { endingId: bp.failEnding.endingId, title:text(bp.failEnding.title), text:text(bp.failEnding.text) }
  };
  if(bp.lifeId) out.lifeId = bp.lifeId;
  return out;
}

const EXTRA_EVENT_CHOICES = {
  ev_g15: [
    { label:'帮道士把摊子挪到背风处，顺手尝一颗', hint:'搭把手再尝', outcome:'你帮道士把摊子挪到背风处，他塞给你一颗仙丹。你咬开尝了尝，满嘴都是炒黄豆的焦香，忍不住笑出声。', fx:{ good:2, insight:1 }, approach:'favor', costs:['吃了满嘴豆渣'], months:1 }
  ],
  ev_g18: [
    { label:'问阿书愿不愿意去码头帮工，先挣口饭吃', hint:'先顾肚子', outcome:'你带阿书去码头问了扛包的活。他犹豫半晌，把剑谱塞进怀里，跟着工头走了。后来你路过码头，看见他扛完包还在角落里比划剑招。', fx:{ good:3, insight:1 }, approach:'favor', costs:['替阿书垫了顿午饭钱'], months:1 }
  ],
  ev_g22: [
    { label:'劝陈三剁掉一根手指立誓，从此再不碰骰子', hint:'立个狠誓', outcome:'陈三咬着牙听了你的劝，当着黑爷的面立下重誓。黑爷嗤笑一声，倒也没再为难他。后来听说陈三真去码头做了苦力。', fx:{ good:4, insight:1 }, approach:'favor', costs:['陈三疼得直骂你'], months:1 }
  ],
  ev_g32: [
    { label:'把木匣里的遗信抄一份，原件仍放回原处', hint:'留个抄本', outcome:'你借着塔窗的光把信抄了一份，原信仔细放回木匣。下山后你按抄本找到收信人的后人，把信里的旧事一字不差地讲给他听。', fx:{ insight:2, good:4 }, approach:'evidence', costs:['抄得手腕发酸'], months:1 },
    { label:'在塔下坐一夜，听风从哪层塔窗漏进来', hint:'坐听一夜', outcome:'你在塔下坐了一夜，风从第五层破窗漏进来，呜呜地像有人吹埙。天亮时你拍拍衣摆起身，心里那点纷乱倒静了下去。', fx:{ heart:2, insight:1 }, approach:'favor', costs:['吹了一夜冷风'], months:1 }
  ],
  ev_g34: [
    { label:'把供果换到庙后石洞口，看谁真来吃', hint:'挪个地方', outcome:'你把供果挪到庙后石洞口，躲在树后看。半夜一只肥果子狸钻出来，抱着果子啃得满脸汁水，还回头朝你龇了龇牙。', fx:{ insight:2, good:2 }, approach:'evidence', costs:['蹲得腿麻'], months:1 }
  ],
  ev_g42: [
    { label:'把两位秀才的诗都抄下来，贴到酒楼门口', hint:'贴到门口', outcome:'你把两首诗都抄在红纸上贴到门口，过路的人指指点点，竟有茶客专程进来念诗。掌柜乐得合不拢嘴，两位秀才也不好意思再吵了。', fx:{ good:3, stones:4, insight:1 }, approach:'craft', costs:['被秀才追着问师承'], months:1 }
  ],
  ev_g53: [
    { label:'找工头周大问清当年修桥的旧事', hint:'问清旧事', outcome:'周大起初支支吾吾，被你问急了才说，修桥那年桥墩怎么也立不稳，后来听老人话挪了位置。他说完就闭了嘴，扛起锄头走了。', fx:{ insight:2, good:2 }, approach:'evidence', costs:['被周大记了脸'], months:1 }
  ]
};

function buildEvent(bp, oldEvent){
  const oldChoices = oldEvent.choices || [];
  const rawChoices = bp.choices || [];
  const rawHidden = rawChoices.find(c => c.hidden) || null;
  if(!rawHidden) fail('event ' + bp.id + ': 缺少 hidden 真相选项');
  const rawVisible = rawChoices.filter(c => !c.hidden);
  if(rawVisible.length < 3) fail('event ' + bp.id + ': 可见选项不足 3');
  const extras = EXTRA_EVENT_CHOICES[bp.id] || [];
  const pool = rawVisible.map(c => Object.assign({}, c));
  if(!oldChoices.some(c => c.hidden)){
    pool.push(Object.assign({}, rawHidden, { hidden:false, req:undefined, requires:[] }));
  }
  for(const ex of extras) pool.push(Object.assign({}, ex));
  const visibleNeeded = oldChoices.filter(c => !c.hidden).length;
  if(pool.length < visibleNeeded) fail('event ' + bp.id + ': 旧结构需要 ' + visibleNeeded + ' 个可见选项，候选 ' + pool.length);
  const choices = oldChoices.map((oldC, ci) => {
    const isHidden = !!oldC.hidden;
    const raw = isHidden ? rawHidden : (pool.shift() || rawVisible[Math.min(ci, rawVisible.length - 1)]);
    const c = mapChoice(Object.assign({}, raw, { hidden:isHidden, fail:false }), { id:'ch' + ci });
    c.id = 'ch' + ci;
    if(isHidden){
      c.hidden = true;
      c.req = oldC.req ? clone(oldC.req) : { truthCount:1 };
      c.requires = (Array.isArray(raw.requires) && raw.requires.length) ? clone(raw.requires) : [{ type:'truthCount', min:1 }];
    } else {
      delete c.hidden;
      delete c.req;
      delete c.fail;
      c.requires = Array.isArray(raw.requires) ? clone(raw.requires).filter(r => r && r.type !== 'truthCount') : [];
    }
    if(oldC.flags) c.flags = clone(oldC.flags); else delete c.flags;
    if(oldC.butterfly !== undefined) c.butterfly = oldC.butterfly; else delete c.butterfly;
    if(oldC.truth !== undefined) c.truth = oldC.truth; else delete c.truth;
    if(oldC.ending !== undefined) c.ending = oldC.ending;
    if(oldC.next !== undefined) c.next = oldC.next;
    if(oldC.fail) c.fail = true;
    if(c.approach === 'exit'){ c.exit = true; c.months = 0; c.costs = []; }
    return c;
  });
  const out = {
    id: bp.id,
    legacyIds: ['v10:event:' + bp.id, bp.id],
    title: text(bp.title), style: text(bp.style), tier: text(bp.tier), cat: text(bp.cat),
    age: Array.isArray(bp.age) ? bp.age.slice() : [0, 999999],
    kind: bp.kind || 'clue',
    tags: Array.isArray(bp.tags) ? bp.tags.slice() : [],
    text: text(bp.text),
    causal: {
      who: text(bp.who), whyNow: text(bp.whyNow), whyYou: text(bp.whyYou), nextStep: text(bp.nextStep),
      time: text(bp.time), spot: text(bp.spot), evidence: (bp.evidence || []).map(text), refuse: text(bp.refuse)
    },
    roles: clone(bp.roles || []),
    requires: Array.isArray(bp.requires) ? clone(bp.requires) : [],
    excludes: Array.isArray(bp.excludes) ? clone(bp.excludes) : [],
    variants: clone(bp.variants || []),
    cooldown: Number.isFinite(Number(bp.cooldown)) ? Number(bp.cooldown) : 12,
    choices
  };
  if(bp.lifeId) out.lifeId = bp.lifeId;
  if(bp.speaker) out.speaker = text(bp.speaker);
  if(bp.say) out.say = text(bp.say);
  return out;
}

function emitDataFile(file, header, body){
  const code = header + '\n' + body + '\n';
  for(const re of BANNED) if(re.test(code)) fail(`${file}: 生成结果含禁用词 ${re}`);
  if(/<\/script/i.test(code)) fail(`${file}: 含 </script`);
  new vm.Script(code, { filename:file });
  if(!CHECK_ONLY) fs.writeFileSync(path.join(root, 'src', file), code, 'utf8');
  return Buffer.byteLength(code);
}

const old = loadOld();
const oldSagas = new Map(old.sagas.map(s => [s.id, s]));
const oldEvents = new Map(old.events.map(e => [e.id, e]));
const oldEndings = new Map(old.endings.map(e => [e.id, e]));
const oldTruths = new Map(old.truths.map(t => [t.id, t]));
const oldBfs = new Map(old.butterflies.map(b => [b.id, b]));

const sagaBlueprints = [
  ...(await loadBlueprint('sagas-a.mjs')),
  ...(await loadBlueprint('sagas-b.mjs')),
  ...(await loadBlueprint('sagas-c.mjs'))
];
const eventBlueprints = await loadBlueprint('events.mjs');
const livesBp = await loadBlueprint('lives.mjs');

if(sagaBlueprints.length !== 32) fail(`saga 蓝图数量 ${sagaBlueprints.length} != 32`);
if(eventBlueprints.length !== 84) fail(`event 蓝图数量 ${eventBlueprints.length} != 84`);
if(!livesBp || !Array.isArray(livesBp.lives) || livesBp.lives.length !== 24) fail('lives 蓝图数量 != 24');

// 全局唯一与结构检查
const titles = new Map(), texts = new Map(), says = new Map();
function unique(map, label, v, where){
  const t = text(v);
  if(!t) return;
  if(map.has(t)) fail(`${where}: ${label} 与 ${map.get(t)} 重复「${t.slice(0,20)}」`);
  map.set(t, where);
}
const sagas = [];
for(const bp of sagaBlueprints){
  const o = oldSagas.get(bp.id);
  if(!o) fail(`未知 saga ${bp.id}`);
  const s = buildSaga(bp, o);
  // 结构断言
  const oldNormals = (o.endings || []).filter(e => !e.hidden && !(e.when && e.when.truthsAll));
  if(s.endings.length !== oldNormals.length + (TRUTH_SAGAS.has(s.id) ? 1 : 0)) fail(`${s.id}: endings 数量不符`);
  if(s.failEnding.endingId !== o.failEnding.endingId) fail(`${s.id}: failEnding 不符`);
  s.stages.forEach((st, i) => {
    checkText(`${s.id}.${st.id}.title`, st.title, 2);
    checkText(`${s.id}.${st.id}.text`, st.text, 30);
    checkText(`${s.id}.${st.id}.say`, st.say, 4);
    unique(titles, 'stage.title', st.title, `${s.id}.${st.id}`);
    unique(texts, 'stage.text', st.text, `${s.id}.${st.id}`);
    unique(says, 'stage.say', st.say, `${s.id}.${st.id}`);
    st.choices.forEach((c, ci) => {
      checkText(`${s.id}.${st.id}.ch${ci}.label`, c.label, 4);
      checkText(`${s.id}.${st.id}.ch${ci}.outcome`, c.outcome, 10);
    });
    const hiddenCount = st.choices.filter(c => c.hidden).length;
    if(i === 1 && hiddenCount !== 1) fail(`${s.id}: s2 必须 1 个隐藏选项`);
    if(i !== 1 && hiddenCount) fail(`${s.id}: 只有 s2 允许隐藏选项`);
  });
  sagas.push(s);
}
const FACT_WIRING = {
  yz_wolf_pact: [['saga_yao_zu','s2',[0]]],
  yz_truce_talk: [['saga_yao_zu','s6',[1]]],
  lz_palace_opened: [['saga_long_zu','s4',[0]]],
  lz_sea_eye_sealed: [['saga_long_zu','s6',[0]]],
  rd_old_draft_seen: [['saga_ru_dao','s6',[0,1,2]]],
  dm_map_rubbed: [['saga_du_ming','s2',[3]]],
  dm_dice_loaded: [['saga_du_ming','s6',[0]]],
  dm_mine_shared: [['saga_du_ming','s6',[1]]],
  ql_sword_awake: [['saga_qi_ling','s4',[1]]],
  ql_old_master_rested: [['saga_qi_ling','s6',[0,1]]],
  zd_array_mapped: [['saga_zhen_dao','s3',[0,1]]],
  zd_array_modified: [['saga_zhen_dao','s5',[1]]],
  zd_truth_known: [['saga_zhen_dao','s5',[0]],['saga_zhen_dao','s6',[1]]],
  tj_line_touched: [['saga_tian_ji','s3',[0,1]]],
  tj_old_map_seen: [['saga_tian_ji','s5',[0,1,2]]],
  tj_map_copied: [['saga_tian_ji','s6',[0]]],
  ym_lamp_known: [['saga_you_ming','s2',[3]]],
  ym_ledger_read: [['saga_you_ming','s4',[0,1]]],
  ym_furnace_seen: [['saga_you_ming','s5',[0]],['saga_you_ming','s6',[1]]],
  ym_lamp_saved: [['saga_you_ming','s6',[0]]],
  kl_heart_link: [['saga_kui_lei','s4',[0,1]]],
  kl_captive_freed: [['saga_kui_lei','s5',[0]]],
  kl_master_exposed: [['saga_kui_lei','s6',[1]]],
  dg_plague_formula: [['saga_du_gu','s5',[0,1]]],
  dg_codex_changed: [['saga_du_gu','s6',[0,1]]],
  zx_bone_sealed: [['saga_zhe_xian','s2',[3]]],
  zx_soup_tasted: [['saga_zhe_xian','s6',[1]]],
  lh_waited: [['saga_lun_hui','s2',[0,1]]],
  lh_furnace_seen: [['saga_lun_hui','s4',[0]]],
  lh_rubbing_taken: [['saga_lun_hui','s5',[0]]],
  lh_river_source: [['saga_lun_hui','s6',[0]]]
};
for(const fact of Object.keys(FACT_WIRING)){
  for(const entry of FACT_WIRING[fact]){
    const sagaId = entry[0], stageId = entry[1], idxs = entry[2];
    const sg = sagas.find(x => x.id === sagaId);
    const st = sg && sg.stages.find(x => x.id === stageId);
    if(!st) fail('FACT_WIRING 找不到 ' + sagaId + ':' + stageId);
    for(const idx of idxs){
      const c = st.choices[idx];
      if(!c) fail('FACT_WIRING 找不到选项 ' + sagaId + ':' + stageId + ':' + idx);
      if(!Array.isArray(c.factTypes)) c.factTypes = [];
      if(c.factTypes.indexOf(fact) < 0) c.factTypes.push(fact);
    }
  }
}
const events = [];
for(const bp of eventBlueprints){
  const o = oldEvents.get(bp.id);
  if(!o) fail(`未知 event ${bp.id}`);
  const e = buildEvent(bp, o);
  checkText(`${e.id}.title`, e.title, 2);
  checkText(`${e.id}.text`, e.text, 30);
  unique(titles, 'event.title', e.title, e.id);
  unique(texts, 'event.text', e.text, e.id);
  if(e.say) unique(says, 'event.say', e.say, e.id);
  const oldBfs = (o.choices || []).map(c => c.butterfly).filter(Boolean);
  for(const bf of oldBfs) if(!e.choices.some(c => c.butterfly === bf)) fail(`${e.id}: 旧蝴蝶引用 ${bf} 丢失`);
  events.push(e);
}

// lives 校验
const lives = clone(livesBp.lives);
if(lives.length !== 24) fail('lives 24');
lives.forEach(l => {
  const o = old.lives.find(x => x.id === l.id);
  if(!o) fail(`未知 life ${l.id}`);
  if(l.name !== o.name || l.sagaId !== o.sagaId) fail(`life ${l.id}: 保留旧 name/sagaId`);
  if(JSON.stringify(l.ability.mods) !== JSON.stringify(o.ability.mods)) fail(`life ${l.id}: ability.mods 必须保留`);
  if(JSON.stringify(l.endings) !== JSON.stringify(o.endings)) fail(`life ${l.id}: endings 必须保留`);
  checkText(`life.${l.id}.opening`, l.opening, 12);
  l.growth.forEach((g, i) => {
    if(g.ageYears !== o.growth[i].ageYears || g.name !== o.growth[i].name) fail(`life ${l.id}: growth ${i} 保留旧 ageYears/name`);
    if(JSON.stringify(g.fx) !== JSON.stringify(o.growth[i].fx)) fail(`life ${l.id}: growth ${i} 保留旧 fx`);
    checkText(`life.${l.id}.growth[${i}].desc`, g.desc, 6);
  });
  checkText(`life.${l.id}.nemesis.desc`, l.nemesis.desc, 8);
});
const endings = clone(livesBp.endings);
if(endings.length !== 32) fail('endings 32');
endings.forEach(e => {
  const o = oldEndings.get(e.id);
  if(!o) fail(`未知 ending ${e.id}`);
  for(const k of ['name','grade','style','truth']) if(e[k] !== o[k]) fail(`ending ${e.id}: ${k} 保留旧值`);
  checkText(`ending.${e.id}.text`, e.text, 30);
  if(e.id === 'end_fan_ren_zhong_lao' && /娶妻|妻子|铺子|孙儿|儿子|女儿/.test(e.text)) fail('end_fan_ren_zhong_lao 不得编造配偶/子女/铺子');
});
const truths = clone(livesBp.truths);
if(truths.length !== 7) fail('truths 7');
truths.forEach(t => {
  const o = oldTruths.get(t.id);
  if(!o) fail(`未知 truth ${t.id}`);
  if(t.order !== o.order || t.name !== o.name) fail(`truth ${t.id}: 保留 order/name`);
  checkText(`truth.${t.id}.text`, t.text, 30);
});
const butterflies = clone(livesBp.butterflies);
const BF_KIND_COST = { person:'心里多了一道挂念', enemy:'旧怨又被翻起', era:'被时代多记了一笔', legacy:'旧物又添了一道痕' };
for(const b of butterflies){
  b.causal = {
    who: '当年与「' + b.title + '」有关的人，顺着旧因找到了你。',
    whyNow: '旧事隔了多年重新响动，对方已经走到门前。',
    whyYou: '这段因果是你亲手种下的，别人替不了。',
    nextStep: '若你不接，对方会按自己的方式把旧账结清，或把这份因缘带走。',
    time: '旧因到期后的一个寻常日子',
    spot: 'city',
    evidence: ['对方提起当年那件旧事', '旧物或旧话与记忆对得上'],
    refuse: '这段旧因果从你身边绕过去，往后只在旁人的闲话里偶尔提起。'
  };
  b.roles = [];
  b.requires = [];
  b.excludes = [];
  b.choices = (b.choices || []).map((c, i) => {
    c.id = 'ch' + i;
    if(!c.approach) c.approach = approachOf(c);
    if(c.approach === 'exit') c.approach = 'favor';
    if(!Number.isFinite(Number(c.months))) c.months = 1;
    if(!Array.isArray(c.costs) || !c.costs.length) c.costs = [BF_KIND_COST[b.kind] || '耗去半日'];
    delete c.exit;
    return c;
  });
  b.choices.push({
    id: 'ch' + b.choices.length,
    label: '不接「' + b.title + '」这段旧因果，转身走开',
    hint: '不沾旧因',
    approach: 'exit',
    outcome: '你朝「' + b.title + '」的来处看了一眼，没有接话，转身走开。风把那点旧因果吹散在身后，眼前的路照旧往前伸。',
    fx: {}, costs: [], months: 0, exit: true
  });
  b.variants = [
    { id:'v_world', when:{ world:'qingming' }, body:'若这段因果落在青冥剑界，' + b.title + '会沿着剑城的巷口传开；认得旧事的人，会先看你的手，再看你的眼。' },
    { id:'v_state', when:{ ageMin:240 }, body:'活到二十岁再回望「' + b.title + '」，你才知道当年那一步并不是小事；有些回响要等很多年才落到眼前。' }
  ];
}
if(butterflies.length !== 19) fail('butterflies 19');
butterflies.forEach(b => {
  const o = oldBfs.get(b.id);
  if(!o) fail(`未知 butterfly ${b.id}`);
  for(const k of ['title','kind','delayMonths','crossLife']) if(JSON.stringify(b[k]) !== JSON.stringify(o[k])) fail(`bf ${b.id}: ${k} 保留旧值`);
  checkText(`bf.${b.id}.text`, b.text, 30);
  if(!Array.isArray(b.choices) || b.choices.length < 3) fail(`bf ${b.id}: 3 选项`);
});
if(!livesBp.ultimateTruth || [...String(livesBp.ultimateTruth)].length < 40) fail('ultimateTruth 过短');
for(const re of BANNED) if(re.test(JSON.stringify(livesBp))) fail(`lives 蓝图含禁用词 ${re}`);
if(!livesBp.plotButterflies || Object.keys(livesBp.plotButterflies).length !== 8) fail('plotButterflies 8');

// 生成文件
const sizes = {};
const livesHeader = `/* V10 剧情革命 · 人生剧本 / 结局 / 真相 / 蝴蝶效应 独立数据（04 号全量因果改写，保留旧 ID 与结构） */`;
let livesBody = `(function(){\n'use strict';\nconst D = window.V10Data = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };\nD.meta = { version:'10.0.0', name:'尘缘问道 · 剧情革命', styles:['热血','悬疑','悲壮','温情','幽默'], causal:'open-04' };\nD.endings = D.endings || [];\nD.endings.push(...${JSON.stringify(endings)});\nD.truths = D.truths || [];\nD.truths.push(...${JSON.stringify(truths)});\nD.lives = D.lives || [];\nD.lives.push(...${JSON.stringify(lives)});\nD.butterflies = D.butterflies || [];\nD.butterflies.push(...${JSON.stringify(butterflies)});\nD.ultimateTruth = ${JSON.stringify(livesBp.ultimateTruth)};\nD.plotButterflies = ${JSON.stringify(livesBp.plotButterflies)};\n})();`;
sizes['v10_lives_data.js'] = emitDataFile('v10_lives_data.js', livesHeader, livesBody);

function emitSagas(file, header, list){
  const body = `(function(){\n'use strict';\nconst D = window.V10Data = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };\nD.sagas = D.sagas || [];\nD.sagas.push(...${JSON.stringify(list)});\n})();`;
  sizes[file] = emitDataFile(file, header, body);
}
emitSagas('v10_sagas_a.js', '/* V10 连续剧情线 · 上卷（1—12 条人生线，04 号因果改写） */', sagas.slice(0, 12));
emitSagas('v10_sagas_b.js', '/* V10 连续剧情线 · 中卷（13—24 条人生线，04 号因果改写） */', sagas.slice(12, 24));
emitSagas('v10_sagas_c.js', '/* V10 连续剧情线 · 下卷（25—32 条经典通用线，04 号因果改写） */', sagas.slice(24, 32));

const eventsBody = `(function(){\n'use strict';\nconst D = window.V10Data = window.V10Data || { lives:[], sagas:[], events:[], endings:[], truths:[], butterflies:[] };\nD.events = D.events || [];\nD.events.push(...${JSON.stringify(events)});\n})();`;
sizes['v10_events_data.js'] = emitDataFile('v10_events_data.js', '/* V10 独立剧情事件 · 84 则（24 则人生专属 + 60 则通用，04 号因果改写） */', eventsBody);

console.log(JSON.stringify({ ok:true, checkOnly:CHECK_ONLY, sagas:sagas.length, stages:sagas.reduce((a,s)=>a+s.stages.length,0), events:events.length, lives:lives.length, endings:endings.length, truths:truths.length, butterflies:butterflies.length, sizes }, null, 2));
