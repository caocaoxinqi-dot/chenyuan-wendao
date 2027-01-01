import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'reports', 'open-07');
fs.mkdirSync(reportDir, { recursive: true });

let passed = 0;
let failed = 0;
const failures = [];

async function test(name, fn){
  try {
    await fn();
    passed++;
    console.log('PASS', name);
  } catch(error) {
    failed++;
    failures.push(name + ': ' + (error && error.message ? error.message : String(error)));
    console.error('FAIL', name);
    console.error(error && error.stack ? error.stack : error);
  }
}

function load(seed, overrides){
  const ctx = { console };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for(const file of ['src/v10_sect_data.js', 'src/v10_sect.js', 'src/v10_war.js', 'src/v10_open_07_factions.js']){
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename:file });
  }
  const state = Object.assign({
    created:false, worldMonths:1, worldSeed:seed, stones:200, ageMonths:0,
    hp:100, heartDemon:5, name:'势力测试者', v6Life:{ seed, generation:1, profileVersion:1 }
  }, overrides || {});
  ctx.state = state;
  return { ctx, state, F:ctx.V10Factions, S:ctx.V10Sect, W:ctx.V10War };
}

function ready(seed, overrides){
  const env = load(seed, overrides);
  const x = env.F.ensure(env.state);
  return Object.assign(env, { x });
}

function advance(env, targetMonth){
  const to = Math.max(env.state.worldMonths, Math.round(targetMonth));
  while(env.state.worldMonths < to){
    env.state.worldMonths += 1;
    env.F.tickWorld(env.state, env.state.worldMonths);
  }
}

function advanceBy(env, months){
  advance(env, env.state.worldMonths + Math.max(0, Math.round(months)));
}

function openDisputeForTest(env, label, opts){
  const { state:s, F, x } = env;
  opts = opts || {};
  const places = Object.values(x.places).filter(p => p && p.ownerId && x.factions[p.ownerId] && x.factions[p.ownerId].alive);
  let serial = 0;
  for(const place of places.slice(0, 80)){
    const defender = x.factions[place.ownerId];
    const candidates = Object.values(x.factions).filter(f => f && f.alive && f.id !== defender.id && f.id !== (opts.excludeFactionId || ''));
    for(const claimant of candidates.slice(0, 40)){
      const id = 'dsp_open07_' + label + '_' + (++serial);
      claimant.resources.grain = Math.max(90, claimant.resources.grain || 0);
      claimant.resources.treasury = Math.max(90, claimant.resources.treasury || 0);
      claimant.military.troops = Math.max(60, claimant.military.troops || 0);
      claimant.military.deployed = 0;
      defender.resources.grain = Math.max(90, defender.resources.grain || 0);
      defender.resources.treasury = Math.max(90, defender.resources.treasury || 0);
      defender.military.troops = Math.max(60, defender.military.troops || 0);
      defender.military.deployed = 0;
      const opened = F.openDispute(s, {
        id, placeId:place.id, claimantId:claimant.id, defenderId:defender.id,
        title:'07 测试争端 · ' + place.name, warningAt:s.worldMonths + 1, deadline:s.worldMonths + 1,
        tension:88, severity:76, cause:{ kind:'test_claim', summary:'双方对同一处关隘的旧契与税册争执不下。', proof:'旧契抄本与税册可以公开核验。', evidenceSide:'challenger' }
      });
      if(!opened.ok && !opened.duplicate) continue;
      const dispute = x.disputes[id];
      dispute.stage = 'standoff';
      dispute.deadline = s.worldMonths;
      const started = F.startCampaign(s, id, { claimantTroops:opts.troops || 20, defenderTroops:opts.troops || 20 });
      if(started.ok) return { id, dispute, place, claimant, defender, campaign:started.campaign };
    }
  }
  throw new Error('无法为测试建立一场合法战役：可能所有相邻组合均受既有盟约约束');
}

function createSectEnv(seed){
  const env = load(seed, { created:false });
  const res = env.S.createSect(env.state, {
    name:'万象观', title:'开山祖师', badge:'观', motto:'山河有主，众生有路。',
    technique:'万象归元经', alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'comprehensive'
  }, { free:true });
  assert.equal(res.ok, true, res.msg || res.text);
  env.x = env.F.ensure(env.state);
  return env;
}

function legacyStrong(seed, rank){
  const env = load(seed, {
    created:true, worldMonths:120, worldSeed:seed, stones:80000, realm:10, hp:100,
    heartDemon:5, name:'旧战争测试者', ageMonths:360
  });
  const created = env.S.createSect(env.state, {
    name:'战旗问道宗', title:'开山祖师', badge:'战', motto:'山河为局，众生为棋。',
    technique:'万象归元经', alignment:'neutral', site:'qingfeng', recruitStandard:'balanced', route:'sword'
  }, { free:true });
  assert.equal(created.ok, true, created.msg || created.text);
  const sx = env.S.ensure(env.state);
  env.state.stones = 80000;
  env.state.worldMonths = 120;
  sx.lastTick = 120;
  sx.rank = rank == null ? 8 : rank;
  sx.resources.supplies = 3000;
  sx.resources.herbs = 1000;
  sx.resources.ore = 1000;
  sx.resources.pills = 500;
  sx.resources.contribution = 3000;
  sx.resources.influence = 1800;
  sx.resources.prestige = 1800;
  sx.legacy.territory = 35;
  const core = sx.coreDisciples[0];
  core.realm = 15; core.potential = 100; core.loyalty = 100; core.status = '在宗';
  const group = sx.groups[0];
  group.count = 1200; group.avgRealm = 10; group.avgPotential = 80; group.loyalty = 92; group.morale = 92;
  sx.groups = [group];
  const targetId = Object.keys(sx.world.factions).find(id => id !== 'player' && sx.world.factions[id].alive);
  const target = sx.world.factions[targetId];
  target.power = 55; target.territory = 1; target.wealth = 220; target.population = 45;
  target.talent = 20; target.stability = 20; target.buildingLevel = 1; target.aggression = 0.2;
  env.F.ensure(env.state);
  return Object.assign(env, { sx, targetId, target });
}

