import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { startServer } from './test-server.mjs';

const root = process.cwd();
const shots = path.join(root, 'shots');
fs.mkdirSync(shots, { recursive: true });
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const srv = await startServer(root);
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const snap = async name => {
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(shots, name) });
    return page.evaluate(() => ({
      overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      nav: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
      modal: !!document.getElementById('modalRoot') && getComputedStyle(document.getElementById('modalRoot')).display !== 'none'
    }));
  };
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await page.waitForTimeout(350);

  await page.click('#startGame');
  await page.waitForTimeout(450);
  const newborn = await page.evaluate(() => {
    const cs = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    return {
      choices: cs.length,
      lastChoiceTop: cs.length ? Math.round(cs[0].getBoundingClientRect().top) : -1,
      sagaCard: !!document.getElementById('v57SagaCard'),
      fold: !!document.getElementById('v5plusMingtuFold')
    };
  });
  const shotNewborn = await snap('v57-01-newborn.png');

  await page.evaluate(() => { const d = document.getElementById('v5plusMingtuFold'); if(d) d.open = true; });
  await page.click('[data-v56="openBible"]');
  const shotBible = await snap('v57-02-bible.png');
  const bibleText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  await page.waitForTimeout(180);

  await page.evaluate(() => { const d = document.getElementById('v5plusMingtuFold'); if(d) d.open = true; });
  await page.click('[data-v57fate="open"]');
  const shotFate = await snap('v57-03-fate.png');
  const fateText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  await page.waitForTimeout(180);

  const sagaPrep = await page.evaluate(() => {
    state.v55Story.pending = [];
    if(state.mingTu){ state.mingTu.active = null; state.mingTu.lastResult = null; }
    state.ageMonths = 191;
    state.worldMonths = Math.max(state.worldMonths || 1, 210);
    const st = V57Saga.ensure(state);
    const chosen = st.sagas.active.map(x => x.id);
    const first = chosen[0], second = chosen[1];
    const step = (id, act, idx) => {
      const key = 'saga:' + id + ':' + act;
      const now = state.worldMonths || 1;
      st.scheduled = st.scheduled.filter(x => x.id !== key || x.fired);
      V55Story.schedule(state, { eventId:key, atMonth:now, key, meta:{saga:id, act} });
      V55Story.tick(state, now);
      V55Story.resolveChoice(state, key, idx, {saga:id, act});
      st.pending = st.pending.filter(x => x !== key);
      state.worldMonths = now + 1;
    };
    for(let act = 0; act < 4; act++) step(first, act, 0);
    step(second, 0, 0);
    state.ageMonths = 192;
    state.v55Story.pending = [];
    if(state.mingTu){ state.mingTu.active = null; state.mingTu.lastResult = null; }
    saveState();
    renderGame();
    return {
      chosen,
      done:state.v55Story.sagas.done.map(x => x.id + ':' + x.ending),
      active:state.v55Story.sagas.active.map(x => x.id + ':' + x.act),
      acts:state.v55Story.sagaLog.acts.length,
      months:state.worldMonths
    };
  });
  await page.waitForTimeout(280);
  await page.evaluate(() => { const el = document.getElementById('v57SagaCard'); if(el) el.scrollIntoView({ block:'center' }); });
  const shotSagaCard = await snap('v57-04-saga-progress.png');
  const sagaCardText = await page.evaluate(() => document.getElementById('v57SagaCard')?.innerText || '');
  await page.click('[data-v57saga="open"]');
  const shotSagaPanel = await snap('v57-05-saga-dossier.png');
  const sagaModalText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');

  console.log(JSON.stringify({
    newborn, shotNewborn, shotBible, shotFate, shotSagaCard, shotSagaPanel,
    bibleOk:bibleText.includes('万古编年') && bibleText.includes('今世纪年') && bibleText.includes('开天神话'),
    fateOk:fateText.includes('命盘星图') && fateText.includes('先天命格') && fateText.includes('后天命格'),
    sagaCardOk:sagaCardText.includes('本世篇章') && /第 \d+ 幕 \/ 共 \d+ 幕/.test(sagaCardText) && sagaCardText.includes('前情'),
    sagaModalOk:sagaModalText.includes('本世篇章') && sagaModalText.includes('篇章卷宗') && sagaModalText.includes('已走'),
    sagaPrep, errs
  }, null, 2));
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
