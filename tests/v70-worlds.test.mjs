import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Worlds');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 十三界、三档危险度与独立法则');
  {
    const res = await page.evaluate(() => {
      const rows = V7Cosmos.WORLDS;
      const types = [...new Set(rows.map(w => w.type))];
      return {
        count:rows.length,
        tiers:[...new Set(rows.map(w => w.danger))].sort(),
        laws:new Set(rows.map(w => w.law)).size,
        types,
        complete:rows.every(w => w.law && w.suppress && w.boost && w.exitCost && w.timeFlow > 0 &&
          Array.isArray(w.factions) && w.factions.length && Array.isArray(w.resources) && w.resources.length &&
          Array.isArray(w.events) && w.events.length >= 2 && w.events.length <= 3),
        events:rows.reduce((n, w) => n + w.events.length, 0),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(rows))) === JSON.stringify(rows)
      };
    });
    assert(res.count >= 12, `世界数量 ${res.count}（≥12）`);
    assert(res.tiers.join(',') === '1,2,3', `危险度覆盖三档：${res.tiers.join(',')}`);
    assert(res.laws >= 10 && res.complete, `每个世界都有法则、压制、增益、势力、资源、事件、时间流速与离开代价；独立法则 ${res.laws} 条`);
    assert(res.types.some(t => /修仙/.test(t)) && res.types.some(t => /科技/.test(t)) && res.types.some(t => /魔法/.test(t)) && res.types.some(t => /诡秘/.test(t)), `力量体系覆盖修仙、科技、魔法、诡秘等：${res.types.join('、')}`);
    assert(res.events >= 24 && res.jsonOk, `世界事件共 ${res.events} 个，世界表为纯 JSON`);
  }

  console.log('\n[2] 进入、压制、时间流速与离开代价真实生效且可复现');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const run = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 0; s.hp = 100; s.heartDemon = 0; s.stones = 0; s.lifespanBonusYears = 5;
        delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory;
        const w = V7Cosmos.ensure(s); w.unlocked = true;
        const enter = V7Cosmos.startJourney(s, 'huangquan');
        const afterEnter = { hp:s.hp, heart:s.heartDemon, month:s.worldMonths };
        const pick = V7Cosmos.choose(s, 0);
        const afterPick = { hp:s.hp, heart:s.heartDemon, month:s.worldMonths, step:w.active && w.active.step, gains:pick.gains, costs:pick.costs };
        const leave = V7Cosmos.leave(s);
        return { enterOk:enter.ok, afterEnter, pickOk:pick.ok, afterPick, leaveOk:leave.ok, leaveCosts:leave.costs, life:s.lifespanBonusYears, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(s.v7Cosmos))) === JSON.stringify(s.v7Cosmos) };
      };
      const a = run('world-determinism-a');
      const b = run('world-determinism-a');
      const c = run('world-determinism-b');
      return { a, b, c };
    });
    assert(res.a.enterOk && res.a.afterEnter.hp < 100 && res.a.afterEnter.heart > 0, `低境界进入高危幽冥界会被压制：气血 ${res.a.afterEnter.hp}、心魔 ${res.a.afterEnter.heart}`);
    assert(res.a.pickOk && res.a.afterPick.month > 100 && res.a.afterPick.step === 1, `世界事件推进 ${res.a.afterPick.month - 100} 个月并走完第一站`);
    assert(res.a.leaveOk && res.a.leaveCosts.some(x => /折寿一年/.test(x)) && res.a.life === 4, '离开幽冥黄泉界会真实折损一年寿元');
    assert(JSON.stringify(res.a.afterPick) === JSON.stringify(res.b.afterPick), '同 seed + 同状态 + 同选择得到完全相同的世界事件结果');
    assert(JSON.stringify(res.a.afterPick) !== JSON.stringify(res.c.afterPick), '不同 seed 的世界事件结果不同');
    assert(res.a.jsonOk, 'v7Cosmos 保持纯 JSON');
  }

  console.log('\n[3] visited 记录完整，历史与路线有上限，诸天资源可回流神兵');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      let found = null;
      for (let i = 0; i < 40 && !found; i++) {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = 'world-good-' + i; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 10; s.hp = 100; s.heartDemon = 0; s.stones = 0;
        delete s.v7Cosmos; delete s.v7Armory;
        const w = V7Cosmos.ensure(s); w.unlocked = true;
        V7Cosmos.startJourney(s, 'qingming');
        const pick = V7Cosmos.choose(s, 0);
        if (pick.ok && pick.gains.some(g => /界域资源/.test(g))) found = { s, w, pick };
      }
      if (!found) return { ok:false };
      const visited = found.w.visited.qingming;
      const matBefore = 0;
      const arm = V7Armory.ensure(found.s);
      const armIron = arm.materials.iron || 0;

      const s2 = JSON.parse(JSON.stringify(base));
      s2.created = true; s2.mortalV4 = true; s2.worldSeed = 'world-cap'; s2.worldMonths = 100; s2.ageMonths = 300; s2.realm = 10; s2.hp = 100;
      delete s2.v7Cosmos;
      const w2 = V7Cosmos.ensure(s2); w2.unlocked = true;
      for (let i = 0; i < 40; i++) { V7Cosmos.startJourney(s2, 'qingming'); V7Cosmos.leave(s2); s2.worldMonths++; }
      for (const wd of V7Cosmos.WORLDS) { V7Cosmos.startJourney(s2, wd.id); V7Cosmos.leave(s2); s2.worldMonths++; }
      return {
        ok:true,
        resources:visited.resources,
        law:visited.law,
        identity:visited.identity,
        reputation:visited.reputation,
        bag:found.s.bag['青冥剑髓'] || 0,
        armIron,
        history:w2.history.length,
        routes:w2.routes.length,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(w2))) === JSON.stringify(w2)
      };
    });
    assert(res.ok && Object.values(res.resources || {}).some(n => n > 0), '首次到达记录当地身份、声望、已知法则与所得资源', res.resources);
    assert(res.ok && res.law && res.identity && res.reputation > 0 && res.bag >= 1, '界域资源进入背包，visited 同步声望与身份');
    assert(res.ok && res.armIron >= 1, `诸天穿行所得器材流入极道神兵：寒铁 ${res.armIron}`);
    assert(res.ok && res.history <= 30 && res.routes <= 12, `history=${res.history}（≤30）、routes=${res.routes}（≤12）`);
    assert(res.ok && res.jsonOk, '上限裁剪后状态仍为纯 JSON');
  }

  console.log('\n[4] 未发现前不渲染；完成真实剧情选择后才出现界门入口');
  {
    const res = await page.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 80));
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.ageMonths = 240; s.worldMonths = 220;
      s.unlock40 = Object.assign({}, s.unlock40 || {}, { travel:{ at:1, via:'测试' } });
      s.v55Story = s.v55Story || {};
      s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
      s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.seq = 0;
      s.v55Story.sagaLog = { acts:[{ id:'worlds-act', act:0, at:200 }], endings:[] };
      s.v6Discovery = { found:{}, introduced:{} };
      delete s.v7Cosmos; delete s.v58Worlds;
      state = s;
      currentTab = 'renjian';
      if (typeof closeModal === 'function') closeModal();
      renderGame();
      await wait();
      V6UI.injectPageExtras();
      const before = {
        found:V6Discovery.isFound(state, 'worlds'),
        panel:V7Cosmos.panelHtml(state),
        buttons:[...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open),
        text:document.getElementById('appMain')?.innerText || ''
      };
      const storyId = V6Narrative.trigger(state, 'worlds');
      const scene = V34Destiny.currentScene();
      const choiceCount = scene ? scene.choices.length : 0;
      const run = scene && scene.choices[0] ? scene.choices[0].run() : null;
      const after = {
        found:V6Discovery.isFound(state, 'worlds'),
        panel:!!V7Cosmos.panelHtml(state),
        unlocked:!!(state.v7Cosmos && state.v7Cosmos.unlocked),
        visited:!!(state.v7Cosmos && Object.keys(state.v7Cosmos.visited || {}).length),
        runText:run && run.text
      };
      if (state.mingTu) { state.mingTu.active = null; state.mingTu.queue = []; state.mingTu.lastResult = null; }
      state.v55Story.pending = [];
      renderGame();
      await wait();
      V6UI.injectPageExtras();
      const buttons = [...document.querySelectorAll('[data-v6open]')].map(x => x.dataset.v6open);
      return { before, storyId, choiceCount, after, buttons, text:document.getElementById('appMain')?.innerText || '' };
    });
    assert(!res.before.found && res.before.panel === '' && !res.before.buttons.includes('worlds') && !res.before.text.includes('诸天界门'), '未发现时 panelHtml 为空，页面不渲染界门入口或锁定占位');
    assert(/v6_gate_encounter/.test(String(res.storyId)) && res.choiceCount === 2 && !!res.after.runText, '界门由两选一的真实剧情发现');
    assert(res.after.found && res.after.unlocked && res.after.visited && res.after.panel, '做出选择后界门开启、完成首段穿行并解锁面板');
    assert(res.buttons.includes('worlds') && res.text.includes('诸天界门'), '发现后只新增诸天界门入口，且不新增底栏页签');
  }

  console.log('\n[5] 旧档惰性补齐，不丢失已有 v7Cosmos 记录');
  {
    const res = await page.evaluate(() => {
      const legacy = {
        created:true, worldSeed:'legacy-cosmos', worldMonths:200, ageMonths:300,
        v7Cosmos:{ currentWorldId:'xingxu', visited:{ xingxu:{ firstAt:180, lastAt:200, visits:2 } }, routes:['xingxu'], localIdentity:{}, worldFlags:{}, history:[{ kind:'enter', worldId:'xingxu', at:180 }], unlocked:true }
      };
      const before = JSON.stringify(legacy.v7Cosmos.history);
      const w = V7Cosmos.ensure(legacy);
      const migrated = V6Discovery.migrateLegacy(legacy);
      return {
        law:w.visited.xingxu.law,
        resources:w.visited.xingxu.resources,
        historySame:JSON.stringify(w.history) === before,
        found:!!migrated.found.worlds,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(legacy))) === JSON.stringify(legacy)
      };
    });
    assert(!!res.law && !!res.resources && res.historySame, '旧 v7Cosmos 缺失的 visited 字段按默认补齐，原历史不改写');
    assert(res.found && res.jsonOk, '旧穿行记录会迁移为已发现，并保持纯 JSON');
  }

  assert(errors.length === 0, `诸天界门 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