await test('纯查询不初始化存档，未探明敌情只显示区间', async () => {
  const env = load('query-pure');
  const before = JSON.stringify(env.state);
  assert.equal(env.state.v10Factions, undefined);
  const view = env.F.view(env.state);
  const offers = env.F.offers(env.state);
  const audit = env.F.audit(env.state);
  assert.equal(env.state.v10Factions, undefined);
  assert.equal(JSON.stringify(env.state), before);
  assert.ok(view.factions.length >= 96);
  assert.ok(offers.some(o => o.id === 'world:overview'));
  assert.equal(audit.ok, true);
  const hidden = view.factions.find(f => !f.isPlayer && f.power && f.power.known === false);
  assert.ok(hidden);
  assert.match(hidden.power.label, /未探明/);
});

await test('反例：无实际库存不能护送、送药或开战，失败不留净出库与部署', async () => {
  const env = ready('counter-supply');
  const { state:s, F, x } = env;
  const dispute = Object.values(x.disputes).find(d => d && d.placeId && x.places[d.placeId]);
  assert.ok(dispute);
  s.stones = 120;
  x.player.leverage = 8;
  x.player.membershipId = '';
  x.player.memberships = [];
  Object.values(x.factions).forEach(f => {
    f.resources.grain = 0;
    f.resources.medicine = 0;
  });
  const ledgerBefore = x.ledger.length;
  const stonesBefore = s.stones;
  const place = x.places[dispute.placeId];
  const grainBefore = Number(place.grainStock || 0);
  const medicineBefore = place.medicineStock;
  const escort = F.act(s, 'dispute:' + dispute.id, 'escort', { sourceId:'' });
  assert.equal(escort.ok, false);
  const rescue = F.act(s, 'dispute:' + dispute.id, 'rescue', { sourceId:'' });
  assert.equal(rescue.ok, false);
  assert.equal(s.stones, stonesBefore);
  assert.equal(x.ledger.length, ledgerBefore);
  assert.equal(Number(place.grainStock || 0), grainBefore);
  assert.equal(place.medicineStock, medicineBefore);

  dispute.stage = 'standoff';
  dispute.deadline = s.worldMonths;
  const claimant = x.factions[dispute.claimantId];
  const defender = x.factions[dispute.defenderId];
  [claimant, defender].forEach(f => {
    f.military.troops = 40;
    f.military.deployed = 0;
    f.resources.grain = 0;
  });
  const noArmy = F.startCampaign(s, dispute.id, { claimantTroops:12, defenderTroops:12 });
  assert.equal(noArmy.ok, false);
  assert.equal(claimant.military.deployed, 0);
  assert.equal(defender.military.deployed, 0);
  assert.equal(claimant.resources.grain, 0);
  assert.equal(defender.resources.grain, 0);
  assert.equal(Object.values(x.campaigns).some(c => c.disputeId === dispute.id && c.stage === 'active'), false);

  claimant.resources.grain = 50;
  defender.resources.grain = 0;
  const claimantGrain = claimant.resources.grain;
  const rollback = F.startCampaign(s, dispute.id, { claimantTroops:12, defenderTroops:12 });
  assert.equal(rollback.ok, false);
  assert.equal(claimant.military.deployed, 0);
  assert.equal(claimant.resources.grain, claimantGrain);
  assert.equal(Object.values(x.campaigns).some(c => c.disputeId === dispute.id && c.stage === 'active'), false);
  assert.equal(F.audit(s).ok, true);
});

await test('反例：调停与担保余额不足时不留下半截扣款或托管', async () => {
  const env = ready('counter-mediation');
  const { state:s, F, x } = env;
  const d = Object.values(x.disputes).find(row => row && row.stage !== 'settled');
  assert.ok(d);
  const snap = () => ({ stones:s.stones, leverage:x.player.leverage, ledger:x.ledger.length, escrow:x.player.escrow.length, fact:x.outbox.length });

  s.stones = 7;
  x.player.leverage = 5;
  let before = snap();
  let res = F.act(s, 'dispute:' + d.id, 'mediate', {});
  assert.equal(res.ok, false);
  assert.deepEqual(snap(), before);

  s.stones = 8;
  x.player.leverage = 1;
  before = snap();
  res = F.act(s, 'dispute:' + d.id, 'mediate', {});
  assert.equal(res.ok, false);
  assert.deepEqual(snap(), before);

  s.stones = 29;
  x.player.leverage = 2;
  before = snap();
  res = F.act(s, 'dispute:' + d.id, 'guarantee', {});
  assert.equal(res.ok, false);
  assert.deepEqual(snap(), before);

  s.stones = 40;
  x.player.leverage = 0;
  before = snap();
  res = F.act(s, 'dispute:' + d.id, 'guarantee', {});
  assert.equal(res.ok, false);
  assert.deepEqual(snap(), before);
  assert.equal(x.player.escrow.length, 0);
});

await test('拒绝、旁观与保持中立不扣钱、不征召，也不关闭后续入口', async () => {
  const env = ready('neutral-refusal');
  const { state:s, F, x } = env;
  const d = Object.values(x.disputes).find(row => row && row.stage !== 'settled');
  const factionOffer = F.offers(s).find(o => o.id.indexOf('faction:') === 0);
  const faction = factionOffer ? x.factions[factionOffer.id.slice(8)] : null;
  assert.ok(d && faction);
  const stones = s.stones;
  const ledger = x.ledger.length;
  const activeCombatants = () => Object.values(x.player.combatants).filter(c => c && c.active !== false).length;
  assert.equal(F.act(s, 'world:overview', 'lay_low', {}).ok, true);
  assert.equal(F.act(s, 'faction:' + faction.id, 'refuse', {}).ok, true);
  assert.equal(F.act(s, 'dispute:' + d.id, 'stay_neutral', {}).ok, true);
  assert.equal(s.stones, stones);
  assert.equal(x.ledger.length, ledger);
  assert.equal(activeCombatants(), 0);
  assert.ok(x.player.neutral[d.id]);
  assert.ok(F.offers(s).some(o => o.id === 'world:overview'));
  assert.ok(F.offers(s).some(o => o.id === 'faction:' + faction.id));
  assert.notEqual(d.stage, 'closed');

  s.stones = 100;
  x.player.leverage = 8;
  assert.equal(F.act(s, 'dispute:' + d.id, 'mediate', {}).ok, true);
  const stonesAfter = s.stones;
  const again = F.act(s, 'dispute:' + d.id, 'mediate', {});
  assert.equal(again.ok, false);
  assert.equal(s.stones, stonesAfter);
});

