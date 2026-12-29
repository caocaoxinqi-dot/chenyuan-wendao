import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const banned = [
  { re: /【(?:发生了什么|为何轮到你|后果预告|前情)】/, label: 'meta-tag', hard: true },
  { re: /你选择了/, label: 'template-choice-lead' },
  { re: /事情逐渐明朗/, label: 'template-clue-transition' },
  { re: /命运的齿轮/, label: 'template-fate-gear' },
  { re: /这一刻/, label: 'template-this-moment' },
  { re: /空气中弥漫着/, label: 'template-air' },
  { re: /眼中闪过一丝/, label: 'template-eye' },
  { re: /嘴角勾起/, label: 'template-smirk' },
  { re: /心中暗道/, label: 'template-inner-voice' },
  { re: /与此同时/, label: 'template-at-the-same-time' },
  { re: /然而/, label: 'template-however' },
  { re: /只见/, label: 'template-only-see' },
  { re: /下一刻/, label: 'template-next-moment' },
  { re: /不是[^。！？\n]{0,24}而是/, label: 'template-not-but' },
  { re: /这不仅是[^。！？\n]{0,30}更是/, label: 'template-not-only' },
  { re: /说不清道不明/, label: 'template-ineffable' },
  { re: /新的线索指向下一处/, label: 'template-next-clue' },
  { re: /目标伏诛\s*\/\s*事情办妥/, label: 'slash-bounty-result' },
  { re: /事情办妥！/, label: 'generic-bounty-result' }
];
const ACTIVE_NARRATIVE = new Set([
  'src/v55_clock_story.js',
  'src/v56_worldbible.js',
  'src/v57_fate.js',
  'src/v57_saga.js',
  'src/v5_npc2.js',
  'src/v58_worlds.js',
  'src/v58_rivals.js',
  'src/v58_aspect.js',
  'src/v6_origin.js',
  'src/v6_narrative.js',
  'src/v6_dungeon.js',
  'src/v6_sect.js',
  'src/v6_dynasty.js',
  'src/v6_auction.js',
  'src/v6_debate.js',
  'src/v7_plot.js',
  'src/v7_cosmos.js',
  'src/v7_systems.js',
  'src/v8_world.js',
  'src/v8_ui.js'
]);
const issues = [];
const warnings = [];
const texts = new Map();
const repeated = new Map();
let activeChars = 0;
let activeSoftWords = 0;

function addSentenceChecks(file, text) {
  const runs = String(text || '').match(/[\u4e00-\u9fff，。！？；：“”‘’、…—0-9A-Za-z· ]{18,}/g) || [];
  const sentences = runs.flatMap(run => run.split(/[。！？!?；;\n]+/)).map(x => x.trim()).filter(x => x.length >= 18);
  for (const sentence of sentences) {
    const norm = sentence.replace(/\s+/g, '').replace(/[，、：:]/g, '');
    if (norm.length >= 18) repeated.set(norm, (repeated.get(norm) || 0) + 1);
    if (sentence.length > 115) {
      const abstract = (sentence.match(/命运|人生|岁月|天地|大道|世间|一切|意义|宿命|轮回/g) || []).length;
      if (abstract >= 2) warnings.push(`${file}: overlong-abstract-sentence (${sentence.length}) -> ${sentence.slice(0, 36)}…`);
    }
  }
}

function scanChunk(file, text, active) {
  const body = String(text || '');
  if (active) {
    activeChars += body.length;
    activeSoftWords += (body.match(/仿佛|似乎/g) || []).length;
  }
  for (const item of banned) {
    const m = body.match(item.re);
    if (!m) continue;
    const row = `${file}: ${item.label} -> ${m[0]}`;
    if (item.hard || active) issues.push(row);
    else warnings.push(row);
  }
  if (active && /[\u4e00-\u9fff]{2,}\s*\/\s*[\u4e00-\u9fff]{2,}/.test(body)) {
    issues.push(`${file}: slash-joined copy -> ${body.slice(0, 60)}`);
  }
  if (active) addSentenceChecks(file, body);
}

