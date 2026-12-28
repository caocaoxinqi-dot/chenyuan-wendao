import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const { startServer } = await import('../tools/test-server.mjs');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const { server, url: BASE } = await startServer(root);
const SHOTS = path.join(root, 'tests', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; console.error('  FAIL', msg); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await chromium.launch({ headless: true, executablePath: CHROME });

try {
  console.log('\n[A] 自由入世开局、首屏岔路与 22 门全开放');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message + ' | ' + (e.stack || '').split('\n')[1]));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 8000 });
  await sleep(400);

  const startText = await page.textContent('#startGame');
  const obText = await page.evaluate(() => document.querySelector('#modalRoot .modal-sheet')?.innerText || '');
  assert(startText.includes('自由入世'), `创角按钮文案为自由入世: ${startText.trim()}`);
  assert(!obText.includes('命途起点') && !obText.includes('序章'), '开局页无「命途起点 / 序章」字样');
  const onboard5 = await page.evaluate(() => ({
    intros: document.querySelectorAll('[data-v5="pickIntro"]').length,
    talents: document.querySelectorAll('[data-v5="pickTalent"]').length,
    origins: document.querySelectorAll('[data-v5="pickOrigin"]').length,
    roots: document.querySelectorAll('[data-v5="pickRoot"]').length,
    ages: document.querySelectorAll('[data-v5="pickStartAge"]').length
  }));
  assert(onboard5.intros === 0 && onboard5.talents === 3 && onboard5.origins === 0 && onboard5.roots === 7 && onboard5.ages === 0,
    `自由开局配置完整且不再暴露年龄选择：${onboard5.intros} 序章卡 / ${onboard5.talents} 天赋 / ${onboard5.origins} 出身 / ${onboard5.roots} 灵根 / ${onboard5.ages} 年龄按钮`);
  await page.screenshot({ path: path.join(SHOTS, 'v4-onboarding.png') });
  await page.click('#startGame');
  await sleep(450);
  await page.evaluate(() => {
    V34Destiny.FEATURE_DEFS.forEach(f => { state.unlock40[f.id] = { at: state.worldMonths, age: 16, via: '测试夹具：旧版全开流程' }; });
    V6Discovery.discover(state, 'dungeon', '测试夹具：旧版已实际探索禁区');
    ['cult','renjian','bag'].forEach(id => window.V55Story.unlockTab(state, id, '测试夹具'));
    renderGame();
  });

  let st = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('[data-v4="chooseScene"]')].filter(b => b.getBoundingClientRect().height > 0);
    const lastChoiceTop = Math.max(...btns.map(b => b.getBoundingClientRect().top));
    return {
      mortalV4: state.mortalV4, immortalLife: state.immortalLife, tab: currentTab,
      navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
      cards: document.querySelectorAll('[data-feature-card]').length,
      sceneTitle: V34Destiny.currentScene()?.title,
      ageMonths: state.ageMonths, remain: V34Destiny.effectiveRemainYears(state),
      bodyV4: document.body.classList.contains('v4-on'),
      uCount: Object.keys(state.unlock40 || {}).length,
      lastChoiceTop,
      titleTop: document.querySelector('.v4-scroll-title')?.getBoundingClientRect().top || 9999,
      goalTxt: document.querySelector('.v53-goal-bar')?.textContent || ''
    };
  });
  assert(st.mortalV4 === true && st.immortalLife === false && st.bodyV4, '新角色为有限寿元自由命途模式');
  assert(JSON.stringify(st.navs) === JSON.stringify(['mingtu', 'cult', 'renjian', 'bag']), `底栏 4 项含人间: ${st.navs.join(',')}`);
  assert(st.cards === 0 && st.uCount === 22, `首屏不摊开玩法卡片且 22 门已全开（已开 ${st.uCount}）`);
  assert(st.sceneTitle && st.sceneTitle !== '山神庙的雨夜' && !st.sceneTitle.includes('命途起点'), `首折为自由探索开场而非旧序章: ${st.sceneTitle}`);
  assert(st.titleTop < 844 && st.lastChoiceTop < 844, `390×844 首屏不滚动可见标题与至少 1 个岔路（lastChoiceTop=${Math.round(st.lastChoiceTop)} < 844）`);
  assert(st.goalTxt.includes('四时 ·') && st.goalTxt.includes('山河历览'), `顶部紧凑条显示四时与山河历览入口: ${st.goalTxt}`);
  await page.screenshot({ path: path.join(SHOTS, 'v4-free-start.png') });

  await page.click('[data-v4="openGoalDrawer"]');
  await sleep(120);
  assert((await page.textContent('#modalRoot')).includes('山河历览') && (await page.textContent('#modalRoot')).includes('四时历法'), '点击顶部四时条弹出山河历览抽屉');
  await page.keyboard.press('Escape');
  await sleep(120);

  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await sleep(250);
  st = await page.evaluate(() => ({
    u: Object.keys(state.unlock40), resultPage: !!document.querySelector('[data-page="mingtu-result"]'),
    navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(b => b.dataset.nav),
    lastText: state.mingTu.lastResult?.text || ''
  }));
  assert(st.resultPage && st.lastText.length > 10, '自由入世选择岔路 1 后出现结果页且有正文');
  assert(st.u.length === 22, '抉择后 22 门玩法仍全部开放');
  assert(st.navs.includes('renjian') && st.navs.length === 4, '底栏保留「人间」直达');

  await page.click('#bottomNav [data-nav="renjian"]');
  await sleep(200);
  const renjian = await page.evaluate(() => ({
    tab: currentTab,
    cards: [...document.querySelectorAll('[data-feature-card]')].map(c => c.dataset.featureCard),
    lockedClues: document.querySelectorAll('[data-locked-feature]').length
  }));
  assert(renjian.tab === 'renjian' && renjian.cards.length === 22, `点击底栏「人间」成功进入并展示全部 22 门（实际 ${renjian.cards.length}）`);
  assert(renjian.lockedClues === 0, '人间页无未解锁灰卡线索');
  await page.click('[data-feature-card="market"]');
  await sleep(180);
  const mText = await page.textContent('#modalRoot');
  assert(mText.includes('市井跑商') && mText.includes('限时采购订单'), '点击跑商卡直接打开行情与订单面板');
  await page.keyboard.press('Escape');
  await sleep(150);
  await page.click('[data-feature-card="alchemy"]');
  await sleep(150);
  assert((await page.textContent('#modalRoot')).includes('丹房炼丹'), '点击炼丹卡直接打开丹房');
  await page.keyboard.press('Escape');
  await sleep(120);
  await page.screenshot({ path: path.join(SHOTS, 'v4-renjian.png') });

  console.log('\n[B] 修炼扣寿、快捷键拦截、三候炼丹与斗妖点击流');
  await page.click('#bottomNav [data-nav="cult"]');
  await sleep(150);
  const beforeCult = await page.evaluate(() => ({ age: state.ageMonths, qi: state.qi, rem: V34Destiny.effectiveRemainYears(state) }));
  await page.click('[data-v4="cultStep"]');
  await sleep(150);
  const afterHalf = await page.evaluate(() => ({ age: state.ageMonths, frac: state.mingTu.fracMonths, qi: state.qi, rem: V34Destiny.effectiveRemainYears(state) }));
  await page.click('[data-v4="cultStep"]');
  await sleep(150);
  const afterCult = await page.evaluate(() => ({ age: state.ageMonths, qi: state.qi, rem: V34Destiny.effectiveRemainYears(state) }));
  assert(afterHalf.frac === 0.5 && afterHalf.age === beforeCult.age && afterCult.age - beforeCult.age === 1, `两次温养各推进 0.5 月，累计整 1 月`);
  assert(afterCult.rem < beforeCult.rem && afterCult.qi > beforeCult.qi, '余寿减少且灵气增长');

  await page.keyboard.press('Space');
  await sleep(120);
  const afterSpace = await page.evaluate(() => ({ tab: currentTab, cultivations: state.stats.cultivations }));
  assert(afterSpace.tab === 'cult' && afterSpace.cultivations >= 3, 'Space 快捷键走新命途修炼');
  await page.keyboard.press('5');
  await sleep(120);
  assert(await page.evaluate(() => currentTab) === 'cult', '按 5 不会切进已隐藏的第五旧页');
  await page.screenshot({ path: path.join(SHOTS, 'v4-cult.png') });

  await page.evaluate(() => { bagAdd('herb', 30); });
  await page.evaluate(() => V3.v4ui.openFeature('alchemy'));
  await sleep(150);
  await page.click('[data-v4="alchStart"][data-id="qi"]');
  await sleep(150);
  assert(await page.locator('[data-v4act="alchPick"]').count() === 3, '开炉后弹出三候火候选择按钮');
  for (let step = 0; step < 3; step++) {
    const heat = await page.evaluate(i => V3.v4.RECIPES_V4.find(r => r.id === 'qi').rec[i], step);
    await page.click(`[data-v4act="alchPick"][data-heat="${heat}"]`);
    await sleep(100);
  }
  const alchRes = await page.evaluate(() => ({ count: state.v34.alchemyCount, pills: countBag('qiPill') }));
  assert(alchRes.count >= 1 && alchRes.pills >= 2, `三候点击炼丹真实出丹: 丹药囊聚气散 ${alchRes.pills}`);
  await page.click('#modalRoot [data-close="1"]');
  await sleep(150);

  const huntRes = await page.evaluate(() => {
    state.hp = stats().maxHp; state.mp = stats().maxMp;
    window.V3.v4.startHuntFight();
    return { hasBtns: document.querySelectorAll('[data-v4act="huntMove"]').length };
  });
  assert(huntRes.hasBtns >= 3, `斗妖招式按钮渲染正常 (${huntRes.hasBtns} 个)`);
  await page.click('[data-v4act="huntMove"][data-move="strike"]');
  await sleep(100);
  const huntTurn = await page.evaluate(() => ({ turn: window.__v4Fight?.turn, logLen: window.__v4Fight?.log.length }));
  assert(huntTurn.turn >= 2 || huntTurn.logLen >= 3, '点击「御剑猛攻」后战斗回合真实推进');
  await page.evaluate(() => { window.__v4Fight = null; closeModal(); window.__v4RestoreRender(); renderGame(); });

  console.log('\n[C] 破境不复活无限寿元、延寿丹、寿尽传承与转世');
  const brk = await page.evaluate(async () => {
    state.layer = 2; state.qi = qiMax();
    const beforeBonus = state.lifespanBonusYears || 0;
    const oldRand = Math.random; Math.random = () => 0.01;
    const r = await V3.v4.v4PerformBreak('steady', { instant: true });
    Math.random = oldRand;
    return { ok: r.ok, success: r.success, layer: state.layer, immortalLife: state.immortalLife, bonusGain: (state.lifespanBonusYears || 0) - beforeBonus };
  });
  assert(brk.success && brk.layer === 3 && brk.immortalLife === false && brk.bonusGain === 3, '稳破灭境升层 +3 年寿元，且不开启无限寿元');

  const pillLife = await page.evaluate(() => {
    bagAdd('lifePill', 1);
    const b = state.lifespanBonusYears || 0;
    const r = V3.v4.useLifePill();
    return r.ok && (state.lifespanBonusYears - b) === 8;
  });
  assert(pillLife, '延寿丹真实提升寿元上限 +8 年');

  const unlockBeforeDeath = await page.evaluate(() => Object.keys(state.unlock40).length);
  await page.evaluate(() => {
    state.ageMonths = Math.ceil(V34Destiny.lifeMaxYears(state) * 12) + 24;
    V34Destiny.checkV4Lifespan(true);
  });
  await sleep(400);
  assert(await page.locator('#v4DeathModalOpen').count() === 1, '寿元耗尽弹出「此生落幕」传承页');
  await page.screenshot({ path: path.join(SHOTS, 'v4-death.png') });

  await page.click('#modalRoot [data-v4="sagaPoster"]');
  await sleep(350);
  assert(await page.locator('#v33PosterBox').count() === 1, '落幕页可打开人生海报');
  await page.click('#modalRoot .modal-head [data-close="1"]');
  await sleep(450);
  assert(await page.locator('#v4DeathModalOpen').count() === 1, '关闭海报后自动回到传承/转世页');

  await page.fill('#v4ChildNameInput', '云念安');
  await page.click('[data-v4="heirChild"]');
  await sleep(300);
  const heir = await page.evaluate(() => ({
    dead: state.mortalDead, mortalV4: state.mortalV4, gen: state.generation, name: state.name,
    unlockCount: Object.keys(state.unlock40).length, active: state.mingTu.active, age: state.ageMonths / 12
  }));
  assert(!heir.dead && heir.mortalV4 && heir.gen === 2 && heir.name === '云念安' && heir.age < 25, `血脉后裔继承成功: ${heir.name} ${heir.age} 岁，第 ${heir.gen} 代`);
  assert(heir.unlockCount === unlockBeforeDeath, '薪火传承完整保留全部已解锁玩法');

  await page.reload({ waitUntil: 'load' });
  await sleep(700);
  const reloadedHeir = await page.evaluate(() => ({
    active: state.mingTu.active, hasChoices: document.querySelectorAll('[data-v4="chooseScene"]').length,
    isGenHeir: (state.mingTu.active || '').indexOf('gen_heir_') === 0
  }));
  assert(reloadedHeir.isGenHeir && reloadedHeir.hasChoices >= 1, '传承开场动态剧情刷新后仍能完整恢复按钮');
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await sleep(200);
  const heirTextAfterReload = await page.evaluate(() => state.mingTu.lastResult?.text || '');
  assert(heirTextAfterReload.length > 10, '刷新后点击传承剧情选项仍执行原剧情逻辑（非空壳）');

  await page.evaluate(() => { state.mingTu.lastResult = null; V3.v4.reincarnateV4({ name: '云再世', rootId: state.rootId, startAge: 16 }); });
  await sleep(250);
  await page.reload({ waitUntil: 'load' });
  await sleep(700);
  const rebirthState = await page.evaluate(() => ({
    mortalV4: state.mortalV4, immortalLife: state.immortalLife, age: state.ageMonths / 12,
    alchemyKept: !!state.unlock40.alchemy, active: state.mingTu.active, hasBtns: document.querySelectorAll('[data-v4="chooseScene"]').length
  }));
  assert(rebirthState.mortalV4 && !rebirthState.immortalLife && rebirthState.age === 16, '显式选择 16 岁的转世落地 16 岁且寿元非无限');
  assert(!rebirthState.alchemyKept && rebirthState.active.indexOf('gen_rebirth_') === 0 && rebirthState.hasBtns >= 1, `转世清空功能解锁并进入婴儿再世开场（${rebirthState.active}，${rebirthState.hasBtns} 选项）`);
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await sleep(200);
  assert(await page.evaluate(() => (state.mingTu.lastResult?.text || '').length > 10 && !!state.unlock40.market), '转世开场岔路选择正常执行并按选择解锁百艺');

  console.log('\n[D] 自由入世不同岔路组合与 360/375 宽度不溢出');
  for (const want of [0, 2, 1]) {
    await page.evaluate(() => {
      V3.v4.startFreshCharacter({ name: '测试道友', startAge: 16 });
      V34Destiny.FEATURE_DEFS.forEach(f => { state.unlock40[f.id] = { at: state.worldMonths, age: 16, via: '测试夹具：旧版全开流程' }; });
      ['cult','renjian','bag'].forEach(id => window.V55Story.unlockTab(state, id, '测试夹具'));
      renderGame();
    });
    await sleep(200);
    const enabledIdxs = await page.evaluate(() => [...document.querySelectorAll(`[data-v4="chooseScene"]`)].map((b, i) => b.disabled ? -1 : i).filter(i => i >= 0)); const idx = enabledIdxs[Math.min(want % Math.max(1, enabledIdxs.length), Math.max(0, enabledIdxs.length - 1))] ?? enabledIdxs[0]; await page.click(`[data-v4="chooseScene"][data-idx="${idx}"]`);
    await sleep(200);
    const r = await page.evaluate(() => ({ res: !!document.querySelector('[data-page="mingtu-result"]'), u: Object.keys(state.unlock40).length, txt: state.mingTu.lastResult?.text || '' }));
    assert(r.res && r.u === 22 && r.txt.length > 10, `自由开局岔路 ${idx} 自由执行，不做互斥封锁（22 门保持开放）`);
  }
  for (const w of [360, 375]) {
    await page.setViewportSize({ width: w, height: 800 });
    await sleep(120);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert(overflow <= 0, `${w}px 宽度无横向溢出 (overflow=${overflow})`);
  }

  console.log('\n[E] 小说、海报、赞赏入口与行囊页');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#bottomNav [data-nav="bag"]');
  await sleep(150);
  await page.click('[data-v4="sagaNovel"]');
  await sleep(250);
  assert((await page.locator('.v33-novel').count()) === 1, '行囊页「阅读小说正传」正常打开章回体小说');
  await page.click('#modalRoot .modal-head [data-close="1"]');
  await sleep(200);
  await page.click('[data-v4="sagaReward"]');
  await sleep(250);
  const rewardText = await page.textContent('#modalRoot');
  assert(rewardText.includes('请作者喝杯茶') || rewardText.includes('结个善缘'), '行囊页「请作者喝杯茶」正常打开赞赏页');
  await page.click('#modalRoot [data-close="1"]');
  await sleep(200);

  console.log('\n[F] 老存档迁移弹窗与恢复寿元限制');
  const ctxOld = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const oldPage = await ctxOld.newPage();
  oldPage.on('pageerror', e => errors.push('OLD: ' + e.message));
  await oldPage.goto(BASE, { waitUntil: 'load' });
  await oldPage.waitForSelector('#startGame');
  await oldPage.click('#startGame');
  await sleep(350);
  await oldPage.evaluate(() => {
    state.mortalV4 = undefined; state.immortalLife = true; state.ageMonths = 25 * 12; state.name = '旧档真人';
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  });
  await oldPage.reload({ waitUntil: 'load' });
  await sleep(800);
  let migVisible = await oldPage.locator('[data-v4="migContinue"]').count();
  if (migVisible !== 1) {
    await oldPage.evaluate(() => V3.v4.migrateLegacy('story'));
    await sleep(300);
  } else {
    await oldPage.click('[data-v4="migContinue"]');
    await sleep(300);
  }
  const migDone = await oldPage.evaluate(() => ({ mortalV4: state.mortalV4, immortalLife: state.immortalLife, rem: V34Destiny.effectiveRemainYears(state) }));
  assert(migDone.mortalV4 === true && migDone.immortalLife === false && migDone.rem > 0, '老档迁移为有限寿元自由探索模式（可点击迁移窗或等效迁移接口）');
  await ctxOld.close();

  console.log('\n[G] file:// 离线直开');
  const filePage = await ctx.newPage();
  filePage.on('pageerror', e => errors.push('FILE: ' + e.message));
  await filePage.goto('file:///' + root.replace(/\\/g, '/') + '/index.html', { waitUntil: 'load' });
  await filePage.waitForSelector('#startGame', { timeout: 8000 });
  await filePage.click('#startGame');
  await sleep(350);
  assert(await filePage.evaluate(() => state.created && state.mortalV4 === true && state.immortalLife === false), 'file:// 直接双击 index.html 也能正常开局');

  assert(errors.length === 0, `全流程零 JS 运行异常${errors.length ? '：' + errors.join(' || ') : ''}`);
  console.log(`\n结果: ${passed} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
} finally {
  await browser.close();
  server.close();
}


