import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './test-server.mjs';
import { chromium, CHROME, BROWSER_ENV } from '../tests/v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.env.UX08_SHOT_DIR ? path.resolve(process.env.UX08_SHOT_DIR) : path.join(root, 'shots');
fs.mkdirSync(shots, { recursive:true });

console.log('Browser runtime:', JSON.stringify(BROWSER_ENV));
const srv = await startServer(root);
const browser = await chromium.launch({ headless:true, executablePath:CHROME });
const ctx = await browser.newContext({
  viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'block', deviceScaleFactor:2
});
const page = await ctx.newPage();
const pageerrors = [];
page.on('pageerror', err => pageerrors.push(err.message));
const rows = [];
const missingTexts = [];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function snap(name, need, theme) {
  await sleep(220);
  const info = await page.evaluate(({ required, requiredTheme }) => {
    const text = (document.getElementById('appMain')?.innerText || '') + '\n' +
      (document.getElementById('modalRoot')?.innerText || '');
    const sheet = document.querySelector('#modalRoot .modal-sheet');
    const rect = sheet ? sheet.getBoundingClientRect() : null;
    const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1;
    const nav = [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav);
    const keys = Object.fromEntries((required || []).map(key => [key, text.includes(key)]));
    return {
      overflow, nav, keys,
      theme:document.documentElement.getAttribute('data-v10-theme') || '',
      modal:!!sheet,
      sheetWidth:rect ? Math.round(rect.width) : 0,
      sheetCenterDelta:rect ? Math.round((rect.left + rect.right) / 2 - window.innerWidth / 2) : 999,
      textLength:text.length
    };
  }, { required:need || [], requiredTheme:theme || '' });
  const file = path.relative(root, path.join(shots, name)).replace(/\\/g, '/') || name;
  await page.screenshot({ path:path.join(shots, name) });
  rows.push({ file, ...info });
  for (const key of need || []) if (!info.keys[key]) missingTexts.push({ file, key });
  if (theme && info.theme !== theme) missingTexts.push({ file, key:'theme=' + theme });
  console.log(name, JSON.stringify({ overflow:info.overflow, modal:info.modal, keys:info.keys }));
}

