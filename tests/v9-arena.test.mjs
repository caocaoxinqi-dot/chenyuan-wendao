import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V9Arena');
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
      s.worldSeed = seed || 'v9-arena-seed';
      s.worldMonths = opts.month || 120;
      s.ageMonths = 360;
      s.realm = opts.realm === undefined ? 3 : opts.realm;
      s.layer = opts.layer === undefined ? 3 : opts.layer;
      s.stones = opts.stones === undefined ? 800 : opts.stones;
      s.hp = 100;
      s.heartDemon = 5;
      s.insight = 30;
      s.karma = Object.assign({}, s.karma || {}, { insight: 30, good: 5 });
      s.bag = Object.assign({}, s.bag || {}, { lingcao: 5, qiPill: 1 });
      s.name = '林凡';
      s.sect = 'sword';
      s.v6Life = { seed: seed || 'v9-arena-seed', generation: 1, profileVersion: 1, profile: V6Origin.profileFor(seed || 'v9-arena-seed', 1) };
      s.v6Discovery = { found: { sect: { at: 100 }, auction: { at: 100 }, dao: { at: 100 }, armory: { at: 100 }, alchemy: { at: 100 }, worlds: { at: 100 } }, introduced: {} };
      delete s.v9Sect; delete s.v6Sect; delete s.v9Auction; delete s.v9Arena;
      delete s.v7Dao; delete s.v7Armory; delete s.v7Alchemy; delete s.v7Cosmos;
      delete s.v8Politics; delete s.v8Trade; delete s.v8Combat; delete s.v8Bonds;
      try { V8World.ensureAll(s); } catch (_) {}
      return s;
    };
    window.__v9Strong = function(s) {
      s.realm = 8; s.layer = 9; s.stones = 8000;
      const x = V9Sect.ensure(s);
      x.facilities.arena.lv = 5;
      x.disciples = Array.from({ length: 5 }, (_, i) => ({ id: 'd' + i, name: '强徒' + i, quality: 'tianjiao', loyalty: 100, skill: 100, realm: 8, alive: true }));
      return s;
    };
    window.__v9Weak = function(s) {
      s.realm = 0; s.layer = 1; s.stones = 0;
      return s;
    };
  });

  console.log('\n[1] 版本、状态、纯 JSON、旧档补齐、数组上限与可见性');
  {
    const res = await page.evaluate(() => {
      const keys = ['rank', 'points', 'wins', 'losses', 'streak', 'season', 'challenges', 'bets', 'titles', 'history', 'seq'];
      const s = window.__v9Prep('v9arena-state');
      const a = V9Arena.ensure(s);
      const shape = {
        version: V9Arena.version,
        keys: keys.every(k => k in a),
        rank: a.rank, points: a.points, wins: a.wins, losses: a.losses, streak: a.streak, season: a.season,
        challenges: Array.isArray(a.challenges) && a.challenges.length === 0,
        bets: a.bets && typeof a.bets === 'object' && !Array.isArray(a.bets) && Object.keys(a.bets).length === 0,
        titles: Array.isArray(a.titles) && a.titles.length === 0,
        history: Array.isArray(a.history) && a.history.length === 0, seq: a.seq
      };
      const pure = JSON.stringify(JSON.parse(JSON.stringify(a))) === JSON.stringify(a);
      const old = JSON.parse(JSON.stringify(s));
      delete old.v9Arena;
      old.stones = 777; old.ageMonths = 0;
      const before = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      const out = V9Arena.ensure(old);
      const after = JSON.stringify({ stones: old.stones, age: old.ageMonths });
      const caps = window.__v9Prep('v9arena-caps');
      const ac = V9Arena.ensure(caps);
      ac.history = Array.from({ length: 60 }, (_, i) => ({ at: i + 1, title: 'h' + i }));
      ac.challenges = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i }));
      ac.bets = {};
      for (let i = 0; i < 30; i++) ac.bets['b' + i] = { id: 'b' + i, status: 'won', at: i + 1 };
      ac.titles = Array.from({ length: 20 }, (_, i) => ({ id: 't' + i, name: '称号' + i }));
      V9Arena.ensure(caps);
      const vis = window.__v9Prep('v9arena-vis', { month: 1, realm: 0 });
      delete vis.v9Arena; delete vis.v6Discovery; delete vis.v58Rivals;
      return {
        shape, pure, unchanged: before === after, recreated: !!out && !!old.v9Arena,
        caps: { history: ac.history.length, challenges: ac.challenges.length, bets: Object.keys(ac.bets).length, titles: ac.titles.length },
        visHidden: V9Arena.visible(vis), visShown: V9Arena.visible(s)
      };
    });
    assert(res.shape.version === '9.0.0', 'V9Arena 暴露 version 9.0.0');
    assert(res.shape.keys && res.shape.rank === 0 && res.shape.points === 0 && res.shape.wins === 0 && res.shape.losses === 0 && res.shape.streak === 0 && res.shape.season === 1 && res.shape.seq === 0, '初始状态含契约全部字段：未上榜、积分/胜负/连胜 0、第 1 赛季');
    assert(res.shape.challenges && res.shape.bets && res.shape.titles && res.shape.history, '挑战/赌注/称号/历史初始为空');
    assert(res.pure && res.unchanged && res.recreated, '状态纯 JSON，旧档惰性补齐且不改动灵石/年龄');
    assert(res.caps.history === 40 && res.caps.challenges === 20 && res.caps.bets === 20 && res.caps.titles === 12, '历史/挑战/赌注/称号数组均有上限');
    assert(res.visHidden === false && res.visShown === true, '未踏入修行且无记录时不显示入口，有状态时显示');
  }

  console.log('\n[2] 天骄榜：境界榜/世界榜/诸天总榜（每界前 10 + 总榜 100）与月度奖励');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9arena-board', { realm: 3 });
      const a = V9Arena.ensure(s);
      const b = V9Arena.board(s);
      const totalOk = b.total.length === 100 && b.total.every((r, i) => r.rank === i + 1 && r.id && r.name && r.power > 0 && r.points > 0);
      const realmOk = b.realm.rows.length === 10 && b.realm.rows.every(r => r.realm === 3) && b.realm.realm === 3;
      const worldOk = b.world.rows.length === 10 && b.world.rows.every(r => r.worldId === 'qingming');
      const rivalsOk = b.rivals.length >= 3 && b.rivals.every(r => r.isRival === true && r.grudge > 0);
      const unranked = b.player.rank === 0 && b.player.effectiveRank === 0 && b.total.every(r => !r.isPlayer);
      a.rank = 5; a.points = 5000;
      const b2 = V9Arena.board(s);
      const ranked = b2.player.rank === 5 && b2.total.length === 100 && b2.total[4].isPlayer === true && b2.total[4].rank === 5 &&
        b2.realm.rows.some(r => r.isPlayer) && b2.world.rows.some(r => r.isPlayer);
      const sSame = window.__v9Prep('v9arena-board', { realm: 3 });
      V9Arena.ensure(sSame).rank = 5; V9Arena.ensure(sSame).points = 5000;
      const bSame = V9Arena.board(sSame);
      const same = JSON.stringify(b2.total.map(r => [r.id, r.name, r.points])) === JSON.stringify(bSame.total.map(r => [r.id, r.name, r.points]));
      const sDiff = window.__v9Prep('v9arena-board-2', { realm: 3 });
      const bDiff = V9Arena.board(sDiff);
      const diff = JSON.stringify(b2.total.map(r => r.name)) !== JSON.stringify(bDiff.total.map(r => r.name));
      const s2 = window.__v9Prep('v9arena-reward', { month: 120, stones: 0 });
      const a2 = V9Arena.ensure(s2);
      a2.rank = 5; a2.points = 100;
      const rep0 = V8Politics.ensure(s2).worlds.qingming.factions[0].reputation;
      const t1 = V9Arena.tick(s2, 121);
      const reward = { stones: s2.stones, points: a2.points, repDelta: V8Politics.ensure(s2).worlds.qingming.factions[0].reputation - rep0, last: a2.lastReward };
      const snap = JSON.stringify({ a: a2, stones: s2.stones });
      const t2 = V9Arena.tick(s2, 121);
      const idem = snap === JSON.stringify({ a: a2, stones: s2.stones });
      const s3 = window.__v9Prep('v9arena-season', { month: 120 });
      const a3 = V9Arena.ensure(s3);
      a3.rank = 20; a3.points = 200; a3.seasonEnd = 121;
      V9Arena.tick(s3, 121);
      const seasonInfo = { season: a3.season, points: a3.points, rank: a3.rank, seasonEnd: a3.seasonEnd, hist: a3.history.some(h => h.kind === 'season') };
      return { totalOk, realmOk, worldOk, rivalsOk, unranked, ranked, same, diff, t1, reward, t2, idem, seasonInfo };
    });
    assert(res.totalOk && res.realmOk && res.worldOk, '诸天总榜 100 人、境界榜同境前 10、世界榜本界前 10');
    assert(res.rivalsOk && res.unranked, '榜上仇家带怨气，未上榜时玩家不在总榜');
    assert(res.ranked && res.same && res.diff, '上榜后玩家插入对应名次并出现在境界/世界榜；同 seed 可复现、不同 seed 有差异');
    assert(res.t1 > 0 && res.reward.stones === 60 && res.reward.points === 108 && res.reward.repDelta === 2 && res.reward.last && res.reward.last.rank === 5, '上榜月度奖励：灵石 +60、积分 +8、界域声望 +2（天骄榜 → 界域声望联动）');
    assert(res.t2 === 0 && res.idem, '同月重复 tick 幂等');
    assert(res.seasonInfo.season === 2 && res.seasonInfo.points === 104 && res.seasonInfo.rank === 23 && res.seasonInfo.seasonEnd === 127 && res.seasonInfo.hist, '赛季刷新：积分折半、排名下滑 3 位并记录新赛季');
  }

  console.log('\n[3] 越级挑战：胜则排名上升/掉落/震惊，败则掉排名但虽败犹荣，打脸仇家与冷却');
  {
    const res = await page.evaluate(() => {
      let winCase = null;
      for (let i = 0; i < 80 && !winCase; i++) {
        const s = window.__v9Prep('v9arena-win-' + i, {});
        window.__v9Strong(s);
        const a = V9Arena.ensure(s);
        const b = V9Arena.board(s);
        const target = b.total.find(r => !r.isPlayer);
        const combatBefore = (s.v8Combat && s.v8Combat.history.length) || 0;
        const stonesBefore = s.stones;
        const r = V9Arena.challenge(s, target.id);
        if (r.ok && r.win) {
          winCase = {
            r, rankAfter: a.rank, targetRank: target.totalRank, points: a.points, wins: a.wins, streak: a.streak,
            stonesUp: s.stones > stonesBefore, combatUp: ((s.v8Combat && s.v8Combat.history.length) || 0) > combatBefore,
            challenges: a.challenges.length, histKind: a.history[0] && a.history[0].kind, lastChallengeAt: a.lastChallengeAt
          };
          const cd = V9Arena.challenge(s, b.total.find(x => !x.isPlayer && x.id !== target.id).id);
          winCase.cooldownOk = cd.ok;
          s.worldMonths = 121;
          const next = V9Arena.challenge(s, b.total.find(x => !x.isPlayer && x.id !== target.id).id);
          winCase.nextMonthOk = next.ok;
        }
      }
      let overCase = null;
      for (let i = 0; i < 80 && !overCase; i++) {
        const s = window.__v9Prep('v9arena-over-' + i, { realm: 0 });
        window.__v9Strong(s);
        s.realm = 0;
        const a = V9Arena.ensure(s);
        const b = V9Arena.board(s);
        const target = b.total.find(r => !r.isPlayer && r.realm > 0);
        if (!target) continue;
        const frag0 = V7Dao.fragmentCount(s, 'qingming');
        const ins0 = s.karma.insight;
        const r = V9Arena.challenge(s, target.id);
        if (r.ok && r.win && r.overlevel) {
          overCase = {
            r, overWins: a.overWins, fragDelta: V7Dao.fragmentCount(s, 'qingming') - frag0, insDelta: s.karma.insight - ins0,
            histTitle: a.history[0] && a.history[0].title, text: r.text, gains: r.gains
          };
        }
      }
      let loseCase = null;
      for (let i = 0; i < 80 && !loseCase; i++) {
        const s = window.__v9Prep('v9arena-lose-' + i, { realm: 0 });
        window.__v9Weak(s);
        const a = V9Arena.ensure(s);
        a.rank = 20; a.points = 100;
        const b = V9Arena.board(s);
        const target = b.total.find(r => !r.isPlayer && r.realm > 0);
        if (!target) continue;
        const combatBefore = (s.v8Combat && s.v8Combat.history.length) || 0;
        const r = V9Arena.challenge(s, target.id);
        if (r.ok && !r.win) {
          loseCase = {
            r, rankAfter: a.rank, points: a.points, losses: a.losses, streak: a.streak, honorLosses: a.honorLosses,
            combatUp: ((s.v8Combat && s.v8Combat.history.length) || 0) > combatBefore,
            heart: s.heartDemon, hp: s.hp, gains: r.gains, costs: r.costs, text: r.text
          };
        }
      }
      let rivalCase = null;
      for (let i = 0; i < 80 && !rivalCase; i++) {
        const s = window.__v9Prep('v9arena-rival-' + i, {});
        window.__v9Strong(s);
        const a = V9Arena.ensure(s);
        const b = V9Arena.board(s);
        const target = b.rivals[0];
        const rep0 = V8Politics.ensure(s).worlds.qingming.factions[0].reputation;
        const r = V9Arena.challenge(s, target.id);
        if (r.ok && r.win) {
          const ts = V9Arena.titles(s);
          rivalCase = {
            r, rivalSlaps: a.rivalSlaps, repDelta: V8Politics.ensure(s).worlds.qingming.factions[0].reputation - rep0,
            gains: r.gains, text: r.text, titleUnlocked: ts.find(t => t.id === 'rival_bane').unlocked
          };
        }
      }
      let firstCase = null;
      for (let i = 0; i < 80 && !firstCase; i++) {
        const s = window.__v9Prep('v9arena-first-' + i, {});
        window.__v9Strong(s);
        const a = V9Arena.ensure(s);
        a.rank = 2; a.points = 2000;
        const b = V9Arena.board(s);
        const target = b.total[0];
        if (!target || target.isPlayer) continue;
        const r = V9Arena.challenge(s, target.id);
        if (r.ok && r.win) {
          const ts = V9Arena.titles(s);
          firstCase = {
            r, rankAfter: a.rank, gains: r.gains, titleUnlocked: ts.find(t => t.id === 'first').unlocked,
            bonus: V9Arena.titleBonus(s), fame: V9Arena.fame(s)
          };
        }
      }
      return { winCase, overCase, loseCase, rivalCase, firstCase };
    });
    assert(!!res.winCase && res.winCase.r.win && res.winCase.rankAfter === res.winCase.targetRank && res.winCase.points > 0 && res.winCase.wins === 1 && res.winCase.streak === 1, '挑战获胜：排名升至对手名次，积分与连胜增加');
    assert(res.winCase && res.winCase.stonesUp && res.winCase.combatUp && res.winCase.challenges === 1 && res.winCase.histKind === 'challenge' && res.winCase.lastChallengeAt === 120, '获胜掉落灵石、接入 V8Combat 结算并写入挑战记录');
    assert(res.winCase && res.winCase.cooldownOk === false && res.winCase.nextMonthOk === true, '挑战每月一次冷却，次月可再战');
    assert(!!res.overCase && res.overCase.r.overlevel === true && res.overCase.overWins === 1 && res.overCase.fragDelta === 1 && res.overCase.insDelta === 1 && res.overCase.gains.some(g => /帝经残页/.test(g)) && /越级|恐怖如斯/.test(res.overCase.text), '越级挑战获胜：帝经残页/悟性掉落与震惊播报');
    assert(!!res.loseCase && res.loseCase.r.win === false && res.loseCase.rankAfter === 22 && res.loseCase.points === 95 && res.loseCase.losses === 1 && res.loseCase.streak === 0 && res.loseCase.honorLosses === 1, '越级挑战失败：掉排名与积分，累计虽败犹荣');
    assert(res.loseCase && res.loseCase.gains.some(g => /虽败犹荣/.test(g)) && res.loseCase.costs.some(c => /排名下降/.test(c)) && /虽败犹荣/.test(res.loseCase.text) && res.loseCase.combatUp && (res.loseCase.heart > 5 || res.loseCase.hp < 100), '失败有「虽败犹荣」安慰奖与战斗代价');
    assert(!!res.rivalCase && res.rivalCase.r.win && res.rivalCase.rivalSlaps === 1 && res.rivalCase.gains.some(g => /当众打脸/.test(g)) && res.rivalCase.repDelta >= 5 && res.rivalCase.titleUnlocked && /打脸/.test(res.rivalCase.text), '挑战榜上仇家获胜：当众打脸、界域声望上涨并解锁称号');
    assert(!!res.firstCase && res.firstCase.rankAfter === 1 && res.firstCase.gains.some(g => /登顶诸天总榜第一/.test(g)) && res.firstCase.titleUnlocked && res.firstCase.bonus.power > 0 && res.firstCase.fame.tier === '诸天第一天骄' && res.firstCase.fame.priceMod < 1, '登顶总榜第一：解锁「诸天第一天骄」，称号加成战力/声望/商价');
  }

  console.log('\n[4] 擂台赛：每 3 月一届、海选→淘汰→决赛、赌盘、解说与爆冷');
  {
    const res = await page.evaluate(() => {
      const s = window.__v9Prep('v9arena-tour', { month: 120 });
      window.__v9Strong(s);
      const a = V9Arena.ensure(s);
      const t0 = V9Arena.tournament(s);
      const early = V9Arena.enterTournament(s);
      const t1 = V9Arena.tick(s, 123);
      const info = V9Arena.tournament(s);
      const betRes = V9Arena.bet(s, { kind: 'tournament', targetId: info.entrantList[0].id, amount: 50 });
      const betId = betRes.bet && betRes.bet.id;
      const betOpenStatus = betRes.bet && betRes.bet.status;
      const stonesAfterBet = s.stones;
      const tradeBefore = V8Trade.ensure(s).history.length;
      const ent = V9Arena.enterTournament(s);
      const tradeHit = V8Trade.ensure(s).history.slice(tradeBefore).some(h => h && h.source === '擂台赌斗');
      const betRow = a.bets[betId];
      const t2 = V9Arena.tournament(s);
      const again = V9Arena.enterTournament(s);
      const s2 = window.__v9Prep('v9arena-tour-npc', { month: 120 });
      const a2 = V9Arena.ensure(s2);
      V9Arena.tick(s2, 123);
      const info2 = V9Arena.tournament(s2);
      const bet2 = V9Arena.bet(s2, { kind: 'tournament', targetId: info2.entrantList[0].id, amount: 50 });
      const bet2Id = bet2.bet && bet2.bet.id;
      V9Arena.tick(s2, 125);
      const npc = V9Arena.tournament(s2);
      const bet2Row = a2.bets[bet2Id];
      let upsetCase = null;
      for (let i = 0; i < 40 && !upsetCase; i++) {
        const su = window.__v9Prep('v9arena-upset-' + i, { month: 120 });
        window.__v9Strong(su);
        V9Arena.ensure(su);
        V9Arena.tick(su, 123);
        const r = V9Arena.enterTournament(su);
        if (!r.ok) continue;
        const up = r.rounds.some(q => q.matches.some(m => m.upset));
        if (up) upsetCase = { seed: i, commentary: r.commentary, up };
      }
      return {
        t0, earlyOk: early.ok, t1, info: { active: info.active, stage: info.stage, entrants: info.entrants, odds: info.entrantList.map(e => e.odds), audience: info.audience, canEnter: info.canEnter },
        betRes: { ok: betRes.ok, odds: betRes.bet && betRes.bet.odds, status: betOpenStatus }, betCost: 8000 - stonesAfterBet,
        ent: { ok: ent.ok, placement: ent.placement, rounds: ent.rounds.map(q => q.name), commentary: ent.commentary, gains: ent.gains, costs: ent.costs, text: ent.text, bets: ent.bets },
        betStatus: betRow && betRow.status, betSettled: betRow && betRow.settledAt, t2: { active: t2.active, nextAt: t2.nextAt, result: t2.result && t2.result.placement },
        againOk: again.ok, points: a.points, histKinds: a.history.map(h => h.kind), tradeHit,
        npc: { active: npc.active, nextAt: npc.nextAt, placement: npc.result && npc.result.placement, champion: npc.result && npc.result.championName, commentary: npc.result && npc.result.commentary.length },
        bet2Status: bet2Row && bet2Row.status, bet2Settled: bet2Row && bet2Row.settledAt, upsetCase
      };
    });
    assert(res.t0.active === false && res.t0.nextAt === 123 && res.t0.wait === 3 && res.earlyOk === false, '擂台赛每 3 月一届，未开赛不能报名');
    assert(res.t1 > 0 && res.info.active && res.info.stage === 'signup' && res.info.entrants === 7 && res.info.odds.every(o => o >= 1.4 && o <= 9) && res.info.audience > 0 && res.info.canEnter, '第 123 月开赛：7 名选手、赔率、观众与报名入口齐全');
    assert(res.betRes.ok && res.betCost === 50 && res.betRes.status === 'open', '擂台赌盘可押灵石赌冠军，下注即扣款');
    assert(res.ent.ok && res.ent.placement >= 1 && res.ent.placement <= 4 && res.ent.rounds.join(',') === '海选,淘汰,决赛' && res.ent.commentary.length > 0 && res.ent.text.length > 0, '参赛后走完海选→淘汰→决赛，带解说与结果正文');
    assert(res.betStatus && (res.betStatus === 'won' || res.betStatus === 'lost') && res.betSettled === 120 && res.t2.active === false && res.t2.nextAt === 126 && res.t2.result === res.ent.placement && res.againOk === false, '擂台赛落幕结算赌盘并排下一届，重复报名被拒');
    assert(res.points > 0 && res.histKinds.indexOf('tournament') >= 0 && res.tradeHit, '擂台赛发放积分、写入近事并牵动诸天商路（擂台 → 商路联动）');
    assert(res.npc.active === false && res.npc.nextAt === 126 && res.npc.placement === 0 && !!res.npc.champion && res.npc.commentary > 0 && (res.bet2Status === 'won' || res.bet2Status === 'lost') && res.bet2Settled === 125, '逾期未参赛自动完赛、结算赌盘并推进下一届');
    assert(!!res.upsetCase && res.upsetCase.up && res.upsetCase.commentary.some(c => /爆冷/.test(c)), '擂台赛存在爆冷与解说播报');
  }

  console.log('\n[5] 赌斗：押灵石/法宝/帝经，赢暴富输破产，称号与面板');
  {
    const res = await page.evaluate(() => {
      let duelWin = null;
      for (let i = 0; i < 80 && !duelWin; i++) {
        const s = window.__v9Prep('v9arena-betwin-' + i, {});
        window.__v9Strong(s);
        const a = V9Arena.ensure(s);
        const b = V9Arena.board(s);
        const target = b.total.find(r => !r.isPlayer);
        const st0 = s.stones;
        const r = V9Arena.bet(s, { kind: 'duel', targetId: target.id, amount: 100 });
        if (r.ok && r.win) {
          const bet = Object.values(a.bets).slice(-1)[0];
          duelWin = { r, payout: r.payout, odds: bet.odds, net: s.stones - st0, status: bet.status, points: a.points, histKind: a.history[0] && a.history[0].kind, gains: r.gains };
        }
      }
      let duelLose = null;
      for (let i = 0; i < 80 && !duelLose; i++) {
        const s = window.__v9Prep('v9arena-betlose-' + i, {});
        window.__v9Weak(s);
        const a = V9Arena.ensure(s);
        s.stones = 500;
        const b = V9Arena.board(s);
        const target = b.total.find(r => !r.isPlayer);
        const r = V9Arena.bet(s, { kind: 'duel', targetId: target.id, amount: 100 });
        if (r.ok && !r.win) {
          const bet = Object.values(a.bets).slice(-1)[0];
          duelLose = { r, stones: s.stones, status: bet.status, payout: bet.payout, costs: r.costs };
        }
      }
      let weaponWin = null;
      for (let i = 0; i < 80 && !weaponWin; i++) {
        const s = window.__v9Prep('v9arena-wepwin-' + i, {});
        window.__v9Strong(s);
        const arm = V7Armory.ensure(s);
        arm.forgeStage = 1; arm.affinity = 0;
        const r = V9Arena.bet(s, { kind: 'duel', targetId: V9Arena.board(s).total.find(x => !x.isPlayer).id, item: 'weapon' });
        if (r.ok && r.win) weaponWin = { payout: r.payout, forgeStage: arm.forgeStage, affinity: arm.affinity, gains: r.gains };
      }
      let weaponLose = null;
      for (let i = 0; i < 80 && !weaponLose; i++) {
        const s = window.__v9Prep('v9arena-weplose-' + i, {});
        window.__v9Weak(s);
        const arm = V7Armory.ensure(s);
        arm.forgeStage = 1;
        const r = V9Arena.bet(s, { kind: 'duel', targetId: V9Arena.board(s).total.find(x => !x.isPlayer).id, item: 'weapon' });
        if (r.ok && !r.win) weaponLose = { forgeStage: arm.forgeStage, costs: r.costs };
      }
      let scriptureWin = null;
      for (let i = 0; i < 80 && !scriptureWin; i++) {
        const s = window.__v9Prep('v9arena-scrwin-' + i, {});
        window.__v9Strong(s);
        const learn = V7Dao.learn(s, 'xingchen');
        if (!learn.ok) continue;
        const ins0 = s.karma.insight;
        const r = V9Arena.bet(s, { kind: 'duel', targetId: V9Arena.board(s).total.find(x => !x.isPlayer).id, item: 'scripture' });
        if (r.ok && r.win) scriptureWin = { payout: r.payout, hasScripture: !!V7Dao.ensure(s).scriptures.xingchen, insDelta: s.karma.insight - ins0, gains: r.gains };
      }
      let scriptureLose = null;
      for (let i = 0; i < 80 && !scriptureLose; i++) {
        const s = window.__v9Prep('v9arena-scrlose-' + i, {});
        s.realm = 2; s.layer = 1; s.stones = 0;
        const learn = V7Dao.learn(s, 'xingchen');
        if (!learn.ok) continue;
        const r = V9Arena.bet(s, { kind: 'duel', targetId: V9Arena.board(s).total.find(x => !x.isPlayer).id, item: 'scripture' });
        if (r.ok && !r.win) scriptureLose = { left: Object.keys(V7Dao.ensure(s).scriptures).length, costs: r.costs };
      }
      const sT = window.__v9Prep('v9arena-titles', {});
      const aT = V9Arena.ensure(sT);
      const ts0 = V9Arena.titles(sT);
      aT.rank = 1;
      const ts1 = V9Arena.titles(sT);
      const html = V9Arena.panelHtml(sT);
      const panelOk = ['data-v9arena="challenge"', 'data-v9arena="bet"', 'v8-card', 'v8-btn'].every(k => html.indexOf(k) >= 0);
      const opened = V9Arena.openPanel();
      const modal = document.querySelector('#modalRoot .modal-body[data-v9panel="arena"]');
      const modalOk = !!modal && modal.innerHTML.indexOf('data-v9arena="challenge"') >= 0;
      try { closeModal(); } catch (_) {}
      return { duelWin, duelLose, weaponWin, weaponLose, scriptureWin, scriptureLose, titlesCount: ts0.length, titlesShape: ts0.every(t => t.id && t.name && t.desc && t.bonus && typeof t.unlocked === 'boolean'), firstUnlocked: ts1.find(t => t.id === 'first').unlocked, panelOk, opened, modalOk };
    });
    assert(!!res.duelWin && res.duelWin.r.win && res.duelWin.payout === Math.round(100 * res.duelWin.odds) && res.duelWin.net > 0 && res.duelWin.status === 'won' && res.duelWin.points === 10 && res.duelWin.histKind === 'bet', '赌斗押灵石获胜：按赔率暴富、积分 +10 并记录赌注');
    assert(!!res.duelLose && res.duelLose.r.win === false && res.duelLose.stones === 400 && res.duelLose.status === 'lost' && res.duelLose.payout === 0 && res.duelLose.costs.some(c => /赌注全失/.test(c)), '赌斗押灵石失败：赌注全失、状态记为 lost');
    assert(!!res.weaponWin && res.weaponWin.payout > 0 && res.weaponWin.forgeStage === 1 && res.weaponWin.affinity === 2, '押法宝获胜：保住本命器并得灵石与器灵亲和');
    assert(!!res.weaponLose && res.weaponLose.forgeStage === 0 && res.weaponLose.costs.some(c => /赌注全失/.test(c)), '押法宝失败：本命器折损一阶');
    assert(!!res.scriptureWin && res.scriptureWin.payout > 0 && res.scriptureWin.hasScripture && res.scriptureWin.insDelta === 1, '押帝经获胜：保住帝经并得灵石与悟性');
    assert(!!res.scriptureLose && res.scriptureLose.left === 0 && res.scriptureLose.costs.some(c => /赌注全失/.test(c)), '押帝经失败：失去一门帝经');
    assert(res.titlesCount === 6 && res.titlesShape && res.firstUnlocked, '六个称号带说明与加成，登顶第一解锁「诸天第一天骄」');
    assert(res.panelOk && res.opened && res.modalOk, '面板使用 v8 样式与 openModal，含看榜/挑战/赌斗入口');
  }

  console.log('\n[6] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v9_arena.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v9_arena.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `天骄榜与擂台专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
