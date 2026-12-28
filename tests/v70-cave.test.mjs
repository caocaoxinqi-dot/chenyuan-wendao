import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V70Cave');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 灵植、灵宠、设施、住民与六块灵田');
  {
    const res = await page.evaluate(() => ({
      plants:V7Cave.PLANTS.length,
      plantIds:new Set(V7Cave.PLANTS.map(x => x.id)).size,
      beasts:V7Cave.BEASTS.length,
      facilities:V7Cave.FACILITIES.length,
      residents:V7Cave.RESIDENTS.length,
      jsonOk:JSON.stringify(JSON.parse(JSON.stringify({ p:V7Cave.PLANTS, b:V7Cave.BEASTS, f:V7Cave.FACILITIES, r:V7Cave.RESIDENTS }))) === JSON.stringify({ p:V7Cave.PLANTS, b:V7Cave.BEASTS, f:V7Cave.FACILITIES, r:V7Cave.RESIDENTS })
    }));
    assert(res.plants >= 4 && res.plantIds === res.plants, '至少 4 种灵植且无重复');
    assert(res.beasts >= 4 && res.facilities >= 3 && res.residents >= 3, '至少 4 种灵宠、3 类设施、3 名可招募住民');
    assert(res.jsonOk, '洞天数据为纯 JSON');
  }

  console.log('\n[2] 世界气候改变成熟周期，灵脉选址可复现');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = (seed, worldId) => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300; s.stones = 200;
        delete s.v7Cave;
        V7Cave.open(s, worldId);
        return s;
      };
      const a1 = make('cave-seed-a', 'shikong'), a2 = make('cave-seed-a', 'shikong'), b = make('cave-seed-b', 'shikong');
      const q = make('cave-seed-a', 'qingming'), x = make('cave-seed-a', 'xingxu'), h = make('cave-seed-a', 'haiyang');
      return {
        same:V7Cave.ensure(a1).spiritVein === V7Cave.ensure(a2).spiritVein,
        diff:V7Cave.ensure(a1).spiritVein !== V7Cave.ensure(b).spiritVein,
        climates:[V7Cave.climateOf('shikong').name, V7Cave.climateOf('qingming').name, V7Cave.climateOf('xingxu').name, V7Cave.climateOf('haiyang').name],
        grows:{ shikong:V7Cave.growMonths('shikong', 'lingcao'), qingming:V7Cave.growMonths('qingming', 'lingcao'), xingxu:V7Cave.growMonths('xingxu', 'lingcao'), haiyang:V7Cave.growMonths('haiyang', 'xuelian') },
        vein:a1.v7Cave.spiritVein
      };
    });
    assert(res.same && res.diff, '同 seed 同世界灵脉选址可复现，不同 seed 灵脉不同');
    assert(new Set(res.climates).size === 4 && res.grows.shikong < res.grows.qingming && res.grows.xingxu > res.grows.qingming, `不同世界气候与成熟周期不同：时空 ${res.grows.shikong} 月、青冥 ${res.grows.qingming} 月、星墟 ${res.grows.xingxu} 月`);
    assert(res.grows.haiyang === 2 && res.vein >= 1, '深海气候让雪莲成熟更快，灵脉值落在合法区间');
  }

  console.log('\n[3] 开垦、生长、收获、灵宠、住民、设施都有成本与收益');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'cave-flow'; s.worldMonths = 100; s.ageMonths = 300; s.stones = 400;
      delete s.v7Cave; delete s.v7Alchemy;
      V7Cave.open(s, 'shikong');
      const c = V7Cave.ensure(s);
      const plant = V7Cave.plant(s, 0, 'lingcao');
      const early = V7Cave.harvest(s, 0);
      s.worldMonths = 101;
      V7Cave.tick(s);
      const ready = !!c.plots[0] && c.plots[0].ready;
      const harvest = V7Cave.harvest(s, 0);
      const afterHarvest = s.bag.lingcao || 0;
      const second = V7Cave.harvest(s, 0);
      const stonesBeforeTame = s.stones;
      const tame = V7Cave.tame(s, 'fox');
      const stonesAfterTame = s.stones;
      const tameAgain = V7Cave.tame(s, 'fox');
      const recruit = V7Cave.recruit(s, 'zhou');
      const build = V7Cave.build(s, 'huhun');
      const buildAgain = V7Cave.build(s, 'huhun');
      return {
        plant:plant.ok, early:early.ok, ready, harvest:harvest.ok, afterHarvest, second:second.ok,
        tame:tame.ok, tameAgain:tameAgain.ok, tameCost:stonesBeforeTame - stonesAfterTame, recruit:recruit.ok,
        beasts:c.beasts.length, residents:c.residents.length, facilities:c.facilities.length,
        defense:c.defense, build:build.ok, buildAgain:buildAgain.ok,
        history:c.history.length,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(c))) === JSON.stringify(c)
      };
    });
    assert(res.plant && !res.early && res.ready && res.harvest && res.afterHarvest >= 2 && !res.second, '种下灵草需等待气候成熟，成熟后只可收获一次');
    assert(res.tame && !res.tameAgain && res.tameCost === 60 && res.beasts === 1, '驯养灵宠消耗 60 灵石，重复驯养被保护');
    assert(res.recruit && res.build && !res.buildAgain && res.facilities === 1 && res.defense === 2, '住民入住、护山大阵建成并提高防御，重复建造被保护');
    assert(res.history <= 30 && res.jsonOk, '洞天历史有上限且保持纯 JSON');
  }

  console.log('\n[4] 灾害会损耗灵脉，防御能降低风险；状态数组有上限');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      let hit = null;
      for (let i = 0; i < 300 && !hit; i++) {
        const make = defense => {
          const s = JSON.parse(JSON.stringify(base));
          s.created = true; s.mortalV4 = true; s.worldSeed = 'cave-disaster-' + i; s.worldMonths = 100; s.ageMonths = 300;
          s.v7Cave = { worldId:'xingxu', spiritVein:5, plots:[], beasts:[], residents:[], facilities:[], defense, history:[] };
          return s;
        };
        const weak = make(1), strong = make(3);
        V7Cave.tick(weak); V7Cave.tick(strong);
        if (weak.v7Cave.spiritVein < 5 && strong.v7Cave.spiritVein === 5) hit = { weak:weak.v7Cave.spiritVein, strong:strong.v7Cave.spiritVein, weakHistory:weak.v7Cave.history.length };
      }
      const legacy = JSON.parse(JSON.stringify(base));
      legacy.created = true;
      legacy.v7Cave = { worldId:'qingming', spiritVein:2, plots:Array.from({ length:8 }, () => ({ plantId:'lingcao' })), beasts:Array.from({ length:6 }, (_, i) => ({ id:'b' + i })), residents:Array.from({ length:5 }, (_, i) => ({ id:'r' + i })), facilities:[], defense:1, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) };
      const oldFirst = legacy.v7Cave.history[0].at;
      const c = V7Cave.ensure(legacy);
      return { hit, legacy:{ plots:c.plots.length, beasts:c.beasts.length, residents:c.residents.length, history:c.history.length, first:c.history[0].at, oldFirst, jsonOk:JSON.stringify(JSON.parse(JSON.stringify(legacy))) === JSON.stringify(legacy) } };
    });
    assert(!!res.hit && res.hit.weak < 5 && res.hit.strong === 5, '灵脉衰减型灾害会真实扣灵脉，较高防御可挡下同一场灾害');
    assert(res.legacy.plots === 6 && res.legacy.beasts === 4 && res.legacy.residents === 3 && res.legacy.history === 30 && res.legacy.first > res.legacy.oldFirst, '旧档灵田 6、灵宠 4、住民 3、历史 30 的上限全部生效');
    assert(res.legacy.jsonOk, '洞天旧档迁移后仍为纯 JSON');
  }

  console.log('\n[5] 洞天灵植可直接进入丹道开炉，世界选址来自诸天穿行');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const s = JSON.parse(JSON.stringify(base));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'cave-alchemy-link'; s.worldMonths = 100; s.ageMonths = 300; s.stones = 200;
      delete s.v7Cave; delete s.v7Alchemy; delete s.v7Cosmos;
      s.v7Cosmos = { currentWorldId:'haiyang', visited:{}, routes:['haiyang'], localIdentity:{}, worldFlags:{}, history:[], unlocked:true };
      V7Cave.open(s, s.v7Cosmos.currentWorldId);
      V7Cave.plant(s, 0, 'lingcao');
      s.worldMonths = 102;
      V7Cave.tick(s);
      const harvest = V7Cave.harvest(s, 0);
      const before = s.bag.lingcao || 0;
      V7Alchemy.learn(s, 'qi');
      const brew = V7Alchemy.brew(s, 'qi', '文火');
      return {
        world:s.v7Cave.worldId,
        climate:V7Cave.climateOf(s.v7Cave.worldId).name,
        harvest:harvest.ok, before, after:s.bag.lingcao || 0, brew:!!brew, crafts:s.v7Alchemy.recipes.qi.crafts
      };
    });
    assert(res.world === 'haiyang' && res.climate === '潮汐水府', '洞天按当前诸天世界选址，并使用该世界气候');
    assert(res.harvest && res.before >= 2 && res.after === res.before - 2 && res.crafts === 1, '洞天收获的灵草被丹道开炉真实消耗并记入炼制次数');
  }

  assert(errors.length === 0, `洞天福地 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