async function prepRich(seed) {
  await page.evaluate(sd => {
    const s = JSON.parse(JSON.stringify(window.__v100Base));
    s.created = true;
    s.mortalV4 = true;
    s.worldSeed = sd;
    s.name = '顾长风';
    s.worldMonths = 168;
    s.ageMonths = 420;
    s.realm = 8;
    s.layer = 3;
    s.hp = 100;
    s.mp = 100;
    s.energy = 80;
    s.heartDemon = 12;
    s.stones = 58000;
    s.insight = 80;
    s.lifespanBonusYears = 12;
    s.titles = ['一剑问心', '万古仙途'];
    s.karma = Object.assign({}, s.karma || {}, { insight:80, good:20 });
    s.bag = Object.assign({}, s.bag || {}, {
      lingcao:30, xuelian:15, chixue:15, puti:15, healPill:5, pojiePill:3, qiPill:4
    });
    s.techniques = [{ id:'t_sword', name:'青冥剑诀' }];
    s.v34 = Object.assign({}, s.v34 || {}, { craftSkill:{ level:4, xp:0 } });
    if (s.mingTu) {
      s.mingTu.active = null;
      s.mingTu.queue = [];
      s.mingTu.lastResult = null;
    }
    V10Wire.ensureAll(s);

    const cos = V7Cosmos.ensure(s);
    cos.unlocked = true;
    cos.currentWorldId = 'qingming';
    cos.visited = Object.assign({}, cos.visited || {}, {
      qingming:{ firstAt:100, lastAt:168, visits:3, identity:'青冥客卿', reputation:28 },
      xingxu:{ firstAt:100, lastAt:168, visits:2 }
    });

    const pol = V8Politics.ensure(s);
    const qw = pol.worlds.qingming;
    if (qw && qw.factions && qw.factions[0]) {
      qw.factions[0].relation = 26;
      qw.factions[0].reputation = 28;
      qw.embargo = 1;
    }
    const trade = V8Trade.ensure(s);
    trade.known = Object.assign({}, trade.known, { qingming:1, xingxu:1 });
    trade.inventory = Object.assign({}, trade.inventory, { '青冥剑髓':8 });
    trade.warehouse = Math.max(24, Number(trade.warehouse) || 0);
    const bonds = V8Bonds.ensure(s);
    bonds.people = Object.assign({}, bonds.people, {
      n_lin:{ id:'n_lin', name:'林晚照', faction:'青冥剑宗', alive:true, relationScore:24, relation:24, memory:[] }
    });

    const hype = V9Hype.ensure(s);
    hype.value = 90;
    hype.combo = 3;
    const fate = V9Fate.ensure(s);
    fate.points = 28;
    fate.streak = 3;
    fate.titles = ['天命之子'];
    const oldSect = V9Sect.ensure(s);
    oldSect.prestige = 36;
    oldSect.contribution = 60;
    oldSect.disciples = [{ id:'d1', name:'顾照夜', alive:true, loyalty:60 }];
    const auction = V9Auction.ensure(s);
    auction.reputation = 26;
    auction.luck = 24;
    auction.invites = 2;
    const arena = V9Arena.ensure(s);
    arena.rank = 12;
    arena.points = 60;
    arena.wins = 5;
    arena.season = 2;
    const crew = V9Crew.ensure(s);
    crew.reds = [{
      id:'r1', name:'苏挽月', alive:true, favor:76, stage:'道侣', archetype:'剑修', memory:[]
    }];
    crew.followers = [
      { id:'f1', name:'钱多多', alive:true, status:'在侧', specialty:'经商', loyalty:72, power:4 }
    ];
    const secret = V9Secret.ensure(s);
    secret.tokens = 4;
    secret.luck = 18;
    secret.relics = [
      { id:'rel_ore', name:'神兵胚·星髓', type:'神兵胚', used:false },
      { id:'rel_frag', name:'帝经残页', type:'帝经残页', used:false }
    ];

    const found = V10Sect.createSect(s, {
      name:'太微问道宗', title:'开山祖师', badge:'道', motto:'大道同行，万古不孤',
      technique:'万象归元经', alignment:'neutral', site:'qingfeng',
      recruitStandard:'balanced', route:'comprehensive'
    }, { free:true });
    if(!found || !found.ok) throw new Error('截图宗门创建失败：' + (found && found.msg || '未知原因'));
    s.sect = 'v10_comprehensive';
    const sect = V10Sect.ensure(s);
    sect.rank = Math.max(8, sect.rank || 0);
    s.stones = 120000;
    sect.resources.supplies = 1600;
    sect.resources.herbs = 500;
    sect.resources.ore = 500;
    sect.resources.pills = 200;
    sect.resources.contribution = 1600;
    sect.resources.influence = 600;
    sect.resources.prestige = 600;
    sect.land = Object.assign({}, sect.land || {}, { capacity:240 });
    sect.lastTick = s.worldMonths;
    V10Sect.buildBuilding(s, 'mine');
    V10Sect.recruit(s, { quality:'normal' });
    const targetId = Object.keys(sect.world && sect.world.factions || {}).find(key => {
      const row = sect.world.factions[key];
      return key !== 'player' && row && row.alive !== false;
    }) || '';
    if (targetId) V10War.startWar(s, { targetId, goal:'territory', troops:1, supplies:0 });

    V10Combat.ensure(s);
    V10Combat.start(s, { bossId:'boss_01', mode:'manual', replace:true });
    V10Core.ensure(s);
    V10Core.checkAchievements(s);
    state = s;
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    if (window.V8UI) V8UI.injectPage();
    if (window.V9UI) V9UI.injectPage();
    V10UI.injectPage();
    V10UI.refresh();
    V10UI.dismissCurtain();
  }, seed);
  await page.waitForSelector('#v10HomeLayout', { timeout:5000 });
  await sleep(220);
}

async function openPanel(kind, expected) {
  await page.evaluate(k => {
    if (typeof closeModal === 'function') closeModal();
    if (k === 'combat') V10Combat.openPanel(state);
    else if (k === 'sect') V10Sect.openPanel(state);
    else if (k === 'war') V10War.openPanel(state);
    else V10UI.showPanel(k);
  }, kind);
  const selector = kind === 'combat' || kind === 'sect' || kind === 'war'
    ? '#modalRoot .modal-body[data-v10panel="' + kind + '"]'
    : '#modalRoot .modal-body[data-v10panel="' + kind + '"]';
  await page.waitForSelector(selector, { timeout:5000 });
  await page.evaluate(() => {
    const body = document.querySelector('#modalRoot .modal-body');
    if (body) body.scrollTop = 0;
  });
  await sleep(160);
  return expected;
}

