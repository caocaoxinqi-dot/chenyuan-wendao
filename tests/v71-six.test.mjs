import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V71Six');
const game = await openGame();
const { page, errors } = game;

try {
  await startFresh(page);

  console.log('\n[1] 六项系统确定性、纯 JSON 与不同 seed 差异');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const prep = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 10; s.layer = 5; s.hp = 100; s.heartDemon = 0; s.stones = 1200; s.lifespanBonusYears = 0;
        s.karma = Object.assign({}, s.karma || {}, { insight:100 });
        s.bag = { lingcao:8, xuelian:4, chixue:4, puti:4 };
        s.flags = {}; s.sect = 'wanderer';
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
        s.v55Story.sagaLog = { acts:[{ id:'v71-act', act:0, at:100 }], endings:[] };
        s.v6Discovery = { found:{ worlds:{at:100}, dao:{at:100}, armory:{at:100}, cave:{at:100}, alchemy:{at:100} }, introduced:{} };
        delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy; delete s.v58Worlds;
        return s;
      };
      const run = seed => {
        const s = prep(seed);
        const p = V7Plot.ensure(s); p.nextCheckAt = 1; V7Plot.tick(s, s.worldMonths);
        const w = V7Cosmos.ensure(s); w.unlocked = true;
        V7Cosmos.startJourney(s, 'qingming'); V7Cosmos.choose(s, 0); V7Cosmos.leave(s);
        V7Dao.learn(s, 'xingchen'); V7Dao.branch(s, 'xingchen', '引星'); V7Dao.insight(s, 'xingchen');
        V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s); V7Dao.claim(s);
        V7Armory.grantMaterial(s, 'iron', 3);
        let fr = V7Armory.forge(s, 'sword', 'iron');
        for(let i = 0; i < 12 && !fr.ok; i++){
          s.worldMonths++;
          V7Armory.grantMaterial(s, 'iron', 1);
          fr = V7Armory.forge(s, 'sword', 'iron');
        }
        if(fr.ok){ V7Armory.temper(s); V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s); V7Armory.claim(s); }
        V7Cave.open(s, 'qingming'); V7Cave.plant(s, 0, 'lingcao'); s.worldMonths += 2; V7Cave.tick(s);
        V7Cave.harvest(s, 0); V7Cave.claim(s); V7Cave.tame(s, 'fox'); V7Cave.recruit(s, 'zhou');
        V7Cave.build(s, 'huhun'); V7Cave.upgradeVein(s);
        V7Alchemy.learn(s, 'qi'); V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s);
        V7Alchemy.claim(s); V7Alchemy.brew(s, 'qi', '文火');
        return s;
      };
      const a = run('v71-six-seed-a'), b = run('v71-six-seed-a'), c = run('v71-six-seed-b');
      const pick = s => JSON.stringify({ plot:s.v7Plot, cosmos:s.v7Cosmos, dao:s.v7Dao, armory:s.v7Armory, cave:s.v7Cave, alchemy:s.v7Alchemy });
      const states = { plot:!!a.v7Plot, cosmos:!!a.v7Cosmos, dao:!!a.v7Dao, armory:!!a.v7Armory, cave:!!a.v7Cave, alchemy:!!a.v7Alchemy };
      const jsonOk = [a, b, c].every(s => JSON.stringify(JSON.parse(JSON.stringify(s.v7Plot))) === JSON.stringify(s.v7Plot) &&
        JSON.stringify(JSON.parse(JSON.stringify(s.v7Cosmos))) === JSON.stringify(s.v7Cosmos) &&
        JSON.stringify(JSON.parse(JSON.stringify(s.v7Dao))) === JSON.stringify(s.v7Dao) &&
        JSON.stringify(JSON.parse(JSON.stringify(s.v7Armory))) === JSON.stringify(s.v7Armory) &&
        JSON.stringify(JSON.parse(JSON.stringify(s.v7Cave))) === JSON.stringify(s.v7Cave) &&
        JSON.stringify(JSON.parse(JSON.stringify(s.v7Alchemy))) === JSON.stringify(s.v7Alchemy));
      return { same:pick(a) === pick(b), diff:pick(a) !== pick(c), states, jsonOk, armoryStage:a.v7Armory.forgeStage, caveVein:a.v7Cave.spiritVein, alchemyCrafts:a.v7Alchemy.recipes.qi.crafts };
    });
    assert(Object.values(res.states).every(Boolean), '六项系统均生成独立状态', res.states);
    assert(res.same && res.diff, '同 seed 同操作状态完全一致，不同 seed 状态明显不同');
    assert(res.jsonOk, '六项状态全部可 JSON 序列化且无函数/闭包');
    assert(res.alchemyCrafts === 1 && res.armoryStage >= 1, `最小流程跑通：开炉阶段 ${res.armoryStage}、灵脉 ${res.caveVein} 品、炼丹 ${res.alchemyCrafts} 次`);
  }

  console.log('\n[2] 六项每月自动推进与可领取事项');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'v71-monthly'; s.worldMonths = 100; s.ageMonths = 300;
      s.realm = 10; s.stones = 800; s.hp = 100; s.heartDemon = 0;
      s.karma = Object.assign({}, s.karma || {}, { insight:100 });
      s.bag = { lingcao:6 }; s.flags = {}; s.sect = 'wanderer';
      s.v55Story = s.v55Story || {};
      s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
      s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
      s.v55Story.sagaLog = { acts:[{ id:'v71-m-act', act:0, at:100 }], endings:[] };
      s.v6Discovery = { found:{ worlds:{at:100}, dao:{at:100}, armory:{at:100}, cave:{at:100}, alchemy:{at:100} }, introduced:{} };
      delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy; delete s.v58Worlds;

      const p = V7Plot.ensure(s); p.nextCheckAt = 1; V7Plot.tick(s, s.worldMonths);
      const plotScheduled = s.v55Story.scheduled.some(x => x.eventId === 'v7_plot_event');

      const w = V7Cosmos.ensure(s); w.unlocked = true; V7Cosmos.tick(s, s.worldMonths);
      const marketReady = !!(w.market && w.market.ready);
      const stonesBeforeMarket = s.stones;
      const market = V7Cosmos.claimMarket(s);
      const marketAgain = V7Cosmos.claimMarket(s);

      V7Dao.learn(s, 'xingchen');
      V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s);
      const dao = V7Dao.ensure(s);
      const daoReady = dao.claimReady && dao.charge === 3;
      const daoInsightBefore = dao.insights;
      const daoClaim = V7Dao.claim(s);
      const daoAgain = V7Dao.claim(s);

      const a = V7Armory.ensure(s); a.forgeStage = 1; a.spirit = { name:'青锋', affinity:5 }; a.affinity = 5;
      V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s);
      const armReady = a.claimReady && a.heat === 3;
      const armClaim = V7Armory.claim(s);
      const armAgain = V7Armory.claim(s);

      V7Cave.open(s, 'qingming');
      V7Cave.tick(s);
      const c = V7Cave.ensure(s);
      const caveReady = c.claimReady;
      const caveStonesBefore = s.stones;
      const caveClaim = V7Cave.claim(s);
      const caveAgain = V7Cave.claim(s);

      V7Alchemy.learn(s, 'qi');
      V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s);
      const al = V7Alchemy.ensure(s);
      const alReady = al.claimReady && al.furnaceCharge === 3;
      const alBagBefore = s.bag.lingcao || 0;
      const alClaim = V7Alchemy.claim(s);
      const alAgain = V7Alchemy.claim(s);
      return {
        plotScheduled, marketReady, market:market.ok, marketAgain:marketAgain.ok, marketGain:s.stones >= stonesBeforeMarket,
        daoReady, daoClaim:daoClaim.ok, daoAgain:daoAgain.ok, daoInsightDelta:dao.insights - daoInsightBefore,
        armReady, armClaim:armClaim.ok, armAgain:armAgain.ok, armAffinity:a.affinity,
        caveReady, caveClaim:caveClaim.ok, caveAgain:caveAgain.ok, caveGain:s.stones >= caveStonesBefore,
        alReady, alClaim:alClaim.ok, alAgain:alAgain.ok, alHerbDelta:(s.bag.lingcao || 0) - alBagBefore
      };
    });
    assert(res.plotScheduled, '随机剧情 tick 每月排入下一事件');
    assert(res.marketReady && res.market && !res.marketAgain && res.marketGain, '诸天界门每月生成行情，可领取一次');
    assert(res.daoReady && res.daoClaim && !res.daoAgain && res.daoInsightDelta === 1, '帝经每月蓄势，满 3 可领取顿悟');
    assert(res.armReady && res.armClaim && !res.armAgain && res.armAffinity === 7, '神兵每月蓄炉温，满 3 可领取器露');
    assert(res.caveReady && res.caveClaim && !res.caveAgain && res.caveGain, '洞天每月可领取灵脉月俸');
    assert(res.alReady && res.alClaim && !res.alAgain && res.alHerbDelta === 1, '丹道每月蓄炉温，满 3 可领取灵露');
  }

  console.log('\n[3] 旧档惰性补齐、历史上限与数组上限');
  {
    const res = await page.evaluate(() => {
      const s = {
        created:true, worldSeed:'v71-legacy', worldMonths:200, ageMonths:300,
        v7Plot:{ history:Array.from({ length:100 }, (_, i) => ({ tier:'minor', at:i })), threads:Array.from({ length:30 }, (_, i) => ({ id:'t' + i })), recentEventIds:Array.from({ length:30 }, (_, i) => 'e' + i) },
        v7Cosmos:{ currentWorldId:'xingxu', visited:{ xingxu:{ firstAt:180, lastAt:200, visits:2 } }, routes:Array.from({ length:15 }, (_, i) => 'w' + i), localIdentity:{}, worldFlags:{}, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })), unlocked:true },
        v7Dao:{ scriptures:{ xingchen:{ layer:1, branch:'', marks:0 } }, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) },
        v7Armory:{ blueprints:{}, materials:{ iron:2 }, forgeStage:1, spirit:null, affinity:3, scars:0, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) },
        v7Cave:{ worldId:'qingming', spiritVein:2, plots:Array.from({ length:8 }, () => ({ plantId:'lingcao' })), beasts:Array.from({ length:6 }, (_, i) => ({ id:'b' + i })), residents:Array.from({ length:5 }, (_, i) => ({ id:'r' + i })), facilities:[], defense:1, history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) },
        v7Alchemy:{ recipes:{ qi:{ learnedAt:1, crafts:2, best:1 } }, furnace:1, fire:'未知', quality:1, tolerance:{ 丹毒:120, 药抗:-3, 火毒:9 }, branch:'', history:Array.from({ length:40 }, (_, i) => ({ kind:'old', at:i })) }
      };
      const p = V7Plot.ensure(s), w = V7Cosmos.ensure(s), d = V7Dao.ensure(s), a = V7Armory.ensure(s), c = V7Cave.ensure(s), al = V7Alchemy.ensure(s);
      return {
        plot:{ history:p.history.length, threads:p.threads.length, recent:p.recentEventIds.length, pacing:!!p.pacing },
        cosmos:{ history:w.history.length, routes:w.routes.length, law:!!w.visited.xingxu.law, resources:!!w.visited.xingxu.resources, wanted:w.visited.xingxu.wanted === 0 },
        dao:{ history:d.history.length, fragments:!!d.fragments, charge:d.charge === 0, ready:d.claimReady === false, last:d.lastTickAt === 0 },
        armory:{ history:a.history.length, heat:a.heat === 0, ready:a.claimReady === false },
        cave:{ plots:c.plots.length, beasts:c.beasts.length, residents:c.residents.length, history:c.history.length, level:c.level === 1, climate:c.climate === '剑意春涧', yield:!!c.lastYield, linked:!!c.linkedWorlds },
        alchemy:{ history:al.history.length, fire:al.fire, tol:al.tolerance, charge:al.furnaceCharge === 0, ready:al.claimReady === false, danJie:al.danJie === 0 },
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(s))) === JSON.stringify(s)
      };
    });
    assert(res.plot.history === 80 && res.plot.threads === 24 && res.plot.recent === 24 && res.plot.pacing, '随机剧情 history≤80、threads≤24、recent≤24，pacing 自动补齐');
    assert(res.cosmos.history === 30 && res.cosmos.routes === 12 && res.cosmos.law && res.cosmos.resources && res.cosmos.wanted, '诸天界门旧档补齐 visited 字段，history≤30、routes≤12');
    assert(res.dao.history === 30 && res.dao.fragments && res.dao.charge && res.dao.ready && res.dao.last, '帝经旧档 history≤30，残页/道韵/领取字段惰性生成');
    assert(res.armory.history === 30 && res.armory.heat && res.armory.ready, '神兵旧档 history≤30，炉温字段惰性生成');
    assert(res.cave.plots === 6 && res.cave.beasts === 4 && res.cave.residents === 3 && res.cave.history === 30 && res.cave.level && res.cave.climate && res.cave.yield && res.cave.linked, '洞天旧档 6/4/3 与 history 30 上限生效，经营字段补齐');
    assert(res.alchemy.history === 30 && res.alchemy.fire === '文火' && res.alchemy.tol['丹毒'] === 100 && res.alchemy.tol['药抗'] === 0 && res.alchemy.charge && res.alchemy.ready && res.alchemy.danJie, '丹道旧档火候回退、丹毒裁剪、炉温/丹劫字段补齐');
    assert(res.jsonOk, '旧档补齐后六项状态仍为纯 JSON');
  }

  console.log('\n[4] 重复触发保护');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.mortalV4 = true; s.worldSeed = 'v71-guard'; s.worldMonths = 100; s.ageMonths = 300;
      s.realm = 10; s.stones = 800; s.hp = 100; s.heartDemon = 0; s.karma = { insight:100 }; s.bag = { lingcao:4 };
      s.v6Discovery = { found:{ worlds:{at:1}, dao:{at:1}, armory:{at:1}, cave:{at:1}, alchemy:{at:1} }, introduced:{} };
      delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy; delete s.v7Cosmos;
      const w = V7Cosmos.ensure(s); w.unlocked = true;
      V7Cosmos.startJourney(s, 'qingming'); const cosmosBusy = V7Cosmos.startJourney(s, 'qingming');
      V7Dao.learn(s, 'xingchen'); const daoLearn2 = V7Dao.learn(s, 'xingchen');
      V7Dao.branch(s, 'xingchen', '引星'); const daoBranch2 = V7Dao.branch(s, 'xingchen', '摘星');
      V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s); s.worldMonths++; V7Dao.tick(s);
      const daoClaim1 = V7Dao.claim(s), daoClaim2 = V7Dao.claim(s);
      V7Armory.grantMaterial(s, 'iron', 2); const a = V7Armory.ensure(s); a.forgeStage = 3;
      const armForge2 = V7Armory.forge(s, 'sword', 'iron'), armTemper2 = V7Armory.temper(s), armTrib2 = V7Armory.tribulation(s);
      V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s); s.worldMonths++; V7Armory.tick(s);
      const armClaim1 = V7Armory.claim(s), armClaim2 = V7Armory.claim(s);
      V7Cave.open(s, 'qingming'); const caveOpen2 = V7Cave.open(s, 'xingxu');
      V7Cave.plant(s, 0, 'lingcao'); const cavePlant2 = V7Cave.plant(s, 0, 'lingcao');
      const caveEarly = V7Cave.harvest(s, 0); s.worldMonths += 2; V7Cave.tick(s);
      const caveHarvest1 = V7Cave.harvest(s, 0), caveHarvest2 = V7Cave.harvest(s, 0);
      V7Cave.tame(s, 'fox'); const caveTame2 = V7Cave.tame(s, 'fox');
      V7Cave.recruit(s, 'zhou'); const caveRecruit2 = V7Cave.recruit(s, 'zhou');
      V7Cave.build(s, 'huhun'); const caveBuild2 = V7Cave.build(s, 'huhun');
      V7Cave.tick(s); const caveClaim1 = V7Cave.claim(s), caveClaim2 = V7Cave.claim(s);
      V7Alchemy.learn(s, 'qi'); const alLearn2 = V7Alchemy.learn(s, 'qi');
      V7Alchemy.chooseBranch(s, '丹道正途'); const alBranch2 = V7Alchemy.chooseBranch(s, '丹道偏锋');
      V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s); s.worldMonths++; V7Alchemy.tick(s);
      const alClaim1 = V7Alchemy.claim(s), alClaim2 = V7Alchemy.claim(s);
      const alEmpty = V7Alchemy.use(s, 'heal');
      s.bag = {};
      const alLack = V7Alchemy.brew(s, 'qi', '文火');
      return {
        cosmosBusy:cosmosBusy.ok, daoLearn2:daoLearn2.ok, daoBranch2:daoBranch2.ok, daoClaim1:daoClaim1.ok, daoClaim2:daoClaim2.ok,
        armForge2:armForge2.ok, armForgeMsg:armForge2.msg, armTemper2:armTemper2.ok, armTrib2:armTrib2.ok, armClaim1:armClaim1.ok, armClaim2:armClaim2.ok,
        caveOpen2:caveOpen2.ok, cavePlant2:cavePlant2.ok, caveEarly:caveEarly.ok, caveHarvest1:caveHarvest1.ok, caveHarvest2:caveHarvest2.ok,
        caveTame2:caveTame2.ok, caveRecruit2:caveRecruit2.ok, caveBuild2:caveBuild2.ok, caveClaim1:caveClaim1.ok, caveClaim2:caveClaim2.ok,
        alLearn2:alLearn2.ok, alBranch2:alBranch2.ok, alClaim1:alClaim1.ok, alClaim2:alClaim2.ok, alEmpty:alEmpty.ok, alLack:alLack.ok
      };
    });
    assert(!res.cosmosBusy, '穿行中重复启程被拒绝');
    assert(!res.daoLearn2 && !res.daoBranch2 && res.daoClaim1 && !res.daoClaim2, '帝经重复参悟/分支/领取被保护');
    assert(!res.armForge2 && /已经成形/.test(res.armForgeMsg) && !res.armTemper2 && !res.armTrib2 && res.armClaim1 && !res.armClaim2, '神兵成形后重复开炉/祭炼/渡劫/领取被保护');
    assert(!res.caveOpen2 && !res.cavePlant2 && !res.caveEarly && res.caveHarvest1 && !res.caveHarvest2 && !res.caveTame2 && !res.caveRecruit2 && !res.caveBuild2 && res.caveClaim1 && !res.caveClaim2, '洞天重复开辟/种植/抢收/驯养/招募/建造/领取被保护');
    assert(!res.alLearn2 && !res.alBranch2 && res.alClaim1 && !res.alClaim2 && !res.alEmpty && !res.alLack, '丹道重复学方/分支/领取与空炉服用/缺料开炉被保护');
  }

  console.log('\n[5] 收益与代价同时发生');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const prep = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 10; s.stones = 1000; s.hp = 100; s.heartDemon = 0; s.karma = { insight:100 };
        s.bag = { lingcao:4, xuelian:2, chixue:1, puti:1 };
        s.v6Discovery = { found:{ worlds:{at:1}, dao:{at:1}, armory:{at:1}, cave:{at:1}, alchemy:{at:1} }, introduced:{} };
        delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy; delete s.v7Cosmos;
        return s;
      };
      const s = prep('v71-gain-cost');
      V7Dao.learn(s, 'xingchen'); V7Dao.branch(s, 'xingchen', '引星');
      const daoStonesBefore = s.stones; const daoIns = V7Dao.insight(s, 'xingchen');
      const daoGainCost = daoIns.ok && s.stones === daoStonesBefore - 10 && V7Dao.ensure(s).insights === 1;

      let forgeOk = null, forgeFail = null;
      for(let i = 0; i < 80 && (!forgeOk || !forgeFail); i++){
        const t = prep('v71-forge-' + i);
        V7Armory.grantMaterial(t, 'iron', 1);
        const a = V7Armory.ensure(t);
        const beforeStones = t.stones, beforeHeart = t.heartDemon;
        const r = V7Armory.forge(t, 'sword', 'iron');
        if(r.ok && !forgeOk) forgeOk = { stage:a.forgeStage, mat:a.materials.iron, aff:a.affinity, heart:t.heartDemon === beforeHeart };
        if(!r.ok && !forgeFail) forgeFail = { stage:a.forgeStage, mat:a.materials.iron, scars:a.scars, heart:t.heartDemon - beforeHeart, stones:t.stones === beforeStones };
      }

      const cS = prep('v71-cave-gain'); V7Cave.open(cS, 'qingming');
      const c = V7Cave.ensure(cS);
      const cStones = cS.stones, cBag = cS.bag.lingcao;
      const plant = V7Cave.plant(cS, 0, 'lingcao');
      const plantOk = plant.ok && cS.stones === cStones - (20 + 'lingcao'.length) && c.plots[0] && c.plots[0].plantId === 'lingcao';
      cS.worldMonths += 2; V7Cave.tick(cS);
      const harvest = V7Cave.harvest(cS, 0);
      const harvestOk = harvest.ok && !c.plots[0] && (cS.bag.lingcao || 0) >= cBag + 2;

      let alOk = null, alFail = null;
      for(let i = 0; i < 80 && (!alOk || !alFail); i++){
        const t = prep('v71-alchemy-' + i);
        V7Alchemy.learn(t, 'qi');
        const a = V7Alchemy.ensure(t);
        const bagBefore = t.bag.lingcao;
        const r = V7Alchemy.brew(t, 'qi', '文火');
        if(r.ok && !alOk) alOk = { bag:t.bag.lingcao === bagBefore - 2, pill:(t.bag.qiPill || 0) >= 1, tol:Object.values(a.tolerance).some(n => n >= 1) };
        if(!r.ok && !alFail) alFail = { bag:t.bag.lingcao === bagBefore - 2, hp:t.hp === 94, heart:t.heartDemon >= 1, crafts:a.recipes.qi.crafts === 1 };
      }
      return { daoGainCost, forgeOk, forgeFail, plantOk, harvestOk, alOk, alFail };
    });
    assert(res.daoGainCost, '帝经推演同时扣除灵石并增加道悟/道痕');
    assert(res.forgeOk && res.forgeOk.stage === 1 && res.forgeOk.mat === 0 && res.forgeOk.aff === 5 && res.forgeOk.heart, '神兵开炉成功消耗材料、推进阶段并提升亲和');
    assert(res.forgeFail && res.forgeFail.stage === 0 && res.forgeFail.mat === 0 && res.forgeFail.scars === 1 && res.forgeFail.heart >= 2 && res.forgeFail.stones, '神兵开炉失败失材、裂器并反噬心魔');
    assert(res.plantOk && res.harvestOk, '洞天种植扣灵石，收获清空灵田并增加灵草');
    assert(res.alOk && res.alOk.bag && res.alOk.pill && res.alOk.tol, '丹道成丹消耗两株灵草、产出丹品并积累丹毒/药抗');
    assert(res.alFail && res.alFail.bag && res.alFail.hp && res.alFail.heart && res.alFail.crafts, '丹道炸炉损失材料、扣 6 气血并反噬心魔');
  }

  console.log('\n[6] 跨系统大循环：至少 6 条真实联动链');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const prep = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.mortalV4 = true; s.worldSeed = seed; s.worldMonths = 100; s.ageMonths = 300;
        s.realm = 10; s.stones = 1200; s.hp = 100; s.heartDemon = 0; s.lifespanBonusYears = 0;
        s.karma = { insight:100 };
        s.bag = { lingcao:8, xuelian:4, chixue:4, puti:4, yanshouPill:1 };
        s.flags = {}; s.sect = 'wanderer';
        s.v55Story = s.v55Story || {};
        s.v55Story.seen = {}; s.v55Story.fired = {}; s.v55Story.scheduled = []; s.v55Story.pending = [];
        s.v55Story.echoes = []; s.v55Story.causal = {}; s.v55Story.echoed = {}; s.v55Story.seq = 0;
        s.v55Story.sagaLog = { acts:[{ id:'v71-chain', act:0, at:100 }], endings:[] };
        s.v6Discovery = { found:{ worlds:{at:100}, dao:{at:100}, armory:{at:100}, cave:{at:100}, alchemy:{at:100} }, introduced:{} };
        delete s.v7Plot; delete s.v7Cosmos; delete s.v7Dao; delete s.v7Armory; delete s.v7Cave; delete s.v7Alchemy; delete s.v58Worlds;
        return s;
      };
      const unlock = s => { const w = V7Cosmos.ensure(s); w.unlocked = true; return w; };

      let chainArmory = false;
      for(let i = 0; i < 30 && !chainArmory; i++){
        const t = prep('chain-armory-' + i); unlock(t); V7Cosmos.startJourney(t, 'wudao');
        const pick = V7Cosmos.choose(t, 0);
        if(pick.ok && pick.gains.some(g => /可锻器材/.test(g)) && t.v7Armory && (t.v7Armory.materials.dragon || 0) >= 1) chainArmory = true;
      }

      const s2 = prep('chain-dao'); unlock(s2); V7Cosmos.startJourney(s2, 'wudao');
      const chainDao = (s2.v7Dao.fragments.wudao || 0) >= 1;

      const s3 = prep('chain-cave'); unlock(s3); V7Cosmos.startJourney(s3, 'haiyang');
      const chainCave = s3.v7Cave.worldId === 'haiyang' && V7Cave.climateOf(s3.v7Cave.worldId).name === '潮汐水府';

      const s4 = prep('chain-herb'); unlock(s4); V7Cosmos.startJourney(s4, 'wugou');
      const chainHerb = (s4.bag['菩提圣露'] || 0) >= 1;

      const s5 = prep('chain-cave-alchemy'); V7Cave.open(s5, 'qingming'); V7Cave.plant(s5, 0, 'lingcao');
      s5.worldMonths += 2; V7Cave.tick(s5); const h5 = V7Cave.harvest(s5, 0);
      const lingBefore = s5.bag.lingcao || 0; V7Alchemy.learn(s5, 'qi'); const brew5 = V7Alchemy.brew(s5, 'qi', '文火');
      const chainCaveAlchemy = h5.ok && brew5.ok && s5.v7Alchemy.recipes.qi.crafts === 1 && (s5.bag.lingcao || 0) === lingBefore - 2;

      const s6 = prep('chain-cave-armory'); V7Cave.open(s6, 'qingming');
      const a6 = V7Armory.ensure(s6); a6.materials.iron = 0;
      for(let i = 0; i < 3; i++){
        V7Cave.plant(s6, 0, 'lingcao'); s6.worldMonths += 2; V7Cave.tick(s6); V7Cave.harvest(s6, 0);
      }
      const chainCaveArmory = (a6.materials.iron || 0) >= 1 && s6.v7Cave.harvestCount >= 3;

      const s7 = prep('chain-lifespan'); V7Alchemy.ensure(s7); const use7 = V7Alchemy.use(s7, 'yanshou');
      const chainLifespan = use7.ok && s7.lifespanBonusYears === 1;

      const s8 = prep('chain-reverse');
      s8.v55Story.causal = { c1:{ key:'c1' }, c2:{ key:'c2' } };
      V7Dao.learn(s8, 'chaos'); unlock(s8); s8.realm = 0; s8.hp = 100; s8.heartDemon = 0;
      const canRev = V7Cosmos.canReverse(s8, V7Cosmos.world('xingxu'));
      const enter8 = V7Cosmos.startJourney(s8, 'xingxu');
      const chainReverse = canRev && enter8.ok && enter8.costs.some(x => /法则反用/.test(x)) && s8.hp === 100 && s8.heartDemon === 0;

      const s9 = prep('chain-boost');
      const a9 = V7Armory.ensure(s9); a9.forgeStage = 2; a9.blueprints.sword = { kind:'sword', stage:2 };
      unlock(s9); const enter9 = V7Cosmos.startJourney(s9, 'qingming');
      const chainBoost = enter9.ok && enter9.gains.some(x => /神兵共鸣/.test(x));

      const s10 = prep('chain-auction');
      V7Dao.ensure(s10);
      s10.v6Auction = { lots:[{ id:'lot_book', kind:'book', name:'帝诏残页', currentBid:10, playerLeader:true, reward:{}, cost:{}, startedAt:100 }], bidders:[], history:[], reputation:0, nextAt:118 };
      V6Auction.settle(s10, s10.v6Auction);
      const chainAuction = (s10.v7Dao.fragments.taichu || 0) >= 1;

      const s11 = prep('chain-sect'); s11.sect = 'sword';
      const x11 = V6Sect.ensure(s11); V6Sect.startConflict(s11); const war11 = V6Sect.resolveWar(s11, 'negotiate');
      const chainSect = war11.ok && !!s11.v7Alchemy.recipes.heal && (s11.bag['古林道果'] || 0) >= 1;

      return { chainArmory, chainDao, chainCave, chainHerb, chainCaveAlchemy, chainCaveArmory, chainLifespan, chainReverse, chainBoost, chainAuction, chainSect };
    });
    const chains = ['chainArmory','chainDao','chainCave','chainHerb','chainCaveAlchemy','chainCaveArmory','chainLifespan','chainReverse','chainBoost','chainAuction','chainSect'];
    const passed = chains.filter(k => res[k]);
    assert(passed.length >= 6, `真实联动链 ${passed.length}/11 条跑通：${passed.join('、')}`, res);
    assert(res.chainArmory && res.chainDao && res.chainCave && res.chainHerb, '界门→神兵/帝经/洞天/丹道四条回流全部真实生效');
    assert(res.chainCaveAlchemy && res.chainCaveArmory && res.chainLifespan, '洞天→丹道/神兵、丹道→延寿三条链路真实生效');
    assert(res.chainReverse && res.chainBoost, '帝经/神兵→界域压制反用与共鸣翻倍真实生效');
    assert(res.chainAuction && res.chainSect, '拍卖/宗门→帝经残页/丹方/灵药回流真实生效');
  }

  assert(errors.length === 0, `v71 六系统 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
