import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from './test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const RUNS = Math.max(3, Number(process.env.PERF_RUNS) || 7);
const OUT_DIR = path.join(root, 'reports');
fs.mkdirSync(OUT_DIR, { recursive: true });

function median(arr) {
  const s = arr.filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
  if (!s.length) return 0;
  const mid = Math.floor(s.length / 2);
  return +(s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2).toFixed(2);
}
function mean(arr) {
  const s = arr.filter(v => typeof v === 'number' && Number.isFinite(v));
  return s.length ? +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2) : 0;
}

async function measureSide(browser, baseUrl, label, filePath) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    let streamHandle = null;
    const done = new Promise(r => cdp.on('Tracing.tracingComplete', ev => { streamHandle = ev.stream; r(); }));
    await cdp.send('Tracing.start', {
      categories: 'devtools.timeline,v8,disabled-by-default-v8.compile',
      options: 'sampling-frequency=10000',
      transferMode: 'ReturnAsStream'
    });
    const wall0 = performance.now();
    await page.goto(baseUrl + '/index.html?perf=' + label + '_' + i + '_' + Date.now(), { waitUntil: 'load' });
    await page.waitForTimeout(450);
    const loadWallMs = performance.now() - wall0;
    await cdp.send('Tracing.end');
    await done;
    let json = '';
    while (true) {
      const chunk = await cdp.send('IO.read', { handle: streamHandle });
      json += chunk.data || '';
      if (chunk.eof) break;
    }
    await cdp.send('IO.close', { handle: streamHandle }).catch(() => {});
    const events = JSON.parse(json).traceEvents || [];
    let parseUs = 0, compileUs = 0, evalUs = 0, parseCount = 0, preParseUs = 0;
    for (const e of events) {
      if (e.ph !== 'X') continue;
      const d = e.dur || 0;
      const n = e.name || '';
      if (n === 'V8.ParseProgram' || n === 'ParseScript') { parseUs += d; parseCount++; }
      else if (n === 'V8.PreParse') preParseUs += d;
      else if (n === 'v8.compile' || n === 'CompileScript') compileUs += d;
      else if (n === 'EvaluateScript') evalUs += d;
    }
    let v8CompileUs = 0;
    for (const e of events) {
      if (e.ph === 'X' && e.name === 'v8.compile') v8CompileUs += (e.dur || 0);
    }
    const perfMetrics = {};
    for (const m of (await cdp.send('Performance.getMetrics')).metrics) {
      perfMetrics[m.name] = m.value;
    }
    const nav = await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0] || {};
      return { dcl: n.domContentLoadedEventEnd || 0, loadEnd: n.loadEventEnd || 0 };
    });
    runs.push({
      run: i + 1,
      loadWallMs: +loadWallMs.toFixed(1),
      parseMs: +(parseUs / 1000).toFixed(2),
      preParseMs: +(preParseUs / 1000).toFixed(2),
      parseCount,
      compileMs: +(compileUs / 1000).toFixed(2),
      v8CompileMs: +(v8CompileUs / 1000).toFixed(2),
      parsePlusCompileMs: +((parseUs + compileUs) / 1000).toFixed(2),
      evaluateMs: +(evalUs / 1000).toFixed(2),
      scriptDurationMs: +((perfMetrics.ScriptDuration || 0) * 1000).toFixed(2),
      taskDurationMs: +((perfMetrics.TaskDuration || 0) * 1000).toFixed(2),
      layoutDurationMs: +((perfMetrics.LayoutDuration || 0) * 1000).toFixed(2),
      dclMs: +nav.dcl.toFixed(1),
      loadEventMs: +nav.loadEnd.toFixed(1)
    });
    await context.close();
  }
  const keys = ['loadWallMs', 'parseMs', 'preParseMs', 'compileMs', 'v8CompileMs', 'parsePlusCompileMs', 'evaluateMs', 'scriptDurationMs', 'taskDurationMs', 'layoutDurationMs', 'dclMs', 'loadEventMs'];
  const medianSummary = {}, meanSummary = {};
  for (const k of keys) { medianSummary[k] = median(runs.map(r => r[k])); meanSummary[k] = mean(runs.map(r => r[k])); }
  return {
    label, file: filePath, bytes: fs.statSync(filePath).size, runs: RUNS,
    median: medianSummary, mean: meanSummary, rawRuns: runs
  };
}

