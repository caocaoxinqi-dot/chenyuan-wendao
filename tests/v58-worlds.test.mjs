import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let passed = 0, failed = 0;
const failures = [];
function assert(cond, msg, extra) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : ''; console.error('  FAIL', msg + detail); failures.push(msg + detail); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const srv = await startServer(root);
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(250);
  await page.click('#startGame');
  await sleep(350);

  console.log('\n[1] 六界数据完整、同种子一致、不同种子显化差异');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.worldSeed = seed; s.ageMonths = 192; s.worldMonths = 100;
        s.v55Story = s.v55Story || {};
        s.v55Story.sagaLog = { acts:[{ id:'seed-act', act:0 }], endings:[] };
        delete s.v58Worlds;
        return s;
      };
      const a = make('worlds-seed-a'), b = make('worlds-seed-a'), c = make('worlds-seed-b');
      const wa = V58Worlds.ensure(a), wb = V58Worlds.ensure(b), wc = V58Worlds.ensure(c);
      const defs = V58Worlds.WORLDS.map(x => ({
        id:x.id, nodes:x.nodes.length, decisions:x.decisions.length,
        boss:!!(x.boss && x.boss.name), resource:!!x.resource,
        mark:!!(x.mark && x.mark.key), spectacle:!!x.spectacle, law:!!x.law, faction:!!x.factionId
      }));
      const stepA = V58Worlds.stepInfo(a, { worldId:'qingming', step:0, path:[], at:100, months:0 });
      const stepB = V58Worlds.stepInfo(b, { worldId:'qingming', step:0, path:[], at:100, months:0 });
      const probe = { worldId:'qingming', at:100, path:[] };
      const scoreA = V58Worlds.powerScore(a, V58Worlds.world('qingming'), probe);
      const scoreB = V58Worlds.powerScore(b, V58Worlds.world('qingming'), probe);
      const scoreC = V58Worlds.powerScore(c, V58Worlds.world('qingming'), probe);
      return {
        count:defs.length, defs,
        unlocked:wa.unlocked && wb.unlocked,
        same:JSON.stringify(stepA) === JSON.stringify(stepB),
        diff:scoreA === scoreB && scoreA !== scoreC,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(wa))) === JSON.stringify(wa)
      };
    });
    assert(res.count === 6 && res.defs.every(x => x.nodes === 3 && x.decisions === 2 && x.boss && x.resource && x.mark && x.spectacle && x.law && x.faction), '固定六界均含法则、势力、神话钩子、三节点、两抉择、首领、资源与因果标记');
    assert(res.unlocked && res.same && res.diff, '同种子界门文本与远征检定一致，不同种子产生不同检定变数');
    assert(res.jsonOk, 'v58Worlds 状态为纯 JSON');
  }

  console.log('\n[2] 一次远征 3–6 月、奖励幂等、旧档惰性生成');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'worlds-run-seed'; s.ageMonths = 192; s.worldMonths = 100;
      s.v55Story = s.v55Story || {};
      s.v55Story.sagaLog = { acts:[{ id:'run-act', act:0 }], endings:[] };
      delete s.v58Worlds;
      state = s;
      const beforeMonths = s.worldMonths;
      const started = V58Worlds.start(s, 'qingming');
      const run = started.run;
      let last = null;
      for (let i = 0; i < 3; i++) last = V58Worlds.choose(s, run.id, i === 2 ? 1 : 0);
      const afterFirst = s.v34 ? (s.v34.sourceStudy || 0) : 0;
      const replay = V58Worlds.choose(s, run.id, 0);
      const afterReplay = s.v34 ? (s.v34.sourceStudy || 0) : 0;
      const before = { months:beforeMonths, runMonths:run.months, done:run.done };
      const lazy = { worldSeed:'worlds-lazy', ageMonths:240, worldMonths:60, created:true, v55Story:{ sagaLog:{ acts:[{ id:'lazy', act:0 }], endings:[] } } };
      const lw = V58Worlds.ensure(lazy);
      return {
        started:started.ok, before,
        elapsed:s.worldMonths - beforeMonths,
        lastDone:!!(last && last.done),
        gains:last ? last.gains : [],
        costs:last ? last.costs : [],
        replayOk:replay.ok === false,
        rewardStable:afterFirst === afterReplay,
        lazyUnlocked:lw.unlocked,
        lazyJson:JSON.stringify(JSON.parse(JSON.stringify(lw))) === JSON.stringify(lw)
      };
    });
    assert(res.started && res.lastDone && res.before.runMonths >= 3 && res.before.runMonths <= 6 && res.elapsed === res.before.runMonths, `一次远征历时 ${res.before.runMonths} 月并真实推进世界时间`);
    assert(res.gains.some(x => /本源|法相道痕|名望|因果|神材/.test(x)) && res.costs.some(x => /心魔|道伤|仇敌/.test(x)), '远征同时给出收益与代价');
    assert(res.replayOk && res.rewardStable, '同一远征重复选择被拒绝，奖励不重复发放');
    assert(res.lazyUnlocked && res.lazyJson, '旧档无 v58Worlds 时按年龄与篇章惰性解锁，状态仍为纯 JSON');
  }

  console.log('\n[3] 诸天界门 UI 在 390×844 下可用且不新增底栏');
  {
    await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.worldSeed = 'worlds-ui-seed'; s.ageMonths = 240; s.worldMonths = 120;
      s.v55Story = s.v55Story || {};
      s.v55Story.sagaLog = { acts:[{ id:'ui-act', act:0 }], endings:[] };
      delete s.v58Worlds;
      state = s;
      V58Worlds.ensure(s);
      V6Discovery.discover(s, 'worlds', '测试：旧档已实际经历界门远征');
      V55Story.unlockTab(s, 'bag', '测试：打开行囊');
      currentTab = 'bag';
      saveState();
      renderGame();
    });
    await sleep(200);
    const ui = await page.evaluate(() => {
      const fold = document.getElementById('v5plusMingtuFold');
      if(fold) fold.open = true;
      const btn = document.querySelector('[data-v58w="open"]');
      if(btn) btn.click();
      return {
        hasButton:!!btn,
        text:document.getElementById('modalRoot')?.innerText || '',
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav)
      };
    });
    assert(ui.hasButton && ui.text.includes('诸天万界') && ui.text.includes('青冥剑界') && ui.text.includes('无垢佛界'), '发现后行囊手札入口可打开诸天界门并显示六界');
    assert(!ui.overflow && ui.navs.length <= 4 && ui.navs.every(x => ['mingtu','cult','renjian','bag'].includes(x)), '界门模态框无横向溢出且不新增底栏');
    await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  }

  assert(errs.length === 0, `诸天远征 0 pageerror${errs.length ? '：' + errs.join('; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV58Worlds: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
