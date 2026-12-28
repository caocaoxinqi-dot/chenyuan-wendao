import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Dungeon');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 三层、6—8 节点、2—3 关键选择、机关、守宫兽与遗物');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 30; s.ageMonths = 360;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Dungeon;
        return s;
      };
      const a = make('dng-seed-a'), b = make('dng-seed-a'), c = make('dng-seed-b');
      const d = V6Dungeon.ensure(a);
      const fresh = !!(d && d.activeRun === null && Array.isArray(d.history) && d.history.length === 0 && typeof d.codex === 'object');
      const st = V6Dungeon.start(a, { entrance:'outer' });
      const run = st.run;
      const kinds = run.nodes.map(n => n.kind);
      const floors = [...new Set(run.nodes.map(n => n.floor))].sort();
      V6Dungeon.start(b, { entrance:'outer' });
      V6Dungeon.start(c, { entrance:'inner' });
      const rb = b.v6Dungeon.activeRun, rc = c.v6Dungeon.activeRun;
      return {
        fresh,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(a.v6Dungeon))) === JSON.stringify(a.v6Dungeon),
        nodes:run.nodes.length, keyChoices:run.keyChoices, choiceNodes:kinds.filter(k => k === 'choice').length,
        hazard:kinds.filter(k => k === 'hazard').length, guardian:kinds[kinds.length - 1] === 'guardian',
        floors:floors.join(','), optionsOk:run.nodes.every(n => Array.isArray(n.options) && n.options.length === 2),
        relic:!!(run.relic && run.relic.id && run.relic.name && run.relic.text),
        hazardDef:!!(run.hazard && run.hazard.id && run.hazard.title && run.hazard.text),
        same:JSON.stringify(run.nodes) === JSON.stringify(rb.nodes) && run.id === rb.id,
        diffEntrance:run.id !== rc.id && JSON.stringify(run.nodes) !== JSON.stringify(rc.nodes)
      };
    });
    assert(res.fresh && res.jsonOk, 'v6Dungeon 惰性生成 activeRun/history/codex，且为纯 JSON');
    assert(res.nodes >= 6 && res.nodes <= 8, `每次探索 6—8 个节点：${res.nodes}`);
    assert(res.floors === '0,1,2', `节点覆盖三层：${res.floors}`);
    assert(res.keyChoices >= 2 && res.keyChoices <= 3 && res.choiceNodes === res.keyChoices, '关键选择 2—3 次，且与选择节点数量一致', { key:res.keyChoices, nodes:res.choiceNodes });
    assert(res.hazard >= 1 && res.guardian && res.optionsOk, '包含机关威胁、守宫兽与每节点两条选择');
    assert(res.relic && res.hazardDef, '包含可带走的遗物与机关环境定义');
    assert(res.same && res.diffEntrance, '同 seed/月/入口/上次选择布局一致，不同入口生成不同路线');
  }

  console.log('\n[2] 中途退出再进不刷新；完成后推进 1—2 月并同时产生所得与代价');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.stones = 100; s.hp = 80; s.heartDemon = 10;
      s.bag = Object.assign({}, s.bag || {}, { jade:0 });
      s.v6Life = { seed:'dng-flow-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('dng-flow-a', 1) };
      delete s.v6Dungeon;
      s.v55Story = V55Story.ensureStory(s);
      s.v55Story.pending = []; s.v55Story.scheduled = []; s.v55Story.causal = {}; s.v55Story.echoed = {};
      state = s;
      const st1 = V6Dungeon.start(s, { entrance:'outer' });
      const runId = st1.run.id, nodesJson = JSON.stringify(st1.run.nodes);
      const st2 = V6Dungeon.start(s, { entrance:'outer' });
      const resumed = st2.resumed === true && st2.run.id === runId && JSON.stringify(st2.run.nodes) === nodesJson;
      const hp0 = s.hp, heart0 = s.heartDemon, jade0 = s.bag.jade;
      let guard = 0, last = null;
      while(s.v6Dungeon.activeRun && guard++ < 20) last = V6Dungeon.resolve(s, guard % 2);
      const row = s.v6Dungeon.history[0];
      const months = s.worldMonths - 30;
      const afterResolve = V6Dungeon.resolve(s, 0);
      const st3 = V6Dungeon.start(s, { entrance:'outer' });
      const newRunDifferent = st3.run.id !== runId && JSON.stringify(st3.run.nodes) !== nodesJson;
      const echoRow = s.v55Story.scheduled.find(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === 'v6_dungeon_outer');
      state = original;
      return {
        resumed, done:last && last.done === true, months,
        gains:row && row.gains.length, costs:row && row.costs.length,
        hpCost:s.hp < hp0 || s.heartDemon > heart0, jadeGain:s.bag.jade === jade0 + 1,
        history:s.v6Dungeon.history.length, visits:s.v6Dungeon.codex.outer && s.v6Dungeon.codex.outer.visits,
        cleared:s.v6Dungeon.codex.outer && s.v6Dungeon.codex.outer.cleared,
        best:s.v6Dungeon.codex.outer && s.v6Dungeon.codex.outer.best,
        afterResolveOk:afterResolve && afterResolve.ok === false,
        newRunDifferent,
        causal:!!(s.v55Story.causal.v6_dungeon_outer),
        echoWait:echoRow ? echoRow.atMonth - s.worldMonths : -1
      };
    });
    assert(res.resumed, '同一次探索中途退出再进恢复同一布局');
    assert(res.done && res.months >= 1 && res.months <= 2, `完成探索推进 1—2 个月：${res.months}`);
    assert(res.gains >= 3 && res.costs >= 2, `结果同时包含所得与代价（所得 ${res.gains} 项，代价 ${res.costs} 项）`);
    assert(res.hpCost && res.jadeGain, '遗物与材料实际入账，伤势或心魔实际扣除');
    assert(res.history === 1 && res.visits === 1 && res.cleared === 1 && res.best >= 6, '历史与地宫认知记录本次路线');
    assert(res.afterResolveOk, '探索完成后重复 resolve 被拒绝');
    assert(res.newRunDifferent, '完成后的新一次探索才重新生成布局');
    assert(res.causal && res.echoWait >= 3 && res.echoWait <= 8, `秘境结果排入 3—8 月回响：${res.echoWait} 月`);
  }

  console.log('\n[3] history 上限 20 与旧档惰性兼容');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 5; s.ageMonths = 300;
      s.v6Life = { seed:'dng-cap', generation:1, profileVersion:1, profile:V6Origin.profileFor('dng-cap', 1) };
      delete s.v6Dungeon;
      s.v55Story = V55Story.ensureStory(s);
      s.v55Story.pending = []; s.v55Story.scheduled = []; s.v55Story.causal = {}; s.v55Story.echoed = {};
      state = s;
      const origAdvance = V3.advanceWorldTime;
      V3.advanceWorldTime = function(m){ const n = Math.max(1, Number(m) || 1); s.worldMonths += n; s.ageMonths += n; return { elapsedMonths:n }; };
      let ok = true;
      for(let i = 0; i < 22 && ok; i++){
        const st = V6Dungeon.start(s, { entrance:'outer' });
        if(!st || !st.ok) { ok = false; break; }
        let guard = 0;
        while(s.v6Dungeon.activeRun && guard++ < 20){
          const r = V6Dungeon.resolve(s, guard % 2);
          if(!r || r.ok === false) { ok = false; break; }
        }
      }
      V3.advanceWorldTime = origAdvance;
      const capped = s.v6Dungeon.history.length;
      const visits = s.v6Dungeon.codex.outer.visits;
      const legacy = JSON.parse(JSON.stringify(original));
      legacy.created = true;
      delete legacy.v6Dungeon; delete legacy.v6Discovery;
      const beforeFound = V6Discovery.isFound(legacy, 'dungeon');
      const panelBefore = V6Dungeon.panelHtml(legacy);
      const ensured = V6Dungeon.ensure(legacy);
      const afterFound = V6Discovery.isFound(legacy, 'dungeon');
      const legacy2 = JSON.parse(JSON.stringify(original));
      legacy2.created = true;
      legacy2.v6Dungeon = { history:Array.from({ length:30 }, (_, i) => ({ id:'h' + i })), codex:{ outer:{ visits:3, cleared:2, best:8, relic:'旧物' } }, activeRun:{ nodes:[] } };
      const e2 = V6Dungeon.ensure(legacy2);
      state = original;
      return {
        ok, capped, visits,
        legacyDefaults:!!ensured && ensured.activeRun === null && Array.isArray(ensured.history),
        beforeFound, afterFound, panelBefore,
        legacyHistory:e2.history.length, legacyVisits:e2.codex.outer.visits, badRun:e2.activeRun === null
      };
    });
    assert(res.ok && res.capped === 20 && res.visits === 22, '连续 22 次探索后 history 只保留最近 20 条，认知累计不丢', { ok:res.ok, cap:res.capped, visits:res.visits });
    assert(res.legacyDefaults && res.beforeFound === false && res.afterFound === false && res.panelBefore === '', '旧档惰性生成 v6Dungeon，不自动标记为已发现，未发现时面板为空');
    assert(res.legacyHistory === 20 && res.legacyVisits === 3 && res.badRun, '旧档历史裁剪到 20 条、保留认知，并清理无效 activeRun');
  }

  console.log('\n[4] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v6_dungeon.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_dungeon.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `秘境专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
