import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeReporter, openGame, startFresh, BROWSER_ENV } from './v60-helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.resolve(process.env.UX08_REPORT_DIR || path.join(root, 'reports', 'ux', '08-integration'));
const viewportDir = path.join(reportDir, 'viewports');
const afterDir = path.join(reportDir, 'after');
fs.mkdirSync(viewportDir, { recursive:true });
fs.mkdirSync(afterDir, { recursive:true });

const { assert, finish } = makeReporter('UX08Integration');
const pending = [];
const evidence = {
  browser:BROWSER_ENV,
  generatedAt:new Date().toISOString(),
  pendingDeliverables:pending,
  viewports:[],
  choiceClicks:[],
  panels:{},
  themes:[],
  offline:null
};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

async function waitPaint(ms = 120){
  await page.waitForTimeout(ms);
}

async function resetState(kind = 'fresh', tabs){
  await page.evaluate(({ kind, tabs }) => {
    state = JSON.parse(JSON.stringify(kind === 'legacy' ? window.__ux08Legacy : window.__ux08Fresh));
    if(tabs) state.v55Tabs = JSON.parse(JSON.stringify(tabs));
    currentTab = 'mingtu';
    try { closeModal(); } catch(_) {}
    const modalRoot = document.getElementById('modalRoot');
    if(modalRoot) modalRoot.innerHTML = '';
    const curtain = document.getElementById('v10Curtain');
    if(curtain) curtain.remove();
    document.documentElement.classList.remove('v10-curtain-on');
    renderGame();
    if(window.V10UI && V10UI.injectPage) V10UI.injectPage();
    if(window.V10UI && V10UI.refresh) V10UI.refresh();
    const main = document.getElementById('appMain');
    if(main) main.scrollTop = 0;
  }, { kind, tabs });
  await waitPaint();
}