function scanDir(dir, filter) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) scanDir(full, filter);
    else if (filter(full)) scanFile(path.relative(root, full).replaceAll('\\', '/'), full);
  }
}

function scanFile(rel, full) {
  const raw = fs.readFileSync(full, 'utf8');
  const active = rel.endsWith('.js') ? ACTIVE_NARRATIVE.has(rel) : true;
  scanChunk(rel, raw, active);
}

scanDir(path.join(root, 'src'), f => f.endsWith('.js'));
scanDir(path.join(root, 'content'), f => f.endsWith('.json') || f.endsWith('.md'));
if (fs.existsSync(path.join(root, 'index.html'))) scanChunk('index.html', fs.readFileSync(path.join(root, 'index.html'), 'utf8'), false);

const TIER_RANGES = {
  minor:{ min:20, max:45, paras:2, choices:2 },
  normal:{ min:50, max:90, paras:2, choices:3 },
  important:{ min:100, max:160, paras:3, choices:3 },
  payoff:{ min:120, max:180, paras:3, choices:3 }
};
const MICRO_DETAIL = /(气味|声音|触感|光线|衣角|尘土|微风|寒风|细雨|大雪|浓雾|药香|血腥味|火光|雷声|风声|雨声)/g;
const V7_BANNED = [
  /【(?:发生了什么|为何轮到你|后果预告|前情)】/,
  /你选择了/, /命运的齿轮/, /事情逐渐明朗/, /这一刻/, /空气中弥漫着/,
  /眼中闪过一丝/, /嘴角勾起/, /心中暗道/, /与此同时/, /然而/, /只见/, /下一刻/,
  /不是[^。！？\n]{0,24}而是/, /这不仅是[^。！？\n]{0,30}更是/,
  /说不清道不明/, /新的线索指向下一处/, /目标伏诛\s*\/\s*事情办妥/
];
const V7_HYPE = new Set(['打脸','装逼','暴富','越级','收服','震惊','奇遇','捡漏','红颜','小弟']);
const V7_LITERARY = /宿命|命运的齿轮|岁月静好|冥冥之中|说不清的情绪|不知为何|忽然觉得/;
function chars(v){ return [...String(v == null ? '' : v)].length; }
function paragraphsOf(text){ return String(text || '').split(/\n+/).map(x => x.trim()).filter(Boolean); }
function envRatioOf(text){
  const sentences = String(text || '').split(/[。！？!?；;\n]+/).map(x => x.trim()).filter(Boolean);
  const envOnly = sentences.filter(s => /(风|雨|雪|雾|山|河|天|夜|月|光|街|巷|城|殿|林|海|星|云|雷|院|屋|门|洞|崖|谷|田|路|石|井|桥|渡口|客栈|药铺|书肆|炉铺|广场|石阶|长廊|城头|山腹)/.test(s) &&
    !/(你|他|她|我|人|执事|掌柜|宗主|守门|老人|少年|商队|车夫|豪绅|百姓|丹|灵石|剑|刀|杀|夺|抢|压|逼|选|得|失|付|换|守|退|追|逃|打|断|跪|死|笑|喝|问|答|要|求|救|带|拿|走|去|来|给|看|听|说|指|等|堵|围|拦|挡|押|收|卖|买|借|欠|还|错|怕|敢|肯|能|会|想|愿|却|但|只|先|再|或|让|把|被|到|向|往|进|出|已|正|将|停|裂|开|合|滚|落|烧|刻|响|传|流|漂|冲|丢|截|少|劈|闪|露|挂|亮|震|晃|照|映|吞|吐|悬|盘|伏|藏|聚|散|起|灭|生|长|熟|枯|病|伤|血|火|雷|药|毒|阵|符|宝|器|法|道|命|魂|骨|肉|心|手|眼|口|头|脚|身|木盆|欠条|货箱|铜铃|机关|脚步|井|灵草|雪莲|残页|星门|敲门|旧匣|脚印|焦土|新芽|金光|黑云|星核|机甲|令牌|骨牌|亡魂|旧债|有|无|空|满|半|剩)/.test(s));
  return envOnly.join('').length / Math.max(1, chars(text));
}
function lintV7Plot(){
  const plotFile = path.join(root, 'src', 'v7_plot.js');
  if (!fs.existsSync(plotFile)) return;
  const src = fs.readFileSync(plotFile, 'utf8');
  const start = src.indexOf('function hash');
  const end = src.indexOf('const ALL = ');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src.slice(start, end) + '\nthis.__tpl = TPL; this.__cosmos = COSMOS_TPL;', ctx, { filename:'v7_plot.data.js' });
  const all = [...ctx.__tpl, ...ctx.__cosmos];
  if (all.length < 114) issues.push(`v7_plot: template count ${all.length} < 114`);
  if (ctx.__tpl.length < 60) issues.push(`v7_plot: TPL ${ctx.__tpl.length} < 60`);
  if (ctx.__cosmos.length < 24) issues.push(`v7_plot: COSMOS_TPL ${ctx.__cosmos.length} < 24`);
  const minor = all.filter(t => t.tier === 'minor').length;
  const payoff = all.filter(t => t.tier === 'payoff').length;
  const cosmosPayoff = ctx.__cosmos.filter(t => t.tier === 'payoff').length;
  if (minor < 30) issues.push(`v7_plot: minor ${minor} < 30`);
  if (payoff < 12) issues.push(`v7_plot: payoff ${payoff} < 12`);
  if (cosmosPayoff < 12) issues.push(`v7_plot: cosmos payoff ${cosmosPayoff} < 12`);
  const seen = new Set();
  const tierTotals = {};
  let totalChars = 0;
  all.forEach((t, idx) => {
    const where = `v7_plot[${idx}]:${t && t.id || '(missing id)'}`;
    if (!t || !t.id || !t.title || !t.text) { issues.push(`${where}: missing id/title/text`); return; }
    if (seen.has(t.id)) issues.push(`${where}: duplicate id`);
    seen.add(t.id);
    if (!Array.isArray(t.hype) || !t.hype.length) issues.push(`${where}: missing hype tags`);
    else {
      const badHype = t.hype.filter(x => !V7_HYPE.has(String(x)));
      if (badHype.length) issues.push(`${where}: unknown hype tags ${badHype.join(',')}`);
    }
    const lim = TIER_RANGES[t.tier];
    if (!lim) { issues.push(`${where}: unknown tier ${t.tier}`); return; }
    const len = chars(t.text);
    const paras = paragraphsOf(t.text);
    totalChars += len;
    tierTotals[t.tier] = tierTotals[t.tier] || { n:0, chars:0 };
    tierTotals[t.tier].n++; tierTotals[t.tier].chars += len;
    if (len < lim.min || len > lim.max) issues.push(`${where}: ${t.tier} length ${len} outside ${lim.min}-${lim.max}`);
    if (paras.length > lim.paras) issues.push(`${where}: ${t.tier} paragraphs ${paras.length} > ${lim.paras}`);
    if (!Array.isArray(t.choices) || t.choices.length < lim.choices) issues.push(`${where}: choices ${t.choices && t.choices.length} < ${lim.choices}`);
    if (!Array.isArray(t.situation) || t.situation.length < 2 || t.situation.length > 4) issues.push(`${where}: situation must be 2-4 rows`);
    if (!Array.isArray(t.choices) || !t.choices.some(c => c && c.thread && c.thread.kind && c.thread.label)) issues.push(`${where}: missing causal thread`);
    (t.choices || []).forEach((c, ci) => {
      if (!c || !c.label || !Array.isArray(c.gains) || !c.gains.length || !Array.isArray(c.costs) || !c.costs.length) issues.push(`${where}.choice${ci}: missing label/gains/costs`);
      if (!c || !c.result || !/(叮！|震惊值\s*\+\d+)/.test(String(c.result))) issues.push(`${where}.choice${ci}: result missing broadcast`);
      if (c && c.result && chars(c.result) > 50) issues.push(`${where}.choice${ci}: result too long (${chars(c.result)})`);
    });
    const playerCopy = [t.title, t.text].concat((t.choices || []).map(c => [c && c.label, c && c.sub, c && c.result].filter(Boolean).join(' '))).join('\n');
    for (const re of V7_BANNED) if (re.test(playerCopy)) issues.push(`${where}: banned copy ${re}`);
    if (V7_LITERARY.test(playerCopy)) issues.push(`${where}: literary copy ${playerCopy.match(V7_LITERARY)[0]}`);
    if (/[\u4e00-\u9fff]{2,}\s*\/\s*[\u4e00-\u9fff]{2,}/.test(t.text)) issues.push(`${where}: slash-joined copy`);
    if (/\$\{|undefined|\bnull\b/.test(t.text)) issues.push(`${where}: placeholder leak`);
    for (const p of paras) {
      const m = p.match(MICRO_DETAIL) || [];
      if (m.length > 1) issues.push(`${where}: micro-detail ${m.length} in one paragraph (${m.join('、')})`);
    }
    const ratio = envRatioOf(t.text);
    if (ratio > 0.2) issues.push(`${where}: environment ratio ${(ratio * 100).toFixed(1)}% > 20%`);
  });
  const avg = all.length ? totalChars / all.length : 0;
  if (avg > 90) issues.push(`v7_plot: average length ${avg.toFixed(1)} > 90`);
  for (const tier of Object.keys(TIER_RANGES)) {
    const row = tierTotals[tier];
    if (!row || !row.n) { issues.push(`v7_plot: tier ${tier} is empty`); continue; }
    const tierAvg = row.chars / row.n;
    if (tierAvg < TIER_RANGES[tier].min || tierAvg > TIER_RANGES[tier].max) issues.push(`v7_plot: ${tier} average ${tierAvg.toFixed(1)} outside ${TIER_RANGES[tier].min}-${TIER_RANGES[tier].max}`);
  }
  return { total:all.length, cosmos:ctx.__cosmos.length, minor, payoff, cosmosPayoff, avg };
}
const v7Stats = lintV7Plot();

