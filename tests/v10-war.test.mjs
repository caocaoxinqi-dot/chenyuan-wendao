import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;

function test(name, fn){
  try {
    fn();
    passed++;
    console.log('PASS', name);
  } catch(error) {
    failed++;
    console.error('FAIL', name);
    console.error(error && error.stack ? error.stack : error);
  }
}
function load(seed, overrides){
  const ctx = { console };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for(const file of ['src/v10_sect_data.js', 'src/v10_sect.js', 'src/v10_war.js']){
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename:file });
  }
  const state = Object.assign({
    created:true, worldMonths:120, worldSeed:seed, stones:50000, sect:null, realm:10,
    hp:100, heartDemon:5, name:'战测道人', ageMonths:360,
    v6Life:{ seed, generation:1, profileVersion:1 }
  }, overrides || {});
  ctx.state = state;
  return { ctx, state, S:ctx.V10Sect, W:ctx.V10War, D:ctx.V10SectData };
}
function create(seed, route){
  const env = load(seed);
  const result = env.S.createSect(env.state, {
    name:'战旗问道宗', title:'开山祖师', badge:'战', motto:'山河为局，众生为棋。',
    technique:'万象归元经', alignment:'neutral', site:'qingfeng', recruitStandard:'balanced',
    route:route || 'comprehensive'
  }, { free:true });
  assert.equal(result.ok, true, result.msg);
  return env;
}
function strong(seed, rank){
  const env = create(seed, 'sword');
  const x = env.S.ensure(env.state);
  env.state.stones = 80000;
  env.state.worldMonths = 120;
  x.lastTick = 120;
  x.rank = rank == null ? 12 : rank;
  x.resources.supplies = 3000;
  x.resources.herbs = 1000;
  x.resources.ore = 1000;
  x.resources.pills = 500;
  x.resources.contribution = 3000;
  x.resources.influence = 1800;
  x.resources.prestige = 1800;
  x.legacy.territory = 35;
  const core = x.coreDisciples[0];
  core.realm = 15;
  core.potential = 100;
  core.loyalty = 100;
  core.status = '在宗';
  const group = x.groups[0];
  group.count = 1200;
  group.avgRealm = 10;
  group.avgPotential = 80;
  group.loyalty = 92;
  group.morale = 92;
  x.groups = [group];
  const targetId = Object.keys(x.world.factions).find(id => id !== 'player' && x.world.factions[id].alive);
  const target = x.world.factions[targetId];
  target.power = 55;
  target.territory = 1;
  target.wealth = 220;
  target.population = 45;
  target.talent = 20;
  target.stability = 20;
  target.buildingLevel = 1;
  target.aggression = 0.2;
  return Object.assign(env, { x, targetId, target });
}
function startReady(env, opts){
  const started = env.W.startWar(env.state, Object.assign({ targetId:env.targetId, goal:'territory', supplies:30 }, opts || {}));
  assert.equal(started.ok, true, started.msg);
  return started;
}
function jsonEqual(value){
  return JSON.stringify(value) === JSON.stringify(JSON.parse(JSON.stringify(value)));
}

test('战争数据：8 类目标、7 种阵势、8 种战术、6 种亲自参战与胜败处置表', () => {
  const { W } = load('war-data');
  assert.equal(Object.keys(W.GOALS).length, 8);
  assert.equal(Object.keys(W.FORMATIONS).length, 7);
  assert.equal(Object.keys(W.TACTICS).length, 8);
  assert.equal(Object.keys(W.INTERVENTIONS).length, 6);
  assert.equal(W.data.PEACE_WIN.length, 7);
  assert.equal(W.data.PEACE_LOSS.length, 3);
  assert.ok(W.GOALS.cross_world && W.GOALS.demon_tide && W.GOALS.holy_land);
});

