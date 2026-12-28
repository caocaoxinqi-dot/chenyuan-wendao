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
let firstChoiceTop = -1;

async function snap(name, need) {
  await sleep(260);
  const info = await page.evaluate(required => {
    const main = document.getElementById('appMain');
    const modal = document.getElementById('modalRoot');
    const text = (main ? main.innerText : '') + '\n' + (modal ? modal.innerText : '');
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    return {
      overflowX:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      mainOverflowX:main ? main.scrollWidth > main.clientWidth + 1 : false,
      modal:!!modal && getComputedStyle(modal).display !== 'none' && !!modal.querySelector('.modal-sheet'),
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
  console.log(name, JSON.stringify({ overflowX:info.overflowX, modal:info.modal, keyTexts:info.keyTexts }));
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
  await sleep(80);
}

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
  const baseState = await page.evaluate(() => JSON.parse(JSON.stringify(state)));
  const first = await snap('v70-01-mingtu-no-saga.png', []);
  firstChoiceTop = first.lastChoiceTop;

  const makePlot = async (seed, avoidId) => page.evaluate(({ base, seed, avoidId }) => {
    const s = JSON.parse(JSON.stringify(base));
    s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.ageMonths = 300; s.worldMonths = 200; s.realm = 5;
    s.stones = 260; s.hp = 100; s.heartDemon = 8; s.karma = Object.assign({}, s.karma || {}, { insight:60 });
    s.v55Story = s.v55Story || {};
    s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
    s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
    s.v55Story.sagaLog = { acts:[], endings:[] };
    if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
    delete s.v7Plot; delete s.v7Cosmos; delete s.v58Worlds;
    state = s;
    const p = V7Plot.ensure(s); p.nextCheckAt = 1;
    let tpl = null;
    for (let i = 0; i < 16; i++) {
      const candidate = V7Plot.pickFor(s, 'v70-shot-' + i);
      if (candidate && candidate.id !== avoidId) { tpl = candidate; break; }
    }
    if (!tpl) throw new Error('未抽到可用的随机剧情模板');
    const now = 200;
    V55Story.schedule(s, { eventId:'v7_plot_event', atMonth:now, key:'v70shot:' + tpl.id + ':' + now, meta:{ plotId:tpl.id, causalKey:tpl.id } });
    V55Story.tick(s, now);
    const sceneId = V55Story.nextScene(s);
    if (!sceneId) throw new Error('随机剧情未生成场景');
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    return { id:tpl.id, title:tpl.title };
  }, { base:baseState, seed, avoidId });

  const plotA = await makePlot('v70-plot-seed-a', '');
  await snap('v70-02-plot-seed-a.png', [plotA.title]);
  const plotB = await makePlot('v70-plot-seed-b', plotA.id);
  await snap('v70-03-plot-seed-b.png', [plotB.title]);

  const discovered = await page.evaluate(async base => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const s = JSON.parse(JSON.stringify(base));
    s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220; s.realm = 6; s.layer = 4;
    s.stones = 900; s.hp = 100; s.heartDemon = 8; s.karma = Object.assign({}, s.karma || {}, { insight:100 });
    s.bag = Object.assign({}, s.bag || {}, { lingcao:8, xuelian:4, chixue:3, puti:2, herb:6 });
    s.unlock40 = Object.assign({}, s.unlock40 || {}, {
      explore:{ at:1, via:'v70 截图' }, travel:{ at:1, via:'v70 截图' }, market:{ at:1, via:'v70 截图' },
      people:{ at:1, via:'v70 截图' }, sect:{ at:1, via:'v70 截图' }, ming:{ at:1, via:'v70 截图' }
    });
    s.v55Story = s.v55Story || {};
    s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
    s.v55Story.echoes = []; s.v55Story.seq = 0;
    s.v55Story.causal = {
      shot_c1:{ key:'shot_c1', label:'旧因一', text:'旧因。', month:200, ageMonths:300, source:'v70 截图' },
      shot_c2:{ key:'shot_c2', label:'旧因二', text:'旧因。', month:200, ageMonths:300, source:'v70 截图' }
    };
    s.v55Story.sagaLog = { acts:[{ id:'v70-shot-act', act:0, at:200 }], endings:[] };
    s.v6Discovery = { found:{}, introduced:{} };
    delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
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
    V55Story.unlockTab(state, 'renjian', 'v70 截图');
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    await wait(120);
    V6UI.injectPageExtras();
    const section = document.getElementById('v6DiscoveredSystems');
    const main = document.getElementById('appMain');
    if (section && main) main.scrollTop = Math.max(0, section.offsetTop - 80);
    return {
      found:V6Discovery.listFound(state),
      buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open)
    };
  }, baseState);
  await snap('v70-04-five-systems-discovered.png', ['诸天界门', '帝经神通', '极道神兵', '洞天福地', '丹道万药']);

  await page.evaluate(() => {
    state.stones = 900;
    V7Dao.learn(state, 'xingchen');
    V7Dao.branch(state, 'xingchen', '引星');
    V7Dao.insight(state, 'xingchen');
    V7Armory.grantMaterial(state, 'iron', 3);
    V7Armory.grantMaterial(state, 'jade', 1);
    V7Armory.forge(state, 'sword', 'iron');
    if (state.v7Cave && state.v7Cave.worldId) {
      V7Cave.plant(state, 0, 'lingcao');
      V7Cave.tame(state, 'fox');
      V7Cave.recruit(state, 'zhou');
      V7Cave.build(state, 'huhun');
      state.worldMonths += 3;
      V7Cave.tick(state);
    }
    V7Alchemy.learn(state, 'heal');
    V7Alchemy.brew(state, 'qi', '文火');
    V7Alchemy.brew(state, 'heal', '文火');
  });

  await openPanel('worlds', '#v7CosmosPanel');
  await snap('v70-05-worlds.png', ['诸天界门 · 万界穿行', '青冥剑界', '星墟残界']);
  await openPanel('dao', '#v7DaoPanel');
  await snap('v70-06-dao.png', ['帝经神通 · 大道树', '周天星斗经', '推演道痕']);
  await openPanel('armory', '#v7ArmoryPanel');
  await snap('v70-07-armory.png', ['极道神兵 · 本命器', '器灵', '温养器灵']);
  await openPanel('cave', '#v7CavePanel');
  await snap('v70-08-cave.png', ['洞天福地 · 万灵经营', '六块灵田', '护山大阵']);
  await openPanel('alchemy', '#v7AlchemyPanel');
  await snap('v70-09-alchemy.png', ['丹道万药 · 归一炉', '丹毒', '聚气丹']);

  await page.setViewportSize({ width:1440, height:900 });
  await page.waitForTimeout(160);
  await openPanel('worlds', '#v7CosmosPanel');
  await snap('v70-10-worlds-desktop.png', ['诸天界门 · 万界穿行', '青冥剑界']);

  const report = {
    version:'7.0.0',
    generatedAt:new Date().toISOString(),
    viewportMobile:{ width:390, height:844 },
    viewportDesktop:{ width:1440, height:900 },
    overflowX:rows.some(x => x.overflowX || x.mainOverflowX),
    pageerrors:pageerrors.slice(),
    fixedSagaVisible:rows.some(x => x.fixedSaga),
    lastChoiceTop:firstChoiceTop,
    lastChoiceVisible:firstChoiceTop >= 0 && firstChoiceTop < 844,
    keyTexts:Object.assign({}, ...rows.map(x => x.keyTexts)),
    discovered,
    plots:[plotA, plotB],
    shots:rows
  };
  fs.writeFileSync(path.join(shots, 'v70-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  const missing = rows.filter(x => Object.values(x.keyTexts).some(v => !v)).map(x => x.file);
  if (report.overflowX || report.pageerrors.length || report.fixedSagaVisible || !report.lastChoiceVisible || missing.length) {
    throw new Error('v70 截图验收失败：' + JSON.stringify({ overflowX:report.overflowX, pageerrors:report.pageerrors, fixedSagaVisible:report.fixedSagaVisible, lastChoiceTop:firstChoiceTop, missing }));
  }
  console.log('\nv70 report:', JSON.stringify({ overflowX:report.overflowX, pageerrors:report.pageerrors, fixedSagaVisible:report.fixedSagaVisible, lastChoiceTop:firstChoiceTop, shots:rows.length, keyTexts:report.keyTexts }));
} finally {
  await ctx.close();
  await browser.close();
  srv.server.close();
}
