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
    created:true, worldMonths:120, worldSeed:seed, stones:5000, sect:null, realm:8,
    hp:100, heartDemon:5, name:'测试道人', ageMonths:360,
    v6Life:{ seed, generation:1, profileVersion:1 }
  }, overrides || {});
  ctx.state = state;
  return { ctx, state, S:ctx.V10Sect, W:ctx.V10War, D:ctx.V10SectData };
}
function create(seed, route, extra){
  const env = load(seed);
  const result = env.S.createSect(env.state, {
    name:'青冥' + (extra && extra.name || '问道宗'),
    title:'开山祖师',
    badge:'道',
    motto:'大道同行，宗门不弃一人。',
    technique:'万象归元经',
    alignment:'neutral',
    site:'qingfeng',
    recruitStandard:'balanced',
    route:route || 'comprehensive'
  }, { free:true });
  assert.equal(result.ok, true, result.msg);
  return env;
}
function readyForWork(env, rank){
  const x = env.S.ensure(env.state);
  env.state.stones = 30000;
  x.rank = rank == null ? 6 : rank;
  x.resources.supplies = 3000;
  x.resources.herbs = 1000;
  x.resources.ore = 1000;
  x.resources.pills = 500;
  x.resources.contribution = 3000;
  x.resources.influence = 1000;
  x.resources.prestige = 1000;
  x.land.capacity = 240;
  return x;
}
function targetId(env, index){
  const x = env.S.ensure(env.state);
  return Object.keys(x.world.factions).filter(id => id !== 'player' && x.world.factions[id].alive)[index || 0];
}
function jsonEqual(value){
  return JSON.stringify(value) === JSON.stringify(JSON.parse(JSON.stringify(value)));
}

test('数据规模：10 路线、38 建筑、90 事件、96 势力、8 终极目标与 14 品阶', () => {
  const { D } = load('data-shape');
  assert.equal(D.ROUTES.length, 10);
  assert.equal(new Set(D.ROUTES.map(row => row.id)).size, 10);
  assert.equal(D.BUILDINGS.length, 38);
  assert.ok(D.BUILDINGS.length >= 25);
  assert.equal(new Set(D.ROUTES.map(row => row.specialBuilding)).size, 10);
  assert.ok(D.SECT_EVENTS.length >= 80);
  assert.equal(new Set(D.SECT_EVENTS.map(row => row.id)).size, D.SECT_EVENTS.length);
  assert.ok(D.WORLD_FACTIONS.length >= 80);
  assert.equal(new Set(D.WORLD_FACTIONS.map(row => row.id)).size, D.WORLD_FACTIONS.length);
  assert.ok(D.ULTIMATE_GOALS.length >= 8);
  assert.equal(D.RANKS.length, 14);
  assert.equal(D.BUILDING_COMBOS.length, 10);
  assert.ok(D.ROUTES.every(row => row.unique && row.unique.action && row.unique.name && row.specialDisciple));
});

test('旧存档惰性承续、纯 JSON 与 visible 自动识别旧宗', () => {
  const env = load('legacy-save');
  const state = env.state;
  state.sect = 'sword';
  state.v6Sect = {
    sectId:'sword',
    disciples:[{ id:'old_v6', name:'顾照夜', talent:'剑骨', loyalty:66, skill:44, realm:3, alive:true }],
    monthlyPlan:{ reputation:12 }, history:[]
  };
  state.v9Sect = {
    rank:2, contribution:40, prestige:12, sectId:'sword',
    disciples:[{ id:'old_v9', name:'叶听雪', quality:'tianjiao', loyalty:72, skill:55, realm:4, alive:true }],
    facilities:{ mine:{ lv:2 } }
  };
  const beforeV6 = JSON.stringify(state.v6Sect);
  const beforeV9 = JSON.stringify(state.v9Sect);
  const x = env.S.ensure(state);
  assert.equal(x.created, true);
  assert.equal(x.profile.route, 'sword');
  assert.ok(x.coreDisciples.some(row => row.personId === 'old_v9'));
  assert.ok(x.coreDisciples.some(row => row.personId === 'old_v6'));
  assert.ok(x.buildings.mine && x.buildings.mine.level === 2);
  assert.equal(JSON.stringify(state.v6Sect), beforeV6);
  assert.equal(JSON.stringify(state.v9Sect), beforeV9);
  assert.equal(jsonEqual(x), true);
  assert.equal(env.S.visible(state), true);

  const fresh = load('legacy-hidden').state;
  assert.equal(env.S.visible(fresh), false);
  const adopted = env.S.ensure(fresh);
  assert.equal(adopted.created, false);
  assert.equal(jsonEqual(adopted), true);
});