await test('战役、赔偿、人物死亡事实与个人对决都只结算一次', async () => {
  const env = ready('idempotent-settlement');
  const { state:s, F, x } = env;
  const setup = openDisputeForTest(env, 'duplicate');
  const campId = setup.campaign.id;
  const winner = setup.place.ownerId === setup.claimant.id ? 'defender' : 'claimant';
  const settled = F.settleCampaign(s, campId, winner);
  assert.equal(settled.ok, true);
  assert.equal(settled.outcome.controlChanged, true);
  assert.ok(settled.outcome.officeLosses.length >= 1);
  assert.equal(settled.outcome.officeLosses[0].causeId, setup.dispute.causeId);
  assert.equal(settled.outcome.officeLosses[0].disputeId, setup.id);
  const ownerAfter = setup.place.ownerId;
  const repCount = () => x.ledger.filter(row => row && row.kind === 'reparations' && row.ref === campId).length;
  const repBefore = repCount();
  const warEndFacts = () => x.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.warId === campId).length;
  const factsBefore = warEndFacts();
  const stoneBefore = s.stones;
  const duplicate = F.settleCampaign(s, campId, winner);
  assert.equal(duplicate.ok, false);
  assert.equal(setup.place.ownerId, ownerAfter);
  assert.equal(s.stones, stoneBefore);
  assert.equal(repCount(), repBefore);
  assert.equal(warEndFacts(), factsBefore);
  assert.equal(F.audit(s).ok, true);

  const withOffice = Object.values(x.factions).find(f => f.alive && f.offices.some(o => o && !o.vacant));
  const office = withOffice.offices.find(o => o && !o.vacant);
  const lossBefore = withOffice.positionLosses.length;
  const deathFact = {
    id:'people-died-open07-1', type:'people.died', month:s.worldMonths,
    worldId:withOffice.worldId, actorIds:[office.personId],
    data:{ personId:office.personId, source:'06' }
  };
  const dead = F.consume(s, deathFact);
  assert.equal(dead.ok, true);
  const deadAgain = F.consume(s, deathFact);
  assert.equal(deadAgain.ok, true);
  assert.equal(deadAgain.duplicate, true);
  assert.equal(withOffice.positionLosses.length, lossBefore + 1);
  assert.ok(withOffice.positionLosses.some(row => row.personId === office.personId && row.causeId === 'death_people-died-open07-1'));

  const duelEnv = ready('idempotent-duel');
  const duelSetup = openDisputeForTest(duelEnv, 'duel');
  const duelFirst = duelEnv.F.consume(duelEnv.state, {
    id:'duel-open07-a', type:'paths.duelSettled', month:duelEnv.state.worldMonths,
    worldId:duelSetup.place.worldId, actorIds:['player'],
    data:{ campaignId:duelSetup.campaign.id, winnerSide:'claimant', source:'09' }
  });
  assert.equal(duelFirst.ok, true);
  const duelSecond = duelEnv.F.consume(duelEnv.state, {
    id:'duel-open07-b', type:'paths.duelSettled', month:duelEnv.state.worldMonths,
    worldId:duelSetup.place.worldId, actorIds:['player'],
    data:{ campaignId:duelSetup.campaign.id, winnerSide:'defender', source:'09' }
  });
  assert.equal(duelSecond.ok, true);
  assert.equal(duelSecond.duplicate, true);
  const liveDuelCampaign = duelEnv.x.campaigns[duelSetup.campaign.id];
  assert.equal(liveDuelCampaign.duelSettledId, 'duel-open07-a');
  assert.equal(liveDuelCampaign.duel.winnerSide, 'claimant');
});