test('备战阶段：开战、侦察、兵力调配、补给、阵法、战术与军议定案', () => {
  const env = strong('war-prep');
  const started = startReady(env);
  const id = started.id;
  const x = env.x;
  assert.equal(x.world.factions[env.targetId].enemies.includes('player'), true);
  assert.equal(env.W.visible(env.state), true);
  const recon = env.W.recon(env.state, id);
  assert.equal(recon.ok, true, recon.msg);
  assert.equal(recon.level, 1);
  assert.match(recon.intel.weakness, /./);
  const secondRecon = env.W.recon(env.state, id);
  assert.equal(secondRecon.ok, false);
  const supplyBefore = env.W.warInfo(env.state, id).player.supplies;
  const supplied = env.W.supply(env.state, id, 12);
  assert.equal(supplied.ok, true, supplied.msg);
  assert.equal(supplied.supplies, supplyBefore + 12);
  const deployed = env.W.deployTroops(env.state, id, { troops:10, assignment:'vanguard' });
  assert.equal(deployed.ok, true, deployed.msg);
  assert.equal(deployed.deployments.vanguard, 10);
  assert.equal(env.W.setFormation(env.state, id, 'ambush').ok, true);
  assert.equal(env.W.setTactic(env.state, id, 'flank').ok, true);
  const planned = env.W.planWar(env.state, id, {});
  assert.equal(planned.ok, true, planned.msg);
  const war = env.W.warInfo(env.state, id);
  assert.equal(war.stage, 'active');
  assert.equal(war.plan.formation, 'ambush');
  assert.equal(war.plan.tactic, 'flank');
  assert.equal(war.player.reconLevel, 1);
  assert.equal(jsonEqual(env.W.ensure(env.state)), true);
});

test('多回合模拟与玩家干预：真实推进、伤亡、补给消耗和自动结算', () => {
  const env = strong('war-sim');
  const id = startReady(env).id;
  assert.equal(env.W.recon(env.state, id).ok, true);
  assert.equal(env.W.planWar(env.state, id).ok, true);
  const before = env.W.warInfo(env.state, id);
  const intervention = env.W.intervene(env.state, id, 'ambush');
  assert.equal(intervention.ok, true, intervention.msg);
  assert.ok(intervention.bonus > 0);
  const again = env.W.intervene(env.state, id, 'charge');
  assert.equal(again.ok, false);
  const sim = env.W.simulate(env.state, id, 6);
  assert.equal(sim.ok, true, sim.msg);
  assert.ok(sim.rounds >= 1);
  assert.ok(sim.war.playerScore > before.playerScore);
  assert.ok(sim.war.player.losses > 0);
  assert.ok(sim.war.fronts.length >= 1);
  assert.ok(['resolved','active'].includes(sim.war.stage));
  if(sim.war.stage === 'active'){
    const resolved = env.W.resolveWar(env.state, id, { win:true });
    assert.equal(resolved.ok, true, resolved.msg);
  }
  assert.equal(env.W.warInfo(env.state, id).stage, 'resolved');
  assert.equal(env.W.peaceOptions(env.state, id).length, 7);
});

test('关键人物决战：调用 V8Combat.simulate 与 settle，并防重复结算', () => {
  const env = strong('war-duel');
  let simCalls = 0;
  let settleCalls = 0;
  env.ctx.V8Combat = {
    simulate(){
      simCalls++;
      return [
        { id:'sword', name:'剑修', win:false, score:30 },
        { id:'body', name:'体修', win:true, score:88, rounds:4 }
      ];
    },
    settle(s, result){
      settleCalls++;
      return { ok:true, id:result.id };
    }
  };
  const id = startReady(env).id;
  const duel = env.W.resolveDuel(env.state, id, {});
  assert.equal(duel.ok, true, duel.msg);
  assert.equal(duel.win, true);
  assert.equal(simCalls, 1);
  assert.equal(settleCalls, 1);
  assert.equal(duel.duel.simulation.id, 'body');
  assert.ok(duel.duel.coreId);
  assert.equal(env.W.resolveDuel(env.state, id, {}).ok, false);
  assert.equal(simCalls, 1);
  assert.equal(settleCalls, 1);
});

