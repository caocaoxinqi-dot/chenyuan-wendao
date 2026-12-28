import fs from 'node:fs';
import path from 'node:path';
import { makeReporter, openGame, startFresh } from './v60-helpers.mjs';

const { assert, finish } = makeReporter('V60Auction');
const game = await openGame();
const { page, errors, root } = game;

try {
  await startFresh(page);

  console.log('\n[1] 18 月周期、6—8 件拍品、5 名竞拍者、三轮与确定性');
  {
    const res = await page.evaluate(() => {
      const base = JSON.parse(JSON.stringify(state));
      const make = seed => {
        const s = JSON.parse(JSON.stringify(base));
        s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.stones = 500;
        s.v6Life = { seed, generation:1, profileVersion:1, profile:V6Origin.profileFor(seed, 1) };
        delete s.v6Auction;
        return s;
      };
      const a = make('auc-seed-a'), b = make('auc-seed-a'), c = make('auc-seed-b');
      const x = V6Auction.ensure(a);
      const fresh = { nextAt:x.nextAt, lots:x.lots.length, bidders:x.bidders.length, reputation:x.reputation, history:x.history.length };
      V6Auction.invite(a);
      const invitedAt = x.nextAt;
      const st = V6Auction.startAuction(a);
      V6Auction.startAuction(b);
      V6Auction.startAuction(c);
      const xb = b.v6Auction, xc = c.v6Auction;
      const lot = x.lots[0], bidder = x.bidders[0];
      const again = V6Auction.startAuction(a);
      return {
        fresh, invitedAt,
        ok:st.ok, lots:st.lots, bidders:st.bidders, resumed:again.resumed === true,
        round:x.lots[0].round,
        lotShape:x.lots.every(l => l.id && l.name && l.kind && l.source && l.desc && l.value > 0 && l.baseValue > 0 && l.currentBid >= 0 && l.step > 0 && l.round === 1 && l.status === 'open' && Array.isArray(l.actions) && l.reward && l.cost),
        bidderShape:x.bidders.every(b2 => b2.id && b2.name && b2.title && b2.goal && b2.temperament && Array.isArray(b2.interest) && b2.interest.length && b2.wealth > 0 && typeof b2.relation === 'number' && b2.mood && b2.targetId),
        same:JSON.stringify(x.lots.map(l => [l.name, l.value, l.currentBid])) === JSON.stringify(xb.lots.map(l => [l.name, l.value, l.currentBid])) && JSON.stringify(x.bidders.map(b2 => [b2.name, b2.wealth])) === JSON.stringify(xb.bidders.map(b2 => [b2.name, b2.wealth])),
        diff:JSON.stringify(x.lots.map(l => l.name)) !== JSON.stringify(xc.lots.map(l => l.name)) || JSON.stringify(x.bidders.map(b2 => b2.name)) !== JSON.stringify(xc.bidders.map(b2 => b2.name)),
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(x))) === JSON.stringify(x)
      };
    });
    assert(res.fresh.nextAt === 48 && res.fresh.lots === 0 && res.fresh.bidders === 0 && res.fresh.reputation === 0 && res.fresh.history === 0, '初始下一场在 18 个月后，空状态为纯 JSON');
    assert(res.invitedAt <= 31, `收到请帖后下一场提前到 1 个月内：第 ${res.invitedAt} 月`);
    assert(res.ok && res.lots >= 6 && res.lots <= 8 && res.bidders === 5 && res.round === 1, `每场 ${res.lots} 件拍品、5 名竞拍者、从第 1 轮开始`);
    assert(res.lotShape && res.bidderShape, '拍品带来源、估价、加价幅度、奖惩与动作记录；竞拍者带身份、目标、财富与关系');
    assert(res.resumed && res.same && res.diff && res.jsonOk, '中途重开恢复同一场；同 seed 可复现、不同 seed 有差异，状态为纯 JSON');
  }

  console.log('\n[2] 鉴定、估价、试探、人情动作与重复保护');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.stones = 200;
      s.v6Life = { seed:'auc-act-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('auc-act-a', 1) };
      delete s.v6Auction;
      V6Auction.startAuction(s);
      const a = s.v6Auction, lot = a.lots[0];
      const alert0 = a.bidders.reduce((sum, b) => sum + b.alert, 0);
      const rel0 = a.bidders.reduce((sum, b) => sum + b.relation, 0);
      const stones0 = s.stones;
      const id1 = V6Auction.act(s, 'identify', lot.id);
      const stonesAfterId = s.stones;
      const id2 = V6Auction.act(s, 'identify', lot.id);
      const est1 = V6Auction.act(s, 'estimate', lot.id);
      const alert1 = a.bidders.reduce((sum, b) => sum + b.alert, 0);
      const est2 = V6Auction.act(s, 'estimate', lot.id);
      const pr1 = V6Auction.act(s, 'probe', lot.id);
      const relAfterProbe = a.bidders.reduce((sum, b) => sum + b.relation, 0);
      const pr2 = V6Auction.act(s, 'probe', lot.id);
      const fa1 = V6Auction.act(s, 'favor', lot.id);
      const relAfterFavor = a.bidders.reduce((sum, b) => sum + b.relation, 0);
      const fa2 = V6Auction.act(s, 'favor', lot.id);
      const poor = JSON.parse(JSON.stringify(s));
      poor.stones = 0;
      V6Auction.startAuction(poor);
      const poorLot = poor.v6Auction.lots[1];
      const poorId = V6Auction.act(poor, 'identify', poorLot.id);
      return {
        id1Ok:id1.ok, id2Ok:id2.ok, identifyCost:stones0 - stonesAfterId, identified:lot.identified, actions:lot.actions.map(x => x.act),
        est1Ok:est1.ok, est2Ok:est2.ok, estimated:lot.estimated, alertDelta:alert1 - alert0,
        pr1Ok:pr1.ok, pr2Ok:pr2.ok, probed:lot.probed, probeRel:relAfterProbe - rel0,
        fa1Ok:fa1.ok, fa2Ok:fa2.ok, favorUsed:lot.favorUsed, favorRel:relAfterFavor - relAfterProbe,
        poorOk:poorId.ok
      };
    });
    assert(res.id1Ok && res.id2Ok === false && res.identifyCost === 6 && res.identified, '鉴定花费 6 灵石并标记已鉴定，重复鉴定被拒绝');
    assert(res.est1Ok && res.est2Ok === false && res.estimated && res.alertDelta === 1, '估价让旁人警觉 +1，重复估价被拒绝');
    assert(res.pr1Ok && res.pr2Ok === false && res.probed, '试探看清对手目标并降低关系，重复试探被拒绝');
    assert(res.fa1Ok && res.fa2Ok === false && res.favorUsed && res.favorRel <= -8, '人情换信息降低关系，重复使用被拒绝');
    assert(res.actions.length === 4 && res.poorOk === false, '四类信息动作各留一条记录；灵石不足时无法鉴定');
  }

  console.log('\n[3] 三轮竞价落槌：得手与空手都有所得/代价，旧录不保存竞价细节');
  {
    const res = await page.evaluate(() => {
      const original = state;
      const s = JSON.parse(JSON.stringify(original));
      s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.stones = 5000;
      s.v6Life = { seed:'auc-flow-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('auc-flow-a', 1) };
      s.v55Story = V55Story.ensureStory(s);
      s.v55Story.pending = []; s.v55Story.scheduled = []; s.v55Story.causal = {}; s.v55Story.echoed = {};
      delete s.v6Auction;
      V6Auction.startAuction(s);
      const a = s.v6Auction, lot = a.lots[0];
      state = s;
      const r1 = V6Auction.act(s, 'bid', lot.id);
      const r2 = V6Auction.act(s, 'bid', lot.id);
      const r3 = V6Auction.act(s, 'bid', lot.id);
      const row = a.history[0];
      const settledState = { hist:a.history.length, lots:a.lots.length, bidders:a.bidders.length, nextAt:a.nextAt, reputation:a.reputation };
      const afterSettle = V6Auction.act(s, 'bid', lot.id);
      const echoRow = s.v55Story.scheduled.find(x => x.eventId === 'v55_causal_echo' && x.meta && x.meta.causalKey === 'v6_auction_30');
      // 空手：三轮分别放弃三件拍品
      const p = JSON.parse(JSON.stringify(original));
      p.created = true; p.worldMonths = 30; p.ageMonths = 360; p.stones = 200;
      p.v6Life = { seed:'auc-pass-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('auc-pass-a', 1) };
      delete p.v6Auction;
      V6Auction.startAuction(p);
      const pa = p.v6Auction;
      V6Auction.act(p, 'pass', pa.lots[0].id);
      V6Auction.act(p, 'pass', pa.lots[1].id);
      const passDone = V6Auction.act(p, 'pass', pa.lots[2].id);
      const passRow = pa.history[0];
      // 出价后被别人压过：直接落槌
      const l = JSON.parse(JSON.stringify(original));
      l.created = true; l.worldMonths = 30; l.ageMonths = 360; l.stones = 200;
      l.v6Life = { seed:'auc-lost-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('auc-lost-a', 1) };
      delete l.v6Auction;
      V6Auction.startAuction(l);
      const la = l.v6Auction;
      la.lots[0].playerBid = 50; la.lots[0].playerLeader = false; la.lots[0].leader = la.bidders[0].id;
      const relBefore = la.bidders[0].relation;
      const lost = V6Auction.settle(l, la);
      const lostRow = la.history[0];
      state = original;
      return {
        rounds:[r1.done, r2.done, r3.done], r3ok:r3.ok,
        won:row && row.won, gains:row && row.gains.length, costs:row && row.costs.length,
        rowJson:JSON.stringify(row || {}), settledState,
        afterSettleOk:afterSettle.ok, echoWait:echoRow ? echoRow.atMonth - s.worldMonths : -1,
        passDone:passDone.done === true, passWon:passRow && passRow.won.length, passGains:passRow && passRow.gains, passCosts:passRow && passRow.costs,
        lostOk:lost.ok, lostWon:lostRow && lostRow.won.length, lostGains:lostRow && lostRow.gains.length, lostCosts:lostRow && lostRow.costs.length,
        lostCostText:lostRow && lostRow.costs.join('|'),
        lostRelDrop:lostRow && lostRow.relationDrops && lostRow.relationDrops[0] ? Math.abs(lostRow.relationDrops[0].delta) : 0
      };
    });
    assert(res.rounds.join(',') === 'false,false,true' && res.r3ok, '连续三轮竞价后第三轮落槌');
    assert(res.won && res.won.length === 1 && res.gains > 0 && res.costs > 0, '得手结果同时包含拍品所得与灵石/心魔代价', res);
    assert(res.settledState.hist === 1 && res.settledState.lots === 0 && res.settledState.bidders === 0 && res.settledState.nextAt === 48 && res.settledState.reputation === 2, '落槌后清空拍品与竞拍者，下一场在 18 个月后，声望 +2');
    assert(res.afterSettleOk === false, '散场后重复竞价被拒绝');
    assert(!/"actions"|"lots"/.test(res.rowJson), '历史只留结果摘要，不永久保存已结束的竞价细节');
    assert(res.echoWait >= 3 && res.echoWait <= 8, `成交结果排入 3—8 月回响：${res.echoWait} 月`);
    assert(res.passDone && res.passWon === 0 && res.passGains.length > 0 && res.passCosts.length > 0, '空手散场也有明确所得（看清底价与目标）与代价（错过其他拍品）', { gains:res.passGains, costs:res.passCosts });
    assert(res.lostOk && res.lostWon === 0 && res.lostGains > 0 && res.lostCosts > 0 && /错过/.test(res.lostCostText) && res.lostRelDrop >= 3, '出价被压过时记录错过拍品与对手记恨', res.lostCostText);
  }

  console.log('\n[4] tick 周期：到点开市、三轮回合超时自动落槌');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 30; s.ageMonths = 360; s.stones = 200;
      s.v6Life = { seed:'auc-tick-a', generation:1, profileVersion:1, profile:V6Origin.profileFor('auc-tick-a', 1) };
      delete s.v6Auction;
      const a = V6Auction.ensure(s);
      a.nextAt = 48;
      s.worldMonths = 47;
      const before = V6Auction.tick(s, 47);
      s.worldMonths = 48;
      const start = V6Auction.tick(s, 48);
      const lots = a.lots.length;
      const startedAt = a.lots[0] && a.lots[0].startedAt;
      s.worldMonths = 50;
      const mid = V6Auction.tick(s, 50);
      s.worldMonths = 51;
      const end = V6Auction.tick(s, 51);
      return { before, start, lots, startedAt, mid, end, hist:a.history.length, left:a.lots.length, nextAt:a.nextAt };
    });
    assert(res.before === 0 && res.start === 1 && res.lots >= 6 && res.startedAt === 48, '第 48 个月到点自动开市');
    assert(res.mid === 0, '开市未满三月不会提前落槌');
    assert(res.end === 1 && res.hist === 1 && res.left === 0 && res.nextAt === 69, '三轮回合超时自动落槌，并把下一场推到 18 个月后');
  }

  console.log('\n[5] history 上限 20、旧档兼容与确定性约束');
  {
    const res = await page.evaluate(() => {
      const s = JSON.parse(JSON.stringify(state));
      s.created = true; s.worldMonths = 5; s.ageMonths = 300;
      delete s.v6Auction; delete s.v6Discovery;
      const panel = V6Auction.panelHtml(s);
      const notFound = V6Discovery.isFound(s, 'auction');
      const a = V6Auction.ensure(s);
      a.history = Array.from({ length:25 }, (_, i) => ({ id:'h' + i, at:i + 1, title:'旧拍' }));
      a.lots = Array.from({ length:12 }, (_, i) => ({ id:'lot' + i }));
      a.bidders = Array.from({ length:8 }, (_, i) => ({ id:'b' + i }));
      V6Auction.ensure(s);
      const partial = JSON.parse(JSON.stringify(state));
      partial.created = true; partial.worldMonths = 9; partial.ageMonths = 300;
      partial.v6Auction = { reputation:9, history:[{ id:'old' }] };
      const pa = V6Auction.ensure(partial);
      return {
        notFound, panel, hist:a.history.length, lots:a.lots.length, bidders:a.bidders.length,
        partialNextAt:pa.nextAt, partialRep:pa.reputation, partialHist:pa.history.length,
        partialLots:pa.lots.length, partialBidders:pa.bidders.length,
        jsonOk:JSON.stringify(JSON.parse(JSON.stringify(pa))) === JSON.stringify(pa)
      };
    });
    assert(res.notFound === false && res.panel === '', '未发现拍卖时面板为空，不渲染占位');
    assert(res.hist === 20 && res.lots === 8 && res.bidders === 5, '历史最多 20 场，进行中的拍品/竞拍者不超过 8/5');
    assert(res.partialNextAt === 27 && res.partialRep === 9 && res.partialHist === 1 && res.partialLots === 0 && res.partialBidders === 0 && res.jsonOk, '旧档残缺 v6Auction 保留声望与旧录，补齐 nextAt 等默认值');
  }

  console.log('\n[6] 确定性约束');
  {
    const src = fs.readFileSync(path.join(root, 'src/v6_auction.js'), 'utf8');
    assert(!/Math\.random|Date\.now|new Date/.test(src), 'v6_auction.js 不使用 Math.random、Date.now 或 new Date');
  }

  assert(errors.length === 0, `拍卖专项 0 pageerror${errors.length ? '：' + errors.join('; ') : ''}`);
} finally {
  await game.close();
}
finish();
