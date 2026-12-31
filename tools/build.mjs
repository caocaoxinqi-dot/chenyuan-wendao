import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { pruneCore } from './prune-core.mjs';
import { minifyCode } from './minify.mjs';
import { cleanStyles } from './css-clean.mjs';
import { pruneUnusedCss, compactHtml } from './shrink-build.mjs';
import { compactContentScript } from './compact-content.mjs';
import { buildStringDictionary, decoderScript, packStrings } from './pack-strings.mjs';
import { packPayload, inflateRaw, payloadBootScript } from './pack-payload.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const styleManifest = JSON.parse(read('src/styles/manifest.json'));
const cssCorpus = (function(){
  let text = read('src/template.html');
  (function walk(dir){
    for(const entry of fs.readdirSync(dir, {withFileTypes:true})){
      const p = path.join(dir, entry.name);
      if(entry.isDirectory()) walk(p);
      else if(entry.name.endsWith('.js')) text += '\n' + fs.readFileSync(p, 'utf8');
    }
  })(path.join(root, 'src'));
  return text;
})();
const cssCleaned = pruneUnusedCss(cleanStyles(root, styleManifest), cssCorpus);
const styleBlock = `<style id="cyStyles">${cssCleaned}</style>`;

const BASE_MODS = [
  ['v3_data.js', 'src/base/v3_data.js'],
  ['v3_core.js', 'src/base/v3_core.js'],
  ['v3_map.js', 'src/base/v3_map.js'],
  ['v3_social.js', 'src/base/v3_social.js'],
  ['v3_craft.js', 'src/base/v3_craft.js'],
  ['v3_ui_boot.js', 'src/base/v3_ui_boot.js']
];
const PRE_CORE_MODS = [
  ['compat.js', 'src/compat.js'],
  ['v321_polish.js', 'src/v321_polish.js']
];
const V10_BUSINESS_ORDER = [
  'v10_story.js',
  'v10_people.js',
  'v10_explore.js',
  'v10_combat.js',
  'v10_sect.js',
  'v10_war.js',
  'v10_items.js',
  'v10_craft.js',
  'v10_economy.js',
  'v10_estate.js'
];
const V10_RESERVED = new Set(['v10_core.js', 'v10_wire.js', 'v10_ui.js', ...V10_BUSINESS_ORDER]);
const V10_SRC_FILES = fs.readdirSync(path.join(root, 'src'))
  .filter(f => /^v10_.*\.js$/.test(f));
const V10_DATA_MODS = V10_SRC_FILES.filter(f => /^v10_.*_data\.js$/.test(f) || /^v10_sagas_[abc]\.js$/.test(f)).sort();
const V10_EXTRA_MODS = V10_SRC_FILES
  .filter(f => !V10_RESERVED.has(f) && !V10_DATA_MODS.includes(f))
  .sort();
const V10_MODS = [
  'v10_core.js',
  ...V10_DATA_MODS,
  ...V10_BUSINESS_ORDER,
  ...V10_EXTRA_MODS,
  'v10_wire.js',
  'v10_ui.js'
].filter((f, i, list) => list.indexOf(f) === i && fs.existsSync(path.join(root, 'src', f)));
const MANAGED_MODS = [
  'v33_eternal.js',
  'v33_saga.js',
  'v34_destiny.js',
  'v53_immortal.js',
  'v34_systems.js',
  'v5_talents.js',
  'v5_story.js',
  'v34_ui.js',
  'v5_world_ui.js',
  'v5_kernel.js',
  'v5_chronicle.js',
  'v5_guidance.js',
  'v5_npc2.js',
  'v5_rebirth.js',
  'v5_save_manager.js',
  'v5_qr.js',
  'v53_world.js',
  'v54_world.js',
  'v55_clock_story.js',
  'v56_worldbible.js',
  'v57_fate.js',
  'v57_saga.js',
  'v58_worlds.js',
  'v58_rivals.js',
  'v58_aspect.js',
  'v6_origin.js',
  'v6_discovery.js',
  'v6_narrative.js',
  'v6_dungeon.js',
  'v6_sect.js',
  'v6_dynasty.js',
  'v6_auction.js',
  'v6_debate.js',
  'v6_ui.js',
  'v7_plot.js',
  'v7_cosmos.js',
  'v7_systems.js',
  'v8_world.js',
  'v8_ui.js',
  'v9_hype.js',
  'v9_fate.js',
  'v9_sect.js',
  'v9_auction.js',
  'v9_arena.js',
  'v9_crew.js',
  'v9_secret.js',
  'v9_wire.js',
  'v9_ui.js',
  ...V10_MODS
].filter(f => fs.existsSync(path.join(root, 'src', f)));

const extSources = [
  ...BASE_MODS.map(([, p]) => read(p)),
  ...PRE_CORE_MODS.map(([, p]) => read(p)),
  ...MANAGED_MODS.map(f => read('src/' + f))
];
const coreRaw = read('src/base/core_v1.js');
const pruned = pruneCore(coreRaw, extSources);

function scriptEntry(name, code, idAttr) {
  const body = minifyCode(code, name);
  if (/<\/script/i.test(body)) throw new Error(`Inline script contains </script>: ${name}`);
  new vm.Script(body, { filename: name });
  const attr = idAttr ? ` id="${idAttr}"` : ` data-v3-module="${name}"`;
  return { attr, body, packable: true };
}

const bodyEntries = [];
bodyEntries.push({ attr: ' data-v3-module="core_pruned.js"', body: pruned.min, packable: true });
for (const [name, p] of BASE_MODS) bodyEntries.push(scriptEntry(name, read(p)));
for (const [name, p] of PRE_CORE_MODS) bodyEntries.push(scriptEntry(name, read(p)));

