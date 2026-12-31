import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'shots');
fs.mkdirSync(shots, { recursive: true });

const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const srv = await startServer(root);
const browser = await chromium.launch({ headless:true, executablePath:CHROME });
const ctx = await browser.newContext({ viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'block', deviceScaleFactor:2 });
const page = await ctx.newPage();
const pageerrors = [];
page.on('pageerror', error => pageerrors.push(error.message));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const rows = [];
const requiredChecks = [];
let firstChoiceTop = -1;
let desktopCentered = false;

async function snap(name, need) {
  await sleep(260);
  const info = await page.evaluate(required => {
    const main = document.getElementById('appMain');
    const modal = document.getElementById('modalRoot');
    const text = (main ? main.innerText : '') + '\n' + (modal ? modal.innerText : '');
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const sheet = modal ? modal.querySelector('.modal-sheet') : null;
    const rect = sheet ? sheet.getBoundingClientRect() : null;
    return {
      overflowX:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      mainOverflowX:main ? main.scrollWidth > main.clientWidth + 1 : false,
      modal:!!modal && getComputedStyle(modal).display !== 'none' && !!sheet,
      sheetWidth:rect ? Math.round(rect.width) : 0,
      sheetCenterDelta:rect ? Math.round((rect.left + rect.right) / 2 - window.innerWidth / 2) : 999,
      nav:[...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
      v9Entries:[...document.querySelectorAll('#v9EntryStrip [data-v9open]')].map(el => el.dataset.v9open),
      lastChoiceTop:choices.length ? Math.round(Math.max(...choices.map(el => el.getBoundingClientRect().top))) : -1,
      fixedSaga:/本世篇章|篇章卷宗|终卷|待启|第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(text),
      keyTexts:Object.fromEntries((required || []).map(k => [k, text.includes(k)]))
    };
  }, need || []);
  const file = 'shots/' + name;
  await page.screenshot({ path:path.join(root, file) });
  const row = { file, ...info };
  rows.push(row);
  for (const key of need || []) requiredChecks.push({ file, key, ok:!!info.keyTexts[key] });
  console.log(name, JSON.stringify({
    overflowX:info.overflowX,
    modal:info.modal,
    sheetWidth:info.sheetWidth,
    sheetCenterDelta:info.sheetCenterDelta,
    v9Entries:info.v9Entries,
    keyTexts:info.keyTexts
  }));
  return row;
}

async function prepRich(seed) {
  await page.evaluate(sd => {
    const s0 = JSON.parse(JSON.stringify(window.__v90Base));
    s0.created = true;
    s0.mortalV4 = true;
    s0.worldSeed = sd;
    s0.v6Life = Object.assign({}, s0.v6Life || {}, { seed:sd });
    s0.worldMonths = 126;
    s0.ageMonths = 360;
    s0.realm = 8;
    s0.layer = 3;
    s0.hp = 100;
    s0.heartDemon = 0;
    s0.stones = 5000;
    s0.insight = 200;
    s0.lifespanBonusYears = 0;
    s0.sect = 'qingming';
    s0.titles = ['一剑问心'];
    s0.karma = Object.assign({}, s0.karma || {}, { insight:200, good:20 });
    s0.bag = Object.assign({}, s0.bag || {}, {
      lingcao:30, xuelian:15, chixue:15, puti:15, herb:20, healPill:5, pojiePill:3, qiPill:3
    });
    s0.flags = Object.assign({}, s0.flags || {}, { metLin:true, goodDeeds:10 });
    s0.v6Discovery = {
      found:{
        worlds:{ at:120 }, dao:{ at:120 }, armory:{ at:120 }, cave:{ at:120 }, alchemy:{ at:120 },
        auction:{ at:120 }, sect:{ at:120 }, debate:{ at:120 }, dungeon:{ at:120 }, dynasty:{ at:120 }, rivals:{ at:120 }
      },
      introduced:{}
    };
    s0.v6Auction = Object.assign({}, s0.v6Auction || {}, {
      nextAt:138, lots:[], bidders:[], reputation:20, history:[{ at:120, lotId:'old', text:'旧拍落槌' }]
    });
    if (s0.mingTu) { s0.mingTu.active = null; s0.mingTu.queue = []; s0.mingTu.lastResult = null; }
    [
      'v7Plot','v7Cosmos','v7Dao','v7Armory','v7Cave','v7Alchemy',
      'v8Chains','v8Objectives','v8Politics','v8Trade','v8Build','v8Combat','v8Bonds','v8Legacy','v8Codex','v8Flow',
      'v9Hype','v9Fate','v9Sect','v9Auction','v9Arena','v9Crew','v9Secret'
    ].forEach(k => delete s0[k]);
    const w = V7Cosmos.ensure(s0);
    w.unlocked = true;
    w.currentWorldId = 'qingming';
    w.active = null;
    w.visited.qingming = { firstAt:100, lastAt:125, visits:2, identity:'青冥客卿', reputation:18, resources:{ '青冥剑髓':1 }, law:'剑', wanted:1, priceMod:1, climate:'剑意春涧' };
    w.routes = ['qingming'];
    V7Plot.ensure(s0).nextCheckAt = 1;
    V8World.ensureAll(s0);
    V9Wire.ensureAll(s0);

    const h = V9Hype.ensure(s0);
    h.value = 180;
    h.combo = 2;
    V9Hype.onHype(s0, '打脸', '大', '你反手一巴掌，全场都傻了。');
    const f = V9Fate.ensure(s0);
    f.points = 120;
    f.streak = 2;
    const sect = V9Sect.ensure(s0);
    sect.contribution = 120;
    sect.prestige = 30;
    const auc = V9Auction.ensure(s0);
    auc.reputation = 20;
    auc.luck = 35;
    auc.invites = 2;
    const arena = V9Arena.ensure(s0);
    arena.rank = 18;
    arena.points = 80;
    arena.wins = 3;
    const crew = V9Crew.ensure(s0);
    crew.reds.push({
      id:'red_shot', name:'苏挽月', archetype:'剑仙', favor:76, stage:'倾心',
      alive:true, giftAt:0, talkAt:0, trouble:'', memory:[]
    });
    crew.followers.push({
      id:'fol_shot', name:'钱多多', origin:'散修', specialty:'经商', loyalty:82,
      power:4, level:6, alive:true, status:'在侧', trouble:''
    });
    const secret = V9Secret.ensure(s0);
    secret.lastTick = 125;
    V9Secret.tick(s0, 126);

    state = s0;
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    if (window.V8UI) V8UI.injectPage();
    if (window.V9UI) V9UI.injectPage();
  }, seed);
  await page.waitForSelector('#v9EntryStrip', { timeout:5000 });
  await sleep(180);
}

async function openPanel(key) {
  await page.evaluate(k => {
    if (typeof closeModal === 'function') closeModal();
    const opened = window.V9UI && V9UI.openEntry(k);
    if (!opened) throw new Error('未找到 v9 入口：' + k);
  }, key);
  await page.waitForSelector('#modalRoot .modal-body[data-v9panel="' + key + '"]', { timeout:5000 });
  await page.evaluate(() => {
    const body = document.querySelector('#modalRoot .modal-body');
    if (body) body.scrollTop = 0;
  });
  await sleep(140);
}

let meta = null;
try {
  await page.goto(srv.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await sleep(320);
  await page.click('#startGame');
  await sleep(420);

  await page.evaluate(() => {
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
  });
  await sleep(180);
  meta = await page.evaluate(() => ({ version:window.CY_VERSION, build:window.CY_BUILD }));
  await page.evaluate(() => { window.__v90Base = JSON.parse(JSON.stringify(state)); });

  const first = await snap('v90-01-mingtu-first.png', ['初到人间', '岔路在前']);
  firstChoiceTop = first.lastChoiceTop;

  await prepRich('v90-shot');
  const strip = await snap('v90-02-v9-entry-strip.png', ['天命', '宗门', '拍卖', '天骄榜', '班底', '秘境', '爽点']);
  const entryKeys = strip.v9Entries.slice();

  await openPanel('hype');
  await snap('v90-03-hype-panel.png', ['爽点引擎', '震惊值', '称号与加成']);
  await openPanel('fate');
  await snap('v90-04-fate-panel.png', ['天命系统', '本月签到', '天命商城']);
  await openPanel('sect');
  await snap('v90-05-sect-panel.png', ['宗门崛起', '宗门地位', '宗门大比']);
  await openPanel('auction');
  await snap('v90-06-auction-panel.png', ['诸天拍卖会', '捡漏鉴宝', '黑市']);
  await openPanel('arena');
  await snap('v90-07-arena-panel.png', ['天骄榜', '诸天擂台', '赌斗']);
  await openPanel('crew');
  await snap('v90-08-crew-panel.png', ['红颜知己', '追随者班底', '苏挽月']);
  await openPanel('secret');
  await snap('v90-09-secret-panel.png', ['诸天秘境', '开启中的秘境', '秘境榜']);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => {
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    if (window.V8UI) V8UI.injectPage();
    if (window.V9UI) V9UI.injectPage();
  });
  await sleep(160);
  await openPanel('fate');
  const desk = await snap('v90-10-desktop-fate.png', ['天命系统', '本月签到']);
  desktopCentered = desk.sheetWidth > 0 && desk.sheetWidth <= 720 && Math.abs(desk.sheetCenterDelta) <= 4;

  const keyTexts = Object.fromEntries(requiredChecks.map(r => [r.key, r.ok]));
  const missing = requiredChecks.filter(r => !r.ok).map(r => r.key);
  const report = {
    version:meta.version,
    build:meta.build,
    generatedAt:new Date().toISOString(),
    viewportMobile:{ width:390, height:844 },
    viewportDesktop:{ width:1440, height:900 },
    overflowX:rows.some(x => x.overflowX || x.mainOverflowX),
    pageerrors:pageerrors.slice(),
    fixedSagaVisible:rows.some(x => x.fixedSaga),
    lastChoiceTop:firstChoiceTop,
    lastChoiceVisible:firstChoiceTop >= 0 && firstChoiceTop < 844,
    entryKeys,
    keyTexts,
    missing,
    desktopCentered,
    shots:rows
  };
  fs.writeFileSync(path.join(shots, 'v90-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  if (
    report.version !== '10.0.0' ||
    report.build !== 'chenyuan-v100-10.0.0' ||
    report.overflowX ||
    report.pageerrors.length ||
    report.fixedSagaVisible ||
    !report.lastChoiceVisible ||
    missing.length ||
    !report.desktopCentered
  ) {
    throw new Error('v90 截图验收失败：' + JSON.stringify({
      version:report.version,
      build:report.build,
      overflowX:report.overflowX,
      pageerrors:report.pageerrors,
      fixedSagaVisible:report.fixedSagaVisible,
      lastChoiceTop:firstChoiceTop,
      missing,
      desktopCentered:report.desktopCentered
    }));
  }
  console.log('\nv90 report:', JSON.stringify({
    version:report.version,
    build:report.build,
    overflowX:report.overflowX,
    pageerrors:report.pageerrors,
    fixedSagaVisible:report.fixedSagaVisible,
    lastChoiceTop:firstChoiceTop,
    entryKeys,
    keyTexts:report.keyTexts,
    shots:rows.length,
    desktopCentered:report.desktopCentered
  }));
} finally {
  await ctx.close();
  await browser.close();
  srv.server.close();
}