test('自由创建：九项自定义字段、十路线专属建筑与开山道种', () => {
  const env = load('create-custom');
  const bad = env.S.validateProfile({ name:'A', route:'sword' });
  assert.equal(bad.ok, false);
  const cfg = {
    name:'太虚听雪宗', title:'太上门主', badge:'雪', motto:'山门可破，传承不绝。',
    technique:'太虚忘情经', alignment:'secluded', site:'taixu', recruitStandard:'elite', route:'hidden'
  };
  const result = env.S.createSect(env.state, cfg, { free:true });
  assert.equal(result.ok, true, result.msg);
  const x = env.S.ensure(env.state);
  assert.deepEqual({
    name:x.profile.name, title:x.profile.title, badge:x.profile.badge, motto:x.profile.motto,
    technique:x.profile.technique, alignment:x.profile.alignment, site:x.profile.site,
    recruitStandard:x.profile.recruitStandard, route:x.profile.route
  }, cfg);
  assert.equal(x.rank, 0);
  assert.ok(x.buildings.main_hall && x.buildings.quarters && x.buildings.field && x.buildings.cloud_cave);
  assert.equal(x.coreDisciples[0].name, '云栖');
  assert.ok(x.coreDisciples[0].personId);
  assert.equal(x.world.factions.player.name, cfg.name);
  assert.equal(x.world.factions.player.isPlayer, true);
  assert.equal(jsonEqual(x), true);

  for(const route of env.D.ROUTES){
    const one = create('route-' + route.id, route.id);
    const sect = one.S.ensure(one.state);
    assert.equal(sect.profile.route, route.id);
    assert.ok(sect.buildings[route.specialBuilding], route.id + ' 缺少专属建筑');
    assert.equal(sect.coreDisciples[0].talent, route.specialDisciple.talent);
    sect.resources.contribution = 100;
    sect.resources.supplies = 100;
    one.state.stones = 5000;
    const action = one.S.routeAction(one.state, route.unique.action);
    assert.equal(action.ok, true, route.id + ' 专属行动失败：' + action.msg);
    const repeat = one.S.routeAction(one.state, route.unique.action);
    assert.equal(repeat.ok, false);
  }
});

test('建设闭环：前置、成本、升级、损坏维修、灵脉与组合增益', () => {
  const env = create('build-loop', 'sword');
  const x = env.S.ensure(env.state);
  const early = env.S.buildCheck(env.state, 'mine');
  assert.equal(early.ok, false);
  assert.match(early.msg, /品阶|前置/);
  readyForWork(env, 5);
  const before = env.state.stones;
  const built = env.S.buildBuilding(env.state, 'mine');
  assert.equal(built.ok, true, built.msg);
  assert.ok(env.state.stones < before);
  assert.ok(x.buildings.mine);
  const upgraded = env.S.upgradeBuilding(env.state, 'mine');
  assert.equal(upgraded.ok, true, upgraded.msg);
  assert.equal(x.buildings.mine.level, 2);
  const damaged = env.S.damageBuilding(env.state, 'mine', 45);
  assert.equal(damaged.ok, true);
  assert.ok(x.buildings.mine.condition < 100);
  const repaired = env.S.repairBuilding(env.state, 'mine');
  assert.equal(repaired.ok, true, repaired.msg);
  assert.equal(x.buildings.mine.condition, 100);
  assert.equal(env.S.buildBuilding(env.state, 'vein').ok, true);
  const mult0 = env.S.computeStats(env.state).veinMultiplier;
  assert.equal(env.S.upgradeVein(env.state).ok, true);
  assert.ok(env.S.computeStats(env.state).veinMultiplier > mult0);
  assert.equal(env.S.buildBuilding(env.state, 'alchemy').ok, true);
  assert.equal(env.S.buildBuilding(env.state, 'medical').ok, true);
  assert.ok(x.combos.includes('pill_resonance'));
  assert.ok(env.S.computeStats(env.state).production.pills > 0);
  const poor = create('build-poor', 'comprehensive');
  poor.state.stones = 0;
  const noMoney = poor.S.buildCheck(poor.state, 'kitchen');
  assert.equal(noMoney.ok, false);
  assert.match(noMoney.msg, /灵石不足/);
});