test('无 V8Combat 时使用确定性人物决战，不依赖随机时间源', () => {
  const first = strong('war-duel-fallback');
  const second = strong('war-duel-fallback');
  const id1 = startReady(first).id;
  const id2 = startReady(second).id;
  const a = first.W.resolveDuel(first.state, id1, {});
  const b = second.W.resolveDuel(second.state, id2, {});
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(a.win, b.win);
  assert.equal(a.duel.playerScore, b.duel.playerScore);
  assert.equal(a.duel.enemyScore, b.duel.enemyScore);
});

test('八类战争目标都可真实开战并保存目标阈值', () => {
  const goals = ['resource','territory','extermination','rescue','demon_tide','holy_land','unify','cross_world'];
  goals.forEach((goal, index) => {
    const env = strong('war-goal-' + goal, index === 7 ? 9 : 8);
    const started = startReady(env, { goal, crossWorld:goal === 'cross_world' });
    assert.equal(started.ok, true, started.msg);
    const war = env.W.warInfo(env.state, started.id);
    assert.equal(war.goal, goal);
    assert.equal(war.objectives.threshold, env.W.GOALS[goal].threshold);
    assert.equal(war.stage, 'prep');
  });
});

test('胜后七种处置：吞并、傀儡、收编、夺资源、赔偿、受降、放虎归山', () => {
  const choices = ['annex','puppet','recruit','resources','reparations','surrender','release'];
  choices.forEach(choice => {
    const env = strong('war-peace-' + choice, 8);
    const id = startReady(env).id;
    const resolved = env.W.resolveWar(env.state, id, { win:true });
    assert.equal(resolved.ok, true, resolved.msg);
    assert.equal(env.W.peaceOptions(env.state, id).length, 7);
    const before = {
      stones:env.state.stones, territory:env.x.legacy.territory, pop:env.x.groups.reduce((sum, row) => sum + row.count, 0),
      wealth:env.target.wealth, alive:env.target.alive, ambition:env.target.ambition
    };
    const peace = env.W.makePeace(env.state, id, choice);
    assert.equal(peace.ok, true, choice + ': ' + peace.msg);
    const war = env.W.warInfo(env.state, id);
    assert.equal(war.stage, 'ended');
    assert.equal(war.peace.choice, choice);
    assert.equal(env.W.peaceOptions(env.state, id).length, 0);
    if(choice === 'annex'){
      assert.equal(env.target.alive, false);
      assert.equal(env.target.warsLost, 1);
      assert.ok(env.x.legacy.territory > before.territory);
      assert.equal(env.W.ensure(env.state).stats.conquered, 1);
    } else if(choice === 'puppet'){
      assert.equal(env.target.overlordId, 'player');
      assert.equal(env.S.relationOf(env.state, env.targetId, true).status, 'vassal');
      assert.ok(env.x.world.factions.player.vassalIds.includes(env.targetId));
    } else if(choice === 'recruit'){
      const pop = env.x.groups.reduce((sum, row) => sum + row.count, 0);
      assert.ok(pop > before.pop);
      assert.ok(env.x.candidates.length >= 1);
    } else if(choice === 'resources'){
      assert.ok(env.state.stones > before.stones);
      assert.ok(env.target.wealth < before.wealth);
    } else if(choice === 'reparations'){
      assert.ok(env.state.stones > before.stones);
      const treaty = env.W.ensure(env.state).treaties.find(row => row.targetId === env.targetId && row.active);
      assert.ok(treaty && treaty.monthsLeft === 12);
      env.W.ensure(env.state).lastTick = 120;
      env.state.worldMonths = 121;
      const paid0 = env.state.stones;
      env.W.tick(env.state, 121);
      assert.ok(env.state.stones >= paid0);
      assert.equal(treaty.monthsLeft, 11);
    } else if(choice === 'surrender'){
      assert.equal(env.S.relationOf(env.state, env.targetId, true).status, 'truce');
      assert.ok(env.S.relationOf(env.state, env.targetId, true).truceUntil >= 156);
    } else if(choice === 'release'){
      assert.equal(env.target.alive, true);
      assert.ok(env.target.ambition > before.ambition);
      assert.ok(env.S.relationOf(env.state, env.targetId, true).grudge >= 1);
    }
    assert.equal(jsonEqual(env.W.ensure(env.state)), true);
  });
});

