import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startServer } from '../tools/test-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.resolve(process.env.UX03_REPORT_DIR || path.join(root, 'reports', 'ux', '03-guide'));
fs.mkdirSync(reportDir, { recursive: true });

const require = createRequire('E:/npm-global/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

let passed = 0;
let failed = 0;
const failures = [];
const details = {};
function assert(condition, message, extra) {
  if (condition) {
    passed++;
    console.log('  PASS', message);
  } else {
    failed++;
    const detail = extra === undefined ? '' : ' | ' + JSON.stringify(extra);
    console.error('  FAIL', message + detail);
    failures.push(message + detail);
  }
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'cy-ux03-guide-'));
for (const name of ['src', 'content', 'tools']) {
  fs.cpSync(path.join(root, name), path.join(tempRoot, name), { recursive: true });
}
for (const name of ['version.js', 'manifest.webmanifest', 'author-config.js']) {
  const source = path.join(root, name);
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(tempRoot, name));
}

const build = spawnSync(process.execPath, ['tools/build.mjs'], {
  cwd: tempRoot,
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024
});
fs.writeFileSync(path.join(reportDir, 'build.log'), (build.stdout || '') + (build.stderr || ''), 'utf8');
if (build.status !== 0) {
  console.error(build.stdout || '');
  console.error(build.stderr || '');
  throw new Error('临时构建失败，详见 build.log');
}

const srv = await startServer(tempRoot);
const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: 'zh-CN',
  serviceWorkers: 'block'
});
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));

