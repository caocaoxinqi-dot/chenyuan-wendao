// UX-04 剧情选择与结算反馈 · 整合验证（真实页面 + 真实模块 + 夹具场景）
// 说明：本测试通过 Playwright 打开真实构建产物，调用真实 V34Destiny / renderGame，
// 并用夹具场景驱动状态，验证 renderMingTuPage 的排版与结算契约。未接线的纯单元断言见 docs。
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
const REPORTS = path.join(root, 'reports', 'ux', '04-story');
fs.mkdirSync(REPORTS, { recursive: true });

let passed = 0, failed = 0;
function assert(cond, msg) {
  if (cond) { passed++; console.log('  PASS', msg); }
  else { failed++; console.error('  FAIL', msg); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await chromium.launch({ headless: true, executablePath: CHROME });

try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForSelector('#startGame', { timeout: 8000 });
  await page.click('#startGame');
  await sleep(450);
  await page.evaluate(() => {
    V34Destiny.FEATURE_DEFS.forEach(f => { state.unlock40[f.id] = { at: state.worldMonths, age: 16, via: '夹具' }; });
    ['cult','renjian','bag'].forEach(id => window.V55Story.unlockTab(state, id, '夹具'));
    renderGame();
  });
  await sleep(200);

  // 夹具：完整收益/代价/耗时 + 缺失字段 + 禁用项 + 长文本 + 新去处
  const LONG = '第一段很长的叙事。\n\n第二段继续铺陈，包含足够多的字数以验证长文本分段不会串行，也不会把选项挤到屏幕外。\n\n第三段收束，把当前事件讲清楚。';
  await page.evaluate((longText) => {
    const S = V34Destiny.SCENES;
    S['ux04_a'] = {
      id: 'ux04_a', title: '灯下旧事', tag: '灵兽 · 第一折', text: longText,
      changes: [{ label: '眼前', value: '灯铺机缘' }],
      choices: [
        { label: '抓住旧纱灯', sub: '得灯铺机缘 · 错过屋里急事 · 12 个月', months: 12,
          run: () => ({ text: '你一把攥住旧纱灯，灯火晃了晃，照出满屋旧事。', gains: ['灯铺机缘到手'], months: 12 }), next: 'ux04_b' },
        { label: '转身去照看屋里急事', months: 6,
          run: () => ({ text: '你放下灯，先去照看屋里的急事。', gains: [] }), next: null },
        { label: '先找旁人问清来历', sub: '需识得旧物来历', months: 3, canRun: s => s.stones >= 9999, canRunNote: '灵石不足，问不出来历',
          run: () => ({ text: '你想问清来历，却无人可问。', gains: [] }), next: null }
      ]
    };
    S['ux04_b'] = { id: 'ux04_b', title: '灯铺夜谈', tag: '灵兽 · 第二折', text: '灯铺里，有人正等着你。', choices: [ { label: '入座细谈', months: 1, run: () => ({ text: '你入座细谈。', gains: [] }) } ] };
    state.mingTu.seen = {};
    state.mingTu.book = [];
    state.mingTu.lastResult = null;
    state.mingTu.active = 'ux04_a';
    renderGame();
  }, LONG);
  await sleep(200);

  console.log('\n[A] 待选页：标题、岔路、选项行动优先与等权');
  let st = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    return {
      page: document.querySelector('[data-page]')?.dataset.page,
      hasBox: !!document.querySelector('#v4ChoiceBox'),
      jump: !!document.querySelector('#v4JumpChoices'),
      kicker: document.querySelector('.v4-scene-kicker')?.textContent || '',
      title: document.querySelector('.v4-scroll-title')?.textContent || '',
      head: document.querySelector('.v6-choice-head')?.textContent || '',
      n: btns.length,
      primary: btns.filter(b => b.classList.contains('primary-choice')).length,
      labels: btns.map(b => b.querySelector('.v4-choice-label')?.textContent || ''),
      chips0: [...document.querySelectorAll('[data-idx="0"] .v4-choice-chip')].map(x => x.className + ':' + x.textContent),
      subFull0: document.querySelector('[data-idx="0"] .v4-choice-sub-full')?.textContent || '',
      disabled2: document.querySelector('[data-idx="2"]')?.disabled,
      note2: document.querySelector('[data-idx="2"] .v4-choice-note')?.textContent || '',
      goal: document.querySelector('.v53-goal-bar')?.textContent || ''
    };
  });
  assert(st.page === 'mingtu' && st.hasBox && st.jump, '待选页保留 data-page=mingtu、#v4ChoiceBox 与跳转签');
  assert(st.title === '灯下旧事', `当前事件为大标题: ${st.title}`);
  assert(st.head.includes('你要怎么做？'), `岔路标题为「你要怎么做？」: ${st.head}`);
  assert(st.kicker.includes('第 1 折'), `待选页显示第 1 折: ${st.kicker}`);
  assert(st.n === 3, `三个选项均展示（筛选后 ${st.n}）`);
  assert(st.primary === 0, `取消第一项假推荐（无 primary-choice，等权）`);
  assert(st.labels[0] === '抓住旧纱灯', `选项先显示行动: ${st.labels[0]}`);
  assert(st.chips0.some(c => c.includes('gain') && c.includes('灯铺机缘')) && st.chips0.some(c => c.includes('cost') && c.includes('错过屋里急事')) && st.chips0.some(c => c.includes('time') && c.includes('12 个月')), `选项0 行动下显示得/失/耗时: ${JSON.stringify(st.chips0)}`);
  assert(!st.subFull0.includes('12 个月'), `耗时不重复出现在原文区: ${st.subFull0}`);
  assert(st.disabled2 === true, '禁用项 disabled');
  assert(st.note2.includes('灵石不足'), `禁用项有依据原因: ${st.note2}`);
  assert(st.goal.includes('四时 ·') && st.goal.includes('山河历览'), `保留四时与山河历览入口`);
  await page.screenshot({ path: path.join(REPORTS, 'ux-04-choice.png') });

  console.log('\n[B] 第 1 折选择 → 结算页：做了什么 / 历时 / 得失 / 新去处');
  const before = await page.evaluate(() => ({ book: state.mingTu.book.length, months: state.worldMonths, stones: state.stones }));
  await page.click('[data-v4="chooseScene"][data-idx="0"]');
  await sleep(300);
  st = await page.evaluate(() => {
    const sum = document.querySelector('.v4-result-summary');
    return {
      page: document.querySelector('[data-page]')?.dataset.page,
      kicker: document.querySelector('.v4-scene-kicker')?.textContent || '',
      title: document.querySelector('.v4-scroll-title')?.textContent || '',
      sum: sum ? sum.innerText : '',
      continueTxt: [...document.querySelectorAll('[data-v4="continueLife"]')].map(b => b.textContent).join(''),
      continueClass: document.querySelector('[data-v4="continueLife"]')?.className || '',
      bookTitle: document.querySelector('.v4-book-summary')?.textContent || '',
      lastResult: state.mingTu.lastResult ? { choice: state.mingTu.lastResult.choice, months: state.mingTu.lastResult.months, nextId: state.mingTu.lastResult.nextId } : null
    };
  });
  assert(st.page === 'mingtu-result', `选择后进入结算页: ${st.page}`);
  assert(st.kicker.includes('第 1 折') && st.kicker.includes('此折落幕'), `结算页显示刚完成的第 1 折: ${st.kicker}`);
  assert(st.title === '灯下旧事', `结算页标题为刚完成的事件: ${st.title}`);
  assert(st.sum.includes('所做') && st.sum.includes('抓住旧纱灯'), `结算给「做了什么」: ${st.sum}`);
  assert(st.sum.includes('历时') && st.sum.includes('12 个月'), `结算给「过了多久」: ${st.sum}`);
  assert(st.sum.includes('所得') && st.sum.includes('灯铺机缘到手'), `结算给「得失」: ${st.sum}`);
  assert(st.sum.includes('新去处') && st.sum.includes('灯铺夜谈'), `结算给「新去处」且取自真实 nextId: ${st.sum}`);
  assert(st.continueTxt.includes('继续这段人生') && st.continueClass.includes('continue'), `「继续这段人生」醒目易找`);
  assert(st.bookTitle.includes('命途手札') && st.bookTitle.includes('记录'), `手札标题为记录而非落笔次数: ${st.bookTitle}`);
  const after = await page.evaluate(() => ({ book: state.mingTu.book.length, months: state.worldMonths, stones: state.stones }));
  assert(after.months === before.months + 12, `同存档仅推进一次结算（时间只前进一次，${before.months}→${after.months}）`);
  await page.screenshot({ path: path.join(REPORTS, 'ux-04-result.png') });

  console.log('\n[C] 第 1 折结算 → 第 2 折待选');
  await page.click('[data-v4="continueLife"]');
  await sleep(300);
  st = await page.evaluate(() => ({
    page: document.querySelector('[data-page]')?.dataset.page,
    kicker: document.querySelector('.v4-scene-kicker')?.textContent || '',
    title: document.querySelector('.v4-scroll-title')?.textContent || '',
    sceneTitle: V34Destiny.currentScene()?.title
  }));
  assert(st.page === 'mingtu' && st.title === '灯铺夜谈' && st.sceneTitle === '灯铺夜谈', `继续后进入第 2 折待选: ${st.title}`);
  assert(st.kicker.includes('第 2 折'), `第 2 折序号正确: ${st.kicker}`);
  await page.screenshot({ path: path.join(REPORTS, 'ux-04-second-choice.png') });

  console.log('\n[D] 三条出生路线首折均可渲染');
  for (const [id, expectTitle] of [['fox_debt_1','青溪狐债'], ['sect_gate_1','山门雪试'], ['old_house_1','溪畔荒宅：三棵桃树的约定']]) {
    st = await page.evaluate((sid) => {
      state.mingTu.seen = {};
      state.mingTu.book = [];
      state.mingTu.lastResult = null;
      state.mingTu.active = sid;
      renderGame();
      return {
        title: document.querySelector('.v4-scroll-title')?.textContent || '',
        head: document.querySelector('.v6-choice-head b')?.textContent || '',
        n: document.querySelectorAll('[data-v4="chooseScene"]').length,
        chips: [...document.querySelectorAll('[data-v4="chooseScene"] .v4-choice-chip.time')].map(x => x.textContent)
      };
    }, id);
    assert(st.title === expectTitle, `出生路线 ${id} 渲染为当前事件大标题: ${st.title}`);
    assert(st.head.includes('你要怎么做？') && st.n >= 3, `出生路线 ${id} 岔路与选项完整（${st.n} 项）`);
    assert(!st.chips.some(c => /0 个月|undefined|NaN/.test(c)), `出生路线 ${id} 耗时无重复/无凭空数字: ${JSON.stringify(st.chips)}`);
  }

  console.log('\n[E] 缺失字段 / 0 个月 / 长文本不崩且不串行');
  await page.evaluate((longText) => {
    const S = V34Destiny.SCENES;
    S['ux04_sparse'] = {
      id: 'ux04_sparse', title: '荒村夜路', tag: '闲居 · 第一折', text: longText,
      choices: [
        { label: '独自穿过荒村', months: 0, run: () => ({ text: '你独自穿过荒村。', gains: [] }) },
        { label: '等天亮再走', run: () => ({ text: '你在村口等到天亮。' }) }
      ]
    };
    state.mingTu.seen = {}; state.mingTu.book = []; state.mingTu.lastResult = null;
    state.mingTu.active = 'ux04_sparse';
    renderGame();
  }, LONG);
  await sleep(200);
  st = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    return {
      n: btns.length,
      timeChips: btns.map(b => b.querySelector('.v4-choice-chip.time')?.textContent || ''),
      prose: document.querySelectorAll('.v4-prose p').length,
      choiceHtml: document.querySelector('#v4ChoiceBox')?.innerHTML || '',
      noNaN: !(document.querySelector('#v4ChoiceBox')?.innerHTML.includes('NaN 个月') || document.querySelector('#v4ChoiceBox')?.innerHTML.includes('undefined'))
    };
  });
  assert(st.n === 2, `缺失字段场景选项完整（${st.n}）`);
  assert(st.timeChips.filter(Boolean).length === 0, `缺失 months 时不凭空补耗时: ${JSON.stringify(st.timeChips)}`);
  assert(st.prose >= 3, `长文本自然分段（${st.prose} 段）`);
  assert(st.noNaN, `无 NaN/undefined 残留`);

  console.log('\n[F] 结算：0 个月 / 解锁卡 / 破境 / 死亡分支保留');
  st = await page.evaluate(() => {
    state.mingTu.lastResult = {
      title: '荒村夜路', choice: '独自穿过荒村', text: '你独自穿过荒村，夜色退去。', gains: ['获得荒村线索'], months: 0,
      unlockedNow: [{ id: 'pet', name: '灵宠', via: '荒村夜路' }], nextId: null, toBreakBtn: true
    };
    renderGame();
    return {
      dur: document.querySelector('.v4-result-summary .v4-result-line:nth-of-type(2) .v')?.textContent || '',
      unlock: document.querySelector('.v4-unlock-card')?.textContent || '',
      breakBtn: [...document.querySelectorAll('[data-v4="goBreakNow"]')].map(b => b.textContent).join(''),
      continue: [...document.querySelectorAll('[data-v4="continueLife"]')].map(b => b.textContent).join('')
    };
  });
  assert(st.dur.includes('事发即落'), `0 个月时历时显示「事发即落」: ${st.dur}`);
  assert(st.unlock.includes('灵宠') && st.unlock.includes('荒村夜路'), `解锁卡保留并显示真实缘起: ${st.unlock}`);
  assert(st.breakBtn.includes('前往修行冲击瓶颈'), `破境入口（goBreakNow）保留`);
  assert(st.continue.includes('继续这段人生'), `继续人生入口保留`);

  st = await page.evaluate(() => {
    state.mingTu.lastResult = { title: '大限落幕', choice: '此生尽', text: '此生落幕。', gains: [], months: 0, passAway: true, nextId: null };
    renderGame();
    return { cont: [...document.querySelectorAll('[data-v4="continueLife"]')].map(b => b.textContent).join('') };
  });
  assert(st.cont.includes('此生落幕') && st.cont.includes('薪火相续'), `死亡分支（passAway）文案保留: ${st.cont}`);

  console.log('\n[G] 连点不重复结算');
  await page.evaluate(() => {
    state.mingTu.seen = {}; state.mingTu.book = []; state.mingTu.lastResult = null;
    state.mingTu.active = 'ux04_a';
    renderGame();
  });
  await sleep(150);
  const b0 = await page.evaluate(() => state.worldMonths);
  await page.evaluate(() => {
    const b = document.querySelector('[data-v4="chooseScene"][data-idx="0"]');
    b.click(); b.click(); b.click();
  });
  await sleep(350);
  const b1 = await page.evaluate(() => ({ months: state.worldMonths, result: state.mingTu.lastResult ? 1 : 0 }));
  assert(b1.months === b0 + 12, `连点三次仅结算一次（时间只前进一次，${b0}→${b1.months}）`);

  assert(errors.length === 0, `页面无 JS 运行错误（${errors.length}）${errors[0] ? ': ' + errors[0] : ''}`);
  await page.screenshot({ path: path.join(REPORTS, 'ux-04-final.png') });
} catch (e) {
  failed++;
  console.error('  FAIL 测试异常:', e && e.message);
} finally {
  try { server.closeAllConnections?.(); } catch(_) {}
  try { server.close(); } catch(_) {}
  try { await Promise.race([browser.close(), new Promise(r => setTimeout(r, 5000))]); } catch(_) {}
}

console.log(`\n== UX-04 测试结果: ${passed} 通过 / ${failed} 失败 ==`);
fs.writeFileSync(path.join(REPORTS, 'ux-04-story.log'), `passed=${passed} failed=${failed}\n`, 'utf8');
process.exit(failed ? 1 : 0);