const eventDir = path.join(root, 'content', 'events');
const eventFiles = fs.existsSync(eventDir)
  ? fs.readdirSync(eventDir).filter(name => name.endsWith('.json')).sort()
  : [];
const contentEvents = [];
const eventIds = new Set();
const BANNED_COPY = [/你选择了[「“"]/, /事情逐渐明朗/, /新的线索指向下一处/, /目标伏诛\s*\/\s*事情办妥/];
function lintText(value, where, min = 12) {
  const text = String(value || '').trim();
  if (text.length < min) throw new Error(`[content-lint] ${where}: text too short (${text.length})`);
  for (const re of BANNED_COPY) {
    if (re.test(text)) throw new Error(`[content-lint] ${where}: banned template phrase ${re}`);
  }
  if (/[^/\s]\/[^/\s]/.test(text)) throw new Error(`[content-lint] ${where}: slash-joined copy is not allowed`);
}
for (const file of eventFiles) {
  const rows = JSON.parse(fs.readFileSync(path.join(eventDir, file), 'utf8'));
  if (!Array.isArray(rows)) throw new Error(`[content-lint] ${file}: root must be an array`);
  for (const ev of rows) {
    const where = `${file}:${ev && ev.id || '(missing id)'}`;
    if (!ev || !ev.id || !ev.region || !ev.title) throw new Error(`[content-lint] ${where}: missing id/region/title`);
    if (eventIds.has(ev.id)) throw new Error(`[content-lint] ${where}: duplicate id`);
    eventIds.add(ev.id);
    if (!['dahuang', 'sanqian', 'beidou', 'forbidden', 'xianyu'].includes(ev.region)) throw new Error(`[content-lint] ${where}: unknown region`);
    lintText(ev.title, where + '.title', 2);
    lintText(ev.text, where + '.text', 24);
    for (const key of ['safe', 'bold']) {
      const c = ev[key];
      if (!c || !c.label || !c.text || !c.r) throw new Error(`[content-lint] ${where}.${key}: choice is incomplete`);
      lintText(c.label, where + '.' + key + '.label', 4);
      lintText(c.text, where + '.' + key + '.text', 24);
      const r = c.r;
      if (Math.abs(Number(r.st) || 0) > 5000) throw new Error(`[content-lint] ${where}.${key}: stone reward out of bounds`);
      if (Math.abs(Number(r.life) || 0) > 100) throw new Error(`[content-lint] ${where}.${key}: life reward out of bounds`);
      if (Math.abs(Number(r.heart) || 0) > 40) throw new Error(`[content-lint] ${where}.${key}: heart reward out of bounds`);
    }
    contentEvents.push(ev);
  }
}
bodyEntries.push({ attr: ' id="cyContentData"', body: compactContentScript(contentEvents, eventFiles), packable: false });

for (const f of MANAGED_MODS) bodyEntries.push(scriptEntry(f, read('src/' + f)));

const payloadMode = process.env.CY_PAYLOAD !== '0';
let bodyScripts = [];
if (payloadMode) {
  const coreEntry = bodyEntries.shift();
  const payloadRows = bodyEntries.map(entry => [entry.attr, entry.body]);
  const payloadText = JSON.stringify(payloadRows);
  if (payloadText.includes('MutationObserver') || payloadText.includes('归真减负')) throw new Error('Forbidden legacy marker in payload');
  const packed = packPayload(payloadText);
  const decoded = Buffer.from(inflateRaw(packed.packed)).toString('utf8');
  if (decoded !== payloadText) throw new Error('Payload compression round-trip mismatch');
  bodyScripts.push(`<script${coreEntry.attr}>${coreEntry.body}</script>`);
  bodyScripts.push(`<script id="cyPayload" type="application/x-cy-payload">${packed.base64}</script>`);
  bodyScripts.push(`<script>${payloadBootScript()}</script>`);
} else {
  const dictionary = buildStringDictionary(bodyEntries.filter(entry => entry.packable).map(entry => entry.body), Number(process.env.CY_DICT_LIMIT) || 800);
  bodyScripts = [`<script>${decoderScript(dictionary)}</script>`];
  for (const entry of bodyEntries) {
    const body = entry.packable ? packStrings(entry.body, dictionary) : entry.body;
    bodyScripts.push(`<script${entry.attr}>${body}</script>`);
  }
}

let html = read('src/template.html');
html = html.replace('<!--CY_STYLES-->', () => styleBlock);
html = html.replace('<!--CY_BODY_END-->', () => bodyScripts.join('\n'));
html = compactHtml(html);
if (html.includes('MutationObserver')) throw new Error('MutationObserver found in build output');
if (html.includes('归真减负')) throw new Error('Legacy manifest description found in build output');

const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
let m, count = 0;
while ((m = re.exec(html))) {
  if (/\btype="application\/x-cy-payload"/.test(m[1])) continue;
  if (!m[2].trim()) continue;
  count++;
  new vm.Script(m[2], { filename: `inline-script-${count}.js` });
}
fs.writeFileSync(path.join(root, 'index.html'), html);
const bytes = Buffer.byteLength(html);
const baseline = 2079897;
console.log(`Built index.html: ${bytes} bytes (${(bytes / 1048576).toFixed(2)} MB), ${count} inline scripts verified, delta ${((1 - bytes / baseline) * 100).toFixed(1)}% smaller, core pruned ${pruned.keptCount}/${pruned.totalUnits}`);