test('建筑事件、事件延迟后果与月度结算严格幂等', () => {
  const env = create('events-month', 'sword');
  const x = readyForWork(env, 4);
  const event = env.S.triggerBuildingEvent(env.state, 'main_hall');
  assert.equal(event.ok, true, event.msg);
  assert.equal(x.events.active.length, 1);
  const resolved = env.S.resolveEvent(env.state, event.event.uid, event.def.options[0].id);
  assert.equal(resolved.ok, true, resolved.msg);
  assert.ok(resolved.future.length > 0);
  assert.ok(x.events.scheduled.length > 0);
  env.state.worldMonths = 128;
  env.S.tick(env.state, 128);
  assert.ok(x.events.history.some(row => row.category === '后果'));

  const monthly = create('month-idempotent', 'merchant');
  const mx = monthly.S.ensure(monthly.state);
  mx.lastTick = 120;
  monthly.state.worldMonths = 121;
  const changed = monthly.S.tick(monthly.state, 121);
  assert.ok(changed > 0);
  assert.equal(mx.lastTick, 121);
  const snapshot = JSON.stringify(monthly.state);
  assert.equal(monthly.S.tick(monthly.state, 121), 0);
  assert.equal(JSON.stringify(monthly.state), snapshot);
});

test('弟子体系：招募、培养、考核、首席、圣子、长老、历练、开宗、飞升与回援', () => {
  const env = create('disciples', 'sword');
  const x = readyForWork(env, 5);
  x.lastTick = 120;
  const fair = env.S.holdRecruitment(env.state, { free:true });
  assert.equal(fair.ok, true, fair.msg);
  assert.ok(x.candidates.length >= 2);
  const candidateId = x.candidates[0].id;
  const joined = env.S.recruitCandidate(env.state, candidateId);
  assert.equal(joined.ok, true, joined.msg);
  assert.ok(x.coreDisciples.some(row => row.id === candidateId));
  const mass = env.S.recruit(env.state, { count:20 });
  assert.equal(mass.ok, true, mass.msg);
  assert.ok(x.groups.reduce((sum, row) => sum + row.count, 0) >= 23);
  for(let i = 0; i < 3; i++){
    const extra = env.S.recruit(env.state, { quality:i === 0 ? 'tianjiao' : 'normal' });
    assert.equal(extra.ok, true, extra.msg);
  }

  const core = x.coreDisciples.find(row => row.status === '在宗');
  const growth0 = core.growth;
  const train = env.S.trainCore(env.state, core.id, 'growth');
  assert.equal(train.ok, true, train.msg);
  assert.ok(core.growth > growth0 || core.realm > 1);
  assert.equal(env.S.holdAssessment(env.state).ok, true);
  assert.equal(env.S.electChief(env.state).ok, true);
  assert.equal(env.S.appointSaint(env.state).ok, true);

  core.realm = 6;
  core.loyalty = 80;
  core.status = '在宗';
  const elder = env.S.appointElder(env.state, core.id, '大长老');
  assert.equal(elder.ok, true, elder.msg);
  assert.equal(x.elders.length, 1);
  assert.equal(env.S.designateHeir(env.state, core.id).ok, true);

  const traveller = x.coreDisciples.find(row => row.status === '在宗' && row.id !== core.id);
  assert.ok(traveller);
  const trip = env.S.sendExpedition(env.state, traveller.id, 'ruin');
  assert.equal(trip.ok, true, trip.msg);
  env.state.worldMonths = trip.expedition.returnAt;
  env.S.tick(env.state, trip.expedition.returnAt);
  assert.equal(x.expeditions.find(row => row.id === trip.expedition.id).status, 'done');
  assert.equal(traveller.status, '在宗');

  const founder = x.coreDisciples.find(row => row.status === '在宗' && row.id !== core.id);
  founder.realm = 5;
  founder.loyalty = 90;
  const fief = env.S.grantFief(env.state, founder.id);
  assert.equal(fief.ok, true, fief.msg);
  assert.equal(founder.status, '开宗');
  assert.ok(x.world.factions[fief.faction.id]);

  const ascender = x.coreDisciples.find(row => row.status === '在宗' && row.id !== core.id && row.id !== founder.id);
  ascender.realm = 10;
  ascender.potential = 96;
  const ascend = env.S.ascendCore(env.state, ascender.id);
  assert.equal(ascend.ok, true, ascend.msg);
  assert.equal(ascender.status, '飞升');
  assert.equal(x.legacy.ascendedMarks, 1);
  const beforeAid = x.modifiers.length;
  const leaver = x.coreDisciples.find(row => row.status === '在宗' && row.id !== core.id && row.id !== ascender.id);
  assert.equal(env.S.dismissCore(env.state, leaver.id, '测试离山').ok, true);
  const aid = env.S.callForAid(env.state);
  assert.equal(aid.ok, true, aid.msg);
  assert.ok(x.modifiers.length > beforeAid);

  const activeBefore = env.S.computeStats(env.state).coreCount;
  const activeCore = x.coreDisciples.find(row => row.alive && row.status === '在宗');
  assert.ok(activeCore);
  activeCore.status = '离山';
  assert.equal(env.S.computeStats(env.state).coreCount, activeBefore - 1);
  assert.equal(jsonEqual(x), true);
});

