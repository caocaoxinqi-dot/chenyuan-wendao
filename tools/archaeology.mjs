import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const blocks = [];
const re = /<(script|style)([^>]*)>([\s\S]*?)<\/\1>/g;
let m;
while ((m = re.exec(html))) {
  const attrs = m[2];
  const mod = (attrs.match(/data-v3-module="([^"]+)"/) || [])[1] || '';
  const start = m.index + m[1].length + attrs.length + 2;
  blocks.push({ tag: m[1], attrs, mod, start, end: start + m[3].length, body: m[3], bytes: Buffer.byteLength(m[0]) });
}

const allJs = blocks.filter(b => b.tag === 'script' && !b.attrs.includes('src=')).map(b => b.body).join('\n');
function wordCount(name) {
  return (allJs.match(new RegExp(`\\b${name.replace(/\$/g, '\\$')}\\b`, 'g')) || []).length;
}

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
await page.goto('file:///' + root.replace(/\\/g, '/') + '/index.html', { waitUntil: 'load' });
await page.waitForTimeout(400);
await page.evaluate(() => {
  document.querySelector('[data-v5="pickIntro"][data-id="intro_rain"]')?.click();
  document.getElementById('startGame')?.click();
});
await page.waitForTimeout(300);
await page.evaluate(async () => {
  for (const f of (window.V34Destiny ? V34Destiny.FEATURE_DEFS : [])) state.unlock40[f.id] = { at: 1 };
  for (const tab of ['mingtu', 'cult', 'renjian', 'bag']) {
    currentTab = tab;
    try { renderGame(); } catch (_) {}
  }
  for (const f of (window.V34Destiny ? V34Destiny.FEATURE_DEFS : [])) {
    try { V3.v4ui.openFeature(f.id); closeModal(); } catch (_) {}
  }
  try { if (window.openSettings) { openSettings(); closeModal(); } } catch (_) {}
  try { if (window.V5Plus) { V5Plus.openLifespanPanel(); closeModal(); V5Plus.openArchivePanel(); closeModal(); } } catch (_) {}
});
const cov = await cdp.send('Profiler.takePreciseCoverage');
await browser.close();

let totalDeadBytes = 0;
const report = [];
const lineStarts = [0];
for (let i = 0; i < html.length; i++) if (html[i] === '\n') lineStarts.push(i + 1);
for (const b of blocks) {
  let lo = 0, hi = lineStarts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= b.start) lo = mid; else hi = mid - 1; }
  b.startLine = lo;
  b.startCol = b.start - lineStarts[lo];
}
for (const b of blocks) {
  if (b.tag !== 'script' || b.attrs.includes('src=')) continue;
  const sc = (cov.result || []).find(s => s.url.startsWith('file:') && s.functions && s.functions.some(fn => fn.ranges && fn.ranges[0] && fn.ranges[0].startOffset >= b.start && fn.ranges[0].endOffset <= b.end));
  if (!sc) continue;
  const fnRanges = [];
  for (const fn of sc.functions || []) {
    const r = fn.ranges && fn.ranges[0];
    if (!r) continue;
    const localStart = Math.max(0, r.startOffset);
    const localEnd = Math.min(b.body.length, r.endOffset);
    const snip = b.body.slice(localStart, localStart + 80);
    const nm = fn.functionName || (snip.match(/function\s*([A-Za-z_$][\w$]*)/) || [])[1] || '';
    fnRanges.push({ start: localStart, end: localEnd, size: localEnd - localStart, count: r.count, name: nm });
  }
  const topFns = fnRanges.filter(f => f.name && b.body.slice(f.start, f.start + 30).startsWith('function'));
  const unexecuted = topFns.filter(f => f.count === 0);
  const zeroRef = topFns.filter(f => f.refs <= 1);
  const deadBytes = unexecuted.reduce((a, f) => a + f.size, 0);
  totalDeadBytes += deadBytes;
  report.push({ mod: b.mod || b.attrs.trim() || 'inline-core', bytes: b.bytes, topFns: topFns.length, unexecutedCount: unexecuted.length, unexecutedKB: +(deadBytes / 1024).toFixed(1), zeroRefKB: +(zeroRef.reduce((a, f) => a + f.size, 0) / 1024).toFixed(1), unexecuted: unexecuted.sort((a, c) => c.size - a.size).slice(0, 25).map(f => `${f.name}(${Math.round(f.size / 1024 * 10) / 10}k,ref${f.refs})`) });
}
console.log(JSON.stringify({ totalHtmlBytes: Buffer.byteLength(html), totalTopFnUnexecutedKB: +(totalDeadBytes / 1024).toFixed(1), report }, null, 2));
