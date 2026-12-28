import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V71UI');
const game = await openGame({ viewport:{ width:390, height:844 } });
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 390×844 首屏、底栏与无固定篇章');
  {
    const res = await page.evaluate(() => {
      const choices = [...document.querySelectorAll('[data-v4="chooseScene"]')];
      const text = document.getElementById('appMain')?.innerText || '';
      return {
        age:state.ageMonths,
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
        choiceCount:choices.length,
        lastChoiceTop:choices.length ? Math.round(Math.max(...choices.map(x => x.getBoundingClientRect().top))) : -1,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        fixed:/本世篇章|篇章卷宗|终卷|待启|第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(text),
        pacing:!!(V7Plot.ensure(state).pacing)
      };
    });
    assert(res.age === 0 && res.navs.join(',') === 'mingtu', '仍从 0 岁开局，底栏仍只有命途页签');
    assert(res.choiceCount >= 2 && res.lastChoiceTop >= 0 && res.lastChoiceTop < 844, `390×844 首屏主要选择全部可见，最末选择 ${res.lastChoiceTop}px`);
    assert(!res.overflow && !res.fixed && res.pacing, '390×844 无横向溢出，命途页无固定篇章，pacing 状态存在');
  }

  console.log('\n[2] 六项从发现到打开并完成一次最小流程');
  {
    const results = await page.evaluate(async () => {
      const wait = (ms = 100) => new Promise(r => setTimeout(r, ms));
      const base = JSON.parse(JSON.stringify(state));
      const keys = ['plot', 'worlds', 'dao', 'armory', 'cave', 'alchemy'];
      const panelIds = { worlds:'v7CosmosPanel', dao:'v7DaoPanel', armory:'v7ArmoryPanel', cave:'v7CavePanel', alchemy:'v7AlchemyPanel' };
      const mods = { worlds:V7Cosmos, dao:V7Dao, armory:V7Armory, cave:V7Cave, alchemy:V7Alchemy };
      const needText = {
        worlds:['诸天界门', '当前世界', '离开代价', '13 界'],
        dao:['大道树', '下一层', '共鸣', '反噬', '推演道痕'],
        armory:['本命器', '下一阶', '器灵', '亲和', '裂痕', '成功率'],
        cave:['万灵经营', '灵脉', '气候', '防御', '六块灵田', '一键安排', '下一设施'],
        alchemy:['归一炉', '已会', '下一张', '丹毒', '药抗', '丹劫']
      };
      const prepare = () => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220;
        s.realm = 5; s.layer = 3; s.stones = 600; s.hp = 100; s.heartDemon = 10;
        s.karma = Object.assign({}, s.karma || {}, { insight:80 });
        s.bag = Object.assign({}, s.bag || {}, { lingcao:6, herb:4 });
        s.unlock40 = Object.assign({}, s.unlock40 || {}, {
          explore:{ at:1, via:'v71 UI' }, travel:{ at:1, via:'v71 UI' }, market:{ at:1, via:'v71 UI' },
          people:{ at:1, via:'v71 UI' }, sect:{ at:1, via:'v71 UI' }, ming:{ at:1, via:'v71 UI' }
        });
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.seq = 0; s.v55Story.echoed = {};
        s.v55Story.causal = {
          ui_c1:{ key:'ui_c1', label:'旧因一', text:'旧因。', month:200, ageMonths:300, source:'v71 UI' },
          ui_c2:{ key:'ui_c2', label:'旧因二', text:'旧因。', month:200, ageMonths:300, source:'v71 UI' }
        };
        s.v55Story.sagaLog = { acts:[{ id:'ui-v71-act', act:0, at:200 }], endings:[] };
        s.v6Discovery = { found:{}, introduced:{} };
        delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
        delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
        if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
        V55Story.unlockTab(s, 'renjian', 'v71 UI');
        return s;
      };
      const out = [];
      for (const key of keys) {
        state = prepare();
        currentTab = 'renjian';
        if (typeof closeModal === 'function') closeModal();
        renderGame();
        await wait();
        V6UI.injectPageExtras();
        if (key === 'plot') {
          const tpl = V7Plot.ALL.find(t => t.tier === 'payoff') || V7Plot.ALL[0];
          const p = V7Plot.ensure(state);
          p.nextCheckAt = 1;
          V55Story.schedule(state, { eventId:'v7_plot_event', atMonth:state.worldMonths, key:'v71ui:' + tpl.id + ':' + state.worldMonths, meta:{ plotId:tpl.id, causalKey:tpl.id } });
          V55Story.tick(state, state.worldMonths);
          const storyId = V55Story.nextScene(state);
          const scene = V34Destiny.currentScene();
          const run = scene && scene.choices && scene.choices[0] ? scene.choices[0].run() : null;
          if (state.mingTu) { state.mingTu.active = null; state.mingTu.queue = []; state.mingTu.lastResult = null; }
          state.v55Story.pending = [];
          currentTab = 'mingtu';
          if (typeof closeModal === 'function') closeModal();
          renderGame();
          await wait();
          const text = document.getElementById('appMain')?.innerText || '';
          out.push({
            key, storyId, choiceCount:scene ? scene.choices.length : 0, runText:!!(run && run.text),
            opened:{ found:true, button:true, sheet:true, panel:text.includes('眼下之事'), panelText:text },
            flow:{ ok:state.v7Plot.history.length >= 1 && state.v7Plot.pacing.payoffCount >= 1 && text.includes('眼下之事') && text.includes('近三次'), history:state.v7Plot.history.length, payoff:state.v7Plot.pacing.payoffCount },
            textOk:true,
            overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth
          });
          continue;
        }
        const beforeText = (document.getElementById('appMain')?.innerText || '') + '\n' + (document.getElementById('modalRoot')?.innerText || '');
        const before = {
          found:V6Discovery.isFound(state, key),
          open:!!mods[key].openPanel(),
          buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open),
          placeholders:document.querySelectorAll('[data-locked], [data-locked-feature], .locked, .v6-locked').length
        };
        if (typeof closeModal === 'function') closeModal();
        const storyId = V6Narrative.trigger(state, key);
        const scene = V34Destiny.currentScene();
        const choiceCount = scene ? scene.choices.length : 0;
        const run = scene && scene.choices[0] ? scene.choices[0].run() : null;
        if (state.mingTu) { state.mingTu.active = null; state.mingTu.queue = []; state.mingTu.lastResult = null; }
        state.v55Story.pending = [];
        renderGame();
        await wait();
        V6UI.injectPageExtras();
        const button = document.querySelector('[data-v6open="' + key + '"]');
        if (button) button.click();
        await wait();
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        const panel = document.getElementById(panelIds[key]);
        const panelText = panel ? panel.innerText : '';
        const opened = { found:V6Discovery.isFound(state, key), button:!!button, sheet:!!sheet, panel:!!panel, panelText };
        const actionButtons = panel ? [...panel.querySelectorAll('[data-v7daoact],[data-v7armoryact],[data-v7caveact],[data-v7alchemyact],[data-v7cosmos]')] : [];
        const heights = actionButtons.map(x => x.getBoundingClientRect().height).filter(n => n > 0);
        const minButtonHeight = heights.length ? Math.min(...heights) : 0;

        let flow = {};
        if (key === 'worlds') {
          const beforeMonth = state.worldMonths;
          for (let i = 0; i < 2; i++) {
            const pick = document.querySelector('[data-v7cosmos="pick"]');
            if (pick) pick.click();
            await wait();
          }
          flow = { ok:!!state.v7Cosmos && state.v7Cosmos.history.some(x => x.kind === 'event') && state.worldMonths >= beforeMonth, month:state.worldMonths, beforeMonth };
        } else if (key === 'dao') {
          const body = document.querySelector('#modalRoot .modal-body');
          if (body) body.scrollTop = 180;
          const topBefore = body ? body.scrollTop : -1;
          for (const act of ['learn', 'branch', 'insight']) {
            const el = document.querySelector('[data-v7daoact="' + act + '"]');
            if (el) el.click();
            await wait();
          }
          const bodyAfter = document.querySelector('#modalRoot .modal-body');
          flow = { ok:Object.keys(state.v7Dao.scriptures).length > 0 && state.v7Dao.history.length > 0, topBefore, topAfter:bodyAfter ? bodyAfter.scrollTop : -1 };
        } else if (key === 'armory') {
          const before = JSON.stringify(state.v7Armory);
          const forge = document.querySelector('[data-v7armoryact="forge"]');
          if (forge) forge.click();
          await wait();
          flow = { ok:JSON.stringify(state.v7Armory) !== before && state.v7Armory.history.length > 0, history:state.v7Armory.history.length };
        } else if (key === 'cave') {
          const plant = document.querySelector('[data-v7caveact="plant"]');
          if (plant) plant.click();
          await wait();
          flow = { ok:state.v7Cave.plots.some(Boolean) && state.v7Cave.history.length > 0, plots:state.v7Cave.plots.filter(Boolean).length };
        } else if (key === 'alchemy') {
          const brew = document.querySelector('[data-v7alchemyact="brew"]');
          if (brew) brew.click();
          await wait();
          flow = { ok:!!state.v7Alchemy.recipes.qi && state.v7Alchemy.recipes.qi.crafts >= 1 && state.v7Alchemy.history.length > 0, crafts:state.v7Alchemy.recipes.qi.crafts };
        }
        const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth;
        out.push({ key, before, storyId, choiceCount, runText:!!(run && run.text), opened, flow, overflow, minButtonHeight, textOk:needText[key].every(t => panelText.includes(t)), missingText:needText[key].filter(t => !panelText.includes(t)) });
        if (typeof closeModal === 'function') closeModal();
      }
      return out;
    });
    const sys = results.filter(x => x.key !== 'plot');
    const plot = results.find(x => x.key === 'plot');
    assert(sys.every(x => !x.before.found && !x.before.open && x.before.buttons.length === 0 && x.before.placeholders === 0), '五项系统未发现前不显示入口、面板或锁定占位');
    assert(sys.every(x => x.storyId && x.choiceCount === 2 && x.runText), '五项系统都由两选一的真实剧情触发');
    assert(sys.every(x => x.opened.found && x.opened.button && x.opened.sheet && x.opened.panel), '发现后从命途入口打开对应面板');
    assert(results.every(x => x.flow && x.flow.ok), '六项都完成一次最小流程', results.map(x => ({ key:x.key, flow:x.flow })));
    assert(results.every(x => !x.overflow), '六项在 390×844 均无横向溢出');
    assert(sys.every(x => x.textOk), '五系统首屏关键信息齐全', sys.map(x => ({ key:x.key, missing:x.missingText })));
    assert(sys.every(x => x.minButtonHeight >= 43.5), `系统面板操作按钮最小高度 ≥44px：${sys.map(x => x.key + '=' + x.minButtonHeight.toFixed(1)).join(' / ')}`);
    const dao = results.find(x => x.key === 'dao');
    assert(Math.abs(dao.flow.topBefore - dao.flow.topAfter) <= 2 && dao.flow.topBefore > 0, `系统面板重绘后滚动位置保持：${dao.flow.topBefore} → ${dao.flow.topAfter}`);
    assert(plot.storyId && plot.choiceCount >= 2 && plot.runText && plot.opened.panel && plot.flow.ok, '随机剧情完成发现→眼下之事→选择结算，pacing 记入爽点');
  }

  console.log('\n[3] 1440×900 桌面居中与无溢出');
  {
    await page.setViewportSize({ width:1440, height:900 });
    await page.waitForTimeout(120);
    const res = await page.evaluate(async () => {
      const wait = (ms = 80) => new Promise(r => setTimeout(r, ms));
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220;
      s.v6Discovery = { found:{ worlds:{ at:1, ageMonths:300, source:'v71 UI' }, dao:{ at:1, ageMonths:300, source:'v71 UI' }, armory:{ at:1, ageMonths:300, source:'v71 UI' }, cave:{ at:1, ageMonths:300, source:'v71 UI' }, alchemy:{ at:1, ageMonths:300, source:'v71 UI' } }, introduced:{} };
      delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
      state = s;
      if (typeof closeModal === 'function') closeModal();
      renderGame();
      await wait();
      const out = {};
      for (const [key, fn] of [['worlds', () => V7Cosmos.openPanel()], ['dao', () => V7Dao.openPanel()], ['armory', () => V7Armory.openPanel()], ['cave', () => V7Cave.openPanel()], ['alchemy', () => V7Alchemy.openPanel()]]) {
        if (typeof closeModal === 'function') closeModal();
        fn();
        await wait();
        const sheet = document.querySelector('#modalRoot .modal-sheet');
        const rect = sheet ? sheet.getBoundingClientRect() : null;
        out[key] = {
          sheet:!!sheet,
          overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
          centerGap:rect ? Math.abs((rect.left + rect.width / 2) - innerWidth / 2) : 999,
          sheetWidth:rect ? rect.width : 0
        };
        if (typeof closeModal === 'function') closeModal();
      }
      return { width:innerWidth, out };
    });
    assert(res.width === 1440 && Object.values(res.out).every(x => x.sheet && !x.overflow), '1440×900 桌面端五系统面板均可打开且无横向溢出', res.out);
    assert(Object.values(res.out).every(x => x.centerGap < 40 && x.sheetWidth < 1100), `桌面面板居中显示且宽度受控：${Object.entries(res.out).map(([k, v]) => k + ':' + v.centerGap.toFixed(1) + 'px/' + Math.round(v.sheetWidth) + 'px').join(' ')}`);
  }

  assert(errors.length === 0, `v71 UI 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