const eventDir = path.join(root, 'content', 'events');
if (fs.existsSync(eventDir)) {
  for (const file of fs.readdirSync(eventDir).filter(f => f.endsWith('.json'))) {
    const rows = JSON.parse(fs.readFileSync(path.join(eventDir, file), 'utf8'));
    for (const ev of rows) {
      for (const [key, value] of [['text', ev.text], ['safe', ev.safe && ev.safe.text], ['bold', ev.bold && ev.bold.text]]) {
        const body = String(value || '').trim();
        if (body.length < 24) issues.push(`${file}:${ev.id}.${key}: body too short (${body.length})`);
        if (texts.has(body)) issues.push(`${file}:${ev.id}.${key}: duplicate body with ${texts.get(body)}`);
        else texts.set(body, `${file}:${ev.id}.${key}`);
        if (/[\u4e00-\u9fff]{2,}\s*\/\s*[\u4e00-\u9fff]{2,}/.test(body)) issues.push(`${file}:${ev.id}.${key}: slash-joined copy`);
      }
    }
  }
}

for (const [sentence, count] of repeated) {
  if (count >= 3) warnings.push(`repeated-sentence ×${count}: ${sentence.slice(0, 46)}…`);
}
const softDensity = activeChars ? activeSoftWords / activeChars : 0;
if (softDensity > 0.003) warnings.push(`soft-hedge density: ${(softDensity * 1000).toFixed(2)} / 1000 chars (${activeSoftWords} in ${activeChars})`);

if (issues.length) {
  console.error(`Content lint failed (${issues.length} errors, ${warnings.length} warnings):`);
  for (const issue of issues.slice(0, 60)) console.error('  ERROR ' + issue);
  for (const warning of warnings.slice(0, 12)) console.error('  WARN  ' + warning);
  process.exit(1);
}
console.log(`Content lint passed: ${texts.size} event bodies, 0 hard template issues, ${warnings.length} legacy/soft warnings.`);
if (v7Stats) console.log(`V7 plot lint: ${v7Stats.total} templates (${v7Stats.minor} minor, ${v7Stats.payoff} payoff, ${v7Stats.cosmosPayoff} cosmos payoff), avg ${v7Stats.avg.toFixed(1)} chars, 0 hard issues.`);
for (const warning of warnings.slice(0, 10)) console.log('  WARN ' + warning);
