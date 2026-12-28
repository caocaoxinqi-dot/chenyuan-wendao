import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.join(root, 'tests', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; console.error('  FAIL', msg); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });

  await page.goto('file:///' + root.replace(/\\/g, '/') + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame');
  await sleep(180);
  // 自由探索：无命途起点/序章卡，直接开局
  await sleep(80);
  await page.click('#startGame');
  await sleep(450);

  console.log('\n[1] 因果回响、每日天机与档案短卡');
  const base = await page.evaluate(() => {
    const p = V5Plus.ensureP(state);
    p.echoes = [];
    p.echoSeq = 0;
    p.atlas = { seen:{}, recent:[], lastSurpriseBook:-1 };
    p.meta.daily = null;
    p.meta.pastLives = [];
    p.meta.lastArchivedLifeId = '';
    state.lifeId = '';
    const rec = V5Echo.addEchoRecord({type:'debt', targetName:'周青囊', sceneTitle:'雨夜赠药', choice:'救下周丹师', createdAt:1, dueAt:1, status:'pending', importance:2});
    state.mingTu.active = null;
    state.mingTu.lastResult = null;
    state.mingTu.seen = {};
    const rootId = V5Echo.pickDueRoot(state);
    const scene = V34Destiny.currentScene();
    const before = state.v34.insight || 0;
    const res = scene && scene.choices && scene.choices[0] ? scene.choices[0].run() : null;
    const oracleA = V5Plus.dailyOracleFor(state);
    const oracleB = V5Plus.dailyOracleFor(state);
    const daily1 = V5Plus.claimDailyOracle();
    const daily2 = V5Plus.claimDailyOracle();
    const archive = V5Plus.archiveCurrentLife(state, '测试寿尽');
    const cardText = V5Plus.buildLifeShareCard(state);
    const canvas = V5Plus.drawLifeCard(state);
    return {
      rootId, title:scene && scene.title, choices:scene ? scene.choices.length : 0,
      echoStatus:rec.status, echoResolved:rec.status === 'resolved', outcome:rec.outcome,
      oracleSame:oracleA.key === oracleB.key && oracleA.title === oracleB.title,
      daily1:!!daily1.ok, daily2:!!daily2.ok, archive:!!archive,
      pastLives:V5Plus.ensureP(state).meta.pastLives.length,
      cardText, cardSize:canvas.width + 'x' + canvas.height,
      backup:!!localStorage.getItem('cy_v5_last_backup'),
      insightBefore:before, insightAfter:state.v34.insight || 0
    };
  });
  assert(!!base.rootId && base.title.includes('旧恩有回'), `到期因果自动排入回响折: ${base.title}`);
  assert(base.choices >= 3 && base.echoResolved, `回响折可作出选择并了结因果: ${base.outcome}`);
  assert(base.oracleSame && base.daily1 && !base.daily2, '每日天机按日期种子生成且每日限领一次');
  assert(base.archive && base.pastLives >= 1 && base.backup, '寿尽档案与 localStorage 前世备份成功');
  assert(base.cardText.includes('因果回响') && base.cardText.includes('图鉴收集度'), '这一世短卡文案包含因果与收集度');
  assert(base.cardSize === '900x1200', `Canvas 短卡尺寸正确: ${base.cardSize}`);

  console.log('\n[2] 天赋 Build 化：觉醒、相生相斥与洗练');
  const talent = await page.evaluate(() => {
    state.stones = 3000;
    state.realm = 3;
    state.heartDemon = 0;
    state.talentsV5 = ['sheng_ti', 'tianhuo_dao', 'wuxing'];
    state.talentMastery = {sheng_ti:{lv:2, exp:80}};
    state.talentRefinement = {};
    state.talentBuild = {};
    state.mingTu.book = Array.from({length:20}, (_,i)=>({title:'旧事'+i}));
    const report = V5Talents.synergyReport(state);
    const paths = V5Talents.getAwakenPaths(state, 'sheng_ti');
    const awaken = V5Talents.awakenBranch('sheng_ti', paths[0].branchId);
    const refine = V5Talents.refineTalent('wuxing');
    return {
      active:report.active.length,
      tags:report.tags,
      pathName:paths[0] && paths[0].name,
      awakenOk:!!awaken.ok,
      hasFull:V5Talents.has(state, 'sheng_ti_full') || !!(state.talentBuild && state.talentBuild.sheng_ti_full),
      refineOk:!!refine.ok,
      refine:state.talentRefinement.wuxing,
      heart:state.heartDemon
    };
  });
  assert(talent.active >= 1 && talent.tags.includes('body') && talent.tags.includes('fire'), `相生/相斥词条生效: ${talent.tags.join(',')}`);
  assert(talent.awakenOk && talent.hasFull, `天赋觉醒分支成功: ${talent.pathName}`);
  assert(talent.refineOk && talent.refine === 1 && talent.heart >= 4, '后天洗练提升并付出心魔代价');

  console.log('\n[3] 寿元异象、延寿代价与道伤疗愈');
  const life = await page.evaluate(() => {
    const p = V5Plus.ensureP(state);
    state.stones = 2000;
    state.ageMonths = 16 * 12;
    state.lifespanBonusYears = 0;
    state.curseLifeMonths = 0;
    state.mortalDead = false;
    p.life.omens = {}; p.life.pendingOmen = null; p.life.extensionCount = 0; p.life.methods = {};
    p.combat.wounds = [{name:'测试道伤', desc:'测试', lifePenaltyMonths:4}];
    state.curseLifeMonths = 4;
    bagAdd('lifePill', 1);
    const omen = V5Plus.triggerLifeOmen('fading', true);
    const pendingOmen = p.life.pendingOmen;
    const before = state.lifespanBonusYears || 0;
    const ext = V5Plus.chooseLifeExtension('elixir');
    const heal = V5Plus.healDaoWounds();
    return {
      omen:!!omen, pending:pendingOmen, methods:Object.keys(p.life.methods),
      extOk:!!ext.ok, gain:(state.lifespanBonusYears||0) - before,
      healOk:!!heal.ok, wounds:p.combat.wounds.length, curse:state.curseLifeMonths || 0,
      html:V5Plus.lifeEmberHtml(state)
    };
  });
  assert(life.omen && life.pending === 'fading', '临近寿尽触发命火异象');
  assert(life.extOk && life.methods.includes('elixir') && life.gain >= 2, `仙药延寿生效且收益递减基数: +${life.gain} 年`);
  assert(life.healOk && life.wounds === 0 && life.curse === 0, '道伤疗愈同时清除对应岁月诅咒');
  assert(life.html.includes('v5plus-ember') && life.html.includes('年轮'), '命火/年轮可视化 HTML 正常');

  console.log('\n[4] 战斗对轰：蓄力、领域、破防与 Boss 阶段');
  const fight = await page.evaluate(() => {
    state.hp = stats().maxHp; state.mp = stats().maxMp; state.mortalDead = false;
    state.realm = 3; state.layer = 3;
    const started = V34Systems.startHuntFight(0.08, {boss:true, enemyName:'测试古王'});
    const f = window.__v4Fight;
    const charge = V34Systems.huntMove('charge');
    const domain = V34Systems.huntMove('domain');
    f.breakMeter = 2;
    const brk = V34Systems.huntMove('break');
    const after = {charge:f.playerCharge, domainTurns:f.domainTurns, breakTurns:f.breakTurns, phase:f.phase, maxPhases:f.maxPhases, boss:f.boss};
    f.hp = Math.round(f.maxHp * 0.3);
    V5Plus.checkFightPhase(f);
    return {started:!!started.ok, chargeOk:!!charge.ok, domainOk:!!domain.ok, brkOk:!!brk.ok, after, phase:f.phase, lines:f.log.filter(x=>x.includes('阶段')).length};
  });
  assert(fight.started && fight.after.boss && fight.after.maxPhases === 3, 'Boss 战斗初始化为三阶段');
  assert(fight.chargeOk && fight.after.charge >= 1 && fight.domainOk && fight.after.domainTurns > 0, '蓄力与领域动作生效');
  assert(fight.brkOk && fight.after.breakTurns > 0, '破防一击消耗破防格并施加易伤');
  assert(fight.phase >= 2 && fight.lines >= 1, 'Boss 血量阈值触发阶段台词');

  console.log('\n[5] 22 门三阶深度与五环产出链');
  const mastery = await page.evaluate(() => {
    const defs = Object.keys(V5Plus.MASTERY_DEFS).length;
    const featureCount = V34Destiny.FEATURE_DEFS.length;
    const p = V5Plus.ensureP(state);
    p.mastery = {}; p.chain = {step:0, completed:[], at:0};
    V34Destiny.FEATURE_DEFS.forEach(f => { state.unlock40[f.id] = {at:1, age:18, via:'测试解锁'}; });
    state.ageMonths = 18 * 12;
    state.stones = 500;
    const r1 = V5Plus.recordFeatureUse('farm', 3);
    const r2 = V5Plus.recordFeatureUse('farm', 5);
    const action = V5Plus.performMasteryAction('farm', 1);
    p.mastery.alchemy = {xp:3}; p.mastery.market = {xp:3}; p.mastery.sect = {xp:3}; p.mastery.geniusBoard = {xp:3};
    state.sect = 'sword';
    state.v34.geniusRank = 1;
    const chain = V5Plus.syncProductionChain();
    return {defs, featureCount, tier1:r1.tier, tier2:r2.tier, actionOk:!!action.ok, chainStep:chain.step, completed:chain.completed.length};
  });
  assert(mastery.defs === mastery.featureCount && mastery.defs === 22, `22 门玩法均有三阶定义: ${mastery.defs}/${mastery.featureCount}`);
  assert(mastery.tier1 === 2 && mastery.tier2 === 3 && mastery.actionOk, '阅历晋升与三阶行动可用');
  assert(mastery.chainStep === 5 && mastery.completed === 5, `灵田→炼丹→跑商→宗门→天骄榜五环贯通: ${mastery.chainStep}/5`);

  console.log('\n[6] 五域 85 篇事件、升级与故人重逢');
  const atlas = await page.evaluate(() => {
    const events = V5EventAtlas.EVENTS;
    const byRegion = {};
    events.forEach(e => { byRegion[e.region] = (byRegion[e.region] || 0) + 1; });
    const p = V5Plus.ensureP(state);
    p.atlas.seen = {}; p.atlas.recent = [];
    const first = V5EventAtlas.buildScene(events[0], 'test_atlas_1');
    p.atlas.seen[events[0].id] = {count:1, upgraded:false};
    const up = V5EventAtlas.buildScene(events[0], 'test_atlas_2');
    const npc = V34Destiny.ensureStoryNpc('zhou');
    npc.alive = true; npc.favor = 60;
    const withNpc = V5EventAtlas.buildScene(events[0], 'test_atlas_3');
    return {count:events.length, byRegion, firstChoices:first.choices.length, upText:up.text.includes('旧事再临'), npcChoices:withNpc.choices.length, npcName:npc.name};
  });
  assert(atlas.count >= 75 && Object.keys(atlas.byRegion).length === 5 && Object.values(atlas.byRegion).every(n => n >= 15 && n <= 20), `五域事件池每域 15–20 篇: ${JSON.stringify(atlas.byRegion)}`);
  assert(atlas.firstChoices >= 2 && atlas.upText, '事件可抽取并支持再次触发的升级文本');
  assert(atlas.npcChoices >= 3, '有故人时事件池追加重逢选项');

  console.log('\n[7] NPC 记忆、延寿、送终与遗物');
  const npc = await page.evaluate(() => {
    const n = V34Destiny.ensureStoryNpc('zhou');
    n.alive = true; n.ageMonths = (n.lifespan - 4) * 12; n.favor = 40;
    const p = V5Plus.ensureP(state);
    p.npc.extended = {}; p.npc.farewells = {}; p.npc.inherited = {}; p.npc.relics = {};
    state.stones = 1000; state.bag.jade = 5; state.bag.lifePill = 1;
    const before = n.lifespan;
    const ext = V5Plus.extendNpcLife(n.id, 'elixir');
    n.ageMonths = (n.lifespan - 2) * 12;
    const farewell = V5Plus.farewellNpc(n.id);
    const relic = V5Plus.inheritNpcRelic(n.id);
    return {extOk:!!ext.ok, gain:n.lifespan - before, farewellOk:!!farewell.ok, alive:n.alive, relicOk:!!relic.ok, inherited:!!p.npc.inherited[n.id], memories:(n.memories||[]).length};
  });
  assert(npc.extOk && npc.gain >= 3, `故人延寿生效: +${npc.gain} 年`);
  assert(npc.farewellOk && npc.alive === false, '故人寿近时可陪伴送终');
  assert(npc.relicOk && npc.inherited && npc.memories >= 2, '送终留下遗物且可继承，记忆有记录');

  console.log('\n[8] 设置、视听与 UI 注入');
  await page.evaluate(() => {
    state.mortalDead = false;
    V55Story.unlockTab(state, 'bag', '测试：打开行囊');
    currentTab = 'mingtu'; window.__v4RestoreRender(); renderGame();
  });
  await sleep(120);
  const ui1 = await page.evaluate(async () => {
    const mingtuTools = !!document.getElementById('v5plusMingtuTools');
    currentTab = 'bag'; renderGame();
    await new Promise(r => setTimeout(r, 40));
    return {
      mingtuTools,
      tools:!!document.getElementById('v5plusMingtuTools'),
      styles:!!document.getElementById('v5plusChronicleStyles'),
      sound:typeof window.sound === 'function'
    };
  });
  assert(!ui1.mingtuTools && ui1.tools && ui1.styles && ui1.sound, '命途主页不注入系统快捷栏，行囊页提供命火与尘缘手札、样式与合成音效入口');
  await page.evaluate(() => V3.v4ui.openSettings());
  await sleep(80);
  await page.click('[data-v5plus="setFont"][data-size="large"]');
  await sleep(60);
  await page.click('[data-v5plus="toggleEyeCare"]');
  await sleep(60);
  const ui2 = await page.evaluate(() => ({
    settings:!!document.querySelector('.v5plus-settings-extra'),
    large:document.body.classList.contains('v5-font-large'),
    eye:document.body.classList.contains('v5-eyecare'),
    scale:getComputedStyle(document.documentElement).getPropertyValue('--v5-font-scale').trim()
  }));
  assert(ui2.settings && ui2.large && ui2.eye && ui2.scale === '1.09', '字号与护眼设置即时生效并持久化');
  await page.evaluate(() => {
    state.unlock40.people = {at:1, age:18, via:'测试'};
    closeModal();
    V3.v4ui.openFeature('people');
  });
  await sleep(120);
  const ui3 = await page.evaluate(() => ({
    mastery:!!document.querySelector('[data-panel="people"] .v5plus-mastery'),
    npc:!!document.getElementById('v5plusNpcPanel')
  }));
  assert(ui3.mastery && ui3.npc, '玩法弹窗注入三阶深度与故人关系网');

  console.log('\n[9] 小说、分享与海报闭环');
  const saga = await page.evaluate(() => {
    state.created = true;
    const novel = V33Saga.generateNovel(state);
    const share = V33Saga.generateShareCopy(state);
    const canvas = V33Saga.drawScrollPoster(state);
    return {novel:novel.text.includes('因果图鉴'), share:share.includes('因果回响'), poster:canvas.width + 'x' + canvas.height};
  });
  assert(saga.novel && saga.share && saga.poster === '900x1660', '小说与分享文案接入因果/收集度，海报仍可生成');

  assert(errors.length === 0, `全流程零 JS 运行异常${errors.length ? ': ' + errors.slice(0,3).join(' || ') : ''}`);
} finally {
  await browser.close();
}
console.log(`\n结果: ${passed} PASS, ${failed} FAIL`);
if (failed) process.exit(1);