test('败后三种路线：隐忍休养、隐忍复仇、流亡重建，且不会一次战败毁档', () => {
  const modes = ['endure','revenge','exile'];
  modes.forEach(mode => {
    const env = strong('war-loss-' + mode, 6);
    const id = startReady(env).id;
    const resolved = env.W.resolveWar(env.state, id, { win:false });
    assert.equal(resolved.ok, true, resolved.msg);
    assert.equal(env.W.peaceOptions(env.state, id).length, 3);
    const rank0 = env.x.rank;
    const condition0 = env.x.buildings.main_hall.condition;
    const peace = env.W.makePeace(env.state, id, mode);
    assert.equal(peace.ok, true, mode + ': ' + peace.msg);
    assert.equal(env.x.recovery.mode, mode);
    assert.equal(env.x.created, true);
    assert.ok(env.x.coreDisciples.some(row => row.alive));
    assert.equal(env.target.warsWon, 1);
    assert.equal(env.x.world.factions.player.warsLost, 1);
    if(mode === 'endure') assert.ok(env.x.recovery.safeUntil >= 132);
    if(mode === 'revenge'){
      assert.equal(env.x.flags.revengeTarget, env.targetId);
      assert.ok(env.x.modifiers.some(row => row.stat === 'attack'));
    }
    if(mode === 'exile'){
      assert.equal(env.x.rank, Math.max(0, rank0 - 1));
      assert.ok(env.x.buildings.main_hall.condition < condition0);
    }
    assert.equal(jsonEqual(env.W.ensure(env.state)), true);
  });

  const rebuild = strong('war-rebuild', 5);
  const id = startReady(rebuild).id;
  assert.equal(rebuild.W.resolveWar(rebuild.state, id, { win:false }).ok, true);
  const first = rebuild.W.rebuildAfterDefeat(rebuild.state, id, 'endure');
  assert.equal(first.ok, true, first.msg);
  const duplicate = rebuild.W.rebuildAfterDefeat(rebuild.state, id, 'revenge');
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.duplicate, true);
});

test('跨世界战争：资格校验、异界目标、胜利记录与界域控制', () => {
  const weak = create('war-cross-lock');
  assert.equal(weak.W.startCrossWorldWar(weak.state, {}).ok, false);
  const env = strong('war-cross', 9);
  const started = env.W.startCrossWorldWar(env.state, {});
  assert.equal(started.ok, true, started.msg);
  const war = env.W.warInfo(env.state, started.id);
  assert.equal(war.goal, 'cross_world');
  assert.equal(war.crossWorld, true);
  assert.notEqual(war.targetWorldId, env.x.world.factions.player.worldId);
  const resolved = env.W.resolveWar(env.state, started.id, { win:true });
  assert.equal(resolved.ok, true, resolved.msg);
  assert.ok(env.x.legacy.worldWins >= 1);
  const peace = env.W.makePeace(env.state, started.id, 'annex');
  assert.equal(peace.ok, true, peace.msg);
  assert.ok(env.x.legacy.worlds.includes(war.targetWorldId));
  assert.ok(env.x.legacy.worldsControlled.includes(war.targetWorldId));
});