test('政治权力斗争：治理、派系、清查、继承、退位与叛乱处置', () => {
  const env = create('politics', 'comprehensive');
  const x = readyForWork(env, 6);
  x.lastTick = 120;
  assert.equal(env.S.setGovernance(env.state, 'merit').ok, true);
  const faction = env.S.formFaction(env.state, '寒门新政派', '新政');
  assert.equal(faction.ok, true, faction.msg);
  assert.equal(env.S.patronizeFaction(env.state, faction.faction.id).ok, true);
  assert.equal(env.S.mediateFactions(env.state).ok, true);
  x.politics.corruption = 45;
  const audit = env.S.auditSect(env.state);
  assert.equal(audit.ok, true, audit.msg);
  assert.ok(x.politics.corruption < 45);
  const removable = x.factions.find(row => row.influence <= 55);
  assert.ok(removable);
  assert.equal(env.S.purgeFaction(env.state, removable.id).ok, true);

  const core = x.coreDisciples[0];
  core.realm = 6;
  core.loyalty = 80;
  assert.equal(env.S.appointElder(env.state, core.id, '传功长老').ok, true);
  const elderId = x.elders[0].id;
  assert.equal(env.S.removeElder(env.state, elderId).ok, true);
  assert.equal(env.S.setSuccessionLaw(env.state, 'merit').ok, true);
  assert.equal(env.S.designateHeir(env.state, core.id).ok, true);
  x.politics.rebellionRisk = 85;
  const rebellion = env.S.handleRebellion(env.state, 'reform');
  assert.equal(rebellion.ok, true, rebellion.msg);
  assert.ok(x.politics.rebellionRisk < 85);
  assert.equal(env.S.abdicate(env.state, 'elder', core.id).ok, true);
  assert.equal(x.politics.retired, true);
  assert.equal(x.politics.playerRole, '太上长老');
  assert.equal(env.S.takeBackPower(env.state).ok, true);
  assert.equal(x.politics.retired, false);
  assert.equal(jsonEqual(x), true);
});

