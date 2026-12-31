import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V10Combat');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);
  for(const file of ['src/v10_skills_data.js', 'src/v10_bosses_data.js', 'src/v10_combat.js', 'src/v9_arena.js']){
    await page.addScriptTag({ content: fs.readFileSync(path.join(root, file), 'utf8') });
  }
  await page.waitForTimeout(120);

  await page.evaluate(() => {
    window.__v10State = function(seed, opts){
      opts = opts || {};
      const s = JSON.parse(JSON.stringify(window.state));
      s.created = true;
      s.worldSeed = seed || 'v10-test';
      s.worldMonths = opts.month || 120;
      s.realm = opts.realm === undefined ? 4 : opts.realm;
      s.layer = opts.layer === undefined ? 5 : opts.layer;
      s.hp = 99999;
      s.insight = opts.insight === undefined ? 60 : opts.insight;
      s.stones = opts.stones === undefined ? 2000 : opts.stones;
      s.karma = Object.assign({}, s.karma || {}, { insight:s.insight, good:5 });
      s.bag = Object.assign({}, s.bag || {}, { healPill:5, qiPill:5, qingxinPill:5, pojiePill:5, 'fawuPill':5 });
      s.v6Life = Object.assign({}, s.v6Life || {}, { seed:seed || 'v10-test', generation:1 });
      delete s.v10Combat; delete s.v9Arena; delete s.v8Combat;
      try { if(window.V8World && V8World.ensureAll) V8World.ensureAll(s); } catch(_){}
      V10Combat.ensure(s);
      return s;
    };
    window.__v10Sword = function(s, school){
      school = school || 'sword';
      V10Combat.learnAll(s, school);
      const c = V10Combat.ensure(s);
      c.loadout = V10Combat.skills.filter(sk => sk.school === school).map(sk => sk.id);
      return c.loadout.slice();
    };
  });

  console.log('\n[1] 十二流派、120 技能、30 首领数据完整性');
  {
    const res = await page.evaluate(() => {
      const schools = V10Combat.schools;
      const skills = V10Combat.skills;
      const bosses = V10Combat.bosses;
      const per = {};
      schools.forEach(x => { per[x.id] = skills.filter(sk => sk.school === x.id).length; });
      const mechanics = Array.from(new Set(bosses.flatMap(b => b.mechanics || [])));
      const ids = new Set(skills.map(sk => sk.id));
      return {
        schools:schools.length, skills:skills.length, bosses:bosses.length,
        per, ultimates:skills.filter(sk => sk.ultimate).length,
        uniqueSkills:ids.size === skills.length, uniqueBosses:new Set(bosses.map(b => b.id)).size === bosses.length,
        allOps:skills.every(sk => Array.isArray(sk.ops) && sk.ops.length > 0),
        allBossScout:bosses.every(b => b.signature && b.scout && b.scout.weakness && Array.isArray(b.mechanics) && b.mechanics.length),
        mechanics
      };
    });
    assert(res.schools === 12 && res.skills === 120 && res.ultimates === 12, '12 流派、每派 10 门共 120 技能、每派 1 门终极神通');
    assert(Object.keys(res.per).length === 12 && Object.values(res.per).every(n => n === 10) && res.uniqueSkills, '每派恰好 10 门且技能 ID 唯一');
    assert(res.bosses === 30 && res.uniqueBosses && res.allBossScout, '30 名独立首领均有机制、侦察弱点与预警信息');
    assert(['multiPhase','charge','weakpoint','summon','reflect','domain','rewind','berserk'].every(k => res.mechanics.includes(k)), '首领机制覆盖变身、蓄力、弱点、召唤、反伤、领域、回溯与狂暴');
    assert(res.allOps, '全部技能均带真实战斗 ops');
  }

  console.log('\n[2] 手动战斗动作、三模式与战斗上限');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const s = __v10State('actions');
      const ids = __v10Sword(s, 'sword');
      const enemy = { id:'dummy', name:'试剑木人', hp:99999, atk:1, def:0, speed:1, isBoss:false };
      const started = C.start(s, { enemy, skills:ids, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      const b = started.battle;
      b.enemy.stun = 99;
      b.player.mp = b.player.maxMp; b.player.spirit = b.player.maxSpirit;
      const attack = C.action(s, 'attack');
      const shield0 = b.player.shield;
      const defend = C.action(s, 'defend');
      const charge = C.action(s, 'charge');
      b.player.cds.__dodge = 0; b.player.mp = b.player.maxMp;
      const dodge = C.action(s, 'dodge');
      b.player.cds.__counter = 0; b.player.mp = b.player.maxMp;
      const counter = C.action(s, 'counter');
      b.enemy.charging = true; b.player.cds.__break = 0; b.player.mp = b.player.maxMp;
      const brk = C.action(s, 'break');
      const broke = !b.enemy.charging && !!b.enemy.weak;
      b.player.cds.__weapon = 0;
      const weapon = C.action(s, 'weapon');
      b.player.hp = Math.max(1, Math.round(b.player.maxHp * .2));
      b.player.cds.__dodge = 0; b.player.mp = b.player.maxMp; b.player.spirit = b.player.maxSpirit;
      const ult = C.action(s, 'burst', { skill:'sword_10' });
      const beforePills = s.bag.healPill;
      const pill = C.action(s, 'pill', { key:'healPill' });
      const pillsAfterOne = b.player.pillsUsed;
      for(let i = 0; i < 8; i++) C.action(s, 'pill', { key:'healPill' });
      const pillCap = b.player.pillsUsed <= b.player.maxPills;
      const fleeState = __v10State('flee');
      C.start(fleeState, { enemy, skills:ids, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      const flee = C.action(fleeState, 'flee');
      const quickState = __v10State('quick');
      __v10Sword(quickState, 'sword');
      const quick = C.quickResolve(quickState, { bossId:'boss_01', skills:quickState.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      const autoState = __v10State('auto');
      __v10Sword(autoState, 'sword');
      const autoStart = C.start(autoState, { bossId:'boss_01', mode:'auto', skills:autoState.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      const auto = C.resolve(autoState, autoStart.battle);
      const drawState = __v10State('draw');
      __v10Sword(drawState, 'sword');
      const draw = C.quickResolve(drawState, { enemy, skills:drawState.v10Combat.loadout, maxTurns:8, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      return {
        started:started.ok, attack:attack.ok && attack.damage > 0, defend:defend.ok && b.player.shield >= shield0 && b.player.guard >= 0,
        charge:charge.ok, dodge:dodge.ok, counter:counter.ok, breakOk:brk.ok, broke, weapon:weapon.ok && weapon.damage > 0,
        ult:ult.ok && ult.damage > 0, pill:pill.ok && s.bag.healPill < beforePills && pillsAfterOne === 1, pillCap,
        flee:flee.ok && ['fled','active'].includes(fleeState.v10Combat && fleeState.v10Combat.battle ? fleeState.v10Combat.battle.status : 'fled'),
        quick:quick.ok && ['won','lost','draw'].includes(quick.status), auto:auto.ok && ['won','lost','draw'].includes(auto.status),
        draw:draw.ok && draw.status === 'draw' && draw.reason === 'maxTurns',
        finite:[b.player.hp,b.player.mp,b.player.spirit,b.player.shield,b.enemy.hp].every(Number.isFinite)
      };
    });
    assert(res.started && res.attack, '战斗启动与普通攻击造成真实伤害');
    assert(res.defend && res.charge && res.dodge && res.counter, '防御、蓄力、闪避、反击均真实改变战斗状态');
    assert(res.breakOk && res.broke && res.weapon && res.ult, '破招打断蓄力并暴露弱点，神兵与终极神通可用');
    assert(res.pill && res.pillCap, '服丹真实扣库存，单场次数有上限');
    assert(res.flee && res.quick && res.auto && res.draw, '逃跑、快速结算、自动战斗与最大回合平局均正常');
    assert(res.finite, '战斗数值保持有限数');
  }

  console.log('\n[3] 全部 120 门技能逐一生效');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat, fails = [];
      for(const sk of C.skills){
        const s = __v10State('skill-' + sk.id, { realm:5 });
        const started = C.start(s, {
          enemy:{ id:'dummy', name:'木人', hp:99999, atk:5, def:1, speed:1 },
          skills:[sk.id], allowAllSkills:true, meta:{ persistHp:false, deferReward:true, legacySettle:false }
        });
        if(!started.ok){ fails.push(sk.id + ':start'); continue; }
        const b = started.battle;
        b.player.mp = b.player.maxMp; b.player.spirit = b.player.maxSpirit;
        b.player.hp = Math.round(b.player.maxHp * .6);
        b.enemy.hp = b.enemy.maxHp;
        b.enemy.marks = { seal:5, poison:5, karmaDebt:5, soulFire:5, swordIntent:5, conduct:5 };
        const before = JSON.stringify({ p:b.player, e:b.enemy, n:b.log.length });
        const a = C.action(s, sk.ultimate ? 'burst' : 'skill', { skill:sk.id });
        const after = JSON.stringify({ p:b.player, e:b.enemy, n:b.log.length });
        if(!a.ok || before === after) fails.push(sk.id + ':' + (a.msg || 'no-effect'));
      }
      return { total:C.skills.length, fails };
    });
    assert(res.total === 120 && res.fails.length === 0, '120 门技能逐一生效且无运行时错误', res.fails);
  }

  console.log('\n[4] 战斗中存档、恢复、结算去重与放弃');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const s = __v10State('save');
      const ids = __v10Sword(s, 'sword');
      const enemy = { id:'dummy', name:'存档木人', hp:99999, atk:1, def:0, speed:1 };
      const started = C.start(s, { enemy, skills:ids, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      const b = started.battle; b.enemy.stun = 99;
      C.action(s, 'attack');
      const snapshot = C.snapshotBattle(s, started.id);
      const saved = JSON.parse(JSON.stringify(s));
      const s2 = JSON.parse(JSON.stringify(saved));
      delete s2.v10Combat;
      C.ensure(s2);
      const restored = C.restoreBattle(s2, snapshot);
      const resumed = restored.ok ? C.loadBattle(s2, started.id) : null;
      const resumedTurn = resumed && resumed.turn;
      const afterAction = resumed ? C.action(s2, 'attack') : null;
      const abandoned = C.abandonBattle(s);
      const afterAbandon = { status:abandoned.result && abandoned.result.status, battle:!!s.v10Combat.battle, history:s.v10Combat.history.length };
      const winState = __v10State('dedupe');
      __v10Sword(winState, 'sword');
      const ws = C.start(winState, { enemy:{ id:'weak', name:'脆木人', hp:1, atk:1, def:0, speed:1 }, skills:winState.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      ws.battle.enemy.hp = 1; ws.battle.enemy.stun = 99;
      const win = C.action(winState, 'attack');
      const histAfterWin = winState.v10Combat.history.length;
      const again = C.action(winState, 'attack');
      const histAfterAgain = winState.v10Combat.history.length;
      const settled = !!winState.v10Combat.settled[ws.id];
      return {
        started:started.ok, snapshot:snapshot.length > 20, restored:restored.ok, resumed:!!resumed, resumedTurn,
        afterAction:afterAction && afterAction.ok, abandoned:abandoned.ok, afterAbandon,
        win:win.ok && win.win, settled, duplicate:again.ok === false && histAfterWin === histAfterAgain
      };
    });
    assert(res.started && res.snapshot && res.restored && res.resumed && res.resumedTurn >= 2 && res.afterAction, '进行中战斗可 JSON 存档、恢复并继续出招');
    assert(res.abandoned && res.afterAbandon.status === 'fled' && !res.afterAbandon.battle, '放弃战斗会以逃跑结算并清除进行中战斗');
    assert(res.win && res.settled && res.duplicate, '胜利写入结算去重表，重复操作不重复发奖');
  }

  console.log('\n[5] 功法领悟、残卷补全、升阶、自创与推演分支');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const s = __v10State('craft', { insight:120, stones:5000 });
      C.learnAll(s, 'sword');
      const comp = C.comprehend(s, 'sword', { free:true });
      const fragId = comp.fragment && comp.fragment.id;
      const repairs = [];
      for(let i = 0; i < 3; i++) repairs.push(C.repair(s, fragId, { free:true, parts:1 }));
      const repaired = repairs[repairs.length - 1];
      const customId = repaired.skill && repaired.id;
      const renamed = customId ? C.renameCustom(s, customId, '测试原创剑诀') : null;
      const upgraded = customId ? C.upgradeSkill(s, customId, { free:true }) : null;
      const battleState = __v10State('custom-battle');
      const made = C.createCustom(battleState, {
        name:'测试原创剑诀', school:'sword', ops:[{ t:'damage', p:1.25, hits:1, scale:'atk' }, { t:'shield', pct:.08 }], traits:['sword'], desc:'测试原创效果'
      });
      const cid = made.id;
      const bs = C.start(battleState, { enemy:{ id:'dummy', name:'木人', hp:9999, atk:1, def:0, speed:1 }, skills:[cid], allowAllSkills:true, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      bs.battle.player.mp = bs.battle.player.maxMp; bs.battle.player.spirit = bs.battle.player.maxSpirit;
      const used = C.action(battleState, 'skill', { skill:cid });
      const outcomes = {};
      let lostState = null, lostId = null;
      for(let i = 0; i < 160; i++){
        const ds = __v10State('deduce-' + i, { insight:120 });
        C.learnAll(ds, 'sword');
        const r = C.deduce(ds, ['sword_01', 'sword_02'], { risk:.75, free:true });
        if(r.outcome) outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1;
        if(r.outcome === 'lost' && !lostState){ lostState = ds; lostId = r.lost && r.lost.id; }
        if(outcomes.deviation && outcomes.mutation && outcomes.lost && outcomes.success) break;
      }
      const recovered = lostState && lostId ? C.recoverLost(lostState, lostId, { free:true }) : null;
      return {
        comp:comp.ok && comp.outcome === 'fragment', repaired:!!repaired && repaired.ok && !!customId,
        renamed:renamed && renamed.ok, upgraded:upgraded && upgraded.ok && upgraded.level === 2,
        created:made.ok, used:used.ok && used.damage > 0,
        outcomes, recovered:recovered && recovered.ok
      };
    });
    assert(res.comp && res.repaired, '已知功法全掌握后可领悟残卷，补全三段残卷得到原创神通');
    assert(res.renamed && res.upgraded, '原创神通可命名并真实升阶');
    assert(res.created && res.used, '自创神通进入功法栏并产生实际战斗效果');
    assert(res.outcomes.success && res.outcomes.mutation && res.outcomes.lost && res.outcomes.deviation, '高风险推演覆盖成功、变异、失传与走火入魔', res.outcomes);
    assert(res.recovered, '失传神通可花费资源重现');
  }

  console.log('\n[6] 五重渡劫、失败后果与恢复路线');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const successState = __v10State('trib-success', { realm:4, layer:8, insight:80, stones:3000 });
      __v10Sword(successState, 'sword');
      const prep = C.prepareTribulation(successState, { formation:true, pills:2, guardian:true, technique:true });
      C.startTribulation(successState, { auto:false, harsh:true, allowSanxian:true });
      let last = null;
      for(let i = 0; i < 80; i++){
        const t = successState.v10Combat.tribulation;
        if(!t || t.status !== 'active') break;
        const ph = t.phases[t.phaseIndex];
        let act = 'strike', payload = {};
        if((ph.kind === 'heart' || ph.kind === 'question') && !ph.answered){ act = 'answer'; payload.index = ph.kind === 'question' ? ph.correct : 0; }
        else if(t.threat >= 58) act = 'guard';
        else if(t.hp < 45) act = 'pill';
        last = C.tribulationAction(successState, act, payload);
        if(!last.ok) break;
      }
      const injuryState = __v10State('trib-injury', { realm:5, layer:8 });
      C.startTribulation(injuryState, { auto:false, difficulty:3, prepare:false, harsh:true, allowSanxian:true });
      let injury = null;
      for(let i = 0; i < 30; i++){
        const t = injuryState.v10Combat.tribulation;
        if(!t || t.status !== 'active') break;
        injury = C.tribulationAction(injuryState, 'strike', {});
        if(!injury.ok) break;
      }
      const rest = C.recoverTribulation(injuryState, 'rest');
      const dmgState = __v10State('trib-realm', { realm:4, layer:8, insight:80, stones:3000 });
      __v10Sword(dmgState, 'sword');
      C.prepareTribulation(dmgState, { formation:true, pills:3, guardian:true, technique:true });
      C.startTribulation(dmgState, { auto:false, harsh:true, allowSanxian:true });
      let guard = 0;
      while(dmgState.v10Combat.tribulation && dmgState.v10Combat.tribulation.status === 'active' && dmgState.v10Combat.tribulation.phaseIndex < 2 && guard++ < 80){
        const t = dmgState.v10Combat.tribulation, ph = t.phases[t.phaseIndex];
        let act = 'strike', payload = {};
        if((ph.kind === 'heart' || ph.kind === 'question') && !ph.answered){ act = 'answer'; payload.index = ph.kind === 'question' ? ph.correct : 0; }
        else if(t.threat >= 58) act = 'guard';
        else if(t.hp < 45) act = 'pill';
        const r = C.tribulationAction(dmgState, act, payload);
        if(!r.ok) break;
      }
      const realmFail = C.tribulationAction(dmgState, 'retreat', {});
      const reforge = C.recoverTribulation(dmgState, 'reforge');
      const sanState = __v10State('trib-san', { realm:4, layer:8, insight:80, stones:3000 });
      __v10Sword(sanState, 'sword');
      C.prepareTribulation(sanState, { formation:true, pills:3, guardian:true, technique:true });
      C.startTribulation(sanState, { auto:false, harsh:true, allowSanxian:true });
      guard = 0;
      while(sanState.v10Combat.tribulation && sanState.v10Combat.tribulation.status === 'active' && sanState.v10Combat.tribulation.phaseIndex < 3 && guard++ < 80){
        const t = sanState.v10Combat.tribulation, ph = t.phases[t.phaseIndex];
        let act = 'strike', payload = {};
        if((ph.kind === 'heart' || ph.kind === 'question') && !ph.answered){ act = 'answer'; payload.index = ph.kind === 'question' ? ph.correct : 0; }
        else if(t.threat >= 58) act = 'guard';
        else if(t.hp < 45) act = 'pill';
        const r = C.tribulationAction(sanState, act, payload);
        if(!r.ok) break;
      }
      const sanFail = C.tribulationAction(sanState, 'retreat', {});
      const sanRecover = C.recoverTribulation(sanState, 'sanxian');
      return {
        prep:prep.ok && prep.prep.bonus > 0, success:last && last.status === 'success' && last.outcome === 'breakthrough',
        layerUp:successState.layer >= 9 || successState.realm > 4,
        injury:injury && injury.status === 'failed' && injury.outcome === 'injury', rest:rest.ok,
        realmFail:realmFail.ok && realmFail.outcome === 'realmDamage', realmDamage:dmgState.v10Combat.realmDamage === 0 && reforge.ok,
        sanFail:sanFail.ok && sanFail.outcome === 'sanxian', sanRecover:sanRecover.ok && sanState.v10Combat.sanxian.stable
      };
    });
    assert(res.prep && res.success && res.layerUp, '提前布阵/丹药/护道/功法可成功渡过五重天劫并突破');
    assert(res.injury && res.rest, '渡劫失败会造成伤势，可静养恢复');
    assert(res.realmFail && res.realmDamage, '后段失败会损伤境界，可重铸根基恢复');
    assert(res.sanFail && res.sanRecover, '允许时后段失败可转修散仙并稳固恢复');
  }

  console.log('\n[7] 30 首领可启动，八类机制真实触发');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat, seen = {}, bad = [];
      let started = 0;
      for(const boss of C.bosses){
        const s = __v10State('boss-' + boss.id, { realm:8, layer:5 });
        const r = C.start(s, { bossId:boss.id, allowAllSkills:true, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
        if(!r.ok){ bad.push(boss.id + ':start'); continue; }
        started++;
        const b = r.battle;
        b.player.maxHp = 99999; b.player.hp = 99999; b.player.healCap = 99999;
        b.player.mp = 9999; b.player.maxMp = 9999; b.player.spirit = 9999; b.player.maxSpirit = 9999;
        b.player.atk = 150; b.player.baseAtk = 150;
        b.enemy.maxHp = Math.max(2500, b.enemy.maxHp); b.enemy.hp = b.enemy.maxHp;
        for(let i = 0; i < 14 && !b.over; i++){
          const a = C.autoStep(s, b);
          if(!a || !a.ok) break;
          b.replay.forEach(row => { if(row && row.action) seen[row.action] = (seen[row.action] || 0) + 1; });
        }
      }
      return {
        started, bad, seen,
        allBossData:C.bosses.every(b => b.id && b.name && b.scout && b.scout.weakness && b.scout.warning),
        scout:C.scout({ realm:8 }, 'boss_30')
      };
    });
    assert(res.started === 30 && res.bad.length === 0 && res.allBossData, '30 名首领均可启动且带侦察信息', res.bad);
    assert(['bossPhase','enemyCharge','summon','enemyReflect','enemyDomain','bossRewind','bossBerserk'].every(k => res.seen[k] > 0), '多阶段、蓄力、召唤、反伤、领域、时间回溯与狂暴均有真实回放记录', res.seen);
    assert(res.scout && res.scout.phaseCount >= 2 && res.scout.counters.length > 0, '侦察可返回阶段、弱点与破解方式');

    const rules = await page.evaluate(() => {
      const C = V10Combat;
      const mk = (seed) => {
        const s = __v10State(seed, { realm:8, layer:5 });
        V10Combat.learnAll(s, 'sword');
        s.v10Combat.loadout = V10Combat.skills.filter(sk => sk.school === 'sword').map(sk => sk.id);
        return s;
      };
      const out = {};
      let s = mk('rule-knock'), r = C.start(s, { bossId:'boss_02', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }), b = r.battle;
      b.player.charge = 2; b.enemy.intent = { type:'attack', name:'撞', mult:1, hits:1 };
      C.action(s, 'defend');
      out.knockback = b.player.charge === 0;
      s = mk('rule-drain'); r = C.start(s, { bossId:'boss_08', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.player.spirit = 20; b.enemy.intent = { type:'attack', name:'打', mult:1, hits:1 };
      C.action(s, 'attack');
      out.spiritDrain = b.player.spirit < 20;
      s = mk('rule-copy'); r = C.start(s, { bossId:'boss_12', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.player.statuses = [{ id:'pillAtk', turns:2, mod:'atkPct', value:.16 }];
      b.enemy.intent = { type:'attack', name:'打', mult:1, hits:1 };
      C.action(s, 'defend');
      out.copyBuff = b.enemy.statuses.some(x => x.id === 'pillAtk');
      s = mk('rule-dodge'); r = C.start(s, { bossId:'boss_19', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } });
      out.dodge = r.battle.enemy.evade > 0;
      s = mk('rule-reflect'); r = C.start(s, { bossId:'boss_21', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.enemy.stun = 99; b.player.shield = 0; const hp0 = b.player.hp;
      C.action(s, 'attack');
      out.reflectMelee = b.player.hp < hp0;
      s = mk('rule-fate'); r = C.start(s, { bossId:'boss_22', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.enemy.hp = Math.round(b.enemy.maxHp * .64); b.enemy.stun = 99; b.player.atk = 300; b.player.baseAtk = 300;
      C.action(s, 'attack');
      out.fateShift = b.replay.some(x => x.action === 'fateShift');
      s = mk('rule-seal'); r = C.start(s, { bossId:'boss_26', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.player.cds = {}; b.enemy.intent = { type:'attack', name:'打', mult:1, hits:1 };
      C.action(s, 'defend');
      out.skillSeal = b.replay.some(x => x.action === 'skillSeal');
      s = mk('rule-karma'); r = C.start(s, { bossId:'boss_30', skills:s.v10Combat.loadout, meta:{ persistHp:false, deferReward:true, legacySettle:false } }); b = r.battle;
      b.player.maxHp = 99999; b.player.hp = 99999; b.player.healCap = 99999; b.enemy.maxHp = 99999; b.enemy.hp = 49999; b.enemy.stun = 99;
      for(let i = 0; i < 4; i++) C.action(s, 'defend');
      out.karmaBalance = b.replay.some(x => x.action === 'karmaBalance');
      return out;
    });
    assert(Object.values(rules).every(Boolean), '独立首领规则真实生效：击退、夺灵、复制增益、闪避、近战反伤、命线、封技与因果平衡', rules);
  }

  console.log('\n[8] 批量模拟：十二流派、越级挑战与首领难度');
  {
    const res = await page.evaluate(() => {
      const base = {
        created:true, name:'模拟修士', worldSeed:'v10-sim', worldMonths:120, realm:4, layer:5,
        hp:99999, insight:30, stones:500, karma:{ insight:30, good:0 }, heartDemon:5,
        bag:{ healPill:3, qiPill:2 }, v6Life:{ seed:'v10-sim', generation:1 }
      };
      const r = V10Combat.simulate({ trials:1, realm:4, layer:5, seed:'balance-test', baseState:base });
      return {
        total:r.total, wins:r.wins, winRate:r.winRate, avgTurns:r.avgTurns, spread:r.spread,
        overlevel:r.overlevel, checks:r.checks, schools:Object.keys(r.bySchool).length, bosses:Object.keys(r.byBoss).length,
        finite:Object.values(r.bySchool).every(x => Number.isFinite(x.winRate) && Number.isFinite(x.avgTurns)) &&
          Object.values(r.byBoss).every(x => Number.isFinite(x.winRate) && Number.isFinite(x.avgTurns))
      };
    });
    assert(res.total === 360 && res.schools === 12 && res.bosses === 30, '批量模拟覆盖 12 流派 × 30 首领');
    assert(res.checks.allSchoolsPlayed && res.checks.noTimeoutFlood && res.checks.spreadWithin40, '模拟检查：全流派出场、无超时洪泛、流派胜率差不超过 40%', res.checks);
    assert(res.checks.overlevelCanWin && res.overlevel.wins > 0, '越级挑战存在真实可胜样本', res.overlevel);
    assert(res.finite && res.avgTurns > 0 && res.winRate >= 0 && res.winRate <= 1, '模拟报告数值有限且难度分布有效');
  }

  console.log('\n[9] 天骄榜：V10 手动/快速、防重复、守擂、复仇与回放');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const makeStrong = (seed) => {
        const s = __v10State(seed, { realm:8, layer:9, insight:120, stones:8000 });
        s.v6Discovery = { found:{ sect:{ at:100 }, auction:{ at:100 }, dao:{ at:100 }, armory:{ at:100 }, alchemy:{ at:100 }, worlds:{ at:100 } }, introduced:{} };
        V9Arena.ensure(s);
        V10Combat.ensure(s);
        V10Combat.learnAll(s, 'sword');
        s.v10Combat.loadout = V10Combat.skills.filter(sk => sk.school === 'sword').map(sk => sk.id);
        return s;
      };
      const s = makeStrong('arena-quick');
      const target = V9Arena.board(s).total.find(x => !x.isPlayer);
      const quick = V9Arena.challenge(s, target.id, { mode:'quick' });
      const a = V9Arena.ensure(s);
      const beforeDup = { stones:s.stones, points:a.points, ch:a.challenges.length };
      const fake = { id:a.lastResult.token, mode:'quick', turn:2, meta:{ arena:{ token:a.lastResult.token, targetId:target.id, target:{ id:target.id, name:target.name, title:target.title, realm:target.realm, layer:target.layer, power:target.power, points:target.points, totalRank:target.totalRank, isRival:target.isRival, grudge:target.grudge, worldId:target.worldId }, kind:'challenge', mode:'quick' } } };
      const dup = V9Arena.completeV10Challenge(s, fake, 'won');
      const afterDup = { stones:s.stones, points:a.points, ch:a.challenges.length };
      const s2 = makeStrong('arena-manual');
      const t2 = V9Arena.board(s2).total.find(x => !x.isPlayer);
      const manual = V9Arena.startChallenge(s2, t2.id);
      const pending = !!s2.v9Arena.pending;
      const loaded = manual.ok && V10Combat.loadBattle(s2, manual.battleId);
      const abandoned = manual.ok ? V10Combat.abandonBattle(s2) : null;
      const s3 = makeStrong('arena-extra');
      const a3 = V9Arena.ensure(s3);
      const defend = V9Arena.defendStreak(s3, { mode:'quick', ignoreCooldown:true });
      const revenge = V9Arena.rivalRevenge(s3, { mode:'quick', ignoreCooldown:true });
      const s4 = makeStrong('arena-honor');
      const a4 = V9Arena.ensure(s4);
      a4.rank = 5;
      const honor = V9Arena.claimSeasonHonor(s4);
      const honorAgain = V9Arena.claimSeasonHonor(s4);
      const sLegacy = makeStrong('arena-legacy');
      const tLegacy = V9Arena.board(sLegacy).total.find(x => !x.isPlayer);
      const legacyRes = V9Arena.challenge(sLegacy, tLegacy.id);
      return {
        target:!!target, quick:{ ok:quick.ok, win:typeof quick.win === 'boolean' },
        quickRecord:{ ch:a.challenges.length, replays:a.v10Replays.length, pending:a.pending === null, last:a.lastChallengeAt },
        dup:{ ok:dup.ok, duplicate:!!dup.duplicate, same:JSON.stringify(beforeDup) === JSON.stringify(afterDup) },
        manual:{ ok:manual.ok, pending:manual.pending, pendingStored:pending, loaded:!!loaded, abandoned:!!abandoned && abandoned.ok },
        defend:{ ok:defend.ok, kind:defend.kind }, revenge:{ ok:revenge.ok, kind:revenge.kind },
        honor:{ ok:honor.ok, already:!!honor.already }, honorAgain:{ ok:honorAgain.ok, already:!!honorAgain.already },
        replays:V9Arena.replays(s).length, panel:V9Arena.panelHtml(s).indexOf('data-v9arena="challenge"') >= 0,
        legacy:typeof V9Arena.legacyChallenge === 'function',
        legacyCall:{ ok:legacyRes.ok, challenges:sLegacy.v9Arena.challenges.length }
      };
    });
    assert(res.target && res.quick.ok && typeof res.quick.win === 'boolean', '天骄榜快速挑战走真实 V10 战斗');
    assert(res.quickRecord.ch === 1 && res.quickRecord.replays === 1 && res.quickRecord.pending && res.quickRecord.last === 120, 'V10 挑战写入挑战记录、回放并清理待战状态');
    assert(res.dup.ok && res.dup.duplicate && res.dup.same, '重复结算同一战斗不重复发奖');
    assert(res.manual.ok && res.manual.pending && res.manual.pendingStored && res.manual.loaded && res.manual.abandoned, '手动天骄挑战可存档继续并正常放弃结算');
    assert(res.defend.ok && res.defend.kind === 'defend' && res.revenge.ok && res.revenge.kind === 'revenge', '连续守擂与宿敌复仇入口可用');
    assert(res.honor.ok && !res.honor.already && res.honorAgain.ok && res.honorAgain.already, '赛季荣誉只能领取一次');
    assert(res.replays === 1 && res.panel && res.legacy, '回放、挑战面板与旧概率回退接口均保留');
    assert(res.legacyCall.ok && res.legacyCall.challenges === 1, '无 mode 的旧 challenge 调用仍走原概率回退');
  }

  console.log('\n[10] 旧接口兼容、纯 JSON 与离线确定性');
  {
    const res = await page.evaluate(() => {
      const C = V10Combat;
      const s = __v10State('compat');
      const c = C.ensure(s);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v10Combat;
      C.ensure(old);
      const pure = JSON.stringify(JSON.parse(JSON.stringify(c))) === JSON.stringify(c);
      const tick1 = C.tick(s, 121), tick2 = C.tick(s, 121);
      const panel = C.panelHtml(s);
      const opened = C.openPanel(s);
      const modal = document.querySelector('#modalRoot .modal-body[data-v10panel="combat"]');
      try { closeModal(); } catch(_){}
      return {
        v8:!!(window.V8Combat && typeof V8Combat.settle === 'function'),
        build:!!(window.V8Build && typeof V8Build.modifiers === 'function'),
        v9:!!(window.V9Arena && typeof V9Arena.challenge === 'function' && V9Arena.version === '9.0.0'),
        pure, old:!!old.v10Combat && old.v10Combat.version === '10.0.0',
        tick:tick1.ok && tick2.skipped, panel:panel.indexOf('data-v10start') >= 0, opened:!!opened && !!modal,
        visibleFalse:C.visible({ created:false }) === false, visibleTrue:C.visible(s) === true,
        api:['ensure','tick','visible','panelHtml','openPanel','start','action','resolve','quickResolve','saveBattle','loadBattle','deduce','startTribulation','simulate'].every(k => k in C)
      };
    });
    assert(res.v8 && res.build && res.v9, 'V8Combat/V8Build/V9Arena 旧接口仍存在');
    assert(res.pure && res.old, 'V10 状态纯 JSON，旧档缺失状态可惰性补齐');
    assert(res.tick && res.visibleFalse && res.visibleTrue && res.panel && res.opened, 'tick 幂等、可见性与统一弹窗面板可用');
    assert(res.api, 'V10Combat 公开 API 齐全');
  }

  {
    const sources = ['src/v10_combat.js', 'src/v9_arena.js', 'src/v10_skills_data.js', 'src/v10_bosses_data.js']
      .map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
    assert(!/Math\.random|Date\.now|new Date/.test(sources), '战斗与竞技源码不使用随机时钟或 Math.random');
  }

  assert(errors.length === 0, `V10 战斗专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