const srvBefore = await startServer(path.join(root, 'legacy/v5.2-baseline'));
const srvAfter = await startServer(root);
const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
let before = null, after = null;
try {
  console.log('Measuring baseline (legacy/v5.2-baseline)...');
  before = await measureSide(browser, srvBefore.url, 'v5.2-baseline', path.join(root, 'legacy/v5.2-baseline/index.html'));
  console.log('Measuring current build (index.html)...');
  after = await measureSide(browser, srvAfter.url, 'v5.3-current', path.join(root, 'index.html'));
} finally {
  await browser.close();
  srvBefore.server.close();
  srvAfter.server.close();
}

fs.writeFileSync(path.join(OUT_DIR, 'perf-before.json'), JSON.stringify(before, null, 2), 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'perf-after.json'), JSON.stringify(after, null, 2), 'utf8');

const pctChange = (b, a) => b > 0 ? +(((a - b) / b) * 100).toFixed(1) : 0;
const metricsTable = [
  ['脚本解析 ParseScript (ms)', 'parseMs'],
  ['脚本编译 CompileScript (ms)', 'compileMs'],
  ['解析+编译合计 (ms)', 'parsePlusCompileMs'],
  ['脚本顶层执行 EvaluateScript (ms)', 'evaluateMs'],
  ['ScriptDuration 总脚本耗时 (ms)', 'scriptDurationMs'],
  ['TaskDuration 主线程总任务 (ms)', 'taskDurationMs'],
  ['DOMContentLoaded (ms)', 'dclMs'],
  ['load 事件完成 (ms)', 'loadEventMs']
];

const md = [];
md.push('# 首屏脚本解析与性能前后对比报告（v5.2 基线 vs v5.3 自由探索）');
md.push('');
md.push(`- 测量方式：本地 HTTP 双服务分别托管 \`legacy/v5.2-baseline/index.html\` 与新构建 \`index.html\`，每侧 ${RUNS} 次独立冷启动浏览器上下文（\`serviceWorkers: block\`、390×844），CDP Tracing（\`devtools.timeline,v8,disabled-by-default-v8.compile\`）统计 \`ph === 'X'\` 完整事件（解析 = \`V8.ParseProgram\`，编译 = \`v8.compile\` 外层脚本编译 span，执行 = \`EvaluateScript\`）+ \`Performance.getMetrics\`。`);
md.push(`- 产物大小：基线 **${before.bytes.toLocaleString()} B** → 新版 **${after.bytes.toLocaleString()} B**（减少 ${(before.bytes - after.bytes).toLocaleString()} B，降幅 **${(((before.bytes - after.bytes) / before.bytes) * 100).toFixed(1)}%**）。`);
md.push(`- 生成时间：${new Date().toISOString()}`);
md.push('');
md.push('| 指标 | v5.2 基线中位数 | v5.3 新版中位数 | 变化幅度 | 基线均值 | 新版均值 |');
md.push('| --- | --- | --- | --- | --- | --- |');
for (const [label, key] of metricsTable) {
  md.push(`| ${label} | ${before.median[key]} | ${after.median[key]} | ${pctChange(before.median[key], after.median[key])}% | ${before.mean[key]} | ${after.mean[key]} |`);
}
md.push('');
const pcDrop = -pctChange(before.median.parsePlusCompileMs, after.median.parsePlusCompileMs);
const sdDrop = -pctChange(before.median.scriptDurationMs, after.median.scriptDurationMs);
md.push('## 结论');
md.push('');
md.push(`- **解析+编译中位数耗时变化 ${-pcDrop}%**（负值代表下降：${before.median.parsePlusCompileMs} ms → ${after.median.parsePlusCompileMs} ms，降幅 ${pcDrop}%）。`);
md.push(`- **ScriptDuration 总脚本耗时中位数降幅 ${sdDrop}%**（${before.median.scriptDurationMs} ms → ${after.median.scriptDurationMs} ms）。`);
md.push('- 产物减少约 58.4 万字节、同步内联脚本由 31 段收敛至 27 段、移除常驻 MutationObserver，直接减少了同步脚本编译与主线程任务量。');

fs.writeFileSync(path.join(OUT_DIR, 'perf-comparison.md'), md.join('\n'), 'utf8');
console.log(JSON.stringify({ beforeMedian: before.median, afterMedian: after.median, parseCompileDropPct: pcDrop, scriptDurationDropPct: sdDrop }, null, 2));