await test('同一渡口三周年对照：旁观、促和、断粮、志愿参战产生不同真值', async () => {
  function runPath(kind){
    const env = ready('ferry-path');
    const { state:s, F, x } = env;
    const id = 'dsp_yaogu_ferry';
    const d = x.disputes[id];
    assert.ok(d, '固定种子应生成妖古城渡口争端');
    x.player.leverage = 20;
    s.stones = 200;
    const originalOwner = x.places[d.placeId].ownerId;
    advance(env, d.warningAt);
    assert.equal(d.stage, 'standoff');
    const actionMonth = s.worldMonths;
    const effort = { kind, actionMonth, originalOwner };

    if(kind === 'mediate'){
      const res = F.act(s, 'dispute:' + id, 'mediate', {});
      assert.equal(res.ok, true, res.reason);
      assert.ok(res.facts.some(f => f.type === 'factions.treaty'));
      assert.ok(x.outbox.some(f => f && f.type === 'factions.view'));
    } else if(kind === 'cut'){
      const res = F.act(s, 'dispute:' + id, 'cut_supply', { side:'claimant' });
      assert.equal(res.ok, true, res.reason);
      assert.ok(res.facts.some(f => f.type === 'factions.embargo' && f.data && f.data.active));
      assert.ok(x.outbox.some(f => f && f.type === 'factions.view'));
      assert.ok(res.embargo && res.embargo.active);
      const place = x.places[d.placeId];
      assert.ok(place.blockedBy.includes(res.embargo.id));
      assert.ok(place.routes.some(r => !r.open));
      effort.embargoId = res.embargo.id;
    } else if(kind === 'join'){
      while(d.stage !== 'war' && s.worldMonths < actionMonth + 18){
        s.worldMonths += 1;
        F.tickWorld(s, s.worldMonths);
      }
      assert.equal(d.stage, 'war');
      const res = F.act(s, 'dispute:' + id, 'join_defender_war', {});
      assert.equal(res.ok, true, res.reason);
      assert.ok(x.outbox.some(f => f && f.type === 'factions.view'));
      effort.campId = d.warId;
      assert.equal(x.player.combatants[d.warId].active, true);
    }

    advance(env, actionMonth + 36);
    const place = x.places[d.placeId];
    const camps = Object.values(x.campaigns).filter(c => c.disputeId === id);
    const final = {
      env, x, d, place, camps, effort,
      owner:place.ownerId,
      prosperity:place.prosperity,
      shortage:!!place.shortage,
      medicine:place.medicineStock,
      open:place.routes.some(r => r.open),
      allRoutesOpen:place.routes.every(r => r.open),
      relation:F.relationOf(x, d.claimantId, d.defenderId, s),
      claimantStanding:Number(x.player.standing[d.claimantId] || 0),
      defenderStanding:Number(x.player.standing[d.defenderId] || 0),
      campaign:camps[0] || null
    };
    assert.equal(F.audit(s).ok, true, JSON.stringify(F.audit(s).issues));
    return final;
  }

  const none = runPath('none');
  const mediate = runPath('mediate');
  const cut = runPath('cut');
  const join = runPath('join');

  assert.equal(none.campaign && none.campaign.stage, 'ended');
  assert.equal(none.campaign.rounds.length, 10);
  assert.equal(none.campaign.outcome.winner, 'claimant');
  assert.equal(none.campaign.outcome.reparations, 30);
  assert.equal(none.owner, none.effort.originalOwner);
  assert.equal(none.shortage, true);
  assert.equal(none.open, true);

  assert.equal(mediate.camps.length, 0);
  assert.equal(mediate.x.stats.mediations, 1);
  assert.equal(mediate.owner, none.owner);
  assert.equal(mediate.shortage, false);
  assert.ok(mediate.medicine >= 4);
  assert.ok(mediate.prosperity < none.prosperity);
  assert.ok(mediate.claimantStanding > none.claimantStanding);

  assert.equal(cut.campaign && cut.campaign.stage, 'ended');
  assert.ok(cut.campaign.rounds.length > none.campaign.rounds.length);
  assert.ok(cut.campaign.outcome.reparations > none.campaign.outcome.reparations);
  assert.ok(cut.campaign.sides.claimant.supplied < none.campaign.sides.claimant.supplied);
  assert.ok(cut.prosperity < none.prosperity);
  assert.equal(cut.owner, none.owner);
  assert.equal(cut.open, true);
  assert.equal(cut.allRoutesOpen, true);
  assert.equal(cut.x.embargoes[cut.effort.embargoId].active, false);
  assert.equal(cut.place.blockedBy.includes(cut.effort.embargoId), false);
  assert.ok(cut.claimantStanding < none.claimantStanding);

  assert.equal(join.campaign && join.campaign.stage, 'ended');
  assert.ok(join.campaign.rounds.length > none.campaign.rounds.length);
  assert.ok(join.campaign.outcome.reparations > none.campaign.outcome.reparations);
  assert.equal(join.x.player.combatants[join.effort.campId].active, false);
  assert.equal(join.x.player.combatants[join.effort.campId].side, 'defender');
  assert.ok(join.defenderStanding > none.defenderStanding);
  assert.ok(join.claimantStanding < none.claimantStanding);
  assert.equal(join.shortage, true);
  assert.equal(join.open, true);

  for(const run of [none, mediate, cut, join]){
    const transfers = run.x.ledger.filter(row => row && ['transfer', 'reparations'].indexOf(row.kind) >= 0);
    for(const row of transfers){
      assert.ok(row.id, '账本条目必须有稳定 id');
      assert.ok(row.source, '转移必须有来源: ' + JSON.stringify(row));
      assert.ok(row.dest, '转移必须有去向: ' + JSON.stringify(row));
    }
    if(run.campaign){
      const warFacts = run.x.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.campaignId === run.campaign.id);
      assert.equal(warFacts.length, 1);
      assert.equal(warFacts[0].data.causeId, run.d.causeId);
      assert.equal(warFacts[0].data.disputeId, run.d.id);
    }
  }
});

await test('二十年长局：势力衰亡、复立、分裂均发生，资源非负且无重复赔偿', async () => {
  const env = ready('c');
  const { state:s, F, x } = env;
  advance(env, 241);
  assert.ok(x.stats.fallen > 0, '长局应出现衰亡');
  assert.ok(x.stats.rebuilt > 0, '长局应出现复立');
  assert.ok(x.stats.splits > 0, '长局应出现分裂');
  const anomalies = [];
  Object.values(x.factions).forEach(f => {
    for(const key of ['treasury','grain','medicine','recruits','arms']){
      if(!Number.isFinite(Number(f.resources[key])) || Number(f.resources[key]) < 0) anomalies.push('resource:' + f.id + ':' + key);
    }
    for(const key of ['troops','deployed','morale']){
      if(!Number.isFinite(Number(f.military[key])) || Number(f.military[key]) < 0) anomalies.push('military:' + f.id + ':' + key);
    }
    if(f.military.deployed > f.military.troops) anomalies.push('deployed>' + f.id);
  });
  const repIds = new Set();
  x.ledger.filter(row => row && row.kind === 'reparations').forEach(row => {
    if(repIds.has(row.id)) anomalies.push('repeat-reparations:' + row.id);
    repIds.add(row.id);
  });
  assert.deepEqual(anomalies, []);
  assert.equal(F.audit(s).ok, true, JSON.stringify(F.audit(s).issues));
  assert.ok(x.history.length <= 160);
  assert.ok(x.ledger.length <= 260);
  assert.ok(x.outbox.length <= 180);
  assert.ok(x.inbox && Object.keys(x.inbox).length <= 600);
  const round = JSON.parse(JSON.stringify(s));
  assert.equal(JSON.stringify(round.v10Factions.stats), JSON.stringify(x.stats));
  assert.equal(F.audit(round).ok, true);
  console.log('  长局样本', JSON.stringify({ seed:'c', months:s.worldMonths, stats:x.stats, anomalies }));
});