test('外交全行动：遣使、结盟、附庸、保护、威胁、联姻、纳贡、停战与交换', () => {
  const env = create('diplomacy', 'merchant');
  const x = readyForWork(env, 12);
  x.legacy.territory = 25;
  x.resources.influence = 3000;
  x.resources.prestige = 3000;
  const ids = Object.keys(x.world.factions).filter(id => id !== 'player' && x.world.factions[id].alive).slice(0, 5);
  ids.forEach(id => {
    const f = x.world.factions[id];
    f.power = 70; f.territory = 1; f.buildingLevel = 1; f.stability = 40; f.wealth = 900; f.ambition = 30;
  });
  const a = ids[0];
  const row = env.S.relationOf(env.state, a, true);
  assert.equal(env.S.diplomacy(env.state, a, 'envoy').ok, true);
  assert.equal(env.S.diplomacy(env.state, a, 'envoy').ok, false);
  assert.equal(env.S.diplomacy(env.state, a, 'gift').ok, true);
  row.relation = 80;
  assert.equal(env.S.diplomacy(env.state, a, 'alliance').ok, true);
  assert.equal(row.ally, true);
  assert.equal(env.S.diplomacy(env.state, a, 'break').ok, true);
  row.relation = 70;
  assert.equal(env.S.diplomacy(env.state, a, 'protect').ok, true);
  assert.equal(env.S.diplomacy(env.state, a, 'break').ok, true);
  row.relation = 70;
  assert.equal(env.S.diplomacy(env.state, a, 'marriage').ok, true);
  assert.equal(row.marriage, true);
  assert.equal(env.S.diplomacy(env.state, a, 'break').ok, true);
  row.relation = 55;
  assert.equal(env.S.diplomacy(env.state, a, 'vassalize').ok, true);
  assert.equal(row.status, 'vassal');
  assert.equal(env.S.diplomacy(env.state, a, 'break').ok, true);
  row.relation = 20;
  const stones0 = env.state.stones;
  assert.equal(env.S.diplomacy(env.state, a, 'threaten').ok, true);
  assert.ok(env.state.stones > stones0);
  assert.equal(env.S.diplomacy(env.state, a, 'tribute', { direction:'demand' }).ok, true);
  assert.equal(env.S.diplomacy(env.state, a, 'truce').ok, true);
  assert.equal(row.status, 'truce');

  const b = ids[1];
  const brow = env.S.relationOf(env.state, b, true);
  brow.relation = 20;
  const supplies0 = x.resources.supplies;
  const sell = env.S.diplomacy(env.state, b, 'exchange', { resource:'supplies', qty:5, direction:'sell' });
  assert.equal(sell.ok, true, sell.msg);
  assert.ok(x.resources.supplies < supplies0);
  const c = ids[2];
  assert.equal(env.S.diplomacy(env.state, c, 'spy').ok, true);
  env.S.relationOf(env.state, c, true).truceUntil = 0;
  const declared = env.S.diplomacy(env.state, c, 'declarewar', { goal:'resource' });
  assert.equal(declared.ok, true, declared.msg);
  assert.ok(env.W.listWars(env.state, 'active').some(war => war.targetId === c));
  assert.equal(jsonEqual(env.W.ensure(env.state)), true);
});

