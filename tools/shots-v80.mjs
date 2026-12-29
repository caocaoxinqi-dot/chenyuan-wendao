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
      nav:[...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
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
  console.log(name, JSON.stringify({ overflowX:info.overflowX, modal:info.modal, sheetWidth:info.sheetWidth, keyTexts:info.keyTexts }));
  return row;
}

async function prepRich(seed) {
  await page.evaluate(sd => {
    const base = window.__v80Base;
    const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
    const s0 = JSON.parse(JSON.stringify(base));
    s0.created = true; s0.mortalV4 = true; s0.worldSeed = sd;
    s0.worldMonths = 120; s0.ageMonths = 360; s0.realm = 8; s0.layer = 3;
    s0.hp = 100; s0.heartDemon = 6; s0.stones = 1800; s0.lifespanBonusYears = 0;
    s0.karma = Object.assign({}, s0.karma || {}, { insight:120, good:20 });
    s0.insight = 120;
    s0.bag = Object.assign({}, s0.bag || {}, { lingcao:20, xuelian:10, chixue:6, puti:6, herb:10, healPill:4, pojiePill:2, yanshouPill:2 });
    s0.flags = Object.assign({}, s0.flags || {}, { metLin:true, goodDeeds:12 });
    s0.titles = ['一剑问心']; s0.sect = 'qingming';
    s0.npcs = [{ id:'n_lin', name:'林晚照', storyKey:'lin', met:true, favor:25, alive:true, faction:'青冥剑宗', status:'同门' }, { id:'n_zhou', name:'周沉', storyKey:'zhou', met:true, favor:20, alive:true, faction:'散修', status:'故人' }];
    s0.v55Story = s0.v55Story || {};
    s0.v55Story.seen = {}; s0.v55Story.fired = {}; s0.v55Story.scheduled = []; s0.v55Story.pending = [];
    s0.v55Story.echoes = []; s0.v55Story.causal = {}; s0.v55Story.echoed = {}; s0.v55Story.seq = 0;
    s0.v55Story.sagaLog = { acts:[{ id:'v80-shot-act', act:0, at:100 }], endings:[] };
    s0.v6Discovery = { found:{ worlds:{at:110}, dao:{at:110}, armory:{at:110}, cave:{at:110}, alchemy:{at:110}, auction:{at:110}, sect:{at:110} }, introduced:{} };
    s0.v6Auction = { nextAt:138, lots:[], bidders:[], reputation:12, history:[{ at:110, lotId:'old', text:'旧拍落槌' }] };
    if (s0.mingTu) { s0.mingTu.active = null; s0.mingTu.queue = []; s0.mingTu.lastResult = null; }
    ['v7Plot','v7Cosmos','v7Dao','v7Armory','v7Cave','v7Alchemy','v8Chains','v8Objectives','v8Politics','v8Trade','v8Build','v8Combat','v8Bonds','v8Legacy','v8Codex','v8Flow'].forEach(k => delete s0[k]);
    const w = V7Cosmos.ensure(s0); w.unlocked = true; w.currentWorldId = 'qingming'; w.active = null;
    w.visited.qingming = { firstAt:100, lastAt:115, visits:2, identity:'青冥客卿', reputation:18, resources:{'青冥剑髓':1}, law:'剑', wanted:1, priceMod:1, climate:'剑意春涧' };
    w.visited.xingxu = { firstAt:105, lastAt:118, visits:1, identity:'观星客', reputation:4, resources:{'星髓神铁':1}, law:'星', wanted:0, priceMod:1, climate:'星尘寒夜' };
    w.routes = ['qingming','xingxu'];
    V7Plot.ensure(s0).nextCheckAt = 1;
    V7Dao.learn(s0, 'xingchen'); V7Dao.branch(s0, 'xingchen', '引星');
    for (let i = 0; i < 10 && !(V7Dao.ensure(s0).scriptures.xingchen || {}).power; i++) V7Dao.insight(s0, 'xingchen');
    for (let i = 0; i < 30 && num(V7Armory.ensure(s0).forgeStage, 0) < 1; i++) { V7Armory.grantMaterial(s0, 'star', 1); V7Armory.forge(s0, 'sword', 'star'); }
    if (num(V7Armory.ensure(s0).forgeStage, 0) >= 1) V7Armory.temper(s0);
    V7Cave.noteWorld(s0, 'qingming');
    if (!V7Cave.ensure(s0).worldId) V7Cave.open(s0, 'qingming');
    V7Cave.plant(s0, 0, 'lingcao'); V7Cave.plant(s0, 1, 'xuelian');
    V7Cave.tame(s0, 'fox'); V7Cave.recruit(s0, 'zhou'); V7Cave.build(s0, 'huhun'); V7Cave.upgradeVein(s0);
    for (const id of ['qi','heal','pojie','yanshou']) V7Alchemy.learn(s0, id);
    V7Cave.ensure(s0).plots.forEach(p => { if (p && p.plantId) p.plantedAt = s0.worldMonths - 12; });
    V7Plot.ensure(s0).threads = [{ id:'shot_thread', kind:'chance', label:'灵草机缘', dueAt:s0.worldMonths + 4 }];
    V8Chains.build(s0, true);
    V8World.ensureAll(s0);
    V8Bonds.remember(s0, '林晚照', '她替你挡下过一次盘查。', '恩情', 4);
    state = s0;
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
  }, seed);
  await sleep(160);
}

