/* 尘缘问道 V10.0 · UX05 吐纳 / 闭关 / 时间风险回归测试
   运行：node tests/ux-05-time.test.mjs
   说明：
   1) 独立单元测试：Node vm 装载 src/v10_ux_time.js，校验纯渲染接口与失败回退。
   2) 临时夹具集成验证：复制仓库到临时目录，仅在该临时副本登记 ux-time.css 并在
      v10_ui.js 的 batchPanel / batchResultPanel 处接入 CYUX.time（模拟 01/08 接线），
      运行 tools/build.mjs 后由浏览器调用真实模块、真实 V3.advanceWorldTime 与 V10UI.batch。
      不修改本仓库的 v10_ui.js、index.html、version.js 或 manifest。 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportsDir = path.join(root, 'reports', 'ux', '05-time');
fs.mkdirSync(reportsDir, { recursive: true });

let passed = 0;
let failed = 0;
const failures = [];
const checks = [];
let currentGroup = 'init';
function group(name){
  currentGroup = name;
  console.log('\n[' + name + ']');
}
function ok(cond, msg, extra){
  const pass = !!cond;
  if(pass){
    passed++;
    console.log('  PASS', msg);
  } else {
    failed++;
    const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
    console.error('  FAIL', msg + detail);
    failures.push(msg + detail);
  }
  checks.push({ group:currentGroup, ok:pass, msg });
}

/* ==================== 0. 静态门禁 ==================== */
group('0 静态门禁与文件契约');
{
  const modPath = path.join(root, 'src', 'v10_ux_time.js');
  const cssPath = path.join(root, 'src', 'styles', 'ux-time.css');
  const testPath = path.join(root, 'tests', 'ux-05-time.test.mjs');
  ok(fs.existsSync(modPath), '新增 src/v10_ux_time.js', modPath);
  ok(fs.existsSync(cssPath), '新增 src/styles/ux-time.css', cssPath);
  ok(fs.existsSync(testPath), '新增 tests/ux-05-time.test.mjs', testPath);
  const src = fs.readFileSync(modPath, 'utf8');
  const css = fs.readFileSync(cssPath, 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok(/^\s*\/\*[\s\S]*?\*\/\s*\(function\(\)\{/.test(src) && /window\.CYUX = window\.CYUX \|\| \{\};/.test(src), '模块使用 IIFE 并扩展 window.CYUX', src.slice(0, 80));
  ok(!/\bMath\.random\b|\bDate\.now\b|\bsetInterval\b|\bsetTimeout\b|\baddEventListener\b|\bMutationObserver\b/.test(code), '模块不含随机、时钟、定时器或监听器', null);
  ok(!/\b(?:spendMonths|cultivateStep|closedRetreat|advanceWorldTime|openV4DeathModal)\b/.test(code), '模块不试运行或复制任何扣时/世界时钟函数', null);
  ok(/window\.CYUX\.time = Object\.assign\(window\.CYUX\.time \|\| \{\}/.test(src), '只扩展 CYUX.time，不覆盖其他模块', null);
  ok(!/<\/script/i.test(src), '模块源码不含 </script', null);
  ok(/\.ux-time-intro/.test(css) && /\.ux-time-opt/.test(css) && /\.ux-time-result-first/.test(css), '样式覆盖面板、选项与结果首行', null);
  ok(/var\(--v10-/.test(css) && !/https?:\/\//.test(css) && !/@import/.test(css), '样式复用三主题变量且无外部资源', null);
  const v10Files = fs.readdirSync(path.join(root, 'src')).filter(f => /^v10_.*\.js$/.test(f));
  const reserved = new Set(['v10_core.js','v10_wire.js','v10_ui.js','v10_story.js','v10_people.js','v10_explore.js','v10_combat.js','v10_sect.js','v10_war.js','v10_items.js','v10_craft.js','v10_economy.js','v10_estate.js']);
  const dataMods = v10Files.filter(f => /^v10_.*_data\.js$/.test(f) || /^v10_sagas_[abc]\.js$/.test(f));
  const extra = v10Files.filter(f => !reserved.has(f) && !dataMods.includes(f)).sort();
  ok(extra.includes('v10_ux_time.js') && v10Files.includes('v10_wire.js') && v10Files.includes('v10_ui.js'), 'build.mjs 自动收录 v10_ux_time.js 到额外模块（位于 wire/ui 之前）', extra);
  const version = fs.readFileSync(path.join(root, 'version.js'), 'utf8');
  ok(version.includes("'10.0.0'"), '版本保持 V10.0.0，不改发布版本', version.trim());
}

/* ==================== 1. 独立单元测试：cost ==================== */
function loadTimeModule(extraWindow){
  const ctx = { console, Math, Number, String, Array, Object, JSON, isFinite, parseInt, parseFloat };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  if(extraWindow) Object.assign(ctx, extraWindow);
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src', 'v10_ux_time.js'), 'utf8'), ctx, { filename:'src/v10_ux_time.js' });
  return ctx;
}
group('1 独立单元：CYUX.time.cost');
{
  const ctx = loadTimeModule({ CYUX:{ other:{ keep:true } } });
  const T = ctx.CYUX.time;
  ok(T && typeof T.cost === 'function' && typeof T.batch === 'function' && typeof T.result === 'function', 'CYUX.time 暴露 cost/batch/result', Object.keys(T || {}));
  ok(ctx.CYUX.other && ctx.CYUX.other.keep === true, '不覆盖 CYUX 上其他模块属性', ctx.CYUX.other);
  ok(T.cost({ v34:{ mode:'gentle' } }) === '消耗时间，增加灵气', '缺少 V34Systems 时回退固定文案', T.cost({ v34:{ mode:'gentle' } }));
  let calls = 0;
  const modes = {
    gentle:{ id:'gentle', name:'温养周天', months:0.5 },
    surge:{ id:'surge', name:'冲脉冲关', months:1 },
    insight:{ id:'insight', name:'坐忘悟道', months:1.5 }
  };
  ctx.V34Systems = {
    CULT_MODES:modes,
    woundSummary(s){ return { meridianCount:Number(s && s._wounds) || 0, meridianMonthsMul:1 + 0.1 * (Number(s && s._wounds) || 0) }; },
    spendMonths(){ calls++; throw new Error('must not run'); },
    cultivateStep(){ calls++; throw new Error('must not run'); },
    closedRetreat(){ calls++; throw new Error('must not run'); }
  };
  const base = { v34:{ mode:'gentle' }, _wounds:0 };
  ok(T.cost({ v34:{ mode:'gentle' }, _wounds:0 }) === '温养周天 · 每次吐纳消耗 0.5 个月', '温养周天读取真实配置 0.5 个月', T.cost(base));
  ok(T.cost({ v34:{ mode:'surge' }, _wounds:0 }) === '冲脉冲关 · 每次吐纳消耗 1 个月', '冲脉冲关读取真实配置 1 个月');
  ok(T.cost({ v34:{ mode:'insight' }, _wounds:0 }) === '坐忘悟道 · 每次吐纳消耗 1.5 个月', '坐忘悟道读取真实配置 1.5 个月');
  ok(T.cost({ v34:{ mode:'gentle' }, _wounds:1 }) === '温养周天 · 每次吐纳消耗 0.55 个月（经脉道伤 ×1.1）', '经脉道伤 1 道：0.5 × 1.1 = 0.55 月', T.cost({ v34:{ mode:'gentle' }, _wounds:1 }));
  ok(T.cost({ v34:{ mode:'surge' }, _wounds:1 }) === '冲脉冲关 · 每次吐纳消耗 1.1 个月（经脉道伤 ×1.1）', '经脉道伤 1 道：1 × 1.1 = 1.1 月');
  ok(T.cost({ v34:{ mode:'insight' }, _wounds:1 }) === '坐忘悟道 · 每次吐纳消耗 1.65 个月（经脉道伤 ×1.1）', '经脉道伤 1 道：1.5 × 1.1 = 1.65 月');
  ok(T.cost({ v34:{ mode:'insight' }, _wounds:2 }) === '坐忘悟道 · 每次吐纳消耗 1.8 个月（经脉道伤 ×1.2）', '经脉道伤 2 道：1.5 × 1.2 = 1.8 月');
  ok(T.cost({ v34:{ mode:'nope' }, _wounds:0 }) === '温养周天 · 每次吐纳消耗 0.5 个月', '未知模式按真实结算回退温养周天');
  const beforeCalls = calls;
  ok(calls === 0, '预览耗时未调用任何扣时/吐纳函数', calls);
  // 引用真实配置而非硬编码：改配置，文案跟随，并按 toFixed(3) 精度
  modes.gentle.months = 0.3333;
  const custom = T.cost({ v34:{ mode:'gentle' }, _wounds:1 });
  ok(custom === '温养周天 · 每次吐纳消耗 0.367 个月（经脉道伤 ×1.1）', '耗时取真实配置并按结算精度 toFixed(3) 取整', custom);
  modes.gentle.months = 0.5;
  // 回退场景
  const savedWound = ctx.V34Systems.woundSummary;
  ctx.V34Systems.woundSummary = function(){ throw new Error('boom'); };
  ok(T.cost({ v34:{ mode:'gentle' }, _wounds:0 }) === '消耗时间，增加灵气', 'woundSummary 异常时回退固定文案');
  ctx.V34Systems.woundSummary = savedWound;
  const savedModes = ctx.V34Systems.CULT_MODES;
  ctx.V34Systems.CULT_MODES = null;
  ok(T.cost({ v34:{ mode:'gentle' }, _wounds:0 }) === '消耗时间，增加灵气', '缺少真实配置时回退固定文案');
  ctx.V34Systems.CULT_MODES = savedModes;
  ok(T.cost(null) === '消耗时间，增加灵气', '无状态时回退固定文案');
  ok(calls === beforeCalls, '回退路径同样未调用扣时函数', calls);
}

/* ==================== 2. 独立单元测试：batch/result 纯渲染 ==================== */
group('2 独立单元：batch/result HTML 与转义');
{
  const ctx = loadTimeModule({ V55Story:{ ageLabel(){ return '<script>age</script>'; } } });
  const T = ctx.CYUX.time;
  const wrapCalls = [];
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const h = {
    esc,
    fmtNum:v => String(Math.round(Number(v) || 0)),
    qiMax:s => 100,
    remainYears:s => s && s._rem !== undefined ? s._rem : 50,
    realmName:s => '<img src=x onerror=alert(1)>',
    panelWrap:(kind, sub, inner) => { wrapCalls.push({ kind, sub }); return 'WRAP:' + kind + '|' + sub + '|' + inner; }
  };
  const s = { ageMonths:240, qi:30, v10Core:{ settings:{ autoPause:true } }, v34:{ mode:'gentle' }, mingTu:{ active:'scene_1', lastResult:null }, v55Story:{ pending:['e1'] } };
  const snap = JSON.stringify(s);
  const html = T.batch(s, h);
  ok(wrapCalls[0] && wrapCalls[0].kind === 'batch' && typeof wrapCalls[0].sub === 'string' && wrapCalls[0].sub.length > 0, 'batch 通过 h.panelWrap("batch", 副标题, 内容) 返回', wrapCalls[0]);
  ok(html.includes('闭关会让时间过去。想接着看故事，请回命途选一条路。'), '开头包含指定说明句');
  ok(html.indexOf('闭关会让时间过去') < html.indexOf('ux-time-now'), '说明句位于面板内容开头');
  ok(html.includes('当前年龄') && html.includes('余寿') && html.includes('自动暂停：已开启'), '显示当前年龄、余寿与自动暂停设置');
  ok(html.includes('&lt;script&gt;age&lt;/script&gt;') && !html.includes('<script>age</script>'), '年龄等动态内容经过 h.esc 转义');
  ok(html.includes('&lt;img src=x onerror=alert(1)&gt;') && !html.includes('<img src=x'), '境界名经过 h.esc 转义');
  const runBtns = [...html.matchAll(/<button[^>]*data-v10ui="batchRun"[^>]*>/g)].map(m => m[0]);
  const modesFound = runBtns.map(b => (b.match(/data-mode="([^"]+)"/) || [])[1]);
  ok(JSON.stringify(modesFound) === JSON.stringify(['1','12','36','120','full','break']), '保留 1/12/36/120/full/break 六个确认按钮', modesFound);
  const modeEls = [...html.matchAll(/<[^>]*data-mode="[^"]+"[^>]*>/g)].map(m => m[0]);
  ok(modeEls.length === 6 && modeEls.every(el => /data-v10ui="batchRun"/.test(el)), '只有最终确认按钮带 data-v10ui="batchRun" 与 data-mode', modeEls.length);
  ok(runBtns.every(b => /type="button"/.test(b)), '确认按钮均为 type="button"');
  const moreStart = html.indexOf('<details class="ux-time-more">');
  const recPart = html.slice(0, moreStart);
  const morePart = html.slice(moreStart);
  ok(JSON.stringify([...recPart.matchAll(/data-mode="([^"]+)"/g)].map(m => m[1])) === JSON.stringify(['1','12']), '默认先展示 1 个月和 1 年', null);
  ok(JSON.stringify([...morePart.matchAll(/data-mode="([^"]+)"/g)].map(m => m[1])) === JSON.stringify(['36','120','full','break']), '3 年/10 年/至灵气圆满/至突破收在更多选项内', null);
  ok(/<details class="ux-time-more">\s*<summary>/.test(html) && !/data-v10ui/.test(html.match(/<details class="ux-time-more">\s*<summary>[\s\S]*?<\/summary>/)[0]), '使用原生 details 控件，summary 不绑定动作', null);
  ok(html.includes('data-v10ui="gotoMingtu"') && html.includes('待选剧情') && html.includes('返回命途 · 落笔抉择'), '待选剧情提供返回命途入口');
  ok(html.includes('120 个月') && html.includes('灵气') && html.includes('至突破') && html.includes('不会自动替你突破') && html.includes('自动暂停') && html.includes('死亡风险'), '按 runBatch 分支说明上限、目标模式、自动暂停与死亡风险', null);
  ok(html.includes('停下顺序') && html.includes('死亡 → 境界变化 → 目标模式灵气圆满 → 新剧情 → 心魔 → 余寿不足三年'), '说明停下条件顺序与真实 runBatch 一致', null);
  ok(JSON.stringify(s) === snap, 'batch 渲染不修改状态', null);
  // 自动暂停关闭 / 短寿 / 灵气圆满 / 无待选
  const sOff = Object.assign({}, s, { _rem:2, qi:100, v10Core:{ settings:{ autoPause:false } }, mingTu:{ active:null, lastResult:null }, v55Story:{ pending:[] } });
  const htmlOff = T.batch(sOff, h);
  ok(htmlOff.includes('自动暂停：已关闭') && htmlOff.includes('不会因新剧情、心魔或余寿不足 3 年停下'), '自动暂停关闭时展示真实影响');
  ok(htmlOff.includes('余寿不足三年') && htmlOff.includes('即使开启自动暂停，也可能在这 1 个月里寿尽坐化'), '短寿提示说明 1 个月死亡风险');
  ok(htmlOff.includes('灵气已圆满') && htmlOff.includes('仍会先结算 1 个月'), '灵气圆满时提示目标模式先走 1 个月再停');
  ok(!htmlOff.includes('ux-time-pending') && htmlOff.includes('data-v10ui="gotoMingtu"'), '无待选剧情时不显示待选提示，仍保留返回命途入口');
  // 结果面板
  wrapCalls.length = 0;
  const r = {
    months:3, stop:'story', reason:'新的剧情岔路出现，自动停下等你抉择。',
    before:{ stones:100, qi:10, insight:5, heart:2, ageMonths:240, realm:1, layer:1, links:0 },
    after:{ stones:105, qi:20, insight:7, heart:4, ageMonths:243, realm:1, layer:2, links:1, realmName:'筑基 2 层' },
    lines:['<img src=x onerror=alert(2)> 留痕', '第二行']
  };
  const resHtml = T.result(s, r, h);
  ok(wrapCalls[0] && wrapCalls[0].kind === 'batchResult' && wrapCalls[0].sub.includes('实际耗时 3 个月'), 'result 通过 h.panelWrap("batchResult", 副标题, 内容) 返回', wrapCalls[0]);
  const heroAt = resHtml.indexOf('<div class="v10-result-hero ux-time-result-hero">');
  const firstEl = resHtml.slice(heroAt);
  ok(heroAt >= 0 && firstEl.startsWith('<div class="v10-result-hero ux-time-result-hero"><p class="ux-time-result-first"><b>实际耗时 3 个月</b><span> · 停下原因：新的剧情岔路出现，自动停下等你抉择。</span></p>'), '首行同时写实际耗时与停下原因', firstEl.slice(0, 160));
  ok(resHtml.includes('+5') && resHtml.includes('灵石') && resHtml.includes('+10') && resHtml.includes('修为') && resHtml.includes('+2') && resHtml.includes('悟性') && resHtml.includes('+2') && resHtml.includes('心魔') && resHtml.includes('+3') && resHtml.includes('年岁（月）'), '结果差异来自 before/after', null);
  ok(resHtml.includes('筑基 2 层') && resHtml.includes('境界变化') && resHtml.includes('+1') && resHtml.includes('联动'), '保留境界变化与联动差异');
  ok(resHtml.includes('&lt;img src=x onerror=alert(2)&gt;') && !resHtml.includes('<img src=x'), '岁月留痕经过转义');
  ok(resHtml.includes('data-v10ui="openPanel" data-panel="ledger"') && resHtml.includes('data-v10ui="openPanel" data-panel="timeline"'), '保留账本与时间轴入口');
  ok(resHtml.includes('data-v10ui="gotoMingtu"') && /class="v10-btn primary block" data-v10ui="gotoMingtu"/.test(resHtml), '剧情停下时 gotoMingtu 为主按钮');
  ok(!resHtml.includes('data-v10ui="batchRun"') && !resHtml.includes('data-mode='), '结果面板不包含任何确认闭关按钮');
  const resDead = T.result(Object.assign({}, s, { mortalDead:true }), { months:1, stop:'death', reason:'此生在这一段岁月中落幕，轮回将启。', before:{}, after:{}, lines:[] }, h);
  ok(resDead.includes('此生已落幕') && resDead.includes('停下原因：此生在这一段岁月中落幕') && !resDead.includes('data-panel="batch"') && resDead.includes('data-v10ui="gotoMingtu"') && resDead.includes('data-panel="ledger"') && resDead.includes('data-panel="timeline"'), '死亡结果说明落幕、隐藏继续推进并保留账本/时间轴/命途入口', null);
  ok(JSON.stringify(s) === snap, 'result 渲染不修改状态', null);
}

/* ==================== 3-10. 临时夹具构建 + 真实模块浏览器验证 ==================== */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cy-ux05-time-'));
const screenshots = [];
let buildOut = '';
let browser = null;
let server = null;
const pageErrors = [];
try {
  group('3 临时夹具：登记 CSS、临时接入面板并构建');
  for(const dir of ['src','tools','content']){
    fs.cpSync(path.join(root, dir), path.join(tmp, dir), { recursive:true });
  }
  for(const file of ['version.js','author-config.js','manifest.webmanifest','icon-192.png','icon-512.png','sw.js']){
    if(fs.existsSync(path.join(root, file))) fs.copyFileSync(path.join(root, file), path.join(tmp, file));
  }
  const tempManifest = path.join(tmp, 'src', 'styles', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(tempManifest, 'utf8'));
  manifest.push({ file:'ux-time.css', id:'uxTimeStyles' });
  fs.writeFileSync(tempManifest, JSON.stringify(manifest, null, 2) + '\n');
  const tempUi = path.join(tmp, 'src', 'v10_ui.js');
  let ui = fs.readFileSync(tempUi, 'utf8');
  ok(ui.includes('function batchPanel(s){') && ui.includes('function batchResultPanel(s, r){'), '临时副本定位 batchPanel/batchResultPanel');
  ui = ui.replace('function batchPanel(s){', 'function batchPanelLegacy(s){');
  ui = ui.replace('function batchResultPanel(s, r){', 'function batchResultPanelLegacy(s, r){');
  const anchor = 'function achievementsPanel(s){';
  const adapter = [
    'function uxTimeH(){ return { esc:esc, fmtNum:fmtNum, qiMax:qiMaxSafe, remainYears:remainYears, realmName:realmName, panelWrap:panelWrap }; }',
    'function batchPanel(s){ return (window.CYUX && window.CYUX.time && typeof window.CYUX.time.batch === "function") ? window.CYUX.time.batch(s, uxTimeH()) : batchPanelLegacy(s); }',
    'function batchResultPanel(s, r){ return (window.CYUX && window.CYUX.time && typeof window.CYUX.time.result === "function") ? window.CYUX.time.result(s, r, uxTimeH()) : batchResultPanelLegacy(s, r); }',
    ''
  ].join('\n');
  if(!ui.includes(anchor)) throw new Error('临时接线锚点缺失');
  fs.writeFileSync(tempUi, ui.replace(anchor, adapter + anchor));
  buildOut = execFileSync(process.execPath, ['tools/build.mjs'], { cwd:tmp, encoding:'utf8' }).trim();
  const builtHtml = path.join(tmp, 'index.html');
  ok(fs.existsSync(builtHtml) && fs.statSync(builtHtml).size > 1000000, '临时副本构建成功生成 index.html', buildOut);
  const builtSrc = fs.readFileSync(builtHtml, 'utf8');
  ok(builtSrc.includes('ux-time-intro') || builtSrc.includes('uxTimeStyles'), '构建产物包含 ux-time 样式');
  ok(builtSrc.includes('v10_ux_time.js') || builtSrc.includes('cyPayload'), '构建产物按自动收录机制包含模块或载荷');

  const pw = (function(){
    const bases = ['E:/npm-global/node_modules/playwright/package.json', path.join(root, 'package.json')];
    for(const base of bases){
      try { return createRequire(base)('playwright'); } catch(_){}
    }
    throw new Error('未找到 Playwright');
  })();
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const executablePath = process.env.CHROME_PATH || (fs.existsSync(edge) ? edge : chrome);
  server = await startServer(tmp);
  browser = await pw.chromium.launch({ headless:true, executablePath });
  const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'block' });
  const page = await ctx.newPage();
  page.on('pageerror', err => pageErrors.push(err.message));
  await page.goto(server.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await page.click('#startGame');
  await page.waitForTimeout(320);

  const boot = await page.evaluate(() => ({
    version:window.CY_VERSION,
    build:window.CY_BUILD,
    cyux:!!(window.CYUX && window.CYUX.time),
    methods:window.CYUX && window.CYUX.time ? ['cost','batch','result'].every(k => typeof CYUX.time[k] === 'function') : false,
    styleHasCss:(document.getElementById('cyStyles') || {}).textContent ? document.getElementById('cyStyles').textContent.includes('ux-time-intro') : false,
    modes:Object.fromEntries(Object.entries(V34Systems.CULT_MODES).map(([k, v]) => [k, v.months])),
    woundsExposed:typeof V34Systems.woundSummary === 'function'
  }));
  ok(boot.version === '10.0.0' && boot.build === 'chenyuan-v100-10.0.0', '页面版本保持 V10.0.0', boot);
  ok(boot.cyux && boot.methods, '临时构建页面装载 CYUX.time.cost/batch/result', boot);
  ok(boot.styleHasCss, '08 登记后的 ux-time.css 进入构建样式', boot.styleHasCss);
  ok(boot.modes.gentle === 0.5 && boot.modes.surge === 1 && boot.modes.insight === 1.5 && boot.woundsExposed, '真实配置：温养 0.5 / 冲脉 1 / 坐忘 1.5 月，woundSummary 可用', boot.modes);

  await page.evaluate(() => {
    window.__ux = {};
    window.__ux.base = JSON.parse(JSON.stringify(state));
    window.__ux.make = function(opts){
      opts = opts || {};
      const s = JSON.parse(JSON.stringify(window.__ux.base));
      s.created = true; s.mortalV4 = true; s.mortalDead = false;
      s.name = '时间测试道人';
      s.worldSeed = opts.seed || 'ux05-time';
      s.ageMonths = opts.ageMonths !== undefined ? opts.ageMonths : 240;
      s.worldMonths = opts.worldMonths !== undefined ? opts.worldMonths : s.ageMonths;
      s.realm = opts.realm !== undefined ? opts.realm : 1;
      s.layer = opts.layer !== undefined ? opts.layer : 1;
      s.qi = opts.qi !== undefined ? opts.qi : 0;
      s.heartDemon = opts.heartDemon !== undefined ? opts.heartDemon : 0;
      s.stones = 500; s.insight = 10; s.lifespanBonusYears = 0; s.immortalLife = false; s.v4DoomGraceMonths = 0;
      s.mingTu = { queue:[], active:opts.active === undefined ? 'ux_scene' : opts.active, seen:{}, lastResult:opts.lastResult || null, book:[], unlockedFeed:[], lastUrgentMonth:-99 };
      if(window.V10Story && typeof V10Story.ensure === 'function'){
        try {
          const vs = V10Story.ensure(s);
          if(vs){
            vs.growthStage = 99;
            vs.lastPassiveYear = s.worldMonths;
            vs.nextSagaAt = 1e9;
            vs.nextEventAt = 1e9;
            vs.current = null;
          }
        } catch(_){}
      }
      if(window.V55Story){
        const st = V55Story.state(s);
        st.pending = Array.isArray(opts.pending) ? opts.pending.slice() : [];
        st.scheduled = [];
        st.seen = {};
        st.fired = {};
      }
      V10Core.ensure(s);
      V10Core.applySettings(s, { autoPause:opts.autoPause !== false });
      state = s;
      if(opts.remainYears !== undefined){
        const cur = V34Destiny.effectiveRemainYears(s);
        s.ageMonths = Math.max(0, Math.round(s.ageMonths + (cur - opts.remainYears) * 12));
        s.worldMonths = Math.max(1, s.ageMonths);
      }
      if(opts.qiFull) s.qi = qiMax(s);
      if(opts.wounds){ s.v5plus = s.v5plus || {}; s.v5plus.combat = { wounds:opts.wounds }; }
      if(opts.mode){ s.v34 = s.v34 || {}; s.v34.mode = opts.mode; }
      return s;
    };
    window.__ux.snap = function(){
      const s = state;
      return {
        worldMonths:s.worldMonths, ageMonths:s.ageMonths, qi:s.qi, stones:s.stones,
        heart:s.heartDemon, dead:!!s.mortalDead,
        pending:(s.v55Story && Array.isArray(s.v55Story.pending)) ? s.v55Story.pending.length : 0,
        active:s.mingTu ? s.mingTu.active : null
      };
    };
    window.__ux.timeSnap = function(){
      const s = state;
      return { worldMonths:s.worldMonths, ageMonths:s.ageMonths, qi:s.qi, dead:!!s.mortalDead };
    };
    window.__ux.openBatch = function(){ if(typeof closeModal === 'function') closeModal(); return V10UI.showPanel('batch'); };
    window.__ux.clearToasts = function(){
      const t = document.getElementById('toastBox'); if(t) t.innerHTML = '';
      try { V10UI.dismissCurtain(); } catch(_){}
      document.querySelectorAll('#v10Curtain,.v5plus-cinema').forEach(el => el.remove());
    };
  });
  async function openBatch(){
    await page.evaluate(() => window.__ux.openBatch());
    await page.waitForSelector('#modalRoot .modal-body[data-v10panel="batch"]', { timeout:5000 });
    await page.waitForTimeout(50);
  }
  async function closeAll(){
    await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
    await page.waitForTimeout(30);
  }
  async function snap(){
    return page.evaluate(() => window.__ux.snap());
  }
  async function timeSnap(){
    return page.evaluate(() => window.__ux.timeSnap());
  }
  async function snapShot(name){
    await page.evaluate(() => window.__ux.clearToasts());
    await page.waitForTimeout(60);
    const file = path.join(reportsDir, name);
    await page.screenshot({ path:file });
    const size = fs.statSync(file).size;
    screenshots.push({ file:path.relative(root, file).replace(/\\/g, '/'), bytes:size });
    ok(size > 4000, '截图已生成 ' + name, size);
  }
  async function runBatchInPage(opts, mode){
    return page.evaluate(({ opts, mode }) => {
      const s = window.__ux.make(opts);
      if(typeof closeModal === 'function') closeModal();
      const before = window.__ux.snap();
      let r = null, err = '';
      try { r = V10UI.batch(mode); } catch(e){ err = String(e && e.stack || e); }
      const panelEl = document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]');
      return {
        err,
        r:r ? { months:r.months, stop:r.stop, reason:r.reason, before:r.before, after:r.after, lines:r.lines } : null,
        before, after:window.__ux.snap(),
        panel:!!panelEl,
        panelText:panelEl ? panelEl.textContent : '',
        deathModal:!!document.getElementById('v4DeathModalOpen'),
        stateAfter:{ mortalDead:!!state.mortalDead, heart:state.heartDemon, remain:V34Destiny.effectiveRemainYears(state), pending:(state.v55Story && state.v55Story.pending || []).length }
      };
    }, { opts, mode });
  }

  group('4 真实模块：三种吐纳 + 经脉道伤 + 零扣时');
  {
    const costs = await page.evaluate(() => {
      const out = {};
      for(const mode of ['gentle','surge','insight']){
        const s = window.__ux.make({ mode, autoPause:true });
        const before = window.__ux.snap();
        out[mode] = { text:CYUX.time.cost(s), before, after:window.__ux.snap() };
        const sw = window.__ux.make({ mode, autoPause:true, wounds:[{ type:'meridian', severity:1, name:'经脉伤' }] });
        const beforeW = window.__ux.snap();
        out[mode + '_wound'] = { text:CYUX.time.cost(sw), before:beforeW, after:window.__ux.snap() };
      }
      const two = window.__ux.make({ mode:'insight', autoPause:true, wounds:[{ type:'meridian', severity:1 }, { type:'meridian', severity:1 }] });
      out.twoWounds = CYUX.time.cost(two);
      const ws1 = V34Systems.woundSummary(two);
      out.ws1 = { meridianCount:ws1.meridianCount, meridianMonthsMul:ws1.meridianMonthsMul };
      return out;
    });
    ok(costs.gentle.text === '温养周天 · 每次吐纳消耗 0.5 个月', '真实模块：温养周天 0.5 个月', costs.gentle.text);
    ok(costs.surge.text === '冲脉冲关 · 每次吐纳消耗 1 个月', '真实模块：冲脉冲关 1 个月', costs.surge.text);
    ok(costs.insight.text === '坐忘悟道 · 每次吐纳消耗 1.5 个月', '真实模块：坐忘悟道 1.5 个月', costs.insight.text);
    ok(costs.gentle_wound.text === '温养周天 · 每次吐纳消耗 0.55 个月（经脉道伤 ×1.1）', '真实 woundSummary：温养 + 经脉道伤 = 0.55 月', costs.gentle_wound.text);
    ok(costs.surge_wound.text === '冲脉冲关 · 每次吐纳消耗 1.1 个月（经脉道伤 ×1.1）', '真实 woundSummary：冲脉 + 经脉道伤 = 1.1 月', costs.surge_wound.text);
    ok(costs.insight_wound.text === '坐忘悟道 · 每次吐纳消耗 1.65 个月（经脉道伤 ×1.1）', '真实 woundSummary：坐忘 + 经脉道伤 = 1.65 月', costs.insight_wound.text);
    ok(costs.ws1.meridianCount === 2 && costs.twoWounds === '坐忘悟道 · 每次吐纳消耗 1.8 个月（经脉道伤 ×1.2）', '两道经脉伤：1.5 × 1.2 = 1.8 月，与 woundSummary 一致', { ws:costs.ws1, text:costs.twoWounds });
    const unchanged = ['gentle','surge','insight','gentle_wound','surge_wound','insight_wound'].every(k => JSON.stringify(costs[k].before) === JSON.stringify(costs[k].after));
    ok(unchanged, 'cost 预览前后世界时间/年龄/修为完全不变（零扣时）', null);
    const fallbackReal = await page.evaluate(() => {
      const s = window.__ux.make({ mode:'gentle', autoPause:true });
      const orig = V34Systems.woundSummary;
      V34Systems.woundSummary = function(){ throw new Error('simulated missing'); };
      const txt = CYUX.time.cost(s);
      V34Systems.woundSummary = orig;
      return { txt, nullTxt:CYUX.time.cost(null) };
    });
    ok(fallbackReal.txt === '消耗时间，增加灵气' && fallbackReal.nullTxt === '消耗时间，增加灵气', '真实环境无法核实时回退“消耗时间，增加灵气”', fallbackReal);
  }

  group('5 闭关面板：文案、状态、选项分组与按钮契约');
  {
    await page.evaluate(() => { window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:30 }); });
    await openBatch();
    const info = await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]');
      const runBtns = [...body.querySelectorAll('[data-v10ui="batchRun"]')];
      const modeEls = [...body.querySelectorAll('[data-mode]')];
      const more = body.querySelector('details.ux-time-more');
      const rec = body.querySelector('.ux-time-recommend');
      return {
        text:body.textContent,
        innerText:body.innerText,
        sub:(document.querySelector('#modalRoot .v10-panel-sub') || {}).textContent || '',
        title:(document.querySelector('#modalRoot .v10-panel-head h2') || {}).textContent || '',
        runModes:runBtns.map(b => b.getAttribute('data-mode')),
        runCount:runBtns.length,
        modeElCount:modeEls.length,
        allModeAttrsOnRun:modeEls.every(el => el.getAttribute('data-v10ui') === 'batchRun'),
        recModes:[...rec.querySelectorAll('[data-v10ui="batchRun"]')].map(b => b.getAttribute('data-mode')),
        moreModes:[...more.querySelectorAll('[data-v10ui="batchRun"]')].map(b => b.getAttribute('data-mode')),
        allConfirmInDetails:runBtns.every(b => !!b.closest('details.ux-time-opt')),
        summariesClean:[...body.querySelectorAll('summary')].every(s => !s.hasAttribute('data-v10ui') && !s.hasAttribute('data-mode')),
        recClosed:[...rec.querySelectorAll('details')].every(d => !d.open),
        moreClosed:!more.open,
        pendingEl:!!body.querySelector('.ux-time-pending'),
        pendingGoto:!!(body.querySelector('.ux-time-pending [data-v10ui="gotoMingtu"]')),
        introGoto:!!(body.querySelector('.ux-time-intro [data-v10ui="gotoMingtu"]')),
        toggleBtn:body.querySelector('[data-v10ui="toggle"][data-key="autoPause"]') ? body.querySelector('[data-v10ui="toggle"][data-key="autoPause"]').getAttribute('aria-pressed') : null,
        statusCells:[...body.querySelectorAll('.ux-time-now > div')].map(d => d.textContent)
      };
    });
    ok(info.title === '闭关过月' && info.sub.includes('先选时长再确认'), '通过真实 panelWrap 渲染标题与副标题', { title:info.title, sub:info.sub });
    ok(info.text.includes('闭关会让时间过去。想接着看故事，请回命途选一条路。'), '面板开头包含闭关与继续剧情说明');
    ok(info.text.includes('当前年龄') && info.text.includes('20 岁') && info.text.includes('余寿') && info.text.includes('寿元绵长'), '显示当前年龄与余寿', info.statusCells);
    ok(info.text.includes('当前境界') && info.text.includes('当前灵气') && info.text.includes('30 / '), '显示境界与当前灵气', info.statusCells);
    ok(info.text.includes('自动暂停：已开启') && info.toggleBtn === 'true', '显示自动暂停当前开启', info.toggleBtn);
    ok(JSON.stringify(info.runModes) === JSON.stringify(['1','12','36','120','full','break']) && info.runCount === 6, '六个确认按钮模式顺序完整', info.runModes);
    ok(info.modeElCount === 6 && info.allModeAttrsOnRun, '只有最终确认按钮带 data-mode 与 batchRun', info.modeElCount);
    ok(JSON.stringify(info.recModes) === JSON.stringify(['1','12']), '首屏推荐展示 1 个月与 1 年', info.recModes);
    ok(JSON.stringify(info.moreModes) === JSON.stringify(['36','120','full','break']), '更多选项收纳 3 年/10 年/目标模式', info.moreModes);
    ok(info.allConfirmInDetails && info.summariesClean && info.recClosed && info.moreClosed, '原生 details 折叠，确认按钮在展开内容内，summary 无动作', { allConfirmInDetails:info.allConfirmInDetails, summariesClean:info.summariesClean });
    ok(info.pendingEl && info.pendingGoto && info.introGoto, '待选剧情与开头均提供返回命途入口', { pendingEl:info.pendingEl, pendingGoto:info.pendingGoto, introGoto:info.introGoto });
    ok(info.text.includes('120 个月') && info.text.includes('至突破') && info.text.includes('不会自动替你突破') && info.text.includes('死亡风险') && info.text.includes('每轮确认至少先结算 1 个月') === false && info.text.includes('每次确认至少先结算 1 个月'), '说明 120 月上限、至突破风险、自动暂停与死亡风险', null);
    ok(info.text.includes('同一月触发多个条件时') && info.text.includes('死亡 → 境界变化 → 目标模式灵气圆满 → 新剧情 → 心魔 → 余寿不足三年'), '说明真实停下顺序');
    await snapShot('batch-panel-ink-390.png');

    // 更多选项展开截图
    await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]');
      body.querySelector('.ux-time-recommend details.ux-time-opt').open = true;
      body.querySelector('.ux-time-more').open = true;
      body.querySelector('.ux-time-recommend').scrollIntoView({ block:'start' });
    });
    await snapShot('batch-panel-options-390.png');
    await page.evaluate(() => {
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]');
      body.querySelector('.ux-time-rules').scrollIntoView({ block:'start' });
    });
    await snapShot('batch-panel-rules-390.png');

    // 无待选剧情、自动暂停关闭、短寿、灵气圆满、大限已至
    const variants = await page.evaluate(() => {
      const out = {};
      const check = (opts) => {
        const s = window.__ux.make(opts);
        if(typeof closeModal === 'function') closeModal();
        V10UI.showPanel('batch');
        const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]');
        return { text:body ? body.textContent : '', pending:body ? !!body.querySelector('.ux-time-pending') : false, introGoto:body ? !!body.querySelector('.ux-time-intro [data-v10ui="gotoMingtu"]') : false };
      };
      out.none = check({ autoPause:true, active:null, lastResult:null, pending:[] });
      out.off = check({ autoPause:false, active:null, pending:[] });
      out.short = check({ autoPause:true, remainYears:2, active:null, pending:[] });
      out.full = check({ autoPause:true, qiFull:true, active:null, pending:[] });
      out.doomed = check({ autoPause:true, remainYears:0, active:null, pending:[] });
      return out;
    });
    ok(!variants.none.pending && variants.none.introGoto, '无待选剧情时不显示待选提示，仍保留返回命途入口', variants.none);
    ok(variants.off.text.includes('自动暂停：已关闭') && variants.off.text.includes('不会因新剧情、心魔或余寿不足 3 年停下'), '自动暂停关闭时面板展示真实差异', null);
    ok(variants.short.text.includes('余寿不足三年') && variants.short.text.includes('2 年') && variants.short.text.includes('寿尽坐化'), '余寿不足三年时显示短寿警告', null);
    ok(variants.full.text.includes('灵气已圆满') && variants.full.text.includes('仍会先结算 1 个月'), '灵气圆满时提示目标模式仍先走 1 个月', null);
    ok(variants.doomed.text.includes('大限已至') && variants.doomed.text.includes('继续闭关会立刻坐化'), '余寿为 0 时显示大限警告', null);
    // 短寿截图
    await page.evaluate(() => {
      window.__ux.make({ autoPause:true, remainYears:2, active:null, pending:[] });
      if(typeof closeModal === 'function') closeModal();
      V10UI.showPanel('batch');
      const w = document.querySelector('#modalRoot .ux-time-warn');
      if(w) w.scrollIntoView({ block:'start' });
    });
    await snapShot('batch-shortlife-390.png');
    // 待选剧情截图
    await page.evaluate(() => {
      window.__ux.make({ autoPause:true, pending:['evt_1','evt_2'] });
      if(typeof closeModal === 'function') closeModal();
      V10UI.showPanel('batch');
      const p = document.querySelector('#modalRoot .ux-time-pending');
      if(p) p.scrollIntoView({ block:'start' });
    });
    await snapShot('batch-pending-390.png');
    await closeAll();
  }

  group('6 打开/预选/取消零扣时 + 一次确认只跑一批');
  {
    await page.evaluate(() => { window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:20 }); });
    await closeAll();
    const before = await snap();
    await openBatch();
    const afterOpen = await snap();
    ok(JSON.stringify(afterOpen) === JSON.stringify(before), '打开闭关面板不扣时', { before, afterOpen });
    const summaries = [
      '#modalRoot .ux-time-recommend details.ux-time-opt:nth-of-type(1) > summary',
      '#modalRoot .ux-time-recommend details.ux-time-opt:nth-of-type(2) > summary',
      '#modalRoot .ux-time-more > summary',
      '#modalRoot .ux-time-more details.ux-time-opt:nth-of-type(1) > summary'
    ];
    let openedState = null;
    for(const sel of summaries){
      await page.click(sel);
      await page.waitForTimeout(35);
      const st = await snap();
      if(JSON.stringify(st) !== JSON.stringify(before)) openedState = { sel, st };
    }
    ok(!openedState, '展开/预选 1 月、1 年、更多选项与 3 年选项均不推进时间', openedState);
    const opened = await page.evaluate(() => ({
      rec:[...document.querySelectorAll('#modalRoot .ux-time-recommend details.ux-time-opt')].map(d => d.open),
      more:document.querySelector('#modalRoot .ux-time-more').open,
      modalStillOpen:!!document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]'),
      noResult:!document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]')
    }));
    ok(opened.rec[0] && opened.rec[1] && opened.more && opened.modalStillOpen && opened.noResult, '展开后仍停留在选择面板，未触发结算', opened);
    // 取消：点击弹窗关闭按钮（关闭后既有 renderGame 会刷新命途当前幕，这里只校验时间零推进）
    const beforeCancelTime = await timeSnap();
    await page.click('#modalRoot .modal-head [data-close]');
    await page.waitForTimeout(120);
    const afterCancelTime = await timeSnap();
    const closed = await page.evaluate(() => !document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]'));
    ok(closed, '点击关闭按钮可取消闭关面板');
    ok(JSON.stringify(afterCancelTime) === JSON.stringify(beforeCancelTime), '取消/关闭不推进时间', { before:beforeCancelTime, afterCancel:afterCancelTime });

    // 一次确认只跑一批：点击 1 个月确认
    await page.evaluate(() => { window.__ux.make({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0 }); });
    await closeAll();
    const b2 = await snap();
    await openBatch();
    await page.click('#modalRoot .ux-time-recommend details.ux-time-opt:nth-of-type(1) > summary');
    await page.waitForTimeout(35);
    await page.click('#modalRoot .ux-time-recommend details.ux-time-opt:nth-of-type(1) button[data-v10ui="batchRun"][data-mode="1"]');
    await page.waitForTimeout(140);
    const res = await page.evaluate(() => ({
      snap:window.__ux.snap(),
      panel:!!document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]'),
      text:(document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]') || {}).textContent || '',
      lastResult:state.v10Core && state.v10Core.ticks ? state.v10Core.ticks.lastResult : null
    }));
    ok(res.snap.worldMonths - b2.worldMonths === 1 && res.snap.ageMonths - b2.ageMonths === 1, '一次确认只推进一批（1 个月）', { before:b2, after:res.snap });
    ok(res.panel && res.text.includes('实际耗时 1 个月') && res.text.includes('停下原因：已按计划推进完毕。'), '确认后自动展示岁月小结首行', res.text.slice(0, 120));
    ok(res.lastResult === 1, 'V10Core.ticks.lastResult 记录本次批量为 1 月', res.lastResult);
  }

  group('7 真实时钟：1 月 / 12 月 / 目标模式提前停止 / 120 月上限');
  {
    const one = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0 }, '1');
    ok(!one.err && one.r && one.r.months === 1 && one.r.stop === 'done', 'V10UI.batch("1") 推进 1 个月', one.r);
    ok(one.after.worldMonths - one.before.worldMonths === 1 && one.after.ageMonths - one.before.ageMonths === 1, '1 月模式世界时间与年龄各 +1', { before:one.before, after:one.after });
    ok(one.panel && one.panelText.includes('实际耗时 1 个月') && one.panelText.includes('停下原因：已按计划推进完毕。'), '1 月结果显示实际耗时与原因', one.panelText.slice(0, 100));

    const twelve = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0 }, '12');
    ok(!twelve.err && twelve.r && twelve.r.months === 12 && twelve.r.stop === 'done', 'V10UI.batch("12") 推进 12 个月', twelve.r);
    ok(twelve.after.worldMonths - twelve.before.worldMonths === 12, '1 年模式世界时间 +12', { before:twelve.before, after:twelve.after });
    ok(twelve.panel && twelve.panelText.includes('实际耗时 12 个月（约 1 年）'), '12 月结果显示实际耗时 12 个月', twelve.panelText.slice(0, 100));

    const full = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0, qiFull:true }, 'full');
    ok(!full.err && full.r && full.r.stop === 'full' && full.r.months === 1 && full.r.months < 120, '目标模式「至灵气圆满」灵气已满时 1 月即停，不空转 120 月', full.r);
    ok(full.r.reason.includes('灵气已圆满') && full.panel && full.panelText.includes('实际耗时 1 个月') && full.panelText.includes('灵气已圆满'), '灵气圆满结果写实际耗时与停下原因', full.panelText.slice(0, 160));

    const brk = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0, qiFull:true }, 'break');
    ok(!brk.err && brk.r && brk.r.stop === 'full' && brk.r.months === 1, '目标模式「至突破」当前会先因灵气圆满停下，不保证突破', brk.r);
    ok(brk.panel && brk.panelText.includes('不会自动突破') && brk.panelText.includes('实际耗时 1 个月'), '结果提示至突破不会自动突破', brk.panelText.slice(0, 200));
    await snapShot('result-full-390.png');

    const cap = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:0 }, '120');
    ok(!cap.err && cap.r && cap.r.months === 120 && cap.r.stop === 'done' && cap.after.worldMonths - cap.before.worldMonths === 120, '120 月模式上限为 120 个月（10 年）', cap.r);
  }

  group('8 真实时钟：剧情待选、自动暂停开关、短寿与死亡');
  {
    // 剧情待选：安排 1 个月后出现幼年事件
    const storyOn = await page.evaluate(() => {
      const s = window.__ux.make({ autoPause:true, ageMonths:6, worldMonths:6, realm:0, layer:1, active:null, pending:[] });
      const st = V55Story.state(s);
      st.pending = []; st.seen = {}; st.fired = {};
      st.scheduled = [{ id:'ux_birth', eventId:'v55_birth', atMonth:s.worldMonths + 1, meta:{}, createdAt:s.worldMonths }];
      if(typeof closeModal === 'function') closeModal();
      const before = window.__ux.snap();
      const r = V10UI.batch('12');
      const panelEl = document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]');
      const goto = panelEl ? panelEl.querySelector('[data-v10ui="gotoMingtu"]') : null;
      return { r:r ? { months:r.months, stop:r.stop, reason:r.reason } : null, before, after:window.__ux.snap(), panel:!!panelEl, text:panelEl ? panelEl.textContent : '', gotoClass:goto ? goto.className : '' };
    });
    ok(storyOn.r && storyOn.r.stop === 'story' && storyOn.r.months === 1, '自动暂停开启：新剧情出现即停（1 月）', storyOn.r);
    ok(storyOn.r.reason.includes('新的剧情岔路出现') && storyOn.panel && storyOn.text.includes('停下原因：新的剧情岔路出现'), '剧情停下原因写入结果首行', storyOn.text.slice(0, 140));
    ok(storyOn.gotoClass.includes('primary'), '剧情待选结果中 gotoMingtu 为主按钮', storyOn.gotoClass);
    const storyOff = await page.evaluate(() => {
      const s = window.__ux.make({ autoPause:false, ageMonths:6, worldMonths:6, realm:0, layer:1, active:null, pending:[] });
      const st = V55Story.state(s);
      st.pending = []; st.seen = {}; st.fired = {};
      st.scheduled = [{ id:'ux_birth', eventId:'v55_birth', atMonth:s.worldMonths + 1, meta:{}, createdAt:s.worldMonths }];
      if(typeof closeModal === 'function') closeModal();
      const before = window.__ux.snap();
      const r = V10UI.batch('12');
      return { r:r ? { months:r.months, stop:r.stop, reason:r.reason } : null, before, after:window.__ux.snap() };
    });
    ok(storyOff.r && storyOff.r.months === 12 && storyOff.r.stop === 'done' && (storyOff.after.pending > 0 || (storyOff.after.active && storyOff.after.active !== 'ux_scene')), '自动暂停关闭：新剧情不再拦停，仍按 12 月完成（新剧情保持待选或已成为当前场景）', { r:storyOff.r, after:storyOff.after });

    // 自动暂停开关（真实点击）
    await page.evaluate(() => { window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1 }); });
    await closeAll();
    await openBatch();
    const beforeToggle = await snap();
    await page.click('#modalRoot [data-v10ui="toggle"][data-key="autoPause"]');
    await page.waitForTimeout(140);
    const afterToggle = await page.evaluate(() => ({
      ap:V10Core.ensure(state).settings.autoPause,
      text:(document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]') || {}).textContent || '',
      snap:window.__ux.snap()
    }));
    ok(afterToggle.ap === false && afterToggle.text.includes('自动暂停：已关闭'), '点击面板自动暂停按钮可关闭并刷新面板', { ap:afterToggle.ap });
    ok(JSON.stringify(afterToggle.snap) === JSON.stringify(beforeToggle), '切换自动暂停不推进时间', { before:beforeToggle, after:afterToggle.snap });
    await page.click('#modalRoot [data-v10ui="toggle"][data-key="autoPause"]');
    await page.waitForTimeout(140);
    const afterToggle2 = await page.evaluate(() => ({
      ap:V10Core.ensure(state).settings.autoPause,
      text:(document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]') || {}).textContent || ''
    }));
    ok(afterToggle2.ap === true && afterToggle2.text.includes('自动暂停：已开启'), '再次点击恢复自动暂停开启', { ap:afterToggle2.ap });
    await closeAll();

    // 心魔：开启 vs 关闭
    const heartOn = await runBatchInPage({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, heartDemon:100 }, '12');
    ok(heartOn.r && heartOn.r.stop === 'heart' && heartOn.r.months === 1, '自动暂停开启：心魔 ≥ 60 在 1 月后停下', heartOn.r);
    const heartOff = await runBatchInPage({ autoPause:false, ageMonths:240, worldMonths:240, realm:1, layer:1, heartDemon:100 }, '12');
    ok(heartOff.r && heartOff.r.stop === 'done' && heartOff.r.months === 12, '自动暂停关闭：心魔 ≥ 60 不再拦停，12 月完成', heartOff.r);

    // 短寿：开启 vs 关闭
    const shortOn = await runBatchInPage({ autoPause:true, remainYears:2, active:null, pending:[] }, '12');
    ok(shortOn.r && shortOn.r.stop === 'lifespan' && shortOn.r.months === 1 && !shortOn.stateAfter.mortalDead, '余寿不足三年且自动暂停开启：1 月后停下且存活', shortOn.r);
    ok(shortOn.r.reason.includes('余寿不足三年') && shortOn.panel && shortOn.panelText.includes('余寿不足三年'), '短寿停下原因写入结果', shortOn.panelText.slice(0, 140));
    const shortOff = await runBatchInPage({ autoPause:false, remainYears:2, active:null, pending:[] }, '12');
    ok(shortOff.r && shortOff.r.stop === 'done' && shortOff.r.months === 12 && !shortOff.stateAfter.mortalDead, '自动暂停关闭：短寿不再提前拦停，12 月完成且存活', shortOff.r);

    // 死亡：余寿不足 1 月
    const death = await runBatchInPage({ autoPause:true, remainYears:0.05, active:null, pending:[] }, '12');
    ok(death.r && death.r.stop === 'death' && death.r.months === 1 && death.after.dead && death.deathModal, '余寿耗尽：真实时钟下 1 月内坐化并触发死亡弹窗', { r:death.r, dead:death.after.dead, modal:death.deathModal });
    ok(death.r.reason.includes('此生在这一段岁月中落幕'), '死亡停下原因正确', death.r.reason);
    await closeAll();
  }

  group('9 结果面板：首行、差异、留痕、转义与入口');
  {
    const res = await page.evaluate(() => {
      window.__uxXss = 0;
      window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1 });
      if(typeof closeModal === 'function') closeModal();
      V10UI.showPanel('batchResult', {
        months:3, stop:'story', reason:'新的剧情岔路出现，自动停下等你抉择。<img src=x onerror="window.__uxXss=1">',
        before:{ stones:100, qi:10, insight:5, heart:2, ageMonths:240, realm:1, layer:1, links:0 },
        after:{ stones:105, qi:20, insight:7, heart:4, ageMonths:243, realm:1, layer:2, links:1, realmName:'筑基 2 层' },
        lines:['<img src=x onerror="window.__uxXss=2"> 岁月留痕', '第二行', '<script>window.__uxXss=3<\/script>']
      });
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]');
      const first = body ? body.querySelector('.ux-time-result-first') : null;
      const goto = body ? body.querySelector('[data-v10ui="gotoMingtu"]') : null;
      return {
        exists:!!body,
        sub:(document.querySelector('#modalRoot .v10-panel-sub') || {}).textContent || '',
        firstText:first ? first.textContent : '',
        firstStartsWith:body ? body.textContent.trim().startsWith('实际耗时 3 个月') : false,
        xss:window.__uxXss,
        imgCount:body ? body.querySelectorAll('img').length : 0,
        scriptCount:body ? body.querySelectorAll('script').length : 0,
        diffText:body && body.querySelector('.v10-result-diff') ? body.querySelector('.v10-result-diff').textContent : '',
        linesText:body && body.querySelector('.ux-time-lines') ? body.querySelector('.ux-time-lines').textContent : '',
        goto:!!goto,
        gotoClass:goto ? goto.className : '',
        ledger:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="ledger"]') : false,
        timeline:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="timeline"]') : false,
        continueBtn:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="batch"]') : false,
        batchRunCount:body ? body.querySelectorAll('[data-v10ui="batchRun"]').length : 0,
        nowText:body && body.querySelector('.ux-time-result-now') ? body.querySelector('.ux-time-result-now').textContent : ''
      };
    });
    ok(res.exists && res.sub.includes('实际耗时 3 个月') && res.sub.includes('剧情待选'), '结果面板副标题写实际耗时与停下类型', res.sub);
    ok(res.firstStartsWith && res.firstText.includes('实际耗时 3 个月') && res.firstText.includes('停下原因：新的剧情岔路出现'), '结果首行同时包含实际耗时与停下原因', res.firstText);
    ok(res.xss === 0 && res.imgCount === 0 && res.scriptCount === 0 && res.firstText.includes('<img src=x'), 'reason 与 lines 中的 HTML 被转义，无 XSS', { xss:res.xss, img:res.imgCount, script:res.scriptCount });
    ok(res.diffText.includes('+5') && res.diffText.includes('灵石') && res.diffText.includes('+10') && res.diffText.includes('修为') && res.diffText.includes('+2') && res.diffText.includes('悟性') && res.diffText.includes('心魔') && res.diffText.includes('+3') && res.diffText.includes('年岁（月）') && res.diffText.includes('筑基 2 层') && res.diffText.includes('境界变化') && res.diffText.includes('+1') && res.diffText.includes('联动'), 'before/after 生成完整差异', res.diffText);
    ok(res.linesText.includes('<img src=x') && res.linesText.includes('第二行') && res.linesText.includes('<script>'), '岁月留痕逐行展示并转义', res.linesText);
    ok(res.goto && res.gotoClass.includes('primary') && res.ledger && res.timeline && res.continueBtn, '保留 gotoMingtu、账本、时间轴与继续推进', { goto:res.goto, ledger:res.ledger, timeline:res.timeline, cont:res.continueBtn });
    ok(res.batchRunCount === 0, '结果面板无 batchRun 按钮', res.batchRunCount);
    ok(res.nowText.includes('当前年龄') && res.nowText.includes('余寿'), '结果面板显示结算后的年龄与余寿', res.nowText);
    await snapShot('result-story-390.png');

    const deathRes = await page.evaluate(() => {
      const s = window.__ux.make({ autoPause:true, remainYears:0.05, active:null, pending:[] });
      s.mortalDead = true;
      if(typeof closeModal === 'function') closeModal();
      V10UI.showPanel('batchResult', { months:1, stop:'death', reason:'此生在这一段岁月中落幕，轮回将启。', before:{ stones:100, qi:10, insight:5, heart:2, ageMonths:240, realm:1, layer:1, links:0 }, after:{ stones:100, qi:10, insight:5, heart:2, ageMonths:241, realm:1, layer:1, links:0, realmName:'筑基 1 层' }, lines:[] });
      const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batchResult"]');
      return {
        text:body ? body.textContent : '',
        first:body && body.querySelector('.ux-time-result-first') ? body.querySelector('.ux-time-result-first').textContent : '',
        continueBtn:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="batch"]') : true,
        goto:body ? !!body.querySelector('[data-v10ui="gotoMingtu"]') : false,
        ledger:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="ledger"]') : false,
        timeline:body ? !!body.querySelector('[data-v10ui="openPanel"][data-panel="timeline"]') : false,
        now:body && body.querySelector('.ux-time-result-now') ? body.querySelector('.ux-time-result-now').textContent : ''
      };
    });
    ok(deathRes.first.includes('实际耗时 1 个月') && deathRes.first.includes('停下原因：此生在这一段岁月中落幕'), '死亡结果首行写实际耗时与落幕原因', deathRes.first);
    ok(deathRes.text.includes('此生已落幕') && deathRes.text.includes('闭关无法替你续命') && !deathRes.continueBtn && deathRes.goto && deathRes.ledger && deathRes.timeline, '死亡结果隐藏继续推进，保留命途/账本/时间轴入口', { cont:deathRes.continueBtn, goto:deathRes.goto, ledger:deathRes.ledger, timeline:deathRes.timeline });
    ok(deathRes.now.includes('此生已落幕'), '死亡结果显示余寿已落幕', deathRes.now);
    await snapShot('result-death-390.png');
    await closeAll();
  }

  group('10 三主题、响应式无溢出与返回命途真实点击');
  {
    const themeInfo = {};
    for(const theme of ['ink','star','crimson']){
      await page.setViewportSize({ width:390, height:844 });
      const info = await page.evaluate(theme => {
        window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:20 });
        V10UI.applyTheme(theme, state, true);
        if(typeof closeModal === 'function') closeModal();
        V10UI.dismissCurtain();
        V10UI.showPanel('batch');
        const lead = document.querySelector('#modalRoot .ux-time-lead');
        const intro = document.querySelector('#modalRoot .ux-time-intro');
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        return {
          attr:document.documentElement.getAttribute('data-v10-theme'),
          leadColor:lead ? getComputedStyle(lead).color : '',
          introBg:intro ? getComputedStyle(intro).backgroundColor : '',
          introBorder:intro ? getComputedStyle(intro).borderLeftColor : '',
          sheetColor:sheet ? getComputedStyle(sheet).color : '',
          overflow:document.documentElement.scrollWidth > window.innerWidth + 1
        };
      }, theme);
      themeInfo[theme] = info;
      ok(info.attr === theme && info.leadColor && info.leadColor !== 'rgba(0, 0, 0, 0)' && !info.overflow, '主题 ' + theme + ' 下闭关面板可读且无横向溢出', info);
      await snapShot('batch-theme-' + theme + '-390.png');
    }
    ok(themeInfo.ink.leadColor !== themeInfo.star.leadColor && themeInfo.star.leadColor !== themeInfo.crimson.leadColor && themeInfo.crimson.leadColor !== themeInfo.ink.leadColor, '三主题下文字颜色随主题真实变化', { ink:themeInfo.ink.leadColor, star:themeInfo.star.leadColor, crimson:themeInfo.crimson.leadColor });
    await page.evaluate(() => { V10UI.applyTheme('ink', state, true); });

    // 五视口无横向溢出
    for(const vp of [{ width:360, height:800 }, { width:390, height:844 }, { width:430, height:932 }, { width:768, height:1024 }, { width:1440, height:900 }]){
      await page.setViewportSize(vp);
      const ov = await page.evaluate(() => {
        window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, qi:20 });
        if(typeof closeModal === 'function') closeModal();
        V10UI.showPanel('batch');
        const body = document.querySelector('#modalRoot .modal-body[data-v10panel="batch"]');
        const more = body.querySelector('.ux-time-more');
        more.open = true;
        body.querySelector('.ux-time-recommend details.ux-time-opt').open = true;
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        return {
          docOverflow:document.documentElement.scrollWidth > window.innerWidth + 1,
          bodyOverflow:body ? body.scrollWidth > body.clientWidth + 2 : false,
          sheetRight:sheet ? Math.round(sheet.getBoundingClientRect().right) : 0,
          innerWidth:window.innerWidth
        };
      });
      ok(!ov.docOverflow && !ov.bodyOverflow && ov.sheetRight <= ov.innerWidth + 1, '视口 ' + vp.width + '×' + vp.height + ' 无横向溢出', ov);
      if(vp.width === 1440) await snapShot('batch-panel-desktop-1440.png');
      if(vp.width === 360) await snapShot('batch-panel-360.png');
    }
    await page.setViewportSize({ width:390, height:844 });

    // 待选剧情按钮真实点击返回命途，不推进时间
    await page.evaluate(() => { window.__ux.make({ autoPause:true, ageMonths:240, worldMonths:240, realm:1, layer:1, pending:['evt_1'] }); currentTab = 'cult'; });
    await closeAll();
    await openBatch();
    const beforeGoto = await timeSnap();
    await page.click('#modalRoot .ux-time-pending [data-v10ui="gotoMingtu"]');
    await page.waitForTimeout(140);
    const gotoState = await page.evaluate(() => ({
      tab:typeof currentTab !== 'undefined' ? currentTab : '',
      modalOpen:!!document.querySelector('#modalRoot .modal-body'),
      time:window.__ux.timeSnap()
    }));
    ok(gotoState.tab === 'mingtu' && !gotoState.modalOpen, '点击待选剧情返回命途入口：关闭弹窗并切到命途页', gotoState);
    ok(JSON.stringify(gotoState.time) === JSON.stringify(beforeGoto), '返回命途入口不推进时间', { before:beforeGoto, after:gotoState.time });
  }

  group('11 页面错误与截图清单');
  {
    ok(pageErrors.length === 0, '浏览器运行期间 0 pageerror', pageErrors);
    ok(screenshots.length >= 10, '已生成不少于 10 张截图证据', screenshots.length);
  }
} catch(err) {
  failed++;
  failures.push('测试执行异常：' + String(err && err.stack || err));
  console.error('\n  FAIL 测试执行异常：', err);
  checks.push({ group:currentGroup, ok:false, msg:'测试执行异常：' + String(err && err.message || err) });
} finally {
  try { if(browser) await browser.close(); } catch(_){}
  try { if(server && server.server) server.server.close(); } catch(_){}
  try { fs.rmSync(tmp, { recursive:true, force:true }); } catch(_){}
}

const report = {
  generatedAt:new Date().toISOString(),
  command:'node tests/ux-05-time.test.mjs',
  baseline:'71ccb273d2712c53c5d9f69d67a494932a82aca0',
  environment:{ node:process.version, platform:process.platform, browser:process.env.CHROME_PATH || 'auto (Edge/Chrome)' },
  build:buildOut,
  verification:{
    independent:'Node vm 装载 src/v10_ux_time.js 校验纯函数、回退、转义、HTML 契约与不修改状态；未调用任何扣时函数。',
    integrationFixture:'临时目录副本登记 ux-time.css，并在临时 v10_ui.js 的 batchPanel/batchResultPanel 接入 CYUX.time 后运行 tools/build.mjs；浏览器调用真实模块、真实 V10UI.batch 与真实 V3.advanceWorldTime。仓库内 v10_ui.js 未被修改，正式接线仍待 01。'
  },
  assertions:{ passed, failed },
  failures,
  checks,
  screenshots
};
fs.writeFileSync(path.join(reportsDir, 'test-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('\nUX05Time: ' + passed + ' passed, ' + failed + ' failed');
if(failed){
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
