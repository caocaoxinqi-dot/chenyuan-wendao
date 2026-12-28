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
      sheetCentered:rect ? Math.abs((rect.left + rect.width / 2) - window.innerWidth / 2) <= 2 : false,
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

async function openPanel(key, selector) {
  await page.evaluate(k => {
    if (typeof closeModal === 'function') closeModal();
    V6UI.injectPageExtras();
    const button = document.querySelector('[data-v6open="' + k + '"]');
    if (!button) throw new Error('未找到系统入口：' + k);
    button.click();
  }, key);
  await page.waitForSelector(selector, { timeout:5000 });
  await page.evaluate(() => {
    const body = document.querySelector('#modalRoot .modal-body');
    if (body) body.scrollTop = 0;
  });
  await sleep(100);
}

async function makePlotScene({ plotId, seed, priorTiers, focusCard }) {
  const info = await page.evaluate(({ base, plotId, seed, priorTiers, focusCard }) => {
    const s = JSON.parse(JSON.stringify(base));
    s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.ageMonths = 300; s.worldMonths = 200; s.realm = 6; s.layer = 4;
    s.stones = 900; s.hp = 100; s.heartDemon = 8; s.karma = Object.assign({}, s.karma || {}, { insight:100 });
    s.bag = Object.assign({}, s.bag || {}, { lingcao:8, xuelian:4, chixue:3, puti:2, herb:6 });
    s.v55Story = s.v55Story || {};
    s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
    s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
    s.v55Story.sagaLog = { acts:[], endings:[] };
    if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
    delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
    delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
    state = s;
    const p = V7Plot.ensure(s);
    p.nextCheckAt = 1;
    for (const tier of priorTiers || []) {
      const prior = V7Plot.ALL.find(t => t.tier === tier && !t.worldOnly);
      if (!prior) throw new Error('缺少节奏示例模板：' + tier);
      const result = V7Plot.resolve(s, 'v7_plot_event', 0, { plotId:prior.id });
      if (!result) throw new Error('节奏示例结算失败：' + prior.id);
      s.worldMonths += 1;
    }
    const t = V7Plot.BY_ID[plotId];
    if (!t) throw new Error('未找到随机剧情模板：' + plotId);
    const now = s.worldMonths;
    V55Story.schedule(s, { eventId:'v7_plot_event', atMonth:now, key:'v71shot:' + plotId + ':' + now, meta:{ plotId:t.id, causalKey:t.id } });
    V55Story.tick(s, now);
    const sceneId = V55Story.nextScene(s);
    if (!sceneId) throw new Error('随机剧情未生成场景：' + plotId);
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    return { id:t.id, title:t.title, tier:t.tier, text:t.text, sceneId, history:(s.v7Plot.history || []).slice(-3).map(h => h.tier) };
  }, { base:baseState, plotId, seed, priorTiers, focusCard });
  await sleep(120);
  if (focusCard) {
    await page.evaluate(() => {
      const card = document.getElementById('v7PlotCard');
      const main = document.getElementById('appMain');
      if (card && main) main.scrollTop = Math.max(0, card.offsetTop - 96);
    });
    await sleep(120);
  }
  return info;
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
  const first = await snap('v71-01-mingtu-no-saga.png', ['初到人间', '岔路在前']);
  firstChoiceTop = first.lastChoiceTop;

  const minor = await makePlotScene({ plotId:'p_minor_market_stone', seed:'v71-minor', priorTiers:[], focusCard:false });
  await snap('v71-02-minor-event.png', ['坊市验石', '小事', '岔路在前']);
  const normal = await makePlotScene({ plotId:'p_adult_alchemy_market', seed:'v71-normal', priorTiers:[], focusCard:false });
  await snap('v71-03-normal-event.png', ['药铺里最后一味药', '普通', '岔路在前']);
  const important = await makePlotScene({ plotId:'p_youth_sect', seed:'v71-important', priorTiers:[], focusCard:false });
  await snap('v71-04-important-event.png', ['山门前的三块玉牌', '重要', '岔路在前']);
  const payoff = await makePlotScene({ plotId:'p_payoff_arena', seed:'v71-payoff', priorTiers:[], focusCard:false });
  await snap('v71-05-payoff-event.png', ['擂台断剑', '爽点', '下一剑，你接不起']);
  const rhythm = await makePlotScene({ plotId:'p_minor_market_stone', seed:'v71-rhythm', priorTiers:['minor', 'normal', 'payoff'], focusCard:true });
  await snap('v71-06-rhythm-three-events.png', ['眼下之事', '近三次：小事 → 普通 → 爽点']);

  const discovered = await page.evaluate(async base => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const s = JSON.parse(JSON.stringify(base));
    s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220; s.realm = 6; s.layer = 4;
    s.stones = 1800; s.hp = 100; s.heartDemon = 8; s.karma = Object.assign({}, s.karma || {}, { insight:120 });
    s.bag = Object.assign({}, s.bag || {}, { lingcao:20, xuelian:10, chixue:6, puti:6, herb:10 });
    s.unlock40 = Object.assign({}, s.unlock40 || {}, {
      explore:{ at:1, via:'v71 截图' }, travel:{ at:1, via:'v71 截图' }, market:{ at:1, via:'v71 截图' },
      people:{ at:1, via:'v71 截图' }, sect:{ at:1, via:'v71 截图' }, ming:{ at:1, via:'v71 截图' }
    });
    s.v55Story = s.v55Story || {};
    s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
    s.v55Story.echoes = []; s.v55Story.seq = 0;
    s.v55Story.causal = {
      shot_c1:{ key:'shot_c1', label:'旧因一', text:'旧因。', month:200, ageMonths:300, source:'v71 截图' },
      shot_c2:{ key:'shot_c2', label:'旧因二', text:'旧因。', month:200, ageMonths:300, source:'v71 截图' }
    };
    s.v55Story.sagaLog = { acts:[{ id:'v71-shot-act', act:0, at:200 }], endings:[] };
    s.v6Discovery = { found:{}, introduced:{} };
    delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
    delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
    if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
    state = s;
    for (const key of ['worlds', 'dao', 'armory', 'cave', 'alchemy']) {
      const storyId = V6Narrative.trigger(state, key);
      const scene = V34Destiny.currentScene();
      if (!storyId || !scene || !scene.choices || !scene.choices[0]) throw new Error('发现事件失败：' + key);
      scene.choices[0].run();
      if (state.mingTu) { state.mingTu.active = null; state.mingTu.queue = []; state.mingTu.lastResult = null; }
      if (state.v55Story) state.v55Story.pending = [];
      state.worldMonths++;
    }
    V55Story.unlockTab(state, 'renjian', 'v71 截图');
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    await wait(120);
    V6UI.injectPageExtras();
    const section = document.getElementById('v6DiscoveredSystems');
    const main = document.getElementById('appMain');
    if (section && main) main.scrollTop = Math.max(0, section.offsetTop - 72);
    return {
      found:V6Discovery.listFound(state),
      buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open)
    };
  }, baseState);
  await snap('v71-07-six-systems-overview.png', ['已经遇见的路', '诸天界门', '帝经神通', '极道神兵', '洞天福地', '丹道万药']);

  const setup = await page.evaluate(() => {
    const s = state;
    s.stones = 1800;
    s.hp = 100;
    s.heartDemon = 8;
    s.karma = Object.assign({}, s.karma || {}, { insight:120 });
    s.bag = Object.assign({}, s.bag || {}, { lingcao:20, xuelian:10, chixue:6, puti:6, herb:10 });
    const w = V7Cosmos.ensure(s);
    w.unlocked = true;
    if (!w.active) V7Cosmos.startJourney(s, 'qingming');
    V7Dao.learn(s, 'xingchen');
    V7Dao.branch(s, 'xingchen', '引星');
    V7Dao.insight(s, 'xingchen');
    for (const id of ['iron', 'jade', 'star', 'dragon']) V7Armory.grantMaterial(s, id, 2);
    for (const id of ['iron', 'jade', 'star', 'dragon']) {
      const result = V7Armory.forge(s, 'sword', id);
      if (result.ok) break;
    }
    V7Armory.temper(s);
    V7Cave.noteWorld(s, 'qingming');
    V7Cave.plant(s, 0, 'lingcao');
    V7Cave.plant(s, 1, 'xuelian');
    V7Cave.tame(s, 'fox');
    V7Cave.recruit(s, 'zhou');
    V7Cave.build(s, 'huhun');
    V7Cave.upgradeVein(s);
    s.worldMonths += 3;
    V7Cave.tick(s);
    for (const id of ['qi', 'heal', 'pojie', 'yanshou']) V7Alchemy.learn(s, id);
    V7Alchemy.brew(s, 'qi', '文火');
    V7Alchemy.brew(s, 'heal', '文火');
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    return {
      worlds:V7Cosmos.ensure(s).currentWorldId,
      dao:Object.keys(V7Dao.ensure(s).scriptures),
      armory:V7Armory.ensure(s).forgeStage,
      cave:V7Cave.ensure(s).plots.filter(Boolean).length,
      alchemy:Object.keys(V7Alchemy.ensure(s).recipes)
    };
  });

  await openPanel('worlds', '#v7CosmosPanel');
  await snap('v71-08-worlds.png', ['诸天界门 · 万界穿行', '当前世界', '离开代价', '下一步能拿', '13 界', '正在穿行']);
  await openPanel('dao', '#v7DaoPanel');
  await snap('v71-09-dao.png', ['帝经神通 · 大道树', '下一层', '共鸣', '反噬', '推演道痕', '已修']);
  await openPanel('armory', '#v7ArmoryPanel');
  await snap('v71-10-armory.png', ['极道神兵 · 本命器', '下一阶', '器灵', '亲和', '裂痕', '成功率']);
  await openPanel('cave', '#v7CavePanel');
  await snap('v71-11-cave.png', ['洞天福地 · 万灵经营', '灵脉', '气候', '防御', '六块灵田', '一键安排', '下一设施']);
  await openPanel('alchemy', '#v7AlchemyPanel');
  await snap('v71-12-alchemy.png', ['丹道万药 · 归一炉', '已会', '下一张', '丹毒', '药抗', '丹劫']);

  await page.setViewportSize({ width:1440, height:900 });
  await page.waitForTimeout(160);
  await openPanel('worlds', '#v7CosmosPanel');
  const desktop = await snap('v71-13-worlds-desktop.png', ['诸天界门 · 万界穿行', '当前世界', '13 界']);
  desktopCentered = desktop.sheetCentered && desktop.sheetWidth <= 700;

  const keyTexts = {};
  for (const check of requiredChecks) keyTexts[check.key] = (keyTexts[check.key] !== false) && check.ok;
  const missing = requiredChecks.filter(x => !x.ok).map(x => ({ file:x.file, key:x.key }));
  const report = {
    version:'7.1.0',
    build:'chenyuan-v71-7.1.0',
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
    discovered,
    setup,
    plots:{ minor, normal, important, payoff, rhythm },
    sixSystems:['plot', 'worlds', 'dao', 'armory', 'cave', 'alchemy'],
    desktopCentered,
    shots:rows
  };
  fs.writeFileSync(path.join(shots, 'v71-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  if (report.overflowX || report.pageerrors.length || report.fixedSagaVisible || !report.lastChoiceVisible || missing.length || !report.desktopCentered) {
    throw new Error('v71 截图验收失败：' + JSON.stringify({
      overflowX:report.overflowX,
      pageerrors:report.pageerrors,
      fixedSagaVisible:report.fixedSagaVisible,
      lastChoiceTop:firstChoiceTop,
      missing,
      desktopCentered
    }));
  }
  console.log('\nv71 report:', JSON.stringify({
    overflowX:report.overflowX,
    pageerrors:report.pageerrors,
    fixedSagaVisible:report.fixedSagaVisible,
    lastChoiceTop:firstChoiceTop,
    keyTexts:report.keyTexts,
    shots:rows.length,
    desktopCentered
  }));
} finally {
  await ctx.close();
  await browser.close();
  srv.server.close();
}
