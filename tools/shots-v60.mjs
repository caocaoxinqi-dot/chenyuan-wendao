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
const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: 'zh-CN',
  serviceWorkers: 'block',
  deviceScaleFactor: 2
});
const page = await ctx.newPage();
const pageerrors = [];
page.on('pageerror', err => pageerrors.push(err.message));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const shotRows = [];

async function snap(name) {
  await sleep(260);
  const info = await page.evaluate(() => {
    const main = document.getElementById('appMain');
    const modal = document.getElementById('modalRoot');
    return {
      overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      mainOverflowX: main ? main.scrollWidth > main.clientWidth + 1 : false,
      modal: !!modal && getComputedStyle(modal).display !== 'none' && !!modal.querySelector('.modal-sheet'),
      nav: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav)
    };
  });
  const file = 'shots/' + name;
  await page.screenshot({ path: path.join(root, file) });
  const row = { file, ...info };
  shotRows.push(row);
  console.log(name, JSON.stringify(info));
  return row;
}

async function openSystem(key, panelSelector) {
  await page.evaluate(k => {
    if (typeof closeModal === 'function') closeModal();
    V6UI.injectPageExtras();
    const button = document.querySelector('[data-v6open="' + k + '"]');
    if (!button) throw new Error('未找到系统入口：' + k);
    button.click();
  }, key);
  await page.waitForSelector(panelSelector, { timeout: 5000 });
  await sleep(80);
}

