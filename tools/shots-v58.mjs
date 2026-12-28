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
      modal: !!document.getElementById('modalRoot') && getComputedStyle(document.getElementById('modalRoot')).display !== 'none',
      nav: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav)
    }));
  };

  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await page.waitForTimeout(300);

  const opening = await page.evaluate(() => {
    const text = document.querySelector('#modalRoot .modal-sheet')?.innerText || '';
    return {
      ages: document.querySelectorAll('[data-v5="pickStartAge"]').length,
      noOldCopy: !text.includes('命途起手') && !text.includes('旧世入局')
    };
  });
  const shotOpening = await snap('v58-01-opening.png');

  const scroll = await page.evaluate(async () => {
    const wait = () => new Promise(r => setTimeout(r, 40));
    const body = () => document.querySelector('#modalRoot .modal-body');
    const root = document.querySelector('[data-v5="pickRoot"]');
    body().scrollTop = Math.max(80, (root?.offsetTop || 500) - 130);
    const before = body().scrollTop;
    root.click();
    await wait();
    const after = body().scrollTop;
    return { before, after, preserved: Math.abs(before - after) <= 2 };
  });
  const shotScroll = await snap('v58-02-scroll-keep.png');

  await page.click('#startGame');
  await page.waitForTimeout(400);
  const newborn = await page.evaluate(() => {
    const cs = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    return {
      ageMonths: state.ageMonths,
      lastChoiceTop: cs.length ? Math.round(Math.max(...cs.map(x => x.getBoundingClientRect().top))) : -1,
      nav: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav)
    };
  });

  await page.evaluate(() => {
    state.ageMonths = 192;
    state.worldMonths = Math.max(state.worldMonths || 1, 120);
    state.v55Story = state.v55Story || {};
    state.v55Story.sagaLog = state.v55Story.sagaLog || { acts:[], endings:[] };
    if(!state.v55Story.sagaLog.acts.length) state.v55Story.sagaLog.acts.push({ id:'shots-act', act:0, at:120, title:'星门初开' });
    delete state.v58Worlds; delete state.v58Rivals; delete state.v58Aspect;
    V58Worlds.ensure(state);
    V58Rivals.ensure(state);
    V58Aspect.ensure(state);
    saveState();
    renderGame();
  });
  await page.waitForTimeout(220);

  await page.evaluate(() => {
    const fold = document.getElementById('v5plusMingtuFold');
    if(fold) fold.open = true;
    const btn = document.querySelector('[data-v58w="open"]');
    if(btn) btn.click();
  });
  const shotWorlds = await snap('v58-03-worlds.png');
  const worldsText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  await page.waitForTimeout(160);

  await page.evaluate(() => {
    const fold = document.getElementById('v5plusMingtuFold');
    if(fold) fold.open = true;
    const btn = document.querySelector('[data-v58r="open"]');
    if(btn) btn.click();
  });
  const shotRivals = await snap('v58-04-rivals.png');
  const rivalsText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await page.evaluate(() => { if(typeof closeModal === 'function') closeModal(); });
  await page.waitForTimeout(160);

  await page.evaluate(() => {
    const fold = document.getElementById('v5plusMingtuFold');
    if(fold) fold.open = true;
    const btn = document.querySelector('[data-v58a="open"]');
    if(btn) btn.click();
  });
  const shotAspect = await snap('v58-05-aspect.png');
  const aspectText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');

  const bytes = fs.statSync(path.join(root, 'index.html')).size;
  const baseBytes = fs.statSync(path.join(root, 'legacy/v5.2-baseline/index.html')).size;
  console.log(JSON.stringify({
    opening, scroll, newborn,
    shots:{ opening:shotOpening, scroll:shotScroll, worlds:shotWorlds, rivals:shotRivals, aspect:shotAspect },
    worldsOk:worldsText.includes('诸天万界') && worldsText.includes('青冥剑界'),
    rivalsOk:rivalsText.includes('万族天骄谱') && rivalsText.includes('本世群像'),
    aspectOk:aspectText.includes('神话法相') && aspectText.includes('终极技'),
    bytes, baseline:baseBytes, reduction:+(1 - bytes / baseBytes).toFixed(4),
    pageerrors:errs
  }, null, 2));
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
