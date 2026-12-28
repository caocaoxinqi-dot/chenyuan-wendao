import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Dao');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 八部帝经、层数、双分支与主动/被动神通');
  {
    const res = await page.evaluate(() => {
      const rows = V7Dao.SCRIPTURES;
      return {
        count:rows.length,
        ids:rows.map(x => x.id),
        layers:rows.every(x => x.layers >= 3 && x.layers <= 5),
        branches:rows.every(x => x.branches.length === 2),
        powers:rows.every(x => x.passive && x.active && x.need && x.clash && x.resonance.length),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(rows))) === JSON.stringify(rows)
      };
    });
    assert(res.count >= 8 && new Set(res.ids).size === res.count, `帝经 ${res.count} 部且无重复`);
    assert(res.layers && res.branches && res.powers, '每部帝经有 3—5 层、2 个分支、1 个被动与 1 个主动神通');
    assert(res.jsonOk, '帝经数据为纯 JSON');
  }

  console.log('\n[2] 学习、分支、道痕、重复触发保护与状态上限');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 5; s.stones = 200; s.karma = Object.assign({}, s.karma || {}, { insight:60 });
        delete s.v7Dao;
        V55Story.setCausal(s, 'dao-c1', '帝诏旧因', '第一次读懂帝诏。', 'test');
        V55Story.setCausal(s, 'dao-c2', '旧炉余火', '旧炉留下的因果。', 'test');
        return s;
      };
      const run = seed => {
        const s = make(seed);
        const d = V7Dao.ensure(s);
        const learn = V7Dao.learn(s, 'xingchen');
        const again = V7Dao.learn(s, 'xingchen');
        const branch = V7Dao.branch(s, 'xingchen', '引星');
        const branchAgain = V7Dao.branch(s, 'xingchen', '摘星');
        const beforeStones = s.stones;
        const i1 = V7Dao.insight(s, 'xingchen');
        const i2 = V7Dao.insight(s, 'xingchen');
        const i3 = V7Dao.insight(s, 'xingchen');
        return {
          learn:learn.ok, again:again.ok, branch:branch.ok, branchAgain:branchAgain.ok,
          beforeStones, afterStones:s.stones,
          i1:i1.ok, i2:i2.ok, i3:i3.ok,
          layer:d.scriptures.xingchen.layer, branchValue:d.scriptures.xingchen.branch,
          insights:d.insights, resonance:d.resonance.slice(),
          history:d.history.length,
          jsonOk:JSON.stringify(JSON.parse(JSON.stringify(d))) === JSON.stringify(d)
        };
      };
      const a = run('dao-seed-a'), b = run('dao-seed-a'), c = run('dao-seed-b');
      const legacy = JSON.parse(JSON.stringify(make('dao-legacy')));
      legacy.v7Dao = { scriptures:{ xingchen:{ layer:1, branch:'引星', marks:0 } }, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) };
      const oldHistory = legacy.v7Dao.history[0].at;
      const ensured = V7Dao.ensure(legacy);
      return { a, b, c, legacy:{ history:ensured.history.length, first:ensured.history[0].at, oldHistory, insight:ensured.insights, tree:ensured.daoTree.length, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(legacy))) === JSON.stringify(legacy) } };
    });
    assert(res.a.learn && !res.a.again && res.a.branch && !res.a.branchAgain, '学习与分支只能成功一次，重复触发不重复记账');
    assert(res.a.afterStones === res.a.beforeStones - 40 && res.a.i1 && res.a.i2 && res.a.i3 && res.a.layer === 2, '三次推演随层数递增共耗 40 灵石，并借分支道痕把星斗经推至第 2 层');
    assert(res.a.insights === 3 && res.a.branchValue === '引星' && res.a.resonance.includes('xingxu'), '道痕、分支与星墟共鸣被写入状态');
    assert(JSON.stringify(res.a) === JSON.stringify(res.b) && res.c.learn && res.c.layer === 2, '同 seed 同状态结果可复现，不同 seed 也能独立完成同一套参悟流程');
    assert(res.a.jsonOk && res.a.history <= 30, '帝经历史有上限且保持纯 JSON');
    assert(res.legacy.history === 30 && res.legacy.first > res.legacy.oldHistory && res.legacy.insight === 0 && res.legacy.tree === 0 && res.legacy.jsonOk, '旧档缺失字段惰性补齐，40 条旧历史裁剪到 30 且保留最近记录');
  }

  console.log('\n[3] 帝经相斥、反噬与诸天世界共鸣');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'dao-clash'; s.worldMonths = 100; s.ageMonths = 300;
      s.realm = 6; s.stones = 300; s.karma = Object.assign({}, s.karma || {}, { insight:100 });
      delete s.v7Dao; delete s.v7Cosmos;
      V55Story.setCausal(s, 'dao-x1', '旧因一', '旧因。', 'test');
      V55Story.setCausal(s, 'dao-x2', '旧因二', '旧因。', 'test');
      const first = V7Dao.learn(s, 'taichu');
      const clash = V7Dao.learn(s, 'chaos');
      const d = V7Dao.ensure(s);

      const world = JSON.parse(JSON.stringify(base));
      world.created = true; world.mortalV4 = true; world.worldSeed = 'dao-world'; world.worldMonths = 100; world.ageMonths = 300;
      world.realm = 10; world.hp = 100; world.heartDemon = 0; world.stones = 0;
      world.karma = Object.assign({}, world.karma || {}, { insight:100 });
      delete world.v7Dao; delete world.v7Cosmos;
      V55Story.setCausal(world, 'dao-w1', '旧因一', '旧因。', 'test');
      V55Story.setCausal(world, 'dao-w2', '旧因二', '旧因。', 'test');
      V7Dao.learn(world, 'chaos');
      const w = V7Cosmos.ensure(world); w.unlocked = true;
      const enter = V7Cosmos.startJourney(world, 'xingxu');

      let backlash = null;
      for (let m = 1; m <= 300 && !backlash; m++) {
        const t = JSON.parse(JSON.stringify(base));
        t.created = true; t.mortalV4 = true; t.worldSeed = 'dao-backlash'; t.worldMonths = m; t.ageMonths = 300;
        t.heartDemon = 0;
        t.v7Dao = { scriptures:{ taichu:{ layer:1, branch:'', marks:0 }, chaos:{ layer:1, branch:'', marks:0 } }, insights:0, daoTree:[], resonance:['taichu','xingxu','honghuang'], backlash:0, history:[] };
        V7Dao.tick(t);
        if (t.v7Dao.backlash > 0 && t.heartDemon > 0) backlash = { month:m, backlash:t.v7Dao.backlash, heart:t.heartDemon, history:t.v7Dao.history.length };
      }
      return { first:first.ok, clash:clash.ok, clashMsg:clash.msg, hasChaos:!!d.scriptures.chaos, enter:enter.ok, boost:enter.gains.some(g => /界域共鸣/.test(g)), backlash };
    });
    assert(res.first && !res.clash && !res.hasChaos && /相斥/.test(res.clashMsg), '太初帝经与混沌开天经互相排斥，不能同时无代价兼修');
    assert(res.enter && res.boost, '已修混沌开天经者进入星墟残界会触发界域共鸣、收益翻倍');
    assert(!!res.backlash && res.backlash.heart >= 2 && res.backlash.history >= 1, `旧档中并存的相斥帝经在月度推进时会反噬（第 ${res.backlash && res.backlash.month} 月）`);
  }

  assert(errors.length === 0, `帝经神通 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