try {
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await sleep(350);

  console.log('\n[1] 无出生地创角页与第一世首屏');
  const onboarding = await page.evaluate(() => {
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    const text = sheet ? sheet.innerText : '';
    const body = document.querySelector('#modalRoot .modal-body');
    return {
      controls: document.querySelectorAll('[data-v5="pickOrigin"], [data-v5="pickRegion"], [data-v5="randomOrigin"], [data-v5="pickStartAge"]').length,
      hasBirthCopy: /出生地|选择出生|随机出生|重选出生|地区选择/.test(text),
      hasRoot: document.querySelectorAll('[data-v5="pickRoot"]').length > 0,
      hasTalent: document.querySelectorAll('[data-v5="pickTalent"]').length > 0,
      scrollable: !!body && body.scrollHeight > body.clientHeight,
      overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth
    };
  });
  await snap('v60-01-onboarding.png');

  await page.click('#startGame');
  await sleep(420);
  const firstLife = await page.evaluate(() => {
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const prose = document.querySelector('.v6-scene-card .v4-prose');
    const style = prose ? getComputedStyle(prose) : null;
    const fontSize = style ? parseFloat(style.fontSize) : 0;
    const lineHeight = style ? parseFloat(style.lineHeight) : 0;
    return {
      ageMonths: state.ageMonths,
      navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
      choiceCount: choices.length,
      lastChoiceTop: choices.length ? Math.round(Math.max(...choices.map(el => el.getBoundingClientRect().top))) : -1,
      overflowX: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      fontSize,
      lineRatio: fontSize ? lineHeight / fontSize : 0
    };
  });
  await snap('v60-02-first-life.png');
  const baseState = await page.evaluate(() => JSON.parse(JSON.stringify(state)));

  console.log('\n[2] v5.8 三系统发现前后与面板');
  const v58Before = await page.evaluate(async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const s = JSON.parse(JSON.stringify(state));
    s.created = true;
    s.mortalV4 = true;
    s.ageMonths = 240;
    s.worldMonths = 220;
    s.unlock40 = Object.assign({}, s.unlock40 || {}, {
      explore: { at: 1, via: 'v60 截图验收' },
      travel: { at: 1, via: 'v60 截图验收' },
      market: { at: 1, via: 'v60 截图验收' },
      people: { at: 1, via: 'v60 截图验收' },
      sect: { at: 1, via: 'v60 截图验收' },
      ming: { at: 1, via: 'v60 截图验收' }
    });
    V55Story.unlockTab(s, 'renjian', 'v60 截图验收');
    V55Story.unlockTab(s, 'bag', 'v60 截图验收');
    s.v55Story = s.v55Story || {};
    s.v55Story.seen = {};
    s.v55Story.fired = {};
    s.v55Story.scheduled = [];
    s.v55Story.pending = [];
    s.v55Story.echoes = [];
    s.v55Story.causal = {};
    s.v55Story.seq = 0;
    s.v55Story.sagaLog = { acts: [{ id: 'v60-shots-act', act: 0, at: 200 }], endings: [] };
    s.v6Discovery = { found: {}, introduced: {} };
    delete s.v58Worlds;
    delete s.v58Rivals;
    delete s.v58Aspect;
    delete s.v6Dungeon;
    delete s.v6Sect;
    delete s.v6Dynasty;
    delete s.v6Auction;
    delete s.v6Debate;
    if (s.mingTu) {
      s.mingTu.active = null;
      s.mingTu.queue = [];
      s.mingTu.lastResult = null;
    }
    state = s;
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    await wait(90);
    V6UI.injectPageExtras();
    const main = document.getElementById('appMain');
    main.scrollTop = main.scrollHeight;
    await wait(40);
    const labels = {
      worlds: V6Discovery.LABELS.worlds,
      rivals: V6Discovery.LABELS.rivals,
      aspect: V6Discovery.LABELS.aspect
    };
    return {
      labels,
      buttons: [...document.querySelectorAll('[data-v6open]')].map(el => el.dataset.v6open),
      text: main.innerText
    };
  });
  await snap('v60-03-v58-before.png');

  const v58After = await page.evaluate(async () => {
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const keys = ['worlds', 'rivals', 'aspect'];
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      state.worldMonths = 220 + i;
      const storyId = V6Narrative.trigger(state, key);
      const scene = V34Destiny.currentScene();
      if (!storyId || !scene || !scene.choices || !scene.choices[0]) {
        throw new Error('未能触发发现事件：' + key);
      }
      scene.choices[0].run();
      if (state.mingTu) {
        state.mingTu.active = null;
        state.mingTu.lastResult = null;
        state.mingTu.queue = [];
      }
      if (state.v55Story) state.v55Story.pending = [];
    }
    state.worldMonths = 223;
    if (state.mingTu) {
      state.mingTu.active = null;
      state.mingTu.lastResult = null;
      state.mingTu.queue = [];
    }
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    await wait(90);
    V6UI.injectPageExtras();
    const section = document.getElementById('v6DiscoveredSystems');
    const main = document.getElementById('appMain');
    if (section) main.scrollTop = Math.max(0, section.offsetTop - 90);
    await wait(40);
    return {
      labels: {
        worlds: V6Discovery.LABELS.worlds,
        rivals: V6Discovery.LABELS.rivals,
        aspect: V6Discovery.LABELS.aspect
      },
      buttons: [...document.querySelectorAll('[data-v6open]')].map(el => el.dataset.v6open),
      text: main.innerText
    };
  });
  await snap('v60-04-v58-after.png');

  await page.evaluate(() => {
    if (typeof closeModal === 'function') closeModal();
    const button = document.querySelector('[data-v6open="worlds"]');
    if (button) button.click();
  });
  await page.waitForFunction(() => (document.getElementById('modalRoot')?.innerText || '').includes('诸天万界'), null, { timeout: 5000 });
  await sleep(100);
  const worldsText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await snap('v60-05-v58-worlds.png');

  await page.evaluate(() => {
    if (typeof closeModal === 'function') closeModal();
    const button = document.querySelector('[data-v6open="rivals"]');
    if (button) button.click();
  });
  await page.waitForFunction(() => (document.getElementById('modalRoot')?.innerText || '').includes('本世群像'), null, { timeout: 5000 });
  await sleep(100);
  const rivalsText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await snap('v60-06-v58-rivals.png');

  await page.evaluate(() => {
    if (typeof closeModal === 'function') closeModal();
    const button = document.querySelector('[data-v6open="aspect"]');
    if (button) button.click();
  });
  await page.waitForFunction(() => (document.getElementById('modalRoot')?.innerText || '').includes('终极技'), null, { timeout: 5000 });
  await sleep(100);
  const aspectText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  await snap('v60-07-v58-aspect.png');

  console.log('\n[3] 命途、战斗与书卷');
  await page.evaluate(base => {
    state = JSON.parse(JSON.stringify(base));
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
  }, baseState);
  await sleep(160);
  await page.click('[data-v4="chooseScene"]');
  await sleep(320);
  const mingtuText = await page.evaluate(() => document.getElementById('appMain')?.innerText || '');
  const mingtuShot = await snap('v60-08-mingtu.png');

  await page.evaluate(base => {
    state = JSON.parse(JSON.stringify(base));
    if (typeof closeModal === 'function') closeModal();
    state.lifespanBonusYears = 50000;
    state.realm = 2;
    state.layer = 5;
    state.talentsV5 = ['jianxin'];
    V34Systems.ensureV34(state);
    state.v34.battleStyle = 'sword';
    state.v34.battlePrep = { mainArt: 'sword', offhand: 'qingfeng', elixir: 'qiPill' };
    bagAdd('qiPill', 10);
    bagAdd('healPill', 10);
    V34Systems.startHuntFight(1, { boss: true, enemyName: '三阶段太古魔神', powerMul: 1.5 });
    V5Plus.enhanceFight(window.__v4Fight, { boss: true });
    window.__v4Fight.momentum = 6;
    V5Plus.renderFightV5();
  }, baseState);
  await sleep(260);
  const battleText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const battleShot = await snap('v60-09-battle.png');

  await page.evaluate(base => {
    state = JSON.parse(JSON.stringify(base));
    if (typeof closeModal === 'function') closeModal();
    const mt = V34Destiny.ensureMingTu(state);
    mt.active = null;
    mt.lastResult = null;
    mt.book = [
      { ageMonths: 24, title: '初到人间', choice: '抓住母亲的衣角', summary: '灶火照亮半间旧屋，门外有人踩着薄雪走过。' },
      { ageMonths: 84, title: '灶下铜锁', choice: '把铜锁藏进怀里', summary: '锁孔里卡着半截旧钥匙，父亲看了很久没有说话。' },
      { ageMonths: 156, title: '第一次越界', choice: '翻过旧墙去看灯会', summary: '回来时衣袖沾了灯灰，也被家里人认出了脚印。' }
    ];
    currentTab = 'mingtu';
    renderGame();
    V6UI.injectPageExtras();
    const details = [...document.querySelectorAll('details')].find(el => (el.textContent || '').includes('命途手札'));
    if (!details) throw new Error('未找到命途手札');
    details.open = true;
    const main = document.getElementById('appMain');
    const mainRect = main.getBoundingClientRect();
    const detailRect = details.getBoundingClientRect();
    main.scrollTop += detailRect.top - mainRect.top - 88;
  }, baseState);
  await sleep(220);
  const bookText = await page.evaluate(() => document.getElementById('appMain')?.innerText || '');
  const bookShot = await snap('v60-10-book.png');

  console.log('\n[4] 五项大系统面板');
  await page.evaluate(base => {
    state = JSON.parse(JSON.stringify(base));
    state.stones = 5000;
    state.ageMonths = 240;
    state.worldMonths = 301;
    state.heartDemon = 10;
    state.unlock40 = Object.assign({}, state.unlock40 || {}, {
      explore: { at: 1, via: 'v60 截图验收' },
      travel: { at: 1, via: 'v60 截图验收' },
      market: { at: 1, via: 'v60 截图验收' },
      people: { at: 1, via: 'v60 截图验收' },
      sect: { at: 1, via: 'v60 截图验收' },
      ming: { at: 1, via: 'v60 截图验收' }
    });
    V55Story.unlockTab(state, 'renjian', 'v60 截图验收');
    V55Story.unlockTab(state, 'bag', 'v60 截图验收');
    ['dungeon', 'sect', 'dynasty', 'auction', 'debate'].forEach(key => V6Discovery.discover(state, key, 'v60 截图验收'));
    V6Auction.invite(state);
    currentTab = 'renjian';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    V6UI.injectPageExtras();
  }, baseState);
  await sleep(180);

  await openSystem('dungeon', '#v6DungeonPanel');
  await page.evaluate(() => {
    const start = document.querySelector('[data-v6d="start"]');
    if (start) start.click();
    const go = document.querySelector('[data-v6d="go"]');
    if (go) go.click();
  });
  await sleep(100);
  const dungeonText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const dungeonNodes = await page.evaluate(() => document.querySelectorAll('.v6-route-node').length);
  const dungeonShot = await snap('v60-11-dungeon.png');

  await openSystem('sect', '#v6SectPanel');
  await page.evaluate(() => {
    const plan = document.querySelector('[data-v6sect="plan"]');
    if (plan) plan.click();
  });
  await sleep(90);
  const sectText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const sectShot = await snap('v60-12-sect.png');

  await openSystem('dynasty', '#v6DynastyPanel');
  const dynastyText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const dynastyShot = await snap('v60-13-dynasty.png');

  await page.evaluate(() => {
    const auction = V6Auction.ensure(state);
    auction.lots = [];
    auction.bidders = [];
    auction.nextAt = Math.max(auction.nextAt, state.worldMonths);
    state.worldMonths = auction.nextAt;
  });
  await openSystem('auction', '#v6AuctionPanel');
  await page.evaluate(() => {
    const start = document.querySelector('[data-v6a="start"]');
    if (start) start.click();
  });
  await sleep(110);
  const auctionText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const auctionShot = await snap('v60-14-auction.png');

  await openSystem('debate', '#v6DebatePanel');
  await page.evaluate(() => {
    const start = document.querySelector('[data-v6deb="start"]');
    if (start) start.click();
    const stance = document.querySelector('[data-v6deb="pick"][data-field="stance"][data-idx="0"]');
    if (stance) stance.click();
    const argument = document.querySelector('[data-v6deb="pick"][data-field="argument"][data-idx="0"]');
    if (argument) argument.click();
  });
  await sleep(120);
  const debateText = await page.evaluate(() => document.getElementById('modalRoot')?.innerText || '');
  const debateShot = await snap('v60-15-debate.png');

  const bytes = fs.statSync(path.join(root, 'index.html')).size;
  const baseline = fs.statSync(path.join(root, 'legacy/v5.2-baseline/index.html')).size;
  const checks = {
    onboardingNoBirth: onboarding.controls === 0 && !onboarding.hasBirthCopy && onboarding.hasRoot && onboarding.hasTalent && onboarding.scrollable,
    firstLifeChoiceVisible: firstLife.ageMonths === 0 && firstLife.choiceCount >= 2 && firstLife.lastChoiceTop >= 0 && firstLife.lastChoiceTop < 844,
    firstLifeTypography: firstLife.fontSize >= 16 && firstLife.fontSize <= 17 && firstLife.lineRatio >= 1.65 && firstLife.lineRatio <= 1.85,
    v58BeforeHidden: v58Before.buttons.length === 0 && !Object.values(v58Before.labels).some(label => v58Before.text.includes(label)),
    v58AfterThree: v58After.buttons.length === 3 && ['worlds', 'rivals', 'aspect'].every(key => v58After.buttons.includes(key) && v58After.text.includes(v58After.labels[key])),
    worldsOk: worldsText.includes('诸天万界') && worldsText.includes('青冥剑界'),
    rivalsOk: rivalsText.includes('万族天骄谱') && rivalsText.includes('本世群像'),
    aspectOk: aspectText.includes('神话法相') && aspectText.includes('终极技'),
    mingtuOk: mingtuText.includes('此折落幕') || mingtuText.includes('岔路在前'),
    battleOk: battleText.includes('太古魔神') && battleText.includes('气血'),
    bookOk: bookText.includes('命途手札') && bookText.includes('已落笔 3 笔'),
    dungeonOk: dungeonText.includes('万象秘境') && dungeonText.includes('地宫认知') && dungeonNodes >= 6,
    sectOk: sectText.includes('宗门霸业') && sectText.includes('本月有限安排') && sectText.includes('堂口'),
    dynastyOk: dynastyText.includes('家谱长卷') && dynastyText.includes('血脉特质') && dynastyText.includes('祖产与家训'),
    auctionOk: auctionText.includes('举牌竞价') && auctionText.includes('席间人物') && auctionText.includes('夜拍旧账'),
    debateOk: debateText.includes('你的立场') && debateText.includes('你的论点') && debateText.includes('论剑旧录'),
    noOverflowX: shotRows.every(row => !row.overflowX && !row.mainOverflowX),
    noPageErrors: pageerrors.length === 0,
    allShots: ['v60-01-onboarding.png', 'v60-02-first-life.png', 'v60-03-v58-before.png', 'v60-04-v58-after.png', 'v60-05-v58-worlds.png', 'v60-06-v58-rivals.png', 'v60-07-v58-aspect.png', 'v60-08-mingtu.png', 'v60-09-battle.png', 'v60-10-book.png', 'v60-11-dungeon.png', 'v60-12-sect.png', 'v60-13-dynasty.png', 'v60-14-auction.png', 'v60-15-debate.png'].every(name => fs.existsSync(path.join(shots, name)))
  };
  const failed = Object.keys(checks).filter(key => !checks[key]);
  const report = {
    generatedBy: 'tools/shots-v60.mjs',
    viewport: { width: 390, height: 844 },
    onboarding,
    firstLife,
    v58: {
      beforeButtons: v58Before.buttons,
      afterButtons: v58After.buttons,
      labels: v58After.labels
    },
    checks,
    failed,
    shots: shotRows,
    pageerrors,
    bytes,
    baseline,
    reduction: +(1 - bytes / baseline).toFixed(4)
  };
  fs.writeFileSync(path.join(shots, 'v60-shots-report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  if (failed.length || pageerrors.length) process.exitCode = 1;
} finally {
  await ctx.close();
  await browser.close();
  srv.server.close();
}
