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
      title: document.querySelector('.v4-scroll-title')?.innerText || '',
      page: [...document.querySelectorAll('#appMain [data-page]')].map(el => el.dataset.page).join(','),
      nav: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
      age: window.V55Story ? V55Story.ageLabel(state) : '',
      unlock: Object.keys(state.unlock40 || {}),
      burn: document.querySelectorAll('[data-v4="burnLifeArt"]').length,
      overflowX: document.documentElement.scrollWidth > window.innerWidth
    }));
  };
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await page.waitForTimeout(350);
  await page.click('#startGame');
  const newborn = await snap('v55-01-newborn.png');
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  const birthResult = await snap('v55-02-birth-result.png');
  await page.evaluate(() => {
    state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
    state.v55Story.pending = [];
    if(state.mingTu) state.mingTu.active = null;
    V55Story.schedule(state, { eventId: 'v55_zhuazhou', atMonth: (state.worldMonths || 1) + 1, key: 'shot_zhuazhou' });
    saveState();
  });
  await page.click('[data-v4="continueLife"]');
  const zhuazhou = await snap('v55-03-zhuazhou.png');
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await page.click('#bottomNav [data-nav="renjian"]');
  const renjian = await snap('v55-04-unlocked-renjian.png');
  await page.click('#bottomNav [data-nav="mingtu"]');
  await page.evaluate(() => {
    state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
    state.v55Story.pending = [];
    if(state.mingTu) state.mingTu.active = null;
    V55Story.schedule(state, { eventId: 'v55_qimeng', atMonth: (state.worldMonths || 1) + 1, key: 'shot_qimeng' });
    saveState();
  });
  await page.click('[data-v4="continueLife"]');
  const qimeng = await snap('v55-05-qimeng.png');
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await page.click('#bottomNav [data-nav="cult"]');
  const cult = await snap('v55-06-cult-no-burn.png');
  await page.click('#bottomNav [data-nav="mingtu"]');
  await page.evaluate(() => {
    state.v55Story.scheduled = state.v55Story.scheduled.filter(x => x.fired);
    state.v55Story.pending = [];
    if(state.mingTu) state.mingTu.active = null;
    V55Story.schedule(state, { eventId: 'v55_home_lamp', atMonth: (state.worldMonths || 1) + 1, key: 'shot_home_lamp' });
    saveState();
  });
  await page.click('[data-v4="continueLife"]');
  const homeLamp = await snap('v55-07-home-lamp.png');
  console.log(JSON.stringify({ newborn, birthResult, zhuazhou, renjian, qimeng, cult, homeLamp, errs }, null, 2));
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