let meta = null;
let failure = null;
try {
  await page.goto(srv.url + '/index.html', { waitUntil:'load' });
  await page.waitForSelector('#startGame', { timeout:20000 });
  await sleep(300);
  await snap('v100-01-start.png', ['尘缘问道']);

  await page.click('#startGame');
  await sleep(420);
  meta = await page.evaluate(() => {
    currentTab = 'mingtu';
    if (typeof closeModal === 'function') closeModal();
    renderGame();
    window.__v100Base = JSON.parse(JSON.stringify(state));
    return { version:window.CY_VERSION, build:window.CY_BUILD };
  });
  await snap('v100-02-first-life.png', ['初到人间']);

  await prepRich('v100-shot');
  await page.evaluate(() => document.querySelectorAll('.toast-box,.toast').forEach(el => el.remove()));
  await page.evaluate(() => V10UI.applyTheme('ink', state, true));
  await page.evaluate(() => { V10UI.dismissCurtain(); V10UI.refresh(); V10UI.dismissCurtain(); });
  await snap('v100-03-home-ink.png', ['常用操作', '你要怎么做？'], 'ink');
  await page.evaluate(() => V10UI.applyTheme('star', state, true));
  await page.evaluate(() => V10UI.dismissCurtain());
  await snap('v100-04-home-star.png', ['常用操作', '你要怎么做？'], 'star');
  await openPanel('overview', ['诸天总览', '跨系统联动']);
  await snap('v100-04b-overview-star.png', ['玩法总览', '全部已发现'], 'star');
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
  await openPanel('combat', ['一剑开天', '赤霄剑傀']);
  await snap('v100-04c-combat-star.png', ['一剑开天', '赤霄剑傀'], 'star');
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
  await openPanel('sect', ['宗门经营', '太微问道宗']);
  await snap('v100-04d-sect-star.png', ['宗门经营', '太微问道宗'], 'star');
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
  await openPanel('war', ['宗门战争', '山河战局']);
  await snap('v100-04e-war-star.png', ['宗门战争', '山河战局'], 'star');
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
  await page.evaluate(() => V10UI.applyTheme('crimson', state, true));
  await page.evaluate(() => V10UI.dismissCurtain());
  await snap('v100-05-home-crimson.png', ['常用操作', '你要怎么做？'], 'crimson');
  await openPanel('overview', ['诸天总览', '跨系统联动']);
  await snap('v100-05b-overview-crimson.png', ['玩法总览', '全部已发现'], 'crimson');
  await page.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
  await page.evaluate(() => V10UI.applyTheme('ink', state, true));

  await openPanel('overview', ['诸天总览', '跨系统联动', '资源账本']);
  await snap('v100-06-overview.png', ['玩法总览', '最近使用', '当前能做', '全部已发现', '常用功能']);
  await openPanel('appearance', ['法相与外观', '婴幼', '飞升']);
  await snap('v100-07-appearance.png', ['法相与外观', '称号', '3 / 7']);
  await openPanel('achievements', ['成就图鉴', '岁月', '修行']);
  await snap('v100-08-achievements.png', ['成就图鉴', '200', '岁月']);
  await openPanel('combat', ['战斗', '一剑开天', '赤霄剑傀']);
  await snap('v100-09-combat.png', ['一剑开天', '赤霄剑傀']);
  await openPanel('sect', ['宗门经营', '太微问道宗', '建筑']);
  await snap('v100-10-sect.png', ['宗门经营', '太微问道宗']);
  await openPanel('war', ['宗门战争', '山河战局']);
  await snap('v100-11-war.png', ['宗门战争', '山河战局']);
  await openPanel('saves', ['多存档槽', '存档', '完整性']);
  await snap('v100-12-saves.png', ['多存档槽', '完整性']);

  await page.setViewportSize({ width:1440, height:900 });
  await page.evaluate(() => {
    if (typeof closeModal === 'function') closeModal();
    currentTab = 'mingtu';
    renderGame();
    V10UI.refresh();
  });
  await sleep(180);
  await snap('v100-13-desktop-home.png', ['顾长风', '角色状态', '常用操作']);
  await openPanel('overview', ['诸天总览', '跨系统联动']);
  await snap('v100-14-desktop-overview.png', ['玩法总览', '全部已发现', '常用功能']);

  const report = {
    version:meta && meta.version,
    build:meta && meta.build,
    generatedAt:new Date().toISOString(),
    viewportMobile:{ width:390, height:844 },
    viewportDesktop:{ width:1440, height:900 },
    overflowX:rows.some(row => row.overflow),
    pageerrors,
    missingTexts,
    shotCount:rows.length,
    shots:rows
  };
  fs.writeFileSync(path.join(shots, 'v100-report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  if (meta.version !== '10.1.0' || meta.build !== 'chenyuan-v101-10.1.0') throw new Error('版本标识不匹配');
  if (pageerrors.length) throw new Error('页面异常：' + pageerrors.join('; '));
  if (report.overflowX) throw new Error('截图流程出现横向溢出');
  if (missingTexts.length) throw new Error('截图缺少关键文案：' + JSON.stringify(missingTexts.slice(0, 8)));
  if (rows.length < 14) throw new Error('截图数量不足');
} catch (error) {
  failure = error;
} finally {
  await Promise.race([ctx.close().catch(() => {}), sleep(1800)]);
  await Promise.race([browser.close().catch(() => {}), sleep(1800)]);
  srv.server.close();
}
if (failure) throw failure;
console.log(`V100 screenshots passed: ${rows.length} shots, 0 overflow, 0 pageerror`);
await sleep(80);
process.exit(0);
