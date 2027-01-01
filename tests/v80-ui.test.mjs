import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V80UI');
const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.num = window.num || function(v, d) { const n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); };
    window.arr = window.arr || function(v) { return Array.isArray(v) ? v : []; };
    window.__v80Base = JSON.parse(JSON.stringify(state));
    window.__v80Prep = function(seed) {
      const s = JSON.parse(JSON.stringify(window.__v80Base));
      s.created = true; s.mortalV4 = true; s.worldSeed = seed || 'v80-ui';
      s.worldMonths = 120; s.ageMonths = 360; s.realm = 8; s.layer = 3;
      s.hp = 100; s.heartDemon = 6; s.stones = 1200; s.lifespanBonusYears = 0;
      s.karma = Object.assign({}, s.karma || {}, { insight:60, good:5 });
      s.insight = 60;
      s.bag = Object.assign({}, s.bag || {}, { lingcao:12, xuelian:6, chixue:4, herb:8, healPill:2, pojiePill:2, yanshouPill:2 });
      s.flags = Object.assign({}, s.flags || {}, { metLin:true, goodDeeds:5 });
      s.titles = ['一剑问心']; s.sect = 'qingming';
      s.npcs = [{ id:'n_lin', name:'林晚照', storyKey:'lin', met:true, favor:25, alive:true, faction:'青冥剑宗', status:'同门' }, { id:'n_zhou', name:'周沉', storyKey:'zhou', met:true, favor:20, alive:true, faction:'散修', status:'故人' }];
      s.v55Story = s.v55Story || {};
      s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
      s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
      s.v55Story.sagaLog = { acts:[{ id:'ui-act', act:0, at:100 }], endings:[] };
      s.v6Discovery = { found:{ worlds:{at:110}, dao:{at:110}, armory:{at:110}, cave:{at:110}, alchemy:{at:110}, auction:{at:110}, sect:{at:110} }, introduced:{} };
      s.v6Auction = { nextAt:138, lots:[], bidders:[], reputation:12, history:[{ at:110, lotId:'old', text:'旧拍落槌' }] };
      if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
      ['v7Plot','v7Cosmos','v7Dao','v7Armory','v7Cave','v7Alchemy','v8Chains','v8Objectives','v8Politics','v8Trade','v8Build','v8Combat','v8Bonds','v8Legacy','v8Codex','v8Flow'].forEach(k => delete s[k]);
      V7Plot.ensure(s).nextCheckAt = 1;
      const w = V7Cosmos.ensure(s); w.unlocked = true; w.currentWorldId = 'qingming'; w.active = null;
      w.visited.qingming = { firstAt:100, lastAt:115, visits:2, identity:'青冥客卿', reputation:12, resources:{'青冥剑髓':1}, law:'剑', wanted:1, priceMod:1, climate:'剑意春涧' };
      w.visited.xingxu = { firstAt:105, lastAt:118, visits:1, identity:'观星客', reputation:2, resources:{'星髓神铁':1}, law:'星', wanted:0, priceMod:1, climate:'星尘寒夜' };
      w.routes = ['qingming','xingxu'];
      V7Dao.learn(s, 'xingchen'); V7Dao.branch(s, 'xingchen', '引星');
      for (let i = 0; i < 10 && !(V7Dao.ensure(s).scriptures.xingchen || {}).power; i++) V7Dao.insight(s, 'xingchen');
      for (let i = 0; i < 30 && num(V7Armory.ensure(s).forgeStage, 0) < 1; i++) { V7Armory.grantMaterial(s, 'star', 1); V7Armory.forge(s, 'sword', 'star'); }
      if (num(V7Armory.ensure(s).forgeStage, 0) >= 1) V7Armory.temper(s);
      V7Cave.noteWorld(s, 'qingming');
      if (!V7Cave.ensure(s).worldId) V7Cave.open(s, 'qingming');
      V7Cave.plant(s, 0, 'lingcao'); V7Cave.plant(s, 1, 'xuelian');
      V7Cave.tame(s, 'fox'); V7Cave.recruit(s, 'zhou'); V7Cave.build(s, 'huhun'); V7Cave.upgradeVein(s);
      for (const id of ['qi','heal','pojie','yanshou']) V7Alchemy.learn(s, id);
      V8World.ensureAll(s);
      return s;
    };
  });

  console.log('\n[1] 390×844 首屏：0 岁、仅命途底栏、无固定篇章、无横向溢出');
  {
    const res = await page.evaluate(() => {
      state = JSON.parse(JSON.stringify(window.__v80Base));
      currentTab = 'mingtu';
      closeModal();
      renderGame();
      V8UI.injectPage();
      const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      const text = document.getElementById('appMain')?.innerText || '';
      return {
        age:state.ageMonths,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
        choiceCount:choices.length,
        lastChoiceTop:choices.length ? Math.round(Math.max(...choices.map(x => x.getBoundingClientRect().top))) : -1,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        fixed:/本世篇章|篇章卷宗|终卷|待启|第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(text),
        version:window.CY_VERSION,
        build:window.CY_BUILD
      };
    });
    assert(res.age === 0 && res.navs.join(',') === 'mingtu' && res.version === '10.1.0' && res.build === 'chenyuan-v101-10.1.0', '仍从 0 岁开局，底栏只有命途页签，版本 10.1.0 / chenyuan-v101-10.1.0');
    assert(res.choiceCount >= 2 && res.lastChoiceTop >= 0 && res.lastChoiceTop < 844, `390×844 首屏主要选择可见，最末选择 ${res.lastChoiceTop}px`);
    assert(!res.overflow && !res.fixed, '390×844 无横向溢出，命途页无固定篇章');
  }

  console.log('\n[2] 未发现时不出现工具入口、空卡与锁定文案');
  {
    const res = await page.evaluate(() => {
      state = JSON.parse(JSON.stringify(window.__v80Base));
      state.v6Discovery.found = {};
      currentTab = 'mingtu'; closeModal(); renderGame(); V8UI.injectPage();
      const main = document.getElementById('appMain').innerText;
      return {
        entry:document.getElementById('v8EntryStrip') ? 1 : 0,
        next:document.getElementById('v8NextStrip') ? 1 : 0,
        chain:document.getElementById('v8ChainStrip') ? 1 : 0,
        lock:/未解锁|敬请期待|未开放|待开启|尚未开启/.test(main),
        panels:['objectives','bonds','codex','trade'].map(k => V8World[{objectives:'Objectives',bonds:'Bonds',codex:'Codex',trade:'Trade'}[k]].panelHtml(state).length),
        buildLen:V8World.Build.panelHtml(state).length,
        legacyLen:V8World.Legacy.panelHtml(state).length
      };
    });
    assert(!res.entry && !res.next && !res.chain, '未发现任何系统时，底栏工具入口与任务条都不渲染');
    assert(!res.lock, '未发现时不出现“未解锁/敬请期待”类锁定文案');
    assert(res.panels.every(n => n === 0), '未发现时依赖经历的面板不渲染空卡');
    assert(res.legacyLen > 0, '轮回账本是个人账本，未发现时仍可见此世因果');
    assert(res.buildLen > 0, '构筑面板作为基础功能，未发现时仍可见当前倾向');
  }

  console.log('\n[3] 准备态注入：入口条、任务条、事件链与各面板');
  {
    const res = await page.evaluate(() => {
      state = window.__v80Prep('v80-ui-prep');
      V7Cave.ensure(state).plots.forEach(p => { if (p && p.plantId) p.plantedAt = state.worldMonths - 12; });
      V8Chains.build(state, true);
      currentTab = 'mingtu'; closeModal(); renderGame(); V8UI.injectPage();
      const minBtn = btn => { const el = document.querySelector(btn); return el ? Math.round(el.getBoundingClientRect().height) : -1; };
      const open = key => { V8UI.openEntry(key); return document.querySelector('#modalRoot .modal-body[data-v8panel]'); };
      const panels = {};
      for (const key of ['objectives','politics','trade','build','bonds','legacy','codex']) {
        closeModal();
        const body = open(key);
        panels[key] = body ? {
          len:body.innerHTML.length,
          text:body.innerText.slice(0, 80),
          over:body.scrollWidth > body.clientWidth + 1
        } : { len:0, text:'', over:false };
      }
      const chain = document.getElementById('v8ChainStrip');
      const chainBtns = chain ? [...chain.querySelectorAll('[data-v8chain]')].length : 0;
      return {
        entry:document.getElementById('v8EntryStrip') ? [...document.querySelectorAll('#v8EntryStrip [data-v8open]')].map(x => x.dataset.v8open) : [],
        next:document.getElementById('v8NextStrip') ? [...document.querySelectorAll('#v8NextStrip [data-v8flow]')].length : 0,
        chain:!!chain, chainBtns,
        nextBtn:minBtn('#v8NextStrip .v8-next-btn'), entryBtn:minBtn('#v8EntryStrip .v8-entry-btn'), chainBtn:minBtn('#v8ChainStrip .v8-btn'),
        panels,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth
      };
    });
    assert(res.entry.join(',') === 'objectives,build,bonds,codex' && res.next > 0 && res.chain && res.chainBtns >= 5, '准备态注入入口条、任务条与事件链，五分支按钮齐全');
    assert(res.nextBtn >= 44 && res.entryBtn >= 44 && res.chainBtn >= 44, '任务、入口与事件链按钮高度均 ≥44px');
    assert(!res.overflow, '390×844 注入后无横向溢出');
    const ok = ['objectives','politics','trade','build','bonds','legacy','codex'].every(k => res.panels[k].len > 0 && !res.panels[k].over);
    assert(ok, '七类面板全部可打开、有内容且不横向溢出', res.panels);
    assert(/命途目标板|界域政治|诸天商路|当前构筑|人物关系网|此世因果|诸天图鉴/.test(Object.values(res.panels).map(p => p.text).join(' ')), '各面板标题齐全');
  }

  console.log('\n[4] 图鉴搜索/筛选/关联跳转，未发现不泄露');
  {
    const res = await page.evaluate(() => {
      state = window.__v80Prep('v80-ui-codex');
      V8UI.openEntry('codex');
      const body = document.querySelector('#modalRoot .modal-body[data-v8panel="codex"]');
      const items = [...body.querySelectorAll('.v8-codex-item')];
      const before = items.length;
      const search = body.querySelector('#v8CodexSearch');
      search.value = '青冥';
      search.dispatchEvent(new Event('input', { bubbles:true }));
      const afterSearch = [...body.querySelectorAll('.v8-codex-item:not(.v8-hidden)')].length;
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles:true }));
      const chip = body.querySelector('[data-v8codexfilter="world"]');
      chip.click();
      const afterChip = [...body.querySelectorAll('.v8-codex-item:not(.v8-hidden)')].length;
      const rel = body.querySelector('[data-v8codexopen]');
      const relKey = rel ? rel.dataset.v8codexopen : '';
      rel && rel.click();
      const focused = document.querySelector('[data-v8key="' + (window.CSS && CSS.escape ? CSS.escape(relKey) : relKey) + '"]');
      const leak = /幽冥黄泉界|太初帝界|无垢佛界|洪荒凶界|武道天阶|时之裂隙|深海古殿|虚妄之镜/.test(body.innerText);
      return { before, afterSearch, afterChip, relKey:!!rel, focused:!!focused, leak, searchVisible:!!body.querySelector('#v8CodexSearch') };
    });
    assert(res.before > 0 && res.searchVisible, '图鉴注入后条目与搜索框可见');
    assert(res.afterSearch > 0 && res.afterSearch < res.before, '搜索能收窄图鉴条目');
    assert(res.afterChip > 0, '类型筛选能收窄图鉴条目');
    assert(res.relKey && res.focused, '关联跳转能定位到目标条目');
    assert(!res.leak, '图鉴不泄露未踏足界域的名称');
  }

  console.log('\n[5] 战斗弹层：侦察面板五动作真实改血与资源');
  {
    const res = await page.evaluate(() => {
      const fire = (id, setup) => {
        state = window.__v80Prep('v80-ui-battle-' + id);
        state.hp = 100; state.heartDemon = 6; state.bag.healPill = 2; state.bag.lingcao = 5;
        battle = { name:'试剑石傀', hp:999, maxHp:999, atk:30, def:10, intent:'charge', charging:true, round:1, logs:[], log:[], over:false };
        openModal('<div id="battleActions"></div>', false);
        V8UI.injectModal();
        const box = document.getElementById('v8CombatBox');
        if (box && box.querySelector('details')) box.querySelector('details').open = true;
        const btns = box ? [...box.querySelectorAll('[data-v8combat]')] : [];
        const before = { hp:state.hp, heart:state.heartDemon, pill:state.bag.healPill, grass:state.bag.lingcao, bp:battle.hp };
        const el = box && box.querySelector('[data-v8combat="' + id + '"]');
        const heights = btns.map(x => Math.round(x.getBoundingClientRect().height));
        if (el) el.click();
        const after = { hp:state.hp, heart:state.heartDemon, pill:state.bag.healPill, grass:state.bag.lingcao, bp:battle.hp };
        const present = !!box;
        closeModal();
        return { before, after, heights, count:btns.length, present };
      };
      const w = fire('world');
      const al = fire('alchemy');
      const cv = fire('cave');
      return {
        box:w.present, count:w.count,
        worldOk:w.after.heart === w.before.heart + 1 && w.after.bp < w.before.bp,
        alchemyOk:al.after.pill === al.before.pill - 1 && al.after.bp < al.before.bp,
        caveOk:cv.after.grass === cv.before.grass - 1 && cv.after.bp < cv.before.bp,
        btnMin:Math.min(...w.heights)
      };
    });
    assert(res.box && res.count === 5, '战斗弹层注入侦察面板，五个动作按钮齐全');
    assert(res.worldOk && res.alchemyOk && res.caveOk, '界域/服丹/灵宠动作真实扣心魔、扣丹、扣灵草并造成伤害');
    assert(res.btnMin >= 44, '战斗动作按钮高度 ≥44px');
  }

  console.log('\n[6] 桌面 1440×900：面板居中、滚动保持、0 pageerror');
  {
    await page.setViewportSize({ width:1440, height:900 });
    const res = await page.evaluate(() => {
      state = window.__v80Prep('v80-ui-desktop');
      currentTab = 'mingtu'; closeModal(); renderGame(); V8UI.injectPage();
      V8UI.openEntry('codex');
      const sheet = document.querySelector('#modalRoot .modal-sheet');
      const rect = sheet.getBoundingClientRect();
      const centered = Math.abs((rect.left + rect.right) / 2 - innerWidth / 2) <= 4;
      const main = document.getElementById('appMain');
      main.scrollTop = 240;
      const before = main.scrollTop;
      V8UI.injectPage();
      const after = main.scrollTop;
      return { centered, sheetW:Math.round(rect.width), scrollOk:after === before, scroll:before, version:window.CY_VERSION, build:window.CY_BUILD };
    });
    assert(res.centered && res.sheetW <= 720, `桌面面板居中且宽度 ≤720px（${res.sheetW}px）`);
    assert(res.scrollOk, '注入页面后主区滚动位置保持');
    assert(res.version === '10.1.0' && res.build === 'chenyuan-v101-10.1.0', '桌面端版本/构建标识正确');
  }

  assert(errors.length === 0, 'v8 UI 测试 0 pageerror', errors.slice(0, 3));
} finally {
  await Promise.race([
    game.close().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 2500))
  ]);
}
finish();
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(process.exitCode || 0);
