import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Alchemy');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 八张丹方、四种火候、三档丹品、三类丹毒/药抗与两条分支');
  {
    const res = await page.evaluate(() => {
      const rows = V7Alchemy.RECIPES;
      return {
        count:rows.length,
        ids:new Set(rows.map(r => r.id)).size,
        ranks:[...new Set(rows.map(r => r.rank))].sort(),
        fires:[...new Set(rows.map(r => r.fire))],
        complete:rows.every(r => r.name && r.need && Object.keys(r.need).length && r.effect && r.fire),
        fireDefs:V7Alchemy.FIRES.slice(),
        tolerance:V7Alchemy.TOLERANCE_KINDS.slice(),
        branches:V7Alchemy.BRANCHES.slice(),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(rows))) === JSON.stringify(rows)
      };
    });
    assert(res.count >= 8 && res.ids === res.count, `丹方 ${res.count} 张且无重复`);
    assert(res.ranks.join(',') === '1,2,3', '丹品覆盖 1—3 档');
    assert(res.fires.length >= 3 && res.fireDefs.length === 4 && res.tolerance.length === 3 && res.branches.length === 2, '可控火候 4 种、丹毒/药抗 3 类、丹道分支 2 条');
    assert(res.complete && res.jsonOk, '每张丹方都有名称、配比、火候与明确效果，数据为纯 JSON');
  }

  console.log('\n[2] 成丹与炸炉都有真实所得和代价，同 seed 结果可复现');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.hp = 100; s.heartDemon = 0; s.stones = 0; s.bag = { lingcao:4 };
        delete s.v7Alchemy;
        V7Alchemy.learn(s, 'qi');
        return s;
      };
      let win = null, lose = null;
      for (let i = 0; i < 100 && (!win || !lose); i++) {
        const seed = 'alchemy-seed-' + i;
        const s = make(seed);
        const r = V7Alchemy.brew(s, 'qi', '文火');
        const a = V7Alchemy.ensure(s);
        const row = { seed, r, a:JSON.parse(JSON.stringify(a)), hp:s.hp, bag:JSON.parse(JSON.stringify(s.bag)) };
        if (r.ok && !win) win = row;
        if (!r.ok && !lose) lose = row;
      }
      const a1 = make('alchemy-repeat'), a2 = make('alchemy-repeat');
      const r1 = V7Alchemy.brew(a1, 'qi', '文火'), r2 = V7Alchemy.brew(a2, 'qi', '文火');
      return { win, lose, same:JSON.stringify(r1) === JSON.stringify(r2) && JSON.stringify(V7Alchemy.ensure(a1)) === JSON.stringify(V7Alchemy.ensure(a2)) };
    });
    assert(!!res.win && res.win.r.ok && res.win.r.quality >= 1 && res.win.bag.qiPill >= 1 && res.win.a.recipes.qi.crafts === 1, '成丹会产出对应丹品并记录炼制次数');
    assert(!!res.win && res.win.bag.lingcao === 2 && Object.values(res.win.a.tolerance).some(n => n >= 1), '成丹消耗两株灵草并积累一类丹毒/药抗');
    assert(!!res.lose && !res.lose.r.ok && res.lose.hp === 94 && res.lose.bag.lingcao === 2 && res.lose.a.recipes.qi.crafts === 1, '炸炉会损失原料、扣 6 气血并留下失败记录');
    assert(res.same, '同 seed + 同月 + 同配比，成丹/炸炉结果与状态完全可复现');
  }

  console.log('\n[3] 学方、选分支、服用丹药的收益与代价，重复操作受保护');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'alchemy-use'; s.worldMonths = 100; s.ageMonths = 300;
      s.hp = 50; s.heartDemon = 30; s.lifespanBonusYears = 0; s.bag = { healPill:1, qingxinPill:1, yanshouPill:1 };
      delete s.v7Alchemy;
      V7Alchemy.learn(s, 'qi');
      const learnAgain = V7Alchemy.learn(s, 'qi');
      const branch = V7Alchemy.chooseBranch(s, '丹道正途');
      const branchAgain = V7Alchemy.chooseBranch(s, '丹道偏锋');
      const heal = V7Alchemy.use(s, 'heal');
      const qing = V7Alchemy.use(s, 'qingxin');
      const life = V7Alchemy.use(s, 'yanshou');
      const empty = V7Alchemy.use(s, 'heal');
      const a = V7Alchemy.ensure(s);
      return {
        learnAgain:learnAgain.ok, branch:branch.ok, branchAgain:branchAgain.ok,
        heal:heal.ok, qing:qing.ok, life:life.ok, empty:empty.ok,
        hp:s.hp, heart:s.heartDemon, lifeYears:s.lifespanBonusYears,
        branchValue:a.branch, history:a.history.length,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(a))) === JSON.stringify(a)
      };
    });
    assert(!res.learnAgain && res.branch && !res.branchAgain && res.branchValue === '丹道正途', '丹方与丹道分支不能重复选择');
    assert(res.heal && res.hp === 68 && res.qing && res.heart === 24 && res.life && res.lifeYears === 1, '疗伤丹回血、清心丹降心魔、延寿丹增加一年寿元上限');
    assert(!res.empty && res.history <= 30 && res.jsonOk, '没有存丹时服用被保护，历史有上限且保持纯 JSON');
  }

  console.log('\n[4] 诸天灵药可替代洞天灵植，高阶丹有配比与丹劫代价');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'alchemy-sub'; s.worldMonths = 100; s.ageMonths = 300;
      s.hp = 100; s.bag = { lingcao:2, '菩提圣露':1, xuelian:2, chixue:1 };
      delete s.v7Alchemy;
      V7Alchemy.learn(s, 'qingxin');
      const brew = V7Alchemy.brew(s, 'qingxin', '文火');
      const afterSub = { lingcao:s.bag.lingcao, puti:s.bag['菩提圣露'], crafts:s.v7Alchemy.recipes.qingxin.crafts };
      V7Alchemy.learn(s, 'yanshou');
      const hpBefore = s.hp;
      const high = V7Alchemy.brew(s, 'yanshou', '武火');
      const afterHigh = { xuelian:s.bag.xuelian, chixue:s.bag.chixue, crafts:s.v7Alchemy.recipes.yanshou.crafts, hp:s.hp, hpBefore, ok:high.ok };
      const legacy = JSON.parse(JSON.stringify(base));
      legacy.created = true;
      legacy.v7Alchemy = { recipes:{ qi:{ learnedAt:1, crafts:2, best:1 } }, furnace:1, fire:'未知', quality:1, tolerance:{ 丹毒:120, 药抗:-3, 火毒:9 }, branch:'', history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) };
      const oldFirst = legacy.v7Alchemy.history[0].at;
      const a = V7Alchemy.ensure(legacy);
      return { brew:!!brew, afterSub, afterHigh, legacy:{ fire:a.fire, tol:a.tolerance, history:a.history.length, first:a.history[0].at, oldFirst, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(legacy))) === JSON.stringify(legacy) } };
    });
    assert(res.brew && res.afterSub.lingcao === 0 && res.afterSub.puti === 0 && res.afterSub.crafts === 1, '菩提圣露可替代缺失的菩提籽，与洞天灵草一起被真实消耗');
    assert(res.afterHigh.crafts === 1 && res.afterHigh.xuelian === 0 && res.afterHigh.chixue === 0, '延寿丹按高阶配比消耗两份雪莲与一份赤血芝');
    assert(res.afterHigh.ok ? res.afterHigh.hp === res.afterHigh.hpBefore : res.afterHigh.hp === res.afterHigh.hpBefore - 6, '高阶丹成则保留气血，败则承受炸炉反噬');
    assert(res.legacy.fire === '文火' && res.legacy.tol['丹毒'] === 100 && res.legacy.tol['药抗'] === 0 && res.legacy.history === 30 && res.legacy.first > res.legacy.oldFirst, '旧档非法火候回退文火，丹毒/药抗裁剪到 0—100，历史裁剪到 30');
    assert(res.legacy.jsonOk, '丹道旧档迁移后仍为纯 JSON');
  }

  assert(errors.length === 0, `丹道万药 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
