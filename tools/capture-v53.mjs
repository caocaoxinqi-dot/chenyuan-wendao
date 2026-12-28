import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from './test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.join(root, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

const srv = await startServer(root);
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const results = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function freshPage() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block', deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await sleep(600);
  return { ctx, page };
}
async function saveShot(page, name, checkExpr) {
  await sleep(420);
  const info = await page.evaluate(fnStr => {
    const extra = fnStr ? eval('(' + fnStr + ')')() : {};
    const docOverflow = document.documentElement.scrollWidth > window.innerWidth;
    const main = document.getElementById('appMain');
    const mainOverflow = main ? main.scrollWidth > main.clientWidth + 1 : false;
    return Object.assign({ docOverflow, mainOverflow, vw: window.innerWidth, vh: window.innerHeight }, extra);
  }, checkExpr ? checkExpr.toString() : '');
  await page.screenshot({ path: path.join(SHOTS, name) });
  results.push({ file: 'shots/' + name, ok: !info.docOverflow && !info.mainOverflow, info });
  console.log(name, !info.docOverflow && !info.mainOverflow ? 'OK' : 'CHECK', JSON.stringify(info));
}

try {
  {
    const { ctx, page } = await freshPage();
    await saveShot(page, 'v53-onboard.png', () => {
      const sheet = document.querySelector('#modalRoot .modal-sheet');
      if (sheet) sheet.scrollTop = 0;
      return { noMingtuTitle: !document.body.innerText.includes('命途起点'), startBtnText: document.getElementById('startGame')?.innerText };
    });
    await ctx.close();
  }

  {
    const { ctx, page } = await freshPage();
    await page.click('#startGame');
    await sleep(600);
    await saveShot(page, 'v53-mingtu.png', () => {
      const main = document.getElementById('appMain');
      if (main) main.scrollTop = 0;
      window.scrollTo(0, 0);
      const btns = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      const last = btns[btns.length - 1]?.getBoundingClientRect();
      return { lastChoiceTop: last ? last.top : -1, choices: btns.length, goalBar: document.querySelector('.v53-goal-bar')?.innerText };
    });

    await page.click('#bottomNav [data-nav="renjian"]');
    await sleep(450);
    await saveShot(page, 'v53-renjian.png', () => ({
      cards: document.querySelectorAll('[data-feature-card]').length,
      lockedCards: document.querySelectorAll('[data-locked-feature]').length
    }));

    await page.click('[data-feature-card="market"]');
    await sleep(450);
    await saveShot(page, 'v53-market.png', () => {
      const body = document.querySelector('#modalRoot .modal-body');
      const anchor = [...document.querySelectorAll('#modalRoot *')].find(el => el.children.length === 0 && /限时采购订单/.test(el.textContent || ''));
      if (body && anchor) {
        const target = anchor.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 8;
        body.scrollTop = Math.max(0, target);
      }
      return {
        hasMarket: body?.innerText.includes('市井跑商'),
        hasOrders: body?.innerText.includes('限时采购订单'),
        acceptButtons: document.querySelectorAll('[data-v4="acceptTradeOrder"]').length
      };
    });
    await page.evaluate(() => closeModal());
    await sleep(250);

    await page.evaluate(() => V5Plus.openLifespanPanel());
    await sleep(300);
    await saveShot(page, 'v53-lifespan.png', () => {
      const body = document.querySelector('#modalRoot .modal-body');
      if (body) body.scrollTop = 0;
      const det = document.querySelector('details.v53-locked-life');
      return {
        summary: det?.querySelector('summary')?.innerText,
        folded: det ? !det.open : false,
        emberTitle: document.querySelector('.v5plus-ember-title')?.innerText
      };
    });
    await page.evaluate(() => closeModal());

    await page.evaluate(() => {
      state.realm = 9; state.layer = 4; state.immortalLife = false;
      state.immortalTribMonth = (state.worldMonths || 1) + 3600 * 12 * 0.7;
      state.v5plus.combat.wounds = [{ id: 'w_i1', type: 'foundation', severity: 2, name: '道基裂纹', lifePenaltyMonths: 0 }];
      window.V5Plus.openLifespanPanel();
    });
    await sleep(350);
    await saveShot(page, 'v53-immortal.png', () => {
      const body = document.querySelector('#modalRoot .modal-body');
      if (body) body.scrollTop = 0;
      return { emberTitle: document.querySelector('.v5plus-ember-title')?.innerText, emberSub: document.querySelector('.v5plus-ember-sub')?.innerText, crackPaths: document.querySelectorAll('.v5-ember-crack').length };
    });
    await page.evaluate(() => closeModal());
    await ctx.close();
  }

  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block', deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { try { Object.defineProperty(window, 'BarcodeDetector', { value: undefined }); } catch (_) {} });
    const page = await ctx.newPage();
    await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
    await page.waitForSelector('#startGame');
    await sleep(500);
    await page.evaluate(() => V5Qr.openRecv());
    await sleep(450);
    await saveShot(page, 'v53-qr.png', () => ({
      capText: document.getElementById('v5qrCapBox')?.innerText.slice(0, 50),
      pastePresent: !!document.getElementById('v5qrPasteBox')
    }));
    await ctx.close();
  }

  {
    const { ctx, page } = await freshPage();
    await page.click('#startGame');
    await sleep(450);
    await page.evaluate(() => {
      state.lifespanBonusYears = 50000; state.realm = 2; state.layer = 5;
      state.talentsV5 = ['jianxin']; state.v34.battleStyle = 'sword';
      state.v34.battlePrep = { mainArt: 'sword', offhand: 'qingfeng', elixir: 'qiPill' };
      bagAdd('qiPill', 10); bagAdd('healPill', 10);
      V34Systems.startHuntFight(1, { boss: true, enemyName: '三阶段太古魔神', powerMul: 1.5 });
      V5Plus.enhanceFight(window.__v4Fight, { boss: true });
      window.__v4Fight.momentum = 6;
      V5Plus.renderFightV5();
    });
    await sleep(400);
    await saveShot(page, 'v53-battle.png', () => ({
      buildBtn: document.querySelector('[data-build-action="1"]')?.innerText,
      prepBar: document.querySelector('.v5plus-build-bar')?.innerText
    }));
    await ctx.close();
  }
} finally {
  await browser.close();
  srv.server.close();
}

fs.writeFileSync(path.join(SHOTS, 'v53-shots-report.json'), JSON.stringify(results, null, 2), 'utf8');
const bad = results.filter(r => !r.ok);
if (bad.length) { console.error('Overflow issues:', bad.map(b => b.file)); process.exit(1); }
console.log(`All ${results.length} screenshots captured with 0 horizontal overflow.`);
