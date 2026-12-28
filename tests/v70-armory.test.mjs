import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Armory');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 六类神兵、四档材料与三阶段');
  {
    const res = await page.evaluate(() => ({
      weapons:V7Armory.WEAPONS.length,
      kinds:new Set(V7Armory.WEAPONS.map(w => w.id)).size,
      materials:V7Armory.MATERIALS.length,
      tiers:[...new Set(V7Armory.MATERIALS.map(m => m.tier))].sort(),
      stages:V7Armory.STAGES.slice(),
      jsonOk:JSON.stringify(JSON.parse(JSON.stringify({ w:V7Armory.WEAPONS, m:V7Armory.MATERIALS, s:V7Armory.STAGES }))) === JSON.stringify({ w:V7Armory.WEAPONS, m:V7Armory.MATERIALS, s:V7Armory.STAGES })
    }));
    assert(res.weapons >= 6 && res.kinds === res.weapons, `兵刃/法器 ${res.weapons} 类且无重复`);
    assert(res.materials === 4 && res.tiers.join(',') === '1,2,3,4', '材料覆盖四档');
    assert(res.stages.join(',') === '开炉,祭炼,渡劫' && res.jsonOk, '锻造分三阶段且数据为纯 JSON');
  }

  console.log('\n[2] 开炉成功与失败都有真实所得和代价，结果可复现');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, month) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = month || 100; s.ageMonths = 300;
        s.stones = 100; s.heartDemon = 0; s.hp = 100;
        delete s.v7Armory;
        const a = V7Armory.ensure(s); a.materials.iron = 3;
        return s;
      };
      let success = null, failure = null;
      for (let i = 0; i < 80 && (!success || !failure); i++) {
        const s = make('armory-seed-' + i, 100);
        const a = V7Armory.ensure(s);
        const r = V7Armory.forge(s, 'sword', 'iron');
        if (r.ok && !success) success = { seed:'armory-seed-' + i, r, a:JSON.parse(JSON.stringify(a)) };
        if (!r.ok && !failure) failure = { seed:'armory-seed-' + i, r, a:JSON.parse(JSON.stringify(a)), heart:s.heartDemon };
      }
      const d1 = make('armory-repeat', 100), d2 = make('armory-repeat', 100);
      const r1 = V7Armory.forge(d1, 'blade', 'iron'), r2 = V7Armory.forge(d2, 'blade', 'iron');
      const guardState = make('armory-guard', 100);
      const ga = V7Armory.ensure(guardState); ga.forgeStage = 3; ga.materials.iron = 2;
      const guard = V7Armory.forge(guardState, 'sword', 'iron');
      return {
        success, failure,
        same:r1.ok === r2.ok && JSON.stringify(V7Armory.ensure(d1)) === JSON.stringify(V7Armory.ensure(d2)),
        guard:{ ok:guard.ok, msg:guard.msg, materials:ga.materials.iron }
      };
    });
    assert(!!res.success && res.success.r.ok && res.success.a.forgeStage === 1 && res.success.a.spirit && res.success.a.affinity === 5 && res.success.a.materials.iron === 2, '开炉成功推进一阶段、唤醒器灵、提升亲和并消耗一份材料');
    assert(!!res.failure && !res.failure.r.ok && res.failure.a.scars === 1 && res.failure.a.materials.iron === 2 && res.failure.heart >= 2, '开炉失败会裂器、失材并反噬心魔，不会只成功加数值');
    assert(res.same, '同 seed + 同月 + 同选择，开炉结果与状态完全可复现');
    assert(!res.guard.ok && /已经成形/.test(res.guard.msg) && res.guard.materials === 2, '三阶段完成后重复开炉被保护，不再消耗材料');
  }

  console.log('\n[3] 祭炼、渡劫成功与失败、历史上限');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 120; s.ageMonths = 300;
        s.stones = 200; s.heartDemon = 0;
        s.v7Armory = { blueprints:{ sword:{ kind:'sword', materialId:'iron', stage:2 } }, materials:{ iron:1 }, forgeStage:2, spirit:{ name:'青锋', affinity:5 }, affinity:5, scars:0, history:[] };
        return s;
      };
      const temperState = make('armory-temper');
      const temper = V7Armory.temper(temperState);
      const ta = V7Armory.ensure(temperState);
      let win = null, lose = null;
      for (let i = 0; i < 80 && (!win || !lose); i++) {
        const s = make('armory-trib-' + i);
        const r = V7Armory.tribulation(s);
        if (r.ok && !win) win = { r, a:JSON.parse(JSON.stringify(V7Armory.ensure(s))) };
        if (!r.ok && !lose) lose = { r, a:JSON.parse(JSON.stringify(V7Armory.ensure(s))), heart:s.heartDemon };
      }
      const legacy = { created:true, v7Armory:{ blueprints:{}, materials:{ iron:2 }, forgeStage:1, spirit:null, affinity:3, scars:0, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) } };
      const oldFirst = legacy.v7Armory.history[0].at;
      const le = V7Armory.ensure(legacy);
      return { temper, temperStones:temperState.stones, affinity:ta.affinity, spirit:ta.spirit && ta.spirit.affinity, win, lose, legacy:{ history:le.history.length, first:le.history[0].at, oldFirst, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(legacy))) === JSON.stringify(legacy) } };
    });
    assert(res.temper.ok && res.temperStones === 140 && res.affinity === 15 && res.spirit === 15, '祭炼按阶段消耗 60 灵石，并同步提升神兵与器灵亲和');
    assert(!!res.win && res.win.r.ok && res.win.a.forgeStage === 3, '渡劫成功把神兵推进到最终阶段');
    assert(!!res.lose && !res.lose.r.ok && res.lose.a.scars === 1 && res.lose.heart >= 3 && res.lose.a.forgeStage === 2, '渡劫失败会留下裂痕并反噬心魔');
    assert(res.legacy.history === 30 && res.legacy.first > res.legacy.oldFirst && res.legacy.jsonOk, '旧档缺失字段补齐，历史裁剪到 30 条并保持纯 JSON');
  }

  console.log('\n[4] 诸天所得灵材可真正用于本命器开炉');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      let hit = null;
      for (let i = 0; i < 80 && !hit; i++) {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = 'armory-world-' + i; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 10; s.hp = 100; s.heartDemon = 0; s.stones = 0;
        delete s.v7Cosmos; delete s.v7Armory;
        const w = V7Cosmos.ensure(s); w.unlocked = true;
        V7Cosmos.startJourney(s, 'wudao');
        const pick = V7Cosmos.choose(s, 0);
        const a = V7Armory.ensure(s);
        if (pick.ok && pick.gains.some(g => /界域资源/.test(g)) && (a.materials.dragon || 0) >= 1) {
          const before = a.materials.dragon;
          const forge = V7Armory.forge(s, 'blade', 'dragon');
          if (forge.ok) hit = { before, after:a.materials.dragon, stage:a.forgeStage, gain:pick.gains };
        }
      }
      return { hit };
    });
    assert(!!res.hit && res.hit.before >= 1 && res.hit.after === res.hit.before - 1 && res.hit.stage === 1, '武道天阶所得龙纹铁骨进入神兵材料，并成功炼成第一阶本命器');
  }

  assert(errors.length === 0, `极道神兵 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