await test('战争中 JSON 往返与读档后继续演化保持轮次、补给、事实和归属', async () => {
  const env = ready('war-save');
  const { state:s, F, x } = env;
  const setup = openDisputeForTest(env, 'save', { troops:24 });
  advanceBy(env, 2);
  const camp = x.campaigns[setup.campaign.id];
  assert.equal(camp.stage, 'active');
  assert.ok(camp.rounds.length >= 1);
  const before = {
    rounds:camp.rounds.length,
    supplies:JSON.stringify(camp.sides),
    sources:JSON.stringify(camp.sides.claimant.supplySources),
    owner:setup.place.ownerId,
    facts:Array.from(x.outbox, f => f.id),
    ledger:x.ledger.length
  };
  const raw = JSON.stringify(s);
  const restored = JSON.parse(raw);
  assert.equal(JSON.stringify(restored), raw);
  const env2 = Object.assign({}, env, { state:restored });
  const x2 = F.ensure(restored);
  const camp2 = x2.campaigns[setup.campaign.id];
  assert.equal(camp2.stage, 'active');
  assert.equal(camp2.rounds.length, before.rounds);
  assert.equal(JSON.stringify(camp2.sides), before.supplies);
  assert.equal(JSON.stringify(camp2.sides.claimant.supplySources), before.sources);
  assert.equal(restored.v10Factions.places[setup.place.id].ownerId, before.owner);
  assert.deepEqual(Array.from(x2.outbox, f => f.id), before.facts);
  assert.equal(x2.ledger.length, before.ledger);
  assert.equal(F.audit(restored).ok, true);

  advance(env2, restored.worldMonths + 30);
  assert.equal(x2.campaigns[setup.campaign.id].stage, 'ended');
  assert.ok(x2.campaigns[setup.campaign.id].outcome);
  assert.equal(F.audit(restored).ok, true, JSON.stringify(F.audit(restored).issues));
});

await test('退宗、换门与契约追责不扣私人灵石，错误势力不能冒名结清', async () => {
  const env = ready('contract-claim');
  const { state:s, F, x } = env;
  const factions = Object.values(x.factions).filter(f => f.alive && f.id !== 'player').slice(0, 2);
  const a = factions[0], b = factions[1];
  assert.ok(a && b);
  s.stones = 60;
  s.privateRelic = { name:'青灯', bound:true };
  const relicBefore = JSON.stringify(s.privateRelic);

  const notMember = F.act(s, 'faction:' + b.id, 'leave', {});
  assert.equal(notMember.ok, false);
  assert.equal(F.act(s, 'faction:' + a.id, 'join_guest', {}).ok, true);
  assert.equal(F.act(s, 'faction:' + a.id, 'leave', {}).ok, true);
  assert.equal(F.act(s, 'faction:' + a.id, 'contract_merchant', { months:12 }).ok, true);
  const membership = x.player.memberships.find(m => m.active !== false && m.factionId === a.id);
  assert.ok(membership && membership.contract);
  const stonesBefore = s.stones;
  const ledgerBefore = x.ledger.length;
  const left = F.act(s, 'faction:' + a.id, 'leave', {});
  assert.equal(left.ok, true);
  assert.equal(s.stones, stonesBefore);
  assert.equal(x.ledger.length, ledgerBefore);
  const claim = x.player.claims.find(c => c && !c.settled && c.factionId === a.id);
  assert.ok(claim && claim.amount >= 4);
  assert.equal(JSON.stringify(s.privateRelic), relicBefore);

  const wrong = F.act(s, 'faction:' + b.id, 'settle_claim', { claimId:claim.id });
  assert.equal(wrong.ok, false);
  assert.equal(s.stones, stonesBefore);
  assert.equal(claim.settled, false);
  const paid = F.act(s, 'faction:' + a.id, 'settle_claim', { claimId:claim.id });
  assert.equal(paid.ok, true);
  assert.equal(s.stones, stonesBefore - claim.amount);
  assert.equal(claim.settled, true);
  const payRows = x.ledger.filter(row => row && row.id === 'claimpay_' + claim.id);
  assert.equal(payRows.length, 1);
  assert.equal(payRows[0].source, 'player');
  assert.equal(payRows[0].dest, a.id);
  const paidAgain = F.act(s, 'faction:' + a.id, 'settle_claim', { claimId:claim.id });
  assert.equal(paidAgain.ok, false);

  assert.equal(F.act(s, 'faction:' + b.id, 'join_guest', {}).ok, true);
  assert.equal(F.act(s, 'faction:' + a.id, 'join_guest', {}).ok, true);
  const active = x.player.memberships.filter(m => m.active !== false);
  assert.equal(active.length, 1);
  assert.equal(active[0].factionId, a.id);
  assert.equal(JSON.stringify(s.privateRelic), relicBefore);
});

