import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60UI');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function overflowX() {
  return Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth;
}

const mobile = await openGame({ viewport: { width: 390, height: 844 } });

try {
  const { page, errors } = mobile;

  console.log('\n[1] 390×844 创角页与首世首屏');
  {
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
        overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth
      };
    });
    assert(onboarding.controls === 0 && !onboarding.hasBirthCopy, '创角页不出现出生地、随机出生或年龄选择');
    assert(onboarding.hasRoot && onboarding.hasTalent && onboarding.scrollable, '创角页保留灵根与先天命格，并可内部滚动');
    assert(!onboarding.overflow, '创角页 390×844 无横向溢出');

    const scrollCheck = await page.evaluate(async () => {
      const wait = () => new Promise(resolve => setTimeout(resolve, 35));
      const body = () => document.querySelector('#modalRoot .modal-body');
      const root = document.querySelector('[data-v5="pickRoot"]');
      body().scrollTop = Math.max(80, (root?.offsetTop || 500) - 130);
      const beforeRoot = body().scrollTop;
      root.click();
      await wait();
      const afterRoot = body().scrollTop;
      const talent = document.querySelectorAll('[data-v5="pickTalent"]')[1] || document.querySelector('[data-v5="pickTalent"]');
      body().scrollTop = Math.max(80, (talent?.offsetTop || 700) - 130);
      const beforeTalent = body().scrollTop;
      talent.click();
      await wait();
      const afterTalent = body().scrollTop;
      return { beforeRoot, afterRoot, beforeTalent, afterTalent };
    });
    assert(Math.abs(scrollCheck.beforeRoot - scrollCheck.afterRoot) <= 2 && Math.abs(scrollCheck.beforeTalent - scrollCheck.afterTalent) <= 2, '重选灵根与命格后创角页滚动位置保持');
  }

  await startFresh(page);
  {
    const first = await page.evaluate(() => {
      const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      const prose = document.querySelector('.v6-scene-card .v4-prose');
      const style = prose ? getComputedStyle(prose) : null;
      const font = style ? parseFloat(style.fontSize) : 0;
      const line = style ? parseFloat(style.lineHeight) : 0;
      return {
        ageMonths: state.ageMonths,
        navs: [...document.querySelectorAll('#bottomNav [data-nav]')].map(el => el.dataset.nav),
        choiceCount: choices.length,
        lastChoiceTop: choices.length ? Math.round(Math.max(...choices.map(el => el.getBoundingClientRect().top))) : -1,
        overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
        font,
        lineRatio: font ? line / font : 0
      };
    });
    assert(first.ageMonths === 0 && first.navs.join(',') === 'mingtu', '第一世从 0 岁开始，初始只开放命途页签');
    assert(first.choiceCount >= 2 && first.lastChoiceTop >= 0 && first.lastChoiceTop < 844, `390×844 首屏主要选择可见：${first.lastChoiceTop}px`);
    assert(!first.overflow, '第一世首屏无横向溢出');
    assert(first.font >= 16 && first.font <= 17 && first.lineRatio >= 1.65 && first.lineRatio <= 1.85, `剧情正文 16—17px、行高约 1.75：${first.font}px / ${first.lineRatio.toFixed(2)}`);
  }

  console.log('\n[2] v5.8 系统发现前后 DOM 与页面滚动保持');
  {
    const discovery = await page.evaluate(async () => {
      const wait = () => new Promise(resolve => setTimeout(resolve, 70));
      const original = state;
      const base = JSON.parse(JSON.stringify(original));
      const labels = { worlds:V6Discovery.LABELS.worlds, rivals:V6Discovery.LABELS.rivals, aspect:V6Discovery.LABELS.aspect };
      const prepare = () => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.ageMonths = 240; s.worldMonths = 220;
        s.unlock40 = Object.assign({}, s.unlock40 || {}, {
          explore:{ at:1, via:'UI 测试' }, travel:{ at:1, via:'UI 测试' }, market:{ at:1, via:'UI 测试' },
          people:{ at:1, via:'UI 测试' }, sect:{ at:1, via:'UI 测试' }, ming:{ at:1, via:'UI 测试' }
        });
        V55Story.unlockTab(s, 'renjian', 'UI 测试');
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.seq = 0;
        s.v55Story.sagaLog = { acts:[{ id:'ui-discovery-act', act:0, at:200 }], endings:[] };
        s.v6Discovery = { found:{}, introduced:{} };
        delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
        delete s.v6Dungeon; delete s.v6Sect; delete s.v6Dynasty; delete s.v6Auction; delete s.v6Debate;
        if(s.mingTu){ s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
        s.v10Story = Object.assign({}, s.v10Story || {}, { mode:'legacy', bound:true });
        return s;
      };
      state = prepare();
      currentTab = 'renjian';
      if(typeof closeModal === 'function') closeModal();
      renderGame();
      await wait();
      V6UI.injectPageExtras();
      const before = {
        buttons:[...document.querySelectorAll('[data-v6open]')].map(el => el.dataset.v6open),
        text:document.getElementById('appMain')?.innerText || ''
      };
      const rows = [];
      for(const key of ['worlds', 'rivals', 'aspect']){
        const s = prepare();
        state = s;
        const storyId = V6Narrative.trigger(state, key);
        const scene = V34Destiny.currentScene();
        const runText = scene && scene.choices[0] ? scene.choices[0].run()?.text : '';
        if(state.mingTu) state.mingTu.active = null;
        state.v55Story.pending = [];
        renderGame();
        await wait();
        V6UI.injectPageExtras();
        const text = document.getElementById('appMain')?.innerText || '';
        rows.push({
          key, storyId, runText,
          own: text.includes(labels[key]),
          others: Object.keys(labels).filter(k => k !== key && text.includes(labels[k])),
          buttons:[...document.querySelectorAll('[data-v6open]')].map(el => el.dataset.v6open)
        });
      }
      state = original;
      currentTab = 'renjian';
      renderGame();
      await wait();
      V6UI.injectPageExtras();
      return { before, rows, labels };
    });
    assert(discovery.before.buttons.length === 0 && !Object.values(discovery.labels).some(label => discovery.before.text.includes(label)), '未发现时人间页不出现诸天界门、万族天骄谱或神话法相');
    assert(discovery.rows.every(row => row.storyId && row.runText && row.own && row.others.length === 0 && row.buttons.length === 1 && row.buttons[0] === row.key), '三个 v5.8 系统分别由剧情触发，只出现对应入口');

    const pageScroll = await page.evaluate(async () => {
      const wait = () => new Promise(resolve => setTimeout(resolve, 35));
      const main = document.getElementById('appMain');
      main.scrollTop = 180;
      const beforeInject = main.scrollTop;
      V6UI.injectPageExtras();
      await wait();
      const afterInject = main.scrollTop;
      main.scrollTop = 180;
      renderGame();
      await wait();
      const afterRender = main.scrollTop;
      return { beforeInject, afterInject, afterRender };
    });
    assert(Math.abs(pageScroll.beforeInject - pageScroll.afterInject) <= 2 && Math.abs(pageScroll.beforeInject - pageScroll.afterRender) <= 2, '人间页注入与重绘后滚动位置保持');
  }

  console.log('\n[3] 五项系统经真实 DOM 打开并完成最小流程');
  {
    await page.evaluate(() => {
      state.stones = 5000;
      state.ageMonths = 240;
      state.worldMonths = 301;
      state.heartDemon = 10;
      state.unlock40 = Object.assign({}, state.unlock40 || {}, {
        explore:{ at:1, via:'UI 测试' }, travel:{ at:1, via:'UI 测试' }, market:{ at:1, via:'UI 测试' },
        people:{ at:1, via:'UI 测试' }, sect:{ at:1, via:'UI 测试' }, ming:{ at:1, via:'UI 测试' }
      });
      V55Story.unlockTab(state, 'renjian', 'UI 测试');
      ['dungeon', 'sect', 'dynasty', 'auction', 'debate'].forEach(key => V6Discovery.discover(state, key, 'UI 测试'));
      V6Auction.invite(state);
      currentTab = 'renjian';
      if(typeof closeModal === 'function') closeModal();
      renderGame();
      V6UI.injectPageExtras();
    });
    await sleep(80);
    const openSystem = async key => {
      await page.evaluate(k => {
        if(typeof closeModal === 'function') closeModal();
        V6UI.injectPageExtras();
        const button = document.querySelector('[data-v6open="' + k + '"]');
        if(button) button.click();
      }, key);
      await page.waitForSelector('#modalRoot .modal-sheet', { timeout: 5000 });
      await sleep(60);
    };

    await openSystem('dungeon');
    const dungeon = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const before = state.v6Dungeon.history.length;
      document.querySelector('[data-v6d="start"]').click();
      await wait(50);
      const body = document.querySelector('#modalRoot .modal-body');
      body.scrollTop = 120;
      const scrollBefore = body.scrollTop;
      document.querySelector('[data-v6d="go"]').click();
      await wait(45);
      const scrollAfter = document.querySelector('#modalRoot .modal-body').scrollTop;
      for(let i = 0; i < 12; i++){
        const next = document.querySelector('[data-v6d="go"]');
        if(!next) break;
        next.click();
        await wait(40);
      }
      return {
        before, after:state.v6Dungeon.history.length,
        active:!!state.v6Dungeon.activeRun,
        scrollBefore, scrollAfter,
        panel:!!document.querySelector('#v6DungeonPanel'),
        text:document.getElementById('modalRoot')?.innerText || ''
      };
    });
    assert(dungeon.panel && !dungeon.active && dungeon.after === dungeon.before + 1 && dungeon.text.includes('地宫认知'), '万象秘境从 DOM 进入并走完 6—8 节点，落下一场地宫记录');
    assert(Math.abs(dungeon.scrollBefore - dungeon.scrollAfter) <= 2, '秘境节点重绘后模态框滚动位置保持');

    await openSystem('sect');
    const sect = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const beforeMonth = state.worldMonths;
      const beforeHistory = state.v6Sect.history.length;
      const body = document.querySelector('#modalRoot .modal-body');
      body.scrollTop = 200;
      const scrollBefore = body.scrollTop;
      document.querySelector('[data-v6sect="plan"][data-action="train"]').click();
      await wait(45);
      const scrollAfter = document.querySelector('#modalRoot .modal-body').scrollTop;
      const planned = state.v6Sect.monthlyPlan.actions.length;
      document.querySelector('[data-v6sect="runMonth"]').click();
      await wait(70);
      return {
        scrollBefore, scrollAfter, planned,
        monthDelta:state.worldMonths - beforeMonth,
        historyDelta:state.v6Sect.history.length - beforeHistory,
        panel:!!document.querySelector('#v6SectPanel'),
        text:document.getElementById('modalRoot')?.innerText || ''
      };
    });
    assert(sect.panel && sect.planned === 1 && sect.monthDelta >= 1 && sect.historyDelta >= 1 && sect.text.includes('宗门霸业'), '宗门霸业从 DOM 安排事务并推行一个月', sect);
    assert(Math.abs(sect.scrollBefore - sect.scrollAfter) <= 2, '宗门安排重绘后模态框滚动位置保持');

    await openSystem('dynasty');
    const dynasty = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      state.stones = 500;
      const beforeMonth = state.worldMonths;
      const body = document.querySelector('#modalRoot .modal-body');
      body.scrollTop = 180;
      const scrollBefore = body.scrollTop;
      document.querySelector('[data-v6dyn="rite"]').click();
      await wait(70);
      return {
        scrollBefore,
        scrollAfter:document.querySelector('#modalRoot .modal-body').scrollTop,
        monthDelta:state.worldMonths - beforeMonth,
        kind:state.v6Dynasty.history[0] && state.v6Dynasty.history[0].kind,
        panel:!!document.querySelector('#v6DynastyPanel'),
        text:document.getElementById('modalRoot')?.innerText || ''
      };
    });
    assert(dynasty.panel && dynasty.monthDelta >= 1 && dynasty.kind === 'rite' && dynasty.text.includes('家谱长卷'), '血脉世家从 DOM 完成祭祖修谱');
    assert(Math.abs(dynasty.scrollBefore - dynasty.scrollAfter) <= 2, '祭祖修谱重绘后模态框滚动位置保持');

    await page.evaluate(() => {
      const auction = V6Auction.ensure(state);
      auction.lots = [];
      auction.bidders = [];
      auction.nextAt = Math.max(auction.nextAt, state.worldMonths);
      state.worldMonths = auction.nextAt;
    });
    await openSystem('auction');
    const auction = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const before = state.v6Auction.history.length;
      document.querySelector('[data-v6a="start"]').click();
      await wait(50);
      const body = document.querySelector('#modalRoot .modal-body');
      body.scrollTop = 160;
      const scrollBefore = body.scrollTop;
      document.querySelector('[data-v6a="act"][data-act="identify"]').click();
      await wait(45);
      const scrollAfter = document.querySelector('#modalRoot .modal-body').scrollTop;
      for(let i = 0; i < 3; i++){
        const bid = document.querySelector('[data-v6a="act"][data-act="bid"]');
        if(!bid) break;
        bid.click();
        await wait(55);
      }
      return {
        before, after:state.v6Auction.history.length,
        lots:state.v6Auction.lots.length,
        scrollBefore, scrollAfter,
        panel:!!document.querySelector('#v6AuctionPanel'),
        text:document.getElementById('modalRoot')?.innerText || ''
      };
    });
    assert(auction.panel && auction.after === auction.before + 1 && auction.lots === 0 && auction.text.includes('夜拍旧账'), '万界拍卖从 DOM 入场并完成三轮竞价落槌');
    assert(Math.abs(auction.scrollBefore - auction.scrollAfter) <= 2, '拍卖鉴定重绘后模态框滚动位置保持');

    await openSystem('debate');
    const debate = await page.evaluate(async () => {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const before = state.v6Debate.history.length;
      document.querySelector('[data-v6deb="start"]').click();
      await wait(50);
      const body = document.querySelector('#modalRoot .modal-body');
      body.scrollTop = 180;
      const scrollBefore = body.scrollTop;
      document.querySelector('[data-v6deb="pick"][data-field="stance"][data-idx="0"]').click();
      await wait(40);
      const scrollAfter = document.querySelector('#modalRoot .modal-body').scrollTop;
      for(let round = 0; round < 3; round++){
        document.querySelector('[data-v6deb="pick"][data-field="stance"][data-idx="0"]').click();
        await wait(25);
        document.querySelector('[data-v6deb="pick"][data-field="argument"][data-idx="0"]').click();
        await wait(25);
        document.querySelector('[data-v6deb="pick"][data-field="evidence"]').click();
        await wait(25);
        document.querySelector('[data-v6deb="submit"]').click();
        await wait(60);
      }
      return {
        before, after:state.v6Debate.history.length,
        resolved:!!(state.v6Debate.activeDebate && state.v6Debate.activeDebate.resolved),
        scrollBefore, scrollAfter,
        panel:!!document.querySelector('#v6DebatePanel'),
        text:document.getElementById('modalRoot')?.innerText || ''
      };
    });
    assert(debate.panel && debate.resolved && debate.after === debate.before + 1 && debate.text.includes('论剑旧录'), '道心论剑从 DOM 完成三轮论道并留下三轮回看');
    assert(Math.abs(debate.scrollBefore - debate.scrollAfter) <= 2, '论剑选立场重绘后模态框滚动位置保持');
  }

  assert(errors.length === 0, `390×844 全流程 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await mobile.close();
}

console.log('\n[4] 1440×900 桌面布局');
const desktop = await openGame({ viewport: { width: 1440, height: 900 } });
try {
  const { page, errors } = desktop;
  await startFresh(page);
  const layout = await page.evaluate(() => {
    const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
    const shell = document.querySelector('.app-shell')?.getBoundingClientRect();
    return {
      lastChoiceTop: choices.length ? Math.round(Math.max(...choices.map(el => el.getBoundingClientRect().top))) : -1,
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth,
      shellWidth: shell ? Math.round(shell.width) : 0,
      centerDelta: shell ? Math.round((shell.left + shell.right) / 2 - window.innerWidth / 2) : 999
    };
  });
  assert(layout.lastChoiceTop >= 0 && layout.lastChoiceTop < 900 && !layout.overflow, `1440×900 首屏选择可见且无横向溢出：${layout.lastChoiceTop}px`);
  assert(layout.shellWidth > 0 && layout.shellWidth <= 1120 && Math.abs(layout.centerDelta) <= 2, '桌面端主栏居中且宽度受控（V10 双栏上限 1120px）');

  await page.evaluate(() => {
    state.unlock40 = Object.assign({}, state.unlock40 || {}, { explore:{ at:1, via:'桌面测试' }, travel:{ at:1, via:'桌面测试' } });
    V55Story.unlockTab(state, 'renjian', '桌面测试');
    V6Discovery.discover(state, 'dungeon', '桌面测试');
    currentTab = 'renjian';
    renderGame();
    V6UI.injectPageExtras();
  });
  await sleep(80);
  await page.evaluate(() => document.querySelector('[data-v6open="dungeon"]').click());
  await page.waitForSelector('#v6DungeonPanel', { timeout: 5000 });
  const modal = await page.evaluate(() => {
    const sheet = document.querySelector('#modalRoot .modal-sheet').getBoundingClientRect();
    return {
      width: Math.round(sheet.width),
      centerDelta: Math.round((sheet.left + sheet.right) / 2 - window.innerWidth / 2),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > window.innerWidth
    };
  });
  assert(modal.width <= 660 && Math.abs(modal.centerDelta) <= 2 && !modal.overflow, '桌面端系统面板居中且无横向溢出');
  assert(errors.length === 0, `1440×900 全流程 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await desktop.close();
}

finish();
