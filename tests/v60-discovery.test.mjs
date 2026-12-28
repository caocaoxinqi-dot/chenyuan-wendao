import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Discovery');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);
  const labels = await page.evaluate(() => Object.values(V6Discovery.LABELS));

  console.log('\n[1] 初始状态与初始 DOM 不含任何未发现系统');
  {
    const res = await page.evaluate(() => {
      const text = document.getElementById('appMain')?.innerText || '';
      const modal = document.getElementById('modalRoot')?.innerText || '';
      const all = text + '\n' + modal;
      const mods = [
        window['V58' + 'Worlds'], V58Rivals, V58Aspect, V6Dungeon, V6Sect, V6Dynasty, V6Auction, V6Debate
      ];
      const panelTexts = mods.map(m => { try { return m.panelHtml(state) || ''; } catch(_) { return ''; } });
      const openResults = mods.map(m => { try { return m.openPanel ? m.openPanel() : false; } catch(_) { return false; } });
      return {
        keys:V6Discovery.KEYS.slice(),
        found:Object.keys(V6Discovery.ensure(state).found),
        introduced:Object.keys(V6Discovery.ensure(state).introduced),
        uiFound:V6UI.foundSystems(state).length,
        panelTexts,
        openResults,
        all,
        placeholders:document.querySelectorAll('[data-locked], [data-locked-feature], .locked, .v6-locked').length,
        systemButtons:document.querySelectorAll('[data-v6open]').length
      };
    });
    assert(res.keys.length === 8 && res.found.length === 0 && res.introduced.length === 0, 'v6Discovery 初始 found / introduced 全为空');
    assert(res.uiFound === 0 && res.panelTexts.every(x => x === '') && res.openResults.every(x => x === false), '八个系统的面板与打开接口在未发现前全部返回空');
    assert(res.systemButtons === 0 && res.placeholders === 0, '未发现前不渲染系统入口或锁定占位卡片');
    const visible = labels.filter(x => res.all.includes(x));
    assert(visible.length === 0, `初始 DOM 不出现 8 个系统名称${visible.length ? '：' + visible.join(',') : ''}`);
    assert(!/尚未开启|待解锁|敬请期待|尚未解锁/.test(res.all), '初始界面不出现待解锁或敬请期待占位文案');
  }

  console.log('\n[2] 八个系统各由一次真实剧情触发，只出现对应入口');
  {
    const res = await page.evaluate(async () => {
      const base = JSON.parse(JSON.stringify(state));
      const keys = V6Discovery.KEYS.slice();
      const labels = Object.assign({}, V6Discovery.LABELS);
      const panelMods = {
        worlds:window['V58' + 'Worlds'], rivals:V58Rivals, aspect:V58Aspect,
        dungeon:V6Dungeon, sect:V6Sect, dynasty:V6Dynasty, auction:V6Auction, debate:V6Debate
      };
      const out = [];
      for(const key of keys){
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.ageMonths = 240; s.worldMonths = 220;
        s.unlock40 = Object.assign({}, s.unlock40 || {}, {
          explore:{ at:1, via:'测试' }, travel:{ at:1, via:'测试' }, market:{ at:1, via:'测试' },
          people:{ at:1, via:'测试' }, sect:{ at:1, via:'测试' }, ming:{ at:1, via:'测试' }
        });
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.seq = 0;
        s.v55Story.sagaLog = { acts:[{ id:'discovery-act', act:0, at:200 }], endings:[] };
        s.v6Discovery = { found:{}, introduced:{} };
        delete s.v58Worlds; delete s.v58Rivals; delete s.v58Aspect;
        delete s.v6Dungeon; delete s.v6Sect; delete s.v6Dynasty; delete s.v6Auction; delete s.v6Debate;
        if(s.mingTu){ s.mingTu.active = null; s.mingTu.queue = []; s.mingTu.lastResult = null; }
        state = s;
        const storyId = V6Narrative.trigger(state, key);
        const scene = V34Destiny.currentScene();
        const choices = scene ? scene.choices.length : 0;
        const runResult = scene && scene.choices[0] ? scene.choices[0].run() : null;
        const found = V6Discovery.listFound(state);
        const beforeRender = {
          found, introduced:V6Discovery.ensure(state).introduced[key],
          panelOwn:!!(panelMods[key].panelHtml(state) || ''),
          panelsEmpty:keys.filter(k => k !== key).every(k => !(panelMods[k].panelHtml(state) || '')),
          source:V6Discovery.sourceOf(state, key)
        };
        if(state.mingTu) state.mingTu.active = null;
        state.v55Story.pending = [];
        currentTab = 'renjian';
        if(typeof closeModal === 'function') closeModal();
        renderGame();
        await new Promise(r => setTimeout(r, 90));
        const domText = (document.getElementById('appMain')?.innerText || '') + '\n' + (document.getElementById('modalRoot')?.innerText || '');
        out.push({
          key, storyId, choices, runText:runResult && runResult.text, beforeRender,
          visibleOwn:domText.includes(labels[key]),
          visibleOthers:keys.filter(k => k !== key && domText.includes(labels[k])),
          buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.getAttribute('data-v6open'))
        });
      }
      return out;
    });
    assert(res.every(x => x.storyId && x.choices === 2 && x.runText), '八个系统都由有选择的剧情场景触发，而不是直接弹广告');
    assert(res.every(x => x.beforeRender.found.length === 1 && x.beforeRender.found[0] === x.key), '每次触发后 found 只新增当前系统');
    assert(res.every(x => x.beforeRender.introduced === false && x.beforeRender.panelOwn && x.beforeRender.panelsEmpty), '触发后只解锁对应面板，其余面板仍为空');
    assert(res.every(x => x.visibleOwn && x.visibleOthers.length === 0), '触发后界面只出现对应系统名称，不泄露其他系统');
    assert(res.every(x => x.buttons.length === 1 && x.buttons[0] === x.key), '已发现列表每次只渲染当前系统一个入口');
    assert(res.every(x => x.beforeRender.source && x.beforeRender.source.length > 0), '每个发现都记录来源与发生时间');
  }

  console.log('\n[3] 旧档迁移只认亲历记录，不把 unlocked=true 当发现');
  {
    const res = await page.evaluate(() => {
      const legacy = JSON.parse(JSON.stringify(state));
      legacy.created = true; legacy.ageMonths = 360; legacy.worldMonths = 180;
      legacy.originId = 'old-home'; legacy.worldSeed = 'old-world';
      delete legacy.v6Life; delete legacy.v6Discovery; delete legacy.v6Dynasty;
      legacy.v58Worlds = { unlocked:true, marks:[{ id:'m1' }], runs:[{ id:'run-1' }], codex:{} };
      legacy.v58Rivals = { roster:[{ id:'r1', met:true, relationScore:3 }], history:[] };
      legacy.v58Aspect = { id:'a1', stage:1, marks:1, awakenedAt:180, used:0 };
      legacy.v34 = Object.assign({}, legacy.v34 || {}, { forbiddenLv:2, forbiddenExp:8 });
      legacy.sect = 'sword'; legacy.sectMerit = 6; legacy.flags = Object.assign({}, legacy.flags || {}, { sectJoined:true });
      legacy.partners = ['npc_old']; legacy.npcs = [{ id:'npc_old', name:'旧人', alive:true, ageMonths:360 }];
      legacy.v6Auction = { nextAt:198, lots:[], bidders:[], reputation:3, history:[{ id:'auc-old' }] };
      legacy.v6Debate = { school:'问心书院', insights:[], record:{ wins:1, losses:0, draws:0, total:1 }, activeDebate:null, history:[{ id:'deb-old' }] };
      const migrated = V6Discovery.migrateLegacy(legacy);
      const first = JSON.parse(JSON.stringify(migrated.found));
      const again = V6Discovery.migrateLegacy(legacy);
      const second = JSON.parse(JSON.stringify(again.found));
      const keys = Object.keys(first).sort();
      const jsonOk = JSON.stringify(JSON.parse(JSON.stringify(migrated))) === JSON.stringify(migrated);
      const untouched = !legacy.v6Life && legacy.originId === 'old-home' && legacy.worldSeed === 'old-world';
      const sources = Object.fromEntries(Object.entries(first).map(([k, v]) => [k, v.source]));
      const unlockedOnly = JSON.parse(JSON.stringify(state));
      delete unlockedOnly.v6Discovery; delete unlockedOnly.v6Dungeon; delete unlockedOnly.v6Sect;
      delete unlockedOnly.v6Dynasty; delete unlockedOnly.v6Auction; delete unlockedOnly.v6Debate;
      unlockedOnly.created = true; unlockedOnly.sect = 'wanderer'; unlockedOnly.sectMerit = 0;
      unlockedOnly.flags = {}; unlockedOnly.partners = []; unlockedOnly.disciples = [];
      unlockedOnly.v34 = Object.assign({}, unlockedOnly.v34 || {}, { forbiddenLv:1, forbiddenExp:0 });
      unlockedOnly.v58Worlds = { unlocked:true, marks:[], runs:[], codex:{} };
      unlockedOnly.v58Rivals = { roster:[{ id:'r1', met:false, relationScore:0 }], history:[] };
      unlockedOnly.v58Aspect = { id:'', stage:0, marks:0, awakenedAt:0, used:0 };
      const empty = V6Discovery.migrateLegacy(unlockedOnly);
      return { keys, same:JSON.stringify(first) === JSON.stringify(second), jsonOk, untouched, sources, emptyFound:Object.keys(empty.found) };
    });
    assert(res.keys.join(',') === 'aspect,auction,debate,dungeon,dynasty,rivals,sect,worlds', '旧档八项亲历记录全部迁移为 found', res.keys);
    assert(res.same && res.jsonOk, '迁移幂等且 v6Discovery 保持纯 JSON');
    assert(res.untouched, '迁移旧档不创建 v6Life，也不改写旧 originId / worldSeed');
    assert(Object.values(res.sources).every(Boolean), '每个迁移发现保留可读来源', res.sources);
    assert(res.emptyFound.length === 0, '只有 unlocked=true 而从未接触的旧状态不会被标为已发现', res.emptyFound);
  }

  assert(errors.length === 0, `发现机制 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