await test('战败覆灭后先验赞助者与口粮，再从实际资源助旧部复立并投递控制变化', async () => {
  const env = ready('collapse-rebuild');
  const { state:s, F, x } = env;
  const target = Object.values(x.factions)
    .filter(f => f.alive && f.id !== 'player' && f.landIds.length > 0 && x.places[f.landIds[0]] && x.places[f.landIds[0]].ownerId === f.id)
    .sort((a, b) => a.landIds.length - b.landIds.length || a.id.localeCompare(b.id))[0];
  assert.ok(target, '应存在有地盘的势力用于真实覆灭');
  const placeId = target.landIds[0];
  target.landIds.filter(id => id !== placeId).forEach(pid => {
    const extra = x.places[pid];
    if(extra && extra.ownerId === target.id) extra.ownerId = '';
  });
  target.landIds = [placeId];
  const place = x.places[placeId];
  const candidates = Object.values(x.factions).filter(f => f.alive && f.id !== target.id && f.id !== 'player' && f.worldId === target.worldId);
  let claimant = null, campaign = null, dispute = null;
  target.resources.treasury = 90;
  target.resources.grain = 40;
  target.military.troops = 40;
  target.military.deployed = 0;
  for(const c of candidates){
    c.resources.treasury = Math.max(90, c.resources.treasury || 0);
    c.resources.grain = Math.max(90, c.resources.grain || 0);
    c.military.troops = Math.max(60, c.military.troops || 0);
    c.military.deployed = 0;
    const id = 'dsp_open07_rebuild_' + c.id;
    const opened = F.openDispute(s, {
      id, placeId:place.id, claimantId:c.id, defenderId:target.id,
      title:'旧地复立测试', warningAt:s.worldMonths + 1, deadline:s.worldMonths + 1,
      tension:90, severity:80, cause:{ kind:'test_restore', summary:'旧主败退后，关于旧地与流亡者的归属仍悬而未决。', proof:'旧籍与证人可以核验。', evidenceSide:'challenger' }
    });
    if(!opened.ok && !opened.duplicate) continue;
    dispute = x.disputes[id];
    dispute.stage = 'standoff';
    dispute.deadline = s.worldMonths;
    const started = F.startCampaign(s, id, { claimantTroops:20, defenderTroops:12 });
    if(started.ok){ claimant = c; campaign = started.campaign; break; }
  }
  assert.ok(claimant && campaign && dispute);
  const settled = F.settleCampaign(s, campaign.id, 'claimant');
  assert.equal(settled.ok, true, settled.reason);
  assert.equal(target.alive, false);
  assert.equal(target.status, 'fallen');
  assert.equal(target.landIds.length, 0);
  assert.ok(target.reconstruction.claimPlaceIds.includes(place.id));
  assert.ok(target.positionLosses.length >= 1);

  target.reconstruction.fund = 10;
  target.reconstruction.eligibleAt = s.worldMonths;
  const frontier = Object.values(x.places).find(p => p.worldId === target.worldId && p.kind === 'frontier');
  if(frontier && frontier.ownerId){
    const previous = x.factions[frontier.ownerId];
    if(previous) previous.landIds = previous.landIds.filter(id => id !== frontier.id);
    frontier.ownerId = '';
  }
  Object.values(x.factions).forEach(f => { if(f.id !== target.id) f.resources.grain = 0; });
  x.player.membershipId = '';
  x.player.memberships = [];
  s.stones = 50;
  const stoneBefore = s.stones;
  const ledgerBefore = x.ledger.length;
  const noSponsor = F.act(s, 'faction:' + target.id, 'sponsor_restore', {});
  assert.equal(noSponsor.ok, false);
  assert.equal(target.alive, false);
  assert.equal(s.stones, stoneBefore);
  assert.equal(x.ledger.length, ledgerBefore);

  claimant.resources.grain = 20;
  const restored = F.act(s, 'faction:' + target.id, 'sponsor_restore', { sponsorId:claimant.id });
  assert.equal(restored.ok, true, restored.reason);
  assert.equal(target.alive, true);
  assert.equal(target.status, 'restored');
  assert.equal(target.landIds.length, 1);
  assert.equal(s.stones, stoneBefore - 20);
  assert.ok(claimant.resources.grain < 20);
  assert.ok(x.ledger.some(row => row && row.dest === target.id && row.reason === '助人复国口粮'));
  const fact = x.outbox.find(row => row && row.type === 'factions.controlChanged' && row.data && row.data.ownerId === target.id && row.data.reason === '流亡政权复立');
  assert.ok(fact);
  assert.match(fact.data.causeId, /^restore_/);
  assert.equal(F.audit(s).ok, true, JSON.stringify(F.audit(s).issues));
});

