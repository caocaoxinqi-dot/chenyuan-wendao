import fs from 'node:fs';
import path from 'node:path';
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
  'src/v6_debate.js'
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
for (const warning of warnings.slice(0, 10)) console.log('  WARN ' + warning);
