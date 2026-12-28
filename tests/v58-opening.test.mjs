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
  await sleep(300);

  console.log('\n[1] 创角页无年龄选择、无旧世入局文案');
  {
    const res = await page.evaluate(() => {
      const text = document.querySelector('#modalRoot .modal-sheet')?.innerText || '';
      const body = document.querySelector('#modalRoot .modal-body');
      return {
        ages: document.querySelectorAll('[data-v5="pickStartAge"]').length,
        text,
        scrollable: !!body && body.scrollHeight > body.clientHeight
      };
    });
    assert(res.ages === 0, '创角页不存在 [data-v5="pickStartAge"]');
    assert(!res.text.includes('命途起手') && !res.text.includes('旧世入局'), '创角页不再显示「命途起手 / 旧世入局」');
    assert(res.scrollable, '创角弹窗内部可滚动，便于验证重选保持视野');
  }

  console.log('\n[2] 重选灵根与先天命格后 .modal-body 滚动位置保持');
  {
    const scrollCheck = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 40));
      const body = () => document.querySelector('#modalRoot .modal-body');
      const root = document.querySelector('[data-v5="pickRoot"]');
      const beforeRoot = Math.max(80, (root?.offsetTop || 500) - 130);
      body().scrollTop = beforeRoot;
      const rootBefore = body().scrollTop;
      root.click();
      await wait();
      const rootAfter = body().scrollTop;
      const talent = document.querySelectorAll('[data-v5="pickTalent"]')[1] || document.querySelector('[data-v5="pickTalent"]');
      const beforeTalent = Math.max(80, (talent?.offsetTop || 700) - 130);
      body().scrollTop = beforeTalent;
      const talentBefore = body().scrollTop;
      talent.click();
      await wait();
      const talentAfter = body().scrollTop;
      return { rootBefore, rootAfter, talentBefore, talentAfter };
    });
    assert(Math.abs(scrollCheck.rootBefore - scrollCheck.rootAfter) <= 2, `选择灵根后滚动位置保持：${scrollCheck.rootBefore} → ${scrollCheck.rootAfter}`);
    assert(Math.abs(scrollCheck.talentBefore - scrollCheck.talentAfter) <= 2, `选择先天命格后滚动位置保持：${scrollCheck.talentBefore} → ${scrollCheck.talentAfter}`);
  }

  console.log('\n[3] 新局固定 0 岁、仅命途页签、390×844 首屏可用');
  {
    await page.click('#startGame');
    await sleep(450);
    const res = await page.evaluate(() => {
      const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      const lastChoiceTop = choices.length ? Math.round(Math.max(...choices.map(x => x.getBoundingClientRect().top))) : -1;
      return {
        ageMonths: state.ageMonths,
        navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
        lastChoiceTop,
        overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth
      };
    });
    assert(res.ageMonths === 0, `新局固定从 0 月龄开始：${res.ageMonths}`);
    assert(res.navs.join(',') === 'mingtu', `开局仍只有命途页签：${res.navs.join(',')}`);
    assert(res.lastChoiceTop >= 0 && res.lastChoiceTop < 844 && !res.overflowX, `390×844 首屏岔路可见且无横向溢出：${res.lastChoiceTop}`);
  }

  console.log('\n[4] 旧存档已有年龄不被改写');
  {
    await page.evaluate(() => {
      state.ageMonths = 50 * 12;
      saveState();
    });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof state !== 'undefined' && state && state.created, null, { timeout: 20000 });
    const age = await page.evaluate(() => state.ageMonths);
    assert(age === 600, `旧存档 50 岁保持不变：${age}`);
  }

  assert(errs.length === 0, `开局整改 0 pageerror${errs.length ? '：' + errs.join('; ') : ''}`);
  await ctx.close();
} finally {
  await browser.close();
  srv.server.close();
}
console.log(`\nV58Opening: ${passed} passed, ${failed} failed`);
if (failed) { console.error(failures.join('\n')); process.exit(1); }