test('100 个种子的长期世界演化：不灭绝、不溢出、保持变化与规模约束', () => {
  const env = load('world-sim');
  const signatures = new Set();
  let historyChanged = 0;
  for(let index = 0; index < 100; index++){
    const state = {
      created:true, worldMonths:120, worldSeed:'world-long-' + index, stones:500,
      sect:null, realm:3, v6Life:{ seed:'world-long-' + index, generation:1 }
    };
    env.S.ensure(state);
    const result = env.S.simulateWorld(state, 180);
    assert.equal(result.months, 180);
    assert.ok(result.endAlive >= 64, 'seed ' + index + ' alive=' + result.endAlive);
    assert.ok(result.endAlive <= result.stats.total);
    assert.equal(result.overflow, false, 'seed ' + index + ' overflow');
    const alive = Object.keys(state.v10Sect.world.factions).map(id => state.v10Sect.world.factions[id]).filter(f => f.alive);
    assert.ok(alive.every(f => Number.isFinite(f.power) && f.power >= 20 && f.power <= 1000000));
    assert.ok(alive.every(f => Number.isFinite(f.wealth) && f.wealth >= 0 && f.wealth <= 100000000));
    assert.ok(alive.every(f => Number.isFinite(f.territory) && f.territory >= 0 && f.territory <= 200));
    if(state.v10Sect.world.history.length > 1) historyChanged++;
    signatures.add([result.endAlive, result.maxPower, result.stats.wars, result.stats.extinctions].join(':'));
  }
  assert.ok(historyChanged >= 80);
  assert.ok(signatures.size >= 2);
});

test('终极目标：大计成本、硬性条件与完成奖励', () => {
  const env = create('ultimate-goal', 'comprehensive');
  const x = readyForWork(env, 10);
  assert.equal(env.S.setGoal(env.state, 'unify_mortal').ok, true);
  const influence0 = x.resources.influence;
  for(let i = 0; i < 5; i++){
    const project = env.S.launchGoalProject(env.state, 'unify_mortal');
    assert.equal(project.ok, true, project.msg);
  }
  assert.ok(x.resources.influence <= influence0 - 50);
  x.rank = 10;
  x.legacy.territory = 20;
  const ids = Object.keys(x.world.factions).filter(id => id !== 'player' && x.world.factions[id].alive).slice(0, 6);
  ids.forEach(id => { env.S.relationOf(env.state, id, true).status = 'vassal'; });
  const progress = env.S.goalProgress(env.state, 'unify_mortal');
  assert.equal(progress.ready, true, JSON.stringify(progress.unmet));
  const done = env.S.completeGoal(env.state, 'unify_mortal');
  assert.equal(done.ok, true, done.msg);
  assert.ok(x.goals.completed.includes('unify_mortal'));
  assert.ok(x.legacy.goalsCompleted.includes('unify_mortal'));
  assert.equal(jsonEqual(x), true);
});

test('超后期：举宗飞升、上界分宗、供奉幂等、诸天议会与宗主退位', () => {
  const env = create('late-game', 'comprehensive');
  const x = readyForWork(env, 11);
  const asc = env.S.ascendSect(env.state);
  assert.equal(asc.ok, true, asc.msg);
  assert.ok(x.legacy.upperRealm);
  const branch = env.S.establishUpperBranch(env.state, 'taichu');
  assert.equal(branch.ok, true, branch.msg);
  assert.ok(x.legacy.branches.some(row => row.worldId === 'taichu'));
  const stones0 = env.state.stones;
  const offering = env.S.collectOffering(env.state);
  assert.equal(offering.ok, true, offering.msg);
  assert.ok(env.state.stones > stones0);
  const repeat = env.S.collectOffering(env.state);
  assert.equal(repeat.ok, false);
  assert.equal(repeat.duplicate, true);
  x.resources.influence = 400;
  x.resources.prestige = 600;
  const council = env.S.heavenlyCouncil(env.state, '诸天互不侵犯');
  assert.equal(council.ok, true, council.msg);
  assert.equal(council.passed, true);
  assert.ok(x.legacy.councilPassed >= 1);
  const core = x.coreDisciples[0];
  core.realm = 8;
  core.status = '在宗';
  assert.equal(env.S.designateHeir(env.state, core.id).ok, true);
  assert.equal(env.S.abdicate(env.state, 'hidden', core.id).ok, true);
  assert.equal(x.politics.playerRole, '幕后老祖');
  assert.equal(env.S.takeBackPower(env.state).ok, true);
});