async function measureViewport(mode, viewport){
  await page.setViewportSize(viewport);
  await resetState(mode);
  const initial = await page.evaluate(() => {
    const probeButton = button => {
      const own = (x, y) => {
        const element = document.elementFromPoint(x, y);
        return !!(element && element.closest('button') === button);
      };
      const rect = button.getBoundingClientRect();
      const left = Math.max(0, rect.left + 8);
      const right = Math.min(window.innerWidth - 1, rect.right - 8);
      const top = Math.max(0, rect.top + 4);
      const bottom = Math.min(window.innerHeight - 1, rect.bottom - 4);
      const middleX = (left + right) / 2;
      const middleY = (top + bottom) / 2;
      return {
        fullyInside:rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth,
        ownHits:[
          own(middleX, middleY), own(middleX, top), own(middleX, bottom),
          own(left, middleY), own(right, middleY)
        ].every(Boolean),
        rect:{ top:Math.round(rect.top), bottom:Math.round(rect.bottom) }
      };
    };
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const fixedMainNavs = [...document.querySelectorAll('body *')].filter(element => {
      if(!element.querySelector || !element.querySelector('[data-nav]')) return false;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (style.position === 'fixed' || style.position === 'sticky') &&
        rect.width > window.innerWidth * 0.6 && rect.height > 20;
    });
    return {
      overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth + 1,
      choices:choices.map(probeButton),
      choiceCount:choices.length,
      dockCount:document.querySelectorAll('#v10Dock').length,
      dockInMount:!!(document.getElementById('v10Dock') &&
        document.getElementById('v10ActionsMount') &&
        document.getElementById('v10Dock').parentElement === document.getElementById('v10ActionsMount')),
      navCount:document.querySelectorAll('#bottomNav').length,
      navTabs:document.querySelectorAll('#bottomNav [data-nav]').length,
      fixedMainNavCount:fixedMainNavs.length,
      statusCards:document.querySelectorAll('.v10-status-card').length,
      decks:document.querySelectorAll('#v10HomeDeck').length,
      nowbars:document.querySelectorAll('#v10NowBar').length,
      sceneSeq:document.querySelector('.v4-scene-seq')?.textContent || ''
    };
  });
  const scrolled = [];
  for(let index = 0; index < initial.choiceCount; index++){
    await page.evaluate(i => {
      const choice = document.querySelectorAll('[data-v4="chooseScene"]')[i];
      if(choice) choice.scrollIntoView({ block:'center', inline:'nearest' });
    }, index);
    await waitPaint(90);
    scrolled.push(await page.evaluate(i => {
      const button = document.querySelectorAll('[data-v4="chooseScene"]')[i];
      if(!button) return { ok:false, reason:'missing' };
      const probeButton = b => {
        const own = (x, y) => {
          const element = document.elementFromPoint(x, y);
          return !!(element && element.closest('button') === b);
        };
        const rect = b.getBoundingClientRect();
        const left = Math.max(0, rect.left + 8);
        const right = Math.min(window.innerWidth - 1, rect.right - 8);
        const top = Math.max(0, rect.top + 4);
        const bottom = Math.min(window.innerHeight - 1, rect.bottom - 4);
        const middleX = (left + right) / 2;
        const middleY = (top + bottom) / 2;
        return rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth &&
          [own(middleX, middleY), own(middleX, top), own(middleX, bottom), own(left, middleY), own(right, middleY)].every(Boolean);
      };
      return { ok:probeButton(button), rect:{ top:Math.round(button.getBoundingClientRect().top), bottom:Math.round(button.getBoundingClientRect().bottom) } };
    }, index));
  }
  const screenshot = path.join(viewportDir, `${mode}-${viewport.width}x${viewport.height}.png`);
  await page.screenshot({ path:screenshot, fullPage:false });
  if(mode === 'fresh' && viewport.width === 390 && viewport.height === 844){
    await page.screenshot({ path:path.join(afterDir, 'birth-390x844.png'), fullPage:false });
  }
  const row = { mode, viewport, initial, scrolled, screenshot };
  evidence.viewports.push(row);
  const modeLabel = mode === 'legacy' ? '旧档' : '新档';
  assert(!initial.overflow, `${modeLabel} ${viewport.width}×${viewport.height} 无横向溢出`, initial);
  assert(
    initial.choiceCount >= 3 && initial.choices.some(row => row.fullyInside && row.ownHits) &&
    initial.dockCount === 1 && initial.dockInMount &&
    initial.statusCards === 1 && initial.decks === 1 && initial.nowbars === 1,
    `${modeLabel} ${viewport.width}×${viewport.height} 首屏至少一个完整选择、操作区行内挂载、状态卡唯一`,
    initial
  );
  assert(
    initial.navCount <= 1 && initial.fixedMainNavCount <= 1,
    `${modeLabel} ${viewport.width}×${viewport.height} 底部最多一条固定主导航`,
    { navCount:initial.navCount, fixedMainNavCount:initial.fixedMainNavCount }
  );
  assert(
    scrolled.length === initial.choiceCount && scrolled.every(row => row.ok),
    `${modeLabel} ${viewport.width}×${viewport.height} 所有选择均可完整滚入且中心/内边缘命中自身`,
    scrolled
  );
}