await test('退位后原宗继续演化；转世保留诸天与旧山门，但清空新角色的旧身份', async () => {
  const env = createSectEnv('abdicate-carry');
  const { state:s, F, x, S } = env;
  const playerFaction = x.factions.player;
  assert.ok(playerFaction);
  playerFaction.resources.grain = 160;
  playerFaction.resources.treasury = 160;
  playerFaction.stability = 78;
  s.stones = 500;
  const buildingKeys = Object.keys(s.v10Sect.buildings).sort();
  const disciplesBefore = s.v10Sect.coreDisciples.length;
  const groupsBefore = s.v10Sect.groups.length;
  const abd = S.abdicate(s, 'retire');
  assert.equal(abd.ok, true, abd.msg || abd.text);
  assert.equal(s.v10Sect.politics.retired, true);
  assert.equal(playerFaction.autonomous, true);
  assert.ok(playerFaction.successorId);
  assert.equal(playerFaction.rulerId, playerFaction.successorId);
  advanceBy(env, 12);
  assert.ok(x.factions.player && x.factions.player.alive);
  assert.deepEqual(Object.keys(s.v10Sect.buildings).sort(), buildingKeys);
  assert.equal(s.v10Sect.coreDisciples.length, disciplesBefore);
  assert.equal(s.v10Sect.groups.length, groupsBefore);
  assert.ok(x.history.some(row => row && row.kind === 'succession'));

  const other = Object.values(x.factions).find(f => f.alive && f.id !== 'player');
  assert.ok(other);
  x.player.leverage = 8;
  assert.equal(F.act(s, 'faction:' + other.id, 'join_guest', {}).ok, true);
  let warSetup = null;
  try { warSetup = openDisputeForTest(env, 'carry', { excludeFactionId:'player' }); }
  catch(_) { warSetup = openDisputeForTest(env, 'carry2'); }
  assert.equal(F.act(s, 'dispute:' + warSetup.id, 'join_defender_war', {}).ok, true);
  assert.equal(x.player.combatants[warSetup.campaign.id].active, true);
  const snapshot = F.carrySnapshot(s);
  const factionCount = Object.keys(x.factions).length;
  const placeCount = Object.keys(x.places).length;
  const otherPlace = x.places[warSetup.place.id];
  const ownerBefore = otherPlace.ownerId;
  const next = {
    worldMonths:s.worldMonths + 1, worldSeed:s.worldSeed, name:'转世新名', stones:77,
    created:false, ageMonths:0, v6Life:{ seed:s.worldSeed, generation:2, profileVersion:1 }
  };
  const carried = F.applyReincarnationCarry(next, snapshot);
  assert.equal(carried.ok, true);
  assert.equal(Object.keys(next.v10Factions.factions).length, factionCount);
  assert.equal(Object.keys(next.v10Factions.places).length, placeCount);
  assert.equal(next.v10Factions.places[warSetup.place.id].ownerId, ownerBefore);
  assert.equal(next.v10Factions.campaigns[warSetup.campaign.id].stage, warSetup.campaign.stage);
  assert.equal(next.v10Factions.player.memberships.length, 0);
  assert.equal(next.v10Factions.player.membershipId, '');
  assert.equal(Object.keys(next.v10Factions.player.combatants).length, 0);
  assert.equal(next.v10Factions.factions.player.autonomous, true);
  assert.equal(next.stones, 77);
  const nextView = F.view(next);
  assert.equal(nextView.player.memberships.length, 0);
  assert.equal(nextView.player.combatantCount, 0);

  const wrapEnv = createSectEnv('reincarnate-wrap');
  const wrappedOther = Object.values(wrapEnv.x.factions).find(f => f.alive && f.id !== 'player');
  assert.equal(wrapEnv.F.act(wrapEnv.state, 'faction:' + wrappedOther.id, 'join_guest', {}).ok, true);
  let wrapped = 0;
  wrapEnv.ctx.V34Systems = {
    reincarnateV4(){
      wrapped++;
      const nextState = {
        worldMonths:wrapEnv.state.worldMonths + 2, worldSeed:wrapEnv.state.worldSeed,
        name:'再世行者', stones:9, created:false, ageMonths:0,
        v6Life:{ seed:wrapEnv.state.worldSeed, generation:2, profileVersion:1 }
      };
      wrapEnv.ctx.state = nextState;
      return { ok:true };
    }
  };
  assert.equal(wrapEnv.F.wrapLifecycle(), true);
  wrapEnv.ctx.V34Systems.reincarnateV4();
  assert.equal(wrapped, 1);
  assert.ok(wrapEnv.ctx.state.v10Factions);
  assert.equal(wrapEnv.ctx.state.v10Factions.player.memberships.length, 0);
  assert.ok(wrapEnv.ctx.state.v10Factions.factions.player.autonomous);
});

await test('旧 V10War 桥接：战败不扣私人灵石，赔偿与吞并事实幂等可追溯', async () => {
  const lossEnv = legacyStrong('open07-legacy-loss', 8);
  const lossStart = lossEnv.W.startWar(lossEnv.state, { targetId:lossEnv.targetId, goal:'territory', supplies:30 });
  assert.equal(lossStart.ok, true, lossStart.msg);
  const stoneBeforeLoss = lossEnv.state.stones;
  const lost = lossEnv.W.resolveWar(lossEnv.state, lossStart.id, { win:false });
  assert.equal(lost.ok, true, lost.msg);
  assert.equal(lossEnv.state.stones, stoneBeforeLoss);
  assert.equal(lossEnv.W.makePeace(lossEnv.state, lossStart.id, 'endure').ok, true);
  let lx = lossEnv.F.ensure(lossEnv.state);
  const lossEndFact = lx.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.legacyWarId === String(lossStart.id));
  assert.equal(lossEndFact.length, 1);
  assert.equal(lossEndFact[0].data.winner, 'enemy');
  const lossDuplicate = lossEnv.W.makePeace(lossEnv.state, lossStart.id, 'endure');
  assert.equal(lossDuplicate.ok, false);
  assert.equal(lossDuplicate.duplicate, true);
  assert.equal(lx.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.legacyWarId === String(lossStart.id)).length, 1);

  const repEnv = legacyStrong('open07-legacy-rep', 8);
  const repStart = repEnv.W.startWar(repEnv.state, { targetId:repEnv.targetId, goal:'territory', supplies:30 });
  assert.equal(repStart.ok, true, repStart.msg);
  assert.equal(repEnv.W.resolveWar(repEnv.state, repStart.id, { win:true }).ok, true);
  const repPeace = repEnv.W.makePeace(repEnv.state, repStart.id, 'reparations');
  assert.equal(repPeace.ok, true, repPeace.msg);
  let rx = repEnv.F.ensure(repEnv.state);
  const repRows = () => rx.ledger.filter(row => row && row.kind === 'reparations' && row.ref === String(repStart.id));
  assert.equal(repRows().length, 1);
  assert.equal(repRows()[0].source, repEnv.targetId);
  assert.equal(repRows()[0].dest, 'player');
  const repFactCount = rx.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.legacyWarId === String(repStart.id)).length;
  const repDuplicate = repEnv.W.makePeace(repEnv.state, repStart.id, 'reparations');
  assert.equal(repDuplicate.ok, false);
  assert.equal(repDuplicate.duplicate, true);
  assert.equal(repRows().length, 1);
  assert.equal(rx.outbox.filter(f => f && f.type === 'factions.warEnded' && f.data && f.data.legacyWarId === String(repStart.id)).length, repFactCount);
  assert.equal(repEnv.F.audit(repEnv.state).ok, true);

  const annexEnv = legacyStrong('open07-legacy-annex', 8);
  const annexStart = annexEnv.W.startWar(annexEnv.state, { targetId:annexEnv.targetId, goal:'territory', supplies:30 });
  assert.equal(annexStart.ok, true, annexStart.msg);
  assert.equal(annexEnv.W.resolveWar(annexEnv.state, annexStart.id, { win:true }).ok, true);
  assert.equal(annexEnv.W.makePeace(annexEnv.state, annexStart.id, 'annex').ok, true);
  const ax = annexEnv.F.ensure(annexEnv.state);
  const annexFacts = () => ax.outbox.filter(f => f && f.type === 'factions.controlChanged' && f.data && f.data.causeId === 'legacy_war_' + annexStart.id);
  const controlledBefore = annexFacts().length;
  assert.ok(controlledBefore >= 1);
  assert.equal(ax.factions[annexEnv.targetId].alive, false);
  const warRow = annexEnv.W.ensure(annexEnv.state).wars[annexStart.id];
  const bridgeAgain = annexEnv.F.bridgeWarPeace(annexEnv.state, warRow, 'annex', true);
  assert.equal(bridgeAgain.duplicate, true);
  assert.equal(annexFacts().length, controlledBefore);

  const diploEnv = legacyStrong('open07-legacy-diplomacy', 8);
  const envoy = diploEnv.S.diplomacy(diploEnv.state, diploEnv.targetId, 'envoy', {});
  assert.equal(envoy.ok, true, envoy.msg || envoy.text);
  const dx = diploEnv.F.ensure(diploEnv.state);
  const legacyRow = diploEnv.S.relationOf(diploEnv.state, diploEnv.targetId, true);
  assert.equal(diploEnv.F.relationOf(dx, 'player', diploEnv.targetId, diploEnv.state), legacyRow.relation);
});