test('跨世传承：封存演化、重入、废墟重立与新建宗门不丢前世记录', () => {
  const env = create('legacy-strong', 'sword');
  const x = readyForWork(env, 8);
  x.legacy.territory = 6;
  const prepared = env.S.prepareReincarnation(env.state);
  assert.equal(prepared.ok, true, prepared.msg);
  assert.ok(prepared.snapshot.name);
  const strongNext = load('legacy-strong-next', { stones:500 });
  const applied = env.S.applyReincarnationLegacy(strongNext.state, prepared.snapshot, { months:24, seed:'next' });
  assert.equal(applied.ok, true, applied.msg);
  assert.equal(env.S.pastSects(strongNext.state).length, 1);
  const past = env.S.pastSects(strongNext.state)[0];
  assert.notEqual(past.status, 'fallen');
  const joined = env.S.joinPastSect(strongNext.state, past.id, {});
  assert.equal(joined.ok, true, joined.msg);
  assert.equal(env.S.ensure(strongNext.state).created, true);
  assert.ok(env.S.ensure(strongNext.state).flags.past_life_return);

  const keep = load('legacy-create-keep', { stones:500 });
  const appliedKeep = env.S.applyReincarnationLegacy(keep.state, prepared.snapshot, { months:18, seed:'keep' });
  assert.equal(appliedKeep.ok, true, appliedKeep.msg);
  const beforePast = env.S.pastSects(keep.state).map(row => row.id);
  const generation = env.S.ensure(keep.state).legacy.generation;
  const created = env.S.createSect(keep.state, {
    name:'今世新宗', title:'今世祖师', badge:'新', motto:'重开山门', technique:'今世经',
    alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'comprehensive'
  }, { free:true });
  assert.equal(created.ok, true, created.msg);
  const keepX = env.S.ensure(keep.state);
  assert.deepEqual(env.S.pastSects(keep.state).map(row => row.id), beforePast);
  assert.equal(keepX.legacy.generation, generation);

  const weak = create('legacy-weak', 'comprehensive');
  const wx = weak.S.ensure(weak.state);
  wx.rank = 0;
  wx.politics.stability = 12;
  wx.politics.corruption = 92;
  wx.coreDisciples = [];
  wx.resources.prestige = 0;
  wx.buildings = { main_hall:{ level:1, condition:30, builtAt:1, lastEventAt:0, damagedAt:0 } };
  const weakSnap = weak.S.prepareReincarnation(weak.state).snapshot;
  const fallenNext = load('legacy-fallen-next', { stones:500 });
  const fallenApplied = env.S.applyReincarnationLegacy(fallenNext.state, weakSnap, { months:2400, seed:'ashes' });
  assert.equal(fallenApplied.ok, true, fallenApplied.msg);
  const fallen = env.S.pastSects(fallenNext.state)[0];
  assert.equal(fallen.status, 'fallen');
  const rebuild = env.S.rebuildPastSect(fallenNext.state, fallen.id);
  assert.equal(rebuild.ok, true, rebuild.msg);
  assert.equal(env.S.ensure(fallenNext.state).created, true);
  assert.ok(env.S.ensure(fallenNext.state).flags.ashes_reborn);
});

test('面板与静态约束：真实操作按钮、关系 SVG、独立命名空间、无随机时间源', () => {
  const env = create('panel', 'sword');
  const x = env.S.ensure(env.state);
  assert.match(env.S.panelHtml(env.state), /data-v10sect="advanceMonth"/);
  x.ui.tab = 'build';
  assert.match(env.S.panelHtml(env.state), /data-v10sect="build"/);
  x.ui.tab = 'diplomacy';
  const html = env.S.panelHtml(env.state);
  assert.match(html, /<svg/);
  assert.match(html, /data-v10sect="diplomacy"/);
  assert.match(html, /data-action="declareWar"/);
  assert.equal(env.S.openPanel(env.state), false);
  for(const file of ['src/v10_sect_data.js', 'src/v10_sect.js']){
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.equal(/Math\.random|Date\.now/.test(source), false, file + ' 使用了非确定性随机或时间源');
  }
});

console.log(`\nV10Sect test result: ${passed} passed, ${failed} failed`);
if(failed) process.exit(1);