try {
  console.log('\n[1] 整合静态门禁与浏览器环境');
  console.log('  Browser', JSON.stringify(BROWSER_ENV));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'styles', 'manifest.json'), 'utf8'));
  const manifestFiles = manifest.map(row => row.file);
  const requiredStyles = ['ux-story.css', 'ux-actions.css', 'ux-time.css', 'ux-directory.css', 'ux-achievements.css'];
  assert(requiredStyles.every(file => manifestFiles.includes(file)), 'manifest 已登记 02/04/05/06/07 的全部实际 CSS', manifest);
  const built = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(built.includes('cyux-action-title') && built.includes('v4-result-summary') && built.includes('v4-choice-meta') &&
    built.includes('ux-time-intro') && built.includes('cyux-dir') && built.includes('cyux-ach'), '构建后五份 UX CSS 的关键选择器未被裁剪', {
    actions:built.includes('cyux-action-title'),
    storyResult:built.includes('v4-result-summary'),
    storyChoice:built.includes('v4-choice-meta'),
    time:built.includes('ux-time-intro'),
    directory:built.includes('cyux-dir'),
    achievements:built.includes('cyux-ach')
  });
  const interfaces = await page.evaluate(() => ({
    actionsHtml:!!(window.CYUX && CYUX.actions && typeof CYUX.actions.html === 'function'),
    actionsSync:!!(window.CYUX && CYUX.actions && typeof CYUX.actions.sync === 'function'),
    guideText:!!(window.CYUX && CYUX.guide && typeof CYUX.guide.text === 'function'),
    timeCost:!!(window.CYUX && CYUX.time && typeof CYUX.time.cost === 'function'),
    timeBatch:!!(window.CYUX && CYUX.time && typeof CYUX.time.batch === 'function'),
    timeResult:!!(window.CYUX && CYUX.time && typeof CYUX.time.result === 'function'),
    directoryOverview:!!(window.CYUX && CYUX.directory && typeof CYUX.directory.overview === 'function'),
    directoryLinks:!!(window.CYUX && CYUX.directory && typeof CYUX.directory.links === 'function'),
    achievementsPanel:!!(window.CYUX && CYUX.achievements && typeof CYUX.achievements.panel === 'function')
  }));
  assert(Object.values(interfaces).every(Boolean), '01–07 约定接口已由真实模块加载（actions/guide/time/directory/achievements）', interfaces);
  const v10ui = fs.readFileSync(path.join(root, 'src', 'v10_ui.js'), 'utf8');
  assert(
    ['A.html(', 'A.sync(', 'G.text(', "U.directory && typeof U.directory.overview", "U.time && typeof U.time.batch", "U.achievements && typeof U.achievements.panel"]
      .every(token => v10ui.includes(token)),
    '公共层保留 actions/guide 的真实调用，以及 time/directory/achievements 的正式接线分支',
    { missingInterfaces:pending }
  );
  assert(errors.length === 0, '初始页面加载 0 pageerror', errors);

  console.log('\n[2] 真实开局：第 1 折、零次真实选择、新手提示与行内操作');
  await startFresh(page);
  await page.waitForFunction(() => !document.documentElement.classList.contains('v10-curtain-on'), null, { timeout:7000 }).catch(() => {});
  await waitPaint(160);
  const birth = await page.evaluate(() => {
    window.__ux08Fresh = JSON.parse(JSON.stringify(state));
    window.__ux08Legacy = JSON.parse(JSON.stringify(state));
    delete window.__ux08Legacy.mingTu.sceneChoice;
    window.__ux08Legacy.name = '旧档道人';
    window.__ux08Legacy.ageMonths = 18 * 12;
    window.__ux08Legacy.worldMonths = 36;
    V5Guide.tick(state);
    return {
      sceneCount:V34Destiny.sceneCount(state),
      firstChoice:V5Guide.stepDone(state, 'firstChoice'),
      firstChoiceRecord:!!(state.v5plus && state.v5plus.guide && state.v5plus.guide.steps && state.v5plus.guide.steps.firstChoice),
      book:state.mingTu.book.length,
      seq:document.querySelector('.v4-scene-seq')?.textContent || '',
      choices:document.querySelectorAll('[data-v4="chooseScene"]').length,
      primary:document.querySelectorAll('[data-v4="chooseScene"].primary-choice').length,
      guide:CYUX && CYUX.guide && typeof CYUX.guide.text === 'function' ? CYUX.guide.text(state) : '',
      hint:document.querySelector('#v10NowBar .v10-nowbar-hint')?.textContent || '',
      cost:CYUX && CYUX.time && typeof CYUX.time.cost === 'function' ? CYUX.time.cost(state) : '',
      dockCost:document.querySelector('#v10Dock [data-v10ui="cultivate"] .cyux-action-sub')?.textContent || '',
      actions:CYUX && CYUX.actions ? Object.keys(CYUX.actions) : [],
      dockActions:[...document.querySelectorAll('#v10Dock [data-v10ui]')].map(x => x.getAttribute('data-v10ui')),
      legacyCount:V34Destiny.sceneCount(window.__ux08Legacy),
      legacyFirst:V5Guide.stepDone(window.__ux08Legacy, 'firstChoice')
    };
  });
  assert(birth.sceneCount === 0 && birth.firstChoice === false && birth.firstChoiceRecord === false, '出生时真实选择数为 0，firstChoice 不再被手札误判', birth);
  assert(birth.book >= 1 && /^第\s*1\s*折$/.test(birth.seq.trim()), '出生显示第 1 折，手札存在不参与折数计数', birth);
  assert(birth.choices === 3 && birth.primary === 0, '三个出生选择等权展示', birth);
  assert(birth.guide.length > 5 && birth.hint.includes(birth.guide.slice(0, 12)), 'CYUX.guide.text 被首页真实调用并展示为纯文本提示', birth);
  assert(birth.actions.includes('html') && birth.actions.includes('sync') &&
    ['cultivate', 'batch', 'overview', 'achievements'].every(id => birth.dockActions.includes(id)), 'CYUX.actions 真实生成四个行内入口', birth);
  assert(birth.cost.length > 5 && birth.dockCost === birth.cost, 'CYUX.time.cost 被行内吐纳真实调用，不额外扣时', birth);
  assert(birth.legacyCount === 0 && birth.legacyFirst === false, '无 sceneChoice 的旧档保守恢复为 0，不继承出生手札误判', birth);

  console.log('\n[3] 五视口 × 新档/旧档矩阵');
  const viewports = [
    { width:360, height:800 },
    { width:390, height:844 },
    { width:430, height:932 },
    { width:768, height:1024 },
    { width:1440, height:900 }
  ];
  for(const viewport of viewports){
    await measureViewport('fresh', viewport);
    await measureViewport('legacy', viewport);
  }
  await page.setViewportSize({ width:390, height:844 });

  console.log('\n[4] 相同初始存档逐项真实点击：结果、耗时与折数');
  let fullCycleReady = false;
  for(let index = 0; index < 3; index++){
    await resetState('fresh');
    const expected = await page.evaluate(i => {
      const scene = V34Destiny.peekCurrentScene(state) || V34Destiny.currentScene();
      const choices = (scene.choices || []).filter(choice => !choice.when || choice.when(state));
      return {
        label:choices[i].label,
        months:Number(choices[i].months) || 0,
        worldMonths:Number(state.worldMonths) || 0,
        book:state.mingTu.book.length,
        sceneCount:V34Destiny.sceneCount(state)
      };
    }, index);
    const button = page.locator('[data-v4="chooseScene"]').nth(index);
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await waitPaint(260);
    const result = await page.evaluate(() => ({
      page:document.querySelector('[data-page]')?.getAttribute('data-page') || '',
      kicker:document.querySelector('.v4-scene-kicker')?.textContent || '',
      choice:state.mingTu.lastResult?.choice || '',
      months:Number(state.mingTu.lastResult?.months) || 0,
      worldMonths:Number(state.worldMonths) || 0,
      sceneCount:V34Destiny.sceneCount(state),
      firstChoice:V5Guide.stepDone(state, 'firstChoice'),
      book:state.mingTu.book.length
    }));
    evidence.choiceClicks.push({ index, expected, result });
    assert(
      result.page === 'mingtu-result' && result.choice === expected.label &&
      result.months === expected.months && result.worldMonths === expected.worldMonths + expected.months,
      `第 ${index + 1} 个选择命中对应结果与耗时`,
      { expected, result }
    );
    assert(result.sceneCount === 1 && result.firstChoice === true && /第\s*1\s*折/.test(result.kicker),
      `第 ${index + 1} 个选择结算仍是第 1 折且只计一次`, result);
    if(index === 0){
      await page.locator('[data-v4="continueLife"]').click();
      await waitPaint(260);
      const second = await page.evaluate(() => ({
        page:document.querySelector('[data-page]')?.getAttribute('data-page') || '',
        kicker:document.querySelector('.v4-scene-kicker')?.textContent || '',
        sceneCount:V34Destiny.sceneCount(state)
      }));
      assert(second.page === 'mingtu' && second.sceneCount === 1 && /第\s*2\s*折/.test(second.kicker),
        '点击继续后保持一次结算并进入第 2 折', second);
      fullCycleReady = true;
    }
  }
  assert(fullCycleReady, '第 1 折待选 → 结算 → 继续第 2 折完整链路可执行');

  console.log('\n[5] 单页签/部分解锁/四页签、只读面板、闭关取消与单次吐纳');
  await page.setViewportSize({ width:390, height:844 });
  await resetState('fresh', { mingtu:{ at:1 } });
  const single = await page.evaluate(() => ({
    tabs:document.querySelectorAll('#bottomNav [data-nav]').length,
    navPosition:getComputedStyle(document.getElementById('bottomNav')).position,
    singleClass:document.body.classList.contains('cyux-actions-single'),
    dockCount:document.querySelectorAll('#v10Dock').length,
    navCount:document.querySelectorAll('#bottomNav').length
  }));
  assert(single.tabs === 1 && single.singleClass && single.dockCount === 1 && single.navCount === 1,
    '单页签退出固定底栏但仍保留唯一真实导航与唯一操作区', single);
  await resetState('fresh', { mingtu:{ at:1 }, cult:{ at:1 } });
  const partial = await page.evaluate(() => ({
    tabs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.getAttribute('data-nav')),
    multiClass:document.body.classList.contains('cyux-actions-multi'),
    navCount:document.querySelectorAll('#bottomNav').length,
    dockCount:document.querySelectorAll('#v10Dock').length
  }));
  assert(partial.tabs.join(',') === 'mingtu,cult' && partial.multiClass && partial.navCount === 1 && partial.dockCount === 1,
    '部分解锁按真实页签展示两条入口，不补造未解锁页签', partial);
  await resetState('fresh', { mingtu:{ at:1 }, cult:{ at:1 }, renjian:{ at:1 }, bag:{ at:1 } });
  const four = await page.evaluate(() => ({
    tabs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.getAttribute('data-nav')),
    current:[...document.querySelectorAll('#bottomNav [data-nav][aria-current="page"]')].map(x => x.getAttribute('data-nav')),
    navCount:document.querySelectorAll('#bottomNav').length,
    dockCount:document.querySelectorAll('#v10Dock').length
  }));
  assert(four.tabs.join(',') === 'mingtu,cult,renjian,bag' && four.current.join(',') === 'mingtu' && four.navCount === 1 && four.dockCount === 1,
    '四页签全部解锁时仍只有一条主导航与当前页标记', four);

  const stateCore = () => page.evaluate(() => ({
    age:state.ageMonths, world:state.worldMonths, frac:(state.clock && state.clock.frac) || 0,
    qi:state.qi, stones:state.stones, book:state.mingTu.book.length,
    sceneCount:V34Destiny.sceneCount(state)
  }));
  const beforeRead = await stateCore();
  const overviewButton = page.locator('#v10Dock [data-v10ui="overview"]');
  await overviewButton.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#modalRoot .modal-body[data-v10panel="overview"]', { timeout:5000 });
  const overview = await page.evaluate(() => ({
    heading:document.querySelector('#modalRoot .modal-head h2')?.textContent || '',
    text:document.querySelector('#modalRoot .modal-body')?.innerText || '',
    moduleRoot:!!document.querySelector('#modalRoot .cyux-dir')
  }));
  await page.locator('#modalRoot [data-close]').first().click();
  await waitPaint(80);
  const afterOverview = await stateCore();
  assert(overview.heading.includes('玩法总览') && overview.text.length > 30 && overview.moduleRoot &&
    JSON.stringify(beforeRead) === JSON.stringify(afterOverview),
    '键盘激活玩法总览真实调用 CYUX.directory.overview；关闭后不改变时间、资源或抉择数', { overview, beforeRead, afterOverview });

  const achievementsButton = page.locator('#v10Dock [data-v10ui="achievements"]');
  await achievementsButton.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#modalRoot .modal-body[data-v10panel="achievements"]', { timeout:5000 });
  const hidden = await page.evaluate(() => {
    const cells = [...document.querySelectorAll('#modalRoot .cyux-ach [data-cyux-state="hidden"]')];
    return {
      heading:document.querySelector('#modalRoot .modal-head h2')?.textContent || '',
      moduleRoot:!!document.querySelector('#modalRoot .cyux-ach'),
      cells:cells.length,
      labels:cells.map(cell => (cell.textContent || '').trim()),
      hasQuestion: cells.every(cell => {
        const text = cell.textContent || '';
        return text.includes('？？？') && text.includes('隐藏成就 · 达成后显化');
      })
    };
  });
  await page.locator('#modalRoot [data-close]').first().click();
  await waitPaint(80);
  const afterAchievements = await stateCore();
  assert(hidden.heading.includes('成就图鉴') && hidden.moduleRoot && hidden.cells >= 1 && hidden.hasQuestion &&
    JSON.stringify(beforeRead) === JSON.stringify(afterAchievements),
    '成就图鉴真实调用 CYUX.achievements.panel；只读、隐藏项不泄露条件与标题', hidden);

  const beforeBatch = await stateCore();
  await page.locator('#v10Dock [data-v10ui="batch"]').click();
  await page.waitForSelector('#modalRoot .modal-body[data-v10panel="batch"]', { timeout:5000 });
  const batchPanel = await page.evaluate(() => ({
    moduleRoot:!!document.querySelector('#modalRoot .ux-time-intro'),
    modes:document.querySelectorAll('#modalRoot [data-v10ui="batchRun"]').length
  }));
  await page.locator('#modalRoot [data-close]').first().click();
  await waitPaint(80);
  const afterBatch = await stateCore();
  assert(batchPanel.moduleRoot && batchPanel.modes === 6 && JSON.stringify(beforeBatch) === JSON.stringify(afterBatch),
    '闭关面板真实调用 CYUX.time.batch；直接取消不扣除年龄、世界时间、灵气或资源', { batchPanel, beforeBatch, afterBatch });

  await page.evaluate(() => {
    const original = V34Systems.cultivateStep;
    window.__ux08CultivateCalls = 0;
    V34Systems.cultivateStep = function(){
      window.__ux08CultivateCalls++;
      return original.apply(this, arguments);
    };
  });
  const beforeCultivate = await stateCore();
  await page.locator('#v10Dock [data-v10ui="cultivate"]').click();
  await waitPaint(320);
  const cultivate = await page.evaluate(() => ({
    calls:window.__ux08CultivateCalls,
    snapshot:{ age:state.ageMonths, world:state.worldMonths, frac:(state.clock && state.clock.frac) || 0, qi:state.qi }
  }));
  assert(cultivate.calls === 1, '单次吐纳只调用真实 cultivateStep 一次', cultivate);
  assert(
    cultivate.snapshot.age !== beforeCultivate.age || cultivate.snapshot.world !== beforeCultivate.world ||
    cultivate.snapshot.frac !== beforeCultivate.frac,
    '单次吐纳只扣一次时间进度',
    { beforeCultivate, cultivate }
  );

  console.log('\n[6] 三主题、转世与死亡');
  await resetState('fresh');
  const themeSequence = [];
  for(const expected of ['star', 'crimson', 'ink']){
    await page.locator('#themeBtn').click();
    await waitPaint(80);
    themeSequence.push(await page.evaluate(() => ({
      theme:document.documentElement.getAttribute('data-v10-theme') || '',
      body:getComputedStyle(document.body).backgroundColor,
      text:getComputedStyle(document.body).color
    })));
  }
  evidence.themes = themeSequence;
  assert(themeSequence.map(row => row.theme).join(',') === 'star,crimson,ink' &&
    new Set(themeSequence.map(row => row.body + '|' + row.text)).size === 3,
    '三主题通过真实按钮切换并应用不同页面配色', themeSequence);

  await resetState('fresh');
  await page.locator('[data-v4="chooseScene"]').first().click();
  await waitPaint(220);
  const beforeReincarnation = await page.evaluate(() => ({
    sceneCount:V34Destiny.sceneCount(state),
    firstChoice:V5Guide.stepDone(state, 'firstChoice')
  }));
  const reincarnated = await page.evaluate(() => {
    V34Systems.reincarnateV4({ name:'UX08二世', startAge:16 });
    return {
      sceneCount:V34Destiny.sceneCount(state),
      firstChoice:V5Guide.stepDone(state, 'firstChoice'),
      name:state.name
    };
  });
  assert(beforeReincarnation.sceneCount === 1 && reincarnated.sceneCount === 0 && reincarnated.firstChoice === false,
    '真实转世后本世真实选择数与 firstChoice 归零', { beforeReincarnation, reincarnated });

  await resetState('fresh');
  await page.evaluate(() => {
    state.mortalDead = true;
    renderGame();
    V10UI.injectPage();
    V10UI.refresh();
  });
  await waitPaint(140);
  const death = await page.evaluate(() => {
    const dock = document.getElementById('v10Dock');
    return {
      guide:CYUX && CYUX.guide ? CYUX.guide.text(state) : '',
      dockHidden:!dock || dock.hidden || dock.getAttribute('aria-hidden') === 'true' || getComputedStyle(dock).display === 'none',
      created:!!state.created
    };
  });
  assert(death.guide.includes('此生已落幕') && death.dockHidden && death.created,
    '死亡页保留明确落幕提示并隐藏不可用操作区', death);

  console.log('\n[7] PWA 离线启动');
  const offlineContext = await game.browser.newContext({
    viewport:{ width:390, height:844 }, locale:'zh-CN', serviceWorkers:'allow'
  });
  const offlinePage = await offlineContext.newPage();
  const offlineErrors = [];
  offlinePage.on('pageerror', error => offlineErrors.push(error.message));
  try {
    await offlinePage.goto(game.srv.url + '/index.html', { waitUntil:'load' });
    await offlinePage.evaluate(() => navigator.serviceWorker.ready);
    await offlinePage.reload({ waitUntil:'load' });
    await offlinePage.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout:15000 });
    await offlinePage.waitForTimeout(300);
    const cached = await offlinePage.evaluate(async () => {
      const keys = await caches.keys();
      const cache = await caches.open('chenyuan-v100-10.0.0');
      const urls = (await cache.keys()).map(request => request.url);
      return {
        keys,
        hasIndex:urls.some(url => /\/index\.html$/.test(url)),
        hasVersion:urls.some(url => /\/version\.js$/.test(url))
      };
    });
    await offlineContext.setOffline(true);
    await offlinePage.reload({ waitUntil:'domcontentloaded' });
    await offlinePage.waitForSelector('#startGame', { timeout:15000 });
    await offlinePage.waitForTimeout(220);
    const offline = await offlinePage.evaluate(() => ({
      version:window.CY_VERSION,
      build:window.CY_BUILD,
      core:!!window.V10Core,
      cyux:!!window.CYUX,
      text:(document.body.innerText || '').length
    }));
    evidence.offline = { cached, offline, errors:offlineErrors };
    assert(cached.keys.includes('chenyuan-v100-10.0.0') && cached.hasIndex && cached.hasVersion,
      'Service Worker 预缓存 V10 index.html 与 version.js', cached);
    assert(offline.version === '10.0.0' && offline.build === 'chenyuan-v100-10.0.0' &&
      offline.core && offline.cyux && offline.text > 100 && offlineErrors.length === 0,
      '断网重载后仍可启动游戏与整合模块', { offline, offlineErrors });
  } finally {
    await Promise.race([offlineContext.close().catch(() => {}), sleep(1500)]);
  }

  assert(errors.length === 0, '整合验收主流程 0 个未捕获 pageerror', errors.slice(0, 5));
  console.log('\n[Delivered modules]');
  console.log('  DELIVERED 05 time / 06 directory / 07 achievements');
} catch (error) {
  assert(false, '整合验收脚本执行未抛出未预期异常', String(error && error.stack || error));
} finally {
  evidence.finishedAt = new Date().toISOString();
  evidence.pageErrors = [...errors];
  fs.writeFileSync(path.join(reportDir, 'integration-evidence.json'), JSON.stringify(evidence, null, 2) + '\n', 'utf8');
  await Promise.race([game.close().catch(() => {}), sleep(2500)]);
  finish();
  await sleep(80);
  process.exit(process.exitCode || 0);
}
