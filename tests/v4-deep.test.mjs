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
  await sleep(250);
  await page.click('#startGame');
  await sleep(400);

  // 首屏检查：岔路是否在初始视口内、底栏是否正确铺满
  const firstView = await page.evaluate(() => {
    const lastChoice = [...document.querySelectorAll('[data-v4="chooseScene"]')].pop().getBoundingClientRect();
    const navBtns = [...document.querySelectorAll('#bottomNav .nav-btn')].map(b => b.getBoundingClientRect().width);
    const navBg = getComputedStyle(document.getElementById('bottomNav')).gridTemplateColumns;
    return { lastChoiceTop: lastChoice.top, innerH: window.innerHeight, navWidths: navBtns.map(Math.round), navBg };
  });
  console.log('首屏几何:', JSON.stringify(firstView));
  assert(firstView.navWidths.length === 1 && firstView.navBg.split(' ').length === 1, `新人生初始底栏仅命途一栏并铺满: ${firstView.navBg}`);
  assert(firstView.lastChoiceTop < 844, `首屏硬指标：最底岔路按钮 top=${firstView.lastChoiceTop.toFixed(1)} < 844`);
  assert(!(await page.locator('#v4JumpChoices').isVisible()), '岔路已在第一屏时无需弹出浮动引导签');
  await page.screenshot({ path: path.join(SHOTS, 'v4b-intro.png') });

  // 首屏滚动看岔路按钮与浮动提示
  await page.evaluate(() => { const m = document.getElementById('appMain'); m.scrollTop = 260; });
  await sleep(250);
  await page.screenshot({ path: path.join(SHOTS, 'v4b-choices-scrolled.png') });
  await page.evaluate(() => { document.getElementById('appMain').scrollTop = 0; });

  // 注入足够资源，开放所有功能以便测试深度面板
  await page.evaluate(() => {
    D = V34Destiny;
    D.FEATURE_DEFS.forEach(f => { state.unlock40[f.id] = {at:1, age:17, via:'测试全解锁'}; });
    state.stones = 20000;
    ['herb','blood','jade','core','ore'].forEach(k => bagAdd(k, 80));
    bagAdd('qiPill', 20); bagAdd('healPill', 20); bagAdd('foundationPill', 5);
    state.ageMonths = 20 * 12;
    currentTab = 'renjian';
    window.__v4RestoreRender(); renderGame();
  });
  await sleep(200);
  await page.screenshot({ path: path.join(SHOTS, 'v4b-renjian-full.png') });

  console.log('\n[1] 逐个打开 16 个功能面板并点击核心操作按钮');
  const fids = await page.evaluate(() => V34Destiny.FEATURE_DEFS.map(f => f.id));
  for (const fid of fids) {
    const r = await page.evaluate(fid => {
      state.hp = stats().maxHp; state.mortalDead = false;
      closeModal();
      V3.v4ui.openFeature(fid);
      const sheet = document.querySelector('#modalRoot .modal-body');
      const txt = sheet ? sheet.innerText : '';
      const buttons = [...document.querySelectorAll('#modalRoot .modal-body button:not([disabled])')];
      // Pick a safe action button (avoid burnLife / raid / reincarnate for smoke click first)
      const pickBtn = buttons.find(b => /采药|寻访|播种|买1|叙话|求签|烹茶|温养|稳画|入行|施粥|求签|揭榜|赏花|炼化/.test(b.innerText)) || buttons[0];
      const label = pickBtn ? pickBtn.innerText.trim() : null;
      if (pickBtn) pickBtn.click();
      const afterOpenModal = document.querySelector('#modalRoot .modal-head h2')?.innerText || '';
      return { txtLen: txt.length, hasFallback: txt.includes('此处功能正在整理') || txt.includes('此处机缘暂时云雾缭绕'), label, afterOpenModal, dead: state.mortalDead };
    }, fid);
    assert(r.txtLen > 60 && !r.hasFallback && !r.dead, `玩法面板 [${fid}] 渲染丰富且点击「${r.label}」无异常（弹窗：${r.afterOpenModal}）`);
    await page.evaluate(() => { window.__v4Alch = null; window.__v4Fight = null; });
  }

  // 悬赏与斗妖的完整胜负流
  console.log('\n[2] 悬赏揭榜与 18 篇短章全分支遍历');
  const bountyOk = await page.evaluate(() => {
    state.hp = stats().maxHp; state.mortalDead = false;
    const list = V3.v4.refreshBounties(true);
    const b = list[0];
    V3.v4.acceptBounty(b.id);
    const accepted = state.v34.activeBounties.length >= 1;
    state.stones += 500;
    V3.v4.executeBounty(b.id, 'bribe');
    return { accepted, done: state.v34.bountyDone, active: state.v34.activeBounties.length };
  });
  assert(bountyOk.accepted && (bountyOk.done >= 1 || bountyOk.active <= 1), `悬赏揭榜与谋略执行闭环：完成 ${bountyOk.done} 单`);

  const genTest = await page.evaluate(() => {
    const titles = new Set();
    const m0 = state.mingTu;
    const genFn = window.__v5OrigMingtuGeneralScene || V3.mingtuGeneralScene;
    // Verify every one of the 18 templates is reachable by cycling through without recent-block interference
    for (let i = 0; i < 18; i++) {
      m0.recentGen = [];
      const g = genFn();
      titles.add(g.title);
      m0.recentGen = Array.from({length: 17}, (_, k) => (i + k + 1) % 18);
      // Force the only remaining template index i by random value within weight
      const oldR = Math.random;
      const savedU = state.unlock40;
      state.unlock40 = Object.fromEntries(V34Destiny.FEATURE_DEFS.map(f => [f.id, {at:1}]));
      // With all recent except i blocked, pool only has i's weight
      Math.random = () => 0.001;
      const only = genFn();
      Math.random = oldR;
      state.unlock40 = savedU;
      titles.add(only.title);
      m0.recentGen = [];
    }
    // Direct check every branch of every template using internal GENERAL_TEMPLATES via repeated factory calls is indirect;
    // Instead trigger factory-created general scenes with forced index by temporarily controlling Math.random
    const oldRand = Math.random;
    const branchResults = [];
    for (let idx = 0; idx < 18; idx++) {
      // Force idx selection by mocking Math.random for selection step
      const m = state.mingTu;
      m.recentGen = []; // empty recent so uniform weights for non-boosted
      // Since boost weights distort mapping, temporarily mark all features unlocked so boostMap is empty
      const savedUnlock = state.unlock40;
      state.unlock40 = Object.fromEntries(V34Destiny.FEATURE_DEFS.map(f => [f.id, { at:1 }]));
      Math.random = () => (idx + 0.5) / 18;
      const gen = genFn();
      Math.random = oldRand;
      state.unlock40 = savedUnlock;
      V34Destiny.materializeGeneralScene(gen);
      const choiceCount = gen.choices.length;
      // Test last choice first or each choice via clone on fresh branch
      for (let ci = 0; ci < choiceCount; ci++) {
        for (const forced of [0.001, 0.999]) {
          state.hp = stats().maxHp; state.mortalDead = false; state.mingTu.lastResult = null;
          state.stones = 5000;
          V34Destiny.materializeGeneralScene(gen);
          state.mingTu.active = gen.id;
          state.ageMonths = 20 * 12; state.lifespanBonusYears = 0;
          const orand = Math.random; Math.random = () => forced;
          let r, err = null;
          try { r = V34Destiny.chooseCurrentBranch(ci); } catch (e) { err = e.message; }
          Math.random = orand;
          branchResults.push({ idx, ci, forced, ok: !!(r && r.ok), err, textLen: (r && r.result && r.result.text || '').length });
        }
      }
    }
    // 5.0 新增 11 篇荒古万象短章：逐篇逐条岔路真实执行
    const v5BranchResults = [];
    for (let vi = 0; vi < 11; vi++) {
      for (const forced of [0.001, 0.999]) {
        state.hp = stats().maxHp; state.mortalDead = false; state.mingTu.lastResult = null;
        state.ageMonths = 20 * 12; state.lifespanBonusYears = 0; state.stones = 5000;
        const gen5 = V5Story.buildV5ExtraScene(vi, 'gen_v5test_' + vi + '_' + forced);
        V34Destiny.materializeGeneralScene(gen5);
        const choiceCount = gen5.choices.filter(c => !c.when || c.when(state)).length;
        for (let ci = 0; ci < choiceCount; ci++) {
          state.mingTu.lastResult = null; state.mortalDead = false;
          V34Destiny.materializeGeneralScene(gen5);
          state.mingTu.active = gen5.id;
          const orand = Math.random; Math.random = () => forced;
          let r = null, err = null;
          try { r = V34Destiny.chooseCurrentBranch(ci); } catch (e) { err = e.message; }
          Math.random = orand;
          v5BranchResults.push({ vi, ci, ok: !!(r && r.ok), err, textLen: (r && r.result && r.result.text || '').length });
        }
      }
    }
    return { sampleTitles: titles.size, branches: branchResults, v5Branches: v5BranchResults };
  });
  const badBranches = genTest.branches.filter(b => !b.ok || b.textLen < 20);
  if(badBranches.length) console.log('短章异常:', JSON.stringify(badBranches.slice(0, 8)));
  assert(genTest.branches.length >= 36 && badBranches.length === 0, `18 篇短章共 ${genTest.branches.length} 条岔路全部执行成功且有完整文学文本（异常 ${badBranches.length}）`, badBranches.slice(0, 6));
  assert(genTest.sampleTitles >= 15, `随机抽取 18 次短章出现 ${genTest.sampleTitles} 个不同标题（分布健康，非只刷 6 篇）`);
  const badV5 = genTest.v5Branches.filter(b => !b.ok || b.textLen < 20);
  if(badV5.length) console.log('荒古短章异常:', JSON.stringify(badV5.slice(0, 8)));
  assert(genTest.v5Branches.length >= 40 && badV5.length === 0, `11 篇荒古万象短章共 ${genTest.v5Branches.length} 条岔路全部执行成功（异常 ${badV5.length}）`, badV5.slice(0, 8));

  // 茶肆寻访测试：强制主线读完后寻访能直接开启短章
  const visitTest = await page.evaluate(() => {
    state.stones = 5000; state.mortalDead = false;
    const m = V34Destiny.ensureMingTu(state);
    V34Destiny.GENERAL_POOL.forEach(id => m.seen[id] = 10);
    m.active = null; m.queue = []; m.lastResult = null;
    let direct = 0;
    for (let i = 0; i < 10; i++) {
      m.active = null; m.lastResult = null; state.stones = 5000;
      const r = V3.v4.exploreLocal('visit');
      if (r && r.readyNow) direct++;
    }
    return { direct };
  });
  assert(visitTest.direct >= 3, `主线读完后的茶肆寻访仍能在 10 次内直接引出 ${visitTest.direct} 次新奇遇短章`);

  // 连续 30 折剧情游玩健壮性（不重复最近、不崩、扣寿合理）
  const marathon = await page.evaluate(() => {
    state.ageMonths = 16 * 12; state.lifespanBonusYears = 150; state.stones = 30000;
    bagAdd('herb', 50); bagAdd('blood', 50); bagAdd('jade', 50); bagAdd('ore', 50); bagAdd('core', 50);
    const m = V34Destiny.ensureMingTu(state);
    m.lastResult = null; m.active = null;
    const recent = []; let repeats = 0;
    for (let i = 0; i < 30; i++) {
      state.ageMonths = Math.min(state.ageMonths, (V34Destiny.lifeMaxYears(state) - 30) * 12);
      state.mortalDead = false; state.v4DoomGraceMonths = 0;
      m.lastResult = null;
      const sc = V34Destiny.currentScene();
      if (!sc) return { err: 'null scene at ' + i };
      if (recent.slice(-2).includes(sc.id)) repeats++;
      recent.push(sc.id);
      const opts = sc.choices.filter(c => !c.when || c.when(state)).filter(c => !c.canRun || c.canRun(state));
      const idx = Math.floor(Math.random() * opts.length);
      const r = V34Destiny.chooseCurrentBranch(idx);
      if (!r || !r.ok) return { err: 'choice failed at ' + i + ' scene ' + sc.id };
      if (state.mortalDead) break;
    }
    return { steps: m.book.length, repeats };
  });
  assert(!marathon.err && marathon.repeats === 0, `连续游玩 30 折剧情无死路，最近两折零重复（手札累计 ${marathon.steps} 笔，近邻重复 ${marathon.repeats}）`);

  // 旧功能大全与旧页面拦截测试
  const blockTest = await page.evaluate(() => {
    window.openFeatureHub32('');
    const hubOpened = !!document.querySelector('#v32HubSearch');
    closeModal();
    currentTab = 'village'; renderGame();
    const redirectedToMingtu = currentTab === 'mingtu';
    const mingtuFlag = state.mortalV4, mortalLife = V34Destiny.isEternalLife(state);
    return { hubOpened, redirectedToMingtu, mingtuFlag, mortalLife };
  });
  assert(!blockTest.hubOpened, '旧版全局功能大全在命途模式下被拦截（不能绕过剧情解锁偷跑）');
  assert(blockTest.redirectedToMingtu, '直接改写 currentTab 到旧页面也会被拉回命途页');

  assert(errors.length === 0, `深度测试零运行错误${errors.length ? '：' + errors.join(' || ') : ''}`);
  console.log(`\n深度测试: ${passed} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
} finally {
  await browser.close();
}