test('月度 tick 幂等与纯 JSON：重复结算不重复推进、不重复发战利品', () => {
  const env = strong('war-tick');
  const id = startReady(env).id;
  assert.equal(env.W.planWar(env.state, id).ok, true);
  const st = env.W.ensure(env.state);
  st.lastTick = 120;
  env.state.worldMonths = 121;
  const changed = env.W.tick(env.state, 121);
  assert.ok(changed > 0);
  assert.equal(env.W.warInfo(env.state, id).round, 1);
  const snapshot = JSON.stringify(env.state);
  assert.equal(env.W.tick(env.state, 121), 0);
  assert.equal(JSON.stringify(env.state), snapshot);
  assert.equal(jsonEqual(st), true);
});

test('确定性：同种子同操作得到完全相同战局，战争状态可 JSON 往返', () => {
  const run = seed => {
    const env = strong(seed, 9);
    const id = startReady(env).id;
    env.W.recon(env.state, id);
    env.W.setFormation(env.state, id, 'ambush');
    env.W.setTactic(env.state, id, 'flank');
    env.W.intervene(env.state, id, 'ambush');
    env.W.planWar(env.state, id);
    env.W.simulate(env.state, id, 2);
    return env;
  };
  const a = run('war-deterministic');
  const b = run('war-deterministic');
  assert.equal(JSON.stringify(a.W.ensure(a.state)), JSON.stringify(b.W.ensure(b.state)));
  const roundTrip = JSON.parse(JSON.stringify(a.W.ensure(a.state)));
  assert.equal(JSON.stringify(roundTrip), JSON.stringify(a.W.ensure(a.state)));
  assert.equal(jsonEqual(a.W.ensure(a.state)), true);
});

test('兼容旧 V9 战争：未结冲突惰性导入为 V10 备战战争', () => {
  const env = strong('war-v9-import');
  env.ctx.V9Sect = {};
  env.state.v9Sect = {
    wars:[{ id:'v9_old_1', rivalId:env.targetId, rivalName:env.target.name, kind:'raid', status:'pending', month:118 }],
    rivals:[{ id:env.targetId, name:env.target.name, power:env.target.power }]
  };
  const st = env.W.ensure(env.state);
  const imported = env.W.listWars(env.state, 'all').find(war => war.legacyId === 'v9_old_1');
  assert.ok(imported);
  assert.equal(imported.targetId, env.targetId);
  assert.equal(imported.stage, 'prep');
  assert.equal(st.compatV9, true);
  env.W.ensure(env.state);
  assert.equal(env.W.listWars(env.state, 'all').filter(war => war.legacyId === 'v9_old_1').length, 1);
});

test('V10Sect 外交宣战接入真实战争，不再只是改变关系字段', () => {
  const env = strong('war-diplomacy');
  const row = env.S.relationOf(env.state, env.targetId, true);
  row.truceUntil = 0;
  const declared = env.S.diplomacy(env.state, env.targetId, 'declarewar', { goal:'resource' });
  assert.equal(declared.ok, true, declared.msg);
  assert.ok(declared.war && declared.war.id);
  const war = env.W.warInfo(env.state, declared.war.id);
  assert.equal(war.goal, 'resource');
  assert.equal(row.status, 'war');
});

test('战争面板与静态约束：备战/结算按钮、开放面板、无随机时间源', () => {
  const env = strong('war-panel');
  const id = startReady(env).id;
  const prepHtml = env.W.panelHtml(env.state);
  assert.match(prepHtml, /data-v10war="start"/);
  assert.match(prepHtml, /data-v10war="recon"/);
  assert.match(prepHtml, /data-v10war="simulate"/);
  assert.match(prepHtml, /data-v10war="duel"/);
  assert.match(prepHtml, /data-v10war="formation"/);
  assert.equal(env.W.openPanel(env.state), false);
  env.W.resolveWar(env.state, id, { win:true });
  const peaceHtml = env.W.panelHtml(env.state);
  assert.match(peaceHtml, /data-v10war="peace"/);
  for(const file of ['src/v10_war.js']){
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.equal(/Math\.random|Date\.now/.test(source), false, file + ' 使用了非确定性随机或时间源');
  }
});

console.log(`\nV10War test result: ${passed} passed, ${failed} failed`);
if(failed) process.exit(1);