await test('390×844 真实入口、拒绝不扣款、刷新保留与零 pageerror', async () => {
  const { openGame, startFresh } = await import('./v60-helpers.mjs');
  const game = await openGame({ viewport:{ width:390, height:844 } });
  try {
    const page = game.page;
    await startFresh(page);
    await page.waitForSelector('#v10Dock [data-v10ui="overview"]', { timeout:15000 });
    const overflow0 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow0 <= 1, '入口页无横向溢出: ' + overflow0);
    await page.locator('#v10Dock [data-v10ui="overview"]').first().click();
    await page.waitForSelector('[data-v10ui="entry"]', { timeout:15000 });
    await page.waitForTimeout(200);
    await page.screenshot({ path:path.join(reportDir, '390x844-overview.png') });
    const entry = page.locator('[data-v10ui="entry"]').filter({ hasText:'诸天势力' }).first();
    await entry.scrollIntoViewIfNeeded();
    await entry.click();
    await page.waitForSelector('[data-cy07-panel]', { timeout:15000 });
    await page.waitForTimeout(200);
    const initial = await page.evaluate(() => ({
      alive:Object.values(state.v10Factions.factions).filter(f => f.alive).length,
      stones:state.stones,
      hasPanel:!!document.querySelector('[data-cy07-panel]'),
      cyOpen:!!(window.CYOpen && window.CYOpen.factions && window.V10Factions)
    }));
    assert.equal(initial.hasPanel, true);
    assert.equal(initial.cyOpen, true);
    assert.ok(initial.alive >= 96);
    await page.screenshot({ path:path.join(reportDir, '390x844-factions.png') });

    const accept = page.locator('[data-cy07-panel] [data-cy07-act="world:overview"][data-cy07-choice="lay_low"]').first();
    await accept.click();
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({
      stones:state.stones,
      refused:state.v10Factions.player.refusedIds.slice(),
      panel:!!document.querySelector('[data-cy07-panel]'),
      canAct:!!document.querySelector('[data-cy07-act]'),
      overflow:document.documentElement.scrollWidth - window.innerWidth
    }));
    assert.equal(after.stones, initial.stones);
    assert.ok(after.refused.length >= 1);
    assert.ok(after.refused[after.refused.length - 1].startsWith('world:lay_low:'));
    assert.equal(after.panel, true);
    assert.equal(after.canAct, true);
    assert.ok(after.overflow <= 1, '势力面板无横向溢出: ' + after.overflow);

    await page.evaluate(() => saveState());
    await page.reload({ waitUntil:'load' });
    await page.waitForSelector('#v10Dock [data-v10ui="overview"]', { timeout:15000 });
    await page.waitForTimeout(300);
    const reloadState = await page.evaluate(() => ({
      exists:!!(state && state.v10Factions),
      alive:state && state.v10Factions ? Object.values(state.v10Factions.factions).filter(f => f.alive).length : 0,
      refused:state && state.v10Factions ? state.v10Factions.player.refusedIds.slice() : [],
      stones:state ? state.stones : -1,
      overflow:document.documentElement.scrollWidth - window.innerWidth
    }));
    assert.equal(reloadState.exists, true);
    assert.ok(reloadState.alive >= 96);
    assert.ok(reloadState.refused.length >= 1);
    assert.equal(reloadState.stones, initial.stones);
    assert.ok(reloadState.overflow <= 1);

    await page.locator('#v10Dock [data-v10ui="overview"]').first().click();
    await page.waitForSelector('[data-v10ui="entry"]', { timeout:15000 });
    const reloadEntry = page.locator('[data-v10ui="entry"]').filter({ hasText:'诸天势力' }).first();
    await reloadEntry.scrollIntoViewIfNeeded();
    await reloadEntry.click();
    await page.waitForSelector('[data-cy07-panel]', { timeout:15000 });
    await page.waitForTimeout(200);
    await page.screenshot({ path:path.join(reportDir, '390x844-after-reload.png') });
    assert.equal(game.errors.length, 0, JSON.stringify(game.errors.slice(0, 5)));
  } finally {
    await Promise.race([
      game.close().catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 2500))
    ]);
  }
});

console.log(`\nOpen-07 test result: ${passed} passed, ${failed} failed`);
if(failed){
  console.error(failures.join('\n'));
  process.exit(1);
}
await new Promise(resolve => setTimeout(resolve, 80));
process.exit(0);