try {
  await page.goto(srv.url + '/index.html', { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 20000 });
  await page.click('#startGame');
  await sleep(550);

  console.log('\n[1] 模块加载与出生零次');
  const modules = await page.evaluate(() => ({
    count: typeof V34Destiny.sceneCount,
    peek: typeof V34Destiny.peekCurrentScene,
    text: typeof CYUX.guide.text,
    cyuxKeys: Object.keys(CYUX)
  }));
  assert(modules.count === 'function' && modules.peek === 'function' && modules.text === 'function', 'V34Destiny.sceneCount / peekCurrentScene 与 CYUX.guide.text 已加载', modules);

  const birth = await page.evaluate(() => {
    const guide = V5Guide.ensure(state);
    return {
      count: V34Destiny.sceneCount(state),
      firstChoice: V5Guide.stepDone(state, 'firstChoice'),
      steps: Object.keys(guide.steps || {}),
      book: (state.mingTu.book || []).slice(0, 3).map(row => ({ type: row.type, title: row.title })),
      guideText: CYUX.guide.text(state)
    };
  });
  details.birth = birth;
  assert(birth.count === 0, '出生时真实抉择计数为 0', birth.count);
  assert(birth.firstChoice === false && !birth.steps.includes('firstChoice'), '人生剧本 life 不把 firstChoice 误判为完成', birth);
  assert(birth.book.some(row => row.type === 'life') && !birth.book.some(row => row.type === 'scene'), '样本出生手札只有 life、没有 scene', birth.book);
  assert(birth.guideText === '先选一条路。每个选项都写着得失和耗时。', '未选择时提示只指向当前岔路', birth.guideText);
  await page.screenshot({ path: path.join(reportDir, '01-birth.png'), fullPage: true });

  console.log('\n[2] 首次结算、四季插入与继续到第二折');
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await sleep(300);
  const first = await page.evaluate(() => ({
    count: V34Destiny.sceneCount(state),
    firstChoice: V5Guide.stepDone(state, 'firstChoice'),
    result: !!state.mingTu.lastResult,
    guideText: CYUX.guide.text(state)
  }));
  details.firstChoice = first;
  assert(first.count === 1 && first.firstChoice === true && first.result, '第一次真实结算后计数与首选步骤均为 1', first);
  assert(first.guideText === '看完这次得失，点「继续这段人生」。', '结果页提示与真实继续按钮一致', first.guideText);

  const seasons = await page.evaluate(() => {
    for (let i = 0; i < 4; i++) {
      V34Destiny.pushBookEntry(state, {
        type: 'season',
        title: '四时 · 测试季 ' + (i + 1),
        choice: '观四时流转',
        text: '季节照常更替。',
        summary: '季节记录'
      });
    }
    V5Guide.tick(state);
    return {
      count: V34Destiny.sceneCount(state),
      firstChoice: V5Guide.stepDone(state, 'firstChoice'),
      bookLen: state.mingTu.book.length
    };
  });
  details.seasons = seasons;
  assert(seasons.count === 1 && seasons.firstChoice === true, '插入四条 season 后真实选择仍为 1', seasons);

  await page.click('[data-v4="continueLife"]');
  await sleep(350);
  const secondPending = await page.evaluate(() => ({
    count: V34Destiny.sceneCount(state),
    lastResult: !!state.mingTu.lastResult,
    active: state.mingTu.active || '',
    page: document.querySelector('[data-page]')?.dataset.page || '',
    buttons: document.querySelectorAll('[data-v4="chooseScene"]').length,
    guideText: CYUX.guide.text(state)
  }));
  details.secondPending = secondPending;
  assert(secondPending.count === 1 && !secondPending.lastResult && secondPending.page === 'mingtu' && secondPending.buttons > 0, '继续后进入待选的第二折且计数仍为 1', secondPending);
  assert(secondPending.guideText === '先选一条路。每个选项都写着得失和耗时。', '第二折待选时仍只提示当前一步', secondPending.guideText);
  await page.screenshot({ path: path.join(reportDir, '02-second-choice.png'), fullPage: true });

  console.log('\n[3] 三次抉择目标只结算一次');
  const beforeGoal = await page.evaluate(() => {
    const guide = V5Guide.ensure(state);
    if (!guide.goal || guide.goal.id !== 'g_book') {
      guide.goal = { id: 'g_book', at: state.worldMonths || 1 };
      guide.goalDone = false;
    }
    if (guide.doneGoals) delete guide.doneGoals.g_book;
    state.stones = 1000;
    state.karma = Object.assign({}, state.karma || {}, { insight: 0 });
    state.insight = 0;
    V34Destiny.SCENES.__ux03_two = {
      id: '__ux03_two', title: '第二折 · 独立验证', tag: '测试', text: '第二折正文。',
      choices: [{ label: '走第二条路', sub: '历时 0 月', months: 0, run() { return { text: '第二折落笔。', gains: [] }; }, next: null }]
    };
    V34Destiny.SCENES.__ux03_three = {
      id: '__ux03_three', title: '第三折 · 独立验证', tag: '测试', text: '第三折正文。',
      choices: [{ label: '走第三条路', sub: '历时 0 月', months: 0, run() { return { text: '第三折落笔。', gains: [] }; }, next: null }]
    };
    state.mingTu.active = '__ux03_two';
    state.mingTu.lastResult = null;
    state.mingTu.queue = [];
    return { goal: guide.goal.id, done: guide.goalDone, stones: state.stones, insight: state.insight };
  });
  const secondResult = await page.evaluate(() => {
    const result = V34Destiny.chooseCurrentBranch(0);
    const guide = V5Guide.ensure(state);
    return {
      ok: !!result.ok,
      count: V34Destiny.sceneCount(state),
      goalDone: !!guide.goalDone,
      stones: state.stones,
      insight: state.insight
    };
  });
  assert(beforeGoal.goal === 'g_book' && secondResult.ok && secondResult.count === 2 && !secondResult.goalDone, '第二次结算后计数为 2，三次目标尚未触发', secondResult);
  assert(secondResult.stones === 1000 && secondResult.insight === 0, '第二次结算没有提前发三次目标奖励', secondResult);

  const thirdResult = await page.evaluate(() => {
    state.mingTu.active = '__ux03_three';
    state.mingTu.lastResult = null;
    const result = V34Destiny.chooseCurrentBranch(0);
    const guide = V5Guide.ensure(state);
    const once = { stones: state.stones, insight: state.insight, goalDone: !!guide.goalDone, done: !!(guide.doneGoals && guide.doneGoals.g_book) };
    V5Guide.tick(state);
    V5Guide.tick(state);
    V5Guide.tick(state);
    return {
      ok: !!result.ok,
      count: V34Destiny.sceneCount(state),
      once,
      afterTicks: { stones: state.stones, insight: state.insight, goalDone: !!guide.goalDone }
    };
  });
  details.goal = { beforeGoal, secondResult, thirdResult };
  assert(thirdResult.ok && thirdResult.count === 3 && thirdResult.once.goalDone && thirdResult.once.done, '第三次结算后三次目标完成并登记 doneGoals', thirdResult);
  assert(thirdResult.once.stones === 1080 && thirdResult.afterTicks.stones === 1080, '三次目标奖励只结算一次（灵石 +80，后续 tick 不重发）', thirdResult);

  console.log('\n[4] 手札 200 条截断、重复事件、条件不足与回合重入');
  const truncated = await page.evaluate(() => {
    for (let i = 0; i < 205; i++) {
      V34Destiny.pushBookEntry(state, {
        type: i % 2 ? 'guide' : 'season',
        title: '非抉择记录 ' + i,
        choice: '不应当计数',
        text: '这是剧本、季节或指引记录。',
        summary: '非选择'
      });
    }
    const count = V34Destiny.sceneCount(state);
    V34Destiny.SCENES.__ux03_repeat = {
      id: '__ux03_repeat', title: '可重复事件', tag: '测试', text: '同一事件可以再次发生。', repeatable: true,
      choices: [{ label: '再次选择', sub: '历时 0 月', months: 0, run() { return { text: '再次落笔。', gains: [] }; }, next: null }]
    };
    state.mingTu.active = '__ux03_repeat';
    state.mingTu.lastResult = null;
    const first = V34Destiny.chooseCurrentBranch(0);
    const afterFirst = V34Destiny.sceneCount(state);
    state.mingTu.active = '__ux03_repeat';
    state.mingTu.lastResult = null;
    const second = V34Destiny.chooseCurrentBranch(0);
    return {
      bookLen: state.mingTu.book.length,
      countBefore: count,
      firstOk: !!first.ok,
      afterFirst,
      secondOk: !!second.ok,
      afterSecond: V34Destiny.sceneCount(state)
    };
  });
  details.truncated = truncated;
  assert(truncated.bookLen === 200 && truncated.countBefore === 3, '手札已截断到 200 条时独立计数仍为 3', truncated);
  assert(truncated.firstOk && truncated.afterFirst === 4 && truncated.secondOk && truncated.afterSecond === 5, '同一重复事件每次成功结算各计 1 次', truncated);

  const rejected = await page.evaluate(() => {
    V34Destiny.SCENES.__ux03_blocked = {
      id: '__ux03_blocked', title: '条件不足', tag: '测试', text: '眼前需要条件。',
      choices: [{ label: '暂不可选', sub: '条件不足', months: 0, canRun() { return false; }, run() { return { text: '不应执行', gains: [] }; }, next: null }]
    };
    state.mingTu.active = '__ux03_blocked';
    state.mingTu.lastResult = null;
    const before = V34Destiny.sceneCount(state);
    const result = V34Destiny.chooseCurrentBranch(0);
    return { before, after: V34Destiny.sceneCount(state), ok: !!result.ok };
  });
  assert(!rejected.ok && rejected.before === 5 && rejected.after === 5, 'canRun 条件不足时不计真实抉择', rejected);

  const reentry = await page.evaluate(() => {
    state.__ux03Nested = null;
    V34Destiny.SCENES.__ux03_reentry = {
      id: '__ux03_reentry', title: '回合重入', tag: '测试', text: '选择过程中再次请求结算。',
      choices: [{
        label: '只结算一次', sub: '历时 0 月', months: 0,
        run() {
          state.__ux03Nested = V34Destiny.chooseCurrentBranch(0);
          return { text: '外层成功。', gains: [] };
        },
        next: null
      }]
    };
    state.mingTu.active = '__ux03_reentry';
    state.mingTu.lastResult = null;
    const before = V34Destiny.sceneCount(state);
    const outer = V34Destiny.chooseCurrentBranch(0);
    return {
      before,
      after: V34Destiny.sceneCount(state),
      outerOk: !!outer.ok,
      nestedOk: !!(state.__ux03Nested && state.__ux03Nested.ok)
    };
  });
  assert(reentry.outerOk && !reentry.nestedOk && reentry.before === 5 && reentry.after === 6, '选择回合重入被拒绝，只给外层成功路径计 1 次', reentry);

  const special = await page.evaluate(() => {
    V34Destiny.SCENES.__ux03_pass = {
      id: '__ux03_pass', title: '特殊落幕', tag: '测试', text: '选择后此生落幕。',
      choices: [{ label: '落幕', sub: '特殊结局', months: 0, run() { return { text: '此生落幕。', gains: [], passAway: true }; }, next: null }]
    };
    state.mingTu.active = '__ux03_pass';
    state.mingTu.lastResult = null;
    const oldImmortal = !!state.immortalLife;
    state.immortalLife = true;
    const before = V34Destiny.sceneCount(state);
    const result = V34Destiny.chooseCurrentBranch(0);
    state.immortalLife = oldImmortal;
    return { before, after: V34Destiny.sceneCount(state), ok: !!result.ok, passAway: !!result.passAway };
  });
  assert(special.ok && special.passAway && special.before === 6 && special.after === 7, 'passAway 特殊结局成功路径只计 1 次', special);

  const redraw = await page.evaluate(() => {
    const before = V34Destiny.sceneCount(state);
    CYUX.guide.text(state);
    V5Guide.tick(state);
    V5Guide.stepDone(state, 'firstChoice');
    try { renderGame(); } catch (_) {}
    return { before, after: V34Destiny.sceneCount(state) };
  });
  assert(redraw.before === 7 && redraw.after === 7, '提示、tick、重绘与读取不会增加计数', redraw);

  console.log('\n[5] 重载、转世与旧档保守恢复');
  await page.evaluate(() => {
    state.mingTu.active = null;
    state.mingTu.lastResult = null;
    saveState();
  });
  await page.reload({ waitUntil: 'load' });
  await sleep(700);
  const reloaded = await page.evaluate(() => ({
    count: V34Destiny.sceneCount(state),
    saved: !!(state.mingTu.sceneChoice && state.mingTu.sceneChoice.version === 1)
  }));
  assert(reloaded.count === 7 && reloaded.saved, '读档后本世独立计数仍为 7', reloaded);

  const reincarnated = await page.evaluate(() => {
    V34Systems.reincarnateV4({ name: 'UX03二世', startAge: 16 });
    const count = V34Destiny.sceneCount(state);
    const meta = state.mingTu.sceneChoice || null;
    delete state.mingTu.sceneChoice;
    const recovered = V34Destiny.sceneCount(state);
    const recoveredMeta = state.mingTu.sceneChoice || null;
    return { count, meta, recovered, recoveredMeta };
  });
  details.reincarnation = reincarnated;
  assert(reincarnated.count === 0 && reincarnated.meta && reincarnated.meta.count === 0, '转世重开后本世计数归零', reincarnated);
  assert(reincarnated.recovered === 0 && reincarnated.recoveredMeta && recoveredMetaSafe(reincarnated.recoveredMeta), '转世后的旧档无计数时从 rebirth 边界恢复为 0 并记录限制', reincarnated);

  console.log('\n[6] 旧误标、跳过状态、手札与旧奖励保护');
  const oldFixture = await page.evaluate(() => {
    const s = {
      created: true, mortalV4: true, worldMonths: 8, ageMonths: 96, realm: 0, layer: 1,
      stones: 777, qi: 0, unlock40: {}, flags: {}, stats: {},
      v55Story: { startedAt: 1, pending: [], scheduled: [], seen: {}, fired: {}, echoes: [], causal: {} },
      v55Tabs: { mingtu: { at: 1 } },
      v10Core: { settings: { onboarding: true } },
      v10Story: { startedAt: 1, stats: { choices: 0 } },
      mingTu: {
        queue: [], active: null, seen: {}, lastResult: null,
        book: [
          { type: 'season', title: '四时 · 旧档', choice: '观季', month: 8 },
          { type: 'life', title: '人生剧本 · 旧档', choice: '剧本', month: 1 }
        ]
      },
      v5plus: {
        echoes: [{ id: 'old_echo', status: 'pending' }],
        guide: {
          skipped: true,
          legacy: false,
          dismissed: false,
          steps: { firstChoice: { at: 1 }, firstEcho: { at: 2 }, firstAwaken: { at: 3 } },
          goal: { id: 'g_book', at: 1 },
          goalDone: true,
          doneGoals: { g_book: true },
          cards: {}
        }
      }
    };
    const beforeBook = JSON.stringify(s.mingTu.book);
    const beforeEchoes = JSON.stringify(s.v5plus.echoes);
    const globalStones = state.stones;
    const count = V34Destiny.sceneCount(s);
    const firstChoice = V5Guide.stepDone(s, 'firstChoice');
    const guide = V5Guide.ensure(s);
    V5Guide.tick(s);
    return {
      count,
      firstChoice,
      steps: Object.keys(guide.steps || {}),
      skipped: !!guide.skipped,
      goalDone: !!guide.goalDone,
      doneGoal: !!(guide.doneGoals && guide.doneGoals.g_book),
      bookKept: JSON.stringify(s.mingTu.book) === beforeBook,
      echoesKept: JSON.stringify(s.v5plus.echoes) === beforeEchoes,
      stonesKept: state.stones === globalStones && s.stones === 777
    };
  });
  details.oldFixture = oldFixture;
  assert(oldFixture.count === 0 && oldFixture.firstChoice === false, '旧档仅有 life/season 时保守恢复为 0，并清掉误设 firstChoice', oldFixture);
  assert(oldFixture.steps.includes('firstEcho') && oldFixture.steps.includes('firstAwaken') && oldFixture.skipped, '修复误标时不重置其他步骤，并保留旧引导跳过状态', oldFixture.steps);
  assert(oldFixture.goalDone && oldFixture.doneGoal && oldFixture.stonesKept, '已完成旧目标不扣奖励、不重复发放', oldFixture);
  assert(oldFixture.bookKept && oldFixture.echoesKept, '修复过程不改写旧手札、季节与因果内容', oldFixture);

  console.log('\n[7] 引导文本状态、关闭教学与无修行页保护');
  const guideStates = await page.evaluate(() => {
    const base = () => ({
      created: true, mortalV4: true, mortalDead: false, worldMonths: 20, ageMonths: 240,
      realm: 0, layer: 1, qi: 0, stones: 0, unlock40: {}, flags: {}, stats: {},
      v55Story: { startedAt: 1, pending: [], scheduled: [], seen: {}, fired: {}, echoes: [], causal: {} },
      v55Tabs: { mingtu: { at: 1 } },
      v10Core: { settings: { onboarding: true } },
      mingTu: { active: null, lastResult: null, book: [], queue: [], seen: {} },
      v5plus: { guide: { skipped: false, legacy: false, steps: {}, cards: {} } }
    });
    V34Destiny.SCENES.__ux_guide_enabled = {
      id: '__ux_guide_enabled', title: '可选项', tag: '测试', text: '正文',
      choices: [{ label: '可走', months: 0, canRun() { return true; }, run() { return { text: '', gains: [] }; }, next: null }]
    };
    V34Destiny.SCENES.__ux_guide_disabled = {
      id: '__ux_guide_disabled', title: '条件不足', tag: '测试', text: '正文',
      choices: [{ label: '不可走', months: 0, canRun() { return false; }, run() { return { text: '', gains: [] }; }, next: null }]
    };

    const choices = base();
    choices.mingTu.active = '__ux_guide_enabled';
    const disabled = base();
    disabled.mingTu.active = '__ux_guide_disabled';
    const queued = base();
    queued.v55Story.pending = ['scheduled_story'];
    const result = base();
    result.mingTu.lastResult = { title: '结果', text: '得失' };

    const noCult = base();
    noCult.qi = qiMax(noCult);
    const withCult = base();
    withCult.v55Tabs.cult = { at: 1 };
    withCult.qi = qiMax(withCult);

    const teachingOff = base();
    teachingOff.v10Core.settings.onboarding = false;
    teachingOff.mingTu.active = '__ux_guide_enabled';
    const skipped = base();
    skipped.v5plus.guide.skipped = true;
    skipped.mingTu.active = '__ux_guide_enabled';
    const legacy = base();
    legacy.v5plus.guide.legacy = true;
    legacy.mingTu.active = '__ux_guide_enabled';
    const deathOff = base();
    deathOff.v10Core.settings.onboarding = false;
    deathOff.mortalDead = true;
    const urgentNoCult = base();
    urgentNoCult.v10Core.settings.onboarding = false;
    urgentNoCult.ageMonths = (124 - 2) * 12;
    const urgentCult = base();
    urgentCult.v10Core.settings.onboarding = false;
    urgentCult.v55Tabs.cult = { at: 1 };
    urgentCult.ageMonths = (124 - 2) * 12;

    const previousScene = V34Destiny.currentScene;
    let poisonError = '';
    let poisonText = '';
    try {
      V34Destiny.currentScene = function () { throw new Error('guide called currentScene'); };
      poisonText = CYUX.guide.text(choices);
    } catch (error) {
      poisonError = error.message;
    } finally {
      V34Destiny.currentScene = previousScene;
    }

    return {
      choices: CYUX.guide.text(choices),
      disabled: CYUX.guide.text(disabled),
      queued: CYUX.guide.text(queued),
      result: CYUX.guide.text(result),
      noCult: CYUX.guide.text(noCult),
      withCult: CYUX.guide.text(withCult),
      teachingOff: CYUX.guide.text(teachingOff),
      skipped: CYUX.guide.text(skipped),
      legacy: CYUX.guide.text(legacy),
      deathOff: CYUX.guide.text(deathOff),
      urgentNoCult: CYUX.guide.text(urgentNoCult),
      urgentCult: CYUX.guide.text(urgentCult),
      poisonError,
      poisonText
    };
  });
  details.guideStates = guideStates;
  assert(guideStates.choices === '先选一条路。每个选项都写着得失和耗时。', '可选项存在时只提示选择一步', guideStates.choices);
  assert(guideStates.disabled === '眼前这些路暂时都走不通，先补足条件再回来。', '全部选项条件不足时提示先补条件', guideStates.disabled);
  assert(guideStates.queued === '先去「命途」展开排到的剧情，再按选项里的得失作决定。', '待展开排期剧情时提示去命途', guideStates.queued);
  assert(guideStates.result === '看完这次得失，点「继续这段人生」。', 'lastResult 结果页提示继续按钮', guideStates.result);
  assert(!guideStates.noCult.includes('修行') && guideStates.withCult.includes('修行'), '没有修行页时不叫人点修行，有修行页且灵气满时才提示破境', guideStates);
  assert(guideStates.teachingOff === '' && guideStates.skipped === '' && guideStates.legacy === '', '关闭教学或沿用旧跳过/旧档状态时静默普通引导', guideStates);
  assert(guideStates.deathOff.includes('此生已落幕'), '关闭教学仍保留死亡必要风险提示', guideStates.deathOff);
  assert(guideStates.urgentNoCult.includes('余寿告急') && !guideStates.urgentNoCult.includes('修行'), '无修行页时紧急风险提示不引用不存在的入口', guideStates.urgentNoCult);
  assert(guideStates.urgentCult.includes('余寿告急') && guideStates.urgentCult.includes('修行'), '有修行页时紧急风险可提示实际破境入口', guideStates.urgentCult);
  assert(!guideStates.poisonError && guideStates.poisonText === '先选一条路。每个选项都写着得失和耗时。', 'guide.text 不调用会生成新场景的 currentScene', guideStates.poisonError || guideStates.poisonText);

  const oneSentence = Object.values(details.guideStates).filter(value => typeof value === 'string' && value);
  assert(oneSentence.every(value => !/[\r\n]/.test(value) && !/[<>]/.test(value) && value.endsWith('。')), '所有非空提示均为单段纯文本且不夹带 HTML', oneSentence);

  assert(pageErrors.length === 0, '真实页面独立回归全程 0 个 pageerror', pageErrors);
  details.pageErrors = pageErrors.slice();
} finally {
  console.log('  CLEANUP context');
  await context.close();
  console.log('  CLEANUP browser');
  await Promise.race([
    browser.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2000))
  ]);
  console.log('  CLEANUP server');
  if (typeof srv.server.closeAllConnections === 'function') srv.server.closeAllConnections();
  srv.server.close();
  console.log('  CLEANUP temp');
  const resolvedTemp = path.resolve(tempRoot);
  const resolvedOs = path.resolve(os.tmpdir());
  if (resolvedTemp.startsWith(resolvedOs + path.sep)) fs.rmSync(resolvedTemp, { recursive: true, force: true });
}

function recoveredMetaSafe(meta) {
  return !!(meta && meta.recovered === true && meta.recoveryLimit && meta.recoverySource);
}

const summary = { passed, failed, failures, details };
fs.writeFileSync(path.join(reportDir, 'result.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log('\nUX-03 guide summary:', JSON.stringify({ passed, failed }));
if (failed) {
  console.error('Failures:\n' + failures.join('\n'));
}
process.exit(failed ? 1 : 0);
