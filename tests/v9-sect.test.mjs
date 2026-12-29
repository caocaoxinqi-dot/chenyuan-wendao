import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Sect');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  await page.evaluate(() => {
    window.num = window.num || function(v, d) { const n = Number(v); return Number.isFinite(n) ? n : (d === undefined ? 0 : d); };
    window.__v9Base = JSON.parse(JSON.stringify(state));
    window.__v9Prep = function(seed, opts) {
      opts = opts || {};
      const s = JSON.parse(JSON.stringify(window.__v9Base));
      s.created = true;
      s.mortalV4 = true;
      s.worldSeed = seed || 'v9-sect-seed';
      s.worldMonths = opts.month || 120;
      s.ageMonths = 360;
      s.realm = opts.realm === undefined ? 3 : opts.realm;
      s.layer = 3;
      s.stones = opts.stones === undefined ? 800 : opts.stones;
      s.hp = 100;
      s.heartDemon = 5;
      s.insight = 30;
      s.karma = Object.assign({}, s.karma || {}, { insight: 30, good: 5 });
      s.bag = Object.assign({}, s.bag || {}, { lingcao: 5, qiPill: 1 });
      s.name = '林凡';
      s.sect = 'sword';
      s.v6Life = { seed: seed || 'v9-sect-seed', generation: 1, profileVersion: 1, profile: V6Origin.profileFor(seed || 'v9-sect-seed', 1) };
      s.v6Discovery = { found: { sect: { at: 100 }, auction: { at: 100 }, dao: { at: 100 }, armory: { at: 100 }, alchemy: { at: 100 }, worlds: { at: 100 } }, introduced: {} };
      delete s.v9Sect; delete s.v6Sect; delete s.v9Auction; delete s.v9Arena;
      delete s.v7Dao; delete s.v7Armory; delete s.v7Alchemy; delete s.v7Cosmos;
      delete s.v8Politics; delete s.v8Trade; delete s.v8Combat; delete s.v8Bonds;
      if (opts.v6Sect) s.v6Sect = opts.v6Sect;
      try { V8World.ensureAll(s); } catch (_) {}
      return s;
    };
  });

  console.log('\n[1] 版本、状态、纯 JSON、旧档补齐、v6Sect 互通与数组上限');
  {
    const res = await page.evaluate(() => {
      const keys = ['rank', 'title', 'contribution', 'prestige', 'disciples', 'facilities', 'tournament', 'wars', 'rivals', 'history', 'seq'];
      const s = window.__v9Prep('v9sect-state');
      const x = V9Sect.ensure(s);
      const shape = {
        version: V9Sect.version,
        keys: keys.every(k => k in x),
        rank: x.rank, title: x.title, contribution: x.contribution, prestige: x.prestige,
        disciples: Array.isArray(x.disciples) && x.disciples.length === 0,
        facilities: Object.keys(x.facilities).length === 5 && ['mine', 'alchemy', 'field', 'caravan', 'arena'].every(k => x.facilities[k] && x.facilities[k].lv === 1),
        tournament: x.tournament === null, wars: Array.isArray(x.wars) && x.wars.length === 0,
        rivals: x.rivals.length === 5, history: Array.isArray(x.history) && x.history.length === 0, seq: x.seq === 0
      };
      const pure = JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v9Sect;
      old.stones = 777; old.ageMonths = 0;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths, v6: old.v6Sect });
      const out = V9Sect.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths, v6: old.v6Sect });
      const v6 = window.__v9Prep('v9sect-v6', {
        v6Sect: {
          sectId: 'alchemy',
          disciples: [{ id: 'd0', name: '顾照夜', talent: '剑骨', loyalty: 66, skill: 33, alive: true, role: '传功堂' }],
          monthlyPlan: { reputation: 20 }, history: []
        }
      });
      const v6Before = JSON.stringify(v6.v6Sect);
      const xv6 = V9Sect.ensure(v6);
      const v6After = JSON.stringify(v6.v6Sect);
      const caps = window.__v9Prep('v9sect-caps');
      const xc = V9Sect.ensure(caps);
      xc.history = Array.from({ length: 60 }, (_, i) => ({ at: i + 1, title: 'h' + i }));
      xc.disciples = Array.from({ length: 20 }, (_, i) => ({ id: 'd' + i, name: '弟子' + i, alive: true }));
      xc.wars = Array.from({ length: 20 }, (_, i) => ({ id: 'w' + i, rivalId: 'xuedao', status: 'won' }));
      xc.rivals = Array.from({ length: 20 }, (_, i) => ({ id: 'r' + i, name: '敌' + i, alive: true }));
      V9Sect.ensure(caps);
      const vis = window.__v9Prep('v9sect-vis');
      delete vis.v9Sect; delete vis.v6Sect; delete vis.v6Discovery;
      vis.sect = null; vis.sectMerit = 0;
      return {
        shape, pure, unchanged: before === after, recreated: !!out && !!old.v9Sect,
        v6SectId: xv6.sectId, v6Disciples: xv6.disciples.length, v6First: xv6.disciples[0] && xv6.disciples[0].name,
        v6From: xv6.disciples[0] && xv6.disciples[0].fromV6, v6Kept: v6Before === v6After && v6.v6Sect.disciples.length === 1,
        caps: { history: xc.history.length, disciples: xc.disciples.length, wars: xc.wars.length, rivals: xc.rivals.length },
        visHidden: V9Sect.visible(vis), visShown: V9Sect.visible(s)
      };
    });
    assert(res.shape.version === '9.0.0', 'V9Sect 暴露 version 9.0.0');
    assert(res.shape.keys && res.shape.rank === 0 && res.shape.title === '杂役' && res.shape.contribution === 0 && res.shape.prestige === 0, '初始状态含契约全部字段：杂役、贡献 0、声望 0');
    assert(res.shape.disciples && res.shape.facilities && res.shape.tournament && res.shape.wars && res.shape.rivals && res.shape.history && res.shape.seq, '五处产业、五座敌宗、空弟子/大比/战争/历史与 seq 齐全');
    assert(res.pure && res.unchanged && res.recreated, '状态纯 JSON，旧档惰性补齐且不改动灵石/年龄/旧字段');
    assert(res.v6SectId === 'alchemy' && res.v6Disciples === 1 && res.v6First === '顾照夜' && res.v6From && res.v6Kept, '与 v6Sect 互通：读取 sectId 与弟子，不破坏旧字段');
    assert(res.caps.history === 40 && res.caps.disciples === 12 && res.caps.wars === 12 && res.caps.rivals === 8, '历史/弟子/战争/敌宗数组均有上限');
    assert(res.visHidden === false && res.visShown === true, '未入宗门不显示入口，有宗门状态时显示');
  }

  console.log('\n[2] 晋升线：门槛检查、晋升奖励与贡献兑换（贡献 → 帝经残页/神兵/丹方）');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9sect-promote', { realm: 0, stones: 500 });
      const x = V9Sect.ensure(s);
      const p0 = V9Sect.promote(s);
      x.contribution = 20; x.prestige = 5;
      const p1 = V9Sect.promote(s);
      const after1 = { rank: x.rank, title: x.title, prestige: x.prestige, hist: x.history[0] && x.history[0].kind, gains: p1.gains };
      x.contribution = 60; x.prestige = 15;
      const p2fail = V9Sect.promote(s);
      s.realm = 1;
      const p2 = V9Sect.promote(s);
      s.realm = 2; x.contribution = 140; x.prestige = 30;
      const p3fail = V9Sect.promote(s);
      const fragBefore = V7Dao.fragmentCount(s, 'qingming');
      x.bestPlace = 3;
      const p3 = V9Sect.promote(s);
      const fragAfter = V7Dao.fragmentCount(s, 'qingming');
      const after3 = { rank: x.rank, title: x.title, fragBefore, fragAfter, gains: p3.gains, hist: x.history[0] && x.history[0].kind };
      x.contribution = 300;
      const exFragBefore = V7Dao.fragmentCount(s, 'qingming');
      const ex1 = V9Sect.exchange(s, 'fragment');
      const exFragAfter = V7Dao.fragmentCount(s, 'qingming');
      const arm = V7Armory.ensure(s);
      const matBefore = num(arm.materials.iron, 0) + num(arm.materials.star, 0);
      const ex2 = V9Sect.exchange(s, 'material');
      const matAfter = num(arm.materials.iron, 0) + num(arm.materials.star, 0);
      const ex3 = V9Sect.exchange(s, 'recipe');
      const recipeOk = !!(V7Alchemy.ensure(s).recipes.heal);
      const stBefore = s.stones;
      const ex4 = V9Sect.exchange(s, 'stones');
      const contribAfterEx = x.contribution;
      x.contribution = 0;
      const ex5 = V9Sect.exchange(s, 'fragment');
      const s2 = window.__v9Prep('v9sect-unify', { realm: 7, stones: 500 });
      const x2 = V9Sect.ensure(s2);
      x2.rank = 7; x2.title = '掌门'; x2.contribution = 1600; x2.prestige = 360; x2.bestPlace = 1;
      const uFail = V9Sect.promote(s2);
      x2.rivals[0].alive = false; x2.rivals[1].alive = false; x2.rivals[2].alive = false;
      const uOk = V9Sect.promote(s2);
      return {
        p0ok: p0.ok, p0msg: p0.msg, p1ok: p1.ok, after1,
        p2failOk: p2fail.ok, p2ok: p2.ok, p3failOk: p3fail.ok, p3ok: p3.ok, after3,
        ex1ok: ex1.ok, exFragDelta: exFragAfter - exFragBefore, ex2ok: ex2.ok, matDelta: matAfter - matBefore,
        ex3ok: ex3.ok, recipeOk, ex4ok: ex4.ok, stoneDelta: s.stones - stBefore, contribAfterEx, ex5ok: ex5.ok,
        uFailOk: uFail.ok, uFailMsg: uFail.msg, uOk: uOk.ok, uRank: x2.rank, uTitle: x2.title
      };
    });
    assert(res.p0ok === false && /贡献/.test(res.p0msg), '杂役晋升外门需贡献与声望，条件不足被拒');
    assert(res.p1ok && res.after1.rank === 1 && res.after1.title === '外门' && res.after1.prestige > 5 && res.after1.hist === 'promote', '晋升外门：地位、声望与近事落档');
    assert(res.p2failOk === false && res.p2ok && res.p3failOk === false, '内门需境界，真传需大比名次，门槛逐级校验');
    assert(res.p3ok && res.after3.rank === 3 && res.after3.title === '真传' && res.after3.fragAfter === res.after3.fragBefore + 1 && res.after3.gains.some(g => /帝经残页/.test(g)), '晋升真传奖励帝经残页（宗门 → 帝经联动）');
    assert(res.ex1ok && res.exFragDelta === 1 && res.ex2ok && res.matDelta === 1 && res.ex3ok && res.recipeOk && res.ex4ok && res.stoneDelta === 60, '贡献兑换帝经残页/神兵器材/丹方/灵石全部真实到账');
    assert(res.contribAfterEx === 20 && res.ex5ok === false, '兑换扣除贡献，贡献不足时拒绝兑换');
    assert(res.uFailOk === false && /吞并/.test(res.uFailMsg) && res.uOk && res.uRank === 8 && res.uTitle === '一统诸天', '一统诸天需吞并至少 3 个敌宗');
  }

  console.log('\n[3] 宗门大比：12 月一届、报名→淘汰赛→决赛、越级夺冠打脸与奖励');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9sect-tour', { month: 120, realm: 2, stones: 500 });
      const x = V9Sect.ensure(s);
      const ti0 = V9Sect.tournamentInfo(s);
      const early = V9Sect.enterTournament(s);
      const t1 = V9Sect.tick(s, 132);
      const ti1 = V9Sect.tournamentInfo(s);
      const before = { stones: s.stones, contrib: x.contribution, prestige: x.prestige };
      const ent = V9Sect.enterTournament(s);
      const ti2 = V9Sect.tournamentInfo(s);
      const again = V9Sect.enterTournament(s);
      const after = { stones: s.stones, contrib: x.contribution, prestige: x.prestige, bestPlace: x.bestPlace };
      const hist = x.history[0];
      const s2 = window.__v9Prep('v9sect-tour-npc', { month: 120 });
      const x2 = V9Sect.ensure(s2);
      V9Sect.tick(s2, 132);
      const mid = V9Sect.tournamentInfo(s2);
      V9Sect.tick(s2, 135);
      const npc = V9Sect.tournamentInfo(s2);
      let upsetFound = null;
      for (let i = 0; i < 60 && !upsetFound; i++) {
        const seed = 'v9sect-upset-' + i;
        const su = window.__v9Prep(seed, { month: 120, realm: 0, stones: 6000 });
        const xu = V9Sect.ensure(su);
        xu.facilities.arena.lv = 5;
        for (let k = 0; k < 5; k++) V9Sect.recruit(su, { quality: 'tianjiao' });
        xu.disciples.forEach(d => { d.skill = 100; d.loyalty = 100; d.realm = 8; });
        V9Sect.tick(su, 132);
        const r = V9Sect.enterTournament(su);
        if (r.ok && r.placement === 1 && r.upset) {
          upsetFound = {
            seed, placement: r.placement, upset: r.upset, gains: r.gains, text: r.text,
            prestige: xu.prestige, contribution: xu.contribution, bestPlace: xu.bestPlace,
            histTitle: xu.history[0] && xu.history[0].title, rounds: r.rounds.map(q => q.name)
          };
        }
      }
      return {
        ti0, earlyOk: early.ok, t1, ti1, ent: { ok: ent.ok, placement: ent.placement, upset: ent.upset, rounds: ent.rounds.map(q => q.name), matchCount: ent.rounds.reduce((n, q) => n + q.matches.length, 0), gains: ent.gains, text: ent.text },
        ti2, againOk: again.ok, before, after, histKind: hist && hist.kind, histTitle: hist && hist.title,
        midActive: mid.active, midStage: mid.stage, npcActive: npc.active, npcNext: npc.nextAt, npcPlacement: npc.lastResult && npc.lastResult.placement, npcChampion: npc.lastResult && npc.lastResult.champion,
        upsetFound
      };
    });
    assert(res.ti0.active === false && res.ti0.nextAt === 132 && res.ti0.wait === 12 && res.earlyOk === false, '大比每 12 月一届，未开赛不能报名');
    assert(res.t1 === 12 && res.ti1.active && res.ti1.stage === 'signup' && res.ti1.canEnter && res.ti1.entrants === 7, '第 132 月大比开赛，7 名对手等待报名');
    assert(res.ent.ok && res.ent.placement >= 1 && res.ent.placement <= 4 && res.ent.rounds.join(',') === '淘汰赛,半决赛,决赛' && res.ent.matchCount === 7, '报名后走完淘汰赛→半决赛→决赛三轮共 7 场');
    assert(res.after.stones > res.before.stones && res.after.contrib > res.before.contrib && res.after.prestige > res.before.prestige && res.after.bestPlace > 0 && res.histKind === 'tournament', '大比结算发放灵石/贡献/声望并记录最佳名次');
    assert(res.ti2.active === false && res.ti2.nextAt === 144 && res.againOk === false, '大比落幕后下一届推到 12 月后，重复报名被拒');
    assert(res.midActive && res.midStage === 'signup' && res.npcActive === false && res.npcNext === 144 && res.npcPlacement === 0 && !!res.npcChampion, '逾期未报名自动由 NPC 完赛并推进下一届');
    assert(!!res.upsetFound && res.upsetFound.placement === 1 && res.upsetFound.upset === true && res.upsetFound.gains.some(g => /越级夺冠/.test(g)) && /恐怖如斯/.test(res.upsetFound.text), '越级夺冠触发打脸奖励与震惊播报', res.upsetFound);
    assert(res.upsetFound && res.upsetFound.bestPlace === 1 && res.upsetFound.prestige >= 45 && res.upsetFound.contribution >= 80, '越级夺冠额外奖励声望与贡献');
  }

  console.log('\n[4] 踢馆护宗：胜则吞并、败则掉声望、灭门复仇与逾期自动落败');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9sect-war-win', { realm: 8, stones: 5000 });
      const x = V9Sect.ensure(s);
      x.facilities.arena.lv = 5;
      for (let k = 0; k < 3; k++) V9Sect.recruit(s, { quality: 'tianjiao' });
      x.disciples.forEach(d => { d.skill = 100; d.loyalty = 100; d.realm = 8; });
      const before = { prestige: x.prestige, contrib: x.contribution, stones: s.stones, disc: x.disciples.length };
      const combatBefore = (s.v8Combat && s.v8Combat.history.length) || 0;
      const win = V9Sect.defend(s, 'xuedao');
      const rival = x.rivals.find(r => r.id === 'xuedao');
      const winInfo = {
        ok: win.ok, win: win.win, rivalAlive: rival.alive, prestigeUp: x.prestige > before.prestige, contribUp: x.contribution > before.contrib,
        stonesUp: s.stones > before.stones, discUp: x.disciples.length > before.disc, facUp: Object.values(x.facilities).some(f => f.lv > 1),
        gains: win.gains, costs: win.costs, histKind: x.history[0] && x.history[0].kind, combatUp: ((s.v8Combat && s.v8Combat.history.length) || 0) > combatBefore,
        text: win.text
      };
      const s2 = window.__v9Prep('v9sect-war-lose', { realm: 0, stones: 100 });
      const x2 = V9Sect.ensure(s2);
      x2.prestige = 20;
      Object.values(x2.facilities).forEach(f => { f.lv = 3; });
      const combatBefore2 = (s2.v8Combat && s2.v8Combat.history.length) || 0;
      const lose = V9Sect.defend(s2, 'qingyun');
      const facId = lose.war && lose.war.facilityId;
      const loseInfo = {
        ok: lose.ok, win: lose.win, prestige: x2.prestige, stones: s2.stones, facLv: facId ? x2.facilities[facId].lv : -1,
        gains: lose.gains, costs: lose.costs, histKind: x2.history[0] && x2.history[0].kind, combatUp: ((s2.v8Combat && s2.v8Combat.history.length) || 0) > combatBefore2,
        destroyed: x2.destroyed
      };
      const s3 = window.__v9Prep('v9sect-revenge', { realm: 0, stones: 100 });
      const x3 = V9Sect.ensure(s3);
      x3.rank = 3; x3.title = '真传'; x3.prestige = 5; x3.contribution = 200; x3.bestPlace = 3;
      Object.values(x3.facilities).forEach(f => { f.lv = 2; });
      const lose3 = V9Sect.defend(s3, 'qingyun');
      const destroyedInfo = {
        win: lose3.win, destroyed: x3.destroyed, revengeTarget: x3.revenge && x3.revenge.targetId, revengeStatus: x3.revenge && x3.revenge.status, rank: x3.rank, title: x3.title,
        histDestroyed: x3.history.some(h => h.kind === 'destroyed')
      };
      const defendAfter = V9Sect.defend(s3, 'xuedao');
      s3.realm = 8; s3.layer = 9; s3.stones = 8000;
      x3.facilities.arena.lv = 5;
      x3.disciples = Array.from({ length: 5 }, (_, i) => ({ id: 'strong' + i, name: '强徒' + i, quality: 'tianjiao', loyalty: 100, skill: 100, realm: 8, alive: true }));
      const rev = V9Sect.attack(s3, 'qingyun');
      const revengeInfo = {
        ok: rev.ok, win: rev.win, status: x3.revenge && x3.revenge.status, destroyed: x3.destroyed,
        gains: rev.gains, prestige: x3.prestige, histTitle: x3.history[0] && x3.history[0].title, text: rev.text
      };
      const s4 = window.__v9Prep('v9sect-auto', { month: 120, realm: 0, stones: 100 });
      const x4 = V9Sect.ensure(s4);
      Object.values(x4.facilities).forEach(f => { f.lv = 2; });
      x4.prestige = 30;
      x4.wars = [{ id: 'w_auto', rivalId: 'qingyun', rivalName: '青云阁', kind: 'raid', month: 120, deadline: 122, status: 'pending', facilityId: 'mine', gains: [], costs: [], text: '旧战' }];
      V9Sect.tick(s4, 123);
      const autoInfo = { status: x4.wars[0] && x4.wars[0].status, mineLv: x4.facilities.mine.lv, prestige: x4.prestige };
      return { winInfo, loseInfo, destroyedInfo, defendAfterOk: defendAfter.ok, revengeInfo, autoInfo };
    });
    assert(res.winInfo.ok && res.winInfo.win && res.winInfo.rivalAlive === false && res.winInfo.prestigeUp && res.winInfo.contribUp && res.winInfo.stonesUp, '踢馆胜利吞并敌宗，声望/贡献/灵石上涨');
    assert(res.winInfo.discUp && res.winInfo.facUp && res.winInfo.gains.some(g => /吞并血刀门/.test(g)) && res.winInfo.gains.some(g => /帝经残页/.test(g)), '吞并收编弟子、产业与功法（帝经残页）');
    assert(res.winInfo.histKind === 'war' && res.winInfo.combatUp, '战报入档并接入 V8Combat 结算');
    assert(res.loseInfo.ok && res.loseInfo.win === false && res.loseInfo.prestige < 20 && res.loseInfo.stones < 100 && res.loseInfo.facLv === 2, '踢馆失败掉声望、损灵石、产业降级');
    assert(res.loseInfo.gains.length > 0 && res.loseInfo.costs.length > 0 && res.loseInfo.histKind === 'war' && res.loseInfo.combatUp && res.loseInfo.destroyed === false, '失败也有所得与代价，并接入战斗结算');
    assert(res.destroyedInfo.win === false && res.destroyedInfo.destroyed === true && res.destroyedInfo.revengeTarget === 'qingyun' && res.destroyedInfo.revengeStatus === 'open' && res.destroyedInfo.rank === 0 && res.destroyedInfo.histDestroyed, '内门以上声望归零触发灭门与复仇线');
    assert(res.defendAfterOk === false, '宗门被灭后不能应战，只能复仇');
    assert(res.revengeInfo.ok && res.revengeInfo.win && res.revengeInfo.status === 'avenged' && res.revengeInfo.destroyed === false && res.revengeInfo.gains.some(g => /灭门之仇得报/.test(g)) && res.revengeInfo.prestige >= 20, '灭门复仇成功：复仇线收束、重立山门并得大额声望');
    assert(res.autoInfo.status === 'lost' && res.autoInfo.mineLv === 1 && res.autoInfo.prestige < 30, '敌宗踢馆逾期未应战自动落败并失产业');
  }

  console.log('\n[5] 收徒、弟子成长、产业产出/升级、tick 幂等与确定性');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9sect-tick', { month: 120, realm: 1, stones: 1000 });
      const x = V9Sect.ensure(s);
      const rec = V9Sect.recruit(s, { quality: 'fanjian' });
      const recStones = s.stones;
      const d = x.disciples[0];
      d.skill = 10; d.loyalty = 50;
      const before = {
        stones: s.stones, lingcao: num(s.bag.lingcao, 0), qiPill: num(s.bag.qiPill, 0),
        contrib: x.contribution, prestige: x.prestige, skill: d.skill, tradeHist: V8Trade.ensure(s).history.length
      };
      const t1 = V9Sect.tick(s, 121);
      const tradeLast = V8Trade.ensure(s).history.slice(-1)[0];
      const after = {
        stones: s.stones, lingcao: num(s.bag.lingcao, 0), qiPill: num(s.bag.qiPill, 0),
        contrib: x.contribution, prestige: x.prestige, skill: d.skill, tradeHist: V8Trade.ensure(s).history.length
      };
      const snap = JSON.stringify({ v9: x, stones: s.stones, bag: s.bag });
      const t2 = V9Sect.tick(s, 121);
      const snap2 = JSON.stringify({ v9: x, stones: s.stones, bag: s.bag });
      const t3 = V9Sect.tick(s, 124);
      x.contribution = 200; s.stones = 1000;
      const up1 = V9Sect.upgradeFacility(s, 'mine');
      const upInfo = { ok: up1.ok, lv: x.facilities.mine.lv, stones: s.stones, contrib: x.contribution };
      const upBogus = V9Sect.upgradeFacility(s, 'bogus');
      x.facilities.mine.lv = 5;
      const upMax = V9Sect.upgradeFacility(s, 'mine');
      const s2 = window.__v9Prep('v9sect-cap', { stones: 5000 });
      const x2 = V9Sect.ensure(s2);
      for (let i = 0; i < 12; i++) V9Sect.recruit(s2, { quality: 'normal' });
      const over = V9Sect.recruit(s2, { quality: 'normal' });
      const s3 = window.__v9Prep('v9sect-poor', { stones: 5 });
      V9Sect.ensure(s3);
      const poor = V9Sect.recruit(s3, { quality: 'tianjiao' });
      const a = window.__v9Prep('v9sect-det'); const b = window.__v9Prep('v9sect-det'); const c = window.__v9Prep('v9sect-det-2');
      V9Sect.ensure(a); V9Sect.ensure(b); V9Sect.ensure(c);
      V9Sect.recruit(a, { quality: 'tianjiao' }); V9Sect.recruit(b, { quality: 'tianjiao' }); V9Sect.recruit(c, { quality: 'tianjiao' });
      V9Sect.tick(a, 121); V9Sect.tick(b, 121); V9Sect.tick(c, 121);
      const same = JSON.stringify(a.v9Sect) === JSON.stringify(b.v9Sect);
      const diff = JSON.stringify(a.v9Sect.disciples.map(q => q.name)) !== JSON.stringify(c.v9Sect.disciples.map(q => q.name)) ||
        JSON.stringify(a.v9Sect.rivals.map(q => q.power)) !== JSON.stringify(c.v9Sect.rivals.map(q => q.power));
      const c0 = a.v9Sect.contribution, p0 = a.v9Sect.prestige;
      V9Sect.onPlotResolved(a, 'tpl', 0, ['灵石 +10', '声望 +2'], []);
      const plotInfo = { contribDelta: a.v9Sect.contribution - c0, prestigeDelta: a.v9Sect.prestige - p0 };
      const html = V9Sect.panelHtml(a);
      const panelOk = ['data-v9sect="promote"', 'data-v9sect="recruit"', 'data-v9sect="upgrade"', 'data-v9sect="exchange"', 'v8-card', 'v8-btn'].every(k => html.indexOf(k) >= 0);
      const opened = V9Sect.openPanel();
      const modalOk = !!document.querySelector('#modalRoot .modal-body[data-v9panel="sect"]') && document.querySelector('#modalRoot .modal-body[data-v9panel="sect"]').innerHTML.indexOf('data-v9sect="promote"') >= 0;
      try { closeModal(); } catch (_) {}
      return {
        recOk: rec.ok, recStones, recQuality: d.quality, recHist: x.history.some(h => h.kind === 'recruit'),
        t1, before, after, tradeSource: tradeLast && tradeLast.source, t2, idempotent: snap === snap2, t3,
        upInfo, upBogusOk: upBogus.ok, upMaxOk: upMax.ok, overOk: over.ok, discCount: x2.disciples.length, poorOk: poor.ok,
        same, diff, plotInfo, panelOk, opened, modalOk
      };
    });
    assert(res.recOk && res.recQuality === 'fanjian' && res.recStones === 988 && res.recHist, '收徒扣除灵石、生成弟子并记录近事');
    assert(res.t1 === 1 && res.after.stones > res.before.stones && res.after.lingcao > res.before.lingcao && res.after.qiPill > res.before.qiPill, '月度推进：矿脉/商队产灵石，灵田产灵草，丹房产丹药');
    assert(res.after.contrib > res.before.contrib && res.after.prestige > res.before.prestige && res.after.skill > res.before.skill, '月度推进：贡献/声望增长，弟子按月修炼成长');
    assert(res.after.tradeHist > res.before.tradeHist && res.tradeSource === '宗门商队', '产业 → 商路联动：商队每月调整诸天供需');
    assert(res.t2 === 0 && res.idempotent && res.t3 === 3, '同月重复 tick 幂等，跨月 tick 逐月结算');
    assert(res.upInfo.ok && res.upInfo.lv === 2 && res.upInfo.stones === 960 && res.upInfo.contrib === 190 && res.upBogusOk === false && res.upMaxOk === false, '产业升级扣灵石与贡献、最高 5 级、无效产业被拒');
    assert(res.overOk === false && res.discCount === 12 && res.poorOk === false, '弟子上限 12 人，灵石不足无法收徒');
    assert(res.same && res.diff, '同 seed 同状态可复现，不同 seed 弟子/敌宗有差异');
    assert(res.plotInfo.contribDelta === 4 && res.plotInfo.prestigeDelta === 1, '剧情抉择回响：onPlotResolved 增加宗门贡献与声望');
    assert(res.panelOk && res.opened && res.modalOk, '面板使用 v8 样式与 openModal，含晋升/收徒/升级/兑换入口');
  }

  console.log('\n[6] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v9_sect.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v9_sect.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `宗门崛起专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