async function openPanel(key) {
  await page.evaluate(k => {
    if (typeof closeModal === 'function') closeModal();
    V8UI.injectPage();
    if (k === 'politics') { V8Politics.openPanel(); return; }
    if (k === 'trade') { V8Trade.openPanel(); return; }
    if (k === 'build') { V8Build.openPanel(); return; }
    if (k === 'legacy') { V8Legacy.openPanel(); return; }
    const entry = document.querySelector('#v8EntryStrip [data-v8open="' + k + '"]');
    if (!entry) throw new Error('未找到工具入口：' + k);
    entry.click();
  }, key);
  await page.waitForSelector('#modalRoot .modal-body[data-v8panel="' + key + '"]', { timeout:5000 });
  await page.evaluate(() => {
    const body = document.querySelector('#modalRoot .modal-body');
    if (body) body.scrollTop = 0;
  });
  await sleep(140);
}

let baseState = null;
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
  baseState = await page.evaluate(() => JSON.parse(JSON.stringify(state)));
  await page.evaluate(() => { window.__v80Base = JSON.parse(JSON.stringify(state)); });

  const first = await snap('v80-01-mingtu-first.png', ['初到人间', '岔路在前']);
  firstChoiceTop = first.lastChoiceTop;

  await prepRich('v80-shot');
  await page.evaluate(() => V8UI.injectPage());
  await snap('v80-02-next-strip.png', ['下一件值得做', '正在发生的事']);
  await page.evaluate(() => {
    const details = document.querySelectorAll('#v8ChainStrip details');
    details.forEach(d => { d.open = true; });
  });
  await sleep(120);
  await snap('v80-03-chain-strip.png', ['正在发生的事', '追下去', '收束']);

  await openPanel('objectives');
  await snap('v80-04-objectives.png', ['命途目标板', '完成', '暂缓', '放弃']);
  await openPanel('politics');
  await snap('v80-05-politics.png', ['界域政治', '势力', '通缉']);
  await openPanel('trade');
  await snap('v80-06-trade.png', ['诸天商路', '库存', '仓容']);
  await openPanel('build');
  await snap('v80-07-build.png', ['当前构筑', '共鸣']);

  const combat = await page.evaluate(() => {
    state.hp = 100; state.heartDemon = 6; state.bag.healPill = 2; state.bag.lingcao = 5;
    battle = { name:'试剑石傀', hp:999, maxHp:999, atk:30, def:10, intent:'charge', charging:true, round:1, logs:[], log:[], over:false };
    openModal('<div id="battleActions"></div>', false);
    V8UI.injectModal();
    const box = document.getElementById('v8CombatBox');
    if (box && box.querySelector('details')) box.querySelector('details').open = true;
    return !!box;
  });
  await snap('v80-08-combat-recon.png', ['战前侦察', '破招窗口', '界域']);
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });

  await openPanel('bonds');
  await snap('v80-09-bonds.png', ['人物关系网', '回音']);
  await openPanel('legacy');
  await snap('v80-10-legacy.png', ['此世因果账本', '前世']);
  await openPanel('codex');
  await snap('v80-11-codex.png', ['诸天图鉴', '帝经']);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => {
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    V8UI.injectPage();
  });
  await sleep(160);
  await openPanel('codex');
  const desk = await snap('v80-12-desktop-codex.png', ['诸天图鉴']);
  desktopCentered = desk.sheetWidth > 0 && desk.sheetWidth <= 720;

  const keyTexts = Object.fromEntries(requiredChecks.map(r => [r.key, r.ok]).filter(([, ok]) => ok));
  const missing = requiredChecks.filter(r => !r.ok).map(r => r.key);
  const report = {
    version:'8.0.0',
    build:'chenyuan-v80-8.0.0',
    generatedAt:new Date().toISOString(),
    viewportMobile:{ width:390, height:844 },
    viewportDesktop:{ width:1440, height:900 },
    overflowX:rows.some(x => x.overflowX || x.mainOverflowX),
    pageerrors:pageerrors.slice(),
    fixedSagaVisible:rows.some(x => x.fixedSaga),
    lastChoiceTop:firstChoiceTop,
    lastChoiceVisible:firstChoiceTop >= 0 && firstChoiceTop < 844,
    keyTexts,
    missing,
    desktopCentered,
    shots:rows
  };
  fs.writeFileSync(path.join(shots, 'v80-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  if (report.overflowX || report.pageerrors.length || report.fixedSagaVisible || !report.lastChoiceVisible || missing.length || !report.desktopCentered) {
    throw new Error('v80 截图验收失败：' + JSON.stringify({
      overflowX:report.overflowX,
      pageerrors:report.pageerrors,
      fixedSagaVisible:report.fixedSagaVisible,
      lastChoiceTop:firstChoiceTop,
      missing,
      desktopCentered:report.desktopCentered
    }));
  }
  console.log('\nv80 report:', JSON.stringify({
    overflowX:report.overflowX,
    pageerrors:report.pageerrors,
    fixedSagaVisible:report.fixedSagaVisible,
    lastChoiceTop:firstChoiceTop,
    keyTexts:report.keyTexts,
    shots:rows.length,
    desktopCentered:report.desktopCentered
  }));
} finally {
  await ctx.close();
  await browser.close();
  srv.server.close();
}
