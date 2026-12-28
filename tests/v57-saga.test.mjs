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
  else {
    failed++;
    const detail = extra !== undefined ? ' | ' + JSON.stringify(extra) : '';
    console.error('  FAIL', msg + detail);
    failures.push(msg + detail);
  }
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
  await sleep(300);

  console.log('\n[1] 固定篇章已停用：新档不再选卷，也不再排期');
  {
    const res = await page.evaluate(() => {
      const origin = { id:'saga_origin', familyId:'lantern', circumstanceId:'clear', season:'spring', openingId:'fire', originId:'farm' };
      const make = seed => ({ worldSeed:seed, worldMonths:1, ageMonths:192, created:true, chronicle:[], v55Story:{ origin, seen:{}, fired:{}, scheduled:[], pending:[], echoes:[], causal:{}, echoed:{} } });
      const rows = ['saga-a','saga-b','saga-c','saga-d'].map(seed => {
        const s = make(seed);
        const st = V57Saga.ensure(s);
        const armed = V57Saga.arm(s, 1);
        return {
          active:st.sagas.active.length, done:st.sagas.done.length,
          acts:st.sagaLog.acts.length, endings:st.sagaLog.endings.length,
          scheduled:s.v55Story.scheduled.length, armed,
          jsonOk:JSON.stringify(JSON.parse(JSON.stringify(st.sagas))) === JSON.stringify(st.sagas)
        };
      });
      const bare = { worldSeed:'saga-bare', worldMonths:20, ageMonths:24, created:true, chronicle:[] };
      const bareSt = V57Saga.ensure(bare);
      return {
        rows,
        allEmpty:rows.every(r => r.active === 0 && r.done === 0 && r.acts === 0 && r.endings === 0 && r.scheduled === 0 && r.armed === 0),
        bareOk:!!(bare.v55Story && bare.v55Story.sagas && Array.isArray(bareSt.sagaLog.acts)),
        legacyHtml:V57Saga.mingtuHtml(bare) + V57Saga.panelHtml(bare) + V57Saga.dossierHtml(bare, true),
        openResult:V57Saga.openPanel()
      };
    });
    assert(res.allEmpty, '四个不同种子的新档都不再选卷、不再排期、不产生篇章记录');
    assert(res.bareOk, '更老的存档仍可惰性补出 sagas / sagaLog 空壳结构');
    assert(res.legacyHtml === '', 'mingtuHtml / panelHtml / dossierHtml 全部返回空字符串');
    assert(res.openResult === false, 'openPanel 不再打开固定篇章卷宗');
  }

  console.log('\n[2] 旧档 saga 字段原样保留，不被改写、不重新激活');
  {
    const res = await page.evaluate(() => {
      const s = {
        worldSeed:'saga-old-save', worldMonths:155, ageMonths:400, created:true, chronicle:[],
        v55Story:{
          version:1, seen:{ a:1 }, fired:{ 'saga:sword:0':120 }, scheduled:[], pending:[], echoes:[], causal:{ saga_sword_echo:{ key:'saga_sword_echo', label:'旧因果', text:'旧文本', month:120 } }, echoed:{},
          origin:{ id:'old_origin', familyId:'herb', circumstanceId:'tight', season:'winter', openingId:'book', originId:'village' },
          sagas:{ active:[{ id:'sword', act:2, startedAt:118, lastAt:150 }], done:[{ id:'lantern', ending:'echo', at:99 }] },
          sagaLog:{ acts:[{ id:'sword', act:1, at:130, title:'旧幕', choice:'旧选择', outcome:'旧结果' }], endings:[{ id:'lantern', ending:'echo', at:99, name:'旧结局', text:'旧结局文本' }] }
        }
      };
      const before = JSON.stringify({ sagas:s.v55Story.sagas, sagaLog:s.v55Story.sagaLog, causal:s.v55Story.causal, seen:s.v55Story.seen, fired:s.v55Story.fired });
      V57Saga.ensure(s);
      V57Saga.arm(s, 155);
      V57Saga.ensure(s);
      const after = JSON.stringify({ sagas:s.v55Story.sagas, sagaLog:s.v55Story.sagaLog, causal:s.v55Story.causal, seen:s.v55Story.seen, fired:s.v55Story.fired });
      const extra = V57Saga.resolve(s, 'saga:sword:2', 0, { saga:'sword', act:2 });
      return {
        same:before === after, scheduled:s.v55Story.scheduled.length,
        resolveNull:extra === null,
        progressActive:V57Saga.progress(s).active.length,
        progressDone:V57Saga.progress(s).done.length,
        progressActs:V57Saga.progress(s).acts,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(s.v55Story))) === JSON.stringify(s.v55Story)
      };
    });
    assert(res.same, 'ensure / arm 前后 sagas、sagaLog、causal、seen、fired 完全一致');
    assert(res.scheduled === 0 && res.resolveNull, '旧档的 active saga 不会被重新排期，resolve 也不再推进固定幕');
    assert(res.progressActive === 1 && res.progressDone === 1 && res.progressActs === 1, 'progress() 仍可只读地反映旧档里的篇章数据');
    assert(res.jsonOk, '旧档 v55Story 保持纯 JSON');
  }

  console.log('\n[3] 命途页不再出现固定篇章与幕数进度，旧数据不丢');
  {
    await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.mortalV4 = true; s.ageMonths = 400; s.worldMonths = 300;
      s.v55Story = s.v55Story || {};
      s.v55Story.sagas = { active:[{ id:'sword', act:2, startedAt:118, lastAt:150 }], done:[{ id:'lantern', ending:'echo', at:99 }] };
      s.v55Story.sagaLog = { acts:[{ id:'sword', act:1, at:130, title:'旧幕', choice:'旧选择', outcome:'旧结果' }], endings:[] };
      if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
      s.v55Story.pending = [];
      state = s;
      currentTab = 'mingtu';
      if (typeof closeModal === 'function') closeModal();
      renderGame();
    });
    await sleep(350);
    const ui = await page.evaluate(() => {
      const main = document.getElementById('appMain');
      const text = main ? main.innerText : '';
      const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      return {
        text,
        hasCard:!!document.getElementById('v57SagaCard'),
        hasDossier:!!document.getElementById('v57SagaDossier'),
        openButtons:document.querySelectorAll('[data-v57saga="open"]').length,
        fixedProgress:/第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(text),
        fixedWords:/本世篇章|篇章卷宗|终卷|待启/.test(text),
        legacyIntact:state.v55Story.sagas.active.length === 1 && state.v55Story.sagaLog.acts.length === 1,
        choiceTop:choices.length ? Math.round(choices[0].getBoundingClientRect().top) : -1,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav)
      };
    });
    assert(!ui.hasCard && !ui.hasDossier && ui.openButtons === 0, '命途页不再渲染「本世篇章」卡片、卷宗或打开按钮');
    assert(!ui.fixedProgress && !ui.fixedWords, '命途页正文不再出现「本世篇章 / 第 N 幕 / 共 M 幕 / 卷宗 / 终卷 / 待启」');
    assert(ui.legacyIntact, '界面不显示固定篇章，但旧档 sagas / sagaLog 数据仍在');
    assert(ui.choiceTop >= 0 && ui.choiceTop < 844, `390×844 首屏岔路按钮位置 ${ui.choiceTop}px < 844`);
    assert(!ui.overflow && ui.navs.join(',') === 'mingtu', `未新增底栏页签且首屏无横向溢出：${ui.navs.join(',')}`);
  }

  assert(errs.length === 0, `篇章移除测试 0 pageerror${errs.length ? '：' + errs.join(' ; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV57Saga: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
