import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync('src/v7_plot.js', 'utf8');
const start = src.indexOf('function hash');
const end = src.indexOf('const ALL = ');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(start, end) + '\nthis.__tpl = TPL; this.__cosmos = COSMOS_TPL;', ctx, { filename:'v7_plot.data.js' });
const tpl = ctx.__tpl;
const cosmos = ctx.__cosmos;
const all = tpl.concat(cosmos);
const errors = [];
const ranges = {
  minor:{ min:20, max:45, paras:2, choices:2 },
  normal:{ min:50, max:90, paras:2, choices:3 },
  important:{ min:100, max:160, paras:3, choices:3 },
  payoff:{ min:120, max:180, paras:3, choices:3 }
};
const chars = v => [...String(v == null ? '' : v)].length;
const paras = v => String(v || '').split(/\n+/).map(x => x.trim()).filter(Boolean);
if (all.length < 60) errors.push(`total ${all.length} < 60`);
if (cosmos.length < 24) errors.push(`cosmos ${cosmos.length} < 24`);
const minor = all.filter(t => t && t.tier === 'minor').length;
const payoff = all.filter(t => t && t.tier === 'payoff').length;
const cosmosPayoff = cosmos.filter(t => t && t.tier === 'payoff').length;
if (minor < 30) errors.push(`minor ${minor} < 30`);
if (payoff < 12) errors.push(`payoff ${payoff} < 12`);
if (cosmosPayoff < 12) errors.push(`cosmos payoff ${cosmosPayoff} < 12`);
const seen = new Set();
all.forEach((t, i) => {
  const where = `[${i}]:${t && t.id || '(missing id)'}`;
  if (!t || typeof t !== 'object') { errors.push(`${where}: empty entry`); return; }
  if (!t.id || !t.title || !t.text) errors.push(`${where}: missing id/title/text`);
  if (seen.has(t.id)) errors.push(`${where}: duplicate id`);
  seen.add(t.id);
  const lim = ranges[t.tier];
  if (!lim) { errors.push(`${where}: bad tier ${t.tier}`); return; }
  const len = chars(t.text);
  if (len < lim.min || len > lim.max) errors.push(`${where}: ${t.tier} length ${len} outside ${lim.min}-${lim.max}`);
  if (paras(t.text).length > lim.paras) errors.push(`${where}: ${t.tier} paragraphs ${paras(t.text).length} > ${lim.paras}`);
  if (!Array.isArray(t.choices) || t.choices.length < lim.choices) errors.push(`${where}: choices ${t.choices && t.choices.length} < ${lim.choices}`);
  if (!Array.isArray(t.situation) || t.situation.length < 2 || t.situation.length > 4) errors.push(`${where}: situation rows must be 2-4`);
  if (!Array.isArray(t.choices) || !t.choices.some(c => c && c.thread && c.thread.kind && c.thread.label)) errors.push(`${where}: missing causal thread`);
  (t.choices || []).forEach((c, ci) => {
    if (!c || !c.label || !Array.isArray(c.gains) || !c.gains.length || !Array.isArray(c.costs) || !c.costs.length) errors.push(`${where}.choice${ci}: missing label/gains/costs`);
  });
  if (cosmos.includes(t) && t.worldOnly !== true) errors.push(`${where}: cosmos template missing worldOnly`);
  if (tpl.includes(t) && t.worldOnly === true) errors.push(`${where}: base template marked worldOnly`);
});
const stats = {
  total: all.length, tpl: tpl.length, cosmos: cosmos.length,
  minor, normal: all.filter(t => t.tier === 'normal').length,
  important: all.filter(t => t.tier === 'important').length,
  payoff, cosmosPayoff,
  avg: (all.reduce((n, t) => n + chars(t.text), 0) / Math.max(1, all.length)).toFixed(1)
};
if (errors.length) {
  console.error(`V7 plot check failed (${errors.length} errors):`);
  errors.slice(0, 80).forEach(e => console.error('  ERROR ' + e));
  process.exit(1);
}
console.log('V7 plot check passed:', JSON.stringify(stats));
