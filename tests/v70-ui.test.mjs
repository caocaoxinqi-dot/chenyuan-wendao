import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70UI');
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
        free:!!(state.v10Story && state.v10Story.mode === 'free'),
        navs:[...document.querySelectorAll('#bottomNav [data-nav]')].map(x => x.dataset.nav),
        choiceCount:choices.length,
        lastChoiceTop:choices.length ? Math.round(Math.max(...choices.map(x => x.getBoundingClientRect().top))) : -1,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        fixed:/本世篇章|篇章卷宗|终卷|待启|第 \d+ 幕\s*\/\s*共 \d+ 幕/.test(text)
      };
    });
    assert(res.age === 0 && res.navs.join(',') === 'mingtu', '仍从 0 岁开局，底栏仍只有命途页签');
    assert(res.free, '新档默认自由人生（旧传奇内容不自动接管首屏）');
    assert(res.choiceCount >= 2 && res.lastChoiceTop >= 0 && res.lastChoiceTop < 844, `390×844 首屏主要选择全部可见，最末选择 ${res.lastChoiceTop}px`);
    assert(!res.overflow && !res.fixed, '390×844 无横向溢出，命途页不出现固定篇章与幕数进度');
  }

  console.log('\n[2] 五项功能都先由剧情发现，再打开面板并完成一次最小流程');
  {
    const results = await page.evaluate(async () => {
      const wait = (ms = 100) => new Promise(r => setTimeout(r, ms));
      const base = JSON.parse(JSON.stringify(state));
      const keys = ['worlds', 'dao', 'armory', 'cave', 'alchemy'];
      const panelIds = { worlds:'v7CosmosPanel', dao:'v7DaoPanel', armory:'v7ArmoryPanel', cave:'v7CavePanel', alchemy:'v7AlchemyPanel' };
      const mods = { worlds:V7Cosmos, dao:V7Dao, armory:V7Armory, cave:V7Cave, alchemy:V7Alchemy };
      const labels = Object.assign({}, V6Discovery.LABELS);
      const prepare = () => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220;
        s.realm = 5; s.layer = 3; s.stones = 600; s.hp = 100; s.heartDemon = 10;
        s.karma = Object.assign({}, s.karma || {}, { insight:80 });
        s.bag = Object.assign({}, s.bag || {}, { lingcao:6, herb:4 });
        s.unlock40 = Object.assign({}, s.unlock40 || {}, {
          explore:{ at:1, via:'UI 测试' }, travel:{ at:1, via:'UI 测试' }, market:{ at:1, via:'UI 测试' },
          people:{ at:1, via:'UI 测试' }, sect:{ at:1, via:'UI 测试' }, ming:{ at:1, via:'UI 测试' }
        });
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.seq = 0;
        s.v55Story.causal = {
          ui_c1:{ key:'ui_c1', label:'旧因一', text:'旧因。', month:200, ageMonths:300, source:'UI 测试' },
          ui_c2:{ key:'ui_c2', label:'旧因二', text:'旧因。', month:200, ageMonths:300, source:'UI 测试' }
        };
        s.v55Story.sagaLog = { acts:[{ id:'ui-v7-act', act:0, at:200 }], endings:[] };
        s.v6Discovery = { found:{}, introduced:{} };
        delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy;
        delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
        if (s.mingTu) { s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
        s.v10Story = Object.assign({}, s.v10Story || {}, { mode:'legacy', bound:true });
        V55Story.unlockTab(s, 'renjian', 'UI 测试');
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
        const beforeText = (document.getElementById('appMain')?.innerText || '') + '\n' + (document.getElementById('modalRoot')?.innerText || '');
        const before = {
          found:V6Discovery.isFound(state, key),
          open:!!mods[key].openPanel(),
          buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open),
          labelVisible:beforeText.includes(labels[key]),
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
        const opened = { found:V6Discovery.isFound(state, key), button:!!button, sheet:!!sheet, panel:!!panel, panelText:panel ? panel.innerText : '' };

        let flow = {};
        if (key === 'worlds') {
          let pick = document.querySelector('[data-v7cosmos="pick"]');
          const beforeMonth = state.worldMonths;
          if (pick) pick.click();
          await wait();
          pick = document.querySelector('[data-v7cosmos="pick"]');
          if (pick) pick.click();
          await wait();
          flow = { ok:!!state.v7Cosmos && state.v7Cosmos.history.some(x => x.kind === 'event'), month:state.worldMonths, beforeMonth };
        } else if (key === 'dao') {
          const body = document.querySelector('#modalRoot .modal-body');
          const learn = document.querySelector('[data-v7daoact="learn"]');
          if (body) body.scrollTop = 180;
          const topBefore = body ? body.scrollTop : -1;
          if (learn) learn.click();
          await wait();
          const branch = document.querySelector('[data-v7daoact="branch"]');
          if (branch) branch.click();
          await wait();
          const insight = document.querySelector('[data-v7daoact="insight"]');
          if (insight) insight.click();
          await wait();
          const bodyAfter = document.querySelector('#modalRoot .modal-body');
          flow = { ok:Object.keys(state.v7Dao.scriptures).length > 0 && state.v7Dao.history.length > 0, topBefore, topAfter:bodyAfter ? bodyAfter.scrollTop : -1, learned:Object.keys(state.v7Dao.scriptures).length };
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
          flow = { ok:!!state.v7Alchemy.recipes.qi && state.v7Alchemy.recipes.qi.crafts >= 1, crafts:state.v7Alchemy.recipes.qi.crafts, history:state.v7Alchemy.history.length };
        }
        const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth;
        out.push({ key, before, storyId, choiceCount, runText:!!(run && run.text), opened, flow, overflow });
        if (typeof closeModal === 'function') closeModal();
      }
      return out;
    });
    assert(results.every(x => !x.before.found && !x.before.open && x.before.buttons.length === 0 && !x.before.labelVisible && x.before.placeholders === 0), '五项功能未发现前均不显示入口、面板或锁定占位');
    assert(results.every(x => x.storyId && x.choiceCount === 2 && x.runText), '五项功能都由两选一的真实剧情触发');
    assert(results.every(x => x.opened.found && x.opened.button && x.opened.sheet && x.opened.panel), '发现后从命途入口打开对应面板');
    assert(results.every(x => x.flow.ok), '五项面板都能完成至少一次最小流程：穿行、参悟、开炉、种植、开炉炼丹', results.map(x => ({ key:x.key, flow:x.flow })));
    assert(results.every(x => !x.overflow), '五项面板在 390×844 均无横向溢出');
    const dao = results.find(x => x.key === 'dao');
    assert(Math.abs(dao.flow.topBefore - dao.flow.topAfter) <= 2 && dao.flow.topBefore > 0, `系统面板重绘后滚动位置保持：${dao.flow.topBefore} → ${dao.flow.topAfter}`);
  }

  console.log('\n[3] 1440×900 桌面居中与无溢出');
  {
    await page.setViewportSize({ width:1440, height:900 });
    await page.waitForTimeout(120);
    const res = await page.evaluate(async () => {
      const wait = (ms = 80) => new Promise(r => setTimeout(r, ms));
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.ageMonths = 300; s.worldMonths = 220;
      s.v6Discovery = { found:{ worlds:{ at:1, ageMonths:300, source:'UI 测试' } }, introduced:{ worlds:false } };
      delete s.v7Cosmos;
      state = s;
      if (typeof closeModal === 'function') closeModal();
      renderGame();
      await wait();
      V7Cosmos.openPanel();
      await wait();
      const sheet = document.querySelector('#modalRoot .modal-sheet');
      const rect = sheet ? sheet.getBoundingClientRect() : null;
      return {
        width:innerWidth,
        overflow:Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) > innerWidth,
        sheet:!!sheet,
        centerGap:rect ? Math.abs((rect.left + rect.width / 2) - innerWidth / 2) : 999,
        sheetWidth:rect ? rect.width : 0
      };
    });
    assert(res.sheet && !res.overflow, '1440×900 桌面端可打开诸天界门且无横向溢出');
    assert(res.centerGap < 40 && res.sheetWidth < 1100, `桌面面板居中显示：中心偏差 ${res.centerGap.toFixed(1)}px，宽 ${Math.round(res.sheetWidth)}px`);
  }

  assert(errors.length === 0, `v70 UI 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
